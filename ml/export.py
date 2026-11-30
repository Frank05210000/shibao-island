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

def generate_model_version(data_path, seed=42, n_users=50000):
    hasher = hashlib.md5()
    if os.path.exists(data_path):
        hasher.update(str(os.path.getsize(data_path)).encode())
        hasher.update(str(os.path.getmtime(data_path)).encode())
    hasher.update(str(seed).encode())
    hasher.update(str(n_users).encode())
    short_hash = hasher.hexdigest()[:8]
    return f"2026-11-30-seed{seed}-n{n_users}-{short_hash}"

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
            interest_8d = {k: 0.125 for k in ISLANDS}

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

def run_export_pipeline(data_path="ml/data/snapshots.parquet", out_dir="assets/ml/", seed=42, n_users=50000):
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
    print("\n[Export Step 3/4] Exporting models and metrics...")
    export_model_lr(island_results, os.path.join(out_dir, "model_lr.json"), model_version)
    export_metrics(summary_df, island_results, os.path.join(out_dir, "metrics.json"), model_version)

    # 4. Export Sample Profiles
    print("\n[Export Step 4/4] Exporting sample profiles with 4-step traces...")
    export_sample_profiles(df, island_results, os.path.join(out_dir, "sample_profiles.json"), model_version, n_samples=80, seed=seed)

    total_size = sum(
        os.path.getsize(os.path.join(out_dir, f))
        for f in ["clusters.json", "model_lr.json", "metrics.json", "sample_profiles.json"]
        if os.path.exists(os.path.join(out_dir, f))
    )
    print(f"\nAll artifacts exported to {out_dir}. Total size: {total_size / (1024 * 1024):.2f} MB (< 1.0 MB target).")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Export ML models and profiles to assets/ml/")
    parser.add_argument("--data", type=str, default="ml/data/snapshots.parquet")
    parser.add_argument("--out", type=str, default="assets/ml/")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--n", type=int, default=50000)
    args = parser.parse_args()

    run_export_pipeline(data_path=args.data, out_dir=args.out, seed=args.seed, n_users=args.n)
