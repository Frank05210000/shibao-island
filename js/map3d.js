import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { islandBase, islandFloor, buildings, landscaping, plaza, ocean, WATER_Y,
  sailboat, shibaJetSki, shibaCaptainBoat, goalLandmark, routeBuoy, questFlag,
  offerBalloon, paymentPier, lighthouseBeam, rockyIslet, seabird, CAMPUS_YAW } from './city-models.js?v=quest-20261202';
import { createPixelRenderer, shoreGlow } from './pixel-renderer.js?v=quest-20261202';
import { createWalkers } from './walkers.js?v=quest-20261202';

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
  { id: 'uni',     name: '柴寶金融學堂', a: null, r: 0 },
  { id: 'savings', name: '存錢果園', a: -30,  r: 1 },
  { id: 'payment', name: '支付港口', a: 30,   r: 1 },
  { id: 'credit',  name: '信用卡山', a: 90,   r: 1 },
  { id: 'invest',  name: '投資森林', a: 150,  r: 1 },
  { id: 'loan',    name: '貸款峽谷', a: 210,  r: 1 },
  { id: 'insure',  name: '保險燈塔', a: 270,  r: 1 },
  { id: 'fx',      name: '外匯島',   a: 0,    r: Math.sqrt(3) },
  { id: 'trust',   name: '信託島',   a: 180,  r: Math.sqrt(3) },
  { id: 'goal',    name: '人生目標', a: null, r: 0 },
];

const START_COS = Math.cos(START_YAW);
const START_SIN = Math.sin(START_YAW);
function screenToWorld(sx, sy) {
  // sx: 畫面右方為正；sy: 畫面上方（遠離相機）為正
  return { x: sx * START_COS - sy * START_SIN, z: -sx * START_SIN - sy * START_COS };
}

// 固定 owner id 區間（1..255），避免情境切換重複遞增造成溢位
const REEF_ID_BASE = 11;       // 11..29
const VESSEL_ID_BASE = 30;     // 30..32
const BALLOON_ID_BASE = 33;    // 33..34
const BIRD_ID_BASE = 35;       // 35..37
const CAPTAIN_BOAT_ID = 38;
const FLAG_ID = 39;
const BUOY_ID_BASE = 40;       // 40..120

// 情境 S 形主線（下→上）與兩側支線座標（以畫面對齊座標計算，相鄰島心距均 >= 19.6 > D）
const ROUTE_MAIN_SLOTS = [
  [-5, -44], // 0: 起點港（柴寶金融學堂）
  [ 6, -27], // 1: 主線第 1 站
  [-6,  -9], // 2: 主線第 2 站
  [ 6,   9], // 3: 主線第 3 站
  [-6,  27], // 4: 主線第 4 站
  [ 5,  45], // 5: 終點目標島
];
const ROUTE_SIDE_SLOTS = [
  [-16, -26],
  [ 17,  -9],
  [-17,   9],
  [ 16,  27],
];
// 未選情境時的鬆散群島座標（相鄰島心距均 >= 15.5 > D）
const LOOSE_SLOTS = {
  uni:     [  0,   0],
  savings: [-12, -11],
  payment: [ 12, -13],
  credit:  [-15,   6],
  invest:  [ 15,   4],
  loan:    [-11,  21],
  insure:  [ 11,  19],
  fx:      [  1, -26],
  trust:   [  0,  32],
  goal:    [  0,  46],
};

function currentScenarioId() {
  return (SB.quest && typeof SB.quest.scenarioId === 'function') ? SB.quest.scenarioId() : null;
}

function layoutFor(scenarioId) {
  const sc = scenarioId && SB.quest && typeof SB.quest.scenario === 'function'
    ? SB.quest.scenario(scenarioId)
    : null;
  const out = {};
  if (sc && Array.isArray(sc.route) && sc.route.length) {
    const mainIds = sc.route.map((r) => r.island);
    const sideIds = FUNC_IDS.filter((id) => !mainIds.includes(id));
    out.uni = screenToWorld(ROUTE_MAIN_SLOTS[0][0], ROUTE_MAIN_SLOTS[0][1]);
    mainIds.forEach((id, i) => {
      const slot = ROUTE_MAIN_SLOTS[i + 1] || [0, -10 + i * 16];
      out[id] = screenToWorld(slot[0], slot[1]);
    });
    const goalSlot = ROUTE_MAIN_SLOTS[ROUTE_MAIN_SLOTS.length - 1];
    out.goal = screenToWorld(goalSlot[0], goalSlot[1]);
    sideIds.forEach((id, i) => {
      const slot = ROUTE_SIDE_SLOTS[i] || [(i % 2 ? 17 : -17), -18 + i * 14];
      out[id] = screenToWorld(slot[0], slot[1]);
    });
    return out;
  }
  for (const d of DEFS) {
    const slot = LOOSE_SLOTS[d.id] || [0, 0];
    out[d.id] = screenToWorld(slot[0], slot[1]);
  }
  return out;
}

function getIslandName(id) {
  if (id === 'uni') return '柴寶金融學堂';
  if (id === 'goal') {
    const sc = SB.quest && typeof SB.quest.scenario === 'function' ? SB.quest.scenario() : null;
    return (sc && sc.goal && sc.goal.label) || '人生目標';
  }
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

// D019：理財馬拉松不分使用者階級，地圖一律呈現滿級外觀（環境 3＋持有 3）。
// 真實等級仍保留在 SB.state（成長護照、銀行端使用），只有地圖畫法不看它。
const DISPLAY_MAX_LEVEL = true;

function getEnvLevel(id) {
  if (DISPLAY_MAX_LEVEL) return 3;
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
  if (DISPLAY_MAX_LEVEL) return 3;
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
.m3-back { cursor: pointer; padding: 0 16px 0 10px; height: 40px; gap: 4px; font: inherit; }
.m3-back:active { transform: scale(.96); }
.m3-back-ic { font: 700 24px/1 var(--round, PingFang TC, system-ui, sans-serif); color: var(--chb-red, #C82B24); margin-top: -2px; }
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
  position: absolute;
  transform: translate(-50%, 0);
  padding: 2px 7px;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(51, 51, 51, 0.08);
  border-radius: 11px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .09);
  font: 600 10px/1.2 var(--round, PingFang TC, system-ui, sans-serif);
  color: var(--ink, #333333);
  white-space: nowrap;
  pointer-events: auto;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  transition: opacity .2s, transform .1s, box-shadow .2s;
  user-select: none;
  -webkit-user-select: none;
}
.m3-pill[hidden] {
  display: none !important;
}
.m3-pill:hover {
  transform: translate(-50%, -2px);
}
.m3-pill.m3-pill-dim {
  opacity: 0.9;
  background: rgba(255, 255, 255, 0.92);
}
.m3-pill.m3-pill-is-next {
  box-shadow: 0 0 0 2px var(--chb-yellow, #FFC72C), 0 4px 12px rgba(0, 0, 0, .14);
  z-index: 2;
}
.m3-pill-row {
  display: flex;
  align-items: center;
  gap: 3px;
}
.m3-pill-stat {
  display: inline-flex;
  align-items: center;
  font-size: 10px;
}
.m3-pill-quest {
  font-size: 9.5px;
  line-height: 1.2;
  color: #7c5c4b;
  display: flex;
  align-items: center;
  gap: 3px;
}
.m3-pill-quest.is-done {
  color: #1f7a6f;
  font-weight: 700;
}
.m3-pill-next {
  color: var(--chb-red, #D9322B);
  font-weight: 700;
}
.m3-pill-prev-btn {
  border: none;
  border-radius: var(--r-pill, 999px);
  background: var(--chb-yellow, #FFC72C);
  font: 600 9.5px/1.1 var(--round, PingFang TC, system-ui, sans-serif);
  padding: 2px 6px;
  cursor: pointer;
  color: var(--ink, #333333);
  transition: opacity .15s;
}
.m3-pill-prev-btn:active {
  opacity: .85;
}

.m3-quest-banner {
  position: absolute;
  top: 104px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 12;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100% - 28px);
  padding: 8px 16px;
  border-radius: var(--r-pill, 999px);
  background: rgba(255, 255, 255, 0.96);
  border: 1.5px solid var(--chb-yellow, #FFC72C);
  box-shadow: 0 4px 16px rgba(0, 0, 0, .10);
  font: 700 12.5px/1.2 var(--round, PingFang TC, system-ui, sans-serif);
  color: var(--ink, #333333);
  white-space: nowrap;
  cursor: pointer;
  pointer-events: auto;
  transition: transform .15s, box-shadow .15s;
}
.m3-quest-banner[hidden] {
  display: none !important;
}
.m3-quest-banner:active {
  transform: translateX(-50%) scale(.98);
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
let routeCurve = null, routeBuoys = [], routeWaypoints = [];
let captainBoat = null, captainBoatStop = 0, captainBoatSailing = false;
let nextFlag = null, nextIslandId = null;
let activeScenarioId = null, currentLandmarkType = null;
let bannerEl = null, pendingSail = null, sailTimer = null;
let layoutExtentX = 24, layoutExtentZ = 44;
const sunkY = WATER_Y - .35;
const smooth = (a,b,v) => THREE.MathUtils.smoothstep(v,a,b);
let labelsContainer = null, rotWrapEl = null, hudCoinEl = null;
let dirty = true, ro = null;
let animRaf = 0, simT = 0, lastTime = nowSec(), wheelGoal = null;
let hudNameEl = null, draggingMap = false, settlingPan = false;
const OVERVIEW_ZOOM = 1.0;
const ZOOM_REBOUND = .035;

function limitPan(dt) {
  const target = ctl2.target;
  const yaw = Math.atan2(ortho.position.x-target.x,ortho.position.z-target.z);
  const cosine = Math.cos(yaw), sine = Math.sin(yaw);
  const across = target.x*cosine-target.z*sine;
  const forward = target.x*sine+target.z*cosine;
  const halfW = (ortho.right-ortho.left)/(2*ortho.zoom);
  const halfD = (ortho.top-ortho.bottom)/(2*ortho.zoom*Math.sin(ISO_EL));
  const limitX = Math.max(4, layoutExtentX - halfW + 6);
  const limitZ = Math.max(4, layoutExtentZ - halfD + 10);
  const extra = draggingMap && !SB.REDUCED ? .58/ortho.zoom : 0;
  const dx = THREE.MathUtils.clamp(across,-limitX-extra,limitX+extra)-across;
  const dz = THREE.MathUtils.clamp(forward,-limitZ-extra,limitZ+extra)-forward;
  const easing = settlingPan && !SB.REDUCED && Math.hypot(dx,dz)>.012 ? 1-Math.exp(-20*dt) : 1;
  const x = (dx*cosine+dz*sine)*easing, z = (-dx*sine+dz*cosine)*easing;
  target.x += x; target.z += z;
  ortho.position.x += x; ortho.position.z += z;
  if (easing === 1) settlingPan = false;
}

function positionBanner() {
  if (!bannerEl) return;
  const hudBottom = hudBox ? (hudBox.offsetTop + hudBox.offsetHeight) : 48;
  bannerEl.style.top = `${hudBottom + 8}px`;
}

function orthoFrame(cw, ch, targetPositions = null) {
  // 依目前方位投影島心，並留出海岸、最高建築、頂部列與底部操作鈕的空間。
  const yaw = Math.atan2(ortho.position.x - ctl2.target.x, ortho.position.z - ctl2.target.z);
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  let extentX = 0, extentZ = 0;
  for (const s of islands) {
    if (s.id === 'goal' && !activeScenarioId) continue;
    const pos = (targetPositions && targetPositions[s.id]) || s.group.position;
    const { x, z } = pos;
    const { footprint } = s;
    extentX = Math.max(extentX, Math.abs(x * cos - z * sin) + footprint.x * Math.abs(cos) + footprint.z * Math.abs(sin));
    extentZ = Math.max(extentZ, Math.abs(x * sin + z * cos) + footprint.x * Math.abs(sin) + footprint.z * Math.abs(cos));
  }
  layoutExtentX = Math.max(12, extentX);
  layoutExtentZ = Math.max(12, extentZ);
  positionBanner();
  const sky = extentZ * Math.sin(ISO_EL) + 9.5;
  const shore = extentZ * Math.sin(ISO_EL) + 6.0;
  const hudBottom = hudBox ? (hudBox.offsetTop + hudBox.offsetHeight) : 48;
  const bannerBottom = (bannerEl && !bannerEl.hidden) ? (bannerEl.offsetTop + bannerEl.offsetHeight) : 0;
  const topInset = Math.max(hudBottom, bannerBottom) + 8;
  const bottomInset = (rotWrapEl && rotWrapEl.offsetTop > 0) ? (ch - rotWrapEl.offsetTop + 12) : 108;
  const unit = Math.max(2 * extentX / Math.max(1, cw - 28),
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
  if (id === 'goal') {
    focus(id);
    const sc = SB.quest && typeof SB.quest.scenario === 'function' ? SB.quest.scenario() : null;
    if (sc && sc.goal && typeof SB.toast === 'function') {
      SB.toast(`${sc.goal.label}：${sc.goal.desc}`, sc.icon || '🏁');
    }
    return;
  }
  if (id === 'uni') {
    focus(id);
    if (SB.learn && typeof SB.learn.openUniversity === 'function') {
      SB.learn.openUniversity();
    } else if (typeof SB.toast === 'function') {
      SB.toast('柴寶金融學堂準備中', '🎓');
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
  if (!s || id === 'uni' || id === 'goal') return;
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
  const sid = currentScenarioId();
  const isUni = id === 'uni';
  const isGoal = id === 'goal';
  const nextId = sid && SB.quest ? SB.quest.next() : null;
  const isNext = !!(nextId && nextId === id);

  if (isGoal) {
    const sc = sid && SB.quest ? SB.quest.scenario(sid) : null;
    s.name = (sc && sc.goal && sc.goal.label) || '人生目標';
    s.pillEl.hidden = !sc;
    s.pillEl.classList.toggle('m3-pill-dim', false);
    s.pillEl.classList.toggle('m3-pill-is-next', isNext);
    if (!sc) return;
    const sub = isNext
      ? '<span class="m3-pill-quest"><span class="m3-pill-next">⚑ 下一站</span></span>'
      : '<span class="m3-pill-quest">🏁 終點目標</span>';
    s.pillEl.innerHTML = `<div class="m3-pill-row"><span class="m3-pill-name">${sc.icon || '🏁'} ${s.name}</span></div>${sub}`;
    return;
  }

  const isPreviewOnly = isPreviewIsland(id);
  const envLv = isUni ? getUniEnvLevel() : getEnvLevel(id);
  const holdLv = isUni ? 2 : (isPreviewOnly ? 0 : getHoldLevel(id));
  const held = DISPLAY_MAX_LEVEL || (isUni ? true : (isPreviewOnly ? false : isHeld(id)));

  s.pillEl.classList.toggle('m3-pill-dim', !held && !isUni);
  s.pillEl.classList.toggle('m3-pill-is-next', isNext);

  let topRow = '';
  if (DISPLAY_MAX_LEVEL) {
    // D019：不顯示等級數字與預覽鈕，只留島名；學習狀態看下方冒險列
    topRow = `<span class="m3-pill-name">${s.name}</span>`;
  } else if (isUni) {
    topRow = `<span class="m3-pill-name">${s.name}</span><span class="m3-pill-stat">🌿${envLv}</span>`;
  } else if (isPreviewOnly) {
    topRow = `<span class="m3-pill-name">${s.name}</span><button class="m3-pill-prev-btn" data-prev="${id}">預覽</button>`;
  } else if (held) {
    topRow = `<span class="m3-pill-name">${s.name}</span><span class="m3-pill-stat">🏠${holdLv}</span><span class="m3-pill-stat">🌿${envLv}</span>`;
  } else {
    topRow = `<span class="m3-pill-name">${s.name}</span><span class="m3-pill-stat">🌿${envLv}</span><button class="m3-pill-prev-btn" data-prev="${id}">預覽</button>`;
  }

  let questRow = '';
  if (sid && SB.quest) {
    if (isUni) {
      questRow = '<div class="m3-pill-quest">⚓ 起點港</div>';
    } else {
      const role = SB.quest.roleOf(id, sid);
      const status = SB.quest.status(id, sid);
      const prog = SB.quest.progress(id, sid);
      const total = SB.quest.route(sid).length || 4;
      let text = '';
      if (role === 'main') {
        const stopNo = SB.quest.stopNo(id, sid);
        if (status === 'done') text = `主線 ${stopNo}／${total}・✓ 已點亮`;
        else if (status === 'learning') text = `主線 ${stopNo}／${total}・學習中 ${prog.pct}%`;
        else text = `主線 ${stopNo}／${total}`;
      } else {
        if (status === 'done') text = '支線・✓ 已點亮';
        else if (status === 'learning') text = `支線・學習中 ${prog.pct}%`;
        else text = '支線';
      }
      const nextBadge = isNext ? ' <span class="m3-pill-next">⚑ 下一站</span>' : '';
      questRow = `<div class="m3-pill-quest${status === 'done' ? ' is-done' : ''}">${text}${nextBadge}</div>`;
    }
  }

  s.pillEl.innerHTML = `<div class="m3-pill-row">${topRow}</div>${questRow}`;
}

function computeIslandTopY(s) {
  let maxY = 0.2;
  for (const slot of ['building', 'garden']) {
    const m = s[slot];
    if (!m || !m.isMesh || !m.geometry) continue;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    if (m.geometry.boundingBox) maxY = Math.max(maxY, m.geometry.boundingBox.max.y * m.scale.y);
  }
  s.topY = maxY;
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
  computeIslandTopY(island);
  if (animate && model.isMesh && !SB.REDUCED) {
    const height = model.scale.y;
    model.scale.y = height * .84;
    tween(.36, 0, p => { model.scale.y = height * (.84 + .16 * easeOutBack(p)); }, null, tag);
  }
}

function updateIslandVisual(s, popAnimation = false) {
  if (s.id === 'goal') {
    const sid = currentScenarioId();
    const sc = sid && SB.quest ? SB.quest.scenario(sid) : null;
    const lmType = (sc && sc.goal && sc.goal.landmark) || null;
    if (lmType && lmType !== currentLandmarkType) {
      replaceModel(s, 'building', goalLandmark(lmType), popAnimation);
      currentLandmarkType = lmType;
    }
    s.developed = !!sc;
    s.rising = false;
    s.elapsed = sc ? 3 : 0;
    s.group.visible = !!sc;
    s.hit.visible = false;
    s.label.hidden = true;
    s.road.visible = false;
    updatePillContent(s);
    dirty = true;
    return;
  }
  const campus = s.id === 'uni';
  const hasScenario = !!currentScenarioId();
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
  const showProp = !campus && hasScenario;
  if (env !== s.env || holdingChanged || s.showProp !== showProp) {
    replaceModel(s, 'garden', landscaping(s.id, env, hold, showProp), popAnimation);
    s.env = env;
    s.showProp = showProp;
  }
  // D014 不鎖島＋D018 冒險航線：不論有沒有選航線，八座島都浮出水面可自由探索。
  // 學習狀態改由飽和度、島名標籤與下一站旗子呈現，不再用沉在水下表示「未開發」。
  const developed = true;
  if (s.developed !== developed) {
    s.rising = s.developed === false && developed && !hasScenario && !SB.REDUCED && !s.previewTimer;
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

function clearSail() {
  pendingSail = null;
  if (sailTimer) { clearInterval(sailTimer); sailTimer = null; }
  cancelTween('boat_sail');
  captainBoatSailing = false;
}

function activeIslands() {
  return islands.filter((s) => s.id !== 'goal' || !!activeScenarioId);
}

function rebuildOcean() {
  if (sea) {
    scene.remove(sea.mesh);
    sea.mesh.geometry.dispose();
    sea.mesh.material.dispose();
    sea = null;
  }
  const list = activeIslands();
  islands.forEach((s) => { s.seaIndex = -1; });
  list.forEach((s, idx) => { s.seaIndex = idx; });
  sea = ocean(list);
  list.forEach((s, idx) => {
    sea.shores[idx].w = s.developed ? smooth(.27, 1.98, s.elapsed ?? 3) : 0;
  });
  scene.add(sea.mesh);
}

function targetBoatStop() {
  if (!activeScenarioId || !SB.quest) return 0;
  const r = SB.quest.route(activeScenarioId);
  if (SB.quest.next(activeScenarioId) === 'goal') return r.length + 1;
  return SB.quest.boatStop(activeScenarioId);
}

function clearRouteBuoys() {
  for (const b of routeBuoys) {
    scene.remove(b.mesh);
    if (b.mesh.geometry) b.mesh.geometry.dispose();
  }
  routeBuoys = [];
}

function rebuildRoute() {
  clearRouteBuoys();
  routeCurve = null;
  routeWaypoints = [];
  if (!activeScenarioId || !SB.quest) return;
  const r = SB.quest.route(activeScenarioId);
  if (!r || !r.length) return;
  const stopIds = ['uni', ...r, 'goal'];
  const pts = [];
  for (const id of stopIds) {
    const s = islandMap[id];
    if (!s) continue;
    pts.push({ id, s, pos: new THREE.Vector3(s.group.position.x, WATER_Y + .08, s.group.position.z) });
  }
  if (pts.length < 2) return;
  routeWaypoints = pts;
  routeCurve = new THREE.CatmullRomCurve3(pts.map((w) => w.pos), false, 'centripetal', .5);

  // 找每個停靠站在曲線上的參數 u（以細密取樣定位，確保不偏離）
  const samples = 240;
  const sampled = routeCurve.getSpacedPoints(samples);
  pts.forEach((w) => {
    let bestI = 0, bestD = Infinity;
    for (let i = 0; i <= samples; i++) {
      const d = sampled[i].distanceToSquared(w.pos);
      if (d < bestD) { bestD = d; bestI = i; }
    }
    w.u = bestI / samples;
  });

  const totalLen = routeCurve.getLength();
  const count = Math.min(76, Math.max(24, Math.round(totalLen / 1.95)));
  const passedStop = targetBoatStop();
  const passedU = pts[Math.min(passedStop, pts.length - 1)]?.u ?? 0;
  const active = activeIslands();
  let buoyIdx = 0;
  for (let i = 1; i < count; i++) {
    const u = i / count;
    const pt = routeCurve.getPointAt(u);
    let inside = false;
    for (const isl of active) {
      const clearR = R * isl.group.scale.x + .95;
      if (Math.hypot(pt.x - isl.group.position.x, pt.z - isl.group.position.z) < clearR) {
        inside = true;
        break;
      }
    }
    if (inside) continue;
    const mesh = routeBuoy(u <= passedU + .001);
    mesh.position.set(pt.x, WATER_Y + .08, pt.z);
    pixelRenderer.tag(mesh, BUOY_ID_BASE + buoyIdx);
    scene.add(mesh);
    routeBuoys.push({ mesh, baseY: WATER_Y + .08, phase: buoyIdx * .45 });
    buoyIdx++;
  }
}

function dockInfo(stopIdx, outgoing = true) {
  if (!routeCurve || !routeWaypoints.length) {
    return { pos: new THREE.Vector3(0, WATER_Y + .09, 0), heading: 0 };
  }
  const lastIdx = routeWaypoints.length - 1;
  const idx = Math.max(0, Math.min(lastIdx, stopIdx));
  const w = routeWaypoints[idx];
  if (idx === 0) {
    // 起點港（柴寶金融學堂）正上方偏右的開闊水域，避開第 1 站標籤
    const off = screenToWorld(1.2, 8.6);
    const pos = new THREE.Vector3(w.pos.x + off.x, WATER_Y + .09, w.pos.z + off.z);
    const nextW = routeWaypoints[1];
    const heading = nextW ? Math.atan2(nextW.pos.x - pos.x, nextW.pos.z - pos.z) : 0;
    return { pos, heading, u: .04 };
  }
  const dir = (idx < lastIdx && outgoing) ? 1 : -1;
  const clearR = R * w.s.group.scale.x + (idx === lastIdx ? 2.15 : 1.95);
  const step = .004;
  let u = w.u;
  for (let n = 0; n < 80; n++) {
    const nextU = THREE.MathUtils.clamp(u + dir * step, 0, 1);
    const pt = routeCurve.getPointAt(nextU);
    u = nextU;
    if (Math.hypot(pt.x - w.pos.x, pt.z - w.pos.z) >= clearR || nextU === 0 || nextU === 1) break;
  }
  const pos = routeCurve.getPointAt(u);
  pos.y = WATER_Y + .09;
  const tan = routeCurve.getTangentAt(u);
  const heading = Math.atan2(tan.x, tan.z);
  return { pos, heading, u };
}

function placeCaptainBoat(stopIdx) {
  if (!captainBoat) return;
  if (!activeScenarioId || !routeCurve) {
    captainBoat.visible = false;
    captainBoatStop = 0;
    return;
  }
  const info = dockInfo(stopIdx, true);
  captainBoat.visible = true;
  captainBoat.position.copy(info.pos);
  captainBoat.rotation.set(0, info.heading, 0);
  captainBoat.userData.baseX = info.pos.x;
  captainBoat.userData.baseZ = info.pos.z;
  captainBoat.userData.baseHeading = info.heading;
  captainBoatStop = stopIdx;
}

function buildSailCurve(fromStop, toStop) {
  const pts = [];
  const lastIdx = routeWaypoints.length - 1;
  const startPos = captainBoat && captainBoat.visible
    ? captainBoat.position.clone().setY(WATER_Y + .09)
    : dockInfo(fromStop, true).pos.clone();
  pts.push(startPos);

  const stepDir = toStop >= fromStop ? 1 : -1;
  for (let s = fromStop; s !== toStop; s += stepDir) {
    const next = s + stepDir;
    const wCurr = routeWaypoints[s];
    const wNext = routeWaypoints[next];
    if (!wCurr || !wNext) break;
    // 加入兩島之間航線中點，確保緊貼 S 形浮標路線航行
    const midU = (wCurr.u + wNext.u) * .5;
    const midPt = routeCurve.getPointAt(midU);
    midPt.y = WATER_Y + .09;
    pts.push(midPt);
    // 若下一站不是終點（next < lastIdx），先到進站岸邊再沿島外緣平滑繞到出站停泊點，避免穿過岩壁
    if (stepDir > 0 && next < lastIdx) {
      const inDock = dockInfo(next, false);
      const outDock = dockInfo(next, true);
      const center = wNext.pos;
      const vIn = inDock.pos.clone().sub(center).setY(0).normalize();
      const vOut = outDock.pos.clone().sub(center).setY(0).normalize();
      const midDir = vIn.clone().add(vOut);
      if (midDir.lengthSq() < .05) {
        const perpA = new THREE.Vector3(-vIn.z, 0, vIn.x);
        const toCenter = center.clone().multiplyScalar(-1).setY(0);
        midDir.copy(perpA.dot(toCenter) >= 0 ? perpA : perpA.negate());
      }
      midDir.normalize();
      const bypass = center.clone().addScaledVector(midDir, R * wNext.s.group.scale.x + 1.95);
      bypass.y = WATER_Y + .09;
      pts.push(inDock.pos.clone(), bypass, outDock.pos.clone());
    } else {
      pts.push(dockInfo(next, true).pos.clone());
    }
  }
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal', .5);
}

function sailCaptainBoat(destStop, celebrateGoal) {
  if (!captainBoat || !activeScenarioId || !routeCurve) return;
  cancelTween('boat_sail');
  const fromStop = captainBoatStop;
  if (destStop === fromStop) {
    placeCaptainBoat(destStop);
    return;
  }
  const onArrive = () => {
    captainBoatSailing = false;
    placeCaptainBoat(destStop);
    rebuildRoute();
    const nextId = SB.quest && typeof SB.quest.next === 'function' ? SB.quest.next(activeScenarioId) : null;
    if (celebrateGoal || nextId === 'goal') {
      focus('goal');
      if (typeof SB.confetti === 'function') SB.confetti();
    } else if (nextId) {
      focus(nextId);
    }
    dirty = true;
  };
  if (SB.REDUCED) {
    onArrive();
    return;
  }
  const sailCurve = buildSailCurve(fromStop, destStop);
  captainBoat.visible = true;
  captainBoatSailing = true;
  tween(2.5, 0, (p) => {
    const e = easeInOut(p);
    const pt = sailCurve.getPointAt(e);
    const tan = sailCurve.getTangentAt(e);
    captainBoat.position.set(pt.x, WATER_Y + .09 + .075 * Math.sin(simT * 5.2), pt.z);
    captainBoat.rotation.y = Math.atan2(tan.x, tan.z);
    captainBoat.rotation.z = .065 * Math.sin(simT * 4.4);
    captainBoat.rotation.x = .04 * Math.cos(simT * 3.6);
    dirty = true;
  }, onArrive, 'boat_sail');
}

function queueSail(destStop, celebrateGoal) {
  pendingSail = { destStop, celebrateGoal };
  const tryStart = () => {
    if (mapCovered()) return false;
    const job = pendingSail;
    pendingSail = null;
    if (sailTimer) { clearInterval(sailTimer); sailTimer = null; }
    if (job) sailCaptainBoat(job.destStop, job.celebrateGoal);
    return true;
  };
  if (tryStart()) return;
  if (sailTimer) return;
  sailTimer = setInterval(tryStart, 300);
}

function repositionEnvironment() {
  const active = activeIslands();
  const isClear = (x, z, minIsl = 10.2, minBuoy = 4.2) => {
    for (const s of active) {
      if (Math.hypot(x - s.group.position.x, z - s.group.position.z) < minIsl * s.group.scale.x) return false;
    }
    for (const b of routeBuoys) {
      if (Math.hypot(x - b.mesh.position.x, z - b.mesh.position.z) < minBuoy) return false;
    }
    return true;
  };

  // 礁石：環繞目前版面外緣，避開所有島嶼與航線
  const rxBase = activeScenarioId ? 28 : 26;
  const rzBase = activeScenarioId ? 56 : 38;
  reefs.forEach((reef, i) => {
    const angle = i * 2.399963;
    const ring = [1.0, 1.14, 1.28, 1.42, 1.56][i % 5];
    let placed = false;
    for (let k = 0; k < 6; k++) {
      const sx = Math.cos(angle + k * .22) * rxBase * (ring + k * .08);
      const sy = Math.sin(angle + k * .22) * rzBase * (ring + k * .08);
      const w = screenToWorld(sx, sy);
      if (isClear(w.x, w.z, 10.5, 5.0)) {
        reef.mesh.position.set(w.x, reef.height, w.z);
        reef.mesh.visible = true;
        placed = true;
        break;
      }
    }
    if (!placed) reef.mesh.visible = false;
  });

  // 裝飾帆船與柴犬水上摩托：放在版面外圍安全水域
  const vesselSlots = activeScenarioId
    ? [[-18, -36, 1.25], [20, 9, -.7], [-19, 25, .95]]
    : [[-20, -24, 1.2], [21, -8, -.65], [16, 28, 1.1]];
  vessels.forEach((v, i) => {
    const [sx, sy, heading] = vesselSlots[i] || [20, 0, 0];
    const w = screenToWorld(sx, sy);
    v.x = w.x;
    v.z = w.z;
    v.heading = heading;
  });

  // 優惠氣球：放在畫面左右不遮主線島的空中
  const balloonSlots = activeScenarioId
    ? [[-15, -35, 13.8], [15, 11, 14.6]]
    : [[-10, 11, 14.3], [12, -10, 15.0]];
  balloons.forEach((b, i) => {
    const [sx, sy, y] = balloonSlots[i] || [0, 0, 14.5];
    const w = screenToWorld(sx, sy);
    b.x = w.x;
    b.z = w.z;
    b.y = y;
  });
}

function syncQuestVisuals() {
  const sid = currentScenarioId();
  if (bannerEl) bannerEl.hidden = !!sid;
  positionBanner();
  nextIslandId = sid && SB.quest ? SB.quest.next(sid) : null;
  for (const s of islands) {
    let sat = 1;
    if (sid && SB.quest && s.id !== 'uni' && s.id !== 'goal') {
      const status = SB.quest.status(s.id, sid);
      if (status === 'done') sat = 1;
      else if (status === 'learning') {
        const p = SB.quest.progress(s.id, sid);
        sat = .78 + .22 * (p.total ? p.steps / p.total : 0);
      } else {
        sat = .72; // 保留像素原色與建築輪廓，只略降飽和；學習狀態主要靠標籤與旗子
      }
    }
    pixelRenderer.setSaturation(s.outlineId, sat);
    updatePillContent(s);
  }
  dirty = true;
}

function onScenarioChange(nextSid, animate = true) {
  cancelTween('layout');
  clearSail();
  activeScenarioId = nextSid || null;
  const targets = layoutFor(activeScenarioId);

  // 更新目標島狀態與地標
  const goalIsl = islandMap.goal;
  if (goalIsl) {
    updateIslandVisual(goalIsl, false);
    if (activeScenarioId && !goalIsl.wasActive) {
      goalIsl.group.position.set(targets.goal.x, 0, targets.goal.z);
      goalIsl.hit.position.set(targets.goal.x, WATER_Y, targets.goal.z);
    }
    goalIsl.wasActive = !!activeScenarioId;
  }

  // 更新其他島嶼視覺（情境啟用時讓全島浮出水面、顯示主題小物件）
  for (const s of islands) {
    if (s.id !== 'goal') updateIslandVisual(s, false);
  }
  syncQuestVisuals();

  const finishLayout = () => {
    for (const s of islands) {
      const dst = targets[s.id];
      if (!dst) continue;
      s.group.position.x = dst.x;
      s.group.position.z = dst.z;
      s.hit.position.set(dst.x, WATER_Y, dst.z);
      // 強制 walkers 在靜止模式或切換後立刻重算矩陣
      s.crew = -1;
    }
    rebuildOcean();
    rebuildRoute();
    repositionEnvironment();
    placeCaptainBoat(targetBoatStop());
    syncQuestVisuals();
    if (wrapEl) orthoFrame(wrapEl.clientWidth || 390, wrapEl.clientHeight || 700);
    flyToOverview();
    dirty = true;
  };

  if (!animate || SB.REDUCED) {
    finishLayout();
    return;
  }

  // 動畫期間先收起舊航線與船，完成後重建
  clearRouteBuoys();
  if (captainBoat) captainBoat.visible = false;
  if (wrapEl) orthoFrame(wrapEl.clientWidth || 390, wrapEl.clientHeight || 700, targets);
  flyToOverview();

  const starts = {};
  for (const s of islands) {
    starts[s.id] = { x: s.group.position.x, z: s.group.position.z };
  }
  tween(1.2, 0, (p) => {
    const e = easeInOut(p);
    for (const s of islands) {
      const a = starts[s.id], b = targets[s.id];
      if (!a || !b) continue;
      const x = THREE.MathUtils.lerp(a.x, b.x, e);
      const z = THREE.MathUtils.lerp(a.z, b.z, e);
      s.group.position.x = x;
      s.group.position.z = z;
      s.hit.position.set(x, WATER_Y, z);
      if (sea && s.seaIndex >= 0 && sea.shores[s.seaIndex]) {
        sea.shores[s.seaIndex].x = x;
        sea.shores[s.seaIndex].y = z;
      }
    }
    dirty = true;
  }, finishLayout, 'layout');
}

function refresh() {
  clearGrow();
  const sid = currentScenarioId();
  if (sid !== activeScenarioId) {
    onScenarioChange(sid, false);
    renderHud();
    return;
  }
  islands.forEach((s) => updateIslandVisual(s, false));
  syncQuestVisuals();
  if (!captainBoatSailing) {
    rebuildRoute();
    placeCaptainBoat(targetBoatStop());
  }
  if (wrapEl && wrapEl.clientWidth > 0 && wrapEl.clientHeight > 0) {
    orthoFrame(wrapEl.clientWidth, wrapEl.clientHeight);
  }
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
  routeBuoys = [];
  routeCurve = null;
  routeWaypoints = [];
  currentLandmarkType = null;
  activeScenarioId = currentScenarioId();
  const initialLayout = layoutFor(activeScenarioId);

  const hitShape = new THREE.CircleGeometry(R,6,Math.PI/2).rotateX(-Math.PI/2);
  const hitMat = new THREE.MeshBasicMaterial({visible:false});
  islandRoot = new THREE.Group();
  scene.add(islandRoot);
  const base = islandBase();
  const floor = islandFloor();
  islands = DEFS.map((d,index) => {
    const outlineId = index + 1;
    const group = new THREE.Group();
    const pos = initialLayout[d.id] || { x: 0, z: 0 };
    group.position.set(pos.x, 0, pos.z);
    if (d.id === 'uni') group.scale.setScalar(1.36);
    else if (d.id === 'goal') group.scale.setScalar(1.12);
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
      topY: .4, seaIndex: -1, wasActive: d.id === 'goal' ? !!activeScenarioId : true,
      footprint: { x: reach * .866, z: reach } };
  });
  islandMap = Object.fromEntries(islands.map(s => [s.id, s]));
  rebuildOcean();

  const islet = rockyIslet();
  reefs = [];
  for (let i=0;i<19;i++) {
    const angle = i*2.399963;
    const scale = [.46,1.12,.66,1.36,.84,.55][i%6];
    const rock = islet.clone();
    rock.position.set(0, WATER_Y+.27*scale, 0);
    rock.rotation.y = angle+.38;
    rock.scale.set(scale,scale*(.56+i%3*.18),scale);
    pixelRenderer.tag(rock, REEF_ID_BASE + i);
    scene.add(rock);
    reefs.push({mesh:rock, height:rock.position.y, phase:angle});
  }
  vessels = [
    { mesh:sailboat(), x:-8, z:22, heading:1.57, travel:1.25, phase:0 },
    { mesh:sailboat(), x:18, z:-8, heading:-.6, travel:1.65, phase:2 },
    { mesh:shibaJetSki(), x:6.9, z:-22, heading:1.23, travel:2.4, phase:.5 },
  ];
  vessels.forEach((vessel, idx) => {
    pixelRenderer.tag(vessel.mesh, VESSEL_ID_BASE + idx);
    scene.add(vessel.mesh);
  });

  // 柴犬船長小船與下一站彈跳旗子
  captainBoat = shibaCaptainBoat();
  captainBoat.scale.setScalar(1.18);
  pixelRenderer.tag(captainBoat, CAPTAIN_BOAT_ID);
  captainBoat.visible = false;
  scene.add(captainBoat);

  nextFlag = questFlag();
  pixelRenderer.tag(nextFlag, FLAG_ID);
  nextFlag.visible = false;
  scene.add(nextFlag);

  balloons = [
    { x:-8, z:6, y:14.3, stripe:0xf88e83, base:0xcc4d48, title:'行動支付回饋', detail:'模擬活動期間，首次用 e 財寶完成一筆行動支付，可領 50 點體驗點數。' },
    { x:11.6, z:-9, y:15.2, stripe:0x82bbc8, base:0x357f92, title:'數位帳戶轉帳優惠', detail:'模擬活動期間，每月提供 3 次跨行轉帳手續費折抵。' },
  ].map((offer, idx) => {
    const mesh = offerBalloon(offer.stripe,offer.base);
    pixelRenderer.tag(mesh, BALLOON_ID_BASE + idx);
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
    const id=BIRD_ID_BASE + index;
    bird.group.traverse(mesh=>pixelRenderer.tag(mesh,id));
    bird.group.visible=false;
    bird.group.scale.setScalar(1.12-.09*index);
    scene.add(bird.group);
    return bird;
  });

  rebuildRoute();
  repositionEnvironment();
  placeCaptainBoat(targetBoatStop());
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

const GLOW_HOVER_TINT = new THREE.Color(0xffab67);
const GLOW_NEXT_TINT = new THREE.Color(0xff7a1a);

function updateAnims(t, dt) {
  const motionTime = SB.REDUCED ? 0 : t;
  sea.time.value = motionTime;
  for (const [i,s] of islands.entries()) {
    if (s.id === 'goal' && !activeScenarioId) {
      s.group.visible = false;
      s.hit.visible = false;
      continue;
    }
    if (s.rising && !mapCovered()) {
      s.elapsed = Math.min(3,s.elapsed+dt);
      s.rising = s.elapsed < 3;
    }
    const p = s.elapsed, up = s.developed ? smooth(.27,1.98,p) : 0;
    s.hit.visible = s.id !== 'goal' && (!s.developed || (s.rising && up < .3));
    const settle = .075*Math.sin(Math.PI*smooth(1.63,2.28,p));
    const bob = SB.REDUCED ? 0 : .067*Math.sin(t*(.82+i%3*.08)+i*.91)*smooth(2.28,3,p);
    s.group.position.y = THREE.MathUtils.lerp(sunkY,0,up) + (s.developed ? settle+bob : 0);
    s.group.visible = s.developed && up > 0;
    if (s.seaIndex >= 0 && sea.shores[s.seaIndex]) {
      sea.shores[s.seaIndex].w = up;
      sea.pulses[s.seaIndex] = s.rising ? Math.min(1, p / 2.5) : 0;
    }
    const gardenAlpha = smooth(1.93,2.36,p), houseAlpha=smooth(2.23,2.94,p);
    reveal(s.garden,gardenAlpha);
    reveal(s.building,houseAlpha);
    if (s.beam) {
      s.beam.visible = houseAlpha > .95;
      s.beam.position.y = s.beam.userData.lampHeight * s.building.scale.y;
      s.beam.rotation.y = -motionTime*.72-.64;
    }
    if (s.id !== 'goal') {
      const crew = s.developed && houseAlpha >= 1 ? Math.min(2,s.hold) : 0;
      if (crew !== s.crew) { walkers?.setCrew(s.id,crew); s.crew=crew; }
    }
    const opacity = s.glow.material.uniforms.opacity;
    const isNext = !!(nextIslandId && s.id === nextIslandId && activeScenarioId);
    const hoverGlow = s === highlighted || s.touchGlowUntil > lastTime;
    const pulseGlow = isNext ? (SB.REDUCED ? .82 : .55 + .40 * (.5 + .5 * Math.sin(t * 3.4))) : 0;
    s.glow.material.uniforms.tint.value.copy(isNext ? GLOW_NEXT_TINT : GLOW_HOVER_TINT);
    s.glow.scale.setScalar(isNext ? 1.15 : 1.0);
    const target = hoverGlow ? Math.max(.62, pulseGlow) : pulseGlow;
    opacity.value = SB.REDUCED ? target : THREE.MathUtils.damp(opacity.value,target,target?12:9,dt);
    s.glow.visible = opacity.value>.006;
    if (!s.developed) s.label.style.opacity = (.64+opacity.value*.6).toFixed(2);
  }
  for (const b of routeBuoys) {
    b.mesh.position.y = b.baseY + (SB.REDUCED ? 0 : .055 * Math.sin(motionTime * 2.1 + b.phase));
  }
  if (captainBoat && captainBoat.visible && !captainBoatSailing) {
    captainBoat.position.y = WATER_Y + .09 + (SB.REDUCED ? 0 : .065 * Math.sin(motionTime * 1.9));
    captainBoat.rotation.z = SB.REDUCED ? 0 : .04 * Math.sin(motionTime * 1.4);
  }
  if (nextFlag) {
    const targetIsl = activeScenarioId && nextIslandId ? islandMap[nextIslandId] : null;
    if (targetIsl && targetIsl.group.visible) {
      const bounce = SB.REDUCED ? 0 : .55 * Math.abs(Math.sin(t * 3.4));
      const baseH = (targetIsl.topY || .4) * targetIsl.group.scale.y;
      nextFlag.visible = true;
      nextFlag.position.set(
        targetIsl.group.position.x,
        targetIsl.group.position.y + baseH + .45 + bounce,
        targetIsl.group.position.z
      );
      nextFlag.rotation.y = START_YAW + (SB.REDUCED ? 0 : .18 * Math.sin(t * 2.6));
    } else {
      nextFlag.visible = false;
    }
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
  const hudBottom = hudBox ? (hudBox.offsetTop + hudBox.offsetHeight) : 48;
  for (const s of islands) {
    if (s.id === 'goal' && !activeScenarioId) {
      s.pillEl.hidden = true;
      continue;
    }
    if (!s.developed) {
      _p.copy(s.hit.position);
      _p.project(ortho);
      const screenX = ((_p.x + 1) / 2) * cw;
      const screenY = ((1 - _p.y) / 2) * ch;
      s.label.style.left = `${screenX.toFixed(1)}px`;
      s.label.style.top = `${screenY.toFixed(1)}px`;
    }
    _p.set(s.group.position.x, WATER_Y + .25, s.group.position.z);
    _p.project(ortho);
    const px = ((_p.x + 1) / 2) * cw;
    const py = ((1 - _p.y) / 2) * ch + 9;
    const offscreen = Math.abs(_p.z) > 1 || px < -36 || px > cw + 36 || py < hudBottom || py > ch - 52;
    s.pillEl.hidden = offscreen;
    if (!offscreen) {
      const halfW = Math.min(cw * .45, (s.pillEl.offsetWidth || 88) * .5 + 6);
      const clampedX = THREE.MathUtils.clamp(px, halfW, cw - halfW);
      s.pillEl.style.left = `${clampedX.toFixed(1)}px`;
      s.pillEl.style.top = `${py.toFixed(1)}px`;
    }
  }
  for (const {mesh,button} of balloons) {
    _p.copy(mesh.position);
    _p.y += 2.55;
    _p.project(ortho);
    const x = (_p.x + 1) * cw / 2;
    const y = (1 - _p.y) * ch / 2;
    button.hidden = x < 19 || x > cw-19 || y < hudBottom+16 || y > ch-52 || Math.abs(_p.z)>1;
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
   HUD 建立（返回主頁、柴寶幣、「我的成長」）
   ============================================================ */
function buildHud(hudEl) {
  if (!hudEl) return;
  hudEl.innerHTML = '';
  const coins = SB.state && SB.state.coins != null ? SB.state.coins : 0;

  // 左上角改為「返回主頁」按鈕（原本的頭貼＋名字在群島裡不重要）
  hudNameEl = null;
  const brand = SB.h('button', {
    type: 'button', class: 'm3-brand m3-back', 'aria-label': '返回我的主頁',
    onclick: () => { if (SB.homeHub && typeof SB.homeHub.setMode === 'function') SB.homeHub.setMode('hub'); }
  },
    SB.h('span', { class: 'm3-back-ic', 'aria-hidden': 'true' }, '‹'),
    SB.h('span', { class: 'm3-brand-t' }, '主頁')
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
      // 知識與行動升級島上景觀。任務多半在島嶼頁、柴寶金融學堂等頁面裡完成，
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

  SB.on('quest', (data) => {
    if (!data) return;
    if (data.type === 'scenario') {
      onScenarioChange(data.scenario, true);
      return;
    }
    if (data.type === 'step') {
      syncQuestVisuals();
      if (data.justDone && data.scenario && data.scenario === activeScenarioId) {
        const destStop = targetBoatStop();
        const isGoal = !!(SB.quest && SB.quest.next(activeScenarioId) === 'goal');
        if (destStop > captainBoatStop) {
          queueSail(destStop, isGoal);
        } else {
          rebuildRoute();
        }
      }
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

  // 未選情境時顯示的頂部理財馬拉松橫幅
  bannerEl = SB.h('button', {
    type: 'button',
    class: 'm3-quest-banner',
    onclick: (e) => {
      e.stopPropagation();
      if (SB.marathon && typeof SB.marathon.open === 'function') SB.marathon.open();
    },
  }, '🧭 選擇理財馬拉松，畫出你的航線 ›');
  wrapEl.appendChild(bannerEl);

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
