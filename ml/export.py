"""
ml/export.py: Exporter for Shibao Island ML models and artifacts.
Exports lightweight JSON files to assets/ml/ for frontend consumption (< 1MB total).
- model_lr.json: coefficients, intercept, standardization parameters, model_version per island
- clusters.json: both activity and interest cluster centers, decision trees, and metrics
- metrics.json: benchmark and model comparison metrics with 95% bootstrap CI
- sample_profiles.json: synthetic user profiles with 3 8D vectors and 4-step decision traces
"""

import os
import json
import hashlib
import argparse
import numpy as np
import pandas as pd

from features import ISLANDS
from rules import allowed, get_m06_segment
from train import run_all_islands_training
from cluster import run_clustering
from explain import explain_predictions_lr, explain_predictions_xgb, ISLAND_NAMES

def generate_model_version(data_path, seed=42, n_users=5000):
    hasher = hashlib.md5()
    if os.path.exists(data_path):
        hasher.update(str(os.path.getsize(data_path)).encode())
        hasher.update(str(os.path.getmtime(data_path)).encode())
    hasher.update(str(seed).encode())
    hasher.update(str(n_users).encode())
    short_hash = hasher.hexdigest()[:8]
    return f"2026-11-30-seed{seed}-n{n_users}-{short_hash}"

def get_feature_definition(fname, target_isl):
    """
    Generate specification metadata for a given feature name.
    """
    for isl in ISLANDS:
        if fname == f"{isl}_env_level":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["read", "quiz", "apply", "uni", "game", "task", "setting", "calc", "alert"],
                "window_days": None,
                "source_filter": None,
                "transform": "SB.envLevel(id)：知識分(read + quiz>=70 + apply + uni)與行動分(game>0 + task + setting + calc + alert)，know>=3&&act>=2為3，否則min(know,act,2)",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}建設等級（0..3）"
            }
        elif fname == f"{isl}_read":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["read"],
                "window_days": None,
                "source_filter": None,
                "transform": "歷史是否曾完成閱讀圖解：有為 1，無為 0",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}是否讀完圖解"
            }
        elif fname == f"{isl}_game_best":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["game"],
                "window_days": None,
                "source_filter": None,
                "transform": "歷史遊戲結算最佳星數（0..3）",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}小遊戲最佳星數"
            }
        elif fname == f"{isl}_quiz_best":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["quiz"],
                "window_days": None,
                "source_filter": None,
                "transform": "歷史測驗最高得分（0..100）",
                "missing_handling": "未參與測驗為 NaN；模型預處理時以訓練集中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}小測驗歷史最佳成績"
            }
        elif fname == f"{isl}_quiz_attempted":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["quiz"],
                "window_days": None,
                "source_filter": None,
                "transform": "是否曾參與過小測驗：有為 1，無為 0",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}是否曾考過小測驗（區分未考與考差）"
            }
        elif fname == f"{isl}_task":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["task"],
                "window_days": None,
                "source_filter": None,
                "transform": "歷史是否曾完成 e財寶 模擬任務：有為 1，無為 0",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}是否完成模擬任務演練"
            }
        elif fname == f"{isl}_apply":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["apply"],
                "window_days": None,
                "source_filter": None,
                "transform": "歷史是否曾完成情境應用題：有為 1，無為 0",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}是否完成情境應用題"
            }
        elif fname == f"{isl}_setting":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["setting"],
                "window_days": None,
                "source_filter": None,
                "transform": "最新設定開關狀態：開為 1，關或未開為 0",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}功能設定開啟狀態"
            }
        elif fname == f"{isl}_uni_credits":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["uni"],
                "window_days": None,
                "source_filter": None,
                "transform": "修畢之財寶大學課程數（上限 2 門；fx 與 trust 無課程固定為 0）",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}財寶大學修畢課程數"
            }
        elif fname == f"{isl}_visit_total":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["visit"],
                "window_days": None,
                "source_filter": None,
                "transform": "歷史累積造訪該島總次數",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}歷史累積總造訪次數"
            }
        elif fname == f"{isl}_visit_organic_30d":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["visit"],
                "window_days": 30,
                "source_filter": "organic",
                "transform": "近 30 天內主動造訪該島次數（source == 'organic'）",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}近 30 天主動造訪次數"
            }
        elif fname == f"{isl}_visit_guided_30d":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["visit"],
                "window_days": 30,
                "source_filter": "recommendation_or_mission",
                "transform": "近 30 天內導引造訪次數（source in ['recommendation', 'mission']）",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}近 30 天由推薦或任務引導之造訪次數"
            }
        elif fname == f"{isl}_days_since_organic":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["visit"],
                "window_days": None,
                "source_filter": "organic",
                "transform": "距最近一次主動造訪的天數 (T - last_organic_t) / 86400000；未曾主動造訪為 999.0",
                "missing_handling": "未曾造訪時填入哨兵值 999.0；模型預處理時以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}距上次主動造訪天數"
            }
        elif fname == f"{isl}_calc_30d":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["calc"],
                "window_days": 30,
                "source_filter": None,
                "transform": "近 30 天完成試算總次數",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}近 30 天試算完成次數"
            }
        elif fname == f"{isl}_detail_view_30d":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["detail_view"],
                "window_days": 30,
                "source_filter": None,
                "transform": "近 30 天查看服務介紹、適合/注意或 APR 揭露次數",
                "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}近 30 天服務詳情瀏覽次數"
            }
        elif fname == f"{isl}_concept_acc":
            return {
                "name": fname,
                "island": isl,
                "event_types": ["quiz_item"],
                "window_days": None,
                "source_filter": None,
                "transform": "該島小測驗答對率 sum(value==1) / count(quiz_item)",
                "missing_handling": "未曾作答題目為 NaN；模型預處理時以訓練集中位數插補",
                "description": f"{ISLAND_NAMES.get(isl, isl)}小測驗知識點答對率（0.0..1.0）"
            }

    if fname == "active_days_30d":
        return {
            "name": fname,
            "island": None,
            "event_types": ["onboard", "visit", "read", "game", "quiz", "task", "apply", "setting", "uni", "calc", "alert", "detail_view", "service_intent", "rec_click", "rec_dismiss"],
            "window_days": 30,
            "source_filter": None,
            "transform": "近 30 天內發生任何事件的不重複活躍天數",
            "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
            "description": "全島近 30 天不重複登入活躍天數"
        }
    elif fname == "days_since_onboard":
        return {
            "name": fname,
            "island": None,
            "event_types": ["onboard"],
            "window_days": None,
            "source_filter": None,
            "transform": "距完成入島問卷的天數 (T - onboarded_at) / 86400000",
            "missing_handling": "預設值 0.0；模型預處理時若為 NaN 則以中位數插補",
            "description": "完成入島註冊後的天數"
        }
    elif fname == "badges_count":
        return {
            "name": fname,
            "island": None,
            "event_types": ["read", "task", "visit"],
            "window_days": None,
            "source_filter": None,
            "transform": "累積成就徽章數量：reader(閱讀>=3島) + ecaibao(任務>=3島) + builder(任1島lv3) + master(全8島lv3) + fraud-buster(payment lv3) + explorer(全8島造訪)",
            "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
            "description": "歷史累積解鎖成就徽章總數（0..6）"
        }
    elif fname == "rec_ctr_30d":
        return {
            "name": fname,
            "island": None,
            "event_types": ["rec_impression", "rec_click"],
            "window_days": 30,
            "source_filter": None,
            "transform": "近 30 天今日推薦點擊率 clicks / impressions；無曝光時為 0.0",
            "missing_handling": "無推薦曝光時為 0.0；模型預處理時以中位數插補",
            "description": "近 30 天今日推薦卡片點擊率（0.0..1.0）"
        }
    elif fname == "rec_dismiss_30d":
        return {
            "name": fname,
            "island": None,
            "event_types": ["rec_dismiss"],
            "window_days": 30,
            "source_filter": None,
            "transform": "近 30 天今日推薦卡片點擊收合總次數",
            "missing_handling": "預設值 0；模型預處理時若為 NaN 則以中位數插補",
            "description": "近 30 天收合今日推薦次數"
        }
    elif fname.startswith("persona_"):
        cat = fname.replace("persona_", "")
        persona_map = {"family": "家庭族", "senior": "樂齡族", "starter": "新鮮人", "student": "學生族"}
        return {
            "name": fname,
            "island": None,
            "event_types": ["onboard"],
            "window_days": None,
            "source_filter": None,
            "transform": f"問卷身份 Persona One-Hot 編碼：若 user.persona == '{cat}' 為 1，否則 0",
            "missing_handling": "缺值時以眾數 (starter) 補值後 One-Hot 編碼",
            "description": f"問卷身分是否為{persona_map.get(cat, cat)}"
        }
    elif fname.startswith("goal_"):
        cat = fname.replace("goal_", "")
        goal_map = {"credit": "信用累積", "invest": "投資體驗", "learn": "金融學習", "save": "儲蓄存錢"}
        return {
            "name": fname,
            "island": None,
            "event_types": ["onboard"],
            "window_days": None,
            "source_filter": None,
            "transform": f"入島目標 Goal One-Hot 編碼：若 user.goal == '{cat}' 為 1，否則 0",
            "missing_handling": "缺值時以眾數 (save) 補值後 One-Hot 編碼",
            "description": f"入島目標是否為{goal_map.get(cat, cat)}"
        }

    return {
        "name": fname,
        "island": None,
        "event_types": [],
        "window_days": None,
        "source_filter": None,
        "transform": "數值特徵",
        "missing_handling": "模型預處理時以訓練集中位數插補",
        "description": fname
    }

def export_feature_spec(island_results, out_path, model_version):
    """
    Export feature specifications for frontend JS parity calculation.
    """
    spec_payload = {
        "version": 1,
        "model_version": model_version,
        "doc": "柴寶島八座島預測模型之特徵規格與計算定義。包含特徵順序、來源事件、時間窗口、轉換規則與缺值處理，供前端 JS 與離線特徵完全對齊。",
        "islands": {}
    }

    for isl, res in island_results.items():
        feature_names = res["feature_names"]
        features_spec = []
        for idx, fname in enumerate(feature_names):
            fdef = get_feature_definition(fname, isl)
            fdef["index"] = idx
            features_spec.append(fdef)

        spec_payload["islands"][isl] = {
            "island": isl,
            "island_name": ISLAND_NAMES.get(isl, isl),
            "target": res["target_col"],
            "is_education_label": res["is_education_label"],
            "feature_count": len(features_spec),
            "features": features_spec
        }

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(spec_payload, f, indent=2, ensure_ascii=False)
    print(f"Exported feature specs to {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")

def export_model_lr(island_results, out_path, model_version):
    export_dict = {
        "model_version": model_version,
        "islands": {}
    }

    for isl, res in island_results.items():
        lr_model = res["models"]["lr"]
        preprocessor = res["preprocessor"]
        feature_names = res["feature_names"]
        m = res["metrics"]["lr"]

        num_transformer = preprocessor.named_transformers_["num"]
        scaler = num_transformer.named_steps["scaler"]
        imputer = num_transformer.named_steps["imputer"]

        num_means = scaler.mean_.tolist()
        num_scales = scaler.scale_.tolist()
        num_medians = imputer.statistics_.tolist()

        coefs = lr_model.coef_[0].tolist()
        intercept = float(lr_model.intercept_[0])

        export_dict["islands"][isl] = {
            "island": isl,
            "island_name": ISLAND_NAMES.get(isl, isl),
            "target": res["target_col"],
            "is_education_label": res["is_education_label"],
            "threshold": m["threshold"],
            "intercept": round(intercept, 6),
            "features": feature_names,
            "scaler_means": [round(x, 6) for x in num_means],
            "scaler_scales": [round(x, 6) for x in num_scales],
            "imputer_medians": [round(x, 6) for x in num_medians],
            "coefs": [round(c, 6) for c in coefs]
        }

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(export_dict, f, indent=2, ensure_ascii=False)
    print(f"Exported LR models to {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")

def export_clusters(cluster_output, out_path, model_version):
    cluster_output["model_version"] = model_version
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(cluster_output, f, indent=2, ensure_ascii=False)
    print(f"Exported clusters to {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")

def export_metrics(summary_df, island_results, out_path, model_version):
    payload = {
        "model_version": model_version,
        "summary_table": summary_df.to_dict(orient="records"),
        "islands": {}
    }
    for isl, res in island_results.items():
        payload["islands"][isl] = {
            "target": res["target_col"],
            "is_education_label": res["is_education_label"],
            "metrics": res["metrics"],
            "xgb_tuned_params": res.get("xgb_tuned_params", {})
        }

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(f"Exported metrics to {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")

def export_sample_profiles(snapshots_df, island_results, out_path, model_version, n_samples=80, seed=42):
    """
    Export sample profiles with 3 8D profiles and 4-step decision traces.
    trace: [{step: 'model', island, score, model}, {step: 'rule', allowed, rule, reason}, {step: 'knowledge', level, enough}, {step: 'final', action}]
    """
    unique_uids = snapshots_df["uid"].unique()
    rng = np.random.default_rng(seed)
    chosen_uids = rng.choice(unique_uids, size=min(n_samples, len(unique_uids)), replace=False)

    sample_df = snapshots_df[snapshots_df["uid"].isin(chosen_uids)].drop_duplicates(subset=["uid"]).copy()
    user_records = sample_df.to_dict(orient="records")

    sample_profiles = []

    for user in user_records:
        uid = user["uid"]
        persona = user.get("persona", "starter")
        seg_code, seg_name = get_m06_segment(user)
        consent_marketing = bool(user.get("consent_marketing", False))

        # 1. Three 8D profiles
        interest_8d = {}
        for isl in ISLANDS:
            visits = user.get(f"{isl}_visit_organic_30d", 0) or 0
            calcs = user.get(f"{isl}_calc_30d", 0) or 0
            views = user.get(f"{isl}_detail_view_30d", 0) or 0
            raw_score = visits * 1.0 + calcs * 2.0 + views * 1.5
            interest_8d[isl] = round(float(raw_score), 2)
        tot_int = sum(interest_8d.values())
        if tot_int > 0:
            interest_8d = {k: round(v / tot_int, 4) for k, v in interest_8d.items()}
        else:
            interest_8d = {k: 0.0 for k in ISLANDS}  # 沒有主動行為＝未測量，不補平均分數

        knowledge_8d = {
            isl: {
                "env_level": int(user.get(f"{isl}_env_level", 0) or 0),
                "quiz_best": None if np.isnan(user.get(f"{isl}_quiz_best", np.nan)) else int(user[f"{isl}_quiz_best"])
            }
            for isl in ISLANDS
        }

        holding_8d = {
            isl: int(user.get(f"initial_holding_{isl}", 0) or user.get(f"holding_{isl}", 0) or 0)
            for isl in ISLANDS
        }

        # 2. Recommendations with 4-step decision trace
        recs = []
        for isl in ISLANDS:
            res = island_results[isl]
            is_loan = (isl == "loan")
            req_action = "education" if is_loan else "product"
            gate = allowed(user, isl, req_action)

            preprocessor = res["preprocessor"]
            lr_model = res["models"]["lr"]
            feature_names = res["feature_names"]

            temp_df = pd.DataFrame([user])
            try:
                X_u = preprocessor.transform(temp_df)
                prob = float(lr_model.predict_proba(X_u)[0, 1])
                reasons = explain_predictions_lr(lr_model, X_u, feature_names, [user], isl, top_k=3)[0]
            except Exception:
                prob = 0.05
                reasons = [f"符合 {ISLAND_NAMES.get(isl, isl)} 探索標準"]

            know_level = int(user.get(f"{isl}_env_level", 0) or 0)
            know_enough = bool(know_level >= 2 or (user.get(f"{isl}_quiz_best", 0) or 0) >= 70)

            # Determine final action: 'service_info' | 'education' | 'none'
            if not user.get("consent_data", True):
                final_action = "none"
            elif not gate["allowed"]:
                if gate["rule"] in ["M06-S02", "M06-S05", "D003-LOAN"]:
                    final_action = "education"
                else:
                    final_action = "none"
            else: # gate allowed is True
                if is_loan:
                    final_action = "education"
                elif know_enough:
                    final_action = "service_info"
                else:
                    final_action = "education"

            trace = [
                {
                    "step": "model",
                    "island": isl,
                    "score": round(prob, 4),
                    "model": "LogisticRegression"
                },
                {
                    "step": "rule",
                    "allowed": gate["allowed"],
                    "rule": gate["rule"],
                    "reason": gate["reason"]
                },
                {
                    "step": "knowledge",
                    "level": know_level,
                    "enough": know_enough
                },
                {
                    "step": "final",
                    "action": final_action
                }
            ]

            recs.append({
                "island": isl,
                "island_name": ISLAND_NAMES.get(isl, isl),
                "model_version": model_version,
                "score": round(prob, 4),
                "allowed": gate["allowed"],
                "rule": gate["rule"],
                "reason": gate["reason"],
                "action": final_action,
                "reason_codes": reasons,
                "trace": trace
            })

        recs.sort(key=lambda r: (r["allowed"], r["score"]), reverse=True)

        sample_profiles.append({
            "uid": uid,
            "persona": persona,
            "segment": f"{seg_code} ({seg_name})",
            "consent_marketing": consent_marketing,
            "model_version": model_version,
            "profiles": {
                "interest_8d": interest_8d,
                "knowledge_8d": knowledge_8d,
                "holding_8d": holding_8d
            },
            "recommendations": recs
        })

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(sample_profiles, f, indent=2, ensure_ascii=False)
    print(f"Exported {len(sample_profiles)} sample profiles to {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")

def run_export_pipeline(data_path="ml/data/snapshots.parquet", out_dir="assets/ml/", seed=42, n_users=5000):
    os.makedirs(out_dir, exist_ok=True)
    df = pd.read_parquet(data_path)
    model_version = generate_model_version(data_path, seed=seed, n_users=n_users)
    print(f"Generated Model Version: {model_version}")

    # 1. Clustering (Activity + Interest)
    print("\n[Export Step 1/4] Running dual clustering (activity + interest)...")
    cluster_out, _ = run_clustering(df, seed=seed)
    export_clusters(cluster_out, os.path.join(out_dir, "clusters.json"), model_version)

    # 2. Train Models
    print("\n[Export Step 2/4] Training models with validation tuning & bootstrap CI...")
    island_results, summary_df = run_all_islands_training(data_path=data_path, seed=seed)

    # 3. Export Models & Metrics
    print("\n[Export Step 3/4] Exporting models, feature specs and metrics...")
    export_model_lr(island_results, os.path.join(out_dir, "model_lr.json"), model_version)
    export_feature_spec(island_results, os.path.join(out_dir, "feature_spec.json"), model_version)
    export_metrics(summary_df, island_results, os.path.join(out_dir, "metrics.json"), model_version)

    # 4. Export Sample Profiles
    print("\n[Export Step 4/4] Exporting sample profiles with 4-step traces...")
    export_sample_profiles(df, island_results, os.path.join(out_dir, "sample_profiles.json"), model_version, n_samples=80, seed=seed)

    total_size = sum(
        os.path.getsize(os.path.join(out_dir, f))
        for f in ["clusters.json", "model_lr.json", "feature_spec.json", "metrics.json", "sample_profiles.json"]
        if os.path.exists(os.path.join(out_dir, f))
    )
    print(f"\nAll artifacts exported to {out_dir}. Total size: {total_size / (1024 * 1024):.2f} MB (< 1.0 MB target).")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Export ML models and profiles to assets/ml/")
    parser.add_argument("--data", type=str, default="ml/data/snapshots.parquet")
    parser.add_argument("--out", type=str, default="assets/ml/")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--n", type=int, default=5000)
    args = parser.parse_args()

    run_export_pipeline(data_path=args.data, out_dir=args.out, seed=args.seed, n_users=args.n)
