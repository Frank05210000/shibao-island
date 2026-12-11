/* 柴寶島 — 記帳介面（SB.ledgerUI）：記一筆、我的帳本、目標連動卡 */
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};
  const h = (...a) => SB.h(...a);

  const CAT_COLORS = {
    food: '#0D9488',
    transport: '#0284C7',
    shopping: '#F59E0B',
    fun: '#EC4899',
    housing: '#6366F1',
    medical: '#EF4444',
    study: '#10B981',
    other: '#64748B',
  };

  function injectCSS() {
    SB.css('ledger-ui', `
      .lg-sheet { padding: 4px 2px 10px; }
      .lg-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 4px; border-radius: 14px; background: var(--surface-2); margin-bottom: 12px; }
      .lg-tab { min-height: 40px; border: 0; border-radius: 10px; background: transparent; font: inherit; font-size: 14px; font-weight: 800; color: var(--ink-2); cursor: pointer; transition: background .15s, color .15s; }
      .lg-tab.on { background: var(--surface-0); color: #0F766E; box-shadow: var(--shadow-sm); }

      .lg-amt-box { text-align: center; padding: 10px 12px; border-radius: 16px; background: linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 100%); border: 1.5px solid #CCFBF1; margin-bottom: 10px; }
      .lg-amt-lbl { font-size: 11.5px; color: var(--ink-3); font-weight: 700; }
      .lg-amt-val { font-family: var(--font-num); font-size: 32px; font-weight: 900; color: var(--ink-1); letter-spacing: -0.5px; line-height: 1.2; margin-top: 2px; }
      .lg-amt-val.is-income { color: #0F766E; }

      .lg-quick-wrap { margin-bottom: 10px; }
      .lg-quick-row { display: flex; gap: 6px; }
      .lg-quick-inp { flex: 1; min-width: 0; height: 40px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--border-1); background: var(--surface-0); font: inherit; font-size: 13.5px; color: var(--ink-1); }
      .lg-quick-inp:focus { outline: none; border-color: #0D9488; }
      .lg-quick-btn { flex: none; height: 40px; padding: 0 14px; border: 0; border-radius: 12px; background: #0D9488; color: #fff; font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; }
      .lg-quick-hint { font-size: 11px; color: var(--ink-3); margin: 4px 2px 0; }

      .lg-cats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 10px; }
      .lg-cat { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; min-height: 56px; padding: 6px 4px; border-radius: 14px; border: 1.5px solid var(--border-1); background: var(--surface-0); font: inherit; cursor: pointer; transition: border-color .12s, background .12s; }
      .lg-cat i { font-style: normal; font-size: 20px; line-height: 1; }
      .lg-cat span { font-size: 12px; font-weight: 700; color: var(--ink-2); }
      .lg-cat.on { border: 2px solid #0D9488; background: #F0FDFA; }
      .lg-cat.on span { color: #0F766E; font-weight: 800; }

      .lg-meta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 10px; }
      .lg-pay-chip { min-height: 34px; padding: 4px 11px; border-radius: 999px; border: 1.5px solid var(--border-1); background: var(--surface-0); font: inherit; font-size: 12px; font-weight: 700; color: var(--ink-2); cursor: pointer; }
      .lg-pay-chip.on { border-color: #0D9488; background: #CCFBF1; color: #0F766E; }
      .lg-date-inp { height: 34px; padding: 0 8px; border-radius: 10px; border: 1.5px solid var(--border-1); background: var(--surface-0); font: inherit; font-size: 12px; color: var(--ink-1); margin-left: auto; }
      .lg-note-inp { width: 100%; height: 38px; padding: 0 12px; border-radius: 12px; border: 1.5px solid var(--border-1); background: var(--surface-0); font: inherit; font-size: 13px; color: var(--ink-1); margin-bottom: 10px; box-sizing: border-box; }
      .lg-note-inp:focus { outline: none; border-color: #0D9488; }

      .lg-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }
      .lg-key { min-height: 48px; border-radius: 12px; border: 1px solid var(--border-1); background: var(--surface-1); font-family: var(--font-num); font-size: 19px; font-weight: 800; color: var(--ink-1); cursor: pointer; }
      .lg-key:active { background: var(--surface-2); transform: scale(.98); }
      .lg-err { color: var(--danger); font-size: 12.5px; font-weight: 800; text-align: center; min-height: 18px; margin-bottom: 6px; }
      .lg-save { width: 100%; min-height: 48px; border: 0; border-radius: 14px; background: #0D9488; color: #fff; font: inherit; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 0 4px 12px rgba(13,148,136,.24); }
      .lg-save:active { background: #0F766E; }
      .lg-save:disabled { opacity: .55; cursor: default; box-shadow: none; }

      /* Book Overlay */
      .lg-book { padding: 12px 14px 88px; display: flex; flex-direction: column; gap: 12px; }
      .lg-card { background: var(--surface-0); border: 1px solid var(--border-1); border-radius: 18px; padding: 14px; box-shadow: var(--shadow-sm); }
      .lg-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
      .lg-card-head h3 { margin: 0; font-size: 14.5px; font-weight: 900; color: var(--ink-1); }

      .lg-month-bar { display: flex; align-items: center; justify-content: space-between; background: var(--surface-0); border: 1px solid var(--border-1); border-radius: 16px; padding: 8px 12px; }
      .lg-month-btn { width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--border-1); background: var(--surface-1); font-size: 18px; font-weight: 800; color: var(--ink-1); cursor: pointer; }
      .lg-month-lbl { font-size: 15px; font-weight: 900; color: var(--ink-1); }

      .lg-sum-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .lg-sum-cell { background: var(--surface-1); border-radius: 14px; padding: 10px 8px; text-align: center; }
      .lg-sum-cell small { display: block; font-size: 11px; color: var(--ink-3); font-weight: 700; margin-bottom: 3px; }
      .lg-sum-cell b { font-family: var(--font-num); font-size: 15px; font-weight: 900; color: var(--ink-1); }
      .lg-sum-cell b.is-neg { color: var(--danger); }
      .lg-sum-cell b.is-pos { color: #0F766E; }
      .lg-streak-row { display: flex; justify-content: space-between; font-size: 12px; color: var(--ink-2); font-weight: 700; margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--border-1); }

      .lg-donut-wrap { display: flex; align-items: center; gap: 14px; }
      .lg-donut-svg { width: 120px; height: 120px; flex: none; }
      .lg-legend { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
      .lg-leg-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; }
      .lg-leg-l { display: flex; align-items: center; gap: 5px; min-width: 0; color: var(--ink-1); font-weight: 700; }
      .lg-leg-dot { width: 9px; height: 9px; border-radius: 50%; flex: none; }
      .lg-leg-r { font-family: var(--font-num); font-weight: 800; color: var(--ink-2); white-space: nowrap; }

      .lg-bars { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; align-items: end; height: 124px; padding-top: 12px; }
      .lg-bar-col { display: flex; flex-direction: column; align-items: center; gap: 5px; height: 100%; justify-content: flex-end; }
      .lg-bar-pair { display: flex; align-items: flex-end; gap: 3px; height: 92px; width: 100%; justify-content: center; }
      .lg-bar { width: 11px; border-radius: 4px 4px 0 0; min-height: 2px; transition: height .2s; }
      .lg-bar.in { background: #0D9488; }
      .lg-bar.ex { background: #F59E0B; }
      .lg-bar-m { font-size: 11px; font-weight: 700; color: var(--ink-3); }
      .lg-bar-leg { display: flex; gap: 12px; font-size: 11.5px; color: var(--ink-2); font-weight: 700; }
      .lg-bar-leg span { display: inline-flex; align-items: center; gap: 4px; }
      .lg-bar-leg i { width: 8px; height: 8px; border-radius: 2px; display: inline-block; }

      .lg-bgt-list { display: flex; flex-direction: column; gap: 10px; }
      .lg-bgt-row { display: flex; flex-direction: column; gap: 4px; }
      .lg-bgt-top { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 800; color: var(--ink-1); }
      .lg-bgt-top .is-over { color: var(--danger); }
      .lg-bgt-track { height: 8px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
      .lg-bgt-fill { height: 100%; border-radius: 999px; background: #0D9488; }
      .lg-bgt-fill.is-over { background: var(--danger); }
      .lg-mini-btn { padding: 5px 10px; border-radius: 10px; border: 1px solid #99F6E4; background: #F0FDFA; color: #0F766E; font: inherit; font-size: 12px; font-weight: 800; cursor: pointer; }

      .lg-tx-list { display: flex; flex-direction: column; gap: 8px; }
      .lg-tx-row { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border-1); }
      .lg-tx-row:last-child { border-bottom: 0; padding-bottom: 0; }
      .lg-tx-ic { width: 36px; height: 36px; border-radius: 12px; background: var(--surface-1); display: grid; place-items: center; font-size: 18px; flex: none; }
      .lg-tx-mid { flex: 1; min-width: 0; }
      .lg-tx-mid b { display: block; font-size: 13.5px; color: var(--ink-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .lg-tx-mid small { display: block; font-size: 11.5px; color: var(--ink-3); }
      .lg-tx-amt { font-family: var(--font-num); font-size: 14px; font-weight: 900; color: var(--ink-1); text-align: right; }
      .lg-tx-amt.is-in { color: #0F766E; }
      .lg-tx-del { width: 28px; height: 28px; border-radius: 8px; border: 0; background: var(--surface-1); color: var(--ink-3); font-size: 13px; cursor: pointer; flex: none; }

      .lg-fab { position: sticky; bottom: 14px; width: 100%; min-height: 48px; border: 0; border-radius: 16px; background: #0D9488; color: #fff; font: inherit; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 0 8px 20px rgba(13,148,136,.32); }

      .lg-empty { text-align: center; padding: 28px 16px; background: var(--surface-0); border: 1px solid var(--border-1); border-radius: 18px; }
      .lg-empty p { margin: 8px 0 14px; font-size: 14px; font-weight: 700; color: var(--ink-2); }

      /* Goal Card */
      .lg-goal { background: linear-gradient(155deg, #F0FDFA 0%, #FFFFFF 65%); border: 1.5px solid #99F6E4; border-radius: 18px; padding: 14px; box-shadow: var(--shadow-sm); }
      .lg-goal-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
      .lg-goal-title { font-size: 14.5px; font-weight: 900; color: var(--ink-1); margin: 0; }
      .lg-goal-pct { font-family: var(--font-num); font-size: 13px; font-weight: 900; color: #0F766E; }
      .lg-goal-nums { font-family: var(--font-num); font-size: 13px; font-weight: 800; color: var(--ink-2); margin-bottom: 6px; }
      .lg-goal-bar { height: 9px; border-radius: 999px; background: #CCFBF1; overflow: hidden; margin-bottom: 10px; }
      .lg-goal-bar > i { display: block; height: 100%; border-radius: 999px; background: #0D9488; }
      .lg-goal-kv { display: flex; justify-content: space-between; font-size: 12px; color: var(--ink-2); font-weight: 700; margin-bottom: 4px; }
      .lg-goal-kv b { font-family: var(--font-num); color: var(--ink-1); }
      .lg-goal-kv b.is-neg { color: var(--danger); }
      .lg-goal-tip { margin-top: 8px; padding: 9px 11px; border-radius: 12px; background: #FFFFFF; border: 1px solid #CCFBF1; font-size: 12.5px; line-height: 1.45; color: var(--ink-1); }
      .lg-rule-tag { display: inline-block; padding: 1px 6px; border-radius: 6px; background: #CCFBF1; color: #0F766E; font-size: 10.5px; font-weight: 800; margin-right: 6px; vertical-align: 1px; }
      .lg-goal-sim { margin-top: 10px; padding-top: 10px; border-top: 1px dashed #99F6E4; }
      .lg-goal-sim .lg-save { margin-top: 10px; }
      .lg-goal-sim .lg-err { margin: 6px 0 0; }
      .lg-goal-sim-head { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; font-weight: 800; color: var(--ink-2); margin-bottom: 4px; }
      .lg-goal-sim-head b { font-family: var(--font-num); color: #0F766E; font-size: 13.5px; }
      .lg-goal-slider { width: 100%; accent-color: #0D9488; height: 28px; }
      .lg-goal-eta { display: flex; justify-content: space-between; font-size: 12px; color: var(--ink-2); font-weight: 700; }
      .lg-goal-eta b { font-family: var(--font-num); color: var(--ink-1); }

      .lg-bgt-form { display: flex; flex-direction: column; gap: 8px; }
      .lg-bgt-f-row { display: flex; align-items: center; gap: 8px; }
      .lg-bgt-f-row label { flex: 1; font-size: 13.5px; font-weight: 700; color: var(--ink-1); }
      .lg-bgt-f-row input { width: 120px; height: 38px; padding: 0 10px; border-radius: 10px; border: 1.5px solid var(--border-1); font-family: var(--font-num); font-size: 14px; font-weight: 700; text-align: right; }
    `);
  }

  function activePlan() {
    try {
      const raw = localStorage.getItem('sb_marathon_saved_plans_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const list = Object.entries(parsed).filter(([, p]) => p && typeof p === 'object');
      if (!list.length) return null;
      list.sort(([, a], [, b]) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
      const [saveKey, p] = list[0];
      return {
        saveKey,
        title: p.title || '我的理財目標',
        targetAmount: Number(p.targetAmount) || 0,
        monthlySavingsTarget: Number(p.monthlySavingsTarget) || 0,
        totalMonths: Number(p.totalMonths) || 12,
        startDate: p.startDate || undefined,
        savedAmount: Number(p.savedAmount) || 0,
        monthlySavingsLimit: SB.marathon?.monthlySavingsLimit?.(p),
      };
    } catch (_) {
      return null;
    }
  }

  function openAdd(opts) {
    injectCSS();
    opts = opts || {};
    const L = SB.ledger;
    let type = opts.type === 'income' ? 'income' : 'expense';
    let cat = type === 'income' ? L.INCOME_CATS[0].id : L.EXPENSE_CATS[0].id;
    let pay = 'cash';
    let date = L.today();
    let digits = '';

    const amtVal = h('div', { class: 'lg-amt-val' }, 'NT$ 0');
    const quickInp = h('input', { type: 'text', class: 'lg-quick-inp', placeholder: '午餐 120、薪水 35000' });
    const noteInp = h('input', { type: 'text', class: 'lg-note-inp', placeholder: '備註（選填，最多 60 字）', maxlength: 60 });
    const dateInp = h('input', { type: 'date', class: 'lg-date-inp', value: date });
    dateInp.addEventListener('change', () => { date = dateInp.value || L.today(); });
    const errEl = h('div', { class: 'lg-err', role: 'alert' }, '');

    const tabsWrap = h('div', { class: 'lg-tabs' });
    const catsWrap = h('div', { class: 'lg-cats' });
    const paysWrap = h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' });

    function syncAmount() {
      const n = Number(digits) || 0;
      amtVal.textContent = 'NT$ ' + SB.fmt(n);
      amtVal.classList.toggle('is-income', type === 'income');
      if (n > 0) errEl.textContent = '';
    }

    function renderTabs() {
      tabsWrap.innerHTML = '';
      [
        ['expense', '支出'],
        ['income', '收入'],
      ].forEach(([t, lbl]) => {
        tabsWrap.append(h('button', {
          type: 'button',
          class: 'lg-tab' + (type === t ? ' on' : ''),
          onclick: () => {
            if (type === t) return;
            type = t;
            const list = type === 'income' ? L.INCOME_CATS : L.EXPENSE_CATS;
            cat = list[0].id;
            renderTabs();
            renderCats();
            syncAmount();
          },
        }, lbl));
      });
    }

    function renderCats() {
      catsWrap.innerHTML = '';
      const list = type === 'income' ? L.INCOME_CATS : L.EXPENSE_CATS;
      list.forEach((c) => {
        catsWrap.append(h('button', {
          type: 'button',
          class: 'lg-cat' + (cat === c.id ? ' on' : ''),
          onclick: () => { cat = c.id; renderCats(); },
        }, h('i', null, c.icon), h('span', null, c.label)));
      });
    }

    function renderPays() {
      paysWrap.innerHTML = '';
      L.PAYS.forEach((p) => {
        paysWrap.append(h('button', {
          type: 'button',
          class: 'lg-pay-chip' + (pay === p.id ? ' on' : ''),
          onclick: () => { pay = p.id; renderPays(); },
        }, p.label));
      });
    }

    function applyQuick() {
      const res = L.parseQuick(quickInp.value);
      if (!res) {
        errEl.textContent = '請輸入包含數字的項目，例如「午餐 120」';
        return;
      }
      type = res.type;
      cat = res.cat;
      digits = String(res.amount);
      if (res.note) noteInp.value = res.note;
      errEl.textContent = '';
      renderTabs();
      renderCats();
      syncAmount();
    }

    quickInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); applyQuick(); }
    });

    const padKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'];
    const padWrap = h('div', { class: 'lg-pad' }, padKeys.map((k) =>
      h('button', {
        type: 'button',
        class: 'lg-key',
        'aria-label': k === '⌫' ? '退格' : k,
        onclick: () => {
          if (k === '⌫') {
            digits = digits.slice(0, -1);
          } else if (k === '00') {
            if (digits.length > 0 && digits.length <= 6) digits += '00';
          } else if (k === '0') {
            if (digits.length > 0 && digits.length < 8) digits += '0';
          } else if (digits.length < 8) {
            digits += k;
          }
          syncAmount();
        },
      }, k)
    ));

    const saveBtn = h('button', {
      type: 'button',
      class: 'lg-save',
      onclick: () => {
        const amount = Number(digits) || 0;
        if (!(amount > 0)) {
          errEl.textContent = '請先輸入大於 0 的金額';
          return;
        }
        const entry = SB.addLedgerEntry({
          type,
          amount,
          cat,
          pay,
          date: dateInp.value || L.today(),
          note: noteInp.value.trim(),
        });
        if (!entry) {
          errEl.textContent = '金額超出範圍，請重新確認';
          return;
        }
        const c = L.cat(cat);
        SB.toast(`已記下 NT$${SB.fmt(amount)}・${c.label}`, c.icon);
        SB.closeSheet();
      },
    }, '儲存這筆紀錄');

    renderTabs();
    renderCats();
    renderPays();
    syncAmount();

    SB.openSheet(h('div', { class: 'lg-sheet' },
      tabsWrap,
      h('div', { class: 'lg-amt-box' },
        h('div', { class: 'lg-amt-lbl' }, '輸入金額'),
        amtVal),
      h('div', { class: 'lg-quick-wrap' },
        h('div', { class: 'lg-quick-row' },
          quickInp,
          h('button', { type: 'button', class: 'lg-quick-btn', onclick: applyQuick }, '帶入')),
        h('p', { class: 'lg-quick-hint' }, '本機規則判斷，不會上傳')),
      catsWrap,
      h('div', { class: 'lg-meta-row' }, paysWrap, dateInp),
      noteInp,
      padWrap,
      errEl,
      saveBtn
    ));
  }

  function goalCard(plan) {
    if (!plan) return null;
    injectCSS();
    const L = SB.ledger;
    const prog = L.planProgress(plan);
    const curM = L.month();
    const monthly = prog.monthly || 0;
    const diff = curM.balance - monthly;

    // 柴寶規則建議
    let advice = '每天記一筆，月底才算得出有沒有達標';
    const overBudgets = L.budgetStatus().filter((b) => b.over);
    const closed = prog.months.filter((m) => !m.current);
    const lastClosed = closed[closed.length - 1];
    if (lastClosed && lastClosed.status === 'insufficient') {
      advice = `上個月只記了 ${lastClosed.logDays} 天，支出可能漏記、結餘會偏高；至少記 ${L.MIN_LOG_DAYS} 天才算進達標`;
    } else if (overBudgets.length) {
      overBudgets.sort((a, b) => (b.spent - b.budget) - (a.spent - a.budget));
      const top = overBudgets[0];
      const overAmt = top.spent - top.budget;
      const baseM = prog.avgBalance > 0 ? prog.avgBalance : monthly;
      const origEta = L.etaWith(plan, baseM);
      const newEta = L.etaWith(plan, baseM + overAmt);
      const savedMonths = (origEta != null && newEta != null) ? (origEta - newEta) : 0;
      advice = `${top.label}本月超出預算 NT$${SB.fmt(overAmt)}` +
        (savedMonths > 0 ? `，若每月少花 ${SB.fmt(overAmt)}，預計可提早 ${savedMonths} 個月達標` : '');
    } else if (monthly > 0 && curM.balance < monthly) {
      advice = `本月還差 NT$${SB.fmt(monthly - curM.balance)} 達到月目標`;
    } else if (L.streak() >= 7) {
      advice = `已連續記帳 ${L.streak()} 天，保持下去！`;
    }

    const canSave = plan.saveKey != null && typeof SB.marathon?.updateMonthlySavingsTarget === 'function';
    const limit = plan.monthlySavingsLimit ?? Math.max(10000, monthly * 2);
    const maxSave = Math.max(monthly, limit);
    const initSave = Math.max(0, monthly);

    const simValEl = h('b', null, `NT$${SB.fmt(initSave)} / 月`);
    const simEtaEl = h('b', null, '');
    function updateSim(v) {
      const eta = L.etaWith(plan, v);
      simValEl.textContent = `NT$${SB.fmt(v)} / 月`;
      simEtaEl.textContent = eta === 0 ? '已達標' : eta != null ? `預計 ${eta} 個月達成` : '尚無法估算';
    }
    updateSim(initSave);

    const slider = h('input', {
      type: 'range',
      class: 'lg-goal-slider',
      min: 0,
      max: maxSave,
      step: 500,
      value: initSave,
      'aria-label': '每月存款目標',
    });
    const saveError = h('p', { class: 'lg-err', role: 'alert', hidden: true });
    const saveTarget = canSave ? h('button', {
      type: 'button', class: 'lg-save', disabled: true,
      onclick: () => {
        const amount = Number(slider.value);
        if (!SB.marathon.updateMonthlySavingsTarget(plan.saveKey, amount)) {
          saveError.textContent = '未能儲存月存目標，請確認計畫與瀏覽器儲存設定。';
          saveError.hidden = false;
          return;
        }
        const updatedPlan = activePlan();
        if (updatedPlan) card.replaceWith(goalCard(updatedPlan));
        SB.toast(`已儲存每月存款目標 NT$${SB.fmt(amount)}`);
      },
    }, '儲存每月存款目標') : null;
    slider.addEventListener('input', () => {
      const amount = Number(slider.value);
      updateSim(amount);
      saveError.hidden = true;
      if (saveTarget) saveTarget.disabled = amount === monthly || amount > limit;
    });

    const avgEtaTxt = prog.etaMonths === 0 ? '已達標' : prog.etaMonths != null ? `${prog.etaMonths} 個月` : '資料不足';

    const card = h('section', { class: 'lg-goal', 'aria-label': '理財目標連動卡' },
      h('div', { class: 'lg-goal-top' },
        h('h3', { class: 'lg-goal-title' }, `🎯 ${plan.title}`),
        h('span', { class: 'lg-goal-pct' }, `${Math.round(prog.pct * 100)}%`)),
      h('div', { class: 'lg-goal-nums' }, `已存 NT$${SB.fmt(prog.saved)} / 目標 NT$${SB.fmt(prog.target)}`),
      h('div', { class: 'lg-goal-bar' }, h('i', { style: { width: Math.max(4, Math.round(prog.pct * 100)) + '%' } })),
      h('div', { class: 'lg-goal-kv' },
        h('span', null, '本月結餘 vs 月目標'),
        h('b', { class: diff >= 0 ? '' : 'is-neg' },
          monthly > 0
            ? (diff >= 0 ? `NT$${SB.fmt(curM.balance)}（已達標）` : `NT$${SB.fmt(curM.balance)}（差 NT$${SB.fmt(-diff)}）`)
            : `NT$${SB.fmt(curM.balance)}`)),
      h('div', { class: 'lg-goal-kv' },
        h('span', null, '已達標月數／已結束月數'),
        h('b', null, `${prog.hitMonths} / ${prog.closedMonths} 個月` + (prog.insufficientMonths ? `（${prog.insufficientMonths} 個月記帳不足）` : ''))),
      h('div', { class: 'lg-goal-tip' },
        h('span', { class: 'lg-rule-tag' }, '規則建議'),
        advice),
      h('div', { class: 'lg-goal-sim' },
        h('div', { class: 'lg-goal-sim-head' }, h('span', null, '調整每月存款'), simValEl),
        slider,
        h('div', { class: 'lg-goal-eta' },
          h('span', null, '試算：', simEtaEl),
          h('span', null, '近 3 月均：', h('b', null, avgEtaTxt))),
        saveTarget, saveError));
    return card;
  }

  function buildDonutSvg(cats, totalExpense) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('class', 'lg-donut-svg');
    const r = 44;
    const c = 2 * Math.PI * r;

    const bg = document.createElementNS(ns, 'circle');
    bg.setAttribute('cx', '60'); bg.setAttribute('cy', '60'); bg.setAttribute('r', String(r));
    bg.setAttribute('fill', 'none'); bg.setAttribute('stroke', '#EEF1F5'); bg.setAttribute('stroke-width', '16');
    svg.appendChild(bg);

    let offset = 0;
    cats.forEach((item) => {
      const len = item.pct * c;
      if (len <= 0) return;
      const seg = document.createElementNS(ns, 'circle');
      seg.setAttribute('cx', '60'); seg.setAttribute('cy', '60'); seg.setAttribute('r', String(r));
      seg.setAttribute('fill', 'none');
      seg.setAttribute('stroke', CAT_COLORS[item.id] || '#64748B');
      seg.setAttribute('stroke-width', '16');
      seg.setAttribute('stroke-dasharray', `${len} ${c - len}`);
      seg.setAttribute('stroke-dashoffset', String(-offset));
      seg.setAttribute('transform', 'rotate(-90 60 60)');
      svg.appendChild(seg);
      offset += len;
    });

    const t1 = document.createElementNS(ns, 'text');
    t1.setAttribute('x', '60'); t1.setAttribute('y', '55');
    t1.setAttribute('text-anchor', 'middle');
    t1.setAttribute('font-size', '10');
    t1.setAttribute('fill', '#7A8699');
    t1.textContent = '總支出';
    svg.appendChild(t1);

    const t2 = document.createElementNS(ns, 'text');
    t2.setAttribute('x', '60'); t2.setAttribute('y', '71');
    t2.setAttribute('text-anchor', 'middle');
    t2.setAttribute('font-size', '12');
    t2.setAttribute('font-weight', '800');
    t2.setAttribute('fill', '#18202C');
    t2.textContent = totalExpense >= 100000 ? `${Math.round(totalExpense / 1000)}k` : `$${SB.fmt(totalExpense)}`;
    svg.appendChild(t2);

    return svg;
  }

  function openBudgetSheet() {
    const L = SB.ledger;
    const cur = L.budgets();
    const inputs = {};
    const rows = L.EXPENSE_CATS.map((c) => {
      const inp = h('input', {
        type: 'number',
        inputmode: 'numeric',
        min: 0,
        placeholder: '未設定',
        value: cur[c.id] ? String(cur[c.id]) : '',
      });
      inputs[c.id] = inp;
      return h('div', { class: 'lg-bgt-f-row' },
        h('label', null, `${c.icon} ${c.label}`),
        inp);
    });
    SB.openSheet(h('div', { class: 'lg-sheet' },
      h('h3', { style: 'margin:0 0 4px;font-size:16px;font-weight:900;' }, '設定每月分類預算'),
      h('p', { style: 'margin:0 0 12px;font-size:12px;color:var(--ink-3);' }, '輸入金額（留空或填 0 代表取消該分類預算）'),
      h('div', { class: 'lg-bgt-form' }, rows),
      h('button', {
        type: 'button',
        class: 'lg-save',
        style: 'margin-top:14px;',
        onclick: () => {
          Object.entries(inputs).forEach(([catId, inp]) => {
            SB.setLedgerBudget(catId, Number(inp.value) || 0);
          });
          SB.toast('已更新本月預算', '📊');
          SB.closeSheet();
        },
      }, '儲存預算')
    ));
  }

  function openBook(opts) {
    injectCSS();
    opts = opts || {};
    const L = SB.ledger;
    let currentYm = opts.ym || L.thisYm();
    let closed = false;

    const container = h('div', { class: 'lg-book' });

    function formatYmLabel(ym) {
      const [y, m] = ym.split('-');
      return `${y} 年 ${Number(m)} 月`;
    }

    function render() {
      if (closed) return;
      container.innerHTML = '';

      const plan = activePlan();
      if (plan) {
        const gc = goalCard(plan);
        if (gc) container.append(gc);
      }

      if (L.entries().length === 0) {
        container.append(
          h('div', { class: 'lg-empty' },
            h('div', { style: 'font-size:36px;' }, '📒'),
            h('p', null, '記下第一筆，看看錢都去哪了'),
            h('button', {
              type: 'button',
              class: 'lg-save',
              style: 'width:auto;padding:0 24px;',
              onclick: () => openAdd(),
            }, '＋ 記一筆'))
        );
        return;
      }

      // 2. 月份切換
      container.append(
        h('div', { class: 'lg-month-bar' },
          h('button', {
            type: 'button',
            class: 'lg-month-btn',
            'aria-label': '上個月',
            onclick: () => { currentYm = L.shiftYm(currentYm, -1); render(); },
          }, '‹'),
          h('span', { class: 'lg-month-lbl' }, formatYmLabel(currentYm)),
          h('button', {
            type: 'button',
            class: 'lg-month-btn',
            'aria-label': '下個月',
            onclick: () => { currentYm = L.shiftYm(currentYm, 1); render(); },
          }, '›'))
      );

      // 3. 收入 / 支出 / 結餘 + 記帳天數
      const m = L.month(currentYm);
      const streakDays = L.streak();
      container.append(
        h('section', { class: 'lg-card' },
          h('div', { class: 'lg-sum-grid' },
            h('div', { class: 'lg-sum-cell' }, h('small', null, '本月收入'), h('b', { class: 'is-pos' }, `NT$${SB.fmt(m.income)}`)),
            h('div', { class: 'lg-sum-cell' }, h('small', null, '本月支出'), h('b', null, `NT$${SB.fmt(m.expense)}`)),
            h('div', { class: 'lg-sum-cell' }, h('small', null, '本月結餘'),
              h('b', { class: m.balance < 0 ? 'is-neg' : 'is-pos' },
                `${m.balance < 0 ? '-' : ''}NT$${SB.fmt(Math.abs(m.balance))}`))),
          h('div', { class: 'lg-streak-row' },
            h('span', null, `本月記帳 ${m.logDays} 天`),
            h('span', null, `連續記帳 ${streakDays} 天`)))
      );

      // 4. 消費組成（手寫 SVG 環形圖）
      const cats = L.byCategory(currentYm, 'expense');
      container.append(
        h('section', { class: 'lg-card' },
          h('div', { class: 'lg-card-head' }, h('h3', null, '消費組成')),
          cats.length
            ? h('div', { class: 'lg-donut-wrap' },
                buildDonutSvg(cats, m.expense),
                h('div', { class: 'lg-legend' }, cats.map((c) =>
                  h('div', { class: 'lg-leg-row' },
                    h('span', { class: 'lg-leg-l' },
                      h('i', { class: 'lg-leg-dot', style: { background: CAT_COLORS[c.id] || '#64748B' } }),
                      `${c.icon} ${c.label}`),
                    h('span', { class: 'lg-leg-r' }, `$${SB.fmt(c.amount)} (${Math.round(c.pct * 100)}%)`)))))
            : h('p', { style: 'margin:0;font-size:13px;color:var(--ink-3);text-align:center;padding:12px 0;' }, '本月尚無支出紀錄'))
      );

      // 5. 近六個月收支長條圖
      const tr = L.trend(6);
      const maxVal = Math.max(1, ...tr.map((x) => Math.max(x.income, x.expense)));
      container.append(
        h('section', { class: 'lg-card' },
          h('div', { class: 'lg-card-head' },
            h('h3', null, '近六個月收支'),
            h('div', { class: 'lg-bar-leg' },
              h('span', null, h('i', { style: 'background:#0D9488;' }), '收入'),
              h('span', null, h('i', { style: 'background:#F59E0B;' }), '支出'))),
          h('div', { class: 'lg-bars' }, tr.map((x) => {
            const hIn = x.income > 0 ? Math.max(4, Math.round((x.income / maxVal) * 88)) : 2;
            const hEx = x.expense > 0 ? Math.max(4, Math.round((x.expense / maxVal) * 88)) : 2;
            return h('div', { class: 'lg-bar-col' },
              h('div', { class: 'lg-bar-pair', title: `${x.ym} 收入 $${SB.fmt(x.income)} / 支出 $${SB.fmt(x.expense)}` },
                h('div', { class: 'lg-bar in', style: { height: hIn + 'px' } }),
                h('div', { class: 'lg-bar ex', style: { height: hEx + 'px' } })),
              h('span', { class: 'lg-bar-m' }, `${Number(x.ym.slice(5))}月`));
          })))
      );

      // 6. 本月預算
      const bList = L.budgetStatus(currentYm);
      container.append(
        h('section', { class: 'lg-card' },
          h('div', { class: 'lg-card-head' },
            h('h3', null, '本月預算'),
            h('button', { type: 'button', class: 'lg-mini-btn', onclick: openBudgetSheet }, '設定預算')),
          bList.length
            ? h('div', { class: 'lg-bgt-list' }, bList.map((b) =>
                h('div', { class: 'lg-bgt-row' },
                  h('div', { class: 'lg-bgt-top' },
                    h('span', null, `${b.icon} ${b.label}`),
                    h('span', { class: b.over ? 'is-over' : '' },
                      `NT$${SB.fmt(b.spent)} / NT$${SB.fmt(b.budget)}` + (b.over ? '（超支）' : ''))),
                  h('div', { class: 'lg-bgt-track' },
                    h('div', {
                      class: 'lg-bgt-fill' + (b.over ? ' is-over' : ''),
                      style: { width: Math.min(100, Math.round(b.pct * 100)) + '%' },
                    })))))
            : h('p', { style: 'margin:0;font-size:12.5px;color:var(--ink-3);' }, '尚未設定分類預算，點右上角「設定預算」開始管理花費'))
      );

      // 7. 近期交易（最多 20 筆）
      const recents = L.recent(20);
      const payLabel = (pid) => (L.PAYS.find((p) => p.id === pid) || { label: '現金' }).label;
      container.append(
        h('section', { class: 'lg-card' },
          h('div', { class: 'lg-card-head' }, h('h3', null, `近期交易（${recents.length}）`)),
          h('div', { class: 'lg-tx-list' }, recents.map((e) => {
            const c = L.cat(e.cat);
            const isIn = e.type === 'income';
            return h('div', { class: 'lg-tx-row' },
              h('div', { class: 'lg-tx-ic' }, c.icon),
              h('div', { class: 'lg-tx-mid' },
                h('b', null, e.note ? `${c.label}・${e.note}` : c.label),
                h('small', null, `${e.date}・${payLabel(e.pay)}`)),
              h('div', { class: 'lg-tx-amt' + (isIn ? ' is-in' : '') },
                `${isIn ? '+' : '-'}NT$${SB.fmt(e.amount)}`),
              h('button', {
                type: 'button',
                class: 'lg-tx-del',
                'aria-label': '刪除這筆紀錄',
                onclick: () => {
                  SB.modal({
                    title: '刪除紀錄',
                    html: `確定要刪除「${c.label} NT$${SB.fmt(e.amount)}」（${e.date}）嗎？`,
                    buttons: [
                      { label: '取消', cls: 'alt' },
                      { label: '刪除', cls: 'sun', onClick: () => { SB.removeLedgerEntry(e.id); SB.toast('已刪除紀錄', '🗑️'); } },
                    ],
                  });
                },
              }, '✕'));
          })))
      );

      // 8. 底部浮動記一筆按鈕
      container.append(
        h('button', { type: 'button', class: 'lg-fab', onclick: () => openAdd() }, '＋ 記一筆')
      );
    }

    const onLedger = () => render();
    SB.on('ledger', onLedger);

    render();
    SB.openOverlay({
      title: '我的帳本',
      content: container,
      onClose: () => { closed = true; },
    });
  }

  SB.ledgerUI = { openAdd, openBook, goalCard, activePlan };
})();
