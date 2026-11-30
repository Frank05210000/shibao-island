/**
 * js/walkers.js - 柴寶島 2.5D 地圖工作人員（S1 子系統，效能優先）
 *
 * 黏土風低面數小人，走動在各島環島步道草地上。
 * 全部小人共用 3 個 InstancedMesh（身體、頭、帽子），draw call 僅多 3 個。
 */
import * as THREE from 'three';

const CAPACITY = 48;

// 各島制服色（身體、帽子）
const UNIFORMS = {
  uni:     { body: 0x1b2841, hat: 0x1e1e24 }, // 藏青學士服 + 黑方帽
  savings: { body: 0xb88242, hat: 0xdcc084 }, // 農夫土黃衣 + 草帽
  payment: { body: 0x2b6cb0, hat: 0xeb5e28 }, // 碼頭工藍衣 + 橘安全帽
  credit:  { body: 0xd9383a, hat: 0xd9383a }, // 紅衣 + 紅帽
  invest:  { body: 0xe5e9ec, hat: 0x4f7d96 }, // 白袍 + 科技藍帽
  loan:    { body: 0xf2a900, hat: 0xf5f5f5 }, // 工地黃背心 + 白安全帽
  insure:  { body: 0x1f7a4d, hat: 0x134e30 }, // 彰銀綠制服 + 深綠帽
  trust:   { body: 0x1f7a4d, hat: 0x134e30 }, // 彰銀綠制服 + 深綠帽
  fx:      { body: 0x5c768d, hat: 0x3d566e }, // 灰藍 + 深灰藍帽
};

const DEFAULT_UNIFORM = { body: 0x3a6b88, hat: 0x223344 };
const SKIN_COLOR = 0xf5c6a5;

// 各島步道基準半徑（避開中央建築與邊緣路燈/瀑布）
const ISLAND_RADII = {
  uni:     3.78,
  savings: 3.72,
  payment: 3.72,
  credit:  3.70,
  invest:  3.72,
  loan:    3.72,
  insure:  3.72,
  fx:      3.72,
  trust:   3.72,
};

// 偽隨機產生器（保留確定性隨機分佈）
function pseudoRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function jitterColor(hex, factor, targetColor) {
  const r = ((hex >> 16) & 255) / 255;
  const g = ((hex >> 8) & 255) / 255;
  const b = (hex & 255) / 255;
  targetColor.setRGB(
    Math.min(1, Math.max(0, r * factor)),
    Math.min(1, Math.max(0, g * factor)),
    Math.min(1, Math.max(0, b * factor))
  );
  return targetColor;
}

/**
 * 建立工作人員走動系統
 * @param {typeof THREE} T - Three.js 物件
 * @param {THREE.Scene} scene - 主場景
 * @param {Array} islands - map3d 建立的島嶼陣列
 */
export function createWalkers(T = THREE, scene, islands = []) {
  const isMobile = (typeof window !== 'undefined') && (
    Math.min(window.innerWidth || 1000, window.innerHeight || 1000) < 600 ||
    (window.devicePixelRatio || 1) >= 3
  );
  const MAX = isMobile ? 24 : CAPACITY;

  // 靜止模式偵測
  const prefersReduced = (typeof window !== 'undefined' && window.matchMedia)
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  // 建立低面數模型幾何體（整個人高約 0.48 世界單位，和建築、樹木、路燈比例合理）
  // 身體：膠囊（半徑 0.09、長 0.15，總高 0.33）
  const bodyGeo = new T.CapsuleGeometry(0.09, 0.15, 3, 6);
  // 頭：球（半徑 0.075，6x4）
  const headGeo = new T.SphereGeometry(0.075, 6, 4);
  // 帽子：扁圓柱（6段扁六角柱，半徑 0.095，高 0.035）
  const hatGeo = new T.CylinderGeometry(0.095, 0.10, 0.035, 6);

  // 共用材質（flatShading，roughness 1）
  const bodyMat = new T.MeshStandardMaterial({ roughness: 1.0, flatShading: true });
  const headMat = new T.MeshStandardMaterial({ roughness: 1.0, flatShading: true });
  const hatMat  = new T.MeshStandardMaterial({ roughness: 1.0, flatShading: true });

  // 3 個 InstancedMesh
  const bodyMesh = new T.InstancedMesh(bodyGeo, bodyMat, CAPACITY);
  const headMesh = new T.InstancedMesh(headGeo, headMat, CAPACITY);
  const hatMesh  = new T.InstancedMesh(hatGeo, hatMat, CAPACITY);

  [bodyMesh, headMesh, hatMesh].forEach((mesh) => {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;
  });

  const group = new T.Group();
  group.name = 'walkersGroup';
  group.add(bodyMesh);
  group.add(headMesh);
  group.add(hatMesh);
  scene.add(group);

  // 預先配置的計算用暫存物件（避免在 update 迴圈中 new 任何物件）
  const _pos = new T.Vector3();
  const _scale = new T.Vector3();
  const _quatBody = new T.Quaternion();
  const _quatHead = new T.Quaternion();
  const _euler = new T.Euler(0, 0, 0, 'YXZ');
  const _mat = new T.Matrix4();
  const _tmpColor = new T.Color();

  // 島嶼參照快取
  const islandMap = {};
  for (const isl of islands) {
    if (isl && isl.id) {
      const rot = (isl.def && isl.def.a !== null && isl.def.a !== undefined)
        ? isl.def.a * (Math.PI / 180)
        : 0;
      islandMap[isl.id] = {
        island: isl,
        rot,
        cosR: Math.cos(rot),
        sinR: Math.sin(rot),
        baseRadius: ISLAND_RADII[isl.id] || 3.72,
      };
    }
  }

  // 紀錄各島設定的目標人數
  const crewTarget = {};

  // 小人狀態槽位陣列（固定 CAPACITY 48）
  const slots = [];
  const rng = pseudoRandom(12345);

  for (let i = 0; i < CAPACITY; i++) {
    slots.push({
      active: false,
      islandId: '',
      lane: i % 2, // 0 內圈，1 外圈
      u: rng(),
      speed: 0.28 + rng() * 0.14, // 0.25 - 0.45 單位/秒
      dir: rng() < 0.5 ? 1 : -1,  // 順時針或逆時針
      stepFreq: 7.5 + rng() * 1.8,
      phase: rng() * Math.PI * 2,
      // 隨機停頓狀態
      isPaused: false,
      pauseTimer: 0,
      pauseDuration: 1.5,
      walkTimer: 3.0 + rng() * 4.0,
      headYaw: 0,
      targetHeadYaw: 0,
      // 進場長大狀態 (0.4 秒 scale 0 -> 1)
      entering: false,
      enterTimer: 0,
      scale: 1,
      // 顏色抖動因子
      jitter: 0.94 + rng() * 0.12,
    });
  }

  let activeCount = 0;
  let frameCount = 0;
  let prevZoomState = -1; // -1: 未知, 0: 遠距隱藏, 1: 中距隔格, 2: 近距全開
  let initialRendered = false;

  // 重新分配各島的小人並刷新實例顏色
  // 每島保留的行走狀態欄位：重配槽位時照「島＋第幾人」搬回去，其他島的小人才不會瞬移
  const KEEP = ['u', 'phase', 'lane', 'dir', 'speed', 'stepFreq', 'isPaused', 'pauseTimer', 'pauseDuration',
    'walkTimer', 'targetHeadYaw', 'entering', 'enterTimer', 'scale', 'jitter'];

  function rebuildCrewSlots() {
    const prev = {};
    for (let i = 0; i < activeCount; i++) {
      const s = slots[i];
      const snap = {};
      for (const k of KEEP) snap[k] = s[k];
      (prev[s.islandId] = prev[s.islandId] || []).push(snap);
    }
    let currentIdx = 0;

    for (const isl of islands) {
      if (!isl || !isl.id) continue;
      const id = isl.id;
      let targetN = crewTarget[id] || 0;
      if (isMobile) {
        // 手機上限 24，依比例微縮
        targetN = Math.min(targetN, Math.max(0, Math.round(targetN * 0.5) || (targetN > 0 ? 1 : 0)));
      }

      for (let j = 0; j < targetN; j++) {
        if (currentIdx >= MAX) break;
        const slot = slots[currentIdx];
        const kept = prev[id] && prev[id][j];

        slot.active = true;
        slot.islandId = id;

        if (kept) {
          Object.assign(slot, kept);
        } else {
          // 新加入的小人：錯開起始點
          slot.isPaused = false;
          slot.entering = false;
          slot.scale = 1;
          slot.u = (j * 0.168 + rng() * 0.2) % 1.0;
          slot.phase = rng() * Math.PI * 2;
          slot.lane = j % 2;
          slot.dir = (j % 2 === 0) ? 1 : -1;
        }

        // 著色（身體制服、頭膚色、帽子）
        const uniform = UNIFORMS[id] || DEFAULT_UNIFORM;
        jitterColor(uniform.body, slot.jitter, _tmpColor);
        bodyMesh.setColorAt(currentIdx, _tmpColor);

        jitterColor(SKIN_COLOR, (slot.jitter - 1) * 0.5 + 1, _tmpColor);
        headMesh.setColorAt(currentIdx, _tmpColor);

        jitterColor(uniform.hat, slot.jitter, _tmpColor);
        hatMesh.setColorAt(currentIdx, _tmpColor);

        currentIdx++;
      }
    }

    // 將剩餘槽位關閉
    for (let i = currentIdx; i < CAPACITY; i++) {
      slots[i].active = false;
    }

    activeCount = currentIdx;
    bodyMesh.count = activeCount;
    headMesh.count = activeCount;
    hatMesh.count = activeCount;

    if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
    if (headMesh.instanceColor) headMesh.instanceColor.needsUpdate = true;
    if (hatMesh.instanceColor) hatMesh.instanceColor.needsUpdate = true;

    initialRendered = false; // 觸發一次強制計算
  }

  /**
   * 設定某島的工作人員人數
   * @param {string} id - 島嶼 ID
   * @param {number} n - 人數 (0, 1, 2, 4, 6)
   * @param {object} opts - { enter: boolean } 是否播放邊緣淡入/長大動畫
   */
  function setCrew(id, n, opts = {}) {
    const prevN = crewTarget[id] || 0;
    const newN = Math.max(0, n | 0);
    crewTarget[id] = newN;

    // 靜止模式只算一次矩陣，長大動畫不會前進，所以不播（否則會停在 scale 0 看不到）
    const shouldEnter = !prefersReduced && !!(opts && opts.enter && newN > prevN);

    // 重配槽位
    rebuildCrewSlots();

    // 若指定 enter，設定該島新加入小人的長大進度
    if (shouldEnter) {
      let countForIsland = 0;
      for (let i = 0; i < activeCount; i++) {
        const slot = slots[i];
        if (slot.islandId === id) {
          countForIsland++;
          if (countForIsland > prevN) {
            slot.entering = true;
            slot.enterTimer = 0.4;
            slot.scale = 0;
          }
        }
      }
    }
  }

  /**
   * 每格更新邏輯
   * @param {number} t - 全域時間
   * @param {number} dt - 格間差
   * @param {THREE.Camera} camera - 正交相機 ortho
   */
  function update(t, dt = 0.016, camera) {
    if (activeCount === 0) {
      if (group.visible) group.visible = false;
      return;
    }

    // 鏡頭遠近 LOD 與裁切
    const zoom = camera ? (camera.zoom || 1) : 1;

    // 門檻 1：zoom < 0.75 遠距隱藏，不更新矩陣
    if (zoom < 0.75) {
      if (group.visible) group.visible = false;
      prevZoomState = 0;
      return;
    }

    if (!group.visible) group.visible = true;

    // 門檻 2：0.75 <= zoom < 1.15 中距離每 2 格更新一次
    let stepDt = dt;
    if (zoom < 1.15) {
      frameCount++;
      if (frameCount % 2 !== 0 && initialRendered) {
        return;
      }
      stepDt = dt * 2;
    } else {
      frameCount = 0;
    }

    // prefers-reduced-motion: reduce 靜止不動，只算一次矩陣
    if (prefersReduced && initialRendered) {
      return;
    }

    const groundY = 0.02; // 草地/步道表面高度

    for (let i = 0; i < activeCount; i++) {
      const slot = slots[i];
      const islInfo = islandMap[slot.islandId];
      if (!islInfo) continue;

      // 處理淡入長大
      if (slot.entering) {
        slot.enterTimer -= stepDt;
        if (slot.enterTimer <= 0) {
          slot.enterTimer = 0;
          slot.entering = false;
          slot.scale = 1;
        } else {
          const p = 1 - (slot.enterTimer / 0.4);
          slot.scale = p * p; // ease-in/grow
        }
      } else {
        slot.scale = 1;
      }

      // 路線計算：島本地座標圓角六角路線
      // 內外雙線避開重疊：內圈 -0.09，外圈 +0.09
      const baseR = islInfo.baseRadius + (slot.lane === 0 ? -0.09 : 0.09);
      const theta = slot.u * Math.PI * 2;
      // 圓角六角抖動
      const hexCos = Math.cos(6 * theta);
      const hexSin = Math.sin(6 * theta);
      const r = baseR * (1 + 0.04 * hexCos);
      const dr = -0.24 * baseR * hexSin;

      // 本地座標 (lx, lz) 與切線 (dlx, dlz)
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const lx = sinT * r;
      const lz = cosT * r;
      const dlx = (cosT * r + sinT * dr);
      const dlz = (-sinT * r + cosT * dr);

      // 套用島的旋轉 rot (cosR, sinR)
      const cosR = islInfo.cosR;
      const sinR = islInfo.sinR;
      const rx = lx * cosR - lz * sinR;
      const rz = lx * sinR + lz * cosR;

      const ground = islInfo.island.group;
      const worldX = ground.position.x + rx * ground.scale.x;
      const worldZ = ground.position.z + rz * ground.scale.z;

      // 世界切線與朝向
      const twx = (dlx * cosR - dlz * sinR) * slot.dir;
      const twz = (dlx * sinR + dlz * cosR) * slot.dir;
      const facingYaw = Math.atan2(twx, twz);

      let hop = 0;
      let tiltZ = 0;
      let headYawOffset = 0;

      if (!prefersReduced) {
        // 停頓與行走狀態機
        if (slot.isPaused) {
          slot.pauseTimer -= stepDt;
          // 停頓時微轉頭（頭 yaw 柔和擺動）
          const pProg = Math.max(0, Math.min(1, 1 - (slot.pauseTimer / slot.pauseDuration)));
          headYawOffset = Math.sin(pProg * Math.PI) * slot.targetHeadYaw;

          if (slot.pauseTimer <= 0) {
            slot.isPaused = false;
            slot.walkTimer = 3.5 + rng() * 4.5; // 下一段走 3.5–8 秒
          }
        } else {
          // 行走移動
          slot.walkTimer -= stepDt;
          if (slot.walkTimer <= 0) {
            // 進入隨機停頓 1–2 秒
            slot.isPaused = true;
            slot.pauseDuration = 1.0 + rng() * 1.0;
            slot.pauseTimer = slot.pauseDuration;
            slot.targetHeadYaw = (rng() - 0.5) * 0.8; // yaw ±0.4
          }

          // 行進步長（弧長比例 du）
          const approxCircumference = baseR * Math.PI * 2;
          const du = (slot.speed / approxCircumference) * stepDt;
          slot.u = (slot.u + du * slot.dir) % 1.0;
          if (slot.u < 0) slot.u += 1.0;

          // 輕跳與身體擺動
          slot.phase += stepDt * slot.stepFreq;
          hop = Math.abs(Math.sin(slot.phase)) * 0.025;
          tiltZ = Math.sin(slot.phase) * 0.08;
        }
      }

      const s = slot.scale;
      const currY = groundY + hop;

      // 1. 身體矩陣 (中心高度 ≈ 0.165)
      _pos.set(worldX, currY + 0.165 * s, worldZ);
      _euler.set(0, facingYaw, tiltZ, 'YXZ');
      _quatBody.setFromEuler(_euler);
      _scale.set(s, s, s);
      _mat.compose(_pos, _quatBody, _scale);
      bodyMesh.setMatrixAt(i, _mat);

      // 2. 頭部矩陣 (中心高度 ≈ 0.385)
      _pos.set(worldX, currY + 0.385 * s, worldZ);
      _euler.set(0, facingYaw + headYawOffset, 0, 'YXZ');
      _quatHead.setFromEuler(_euler);
      _mat.compose(_pos, _quatHead, _scale);
      headMesh.setMatrixAt(i, _mat);

      // 3. 帽子矩陣 (中心高度 ≈ 0.45)
      _pos.set(worldX, currY + 0.45 * s, worldZ);
      _mat.compose(_pos, _quatHead, _scale);
      hatMesh.setMatrixAt(i, _mat);
    }

    bodyMesh.instanceMatrix.needsUpdate = true;
    headMesh.instanceMatrix.needsUpdate = true;
    hatMesh.instanceMatrix.needsUpdate = true;

    initialRendered = true;
  }

  /**
   * 資源釋放
   */
  function dispose() {
    scene.remove(group);
    bodyGeo.dispose();
    headGeo.dispose();
    hatGeo.dispose();
    bodyMat.dispose();
    headMat.dispose();
    hatMat.dispose();
    slots.length = 0;
  }

  return {
    group,
    setCrew,
    update,
    dispose,
  };
}
