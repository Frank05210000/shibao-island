"""
ml/explain.py: Explainability and coaching action helpers for Financial Marathon
Dropout Prediction.

Strictly enforces D020: all recommended actions are coaching-only (reminders,
monthly target adjustments, learning module nudges, Shibao encouragement).
Zero financial product recommendations or sales terminology.
"""

import numpy as np

FEATURE_LABELS = {
    "log_days_m1": "第 1 月記帳天數",
    "log_days_m2": "第 2 月記帳天數",
    "hit_m1": "第 1 月是否達標",
    "hit_m2": "第 2 月是否達標",
    "save_ratio_m1": "第 1 月儲蓄達成率",
    "save_ratio_m2": "第 2 月儲蓄達成率",
    "save_slope": "儲蓄達成率變化斜率",
    "days_since_last_log": "距最後一次記帳天數",
    "main_modules_done": "主線學習模組完成數",
    "quiz_avg": "學習測驗平均分數",
    "has_budget": "是否設定消費預算",
    "consent_service": "是否同意陪跑服務",
    "target_months": "計畫目標月數",
    "scenario_wealth": "情境：存錢與財富累積",
    "scenario_travel": "情境：出國旅遊",
    "scenario_house": "情境：買房置產",
    "scenario_car": "情境：買車計畫",
}

FORBIDDEN_PRODUCT_KEYWORDS = [
    "貸款",
    "信用卡",
    "基金",
    "保險",
    "外匯",
    "申辦",
    "開戶",
    "定存",
    "信託",
    "借貸",
    "分期",
    "預借現金",
    "推銷",
    "行銷",
    "金融商品",
]

TIER_COACHING_ACTIONS = {
    "low": [
        "發送柴寶週報鼓勵訊息，肯定穩定的記帳與儲蓄節奏",
        "推薦該情境下一站主線學習模組，持續累積知識徽章",
    ],
    "mid": [
        "開啟每週記帳提醒與月目標進度回顧通知",
        "推薦該情境下一站學習模組，並引導檢視日常預算分類",
        "發送柴寶陪跑打氣訊息，協助找回記帳節奏",
    ],
    "high": [
        "建議彈性調降每月儲蓄目標或拉長計畫月數，減輕中斷壓力",
        "啟動每週記帳提醒與三日未記帳關懷提示",
        "推薦該情境入門學習模組，搭配柴寶一對一陪跑訊息",
    ],
}


def get_feature_label(fname):
    return FEATURE_LABELS.get(fname, fname)


def extract_top_reasons(contributions, top_k=3):
    """
    From a list of {feature, value, contribution} dicts, select the top_k most
    influential features (sorted by absolute contribution descending) with Chinese labels.
    """
    valid = [c for c in contributions if abs(float(c.get("contribution", 0.0))) > 1e-6]
    valid.sort(key=lambda c: abs(float(c["contribution"])), reverse=True)
    out = []
    for item in valid[:top_k]:
        fname = item["feature"]
        out.append({
            "feature": fname,
            "label": get_feature_label(fname),
            "contribution": round(float(item["contribution"]), 4),
        })
    return out


def coaching_actions_for_profile(tier, features=None):
    """
    Return tailored coaching-only actions (D020 compliant) for a runner profile.
    """
    features = features or {}
    actions = []

    if tier == "high":
        if float(features.get("save_ratio_m2", 1.0)) < 0.8 or float(features.get("save_slope", 0.0)) < -0.2:
            actions.append("建議彈性調降每月儲蓄目標 15–25%，維持可持續的馬拉松節奏")
        if int(features.get("days_since_last_log", 0)) > 10 or int(features.get("log_days_m2", 0)) < 8:
            actions.append("啟動每週記帳提醒與三日未記帳關懷通知，幫助重啟記帳習慣")
        if int(features.get("main_modules_done", 0)) < 4:
            next_station = int(features.get("main_modules_done", 0)) + 1
            actions.append(f"推薦完成該情境第 {next_station} 站主線學習模組，搭配柴寶陪跑訊息")
        if not actions:
            actions = list(TIER_COACHING_ACTIONS["high"])
    elif tier == "mid":
        actions.append("開啟每週記帳提醒與月底結餘回顧提示")
        if int(features.get("has_budget", 0)) == 0:
            actions.append("引導建立餐飲與日常消費分類預算，降低月底超支風險")
        if int(features.get("main_modules_done", 0)) < 4:
            next_station = int(features.get("main_modules_done", 0)) + 1
            actions.append(f"推薦該情境第 {next_station} 站學習模組並推送柴寶打氣訊息")
        else:
            actions.append("發送柴寶陪跑鼓勵訊息，維持穩定儲蓄進度")
    else:
        actions.append("發送柴寶週報肯定訊息，記錄連續達標里程碑")
        if int(features.get("main_modules_done", 0)) < 4:
            next_station = int(features.get("main_modules_done", 0)) + 1
            actions.append(f"推薦探索該情境第 {next_station} 站學習模組，深化理財觀念")
        else:
            actions.append("邀請自由探索支線學習模組，持續保持良好記帳習慣")

    return actions
