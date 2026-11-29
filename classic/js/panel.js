/* 柴寶島 panel — island page (bottom sheet): construction, intro, 4-step storyboard, actions, notes. See SPEC.md */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const MS = [
    ['read', '📖', '讀完圖解'],
    ['game', '🎮', '通關遊戲'],
    ['quiz', '📝', '測驗過關'],
    ['task', '📱', 'e財寶任務'],
  ];
  const msDone = (id, key) => {
    const s = SB.island(id);
    return key === 'read' ? !!s.read : key === 'game' ? s.game > 0 : key === 'quiz' ? s.quiz >= 70 : !!s.task;
  };
  function rgba(hex, a) {
    let x = String(hex || '#5cc58a').replace('#', '');
    if (x.length === 3) x = x.split('').map((c) => c + c).join('');
    const n = parseInt(x, 16) || 0;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  const CSS = `
.pn{--pn-c:#5cc58a;padding-bottom:8px;user-select:text}
.pn-hero{position:relative;margin:-6px -16px 0;padding:6px 16px 14px;display:grid;grid-template-columns:118px 1fr;gap:10px;align-items:center;
  background:linear-gradient(180deg,var(--pn-t) 0,var(--cream) 100%)}
.pn-art{width:118px;height:118px;object-fit:contain;filter:drop-shadow(0 6px 0 rgba(59,42,32,.12));animation:pnHop 3s ease-in-out infinite}
span.pn-art{font-size:76px}
@keyframes pnHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.pn-chips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:4px}
.pn-chips .sb-chip{font-size:11.5px;padding:2px 9px;background:#fff}
.pn-chips .pn-route{background:var(--sun)}
.pn-name{margin:0;font:900 30px/1.15 var(--round);letter-spacing:.04em;color:#fff;paint-order:stroke fill;-webkit-text-stroke:0;
  text-shadow:0 3px 0 var(--brown),2.5px 0 0 var(--brown),-2.5px 0 0 var(--brown),0 -2.5px 0 var(--brown),2px 2px 0 var(--brown),-2px 2px 0 var(--brown),2px -2px 0 var(--brown),-2px -2px 0 var(--brown),0 6px 0 var(--brown)}
.pn-tagline{margin:8px 0 0;font:700 13.5px/1.5 var(--round);color:var(--brown-2)}

.pn-build{margin:4px 0 14px;padding:12px 12px 12px}
.pn-build-h{display:flex;align-items:center;gap:8px;margin-bottom:10px;font:900 15px var(--round)}
.pn-build-h .lv{margin-left:auto;font:900 13px var(--num);background:var(--cream-2);border:2px solid var(--brown);border-radius:99px;padding:2px 9px}
.pn-build-h .lv.full{background:var(--mint);color:#fff}
.pn-bar{height:10px;border-radius:9px;background:var(--cream-2);border:2px solid var(--brown);overflow:hidden;margin-bottom:10px}
.pn-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--sun),#ffd978);border-radius:9px;transition:width .6s cubic-bezier(.34,1.3,.64,1)}
.pn-ms{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.pn-m{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px 7px;border-radius:14px;background:var(--cream);border:2px dashed var(--brown-3);
  font:800 11px/1.2 var(--round);color:var(--brown-2);text-align:center}
.pn-m .ic{font-size:22px;line-height:1;filter:grayscale(.85);opacity:.6}
.pn-m.on{background:#e3f6e9;border:2px solid var(--brown);color:var(--brown)}
.pn-m.on .ic{filter:none;opacity:1}
.pn-m.on::after{content:"✓";position:absolute;top:-7px;right:-5px;width:20px;height:20px;border-radius:50%;background:var(--mint);color:#fff;border:2px solid var(--brown);
  font:900 12px/16px var(--num);text-align:center;animation:pnPop .4s cubic-bezier(.34,1.56,.64,1)}
@keyframes pnPop{from{transform:scale(0)}}

.pn-say{display:flex;align-items:flex-end;gap:8px;margin:0 0 6px}
.pn-say > img,.pn-say > span{width:76px;height:76px;flex:none;object-fit:contain;margin-bottom:-2px}
.pn-say > span{font-size:52px}
.pn-say p{position:relative;flex:1;margin:0 0 14px;background:#fff;border:3px solid var(--brown);border-radius:18px;padding:10px 13px;font:700 14.5px/1.6 var(--round);box-shadow:0 4px 0 var(--brown)}
.pn-say p::before{content:"";position:absolute;left:-11px;bottom:14px;width:15px;height:15px;background:#fff;border-left:3px solid var(--brown);border-bottom:3px solid var(--brown);transform:rotate(45deg)}

.pn-sec{display:flex;align-items:center;gap:8px;margin:18px 0 10px;font:900 19px/1.2 var(--round)}
.pn-sec .sb-chip{background:var(--sun);font-size:11.5px;box-shadow:0 2px 0 var(--brown)}
.pn-sec small{margin-left:auto;font:700 12px var(--round);color:var(--brown-3)}

.pn-car{position:relative;display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;margin:0 -16px;padding:4px 16px 12px;
  scrollbar-width:none;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}
.pn-car::-webkit-scrollbar{display:none}
.pn-step{flex:0 0 84%;scroll-snap-align:center;display:flex;flex-direction:column;background:#fff;border:3px solid var(--brown);border-radius:22px;overflow:hidden;box-shadow:0 5px 0 var(--line)}
.pn-step-art{position:relative;height:128px;display:grid;place-items:center;background:
  radial-gradient(circle at 18% 78%,rgba(255,255,255,.7) 0 16px,transparent 17px),
  radial-gradient(circle at 84% 22%,rgba(255,255,255,.6) 0 26px,transparent 27px),
  radial-gradient(circle at 70% 85%,rgba(255,255,255,.45) 0 10px,transparent 11px),var(--pn-t);border-bottom:3px solid var(--brown);overflow:hidden}
.pn-step-ic,.pn-step-pic.sb-emoji{font-size:70px;line-height:1;filter:drop-shadow(0 5px 0 rgba(59,42,32,.15))}
img.pn-step-pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center}
.pn-step-art:has(img.pn-step-pic){height:168px}
.pn-step-art .pn-step-n,.pn-step-art .pn-step-of{z-index:1}
.pn-step.on .pn-step-pic.sb-emoji,.pn-step.on .pn-step-ic{animation:pnWiggle .7s cubic-bezier(.34,1.56,.64,1)}
@keyframes pnWiggle{0%{transform:scale(.6) rotate(-12deg)}60%{transform:scale(1.12) rotate(6deg)}100%{transform:none}}
.pn-step-n{position:absolute;top:10px;left:10px;width:40px;height:40px;border-radius:50%;background:var(--red);color:#fff;border:3px solid var(--brown);
  display:grid;place-items:center;font:900 20px var(--num);box-shadow:0 3px 0 var(--brown)}
.pn-step-of{position:absolute;top:14px;right:12px;font:800 12px var(--num);background:rgba(255,255,255,.85);border:2px solid var(--brown);border-radius:99px;padding:1px 8px}
.pn-step-txt{padding:12px 14px 16px}
.pn-step h4{margin:0 0 6px;font:900 18px/1.35 var(--round)}
.pn-step p{margin:0;font:500 14.5px/1.7 var(--round)}

.pn-nav{display:flex;align-items:center;justify-content:center;gap:12px;margin:2px 0 4px}
.pn-arrow{width:40px;height:40px;border-radius:50%;background:#fff;border:3px solid var(--brown);box-shadow:0 3px 0 var(--brown);font:900 22px/1 var(--num);padding-bottom:2px;
  transition:transform .08s,box-shadow .08s,opacity .2s}
.pn-arrow:active{transform:translateY(3px);box-shadow:0 0 0 var(--brown)}
.pn-arrow[disabled]{opacity:.3;pointer-events:none}
.pn-dots{display:flex;gap:7px}
.pn-dots button{width:12px;height:12px;border-radius:99px;background:#e7d6c3;border:2px solid var(--brown);transition:width .3s,background .3s;position:relative}
.pn-dots button::before{content:"";position:absolute;inset:-14px -6px}
.pn-dots button.on{width:28px;background:var(--red)}
.pn-dots button.seen:not(.on){background:var(--sun)}

.pn-read{display:grid;justify-items:center;gap:6px;margin:10px 0 2px;min-height:0}
.pn-read .sb-btn{min-width:200px;animation:pnRise .45s cubic-bezier(.34,1.56,.64,1)}
@keyframes pnRise{from{opacity:0;transform:translateY(14px) scale(.9)}}
.pn-read-hint{font:700 12.5px var(--round);color:var(--brown-3)}
.pn-read-done{display:inline-flex;align-items:center;gap:6px;font:900 14px var(--round);color:var(--mint-d);background:#e3f6e9;border:2px solid var(--mint-d);border-radius:99px;padding:6px 14px}

.pn-acts{display:grid;gap:10px}
.pn-act{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#fff;border:3px solid var(--brown);border-radius:20px;padding:10px 12px;box-shadow:0 4px 0 var(--brown);
  transition:transform .08s,box-shadow .08s;min-height:72px}
.pn-act:active{transform:translateY(3px);box-shadow:0 1px 0 var(--brown)}
.pn-act-ic{width:50px;height:50px;flex:none;border-radius:15px;border:2.5px solid var(--brown);display:grid;place-items:center;font-size:26px}
.pn-act.g .pn-act-ic{background:#ffe1d9}.pn-act.q .pn-act-ic{background:#fff0c2}.pn-act.t .pn-act-ic{background:#d9f1fa}
.pn-act-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.pn-act-t b{font:900 16px/1.3 var(--round)}
.pn-act-t small{font:600 12.5px/1.45 var(--round);color:var(--brown-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pn-act-s{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px;font:900 12px var(--num)}
.pn-stars{font-size:15px;letter-spacing:1px;color:#e6d6c4;-webkit-text-stroke:1.2px var(--brown)}
.pn-stars .on{color:var(--sun)}
.pn-badge{border-radius:99px;padding:3px 9px;border:2px solid var(--brown);background:var(--cream-2);white-space:nowrap;font:900 11.5px var(--round)}
.pn-badge.ok{background:var(--mint);color:#fff}
.pn-badge.go{background:var(--red);color:#fff}
.pn-badge.wip{background:#eee;color:var(--brown-2);border-style:dashed}

.pn-facts{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.pn-facts li{display:flex;gap:9px;align-items:flex-start;font:600 14px/1.65 var(--round)}
.pn-facts li::before{content:"🐾";flex:none;width:26px;height:26px;border-radius:50%;background:var(--cream-2);border:2px solid var(--brown);display:grid;place-items:center;font-size:12px;margin-top:1px}
.pn-fits{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.pn-fit{border-radius:16px;padding:10px 12px;font:600 13px/1.6 var(--round);border:2.5px solid var(--brown)}
.pn-fit h4{margin:0 0 4px;font:900 14.5px var(--round)}
.pn-fit.yes{background:#e3f6e9}
.pn-fit.no{background:#ffe6df;border-style:dashed}
@media (max-width:359px){.pn-hero{grid-template-columns:92px 1fr}.pn-art{width:92px;height:92px}.pn-name{font-size:25px}.pn-fits{grid-template-columns:1fr}.pn-m{font-size:10px}}
`;

  let cur = null; // { id, root, parts }

  function buildPart(id) {
    const n = MS.filter(([k]) => msDone(id, k)).length;
    return h('div', { class: 'sb-card pn-build' },
      h('div', { class: 'pn-build-h' }, '🏗️ 島嶼建設',
        h('span', { class: 'lv' + (n === 4 ? ' full' : '') }, n === 4 ? '完全建設 ✓' : `Lv ${n} / 4`)),
      h('div', { class: 'pn-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 4, 'aria-valuenow': n }, h('i', { style: { width: (n / 4) * 100 + '%' } })),
      h('div', { class: 'pn-ms' }, MS.map(([k, ic, label]) =>
        h('div', { class: 'pn-m' + (msDone(id, k) ? ' on' : ''), 'aria-label': label + (msDone(id, k) ? '・已完成' : '・未完成') },
          h('span', { class: 'ic' }, ic), label))));
  }

  function stars(n) { return h('span', { class: 'pn-stars', 'aria-label': `最佳 ${n} 星` }, [1, 2, 3].map((i) => h('span', { class: i <= n ? 'on' : '' }, '★'))); }

  function actsPart(id, d) {
    const s = SB.island(id);
    const gid = d.game || id, g = SB.games && SB.games[gid];
    const hasLearn = (fn) => SB.learn && typeof SB.learn[fn] === 'function';
    const game = h('button', { class: 'pn-act g', onclick: () => { SB.closeSheet(); SB.startGame(gid); } },
      h('span', { class: 'pn-act-ic' }, '🎮'),
      h('span', { class: 'pn-act-t' }, h('b', null, g ? g.title : '小遊戲'),
        h('small', null, g ? [g.subtitle, g.minutes ? `約 ${g.minutes} 分鐘` : ''].filter(Boolean).join('・') : '遊戲建造中，敬請期待')),
      h('span', { class: 'pn-act-s' },
        !g ? h('span', { class: 'pn-badge wip' }, '🚧 建造中')
          : s.game > 0 ? [h('span', { class: 'pn-badge ok' }, '✓ 通關'), stars(s.game)]
          : h('span', { class: 'pn-badge go' }, '開始玩 ›')));
    const qOk = s.quiz >= 70;
    const quiz = h('button', { class: 'pn-act q', onclick: () => (hasLearn('startQuiz') ? SB.learn.startQuiz(id) : SB.toast('小測驗準備中', '🚧')) },
      h('span', { class: 'pn-act-ic' }, '📝'),
      h('span', { class: 'pn-act-t' }, h('b', null, '小測驗'), h('small', null, '依你的程度出題・70% 過關')),
      h('span', { class: 'pn-act-s' },
        qOk ? h('span', { class: 'pn-badge ok' }, '✓ 過關') : h('span', { class: 'pn-badge go' }, s.quiz ? '再挑戰 ›' : '去挑戰 ›'),
        s.quiz ? h('span', null, `最佳 ${s.quiz}%`) : null));
    const task = d.task || {};
    const tsk = h('button', { class: 'pn-act t', onclick: () => (hasLearn('startTask') ? SB.learn.startTask(id) : SB.toast('e財寶 任務準備中', '🚧')) },
      h('span', { class: 'pn-act-ic' }, '📱'),
      h('span', { class: 'pn-act-t' }, h('b', null, 'e財寶 任務'), h('small', null, task.title || '模擬 e財寶 操作')),
      h('span', { class: 'pn-act-s' }, s.task ? h('span', { class: 'pn-badge ok' }, '✓ 完成') : h('span', { class: 'pn-badge go' }, '去練習 ›')));
    return h('div', { class: 'pn-acts' }, game, quiz, tsk);
  }

  function readPart(id, d, reached) {
    const box = h('div', { class: 'pn-read' });
    if (SB.island(id).read) box.append(h('span', { class: 'pn-read-done' }, '✅ 已讀完圖解・建設完成一格'));
    else if (reached) {
      box.append(h('button', { class: 'sb-btn mint', onclick: () => {
        if (SB.island(id).read) return;
        SB.markMilestone(id, 'read');
        if (d.dim) SB.addSkill(d.dim, 5);
        SB.confetti && SB.confetti();
        SB.say && SB.say('太棒了！看懂圖解，島上蓋好第一棟建築囉！', 'cheer', 3200);
      } }, '我看懂了！ 👍'));
    } else box.append(h('span', { class: 'pn-read-hint' }, '看完 4 張圖解卡，就能幫小島建設喔 →'));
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

  function render(id) {
    const d = SB.islandData(id) || { id, name: id, steps: [], facts: [] };
    const color = d.color || '#5cc58a';
    const route = SB.state.route || [];
    const ri = route.indexOf(id);
    const root = h('div', { class: 'pn', style: `--pn-c:${color};--pn-t:${rgba(color, 0.28)}` });
    const parts = {};

    root.append(h('header', { class: 'pn-hero' },
      SB.img(d.img || 'island-' + id, d.name, 'pn-art'),
      h('div', null,
        h('div', { class: 'pn-chips' },
          d.service ? h('span', { class: 'sb-chip' }, d.service) : null,
          ri >= 0 ? h('span', { class: 'sb-chip pn-route' }, `🧭 航線第 ${ri + 1} 站`) : null),
        h('h2', { class: 'pn-name' }, d.name || id),
        d.tagline ? h('p', { class: 'pn-tagline' }, d.tagline) : null)));

    parts.build = buildPart(id);
    root.append(parts.build);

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

    // actions
    root.append(h('div', { class: 'pn-sec' }, '開始建設', h('small', null, '完成 4 項 → 島嶼完全建設')));
    parts.acts = actsPart(id, d);
    root.append(parts.acts);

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
    const nb = buildPart(id); parts.build.replaceWith(nb); parts.build = nb;
    const na = actsPart(id, d); parts.acts.replaceWith(na); parts.acts = na;
    const nr = readPart(id, d, cur.isReached()); parts.read.replaceWith(nr); parts.read = nr;
  }

  SB.panel = {
    open(id) {
      if (!id || id === 'home') return;
      SB.css('pn', CSS);
      const body = SB.sheetBody && SB.sheetBody();
      if (cur && cur.id === id && body && body.contains(cur.root)) return; // already showing
      const r = render(id);
      const me = { id, root: r.root, parts: r.parts, d: r.d, isReached: r.isReached };
      SB.openSheet(r.root, { onClose: () => { if (cur === me) cur = null; } });
      cur = me;
      if (body !== SB.sheetBody()) { const b = SB.sheetBody(); if (b) b.scrollTop = 0; }
    },
    current: () => (cur ? cur.id : null),
  };
  SB.on && SB.on('progress', rerender);
  SB.on && SB.on('reset', () => { if (cur) SB.closeSheet(); });
})();
