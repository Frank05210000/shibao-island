"""
ml/rules.py: Rule engine, segment classification, and constraint gating.
Implements M02, M06, D003 loan restrictions and allowed(user, island, action).
Serves as the rule baseline for ranking and compliance eligibility checks.
"""

import numpy as np
import pandas as pd

ISLANDS = ["savings", "payment", "credit", "invest", "loan", "insure", "fx", "trust"]

def get_m06_segment(user):
    """
    Assign M06 segment to a user snapshot row.
    Evaluated strictly in priority order: S01 -> S02 -> ... -> S08 -> S00.
    """
    # S01: 高意向 - 近 30 天任一島試算 >= 3 次
    max_calc_30d = max((user.get(f"{isl}_calc_30d", 0) or 0) for isl in ISLANDS)
    if max_calc_30d >= 3:
        return "S01", "高意向"

    # Island knowledge levels
    env_levels = [user.get(f"{isl}_env_level", 0) or 0 for isl in ISLANDS]
    avg_env = sum(env_levels) / len(env_levels)
    days_onboard = user.get("days_since_onboard", 0) or 0

    # S02: 新手起步 - 開戶 < 90 天 AND 各島知識 <= 1
    if days_onboard < 90 and all(lv <= 1 for lv in env_levels):
        return "S02", "新手起步"

    # S03: 有錢不懂 - 資產區間高 (senior 或 family) AND 平均知識 <= 1
    is_high_asset = (user.get("persona") in ["senior", "family"])
    if is_high_asset and avg_env <= 1.0:
        return "S03", "有錢不懂"

    # S04: 潛力新星 - 平均知識 >= 2 AND 資產區間低 (student 或 starter)
    is_low_asset = (user.get("persona") in ["student", "starter"])
    if avg_env >= 1.8 and is_low_asset:
        return "S04", "潛力新星"

    # S05: 存多未投資 - 存款持有 (或 high savings visits) AND 投資知識 == 0
    savings_held = (user.get("initial_holding_savings", 0) > 0 or user.get("holding_savings", 0) > 0)
    invest_know = user.get("invest_env_level", 0) or 0
    if savings_held and invest_know == 0:
        return "S05", "存多未投資"

    # S06: 房貸家庭 - 貸款持有 AND 保險知識 <= 1
    loan_held = (user.get("initial_holding_loan", 0) > 0 or user.get("holding_loan", 0) > 0)
    insure_know = user.get("insure_env_level", 0) or 0
    if loan_held and insure_know <= 1:
        return "S06", "房貸家庭"

    # S07: 刷卡上班族 - 卡片持有 AND 存款知識 <= 1
    credit_held = (user.get("initial_holding_credit", 0) > 0 or user.get("holding_credit", 0) > 0)
    savings_know = user.get("savings_env_level", 0) or 0
    if credit_held and savings_know <= 1:
        return "S07", "刷卡上班族"

    # S08: 屆退規劃 - 年齡層 >= 55 (senior) AND 投資、保險知識 >= 2 AND 無信託
    is_senior = (user.get("persona") == "senior")
    trust_held = (user.get("initial_holding_trust", 0) > 0 or user.get("holding_trust", 0) > 0)
    if is_senior and invest_know >= 2 and insure_know >= 2 and not trust_held:
        return "S08", "屆退規劃"

    return "S00", "一般客群"

def allowed(user, island, action) -> dict:
    """
    Check whether an action is allowed for a user and island under compliance rules,
    M06 segment prohibitions, and D003 loan restrictions.

    Returns dict:
      {
        "allowed": bool,
        "rule": str,       # Stable rule code (e.g. 'OK', 'CONSENT-DATA', 'CONSENT-MKT', 'HELD', 'D003-LOAN', 'M06-S02', etc.)
        "reason": str      # Human readable explanation in Traditional Chinese
      }
    """
    # 1. Base privacy consent checks
    if not user.get("consent_data", True):
        return {
            "allowed": False,
            "rule": "CONSENT-DATA",
            "reason": "未取得基礎資料利用同意，停止所有推薦"
        }

    is_commercial = action in [
        "product", "service", "intent", "phone_marketing",
        "outbound", "cash_advance", "installment", "high_risk_product"
    ]
    if is_commercial:
        if not user.get("consent_marketing", False):
            return {
                "allowed": False,
                "rule": "CONSENT-MKT",
                "reason": "未取得個人化行銷同意，禁止推薦金融商品"
            }

    # 2. Holdings eligibility check: cannot push initial product if already held or already converted before T
    if action in ["product", "service", "intent"]:
        already_held = (user.get(f"initial_holding_{island}", 0) > 0 or user.get(f"holding_{island}", 0) > 0)
        intent_before = bool(user.get(f"{island}_intent_before_T", 0) == 1)
        if already_held or intent_before:
            return {
                "allowed": False,
                "rule": "HELD",
                "reason": "已持有或已申辦該項金融服務，不重複推廣首次申辦"
            }

    # 3. D003 貸款限制 (D003 Loan Restrictions: 不鼓勵多借)
    if island == "loan":
        if action in ["product", "service", "intent"]:
            loan_quiz = user.get("loan_quiz_best", 0) or 0
            loan_know = user.get("loan_env_level", 0) or 0
            if loan_quiz < 70 or loan_know < 2:
                return {
                    "allowed": False,
                    "rule": "D003-LOAN",
                    "reason": "貸款知識或測驗未達門檻，落實 D003 責任金融不主動推借貸"
                }

    # 4. S07 刷卡上班族 禁止事項：卡片持有且存款知識 <= 1 禁止推預借現金、分期
    if island == "credit" and action in ["cash_advance", "installment"]:
        credit_held = (user.get("initial_holding_credit", 0) > 0 or user.get("holding_credit", 0) > 0)
        savings_know = user.get("savings_env_level", 0) or 0
        if credit_held and savings_know <= 1:
            return {
                "allowed": False,
                "rule": "M06-S07",
                "reason": "信用卡持有且儲蓄知識不足，禁止推廣預借現金與分期"
            }

    # 5. Segment Prohibitions (M06)
    seg_code, _ = get_m06_segment(user)

    if seg_code == "S01":
        # S01 禁止：未經特別同意的電話行銷
        if action in ["phone_marketing", "outbound"]:
            return {
                "allowed": False,
                "rule": "M06-S01",
                "reason": "高意向客群未經特別同意禁止進行電話行銷"
            }

    elif seg_code == "S02":
        # S02 新手起步 禁止：推貸款或投資商品
        if island in ["loan", "invest"] and action in ["product", "service", "intent", "high_risk_product"]:
            return {
                "allowed": False,
                "rule": "M06-S02",
                "reason": "新手起步期客群，禁止推廣貸款或投資商品"
            }

    elif seg_code == "S03":
        # S03 有錢不懂 禁止：推複雜或高風險商品
        if action == "high_risk_product" or (island in ["invest", "fx"] and action in ["product", "service"]):
            if (user.get(f"{island}_env_level", 0) or 0) < 2:
                return {
                    "allowed": False,
                    "rule": "M06-S03",
                    "reason": "有錢不懂客群知識未達標前，禁止推廣高風險商品"
                }

    elif seg_code == "S04":
        # S04 潛力新星 禁止：推借貸
        if island == "loan" and action in ["product", "service", "intent"]:
            return {
                "allowed": False,
                "rule": "M06-S04",
                "reason": "潛力新星客群，禁止推廣借貸產品"
            }

    elif seg_code == "S05":
        # S05 存多未投資 禁止：跳過教育直接推商品
        if island == "invest" and action in ["product", "service", "intent"]:
            if (user.get("invest_env_level", 0) or 0) == 0:
                return {
                    "allowed": False,
                    "rule": "M06-S05",
                    "reason": "存多未投資客群，禁止跳過教育直接推廣投資商品"
                }

    elif seg_code == "S06":
        # S06 房貸家庭 禁止：綁售保險
        if action == "bundled_insurance":
            return {
                "allowed": False,
                "rule": "M06-S06",
                "reason": "房貸家庭客群，禁止搭售或綁售保險商品"
            }

    elif seg_code == "S07":
        if island == "credit" and action in ["cash_advance", "installment"]:
            return {
                "allowed": False,
                "rule": "M06-S07",
                "reason": "刷卡上班族客群，禁止推廣預借現金或分期業務"
            }

    return {
        "allowed": True,
        "rule": "OK",
        "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"
    }

def rule_predict_intent_score(user, island, apply_gate=False) -> float:
    """
    Rule baseline score for service_intent probability on a specific island.
    Note: apply_gate=False by default for fair apples-to-apples offline benchmark
    comparison against ungated ML models (production always enforces allowed() separately).
    Returns a score between 0.0 and 1.0.
    """
    if apply_gate:
        gate = allowed(user, island, "product")
        if not gate["allowed"]:
            return 0.0

    score = 0.05 # base prior

    # Heuristic signals from M02 / M06 / M07
    # 1. Calc in last 30d
    calc_cnt = user.get(f"{island}_calc_30d", 0) or 0
    score += min(0.35, calc_cnt * 0.12)

    # 2. Detail views in last 30d
    detail_cnt = user.get(f"{island}_detail_view_30d", 0) or 0
    score += min(0.25, detail_cnt * 0.08)

    # 3. Organic visits in last 30d
    org_visits = user.get(f"{island}_visit_organic_30d", 0) or 0
    score += min(0.20, org_visits * 0.04)

    # 4. High quiz score
    quiz_score = user.get(f"{island}_quiz_best", 0) or 0
    if quiz_score >= 80:
        score += 0.10

    # 5. Persona route alignment
    persona = user.get("persona")
    if persona == "starter" and island in ["savings", "credit", "invest"]:
        score += 0.08
    elif persona == "family" and island in ["insure", "loan", "trust"]:
        score += 0.08
    elif persona == "student" and island in ["payment", "savings"]:
        score += 0.08
    elif persona == "senior" and island in ["trust", "insure"]:
        score += 0.08

    return float(np.clip(score, 0.0, 1.0))

def rule_predict_edu_score(user, island) -> float:
    """
    Rule baseline score for education label (quiz >= 70 in next 30d).
    """
    if not user.get("consent_data", False):
        return 0.0

    score = 0.10
    curr_quiz = user.get(f"{island}_quiz_best", 0) or 0
    if curr_quiz >= 60:
        score += 0.40
    elif user.get(f"{island}_quiz_attempted", 0) == 1:
        score += 0.20

    act_days = user.get("active_days_30d", 0) or 0
    score += min(0.30, act_days * 0.02)

    if user.get(f"{island}_read", 0) == 1:
        score += 0.15

    return float(np.clip(score, 0.0, 1.0))


def dropout_usage_allowed(purpose) -> dict:
    """
    D020 流失風險分數用途閘門：
    理財馬拉松流失預測分數僅可用於陪跑（coaching），
    嚴禁用於行銷（marketing）、商品推薦（recommendation）或授信（credit）等用途。
    """
    p = str(purpose).strip().lower() if purpose is not None else ""
    if p == "coaching":
        return {
            "allowed": True,
            "rule": "D020-COACHING-ONLY",
            "reason": "符合 D020 規範：流失風險分數僅用於理財馬拉松陪跑協助（提醒、調降月目標、推薦學習模組）"
        }
    return {
        "allowed": False,
        "rule": "D020-COACHING-ONLY",
        "reason": f"違反 D020 規範：流失風險分數僅限用於陪跑（coaching），禁止用於「{p or 'unknown'}」等行銷、商品推薦或授信用途"
    }


def rule_dropout_score(features) -> float:
    """
    理財馬拉松第 6 個月前流失風險之規則基準分數（0.0–1.0）。
    與 js/ai/rules.js 的 ruleDropoutScore / rule_dropout_score 完全一致。
    """
    features = features or {}
    score = 0.10

    log_days_m2 = float(features.get("log_days_m2", 0) or 0)
    if log_days_m2 < 3:
        score += 0.30
    elif log_days_m2 < 6:
        score += 0.22
    elif log_days_m2 < 10:
        score += 0.10

    days_since_last = float(features.get("days_since_last_log", 60) if features.get("days_since_last_log") is not None else 60)
    if days_since_last > 21:
        score += 0.25
    elif days_since_last > 14:
        score += 0.18
    elif days_since_last > 7:
        score += 0.08

    save_slope = float(features.get("save_slope", 0.0) or 0.0)
    if save_slope < -0.4:
        score += 0.14
    elif save_slope < -0.15:
        score += 0.07

    hit_m2 = int(features.get("hit_m2", 0) or 0)
    hit_m1 = int(features.get("hit_m1", 0) or 0)
    if hit_m2 == 0:
        score += 0.08
    if hit_m1 == 0:
        score += 0.04

    main_done = int(features.get("main_modules_done", 0) or 0)
    if main_done == 0:
        score += 0.06

    has_budget = int(features.get("has_budget", 0) or 0)
    if has_budget == 0:
        score += 0.03

    return float(max(0.0, min(1.0, score)))


if __name__ == "__main__":
    # Test cases
    test_user_s02 = {
        "uid": "u_test",
        "persona": "student",
        "days_since_onboard": 30,
        "consent_data": True,
        "consent_marketing": True,
        **{f"{isl}_env_level": 1 for isl in ISLANDS},
        **{f"{isl}_calc_30d": 0 for isl in ISLANDS},
        **{f"initial_holding_{isl}": 0 for isl in ISLANDS}
    }
    seg, seg_name = get_m06_segment(test_user_s02)
    print(f"Test User S02 Segment: {seg} ({seg_name})")
    res_loan = allowed(test_user_s02, 'loan', 'product')
    print(f"- Allowed loan product: {res_loan}")
    res_invest = allowed(test_user_s02, 'invest', 'product')
    print(f"- Allowed invest product: {res_invest}")
    res_savings = allowed(test_user_s02, 'savings', 'product')
    print(f"- Allowed savings product: {res_savings}")
    print(f"- Dropout coaching gate: {dropout_usage_allowed('coaching')}")
    print(f"- Dropout marketing gate: {dropout_usage_allowed('marketing')}")
    print(f"- Rule dropout score (high risk): {rule_dropout_score({'log_days_m2': 4, 'days_since_last_log': 18, 'save_slope': -0.5, 'hit_m1': 1, 'hit_m2': 0, 'main_modules_done': 0, 'has_budget': 0}):.4f}")
