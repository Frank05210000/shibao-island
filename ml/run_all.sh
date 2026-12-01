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
N_RUNNERS="${N_RUNNERS:-20000}"

echo "=========================================================="
echo "柴寶島 ML 管線（理財馬拉松流失預測 — 陪跑專用模型＋軌跡分群＋分析匯出）"
echo "工作目錄: $ROOT_DIR | Python: $PY | N_RUNNERS: $N_RUNNERS"
echo "開始時間: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="

# 1. 內容規格匯出 (Node.js)
echo ""
echo ">>> [Step 1/8] 匯出八島與課程規格 (ml/export_content.mjs)..."
node ml/export_content.mjs

# 2. 合成理財馬拉松跑者資料 (Python)
echo ""
echo ">>> [Step 2/8] 生成合成馬拉松跑者資料 n=${N_RUNNERS}, months=12 (ml/generate.py)..."
"$PY" ml/generate.py --n "$N_RUNNERS" --months 12 --seed 42 --out ml/data/

# 3. 第 60 天快照特徵與第 6 月前放棄標籤 (Python)
echo ""
echo ">>> [Step 3/8] 建立第 60 天快照特徵與 dropout_6m 標籤 (ml/features.py)..."
"$PY" ml/features.py --data-dir ml/data --seed 42

# 4. 驗證規則引擎與 D020 陪跑用途閘門 (Python)
echo ""
echo ">>> [Step 4/8] 驗證規則引擎與 D020 陪跑用途閘門 (ml/rules.py)..."
"$PY" ml/rules.py

# 5. 跑者 12 個月軌跡分群與淺決策樹規則萃取 (Python)
echo ""
echo ">>> [Step 5/8] 跑者軌跡分群與決策樹規則萃取 (ml/cluster.py)..."
"$PY" ml/cluster.py --data-dir ml/data --seed 42

# 6. 單一流失模型訓練與校準評估 (Python: Rule vs Calibrated LR vs XGBoost)
echo ""
echo ">>> [Step 6/8] 訓練理財馬拉松流失模型與校準評估 (ml/train.py)..."
"$PY" ml/train.py --data-dir ml/data --seed 42

# 7. 匯出輕量 JSON 產物至 assets/ml/
echo ""
echo ">>> [Step 7/8] 匯出模型、指標、分群、分析與樣本至 assets/ml/ (ml/export.py)..."
"$PY" ml/export.py --data-dir ml/data --out assets/ml --seed 42

# 8. 產出視覺化圖檔與流失模型評估報告 (Python)
echo ""
echo ">>> [Step 8/8] 產生圖檔與評估報告 (ml/generate_report.py)..."
"$PY" ml/generate_report.py

# 執行驗證測試套件 (pytest)
echo ""
echo ">>> [Validation] 執行 pytest 一致性與合規測試..."
"$PY" -m pytest ml/tests -q

echo ""
echo "=========================================================="
echo "執行完畢！報告已寫入 ml/reports/report.md"
echo "完成時間: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="
