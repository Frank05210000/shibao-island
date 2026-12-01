# 待決問題

規則：問題解決後，在該題寫上「已解決 → D###」，不要刪除。

## Q01
**已解決 → [D011](decisions.md#d011)：不做對外財富等級。**

~~財富等級的實際門檻要設多少？~~ 國泰世華、匯豐等銀行的貴賓門檻需要上官網查最新數字；彰銀自己的貴賓分級也要查。
相關：[C02](concepts/C02-wealth-tier.md)

## Q02
**已解決 → [D008](decisions.md#d008)：`read`＋`game`＝Lv1、`quiz`＋`task`＝Lv2，Lv3 新增一個知識里程碑；財富依模擬帳戶。**

~~原型的 `SB.islandLevel`（0..4 里程碑）要怎麼和三選二門檻（Lv0–3）對齊？財富要新增哪個欄位（例如 `wealthTier`）？原型用模擬資料填嗎？~~
相關：[C01](concepts/C01-dual-axis-visual.md)、[C03](concepts/C03-island-level.md)

## Q03
**環境與建築各階段的正式名稱與美術樣式。** 保險島現有的「沙灘小屋、燈塔、港口城」混用了建築元素，需要改名。
相關：[C01](concepts/C01-dual-axis-visual.md)、[I07](islands/I07-insure.md)

## Q04
**環境多久沒互動開始衰退？衰退幾階？** 修復要做幾題？
相關：[C05](concepts/C05-decay.md)

## Q05
**已解決 → [D013](decisions.md#d013)。**

**新手的三個任務是哪三個？**
相關：[C06](concepts/C06-onboarding.md)

## Q06
**已解決 → [D014](decisions.md#d014)：不鎖島。**

**要不要有島嶼解鎖順序？** 如果要，順序為何？
相關：[C07](concepts/C07-island-unlock.md)

## Q07
**其餘 7 座島的升級條件表（依 D008：知識＋行動）。** 目前只有保險島完整。
相關：[C03](concepts/C03-island-level.md)、I01–I08

## Q08
**柴寶金融學堂的學位要怎麼計算？** 學分怎麼換算、有哪些學院？
相關：[C04](concepts/C04-university.md)

## Q09
**實體講座、校園金融教育活動能不能換學分？** 需確認彰銀是否有相關活動，以及怎麼驗證出席。
相關：[C04](concepts/C04-university.md)

## Q10
**外匯島、信託島要不要放進這次的原型？** 原型目前只有 savings、payment、credit、invest、loan、insure、home。
相關：[I04](islands/I04-fx.md)、[I08](islands/I08-trust.md)

## Q11
**聯邦學習的縱向合作要舉哪一家保險公司當情境？** 需確認彰銀代理的保險公司，或改用虛構的合作夥伴。
相關：[M04](marketing/M04-federated.md)

## Q12
**要不要做「拜訪好友的島」社交功能？**
相關：[L04](compliance/L04-wealth-visibility.md)

## Q13
**彰銀本身有沒有證券經紀業務，還是只提供證券交割帳戶？** 決定投資島的「證券交易」連結要連到哪裡。
相關：[C10](concepts/C10-service-links.md)、[I06](islands/I06-invest.md)

## Q14
**彰銀現有的貴賓權益有哪些？**（轉帳免手續費次數、換匯優惠等）
相關：[C09](concepts/C09-perks.md)

## Q15
**島上放商品連結時，需要哪些廣告風險揭露？** 貸款的總費用年百分率、信用卡的警語等，實際條文與格式待查。
相關：[C10](concepts/C10-service-links.md)

---
以下 Q16–Q22 是 2026-11-24 對照原型（`SPEC.md`、`js/`）與知識庫後，發現**還沒寫進概念**的缺口。

## Q16
**原型的「建設等級」和 D001 衝突。** 原型讓學習里程碑（read/game/quiz/task）長出建築，但 D001 規定建築＝持有、環境＝知識。原型地圖要改成「里程碑 → 環境」、「持有 → 建築」。
相關：[C01](concepts/C01-dual-axis-visual.md)、`js/map.js`、`js/core.js`

## Q17
**柴寶小屋（原型的 home）在新模型裡是什麼？** 目前點小屋會打開「我的成長」頁。選項：維持個人成長中心／改成柴寶金融學堂入口／兩者合一。
相關：[C04](concepts/C04-university.md)

## Q18
**柴寶幣與徽章要做什麼用？** 原型已有柴寶幣和徽章，但知識庫沒有定義用途。能不能換 C09 的真實權益？如果可以，就涉及成本與法規。
相關：[C09](concepts/C09-perks.md)

## Q19
**技能雷達的 5 個維度和 8 座島不一致。** 原型雷達是 save／pay／credit／invest／protect，知識庫有 8 座島（多了外匯、信託，貸款和卡片共用 credit）。
相關：[C03](concepts/C03-island-level.md)

## Q20
**人物設定、個人化航線、適性難度還沒寫進知識庫。** 原型的入島問卷會分出 student／starter／family／senior 四種人物並排出推薦航線，難度也會依表現調整。這些和 M06 內部分群、C06 新手流程的關係要釐清。
相關：[C06](concepts/C06-onboarding.md)、[M06](marketing/M06-segment-table.md)

## Q21
**島名要統一。** 原型用「存錢果園、支付港口、信用卡山、投資森林、貸款峽谷、保險燈塔」，知識庫用「存款島、卡片島…」。原型的名字偏地形，剛好適合當「環境」，但「保險燈塔」是建築。
相關：[I01](islands/I01-savings.md)–[I08](islands/I08-trust.md)、[Q03](#q03)

## Q22
**競賽本身的條件：** 截止日、繳交形式（原型、簡報、影片）、評分標準、展示時間。這些會決定開發計畫的範圍。
