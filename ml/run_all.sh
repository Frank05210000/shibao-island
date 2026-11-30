#!/usr/bin/env bash
set -e

# Change to shibao-island project root
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "=========================================================="
echo "柴寶島 ML 原型第 1 段（離線 Python 流程・第 1 段追加修改）"
echo "工作目錄: $ROOT_DIR"
echo "開始時間: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="

# 1. 內容規格匯出 (Node.js)
echo ""
echo ">>> [Step 1/8] 匯出內容規格 (ml/export_content.mjs)..."
node ml/export_content.mjs

# 2. 合成行為資料生成 (Python: n=50000, days=90)
echo ""
echo ">>> [Step 2/8] 生成合成資料 n=50000 (ml/generate.py)..."
python3 ml/generate.py --n 50000 --days 90 --seed 42 --out ml/data/

# 3. 特徵快照與標籤產生 (Python)
echo ""
echo ">>> [Step 3/8] 建立特徵快照與標籤 (ml/features.py)..."
python3 ml/features.py

# 4. 規則引擎與基準測試 (Python)
echo ""
echo ">>> [Step 4/8] 驗證規則引擎 (ml/rules.py)..."
python3 ml/rules.py

# 5. 客群雙軌分群與可讀規則提取 (Python: activity + interest)
echo ""
echo ">>> [Step 5/8] 客群雙軌分群與決策樹規則提取 (ml/cluster.py)..."
python3 ml/cluster.py --data ml/data/snapshots.parquet --seed 42

# 6. 八島預測模型訓練與指標計算 (Python: LR + Tuned XGBoost + 95% Bootstrap CI)
echo ""
echo ">>> [Step 6/8] 訓練八島 LR 與 XGBoost 模型 (ml/train.py)..."
python3 ml/train.py --data ml/data/snapshots.parquet --seed 42

# 7. 模型 artifacts 與 sample profiles 匯出至 assets/ml/ (Python: with decision traces)
echo ""
echo ">>> [Step 7/8] 匯出成果至 assets/ml/ (ml/export.py)..."
python3 ml/export.py --data ml/data/snapshots.parquet --out assets/ml/ --seed 42 --n 50000

# 8. 產出視覺化圖檔與完整報告 (Python)
echo ""
echo ">>> [Step 8/8] 產生圖檔與報告 (ml/generate_report.py)..."
python3 ml/generate_report.py

# 執行驗證測試套件 (pytest)
echo ""
echo ">>> [Validation] 執行 pytest 自動化測試..."
python3 -m pytest ml/tests -q

echo ""
echo "=========================================================="
echo "執行完畢！報告已寫入 ml/reports/report.md"
echo "完成時間: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="
