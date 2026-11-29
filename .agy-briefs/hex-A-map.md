工作 A：把 hex 2.5D 六角島地圖換進柴寶島原型。

先完整讀 `.agy-briefs/hex-contract.md`（共用介面約定），照它的島 id、事件、API 與檔案分工做。只改這些檔案：`js/map.js`、新增 `js/map3d.js`、`index.html`（只能加 importmap 與 module script 標籤，不要動其他內容）。不要改 core.js、learn.js、panel.js、data.js、app.css、demo.js——那是另一個同時進行的工作 B 的檔案。

## 來源
`/Users/frank/Documents/uni/115-1/資材金融/彰化銀行競賽/hex-island-demo/index.html`：Three.js（unpkg three@0.160.0 importmap）六角島，每座島預先建好 `land[0..5]`（陸地／環境）和 `build[0..5]`（建築），`buildLand(k,L,...)` 畫環境、各島函式 `bank/agri/port/edu/housing/energy/tech/cardIsland(k,L)` 畫建築。把需要的程式搬到 `js/map3d.js`。

## 要做的事
1. **載入方式**：原型其他檔案是一般 `<script>`。`js/map.js` 改成 shim：立刻定義 `SB.map = { init, focus, refresh }`，先把 init 的參數存起來；`js/map3d.js` 是 `<script type="module">`（在 index.html 的 app.js 之後加 importmap＋module），載入後把真正實作接上並處理先前排隊的 init。
2. **配置**：中央 `uni`＝財寶大學（用 `edu` 建築）；外圈 6 座：`savings`→`agri`（存錢果園）、`payment`→`port`（支付港口）、`credit`→`cardIsland`、`invest`→`tech`、`loan`→`housing`、`insure`→`bank`；`fx`、`trust` 放在外圍兩個位置（用 `energy` 與 `bank` 外型），永遠是灰色預覽島。島名用 `SB.DATA.islands` 的 name；uni 叫「財寶大學」、fx「外匯島」、trust「信託島」。
3. **雙軸顯示**（取代原本單一等級）：
   - 陸地：未持有且 envLevel=0 → `land[0]`（灰暗）；否則 envLevel 0/1/2/3 → `land[1]/[2]/[4]/[5]`。
   - 建築：holdLevel 0 → 不顯示建築；1/2/3 → `build[1]/[3]/[5]`。
   - 未持有的島（holdLevel=0）在島上方顯示小標籤「預覽」可點；點了以半透明／灰暗方式短暫顯示 `build[3]` 約 3 秒（示意持有後的樣子）。
   - `uni` 永遠有建築（用 `build[3]`），環境用所有功能島 envLevel 平均四捨五入。
   - 升級動畫沿用原本的長出來＋光環；`progress`、`holding` 事件只更新該島；`account`、`profile`、`reset` 全部重畫。
4. **可愛奶油風**：只保留白天一個時段，調成粉嫩奶油色：天空奶油＋淡桃色、海水薄荷藍綠（#62c6dd / #3aa6c4 系）、霧用奶油色；岩壁從灰黑改成暖咖啡／奶茶色系；關掉後製光暈（bloom）。拿掉原 demo 的效能面板、全部等級滑桿、限時活動按鈕、3D/2.5D 切換：**固定用 2.5D 正交相機**，可以拖曳平移、雙指或滾輪縮放，保留左右旋轉視角的兩個小按鈕（放在地圖右下角）。
5. **尺寸**：renderer 放進 `mapWrapEl`，依容器大小（不是 window）調整，用 ResizeObserver。手機像素比上限 1.5。點擊用 raycaster，拖曳超過 6px 不算點擊。
6. **HUD**：在 `hudEl` 畫上方列：柴寶頭像 `SB.img('shiba-head')`、標題「柴寶島」、柴寶幣數字（監聽 `coins`）、「我的成長」按鈕。樣式前綴 `.m3-`，用 `SB.css('m3', css)` 注入，奶油風、粗咖啡外框。
7. **島名標籤**：每座島上方一個小膠囊標籤（HTML 疊在 canvas 上），顯示島名，以及兩個小圖示：🏠 持有等級、🌿 環境等級（例如「存錢果園 🏠1 🌿2」）。灰色島的標籤半透明，加「預覽」字樣。
8. `SB.map.focus(id)`：相機平移到該島並稍微放大。監聽 `nav` 事件做 focus。

## 驗收
- 在 `shibao-island` 資料夾跑 `python3 -m http.server 8790` 後開 http://localhost:8790/ ，地圖正常顯示 9 座島、可點擊、console 沒有錯誤（工作 B 的函式還沒好時要用 typeof 檢查避免報錯）。
- 完成後回報：改了哪些檔案、如何驗證、已知問題。不要 git commit。
