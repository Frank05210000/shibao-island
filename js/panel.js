/* 柴寶島 panel — island page (bottom sheet): dual-axis progress, conditions, service link, notes. See SPEC.md */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  function rgba(hex, a) {
    let x = String(hex || '#5cc58a').replace('#', '');
    if (x.length === 3) x = x.split('').map((c) => c + c).join('');
    const n = parseInt(x, 16) || 0;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  const CSS = `
.pn{--pn-c:#5cc58a;padding-bottom:12px;user-select:text}
.pn-hero{position:relative;margin:-6px -16px 12px;padding:12px 16px 16px;display:grid;grid-template-columns:118px 1fr;gap:12px;align-items:center;
  background:linear-gradient(180deg,var(--p-card-bg,var(--p-mint,#DCF1F0)) 0%,var(--card,#FFFFFF) 100%);border-radius:0 0 var(--r-card,28px) var(--r-card,28px)}
.pn-art{width:118px;height:118px;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(0,0,0,.08));animation:pnHop 3s ease-in-out infinite}
span.pn-art{font-size:76px}
@keyframes pnHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.pn-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
.pn-chips .sb-chip{font-size:11.5px;font-weight:500;padding:3px 10px;background:var(--card,#fff);border:none;border-radius:var(--r-pill,999px);color:var(--ink-2,#666)}
.pn-chips .pn-route{background:var(--chb-yellow,#FFC72C);color:var(--ink,#333);font-weight:600}
.pn-name{margin:0;font:700 24px/1.2 var(--round);letter-spacing:.01em;color:var(--ink,#333);text-shadow:none}
.pn-tagline{margin:6px 0 0;font:500 13.5px/1.5 var(--round);color:var(--ink-2,#666)}

/* dual axis progress */
.pn-dual{margin:4px 0 12px;padding:16px;display:flex;flex-direction:column;gap:12px;background:var(--card,#fff);border:none;border-radius:var(--r-card,28px);box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}
.pn-dual-row{display:flex;flex-direction:column;gap:6px}
.pn-dual-h{display:flex;align-items:center;justify-content:space-between;font:600 14px var(--round);color:var(--ink,#333)}
.pn-dual-h .tag{display:inline-flex;align-items:center;gap:4px}
.pn-dual-h .lv{font:700 12px var(--num);background:var(--pill,#ECECEC);border:none;border-radius:var(--r-pill,999px);padding:2px 9px;color:var(--ink-2,#666)}
.pn-dual-h .lv.full{background:var(--p-mint,#DCF1F0);color:#1F7A6F}
.pn-dual-bar{height:8px;border-radius:var(--r-pill,999px);background:var(--pill,#ECECEC);border:none;overflow:hidden}
.pn-dual-bar i{display:block;height:100%;border-radius:var(--r-pill,999px);transition:width .5s cubic-bezier(.34,1.3,.64,1)}
.pn-dual-bar.hold i{background:var(--chb-yellow,#FFC72C)}
.pn-dual-bar.env i{background:var(--chb-red,#D9322B)}
.pn-dual-explain{margin:2px 0 0;font:400 12px/1.45 var(--round);color:var(--ink-2,#666);background:var(--pill,#ECECEC);border-radius:12px;padding:6px 12px}

/* grey island & service callout */
.pn-grey-card{position:relative;overflow:hidden;margin:4px 0 12px;background:var(--pill,#ECECEC);border:1.5px dashed var(--line,#EBEBEB);border-radius:var(--r-card,28px);padding:16px;text-align:left}
.pn-held-card{position:relative;overflow:hidden;margin:4px 0 12px;display:flex;align-items:center;justify-content:space-between;background:var(--p-mint,#DCF1F0);border:none;border-radius:var(--r-card,28px);padding:14px 16px;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}

/* conditions section */
.pn-cond-sec{margin:12px 0 6px}
.pn-cond-grid{display:grid;gap:12px}
.pn-cond-group{position:relative;overflow:hidden;background:var(--p-card-bg,var(--card,#fff));border:none;border-radius:var(--r-card,28px);padding:18px;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}
.pn-cond-group::after{content:"";position:absolute;top:0;right:0;width:56px;height:56px;background:var(--p-card-c,var(--p-mint-c,#C6E8E6));border-bottom-left-radius:36px;pointer-events:none;opacity:.7}
.pn-cond-gh{position:relative;z-index:1;display:flex;align-items:center;gap:6px;font:600 15px var(--round);color:var(--ink,#333);margin-bottom:8px}
.pn-cond-gh .cnt{margin-left:auto;font:700 12px var(--num);background:var(--pill,#ECECEC);border:none;border-radius:var(--r-pill,999px);padding:2px 9px;color:var(--ink-2,#666)}

.pn-say{display:flex;align-items:flex-end;gap:8px;margin:0 0 6px}
.pn-say > img,.pn-say > span{width:76px;height:76px;flex:none;object-fit:contain;margin-bottom:-2px}
.pn-say > span{font-size:52px}
.pn-say p{position:relative;flex:1;margin:0 0 14px;background:var(--card,#fff);border:none;border-radius:18px;padding:12px 14px;font:500 14px/1.6 var(--round);color:var(--ink,#333);box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}
.pn-say p::before{content:"";position:absolute;left:-6px;bottom:16px;width:14px;height:14px;background:var(--card,#fff);transform:rotate(45deg);border:none}

.pn-sec{display:flex;align-items:center;gap:8px;margin:18px 0 10px;font:600 17px/1.2 var(--round);color:var(--ink,#333)}
.pn-sec .sb-chip{background:var(--pill,#ECECEC);color:var(--ink-2,#666);font-size:11.5px;font-weight:500;border:none;box-shadow:none;border-radius:var(--r-pill,999px);padding:3px 9px}
.pn-sec small{margin-left:auto;font:400 12px var(--round);color:var(--ink-3,#9A9A9A)}

.pn-car{position:relative;display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;margin:0 -16px;padding:4px 16px 12px;
  scrollbar-width:none;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}
.pn-car::-webkit-scrollbar{display:none}
.pn-step{flex:0 0 84%;scroll-snap-align:center;display:flex;flex-direction:column;background:var(--card,#fff);border:none;border-radius:var(--r-card,28px);overflow:hidden;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}
.pn-step-art{position:relative;height:128px;display:grid;place-items:center;background:
  radial-gradient(circle at 18% 78%,rgba(255,255,255,.7) 0 16px,transparent 17px),
  radial-gradient(circle at 84% 22%,rgba(255,255,255,.6) 0 26px,transparent 27px),
  radial-gradient(circle at 70% 85%,rgba(255,255,255,.45) 0 10px,transparent 11px),var(--p-card-bg,var(--pn-t));border-bottom:1px solid var(--line,#EBEBEB);overflow:hidden}
.pn-step-ic,.pn-step-pic.sb-emoji{font-size:70px;line-height:1}
img.pn-step-pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
.pn-step-art:has(img.pn-step-pic){height:168px}
.pn-step-art .pn-step-n,.pn-step-art .pn-step-of{z-index:1}
.pn-step.on .pn-step-pic.sb-emoji,.pn-step.on .pn-step-ic{animation:pnWiggle .7s cubic-bezier(.34,1.56,.64,1)}
@keyframes pnWiggle{0%{transform:scale(.6) rotate(-12deg)}60%{transform:scale(1.12) rotate(6deg)}100%{transform:none}}
.pn-step-n{position:absolute;top:10px;left:10px;width:32px;height:32px;border-radius:50%;background:var(--chb-red,#D9322B);color:#fff;border:none;
  display:grid;place-items:center;font:700 15px var(--num);box-shadow:none}
.pn-step-of{position:absolute;top:12px;right:12px;font:600 12px var(--num);background:rgba(255,255,255,.9);border:none;border-radius:var(--r-pill,999px);padding:2px 8px;color:var(--ink-2,#666)}
.pn-step-txt{padding:14px 16px 18px}
.pn-step h4{margin:0 0 6px;font:600 16px/1.35 var(--round);color:var(--ink,#333)}
.pn-step p{margin:0;font:400 14px/1.65 var(--round);color:var(--ink-2,#666)}

.pn-nav{display:flex;align-items:center;justify-content:center;gap:12px;margin:2px 0 4px}
.pn-arrow{width:36px;height:36px;border-radius:50%;background:var(--pill,#ECECEC);border:none;box-shadow:none;font:600 20px/1 var(--num);color:var(--ink,#333);padding-bottom:2px;
  transition:opacity .15s}
.pn-arrow:active{opacity:.7}
.pn-arrow[disabled]{opacity:.3;pointer-events:none}
.pn-dots{display:flex;gap:7px}
.pn-dots button{width:8px;height:8px;border-radius:var(--r-pill,999px);background:var(--line,#EBEBEB);border:none;transition:width .3s,background .3s;position:relative}
.pn-dots button::before{content:"";position:absolute;inset:-14px -6px}
.pn-dots button.on{width:22px;background:var(--chb-red,#D9322B)}
.pn-dots button.seen:not(.on){background:var(--chb-yellow,#FFC72C)}

.pn-read{display:grid;justify-items:center;gap:6px;margin:10px 0 2px;min-height:0}
.pn-read .sb-btn{min-width:200px;animation:pnRise .45s cubic-bezier(.34,1.56,.64,1)}
@keyframes pnRise{from{opacity:0;transform:translateY(14px) scale(.9)}}
.pn-read-hint{font:400 12.5px var(--round);color:var(--ink-3,#9A9A9A)}
.pn-read-done{display:inline-flex;align-items:center;gap:6px;font:600 14px var(--round);color:#1F7A6F;background:var(--p-mint,#DCF1F0);border:none;border-radius:var(--r-pill,999px);padding:6px 16px}

.pn-acts{display:grid;gap:10px}
.pn-act{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);border-radius:20px;padding:12px 14px;box-shadow:none;
  transition:opacity .15s;min-height:72px}
.pn-act:active{opacity:.85}
.pn-act-ic{width:46px;height:46px;flex:none;border-radius:14px;border:none;display:grid;place-items:center;font-size:24px}
.pn-act.g .pn-act-ic{background:var(--p-peach,#FDECE5)}.pn-act.q .pn-act-ic{background:var(--p-yellow,#FFF6DA)}.pn-act.t .pn-act-ic{background:var(--p-sky,#E2EEFA)}
.pn-act-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pn-act-t b{font:600 15px/1.3 var(--round);color:var(--ink,#333)}
.pn-act-t small{font:400 12.5px/1.45 var(--round);color:var(--ink-2,#666);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pn-act-s{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px;font:600 12px var(--num);color:var(--ink-2,#666)}
.pn-stars{font-size:14px;letter-spacing:1px;color:var(--line,#EBEBEB);-webkit-text-stroke:0}
.pn-stars .on{color:var(--chb-yellow,#FFC72C)}
.pn-badge{border-radius:var(--r-pill,999px);padding:3px 10px;border:none;background:var(--pill,#ECECEC);color:var(--ink-2,#666);white-space:nowrap;font:600 11.5px var(--round)}
.pn-badge.ok{background:var(--p-mint,#DCF1F0);color:#1F7A6F}
.pn-badge.go{background:var(--chb-red,#D9322B);color:#fff}
.pn-badge.wip{background:var(--pill,#ECECEC);color:var(--ink-3,#9A9A9A)}

/* apply card */
.pn-apply-card{background:var(--p-yellow,#FFF6DA);border:none;border-radius:20px;padding:16px;box-shadow:none;display:flex;flex-direction:column;gap:8px}
.pn-apply-q{font:600 14.5px/1.45 var(--round);color:var(--ink,#333);margin:0 0 4px}
.pn-apply-opts{display:grid;gap:6px}
.pn-apply-opt{padding:10px 12px;border-radius:12px;border:1.5px solid var(--line,#EBEBEB);background:var(--card,#fff);color:var(--ink,#333);font:500 13px var(--round);text-align:left;transition:opacity .15s}
.pn-apply-opt:active{opacity:.8}
.pn-apply-done{background:var(--p-mint,#DCF1F0);border:none;border-radius:16px;padding:12px 14px;font:600 13px/1.5 var(--round);color:#1F7A6F}

/* setting card */
.pn-setting-card{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);border-radius:18px;padding:12px 14px;box-shadow:none}
.pn-setting-t b{display:block;font:600 14.5px var(--round);color:var(--ink,#333)}
.pn-setting-t small{display:block;font:400 12px var(--round);color:var(--ink-2,#666);margin-top:2px}
.pn-switch{position:relative;width:48px;height:28px;border-radius:99px;background:var(--line,#EBEBEB);border:none;cursor:pointer;flex:none;transition:background .2s}
.pn-switch.on{background:var(--p-mint,#DCF1F0)}
.pn-switch i{position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;background:#fff;border:none;box-shadow:0 2px 6px rgba(0,0,0,.15);transition:transform .2s}
.pn-switch.on i{transform:translateX(20px);background:#1F7A6F}

.pn-facts{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.pn-facts li{display:flex;gap:9px;align-items:flex-start;font:400 14px/1.65 var(--round);color:var(--ink,#333)}
.pn-facts li::before{content:"🐾";flex:none;width:24px;height:24px;border-radius:50%;background:var(--pill,#ECECEC);border:none;display:grid;place-items:center;font-size:11px;margin-top:1px}
.pn-fits{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.pn-fit{border-radius:18px;padding:12px 14px;font:400 13px/1.6 var(--round);border:none}
.pn-fit h4{margin:0 0 4px;font:600 14.5px var(--round)}
.pn-fit.yes{background:var(--p-mint,#DCF1F0);color:#1F7A6F}
.pn-fit.no{background:var(--p-peach,#FDECE5);color:var(--chb-red,#D9322B)}
@media (max-width:359px){.pn-hero{grid-template-columns:92px 1fr}.pn-art{width:92px;height:92px}.pn-name{font-size:22px}.pn-fits{grid-template-columns:1fr}}
`;

  let cur = null; // { id, root, parts, d, isReached }

  function stars(n) {
    return h('span', { class: 'pn-stars', 'aria-label': `最佳 ${n} 星` }, [1, 2, 3].map((i) => h('span', { class: i <= n ? 'on' : '' }, '★')));
  }

  function dualBarPart(id) {
    const hl = SB.holdLevel(id);
    const el = SB.envLevel(id);

    const holdLabels = ['未持有', '初階小屋', '繁榮分行', '總部大樓'];
    const envLabels = ['荒地', '綠意草地', '花園造景', '繁茂森林'];

    return h('div', { class: 'sb-card pn-dual' },
      // 持有進度
      h('div', { class: 'pn-dual-row' },
        h('div', { class: 'pn-dual-h' },
          h('span', { class: 'tag' }, '🏠 持有等級（建築）'),
          h('span', { class: 'lv' + (hl === 3 ? ' full' : '') }, `Lv ${hl}/3・${holdLabels[hl] || ''}`)),
        h('div', { class: 'pn-dual-bar hold', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 3, 'aria-valuenow': hl },
          h('i', { style: { width: (hl / 3) * 100 + '%' } }))),
      // 環境進度
      h('div', { class: 'pn-dual-row' },
        h('div', { class: 'pn-dual-h' },
          h('span', { class: 'tag' }, '🌿 環境等級（學習）'),
          h('span', { class: 'lv' + (el === 3 ? ' full' : '') }, `Lv ${el}/3・${envLabels[el] || ''}`)),
        h('div', { class: 'pn-dual-bar env', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 3, 'aria-valuenow': el },
          h('i', { style: { width: (el / 3) * 100 + '%' } }))),
      h('p', { class: 'pn-dual-explain' }, '💡 建築看你用了哪些服務；環境看你學會、做到多少。兩軸互不干擾！'));
  }

  function serviceCardPart(id, d) {
    const isHeld = SB.isHeld(id);
    const hl = SB.holdLevel(id);

    if (!isHeld) {
      return h('div', { class: 'pn-grey-card' },
        h('div', { style: 'display:flex;align-items:center;gap:6px;font-weight:600;font-size:14px;color:var(--ink,#333);margin-bottom:4px;' },
          '🩶 這座島還是灰色的：先學也可以！'),
        h('p', { style: 'margin:0 0 10px;font-size:12.5px;color:var(--ink-2,#666);line-height:1.5;' },
          '開始使用後會長這樣：開立帳戶或啟用服務後，島上會長出專屬的可愛建築（本人隱私可見），並解鎖更進階的島嶼樣貌！'),
        h('button', { class: 'sb-btn mint block', onclick: () => handleServiceClick(id, d) }, `前往 e財寶 ${d.name} 服務 ›`));
    }

    return h('div', { class: 'pn-held-card' },
      h('div', null,
        h('b', { style: 'font-size:14px;color:#1F7A6F;display:block;' }, '🏠 已持有此項金融服務'),
        h('small', { class: 'sb-muted', style: 'font-size:12px;color:var(--ink-2,#666);' }, `持有等級：Lv ${hl} / 3（隱私僅本人可見）`)),
      h('button', { class: 'sb-btn alt', style: 'min-height:38px;padding:4px 14px;font-size:13px;', onclick: () => handleServiceClick(id, d) }, '前往服務 ›'));
  }

  function conditionsPart(id, d) {
    const s = SB.island(id);
    const hasLearn = (fn) => SB.learn && typeof SB.learn[fn] === 'function';

    // 知識完成數
    const kRead = !!s.read;
    const kQuiz = s.quiz >= 70;
    const kApply = !!s.apply;
    const kUni = !!s.uni;
    const knowDone = (kRead ? 1 : 0) + (kQuiz ? 1 : 0) + (kApply ? 1 : 0) + (kUni ? 1 : 0);

    // 行動完成數
    const aGame = s.game > 0;
    const aTask = !!s.task;
    const aSetting = !!s.setting;
    const aCalc = !!s.calc;
    const aAlert = !!s.alert;
    const actDone = (aGame ? 1 : 0) + (aTask ? 1 : 0) + (aSetting ? 1 : 0) + (aCalc ? 1 : 0) + (aAlert ? 1 : 0);

    const wrap = h('div', { class: 'pn-cond-grid' });

    // 1. 知識條件群
    const gid = d.game || id, g = SB.games && SB.games[gid];
    const quizBtn = h('button', { class: 'pn-act q', onclick: () => (hasLearn('startQuiz') ? SB.learn.startQuiz(id) : SB.toast('小測驗準備中', '🚧')) },
      h('span', { class: 'pn-act-ic' }, '📝'),
      h('span', { class: 'pn-act-t' }, h('b', null, '小測驗'), h('small', null, '依你的程度出題・70% 過關')),
      h('span', { class: 'pn-act-s' },
        kQuiz ? h('span', { class: 'pn-badge ok' }, '✓ 過關') : h('span', { class: 'pn-badge go' }, s.quiz ? '再挑戰 ›' : '去挑戰 ›'),
        s.quiz ? h('span', null, `最佳 ${s.quiz}%`) : null));

    // 情境應用卡
    let applyEl;
    if (d.apply) {
      if (kApply) {
        applyEl = h('div', { class: 'pn-apply-done' },
          '💡 情境應用：已完成！', h('br'),
          h('small', { style: 'color:var(--ink-2,#666);font-weight:500;' }, d.apply.tip || ''));
      } else {
        applyEl = h('div', { class: 'pn-apply-card' },
          h('div', { class: 'pn-apply-q' }, '💡 情境應用題：', d.apply.q),
          h('div', { class: 'pn-apply-opts' }, d.apply.options.map((opt) =>
            h('button', { class: 'pn-apply-opt', onclick: () => {
              SB.markMilestone(id, 'apply');
              SB.addCoins(10, '情境應用');
              SB.toast('完成情境應用題！知識 +1', '💡');
              SB.confetti && SB.confetti();
              rerender();
            } }, opt))));
      }
    }

    const knowGroup = h('div', { class: 'pn-cond-group' },
      h('div', { class: 'pn-cond-gh' }, '🧠 知識條件（認識與理解）', h('span', { class: 'cnt' }, `完成 ${knowDone} 項`)),
      h('p', { class: 'sb-muted', style: 'font-size:12px;margin:0 0 10px;font-weight:500;color:var(--ink-2,#666);' }, '完成圖解、小測驗或情境應用，累積從小荒地到森林的知識養分：'),
      quizBtn,
      applyEl || null,
      kUni ? h('div', { class: 'sb-chip', style: 'margin-top:8px;background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;' }, '🏛️ 財寶大學學分已入帳 ✓') : null);

    // 2. 行動條件群
    const gameBtn = h('button', { class: 'pn-act g', onclick: () => { SB.closeSheet(); SB.startGame(gid); } },
      h('span', { class: 'pn-act-ic' }, '🎮'),
      h('span', { class: 'pn-act-t' }, h('b', null, g ? g.title : '情境小遊戲'),
        h('small', null, g ? [g.subtitle, g.minutes ? `約 ${g.minutes} 分鐘` : ''].filter(Boolean).join('・') : '遊戲建造中，敬請期待')),
      h('span', { class: 'pn-act-s' },
        !g ? h('span', { class: 'pn-badge wip' }, '🚧 建造中')
          : aGame ? [h('span', { class: 'pn-badge ok' }, '✓ 通關'), stars(s.game)]
          : h('span', { class: 'pn-badge go' }, '開始玩 ›')));

    const task = d.task || {};
    const taskBtn = h('button', { class: 'pn-act t', onclick: () => (hasLearn('startTask') ? SB.learn.startTask(id) : SB.toast('e財寶 任務準備中', '🚧')) },
      h('span', { class: 'pn-act-ic' }, '📱'),
      h('span', { class: 'pn-act-t' }, h('b', null, 'e財寶 模擬操作'), h('small', null, task.title || '模擬 e財寶 操作流程')),
      h('span', { class: 'pn-act-s' }, aTask ? h('span', { class: 'pn-badge ok' }, '✓ 完成') : h('span', { class: 'pn-badge go' }, '去練習 ›')));

    // 真實設定開關
    let settingEl;
    if (d.setting) {
      settingEl = h('div', { class: 'pn-setting-card' },
        h('div', { class: 'pn-setting-t' },
          h('b', null, '⚙️ ' + d.setting.title),
          h('small', null, d.setting.desc)),
        h('button', {
          class: 'pn-switch' + (aSetting ? ' on' : ''),
          'aria-label': d.setting.title,
          onclick: () => {
            const next = !s.setting;
            SB.markMilestone(id, 'setting', next);
            SB.toast(next ? `已開啟「${d.setting.title}」` : '已關閉提醒', '⚙️');
            rerender();
          }
        }, h('i')));
    }

    const actGroup = h('div', { class: 'pn-cond-group' },
      h('div', { class: 'pn-cond-gh' }, '⚡ 行動條件（模擬與設定）', h('span', { class: 'cnt' }, `完成 ${actDone} 項`)),
      h('p', { class: 'sb-muted', style: 'font-size:12px;margin:0 0 10px;font-weight:500;color:var(--ink-2,#666);' }, '不需簽契約或真花錢，透過遊戲模擬或提醒設定化知識為行動：'),
      h('div', { class: 'pn-acts' }, gameBtn, taskBtn),
      settingEl ? h('div', { style: 'margin-top:10px;' }, settingEl) : null,
      (aCalc || aAlert) ? h('div', { style: 'margin-top:8px;display:flex;gap:6px;' },
        aCalc ? h('span', { class: 'sb-chip', style: 'background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;font-size:11px;' }, '🎯 儲蓄目標已設定') : null,
        aAlert ? h('span', { class: 'sb-chip', style: 'background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;font-size:11px;' }, '🔔 防詐通知已開啟') : null) : null);

    wrap.append(knowGroup, actGroup);
    return wrap;
  }

  function readPart(id, d, reached) {
    const box = h('div', { class: 'pn-read' });
    if (SB.island(id).read) box.append(h('span', { class: 'pn-read-done' }, '✅ 已讀完圖解・知識達成一項'));
    else if (reached) {
      box.append(h('button', { class: 'sb-btn mint', onclick: () => {
        if (SB.island(id).read) return;
        SB.markMilestone(id, 'read');
        if (d.dim) SB.addSkill(d.dim, 5);
        SB.confetti && SB.confetti();
        SB.say && SB.say('太棒了！看懂圖解，小島環境開始長草囉！', 'cheer', 3200);
      } }, '我看懂了！ 👍'));
    } else box.append(h('span', { class: 'pn-read-hint' }, '看完 4 張圖解卡，就能獲得這座島的基礎知識喔 →'));
    return box;
  }

  function carousel(id, d, onReach) {
    const steps = (d.steps && d.steps.length ? d.steps : [{ icon: '🚧', title: '圖解準備中', text: '柴寶正在畫這座島的圖解，等等再來看看吧！' }]);
    const N = steps.length;
    const car = h('div', { class: 'pn-car', role: 'region', 'aria-label': '圖解步驟（左右滑動）', tabindex: 0 });
    const cards = steps.map((st, i) => h('article', { class: 'pn-step' + (i === 0 ? ' on' : ''), 'aria-label': `第 ${i + 1} 步：${st.title || ''}` },
      h('div', { class: 'pn-step-art' },
        h('span', { class: 'pn-step-n' }, String(i + 1)),
        h('span', { class: 'pn-step-of' }, `${i + 1} / ${N}`),
        d.steps && d.steps.length ? SB.img(`steps/${id}-${i + 1}`, '', 'pn-step-pic', st.icon || '✨') : h('span', { class: 'pn-step-ic', 'aria-hidden': 'true' }, st.icon || '✨')),
      h('div', { class: 'pn-step-txt' }, h('h4', null, st.title || ''), h('p', null, st.text || ''))));
    car.append(...cards);
    const dots = h('div', { class: 'pn-dots' }, cards.map((c, i) => h('button', { 'aria-label': `看第 ${i + 1} 步`, onclick: () => go(i) })));
    const prev = h('button', { class: 'pn-arrow', 'aria-label': '上一步', onclick: () => go((want == null ? idx : want) - 1) }, '‹');
    const next = h('button', { class: 'pn-arrow', 'aria-label': '下一步', onclick: () => go((want == null ? idx : want) + 1) }, '›');
    const nav = h('div', { class: 'pn-nav' }, prev, dots, next);
    let idx = -1, want = null;
    const seen = new Set();
    function go(i) {
      i = Math.max(0, Math.min(N - 1, i)); want = i;
      const c = cards[i];
      car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: SB.REDUCED ? 'auto' : 'smooth' });
    }
    function set(i) {
      if (i === want) want = null;
      if (i === idx) return;
      idx = i; seen.add(i);
      cards.forEach((c, k) => c.classList.toggle('on', k === i));
      [...dots.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('seen', seen.has(k)); });
      prev.disabled = i === 0; next.disabled = i === N - 1;
      if (i === N - 1 && d.steps && d.steps.length) onReach();
    }
    let raf = 0;
    car.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = car.scrollWidth - car.clientWidth;
        if (max <= 0) return set(0);
        if (car.scrollLeft >= max - 6) return set(N - 1);
        const mid = car.scrollLeft + car.clientWidth / 2;
        let best = 0, bd = Infinity;
        cards.forEach((c, k) => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (dd < bd) { bd = dd; best = k; } });
        set(best);
      });
    }, { passive: true });
    car.addEventListener('pointerdown', () => (want = null), { passive: true });
    car.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go((want == null ? idx : want) + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go((want == null ? idx : want) - 1); }
    });
    set(0);
    return { car, nav };
  }

  /* ---------------- G05 業務導流決策樹 ---------------- */
  function openLoanFlow() {
    let purpose = null;
    let salary = 50000, loanAmt = 500000, months = 36;

    const modalBox = h('div');

    function renderStep1() {
      modalBox.innerHTML = '';
      modalBox.append(
        h('p', { class: 'sb-muted', style: 'margin:0 0 12px;font-size:14px;font-weight:500;color:var(--ink-2,#666);' }, '在前往申請貸款前，請先告訴柴寶您的資金需求來源：'),
        h('div', { style: 'display:grid;gap:8px;' },
          [
            { id: 'house', label: '🏡 購屋成家與房屋修繕', ok: true },
            { id: 'study', label: '🎓 個人進修與技能培訓', ok: true },
            { id: 'biz', label: '💼 創業成立工作室或營運', ok: true },
            { id: 'invest', label: '📈 想投資但手頭資金不夠', ok: false }
          ].map((item) => h('button', {
            class: 'sb-btn alt',
            style: 'text-align:left;justify-content:flex-start;padding:12px 14px;font-size:14.5px;min-height:50px;',
            onclick: () => {
              if (!item.ok) renderRedLine();
              else { purpose = item.id; renderStep2(); }
            }
          }, item.label))));
    }

    function renderRedLine() {
      modalBox.innerHTML = '';
      modalBox.append(
        h('div', { class: 'sb-card', style: 'background:var(--p-peach,#FDECE5);border:none;border-radius:var(--r-card,28px);color:var(--chb-red,#D9322B);padding:16px;margin-bottom:12px;' },
          h('b', { style: 'display:block;font-size:15px;margin-bottom:6px;font-weight:600;' }, '🛑 借錢投資紅線警告（不予導流貸款）'),
          h('p', { style: 'margin:0;font-size:13px;line-height:1.6;' },
            '彰銀嚴格落實公平待客與適合度原則：絕不導流「借錢去投資」。市場投資具有價格波動風險，融資借貸將放大財務槓桿，一旦虧損仍需償還借款本息，極易陷入沉重負債危機！')),
        h('p', { style: 'font-weight:600;font-size:13.5px;color:var(--ink,#333);margin:0 0 8px;' }, '柴寶建議您從安全穩健的基礎開始：'),
        h('div', { style: 'display:grid;gap:8px;' },
          h('button', { class: 'sb-btn sun', style: 'font-size:14px;', onclick: () => {
            closeModal();
            SB.closeSheet();
            SB.emit('nav', { island: 'savings' });
            setTimeout(() => { if (SB.learn && SB.learn.showBeginnerTasks) SB.learn.showBeginnerTasks(); }, 350);
          } }, '🌱 前往存款島：設定儲蓄目標'),
          h('button', { class: 'sb-btn alt', style: 'font-size:14px;', onclick: () => {
            closeModal();
            SB.closeSheet();
            SB.emit('nav', { island: 'invest' });
            setTimeout(() => { SB.panel.open('invest'); }, 350);
          } }, '🌲 前往投資森林：學習風險屬性與小額定期定額'),
          h('button', { class: 'sb-btn', style: 'background:var(--pill,#ECECEC);color:var(--ink-2,#666);font-size:13px;', onclick: () => closeModal() }, '我明白了，關閉')));
    }

    function renderStep2() {
      modalBox.innerHTML = '';
      const updateCalc = () => {
        const rate = 0.035;
        const mr = rate / 12;
        const pmt = Math.round((loanAmt * mr * Math.pow(1 + mr, months)) / (Math.pow(1 + mr, months) - 1));
        const dsr = salary > 0 ? Math.round((pmt / salary) * 100) : 0;
        const pmtEl = modalBox.querySelector('#dsr-pmt');
        const dsrEl = modalBox.querySelector('#dsr-rate');
        const warnEl = modalBox.querySelector('#dsr-warn');
        if (pmtEl) pmtEl.textContent = 'NT$ ' + SB.fmt(pmt);
        if (dsrEl) dsrEl.textContent = dsr + '%';
        if (warnEl) {
          if (dsr > 40) {
            warnEl.style.background = 'var(--p-yellow,#FFF6DA)';
            warnEl.style.color = '#8a5b00';
            warnEl.innerHTML = `⚠️ 負債比為 ${dsr}%，已超過建議門檻 40%！月付負擔偏高，建議拉長還款期數或調低借款金額。`;
          } else {
            warnEl.style.background = 'var(--p-mint,#DCF1F0)';
            warnEl.style.color = '#1F7A6F';
            warnEl.innerHTML = `✓ 負債比為 ${dsr}%，在健康安全負擔門檻（40% 以下）內。`;
          }
        }
      };

      modalBox.append(
        h('p', { class: 'sb-muted', style: 'margin:0 0 10px;font-size:13.5px;font-weight:500;color:var(--ink-2,#666);' }, '試算每月還款與負債收入比 (DSR)：'),
        h('div', { style: 'display:grid;gap:10px;' },
          h('label', { style: 'font-weight:600;font-size:13px;color:var(--ink,#333);display:flex;flex-direction:column;gap:4px;' },
            '您的月收入（元）：',
            h('input', { type: 'number', value: '50000', step: '5000', style: 'padding:8px 12px;border:1.5px solid var(--line,#EBEBEB);border-radius:12px;font:600 15px var(--num);background:var(--card,#fff);color:var(--ink,#333);', oninput: (e) => { salary = Math.max(1, parseInt(e.target.value, 10) || 1); updateCalc(); } })),
          h('label', { style: 'font-weight:600;font-size:13px;color:var(--ink,#333);display:flex;flex-direction:column;gap:4px;' },
            '預計申貸金額（元）：',
            h('input', { type: 'number', value: '500000', step: '50000', style: 'padding:8px 12px;border:1.5px solid var(--line,#EBEBEB);border-radius:12px;font:600 15px var(--num);background:var(--card,#fff);color:var(--ink,#333);', oninput: (e) => { loanAmt = Math.max(10000, parseInt(e.target.value, 10) || 10000); updateCalc(); } })),
          h('label', { style: 'font-weight:600;font-size:13px;color:var(--ink,#333);display:flex;flex-direction:column;gap:4px;' },
            '預計期數（月）：',
            h('input', { type: 'number', value: '36', min: '12', max: '84', style: 'padding:8px 12px;border:1.5px solid var(--line,#EBEBEB);border-radius:12px;font:600 15px var(--num);background:var(--card,#fff);color:var(--ink,#333);', oninput: (e) => { months = Math.max(6, parseInt(e.target.value, 10) || 6); updateCalc(); } })),
          h('div', { class: 'sb-card', style: 'background:var(--pill,#ECECEC);border-radius:18px;border:none;padding:12px;text-align:center;' },
            h('div', { style: 'font-size:12px;color:var(--ink-2,#666);font-weight:500;' }, '預估每月還款（本息平均攤還，年利率估算 3.5%）'),
            h('div', { id: 'dsr-pmt', style: 'font:700 22px var(--num);color:var(--ink,#333);margin:2px 0;' }, 'NT$ 14,653'),
            h('div', { style: 'font-size:12px;color:var(--ink-2,#666);font-weight:500;' }, '月負債比 (月付金 / 月收入)：', h('b', { id: 'dsr-rate', style: 'font-size:14px;color:var(--chb-red,#D9322B);font-weight:700;' }, '29%')),
            h('div', { id: 'dsr-warn', style: 'margin-top:6px;padding:6px 10px;border-radius:10px;font-size:12px;font-weight:600;background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;' }, '✓ 負債比為 29%，在健康安全門檻（40% 以下）內。')),
          h('div', { style: 'display:flex;gap:8px;justify-content:flex-end;margin-top:6px;' },
            h('button', { class: 'sb-btn alt', style: 'font-size:13px;', onclick: renderStep1 }, '‹ 上一步'),
            h('button', { class: 'sb-btn mint', style: 'font-size:13px;', onclick: renderStep3 }, '下一步：法定警語 ›'))));
      updateCalc();
    }

    function renderStep3() {
      modalBox.innerHTML = '';
      modalBox.append(
        h('div', { class: 'sb-card', style: 'background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);border-radius:var(--r-card,28px);padding:16px;margin-bottom:12px;box-shadow:none;' },
          h('b', { style: 'display:block;font-size:15px;color:var(--ink,#333);font-weight:600;margin-bottom:6px;' }, '📋 貸款重要法定揭露與警語'),
          h('div', { style: 'font-size:12.5px;line-height:1.6;color:var(--ink-2,#666);' },
            h('p', { style: 'margin:0 0 6px;' }, h('b', null, '總費用年百分率 (APR)：'), '2.58% ～ 14.88%（依個人信用與各專案而定）。'),
            h('p', { style: 'margin:0 0 6px;color:var(--chb-red,#D9322B);font-weight:700;font-size:14px;' }, '「謹慎理財 信用至上」'),
            h('p', { style: 'margin:0 0 6px;' }, '本廣告揭露之年百分率係按主管機關備查之標準計算範例予以計算，實際貸款條件仍以本行核定之條件為準。'),
            h('p', { style: 'margin:0;' }, '借貸前請審慎衡量自身財務與還款能力，按時還款以累積個人優良聯徵信用紀錄。'))),
        h('div', { style: 'display:flex;gap:8px;justify-content:flex-end;' },
          h('button', { class: 'sb-btn alt', style: 'font-size:13px;', onclick: renderStep2 }, '‹ 重算'),
          h('button', { class: 'sb-btn mint', style: 'font-size:14px;', onclick: () => {
            closeModal();
            SB.setHolding('loan', Math.max(1, SB.holdLevel('loan')));
            SB.toast('原型示意：將開啟 e財寶 貸款申辦服務', '📱');
            rerender();
          } }, '了解，前往 e財寶 申貸 🚀')));
    }

    const closeModal = SB.modal({
      title: '🌉 e財寶 貸款評估與導流',
      content: modalBox,
      buttons: []
    });

    renderStep1();
  }

  function handleServiceClick(id, d) {
    if (id === 'loan') {
      return openLoanFlow();
    }

    // 30 秒重點
    const POINTS = {
      invest: [
        '⚠️ 基金投資非屬存款，不受中央存款保險保障，投資具風險且過去績效不代表未來，本金可能虧損。',
        '📝 申購前須完成「KYC 客戶風險屬性」評估，確認投資商品符合您的風險承受等級。',
        '📉 建議採取定期定額長期紀律投資，避免短線追高殺低或借款投資。'
      ],
      savings: [
        '🛡️ 本行存款受中央存款保險保障，每位存款人在同一要保機構本金加利息最高 300 萬元。',
        '🔒 定存提前解約利息可能打折，建議先備足 3～6 個月生活預備金再開立定存。'
      ],
      payment: [
        '🚨 銀行絕不會以簡訊或電話要求操作 ATM「解除分期付款」或索取簡訊 OTP 驗證碼。',
        '🔔 建議開啟每一筆轉帳與消費即時推播通知，第一時間防範偽冒盜刷。'
      ],
      credit: [
        '💳 「謹慎理財，信用至上」，信用卡循環信用年利率最高 15%。',
        '📅 建議設定全額自動扣繳，按期繳清維持個人聯徵優良信用紀錄。'
      ],
      fx: [
        '💱 換外幣看銀行「賣出價」、賣回台幣看「買入價」；不領現鈔用即期匯率，價差通常較小。',
        '⚖️ 外幣存款有匯率風險，換回新臺幣時可能因匯率變動而虧損；外幣存款與台幣存款合併計算存款保險上限 300 萬元。'
      ],
      trust: [
        '📜 信託依契約專款專用，信託財產具獨立性；信託不是存款，也不保證收益。',
        '💡 信託有簽約費與管理費，他益信託可能涉及贈與稅，簽約前請與家人及理專討論清楚。'
      ],
      insure: [
        '🛡️ 「先保障再求儲蓄」，優先轉嫁無法承受的重大疾病與意外身故風險。',
        '📄 投保時務必據實告知健康狀況；個人保險依法享有 10 天契約撤銷猶豫期。'
      ]
    };

    const pts = POINTS[id] || [
      '🛡️ 彰化銀行落實公平待客，提供安全多元的數位金融服務。',
      '💡 申辦金融服務前請審慎閱讀相關契約條款與權益說明。'
    ];

    SB.modal({
      title: `${d.name}・30 秒重點`,
      html: `
        <div style="text-align:left;line-height:1.65;font-size:14px;font-weight:400;color:var(--ink,#333);">
          <p style="margin:0 0 8px;color:var(--ink-2,#666);">在開啟 e財寶 服務前，柴寶提醒你注意以下重點：</p>
          <ul style="margin:0;padding-left:20px;display:grid;gap:6px;">
            ${pts.map((p) => `<li>${p}</li>`).join('')}
          </ul>
        </div>
      `,
      buttons: [
        { label: '取消', cls: 'alt' },
        { label: '了解，前往 e財寶', cls: 'mint', onClick: () => {
          SB.setHolding(id, Math.max(1, SB.holdLevel(id)));
          SB.toast(`原型示意：將開啟 e財寶 ${d.name} 服務`, '📱');
          rerender();
        } }
      ]
    });
  }

  function render(id) {
    const d = SB.islandData(id) || { id, name: id, steps: [], facts: [] };
    const color = d.color || '#5cc58a';
    const route = SB.state.route || [];
    const ri = route.indexOf(id);
    const pastelMap = {
      savings: { bg: 'var(--p-mint,#DCF1F0)', c: 'var(--p-mint-c,#C6E8E6)' },
      payment: { bg: 'var(--p-sky,#E2EEFA)', c: 'var(--p-sky-c,#CFE2F6)' },
      credit: { bg: 'var(--p-peach,#FDECE5)', c: 'var(--p-peach-c,#FADBCF)' },
      invest: { bg: 'var(--p-mint,#DCF1F0)', c: 'var(--p-mint-c,#C6E8E6)' },
      loan: { bg: 'var(--p-lav,#E9EBF8)', c: 'var(--p-lav-c,#DADEF3)' },
      insure: { bg: 'var(--p-peach,#FDECE5)', c: 'var(--p-peach-c,#FADBCF)' },
      fx: { bg: 'var(--p-sky,#E2EEFA)', c: 'var(--p-sky-c,#CFE2F6)' },
      trust: { bg: 'var(--p-yellow,#FFF6DA)', c: 'var(--p-yellow-c,#FDEBB5)' },
    };
    const pInfo = pastelMap[id] || { bg: 'var(--p-mint,#DCF1F0)', c: 'var(--p-mint-c,#C6E8E6)' };
    const root = h('div', { class: 'pn', style: `--pn-c:${color};--pn-t:${rgba(color, 0.28)};--p-card-bg:${pInfo.bg};--p-card-c:${pInfo.c}` });
    const parts = {};

    root.append(h('header', { class: 'pn-hero' },
      SB.img(d.img || 'island-' + id, d.name, 'pn-art'),
      h('div', null,
        h('div', { class: 'pn-chips' },
          d.service ? h('span', { class: 'sb-chip' }, d.service) : null,
          ri >= 0 ? h('span', { class: 'sb-chip pn-route' }, `🧭 航線第 ${ri + 1} 站`) : null),
        h('h2', { class: 'pn-name' }, d.name || id),
        d.tagline ? h('p', { class: 'pn-tagline' }, d.tagline) : null)));

    // 雙軸進度
    parts.dual = dualBarPart(id);
    root.append(parts.dual);

    // 服務持有狀態卡 / 灰島預覽提示
    parts.serviceCard = serviceCardPart(id, d);
    root.append(parts.serviceCard);

    if (d.intro) root.append(h('div', { class: 'pn-say' }, SB.img('shiba-wave', '柴寶'), h('p', null, d.intro)));

    // storyboard
    let reached = false;
    root.append(h('div', { class: 'pn-sec' }, '圖解 4 步驟', h('span', { class: 'sb-chip' }, '柴寶示範'), h('small', null, '左右滑動 ↔')));
    const cr = carousel(id, d, () => {
      if (reached) return;
      reached = true;
      if (cur && cur.root === root) { const nr = readPart(id, d, true); parts.read.replaceWith(nr); parts.read = nr; }
    });
    parts.read = readPart(id, d, false);
    root.append(cr.car, cr.nav, parts.read);

    // 升級條件（知識＋行動）
    root.append(h('div', { class: 'pn-sec pn-cond-sec' }, '島嶼升級條件', h('span', { class: 'sb-chip' }, `Lv ${SB.envLevel(id)} / 3`), h('small', null, '知識與行動各需一項')));
    parts.conditions = conditionsPart(id, d);
    root.append(parts.conditions);

    // notes
    if ((d.facts && d.facts.length) || d.good || d.care) {
      root.append(h('div', { class: 'pn-sec' }, '冒險筆記', h('span', { class: 'sb-chip' }, '📒 重點')));
      if (d.facts && d.facts.length) root.append(h('div', { class: 'sb-card' }, h('ul', { class: 'pn-facts' }, d.facts.map((f) => h('li', null, f)))));
      if (d.good || d.care) root.append(h('div', { class: 'pn-fits' },
        d.good ? h('div', { class: 'pn-fit yes' }, h('h4', null, '👍 適合誰'), d.good) : null,
        d.care ? h('div', { class: 'pn-fit no' }, h('h4', null, '⚠️ 要注意'), d.care) : null));
    }

    return { root, parts, d, isReached: () => reached };
  }

  function rerender() {
    if (!cur) return;
    const body = SB.sheetBody && SB.sheetBody();
    if (!body || !body.contains(cur.root)) { cur = null; return; }
    const { id, parts, d } = cur;

    const nd = dualBarPart(id); parts.dual.replaceWith(nd); parts.dual = nd;
    const ns = serviceCardPart(id, d); parts.serviceCard.replaceWith(ns); parts.serviceCard = ns;
    const nc = conditionsPart(id, d); parts.conditions.replaceWith(nc); parts.conditions = nc;
    const nr = readPart(id, d, cur.isReached()); parts.read.replaceWith(nr); parts.read = nr;
  }

  SB.panel = {
    open(id) {
      if (!id || id === 'home') return;
      const pd = SB.islandData(id);
      if (pd && pd.preview) return SB.panel.openPreview(id);
      SB.css('pn', CSS);
      const body = SB.sheetBody && SB.sheetBody();
      if (cur && cur.id === id && body && body.contains(cur.root)) return; // already showing
      const r = render(id);
      const me = { id, root: r.root, parts: r.parts, d: r.d, isReached: r.isReached };
      SB.openSheet(r.root, { onClose: () => { if (cur === me) cur = null; } });
      cur = me;
      if (body !== SB.sheetBody()) { const b = SB.sheetBody(); if (b) b.scrollTop = 0; }
    },
    openPreview(id) {
      const titles = {
        fx: '外匯島',
        trust: '信託島'
      };
      const descs = {
        fx: '外匯島本次 demo 先做預覽。未來將教你：外幣買賣原理、匯率波動與匯率風險、換匯最佳時機與外幣優利定存配置！',
        trust: '信託島本次 demo 先做預覽。未來將教你：安養信託規劃、高齡防詐與長照資產守護、子女教育專款專用與資產保全！'
      };
      const name = titles[id] || id;
      const desc = descs[id] || '本次 demo 先做預覽，敬請期待未來新課程！';

      SB.modal({
        title: `🏝️ ${name}（預覽）`,
        html: `
          <div style="text-align:left;line-height:1.65;font-size:14.5px;font-weight:400;color:var(--ink,#333);">
            <p style="color:var(--chb-red,#D9322B);margin:0 0 8px;font-weight:600;">【本次 demo 先做預覽・即將開放】</p>
            <p style="margin:0 0 12px;color:var(--ink,#333);">${desc}</p>
            <div style="background:var(--pill,#ECECEC);border-radius:14px;padding:10px 12px;border:none;font-size:13px;color:var(--ink-2,#666);">
              💡 預覽島嶼仍可查看未來學習藍圖，完整互動即將推出！
            </div>
          </div>
        `,
        buttons: [{ label: '我知道了 👍', cls: 'mint' }]
      });
    },
    current: () => (cur ? cur.id : null),
  };

  SB.on && SB.on('progress', rerender);
  SB.on && SB.on('holding', rerender);
  SB.on && SB.on('account', rerender);
  SB.on && SB.on('reset', () => { if (cur) SB.closeSheet(); });
})();