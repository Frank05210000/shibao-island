/* 柴寶島 AI 示範：手指游標一步一步點給你看（使用者端 app.html → 銀行端 ai.html）
 *
 * 只模擬「人去點」：移動手指、亮紅框、顯示旁白，再對畫面上的按鈕呼叫 click()。
 * 不直接寫 SB.state；狀態一律由原本的按鈕流程寫入。
 *
 * 進入方式：
 *   - 頁面上任何 [data-sbd-start] 按鈕
 *   - 網址加 ?demo=1 → 先跳出開始卡片（給評審的連結或 QR Code 用）
 *   - ?demo=run（使用者端，重置後自動開始）、?demo=cont（銀行端，接續使用者端）
 *   - 沒帶 ?demo 時，打開網站 3 秒後自動跳出開始卡片（同一個分頁只問一次）
 *   - 只有在這張自動詢問卡選了使用者端，播完才倒數 6 秒接著播銀行端；其他入口播完都等使用者選
 */
(function () {
  'use strict';

  const SS = window.sessionStorage;
  const SPEED_KEY = 'sbd-speed';
  const ASKED_KEY = 'sbd-asked'; // 本分頁已自動問過要不要 AI 示範
  const CHAIN_KEY = 'sbd-chain'; // 從自動詢問卡開始的使用者端示範：播完倒數接銀行端
  const CHAIN_SECS = 6;
  const PAGE = document.getElementById('phone') ? 'app' : (document.getElementById('ops-main') ? 'bank' : null);
  if (!PAGE) return;

  class Stop extends Error {}
  class Lost extends Error {}

  const st = { running: false, paused: false, stopped: false, speed: Number(SS.getItem(SPEED_KEY)) || 1.5 /* 預設 1.5× */, n: 0, total: 0 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const val = (v) => (typeof v === 'function' ? v() : v);

  /* ================= 樣式 ================= */
  const CSS = `
.sbd-layer { font-family: 'Noto Sans TC', -apple-system, 'PingFang TC', 'Microsoft JhengHei', sans-serif; }
.sbd-layer[hidden] { display: none !important; }
.sbd-lock { position: fixed; inset: 0; z-index: 2147482000; background: transparent; cursor: not-allowed; }
.sbd-ring { position: fixed; z-index: 2147482100; pointer-events: none; border-radius: 12px; outline: 2.5px solid #ff3b3b; outline-offset: 2px;
  animation: sbdGlow 1.3s ease-in-out infinite; transition: left .25s, top .25s, width .25s, height .25s, opacity .2s; opacity: 0; }
.sbd-ring.on { opacity: 1; }
@keyframes sbdGlow { 0%,100% { box-shadow: 0 0 10px 2px rgba(255,40,40,.45), inset 0 0 12px rgba(255,45,45,.18); } 50% { box-shadow: 0 0 26px 8px rgba(255,40,40,.75), inset 0 0 22px rgba(255,45,45,.3); } }
.sbd-hand { position: fixed; left: 0; top: 0; z-index: 2147482300; width: 46px; height: 58px; pointer-events: none; opacity: 0;
  transition: transform var(--sbd-move, .5s) cubic-bezier(.3,.75,.25,1), opacity .25s; will-change: transform; filter: drop-shadow(0 3px 5px rgba(0,0,0,.28)); }
.sbd-hand.on { opacity: 1; }
.sbd-hand.snap { transition: opacity .25s; }
.sbd-hand svg { width: 100%; height: 100%; display: block; transform-origin: 38% 8%; transition: transform .14s ease; overflow: visible; }
.sbd-hand.press svg { transform: scale(.86) translateY(2px); }
.sbd-tap { position: fixed; z-index: 2147482200; width: 0; height: 0; pointer-events: none; }
.sbd-tap i { position: absolute; left: -22px; top: -22px; width: 44px; height: 44px; border-radius: 50%; border: 3px solid #ff3b3b; animation: sbdRipple .65s ease-out forwards; }
.sbd-tap i + i { animation-delay: .12s; border-width: 2px; }
.sbd-tap b { position: absolute; left: -1.5px; top: 0; width: 3px; height: 11px; border-radius: 2px; background: #ff3b3b; transform-origin: 50% 0;
  transform: rotate(var(--a)) translateY(15px); animation: sbdRay .5s ease-out forwards; }
@keyframes sbdRipple { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.5); opacity: 0; } }
@keyframes sbdRay { from { opacity: 1; transform: rotate(var(--a)) translateY(13px) scaleY(.4); } 60% { opacity: 1; } to { opacity: 0; transform: rotate(var(--a)) translateY(24px) scaleY(1); } }

.sbd-bar { position: fixed; z-index: 2147482400; left: 50%; transform: translateX(-50%); bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  background: rgba(29, 17, 18, .94); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); color: #fff;
  border: 1px solid rgba(255, 77, 79, .55); border-radius: 999px; padding: 5px 5px 5px 14px; overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,.28), 0 0 18px rgba(255,59,59,.22); transition: top .3s, bottom .3s; }
.sbd-bar.at-top { bottom: auto; top: calc(10px + env(safe-area-inset-top, 0px)); }
.sbd-row { display: flex; align-items: center; gap: 6px; }
.sbd-rec { width: 9px; height: 9px; border-radius: 50%; background: #ff3b3b; animation: sbdRec 1s infinite; flex: none; }
.sbd-bar.paused .sbd-rec { animation: none; background: #8a6b6c; }
@keyframes sbdRec { 50% { opacity: .25; } }
.sbd-name { font-size: 14px; font-weight: 700; white-space: nowrap; margin-right: 4px; letter-spacing: .02em; }
.sbd-bar button { flex: none; height: 44px; min-width: 44px; padding: 0; border: 0; border-radius: 999px; background: rgba(255,255,255,.1); color: #fff;
  display: inline-grid; place-items: center; cursor: pointer; font: 700 14px/1 'Noto Sans TC', -apple-system, sans-serif; -webkit-tap-highlight-color: transparent; transition: background .15s, transform .1s; }
.sbd-bar button:hover { background: rgba(255,255,255,.18); }
.sbd-bar button:active { transform: scale(.94); }
.sbd-bar button:focus-visible { outline: 2px solid #ffd34d; outline-offset: 2px; }
.sbd-bar button svg { width: 18px; height: 18px; display: block; }
.sbd-bar .sbd-spd { min-width: 52px; padding: 0 12px; font-variant-numeric: tabular-nums; }
.sbd-bar .sbd-stop { background: #ff3b3b; }
.sbd-bar .sbd-stop:hover { background: #ff5555; }
.sbd-bar .sbd-stop.nudge { animation: sbdNudge .5s; box-shadow: 0 0 0 4px rgba(255,211,77,.6); }
.sbd-prog { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(255,255,255,.08); }
.sbd-prog i { display: block; height: 100%; width: 0; background: #ff3b3b; transition: width .4s; }
@keyframes sbdNudge { 25% { transform: translateX(-3px); } 50% { transform: translateX(3px); } 75% { transform: translateX(-2px); } }

/* 旁白泡泡：貼在要點的地方旁邊，眼睛不用離開手指 */
.sbd-tip { position: fixed; left: 0; top: 0; z-index: 2147482250; max-width: 280px; pointer-events: none;
  background: #1d1112; color: #fff; border: 1.5px solid #ff4d4f; border-radius: 14px; padding: 8px 13px;
  font-size: 15.5px; line-height: 1.45; font-weight: 600; letter-spacing: .01em;
  box-shadow: 0 8px 24px rgba(0,0,0,.28), 0 0 14px rgba(255,59,59,.35); opacity: 0; transition: opacity .18s; }
.sbd-tip.on { opacity: 1; }
.sbd-tip b { color: #ffd34d; font-weight: 800; }
.sbd-tip-a { position: absolute; left: var(--ax, 50%); width: 12px; height: 12px; margin-left: -6px; background: #1d1112; transform: rotate(45deg); }
.sbd-tip.above .sbd-tip-a { bottom: -7px; border-right: 1.5px solid #ff4d4f; border-bottom: 1.5px solid #ff4d4f; }
.sbd-tip.below .sbd-tip-a { top: -7px; border-left: 1.5px solid #ff4d4f; border-top: 1.5px solid #ff4d4f; }
.sbd-tip.free .sbd-tip-a { display: none; }

.sbd-mask { position: fixed; inset: 0; z-index: 2147482500; background: rgba(12, 8, 9, .55); display: grid; place-items: center; padding: 16px; }
.sbd-card { width: min(440px, 100%); background: #fff; color: #1f2329; border-radius: 22px; padding: 24px 22px 20px; box-shadow: 0 24px 60px rgba(0,0,0,.35); text-align: center; }
.sbd-card .sbd-ic { width: 64px; height: 64px; margin: 0 auto 8px; display: grid; place-items: center; border-radius: 50%; background: #fff1f0; }
.sbd-card .sbd-ic svg { width: 34px; height: 42px; }
.sbd-card h2 { margin: 0 0 18px; font-size: 21px; line-height: 1.35; }
.sbd-card p { margin: 0 0 12px; font-size: 14px; line-height: 1.65; color: #4b5260; }
.sbd-card .sbd-btns { display: grid; gap: 8px; }
.sbd-card button { font: inherit; border: 0; border-radius: 999px; min-height: 48px; padding: 12px 16px; font-size: 15px; font-weight: 700; cursor: pointer; }
.sbd-card .pri { background: #e03a3a; color: #fff; box-shadow: 0 6px 16px rgba(224,58,58,.3); }
.sbd-card .bank { background: #1f2a3a; color: #fff; box-shadow: 0 6px 16px rgba(31,42,58,.25); }
.sbd-card .sec { background: #f1f2f5; color: #343a46; }
.sbd-fab { position: fixed; z-index: 2147481000; right: max(12px, env(safe-area-inset-right, 0px)); bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; padding: 9px 14px 9px 10px; font: 700 13px/1 'Noto Sans TC', sans-serif;
  background: #e03a3a; color: #fff; box-shadow: 0 8px 22px rgba(224,58,58,.38); cursor: pointer; }
.sbd-fab svg { width: 20px; height: 25px; }
body.sbd-running .sbd-fab { display: none; }
.sbd-bar .sbd-snd.blocked { background: #ffd34d; color: #1d1112; animation: sbdGlow 1.3s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .sbd-ring, .sbd-rec { animation: none; } .sbd-hand { transition-duration: .01s; } }
`;

  /* 手指圖示：白底黑框，食指指尖是點擊位置 */
  const HAND_SVG = '<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M18 48V11a6 6 0 0 1 12 0v20a5.5 5.5 0 0 1 11 0v3a5 5 0 0 1 10 0v3a4.5 4.5 0 0 1 9 0v18c0 12-8 21-20 21h-7c-7 0-12-4-16-10L7 52a4.6 4.6 0 0 1 7-6z" fill="#fff" stroke="#16181d" stroke-width="3.6" stroke-linejoin="round"/><path d="M30 31v11M41 34v9M51 37v8" fill="none" stroke="#16181d" stroke-width="3" stroke-linecap="round"/></svg>';
  const HOT = { x: 24 / 64, y: 4 / 80 }; // 指尖在圖示裡的位置
  const SPEEDS = [1, 1.5, 2]; // 點一下換下一檔，2× 之後回到 1×
  const ICON = {
    pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="3.5" width="3.8" height="13" rx="1.2" fill="currentColor"/><rect x="11.7" y="3.5" width="3.8" height="13" rx="1.2" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.8v12.4a1 1 0 0 0 1.5.86l10-6.2a1 1 0 0 0 0-1.72l-10-6.2A1 1 0 0 0 6 3.8z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15 4.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor"/><path d="M13 7.5l5 5M18 7.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    stop: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  };

  /* ================= 介面 ================= */
  let ui = null;
  function buildUI() {
    if (ui) return ui;
    const style = document.createElement('style');
    style.id = 'sbd-css';
    style.textContent = CSS;
    document.head.append(style);
    const el = (cls, html) => { const d = document.createElement('div'); d.className = 'sbd-layer ' + cls; if (html) d.innerHTML = html; return d; };
    const lock = el('sbd-lock');
    const ring = el('sbd-ring');
    const hand = el('sbd-hand', HAND_SVG);
    const bar = el('sbd-bar',
      '<div class="sbd-row"><span class="sbd-rec" aria-hidden="true"></span><b class="sbd-name">AI 示範</b>' +
      '<button type="button" class="sbd-spd" data-act="speed"></button>' +
      '<button type="button" class="sbd-snd" data-act="sound" hidden></button>' +
      '<button type="button" data-act="pause"></button>' +
      '<button type="button" class="sbd-stop" data-act="stop" aria-label="停止示範" title="停止示範">' + ICON.stop + '</button></div>' +
      '<div class="sbd-prog" aria-hidden="true"><i></i></div>');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'AI 示範控制');
    const tip = el('sbd-tip', '<span class="sbd-tip-t"></span><i class="sbd-tip-a"></i>');
    tip.setAttribute('role', 'status');
    tip.setAttribute('aria-live', 'polite');
    [lock, ring, hand, tip, bar].forEach((n) => { n.hidden = true; document.body.append(n); });
    ui = { lock, ring, hand, bar, tip, tipText: tip.querySelector('.sbd-tip-t'), prog: bar.querySelector('.sbd-prog i'), pos: null, target: null, tipOn: false };

    bar.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'speed') {
        st.speed = SPEEDS[(SPEEDS.indexOf(st.speed) + 1) % SPEEDS.length] || 1;
        SS.setItem(SPEED_KEY, String(st.speed));
        syncBar();
      }
      if (a.dataset.act === 'pause') { st.paused = !st.paused; syncBar(); }
      if (a.dataset.act === 'sound') {
        narr.mute = narr.blocked ? false : !narr.mute;
        narr.blocked = false;
        if (narr.mute) hush(); else if (narr.last) speak(narr.last);
        syncBar();
      }
      if (a.dataset.act === 'stop') stop();
    });
    const block = (e) => {
      if (!st.running) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === 'pointerdown') nudge();
    };
    ['pointerdown', 'click', 'wheel', 'touchmove'].forEach((t) => lock.addEventListener(t, block, { passive: false }));
    document.addEventListener('keydown', (e) => {
      if (!st.running) return;
      if (e.key === 'Escape') { e.preventDefault(); stop(); return; }
      const inBar = !!e.target.closest('.sbd-bar');
      if (e.key === ' ' && !inBar && !e.target.closest('input, textarea, select')) { e.preventDefault(); st.paused = !st.paused; syncBar(); return; }
      // Tab 讓鍵盤使用者能移到控制條；瀏覽器快捷鍵（重新整理、開發者工具）照常
      if (inBar || e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey || /^F\d+$/.test(e.key)) return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    window.addEventListener('resize', () => { dockBar(); trackRing(); placeTip(); });
    return ui;
  }

  function syncBar() {
    if (!ui) return;
    const spd = ui.bar.querySelector('[data-act="speed"]');
    spd.textContent = st.speed + '×';
    spd.setAttribute('aria-label', '播放速度 ' + st.speed + ' 倍，點一下切換');
    spd.title = '切換速度';
    const pb = ui.bar.querySelector('[data-act="pause"]');
    pb.innerHTML = st.paused ? ICON.play : ICON.pause;
    pb.setAttribute('aria-label', st.paused ? '繼續' : '暫停');
    pb.title = st.paused ? '繼續' : '暫停';
    ui.bar.classList.toggle('paused', st.paused);
    const snd = ui.bar.querySelector('[data-act="sound"]');
    snd.hidden = !narr.map;
    snd.innerHTML = narr.mute || narr.blocked ? ICON.mute : ICON.sound;
    snd.classList.toggle('blocked', !!narr.blocked);
    snd.setAttribute('aria-label', narr.blocked ? '瀏覽器擋住聲音，點一下開啟配音' : (narr.mute ? '開啟配音' : '關閉配音'));
    snd.title = narr.blocked ? '點一下開啟聲音' : (narr.mute ? '開啟配音' : '關閉配音');
    if (narr.el && narr.playing) {
      narr.el.playbackRate = narr.el.defaultPlaybackRate = st.speed;
      if (st.paused) { narr.el.pause(); narr.until = Infinity; }
      else if (narr.el.paused) { narr.el.play().catch(() => {}); narr.until = performance.now() + (narr.el.duration - narr.el.currentTime || 3) * 1000 / st.speed + 1500; }
    }
    ui.prog.style.width = st.total ? Math.round((st.n / st.total) * 100) + '%' : '0';
  }
  /* 旁白用 *重點* 標出黃色關鍵字 */
  const plain = (t) => (t || '').replace(/\*/g, '');
  const fmt = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\*(.+?)\*/g, '<b>$1</b>');

  /* 顯示旁白泡泡。el 是要說明的元素、p 是手指要去的點；沒有 el 就放在畫面中間 */
  function caption(text, el, p) {
    if (!ui) return;
    ui.tipTarget = el || null;
    ui.tipAt = p || null;
    if (!text) { hideTip(); return; }
    speak(text);
    if (p) flipBar(p.y);
    ui.tipText.innerHTML = fmt(text);
    ui.tip.hidden = false;
    ui.tip.classList.remove('on');
    ui.tipOn = true;
    placeTip();
    void ui.tip.offsetWidth;
    ui.tip.classList.add('on');
  }
  function hideTip() { if (!ui) return; ui.tipOn = false; ui.tip.classList.remove('on'); }
  /* 示範中點畫面：停止鍵抖一下，告訴你從這裡結束 */
  function nudge() {
    const b = ui.bar.querySelector('.sbd-stop');
    b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge');
    setTimeout(() => b.classList.remove('nudge'), 1200);
  }

  /* 泡泡的活動範圍：使用者端是手機螢幕，其他是整個視窗；扣掉控制條 */
  function tipBounds(el) {
    let b = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const stage = PAGE === 'app' && document.getElementById('stage');
    if (stage) {
      const s = stage.getBoundingClientRect();
      const r = el ? el.getBoundingClientRect() : null;
      const cx = r ? r.left + r.width / 2 : s.left + s.width / 2;
      const cy = r ? r.top + r.height / 2 : s.top + s.height / 2;
      if (cx >= s.left && cx <= s.right && cy >= s.top && cy <= s.bottom) b = { left: s.left, top: s.top, right: s.right, bottom: s.bottom };
    }
    if (!ui.bar.hidden && !ui.bar.classList.contains('dock')) {
      const br = ui.bar.getBoundingClientRect();
      if (ui.bar.classList.contains('at-top')) b.top = Math.max(b.top, br.bottom + 6);
      else b.bottom = Math.min(b.bottom, br.top - 6);
    }
    return b;
  }
  /* 優先放在目標上方（手指從右下伸進來，上方不會被手擋住）；放不下就放手指下方；都不行就放在另一半 */
  function placeTip() {
    if (!ui || !ui.tipOn) return;
    const t = ui.tip, el = ui.tipTarget;
    if (el && !el.isConnected) { hideTip(); return; }
    const B = tipBounds(el), m = 8;
    t.style.maxWidth = Math.min(300, B.right - B.left - m * 2) + 'px';
    const w = t.offsetWidth, h = t.offsetHeight;
    let x, y, side;
    if (!el) {
      // 沒有目標時放在中間，但避開手指停留的那一半
      const hy = ui.pos && ui.hand.classList.contains('on') ? ui.pos.y : null;
      const mid = (B.top + B.bottom) / 2;
      const at = hy == null ? 0.4 : (hy > mid - 60 ? 0.28 : 0.72);
      x = (B.left + B.right - w) / 2;
      y = B.top + (B.bottom - B.top) * at - h / 2;
      side = 'free';
    } else {
      const r = el.getBoundingClientRect();
      const ax = ui.tipAt ? ui.tipAt.x : r.left + r.width / 2;
      const ay = ui.tipAt ? ui.tipAt.y : r.top + r.height / 2;
      const top = Math.max(r.top, B.top);
      const under = Math.max(Math.min(r.bottom, ay + 20), ay + 58) + 12;
      if (top - h - 14 >= B.top + m) { y = top - h - 14; side = 'above'; }
      else if (under + h <= B.bottom - m) { y = under; side = 'below'; }
      else { y = ay > (B.top + B.bottom) / 2 ? B.top + m : B.bottom - m - h; side = 'free'; }
      x = clamp(ax - w / 2, B.left + m, B.right - m - w);
      t.style.setProperty('--ax', clamp(ax - x, 16, w - 16) + 'px');
    }
    t.classList.remove('above', 'below', 'free');
    t.classList.add(side);
    t.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }

  /* 桌機版左邊有產品介紹欄，就把旁白條放在那一欄底部，不擋手機畫面 */
  function dockBar() {
    if (!ui) return;
    const pitch = document.getElementById('pitch');
    const r = pitch && pitch.getBoundingClientRect();
    if (r && r.width > 260 && getComputedStyle(pitch).display !== 'none') {
      ui.bar.classList.add('dock');
      ui.bar.classList.remove('at-top'); // 從手機寬度拉大時，清掉之前「移到上面」的狀態
      ui.bar.style.left = Math.round(r.left + r.width / 2) + 'px';
    } else {
      ui.bar.classList.remove('dock');
      ui.bar.style.left = '';
    }
  }
  /* 沒有固定位置時：手指在下半部就把旁白條移到上面，避免擋住要點的地方 */
  function flipBar(y) {
    if (!ui || ui.bar.classList.contains('dock')) return;
    ui.bar.classList.toggle('at-top', y > innerHeight * 0.55);
  }

  /* ================= 時間控制 ================= */
  async function gate() {
    while (st.paused && !st.stopped) await sleep(120);
    if (st.stopped) throw new Stop();
  }
  async function wait(ms) {
    let left = ms / st.speed;
    while (left > 0) { await gate(); const d = Math.min(left, 90); await sleep(d); left -= d; }
    await gate();
  }
  // 評審版腳本步驟少，字幕多停一下：2× 時每句約 0.8–1.8 秒，看得完
  const readTime = (t) => clamp(plain(t).length * 170, 1600, 3600);

  /* ================= 配音 ================= */
  /* 字幕就是配音稿：tools/tts_build.py 先把每句字幕合成到 assets/narr/<聲音>/，這裡用字幕原文查表播放。
   * 預設曉臻；網址加 ?voice=off 關掉（其他聲音要先用工具做出音檔）。沒有音檔的句子只顯示字幕。 */
  const VOICE_KEY = 'sbd-voice';
  const voiceQ = new URLSearchParams(location.search).get('voice');
  if (voiceQ) SS.setItem(VOICE_KEY, voiceQ);
  const VOICE = SS.getItem(VOICE_KEY) || 'hsiaochen';
  const MUTE_KEY = 'sbd-mute';
  // 配音預設開啟；靜音只到這次重新整理為止，不會留到下次
  SS.removeItem(MUTE_KEY);
  const narr = { map: null, el: null, playing: false, until: 0, last: null, mute: false, blocked: false, ready: {} };
  const narrDir = 'assets/narr/' + VOICE + '/';
  if (VOICE !== 'off') {
    fetch(narrDir + 'manifest.json').then((r) => (r.ok ? r.json() : null)).then((m) => { narr.map = m; if (ui) syncBar(); if (m) preload(m); }).catch(() => {});
  }
  /* 打開網站就把全部配音先下載到記憶體（約 700 KB），示範時網路卡住也照樣有聲音 */
  function preload(m) {
    const files = [...new Set(Object.values(m).map((v) => v.f))];
    const one = async () => {
      for (let f; (f = files.shift()); ) {
        try {
          const r = await fetch(narrDir + f);
          if (r.ok) narr.ready[f] = URL.createObjectURL(await r.blob());
        } catch (e) { /* 這句沒載到，播放時再直接抓檔案 */ }
      }
    };
    const go = () => { for (let i = 0; i < 4; i++) one(); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }
  /* 全程只用同一個播放器換音檔：每句開新播放器時，偶爾會卡在 0 秒不出聲 */
  function player() {
    if (narr.el) return narr.el;
    const a = new Audio();
    a.preload = 'auto';
    a.addEventListener('ended', () => { narr.playing = false; });
    a.addEventListener('error', () => { narr.playing = false; });
    narr.el = a;
    return a;
  }
  function speak(text) {
    hush();
    narr.last = text;
    const hit = text && narr.map && narr.map[text];
    if (!hit || narr.mute || narr.blocked) return;
    const a = player();
    a.src = narr.ready[hit.f] || narrDir + hit.f;
    a.defaultPlaybackRate = st.speed; // 換音檔會把速度重設成 defaultPlaybackRate
    a.playbackRate = st.speed;
    narr.moved = performance.now(); narr.pos = 0; narr.retry = 0; narr.ms = hit.ms;
    narr.playing = true;
    narr.until = performance.now() + hit.ms / st.speed + 1500; // 萬一卡住，最多等這麼久就往下走
    // 重新載入頁面後還沒點過畫面，瀏覽器可能擋自動播放：喇叭鍵變黃，點一下就有聲音，示範照常跑
    a.play().catch((e) => {
      narr.playing = false;
      if (e && e.name === 'NotAllowedError') { narr.blocked = true; syncBar(); }
    });
  }
  function hush() { narr.playing = false; if (narr.el) narr.el.pause(); }
  /* Chrome 偶爾換了音檔卻沒開始播（進度停在原地、沒聲音）：播放中 0.6 秒沒前進就重播這句 */
  setInterval(() => {
    const a = narr.el;
    if (!a || !narr.playing || st.paused || a.ended) return;
    const now = performance.now();
    if (a.currentTime !== narr.pos) { narr.pos = a.currentTime; narr.moved = now; return; }
    if (now - narr.moved > 600 && narr.retry < 2) {
      narr.retry++; narr.moved = now; narr.until = now + narr.ms / st.speed + 1500;
      a.load(); a.playbackRate = st.speed; a.play().catch(() => {});
    }
  }, 100);
  /* 這句還沒講完就先等，下一步才不會把話切掉 */
  async function spoken() {
    while (narr.playing && !narr.el.ended) {
      await gate();
      if (!st.paused && performance.now() > narr.until) break;
      await sleep(60);
    }
  }

  /* ================= 找元素 ================= */
  const isOurs = (n) => n && n.closest && n.closest('.sbd-layer');
  function shown(el) {
    if (!el || !el.isConnected || el.closest('[hidden]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  }
  function hitAt(el, x, y) {
    const top = document.elementsFromPoint(clamp(x, 1, innerWidth - 2), clamp(y, 1, innerHeight - 2)).find((n) => !isOurs(n));
    return !!top && (top === el || el.contains(top) || top.contains(el));
  }
  function onTop(el) {
    const r = el.getBoundingClientRect();
    return hitAt(el, r.left + r.width / 2, r.top + Math.min(r.height / 2, 40));
  }
  /* 整個元素都看得到（沒被底部選單、固定按鈕蓋住）；太高的元素只看上半部 */
  function fullyShown(el) {
    const r = el.getBoundingClientRect();
    const bottom = r.top + Math.min(r.height, innerHeight * 0.6) - 6;
    return r.top >= 0 && bottom <= innerHeight && hitAt(el, r.left + r.width / 2, r.top + 6) && hitAt(el, r.left + r.width / 2, bottom);
  }
  /* target：CSS 選擇器、{ sel, text } 或回傳元素的函式 */
  function resolve(target) {
    if (typeof target === 'function') { const e = target(); return shown(e) ? e : null; }
    const sel = typeof target === 'string' ? target : target.sel;
    const text = typeof target === 'string' ? null : target.text;
    const list = Array.from(document.querySelectorAll(sel)).filter((e) => shown(e) && (!text || (e.innerText || e.textContent || '').includes(text)));
    return list.find(onTop) || list[0] || null;
  }
  async function find(target, max) {
    let spent = 0; // 只算沒暫停的時間，暫停再久也不會被當成找不到
    for (;;) {
      await gate();
      const e = resolve(target);
      if (e) return e;
      if ((spent += 120) > (max || 9000)) throw new Lost(typeof target === 'object' && target.sel ? target.sel + ' ' + (target.text || '') : String(target));
      await sleep(120);
    }
  }
  /* 捲到畫面中間，等動畫（滑入、捲動）停下來 */
  async function reveal(el) {
    if (el.getBoundingClientRect().top < 40 || !fullyShown(el)) {
      el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    }
    let last = '', same = 0;
    for (let i = 0; i < 30 && same < 2; i++) {
      await sleep(80);
      const b = el.getBoundingClientRect();
      const k = Math.round(b.left) + ',' + Math.round(b.top) + ',' + Math.round(b.width);
      same = k === last ? same + 1 : 0;
      last = k;
    }
  }

  /* ================= 手指、紅框、點擊效果 ================= */
  function aim(el, mode) {
    const r = el.getBoundingClientRect();
    if (mode === 'point' && r.height > 140) return { x: r.right - 34, y: r.top + 26 };
    return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 60) };
  }
  function placeHand(x, y) {
    const h = ui.hand;
    h.style.transform = 'translate(' + Math.round(x - 46 * HOT.x) + 'px,' + Math.round(y - 58 * HOT.y) + 'px)';
  }
  async function handTo(x, y) {
    const h = ui.hand;
    flipBar(y);
    if (!ui.pos) {
      h.hidden = false;
      h.classList.add('snap');
      placeHand(x + 70, y + 110);
      void h.offsetWidth;
      h.classList.remove('snap');
      h.classList.add('on');
      ui.pos = { x: x + 70, y: y + 110 };
    }
    const dist = Math.hypot(x - ui.pos.x, y - ui.pos.y);
    const ms = clamp(dist * 1.1, 260, 850) / st.speed;
    h.style.setProperty('--sbd-move', ms + 'ms');
    placeHand(x, y);
    ui.pos = { x, y };
    await wait(ms * st.speed + 60);
  }
  function ringOn(el) {
    ui.target = el;
    if (!el) { ui.ring.classList.remove('on'); return; }
    const br = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 10;
    ui.ring.style.borderRadius = Math.min(br + 4, 28) + 'px';
    ui.ring.hidden = false;
    // 從關閉狀態打開時直接出現在新位置，不要從上一個目標滑過來
    const fresh = !ui.ring.classList.contains('on');
    if (fresh) ui.ring.style.transition = 'opacity .2s';
    trackRing();
    if (fresh) { void ui.ring.offsetWidth; ui.ring.style.transition = ''; }
    ui.ring.classList.add('on');
  }
  function trackRing() {
    if (!ui || !ui.target) return;
    const el = ui.target;
    if (!el.isConnected) { ui.ring.classList.remove('on'); ui.target = null; return; }
    const r = el.getBoundingClientRect();
    const p = 3;
    Object.assign(ui.ring.style, { left: (r.left - p) + 'px', top: (r.top - p) + 'px', width: (r.width + p * 2) + 'px', height: (r.height + p * 2) + 'px' });
  }
  function loop() { trackRing(); placeTip(); if (st.running) requestAnimationFrame(loop); }

  function burst(x, y) {
    const t = document.createElement('div');
    t.className = 'sbd-layer sbd-tap';
    t.style.left = x + 'px';
    t.style.top = y + 'px';
    t.innerHTML = '<i></i><i></i>' + [-90, -45, 0, 45, 90, 135, 180, 225].map((a) => '<b style="--a:' + (a + 90) + 'deg"></b>').join('');
    document.body.append(t);
    setTimeout(() => t.remove(), 900);
  }
  async function press(x, y) {
    ui.hand.classList.add('press');
    burst(x, y);
    await wait(150);
    ui.hand.classList.remove('press');
  }

  /* ================= 動作 ================= */
  async function doPoint(target, text, mode) {
    const el = await find(target);
    await reveal(el);
    const p = aim(el, mode || 'point');
    caption(text, el, p);
    await handTo(p.x, p.y);
    ringOn(el);
    await wait(text ? readTime(text) : 900);
    return el;
  }
  async function doTap(target, text, o) {
    o = o || {};
    const el = await find(target, o.max);
    await reveal(el);
    const p = aim(el, 'tap');
    caption(text, el, p);
    await handTo(p.x, p.y);
    ringOn(el);
    await wait(text ? readTime(text) * (o.read || 0.55) : 380);
    await press(p.x, p.y);
    ringOn(null);
    if (el.matches('input:not([type=checkbox]):not([type=radio]), textarea')) el.focus({ preventScroll: true });
    else { hideTip(); el.click(); }
    await wait(o.after || 650);
    return el;
  }
  async function doType(target, value, text) {
    const el = await doTap(target, text, { after: 200 });
    el.focus({ preventScroll: true });
    el.value = '';
    for (const ch of value) {
      await wait(110 + Math.random() * 70);
      el.value += ch;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
    await wait(450);
    hideTip();
  }
  async function doSlide(target, to, text) {
    const el = await find(target);
    await reveal(el);
    const min = Number(el.min) || 0, max = Number(el.max) || 100, step = Number(el.step) || 1;
    const thumb = (v) => { const r = el.getBoundingClientRect(); return { x: r.left + 10 + ((v - min) / (max - min)) * (r.width - 20), y: r.top + r.height / 2 }; };
    let v = Number(el.value);
    let p = thumb(v);
    caption(text, el, thumb(to));
    await handTo(p.x, p.y);
    ringOn(el);
    await wait(text ? readTime(text) * 0.5 : 500);
    ui.hand.classList.add('press', 'snap');
    const n = 14;
    const from = v;
    for (let i = 1; i <= n; i++) {
      v = Math.round((from + ((to - from) * i) / n) / step) * step;
      el.value = String(v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      p = thumb(v);
      placeHand(p.x, p.y);
      ui.pos = p;
      await wait(55);
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
    ui.hand.classList.remove('press', 'snap');
    ringOn(null);
    await wait(text ? readTime(text) * 0.45 : 700);
    hideTip();
  }

  /* 腳本裡用的步驟 */
  const S = {
    ch: (name) => ({ ch: name }),
    say: (text, ms) => ({ run: async () => { ringOn(null); caption(val(text)); await wait(ms || readTime(val(text))); await spoken(); hideTip(); } }),
    point: (t, text) => ({ run: () => doPoint(t, val(text)) }),
    tap: (t, text, o) => ({ run: () => doTap(t, val(text), o) }),
    type: (t, value, text) => ({ run: () => doType(t, value, val(text)) }),
    slide: (t, to, text) => ({ run: () => doSlide(t, to, val(text)) }),
    wait: (ms) => ({ run: () => wait(ms) }),
    until: (fn, max) => ({ run: async () => { let spent = 0; while (!fn() && spent < (max || 8000)) { await wait(150); spent += 150; } } }),
    exec: (fn) => ({ run: async () => { await fn(); } }),
    /* 可略過的步驟：元素不在就跳過 */
    maybe: (t, step) => ({ run: async () => { if (resolve(t)) await step.run(); } }),
  };

  /* ================= 腳本：使用者端 ================= */
  /* 旁白原則：一句只講一件事，大約 15 字內，一眼看完；*重點* 會變黃色 */
  /* 評審版：使用者端 2× 約 60 秒、銀行端約 45 秒，只講銀行最在意的「同意、約定、發薪先存、不硬扣、銀行看得到」 */
  // 示範中途暫停太久，發薪通知會自己消失：沒點到就直接打開那次的發薪日畫面，示範不中斷
  let payRec = null;
  function openPayIfMissed() {
    if (payRec && !document.querySelector('.pd-station') && SB.paydayUI) SB.paydayUI.open(payRec);
  }
  const APP_SCRIPT = [
    S.ch('① 參加與同意'),
    S.tap('.ev-card', '入口在*精選活動*'),
    S.tap('#mr-start-btn', '參加就送 *1,000 點*'),
    S.point('.jn-cons', '行銷同意*預設不勾*'),
    S.tap('.jn-btn', '同意並參加', { read: 0.4 }),
    S.tap({ sel: '.jn-link', text: '先略過' }, '先不填問卷，把握時間看*其他重要功能*'),

    S.ch('② 約定發薪日先存'),
    S.tap('[data-mrp-tab="templates"]', null, { after: 450 }),
    S.tap('[data-select-plan="travel-japan"]', '套用「*半年存 6 萬*去日本」'),
    S.slide('#mrd-save-slider', 10000, '月存 *10,000*'),
    S.tap('#mrd-save-all-btn', '儲存計畫', { read: 0.4 }),
    S.point('.pa-dl', '金額、時機、*保留生活費*寫清楚'),
    S.tap('#pa-agree', null, { after: 250 }),
    S.tap({ sel: '.pa .hb-btn', text: '同意並驗證本人' }, null, { after: 400 }),
    S.tap('#pa-verify-btn', '*本人確認*才生效'),
    S.point('.pa-receipt', '授權編號・*有憑證*'),
    S.tap({ sel: '.pa .hb-btn', text: '好' }, null, { after: 300 }),

    S.ch('③ 發薪日先存'),
    S.exec(() => { payRec = SB.paydayUI ? SB.paydayUI.simulate() : null; }),
    S.maybe('.sb-notif', S.tap('.sb-notif', '薪水入帳・通知*不露金額*')),
    S.exec(openPayIfMissed),
    S.wait(600),
    S.point('.pd-branch.goal', '還沒花，就*先存 10,000*'),
    S.point('.pd-station', '*第 1 站*完成'),
    S.tap({ sel: '.pd-btns .hb-btn', text: '好' }, null, { after: 300 }),

    S.ch('④ 薪水變少也不硬扣'),
    S.exec(() => { payRec = SB.paydayUI ? SB.paydayUI.simulate({ salary: 30000 }) : null; }),
    S.maybe('.sb-notif', S.tap('.sb-notif', '如果下個月薪水*變少*……', { read: 0.4 })),
    S.exec(openPayIfMissed),
    S.wait(600),
    S.point('.pd-branch.goal', '先*保留生活費*，再轉剩下能存的金額'),
    S.tap('.pd-top-up', '補存差額，*這站照算*'),
    S.point('.ga-acts', '暫停、轉回、終止・*客戶決定*'),

    S.ch('⑤ 遊戲學習'),
    S.maybe('.sb-sheet-grab', S.tap('.sb-sheet-grab', null, { after: 350 })),
    S.maybe('#mrp-close-btn', S.tap('#mrp-close-btn', null, { after: 400 })),
    S.maybe('#mr-start-btn', S.tap('#mr-start-btn', null, { after: 500 })),
    S.tap({ sel: '#hub-wrap .hb-tile', text: '學習地圖' }, '根據使用者選擇的*出國旅行存錢計畫*，安排學習地圖'),
    S.tap('.qp-tap-hint', '來玩*學習補給站*，學習知識', { read: 0.4, after: 400 }),
    S.tap('.qp-tap-hint', null, { after: 300 }),
    S.tap('.qp-tap-hint', null, { after: 300 }),
    S.tap('.qp-tap-hint', null, { after: 300 }),
    S.tap({ sel: '.qp-btn', text: '完成故事' }, null, { after: 400 }),
    S.tap({ sel: '.qp-btn', text: '前往任務' }, '練習*分配旅費預算*', { read: 0.4 }),
    S.slide(() => document.querySelectorAll('.qp-range')[0], 22000, '機票拉高'),
    S.slide(() => document.querySelectorAll('.qp-range')[1], 20000, null),
    S.slide(() => document.querySelectorAll('.qp-range')[4], 7000, '留*緊急預備金*'),
    S.tap({ sel: '.qp-btn', text: '送出' }, '剛好 *60,000*，送出'),
    S.point(() => [...document.querySelectorAll('.qp-card *')].filter((e) => (e.innerText || '').trim().startsWith('✓')).pop(), '玩完就學會*拆預算*'),
  ];

  /* ================= 腳本：銀行端 ================= */
  const BANK_SCRIPT = [
    S.ch('① 經營總覽'),
    S.tap('.ops-nav-i[data-page="overview"]', '銀行端・*全是合成資料*', { read: 0.5 }),
    S.point('#page-overview .kpi.hero', '參加者 72 小時留存*明顯較高*'),
    S.point({ sel: '#page-overview .pnl .sub', text: '萬元' }, '留在本行的*存款*，不是點數'),
    S.maybe('#page-overview .kpi-local', S.point('#page-overview .kpi-local', '客戶專戶存入的 10,000，*這裡看得到*')),

    S.ch('② 發薪日預警名單'),
    S.tap('.ops-nav-i[data-page="watchlist"]', '發薪日*跳站預警*', { read: 0.5 }),
    S.maybe('tr[data-uid="__local"]', S.tap('tr[data-uid="__local"]', '剛剛示範的跑者', { read: 0.5 })),
    S.maybe({ sel: '#drawer .dw-sec', text: '目標專戶' }, S.point({ sel: '#drawer .dw-sec', text: '目標專戶' }, '看*專戶入帳*，不靠記帳')),
    S.maybe('#drawer:not([hidden]) .dw-x', S.tap('#drawer .dw-x', null, { after: 400 })),
    S.tap('.counter[data-counter="high"]', '篩出*高風險*', { read: 0.5 }),
    S.tap('.tbl.wl tr.clickable[data-uid]:not([data-uid="__local"])', null, { after: 500 }),
    S.point({ sel: '#drawer .dw-sec', text: '風險原因' }, '列出*風險原因*'),
    S.point({ sel: '#drawer .dw-sec', text: '建議動作' }, '只用來陪跑・*不行銷、不放貸*'),
    S.tap('#drawer .dw-x', null, { after: 400 }),

    S.ch('③ 總結'),
    S.say('發薪日先存，銀行*留住存款*、客戶*守住生活費*'),
    S.wait(600),
  ];

  /* ================= 執行 ================= */
  function setRunning(on) {
    st.running = on;
    document.body.classList.toggle('sbd-running', on);
    ui.lock.hidden = !on;
    ui.bar.hidden = !on && !ui.bar.dataset.keep;
    if (on) { removeCards(); requestAnimationFrame(loop); }
    else { ui.hand.classList.remove('on', 'press', 'snap'); ringOn(null); hideTip(); hush(); ui.pos = null; }
  }

  async function run(script, name) {
    buildUI();
    if (st.running) return;
    st.stopped = false; st.paused = false; st.n = 0;
    st.total = script.filter((s) => !s.ch).length;
    dockBar();
    setRunning(true);
    syncBar();
    let ok = false;
    try {
      for (const step of script) {
        await gate();
        if (step.ch) continue; // 段落名稱只給寫腳本的人看，畫面不顯示
        await step.run();
        await spoken();
        st.n++;
        syncBar();
      }
      ok = true;
    } catch (e) {
      if (e instanceof Lost) {
        console.warn('[AI 示範] 找不到：', e.message);
        caption('示範中斷，*換你操作*');
        ui.lock.hidden = true;
        await sleep(1800);
      } else if (!(e instanceof Stop)) {
        console.error(e);
      }
    }
    setRunning(false);
    endCard(ok, name); // 跑完先問下一步，不自動跳到銀行端
  }

  function stop() { st.stopped = true; st.paused = false; }

  /* ================= 開始、結束卡片 ================= */
  function removeCards() { document.querySelectorAll('.sbd-mask').forEach((m) => m.remove()); }
  function card(html, buttons, focusAt) {
    buildUI();
    removeCards();
    const back = document.activeElement;
    const mask = document.createElement('div');
    mask.className = 'sbd-layer sbd-mask';
    mask.innerHTML = '<div class="sbd-card" role="dialog" aria-modal="true" aria-labelledby="sbd-card-h"><div class="sbd-ic">' + HAND_SVG + '</div>' + html + '<div class="sbd-btns"></div></div>';
    const box = mask.querySelector('.sbd-btns');
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.cls || 'sec';
      btn.textContent = b.label;
      btn.addEventListener('click', () => { close(); if (b.go) b.go(); });
      box.append(btn);
    });
    function close() { mask.remove(); if (back && back.focus && back.isConnected) back.focus({ preventScroll: true }); }
    mask.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      const bs = Array.from(box.querySelectorAll('button'));
      const i = bs.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); bs[bs.length - 1].focus(); }
      else if (!e.shiftKey && i === bs.length - 1) { e.preventDefault(); bs[0].focus(); }
    });
    document.body.append(mask);
    const h = mask.querySelector('h2');
    if (h) h.id = 'sbd-card-h';
    const first = box.querySelectorAll('button')[focusAt || 0];
    if (first) first.focus({ preventScroll: true, focusVisible: false }); // 鍵盤可直接按 Enter，滑鼠／觸控時不畫外框
    return mask;
  }

  /* 所有示範卡片都同一組選擇：使用者端、銀行端、我自己看；focusAt 是建議的下一步 */
  function chooser(title, focusAt, onUser) {
    return card('<h2>' + title + '</h2>', [
      { label: '使用者端 AI 示範', cls: 'pri', go: onUser || (() => startUserDemo(false)) },
      { label: '銀行端 AI 示範', cls: 'bank', go: startBankDemo },
      { label: '我自己看', cls: 'sec' },
    ], focusAt);
  }
  function startCard() { chooser('讓 AI 點給你看', PAGE === 'bank' ? 1 : 0); }
  /* 開站自動詢問那張卡：選使用者端的話，播完會倒數接銀行端 */
  function askCard() { chooser('讓 AI 點給你看', PAGE === 'bank' ? 1 : 0, () => startUserDemo(true)); }
  function endCard(ok, name) {
    const chain = name === 'app' && SS.getItem(CHAIN_KEY);
    if (name === 'app') SS.removeItem(CHAIN_KEY);
    if (!ok) { chooser('示範已停止', PAGE === 'bank' ? 1 : 0); return; }
    if (name !== 'app') { chooser('銀行端示範完成', 2); return; }
    const mask = chooser('使用者端示範完成', 1);
    if (chain) countdown(mask, 1, CHAIN_SECS);
  }
  /* 按鈕上倒數，時間到自動按下；點任何按鈕或 Esc 關掉卡片就停止 */
  function countdown(mask, idx, secs) {
    const btn = mask.querySelectorAll('.sbd-btns button')[idx];
    if (!btn) return;
    const label = btn.textContent;
    let n = secs;
    const tick = () => {
      if (!mask.isConnected) { clearInterval(timer); return; }
      if (n <= 0) { clearInterval(timer); btn.click(); return; }
      btn.textContent = label + '（' + n + ' 秒後自動播放）';
      n--;
    };
    const timer = setInterval(tick, 1000);
    tick();
  }
  function startBankDemo() {
    if (PAGE === 'bank') run(BANK_SCRIPT, 'bank');
    else location.href = 'ai.html?demo=cont';
  }

  /* 從新用戶開始：清掉柴寶島的本機進度，重新載入後自動開跑 */
  function startUserDemo(chain) {
    if (chain) SS.setItem(CHAIN_KEY, '1'); else SS.removeItem(CHAIN_KEY);
    try {
      localStorage.removeItem(window.SB_STORE_KEY || 'shibao-v1');
      localStorage.removeItem('sb_marathon_saved_plans_v1');
    } catch (_) { /* 無法存取儲存空間時照常重新載入 */ }
    location.href = 'app.html?demo=run';
  }

  /* ================= 進入點 ================= */
  /* 頁面上的開始按鈕看不到時（手機版、銀行端），補一顆浮動按鈕 */
  function addFab() {
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'sbd-layer sbd-fab';
    fab.setAttribute('data-sbd-start', '');
    fab.innerHTML = HAND_SVG + '<span>AI 示範</span>';
    document.body.append(fab);
    const sync = () => {
      const visibleStart = Array.from(document.querySelectorAll('[data-sbd-start]')).some((b) => b !== fab && shown(b));
      fab.hidden = visibleStart;
    };
    sync();
    window.addEventListener('resize', sync);
  }

  function init() {
    buildUI();
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sbd-start]');
      if (!b || st.running) return;
      e.preventDefault();
      startCard();
    });
    addFab();
    const q = new URLSearchParams(location.search);
    const mode = q.get('demo');
    if (mode) {
      q.delete('demo');
      const rest = q.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    }
    const boot = PAGE === 'app' ? 900 : 700;
    let bootTimer = 0;
    if (mode === 'run' && PAGE === 'app') bootTimer = setTimeout(() => run(APP_SCRIPT, 'app'), boot);
    else if (mode === 'cont' && PAGE === 'bank') bootTimer = setTimeout(() => run(BANK_SCRIPT, 'bank'), boot);
    else if (mode) bootTimer = setTimeout(startCard, 300);
    else if (!SS.getItem(ASKED_KEY)) {
      // 評審打開網站不一定會注意到示範按鈕：3 秒後主動問一次，已經在示範或卡片開著就不打擾
      bootTimer = setTimeout(() => {
        if (st.running || document.querySelector('.sbd-mask')) return;
        SS.setItem(ASKED_KEY, '1');
        askCard();
      }, 3000);
    }
    if (mode) SS.setItem(ASKED_KEY, '1'); // 從示範連結進來的不用再問
    document.addEventListener('click', (e) => { if (e.target.closest('[data-sbd-start]')) clearTimeout(bootTimer); }, true);
  }

  window.SBDemo = { start: startCard, run: (name) => run(name === 'bank' ? BANK_SCRIPT : APP_SCRIPT, name || PAGE), stop };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
