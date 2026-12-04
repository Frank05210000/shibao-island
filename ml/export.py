"""
ml/export.py: Export lightweight marathon dropout ML artifacts to assets/ml/*.json.
All exported JSON files include top-level `model_version` and `synthetic: true`.

Outputs:
  - assets/ml/model_lr.json
  - assets/ml/metrics.json
  - assets/ml/clusters.json
  - assets/ml/analytics.json
  - assets/ml/sample_profiles.json
  - assets/ml/feature_spec.json
"""

import os
import json
import argparse
import numpy as np
import pandas as pd

from generate import ISLANDS, ISLAND_NAMES, SCENARIOS, SCENARIO_META
from features import NUMERIC_FEATURES, FEATURE_SPEC
from train import MODEL_VERSION, RISK_TIERS, score_dropout
from explain import (
    TIER_COACHING_ACTIONS,
    FORBIDDEN_PRODUCT_KEYWORDS,
    extract_top_reasons,
    coaching_actions_for_profile,
)


def _assert_coaching_only(actions):
    """Hard safeguard: verify coaching actions never mention financial products."""
    for act in actions:
        for kw in FORBIDDEN_PRODUCT_KEYWORDS:
            if kw in act:
                raise ValueError(f"Coaching-only violation: forbidden keyword '{kw}' found in coaching action: {act}")


def _compute_funnel(runners_sub, m1_hit_series):
    """
    Compute 6 marathon funnel stages:
      報名計畫、第 1 週有記帳、第 1 月達標、第 3 月仍在跑、第 6 月仍在跑、達成目標（月數 <= 12 才算）
    """
    n_total = len(runners_sub)
    if n_total == 0:
        return [
            {"stage": s, "n": 0, "rate": 0.0}
            for s in ["報名計畫", "第 1 週有記帳", "第 1 月達標", "第 3 月仍在跑", "第 6 月仍在跑", "達成目標"]
        ]

    n_week1 = int(runners_sub["week1_logged"].sum())
    n_m1_hit = int(m1_hit_series.reindex(runners_sub["uid"], fill_value=0).sum())
    dm = runners_sub["dropout_month"].to_numpy(dtype=int)
    n_m3_run = int(((dm == 0) | (dm > 3)).sum())
    n_m6_run = int(((dm == 0) | (dm > 6)).sum())

    elig_mask = runners_sub["months"] <= 12
    n_elig = int(elig_mask.sum())
    n_goal = int(runners_sub.loc[elig_mask, "completed_goal"].sum()) if n_elig > 0 else 0
    goal_rate = round(n_goal / n_elig, 4) if n_elig > 0 else 0.0

    return [
        {"stage": "報名計畫", "n": n_total, "rate": 1.0},
        {"stage": "第 1 週有記帳", "n": n_week1, "rate": round(n_week1 / n_total, 4)},
        {"stage": "第 1 月達標", "n": n_m1_hit, "rate": round(n_m1_hit / n_total, 4)},
        {"stage": "第 3 月仍在跑", "n": n_m3_run, "rate": round(n_m3_run / n_total, 4)},
        {"stage": "第 6 月仍在跑", "n": n_m6_run, "rate": round(n_m6_run / n_total, 4)},
        {"stage": "達成目標", "n": n_goal, "rate": goal_rate, "eligible": n_elig},
    ]


def _build_sankey(runners_df, snap_df):
    """
    Build Sankey diagram data:
      情境 -> 抵達的最遠主線站（第 1–4 站，使用該情境島名；0 站則為尚未完成主線） -> 仍在跑／第 6 月前放棄
    """
    df = runners_df[["uid", "scenario", "main_s1_month", "main_s2_month", "main_s3_month", "main_s4_month"]].merge(
        snap_df[["uid", "dropout_6m"]], on="uid", how="inner"
    )

    # Furthest completed main station (0..4)
    m_mat = df[["main_s1_month", "main_s2_month", "main_s3_month", "main_s4_month"]].to_numpy(dtype=int)
    furthest = np.zeros(len(df), dtype=int)
    for idx in range(4):
        furthest = np.where(m_mat[:, idx] > 0, idx + 1, furthest)
    df["furthest_station"] = furthest

    nodes = []
    node_ids = set()

    def add_node(nid, label):
        if nid not in node_ids:
            node_ids.add(nid)
            nodes.append({"id": nid, "label": label})

    for sc in SCENARIOS:
        add_node(f"sc_{sc}", SCENARIO_META[sc]["label"])

    add_node("st_none", "尚未完成主線第 1 站")
    for sc in SCENARIOS:
        route = SCENARIO_META[sc]["route"]
        short_sc = SCENARIO_META[sc]["label"][:2]
        for s_num, isl in enumerate(route, start=1):
            nid = f"st_{sc}_{s_num}"
            add_node(nid, f"{short_sc}・第{s_num}站 {ISLAND_NAMES[isl]}")

    add_node("out_running", "第 6 月仍在跑")
    add_node("out_dropout", "第 6 月前放棄")

    links = []
    # 1. Scenario -> Station
    for sc in SCENARIOS:
        sub = df[df["scenario"] == sc]
        for st in range(0, 5):
            cnt = int((sub["furthest_station"] == st).sum())
            if cnt > 0:
                target_id = "st_none" if st == 0 else f"st_{sc}_{st}"
                links.append({"source": f"sc_{sc}", "target": target_id, "value": cnt})

    # 2. Station -> Outcome
    # Aggregated for st_none across all scenarios
    sub_none = df[df["furthest_station"] == 0]
    for out_val, out_id in [(0, "out_running"), (1, "out_dropout")]:
        cnt = int((sub_none["dropout_6m"] == out_val).sum())
        if cnt > 0:
            links.append({"source": "st_none", "target": out_id, "value": cnt})

    for sc in SCENARIOS:
        sub_sc = df[df["scenario"] == sc]
        for st in range(1, 5):
            sub_st = sub_sc[sub_sc["furthest_station"] == st]
            for out_val, out_id in [(0, "out_running"), (1, "out_dropout")]:
                cnt = int((sub_st["dropout_6m"] == out_val).sum())
                if cnt > 0:
                    links.append({"source": f"st_{sc}_{st}", "target": out_id, "value": cnt})

    return {"nodes": nodes, "links": links}


def _build_radar(runners_df):
    """Build 8-island average mastery radar chart per scenario."""
    axes = [{"id": isl, "label": ISLAND_NAMES[isl]} for isl in ISLANDS]
    series = []
    for sc in SCENARIOS:
        sub = runners_df[runners_df["scenario"] == sc]
        vals = [round(float(sub[f"mastery_{isl}"].mean()), 2) for isl in ISLANDS]
        series.append({
            "scenario": sc,
            "label": SCENARIO_META[sc]["label"],
            "values": vals,
        })
    return {"axes": axes, "series": series}


def _build_risk_distribution(test_scored):
    """Build 20-bin risk score histogram and risk tier summary (test set) with coaching-only actions."""
    scores = test_scored["score_lr_cal"].to_numpy(dtype=float)
    y_true = test_scored["dropout_6m"].to_numpy(dtype=float)
    n_test = len(scores)

    edges = np.linspace(0.0, 1.0, 21)
    bins = []
    for i in range(20):
        lo, hi = float(edges[i]), float(edges[i + 1])
        if i == 19:
            mask = (scores >= lo) & (scores <= hi)
        else:
            mask = (scores >= lo) & (scores < hi)
        cnt = int(mask.sum())
        rate = round(float(y_true[mask].mean()), 4) if cnt > 0 else 0.0
        bins.append({
            "lo": round(lo, 2),
            "hi": round(hi, 2),
            "n": cnt,
            "actual_rate": rate,
        })

    tiers_out = []
    for idx, t in enumerate(RISK_TIERS):
        lo, hi = float(t["lo"]), float(t["hi"])
        if idx == len(RISK_TIERS) - 1:
            mask = scores >= lo
        else:
            mask = (scores >= lo) & (scores < hi)
        cnt = int(mask.sum())
        actions = list(TIER_COACHING_ACTIONS[t["tier"]])
        _assert_coaching_only(actions)
        tiers_out.append({
            "tier": t["tier"],
            "label": t["label"],
            "lo": lo,
            "hi": hi,
            "n": cnt,
            "share": round(cnt / n_test, 4) if n_test > 0 else 0.0,
            "actual_rate": round(float(y_true[mask].mean()), 4) if cnt > 0 else 0.0,
            "actions": actions,
        })

    return {"bins": bins, "tiers": tiers_out}


def _build_monthly_hit_rate(monthly_df, runner_clusters_df):
    """Compute monthly goal hit rate [{month, stable, sprint_stall, catch_up}] by cluster."""
    merged = monthly_df[["uid", "month", "hit"]].merge(
        runner_clusters_df[["uid", "cluster_key"]], on="uid", how="inner"
    )
    piv = merged.groupby(["month", "cluster_key"])["hit"].mean().unstack(fill_value=0.0)
    months = sorted(piv.index.tolist())
    out = []
    for m in months:
        out.append({
            "month": int(m),
            "stable": round(float(piv.loc[m, "stable"]), 4) if "stable" in piv.columns else 0.0,
            "sprint_stall": round(float(piv.loc[m, "sprint_stall"]), 4) if "sprint_stall" in piv.columns else 0.0,
            "catch_up": round(float(piv.loc[m, "catch_up"]), 4) if "catch_up" in piv.columns else 0.0,
        })
    return out


def _build_sample_profiles(test_scored, runner_clusters_df, model_lr, n_samples=80, seed=42):
    """
    Sample 80 test-set runner profiles stratified across risk tiers and scenarios.
    Contains zero PII; includes feature values, calibrated score, tier, top_reasons,
    coaching-only actions, and actual_dropout.
    """
    df = test_scored.merge(runner_clusters_df[["uid", "cluster_key"]], on="uid", how="left")
    rng = np.random.default_rng(seed)

    # Stratified sampling across (tier, scenario)
    tier_quotas = {"high": 28, "mid": 26, "low": 26}
    selected_indices = []

    for tier, quota in tier_quotas.items():
        sub = df[df["tier"] == tier]
        if len(sub) == 0:
            continue
        per_sc = max(1, quota // len(SCENARIOS))
        tier_picks = []
        for sc in SCENARIOS:
            sc_sub = sub[sub["scenario"] == sc]
            take = min(per_sc, len(sc_sub))
            if take > 0:
                tier_picks.extend(rng.choice(sc_sub.index.to_numpy(), size=take, replace=False).tolist())
        # Fill remaining quota from tier
        remaining_needed = quota - len(tier_picks)
        if remaining_needed > 0:
            avail = np.setdiff1d(sub.index.to_numpy(), np.array(tier_picks, dtype=int))
            take_more = min(remaining_needed, len(avail))
            if take_more > 0:
                tier_picks.extend(rng.choice(avail, size=take_more, replace=False).tolist())
        selected_indices.extend(tier_picks)

    # Top up to exact n_samples if needed
    if len(selected_indices) < n_samples:
        avail = np.setdiff1d(df.index.to_numpy(), np.array(selected_indices, dtype=int))
        take_extra = min(n_samples - len(selected_indices), len(avail))
        if take_extra > 0:
            selected_indices.extend(rng.choice(avail, size=take_extra, replace=False).tolist())
    selected_indices = selected_indices[:n_samples]

    feature_cols = list(NUMERIC_FEATURES) + ["scenario"]
    profiles = []
    for idx in selected_indices:
        row = df.loc[idx]
        feat_dict = {}
        for col in feature_cols:
            val = row[col]
            if col == "scenario":
                feat_dict[col] = str(val)
            elif col in {"save_ratio_m1", "save_ratio_m2", "save_slope", "quiz_avg"}:
                feat_dict[col] = round(float(val), 4)
            else:
                feat_dict[col] = int(val)

        res = score_dropout(feat_dict, model_lr)
        top_reasons = extract_top_reasons(res["contributions"], top_k=3)
        actions = coaching_actions_for_profile(res["tier"], feat_dict)
        _assert_coaching_only(actions)

        profiles.append({
            "uid": str(row["uid"]),
            "scenario": str(row["scenario"]),
            "cluster": str(row["cluster_key"]),
            "features": feat_dict,
            "score": round(float(res["score"]), 4),
            "tier": res["tier"],
            "top_reasons": top_reasons,
            "actions": actions,
            "actual_dropout": int(row["dropout_6m"]),
        })

    # Sort profiles by risk score descending for easy review
    profiles.sort(key=lambda p: p["score"], reverse=True)
    return profiles


def export_all(data_dir="ml/data", out_dir="assets/ml", seed=42):
    os.makedirs(out_dir, exist_ok=True)

    runners_df = pd.read_parquet(os.path.join(data_dir, "runners.parquet"))
    monthly_df = pd.read_parquet(os.path.join(data_dir, "monthly.parquet"))
    snap_df = pd.read_parquet(os.path.join(data_dir, "snapshots.parquet"))
    runner_clusters_df = pd.read_parquet(os.path.join(data_dir, "runner_clusters.parquet"))
    test_scored = pd.read_parquet(os.path.join(data_dir, "test_scored.parquet"))

    with open(os.path.join(data_dir, "train_artifacts.json"), "r", encoding="utf-8") as f:
        train_art = json.load(f)
    with open(os.path.join(data_dir, "cluster_results.json"), "r", encoding="utf-8") as f:
        cluster_res = json.load(f)

    model_version = train_art.get("model_version", MODEL_VERSION)
    model_lr = train_art["model_lr"]
    metrics = train_art["metrics"]

    # 1. model_lr.json
    with open(os.path.join(out_dir, "model_lr.json"), "w", encoding="utf-8") as f:
        json.dump(model_lr, f, ensure_ascii=False, indent=2)

    # 2. metrics.json
    with open(os.path.join(out_dir, "metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)

    # 3. clusters.json
    clusters_json = {
        "model_version": model_version,
        "synthetic": True,
        "k": cluster_res["k"],
        "silhouette": cluster_res["silhouette"],
        "ari_vs_archetype": cluster_res["ari_vs_archetype"],
        "clusters": [
            {
                "id": c["id"],
                "key": c["key"],
                "name": c["name"],
                "share": c["share"],
                "dropout_rate": c["dropout_rate"],
                "monthly": c["monthly"],
                "rule_text": c["rule_text"],
            }
            for c in cluster_res["clusters"]
        ],
    }
    with open(os.path.join(out_dir, "clusters.json"), "w", encoding="utf-8") as f:
        json.dump(clusters_json, f, ensure_ascii=False, indent=2)

    # 4. analytics.json
    m1_hit = monthly_df[monthly_df["month"] == 1].set_index("uid")["hit"]
    funnel = _compute_funnel(runners_df, m1_hit)
    funnel_by_scenario = {
        sc: _compute_funnel(runners_df[runners_df["scenario"] == sc], m1_hit)
        for sc in SCENARIOS
    }
    analytics_json = {
        "model_version": model_version,
        "synthetic": True,
        "funnel": funnel,
        "funnel_by_scenario": funnel_by_scenario,
        "sankey": _build_sankey(runners_df, snap_df),
        "radar": _build_radar(runners_df),
        "risk": _build_risk_distribution(test_scored),
        "monthly_hit_rate": _build_monthly_hit_rate(monthly_df, runner_clusters_df),
    }
    with open(os.path.join(out_dir, "analytics.json"), "w", encoding="utf-8") as f:
        json.dump(analytics_json, f, ensure_ascii=False, indent=2)

    # 5. sample_profiles.json
    profiles = _build_sample_profiles(test_scored, runner_clusters_df, model_lr, n_samples=80, seed=seed)
    sample_profiles_json = {
        "model_version": model_version,
        "synthetic": True,
        "n_samples": len(profiles),
        "profiles": profiles,
    }
    with open(os.path.join(out_dir, "sample_profiles.json"), "w", encoding="utf-8") as f:
        json.dump(sample_profiles_json, f, ensure_ascii=False, indent=2)

    # 6. feature_spec.json
    feature_spec_json = {
        "model_version": model_version,
        "synthetic": True,
        "features": FEATURE_SPEC,
    }
    with open(os.path.join(out_dir, "feature_spec.json"), "w", encoding="utf-8") as f:
        json.dump(feature_spec_json, f, ensure_ascii=False, indent=2)

    # Report file sizes
    total_bytes = 0
    for fn in ["model_lr.json", "metrics.json", "clusters.json", "analytics.json", "sample_profiles.json", "feature_spec.json"]:
        fp = os.path.join(out_dir, fn)
        sz = os.path.getsize(fp)
        total_bytes += sz
        print(f"  - Exported {fp} ({sz / 1024:.1f} KB)")
    print(f"Total exported JSON size: {total_bytes / 1024:.1f} KB")


def main():
    parser = argparse.ArgumentParser(description="Export marathon dropout ML JSON artifacts to assets/ml/.")
    parser.add_argument("--data-dir", type=str, default="ml/data", help="Input data directory")
    parser.add_argument("--out", type=str, default="assets/ml", help="Output assets/ml directory")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    args = parser.parse_args()

    export_all(data_dir=args.data_dir, out_dir=args.out, seed=args.seed)


if __name__ == "__main__":
    main()
