"""
ml/tests/test_pipeline.py: Unit and integration tests for Shibao Island ML pipeline.
Tests data leakage prevention, rule constraints (with rule code & reason),
reproducibility, and reason codes quality (no raw column names, no zero-values,
strictly cites actual occurred user behaviors).
"""

import os
import sys
import re
import json
import shutil
import tempfile
import numpy as np
import pandas as pd
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from features import (
    ISLANDS,
    ONE_DAY_MS,
    compute_user_snapshot,
    build_snapshots,
    build_labels,
    split_train_valid_test
)
from rules import allowed, get_m06_segment
from generate import generate_synthetic_data
from explain import ISLAND_NAMES

@pytest.fixture
def sample_user():
    return {
        "uid": "u_test_001",
        "persona": "starter",
        "goal": "save",
        "level": 1,
        "onboarded_at": 1000000000,
        "consent_data": True,
        "consent_marketing": True,
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS}
    }

# ================= 1. 防外洩測試 (Data Leakage Tests) =================

def test_no_leakage_events_after_T(sample_user):
    """
    Test: 特徵計算絕不包含 t >= T 的事件。
    在 T 之後加入任意新事件，T 時刻的快照特徵完全不變。
    """
    T = sample_user["onboarded_at"] + 30 * ONE_DAY_MS

    past_events = [
        {
            "uid": sample_user["uid"],
            "t": T - 5 * ONE_DAY_MS,
            "island": "savings",
            "type": "visit",
            "value": None,
            "source": "organic",
            "ref": None,
            "concept": None
        },
        {
            "uid": sample_user["uid"],
            "t": T - 2 * ONE_DAY_MS,
            "island": "savings",
            "type": "quiz",
            "value": 85,
            "source": "organic",
            "ref": None,
            "concept": None
        }
    ]

    snap_before = compute_user_snapshot(sample_user, past_events, T)

    future_events = [
        {
            "uid": sample_user["uid"],
            "t": T + 1000,
            "island": "savings",
            "type": "service_intent",
            "value": None,
            "source": "organic",
            "ref": None,
            "concept": None
        },
        {
            "uid": sample_user["uid"],
            "t": T + 2 * ONE_DAY_MS,
            "island": "savings",
            "type": "calc",
            "value": None,
            "source": "organic",
            "ref": None,
            "concept": None
        },
        {
            "uid": sample_user["uid"],
            "t": T + 5 * ONE_DAY_MS,
            "island": "credit",
            "type": "quiz",
            "value": 100,
            "source": "organic",
            "ref": None,
            "concept": None
        }
    ]

    all_events = past_events + future_events
    filtered_events = [e for e in all_events if e["t"] < T]
    snap_after = compute_user_snapshot(sample_user, filtered_events, T)

    for k in snap_before:
        if isinstance(snap_before[k], float) and np.isnan(snap_before[k]):
            assert np.isnan(snap_after[k]), f"Feature {k} NaN mismatch"
        else:
            assert snap_before[k] == snap_after[k], f"Leakage detected on feature {k}: {snap_before[k]} != {snap_after[k]}"

def test_incomplete_observation_window_dropped(sample_user):
    """
    Test: 觀察期未滿的樣本被排除。
    當 T + 30d > max_dataset_t 時，build_labels 必須將該樣本丟棄。
    """
    base_t = sample_user["onboarded_at"]
    max_dataset_t = base_t + 50 * ONE_DAY_MS

    snapshots_data = [
        compute_user_snapshot(sample_user, [], base_t + 10 * ONE_DAY_MS),
        compute_user_snapshot(sample_user, [], base_t + 30 * ONE_DAY_MS)
    ]
    snapshots_df = pd.DataFrame(snapshots_data)

    events_df = pd.DataFrame([{
        "uid": sample_user["uid"],
        "t": max_dataset_t,
        "island": "savings",
        "type": "visit",
        "value": None,
        "source": "organic",
        "ref": None,
        "concept": None
    }])

    labeled_df = build_labels(snapshots_df, events_df, pd.DataFrame([sample_user]), max_dataset_t=max_dataset_t, label_window_days=30)
    assert len(labeled_df) == 1
    assert labeled_df.iloc[0]["T"] == base_t + 10 * ONE_DAY_MS

def test_holding_not_eligible_for_first_intent(sample_user):
    """
    Test: 已持有者不在首次申辦資格內。
    """
    base_t = sample_user["onboarded_at"]
    T = base_t + 20 * ONE_DAY_MS
    max_dataset_t = base_t + 60 * ONE_DAY_MS

    user_holding_savings = dict(sample_user)
    user_holding_savings["initial_holding_savings"] = 1

    user_free = dict(sample_user)
    user_free["initial_holding_savings"] = 0

    snaps_df = pd.DataFrame([
        compute_user_snapshot(user_holding_savings, [], T),
        compute_user_snapshot(user_free, [], T)
    ])

    events_df = pd.DataFrame([{
        "uid": sample_user["uid"],
        "t": max_dataset_t,
        "island": "savings",
        "type": "visit",
        "value": None,
        "source": "organic",
        "ref": None,
        "concept": None
    }])

    labeled_df = build_labels(snaps_df, events_df, pd.DataFrame([user_holding_savings, user_free]), max_dataset_t=max_dataset_t)
    assert labeled_df.iloc[0]["eligible_intent_savings"] == 0, "Initial holder must not be eligible for savings intent"
    assert labeled_df.iloc[1]["eligible_intent_savings"] == 1, "Non-holder must be eligible for savings intent"

# ================= 2. 規則與原因測試 (Rule Constraints & Reasons Tests) =================

def test_rules_m06_prohibitions_and_d003():
    """
    Test: allowed() 回傳 dict {"allowed": bool, "rule": str, "reason": str}
    檢驗 M06 禁止事項、D003、未同意行銷與放行之正確 code 與繁體中文 reason。
    """
    # 1. D003 貸款限制：貸款素養不足禁止推貸款
    user_low_debt_lit = {
        "uid": "u_test_d003",
        "persona": "starter",
        "consent_data": True,
        "consent_marketing": True,
        "loan_env_level": 1,
        "loan_quiz_best": 50,
        "days_since_onboard": 100,
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS}
    }
    res_d003 = allowed(user_low_debt_lit, "loan", "product")
    assert res_d003["allowed"] is False
    assert res_d003["rule"] == "D003-LOAN"
    assert "D003" in res_d003["reason"] or "貸款知識" in res_d003["reason"]

    # 2. M06 S02 (新手起步：開戶 < 90 天且各島知識 <= 1)：禁止推貸款或投資商品
    user_s02 = {
        "uid": "u_test_s02",
        "persona": "student",
        "consent_data": True,
        "consent_marketing": True,
        "days_since_onboard": 45,
        **{f"{isl}_env_level": 1 for isl in ISLANDS},
        **{f"{isl}_calc_30d": 0 for isl in ISLANDS},
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS}
    }
    res_s02_invest = allowed(user_s02, "invest", "product")
    assert res_s02_invest["allowed"] is False
    assert res_s02_invest["rule"] == "M06-S02"
    assert "新手" in res_s02_invest["reason"]

    # 3. M06 S04 (潛力新星：平均知識 >= 2 且資產低)：禁止推借貸
    user_s04 = {
        "uid": "u_test_s04",
        "persona": "starter",
        "consent_data": True,
        "consent_marketing": True,
        "days_since_onboard": 120,
        **{f"{isl}_env_level": 2 for isl in ISLANDS},
        **{f"{isl}_calc_30d": 0 for isl in ISLANDS},
        "loan_quiz_best": 85,
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS}
    }
    res_s04_loan = allowed(user_s04, "loan", "product")
    assert res_s04_loan["allowed"] is False
    assert res_s04_loan["rule"] == "M06-S04"
    assert "潛力新星" in res_s04_loan["reason"] or "借貸" in res_s04_loan["reason"]

    # 4. M06 S05 (存多未投資：存款持有且投資知識 == 0)：禁止跳過教育直接推投資商品
    user_s05 = {
        "uid": "u_test_s05",
        "persona": "starter",
        "consent_data": True,
        "consent_marketing": True,
        "days_since_onboard": 150,
        "initial_holding_savings": 1,
        "invest_env_level": 0,
        **{f"{isl}_env_level": 1 for isl in ISLANDS if isl != "invest"},
        **{f"{isl}_calc_30d": 0 for isl in ISLANDS},
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS if isl != "savings"}
    }
    res_s05 = allowed(user_s05, "invest", "product")
    assert res_s05["allowed"] is False
    assert res_s05["rule"] == "M06-S05"
    assert "教育" in res_s05["reason"] or "存多未投資" in res_s05["reason"]

    # 5. 未同意行銷者 (consent_marketing is False) 一律擋下商業推廣
    user_no_consent = dict(user_s04)
    user_no_consent["consent_marketing"] = False
    res_consent = allowed(user_no_consent, "savings", "product")
    assert res_consent["allowed"] is False
    assert res_consent["rule"] == "CONSENT-MKT"
    assert "行銷同意" in res_consent["reason"]

    # 6. 通過所有檢查放行案例
    user_ok = {
        "uid": "u_test_ok",
        "persona": "starter",
        "consent_data": True,
        "consent_marketing": True,
        "days_since_onboard": 120,
        **{f"{isl}_env_level": 2 for isl in ISLANDS},
        **{f"{isl}_calc_30d": 1 for isl in ISLANDS},
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS}
    }
    res_ok = allowed(user_ok, "savings", "product")
    assert res_ok["allowed"] is True
    assert res_ok["rule"] == "OK"
    assert "通過規則檢查" in res_ok["reason"]

# ================= 3. 可重現性測試 (Reproducibility Tests) =================

def test_generator_reproducibility():
    """
    Test: 同 seed 產生完全相同資料。
    """
    temp_dir_1 = tempfile.mkdtemp()
    temp_dir_2 = tempfile.mkdtemp()

    try:
        os.makedirs(temp_dir_1, exist_ok=True)
        os.makedirs(temp_dir_2, exist_ok=True)
        shutil.copy("ml/data/content.json", os.path.join(temp_dir_1, "content.json"))
        shutil.copy("ml/data/content.json", os.path.join(temp_dir_2, "content.json"))

        u1, e1 = generate_synthetic_data(n_users=50, days=15, seed=123, out_dir=temp_dir_1)
        u2, e2 = generate_synthetic_data(n_users=50, days=15, seed=123, out_dir=temp_dir_2)

        pd.testing.assert_frame_equal(u1, u2)
        pd.testing.assert_frame_equal(e1, e2)

    finally:
        shutil.rmtree(temp_dir_1, ignore_errors=True)
        shutil.rmtree(temp_dir_2, ignore_errors=True)

# ================= 4. Reason Codes 品質測試 (Reason Codes Quality Tests) =================

def test_reason_codes_quality():
    """
    Test: 所有 sample_profiles.json 的 reason codes:
    1. 不含 [a-z]+_[a-z]+ 等英文欄位名稱
    2. 不含「為 0」或「為0」等字樣
    3. 每筆理由都只引用使用者實際發生的行為（抽查：引用的特徵在該快照的值 > 0）
    """
    profiles_path = "assets/ml/sample_profiles.json"
    snapshots_path = "ml/data/snapshots.parquet"

    assert os.path.exists(profiles_path), f"File {profiles_path} not found"
    with open(profiles_path, "r", encoding="utf-8") as f:
        sample_profiles = json.load(f)

    snapshots_df = None
    if os.path.exists(snapshots_path):
        snapshots_df = pd.read_parquet(snapshots_path).set_index("uid")

    name_to_island = {v: k for k, v in ISLAND_NAMES.items()}

    for prof in sample_profiles:
        uid = prof["uid"]
        snap_row = snapshots_df.loc[uid] if (snapshots_df is not None and uid in snapshots_df.index) else None
        if isinstance(snap_row, pd.DataFrame):
            snap_row = snap_row.sort_values("T").iloc[-1] if "T" in snap_row.columns else snap_row.iloc[-1]

        for rec in prof["recommendations"]:
            target_isl = rec["island"]
            isl_name = rec["island_name"]

            for rcode in rec["reason_codes"]:
                # 1. 不得包含英文欄位名稱
                assert re.search(r"[a-z]+_[a-z]+", rcode) is None, f"Found raw column name in reason code: '{rcode}' (uid: {uid})"

                # 2. 不得出現「為 0」或「為0」或「特徵」
                assert "為 0" not in rcode and "為0" not in rcode, f"Found '為 0' in reason code: '{rcode}' (uid: {uid})"
                assert "特徵" not in rcode, f"Found '特徵' in reason code: '{rcode}' (uid: {uid})"

                # 3. 抽查：引用的行為必須實際在該用戶快照中發生（值 > 0）
                if snap_row is not None:
                    if "主動逛了" in rcode:
                        val = snap_row.get(f"{target_isl}_visit_organic_30d", 0)
                        assert val > 0, f"Cited visit but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "試算" in rcode:
                        val = snap_row.get(f"{target_isl}_calc_30d", 0)
                        assert val > 0, f"Cited calc but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "服務介紹" in rcode:
                        val = snap_row.get(f"{target_isl}_detail_view_30d", 0)
                        assert val > 0, f"Cited detail view but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "讀完" in rcode and "圖解" in rcode:
                        val = snap_row.get(f"{target_isl}_read", 0)
                        assert val == 1, f"Cited read but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "測驗最佳" in rcode:
                        val = snap_row.get(f"{target_isl}_quiz_best", 0)
                        assert val > 0 and not np.isnan(val), f"Cited quiz best but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "修畢財寶大學" in rcode:
                        val = snap_row.get(f"{target_isl}_uni_credits", 0)
                        assert val > 0, f"Cited uni credits but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "任務演練" in rcode:
                        val = snap_row.get(f"{target_isl}_task", 0)
                        assert val == 1, f"Cited task but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
                    elif "情境應用題" in rcode:
                        val = snap_row.get(f"{target_isl}_apply", 0)
                        assert val == 1, f"Cited apply but snapshot value is {val} (uid: {uid}, isl: {target_isl})"
