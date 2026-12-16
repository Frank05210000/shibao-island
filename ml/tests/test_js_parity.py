"""
ml/tests/test_js_parity.py: Verifies strict parity (tolerance 1e-6) between Python
ML modules and Node.js runtime modules:
  - ml/features.py (dropout_features) vs js/ai/features.js (AIFeatures.dropoutFeatures)
  - ml/train.py (score_dropout)       vs js/ai/score.js    (AIScore.dropoutScore)
  - ml/rules.py (dropout_usage_allowed, rule_dropout_score, allowed, get_m06_segment)
    vs js/ai/rules.js (AIRules.*)
"""

import os
import json
import subprocess
from datetime import datetime, timezone
import pytest

import ml.features as py_features
import ml.train as py_train
import ml.rules as py_rules

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODEL_LR_PATH = os.path.join(ROOT_DIR, "assets", "ml", "model_lr.json")


def _utc_ms(iso_date):
    dt = datetime.strptime(iso_date, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    return int(dt.timestamp() * 1000)


@pytest.fixture
def ledger_fixtures():
    """Four diverse marathon runner fixtures covering all edge cases."""
    # 1. Steady wealth runner at day 60, multiple entries/day, budget set, consent True
    f1 = {
        "plan": {
            "scenario": "wealth",
            "monthlySavingsTarget": 10000,
            "totalMonths": 24,
            "startDate": "2025-01-01",
        },
        "now": "2025-03-02",  # exact day 60
        "consent": {"service": True},
        "ledger": {
            "budgets": {"餐飲": 8000, "交通": 2000},
            "entries": [
                # Month 1 ([2025-01-01, 2025-01-31))
                {"id": "e1", "type": "income", "amount": 40000, "cat": "薪資", "pay": "轉帳", "date": "2025-01-05", "note": "", "t": _utc_ms("2025-01-05")},
                {"id": "e2", "type": "expense", "amount": 15000, "cat": "居住", "pay": "轉帳", "date": "2025-01-05", "note": "同日兩筆", "t": _utc_ms("2025-01-05") + 3600000},
                {"id": "e3", "type": "expense", "amount": 8000, "cat": "餐飲", "pay": "現金", "date": "2025-01-12", "note": "", "t": _utc_ms("2025-01-12")},
                {"id": "e4", "type": "expense", "amount": 5000, "cat": "購物", "pay": "刷卡", "date": "2025-01-25", "note": "", "t": _utc_ms("2025-01-25")},
                # Month 2 ([2025-01-31, 2025-03-02))
                {"id": "e5", "type": "income", "amount": 42000, "cat": "薪資", "pay": "轉帳", "date": "2025-02-05", "note": "", "t": _utc_ms("2025-02-05")},
                {"id": "e6", "type": "expense", "amount": 15000, "cat": "居住", "pay": "轉帳", "date": "2025-02-06", "note": "", "t": _utc_ms("2025-02-06")},
                {"id": "e7", "type": "expense", "amount": 11000, "cat": "餐飲", "pay": "現金", "date": "2025-02-20", "note": "", "t": _utc_ms("2025-02-20")},
                {"id": "e8", "type": "expense", "amount": 3000, "cat": "交通", "pay": "行動支付", "date": "2025-02-28", "note": "", "t": _utc_ms("2025-02-28")},
            ],
        },
        "quest": {
            "scenario": "wealth",
            "modules": {
                "wealth:savings": {"story": True, "knowledge": True, "task": True, "sim": True, "quiz": 90, "done": True, "t": _utc_ms("2025-01-15")},
                "wealth:credit": {"story": True, "knowledge": True, "task": True, "sim": True, "quiz": 80, "done": True, "t": _utc_ms("2025-02-18")},
                "wealth:fx": {"story": True, "knowledge": True, "task": False, "sim": False, "quiz": 70, "done": True, "t": _utc_ms("2025-02-22")},  # side island
            },
        },
    }

    # 2. Sprint-then-stall travel runner queried AFTER day 60 (must ignore day >= 60 entries & quests!)
    f2 = {
        "plan": {
            "scenario": "travel",
            "monthlySavingsTarget": 8000,
            "totalMonths": 6,
            "startDate": "2025-03-01",
        },
        "now": "2025-06-15",  # > day 60; snap should clamp at 2025-04-30 (day 60)
        "consent": {"service": False},
        "ledger": {
            "budgets": {"餐飲": 0},
            "entries": [
                # Month 1: huge oversaving (save_ratio clipped at 3.0)
                {"id": "t1", "type": "income", "amount": 50000, "cat": "薪資", "pay": "轉帳", "date": "2025-03-03", "note": "", "t": _utc_ms("2025-03-03")},
                {"id": "t2", "type": "expense", "amount": 10000, "cat": "餐飲", "pay": "現金", "date": "2025-03-10", "note": "", "t": _utc_ms("2025-03-10")},
                # Month 2: sparse, deficit (clipped at -1.0)
                {"id": "t3", "type": "expense", "amount": 12000, "cat": "購物", "pay": "刷卡", "date": "2025-04-02", "note": "", "t": _utc_ms("2025-04-02")},
                # Day 60+ future entries (MUST be excluded!)
                {"id": "t_future", "type": "income", "amount": 99999, "cat": "薪資", "pay": "轉帳", "date": "2025-04-30", "note": "day60", "t": _utc_ms("2025-04-30")},
                {"id": "t_future2", "type": "income", "amount": 99999, "cat": "薪資", "pay": "轉帳", "date": "2025-05-10", "note": "day70", "t": _utc_ms("2025-05-10")},
            ],
        },
        "quest": {
            "scenario": "travel",
            "modules": {
                "travel:savings": {"story": True, "knowledge": True, "task": True, "sim": True, "quiz": 65, "done": True, "t": _utc_ms("2025-03-20")},
                # Future completion after day 60 (MUST be excluded!)
                "travel:insure": {"story": True, "knowledge": True, "task": True, "sim": True, "quiz": 100, "done": True, "t": _utc_ms("2025-05-05")},
            },
        },
    }

    # 3. Early car runner before day 30 (now = day 15 -> m2 not reached, should be 0)
    f3 = {
        "plan": {
            "scenario": "car",
            "monthlySavingsTarget": 10500,
            "totalMonths": 24,
            "startDate": "2025-05-01",
        },
        "now": "2025-05-16",  # day 15 (< 30)
        "consent": {"service": True},
        "ledger": {
            "budgets": {"交通": 4000},
            "entries": [
                {"id": "c1", "type": "income", "amount": 35000, "cat": "薪資", "pay": "轉帳", "date": "2025-05-05", "note": "", "t": _utc_ms("2025-05-05")},
                {"id": "c2", "type": "expense", "amount": 28000, "cat": "居住", "pay": "轉帳", "date": "2025-05-16", "note": "today", "t": _utc_ms("2025-05-16")},
            ],
        },
        "quest": {
            "scenario": "car",
            "modules": {
                "car:savings": {"story": True, "knowledge": True, "task": False, "sim": False, "quiz": 75, "done": False, "t": _utc_ms("2025-05-16")},
            },
        },
    }

    # 4. Empty house runner (no entries, no quest)
    f4 = {
        "plan": {
            "scenario": "house",
            "monthlySavingsTarget": 25000,
            "totalMonths": 60,
            "startDate": "2025-02-01",
        },
        "now": "2025-04-02",
        "consent": {"service": False},
        "ledger": {"entries": [], "budgets": {}},
        "quest": {"scenario": "house", "modules": {}},
    }

    # 5. Payday auto-transfer runner: savings come from goal-account deposits, not ledger balance
    f5 = {
        "plan": {
            "scenario": "travel",
            "monthlySavingsTarget": 10000,
            "totalMonths": 6,
            "startDate": "2026-12-17",
        },
        "now": "2027-02-05",
        "consent": {"service": True},
        "ledger": {
            "budgets": {},
            "entries": [
                {"id": "d1", "type": "expense", "amount": 120, "cat": "food", "pay": "cash", "date": "2026-12-17", "note": "", "t": _utc_ms("2026-12-17")},
            ],
        },
        "quest": {"scenario": "travel", "modules": {}},
        "deposits": [
            {"date": "2027-01-05", "amount": 10000},
            {"date": "2027-02-05", "amount": 6000},
            {"date": "2027-03-05", "amount": 10000},
        ],
    }

    return [f1, f2, f3, f4, f5]


def _run_node(code, payload):
    proc = subprocess.run(
        ["node", "-e", code],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        check=True,
        cwd=ROOT_DIR,
    )
    return json.loads(proc.stdout)


def test_dropout_features_and_score_parity(ledger_fixtures):
    assert os.path.exists(MODEL_LR_PATH), "assets/ml/model_lr.json must exist before parity tests"
    with open(MODEL_LR_PATH, "r", encoding="utf-8") as f:
        model_lr = json.load(f)

    js_script = """
    const fs = require('fs');
    const AIFeatures = require('./js/ai/features.js');
    const AIScore = require('./js/ai/score.js');
    const AIRules = require('./js/ai/rules.js');
    const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
    const out = input.fixtures.map(fx => {
      const feats = AIFeatures.dropoutFeatures(fx);
      const scored = AIScore.dropoutScore(feats, input.model);
      const ruleScore = AIRules.ruleDropoutScore(feats);
      return { feats, scored, ruleScore };
    });
    process.stdout.write(JSON.stringify(out));
    """
    js_results = _run_node(js_script, {"fixtures": ledger_fixtures, "model": model_lr})

    for idx, (fx, js_res) in enumerate(zip(ledger_fixtures, js_results)):
        py_feats = py_features.dropout_features(fx)
        js_feats = js_res["feats"]

        assert set(py_feats.keys()) == set(js_feats.keys()), f"Feature keys mismatch on fixture {idx}"
        for k, py_v in py_feats.items():
            js_v = js_feats[k]
            if isinstance(py_v, (int, float)):
                assert abs(py_v - js_v) <= 1e-6, f"Fixture {idx} feature '{k}': py={py_v}, js={js_v}"
            else:
                assert py_v == js_v, f"Fixture {idx} feature '{k}': py={py_v}, js={js_v}"

        # Score parity
        py_scored = py_train.score_dropout(py_feats, model_lr)
        js_scored = js_res["scored"]
        assert abs(py_scored["score"] - js_scored["score"]) <= 1e-6, (
            f"Fixture {idx} score mismatch: py={py_scored['score']}, js={js_scored['score']}"
        )
        assert py_scored["tier"] == js_scored["tier"], (
            f"Fixture {idx} tier mismatch: py={py_scored['tier']}, js={js_scored['tier']}"
        )
        assert len(py_scored["contributions"]) == len(js_scored["contributions"])
        for c_py, c_js in zip(py_scored["contributions"], js_scored["contributions"]):
            assert c_py["feature"] == c_js["feature"]
            assert abs(c_py["value"] - c_js["value"]) <= 1e-6
            assert abs(c_py["contribution"] - c_js["contribution"]) <= 1e-6

        # Rule dropout baseline score parity
        py_rule = py_rules.rule_dropout_score(py_feats)
        js_rule = js_res["ruleScore"]
        assert abs(py_rule - js_rule) <= 1e-6, f"Fixture {idx} rule score mismatch: py={py_rule}, js={js_rule}"


def test_dropout_usage_gate_parity():
    purposes = ["coaching", "COACHING", "marketing", "recommendation", "credit", "sales", "", None]
    js_script = """
    const fs = require('fs');
    const AIRules = require('./js/ai/rules.js');
    const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
    const out = input.purposes.map(p => AIRules.dropoutUsageAllowed(p));
    process.stdout.write(JSON.stringify(out));
    """
    js_out = _run_node(js_script, {"purposes": purposes})

    for purpose, js_res in zip(purposes, js_out):
        py_res = py_rules.dropout_usage_allowed(purpose)
        assert py_res == js_res, f"Purpose '{purpose}' mismatch: py={py_res}, js={js_res}"
        if purpose is not None and purpose.strip().lower() == "coaching":
            assert py_res["allowed"] is True
        else:
            assert py_res["allowed"] is False
            assert py_res["rule"] == "COACHING-ONLY"
            assert "陪跑用途規範" in py_res["reason"]


def test_legacy_rules_preserved_parity():
    """Confirm existing rules in ml/rules.py and js/ai/rules.js keep exact parity."""
    user = {
        "uid": "u_legacy",
        "persona": "student",
        "days_since_onboard": 30,
        "consent_data": True,
        "consent_marketing": True,
        **{f"{isl}_env_level": 1 for isl in py_rules.ISLANDS},
        **{f"{isl}_calc_30d": 0 for isl in py_rules.ISLANDS},
        **{f"initial_holding_{isl}": 0 for isl in py_rules.ISLANDS},
    }
    cases = [
        ("loan", "product"),
        ("invest", "product"),
        ("savings", "product"),
        ("loan", "education"),
    ]
    js_script = """
    const fs = require('fs');
    const AIRules = require('./js/ai/rules.js');
    const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
    const seg = AIRules.getM06Segment(input.user);
    const checks = input.cases.map(([isl, act]) => AIRules.allowed(input.user, isl, act));
    process.stdout.write(JSON.stringify({ seg, checks }));
    """
    js_res = _run_node(js_script, {"user": user, "cases": cases})
    assert list(py_rules.get_m06_segment(user)) == js_res["seg"]
    for (isl, act), js_chk in zip(cases, js_res["checks"]):
        py_chk = py_rules.allowed(user, isl, act)
        assert py_chk["allowed"] == js_chk["allowed"]
        assert py_chk["rule"] == js_chk["rule"]
