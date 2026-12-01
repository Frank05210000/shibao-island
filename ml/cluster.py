"""
ml/cluster.py: Unsupervised runner clustering for Financial Marathon.
Clusters runners on their 12-month temporal trajectories of log_days and save_ratio
using KMeans (k selected by silhouette over k=2..6), automatically names clusters by
centroid trajectory shape (WITHOUT looking at ground-truth archetype), extracts
human-readable Chinese decision-tree rules, and reports ARI vs archetype.
"""

import os
import json
import argparse
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score, adjusted_rand_score
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier, export_text

CLUSTER_META = {
    "stable": {"name": "穩定型"},
    "sprint_stall": {"name": "衝刺後停滯"},
    "catch_up": {"name": "落後追趕"},
}


def build_trajectory_matrix(monthly_df, uids, months=12):
    """
    Build per-runner temporal-shape feature matrix from monthly log_days and save_ratio:
    combines early/mid/late period averages and early-to-late slopes so KMeans captures
    the full 12-month trajectory shape (stable vs sprint_stall vs catch_up) rather than
    only binary active vs inactive status.
    """
    piv_log = (
        monthly_df.pivot(index="uid", columns="month", values="log_days")
        .reindex(index=uids, columns=range(1, months + 1), fill_value=0)
        .fillna(0.0)
    )
    piv_sr = (
        monthly_df.pivot(index="uid", columns="month", values="save_ratio")
        .reindex(index=uids, columns=range(1, months + 1), fill_value=0.0)
        .fillna(0.0)
    )
    log_mat = piv_log.to_numpy(dtype=float)
    sr_mat = piv_sr.to_numpy(dtype=float)

    # Temporal shape representation: early (m1-2), late (m4-12), and trajectory slopes
    early_log = log_mat[:, 0:2].mean(axis=1)
    late_log = log_mat[:, 3:12].mean(axis=1)
    log_slope = late_log - early_log

    early_sr = sr_mat[:, 0:2].mean(axis=1)
    late_sr = sr_mat[:, 3:12].mean(axis=1)
    sr_slope = late_sr - early_sr

    X_shape = np.column_stack([
        early_log, late_log, log_slope,
        early_sr, late_sr, sr_slope,
    ])
    return X_shape, log_mat, sr_mat


def _build_tree_summary_features(log_mat, sr_mat):
    """
    Construct interpretable temporal-shape summary features for shallow decision tree rules.
    """
    early_log = log_mat[:, 0:2].mean(axis=1)
    mid_log = log_mat[:, 2:6].mean(axis=1)
    late_log = log_mat[:, 6:12].mean(axis=1)
    early_sr = sr_mat[:, 0:2].mean(axis=1)
    late_sr = sr_mat[:, 6:12].mean(axis=1)
    sr_delta = late_sr - early_sr

    feat_names = [
        "前2月平均記帳天數",
        "第3至6月平均記帳天數",
        "第7至12月平均記帳天數",
        "前2月平均儲蓄達成率",
        "第7至12月平均儲蓄達成率",
        "儲蓄達成率變化（後期減前期）",
    ]
    X_sum = np.column_stack([early_log, mid_log, late_log, early_sr, late_sr, sr_delta])
    return X_sum, feat_names


def _extract_cluster_rule_text(dt, feat_names, target_class_idx):
    """
    Extract the highest-support root-to-leaf path predicting target_class_idx,
    simplifying redundant bounds on the same feature, and format as Traditional Chinese.
    """
    tree = dt.tree_
    classes = list(dt.classes_)
    if target_class_idx not in classes:
        return "無明顯單一規則"
    cls_pos = classes.index(target_class_idx)

    best_path = None
    best_support = -1.0

    def dfs(node_id, conditions):
        nonlocal best_path, best_support
        if tree.feature[node_id] == -2:  # leaf
            counts = tree.value[node_id][0]
            pred_pos = int(np.argmax(counts))
            if pred_pos == cls_pos:
                support = float(counts[cls_pos])
                if support > best_support:
                    best_support = support
                    best_path = list(conditions)
            return
        fname = feat_names[tree.feature[node_id]]
        thresh = float(tree.threshold[node_id])
        dfs(tree.children_left[node_id], conditions + [(fname, "<=", thresh)])
        dfs(tree.children_right[node_id], conditions + [(fname, ">", thresh)])

    dfs(0, [])
    if not best_path:
        return "依 12 個月記帳天數與儲蓄達成率整體軌跡歸類"

    # Merge redundant bounds on the same feature
    bounds = {}
    order = []
    for fname, op, val in best_path:
        if fname not in bounds:
            bounds[fname] = {"lo": None, "hi": None}
            order.append(fname)
        if op == ">":
            if bounds[fname]["lo"] is None or val > bounds[fname]["lo"]:
                bounds[fname]["lo"] = val
        else:
            if bounds[fname]["hi"] is None or val < bounds[fname]["hi"]:
                bounds[fname]["hi"] = val

    parts = []
    for fname in order:
        unit = " 天" if "天數" in fname else ""
        lo = bounds[fname]["lo"]
        hi = bounds[fname]["hi"]
        if lo is not None and hi is not None:
            parts.append(f"{lo:.2f} < {fname} ≤ {hi:.2f}{unit}")
        elif lo is not None:
            parts.append(f"{fname} > {lo:.2f}{unit}")
        elif hi is not None:
            parts.append(f"{fname} ≤ {hi:.2f}{unit}")
    return " 且 ".join(parts)


def _auto_name_clusters(log_mat, sr_mat, labels, k):
    """
    Automatically map numeric cluster ids -> semantic keys ('stable', 'sprint_stall', 'catch_up')
    purely from centroid trajectory shapes (NEVER inspects ground-truth archetype).
    """
    stats = []
    for cid in range(k):
        mask = labels == cid
        mean_log = log_mat[mask].mean(axis=0)
        mean_sr = sr_mat[mask].mean(axis=0)
        early_log = float(mean_log[0:2].mean())
        late_log = float(mean_log[3:12].mean())
        early_sr = float(mean_sr[0:2].mean())
        late_sr = float(mean_sr[3:12].mean())
        stats.append({
            "cid": cid,
            "log_drop": early_log - late_log,
            "late_log": late_log,
            "early_sr": early_sr,
            "late_sr": late_sr,
            "sr_gain": late_sr - early_sr,
        })

    mapping = {}
    # 1. Sprint & stall: steepest logging drop from months 1-2 to months 4-12 (lowest late_log / largest log_drop)
    stall_c = max(stats, key=lambda s: s["log_drop"] - 0.5 * s["late_log"])
    mapping[stall_c["cid"]] = ("sprint_stall", CLUSTER_META["sprint_stall"]["name"])

    remaining = [s for s in stats if s["cid"] != stall_c["cid"]]
    if len(remaining) == 2:
        # Higher early_sr -> stable; lower early_sr with higher recovery (sr_gain) -> catch_up
        rem_sorted = sorted(remaining, key=lambda s: s["early_sr"], reverse=True)
        mapping[rem_sorted[0]["cid"]] = ("stable", CLUSTER_META["stable"]["name"])
        mapping[rem_sorted[1]["cid"]] = ("catch_up", CLUSTER_META["catch_up"]["name"])
    elif len(remaining) == 1:
        mapping[remaining[0]["cid"]] = ("stable", CLUSTER_META["stable"]["name"])
    else:
        # Handle k > 3 gracefully if ever selected
        rem_sorted = sorted(remaining, key=lambda s: s["early_sr"], reverse=True)
        mapping[rem_sorted[0]["cid"]] = ("stable", CLUSTER_META["stable"]["name"])
        mapping[rem_sorted[-1]["cid"]] = ("catch_up", CLUSTER_META["catch_up"]["name"])
        for idx, extra in enumerate(rem_sorted[1:-1], start=1):
            mapping[extra["cid"]] = (f"other_{idx}", f"混合型 {idx}")

    return mapping


def run_clustering(data_dir="ml/data", seed=42, k_min=2, k_max=6):
    runners_df = pd.read_parquet(os.path.join(data_dir, "runners.parquet"))
    monthly_df = pd.read_parquet(os.path.join(data_dir, "monthly.parquet"))
    snap_df = pd.read_parquet(os.path.join(data_dir, "snapshots.parquet"))

    months = int(monthly_df["month"].max())
    merged = runners_df[["uid", "archetype"]].merge(
        snap_df[["uid", "dropout_6m", "split"]], on="uid", how="inner"
    )
    uids = merged["uid"].to_numpy()
    train_mask = (merged["split"] == "train").to_numpy()

    X_raw, log_mat, sr_mat = build_trajectory_matrix(monthly_df, uids, months=months)
    scaler = StandardScaler()
    X_train = scaler.fit_transform(X_raw[train_mask])
    X_all = scaler.transform(X_raw)

    # Evaluate k in [k_min..k_max] using silhouette on a 5,000-runner subsample of train
    rng = np.random.default_rng(seed)
    n_eval = min(5000, len(X_train))
    eval_idx = rng.choice(len(X_train), size=n_eval, replace=False)
    X_eval = X_train[eval_idx]

    k_evaluations = []
    for k in range(k_min, k_max + 1):
        km = KMeans(n_clusters=k, random_state=seed, n_init=10)
        lbl = km.fit_predict(X_eval)
        sil = float(silhouette_score(X_eval, lbl))
        k_evaluations.append({"k": k, "silhouette": round(sil, 4)})

    best_eval = max(k_evaluations, key=lambda r: r["silhouette"])
    best_k = int(best_eval["k"])
    best_sil = float(best_eval["silhouette"])

    # Fit final KMeans on train, predict all
    km_final = KMeans(n_clusters=best_k, random_state=seed, n_init=10)
    km_final.fit(X_train)
    all_labels = km_final.predict(X_all)

    # Auto-name clusters purely from centroid trajectory shapes
    name_map = _auto_name_clusters(log_mat, sr_mat, all_labels, best_k)

    # Shallow decision tree on interpretable trajectory summary features
    X_sum, feat_names = _build_tree_summary_features(log_mat, sr_mat)
    dt = DecisionTreeClassifier(max_depth=3, min_samples_leaf=50, random_state=seed)
    dt.fit(X_sum[train_mask], all_labels[train_mask])
    dt_acc = float(dt.score(X_sum[~train_mask], all_labels[~train_mask]))
    tree_text = export_text(dt, feature_names=feat_names)

    # ARI against latent archetype (diagnostic only, never used for fitting/naming)
    ari_vs_archetype = float(adjusted_rand_score(merged["archetype"].to_numpy(), all_labels))

    # Build ordered cluster summaries: stable -> sprint_stall -> catch_up
    key_order = {"stable": 0, "sprint_stall": 1, "catch_up": 2}
    clusters_out = []
    dropout_arr = merged["dropout_6m"].to_numpy(dtype=float)
    n_total = len(all_labels)

    for cid in range(best_k):
        mask = all_labels == cid
        key, cname = name_map[cid]
        rule_text = _extract_cluster_rule_text(dt, feat_names, cid)
        clusters_out.append({
            "raw_cid": int(cid),
            "key": key,
            "name": cname,
            "n": int(mask.sum()),
            "share": round(float(mask.mean()), 4),
            "dropout_rate": round(float(dropout_arr[mask].mean()), 4),
            "monthly": {
                "log_days": [round(float(x), 2) for x in log_mat[mask].mean(axis=0)],
                "save_ratio": [round(float(x), 4) for x in sr_mat[mask].mean(axis=0)],
            },
            "rule_text": rule_text,
        })

    clusters_out.sort(key=lambda c: key_order.get(c["key"], 99))
    raw_to_ordered_id = {}
    for idx, c in enumerate(clusters_out):
        raw_to_ordered_id[c["raw_cid"]] = idx
        c["id"] = idx
        del c["raw_cid"]

    # Map every runner to ordered id, key, name
    runner_clusters = pd.DataFrame({
        "uid": uids,
        "cluster_id": [raw_to_ordered_id[int(l)] for l in all_labels],
        "cluster_key": [name_map[int(l)][0] for l in all_labels],
        "cluster_name": [name_map[int(l)][1] for l in all_labels],
    })
    runner_clusters.to_parquet(os.path.join(data_dir, "runner_clusters.parquet"), index=False)

    results = {
        "k": best_k,
        "silhouette": round(best_sil, 4),
        "ari_vs_archetype": round(ari_vs_archetype, 4),
        "dt_fidelity": round(dt_acc, 4),
        "k_evaluations": k_evaluations,
        "tree_text": tree_text,
        "clusters": clusters_out,
    }
    with open(os.path.join(data_dir, "cluster_results.json"), "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    return results, runner_clusters


def main():
    parser = argparse.ArgumentParser(description="Cluster marathon runners by 12-month trajectory shape.")
    parser.add_argument("--data-dir", type=str, default="ml/data", help="Data directory")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    args = parser.parse_args()

    results, _ = run_clustering(data_dir=args.data_dir, seed=args.seed)
    print(f"Clustering complete: k={results['k']} | silhouette={results['silhouette']:.4f} | ARI vs archetype={results['ari_vs_archetype']:.4f} | DT fidelity={results['dt_fidelity']:.4f}")
    for r in results["k_evaluations"]:
        print(f"  k={r['k']} -> silhouette={r['silhouette']:.4f}")
    for c in results["clusters"]:
        print(f"  [{c['id']}] {c['name']} ({c['key']}): share={c['share']:.2%}, dropout_6m={c['dropout_rate']:.2%} | rule: {c['rule_text']}")


if __name__ == "__main__":
    main()
