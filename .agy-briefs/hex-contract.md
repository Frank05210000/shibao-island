# 柴寶島 hex 2.5D 改版：共用介面約定（兩個開發工作都要遵守）

專案：`/Users/frank/Documents/uni/115-1/資材金融/彰化銀行競賽/shibao-island`（git 分支 `feat/hex-map`）
先讀：`SPEC.md`（原型規格）、`kb/README.md`、`kb/graphs/G01-dual-axis.md`、`G02-island-upgrade.md`、`G03-user-journey.md`、`G04-island-states.md`、`G05-service-links.md`、`G06-segmentation.md`、`kb/marketing/M06-segment-table.md`。
介面語言：繁體中文（台灣用語）。風格：可愛奶油風（`css/app.css` 的 `:root` 變數：cream #fff4e6、粗咖啡色外框 #3b2a20、圓角、貼紙感）。

## 核心規則（雙軸，D001／D008 草案 A）
- **環境＝知識＋行動**：每座島的「環境等級」0..3。
- **建築＝持有**：每座島的「持有等級」0..3。持有不影響環境等級。
- 每升一級環境，知識和行動各需完成一項：`envLevel = min(已完成知識數, 已完成行動數, 3)`。
- 未持有的島是「灰色島」，一樣可以學習、環境照樣長；可以「預覽」持有後的樣子。

## 島 id
- 6 座功能島（原型已有內容）：`savings` `credit` `payment` `invest` `loan` `insure`
- 中央島：`uni`（財寶大學）
- 外圍灰色預覽島（沒有完整內容）：`fx`（外匯島）、`trust`（信託島）
- 原型的 `home`（柴寶小屋）**不再出現在地圖上**；「我的成長」改由 HUD 按鈕開啟。

## core.js 新增（由「工作 B」實作，「工作 A」只呼叫）
```js
SB.KNOW_KEYS = ['read','quiz','apply','uni'];          // 知識類里程碑
SB.ACT_KEYS  = ['game','task','setting','calc','alert']; // 行動類里程碑
SB.envLevel(id)    // 0..3 = min(知識完成數, 行動完成數, 3)；read=true、quiz>=70、game>0、task=true 算完成，其餘 key 為 true 算完成
SB.holdLevel(id)   // 0..3，讀 SB.state.holdings[id]（預設 0）
SB.isHeld(id)      // holdLevel(id) > 0
SB.setHolding(id, lv)  // 寫入並 emit('holding', {island:id})
SB.state.holdings  // { [id]: 0..3 }
SB.state.consent   // { data: bool, marketing: bool }
SB.state.account   // 目前示範帳號 id 或 null
```
`SB.islandLevel` 保留（相容舊程式），但改成回傳 `SB.envLevel`。
`SB.markMilestone(id, key)` 要接受新的 key（apply/uni/setting/calc/alert）。

## 事件（emit 方與監聽方）
- `progress` {island,key}：環境可能改變 → 地圖更新該島
- `holding` {island}：持有改變 → 地圖更新該島建築
- `account` {id}：切換示範帳號，整個 state 換掉 → 地圖全部重畫並飛回總覽
- `profile`、`reset`、`coins`、`nav` {island}：沿用原型

## 地圖對外 API（由「工作 A」實作）
```js
SB.map.init(mapWrapEl, hudEl)  // app.js 會呼叫；hud 要有：標題「柴寶島」、柴寶幣、「我的成長」按鈕（SB.learn.openGrowth()）
SB.map.focus(id)
SB.map.refresh()               // 依 state 重畫所有島
```
點島：功能島 → `SB.visit(id)` 後 `SB.panel.open(id)`；`uni` → `SB.learn.openUniversity()`；`fx`/`trust` → `SB.panel.openPreview(id)`。
（`openUniversity`、`openPreview` 由工作 B 提供；工作 A 呼叫前先檢查函式存在，不存在就 `SB.toast`。）

## 檔案分工（嚴格遵守，不要改對方的檔案）
| 工作 A：3D 地圖 | 工作 B：邏輯與介面 |
|---|---|
| `js/map.js`（改成 shim）、新增 `js/map3d.js`、`index.html`（只加 importmap 與 module script） | `js/core.js`、`js/learn.js`、`js/panel.js`、`js/data.js`、`css/app.css`、新增 `js/demo.js`、`index.html` 的左側 `#pitch` 區塊內容 |
