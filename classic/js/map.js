/* 柴寶島 map — SVG archipelago, camera (pan/pinch/wheel/fly), boat token, construction levels, HUD. See SPEC.md */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const NS = 'http://www.w3.org/2000/svg';
  const REDUCED = () => !!SB.REDUCED;

  /* ---------------- helpers ---------------- */
  const S = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const T = (txt, attrs, parent) => { const e = S('text', attrs, parent); e.textContent = txt; return e; };
  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  function blob(rx, ry, seed, amp = 0.1, n = 96) {
    const r = rng(seed), H = [];
    for (let k = 2; k <= 5; k++) H.push([k, r() * Math.PI * 2, (amp * (r() * 0.8 + 0.4)) / Math.pow(k, 0.7)]);
    return (s, dy = 0) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2; let m = 1;
        for (const [k, ph, am] of H) m += am * Math.sin(k * a + ph);
        pts.push([Math.cos(a) * rx * s * m, Math.sin(a) * ry * s * m + dy]);
      }
      return pts;
    };
  }
  const f1 = (n) => n.toFixed(1);
  function smooth(p, closed = true) {
    const n = p.length; let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], p1 = p[i];
      const p2 = p[closed ? (i + 1) % n : i + 1], p3 = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return closed ? d + 'Z' : d;
  }
  function hexRgb(hex) {
    let h = String(hex || '#5cc58a').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const mix = (hex, to, t) => { const a = hexRgb(hex), b = hexRgb(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; };
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  // image probe → resolves true if the PNG exists (cached)
  const probes = {};
  const probe = (name) => probes[name] || (probes[name] = new Promise((res) => {
    const im = new Image(); im.onload = () => res(im.naturalWidth > 0); im.onerror = () => res(false); im.src = `assets/img/${name}.png`;
  }));

  /* ---------------- data ---------------- */
  const FALLBACK = [
    { id: 'savings', name: '存錢果園', service: '活存・定存', color: '#5cc58a', emoji: '🌳' },
    { id: 'payment', name: '支付港口', service: '行動支付・轉帳', color: '#4fb6e3', emoji: '⚓' },
    { id: 'credit', name: '信用卡山', service: '信用卡', color: '#f05a3c', emoji: '⛰️' },
    { id: 'invest', name: '投資森林', service: '基金・定期定額', color: '#3a9e68', emoji: '🌲' },
    { id: 'loan', name: '貸款峽谷', service: '信貸・房貸', color: '#e8954a', emoji: '🌉' },
    { id: 'insure', name: '保險燈塔', service: '保險', color: '#ffc23d', emoji: '🗼' },
  ];
  const islands = () => (SB.DATA && Array.isArray(SB.DATA.islands) && SB.DATA.islands.length ? SB.DATA.islands : FALLBACK);
  const metaOf = (id) => {
    const d = islands().find((i) => i.id === id) || FALLBACK.find((i) => i.id === id) || { id, name: id };
    const fb = FALLBACK.find((i) => i.id === id) || {};
    return Object.assign({}, fb, d);
  };
  const homeMeta = () => Object.assign({ id: 'home', name: '柴寶小屋', img: 'island-home', emoji: '🏠', color: '#e8954a' }, (SB.DATA && SB.DATA.home) || {});
  function routeIds() {
    const ids = islands().map((i) => i.id);
    const r = (SB.state.route || []).filter((id, i, a) => ids.includes(id) && a.indexOf(id) === i);
    ids.forEach((id) => { if (!r.includes(id)) r.push(id); });
    return r;
  }
  const level = (id) => (SB.islandLevel ? SB.islandLevel(id) : 0);
  const recommended = () => routeIds().find((id) => level(id) < 4) || null;

  /* ---------------- layout (personalised: slots follow route order) ---------------- */
  const HOME_POS = [500, 1372];
  const SLOT = (i) => [i % 2 ? 712 : 288, 1140 - i * 182];
  const RX = 165, RY = 108;
  let nodes = [];            // [{id, x, y, rx, ry, home, idx, dock:[dx,dy], el, built}]
  let BOX = { x0: 90, y0: 20, x1: 910, y1: 1520 };
  const node = (id) => nodes.find((n) => n.id === id);

  function layout() {
    const r = routeIds();
    nodes = [{ id: 'home', home: true, idx: -1, x: HOME_POS[0], y: HOME_POS[1], rx: 140, ry: 92, dock: [178, 14] }];
    r.forEach((id, i) => {
      const [x, y] = SLOT(i), left = x < 500;
      nodes.push({ id, idx: i, x, y, rx: RX, ry: RY, dock: [left ? RX + 18 : -RX - 18, 42] });
    });
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    BOX = { x0: Math.min(...xs) - 200, x1: Math.max(...xs) + 200, y0: Math.min(...ys) - 220, y1: Math.max(...ys) + 160 };
  }

  /* ---------------- CSS ---------------- */
  const CSS = `
.mp-svg{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;background:#4fbcd8}
.mp-svg.mp-drag{cursor:grabbing}
.mp-isl{cursor:pointer;outline:none}
.mp-isl .mp-art{transform-box:fill-box;transform-origin:50% 85%;transition:transform .25s cubic-bezier(.34,1.56,.64,1)}
@media (hover:hover){.mp-isl:hover .mp-art{transform:translateY(-6px) scale(1.04)}}
.mp-isl:focus-visible .mp-pill-bg{stroke:var(--sun);stroke-width:7}
.mp-isl.mp-press .mp-body{transform:scale(.97)}
.mp-body{transform-box:fill-box;transform-origin:50% 70%;transition:transform .15s}
.mp-body.mp-bump{animation:mpBump .9s cubic-bezier(.34,1.56,.64,1)}
@keyframes mpBump{0%{transform:scale(1)}18%{transform:scale(1.12,.86)}38%{transform:scale(.94,1.1) translateY(-18px)}60%{transform:scale(1.04,.97)}100%{transform:none}}
.mp-ring{animation:mpRing 6s linear infinite}
@keyframes mpRing{to{stroke-dashoffset:-176}}
.mp-lv0 .mp-grass{filter:saturate(.35) brightness(1.04)}
.mp-hasimg .mp-grass{display:none}
.mp-goldring{opacity:0;transition:opacity .6s}
.mp-lv4 .mp-goldring{opacity:1}
.mp-glow{opacity:0;fill:#fff6c9;transform-box:fill-box;transform-origin:center;pointer-events:none}
.mp-rec .mp-glow{animation:mpGlow 2.2s ease-in-out infinite}
@keyframes mpGlow{0%,100%{opacity:.35;transform:scale(.92)}50%{opacity:.85;transform:scale(1.06)}}
.mp-tag{display:none;pointer-events:none}
.mp-rec .mp-tag{display:inline}
.mp-tag-in{animation:mpBob 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes mpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.mp-pop{transform-box:fill-box;transform-origin:50% 100%;animation:mpPop .6s cubic-bezier(.34,1.56,.64,1) both}
@keyframes mpPop{from{transform:scale(0)}}
.mp-pill-bg{fill:#fffdf9;stroke:#3b2a20;stroke-width:4.5}
.mp-name{font:900 30px var(--round);fill:#3b2a20}
.mp-num{font:900 26px var(--num);fill:#fff}
.mp-dot{stroke:#3b2a20;stroke-width:3;fill:#eadccb;transition:fill .4s}
.mp-dot.on{fill:var(--sun)}
.mp-seg{fill:none;stroke:#fff;stroke-width:7;stroke-linecap:round;stroke-dasharray:1 19;opacity:.8;transition:stroke .5s,opacity .5s}
.mp-seg.done{stroke:#fff6c9;stroke-dasharray:1 13;opacity:1}
.mp-seg.on{stroke:var(--red);stroke-dasharray:18 14;opacity:1;animation:mpMarch 1.1s linear infinite}
@keyframes mpMarch{to{stroke-dashoffset:-32}}
.mp-boat-bob{animation:mpBoat 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 90%}
@keyframes mpBoat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-7px) rotate(3deg)}}
.mp-ripple{fill:none;stroke:#fff;stroke-width:4;opacity:0;transform-box:fill-box;transform-origin:center;animation:mpRip 2.6s ease-out infinite}
.mp-ripple.b{animation-delay:1.3s}
@keyframes mpRip{0%{opacity:.8;transform:scale(.5)}100%{opacity:0;transform:scale(1.35)}}
.mp-tw{animation:mpTw 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mpTw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:.95;transform:scale(1)}}
.mp-waves{animation:mpWv 4s ease-in-out infinite}
@keyframes mpWv{50%{transform:translateX(12px)}}
.mp-cloud{animation:mpDrift linear infinite;pointer-events:none}
@keyframes mpDrift{from{transform:translateX(-520px)}to{transform:translateX(1500px)}}
.mp-fish{animation:mpFish 7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mpFish{0%,100%{transform:translate(0,0)}50%{transform:translate(18px,-6px)}}
.mp-burst{transform-box:fill-box;transform-origin:center;animation:mpBurst .95s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes mpBurst{0%{opacity:1;transform:translate(0,0) scale(.3) rotate(0)}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.1) rotate(160deg)}}
.mp-lvup{font:900 44px var(--num);fill:#fff;stroke:#3b2a20;stroke-width:8;paint-order:stroke;stroke-linejoin:round;animation:mpUp 1.5s ease-out forwards}
@keyframes mpUp{0%{opacity:0;transform:translateY(20px)}20%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translateY(-70px)}}

/* HUD */
.mp-hud{pointer-events:none;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:10px 10px 0}
.mp-hud > *{pointer-events:auto}
.mp-brand{display:flex;align-items:center;gap:6px;min-width:0;background:var(--card);border:3px solid var(--brown);border-radius:18px;box-shadow:0 4px 0 var(--brown);padding:4px 12px 5px 4px}
.mp-brand-pup{width:40px;height:40px;flex:none;border-radius:50%;background:var(--sun);border:2.5px solid var(--brown);overflow:hidden;display:grid;place-items:center}
.mp-brand-pup img{width:118%;height:118%;max-width:none;object-fit:cover;object-position:50% 20%}
.mp-brand-pup .sb-emoji{font-size:24px}
.mp-brand-t{display:flex;flex-direction:column;min-width:0}
.mp-brand-t b{font:900 18px/1.15 var(--round);letter-spacing:.06em;white-space:nowrap}
.mp-build{display:flex;align-items:center;gap:5px;margin-top:2px;font:800 11px/1 var(--num);color:var(--brown-2);white-space:nowrap}
.mp-bar{position:relative;width:46px;height:8px;border-radius:9px;background:var(--cream-2);border:1.5px solid var(--brown);overflow:hidden;flex:none}
.mp-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,var(--mint),#8ee0a8);border-radius:9px;transition:width .6s cubic-bezier(.34,1.3,.64,1)}
.mp-hud-r{display:flex;align-items:center;gap:6px;flex:none}
.mp-coin{display:flex;align-items:center;gap:4px;height:40px;padding:0 11px 0 7px;background:var(--card);border:3px solid var(--brown);border-radius:99px;box-shadow:0 4px 0 var(--brown);font:900 15px var(--num)}
.mp-info{flex:none;width:44px;height:44px;justify-content:center;padding:0;font:bold 22px Georgia,serif}
.mp-coin .ic{font-size:18px;line-height:1}
.mp-coin.mp-ding{animation:mpDing .5s cubic-bezier(.34,1.56,.64,1)}
@keyframes mpDing{40%{transform:scale(1.18)}}
.mp-grow{display:flex;align-items:center;gap:4px;height:40px;padding:0 12px 0 9px;border-radius:99px;background:var(--sun);border:3px solid var(--brown);box-shadow:0 4px 0 var(--brown);font:900 13px var(--round);white-space:nowrap;transition:transform .08s,box-shadow .08s}
.mp-grow .ic{font-size:16px;line-height:1}
.mp-grow:active,.mp-fit:active{transform:translateY(3px);box-shadow:0 1px 0 var(--brown)}
.mp-fit{position:absolute;right:10px;top:62px;width:40px;height:40px;border-radius:50%;background:#fff;border:3px solid var(--brown);box-shadow:0 3px 0 var(--brown);display:grid;place-items:center;font-size:18px;transition:transform .08s,box-shadow .08s,opacity .3s}
.mp-fit[hidden]{display:grid;opacity:0;pointer-events:none}
@media (max-width:359px){.mp-grow span{display:none}.mp-grow{padding:0 9px}.mp-brand-t b{font-size:16px}.mp-bar{width:34px}}
`;

  /* ---------------- state ---------------- */
  let svg, world, gSea, gRoute, gIsl, gFx, gBoat, boatInner, hud, wrap, defs;
  let V = { x: 0, y: 0, w: 1000 }, fitW = 1000, anim = 0, interacted = false, segs = [];
  let boatPos = [0, 0], boatAnim = 0, busy = false;
  const shown = {};          // id → level currently drawn
  const pending = new Set(); // islands waiting to celebrate a level-up

  /* ---------------- camera ---------------- */
  const size = () => [svg.clientWidth || 390, svg.clientHeight || 760];
  function apply() {
    const [cw, ch] = size();
    svg.setAttribute('viewBox', `${V.x.toFixed(2)} ${V.y.toFixed(2)} ${V.w.toFixed(2)} ${((V.w * ch) / cw).toFixed(2)}`);
  }
  let raf = 0;
  const applySoon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); };
  function insets() {
    const r = svg.getBoundingClientRect();
    let top = 0, lim = r.bottom;
    if (hud) { const hr = hud.getBoundingClientRect(); if (hr.height) top = Math.max(0, hr.bottom - r.top); }
    const tb = document.getElementById('tabbar');
    if (tb) { const t = tb.getBoundingClientRect(); if (t.height) lim = Math.min(lim, t.top); }
    const dock = document.getElementById('dock');
    if (dock) for (const c of dock.children) { const cr = c.getBoundingClientRect(); if (cr.height > 4) lim = Math.min(lim, cr.top); }
    return { top: top + 8, bottom: Math.max(0, r.bottom - lim) + 8 };
  }
  /** view that puts world point (cx,cy) at horizontal centre and at fraction fy of the free vertical area */
  function viewFor(cx, cy, w, fy = 0.5) {
    const [cw, ch] = size(), ins = insets(), s = cw / w;
    const sy = ins.top + fy * Math.max(80, ch - ins.top - ins.bottom);
    return { x: cx - cw / 2 / s, y: cy - sy / s, w };
  }
  function fitView() {
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    const bx0 = Math.min(...xs) - 200, bx1 = Math.max(...xs) + 200, by0 = Math.min(...ys) - 205, by1 = Math.max(...ys) + 150;
    const [cw, ch] = size(), ins = insets(), ah = Math.max(120, ch - ins.top - ins.bottom);
    const s = Math.min(cw / (bx1 - bx0), ah / (by1 - by0));
    fitW = cw / s;
    return viewFor((bx0 + bx1) / 2, (by0 + by1) / 2, fitW);
  }
  const MIN_W = 360;
  const maxW = () => Math.max(fitW * 1.3, 900);
  function clamp(v) {
    const [cw, ch] = size();
    const w = Math.max(MIN_W, Math.min(maxW(), v.w)), h = (w * ch) / cw;
    let cx = v.x + w / 2, cy = v.y + h / 2;
    cx = Math.max(BOX.x0 + 150, Math.min(BOX.x1 - 150, cx));
    cy = Math.max(BOX.y0 + 150, Math.min(BOX.y1 - 100, cy));
    return { x: cx - w / 2, y: cy - h / 2, w };
  }
  function fly(t, ms = 900, done) {
    cancelAnimationFrame(anim);
    if (REDUCED()) ms = 1;
    const s = { ...V }, t0 = performance.now();
    const dist = Math.hypot(t.x - s.x, t.y - s.y);
    (function step(now) {
      const k = Math.min(1, (now - t0) / ms), e = ease(k);
      const lift = Math.sin(Math.PI * k) * Math.min(220, dist * 0.18);
      const w = s.w + (t.w - s.w) * e + lift;
      // keep the interpolated centre on the straight line while the zoom "lifts"
      const [cw, ch] = size(), r = ch / cw;
      const cx = s.x + s.w / 2 + (t.x + t.w / 2 - s.x - s.w / 2) * e;
      const cy = s.y + (s.w * r) / 2 + (t.y + (t.w * r) / 2 - s.y - (s.w * r) / 2) * e;
      V = { x: cx - w / 2, y: cy - (w * r) / 2, w };
      apply();
      if (k < 1) anim = requestAnimationFrame(step);
      else { anim = 0; done && done(); }
    })(t0);
  }
  function zoomBy(f, px, py) {
    const [cw, ch] = size(), h = (V.w * ch) / cw;
    const nw = Math.max(MIN_W, Math.min(maxW(), V.w * f));
    const ax = px == null ? cw / 2 : px, ay = py == null ? ch / 2 : py;
    const ux = V.x + (ax / cw) * V.w, uy = V.y + (ay / ch) * h, nh = (nw * ch) / cw;
    V = clamp({ x: ux - (ax / cw) * nw, y: uy - (ay / ch) * nh, w: nw });
    applySoon();
  }
  function overview(ms = 800) { if (fitBtn) fitBtn.hidden = true; fly(fitView(), ms); }
  function focusView(id, fy = 0.42) { const n = node(id); return n ? viewFor(n.x, n.y - 20, Math.min(fitW, 820), fy) : fitView(); }

  /* ---------------- input ---------------- */
  const drag = { pts: new Map(), moved: false, start: null, last: null, dist: 0 };
  function bindInput() {
    const rel = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    svg.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag.pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (drag.pts.size === 1) { drag.moved = false; drag.start = [e.clientX, e.clientY]; drag.last = [e.clientX, e.clientY]; }
      if (drag.pts.size === 2) { const [a, b] = [...drag.pts.values()]; drag.dist = Math.hypot(a[0] - b[0], a[1] - b[1]); drag.moved = true; }
      if (anim) { cancelAnimationFrame(anim); anim = 0; }
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag.pts.has(e.pointerId)) return;
      drag.pts.set(e.pointerId, [e.clientX, e.clientY]);
      const [cw] = size();
      if (drag.pts.size >= 2) {
        const [a, b] = [...drag.pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const r = svg.getBoundingClientRect();
        if (drag.dist && d) zoomBy(drag.dist / d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
        drag.dist = d; interacted = true; return;
      }
      const dx = e.clientX - drag.last[0], dy = e.clientY - drag.last[1];
      drag.last = [e.clientX, e.clientY];
      if (!drag.moved && Math.hypot(e.clientX - drag.start[0], e.clientY - drag.start[1]) > 8) { drag.moved = true; svg.classList.add('mp-drag'); clearPress(); }
      if (drag.moved) { interacted = true; V = clamp({ x: V.x - (dx * V.w) / cw, y: V.y - (dy * V.w) / cw, w: V.w }); applySoon(); }
    });
    const up = (e) => {
      if (!drag.pts.has(e.pointerId)) return;
      drag.pts.delete(e.pointerId); drag.dist = 0;
      if (drag.pts.size === 1) drag.last = [...drag.pts.values()][0];
      if (!drag.pts.size) { svg.classList.remove('mp-drag'); setTimeout(() => (drag.moved = false), 0); clearPress(); }
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    svg.addEventListener('wheel', (e) => {
      e.preventDefault(); interacted = true;
      if (anim) { cancelAnimationFrame(anim); anim = 0; }
      const [x, y] = rel(e);
      zoomBy(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), x, y);
    }, { passive: false });
  }
  const clearPress = () => SB.$$('.mp-press', svg).forEach((g) => g.classList.remove('mp-press'));

  /* ---------------- drawing ---------------- */
  function buildDefs() {
    defs = S('defs', null, svg);
    defs.innerHTML = `
<radialGradient id="mp-seaG" cx="50%" cy="55%" r="75%"><stop offset="0" stop-color="#86dcec"/><stop offset=".6" stop-color="#5cc3dc"/><stop offset="1" stop-color="#3aa6c4"/></radialGradient>
<pattern id="mp-dots" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3" fill="#fff" opacity=".16"/><circle cx="31" cy="31" r="2" fill="#fff" opacity=".12"/></pattern>
<symbol id="mp-tree" viewBox="-30 -66 60 72" overflow="visible"><rect x="-5" y="-16" width="10" height="20" rx="4" fill="#9b6b44" stroke="#3b2a20" stroke-width="3"/><circle cx="0" cy="-34" r="23" fill="#6cc05a" stroke="#3b2a20" stroke-width="3.5"/><circle cx="-8" cy="-41" r="7" fill="#a3e07e"/><circle cx="9" cy="-28" r="3.5" fill="#f05a3c"/><circle cx="-6" cy="-24" r="3.5" fill="#ffc23d"/></symbol>
<symbol id="mp-pine" viewBox="-26 -70 52 76" overflow="visible"><rect x="-4" y="-10" width="8" height="14" rx="3" fill="#9b6b44" stroke="#3b2a20" stroke-width="3"/><path d="M0-64 22-8H-22Z" fill="#4fae6a" stroke="#3b2a20" stroke-width="3.5" stroke-linejoin="round"/><path d="M-6-44 2-54" stroke="#8fdc9c" stroke-width="5" stroke-linecap="round"/></symbol>
<symbol id="mp-flower" viewBox="-10 -10 20 20" overflow="visible"><g fill="#fff" stroke="#3b2a20" stroke-width="1.6"><circle cx="0" cy="-5" r="4"/><circle cx="5" cy="0" r="4"/><circle cx="0" cy="5" r="4"/><circle cx="-5" cy="0" r="4"/></g><circle r="3" fill="#ffc23d"/></symbol>
<symbol id="mp-house" viewBox="-36 -66 72 70" overflow="visible"><path d="M-27-30V2H27V-30" fill="#fff4e6" stroke="#3b2a20" stroke-width="3.5" stroke-linejoin="round"/><path d="M-35-26 0-60 35-26Z" fill="currentColor" stroke="#3b2a20" stroke-width="3.5" stroke-linejoin="round"/><rect x="-8" y="-18" width="16" height="20" rx="3" fill="#9b6b44" stroke="#3b2a20" stroke-width="3"/><rect x="11" y="-22" width="11" height="11" rx="2" fill="#bfe9f3" stroke="#3b2a20" stroke-width="2.5"/><rect x="14" y="-58" width="9" height="16" fill="#c9955f" stroke="#3b2a20" stroke-width="3"/></symbol>
<symbol id="mp-lamp" viewBox="-12 -64 24 68" overflow="visible"><rect x="-2.5" y="-40" width="5" height="44" rx="2" fill="#7a5a45" stroke="#3b2a20" stroke-width="2"/><circle cx="0" cy="-50" r="15" fill="#ffe680" opacity=".55"/><rect x="-9" y="-60" width="18" height="20" rx="6" fill="#ffc23d" stroke="#3b2a20" stroke-width="3"/><path d="M-9-52h18" stroke="#e09a10" stroke-width="2"/></symbol>
<symbol id="mp-flag" viewBox="-6 -120 70 124" overflow="visible"><rect x="-3" y="-112" width="6" height="114" rx="3" fill="#7a5a45" stroke="#3b2a20" stroke-width="2.5"/><circle cx="0" cy="-114" r="6" fill="#ffc23d" stroke="#3b2a20" stroke-width="2.5"/><path d="M3-106C20-114 36-96 58-104V-62C36-54 20-72 3-64Z" fill="currentColor" stroke="#3b2a20" stroke-width="3.5" stroke-linejoin="round"/><path d="M30-96l3.6 7.3 8 1.2-5.8 5.6 1.4 8L30-77.7 22.8-73.9l1.4-8-5.8-5.6 8-1.2Z" fill="#ffc23d" stroke="#3b2a20" stroke-width="2.4" stroke-linejoin="round"/></symbol>
<symbol id="mp-sign" viewBox="-40 -80 80 84" overflow="visible"><rect x="-26" y="-34" width="6" height="36" fill="#9b6b44" stroke="#3b2a20" stroke-width="2.5"/><rect x="20" y="-34" width="6" height="36" fill="#9b6b44" stroke="#3b2a20" stroke-width="2.5"/><rect x="-38" y="-74" width="76" height="40" rx="8" fill="#fffdf9" stroke="#3b2a20" stroke-width="3.5"/><text x="0" y="-46" text-anchor="middle" font-size="19" font-weight="900" fill="#3b2a20" font-family="PingFang TC,Noto Sans TC,Microsoft JhengHei,sans-serif">待開發</text><rect x="-30" y="-30" width="60" height="12" rx="3" fill="#ffc23d" stroke="#3b2a20" stroke-width="2.5"/><path d="M-22-30l-8 12M-8-30l-8 12M6-30l-8 12M20-30l-8 12" stroke="#3b2a20" stroke-width="4"/></symbol>
<symbol id="mp-rock" viewBox="-24 -18 48 30" overflow="visible"><path d="M-20 8C-22-4-10-14 0-14S22-4 20 8Z" fill="#d9cdbd" stroke="#3b2a20" stroke-width="3.5" stroke-linejoin="round"/><path d="M-8-8C-4-11 2-11 5-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></symbol>
<symbol id="mp-palm" viewBox="-40 -90 80 94" overflow="visible"><path d="M-2 2C-6-30 0-56 6-70" fill="none" stroke="#3b2a20" stroke-width="11" stroke-linecap="round"/><path d="M-2 2C-6-30 0-56 6-70" fill="none" stroke="#c9955f" stroke-width="5.5" stroke-linecap="round"/><path d="M6-70C-14-84-30-76-36-62-20-70-8-68 6-70ZM6-70C26-86 40-76 42-60 28-70 16-68 6-70ZM6-70C0-92 14-100 24-96 14-88 10-80 6-70ZM6-70C-6-62-14-46-12-34-4-48 0-58 6-70Z" fill="#5cc58a" stroke="#3b2a20" stroke-width="3" stroke-linejoin="round"/></symbol>
<symbol id="mp-cloud" viewBox="-110 -60 220 100" overflow="visible"><path d="M-90 30C-110 30-110 0-88-2-90-30-55-40-40-20-30-50 20-55 30-25 50-45 90-30 80 0 105 0 105 30 85 30Z" fill="#fff" stroke="#3b2a20" stroke-width="4" stroke-linejoin="round"/></symbol>
<symbol id="mp-fishS" viewBox="-30 -14 60 28" overflow="visible"><path d="M-18 0C-10-12 10-12 16 0 10 12-10 12-18 0ZM16 0 28-10V10Z" fill="#ffc23d" stroke="#3b2a20" stroke-width="3" stroke-linejoin="round"/><circle cx="-8" cy="-2" r="2.5" fill="#3b2a20"/></symbol>
<symbol id="mp-star" viewBox="-12 -12 24 24" overflow="visible"><path d="M0-11C1.5-3 3-1.5 11 0 3 1.5 1.5 3 0 11-1.5 3-3 1.5-11 0-3-1.5-1.5-3 0-11Z"/></symbol>`;
  }

  function drawSea() {
    gSea = S('g', null, world);
    S('rect', { x: -2400, y: -2400, width: 5800, height: 6400, fill: 'url(#mp-seaG)' }, gSea);
    S('rect', { x: -2400, y: -2400, width: 5800, height: 6400, fill: 'url(#mp-dots)' }, gSea);
    // wave ticks
    const wv = S('g', { class: 'mp-waves' }, gSea), r = rng(5);
    for (let i = 0; i < 70; i++) {
      const x = r() * 1500 - 250, y = r() * 1900 - 250;
      if (nodes.some((n) => Math.hypot((x - n.x) / (n.rx * 1.45), (y - n.y) / (n.ry * 1.7)) < 1)) continue;
      S('path', { d: `M${f1(x)},${f1(y)}q10,-9 20,0t20,0`, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.55 }, wv);
    }
    // twinkles
    const r2 = rng(41);
    for (let i = 0; i < 16; i++) {
      const x = r2() * 1100 - 50, y = r2() * 1600 - 60, s = 18 + r2() * 18;
      if (nodes.some((n) => Math.hypot((x - n.x) / (n.rx * 1.3), (y - n.y) / (n.ry * 1.5)) < 1)) continue;
      S('use', { href: '#mp-star', x: x - s / 2, y: y - s / 2, width: s, height: s, fill: '#fff', class: 'mp-tw', style: `animation-delay:${(-r2() * 3.2).toFixed(2)}s;animation-duration:${(2.6 + r2() * 2).toFixed(2)}s` }, gSea);
    }
    // tiny islets & fish
    [[60, 905, 46, 30, 1], [948, 1235, 54, 34, 2], [930, 400, 40, 26, 0], [92, 1470, 50, 30, 3]].forEach(([x, y, rx, ry, k]) => {
      const b = blob(rx, ry, 300 + k, 0.14, 48);
      const g = S('g', { transform: `translate(${x} ${y})` }, gSea);
      S('path', { d: smooth(b(1.35)), fill: '#a9e7f0', opacity: 0.7 }, g);
      S('path', { d: smooth(b(1, 10)), fill: '#c9955f', stroke: '#3b2a20', 'stroke-width': 4 }, g);
      S('path', { d: smooth(b(1)), fill: '#f8e1aa', stroke: '#3b2a20', 'stroke-width': 4 }, g);
      if (k % 2) S('use', { href: '#mp-palm', x: -30, y: -78, width: 60, height: 84 }, g);
      else S('use', { href: '#mp-rock', x: -16, y: -14, width: 32, height: 20 }, g);
    });
    [[150, 640, 0], [870, 760, 1], [520, 1530, 0], [900, 60, 1]].forEach(([x, y, flip]) => {
      const g = S('g', { transform: `translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}` }, gSea);
      S('use', { href: '#mp-fishS', x: -24, y: -11, width: 48, height: 22, class: 'mp-fish' }, g);
    });
    // compass
    const c = S('g', { transform: 'translate(905 1500) scale(.72)' }, gSea);
    S('circle', { r: 62, fill: '#fff4e6', stroke: '#3b2a20', 'stroke-width': 5 }, c);
    S('path', { d: 'M0-50 12 0 0 50-12 0Z', fill: '#fff', stroke: '#3b2a20', 'stroke-width': 4, 'stroke-linejoin': 'round' }, c);
    S('path', { d: 'M0-50 12 0H-12Z', fill: '#f05a3c', stroke: '#3b2a20', 'stroke-width': 4, 'stroke-linejoin': 'round' }, c);
    T('N', { y: -72, 'text-anchor': 'middle', 'font-family': 'ui-rounded,system-ui,sans-serif', 'font-weight': 900, 'font-size': 32, fill: '#fff', stroke: '#3b2a20', 'stroke-width': 6, 'paint-order': 'stroke' }, c);
  }

  function drawRoute() {
    gRoute = S('g', null, world);
    segs = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
      const bend = (i % 2 ? 1 : -1) * Math.min(70, L * 0.18);
      const p = S('path', { d: `M${a.x},${a.y + 30}Q${f1(mx - (dy / L) * bend)},${f1(my + (dx / L) * bend + 30)} ${b.x},${b.y + 30}`, class: 'mp-seg' }, gRoute);
      segs.push({ p, a: a.id, b: b.id });
    }
  }

  function drawIslands() {
    gIsl = S('g', null, world);
    [...nodes].sort((a, b) => a.y - b.y).forEach((n) => {
      const m = n.home ? homeMeta() : metaOf(n.id);
      const color = m.color || '#5cc58a';
      const g = S('g', { class: 'mp-isl', transform: `translate(${n.x} ${n.y})`, tabindex: 0, role: 'button', 'data-id': n.id,
        'aria-label': n.home ? `${m.name}・我的成長` : `${m.name}・${m.service || ''}` }, gIsl);
      n.el = g;
      S('ellipse', { class: 'mp-glow', cx: 0, cy: 6, rx: n.rx * 1.45, ry: n.ry * 1.55 }, g);
      const body = S('g', { class: 'mp-body' }, g);
      const b = blob(n.rx, n.ry, hash(n.id) % 9999, 0.11);
      S('path', { d: smooth(b(1.22)), fill: '#a9e7f0', opacity: 0.75 }, body);
      S('path', { d: smooth(b(1.12)), fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-dasharray': '26 18', 'stroke-linecap': 'round', class: 'mp-ring', opacity: 0.9 }, body);
      S('path', { d: smooth(b(1.12)), fill: 'none', stroke: '#ffd54d', 'stroke-width': 7, 'stroke-dasharray': '4 16', 'stroke-linecap': 'round', class: 'mp-goldring' }, body);
      S('path', { d: smooth(b(1, 22)), fill: '#2d8aa8', opacity: 0.55 }, body);
      S('path', { d: smooth(b(1, 13)), fill: '#c9955f', stroke: '#3b2a20', 'stroke-width': 4.5 }, body);
      S('path', { d: smooth(b(1)), fill: '#f8e1aa', stroke: '#3b2a20', 'stroke-width': 4.5 }, body);
      const gr = S('g', { class: 'mp-grass' }, body);
      S('path', { d: smooth(b(0.86, -4)), fill: mix(color, '#ffffff', 0.5), stroke: '#3b2a20', 'stroke-width': 4 }, gr);
      S('path', { d: smooth(b(0.6, -14)), fill: mix(color, '#ffffff', 0.72), opacity: 0.7 }, gr);
      // illustration + emoji fallback
      const art = S('g', { class: 'mp-art' }, body);
      const iw = n.home ? 200 : 224;
      const emo = T(m.emoji || '🏝️', { x: 0, y: 6, 'text-anchor': 'middle', 'font-size': n.home ? 96 : 110, class: 'mp-emoji' }, art);
      const img = S('image', { href: `assets/img/${m.img || 'island-' + n.id}.png`, x: -iw / 2, y: -iw + 54, width: iw, height: iw, style: 'display:none', preserveAspectRatio: 'xMidYMid meet' }, art);
      probe(m.img || 'island-' + n.id).then((ok) => {
        if (!ok) return;
        // the illustration is a whole floating island → sit it on the sand bank, a bit bigger, no procedural grass
        const big = n.home ? 236 : 268;
        img.setAttribute('x', -big / 2); img.setAttribute('y', -big / 2 - 34); img.setAttribute('width', big); img.setAttribute('height', big);
        img.style.display = ''; emo.style.display = 'none'; g.classList.add('mp-hasimg');
      });
      S('g', { class: 'mp-deco' }, body);
      // recommended tag
      // recommended tag sits on the channel side of the island, pointing at it
      const side = n.x < 500 ? 1 : -1;
      const tag = S('g', { class: 'mp-tag', transform: `translate(${side * (n.rx + 40)} -96)` }, g);
      const ti = S('g', { class: 'mp-tag-in' }, tag);
      S('path', { d: side > 0 ? 'M-54-34l-24 14 24 8Z' : 'M54-34l24 14-24 8Z', fill: '#f05a3c', stroke: '#3b2a20', 'stroke-width': 4, 'stroke-linejoin': 'round' }, ti);
      S('rect', { x: -58, y: -46, width: 116, height: 48, rx: 24, fill: '#f05a3c', stroke: '#3b2a20', 'stroke-width': 4.5 }, ti);
      T('★ 推薦', { x: 0, y: -12, 'text-anchor': 'middle', fill: '#fff', style: 'font:900 26px var(--round)' }, ti);
      // pill
      drawPill(n, m, g);
      // interaction
      g.addEventListener('pointerdown', () => g.classList.add('mp-press'));
      g.addEventListener('click', () => { g.classList.remove('mp-press'); if (!drag.moved) tap(n.id); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(n.id); } });
      shown[n.id] = -1;
    });
  }

  function drawPill(n, m, g) {
    const name = m.name || n.id, fs = 30;
    const tw = [...name].reduce((s, c) => s + (/[\x00-\xff]/.test(c) ? fs * 0.6 : fs), 0);
    const dotsW = n.home ? 0 : 4 * 19 + 8;
    const w = 54 + tw + dotsW + 22, y = n.ry + 30, x0 = -w / 2 + 14;
    const p = S('g', { class: 'mp-pill', transform: `translate(0 ${y})` }, g);
    S('rect', { class: 'mp-pill-bg', x: x0, y: -25, width: w, height: 50, rx: 25 }, p);
    const c = S('g', { class: 'mp-pnum' }, p);
    S('circle', { cx: x0, cy: 0, r: 27, fill: n.home ? '#ffc23d' : '#f05a3c', stroke: '#3b2a20', 'stroke-width': 4.5, class: 'mp-pnum-c' }, c);
    if (n.home) T('🏠', { x: x0, y: 10, 'text-anchor': 'middle', 'font-size': 26 }, c);
    else T(String(n.idx + 1), { x: x0, y: 9, 'text-anchor': 'middle', class: 'mp-num' }, c);
    T(name, { x: x0 + 38, y: 10, class: 'mp-name' }, p);
    if (!n.home) {
      const dx = x0 + 38 + tw + 18;
      for (let i = 0; i < 4; i++) S('circle', { class: 'mp-dot', cx: dx + i * 19, cy: 0, r: 7 }, p);
    }
  }

  /* ---------------- construction levels ---------------- */
  // items: [minLevel, kind, x, y, scale]; drawn in y-order on top of the illustration
  const BUILD = [
    [0, 'sign', 92, 58, 1, true],
    [1, 'tree', -136, 4, 1], [1, 'pine', -112, 38, 0.9], [1, 'flower', -62, 80, 1], [1, 'flower', -40, 92, 0.8],
    [2, 'house', 128, 22, 1],
    [3, 'lamp', -86, 84, 1], [3, 'lamp', 84, 88, 1], [3, 'flower', 50, 98, 0.9], [3, 'tree', 150, -36, 0.75],
    [4, 'flag', 112, -60, 1], [4, 'flower', -96, 70, 0.9], [4, 'flower', 116, 76, 0.9],
  ];
  const DIM = { tree: [60, 72, 0.92], pine: [52, 76, 0.92], flower: [20, 20, 0.5], house: [72, 70, 0.94], lamp: [24, 68, 0.94], flag: [70, 124, 0.97], sign: [80, 84, 0.95] };
  function drawBuild(n, pop) {
    const lv = n.home ? 4 : level(n.id), prev = shown[n.id];
    const deco = SB.$('.mp-deco', n.el); deco.innerHTML = '';
    const m = n.home ? homeMeta() : metaOf(n.id), color = m.color || '#5cc58a';
    const sx = n.rx / RX;
    BUILD.filter(([min, , , , , only0]) => !n.home && (only0 ? lv === 0 : lv >= min && min > 0))
      .sort((a, b) => a[3] - b[3])
      .forEach(([min, kind, x, y, s]) => {
        const [w, h, base] = DIM[kind];
        const W = w * s * 1.15, H = h * s * 1.15;
        const u = S('use', { href: '#mp-' + kind, x: f1(x * sx - W / 2), y: f1(y - H * base), width: f1(W), height: f1(H), color: kind === 'flag' ? '#f05a3c' : mix(color, '#3b2a20', 0.08) }, deco);
        if (pop && min > prev) { u.classList.add('mp-pop'); u.style.animationDelay = (min - Math.max(prev, 0)) * 0.12 + 's'; }
      });
    n.el.classList.toggle('mp-lv0', lv === 0 && !n.home);
    n.el.classList.toggle('mp-lv4', lv === 4 && !n.home);
    SB.$$('.mp-dot', n.el).forEach((d, i) => d.classList.toggle('on', i < lv));
    if (!n.home) {
      const c = SB.$('.mp-pnum-c', n.el), t = SB.$('.mp-num', n.el);
      c.setAttribute('fill', lv === 4 ? '#5cc58a' : '#f05a3c');
      t.textContent = lv === 4 ? '✓' : String(n.idx + 1);
      n.el.setAttribute('aria-label', `${m.name}・建設 ${lv}/4`);
    }
    shown[n.id] = lv;
  }

  function refresh() {
    const rec = recommended();
    nodes.forEach((n) => {
      if (!n.el) return;
      if (!pending.has(n.id) && shown[n.id] !== (n.home ? 4 : level(n.id))) drawBuild(n, false);
      n.el.classList.toggle('mp-rec', n.id === rec);
      n.el.classList.toggle('mp-cur', n.id === SB.state.current);
    });
    segs.forEach((s) => {
      const doneA = s.a === 'home' || level(s.a) > 0, doneB = level(s.b) > 0;
      s.p.classList.toggle('on', s.b === rec && doneA);
      s.p.classList.toggle('done', doneA && doneB && s.b !== rec);
    });
    // if nothing built yet the first leg is the active one
    if (rec && !segs.some((s) => s.p.classList.contains('on'))) {
      const s = segs.find((x) => x.b === rec); if (s) s.p.classList.add('on');
    }
    renderHud();
  }

  /* ---------------- celebration (deferred until map is visible) ---------------- */
  let celebT = 0;
  const mapCovered = () => !!document.querySelector('.sb-ov, .sb-sheet.on, .sb-modal-back');
  function scheduleCelebrate() {
    clearTimeout(celebT);
    celebT = setTimeout(() => {
      if (!pending.size) return;
      if (mapCovered()) return scheduleCelebrate();
      const ids = [...pending]; pending.clear();
      ids.forEach((id, i) => setTimeout(() => celebrate(id), i * 500));
    }, 450);
  }
  function celebrate(id) {
    const n = node(id); if (!n || !n.el) return;
    drawBuild(n, true); refresh();
    if (REDUCED()) return;
    const body = SB.$('.mp-body', n.el);
    body.classList.remove('mp-bump'); void body.getBoundingClientRect(); body.classList.add('mp-bump');
    setTimeout(() => body.classList.remove('mp-bump'), 1000);
    const fx = S('g', { transform: `translate(${n.x} ${n.y - 60})` }, gFx);
    const cols = ['#ffc23d', '#fff', '#f05a3c', '#5cc58a', '#4fb6e3'];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3, d = 120 + Math.random() * 90, s = 22 + Math.random() * 20;
      const u = S('use', { href: '#mp-star', x: -s / 2, y: -s / 2, width: s, height: s, class: 'mp-burst', style: `--dx:${f1(Math.cos(a) * d)}px;--dy:${f1(Math.sin(a) * d * 0.8)}px;animation-delay:${(Math.random() * 0.12).toFixed(2)}s` }, fx);
      u.setAttribute('fill', cols[i % cols.length]);
      u.setAttribute('stroke', '#3b2a20'); u.setAttribute('stroke-width', 1.5);
    }
    const lv = level(id);
    T(lv === 4 ? '完全建設！' : `Lv ${lv}！`, { x: 0, y: -110, 'text-anchor': 'middle', class: 'mp-lvup' }, fx);
    setTimeout(() => fx.remove(), 1600);
  }

  /* ---------------- boat ---------------- */
  function drawBoat() {
    gBoat = S('g', { class: 'mp-boat', 'aria-hidden': 'true' }, world);
    S('ellipse', { class: 'mp-ripple', cx: 0, cy: 0, rx: 62, ry: 18 }, gBoat);
    S('ellipse', { class: 'mp-ripple b', cx: 0, cy: 0, rx: 62, ry: 18 }, gBoat);
    boatInner = S('g', null, gBoat);
    const bob = S('g', { class: 'mp-boat-bob' }, boatInner);
    const emo = T('🚣', { x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 84 }, bob);
    const img = S('image', { href: 'assets/img/shiba-boat.png', x: -72, y: -128, width: 144, height: 144, style: 'display:none' }, bob);
    probe('shiba-boat').then((ok) => { if (ok) { img.style.display = ''; emo.style.display = 'none'; } });
  }
  const dockOf = (n) => [n.x + n.dock[0], n.y + n.dock[1]];
  function placeBoat(id) {
    cancelAnimationFrame(boatAnim);
    const n = node(id) || nodes[0];
    boatPos = dockOf(n);
    gBoat.setAttribute('transform', `translate(${f1(boatPos[0])} ${f1(boatPos[1])})`);
    boatInner.removeAttribute('transform');
  }
  /** sails along the docks of the islands between `from` and `to` in route order; returns duration (ms) */
  function sail(from, to) {
    cancelAnimationFrame(boatAnim);
    const order = nodes.map((n) => n.id);
    let ia = order.indexOf(from), ib = order.indexOf(to);
    if (ib < 0) return 0;
    if (ia < 0) ia = 0;
    const pts = [boatPos.slice()];
    const step = ib >= ia ? 1 : -1;
    for (let i = ia + step; step > 0 ? i <= ib : i >= ib; i += step) pts.push(dockOf(nodes[i]));
    if (ia === ib) pts.push(dockOf(nodes[ib]));
    // drop near-duplicate first point
    if (pts.length > 2 && Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) < 30) pts.splice(1, 1);
    const end = pts[pts.length - 1];
    if (Math.hypot(end[0] - boatPos[0], end[1] - boatPos[1]) < 2) return 0;
    const path = S('path', { d: smooth(pts, false) }, defs);
    const L = path.getTotalLength();
    const dur = REDUCED() ? 1 : Math.max(650, Math.min(1700, 380 + L * 1.1));
    const t0 = performance.now();
    let last = boatPos.slice();
    (function step2(now) {
      const k = Math.min(1, (now - t0) / dur), e = ease(k);
      const p = path.getPointAtLength(e * L);
      const dx = p.x - last[0];
      boatPos = [p.x, p.y]; last = boatPos;
      gBoat.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)})`);
      if (Math.abs(dx) > 0.2) boatInner.setAttribute('transform', `rotate(${Math.max(-10, Math.min(10, dx * 1.5)).toFixed(1)})`);
      if (k < 1) boatAnim = requestAnimationFrame(step2);
      else { boatInner.removeAttribute('transform'); path.remove(); }
    })(t0);
    return dur;
  }

  /* ---------------- island tap ---------------- */
  function tap(id) {
    if (busy) return;
    busy = true;
    const from = SB.state.current || 'home';
    if (id === 'home') { SB.state.current = 'home'; SB.save && SB.save(); }
    else if (SB.visit) SB.visit(id);
    const dur = sail(from, id);
    const camMs = Math.max(650, Math.min(1000, dur || 650));
    fly(clamp(focusView(id, 0.36)), camMs);
    refresh();
    setTimeout(() => {
      busy = false;
      if (id === 'home') {
        if (SB.learn && typeof SB.learn.openGrowth === 'function') SB.learn.openGrowth();
        else SB.toast && SB.toast('「我的成長」準備中', '🚧');
      } else if (SB.panel && typeof SB.panel.open === 'function') SB.panel.open(id);
    }, Math.min(dur || 0, camMs) + 80);
  }

  /* ---------------- HUD ---------------- */
  let hudBar, hudTxt, hudCoin, fitBtn;
  function buildHud() {
    if (!hud) return;
    hud.innerHTML = '';
    hud.classList.add('mp-hud');
    const h = SB.h;
    hudBar = h('i'); hudTxt = h('em', { style: 'font-style:normal' });
    hudCoin = h('div', { class: 'mp-coin', role: 'status', 'aria-label': '柴寶幣' }, h('span', { class: 'ic' }, '🪙'), h('b', { class: 'sb-coin-num' }, SB.fmt(SB.state.coins || 0)));
    fitBtn = h('button', { class: 'mp-fit', 'aria-label': '看整個群島', title: '看整個群島', hidden: true, onclick: () => { interacted = false; overview(700); fitBtn.hidden = true; } }, '🧭');
    hud.append(
      h('div', { class: 'mp-brand' },
        h('span', { class: 'mp-brand-pup' }, SB.img('shiba-head', '柴寶')),
        h('div', { class: 'mp-brand-t' }, h('b', null, '柴寶島'),
          h('span', { class: 'mp-build', 'aria-label': '島嶼建設進度' }, h('span', { class: 'mp-bar' }, hudBar), hudTxt))),
      h('div', { class: 'mp-hud-r' },
        h('button', { type: 'button', class: 'mp-coin mp-info', 'aria-label': '遊玩指南', onclick: () => SB.learn.openGuide({ classic: true }) }, 'i'),
        hudCoin,
        h('button', { class: 'mp-grow', onclick: () => (SB.learn && SB.learn.openGrowth ? SB.learn.openGrowth() : SB.toast('「我的成長」準備中', '🚧')) },
          h('span', { class: 'ic' }, '📈'), h('span', null, '我的成長'))),
      fitBtn);
    renderHud();
  }
  function renderHud() {
    if (!hudBar) return;
    const ids = islands().map((i) => i.id), max = ids.length * 4;
    const tot = ids.reduce((s, id) => s + level(id), 0);
    hudBar.style.width = (max ? (tot / max) * 100 : 0) + '%';
    hudTxt.textContent = `建設 ${tot}/${max}`;
  }

  /* ---------------- build / rebuild ---------------- */
  function build() {
    cancelAnimationFrame(boatAnim);
    svg.innerHTML = '';
    layout();
    buildDefs();
    world = S('g', null, svg);
    drawSea();
    drawRoute();
    drawIslands();
    drawBoat();
    gFx = S('g', { 'pointer-events': 'none' }, world);
    const cg = S('g', { 'pointer-events': 'none', opacity: 0.85 }, world), r3 = rng(77);
    for (let i = 0; i < 3; i++) {
      const y = 160 + i * 520 + r3() * 160, s = 0.6 + r3() * 0.4, dur = 70 + r3() * 50;
      const c = S('g', { class: 'mp-cloud', style: `animation-duration:${dur.toFixed(1)}s;animation-delay:${(-r3() * dur).toFixed(1)}s` }, cg);
      S('use', { href: '#mp-cloud', x: -110 * s, y: y - 60 * s, width: 220 * s, height: 100 * s }, c);
    }
    nodes.forEach((n) => drawBuild(n, false));
    placeBoat(node(SB.state.current) ? SB.state.current : 'home');
    refresh();
  }

  function refit() { if (!interacted) { cancelAnimationFrame(anim); anim = 0; V = fitView(); apply(); } else { V = clamp(V); apply(); } }

  SB.map = {
    init(mapWrapEl, hudEl) {
      SB.css('mp', CSS);
      wrap = mapWrapEl; hud = hudEl;
      svg = S('svg', { class: 'mp-svg', role: 'application', 'aria-label': '柴寶島群島地圖', xmlns: NS });
      wrap.innerHTML = ''; wrap.append(svg);
      buildHud();
      build();
      bindInput();
      V = fitView(); apply();
      requestAnimationFrame(refit);
      setTimeout(refit, 160);
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => refit());
        ro.observe(svg);
        const dock = document.getElementById('dock'); if (dock) ro.observe(dock);
      } else window.addEventListener('resize', refit);
      // show the 🧭 button once the user wanders off
      const markMoved = () => { if (fitBtn && interacted) fitBtn.hidden = false; };
      svg.addEventListener('pointerup', markMoved); svg.addEventListener('wheel', markMoved, { passive: true });

      SB.on('progress', (d) => {
        if (d && d.island && d.leveledUp) { pending.add(d.island); scheduleCelebrate(); }
        refresh();
      });
      SB.on('coins', () => { if (!hudCoin || REDUCED()) return; hudCoin.classList.remove('mp-ding'); void hudCoin.offsetWidth; hudCoin.classList.add('mp-ding'); });
      SB.on('profile', () => { pending.clear(); build(); interacted = false; overview(700); });
      SB.on('reset', () => { pending.clear(); busy = false; build(); interacted = false; V = fitView(); apply(); });
      SB.on('nav', (d) => {
        const id = d && d.island;
        if (!id || !node(id)) { interacted = false; overview(700); return; }
        if (id === 'home') { interacted = false; overview(700); return; }
        busy = false; tap(id);
      });
    },
    focus(id) {
      if (!svg) return;
      interacted = true; if (fitBtn) fitBtn.hidden = false;
      fly(clamp(focusView(id)), 800);
    },
    overview() { if (svg) { interacted = false; overview(700); } },
  };
})();
