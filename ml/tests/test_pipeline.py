"""
ml/tests/test_pipeline.py: Automated verification suite for the Financial Marathon
Dropout Prediction pipeline:
  1. Data leakage prevention & split isolation
  2. Reproducibility
  3. Exported assets/ml/*.json schemas & statistical sanity
  4. Coaching-only governance (zero financial product terms in risk/profile actions)
  5. Privacy (no PII fields in exported artifacts or generated tables)
  6. Legacy rules preservation (loan restrictions, M06, consent)
"""

import os
import json
import tempfile
from datetime import datetime, timezone
import pandas as pd
import pytest

from features import dropout_features, NUMERIC_FEATURES, SCENARIOS
from generate import generate_synthetic_data, ISLANDS
from rules import allowed, dropout_usage_allowed, rule_dropout_score
from explain import FORBIDDEN_PRODUCT_KEYWORDS

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ASSETS_DIR = os.path.join(ROOT_DIR, "assets", "ml")
DATA_DIR = os.path.join(ROOT_DIR, "ml", "data")

PII_FIELD_NAMES = {
    "name", "full_name", "real_name", "customer_name", "email",
    "phone", "mobile", "national_id", "id_number", "ssn",
    "address", "account_number", "bank_account", "birthday", "dob",
}


def _utc_ms(iso_date):
    dt = datetime.strptime(iso_date, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    return int(dt.timestamp() * 1000)


def _load_json(filename):
    path = os.path.join(ASSETS_DIR, filename)
    assert os.path.exists(path), f"Missing exported file: {path}"
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def _collect_all_keys(obj, out=None):
    if out is None:
        out = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            out.add(str(k).lower())
            _collect_all_keys(v, out)
    elif isinstance(obj, list):
        for item in obj:
            _collect_all_keys(item, out)
    return out


# ================= 1. 防外洩與切分隔離 =================

def test_no_future_leakage_after_day_60():
    base_payload = {
        "plan": {"scenario": "wealth", "monthlySavingsTarget": 10000, "totalMonths": 24, "startDate": "2025-01-01"},
        "now": "2025-05-01",
        "consent": {"service": True},
        "ledger": {
            "budgets": {"餐飲": 6000},
            "entries": [
                {"id": "1", "type": "income", "amount": 30000, "cat": "薪資", "pay": "轉帳", "date": "2025-01-10", "note": "", "t": _utc_ms("2025-01-10")},
                {"id": "2", "type": "expense", "amount": 18000, "cat": "居住", "pay": "轉帳", "date": "2025-02-10", "note": "", "t": _utc_ms("2025-02-10")},
            ],
        },
        "quest": {
            "scenario": "wealth",
            "modules": {
                "wealth:savings": {"done": True, "quiz": 82, "t": _utc_ms("2025-01-20")},
            },
        },
    }
    before = dropout_features(base_payload)

    # Inject ledger entries & quest completions on and after day 60 (2025-03-02+)
    with_future = json.loads(json.dumps(base_payload))
    with_future["ledger"]["entries"].extend([
        {"id": "f1", "type": "income", "amount": 500000, "cat": "薪資", "pay": "轉帳", "date": "2025-03-02", "note": "", "t": _utc_ms("2025-03-02")},
        {"id": "f2", "type": "income", "amount": 500000, "cat": "薪資", "pay": "轉帳", "date": "2025-04-01", "note": "", "t": _utc_ms("2025-04-01")},
    ])
    with_future["quest"]["modules"]["wealth:credit"] = {"done": True, "quiz": 100, "t": _utc_ms("2025-03-02")}
    with_future["quest"]["modules"]["wealth:invest"] = {"done": True, "quiz": 100, "t": _utc_ms("2025-04-10")}

    after = dropout_features(with_future)
    assert before == after, f"Future leakage detected: {before} != {after}"


def test_uid_split_zero_overlap():
    snap_path = os.path.join(DATA_DIR, "snapshots.parquet")
    assert os.path.exists(snap_path)
    df = pd.read_parquet(snap_path)
    train_u = set(df[df["split"] == "train"]["uid"])
    valid_u = set(df[df["split"] == "valid"]["uid"])
    test_u = set(df[df["split"] == "test"]["uid"])
    assert len(train_u & valid_u) == 0
    assert len(train_u & test_u) == 0
    assert len(valid_u & test_u) == 0
    assert "archetype" not in df.columns


def test_generator_reproducibility():
    with tempfile.TemporaryDirectory() as d1, tempfile.TemporaryDirectory() as d2:
        r1, m1, _ = generate_synthetic_data(n_runners=200, months=12, seed=123, out_dir=d1)
        r2, m2, _ = generate_synthetic_data(n_runners=200, months=12, seed=123, out_dir=d2)
        pd.testing.assert_frame_equal(r1, r2)
        pd.testing.assert_frame_equal(m1, m2)


# ================= 2. assets/ml/*.json 新 Schema 與統計合理性 =================

@pytest.mark.parametrize("fname", [
    "model_lr.json",
    "metrics.json",
    "clusters.json",
    "analytics.json",
    "sample_profiles.json",
    "feature_spec.json",
])
def test_common_top_level_metadata(fname):
    data = _load_json(fname)
    assert isinstance(data.get("model_version"), str) and len(data["model_version"]) > 0
    assert data.get("synthetic") is True


def test_model_lr_schema():
    m = _load_json("model_lr.json")
    assert m["type"] == "dropout_lr"
    assert "archetype" not in m["features"]
    for f in NUMERIC_FEATURES:
        assert f in m["features"]
        assert f in m["numeric"]
        assert "mean" in m["numeric"][f] and "std" in m["numeric"][f]
        assert f in m["coef"]
    assert m["categorical"]["scenario"] == SCENARIOS
    for sc in SCENARIOS:
        assert f"scenario_{sc}" in m["features"]
        assert f"scenario_{sc}" in m["coef"]
    assert isinstance(m["intercept"], (int, float))
    assert m["calibration"]["method"] == "platt"
    assert "a" in m["calibration"] and "b" in m["calibration"]
    assert [t["tier"] for t in m["tiers"]] == ["low", "mid", "high"]


def test_metrics_schema_and_pr_auc_range():
    mt = _load_json("metrics.json")
    assert 0.25 <= mt["base_rate"] <= 0.35, f"Base rate {mt['base_rate']} outside 25-35%"
    assert mt["n_test"] >= 1000

    by_id = {row["id"]: row for row in mt["models"]}
    assert set(by_id.keys()) == {"rule", "lr_cal", "xgb"}
    for mid, row in by_id.items():
        assert row["ci_lo"] <= row["pr_auc"] <= row["ci_hi"]
        assert 0.50 <= row["roc_auc"] <= 0.99
        assert 0.0 <= row["brier"] <= 0.5

    # Calibrated LR & XGB PR-AUC in realistic non-trivial band 0.55..0.85
    assert 0.55 <= by_id["lr_cal"]["pr_auc"] <= 0.85, f"lr_cal PR-AUC={by_id['lr_cal']['pr_auc']}"
    assert 0.55 <= by_id["xgb"]["pr_auc"] <= 0.85, f"xgb PR-AUC={by_id['xgb']['pr_auc']}"
    assert by_id["lr_cal"]["pr_auc"] > by_id["rule"]["pr_auc"], "Calibrated LR should beat rule baseline"

    assert len(mt["calibration"]) == 10
    assert len(mt["gain"]) >= 10
    assert len(mt["feature_weights"]) == len(NUMERIC_FEATURES) + len(SCENARIOS)


def test_clusters_schema():
    cl = _load_json("clusters.json")
    assert 2 <= cl["k"] <= 6
    assert cl["k"] == len(cl["clusters"]) == 3
    assert cl["silhouette"] > 0.3
    assert cl["ari_vs_archetype"] > 0.4
    keys = {c["key"] for c in cl["clusters"]}
    assert keys == {"stable", "sprint_stall", "catch_up"}
    for c in cl["clusters"]:
        assert len(c["monthly"]["log_days"]) == 12
        assert len(c["monthly"]["save_ratio"]) == 12
        assert isinstance(c["rule_text"], str) and len(c["rule_text"]) > 0


def test_analytics_schema():
    an = _load_json("analytics.json")
    expected_stages = ["報名計畫", "第 1 週有記帳", "第 1 月達標", "第 3 月仍在跑", "第 6 月仍在跑", "達成目標"]
    assert [s["stage"] for s in an["funnel"]] == expected_stages
    assert set(an["funnel_by_scenario"].keys()) == set(SCENARIOS)
    for sc in SCENARIOS:
        assert [s["stage"] for s in an["funnel_by_scenario"][sc]] == expected_stages

    # Sankey integrity
    node_ids = {n["id"] for n in an["sankey"]["nodes"]}
    assert len(an["sankey"]["links"]) > 0
    for lk in an["sankey"]["links"]:
        assert lk["source"] in node_ids and lk["target"] in node_ids
        assert lk["value"] > 0

    # Radar integrity
    assert [a["id"] for a in an["radar"]["axes"]] == ISLANDS
    assert len(an["radar"]["series"]) == 4
    for s in an["radar"]["series"]:
        assert len(s["values"]) == 8
        assert all(0.0 <= v <= 100.0 for v in s["values"])

    # Risk bins & tiers
    assert len(an["risk"]["bins"]) == 20
    assert [t["tier"] for t in an["risk"]["tiers"]] == ["low", "mid", "high"]
    # Monotonic actual dropout rate across risk tiers
    rates = [t["actual_rate"] for t in an["risk"]["tiers"]]
    assert rates[0] < rates[1] < rates[2], f"Risk tier dropout rates not monotonic: {rates}"

    # Monthly hit rate
    assert len(an["monthly_hit_rate"]) == 12
    for row in an["monthly_hit_rate"]:
        assert {"month", "stable", "sprint_stall", "catch_up"}.issubset(row.keys())


def test_sample_profiles_and_feature_spec_schema():
    sp = _load_json("sample_profiles.json")
    assert len(sp["profiles"]) == 80
    required_p_keys = {"uid", "scenario", "cluster", "features", "score", "tier", "top_reasons", "actions", "actual_dropout"}
    for p in sp["profiles"]:
        assert required_p_keys.issubset(p.keys())
        assert p["tier"] in {"low", "mid", "high"}
        assert p["actual_dropout"] in {0, 1}
        assert len(p["top_reasons"]) >= 1
        assert len(p["actions"]) >= 1

    fs = _load_json("feature_spec.json")
    assert len(fs["features"]) == len(NUMERIC_FEATURES) + 1
    for item in fs["features"]:
        assert {"name", "label", "desc", "source"}.issubset(item.keys())
        assert item["source"] in {"ledger", "quest", "consent", "plan"}


# ================= 3. 陪跑用途限制與無金融商品詞彙 =================

def test_d019_usage_gate_and_no_product_keywords_in_actions():
    assert dropout_usage_allowed("coaching")["allowed"] is True
    for bad in ["marketing", "recommendation", "credit", "outbound", "upsell", ""]:
        res = dropout_usage_allowed(bad)
        assert res["allowed"] is False
        assert res["rule"] == "COACHING-ONLY"
        assert "陪跑用途規範" in res["reason"]

    # Check analytics risk actions
    an = _load_json("analytics.json")
    for tier in an["risk"]["tiers"]:
        for act in tier["actions"]:
            for kw in FORBIDDEN_PRODUCT_KEYWORDS:
                assert kw not in act, f"Forbidden financial keyword '{kw}' found in analytics action: {act}"

    # Check all 80 sample profile actions
    sp = _load_json("sample_profiles.json")
    for p in sp["profiles"]:
        for act in p["actions"]:
            for kw in FORBIDDEN_PRODUCT_KEYWORDS:
                assert kw not in act, f"Forbidden financial keyword '{kw}' found in profile action: {act}"


def test_legacy_compliance_rules_unchanged():
    user_no_mkt = {
        "uid": "u_nomkt",
        "persona": "starter",
        "days_since_onboard": 120,
        "consent_data": True,
        "consent_marketing": False,
        **{f"{isl}_env_level": 2 for isl in ISLANDS},
        **{f"{isl}_calc_30d": 0 for isl in ISLANDS},
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS},
    }
    assert allowed(user_no_mkt, "savings", "product")["rule"] == "CONSENT-MKT"
    assert allowed(user_no_mkt, "savings", "education")["allowed"] is True

    user_low_loan = dict(user_no_mkt, consent_marketing=True, loan_env_level=1, loan_quiz_best=50)
    assert allowed(user_low_loan, "loan", "product")["rule"] == "LOAN-RESPONSIBLE"


# ================= 4. 隱私檢查（不含真實個資欄位） =================

def test_privacy_no_pii_fields():
    # Check runners.parquet columns
    runners = pd.read_parquet(os.path.join(DATA_DIR, "runners.parquet"))
    runner_cols = {c.lower() for c in runners.columns}
    assert runner_cols.isdisjoint(PII_FIELD_NAMES), f"PII columns found in runners.parquet: {runner_cols & PII_FIELD_NAMES}"

    # Check all exported JSON files for PII keys (note: clusters.json uses 'name' for cluster label like '穩定型', not person name)
    for fname in ["model_lr.json", "metrics.json", "analytics.json", "sample_profiles.json"]:
        data = _load_json(fname)
        keys = _collect_all_keys(data)
        bad = keys & PII_FIELD_NAMES
        assert not bad, f"PII-like keys found in {fname}: {bad}"
