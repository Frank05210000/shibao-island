/* 柴寶島 AI 示範：手指游標一步一步點給你看（使用者端 app.html → 銀行端 ai.html）
 *
 * 只模擬「人去點」：移動手指、亮紅框、顯示旁白，再對畫面上的按鈕呼叫 click()。
 * 不直接寫 SB.state；狀態一律由原本的按鈕流程寫入。
 *
 * 進入方式：
 *   - 頁面上任何 [data-sbd-start] 按鈕
 *   - 網址加 ?demo=1 → 先跳出開始卡片（給評審的連結或 QR Code 用）
 *   - ?demo=run（使用者端，重置後自動開始）、?demo=cont（銀行端，接續使用者端）
 */
(function () {
  'use strict';

  const SS = window.sessionStorage;
  const SPEED_KEY = 'sbd-speed';
  const PAGE = document.getElementById('phone') ? 'app' : (document.getElementById('ops-main') ? 'bank' : null);
  if (!PAGE) return;

  class Stop extends Error {}
  class Lost extends Error {}

  const st = { running: false, paused: false, stopped: false, speed: Number(SS.getItem(SPEED_KEY)) || 1, n: 0, total: 0 };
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

.sbd-bar { position: fixed; z-index: 2147482400; left: 50%; transform: translateX(-50%); bottom: calc(14px + env(safe-area-inset-bottom, 0px)); width: min(560px, calc(100vw - 20px));
  background: #1d1112; color: #fdeceb; border: 1px solid #ff4d4f; border-radius: 16px; padding: 9px 13px 11px;
  box-shadow: 0 0 0 1px rgba(255,59,59,.25), 0 12px 40px rgba(255,40,40,.3); transition: top .3s, bottom .3s; }
.sbd-bar.at-top { bottom: auto; top: calc(10px + env(safe-area-inset-top, 0px)); }
.sbd-bar.dock { transform: none; }
.sbd-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 12.5px; }
.sbd-rec { width: 10px; height: 10px; border-radius: 50%; background: #ff3b3b; animation: sbdRec 1s infinite; flex: none; }
@keyframes sbdRec { 50% { opacity: .25; } }
.sbd-ch { color: #f6b1b1; flex: 1; min-width: 60px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sbd-bar button { font: inherit; font-size: 12px; background: #2c1719; color: #fdeceb; border: 1px solid #5d2c2f; border-radius: 7px; padding: 3px 9px; cursor: pointer; }
.sbd-bar button:hover { border-color: #ff6b6b; }
.sbd-bar button.on { background: #ff3b3b; border-color: #ff3b3b; color: #fff; }
.sbd-sp { display: inline-flex; gap: 2px; }
.sbd-say { margin-top: 7px; font-size: 15px; line-height: 1.6; min-height: 1.6em; font-weight: 500; }
.sbd-prog { margin-top: 8px; height: 3px; border-radius: 3px; background: #3a2224; overflow: hidden; }
.sbd-prog i { display: block; height: 100%; width: 0; background: #ff3b3b; transition: width .4s; }
.sbd-say.nudge { animation: sbdNudge .4s; }
@keyframes sbdNudge { 30% { transform: translateX(-4px); } 60% { transform: translateX(4px); } }

.sbd-mask { position: fixed; inset: 0; z-index: 2147482500; background: rgba(12, 8, 9, .55); display: grid; place-items: center; padding: 16px; }
.sbd-card { width: min(440px, 100%); background: #fff; color: #1f2329; border-radius: 22px; padding: 24px 22px 20px; box-shadow: 0 24px 60px rgba(0,0,0,.35); text-align: center; }
.sbd-card .sbd-ic { width: 64px; height: 64px; margin: 0 auto 8px; display: grid; place-items: center; border-radius: 50%; background: #fff1f0; }
.sbd-card .sbd-ic svg { width: 34px; height: 42px; }
.sbd-card h2 { margin: 0 0 6px; font-size: 21px; line-height: 1.35; }
.sbd-card p { margin: 0 0 12px; font-size: 14px; line-height: 1.65; color: #4b5260; }
.sbd-card ol { text-align: left; margin: 0 0 14px; padding: 10px 12px 10px 32px; background: #f7f7f9; border-radius: 12px; font-size: 13.5px; line-height: 1.8; color: #343a46; }
.sbd-card small { display: block; margin: -4px 0 14px; font-size: 12px; color: #8a909c; }
.sbd-card .sbd-btns { display: grid; gap: 8px; }
.sbd-card button { font: inherit; border: 0; border-radius: 999px; padding: 12px 16px; font-size: 15px; font-weight: 700; cursor: pointer; }
.sbd-card .pri { background: #e03a3a; color: #fff; box-shadow: 0 6px 16px rgba(224,58,58,.3); }
.sbd-card .sec { background: #f1f2f5; color: #343a46; }
.sbd-fab { position: fixed; z-index: 2147481000; right: max(12px, env(safe-area-inset-right, 0px)); bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; padding: 9px 14px 9px 10px; font: 700 13px/1 'Noto Sans TC', sans-serif;
  background: #e03a3a; color: #fff; box-shadow: 0 8px 22px rgba(224,58,58,.38); cursor: pointer; }
.sbd-fab svg { width: 20px; height: 25px; }
body.sbd-running .sbd-fab { display: none; }
@media (prefers-reduced-motion: reduce) { .sbd-ring, .sbd-rec { animation: none; } .sbd-hand { transition-duration: .01s; } }
`;

  /* 手指圖示：白底黑框，食指指尖是點擊位置 */
  const HAND_SVG = '<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M18 48V11a6 6 0 0 1 12 0v20a5.5 5.5 0 0 1 11 0v3a5 5 0 0 1 10 0v3a4.5 4.5 0 0 1 9 0v18c0 12-8 21-20 21h-7c-7 0-12-4-16-10L7 52a4.6 4.6 0 0 1 7-6z" fill="#fff" stroke="#16181d" stroke-width="3.6" stroke-linejoin="round"/><path d="M30 31v11M41 34v9M51 37v8" fill="none" stroke="#16181d" stroke-width="3" stroke-linecap="round"/></svg>';
  const HOT = { x: 24 / 64, y: 4 / 80 }; // 指尖在圖示裡的位置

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
      '<div class="sbd-row"><span class="sbd-rec"></span><b>AI 示範中</b><span class="sbd-ch"></span>' +
      '<span class="sbd-sp">' + [0.75, 1, 1.5, 2].map((s) => '<button type="button" data-sp="' + s + '">' + s + '×</button>').join('') + '</span>' +
      '<button type="button" data-act="pause">暫停</button><button type="button" data-act="stop">停止</button></div>' +
      '<div class="sbd-say" aria-live="polite"></div><div class="sbd-prog"><i></i></div>');
    bar.setAttribute('role', 'status');
    [lock, ring, hand, bar].forEach((n) => { n.hidden = true; document.body.append(n); });
    ui = { lock, ring, hand, bar, say: bar.querySelector('.sbd-say'), ch: bar.querySelector('.sbd-ch'), prog: bar.querySelector('.sbd-prog i'), pos: null, target: null };

    bar.addEventListener('click', (e) => {
      const sp = e.target.closest('[data-sp]');
      if (sp) { st.speed = Number(sp.dataset.sp); SS.setItem(SPEED_KEY, String(st.speed)); syncBar(); return; }
      const a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'pause') { st.paused = !st.paused; syncBar(); }
      if (a.dataset.act === 'stop') stop();
    });
    const block = (e) => {
      if (!st.running) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === 'pointerdown') nudge('示範進行中，按下方「停止」就能自己操作。');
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
    window.addEventListener('resize', () => { dockBar(); trackRing(); });
    return ui;
  }

  function syncBar() {
    if (!ui) return;
    ui.bar.querySelectorAll('[data-sp]').forEach((b) => b.classList.toggle('on', Number(b.dataset.sp) === st.speed));
    ui.bar.querySelector('[data-act="pause"]').textContent = st.paused ? '繼續' : '暫停';
    ui.prog.style.width = st.total ? Math.round((st.n / st.total) * 100) + '%' : '0';
  }
  function caption(text) { if (ui) { ui.say.textContent = text || ''; ui.say.classList.remove('nudge'); } }
  function nudge(text) { const keep = ui.say.textContent; caption(text); void ui.say.offsetWidth; ui.say.classList.add('nudge'); setTimeout(() => { if (ui.say.textContent === text) caption(keep); }, 2200); }

  /* 桌機版左邊有產品介紹欄，就把旁白條放在那一欄底部，不擋手機畫面 */
  function dockBar() {
    if (!ui) return;
    const pitch = document.getElementById('pitch');
    const r = pitch && pitch.getBoundingClientRect();
    if (r && r.width > 260 && getComputedStyle(pitch).display !== 'none') {
      ui.bar.classList.add('dock');
      ui.bar.style.left = Math.round(r.left) + 'px';
      ui.bar.style.width = Math.round(Math.min(r.width, 520)) + 'px';
    } else {
      ui.bar.classList.remove('dock');
      ui.bar.style.left = '';
      ui.bar.style.width = '';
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
  const readTime = (t) => clamp((t || '').length * 85, 1300, 5200);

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
    trackRing();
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
  function loop() { trackRing(); if (st.running) requestAnimationFrame(loop); }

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
    if (text) caption(text);
    const p = aim(el, mode || 'point');
    await handTo(p.x, p.y);
    ringOn(el);
    await wait(text ? readTime(text) : 900);
    return el;
  }
  async function doTap(target, text, o) {
    o = o || {};
    const el = await find(target, o.max);
    await reveal(el);
    if (text) caption(text);
    const p = aim(el, 'tap');
    await handTo(p.x, p.y);
    ringOn(el);
    await wait(text ? readTime(text) * (o.read || 0.55) : 380);
    await press(p.x, p.y);
    ringOn(null);
    if (el.matches('input:not([type=checkbox]):not([type=radio]), textarea')) el.focus({ preventScroll: true });
    else el.click();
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
  }
  async function doSlide(target, to, text) {
    const el = await find(target);
    await reveal(el);
    if (text) caption(text);
    const min = Number(el.min) || 0, max = Number(el.max) || 100, step = Number(el.step) || 1;
    const thumb = (v) => { const r = el.getBoundingClientRect(); return { x: r.left + 10 + ((v - min) / (max - min)) * (r.width - 20), y: r.top + r.height / 2 }; };
    let v = Number(el.value);
    let p = thumb(v);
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
  }

  /* 腳本裡用的步驟 */
  const S = {
    ch: (name) => ({ ch: name }),
    say: (text, ms) => ({ run: async () => { caption(val(text)); await wait(ms || readTime(val(text))); } }),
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
  const pick = (text) => ({ sel: '.jn-opt', text });
  const APP_SCRIPT = [
    S.ch('① 活動入口'),
    S.point('.ev-card', '這是 e財寶「優惠」頁。發薪日儲蓄馬拉松的入口就放在精選活動裡。'),
    S.tap('.ev-card', '點進活動看看。'),
    S.point('#mr-start-btn', '活動頁一眼看懂：參加就先入帳 1,000 點，連續存滿 6 站最高 5,000 點。'),
    S.tap('#mr-start-btn', '按「參加・先領 1,000 點」。'),

    S.ch('② 兩層同意'),
    S.point({ sel: '.jn-cons label', text: '必要' }, '第一層是必要同意：用薪轉入帳和存款紀錄算馬拉松進度。'),
    S.point({ sel: '.jn-cons label', text: '可選' }, '第二層「個人化優惠」是可選的，預設不勾。不勾也能完整參加，之後隨時可改。'),
    S.tap('.jn-btn', '確認後按「同意並參加」。'),
    S.say('🎉 1,000 點立即入帳。接著柴寶用 7 個小問題找出你的理財配速。', 2600),
    S.tap({ sel: '.jn-btn', text: '跑者檔案' }, '按「建立我的跑者檔案」，大約 45 秒。'),

    S.ch('③ 跑者檔案 7 題'),
    S.tap(pick('上班族'), '第 1 題 工作：上班族。', { read: 0.4 }),
    S.tap(pick('出國旅行'), '第 2 題 想存什麼：出國旅行。', { read: 0.4 }),
    S.tap(pick('常存不下來'), '第 3 題 存錢習慣：想存，但常存不下來。', { read: 0.4 }),
    S.tap(pick('20%'), '第 4 題 每次發薪想先存：20%。', { read: 0.4 }),
    S.tap(pick('月底就沒錢'), '第 5 題 最大的敵人：月底就沒錢了。', { read: 0.4 }),
    S.tap(pick('一半一半'), '第 6 題 完賽把握：一半一半。', { read: 0.4 }),
    S.tap(pick('發薪日提醒'), '第 7 題 陪跑方式：發薪日提醒我。', { read: 0.4 }),
    S.point('.jn-type', () => {
      const t = document.querySelector('.jn-type b');
      return '柴寶判斷你是「' + (t ? t.textContent.trim() : '高動機挑戰型') + '」：想存 20%，但習慣還不穩，所以建議先從 10% 起跑，跑順再加速。';
    }),
    S.point('.jn-rows', '還會推薦一個補給站小遊戲，針對你最大的存錢敵人練習。'),
    S.tap({ sel: '.jn-btn', text: '開始我的馬拉松' }, '按「開始我的馬拉松」。'),

    S.ch('④ 設定存錢計畫'),
    S.tap('[data-mrp-tab="templates"]', '沒有頭緒的話，可以先參考別人的計畫。'),
    S.point('.mrp-card--travel', '這份是「半年存 6 萬去日本」，跟剛剛選的出國目標一樣。'),
    S.tap('[data-select-plan="travel-japan"]', '按「參考計劃」，套用到自己的馬拉松。'),
    S.point('#mrd-obs-toggle', '第 1 個月先盤點收入和固定支出（這裡是示範數字）。'),
    S.slide('#mrd-save-slider', 10000, '把每月儲蓄從 8,000 往右拉到 10,000。'),
    S.point(() => { const v = document.getElementById('mrd-save-val'); return v && v.closest('.mrd-kpi'); }, () => {
      const kpis = Array.from(document.querySelectorAll('.mrd-kpi .mrd-kpi-v')).map((e) => e.textContent.trim());
      return '柴寶馬上重算：每月存 ' + (kpis[0] || '$10,000') + '，每天還能花 ' + (kpis[1] || '約 $293') + '。存多少、花多少一眼就清楚。';
    }),
    S.tap('#mrd-save-all-btn', '按「儲存並加入我的馬拉松」。'),

    S.ch('⑤ 問 AI 柴寶'),
    S.tap('[data-saved-view="travel-japan"]', '計畫存好了。按「查看」打開總覽。'),
    S.tap('#mrv-chat-ai', '有問題可以直接問 AI 柴寶。'),
    S.tap('[data-mrv-ask*="1,000"]', '例如：「下個月想多存 1,000 元，每天生活費會變多少？」'),
    S.point('#mrv-ai-reply', '柴寶用你自己的計畫試算給你看。這是教育性試算，不是投資建議。'),

    S.ch('⑥ 記帳'),
    S.tap('#mrv-close-btn', '接著示範記帳。先回到我的馬拉松。', { read: 0.35 }),
    S.tap('#mrp-close-btn', null),
    S.tap('#mr-start-btn', '按「進入我的馬拉松」回到主頁。', { read: 0.35 }),
    S.point({ sel: '#hub-wrap .hb-btn', text: '查看存錢進度' }, '馬拉松主頁：目標、已存金額和達成率都在這裡。'),
    S.tap({ sel: '#hub-wrap .hb-btn', text: '查看存錢進度' }, '按「查看存錢進度」。'),
    S.tap({ sel: '.hb-btn', text: '記一筆收支' }, '按「記一筆收支」。'),
    S.type('.lg-quick-inp', '午餐 120', '直接打「午餐 120」，柴寶會自己判斷分類和金額（在手機上判斷，不上傳）。'),
    S.tap('.lg-quick-btn', '按「帶入」。'),
    S.point('.lg-cat.on', '自動選好「餐飲」，金額也填好了。'),
    S.tap({ sel: '.lg-save', text: '儲存這筆' }, '按「儲存這筆紀錄」。記帳會自動連動馬拉松進度。'),

    S.ch('⑦ 情境學習'),
    S.maybe('.sb-sheet-grab', S.tap('.sb-sheet-grab', '最後看看「學習地圖」。', { read: 0.35 })),
    S.tap({ sel: '#hub-wrap .hb-tile', text: '學習地圖' }, '依你的目標，柴寶排好要學的單元。出國旅行，就先學旅費拆解和旅行專戶。'),
    S.point('.qp-steps, .qp-step.active', '每個單元 7 步：故事 → 知識 → 任務 → 模擬 → 測驗 → 推薦 → 獎勵。'),
    S.tap('.qp-tap-hint', '先看四格漫畫故事。', { read: 0.4 }),
    S.tap('.qp-tap-hint', null, { after: 450 }),
    S.tap('.qp-tap-hint', null, { after: 450 }),
    S.tap('.qp-tap-hint', null, { after: 450 }),
    S.tap({ sel: '.qp-btn', text: '完成故事' }, '看完故事，進到知識重點。'),
    S.tap({ sel: '.qp-btn', text: '前往任務' }, '一句話一個重點，看懂了就去做任務。'),
    S.point('input[type=range]', '任務：把 6 萬旅費分配到交通、住宿、餐飲…，動手拆解才記得住。這裡先停下，等一下換你自己玩。'),
    S.maybe('.sb-ov-x', S.tap('.sb-ov-x', '關掉學習單元。', { read: 0.35 })),

    S.ch('⑧ 銀行端'),
    S.say('使用者端看完了。接著換到銀行端，看銀行怎麼用這些資料陪跑。', 2600),
    S.maybe('#pitch a[href="ai.html"]', S.point('#pitch a[href="ai.html"]', '銀行端入口在這裡，直接過去。')),
  ];

  /* ================= 腳本：銀行端 ================= */
  const BANK_SCRIPT = [
    S.ch('① 經營總覽'),
    S.say('這是銀行端「薪轉留存營運台」。所有數字都是合成資料，不是彰銀真實客戶。', 3200),
    S.tap('.ops-nav-i[data-page="overview"]', null, { after: 500 }),
    S.point('#page-overview .kpi.hero', '最重要的指標：發薪後 72 小時薪水還留在彰銀的比例。參加馬拉松的人明顯比沒參加的高。'),
    S.point('#page-overview .kpi:not(.hero)', '薪轉戶數、目標專戶新增存款、馬拉松參加率，每月追蹤。'),

    S.ch('② 發薪日預警名單'),
    S.tap('.ops-nav-i[data-page="watchlist"]', '名單頁：模型找出下次發薪可能「跳站」的跑者。'),
    S.maybe('tr[data-uid="__local"]', S.point('tr[data-uid="__local"]', '第一列是「本機使用者」：就是剛剛示範的那位跑者，計畫和記帳一存好，這裡就即時評分。')),
    S.maybe('tr[data-uid="__local"]', S.tap('tr[data-uid="__local"]', '點開看柴寶怎麼評分。')),
    S.maybe('#drawer:not([hidden]) .dw-x', S.point('#drawer .dw-b', '用同一套模型，在瀏覽器裡現算。資料不足時會寫「證據不足」，不會亂補分數。')),
    S.maybe('#drawer:not([hidden]) .dw-x', S.tap('#drawer .dw-x', null, { after: 500 })),
    S.tap('.counter[data-counter="high"]', '篩出高風險的跑者。'),
    S.tap('.tbl.wl tr.clickable[data-uid]:not([data-uid="__local"])', '點開一位看明細。'),
    S.point({ sel: '#drawer .dw-sec', text: '風險原因' }, '列出推高風險的前 3 個原因，例如上個月很少打開 App、分帳金額下滑。理專看得懂為什麼。'),
    S.point({ sel: '#drawer .dw-sec', text: '建議動作' }, '建議的都是陪跑動作：發薪前一天提醒、調低配速。'),
    S.say('流失分數只用來陪跑，不拿來行銷、推銷商品或決定貸款，程式裡有合規閘門擋住。', 3600),
    S.tap('#drawer .dw-x', null, { after: 500 }),

    S.ch('③ 模型與治理'),
    S.tap('.ops-nav-i[data-page="governance"]', '最後是模型與治理：模型怎麼評估、哪些用途被禁止，都攤開給風控和稽核看。'),
    S.wait(1800),
  ];

  /* ================= 執行 ================= */
  function setRunning(on) {
    st.running = on;
    document.body.classList.toggle('sbd-running', on);
    ui.lock.hidden = !on;
    ui.bar.hidden = !on && !ui.bar.dataset.keep;
    if (on) { removeCards(); requestAnimationFrame(loop); }
    else { ui.hand.classList.remove('on', 'press', 'snap'); ringOn(null); ui.pos = null; }
  }

  async function run(script, name) {
    buildUI();
    if (st.running) return;
    st.stopped = false; st.paused = false; st.n = 0;
    st.total = script.filter((s) => !s.ch).length;
    ui.ch.textContent = '';
    dockBar();
    setRunning(true);
    syncBar();
    let ok = false;
    try {
      for (const step of script) {
        await gate();
        if (step.ch) { ui.ch.textContent = (name === 'bank' ? '銀行端 ' : '使用者端 ') + step.ch; continue; }
        await step.run();
        st.n++;
        syncBar();
      }
      ok = true;
    } catch (e) {
      if (e instanceof Lost) {
        console.warn('[AI 示範] 找不到：', e.message);
        caption('畫面跟預期不一樣，示範先停在這裡，換你自己操作。');
        ui.lock.hidden = true;
        await sleep(1800);
      } else if (!(e instanceof Stop)) {
        console.error(e);
      }
    }
    setRunning(false);
    if (ok && name === 'app') {
      // 使用者端跑完，帶到銀行端接著示範
      location.href = 'ai.html?demo=cont';
      return;
    }
    endCard(ok, name);
  }

  function stop() { st.stopped = true; st.paused = false; }

  /* ================= 開始、結束卡片 ================= */
  function removeCards() { document.querySelectorAll('.sbd-mask').forEach((m) => m.remove()); }
  function card(html, buttons) {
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
    const first = box.querySelector('button');
    if (first) first.focus();
    return mask;
  }

  const STEPS_HTML = '<ol><li>從優惠頁參加活動、兩層同意</li><li>7 題跑者檔案，找出理財配速</li><li>設定存錢計畫，問 AI 柴寶</li><li>記一筆帳、看情境學習單元</li><li>換到銀行端，看陪跑名單怎麼用</li></ol>';

  function startCard() {
    if (PAGE === 'app') {
      card('<h2>讓 AI 點給你看</h2><p>手指會一步一步操作柴寶島，旁白說明每一步在做什麼。大約 3 分鐘，隨時可以暫停、加速或停止。</p>' + STEPS_HTML +
        '<small>示範會從新用戶開始，清掉這台裝置上的示範進度。</small>', [
        { label: '▶ 開始示範', cls: 'pri', go: resetAndRun },
        { label: '我自己逛就好', cls: 'sec' },
      ]);
    } else {
      card('<h2>讓 AI 點給你看</h2><p>手指會帶你看銀行端：經營總覽、發薪日預警名單、模型與治理。大約 1 分鐘。</p>' +
        '<small>想看完整流程，請從使用者端開始示範。</small>', [
        { label: '▶ 開始銀行端示範', cls: 'pri', go: () => run(BANK_SCRIPT, 'bank') },
        { label: '從使用者端開始完整示範', cls: 'sec', go: () => { location.href = 'app.html?demo=1'; } },
        { label: '我自己逛就好', cls: 'sec' },
      ]);
    }
  }

  function endCard(ok, name) {
    if (name === 'bank') {
      card('<h2>' + (ok ? '示範完成！' : '示範已停止') + '</h2><p>' + (ok ? '剛剛看到的是使用者端和銀行端的完整流程。' : '') + '現在換你自己操作，畫面都可以點。</p>', [
        { label: '回使用者端自己玩', cls: 'pri', go: () => { location.href = 'app.html'; } },
        { label: '留在營運台', cls: 'sec' },
        { label: '從頭再看一次', cls: 'sec', go: () => { location.href = 'app.html?demo=1'; } },
      ]);
    } else {
      card('<h2>示範已停止</h2><p>剛剛示範到一半的進度會留著，現在換你自己操作。</p>', [
        { label: '換我自己玩', cls: 'pri' },
        { label: '從頭再看一次', cls: 'sec', go: resetAndRun },
        { label: '直接看銀行端示範', cls: 'sec', go: () => { location.href = 'ai.html?demo=cont'; } },
      ]);
    }
  }

  /* 從新用戶開始：清掉柴寶島的本機進度，重新載入後自動開跑 */
  function resetAndRun() {
    try {
      localStorage.removeItem(window.SB_STORE_KEY || 'shibao-v1');
      localStorage.removeItem('sb_marathon_saved_plans_v1');
    } catch (_) { /* 無法存取儲存空間時照常重新載入 */ }
    location.href = location.pathname + '?demo=run';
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
    document.addEventListener('click', (e) => { if (e.target.closest('[data-sbd-start]')) clearTimeout(bootTimer); }, true);
  }

  window.SBDemo = { start: startCard, run: (name) => run(name === 'bank' ? BANK_SCRIPT : APP_SCRIPT, name || PAGE), stop };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
