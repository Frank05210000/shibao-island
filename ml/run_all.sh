#!/usr/bin/env bash
set -e

# Change to shibao-island project root
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
PY="${ROOT_DIR}/ml/.venv/bin/python"
if [ ! -x "$PY" ]; then
  PY="python3"
fi
N_USERS="${N_USERS:-20000}"

echo "=========================================================="
echo "柴寶島 ML 管線（Project Renaissance — 校準監督式 ML＋雙軌分群＋分析匯出）"
echo "工作目錄: $ROOT_DIR | Python: $PY | N_USERS: $N_USERS"
echo "開始時間: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="

# 1. 內容規格匯出 (Node.js)
echo ""
echo ">>> [Step 1/8] 匯出內容規格 (ml/export_content.mjs)..."
node ml/export_content.mjs

# 2. 合成行為資料生成 (Python)
echo ""
echo ">>> [Step 2/8] 生成合成資料 n=${N_USERS} (ml/generate.py)..."
"$PY" ml/generate.py --n "$N_USERS" --days 90 --seed 42 --out ml/data/

# 3. 特徵快照與標籤產生 (Python)
echo ""
echo ">>> [Step 3/8] 建立特徵快照與標籤 (ml/features.py)..."
"$PY" ml/features.py

# 4. 規則引擎與基準測試 (Python)
echo ""
echo ">>> [Step 4/8] 驗證規則引擎 (ml/rules.py)..."
"$PY" ml/rules.py

# 5. 客群雙軌分群與可讀規則提取 (Python: train-only deduplicated)
echo ""
echo ">>> [Step 5/8] 客群雙軌分群與決策樹規則提取 (ml/cluster.py)..."
"$PY" ml/cluster.py --data ml/data/snapshots.parquet --seed 42

# 6. 八島預測模型訓練與校準評估 (Python: Rule vs Calibrated LR vs XGBoost)
echo ""
echo ">>> [Step 6/8] 訓練八島模型與校準評估 (ml/train.py)..."
"$PY" ml/train.py --data ml/data/snapshots.parquet --seed 42

# 7. 模型 artifacts、測試集樣本與平台分析匯出至 assets/ml/
echo ""
echo ">>> [Step 7/8] 匯出成果至 assets/ml/ (ml/export.py)..."
"$PY" ml/export.py --data ml/data/snapshots.parquet --out assets/ml/ --seed 42 --n "$N_USERS"

# 8. 產出視覺化圖檔與動態報告 (Python)
echo ""
echo ">>> [Step 8/8] 產生圖檔與報告 (ml/generate_report.py)..."
"$PY" ml/generate_report.py

# 執行驗證測試套件 (pytest)
echo ""
echo ">>> [Validation] 執行 pytest 自動化測試..."
"$PY" -m pytest ml/tests -q

echo ""
echo "=========================================================="
echo "執行完畢！報告已寫入 ml/reports/report.md"
echo "完成時間: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="
