"""
ml/generate_report.py: Generates evaluation figures and markdown report
at ml/reports/report.md for the Financial Marathon Dropout Prediction pipeline.
"""

import os
import json
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np


def generate_visualizations_and_report(
    assets_dir="assets/ml",
    data_dir="ml/data",
    reports_dir="ml/reports",
):
    os.makedirs(reports_dir, exist_ok=True)

    with open(os.path.join(assets_dir, "metrics.json"), "r", encoding="utf-8") as f:
        metrics = json.load(f)
    with open(os.path.join(assets_dir, "clusters.json"), "r", encoding="utf-8") as f:
        clusters = json.load(f)
    with open(os.path.join(assets_dir, "analytics.json"), "r", encoding="utf-8") as f:
        analytics = json.load(f)
    with open(os.path.join(assets_dir, "model_lr.json"), "r", encoding="utf-8") as f:
        model_lr = json.load(f)
    with open(os.path.join(data_dir, "truth.json"), "r", encoding="utf-8") as f:
        truth = json.load(f)
    with open(os.path.join(data_dir, "cluster_results.json"), "r", encoding="utf-8") as f:
        cluster_full = json.load(f)

    model_version = metrics.get("model_version", "unknown")

    # 1. Model Comparison Figure (PR-AUC with 95% CI, ROC-AUC, Brier)
    models = metrics["models"]
    labels = [m["id"] for m in models]
    pr_aucs = [m["pr_auc"] for m in models]
    ci_err_lo = [max(0.0, m["pr_auc"] - m["ci_lo"]) for m in models]
    ci_err_hi = [max(0.0, m["ci_hi"] - m["pr_auc"]) for m in models]
    roc_aucs = [m["roc_auc"] for m in models]
    briers = [m["brier"] for m in models]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.4), dpi=150)
    x = np.arange(len(labels))
    w = 0.35

    ax1.bar(x - w / 2, pr_aucs, width=w, yerr=[ci_err_lo, ci_err_hi], capsize=4, label="PR-AUC (95% CI)", color="#3a86ff")
    ax1.bar(x + w / 2, roc_aucs, width=w, label="ROC-AUC", color="#2a9d8f")
    ax1.axhline(metrics["base_rate"], color="#e63946", linestyle="--", linewidth=1.2, label=f"Base Rate ({metrics['base_rate']:.3f})")
    ax1.set_xticks(x)
    ax1.set_xticklabels(labels)
    ax1.set_ylim(0, 1.0)
    ax1.set_ylabel("Score")
    ax1.set_title("Test Set Discrimination (PR-AUC & ROC-AUC)")
    ax1.legend(fontsize=8)
    ax1.grid(axis="y", linestyle="--", alpha=0.5)

    ax2.bar(x, briers, width=0.45, color=["#8e9aaf", "#3a86ff", "#ff006e"])
    ax2.set_xticks(x)
    ax2.set_xticklabels(labels)
    ax2.set_ylabel("Brier Score (lower is better)")
    ax2.set_title("Probability Calibration Error (Brier Score)")
    ax2.grid(axis="y", linestyle="--", alpha=0.5)

    plt.suptitle(f"Financial Marathon Dropout Prediction — Model Comparison ({model_version})")
    plt.tight_layout()
    plt.savefig(os.path.join(reports_dir, "dropout_model_comparison.png"))
    plt.close()

    # 2. Calibration & Cumulative Gain Curve (Calibrated LR)
    cal_bins = [b for b in metrics["calibration"] if b["n"] > 0]
    gain_pts = metrics["gain"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.4), dpi=150)
    ax1.plot([0, 1], [0, 1], "--", color="#888888", label="Perfect Calibration")
    ax1.plot([b["pred"] for b in cal_bins], [b["obs"] for b in cal_bins], "o-", color="#3a86ff", label="Calibrated LR (Platt)")
    ax1.set_xlabel("Mean Predicted Dropout Probability")
    ax1.set_ylabel("Observed Dropout Rate")
    ax1.set_title("10-Bin Calibration Curve (Test Set)")
    ax1.legend(fontsize=8)
    ax1.grid(True, linestyle="--", alpha=0.5)

    ax2.plot([0, 1], [0, 1], "--", color="#888888", label="Random Coaching")
    ax2.plot([g["pct_contacted"] for g in gain_pts], [g["pct_captured"] for g in gain_pts], "s-", color="#2a9d8f", label="Calibrated LR")
    ax2.set_xlabel("Share of Runners Reached (Top-Risk Sorted)")
    ax2.set_ylabel("Share of Pre-M6 Dropouts Captured")
    ax2.set_title("Cumulative Gain Curve (Test Set)")
    ax2.legend(fontsize=8)
    ax2.grid(True, linestyle="--", alpha=0.5)

    plt.tight_layout()
    plt.savefig(os.path.join(reports_dir, "dropout_calibration_gain.png"))
    plt.close()

    # 3. Runner Cluster Trajectories & K-Selection
    months_axis = list(range(1, 13))
    fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(14, 4.2), dpi=150)
    palette = {"stable": "#2a9d8f", "sprint_stall": "#e63946", "catch_up": "#f4a261"}

    for c in clusters["clusters"]:
        col = palette.get(c["key"], "#3a86ff")
        ax1.plot(months_axis, c["monthly"]["log_days"], "o-", color=col, label=f"{c['key']} ({c['share']:.0%})")
        ax2.plot(months_axis, c["monthly"]["save_ratio"], "s-", color=col, label=f"{c['key']} (drop={c['dropout_rate']:.0%})")

    ax1.set_title("Monthly Ledger Days by Cluster")
    ax1.set_xlabel("Month")
    ax1.set_ylabel("Avg Log Days")
    ax1.legend(fontsize=8)
    ax1.grid(True, linestyle="--", alpha=0.5)

    ax2.axhline(1.0, color="#666666", linestyle=":", linewidth=1)
    ax2.set_title("Monthly Save Ratio by Cluster")
    ax2.set_xlabel("Month")
    ax2.set_ylabel("Avg Save Ratio")
    ax2.legend(fontsize=8)
    ax2.grid(True, linestyle="--", alpha=0.5)

    k_evals = cluster_full.get("k_evaluations", [])
    if k_evals:
        ax3.plot([e["k"] for e in k_evals], [e["silhouette"] for e in k_evals], "D-", color="#3a86ff")
        ax3.axvline(clusters["k"], color="#e63946", linestyle="--", label=f"Selected k={clusters['k']}")
    ax3.set_title(f"K-Selection Silhouette (ARI={clusters['ari_vs_archetype']:.3f})")
    ax3.set_xlabel("k")
    ax3.set_ylabel("Silhouette Score")
    ax3.legend(fontsize=8)
    ax3.grid(True, linestyle="--", alpha=0.5)

    plt.tight_layout()
    plt.savefig(os.path.join(reports_dir, "runner_clusters.png"))
    plt.close()

    # 4. Write Markdown Report
    md = []
    md.append("# 柴寶島「理財馬拉松流失預測」ML 管線評估報告\n")
    md.append(f"- **模型版本**：`{model_version}`")
    md.append(f"- **合成資料標記**：`synthetic: true`（`n={truth['n_runners']:,}` 位合成跑者、模擬 `{truth['months']}` 個月、`seed={truth['seed']}`）")
    md.append(f"- **測試集樣本數 / 第 6 月前放棄基準率**：`n_test = {metrics['n_test']:,}` / `base_rate = {metrics['base_rate']:.2%}`")
    md.append("- **用途治理（D020）**：流失風險分數**僅限用於陪跑（coaching）**——每週記帳提醒、建議調降月目標、推薦學習模組、柴寶打氣訊息；**嚴禁用於行銷、金融商品推薦或授信評估**。\n")

    md.append("## 1. 測試集模型績效比較（第 60 天快照預測第 180 天前流失）\n")
    md.append("| 模型 | PR-AUC | 95% Bootstrap CI（依 uid） | ROC-AUC | Brier Score |")
    md.append("|---|---:|---|---:|---:|")
    for m in models:
        md.append(
            f"| {m['label']} (`{m['id']}`) | {m['pr_auc']:.4f} | "
            f"[{m['ci_lo']:.4f}, {m['ci_hi']:.4f}] | {m['roc_auc']:.4f} | {m['brier']:.4f} |"
        )
    md.append("")
    md.append(
        f"> 瀏覽器端僅部署 **校準邏輯斯迴歸 (`lr_cal`)**（Platt 校準參數：`a = {model_lr['calibration']['a']:.4f}`, "
        f"`b = {model_lr['calibration']['b']:.4f}`），XGBoost 僅作為離線非線性基準對照。\n"
    )
    md.append("![模型績效比較](dropout_model_comparison.png)\n")
    md.append("![校準與累積增益曲線](dropout_calibration_gain.png)\n")

    md.append("## 2. 特徵權重排行（校準邏輯斯迴歸）\n")
    md.append("| 排名 | 特徵欄位 | 中文說明 | 標準化權重（正值＝提高流失風險） |")
    md.append("|---:|---|---|---:|")
    for idx, fw in enumerate(metrics["feature_weights"], start=1):
        md.append(f"| {idx} | `{fw['feature']}` | {fw['label']} | {fw['weight']:+.4f} |")
    md.append("")

    md.append("## 3. 跑者 12 個月軌跡分群結果（KMeans + 淺決策樹）\n")
    md.append(
        f"- **自動選取群數**：`k = {clusters['k']}`（k ∈ [2, 6] 中 Silhouette 最高 = `{clusters['silhouette']:.4f}`）\n"
        f"- **與生成原型一致度（ARI vs archetype）**：`{clusters['ari_vs_archetype']:.4f}`（分群與命名全程未讀取 `archetype`）\n"
        f"- **淺決策樹規則保真度**：`{cluster_full.get('dt_fidelity', 0):.2%}`\n"
    )
    md.append("| 群組 | 代碼 | 佔比 | 第 6 月前流失率 | 可讀決策樹規則 |")
    md.append("|---|---|---:|---:|---|")
    for c in clusters["clusters"]:
        md.append(f"| {c['name']} | `{c['key']}` | {c['share']:.2%} | {c['dropout_rate']:.2%} | {c['rule_text']} |")
    md.append("")
    md.append("![跑者分群軌跡](runner_clusters.png)\n")

    md.append("## 4. 測試集風險分級與陪跑行動（D020 陪跑限定）\n")
    md.append("| 風險分級 | 分數區間 | 測試集人數 | 佔比 | 實際流失率 | 允許之陪跑行動 |")
    md.append("|---|---|---:|---:|---:|---|")
    for t in analytics["risk"]["tiers"]:
        acts = "；".join(t["actions"])
        md.append(
            f"| {t['label']} (`{t['tier']}`) | [{t['lo']:.2f}, {t['hi']:.2f}) | "
            f"{t['n']} | {t['share']:.2%} | {t['actual_rate']:.2%} | {acts} |"
        )
    md.append("")

    md.append("## 5. 理財馬拉松整體漏斗（全體 20,000 名合成跑者）\n")
    md.append("| 階段 | 人數 | 比率 |")
    md.append("|---|---:|---:|")
    for st in analytics["funnel"]:
        note = f"（限目標月數 ≤ 12，母體 {st['eligible']:,} 人）" if "eligible" in st else ""
        md.append(f"| {st['stage']}{note} | {st['n']:,} | {st['rate']:.2%} |")
    md.append("")

    md.append("## 6. 限制與誠實聲明\n")
    md.append("1. 本報告所有數據與模型指標皆建立於 `ml/generate.py` 產生的合成資料，旨在驗證端到端特徵、校準、可解釋性與前後端一致性架構，**不代表真實銀行客戶流失率**。")
    md.append("2. 所有輸出皆受 D020 規則閘門（`dropout_usage_allowed`）保護，禁止將流失風險分數轉作任何商業行銷、金融商品推薦或信用評分用途。\n")

    report_path = os.path.join(reports_dir, "report.md")
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(md))
    print(f"Report written to {report_path}")


if __name__ == "__main__":
    generate_visualizations_and_report()
