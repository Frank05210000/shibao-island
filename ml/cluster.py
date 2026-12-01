"""
ml/cluster.py: Unsupervised customer clustering.
Supports both:
1. 'activity' clustering: captures overall engagement level, badges, and tenure.
2. 'interest' clustering: captures 8-island organic visit proportion structure + knowledge,
   benchmarked against ground truth latent dominant interest (ARI).
Explains clusters into human-readable rules using DecisionTreeClassifier.
"""

import os
import json
import argparse
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.mixture import GaussianMixture
from sklearn.metrics import silhouette_score, davies_bouldin_score, adjusted_rand_score
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer

from rules import get_m06_segment, ISLANDS

def prepare_activity_features(df):
    """
    Select and normalize engagement features across the 8 islands for activity clustering.
    """
    feature_cols = []
    feature_cols += [f"{isl}_env_level" for isl in ISLANDS]
    feature_cols += [f"{isl}_visit_organic_30d" for isl in ISLANDS]
    feature_cols += ["active_days_30d", "days_since_onboard", "badges_count"]

    X_raw = df[feature_cols].copy()
    imputer = SimpleImputer(strategy="median")
    scaler = StandardScaler()

    X_imp = imputer.fit_transform(X_raw)
    X_scaled = scaler.fit_transform(X_imp)

    return X_scaled, feature_cols, scaler, imputer

def prepare_interest_features(df):
    """
    Select and normalize 8-island visit proportion structure + knowledge levels.
    Organic visit counts are row-normalized so each row sums to 1.0.
    """
    feature_cols = []
    # 1. 8-island visit proportions
    visit_cols = [f"{isl}_visit_organic_30d" for isl in ISLANDS]
    visits_mat = df[visit_cols].values.astype(float)
    row_sums = visits_mat.sum(axis=1, keepdims=True)
    # If no visits, uniform 1/8
    uniform_prob = 1.0 / len(ISLANDS)
    prop_mat = np.where(row_sums > 0, visits_mat / np.maximum(row_sums, 1e-6), uniform_prob)

    prop_col_names = [f"prop_visit_{isl}" for isl in ISLANDS]
    df_props = pd.DataFrame(prop_mat, columns=prop_col_names, index=df.index)

    # 2. 8-island knowledge levels
    know_cols = [f"{isl}_env_level" for isl in ISLANDS]
    df_know = df[know_cols].copy()

    X_raw = pd.concat([df_props, df_know], axis=1)
    feature_cols = prop_col_names + know_cols

    imputer = SimpleImputer(strategy="median")
    scaler = StandardScaler()

    X_imp = imputer.fit_transform(X_raw)
    X_scaled = scaler.fit_transform(X_imp)

    return X_scaled, feature_cols, scaler, imputer

def evaluate_k_selection(X, k_range=range(2, 11), seed=42, n_bootstrap=5):
    """
    Evaluate K-Means for k in k_range using:
    - Silhouette Score (higher is better)
    - Davies-Bouldin Index (lower is better)
    - Bootstrap Stability (mean pairwise ARI across bootstrap resamples)
    """
    results = []
    n_samples = X.shape[0]

    # Subsample if dataset is large to maintain speed
    if n_samples > 5000:
        rng_sub = np.random.default_rng(seed)
        sub_idx = rng_sub.choice(n_samples, size=5000, replace=False)
        X_eval = X[sub_idx]
    else:
        X_eval = X

    n_eval_samples = X_eval.shape[0]

    for k in k_range:
        km = KMeans(n_clusters=k, random_state=seed, n_init=5)
        labels = km.fit_predict(X_eval)

        sil = float(silhouette_score(X_eval, labels))
        db = float(davies_bouldin_score(X_eval, labels))

        # Bootstrap stability
        rng = np.random.default_rng(seed + k)
        ari_scores = []
        for b in range(n_bootstrap):
            idx1 = rng.choice(n_eval_samples, size=int(0.8 * n_eval_samples), replace=True)
            idx2 = rng.choice(n_eval_samples, size=int(0.8 * n_eval_samples), replace=True)
            overlap = np.intersect1d(idx1, idx2)
            if len(overlap) < 20:
                continue
            km1 = KMeans(n_clusters=k, random_state=seed + b, n_init=3).fit(X_eval[idx1])
            km2 = KMeans(n_clusters=k, random_state=seed + b + 100, n_init=3).fit(X_eval[idx2])
            l1 = km1.predict(X_eval[overlap])
            l2 = km2.predict(X_eval[overlap])
            ari_scores.append(adjusted_rand_score(l1, l2))

        stability = float(np.mean(ari_scores)) if ari_scores else 0.0
        score = sil - 0.2 * db + stability

        results.append({
            "k": k,
            "silhouette": round(sil, 4),
            "davies_bouldin": round(db, 4),
            "stability": round(stability, 4),
            "score": round(score, 4)
        })

    best_result = max(results, key=lambda r: r["score"])
    best_k = best_result["k"]

    return results, best_k

def run_single_clustering_pipeline(df, prepare_fn, name="activity", seed=42):
    """
    Run full clustering analysis for a specified feature preparation scheme.
    """
    X, feature_names, scaler, imputer = prepare_fn(df)

    k_evals, selected_k = evaluate_k_selection(X, seed=seed)

    print(f"\n[{name.upper()}] K-Selection Results (Selected k = {selected_k}):")
    for r in k_evals:
        print(f"  k={r['k']:2d} | Silhouette: {r['silhouette']:.4f} | Davies-Bouldin: {r['davies_bouldin']:.4f} | Stability: {r['stability']:.4f}")

    # 1. Fit best K-Means
    km_best = KMeans(n_clusters=selected_k, random_state=seed, n_init=5)
    km_labels = km_best.fit_predict(X)

    # 2. Fit GMM for comparison (on subsample if large)
    gmm_sample_size = min(len(X), 5000)
    gmm_idx = np.random.default_rng(seed).choice(len(X), size=gmm_sample_size, replace=False)
    gmm = GaussianMixture(n_components=selected_k, random_state=seed, n_init=3)
    gmm.fit(X[gmm_idx])
    gmm_labels_sample = gmm.predict(X[gmm_idx])
    km_gmm_ari = float(adjusted_rand_score(km_labels[gmm_idx], gmm_labels_sample))
    gmm_bic = float(gmm.bic(X[gmm_idx]))

    # 3. Decision Tree Explanation (max_depth=3)
    dt = DecisionTreeClassifier(max_depth=3, random_state=seed)
    dt.fit(X, km_labels)
    tree_text = export_text(dt, feature_names=feature_names)
    dt_acc = float(dt.score(X, km_labels))

    # 4. Compare with Latent Personas & Dominant Latent Interest (ARI)
    ari_persona = None
    if "persona" in df.columns:
        ari_persona = float(adjusted_rand_score(df["persona"], km_labels))

    ari_dominant_interest = None
    if "dominant_latent_interest" in df.columns:
        ari_dominant_interest = float(adjusted_rand_score(df["dominant_latent_interest"], km_labels))
    else:
        # Check latent_interest_ columns
        latent_cols = [f"latent_interest_{isl}" for isl in ISLANDS if f"latent_interest_{isl}" in df.columns]
        if len(latent_cols) == 8:
            dom_int = [ISLANDS[idx] for idx in np.argmax(df[latent_cols].values, axis=1)]
            ari_dominant_interest = float(adjusted_rand_score(dom_int, km_labels))

    # 5. Crosstab with M06 Segments
    m06_segments = [get_m06_segment(row)[0] for row in df.to_dict(orient="records")]
    crosstab_df = pd.crosstab(
        pd.Series(km_labels, name=f"Cluster_k{selected_k}"),
        pd.Series(m06_segments, name="M06_Rule_Segment")
    )

    # 6. Cluster Centers (unscaled)
    unscaled_centers = scaler.inverse_transform(km_best.cluster_centers_)
    centers_dict = {}
    for c_idx in range(selected_k):
        centers_dict[f"Cluster_{c_idx}"] = {
            fname: round(float(val), 3)
            for fname, val in zip(feature_names, unscaled_centers[c_idx])
        }

    output = {
        "clustering_type": name,
        "selected_k": selected_k,
        "k_evaluations": k_evals,
        "km_gmm_ari": round(km_gmm_ari, 4),
        "gmm_bic": round(gmm_bic, 2),
        "tree_text": tree_text,
        "tree_surrogate_accuracy": round(dt_acc, 4),
        "ari_with_latent_persona": round(ari_persona, 4) if ari_persona is not None else None,
        "ari_with_dominant_latent_interest": round(ari_dominant_interest, 4) if ari_dominant_interest is not None else None,
        "cluster_centers": centers_dict,
        "crosstab_m06": crosstab_df.to_dict()
    }

    return output, km_labels

def run_clustering(df, seed=42):
    """
    Run both activity and interest clusterings strictly on train-set users
    (deduplicated to 1 latest snapshot per user) to prevent test-set leakage.
    """
    from features import split_train_valid_test
    if "uid" in df.columns and len(df["uid"].unique()) >= 20:
        train_df, _, _ = split_train_valid_test(df, seed=seed)
        if "T" in train_df.columns:
            fit_df = train_df.sort_values("T").drop_duplicates("uid", keep="last").reset_index(drop=True)
        else:
            fit_df = train_df.drop_duplicates("uid", keep="last").reset_index(drop=True)
    else:
        fit_df = df.reset_index(drop=True)

    print(f"\n--- Running Activity Clustering (train-only deduplicated n={len(fit_df)}) ---")
    activity_out, act_labels = run_single_clustering_pipeline(fit_df, prepare_activity_features, name="activity", seed=seed)

    print(f"\n--- Running Interest Structure Clustering (train-only deduplicated n={len(fit_df)}) ---")
    interest_out, int_labels = run_single_clustering_pipeline(fit_df, prepare_interest_features, name="interest", seed=seed)

    combined_output = {
        "fit_scope": "train_only_latest_snapshot_per_user",
        "fit_n_users": int(len(fit_df)),
        "activity": activity_out,
        "interest": interest_out
    }
    return combined_output, (act_labels, int_labels)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Clustering pipeline for Shibao Island")
    parser.add_argument("--data", type=str, default="ml/data/snapshots.parquet")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    if not os.path.exists(args.data):
        raise FileNotFoundError(f"Snapshots file not found: {args.data}. Run ml/features.py first.")

    df = pd.read_parquet(args.data)
    results, _ = run_clustering(df, seed=args.seed)

    print("\n--- Summary of Clustering Results ---")
    print(f"Activity k={results['activity']['selected_k']} | Tree Acc: {results['activity']['tree_surrogate_accuracy']:.2%}")
    print(f"Interest k={results['interest']['selected_k']} | Tree Acc: {results['interest']['tree_surrogate_accuracy']:.2%} | ARI with Latent Interest: {results['interest']['ari_with_dominant_latent_interest']}")
