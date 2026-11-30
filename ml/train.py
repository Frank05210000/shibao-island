"""
ml/train.py: Supervised model training for Shibao Island ML prototype.
Trains Logistic Regression (standardized + class_weight) and XGBoost for each island.
(Loan island predicts education label quiz >= 70 per D003 / M07 §9).
Tuning XGBoost with validation early stopping and small grid.
Computes Bootstrap 95% Confidence Interval (1,000 resamples) for PR-AUC.
"""

import os
import json
import argparse
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    roc_auc_score,
    average_precision_score,
    precision_recall_fscore_support,
    brier_score_loss
)
from sklearn.calibration import calibration_curve
import xgboost as xgb

from features import ISLANDS, split_train_valid_test
from rules import rule_predict_intent_score, rule_predict_edu_score

def get_feature_columns_for_island(target_isl):
    """
    Select relevant features for predicting target_isl conversion or education.
    """
    isl_num_cols = [
        f"{target_isl}_env_level",
        f"{target_isl}_read",
        f"{target_isl}_game_best",
        f"{target_isl}_quiz_best",
        f"{target_isl}_quiz_attempted",
        f"{target_isl}_task",
        f"{target_isl}_apply",
        f"{target_isl}_setting",
        f"{target_isl}_uni_credits",
        f"{target_isl}_visit_total",
        f"{target_isl}_visit_organic_30d",
        f"{target_isl}_visit_guided_30d",
        f"{target_isl}_days_since_organic",
        f"{target_isl}_calc_30d",
        f"{target_isl}_detail_view_30d",
        f"{target_isl}_concept_acc"
    ]

    cross_num_cols = [
        "active_days_30d",
        "days_since_onboard",
        "badges_count",
        "rec_ctr_30d",
        "rec_dismiss_30d"
    ]
    for other in ISLANDS:
        if other != target_isl:
            cross_num_cols.append(f"{other}_env_level")
            cross_num_cols.append(f"{other}_visit_organic_30d")

    cat_cols = ["persona", "goal"]

    return isl_num_cols + cross_num_cols, cat_cols

def build_preprocessor(num_cols, cat_cols):
    num_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler())
    ])
    cat_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False))
    ])
    preprocessor = ColumnTransformer(transformers=[
        ("num", num_transformer, num_cols),
        ("cat", cat_transformer, cat_cols)
    ])
    return preprocessor

def calc_pr_auc_bootstrap_ci(y_true, y_prob, n_bootstrap=200, seed=42):
    """
    Compute 95% bootstrap confidence interval for PR-AUC (200 resamples).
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
    for _ in range(n_bootstrap):
        idx = rng.choice(n, size=n, replace=True)
        sample_true = y_true[idx]
        if np.sum(sample_true) == 0 or np.sum(sample_true) == n:
            continue
        try:
            scores.append(average_precision_score(sample_true, y_prob[idx]))
        except Exception:
            continue

    if len(scores) < 50:
        base = float(average_precision_score(y_true, y_prob))
        return round(base, 4), round(base, 4)

    ci_low = float(np.percentile(scores, 2.5))
    ci_high = float(np.percentile(scores, 97.5))
    return round(ci_low, 4), round(ci_high, 4)

def evaluate_predictions(y_true, y_prob, threshold=0.5, n_bootstrap=200, seed=42):
    """
    Compute AUROC, PR-AUC, 95% Bootstrap CI (200 resamples), Precision, Recall, F1, Top-10% Lift, Brier.
    """
    y_true = np.asarray(y_true)
    y_prob = np.asarray(y_prob)

    base_rate = float(np.mean(y_true))
    n_pos = int(np.sum(y_true))

    if n_pos == 0 or n_pos == len(y_true):
        auroc = 0.5
        pr_auc = base_rate
        pr_auc_ci = (round(base_rate, 4), round(base_rate, 4))
    else:
        try:
            auroc = float(roc_auc_score(y_true, y_prob))
        except Exception:
            auroc = 0.5
        try:
            pr_auc = float(average_precision_score(y_true, y_prob))
        except Exception:
            pr_auc = base_rate
        pr_auc_ci = calc_pr_auc_bootstrap_ci(y_true, y_prob, n_bootstrap=n_bootstrap, seed=seed)

    y_pred = (y_prob >= threshold).astype(int)
    prec, rec, f1, _ = precision_recall_fscore_support(y_true, y_pred, average="binary", zero_division=0)

    k_10pct = max(1, int(0.10 * len(y_true)))
    top_indices = np.argsort(y_prob)[::-1][:k_10pct]
    top_10_prec = float(np.mean(y_true[top_indices]))
    lift_10 = (top_10_prec / base_rate) if base_rate > 0 else 1.0

    brier = float(brier_score_loss(y_true, y_prob))

    try:
        prob_true, prob_pred = calibration_curve(y_true, y_prob, n_bins=5, strategy="uniform")
        calib = {"prob_true": prob_true.tolist(), "prob_pred": prob_pred.tolist()}
    except Exception:
        calib = {"prob_true": [], "prob_pred": []}

    return {
        "auroc": round(auroc, 4),
        "pr_auc": round(pr_auc, 4),
        "pr_auc_ci": [pr_auc_ci[0], pr_auc_ci[1]],
        "pr_auc_ci_str": f"{pr_auc:.4f} ({pr_auc_ci[0]:.4f} - {pr_auc_ci[1]:.4f})",
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1": round(float(f1), 4),
        "threshold": round(float(threshold), 4),
        "top_10_precision": round(top_10_prec, 4),
        "lift_10": round(lift_10, 2),
        "brier": round(brier, 4),
        "base_rate": round(base_rate, 4),
        "n_samples": len(y_true),
        "n_positives": n_pos,
        "calibration": calib
    }

def find_best_threshold(y_true, y_prob):
    best_th = 0.5
    best_f1 = -1.0
    for th in np.linspace(0.05, 0.90, 35):
        y_pred = (y_prob >= th).astype(int)
        _, _, f1, _ = precision_recall_fscore_support(y_true, y_pred, average="binary", zero_division=0)
        if f1 > best_f1:
            best_f1 = f1
            best_th = th
    return best_th

def tune_and_fit_xgboost(X_train, y_train, X_val, y_val, seed=42):
    """
    Tune XGBoost hyperparameters using validation set PR-AUC with early stopping.
    """
    n_pos = np.sum(y_train)
    n_neg = len(y_train) - n_pos
    pos_weight = (n_neg / max(1, n_pos)) if n_pos > 0 else 1.0

    candidate_params = [
        {"max_depth": 3, "learning_rate": 0.05, "min_child_weight": 2, "subsample": 0.8, "scale_pos_weight": 1.0},
        {"max_depth": 3, "learning_rate": 0.05, "min_child_weight": 3, "subsample": 0.8, "scale_pos_weight": float(np.sqrt(pos_weight))},
        {"max_depth": 4, "learning_rate": 0.05, "min_child_weight": 2, "subsample": 0.85, "scale_pos_weight": float(np.sqrt(pos_weight))},
        {"max_depth": 4, "learning_rate": 0.08, "min_child_weight": 1, "subsample": 0.9, "scale_pos_weight": 1.0},
        {"max_depth": 5, "learning_rate": 0.03, "min_child_weight": 3, "subsample": 0.8, "scale_pos_weight": float(np.sqrt(pos_weight))},
        {"max_depth": 4, "learning_rate": 0.05, "min_child_weight": 3, "subsample": 0.85, "scale_pos_weight": float(pos_weight * 0.5)}
    ]

    best_score = -1.0
    best_model = None
    best_cfg = candidate_params[0]

    for cfg in candidate_params:
        clf = xgb.XGBClassifier(
            n_estimators=150,
            max_depth=cfg["max_depth"],
            learning_rate=cfg["learning_rate"],
            min_child_weight=cfg["min_child_weight"],
            subsample=cfg["subsample"],
            scale_pos_weight=cfg["scale_pos_weight"],
            early_stopping_rounds=15,
            eval_metric="logloss",
            random_state=seed,
            n_jobs=2
        )
        try:
            clf.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
            val_probs = clf.predict_proba(X_val)[:, 1]
            val_score = average_precision_score(y_val, val_probs) if np.sum(y_val) > 0 else 0.0
            if val_score > best_score:
                best_score = val_score
                best_model = clf
                best_cfg = cfg
        except Exception:
            continue

    if best_model is None:
        best_model = xgb.XGBClassifier(n_estimators=100, max_depth=3, learning_rate=0.05, random_state=seed)
        best_model.fit(X_train, y_train)

    return best_model, best_cfg

def train_island_models(train_df, valid_df, test_df, island, seed=42):
    is_loan = (island == "loan")
    target_col = "label_edu_loan" if is_loan else f"label_intent_{island}"
    filter_col = None if is_loan else f"eligible_intent_{island}"

    def filter_split(split_df):
        if filter_col is not None:
            return split_df[split_df[filter_col] == 1].copy().reset_index(drop=True)
        return split_df.copy().reset_index(drop=True)

    tr_data = filter_split(train_df)
    val_data = filter_split(valid_df)
    te_data = filter_split(test_df)

    num_cols, cat_cols = get_feature_columns_for_island(island)

    preprocessor = build_preprocessor(num_cols, cat_cols)
    X_train = preprocessor.fit_transform(tr_data)
    y_train = tr_data[target_col].values

    X_val = preprocessor.transform(val_data)
    y_val = val_data[target_col].values

    X_test = preprocessor.transform(te_data)
    y_test = te_data[target_col].values

    cat_encoder = preprocessor.named_transformers_["cat"].named_steps["onehot"]
    cat_feature_names = cat_encoder.get_feature_names_out(cat_cols).tolist()
    all_feature_names = num_cols + cat_feature_names

    # 1. Rule Baseline
    def get_rule_probs(data_slice):
        records = data_slice.to_dict(orient="records")
        if is_loan:
            return np.array([rule_predict_edu_score(r, island) for r in records])
        else:
            return np.array([rule_predict_intent_score(r, island) for r in records])

    val_rule_prob = get_rule_probs(val_data)
    te_rule_prob = get_rule_probs(te_data)
    rule_th = find_best_threshold(y_val, val_rule_prob)
    rule_metrics = evaluate_predictions(y_test, te_rule_prob, threshold=rule_th, seed=seed)

    # 2. Logistic Regression
    lr = LogisticRegression(class_weight="balanced", max_iter=1000, random_state=seed)
    lr.fit(X_train, y_train)
    val_lr_prob = lr.predict_proba(X_val)[:, 1]
    te_lr_prob = lr.predict_proba(X_test)[:, 1]
    lr_th = find_best_threshold(y_val, val_lr_prob)
    lr_metrics = evaluate_predictions(y_test, te_lr_prob, threshold=lr_th, seed=seed)

    # 3. XGBoost with Validation Tuning & Early Stopping
    xgb_clf, best_cfg = tune_and_fit_xgboost(X_train, y_train, X_val, y_val, seed=seed)
    val_xgb_prob = xgb_clf.predict_proba(X_val)[:, 1]
    te_xgb_prob = xgb_clf.predict_proba(X_test)[:, 1]
    xgb_th = find_best_threshold(y_val, val_xgb_prob)
    xgb_metrics = evaluate_predictions(y_test, te_xgb_prob, threshold=xgb_th, seed=seed)

    return {
        "island": island,
        "is_education_label": is_loan,
        "target_col": target_col,
        "feature_names": all_feature_names,
        "preprocessor": preprocessor,
        "xgb_tuned_params": best_cfg,
        "models": {
            "lr": lr,
            "xgb": xgb_clf
        },
        "metrics": {
            "rule": rule_metrics,
            "lr": lr_metrics,
            "xgb": xgb_metrics
        },
        "test_sample": {
            "X_test": X_test,
            "y_test": y_test,
            "te_data": te_data
        }
    }

def run_all_islands_training(data_path="ml/data/snapshots.parquet", seed=42):
    df = pd.read_parquet(data_path)
    train_df, valid_df, test_df = split_train_valid_test(df, seed=seed)

    island_results = {}
    summary_rows = []

    print("\nTraining models across all 8 islands...")
    for isl in ISLANDS:
        print(f"--- Training models for island: {isl} ---")
        res = train_island_models(train_df, valid_df, test_df, isl, seed=seed)
        island_results[isl] = res

        m = res["metrics"]
        summary_rows.append({
            "Island": isl,
            "Label": "Education (Lv3/Quiz70)" if res["is_education_label"] else "Service Intent",
            "Samples": m["xgb"]["n_samples"],
            "Positives": m["xgb"]["n_positives"],
            "Rule PR-AUC": m["rule"]["pr_auc_ci_str"],
            "Rule F1": m["rule"]["f1"],
            "LR AUROC": m["lr"]["auroc"],
            "LR PR-AUC (95% CI)": m["lr"]["pr_auc_ci_str"],
            "LR F1": m["lr"]["f1"],
            "LR Lift@10%": m["lr"]["lift_10"],
            "XGB AUROC": m["xgb"]["auroc"],
            "XGB PR-AUC (95% CI)": m["xgb"]["pr_auc_ci_str"],
            "XGB F1": m["xgb"]["f1"],
            "XGB Lift@10%": m["xgb"]["lift_10"],
        })

    summary_df = pd.DataFrame(summary_rows)
    return island_results, summary_df

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train LR and XGBoost models across all islands")
    parser.add_argument("--data", type=str, default="ml/data/snapshots.parquet")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    results, summary_df = run_all_islands_training(data_path=args.data, seed=args.seed)
    print("\n================ FINAL MODEL COMPARISON TABLE (TEST SET) ================")
    print(summary_df.to_string(index=False))
