/* 柴寶島 — 發薪日與目標專戶畫面（S4）
   只讀 SB.goalStatus()，入帳與轉存一律呼叫核心的 SB.runPayday／SB.pauseAutoSave。
   - simulate()：模擬下一個發薪日 → 手機通知 → 點開發薪日畫面
   - open(rec)：一份薪水分成「目標專戶」和「生活費」兩條，跑道前進一站
   - openAccount()：目標專戶餘額、轉存規則、入帳明細 */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);
  const money = (n) => 'NT$' + SB.fmt(Math.max(0, Number(n) || 0));
  const md = (s) => { const p = String(s || '').split('-'); return p.length === 3 ? `${+p[1]}/${+p[2]}` : s; };
  const mdLong = (s) => { const p = String(s || '').split('-'); return p.length === 3 ? `${+p[1]} 月 ${+p[2]} 日` : s; };

  SB.css('payday', `
.pd { padding: 2px 2px 8px; }
.pd-top { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px; }
.pd-date { font-size:13px; font-weight:700; color:var(--chb-red,#D9322B); }
.pd-tag { font-size:11px; color:#8C97A8; border:1px solid #E2E8F0; border-radius:999px; padding:2px 8px; white-space:nowrap; }
.pd-h { margin:0 0 2px; font-size:15px; color:var(--ink-2,#5B6472); font-weight:600; }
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
.pd-station-h { display:flex; align-items:baseline; justify-content:space-between; gap:8px; }
.pd-station-h b { font-size:18px; color:#7A3E00; }
.pd-station-h span { font-size:12px; color:#9A5B12; }
.pd-track { display:flex; gap:6px; margin:10px 0 8px; }
.pd-track i { flex:1; height:10px; border-radius:6px; background:rgba(122,62,0,.14); position:relative; overflow:hidden; }
.pd-track i.done { background:#F59E0B; }
.pd-track i.now { background:rgba(122,62,0,.14); }
.pd-track i.now::after { content:''; position:absolute; inset:0; background:#F59E0B; transform-origin:left; transform:scaleX(0); transition:transform .7s ease .15s; }
.pd-station.on .pd-track i.now::after { transform:scaleX(1); }
.pd-station p { margin:0; font-size:13px; color:#7A3E00; }
.pd-btns { display:flex; gap:8px; }
.pd-btns .hb-btn, .pd-btns .sb-btn { flex:1; }
.pd-note { margin:10px 0 0; font-size:11px; color:#8C97A8; text-align:center; }
.ga-bal { font: 800 32px/1.15 var(--num, ui-rounded, sans-serif); color:var(--ink,#1F2937); margin:2px 0 6px; }
.ga-bar { height:8px; border-radius:6px; background:#EEF1F5; overflow:hidden; margin-bottom:6px; }
.ga-bar i { display:block; height:100%; background:var(--chb-red,#D9322B); border-radius:6px; }
.ga-sub { font-size:12px; color:#64748B; margin:0 0 14px; }
.ga-rule { display:flex; align-items:center; gap:10px; background:#F8FAFC; border-radius:16px; padding:12px 14px; margin-bottom:14px; }
.ga-rule div { flex:1; font-size:13px; color:#334155; line-height:1.5; }
.ga-rule button { flex:none; font:600 12px inherit; padding:6px 12px; border-radius:999px; border:1px solid #CBD5E1; background:#fff; color:#334155; cursor:pointer; }
.ga-h { font-size:13px; font-weight:700; color:#334155; margin:0 0 6px; }
.ga-list { list-style:none; margin:0 0 14px; padding:0; }
.ga-list li { display:flex; justify-content:space-between; gap:8px; padding:10px 2px; border-bottom:1px solid #EEF1F5; font-size:13px; color:#334155; }
.ga-list li b { color:#15803D; font-family: var(--num, ui-rounded, sans-serif); }
.ga-empty { font-size:13px; color:#8C97A8; padding:8px 2px 14px; }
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

  // 發薪日畫面
  function open(rec) {
    const { st, total } = plan();
    if (!st || !rec) return;
    const a = st.auth || {};
    const daily = Math.max(0, Math.floor((rec.left - (a.fixed || 0) - (a.snack || 0)) / 30));
    const salaryEl = h('div', { class: 'pd-salary' }, money(0));
    const goalRow = h('div', { class: 'pd-branch goal' },
      h('span', { class: 'pd-ic' }, '🎯'),
      h('div', { class: 'pd-copy' },
        h('b', null, `${a.title || '目標'}專戶`),
        h('span', null, rec.hit ? '先存起來，這個月就到站了' : rec.paused ? '這次暫停轉存' : `只存得起 ${money(rec.saved)}`)),
      h('span', { class: 'pd-amt' }, '+' + SB.fmt(rec.saved)));
    const lifeRow = h('div', { class: 'pd-branch' },
      h('span', { class: 'pd-ic' }, '👛'),
      h('div', { class: 'pd-copy' },
        h('b', null, '留在薪轉戶當生活費'),
        h('span', null, a.fixed ? `扣掉固定支出，每天可花 ${money(daily)}` : '這個月的生活費')),
      h('span', { class: 'pd-amt' }, SB.fmt(rec.left)));

    const done = st.stations;
    const left = Math.max(0, (SB.CAMPAIGN_BONUS_STATIONS || 6) - st.consecutive);
    const track = h('div', { class: 'pd-track', 'aria-hidden': 'true' },
      Array.from({ length: total }, (_, i) => h('i', {
        class: i < done - (rec.hit ? 1 : 0) ? 'done' : (rec.hit && i === done - 1 ? 'now' : ''),
      })));
    const pointsText = rec.bonus ? '連續 6 站，4,000 點已入帳 🎉'
      : (SB.state.campaign && SB.state.campaign.bonus) ? '4,000 點已領過，繼續跑向目標'
      : rec.hit ? `再連續 ${left} 站，再拿 4,000 點` : '下個發薪日再跑一站';
    const station = h('div', { class: 'pd-station' },
      h('div', { class: 'pd-station-h' },
        h('b', null, rec.hit ? (rec.station >= total ? `第 ${rec.station} 站・完賽 🎉` : `第 ${rec.station} 站完成 🏁`) : '這次沒到站'),
        h('span', null, `${done}／${total} 站`)),
      track,
      h('p', null, pointsText));

    SB.openSheet(h('div', { class: 'pd', 'aria-label': '發薪日' },
      h('div', { class: 'pd-top' },
        h('span', { class: 'pd-date' }, `${mdLong(rec.date)}・發薪日`),
        h('span', { class: 'pd-tag' }, '示範金額')),
      h('p', { class: 'pd-h' }, '薪水入帳'),
      salaryEl,
      h('div', { class: 'pd-flow' }, goalRow, lifeRow),
      station,
      h('div', { class: 'pd-btns' },
        h('button', { type: 'button', class: 'hb-btn ghost', onclick: openAccount }, '看目標專戶'),
        h('button', { type: 'button', class: 'hb-btn primary', onclick: () => SB.closeSheet() }, '好')),
      h('p', { class: 'pd-note' }, '概念原型：模擬發薪入帳，不會真的扣款')));

    countUp(salaryEl, rec.salary, 700);
    const wait = SB.REDUCED ? 0 : 1;
    setTimeout(() => goalRow.classList.add('on'), 650 * wait);
    setTimeout(() => lifeRow.classList.add('on'), 1000 * wait);
    setTimeout(() => {
      station.classList.add('on');
      if (rec.bonus && SB.confetti) SB.confetti();
    }, 1450 * wait);
  }

  // 目標專戶明細
  function openAccount() {
    const { st, total, target } = plan();
    if (!st || !st.auth) {
      SB.toast('還沒授權發薪日自動轉存', '🏦');
      return;
    }
    const a = st.auth;
    const goal = target || a.amount * total;
    const pct = goal ? Math.min(100, Math.round(st.balance / goal * 100)) : 0;
    const txns = st.txns.slice().reverse();
    SB.openSheet(h('div', { class: 'pd', 'aria-label': '目標專戶' },
      h('div', { class: 'pd-top' },
        h('span', { class: 'pd-date' }, `🎯 ${a.title}專戶`),
        h('span', { class: 'pd-tag' }, '示範金額')),
      h('div', { class: 'ga-bal' }, money(st.balance)),
      h('div', { class: 'ga-bar' }, h('i', { style: { width: Math.max(2, pct) + '%' } })),
      h('p', { class: 'ga-sub' }, `目標 ${money(goal)}・${pct}%・已到 ${st.stations}／${total} 站`),
      h('div', { class: 'ga-rule' },
        h('div', null, a.paused
          ? '自動轉存已暫停，發薪日不會轉存'
          : `每月 ${a.day} 號從${a.from || '薪轉戶'}先存 ${money(a.amount)}`,
          h('br'), h('span', { style: 'color:#64748B;font-size:12px' }, `下次發薪 ${md(st.nextDate)}`)),
        h('button', { type: 'button', onclick: () => { SB.pauseAutoSave(!a.paused); openAccount(); } }, a.paused ? '恢復' : '暫停')),
      h('p', { class: 'ga-h' }, '入帳明細'),
      txns.length
        ? h('ul', { class: 'ga-list' }, txns.map((t) => h('li', null,
          h('span', null, `${md(t.date)}・${t.note}`), h('b', null, '+' + SB.fmt(t.amount)))))
        : h('p', { class: 'ga-empty' }, `${md(st.nextDate)} 發薪後會先存進來`),
      h('div', { class: 'pd-btns' },
        h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => SB.closeSheet() }, '關閉'),
        st.stations >= total
          ? h('button', { type: 'button', class: 'hb-btn primary', disabled: true }, '🏁 已完賽')
          : h('button', { type: 'button', class: 'hb-btn primary', onclick: () => { SB.closeSheet(true); simulate(); } }, '💰 模擬下個發薪日')),
      h('p', { class: 'pd-note' }, '專戶型態、急用領出規則待和彰化銀行確認')));
  }

  // 模擬下一個發薪日：核心入帳 → 手機通知 → 點開看分帳
  function simulate() {
    const st = SB.goalStatus ? SB.goalStatus() : null;
    if (!st || !st.auth) {
      SB.notify({
        title: '薪水入帳了',
        body: (SB.ledgerUI && SB.ledgerUI.activePlan && SB.ledgerUI.activePlan())
          ? '計畫還沒開自動轉存：重新儲存計畫時可以授權，以後發薪就先存一站。'
          : '設定存錢計畫並授權自動轉存，以後發薪就先存一站。',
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
    const rec = SB.runPayday();
    if (!rec) return null;
    const body = rec.hit
      ? `薪水 ${money(rec.salary)} 入帳，已先存 ${money(rec.saved)} 到「${st.auth.title}」專戶 🏁`
      : rec.paused
        ? `薪水 ${money(rec.salary)} 入帳。自動轉存暫停中，這次沒有轉存。`
        : `薪水 ${money(rec.salary)} 入帳，這次先存 ${money(rec.saved)}。`;
    SB.notify({ title: `${md(rec.date)} 發薪日`, body, duration: 12000, onTap: () => open(rec) });
    return rec;
  }

  SB.paydayUI = { simulate, open, openAccount };
})();
