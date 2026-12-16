/* 柴寶島 — 發薪日與目標專戶畫面（S4）
   只讀 SB.goalStatus()，寫入一律呼叫核心：SB.setAutoSave／pauseAutoSave／endAutoSave／runPayday／topUpGoal／withdrawGoal。
   - authorize(opts)：儲存計畫後的約定流程：看約定內容並勾選同意 → 本人驗證（示意）→ 授權完成憑證
   - simulate(opts)：模擬下一個發薪日 → 手機通知（不顯示金額）→ 點開發薪日畫面
   - open(rec)：一份薪水分成「目標專戶」和「生活費」兩條，跑道前進一站
   - openAccount()：目標專戶餘額、補存、轉回、暫停、終止、約定內容與明細 */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);
  const money = (n) => 'NT$' + SB.fmt(Math.max(0, Number(n) || 0));
  const WD = ['日', '一', '二', '三', '四', '五', '六'];
  const parse = (s) => { const p = String(s || '').split('-').map(Number); return p.length === 3 ? new Date(p[0], p[1] - 1, p[2]) : null; };
  const md = (s) => { const d = parse(s); return d ? `${d.getMonth() + 1}/${d.getDate()}` : (s || ''); };
  const mdw = (s) => { const d = parse(s); return d ? `${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）` : (s || ''); };
  const mdLong = (s) => { const d = parse(s); return d ? `${d.getMonth() + 1} 月 ${d.getDate()} 日` : (s || ''); };
  const ymdSlash = (s) => String(s || '').replace(/-/g, '/');

  SB.css('payday', `
.pd { padding: 2px 2px 8px; }
.pd-top { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px; }
.pd-date { font-size:13px; font-weight:700; color:var(--chb-red,#D9322B); }
.pd-tag { font-size:11px; color:#8C97A8; border:1px solid #E2E8F0; border-radius:999px; padding:2px 8px; white-space:nowrap; }
.pd-h { margin:0 0 2px; font-size:15px; color:var(--ink-2,#5B6472); font-weight:600; }
.pd-shift { margin:4px 0 0; font-size:12px; color:#64748B; }
.pd-salary { font: 800 34px/1.15 var(--num, ui-rounded, sans-serif); color:var(--ink,#1F2937); letter-spacing:-.5px; }
.pd-flow { position:relative; margin:16px 0 14px; padding-left:22px; }
.pd-flow::before { content:''; position:absolute; left:7px; top:6px; bottom:30px; width:2px; background:#E5E7EB; }
.pd-branch { position:relative; display:flex; align-items:center; gap:10px; padding:12px 14px; border-radius:18px; background:#F8FAFC; margin-bottom:10px;
  opacity:0; transform:translateX(-10px); transition:opacity .45s ease, transform .45s ease; }
.pd-branch::before { content:''; position:absolute; left:-15px; top:50%; width:15px; height:2px; background:#E5E7EB; }
.pd-branch.on { opacity:1; transform:none; }
.pd-branch.goal { background:#FFF1F0; box-shadow: inset 0 0 0 1.5px rgba(217,50,43,.28); }
.pd-branch.goal::before { background:var(--chb-red,#D9322B); }
.pd-ic { font-size:22px; flex:none; }
.pd-copy { flex:1; min-width:0; }
.pd-copy b { display:block; font-size:14px; color:var(--ink,#1F2937); }
.pd-copy span { display:block; font-size:12px; color:#64748B; margin-top:2px; }
.pd-amt { font: 800 18px var(--num, ui-rounded, sans-serif); color:var(--ink,#1F2937); white-space:nowrap; }
.pd-branch.goal .pd-amt { color:var(--chb-red,#D9322B); }
.pd-station { border-radius:20px; padding:14px 16px; background:linear-gradient(135deg,#FFF7E0,#FFEFD6); margin-bottom:12px;
  opacity:0; transform:scale(.96); transition:opacity .4s ease, transform .4s ease; }
.pd-station.on { opacity:1; transform:none; }
.pd-station.miss { background:#F1F5F9; }
.pd-station-h { display:flex; align-items:baseline; justify-content:space-between; gap:8px; }
.pd-station-h b { font-size:18px; color:#7A3E00; }
.pd-station.miss .pd-station-h b { color:#334155; }
.pd-station-h span { font-size:12px; color:#9A5B12; }
.pd-track { display:flex; gap:6px; margin:10px 0 8px; }
.pd-track i { flex:1; height:10px; border-radius:6px; background:rgba(122,62,0,.14); position:relative; overflow:hidden; }
.pd-track i.done { background:#F59E0B; }
.pd-track i.now { background:rgba(122,62,0,.14); }
.pd-track i.now::after { content:''; position:absolute; inset:0; background:#F59E0B; transform-origin:left; transform:scaleX(0); transition:transform .7s ease .15s; }
.pd-station.on .pd-track i.now::after { transform:scaleX(1); }
.pd-station p { margin:0; font-size:13px; color:#7A3E00; }
.pd-station.miss p { color:#475569; }
.pd-btns { display:flex; gap:8px; }
.pd-btns .hb-btn, .pd-btns .sb-btn { flex:1; }
.pd-btns .hb-btn[disabled] { opacity:.45; cursor:not-allowed; box-shadow:none; }
.pd-note { margin:10px 0 0; font-size:11px; color:#8C97A8; text-align:center; line-height:1.5; }
.pd-top-up { width:100%; margin-top:10px; border:0; border-radius:14px; padding:11px 12px; font:800 14px var(--font-sans, inherit);
  background:#fff; color:var(--chb-red,#D9322B); box-shadow: inset 0 0 0 1.5px rgba(217,50,43,.35); cursor:pointer; }

.ga-acct { font-size:12px; color:#64748B; margin:0 0 2px; }
.ga-bal { font: 800 32px/1.15 var(--num, ui-rounded, sans-serif); color:var(--ink,#1F2937); margin:2px 0 6px; }
.ga-bar { height:8px; border-radius:6px; background:#EEF1F5; overflow:hidden; margin-bottom:6px; }
.ga-bar i { display:block; height:100%; background:var(--chb-red,#D9322B); border-radius:6px; }
.ga-sub { font-size:12px; color:#64748B; margin:0 0 14px; }
.ga-alert { background:#FFF7E0; border-radius:16px; padding:12px 14px; margin:0 0 14px; font-size:13px; color:#7A3E00; line-height:1.55; }
.ga-alert .pd-top-up { margin-top:8px; }
.ga-rule { background:#F8FAFC; border-radius:16px; padding:12px 14px; margin-bottom:10px; font-size:13px; color:#334155; line-height:1.55; }
.ga-rule small { display:block; color:#64748B; font-size:12px; }
.ga-rule.off { background:#F1F5F9; color:#64748B; }
.ga-acts { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:14px; }
.ga-acts button { font:700 13px var(--font-sans, inherit); padding:10px 6px; border-radius:12px; border:1px solid #CBD5E1; background:#fff; color:#334155; cursor:pointer; }
.ga-acts button.warn { color:#B42318; border-color:#F4C7C3; }
.ga-acts button[disabled] { opacity:.4; cursor:not-allowed; }
.ga-h { font-size:13px; font-weight:700; color:#334155; margin:0 0 6px; }
.ga-list { list-style:none; margin:0 0 14px; padding:0; }
.ga-list li { display:flex; justify-content:space-between; gap:8px; padding:10px 2px; border-bottom:1px solid #EEF1F5; font-size:13px; color:#334155; }
.ga-list li b { color:#15803D; font-family: var(--num, ui-rounded, sans-serif); }
.ga-list li.out b { color:#64748B; }
.ga-empty { font-size:13px; color:#8C97A8; padding:8px 2px 14px; }
.ga-terms { margin:0 0 14px; border:1px solid #E2E8F0; border-radius:14px; padding:0 12px; }
.ga-terms summary { cursor:pointer; padding:11px 0; font-size:13px; font-weight:700; color:#334155; }

/* 約定條款（授權流程與專戶共用） */
.pa-dl { margin:0; display:grid; grid-template-columns: 78px 1fr; gap:8px 10px; font-size:13px; line-height:1.5; padding-bottom:12px; }
.pa-dl dt { color:#64748B; }
.pa-dl dd { margin:0; color:#1F2937; }
.pa-dl dd b { color:var(--chb-red,#D9322B); }

/* 約定流程：蓋在馬拉松頁面之上的底部面板 */
.pa-back { position:absolute; inset:0; z-index:90; background:rgba(15,23,42,.42); opacity:0; transition:opacity .25s; }
.pa-back.on { opacity:1; }
.pa { position:absolute; z-index:91; left:0; right:0; bottom:0; max-height:90%; overflow-y:auto; overscroll-behavior:contain; background:#fff;
  border-radius:26px 26px 0 0; padding:18px 18px calc(20px + env(safe-area-inset-bottom,0px)); transform:translateY(102%); transition:transform .32s cubic-bezier(.2,.8,.2,1); }
.pa.on { transform:none; }
.pa-kicker { font-size:12px; font-weight:700; color:var(--chb-red,#D9322B); margin:0 0 2px; }
.pa h3 { margin:0 0 12px; font-size:19px; color:#1F2937; }
.pa-route { display:flex; align-items:center; gap:8px; background:#F8FAFC; border-radius:16px; padding:12px; margin-bottom:14px; }
.pa-route div { flex:1; min-width:0; }
.pa-route small { display:block; font-size:11px; color:#64748B; }
.pa-route b { display:block; font-size:13px; color:#1F2937; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.pa-route .arr { flex:none; color:var(--chb-red,#D9322B); font-weight:800; }
.pa-use { font-size:12px; color:#475569; background:#F1F5F9; border-radius:12px; padding:9px 11px; margin:0 0 12px; line-height:1.5; }
.pa-agree { display:flex; gap:10px; align-items:flex-start; font-size:13px; color:#1F2937; line-height:1.5; margin:0 0 14px; cursor:pointer; }
.pa-agree input { width:20px; height:20px; margin:0; flex:none; accent-color: var(--chb-red,#D9322B); }
.pa-verify { text-align:center; padding:12px 0 4px; }
.pa-verify .ic { width:84px; height:84px; margin:4px auto 12px; border-radius:50%; display:grid; place-items:center; font-size:40px; background:#FFF1F0;
  box-shadow:0 0 0 0 rgba(217,50,43,.3); animation: paPulse 1.6s ease-out infinite; }
.pa-verify.ok .ic { background:#ECFDF3; animation:none; }
.pa-verify p { margin:0 0 16px; font-size:13px; color:#475569; line-height:1.55; }
@keyframes paPulse { 0% { box-shadow:0 0 0 0 rgba(217,50,43,.3); } 100% { box-shadow:0 0 0 18px rgba(217,50,43,0); } }
.pa-ok { text-align:center; margin:4px 0 12px; }
.pa-ok .ic { width:64px; height:64px; margin:0 auto 8px; border-radius:50%; display:grid; place-items:center; font-size:32px; background:#ECFDF3; color:#15803D; font-weight:800; }
.pa-ok b { font-size:19px; color:#1F2937; }
.pa-receipt { background:#F8FAFC; border-radius:16px; padding:12px 14px 2px; margin-bottom:14px; }
.pa-wd { display:flex; gap:8px; margin:8px 0 6px; }
.pa-wd button { flex:1; padding:8px; border-radius:12px; border:1px solid #CBD5E1; background:#fff; font:700 13px var(--font-sans, inherit); cursor:pointer; }
.pa-wd button.on { border-color:var(--chb-red,#D9322B); color:var(--chb-red,#D9322B); }
.pa-inp { width:100%; box-sizing:border-box; font:800 20px var(--num, ui-rounded, sans-serif); padding:10px 12px; border-radius:12px; border:1.5px solid #CBD5E1; }
`);

  function plan() {
    const st = SB.goalStatus ? SB.goalStatus() : null;
    const saved = SB.ledgerUI && SB.ledgerUI.activePlan ? SB.ledgerUI.activePlan() : null;
    const match = st && st.auth && saved && saved.saveKey === st.auth.planKey ? saved : null;
    return {
      st,
      total: Math.max(1, (match && match.totalMonths) || 6),
      target: (match && match.targetAmount) || 0,
    };
  }

  function countUp(el, to, ms) {
    if (SB.REDUCED || !window.requestAnimationFrame) { el.textContent = money(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      el.textContent = money(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 約定內容：授權前、授權憑證、專戶頁都用同一份，避免說法不一致
  function termsList(a, extra) {
    const rows = [
      ['轉存金額', h('span', null, '每月 ', h('b', null, money(a.amount)))],
      ['轉存時機', `薪資代發入帳當天（約定每月 ${a.day} 號；遇週末提前入帳就提前轉）`],
      ['保留生活費', a.reserve
        ? `薪轉戶至少留 ${money(a.reserve)}（固定支出、零用，加上每天 ${SB.GOAL_DAILY_FLOOR || 200} 元）；不夠時只轉得起的部分，不透支、不硬扣`
        : '不夠時只轉得起的部分，不透支、不硬扣'],
      ['期間', '到目標達成，或你終止授權為止'],
      ['專戶的錢', '存在你本人名下，隨時可轉回薪轉戶；已到的站不收回'],
      ['費用', '本人帳戶間轉存，不收手續費（示意）'],
    ].concat(extra || []);
    return h('dl', { class: 'pa-dl' }, rows.flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]));
  }

  /* ---------- 約定流程 ---------- */
  let layer = null;
  function closeLayer() {
    if (!layer) return;
    const l = layer; layer = null;
    l.back.classList.remove('on'); l.panel.classList.remove('on');
    setTimeout(() => { l.back.remove(); l.panel.remove(); }, 300);
  }
  function showLayer(content) {
    if (!layer) {
      const back = h('div', { class: 'pa-back' });
      const panel = h('section', { class: 'pa', role: 'dialog', 'aria-modal': 'true', 'aria-label': '發薪日自動轉存約定' });
      SB.stage().append(back, panel);
      layer = { back, panel };
      requestAnimationFrame(() => { back.classList.add('on'); panel.classList.add('on'); });
    }
    layer.panel.replaceChildren(content);
    layer.panel.scrollTop = 0;
  }

  // opts: { planKey, title, amount, day, salary, fixed, snack }
  function authorize(opts) {
    if (typeof SB.setAutoSave !== 'function' || !opts || !(opts.amount > 0)) return;
    const cur = SB.state.goal && SB.state.goal.auth;
    const same = cur && cur.planKey === opts.planKey && !cur.ended;
    if (same && cur.amount === opts.amount && cur.day === opts.day) {
      SB.setAutoSave(Object.assign({ method: cur.method }, opts)); // 同步收支數字，不改約定內容
      return;
    }
    const preview = Object.assign({ reserve: SB.goalReserve ? SB.goalReserve(opts) : 0 }, opts);
    const room = Math.max(0, (opts.salary || 0) - preview.reserve);
    const tight = opts.salary > 0 && opts.amount > room;
    const acct = SB.goalAccounts ? SB.goalAccounts(opts.planKey) : { fromAcct: '', toAcct: '' };
    const agree = h('input', { type: 'checkbox', id: 'pa-agree' });
    const go = h('button', { type: 'button', class: 'hb-btn primary', disabled: true, onclick: () => verify(opts) }, '同意並驗證本人');
    agree.addEventListener('change', () => { go.disabled = !agree.checked; });
    showLayer(h('div', null,
      h('p', { class: 'pa-kicker' }, '約定轉帳・本人帳戶間'),
      h('h3', null, same ? '變更發薪日自動轉存' : '發薪日先存，設定自動轉存'),
      h('div', { class: 'pa-route' },
        h('div', null, h('small', null, `轉出・薪轉戶 ${acct.fromAcct}`), h('b', null, '薪水入帳的帳戶')),
        h('span', { class: 'arr' }, '→'),
        h('div', null, h('small', null, `轉入・目標子帳戶 ${acct.toAcct}`), h('b', null, `「${opts.title}」`))),
      same ? h('p', { class: 'pa-use' }, `每月轉存金額由 ${money(cur.amount)} 改為 ${money(opts.amount)}，已存的錢和已到的站不受影響。`) : null,
      termsList(preview),
      tight ? h('p', { class: 'ga-alert' }, `照你填的收支，薪水扣掉保留生活費後每月只剩 ${money(room)}，可能常常存不滿。可以先回計畫把月存調低。`) : null,
      h('p', { class: 'pa-use' }, '轉存紀錄只用來算馬拉松進度和發薪日提醒，不用於行銷或授信。'),
      h('label', { class: 'pa-agree', for: 'pa-agree' }, agree,
        h('span', null, '我已閱讀並同意《目標專戶自動轉存約定事項》v1.0（示意）')),
      h('div', { class: 'pd-btns' },
        h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => {
          closeLayer();
          SB.toast('沒問題，之後在計畫裡隨時可以再設定', '👌');
        } }, same ? '先不改' : '先不要，我自己存'),
        go),
      h('p', { class: 'pd-note' }, '概念原型：示範金額，不會真的扣款。子帳戶型態、計息與費用待和彰化銀行確認。')));
  }

  function verify(opts) {
    const box = h('div', { class: 'pa-verify' },
      h('div', { class: 'ic', 'aria-hidden': 'true' }, '🔐'),
      h('h3', null, '確認是你本人'),
      h('p', null, '約定轉帳要本人確認。正式上線用 e財寶 既有的裝置綁定與生物辨識。', h('br'),
        h('span', { style: 'color:#8C97A8;font-size:12px' }, '示意畫面，不會讀取你的生物特徵')),
      h('button', { type: 'button', class: 'hb-btn primary', id: 'pa-verify-btn', onclick: (e) => {
        e.currentTarget.disabled = true;
        e.currentTarget.textContent = '驗證中…';
        setTimeout(() => {
          box.classList.add('ok');
          box.querySelector('.ic').textContent = '✅';
          setTimeout(() => done(opts), SB.REDUCED ? 0 : 450);
        }, SB.REDUCED ? 0 : 700);
      } }, '以生物辨識確認（示意）'));
    showLayer(box);
  }

  function done(opts) {
    const a = SB.setAutoSave(Object.assign({ method: '裝置生物辨識' }, opts));
    if (!a) { closeLayer(); return; }
    const st = SB.goalStatus();
    showLayer(h('div', null,
      h('div', { class: 'pa-ok' }, h('div', { class: 'ic' }, '✓'), h('b', null, '約定完成')),
      h('div', { class: 'pa-receipt' },
        h('dl', { class: 'pa-dl' }, [
          ['授權編號', a.id],
          ['生效日', ymdSlash(a.changedAt || a.at)],
          ['首次轉存', `${mdw(st.nextDate)} 薪資入帳後`],
          ['轉出', `薪轉戶 ${a.fromAcct}`],
          ['轉入', `目標子帳戶 ${a.toAcct}「${a.title}」`],
          ['每月', money(a.amount)],
        ].flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]))),
      h('p', { class: 'pa-use' }, '在「目標專戶」可以隨時暫停、轉回或終止。約定成立與每次轉存都會通知你。'),
      h('div', { class: 'pd-btns' },
        h('button', { type: 'button', class: 'hb-btn primary', onclick: closeLayer }, '好'))));
    SB.toast(`已約定：每月 ${a.day} 號發薪先存 ${money(a.amount)}`, '🏦');
  }

  /* ---------- 發薪日畫面 ---------- */
  function open(rec) {
    const { st, total } = plan();
    if (!st || !rec) return;
    const a = st.auth || {};
    const daily = Math.max(0, Math.floor((rec.left - (a.fixed || 0) - (a.snack || 0)) / 30));
    const salaryEl = h('div', { class: 'pd-salary' }, money(0));
    const goalText = rec.toppedUp ? `已補存 ${money(rec.toppedUp)}，這站到了`
      : rec.hit ? '還沒花就先存起來，這個月到站了'
        : rec.paused ? '自動轉存暫停中，這次沒有轉存'
          : `先保住 ${money(rec.reserve)} 生活費，這次轉得起 ${money(rec.saved)}`;
    const goalRow = h('div', { class: 'pd-branch goal' },
      h('span', { class: 'pd-ic' }, '🎯'),
      h('div', { class: 'pd-copy' }, h('b', null, `${a.title || '目標'}專戶`), h('span', null, goalText)),
      h('span', { class: 'pd-amt' }, '+' + SB.fmt(rec.saved)));
    const lifeRow = h('div', { class: 'pd-branch' },
      h('span', { class: 'pd-ic' }, '👛'),
      h('div', { class: 'pd-copy' },
        h('b', null, '留在薪轉戶當生活費'),
        h('span', null, a.fixed ? `扣掉固定支出，每天可花 ${money(daily)}` : '這個月的生活費')),
      h('span', { class: 'pd-amt' }, SB.fmt(rec.salary - rec.saved)));

    const done = st.stations;
    const left = Math.max(0, (SB.CAMPAIGN_BONUS_STATIONS || 6) - st.consecutive);
    const track = h('div', { class: 'pd-track', 'aria-hidden': 'true' },
      Array.from({ length: total }, (_, i) => h('i', {
        class: i < done - (rec.hit ? 1 : 0) ? 'done' : (rec.hit && i === done - 1 ? 'now' : ''),
      })));
    const pointsText = rec.bonus ? '連續 6 站，4,000 點已入帳 🎉'
      : (SB.state.campaign && SB.state.campaign.bonus) ? '4,000 點已領過，繼續跑向目標'
        : rec.hit ? `再連續 ${left} 站，再拿 4,000 點`
          : rec.paused ? '恢復轉存後，下個發薪日再跑一站' : `差 ${money(rec.target - rec.saved)} 到站，下次發薪前補存就算到`;
    const latest = st.last && st.last.t === rec.t;
    const topUp = latest && st.topUp
      ? h('button', { type: 'button', class: 'pd-top-up', onclick: () => doTopUp() }, `補存 ${money(st.topUp)}，這站就算到`)
      : null;
    const station = h('div', { class: 'pd-station' + (rec.hit ? '' : ' miss') },
      h('div', { class: 'pd-station-h' },
        h('b', null, rec.hit ? (rec.station >= total ? `第 ${rec.station} 站・完賽 🎉` : `第 ${rec.station} 站完成 🏁`) : '這站還沒到'),
        h('span', null, `${done}／${total} 站`)),
      track,
      h('p', null, pointsText),
      topUp);

    SB.openSheet(h('div', { class: 'pd', 'aria-label': '發薪日' },
      h('div', { class: 'pd-top' },
        h('span', { class: 'pd-date' }, `${mdLong(rec.date)}・薪資入帳`),
        h('span', { class: 'pd-tag' }, '示範金額')),
      h('p', { class: 'pd-h' }, '薪水入帳'),
      salaryEl,
      rec.due && rec.due !== rec.date ? h('p', { class: 'pd-shift' }, `約定 ${mdw(rec.due)} 遇週末，薪資提前入帳，當天就轉存`) : null,
      h('div', { class: 'pd-flow' }, goalRow, lifeRow),
      station,
      h('div', { class: 'pd-btns' },
        h('button', { type: 'button', class: 'hb-btn ghost', onclick: openAccount }, '看目標專戶'),
        h('button', { type: 'button', class: 'hb-btn primary', onclick: () => SB.closeSheet() }, '好')),
      h('p', { class: 'pd-note' }, '概念原型：模擬薪資入帳，不會真的扣款')));

    countUp(salaryEl, rec.salary, 700);
    const wait = SB.REDUCED ? 0 : 1;
    setTimeout(() => goalRow.classList.add('on'), 650 * wait);
    setTimeout(() => lifeRow.classList.add('on'), 1000 * wait);
    setTimeout(() => {
      station.classList.add('on');
      if (rec.bonus && SB.confetti) SB.confetti();
    }, 1450 * wait);
  }

  function doTopUp() {
    const r = SB.topUpGoal && SB.topUpGoal();
    if (!r) return;
    SB.toast(`已補存 ${money(r.toppedUp)}，第 ${r.station} 站到了`, '🏁');
    if (r.bonus && SB.confetti) SB.confetti();
    openAccount();
  }

  function askWithdraw() {
    const st = SB.goalStatus();
    if (!st.balance) return;
    const a = st.auth;
    const inp = h('input', { class: 'pa-inp', type: 'number', inputmode: 'numeric', min: 1, max: st.balance, value: st.balance, 'aria-label': '轉回金額' });
    const pick = (n) => () => { inp.value = n; };
    SB.modal({
      title: '轉回薪轉戶',
      content: h('div', null,
        h('p', { style: 'margin:0 0 8px;font-size:13px;color:#475569;line-height:1.55' },
          `從目標子帳戶 ${a.toAcct} 轉到薪轉戶 ${a.fromAcct}，立即入帳（示意）。已到的站不收回，專戶進度會照餘額變少。`),
        h('div', { class: 'pa-wd' },
          h('button', { type: 'button', onclick: pick(st.balance) }, '全部'),
          h('button', { type: 'button', onclick: pick(Math.round(st.balance / 2)) }, '一半'),
          h('button', { type: 'button', onclick: pick(Math.min(st.balance, a.amount)) }, '一站的量')),
        inp,
        h('p', { style: 'margin:6px 0 14px;font-size:12px;color:#8C97A8' }, `可轉回 ${money(st.balance)}`)),
      buttons: [
        { label: '取消', cls: 'alt' },
        { label: '確認轉回', cls: 'sun', onClick: () => {
          const n = SB.withdrawGoal(inp.value);
          if (n) SB.toast(`已轉回 ${money(n)} 到薪轉戶`, '↩️');
          openAccount();
        } },
      ],
    });
  }

  function askEnd() {
    const st = SB.goalStatus();
    SB.modal({
      title: '終止自動轉存？',
      html: `終止後，發薪日不再轉存。專戶裡的 <b>${money(st.balance)}</b> 會留著，隨時可轉回。<br>想重新開始，重新儲存計畫時再約定一次就好。`,
      buttons: [
        { label: '先不要', cls: 'alt' },
        { label: '終止授權', cls: '', onClick: () => { SB.endAutoSave(); SB.toast('已終止自動轉存', '🛑'); openAccount(); } },
      ],
    });
  }

  /* ---------- 目標專戶 ---------- */
  function openAccount() {
    const { st, total, target } = plan();
    if (!st || !st.auth) {
      SB.toast('還沒約定發薪日自動轉存', '🏦');
      return;
    }
    const a = st.auth;
    const goal = target || a.amount * total;
    const pct = goal ? Math.min(100, Math.round(st.balance / goal * 100)) : 0;
    const txns = st.txns.slice().reverse();
    const ended = !!a.ended;
    const finished = st.stations >= total;
    const status = ended ? `自動轉存已於 ${ymdSlash(a.ended)} 終止，之後發薪不會轉存`
      : a.paused ? '自動轉存暫停中，發薪日不會轉存'
        : `每月 ${a.day} 號薪資入帳後先存 ${money(a.amount)}`;
    SB.openSheet(h('div', { class: 'pd', 'aria-label': '目標專戶' },
      h('div', { class: 'pd-top' },
        h('span', { class: 'pd-date' }, `🎯 ${a.title}`),
        h('span', { class: 'pd-tag' }, '示範金額')),
      h('p', { class: 'ga-acct' }, `目標子帳戶 ${a.toAcct || ''}・本人名下存款`),
      h('div', { class: 'ga-bal' }, money(st.balance)),
      h('div', { class: 'ga-bar' }, h('i', { style: { width: Math.max(2, pct) + '%' } })),
      h('p', { class: 'ga-sub' }, `目標 ${money(goal)}・${pct}%・已到 ${st.stations}／${total} 站`
        + (st.withdrawn ? `・曾轉回 ${money(st.withdrawn)}` : '')),
      st.topUp ? h('div', { class: 'ga-alert' },
        `${md(st.last.date)} 先保住生活費，只轉了 ${money(st.last.saved)}。補存差額 ${money(st.topUp)}，這站一樣算到。`,
        h('button', { type: 'button', class: 'pd-top-up', onclick: doTopUp }, `補存 ${money(st.topUp)}`)) : null,
      h('div', { class: 'ga-rule' + (ended || a.paused ? ' off' : '') },
        status,
        ended || finished ? null : h('small', null, `下次薪資入帳 ${mdw(st.nextDate)}`)),
      h('div', { class: 'ga-acts' },
        h('button', { type: 'button', disabled: ended, onclick: () => { SB.pauseAutoSave(!a.paused); openAccount(); } }, a.paused ? '恢復轉存' : '暫停轉存'),
        h('button', { type: 'button', disabled: !st.balance, onclick: askWithdraw }, '轉回薪轉戶'),
        h('button', { type: 'button', class: 'warn', disabled: ended, onclick: askEnd }, ended ? '已終止' : '終止授權')),
      h('details', { class: 'ga-terms' },
        h('summary', null, '約定內容與授權紀錄'),
        termsList(a, [
          ['授權編號', a.id || '—'],
          ['約定日', `${ymdSlash(a.at)}${a.changedAt && a.changedAt !== a.at ? `（${ymdSlash(a.changedAt)} 變更）` : ''}`],
          ['本人確認', a.method ? `${a.method}（示意）` : '—'],
          ['條款版本', `目標專戶自動轉存約定事項 ${a.terms || 'v1.0'}（示意）`],
        ])),
      h('p', { class: 'ga-h' }, '交易明細'),
      txns.length
        ? h('ul', { class: 'ga-list' }, txns.map((t) => h('li', { class: t.type === 'out' ? 'out' : '' },
          h('span', null, `${md(t.date)}・${t.note}`),
          h('b', null, (t.type === 'out' ? '−' : '+') + SB.fmt(t.amount)))))
        : h('p', { class: 'ga-empty' }, ended ? '沒有轉存紀錄' : `${mdw(st.nextDate)} 薪資入帳後會先存進來`),
      h('div', { class: 'pd-btns' },
        h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => SB.closeSheet() }, '關閉'),
        finished
          ? h('button', { type: 'button', class: 'hb-btn primary', disabled: true }, '🏁 已完賽')
          : h('button', { type: 'button', class: 'hb-btn primary', disabled: ended, onclick: () => { SB.closeSheet(true); simulate(); } }, '💰 模擬下個發薪日')),
      h('p', { class: 'pd-note' }, '概念原型：示範金額與帳號。子帳戶型態、計息與費用待和彰化銀行確認。')));
  }

  /* ---------- 模擬發薪日 ---------- */
  // opts.salary：模擬某個月薪水較少（例如請假扣薪），看「保住生活費、不硬扣」怎麼運作
  function simulate(opts) {
    const st = SB.goalStatus ? SB.goalStatus() : null;
    if (!st || !st.auth || st.auth.ended) {
      SB.notify({
        title: '薪資入帳通知',
        body: (SB.ledgerUI && SB.ledgerUI.activePlan && SB.ledgerUI.activePlan())
          ? '計畫還沒約定自動轉存：重新儲存計畫時可以約定，以後發薪就先存一站。'
          : '設定存錢計畫並約定自動轉存，以後發薪就先存一站。',
        onTap: () => {
          const joined = !!(SB.state.campaign && SB.state.campaign.joined);
          if (!joined && SB.campaign && SB.campaign.open) SB.campaign.open();
          else if (SB.app && SB.app.goTab) SB.app.goTab('island');
        },
      });
      return null;
    }
    if (st.stations >= plan().total) {
      SB.toast('這個目標已經完賽，可以設定下一個計畫', '🏁');
      return null;
    }
    const rec = SB.runPayday(opts || {});
    if (!rec) return null;
    // 鎖定畫面看得到通知：不顯示薪資與存款金額，點開 App 才看明細
    const body = rec.hit
      ? `薪資已入帳，已先存一站到「${st.auth.title}」專戶 🏁`
      : rec.paused
        ? '薪資已入帳。自動轉存暫停中，這次沒有轉存。'
        : '薪資已入帳。為了保住生活費，這次先存一部分，點開看看。';
    SB.notify({ title: `${md(rec.date)} 薪資入帳`, body, duration: 12000, onTap: () => open(rec) });
    return rec;
  }

  SB.paydayUI = { authorize, simulate, open, openAccount };
})();
