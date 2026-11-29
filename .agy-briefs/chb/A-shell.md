任務 A：把柴寶島原型的「外框」改成彰化銀行 e財寶 App 的介面風格。

先讀：
- docs/CHB-UI規格.md（完整規格，照做）
- 參考截圖：.agy-briefs/chb/ref-首頁.webp、.agy-briefs/chb/ref-優惠.webp（彰銀 App 真實畫面，看清楚卡片角標、黃色圓圖示膠囊、浮動底部選單、紅色選中槓）
- AGENTS.md、SPEC.md 的「硬性規則」章節（不可用 ES modules/import；一般 <script>；掛在 window.SB）

你只能改這些檔案：
- css/app.css（tokens 改值與新增、共用元件、#tabbar、#statusbar、#desk/#phone/#pitch、sheet/overlay/modal/toast/#sb-say）
- app.html、classic/index.html（底部選單 markup 改成 首頁｜優惠｜柴寶島｜理財｜更多，用 inline SVG 圖示、不用 emoji；新增首頁/優惠/理財畫面的容器；載入新檔 js/bank.js）
- js/app.js（分頁切換：首頁/優惠/理財 顯示對應畫面並隱藏地圖與 HUD/dock；柴寶島 照舊 emit nav；更多 照舊開示範選單；選中狀態 .on 與 aria-current 要正確）
- 新檔 js/bank.js：SB.bank，負責畫首頁、優惠、理財三個靜態示意畫面（規格第 4 節）。CSS 用 SB.css('bk', ...)，class 前綴 .bk-。首頁的「柴寶島」入口卡和「查看任務」、優惠的柴寶島橫幅，點了要切到柴寶島分頁：透過 SB.emit 或呼叫 app.js 提供的切換函式（例如在 app.js 定義 SB.app.goTab(name) 並讓 bank.js 只呼叫它），不要直接呼叫 map/panel/learn。入口卡的等級與金幣讀 SB.state（唯讀）。
- js/map3d.js 裡 `const CSS = \`...\`` 這一段 HUD 樣式（只改 CSS 字串，不動 Three.js 邏輯）
- js/demo.js 裡 SB.css('lv', ...) 的 CSS 字串
- SPEC.md 的「視覺風格」章節：改寫成新風格，指向 docs/CHB-UI規格.md

不要改：js/panel.js、js/learn.js、js/games/*（另一位同時在改）、js/core.js 的邏輯、tools/start.py、kb/。不要 git commit、不要 push。

注意：
- --tab-h 改大後，地圖、#dock、#sb-say 不能被浮動選單擋住。
- 不要放彰銀 Logo 圖片或真實廣告圖；保留「非官方概念原型」聲明（#pitch-note、#m-disclaimer）。
- 圖片一律加 onerror 備援。
- 完成後用 `python3 serve.py 8792` 起本機伺服器自己開 http://localhost:8792/app.html 看一下首頁、優惠、柴寶島三個分頁沒有 console error（如果你有瀏覽器工具）；沒有就至少 `node --check` 每個改過的 js。
- 回報：改了哪些檔、每個分頁長什麼樣、有沒有偏離規格的地方。
