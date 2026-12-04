/* 柴寶島 campaign（S0）— 優惠 › 發薪日儲蓄馬拉松 活動頁、首次參加流程（同意 → 送 1,000 點 → 跑者檔案問卷）
 * 原則：活動住在「優惠」裡，不佔 e財寶 導覽列、也不改動首頁各部門的模塊。
 * 1,000 點在「參加」時就入帳，連續 6 站再送 4,000 點（最高 5,000 點），問卷可整份略過，不拿點數換資料。 */
(function () {
  'use strict';
  const SB = window.SB;
  const h = SB.h;

  const CSS = `
#bk-event { padding: calc(var(--status-h, 0px) + 6px) 0 calc(var(--tab-h, 88px) + 96px); background: #fff; }
.ev-bar { position: sticky; top: 0; z-index: 3; display: flex; align-items: center; gap: 8px; height: 52px; padding: 0 12px; background: rgba(255,255,255,.96); backdrop-filter: blur(8px); }
.ev-back { width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--bg, #F6F6F6); font-size: 24px; line-height: 1; color: var(--ink, #333); cursor: pointer; }
.ev-bar b { font-size: 17px; font-weight: 700; }
.ev-hero { position: relative; margin: 0 16px; border-radius: 22px; overflow: hidden; background: #FFF3D6; aspect-ratio: 1376 / 768; }
.ev-hero img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ev-ribbon { position: absolute; left: 12px; top: 12px; padding: 7px 14px; border-radius: 999px; background: var(--chb-red, #D9322B); color: #fff; font-size: 15px; font-weight: 800; box-shadow: 0 6px 16px rgba(217,50,43,.35); }
.ev-main { padding: 18px 20px 0; }
.ev-title { margin: 0; font-size: 28px; line-height: 1.2; font-weight: 800; letter-spacing: .5px; color: var(--ink, #222); }
.ev-lead { margin: 8px 0 0; font-size: 17px; line-height: 1.5; color: var(--ink-2, #555); }
.ev-pts { display: flex; align-items: center; gap: 14px; margin: 18px 0 0; padding: 16px 18px; border-radius: 20px; background: linear-gradient(135deg, #FFF6DA, #FFE7A8); }
.ev-pts-n { font-size: 46px; line-height: 1; font-weight: 900; color: #B4570B; font-variant-numeric: tabular-nums; }
.ev-pts-n small { font-size: 18px; font-weight: 800; margin-left: 2px; }
.ev-pts-t b { display: block; font-size: 17px; color: #5B3A10; }
.ev-pts-t span { display: block; margin-top: 2px; font-size: 14px; color: #7A5522; }
.ev-steps { list-style: none; margin: 20px 0 0; padding: 0; display: grid; gap: 12px; }
.ev-steps li { display: flex; align-items: center; gap: 14px; font-size: 17px; font-weight: 600; color: var(--ink, #333); }
.ev-steps i { flex: none; width: 46px; height: 46px; border-radius: 15px; display: grid; place-items: center; font-style: normal; font-size: 24px; background: var(--bg, #F4F5F7); }
.ev-rules { margin: 22px 0 0; border-top: 1px solid var(--line, #EBEBEB); }
.ev-rules summary { list-style: none; cursor: pointer; padding: 14px 0; font-size: 16px; font-weight: 700; display: flex; justify-content: space-between; }
.ev-rules summary::after { content: '›'; transform: rotate(90deg); color: var(--ink-3, #999); }
.ev-rules[open] summary::after { transform: rotate(-90deg); }
.ev-rules ol { margin: 0 0 8px; padding-left: 20px; font-size: 14px; line-height: 1.7; color: var(--ink-2, #555); }
.ev-cta { position: absolute; left: 0; right: 0; bottom: calc(var(--tab-h, 88px) + 4px); z-index: 30; padding: 10px 16px; background: linear-gradient(to top, #fff 70%, rgba(255,255,255,0)); }
.ev-cta[hidden] { display: none; }
.ev-cta button { width: 100%; min-height: 56px; border: 0; border-radius: 999px; background: var(--chb-red, #D9322B); color: #fff; font-size: 18px; font-weight: 800; cursor: pointer; box-shadow: 0 8px 20px rgba(217,50,43,.28); }
.ev-cta button.go { background: var(--cbc, #0a6e5c); box-shadow: 0 8px 20px rgba(10,110,92,.25); }
.ev-joined { margin: 14px 0 0; font-size: 15px; font-weight: 700; color: var(--cbc, #0a6e5c); }

/* 優惠頁活動卡 */
.ev-card { display: flex; align-items: stretch; gap: 0; width: 100%; padding: 0; border: 0; border-radius: 22px; overflow: hidden; background: #FFF3D6; cursor: pointer; text-align: left; box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08)); margin-bottom: 18px; }
.ev-card-img { flex: 0 0 42%; background: url(assets/img/banner-marathon.png) 40% 50% / cover no-repeat; min-height: 132px; }
.ev-card-b { flex: 1; padding: 14px 14px 14px 12px; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.ev-card-tag { align-self: flex-start; padding: 4px 10px; border-radius: 999px; background: var(--chb-red, #D9322B); color: #fff; font-size: 13px; font-weight: 800; }
.ev-card-tag.ok { background: var(--cbc, #0a6e5c); }
.ev-card-t { font-size: 19px; font-weight: 800; color: #3B2A10; line-height: 1.25; }
.ev-card-go { font-size: 15px; font-weight: 700; color: #B4570B; }

/* 參加流程（overlay） */
.jn { display: flex; flex-direction: column; gap: 14px; padding: 6px 4px 18px; min-height: 100%; }
.jn-center { text-align: center; align-items: center; }
.jn-pup { width: 120px; height: auto; }
.jn-h { margin: 0; font-size: 26px; line-height: 1.25; font-weight: 800; }
.jn-p { margin: 0; font-size: 17px; line-height: 1.5; color: var(--ink-2, #555); }
.jn-ok { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 999px; background: #E3F4EF; color: var(--cbc, #0a6e5c); font-size: 15px; font-weight: 800; }
.jn-big { font-size: 56px; line-height: 1; font-weight: 900; color: #B4570B; }
.jn-big small { font-size: 20px; }
.jn-cons { display: grid; gap: 10px; text-align: left; }
.jn-cons label { display: flex; gap: 12px; align-items: flex-start; padding: 14px; border-radius: 18px; background: var(--bg, #F6F6F6); cursor: pointer; }
.jn-cons input { width: 24px; height: 24px; flex: none; margin-top: 1px; accent-color: var(--cbc, #0a6e5c); }
.jn-cons b { display: block; font-size: 16px; line-height: 1.4; }
.jn-cons span { display: block; margin-top: 3px; font-size: 14px; line-height: 1.45; color: var(--ink-2, #666); }
.jn-err { margin: 0; color: var(--chb-red, #D9322B); font-weight: 700; font-size: 15px; }
.jn-btn { width: 100%; min-height: 54px; border: 0; border-radius: 999px; background: var(--chb-red, #D9322B); color: #fff; font-size: 18px; font-weight: 800; cursor: pointer; }
.jn-btn.alt { background: var(--bg, #F1F1F1); color: var(--ink, #333); }
.jn-link { border: 0; background: none; color: var(--ink-2, #666); font-size: 15px; font-weight: 600; padding: 8px; cursor: pointer; }
.jn-prog { display: flex; gap: 6px; }
.jn-prog i { flex: 1; height: 6px; border-radius: 3px; background: #ECECEC; }
.jn-prog i.on { background: var(--chb-red, #D9322B); }
.jn-q { margin: 4px 0 2px; font-size: 24px; line-height: 1.3; font-weight: 800; }
.jn-opts { display: grid; gap: 10px; }
.jn-opt { display: flex; align-items: center; gap: 14px; min-height: 60px; padding: 10px 16px; border: 2px solid #EEE; border-radius: 18px; background: #fff; font-size: 18px; font-weight: 700; color: var(--ink, #333); text-align: left; cursor: pointer; transition: transform .12s, border-color .12s, background .12s; }
.jn-opt:active { transform: scale(.98); }
.jn-opt.sel { border-color: var(--chb-red, #D9322B); background: #FFF1EF; }
.jn-opt .em { font-size: 28px; width: 34px; text-align: center; }
.jn-nav { display: flex; justify-content: space-between; margin-top: auto; }
.jn-type { width: 100%; padding: 18px; border-radius: 22px; background: linear-gradient(135deg, #FFF6DA, #FFE7A8); text-align: left; }
.jn-type small { display: block; font-size: 14px; font-weight: 700; color: #7A5522; }
.jn-type b { display: block; margin-top: 2px; font-size: 26px; color: #3B2A10; }
.jn-type p { margin: 6px 0 0; font-size: 16px; line-height: 1.5; color: #5B3A10; }
.jn-rows { width: 100%; display: grid; gap: 10px; }
.jn-row { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 18px; background: var(--bg, #F6F6F6); text-align: left; }
.jn-row .em { font-size: 26px; }
.jn-row div { flex: 1; }
.jn-row small { display: block; font-size: 14px; color: var(--ink-2, #666); }
.jn-row b { display: block; font-size: 18px; }
`;

  const GAME_NAME = {
    savings: '發薪日保衛戰', payment: '詐騙快滑', credit: '帳單打地鼠', invest: '定期定額澆水',
    loan: '還款橋梁疊疊樂', insure: '人生風浪守燈塔', fx: '日圓匯率衝浪', trust: '守護阿嬤的安養金',
  };
  const BARRIER_GAME = { impulse: 'savings', monthend: 'credit', shock: 'insure', persist: 'invest', nogoal: 'savings' };
  const GOAL_SCENARIO = { travel: 'travel', big: 'car', wealth: 'wealth', emergency: 'wealth', habit: 'wealth' };
  const TYPES = {
    steady: { name: '穩健儲蓄型', emoji: '🐢', line: '你已經有存錢的習慣，柴寶會少打擾，到站幫你拍拍手。' },
    goal: { name: '目標導向型', emoji: '🎯', line: '你很清楚想存什麼，柴寶會常讓你看到離目標還有多遠。' },
    challenger: { name: '高動機挑戰型', emoji: '🔥', line: '你很想衝，但先別把配速拉太高，跑得久比跑得快重要。' },
    explorer: { name: '理財探索型', emoji: '🧭', line: '先從小小一步開始，柴寶會用補給站陪你慢慢找到節奏。' },
  };

  /** 依問卷推出初始跑者類型與建議配速（規則式，非模型；行為資料累積後由後台動態分群接手） */
  function derive(a) {
    const pace = a.pace ? Number(a.pace) : null;
    const lowConf = a.conf === 'low';
    const shaky = a.habit === 'struggle' || a.habit === 'none';
    let type;
    if (a.habit === 'payfirst' && !lowConf) type = 'steady';
    else if (pace >= 20 && (shaky || a.habit === 'leftover' || lowConf)) type = 'challenger';
    else if (lowConf || a.goal === 'habit' || a.barrier === 'nogoal' || a.habit === 'none') type = 'explorer';
    else type = 'goal';
    let suggest = pace || 10;
    if ((lowConf || shaky) && suggest > 10) suggest = 10;
    if (type === 'explorer' && suggest > 5 && lowConf) suggest = 5;
    return { type, pace: suggest, declaredPace: pace, game: BARRIER_GAME[a.barrier] || 'savings' };
  }

  function joined() { return !!(SB.state.campaign && SB.state.campaign.joined); }
  function points() { return (SB.state.campaign && SB.state.campaign.points) || 0; }

  /* ================= 活動頁 ================= */
  function renderEvent() {
    const el = SB.$('#bk-event');
    if (!el) return;
    const isIn = joined();
    el.innerHTML = '';
    el.append(
      h('div', { class: 'ev-bar' },
        h('button', { class: 'ev-back', 'aria-label': '返回優惠', onclick: () => SB.app.goTab('offers') }, '‹'),
        h('b', null, '活動詳情')),
      h('div', { class: 'ev-hero' },
        h('img', { src: 'assets/img/banner-marathon.png', alt: '柴寶在跑道上奔跑' }),
        h('span', { class: 'ev-ribbon' }, isIn ? '✅ 你已參加' : '最高獲得 5,000 點柴寶Point！')),
      h('div', { class: 'ev-main' },
        h('h1', { class: 'ev-title' }, '發薪日儲蓄馬拉松'),
        h('p', { class: 'ev-lead' }, '薪水入帳那天，先替未來的自己存一筆。'),
        h('div', { class: 'ev-pts' },
          h('div', { class: 'ev-pts-n' }, '100', h('small', null, '點')),
          h('div', { class: 'ev-pts-t' },
            h('b', null, isIn ? '已入帳到你的帳戶' : '首次參加，馬上入帳'),
            h('span', null, '不用填問卷也拿得到'))),
        h('ul', { class: 'ev-steps' },
          h('li', null, h('i', null, '🎯'), '選一個想存的目標'),
          h('li', null, h('i', null, '🏃'), '每次發薪，自動存一站'),
          h('li', null, h('i', null, '🎮'), '中途有補給站小遊戲')),
        h('details', { class: 'ev-rules' },
          h('summary', null, '活動辦法'),
          h('ol', null,
            h('li', null, '活動期間：2026/12/01 – 2027/05/31。'),
            h('li', null, '對象：彰銀 e財寶 會員，以薪轉帳戶參加者為主。'),
            h('li', null, '最高獲得 5,000 點柴寶Point：參加即贈 1,000 點，連續完成 6 站（6 次發薪都存進目標專戶）再贈 4,000 點。每人限領一次，與是否填寫跑者檔案無關。柴寶Point 10 點折抵 1 元。'),
            h('li', null, '跑者檔案只用來建議配速與陪跑提醒，不用於行銷；可隨時刪除。'),
            h('li', null, '本頁為學生競賽概念原型，非彰化銀行官方活動。')))));

    let cta = SB.$('#ev-cta');
    if (!cta) { cta = h('div', { id: 'ev-cta', class: 'ev-cta' }); SB.stage().append(cta); }
    cta.innerHTML = '';
    cta.hidden = el.hidden;
    cta.append(isIn
      ? h('button', { class: 'go', onclick: enterRun }, '進入我的馬拉松 ›')
      : h('button', { onclick: startJoin }, '參加・先領 1,000 點'));
  }

  function openEvent() {
    // 活動說明統一用馬拉松活動頁（含跑者故事）；舊的活動詳情只在馬拉松模組不存在時備用
    if (SB.marathon && typeof SB.marathon.open === 'function') { SB.marathon.open(); return; }
    SB.app.goTab('event');
  }

  function enterRun() {
    SB.app.goTab('island');
  }

  /* 優惠頁用的活動卡 */
  function offerCard() {
    const isIn = joined();
    return h('button', { class: 'ev-card', type: 'button', onclick: isIn ? enterRun : openEvent, 'aria-label': '發薪日儲蓄馬拉松活動' },
      h('div', { class: 'ev-card-img', 'aria-hidden': 'true' }),
      h('div', { class: 'ev-card-b' },
        h('span', { class: 'ev-card-tag' + (isIn ? ' ok' : '') }, isIn ? '✅ 已參加' : '最高送 5,000 點'),
        h('div', { class: 'ev-card-t' }, '發薪日儲蓄馬拉松'),
        h('div', { class: 'ev-card-go' }, isIn ? '繼續我的馬拉松 ›' : '看活動 ›')));
  }

  /* ================= 首次參加流程 ================= */
  function startJoin() {
    if (joined()) return enterRun();
    const box = h('div', { class: 'jn' });
    const ov = SB.openOverlay({ title: '參加活動', theme: 'jn-ov', content: box });
    const swap = (node) => { box.replaceWith(node); return node; };
    let cur = box;
    const show = (node) => { cur.replaceWith(node); cur = node; const b = node.closest('.sb-ov-body'); if (b) b.scrollTop = 0; };

    /* 1. 同意 */
    const req = h('input', { type: 'checkbox', checked: true });
    const mkt = h('input', { type: 'checkbox' });
    const err = h('p', { class: 'jn-err', hidden: true }, '請先勾選必要同意');
    show(h('div', { class: 'jn' },
      h('h2', { class: 'jn-h' }, '參加前，確認兩件事'),
      h('div', { class: 'jn-cons' },
        h('label', null, req, h('div', null,
          h('b', null, '【必要】同意活動辦法'),
          h('span', null, '用你的薪轉入帳與存款紀錄計算馬拉松進度。'))),
        h('label', null, mkt, h('div', null,
          h('b', null, '【可選】接收個人化優惠'),
          h('span', null, '不勾也能完整參加，之後可隨時更改。')))),
      err,
      h('button', { class: 'jn-btn', onclick: () => {
        if (!req.checked) { err.hidden = false; return; }
        SB.setConsent({ data: true, marketing: !!mkt.checked });
        const first = SB.joinCampaign();
        if (first) SB.confetti();
        intro(first);
      } }, '同意並參加')));

    /* 2. 已入帳 + 邀請建立跑者檔案 */
    function intro(first) {
      show(h('div', { class: 'jn jn-center' },
        h('span', { class: 'jn-ok' }, first ? '🎉 1,000 點已入帳' : '✅ 已參加'),
        SB.img('shiba-cheer', '柴寶', 'jn-pup'),
        h('h2', { class: 'jn-h' }, '找到你的理財配速'),
        h('p', { class: 'jn-p' }, '7 個小問題，約 45 秒。', h('br'), '柴寶會照你的步調陪你跑。'),
        h('button', { class: 'jn-btn', onclick: () => ask(0) }, '建立我的跑者檔案'),
        h('button', { class: 'jn-link', onclick: () => finish(null) }, '先略過，直接開跑')));
    }

    /* 3. 問卷 */
    const Q = (SB.DATA && SB.DATA.runnerSurvey) || [];
    const ans = {};
    function ask(i) {
      if (i >= Q.length) return result();
      const it = Q[i];
      let lock = false;
      const opts = it.options.map((o) => {
        const b = h('button', { class: 'jn-opt' + (ans[it.id] === o.value ? ' sel' : ''), type: 'button', onclick: () => {
          if (lock) return; lock = true;
          ans[it.id] = o.value;
          SB.$$('.jn-opt', list).forEach((x) => x.classList.remove('sel'));
          b.classList.add('sel');
          setTimeout(() => ask(i + 1), 260);
        } }, h('span', { class: 'em', 'aria-hidden': 'true' }, o.emoji), h('span', null, o.label));
        return b;
      });
      const list = h('div', { class: 'jn-opts' }, opts);
      show(h('div', { class: 'jn' },
        h('div', { class: 'jn-prog', 'aria-label': `第 ${i + 1} 題，共 ${Q.length} 題` }, Q.map((_, k) => h('i', { class: k <= i ? 'on' : '' }))),
        h('h2', { class: 'jn-q' }, it.q),
        list,
        h('div', { class: 'jn-nav' },
          h('button', { class: 'jn-link', onclick: () => (i ? ask(i - 1) : intro(false)) }, '‹ 上一題'),
          h('button', { class: 'jn-link', onclick: () => { delete ans[it.id]; ask(i + 1); } }, '略過這題 ›'))));
    }

    /* 4. 結果 */
    function result() {
      const d = derive(ans);
      const t = TYPES[d.type];
      const lowered = d.declaredPace && d.pace < d.declaredPace;
      show(h('div', { class: 'jn jn-center' },
        h('div', { class: 'jn-type' },
          h('small', null, '你的跑者類型'),
          h('b', null, t.emoji + ' ' + t.name),
          h('p', null, t.line)),
        h('div', { class: 'jn-rows' },
          h('div', { class: 'jn-row' }, h('span', { class: 'em' }, '🏃'), h('div', null,
            h('small', null, '建議起跑配速'),
            h('b', null, `每次發薪先存 ${d.pace}%`)),
            lowered ? h('small', null, '跑順再加速') : null),
          h('div', { class: 'jn-row' }, h('span', { class: 'em' }, '🎮'), h('div', null,
            h('small', null, '先玩這個補給站'),
            h('b', null, GAME_NAME[d.game])))),
        h('button', { class: 'jn-btn', onclick: () => finish(d) }, '開始我的馬拉松'),
        h('button', { class: 'jn-link', onclick: () => ask(0) }, '重新回答')));
    }

    function finish(d) {
      if (d) {
        SB.setRunnerProfile(ans, d);
        const persona = ans.job === 'student' ? 'student' : 'starter';
        SB.setProfile({ persona, goal: 'save' });
        if (ans.goal && GOAL_SCENARIO[ans.goal] && typeof SB.setQuestScenario === 'function') {
          SB.setQuestScenario(GOAL_SCENARIO[ans.goal], 'survey');
        }
      } else {
        SB.setRunnerProfile(null);
      }
      SB.closeOverlay(ov);
      setTimeout(() => {
        enterRun();
        if (SB.marathon && typeof SB.marathon.open === 'function') {
          SB.marathon.open();
          if (typeof SB.marathon.openPlanner === 'function') SB.marathon.openPlanner();
        }
      }, 360);
    }
    void swap;
  }

  SB.campaign = {
    init() {
      SB.css('campaign', CSS);
      SB.on('reset', () => { renderEvent(); });
      SB.on('campaign', () => { renderEvent(); });
    },
    render: renderEvent,
    open: openEvent,
    join: startJoin,
    offerCard,
    derive,
    isJoined: joined,
    points,
  };
})();
