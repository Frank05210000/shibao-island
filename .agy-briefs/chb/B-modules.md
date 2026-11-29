任務 B：把柴寶島各畫面模組的 CSS 改成彰化銀行 e財寶 App 的介面風格。

先讀：
- docs/CHB-UI規格.md（完整規格，第 2、3、5 節最重要）
- 參考截圖：.agy-briefs/chb/ref-首頁.webp、.agy-briefs/chb/ref-優惠.webp
- AGENTS.md

背景：另一位同時在改 css/app.css 的 tokens。改完後 --bw 會是 0px、--shadow 會是 none、--brown 會變成深灰 #333、--cream 淺灰、--card 白、--red 彰銀紅、--sun 彰銀黃，並新增 --pill、--line、--p-yellow/--p-mint/--p-peach/--p-lav/--p-sky（以及 -c 角標色）、--chb-red、--chb-yellow、--r-card、--shadow-float、--ink/--ink-2/--ink-3。你可以直接使用這些變數（寫 var(--p-mint,#DCF1F0) 這種帶預設值的寫法更安全）。

你只能改這些檔案裡的 CSS 字串（SB.css(...) 的內容與 inline style），不要動遊戲邏輯、文案、資料：
- js/panel.js
- js/learn.js
- js/games/savings.js、payment.js、credit.js、invest.js、loan.js、insure.js

要做的事：
1. 所有寫死的粗外框（`2px/3px/4px solid var(--brown...)`、`#3b2a20`）：容器卡片改成無框（大圓角 + 白底或粉彩底）；真正需要邊界才看得懂的（棋盤格、拖放目標、輸入框、選項）改 `1.5px solid var(--line,#EBEBEB)` 或淺色底。
2. 所有硬陰影（`0 Npx 0 var(--brown)`、`0 Npx 0 #...`）刪掉；浮起來的東西才用 var(--shadow-float)。按下去的 translateY 位移效果改成 opacity。
3. font-weight 900 → 標題 600–700、內文 400–500。
4. 寫死的奶油/咖啡色（#fff4e6、#ffe9d2、#fffdf9、#3b2a20、#7a5a45、#a88a72、#f1d9c0 等）換成對應 token。
5. 選項按鈕：--pill 灰底；選中/正確 --p-mint 底 + 深綠字 #1F7A6F；錯誤 --p-peach 底 + 紅字 var(--chb-red)。進度條：--pill 軌道 + --chb-red 或 --chb-yellow 填色。
6. 面板裡的資訊卡盡量用 e財寶 的粉彩卡＋右上角角標樣式（規格第 1、3 節），每個島可以對應一個粉彩色。
7. 遊戲裡的角色、場景插畫、emoji 內容保留，只改介面元件。

不要改：css/app.css、app.html、js/app.js、js/core.js、js/map3d.js、js/demo.js、tools/、kb/。不要 git commit、不要 push。

完成後每個改過的檔案跑 `node --check`。回報：每個檔案改了什麼、哪裡有不確定或刻意保留外框的地方。
