"""
ml/explain.py: Model explainability and Reason Code generator.
Extracts top positive feature contributions via SHAP (for XGBoost)
and linear coefficients (for Logistic Regression).
Translates features into human-readable Chinese reason codes based STRICTLY
on actual behaviors performed by the user, adhering to L01 fair treatment.
"""

import numpy as np
import shap

ISLAND_NAMES = {
    "savings": "存錢果園",
    "payment": "支付港口",
    "credit": "信用卡山",
    "invest": "投資森林",
    "loan": "貸款峽谷",
    "insure": "保險燈塔",
    "fx": "外匯島",
    "trust": "信託島"
}

PERSONA_LABELS = {
    "student": "學生",
    "starter": "社會新鮮人",
    "family": "成家族",
    "senior": "樂齡族"
}

def format_whitelisted_reason(fname, raw_val, target_isl):
    """
    Format a feature into a verified Chinese reason code citing only actual behaviors.
    Returns formatted string if valid and actually occurred (value > 0), else None.
    """
    isl_name = ISLAND_NAMES.get(target_isl, target_isl)

    # 1. Target island specific features (strictly target_isl only)
    if fname == f"{target_isl}_calc_30d":
        if raw_val is not None and not np.isnan(raw_val) and raw_val > 0:
            return f"近 30 天在{isl_name}試算 {int(raw_val)} 次"

    elif fname == f"{target_isl}_detail_view_30d":
        if raw_val is not None and not np.isnan(raw_val) and raw_val > 0:
            return f"近 30 天查看{isl_name}服務介紹 {int(raw_val)} 次"

    elif fname == f"{target_isl}_visit_organic_30d":
        if raw_val is not None and not np.isnan(raw_val) and raw_val > 0:
            return f"近 30 天主動逛了{isl_name} {int(raw_val)} 次"

    elif fname == f"{target_isl}_read":
        if raw_val is not None and not np.isnan(raw_val) and int(raw_val) == 1:
            return f"讀完{isl_name}圖解"

    elif fname == f"{target_isl}_quiz_best":
        if raw_val is not None and not np.isnan(raw_val) and raw_val > 0:
            return f"{isl_name}測驗最佳 {int(raw_val)} 分"

    elif fname == f"{target_isl}_uni_credits":
        if raw_val is not None and not np.isnan(raw_val) and raw_val > 0:
            return f"修畢財寶大學{isl_name}相關課程 {int(raw_val)} 門"

    elif fname == f"{target_isl}_task":
        if raw_val is not None and not np.isnan(raw_val) and int(raw_val) == 1:
            return f"完成{isl_name}任務演練"

    elif fname == f"{target_isl}_apply":
        if raw_val is not None and not np.isnan(raw_val) and int(raw_val) == 1:
            return f"完成{isl_name}情境應用題"

    elif fname == f"{target_isl}_concept_acc":
        if raw_val is not None and not np.isnan(raw_val) and raw_val >= 0.6:
            return f"{isl_name}知識點正確率 {int(raw_val * 100)}%"

    # 2. Persona: citing only the user's explicit questionnaire choice (L01 Fair Treatment)
    elif fname.startswith("persona_"):
        persona_key = fname.replace("persona_", "")
        if raw_val is not None and not np.isnan(raw_val) and int(raw_val) == 1:
            label = PERSONA_LABELS.get(persona_key, persona_key)
            return f"入島問卷選擇「{label}」"

    return None

def extract_user_reasons(contributions, feature_names, raw_record, target_isl, top_k=3):
    """
    Select top positive reasons strictly based on actual occurred behaviors.
    If valid reasons < 2, appends '依相似使用者的行為推估'.
    Guarantees no English column names and no zero-value assertions.
    """
    sorted_indices = np.argsort(contributions)[::-1]
    reasons = []

    for idx in sorted_indices:
        if contributions[idx] <= 0:
            break
        if len(reasons) >= top_k:
            break

        fname = feature_names[idx]
        raw_val = raw_record.get(fname, None)
        # Check one-hot persona encoding if not in raw_record
        if raw_val is None and fname.startswith("persona_"):
            p_key = fname.replace("persona_", "")
            raw_val = 1 if raw_record.get("persona") == p_key else 0

        code = format_whitelisted_reason(fname, raw_val, target_isl)
        if code and code not in reasons:
            reasons.append(code)

    # When qualified reasons are less than 2, append standardized fallback
    if len(reasons) < 2:
        fallback = "依相似使用者的行為推估"
        if fallback not in reasons:
            reasons.append(fallback)

    return reasons

def explain_predictions_lr(lr_model, X_sample, feature_names, raw_records, target_isl, top_k=3):
    """
    Generate top reason codes using Logistic Regression linear contributions:
    contribution_j = X_scaled[j] * w_j
    """
    coefs = lr_model.coef_[0]
    all_reasons = []

    for i in range(len(X_sample)):
        x_vec = X_sample[i]
        raw_row = raw_records[i]
        contributions = x_vec * coefs

        reasons = extract_user_reasons(contributions, feature_names, raw_row, target_isl, top_k=top_k)
        all_reasons.append(reasons)

    return all_reasons

def explain_predictions_xgb(xgb_model, X_sample, feature_names, raw_records, target_isl, top_k=3):
    """
    Generate top reason codes using SHAP TreeExplainer for XGBoost.
    """
    explainer = shap.TreeExplainer(xgb_model)
    shap_vals = explainer.shap_values(X_sample)

    if isinstance(shap_vals, list):
        shap_vals = shap_vals[1]

    all_reasons = []
    for i in range(len(X_sample)):
        s_vec = shap_vals[i]
        raw_row = raw_records[i]

        reasons = extract_user_reasons(s_vec, feature_names, raw_row, target_isl, top_k=top_k)
        all_reasons.append(reasons)

    return all_reasons
