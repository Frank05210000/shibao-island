"""
ml/train.py: Single-model training & evaluation for Financial Marathon Dropout Prediction.
Compares:
  1. Rule baseline (rule_dropout_score)
  2. Calibrated Logistic Regression (StandardScaler + scenario one-hot + Platt calibration on valid)
  3. XGBoost (tuned on valid PR-AUC, offline benchmark only)

Evaluates on test split:
  - PR-AUC with 95% uid-clustered bootstrap CI (calc_pr_auc_bootstrap_ci)
  - ROC-AUC
  - Brier Score
  - 10-bin calibration curve & cumulative gain curve

Also provides score_dropout(features, model_dict) with exact 1:1 parity to js/ai/score.js.
"""

import os
import json
import math
import argparse
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score, average_precision_score, brier_score_loss
import xgboost as xgb

from features import NUMERIC_FEATURES, SCENARIOS
from rules import rule_dropout_score
from explain import get_feature_label

MODEL_VERSION = "2026-12-02-marathon-v1"

RISK_TIERS = [
    {"tier": "low", "label": "低風險（穩定陪跑）", "lo": 0.0, "hi": 0.20},
    {"tier": "mid", "label": "中風險（提醒關懷）", "lo": 0.20, "hi": 0.50},
    {"tier": "high", "label": "高風險（主動陪跑）", "lo": 0.50, "hi": 1.0},
]


def calc_pr_auc_bootstrap_ci(y_true, y_prob, uids=None, n_bootstrap=200, seed=42):
    """
    Compute 95% user-clustered bootstrap confidence interval for PR-AUC.
    When uids is provided, resamples unique users (so correlated rows stay together).
    Returns (ci_lower, ci_upper).
    """
    y_true = np.asarray(y_true)
    y_prob = np.asarray(y_prob)
    n = len(y_true)
    n_pos = np.sum(y_true)

    if n_pos == 0 or n_pos == n:
        base = float(average_precision_score(y_true, y_prob)) if n_pos > 0 else 0.0
        return round(base, 4), round(base, 4)

    rng = np.random.default_rng(seed)
    scores = []

    if uids is not None and len(uids) == n:
        uids_arr = np.asarray(uids)
        uniq_uids = np.unique(uids_arr)
        uid_to_idx = {}
        for pos_i, u in enumerate(uids_arr):
            uid_to_idx.setdefault(u, []).append(pos_i)
        idx_groups = [uid_to_idx[u] for u in uniq_uids]
        n_groups = len(idx_groups)
        for _ in range(n_bootstrap):
            sampled_groups = rng.integers(0, n_groups, size=n_groups)
            idx = [i for g in sampled_groups for i in idx_groups[g]]
            sample_true = y_true[idx]
            if np.sum(sample_true) == 0 or np.sum(sample_true) == len(sample_true):
                continue
            try:
                scores.append(average_precision_score(sample_true, y_prob[idx]))
            except Exception:
                continue
    else:
        for _ in range(n_bootstrap):
            idx = rng.choice(n, size=n, replace=True)
            sample_true = y_true[idx]
            if np.sum(sample_true) == 0 or np.sum(sample_true) == n:
                continue
            try:
                scores.append(average_precision_score(sample_true, y_prob[idx]))
            except Exception:
                continue

    if len(scores) < 30:
        base = float(average_precision_score(y_true, y_prob))
        return round(base, 4), round(base, 4)

    ci_low = float(np.percentile(scores, 2.5))
    ci_high = float(np.percentile(scores, 97.5))
    return round(ci_low, 4), round(ci_high, 4)


def _design_matrix(df, scaler=None):
    """
    Build standardized numeric + fixed-order scenario one-hot feature matrix.
    Returns (X, feature_names, scaler).
    """
    X_num_raw = df[NUMERIC_FEATURES].to_numpy(dtype=float)
    if scaler is None:
        scaler = StandardScaler()
        X_num = scaler.fit_transform(X_num_raw)
    else:
        X_num = scaler.transform(X_num_raw)

    sc_arr = df["scenario"].astype(str).to_numpy()
    X_cat = np.column_stack([(sc_arr == sc).astype(float) for sc in SCENARIOS])
    X = np.hstack([X_num, X_cat])
    feature_names = list(NUMERIC_FEATURES) + [f"scenario_{sc}" for sc in SCENARIOS]
    return X, feature_names, scaler


def score_dropout(features, model):
    """
    Score a single runner feature dict using exported model_lr.json parameters.
    Exact 1:1 parity with js/ai/score.js AIScore.dropoutScore(features, model).

    Returns:
      {
        "score": float,
        "tier": "low" | "mid" | "high",
        "contributions": [{ "feature": str, "value": float, "contribution": float }]
      }
    """
    features = features or {}
    numeric_cfg = model.get("numeric") or {}
    coef_map = model.get("coef") or {}
    feat_list = model.get("features") or []

    z = float(model.get("intercept", 0.0))
    contributions = []

    for fname in feat_list:
        w = float(coef_map.get(fname, 0.0))
        if fname in numeric_cfg:
            cfg = numeric_cfg[fname]
            mean = float(cfg.get("mean", 0.0))
            std = float(cfg.get("std", 1.0)) or 1.0
            raw = features.get(fname)
            if raw is None or (isinstance(raw, float) and math.isnan(raw)):
                val = mean
            else:
                val = float(raw)
            scaled = (val - mean) / std
            contrib = scaled * w
            z += contrib
            contributions.append({
                "feature": fname,
                "value": val,
                "contribution": contrib,
            })
        elif fname.startswith("scenario_"):
            sc_val = fname[len("scenario_"):]
            ind = 1.0 if str(features.get("scenario", "")) == sc_val else 0.0
            contrib = ind * w
            z += contrib
            contributions.append({
                "feature": fname,
                "value": ind,
                "contribution": contrib,
            })
        else:
            val = float(features.get(fname, 0.0) or 0.0)
            contrib = val * w
            z += contrib
            contributions.append({
                "feature": fname,
                "value": val,
                "contribution": contrib,
            })

    cal = model.get("calibration") or {}
    if cal.get("method") == "platt":
        z_cal = float(cal.get("a", 1.0)) * z + float(cal.get("b", 0.0))
        score = 1.0 / (1.0 + math.exp(-max(-30.0, min(30.0, z_cal))))
    else:
        score = 1.0 / (1.0 + math.exp(-max(-30.0, min(30.0, z))))

    tiers = model.get("tiers") or RISK_TIERS
    assigned_tier = tiers[-1]["tier"]
    for idx, t in enumerate(tiers):
        lo = float(t["lo"])
        hi = float(t["hi"])
        if idx == len(tiers) - 1:
            if score >= lo:
                assigned_tier = t["tier"]
                break
        else:
            if lo <= score < hi:
                assigned_tier = t["tier"]
                break
    if score < float(tiers[0]["lo"]):
        assigned_tier = tiers[0]["tier"]

    return {
        "score": float(score),
        "tier": assigned_tier,
        "contributions": contributions,
    }


def _compute_calibration_bins(y_true, y_prob, n_bins=10):
    """Compute 10-bin calibration curve [{bin, pred, obs, n}]."""
    y_true = np.asarray(y_true, dtype=float)
    y_prob = np.asarray(y_prob, dtype=float)
    edges = np.linspace(0.0, 1.0, n_bins + 1)
    bins_out = []
    for i in range(n_bins):
        lo, hi = edges[i], edges[i + 1]
        if i == n_bins - 1:
            mask = (y_prob >= lo) & (y_prob <= hi)
        else:
            mask = (y_prob >= lo) & (y_prob < hi)
        cnt = int(mask.sum())
        if cnt > 0:
            pred = round(float(y_prob[mask].mean()), 4)
            obs = round(float(y_true[mask].mean()), 4)
        else:
            pred = round(float((lo + hi) / 2.0), 4)
            obs = 0.0
        bins_out.append({
            "bin": i + 1,
            "pred": pred,
            "obs": obs,
            "n": cnt,
        })
    return bins_out


def _compute_gain_curve(y_true, y_prob, step_pct=10):
    """Compute cumulative gain curve [{pct_contacted, pct_captured}]."""
    y_true = np.asarray(y_true, dtype=float)
    y_prob = np.asarray(y_prob, dtype=float)
    order = np.argsort(y_prob)[::-1]
    y_sorted = y_true[order]
    total_pos = float(y_sorted.sum())
    n = len(y_sorted)

    curve = [{"pct_contacted": 0.0, "pct_captured": 0.0}]
    for pct in range(step_pct, 101, step_pct):
        k = max(1, int(round(n * pct / 100.0)))
        captured = float(y_sorted[:k].sum()) / total_pos if total_pos > 0 else 0.0
        curve.append({
            "pct_contacted": round(pct / 100.0, 2),
            "pct_captured": round(captured, 4),
        })
    return curve


def _evaluate_model(model_id, label, y_true, y_prob, uids, seed=42):
    pr_auc = float(average_precision_score(y_true, y_prob))
    ci_lo, ci_hi = calc_pr_auc_bootstrap_ci(y_true, y_prob, uids=uids, n_bootstrap=200, seed=seed)
    roc_auc = float(roc_auc_score(y_true, y_prob))
    brier = float(brier_score_loss(y_true, y_prob))
    return {
        "id": model_id,
        "label": label,
        "pr_auc": round(pr_auc, 4),
        "ci_lo": round(ci_lo, 4),
        "ci_hi": round(ci_hi, 4),
        "roc_auc": round(roc_auc, 4),
        "brier": round(brier, 4),
    }


def _tune_xgboost(X_train, y_train, X_valid, y_valid, seed=42):
    candidates = [
        {"max_depth": 3, "learning_rate": 0.05, "subsample": 0.85, "colsample_bytree": 0.85, "min_child_weight": 5},
        {"max_depth": 4, "learning_rate": 0.05, "subsample": 0.85, "colsample_bytree": 0.85, "min_child_weight": 5},
        {"max_depth": 3, "learning_rate": 0.08, "subsample": 0.80, "colsample_bytree": 0.80, "min_child_weight": 3},
        {"max_depth": 5, "learning_rate": 0.03, "subsample": 0.80, "colsample_bytree": 0.85, "min_child_weight": 8},
    ]
    best_model = None
    best_ap = -1.0
    best_cfg = candidates[0]

    for cfg in candidates:
        clf = xgb.XGBClassifier(
            n_estimators=300,
            max_depth=cfg["max_depth"],
            learning_rate=cfg["learning_rate"],
            subsample=cfg["subsample"],
            colsample_bytree=cfg["colsample_bytree"],
            min_child_weight=cfg["min_child_weight"],
            eval_metric="aucpr",
            early_stopping_rounds=25,
            random_state=seed,
            n_jobs=2,
        )
        clf.fit(X_train, y_train, eval_set=[(X_valid, y_valid)], verbose=False)
        val_prob = clf.predict_proba(X_valid)[:, 1]
        ap = float(average_precision_score(y_valid, val_prob))
        if ap > best_ap:
            best_ap = ap
            best_model = clf
            best_cfg = cfg

    return best_model, best_cfg


def train_dropout_models(data_dir="ml/data", seed=42):
    snap_df = pd.read_parquet(os.path.join(data_dir, "snapshots.parquet"))

    train_df = snap_df[snap_df["split"] == "train"].reset_index(drop=True)
    valid_df = snap_df[snap_df["split"] == "valid"].reset_index(drop=True)
    test_df = snap_df[snap_df["split"] == "test"].reset_index(drop=True)

    X_train, feature_names, scaler = _design_matrix(train_df)
    X_valid, _, _ = _design_matrix(valid_df, scaler=scaler)
    X_test, _, _ = _design_matrix(test_df, scaler=scaler)

    y_train = train_df["dropout_6m"].to_numpy(dtype=int)
    y_valid = valid_df["dropout_6m"].to_numpy(dtype=int)
    y_test = test_df["dropout_6m"].to_numpy(dtype=int)
    uids_test = test_df["uid"].to_numpy()

    # 1. Rule Baseline
    rule_test = np.array([rule_dropout_score(row) for row in test_df.to_dict(orient="records")], dtype=float)

    # 2. Logistic Regression + Platt Calibration on valid
    lr = LogisticRegression(C=1.0, max_iter=1000, random_state=seed)
    lr.fit(X_train, y_train)

    z_valid = lr.decision_function(X_valid)
    platt = LogisticRegression(C=1e6, max_iter=500, random_state=seed)
    platt.fit(z_valid.reshape(-1, 1), y_valid)
    platt_a = float(platt.coef_[0][0])
    platt_b = float(platt.intercept_[0])

    # Build portable model_lr dictionary
    numeric_params = {}
    for idx, fname in enumerate(NUMERIC_FEATURES):
        numeric_params[fname] = {
            "mean": round(float(scaler.mean_[idx]), 6),
            "std": round(float(scaler.scale_[idx]), 6),
        }

    coef_dict = {
        fname: round(float(lr.coef_[0][idx]), 6)
        for idx, fname in enumerate(feature_names)
    }

    model_lr = {
        "model_version": MODEL_VERSION,
        "synthetic": True,
        "type": "dropout_lr",
        "features": feature_names,
        "numeric": numeric_params,
        "categorical": {"scenario": list(SCENARIOS)},
        "coef": coef_dict,
        "intercept": round(float(lr.intercept_[0]), 6),
        "calibration": {
            "method": "platt",
            "a": round(platt_a, 6),
            "b": round(platt_b, 6),
        },
        "tiers": [
            {"tier": t["tier"], "lo": t["lo"], "hi": t["hi"]}
            for t in RISK_TIERS
        ],
    }

    # Score test set using the EXACT exported model_lr params so metrics match browser runtime 100%
    test_records = test_df.to_dict(orient="records")
    lr_cal_res = [score_dropout(rec, model_lr) for rec in test_records]
    lr_cal_test = np.array([r["score"] for r in lr_cal_res], dtype=float)
    lr_cal_tiers = [r["tier"] for r in lr_cal_res]

    # 3. XGBoost (offline comparison only)
    xgb_model, xgb_cfg = _tune_xgboost(X_train, y_train, X_valid, y_valid, seed=seed)
    xgb_test = xgb_model.predict_proba(X_test)[:, 1]

    # Evaluate all 3 models on test set
    models_metrics = [
        _evaluate_model("rule", "規則基準", y_test, rule_test, uids_test, seed=seed),
        _evaluate_model("lr_cal", "校準邏輯斯迴歸", y_test, lr_cal_test, uids_test, seed=seed),
        _evaluate_model("xgb", "XGBoost（離線對照）", y_test, xgb_test, uids_test, seed=seed),
    ]

    calibration_bins = _compute_calibration_bins(y_test, lr_cal_test, n_bins=10)
    gain_curve = _compute_gain_curve(y_test, lr_cal_test, step_pct=10)

    feature_weights = sorted(
        [
            {
                "feature": fname,
                "label": get_feature_label(fname),
                "weight": round(float(coef_dict[fname]), 4),
            }
            for fname in feature_names
        ],
        key=lambda x: abs(x["weight"]),
        reverse=True,
    )

    metrics = {
        "model_version": MODEL_VERSION,
        "synthetic": True,
        "base_rate": round(float(y_test.mean()), 4),
        "n_test": int(len(y_test)),
        "models": models_metrics,
        "calibration": calibration_bins,
        "gain": gain_curve,
        "feature_weights": feature_weights,
    }

    # Save training artifacts
    artifacts = {
        "model_version": MODEL_VERSION,
        "model_lr": model_lr,
        "metrics": metrics,
        "xgb_best_cfg": xgb_cfg,
    }
    with open(os.path.join(data_dir, "train_artifacts.json"), "w", encoding="utf-8") as f:
        json.dump(artifacts, f, ensure_ascii=False, indent=2)

    test_scored = test_df.copy()
    test_scored["score_rule"] = np.round(rule_test, 6)
    test_scored["score_lr_cal"] = np.round(lr_cal_test, 6)
    test_scored["score_xgb"] = np.round(xgb_test, 6)
    test_scored["tier"] = lr_cal_tiers
    test_scored.to_parquet(os.path.join(data_dir, "test_scored.parquet"), index=False)

    return artifacts, test_scored


def main():
    parser = argparse.ArgumentParser(description="Train and evaluate marathon dropout models.")
    parser.add_argument("--data-dir", type=str, default="ml/data", help="Data directory")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    args = parser.parse_args()

    artifacts, _ = train_dropout_models(data_dir=args.data_dir, seed=args.seed)
    m = artifacts["metrics"]
    print(f"Test Set Evaluation (n={m['n_test']}, base_rate={m['base_rate']:.4f}):")
    for row in m["models"]:
        print(
            f"  - {row['id']:6s} ({row['label']}): "
            f"PR-AUC={row['pr_auc']:.4f} [95% CI: {row['ci_lo']:.4f}-{row['ci_hi']:.4f}] | "
            f"ROC-AUC={row['roc_auc']:.4f} | Brier={row['brier']:.4f}"
        )


if __name__ == "__main__":
    main()
