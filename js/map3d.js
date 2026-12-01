import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { islandBase, islandFloor, buildings, landscaping, steppingStone, plaza, ocean, WATER_Y,
  sailboat, shibaJetSki, offerBalloon, paymentPier, lighthouseBeam, rockyIslet, seabird, CAMPUS_YAW } from './city-models.js';
import { createPixelRenderer, shoreGlow } from './pixel-renderer.js';
import { createWalkers } from './walkers.js';

const SB = (window.SB = window.SB || {});

/* ============================================================
   基本常數與工具
   ============================================================ */
const R = 5;                      // 六角形外接圓半徑
const GAP = 6.1;                  // 島與島之間的水道寬
const D = Math.sqrt(3) * R + GAP; // 相鄰島中心距
const DEG = Math.PI / 180;
const ISO_EL = 34 * DEG;          // 2.5D 正交俯角
const START_YAW = CAMPUS_YAW;
const ISO_DIST = 90;              // 相機離中心距離
const DEFS = [
  { id: 'uni',     name: '財寶大學', a: null, r: 0 },
  { id: 'savings', name: '存錢果園', a: -30,  r: 1 },
  { id: 'payment', name: '支付港口', a: 30,   r: 1 },
  { id: 'credit',  name: '信用卡山', a: 90,   r: 1 },
  { id: 'invest',  name: '投資森林', a: 150,  r: 1 },
  { id: 'loan',    name: '貸款峽谷', a: 210,  r: 1 },
  { id: 'insure',  name: '保險燈塔', a: 270,  r: 1 },
  { id: 'fx',      name: '外匯島',   a: 0,    r: Math.sqrt(3) },
  { id: 'trust',   name: '信託島',   a: 180,  r: Math.sqrt(3) },
];

function getIslandName(id) {
  if (id === 'uni') return '財寶大學';
  if (id === 'fx') return '外匯島';
  if (id === 'trust') return '信託島';
  if (SB.DATA && Array.isArray(SB.DATA.islands)) {
    const f = SB.DATA.islands.find((i) => i.id === id);
    if (f && f.name) return f.name;
  }
  const d = DEFS.find((x) => x.id === id);
  return d ? d.name : id;
}

const FUNC_IDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
// 島嶼資料標記 preview:true 才視為預覽島（目前沒有；外匯島、信託島已完整開放）
function isPreviewIsland(id) {
  const d = SB.islandData && SB.islandData(id);
  return !!(d && d.preview);
}

function getEnvLevel(id) {
  if (typeof SB.envLevel === 'function') {
    return Math.min(3, Math.max(0, SB.envLevel(id) | 0));
  }
  if (typeof SB.islandLevel === 'function') {
    return Math.min(3, Math.max(0, SB.islandLevel(id) | 0));
  }
  const isl = SB.state && SB.state.islands && SB.state.islands[id];
  if (isl) {
    let k = 0;
    if (isl.read) k++;
    if (isl.game > 0) k++;
    if (isl.quiz >= 70) k++;
    if (isl.task) k++;
    return Math.min(3, k);
  }
  return 0;
}

function getHoldLevel(id) {
  if (typeof SB.holdLevel === 'function') {
    return Math.min(3, Math.max(0, SB.holdLevel(id) | 0));
  }
  const h = SB.state && SB.state.holdings && SB.state.holdings[id];
  return h != null ? Math.min(3, Math.max(0, h | 0)) : 0;
}

function isHeld(id) {
  if (typeof SB.isHeld === 'function') {
    return !!SB.isHeld(id);
  }
  return getHoldLevel(id) > 0;
}

function getUniEnvLevel() {
  let sum = 0;
  for (const id of FUNC_IDS) sum += getEnvLevel(id);
  return Math.min(3, Math.max(0, Math.round(sum / FUNC_IDS.length)));
}

/* ============================================================
   補間動畫系統
   ============================================================ */
const tweens = [];
const nowSec = () => performance.now() / 1000;
function tween(dur, delay, fn, done, tag) {
  tweens.push({ t0: nowSec() + delay, dur, fn, done, tag });
}
function cancelTween(tag) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    if (tweens[i].tag === tag) tweens.splice(i, 1);
  }
}
const easeOutBack = (p) => {
  const c1 = 1.5, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
const easeInOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

/* ============================================================
   CSS 樣式（前綴 .m3-，彰銀 e財寶 風格：白膠囊、無框、浮動陰影）
   ============================================================ */
const CSS = `
.m3-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 0;
  pointer-events: none;
}
.m3-hud > * {
  pointer-events: auto;
}
.m3-brand {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  background: #ffffff;
  border: none;
  border-radius: var(--r-pill, 999px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 4px 14px 4px 4px;
}
.m3-brand-pup {
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 50%;
  background: var(--chb-yellow, #FFC72C);
  border: none;
  overflow: hidden;
  display: grid;
  place-items: center;
}
.m3-brand-pup img {
  width: 112%;
  height: 112%;
  object-fit: cover;
  object-position: 50% 20%;
}
.m3-brand-t {
  min-width:0; max-width:min(32vw,160px); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  font: 600 17px/1 var(--round, PingFang TC, system-ui, sans-serif);
  color: var(--ink, #333333);
  letter-spacing: .02em;
}
.m3-hud-r {
  display: flex;
  align-items: center;
  gap: 8px;
}
.m3-coin {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 40px;
  padding: 0 12px 0 8px;
  background: #ffffff;
  border: none;
  border-radius: var(--r-pill, 999px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  font: 700 14px var(--num, ui-rounded, system-ui, sans-serif);
  color: var(--ink, #333333);
}
.m3-info { width:40px;height:40px;flex:none;padding:0;justify-content:center;color:var(--brown);font:bold 18px Georgia,serif;cursor:pointer }
@media(max-width:359px){.m3-hud{padding-inline:5px}.m3-hud-r{gap:3px}.m3-brand{padding-right:6px;gap:3px}.m3-brand-pup{width:28px;height:28px}.m3-grow-btn{padding-inline:5px}}
.m3-coin-ic {
  font-size: 16px;
  line-height: 1;
}
.m3-grow-btn {
  display: flex;
  align-items: center;
  justify-content:center;
  height: 40px;
  padding: 0 13px;
  border-radius: var(--r-pill, 999px);
  background: var(--chb-yellow,#FFC72C);
  border: none;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  font: 600 13px var(--round, PingFang TC, system-ui, sans-serif);
  color: var(--ink, #333333);
  cursor: pointer;
  white-space: nowrap;
  transition: opacity .15s;
}
.m3-grow-btn:active {
  opacity: .85;
}

.m3-labels {
  display: block;
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 5;
}
.m3-submerged {position:absolute;transform:translate(-50%,-50%);font:600 11px/1 system-ui;color:#986655;opacity:.68;white-space:nowrap;pointer-events:none}
.m3-offer {position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;padding:0;
  border:0;background:transparent;pointer-events:auto;color:#fff;font:700 9px/1 system-ui,sans-serif;
  white-space:nowrap;text-shadow:0 1px 2px #872b23;cursor:pointer}
.m3-offer:focus-visible{outline:2px solid #842e27;border-radius:50%;outline-offset:-4px}
.m3-offer:focus-visible,.m3-offer:hover{font-weight:900}
.m3-pill {
  display:none !important;
  position: absolute;
  transform: translate(-50%, -100%);
  padding: 4px 10px;
  background: #ffffff;
  border: none;
  border-radius: var(--r-pill, 999px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  font: 600 12px/1.2 var(--round, PingFang TC, system-ui, sans-serif);
  color: var(--ink, #333333);
  white-space: nowrap;
  pointer-events: auto;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: opacity .2s, transform .1s;
  user-select: none;
  -webkit-user-select: none;
}
.m3-pill:hover {
  transform: translate(-50%, -105%);
}
.m3-pill.m3-pill-dim {
  opacity: 0.85;
  background: rgba(255, 255, 255, 0.9);
}
.m3-pill-stat {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
}
.m3-pill-prev-btn {
  border: none;
  border-radius: var(--r-pill, 999px);
  background: var(--chb-yellow, #FFC72C);
  font: 600 11px var(--round, PingFang TC, system-ui, sans-serif);
  padding: 2px 8px;
  cursor: pointer;
  color: var(--ink, #333333);
  transition: opacity .15s;
}
.m3-pill-prev-btn:active {
  opacity: .85;
}

.m3-rot-btns {
  position: absolute;
  right: 12px;
  bottom: calc(var(--tab-h, 88px) + 12px);
  display: flex;
  gap: 8px;
  z-index: 10;
  pointer-events: auto;
}
.m3-rot-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #ffffff;
  border: none;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  font: 700 15px var(--num, ui-rounded, system-ui, sans-serif);
  color: var(--ink, #333333);
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: opacity .15s;
  user-select: none;
}
.m3-rot-btn:active {
  opacity: .85;
}
`;

/* ============================================================
   實體狀態模組
   ============================================================ */
let wrapEl = null, hudBox = null;
let renderer = null, scene = null, ortho = null, ctl2 = null;
let islandRoot = null, islands = [], islandMap = {};
let highlighted = null, pixelRenderer = null;
let walkers = null, sea = null, links = [];
let vessels = [], balloons = [];
let reefs = [], birds = [], flock = null, nextFlight = 10;
const sunkY = WATER_Y - .35;
const smooth = (a,b,v) => THREE.MathUtils.smoothstep(v,a,b);
let labelsContainer = null, rotWrapEl = null, hudCoinEl = null;
let dirty = true, ro = null;
let animRaf = 0, simT = 0, lastTime = nowSec(), wheelGoal = null;
let hudNameEl = null, draggingMap = false, settlingPan = false;
const OVERVIEW_ZOOM = 1.2;
const ZOOM_REBOUND = .035;

function limitPan(dt) {
  const target = ctl2.target;
  const yaw = Math.atan2(ortho.position.x-target.x,ortho.position.z-target.z);
  const cosine = Math.cos(yaw), sine = Math.sin(yaw);
  const across = target.x*cosine-target.z*sine;
  const forward = target.x*sine+target.z*cosine;
  const limitX = Math.max(0,(ortho.right-ortho.left)/(2*ortho.zoom)-6.5);
  const limitZ = Math.min(D*1.2,Math.max(0,(ortho.top-ortho.bottom)/(2*ortho.zoom)-5.7)/Math.sin(ISO_EL));
  const extra = draggingMap && !SB.REDUCED ? .58/ortho.zoom : 0;
  const dx = THREE.MathUtils.clamp(across,-limitX-extra,limitX+extra)-across;
  const dz = THREE.MathUtils.clamp(forward,-limitZ-extra,limitZ+extra)-forward;
  const easing = settlingPan && !SB.REDUCED && Math.hypot(dx,dz)>.012 ? 1-Math.exp(-20*dt) : 1;
  const x = (dx*cosine+dz*sine)*easing, z = (-dx*sine+dz*cosine)*easing;
  target.x += x; target.z += z;
  ortho.position.x += x; ortho.position.z += z;
  if (easing === 1) settlingPan = false;
}

function orthoFrame(cw, ch) {
  // 依目前方位投影島心，並留出海岸、最高建築及上下方操作鈕的空間。
  const yaw = Math.atan2(ortho.position.x - ctl2.target.x, ortho.position.z - ctl2.target.z);
  let extentX = 0, extentZ = 0;
  for (const { group, footprint } of islands) {
    const { x, z } = group.position;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    extentX = Math.max(extentX, Math.abs(x * cos - z * sin) + footprint.x * Math.abs(cos) + footprint.z * Math.abs(sin));
    extentZ = Math.max(extentZ, Math.abs(x * sin + z * cos) + footprint.x * Math.abs(sin) + footprint.z * Math.abs(cos));
  }
  const sky = extentZ * Math.sin(ISO_EL) + 8;
  const shore = extentZ * Math.sin(ISO_EL) + 3;
  const topInset = hudBox.offsetTop + hudBox.offsetHeight + 6;
  const bottomInset = ch - rotWrapEl.offsetTop + 8;
  const unit = Math.max(2 * extentX / Math.max(1, cw - 16),
    (sky + shore) / Math.max(ch * 0.4, ch - topInset - bottomInset));
  const centerY = (sky - shore + (topInset - bottomInset) * unit) / 2;
  Object.assign(ortho, { left: -cw * unit / 2, right: cw * unit / 2,
    top: centerY + ch * unit / 2, bottom: centerY - ch * unit / 2 });
  ortho.updateProjectionMatrix();
}

const VIEW_COUNT = 6;
let viewStop = 0;

function rotateView(dir) {
  if (!ctl2.enabled) return;
  cancelTween('view');
  viewStop = (viewStop + dir + VIEW_COUNT) % VIEW_COUNT;
  const goal = START_YAW + viewStop * 2 * Math.PI / VIEW_COUNT;
  const start = Math.atan2(ortho.position.x - ctl2.target.x, ortho.position.z - ctl2.target.z);
  const delta = Math.atan2(Math.sin(goal - start), Math.cos(goal - start));
  function place(yaw) {
    const radius = ISO_DIST * Math.cos(ISO_EL);
    ortho.position.set(radius * Math.sin(yaw), ISO_DIST * Math.sin(ISO_EL), radius * Math.cos(yaw)).add(ctl2.target);
    ortho.lookAt(ctl2.target);
    orthoFrame(wrapEl.clientWidth, wrapEl.clientHeight);
    dirty = true;
  }
  if (SB.REDUCED) place(goal);
  else tween(0.55, 0, p => place(p === 1 ? goal : start + delta * easeInOut(p)), null, 'view');
}

function moveTarget(destTarget, destZoom, duration) {
  settlingPan = false;
  cancelTween('zoom_edge');
  cancelTween('wheel');
  wheelGoal = null;
  cancelTween('cam_target');
  const startTarget = ctl2.target.clone();
  const startZoom = ortho.zoom;
  tween(duration, 0, (p) => {
    const e = easeInOut(p);
    // 相機和中心點同步平移，保留使用者拖曳後的方向與俯角。
    ortho.position.sub(ctl2.target);
    ctl2.target.lerpVectors(startTarget, destTarget, e);
    ortho.position.add(ctl2.target);
    ortho.zoom = startZoom + (destZoom - startZoom) * e;
    ortho.updateProjectionMatrix();
    dirty = true;
  }, null, 'cam_target');
}

function flyToOverview() {
  moveTarget(new THREE.Vector3(0, 1, 0), OVERVIEW_ZOOM, 0.65);
}

function focus(id) {
  const s = islandMap[id];
  if (!s) {
    flyToOverview();
    return;
  }
  const destTarget = new THREE.Vector3(s.group.position.x, 1, s.group.position.z);
  moveTarget(destTarget, Math.max(1.35, ortho.zoom), 0.6);
}

function onIslandClick(id) {
  const island = islandMap[id];
  if (!island) return;
  if (id === 'uni') {
    focus(id);
    if (SB.learn && typeof SB.learn.openUniversity === 'function') {
      SB.learn.openUniversity();
    } else if (typeof SB.toast === 'function') {
      SB.toast('財寶大學準備中', '🎓');
    }
  } else if (isPreviewIsland(id)) {
    focus(id);
    if (SB.panel && typeof SB.panel.openPreview === 'function') {
      SB.panel.openPreview(id);
    } else if (typeof SB.toast === 'function') {
      SB.toast(`${island.name}準備中`, '🚧');
    }
  } else {
    focus(id);
    if (typeof SB.visit === 'function') SB.visit(id, { source: 'organic' });
    if (SB.panel && typeof SB.panel.open === 'function') SB.panel.open(id);
  }
}

function triggerPreview(id) {
  const s = islandMap[id];
  if (!s || id === 'uni') return;
  clearTimeout(s.previewTimer);
  s.previewTimer = setTimeout(() => {
    s.previewTimer = null;
    updateIslandVisual(s);
  }, 3000);
  updateIslandVisual(s);
  if (typeof SB.toast === 'function') {
    SB.toast(`${s.name} 持有外觀預覽（約3秒）`, '✨');
  }
}

function updatePillContent(s) {
  if (!s.pillEl) return;
  const id = s.id;
  const isUni = id === 'uni';
  const isPreviewOnly = isPreviewIsland(id);
  const envLv = isUni ? getUniEnvLevel() : getEnvLevel(id);
  const holdLv = isUni ? 2 : (isPreviewOnly ? 0 : getHoldLevel(id));
  const held = isUni ? true : (isPreviewOnly ? false : isHeld(id));

  s.pillEl.classList.toggle('m3-pill-dim', !held && !isUni);

  if (isUni) {
    s.pillEl.innerHTML = `<span class="m3-pill-name">${s.name}</span><span class="m3-pill-stat">🌿${envLv}</span>`;
  } else if (isPreviewOnly) {
    s.pillEl.innerHTML = `<span class="m3-pill-name">${s.name}</span><button class="m3-pill-prev-btn" data-prev="${id}">預覽</button>`;
  } else if (held) {
    s.pillEl.innerHTML = `<span class="m3-pill-name">${s.name}</span><span class="m3-pill-stat">🏠${holdLv}</span><span class="m3-pill-stat">🌿${envLv}</span>`;
  } else {
    s.pillEl.innerHTML = `<span class="m3-pill-name">${s.name}</span><span class="m3-pill-stat">🌿${envLv}</span><button class="m3-pill-prev-btn" data-prev="${id}">預覽</button>`;
  }
}

function replaceModel(island, slot, model, animate) {
  const tag = island.id + '/' + slot;
  cancelTween(tag);
  const previous = island[slot];
  if (previous) {
    island.group.remove(previous);
    if (previous.isMesh) previous.geometry.dispose();
    if (previous.userData.shared) previous.material.dispose();
  }
  pixelRenderer.tag(model, island.outlineId);
  island.group.add(model);
  island[slot] = model;
  if (animate && model.isMesh && !SB.REDUCED) {
    const height = model.scale.y;
    model.scale.y = height * .84;
    tween(.36, 0, p => { model.scale.y = height * (.84 + .16 * easeOutBack(p)); }, null, tag);
  }
}

function updateIslandVisual(s, popAnimation = false) {
  const campus = s.id === 'uni';
  const env = campus ? getUniEnvLevel() : getEnvLevel(s.id);
  const hold = campus ? 1 : (s.previewTimer ? 3 : getHoldLevel(s.id));
  const holdingChanged = hold !== s.hold;
  if (holdingChanged) {
    replaceModel(s, 'building', buildings(s.id, hold), popAnimation && s.developed && !s.rising);
    if (s.id === 'insure') {
      if (s.beam) {
        s.group.remove(s.beam);
        s.beam.geometry.dispose();
        s.beam.material.dispose();
      }
      s.beam = hold ? lighthouseBeam(hold) : null;
      if (s.beam) s.group.add(s.beam);
    }
    s.hold = hold;
  }
  if (env !== s.env || holdingChanged) {
    replaceModel(s, 'garden', landscaping(s.id, env, hold), popAnimation);
    s.env = env;
  }
  const developed = campus || hold > 0 || env > 0;
  if (s.developed !== developed) {
    s.rising = s.developed === false && developed && !SB.REDUCED && !s.previewTimer;
    s.developed = developed;
    s.elapsed = s.rising ? 0 : 3;
    s.label.hidden = developed;
    s.hit.visible = !developed || s.rising;
  }
  s.road.visible = campus || hold >= 2;
  if (s.pier) s.pier.visible = hold > 0;
  updatePillContent(s);
  dirty = true;
}

/* ---------- 延後播放升級動畫：等蓋住地圖的頁面都關掉 ---------- */
const pendingGrow = new Set();
let growTimer = null;
function mapCovered() {
  if (document.querySelector('.sb-ov.on, .sb-modal-back.on')) return true;
  const sh = document.querySelector('.sb-sheet.on');
  return !!(sh && !sh.querySelector('.lv-sheet')); // 示範用等級調整面板不算遮住
}
function queueGrow(id) {
  pendingGrow.add(id);
  if (growTimer) return;
  growTimer = setInterval(() => {
    if (mapCovered()) return;
    clearInterval(growTimer); growTimer = null;
    const ids = [...pendingGrow]; pendingGrow.clear();
    const list = ids.map((i) => islandMap[i]).filter(Boolean);
    if (!list.length) return;
    list.forEach(s => updateIslandVisual(s,true));
  }, 300);
}
function clearGrow() { pendingGrow.clear(); if (growTimer) { clearInterval(growTimer); growTimer = null; } }

function refresh() {
  clearGrow();
  islands.forEach((s) => updateIslandVisual(s, false));
  renderHud();
  dirty = true;
}

function renderHud() {
  if (hudNameEl) hudNameEl.textContent = SB.state?.profile?.name?.trim() || '柴寶島';
  if (!hudCoinEl) return;
  const coins = SB.state && SB.state.coins != null ? SB.state.coins : 0;
  hudCoinEl.textContent = typeof SB.fmt === 'function' ? SB.fmt(coins) : String(coins);
}

/* ============================================================
   場景建立與主迴圈
   ============================================================ */
const _p = new THREE.Vector3();

function setupScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfff3ee);
  links = [];
  const hitShape = new THREE.CircleGeometry(R,6,Math.PI/2).rotateX(-Math.PI/2);
  const hitMat = new THREE.MeshBasicMaterial({visible:false});
  islandRoot = new THREE.Group();
  scene.add(islandRoot);
  const base = islandBase();
  const floor = islandFloor();
  islands = DEFS.map((d,index) => {
    const outlineId = index + 1;
    const group = new THREE.Group(), angle = d.a * DEG;
    group.position.set(Math.sin(angle) * D * d.r, 0, Math.cos(angle) * D * d.r);
    if (d.id === 'uni') group.scale.setScalar(1.36);
    group.userData.islandId = d.id;
    const glow = shoreGlow(R);
    const road = plaza();
    const land = base.clone();
    const pavement = floor.clone();
    const pier = d.id === 'payment' ? paymentPier() : null;
    pixelRenderer.tag(land, outlineId);
    pixelRenderer.tag(pavement, outlineId, false);
    pixelRenderer.tag(road, outlineId);
    group.add(land, pavement, road, glow);
    if (pier) {
      pixelRenderer.tag(pier, outlineId);
      group.add(pier);
    }
    const hit = new THREE.Mesh(hitShape,hitMat);
    hit.position.copy(group.position); hit.position.y=WATER_Y;
    hit.userData.islandId=d.id; scene.add(hit);
    const label=document.createElement('span');
    label.className='m3-submerged'; label.textContent='未開發';
    labelsContainer.appendChild(label);
    islandRoot.add(group);
    const pillEl = document.createElement('div');
    pillEl.className = 'm3-pill';
    pillEl.dataset.id = d.id;
    labelsContainer.appendChild(pillEl);
    const reach = R * 1.08 * group.scale.x;
    return { id: d.id, outlineId, name: getIslandName(d.id), def: d, group, glow, pillEl, road, pier, hit, label,
      footprint: { x: reach * .866, z: reach } };
  });
  islandMap = Object.fromEntries(islands.map(s => [s.id, s]));
  sea=ocean(islands);
  scene.add(sea.mesh);
  // Connect neighbouring quays, including the two outer districts.
  let stoneId = islands.length;
  for (const [i, a] of islands.entries()) {
    for (const b of islands.slice(i + 1)) {
      const start = a.group.position, end = b.group.position;
      const length = start.distanceTo(end);
      if (length > D + .01) continue;
      const direction = end.clone().sub(start).normalize();
      const pierA = start.clone().addScaledVector(direction, 4.55 * a.group.scale.x);
      const pierB = end.clone().addScaledVector(direction, -4.55 * b.group.scale.x);
      const types = ['box', 'hex', 'slab'];
      const pattern = (a.outlineId * 3 + b.outlineId * 5) % 7;
      const count = 2 + pattern % 3;
      const stones = [];
      for (let i = 0; i < count; i++) {
        const variant = (pattern + i) % types.length;
        const length = pierA.distanceTo(pierB) / count * [.61,.73,.55][variant];
        const stone = steppingStone(length, [.80,1.15,.98][variant], types[variant]);
        pixelRenderer.tag(stone, ++stoneId);
        stone.position.lerpVectors(pierA,pierB,(i+.5)/count);
        stone.rotation.y=Math.atan2(direction.x,direction.z)+(variant-1)*.12;
        scene.add(stone); stones.push(stone);
      }
      links.push({a,b,stones});
    }
  }
  const islet = rockyIslet();
  reefs = [];
  for (let i=0;i<19;i++) {
    const angle = i*2.399963;
    const radius = [29,34,40,47,54][i%5];
    const scale = [.46,1.12,.66,1.36,.84,.55][i%6];
    const rock = islet.clone();
    rock.position.set(Math.sin(angle)*radius,WATER_Y+.27*scale,Math.cos(angle)*radius);
    rock.rotation.y = angle+.38;
    rock.scale.set(scale,scale*(.56+i%3*.18),scale);
    pixelRenderer.tag(rock,++stoneId);
    scene.add(rock);
    reefs.push({mesh:rock, height:rock.position.y, phase:angle});
  }
  vessels = [
    { mesh:sailboat(), x:-8, z:22, heading:1.57, travel:1.25, phase:0 },
    { mesh:sailboat(), x:18, z:-8, heading:-.6, travel:1.65, phase:2 },
    { mesh:shibaJetSki(), x:6.9, z:-22, heading:1.23, travel:2.9, phase:.5 },
  ];
  for (const vessel of vessels) {
    pixelRenderer.tag(vessel.mesh, ++stoneId);
    scene.add(vessel.mesh);
  }
  balloons = [
    { x:-8, z:6, y:14.3, stripe:0xf88e83, base:0xcc4d48, title:'行動支付回饋', detail:'模擬活動期間，首次用 e 財寶完成一筆行動支付，可領 50 點體驗點數。' },
    { x:11.6, z:-9, y:15.2, stripe:0x82bbc8, base:0x357f92, title:'數位帳戶轉帳優惠', detail:'模擬活動期間，每月提供 3 次跨行轉帳手續費折抵。' },
  ].map(offer => {
    const mesh = offerBalloon(offer.stripe,offer.base);
    pixelRenderer.tag(mesh, ++stoneId);
    scene.add(mesh);
    const button = SB.h('button', { type:'button', class:'m3-offer',
      'aria-label':`銀行優惠：${offer.title}`, onclick:() => SB.modal({
        title:`優惠｜${offer.title}`,
        content:SB.h('div', null, SB.h('p', null, offer.detail),
          SB.h('p', {class:'sb-muted'}, '模擬活動內容，僅供遊戲體驗。')),
        buttons:[{ label:'關閉', cls:'alt' }],
      }) }, '優惠');
    labelsContainer.appendChild(button);
    return { ...offer, mesh, button };
  });
  flock = null; nextFlight = 10;
  birds = Array.from({length:3},(_,index)=>{
    const bird=seabird();
    const id=++stoneId;
    bird.group.traverse(mesh=>pixelRenderer.tag(mesh,id));
    bird.group.visible=false;
    bird.group.scale.setScalar(1.12-.09*index);
    scene.add(bird.group);
    return bird;
  });
}

// Only an emerging model gets a private fading material; steady districts share paint.
function reveal(model,alpha) {
  if (!model?.isMesh) return;
  model.visible=alpha>0;
  if (alpha>0 && alpha<1) {
    if (!model.userData.shared) {
      model.userData.shared=model.material;
      const fading=model.material.clone();
      fading.onBeforeCompile=model.material.onBeforeCompile;
      fading.transparent=true;
      model.material=fading;
    }
    model.material.opacity=alpha;
  } else if (model.userData.shared) {
    model.material.dispose();
    model.material=model.userData.shared;
    delete model.userData.shared;
  }
}

function updateAnims(t, dt) {
  const motionTime = SB.REDUCED ? 0 : t;
  sea.time.value = motionTime;
  for (const [i,s] of islands.entries()) {
    if (s.rising && !mapCovered()) {
      s.elapsed = Math.min(3,s.elapsed+dt);
      s.rising = s.elapsed < 3;
    }
    const p = s.elapsed, up = s.developed ? smooth(.27,1.98,p) : 0;
    s.hit.visible = !s.developed || (s.rising && up < .3);
    const settle = .075*Math.sin(Math.PI*smooth(1.63,2.28,p));
    const bob = SB.REDUCED ? 0 : .067*Math.sin(t*(.82+i%3*.08)+i*.91)*smooth(2.28,3,p);
    s.group.position.y = THREE.MathUtils.lerp(sunkY,0,up) + (s.developed ? settle+bob : 0);
    s.group.visible = s.developed && up > 0;
    sea.shores[i].w=up;
    sea.pulses[i]=s.rising ? Math.min(1,p/2.5) : 0;
    const gardenAlpha = smooth(1.93,2.36,p), houseAlpha=smooth(2.23,2.94,p);
    reveal(s.garden,gardenAlpha);
    reveal(s.building,houseAlpha);
    if (s.beam) {
      s.beam.visible = houseAlpha > .95;
      s.beam.position.y = s.beam.userData.lampHeight * s.building.scale.y;
      s.beam.rotation.y = -motionTime*.72-.64;
    }
    const crew = s.developed && houseAlpha >= 1 ? Math.min(2,s.hold) : 0;
    if (crew !== s.crew) { walkers?.setCrew(s.id,crew); s.crew=crew; }
    const opacity = s.glow.material.uniforms.opacity;
    const target = s === highlighted || s.touchGlowUntil > lastTime ? .48 : 0;
    opacity.value = SB.REDUCED ? target : THREE.MathUtils.damp(opacity.value,target,target?12:9,dt);
    s.glow.visible = opacity.value>.006;
    if (!s.developed) s.label.style.opacity = (.64+opacity.value*.6).toFixed(2);
  }
  for(const {a,b,stones} of links) {
    const latest = a.elapsed <= b.elapsed ? a : b;
    stones.forEach((stone,i) => {
      const order=latest===a ? stones.length-1-i : i;
      const p=smooth(1.56+order*.19,2.34+order*.19,latest.elapsed);
      stone.visible = a.developed && b.developed && p>0;
      const shoreHeight=THREE.MathUtils.lerp(a.group.position.y,b.group.position.y,(i+.5)/stones.length);
      stone.position.y = THREE.MathUtils.lerp(sunkY,-.04+shoreHeight,p);
    });
  }
  for (const {mesh,x,z,heading,travel,phase} of vessels) {
    const progress = Math.sin(motionTime*.33+phase);
    mesh.position.set(x + progress * travel * Math.sin(heading),
      WATER_Y+.072+.042*Math.sin(motionTime+phase), z + progress * travel * Math.cos(heading));
    mesh.rotation.y = heading + .28 * Math.sin(motionTime*.22+phase);
  }
  balloons.forEach(({mesh,x,y,z},i) => {
    mesh.position.set(x+.37*Math.sin(motionTime*.29+i), y+.23*Math.sin(motionTime*.55+i), z);
  });
  for (const {mesh,height,phase} of reefs) mesh.position.y=height+.053*Math.sin(motionTime*.78+phase);
  updateBirds(t);
  if (walkers) walkers.update(t, dt, ortho);
}

function updateBirds(t) {
  if (SB.REDUCED) return;
  const target=ctl2.target;
  if (t>=nextFlight) {
    const offset=ortho.position.clone().sub(target);
    const yaw=Math.atan2(offset.x,offset.z);
    flock={start:t,yaw,direction:Math.random()<.5?-1:1,altitude:8+Math.random()*7,
      depth:-12+Math.random()*23,x:target.x,z:target.z};
    nextFlight=t+27+Math.random()*6;
  }
  if (!flock) return;
  const travel=(t-flock.start)/6;
  for (const [i,{group,wings}] of birds.entries()) {
    const progress=travel-i*.032;
    group.visible=progress>0 && progress<1;
    if (!group.visible) continue;
    const along=(progress-.5)*96*flock.direction;
    const depth=flock.depth+i*.9+Math.sin(progress*Math.PI)*2;
    group.position.set(flock.x+along*Math.cos(flock.yaw)+depth*Math.sin(flock.yaw),
      flock.altitude-i*.36+.25*Math.sin(progress*8+i),flock.z-along*Math.sin(flock.yaw)+depth*Math.cos(flock.yaw));
    group.rotation.y=flock.yaw+flock.direction*Math.PI/2;
    const flap=.58*Math.sin(t*11+i*.94);
    wings[0].rotation.z=-flap; wings[1].rotation.z=flap;
  }
  if (travel>1.07) flock=null;
}

function updateLabels() {
  if (!wrapEl || !labelsContainer) return;
  const cw = wrapEl.clientWidth || 390;
  const ch = wrapEl.clientHeight || 700;
  for (const s of islands) {
    if (s.developed) continue;
    _p.copy(s.hit.position);
    _p.project(ortho);
    const screenX = ((_p.x + 1) / 2) * cw;
    const screenY = ((1 - _p.y) / 2) * ch;
    s.label.style.left = `${screenX.toFixed(1)}px`;
    s.label.style.top = `${screenY.toFixed(1)}px`;
  }
  for (const {mesh,button} of balloons) {
    _p.copy(mesh.position);
    _p.y += 2.55;
    _p.project(ortho);
    const x = (_p.x + 1) * cw / 2;
    const y = (1 - _p.y) * ch / 2;
    button.hidden = x < 19 || x > cw-19 || y < hudBox.offsetHeight+16 || y > ch-52 || Math.abs(_p.z)>1;
    button.style.left = `${x.toFixed(1)}px`;
    button.style.top = `${y.toFixed(1)}px`;
  }
}

let lastCamKey = '';
function loop() {
  animRaf = requestAnimationFrame(loop);
  if (!wrapEl || wrapEl.style.display === 'none' || document.hidden) {
    lastTime = nowSec();
    return;
  }
  const t = nowSec(), dt = Math.min(0.1, t - lastTime);
  lastTime = t;

  let active = false;
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    if (t < tw.t0) { active = true; continue; }
    const p = tw.dur > 0 ? Math.min(1, (t - tw.t0) / tw.dur) : 1;
    tw.fn(p);
    active = true;
    if (p >= 1) {
      tweens.splice(i, 1);
      tw.done && tw.done();
    }
  }

  ctl2.update();
  limitPan(dt);
  ortho.updateMatrixWorld();
  const ck = ortho.position.toArray().concat(ctl2.target.toArray(), ortho.zoom).map((v) => v.toFixed(3)).join();
  if (ck !== lastCamKey) {
    dirty = true;
    hoverNeedsUpdate = true;
    lastCamKey = ck;
  }

  simT += dt;
  updateAnims(simT, dt);
  updateLabels();

  if (hoverPoint && hoverNeedsUpdate) {
    setOutline(pickIsland(hoverPoint.clientX, hoverPoint.clientY));
    hoverNeedsUpdate = false;
  }
  pixelRenderer.draw(scene, ortho);
  dirty = false;
}

/* ============================================================
   輸入與點擊偵測（拖曳超過 6px 不算點擊）
   ============================================================ */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let hoverPoint = null, hoverNeedsUpdate = false;

function pickIsland(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height || clientX < rect.left || clientX > rect.right ||
      clientY < rect.top || clientY > rect.bottom) return null;
  ndc.set((clientX - rect.left) / rect.width * 2 - 1, 1 - (clientY - rect.top) / rect.height * 2);
  ortho.updateMatrixWorld();
  ray.setFromCamera(ndc, ortho);
  const meshes = [];
  for (const island of islands) {
    if (island.hit.visible) meshes.push(island.hit);
    island.group.traverseVisible((obj) => { if (obj.isMesh) meshes.push(obj); });
  }
  const hit = ray.intersectObjects(meshes,false).find(h => h.point.y >= WATER_Y-.01);
  if (!hit) return null;
  let group = hit.object;
  while (group.userData.islandId === undefined) group = group.parent;
  return islandMap[group.userData.islandId];
}

function setOutline(island) {
  highlighted = island;
}

function bindInteractions() {
  const dom = renderer.domElement;
  const pointers = new Set();
  let press = null;
  dom.style.cursor = 'grab';
  function clearHover() {
    hoverPoint = null;
    setOutline(null);
  }
  function movedOffTap(e) {
    return Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6;
  }
  dom.addEventListener('pointerdown', (e) => {
    if (!ctl2.enabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pointers.add(e.pointerId);
    clearHover();
    press = null;
    dom.style.cursor = 'grabbing';
    if (e.button !== 0 || pointers.size !== 1 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const island = pickIsland(e.clientX, e.clientY);
    press = { x: e.clientX, y: e.clientY, id: e.pointerId, island };
    setOutline(island);
  });
  dom.addEventListener('pointermove', (e) => {
    if (press && movedOffTap(e)) {
      press = null;
      clearHover();
    }
    if (e.pointerType === 'mouse' && !e.buttons && !pointers.size) {
      hoverPoint = { clientX: e.clientX, clientY: e.clientY };
      hoverNeedsUpdate = true;
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    press = null;
    clearHover();
    dom.style.cursor = pointers.size ? 'grabbing' : 'grab';
  }
  dom.addEventListener('pointercancel', endPointer);
  dom.addEventListener('lostpointercapture', (e) => {
    if (pointers.has(e.pointerId)) endPointer(e);
  });
  dom.addEventListener('pointerleave', clearHover);
  dom.addEventListener('pointerup', (e) => {
    const tapped = press && press.id === e.pointerId && !movedOffTap(e) ? press.island : null;
    endPointer(e);
    if (tapped && pickIsland(e.clientX, e.clientY) === tapped) {
      if (e.pointerType === 'touch' && !SB.REDUCED) tapped.touchGlowUntil = nowSec() + .12;
      onIslandClick(tapped.id);
    }
  });

  // 膠囊標籤與預覽按鈕點擊
  labelsContainer.addEventListener('click', (e) => {
    const prevBtn = e.target.closest('.m3-pill-prev-btn');
    if (prevBtn) {
      e.stopPropagation();
      const id = prevBtn.dataset.prev;
      triggerPreview(id);
      return;
    }
    const pill = e.target.closest('.m3-pill');
    if (pill) {
      const id = pill.dataset.id;
      onIslandClick(id);
    }
  });
}

/* ============================================================
   HUD 建立（柴寶頭像、標題「柴寶島」、柴寶幣、「我的成長」）
   ============================================================ */
function buildHud(hudEl) {
  if (!hudEl) return;
  hudEl.innerHTML = '';
  const coins = SB.state && SB.state.coins != null ? SB.state.coins : 0;
  const pupImg = typeof SB.img === 'function' ? SB.img('shiba-head', '柴寶') : '🐶';

  hudNameEl = SB.h('span', { class: 'm3-brand-t' });
  const brand = SB.h('div', { class: 'm3-brand' },
    SB.h('span', { class: 'm3-brand-pup' }, pupImg),
    hudNameEl
  );

  hudCoinEl = SB.h('b', { class: 'm3-coin-num' }, typeof SB.fmt === 'function' ? SB.fmt(coins) : String(coins));
  const coinBox = SB.h('div', { class: 'm3-coin', role: 'status', 'aria-label': '柴寶幣' },
    SB.h('span', { class: 'm3-coin-ic' }, '🪙'),
    hudCoinEl
  );

  const growBtn = SB.h('button', {
    class: 'm3-grow-btn',
    type: 'button',
    onclick: () => {
      if (SB.learn && typeof SB.learn.openGrowth === 'function') {
        SB.learn.openGrowth();
      } else if (typeof SB.toast === 'function') {
        SB.toast('「我的成長」準備中', '🚧');
      }
    }
  },
    '我的成長'
  );

  const hudWrap = SB.h('div', { class: 'm3-hud' },
    brand,
    SB.h('div', { class: 'm3-hud-r' },
      SB.h('button', { type: 'button', class: 'm3-coin m3-info', 'aria-label': '遊玩指南', onclick: () => SB.learn.openGuide() }, 'i'),
      coinBox, growBtn)
  );

  hudEl.appendChild(hudWrap);
}

/* ============================================================
   事件監聽
   ============================================================ */
let eventsBound = false;
function bindEvents() {
  if (eventsBound || typeof SB.on !== 'function') return;
  eventsBound = true;

  SB.on('progress', (data) => {
    if (data && data.island) {
      const s = islandMap[data.island];
      // 知識與行動升級島上景觀。任務多半在島嶼頁、財寶大學等頁面裡完成，
      // 那時地圖被蓋住看不到；先記下來，等頁面全部關掉再飛過去播長出來動畫
      if (s) { if (data.leveledUp && mapCovered()) queueGrow(s.id); else updateIslandVisual(s, true); }
      const uni = islandMap['uni'];
      if (uni) updateIslandVisual(uni, false);
    } else {
      refresh();
    }
  });

  SB.on('holding', (data) => {
    if (data && data.island) {
      const s = islandMap[data.island];
      if (s) { if (!s.developed && mapCovered()) queueGrow(s.id); else updateIslandVisual(s, true); }
    } else {
      refresh();
    }
  });

  SB.on('account', () => {
    refresh();
    flyToOverview();
  });

  SB.on('profile', () => {
    refresh();
  });

  SB.on('reset', () => {
    refresh();
  });

  SB.on('coins', (data) => {
    if (hudCoinEl) {
      const total = data && data.total != null ? data.total : (SB.state && SB.state.coins != null ? SB.state.coins : 0);
      hudCoinEl.textContent = typeof SB.fmt === 'function' ? SB.fmt(total) : String(total);
    }
  });

  SB.on('nav', (data) => {
    if (data && data.island && data.island !== 'home') {
      focus(data.island);
    } else {
      flyToOverview();
    }
  });
}

/* ============================================================
   初始化與對外 API
   ============================================================ */
function init(mapWrapEl, hudEl) {
  if (!mapWrapEl) return;
  wrapEl = mapWrapEl;
  hudBox = hudEl;

  // 注入樣式
  if (typeof SB.css === 'function') SB.css('m3', CSS);

  // 清空並準備容器
  wrapEl.innerHTML = '';

  // 建立標籤層
  labelsContainer = document.createElement('div');
  labelsContainer.className = 'm3-labels';
  wrapEl.appendChild(labelsContainer);

  // 建立左右視角旋轉按鈕
  rotWrapEl = SB.h('div', { class: 'm3-rot-btns' },
    SB.h('button', { class: 'm3-rot-btn', 'aria-label': '向左旋轉視角', onclick: (e) => { e.stopPropagation(); rotateView(-1); } }, '◀'),
    SB.h('button', { class: 'm3-rot-btn', 'aria-label': '向右旋轉視角', onclick: (e) => { e.stopPropagation(); rotateView(1); } }, '▶')
  );
  wrapEl.appendChild(rotWrapEl);

  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  pixelRenderer = createPixelRenderer(renderer);
  renderer.domElement.style.imageRendering = 'pixelated';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  wrapEl.appendChild(renderer.domElement);

  // 2.5D 正交相機
  ortho = new THREE.OrthographicCamera(-20, 20, 30, -30, 0.5, 220);
  ortho.zoom = OVERVIEW_ZOOM;

  // 左鍵和單指都只平移，旋轉由右下按鈕控制。
  ctl2 = new OrbitControls(ortho, renderer.domElement);
  Object.assign(ctl2, {
    enableRotate: false,
    enableZoom: false,
    enableDamping: !SB.REDUCED, dampingFactor:.18,
    mouseButtons: { LEFT: THREE.MOUSE.PAN, MIDDLE: null, RIGHT: null },
    touches: { ONE: THREE.TOUCH.PAN, TWO: null },
    minZoom: OVERVIEW_ZOOM - ZOOM_REBOUND,
    maxZoom: 3.0,
    screenSpacePanning: false,
    enabled: true,
  });
  ctl2.addEventListener('start', () => {
    draggingMap = true;
    settlingPan = false;
    cancelTween('cam_target');
  });
  ctl2.addEventListener('end', () => {
    draggingMap = false;
    settlingPan = true;
  });
  renderer.domElement.addEventListener('wheel', e => {
    e.preventDefault();
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?wrapEl.clientHeight:1);
    if (dy>0 && ortho.zoom<=OVERVIEW_ZOOM && wheelGoal===null) {
      if (!SB.REDUCED && !tweens.some(tween => tween.tag === 'zoom_edge')) {
        cancelTween('cam_target');
        tween(.29,0,p=>{
          ortho.zoom=OVERVIEW_ZOOM-ZOOM_REBOUND*Math.sin(Math.PI*p);
          ortho.updateProjectionMatrix();
        },null,'zoom_edge');
      }
      return;
    }
    cancelTween('zoom_edge');
    wheelGoal=THREE.MathUtils.clamp((wheelGoal??ortho.zoom)*Math.exp(-THREE.MathUtils.clamp(dy,-300,300)*.0012),OVERVIEW_ZOOM,ctl2.maxZoom);
    const start=ortho.zoom,end=wheelGoal;
    cancelTween('cam_target'); cancelTween('wheel');
    tween(SB.REDUCED?0:.26,0,p=>{
      ortho.zoom=THREE.MathUtils.lerp(start,end,1-(1-p)**3);ortho.updateProjectionMatrix();
    },()=>{wheelGoal=null;},'wheel');
  },{passive:false});
  viewStop = 0;
  ctl2.target.set(0, 1, 0);

  // 初始相機位置
  ortho.position.set(Math.sin(START_YAW)*Math.cos(ISO_EL)*ISO_DIST, Math.sin(ISO_EL)*ISO_DIST, Math.cos(START_YAW)*Math.cos(ISO_EL)*ISO_DIST).add(ctl2.target);
  ortho.lookAt(ctl2.target);


  // 建立場景物件
  setupScene();

  // 建立工作人員走動系統
  if (walkers) {
    walkers.dispose();
    walkers = null;
  }
  walkers = createWalkers(THREE, scene, islands);

  // 綁定 HUD
  buildHud(hudBox);

  // 綁定點擊事件
  bindInteractions();

  // 綁定 SB 事件
  bindEvents();

  // ResizeObserver 依 mapWrapEl 尺寸縮放
  const handleResize = (w, h) => {
    if (w <= 0 || h <= 0) return;
    pixelRenderer.resize(w, h);
    orthoFrame(w, h);
    dirty = true;
  };
  const initW = wrapEl.clientWidth || 390;
  const initH = wrapEl.clientHeight || 700;
  handleResize(initW, initH);

  if (ro) ro.disconnect();
  ro = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const cr = entry.contentRect;
      if (cr.width > 0 && cr.height > 0) {
        handleResize(cr.width, cr.height);
      }
    }
  });
  ro.observe(wrapEl);

  // 繪製初始雙軸狀態
  refresh();

  // 啟動主迴圈
  if (animRaf) cancelAnimationFrame(animRaf);
  lastTime = nowSec();
  loop();
}

/* ============================================================
   接管 Shim 並掛上真實 API
   ============================================================ */
const pending = SB.map && SB.map._shim ? SB.map._pending : null;

SB.map = {
  init,
  focus,
  refresh,
  overview: flyToOverview,
};

// 處理先前在 shim 排隊的呼叫
if (pending) {
  if (pending.initArgs) {
    init(pending.initArgs[0], pending.initArgs[1]);
  }
  if (pending.focusQueue && pending.focusQueue.length) {
    const lastFocus = pending.focusQueue[pending.focusQueue.length - 1];
    focus(lastFocus);
  }
  if (pending.refreshCount > 0) {
    refresh();
  }
}
