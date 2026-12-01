# 柴寶島知識庫（索引）

柴寶島的概念設計都記在這裡。**這份檔案是唯一的入口**：每個概念一個檔案，靠編號互相引用。

## 使用規則

1. **一個概念一個檔案**。檔名是 `編號-英文代稱.md`，標題寫中文。
2. **編號永不重用**。概念作廢時把狀態改成 `已取代`，檔案保留不刪。
3. **改決定 → 先寫決策**。在 [decisions.md](decisions.md) 新增一筆 `D###`，寫明「取代 D###」，再去改相關的概念檔。不要直接覆寫舊內容。
4. **還沒定的事放 [open-questions.md](open-questions.md)**，不要寫進概念檔裡裝成定案。
5. **新增概念**：複製 [_template.md](_template.md) → 取下一個可用編號 → 在下方索引加一列。
6. 不確定的數字（銀行門檻、法規條文）寫「待查」，不要編造。

### 狀態標記

| 狀態 | 意思 |
|---|---|
| 定案 | 團隊已同意，原型照這個做 |
| 提案 | 有完整構想，等待團隊確認 |
| 草案 | 只有方向，細節待補 |
| 已取代 | 被新決策取代，只保留作紀錄 |
| 暫緩 | 方向保留，但這次競賽不做 |

### 編號前綴

| 前綴 | 類別 | 資料夾 |
|---|---|---|
| C | 核心概念（等級、視覺、系統規則） | `concepts/` |
| I | 功能島 | `islands/` |
| M | 行銷與資料應用 | `marketing/` |
| L | 法遵與風險 | `compliance/` |
| G | 規則圖（Mermaid） | `graphs/` |
| D | 決策紀錄 | `decisions.md` |
| Q | 待決問題 | `open-questions.md` |

---

## 索引

### 核心概念

| 編號 | 標題 | 狀態 | 一句話 |
|---|---|---|---|
| [C01](concepts/C01-dual-axis-visual.md) | 雙軸視覺模型 | 定案 | 建築豪華度＝財富，環境茂盛度＝知識 |
| [C02](concepts/C02-wealth-tier.md) | 財富（建築） | 提案 | 不做對外財富等級；建築只反映各島持有 |
| [C03](concepts/C03-island-level.md) | 功能島等級（知識＋行動） | 定案 | Lv1、Lv2 各需一項知識＋一項行動，Lv3 只需知識；持有只影響建築 |
| [C04](concepts/C04-university.md) | 柴寶金融學堂 | 提案 | 系統課程、學位制度，唯一不看財富的島 |
| [C05](concepts/C05-decay.md) | 衰退與降級 | 提案 | 環境會荒廢可修復，建築不倒退 |
| [C06](concepts/C06-onboarding.md) | 新開戶冷啟動 | 定案 | 開戶即有第一間小屋＋三個新手任務 |
| [C07](concepts/C07-island-unlock.md) | 島嶼顯示規則 | 定案 | 不鎖島；未使用的島灰色、可學習、可預覽 |
| [C08](concepts/C08-continent-material.md) | 主大陸材質＝財富 | 已取代 | 草地→石磚→鑲金；被 D001 取代 |
| [C09](concepts/C09-perks.md) | 權益系統 | 提案 | 建築與環境都能換實際權益，知識也能換優惠 |
| [C10](concepts/C10-service-links.md) | 業務導流 | 提案 | 島上一鍵連到真實服務；不導流借錢投資 |

### 功能島

| 編號 | 島 | 原型 id | 狀態 | 對應彰銀業務 |
|---|---|---|---|---|
| [I01](islands/I01-savings.md) | 存款島 | `savings` | 草案 | 台外幣存款、數位帳戶、薪轉 |
| [I02](islands/I02-card.md) | 卡片島 | `credit` | 草案 | 信用卡、簽帳金融卡 |
| [I03](islands/I03-payment.md) | 支付島 | `payment` | 草案 | 轉帳、繳費、自動扣繳 |
| [I04](islands/I04-fx.md) | 外匯島 | （原型尚無） | 草案 | 換匯、外幣存款 |
| [I05](islands/I05-loan.md) | 貸款島 | `loan` | 提案 | 房貸、信貸 |
| [I06](islands/I06-invest.md) | 投資島 | `invest` | 草案 | 基金、ETF、債券、黃金存摺 |
| [I07](islands/I07-insure.md) | 保險島 | `insure` | 提案 | 銀行保險代理 |
| [I08](islands/I08-trust.md) | 信託島 | （原型尚無） | 草案 | 退休信託、安養信託、保險金信託 |

### 行銷與資料應用

| 編號 | 標題 | 狀態 | 一句話 |
|---|---|---|---|
| [M01](marketing/M01-quadrants.md) | 財富 × 知識四象限 | 提案 | 四個客群，各自對應不同策略 |
| [M02](marketing/M02-rule-table.md) | 規則式真值表 | 提案 | 島嶼等級向量＋十幾條規則，上線第一天就能用 |
| [M03](marketing/M03-ml-uplift.md) | 機器學習與 uplift | 暫緩 | 預測「推了才會動」的人 |
| [M04](marketing/M04-federated.md) | 聯邦學習 | 暫緩 | 手機端（橫向）＋跨機構（縱向） |
| [M05](marketing/M05-roadmap.md) | 資料應用三階段 | 暫緩 | 規則 → 集中式 ML → 聯邦學習 |
| [M06](marketing/M06-segment-table.md) | 內部分群定義表 | 提案 | 先分群再翻成規則；每群寫明禁止事項 |
| [M07](marketing/M07-data-dictionary.md) | 八島資料字典與特徵規格 | 草案 | 每個欄位的角色、用途層級與禁止用途 |
| [M08](marketing/M08-ml-proposal.md) | D015 修訂提案：混合式推薦與 ML 原型 | 提案 | 規則管安全、模型管排序；合成資料訓練 |

### 法遵與風險

| 編號 | 標題 | 狀態 | 一句話 |
|---|---|---|---|
| [L01](compliance/L01-fair-treatment.md) | 公平待客與適合度 | 提案 | 升級不能逼人購買 |
| [L02](compliance/L02-privacy-consent.md) | 個資與行銷同意 | 定案 | 兩層同意：資料必要、行銷可選附誘因 |
| [L03](compliance/L03-ai-explainability.md) | AI 可解釋與公平 | 提案 | 模型結果要能翻譯成「因為你的某島…」 |
| [L04](compliance/L04-wealth-visibility.md) | 財富可見性 | 提案 | 建築只有本人看得到 |

### 規則圖

規則的正式圖示版本，用 Mermaid 寫成，可在 VS Code、GitHub 直接顯示。規則改了，圖要一起改。

| 編號 | 圖 | 狀態 | 對應規則 |
|---|---|---|---|
| [G01](graphs/G01-dual-axis.md) | 雙軸模型 | 定案 | D001 |
| [G02](graphs/G02-island-upgrade.md) | 單島升級規則 | 定案 | D008 |
| [G03](graphs/G03-user-journey.md) | 新用戶旅程 | 定案 | D012、D013 |
| [G04](graphs/G04-island-states.md) | 島的狀態 | 定案 | D014、D005 |
| [G05](graphs/G05-service-links.md) | 業務導流決策樹 | 提案 | D009、D010 |
| [G06](graphs/G06-segmentation.md) | 從島嶼等級到精準行銷 | 提案 | M02、M06 |
| [G07](graphs/G07-kb-map.md) | 知識庫地圖 | 自動產生 | 全部（執行 `python3 graphs/build_g07.py` 更新） |
| [G08](graphs/G08-subsystems.md) | 子系統劃分 | 提案 | D008、C05（程式架構，非遊戲規則） |
| [G09](graphs/G09-ai-pipeline.md) | AI 原型資料流程 | 提案 | M07、M08 |
| [G10](graphs/G10-data-er.md) | 資料 ER 圖 | 提案 | M07、M08 |
| [G11](graphs/G11-roadmap.md) | AI 示範開發路線 | 提案 | M08 §0 |

### 紀錄

- [decisions.md](decisions.md)：決策紀錄（D001–）
- [open-questions.md](open-questions.md)：待決問題（Q01–）
- [glossary.md](glossary.md)：名詞表

### 下一個可用編號

C11 · I09 · M09 · L05 · G12 · D017 · Q23

（D008 已由「知識＋行動升級機制」子對話使用）
