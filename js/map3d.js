/* 柴寶島 map3d — Hex 2.5D archipelago (Three.js 2.5D Orthographic), dual-axis levels, pastel cream style */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeClayBuilding } from './clay-models.js';
import { createWalkers } from './walkers.js';

const SB = (window.SB = window.SB || {});

/* ============================================================
   基本常數與工具
   ============================================================ */
const SEA = -3.2;                 // 海平面高度（島頂 = 0）
const R = 5;                      // 六角形外接圓半徑
const GAP = 5.0;                  // 島與島之間的水道寬
const D = Math.sqrt(3) * R + GAP; // 相鄰島中心距
const COAST_RADIUS = D * Math.sqrt(3) + R * 1.2;
const DEG = Math.PI / 180;
const ISO_EL = 53 * DEG;          // 2.5D 正交俯角
const ISO_DIST = 90;              // 相機離中心距離
const CLAY_SCALE = 1.3;           // 黏土模型縮放（Lv3 主體放大 1.32 倍後仍留在六角島內、不壓到橋）

function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================
   零件幾何
   ============================================================ */
const prep = (g) => {
  g = g.index ? g.toNonIndexed() : g;
  g.deleteAttribute('uv');
  return g;
};
const G = {
  box:   prep(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)),
  cyl:   prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 16).translate(0, 0.5, 0)),
  cyl8:  prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 8).translate(0, 0.5, 0)),
  taper: prep(new THREE.CylinderGeometry(0.28, 0.5, 1, 10).translate(0, 0.5, 0)),
  hex:   prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 6).translate(0, 0.5, 0)),
  cone:  prep(new THREE.ConeGeometry(0.5, 1, 12).translate(0, 0.5, 0)),
  hip:   prep(new THREE.ConeGeometry(0.5, 1, 4).rotateY(Math.PI / 4).scale(Math.SQRT2, 1, Math.SQRT2).translate(0, 0.5, 0)),
  sph:   prep(new THREE.SphereGeometry(0.5, 14, 10)),
  dome:  prep(new THREE.SphereGeometry(0.5, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
  half:  prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2)),
  gable: prep(new THREE.CylinderGeometry(0.5, 0.5, 1, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, 0.25, 0).scale(1, 1 / 0.75, 1 / 0.866)),
  torus: prep(new THREE.TorusGeometry(0.5, 0.05, 6, 32)),
  leaf:  (() => {
    const g = new THREE.IcosahedronGeometry(0.5, 1);
    const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = Math.sin(v.x * 12.9 + v.y * 78.2 + v.z * 37.7) * 43758.5;
      v.multiplyScalar(1 + ((n - Math.floor(n)) - 0.5) * 0.22);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return prep(g);
  })(),
  ico:   prep(new THREE.IcosahedronGeometry(0.5, 0)),
};

/* ============================================================
   材質
   ============================================================ */
const MAT = {
  solid: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, metalness: 0.04 }),
  glow:  new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  win:   new THREE.MeshStandardMaterial({ color: 0xa9cbe0, emissive: 0xffcf7a, emissiveIntensity: 0, roughness: 0.25, metalness: 0.2, flatShading: true }),
};
function dimPatch(m) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\nfloat _l = dot(diffuseColor.rgb, vec3(.299,.587,.114));\ndiffuseColor.rgb = mix(mix(vec3(_l), diffuseColor.rgb, .18), vec3(.95,.90,.83), .55);'
    );
  };
  m.customProgramCacheKey = () => 'dim';
  return m;
}
MAT.dim = dimPatch(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 }));
MAT.dimWin = new THREE.MeshStandardMaterial({ color: 0xd9d0c4, roughness: 0.7, flatShading: true });
MAT.dimExtra = new THREE.MeshStandardMaterial({ color: 0xe2d8cb, roughness: 0.85 });
MAT.mist = new THREE.MeshStandardMaterial({ color: 0xfff6ea, roughness: 1, flatShading: true, transparent: true, opacity: 0.55, depthWrite: false });

const ANIMS = [];
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
function mat4(x, y, z, rx, ry, rz, sx, sy, sz) {
  _e.set(rx, ry, rz, 'YXZ');
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(_e), new THREE.Vector3(sx, sy, sz));
}
function merge(parts) {
  const geos = parts.map((p) => {
    const g = p.geo.clone();
    g.applyMatrix4(p.m);
    const n = g.attributes.position.count, c = new THREE.Color(p.c), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return g;
  });
  const out = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  return out;
}

class Kit {
  constructor() {
    this.solid = [];
    this.glow = [];
    this.win = [];
    this.anims = [];
    this.extras = [];
    this.stack = [new THREE.Matrix4()];
  }
  get M() { return this.stack[this.stack.length - 1]; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1) {
    this.stack.push(this.M.clone().multiply(mat4(x, y, z, 0, ry, 0, s, s, s)));
    return this;
  }
  pop() { this.stack.pop(); return this; }
  add(geo, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, layer = 'solid') {
    this[layer].push({ geo, c, m: this.M.clone().multiply(mat4(x, y, z, rx, ry, rz, sx, sy, sz)) });
    return this;
  }
  box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) { return this.add(G.box, c, x, y, z, w, h, d, rx, ry, rz); }
  cyl(x, y, z, r, h, c, seg = 16) { return this.add(seg <= 8 ? G.cyl8 : G.cyl, c, x, y, z, r * 2, h, r * 2); }
  cone(x, y, z, r, h, c) { return this.add(G.cone, c, x, y, z, r * 2, h, r * 2); }
  sph(x, y, z, r, c) { return this.add(G.sph, c, x, y, z, r * 2, r * 2, r * 2); }
  roof(x, y, z, len, h, wid, c, ry = 0) { return this.add(G.gable, c, x, y, z, len, h, wid, 0, ry, 0); }
  hip(x, y, z, w, h, d, c, ry = 0) { return this.add(G.hip, c, x, y, z, w, h, d, 0, ry, 0); }
  dome(x, y, z, r, c, hs = 1) { return this.add(G.dome, c, x, y, z, r * 2, r * 2 * hs, r * 2); }
  gbox(x, y, z, w, h, d, c) { return this.add(G.box, c, x, y, z, w, h, d, 0, 0, 0, 'glow'); }
  gsph(x, y, z, r, c) { return this.add(G.sph, c, x, y, z, r * 2, r * 2, r * 2, 0, 0, 0, 'glow'); }
  wbox(x, y, z, w, h, d) { return this.add(G.box, 0, x, y, z, w, h, d, 0, 0, 0, 'win'); }
  anim(spec, x, y, z, ry, fn) {
    const sub = new Kit();
    fn(sub);
    this.anims.push({ spec, sub, m: this.M.clone().multiply(mat4(x, y, z, 0, ry, 0, 1, 1, 1)) });
    return this;
  }
  extra(mesh, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    this.extras.push({ mesh, m: this.M.clone().multiply(mat4(x, y, z, rx, ry, rz, sx, sy, sz)) });
    return this;
  }
  finalize(dim = false) {
    const g = new THREE.Group();
    if (this.solid.length) {
      const m = new THREE.Mesh(merge(this.solid), dim ? MAT.dim : MAT.solid);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    if (this.glow.length) g.add(new THREE.Mesh(merge(this.glow), dim ? MAT.dim : MAT.glow));
    if (this.win.length) {
      const m = new THREE.Mesh(merge(this.win), dim ? MAT.dimWin : MAT.win);
      m.receiveShadow = true;
      g.add(m);
    }
    for (const a of this.anims) {
      const sg = a.sub.finalize(dim);
      a.m.decompose(sg.position, sg.quaternion, sg.scale);
      g.add(sg);
      ANIMS.push({ obj: sg, baseY: sg.position.y, baseQ: sg.quaternion.clone(), phase: Math.random() * 6.28, frozen: dim, ...a.spec });
    }
    for (const e of this.extras) {
      e.m.decompose(e.mesh.position, e.mesh.quaternion, e.mesh.scale);
      e.mesh.castShadow = true;
      if (dim) e.mesh.material = Array.isArray(e.mesh.material) ? e.mesh.material.map(() => MAT.dimExtra) : MAT.dimExtra;
      g.add(e.mesh);
    }
    return g;
  }
}

/* ============================================================
   共用小物件與貼圖
   ============================================================ */
const C = {
  marble: 0xf3ede2, marble2: 0xe2d6c3, gold: 0xf2c14e, navy: 0x2b3a67, glass: 0x8fb8d6,
  wood: 0x7a5236, dark: 0x2c3440, white: 0xf2f4f6, red: 0xc8553d, stone: 0xbdb3a3,
};
function tree(k, x, z, s = 1, kind = 0, y = 0) {
  if (kind === 2) {
    k.cyl(x, y, z, 0.07 * s, 0.3 * s, C.wood, 8);
    for (let i = 0; i < 3; i++) k.cone(x, y + (0.25 + i * 0.32) * s, z, (0.42 - i * 0.1) * s, 0.55 * s, i % 2 ? 0x2f7d4f : 0x2a6f47);
  } else {
    k.add(G.taper, C.wood, x, y, z, 0.16 * s, 0.5 * s, 0.16 * s);
    k.add(G.leaf, kind ? 0x5aa84a : 0x6fb84f, x, y + 0.8 * s, z, 0.85 * s, 0.8 * s, 0.85 * s);
    if (s > 0.9) k.add(G.leaf, kind ? 0x4f9a43 : 0x63ab47, x + 0.18 * s, y + 1.05 * s, z - 0.1 * s, 0.5 * s, 0.5 * s, 0.5 * s);
  }
}
function lamp(k, x, z, y = 0) {
  k.cyl(x, y, z, 0.035, 0.7, C.dark, 8);
  k.gsph(x, y + 0.74, z, 0.07, 0xffd88a);
}
function windowsOn(k, x, y0, z, w, d, floors, fh) {
  for (let f = 0; f < floors; f++) {
    const y = y0 + f * fh + fh * 0.32, h = fh * 0.42;
    k.wbox(x, y, z + d / 2, w * 0.84, h, 0.04);
    k.wbox(x, y, z - d / 2 - 0.04, w * 0.84, h, 0.04);
    k.wbox(x + w / 2, y, z, 0.04, h, d * 0.84);
    k.wbox(x - w / 2 - 0.04, y, z, 0.04, h, d * 0.84);
  }
}
function tower(k, x, y0, z, w, d, floors, c, fh = 0.42) {
  k.box(x, y0, z, w, floors * fh, d, c);
  windowsOn(k, x, y0, z, w, d, floors, fh);
  return y0 + floors * fh;
}

function coinTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(110, 100, 10, 128, 128, 128);
  grd.addColorStop(0, '#fff2b8');
  grd.addColorStop(0.6, '#f2c14e');
  grd.addColorStop(1, '#b8861f');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#a8761a';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(128, 128, 104, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#9c6b12';
  g.font = 'bold 150px Georgia,serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('$', 128, 136);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const COIN_GEO = new THREE.CylinderGeometry(1, 1, 0.2, 40).rotateX(Math.PI / 2);
let COIN_MATS = null;
function getCoinMats() {
  if (!COIN_MATS) {
    const coinFace = new THREE.MeshStandardMaterial({
      map: coinTexture(),
      metalness: 0.35,
      roughness: 0.35,
      emissive: 0x6b4a00,
      emissiveIntensity: 0.35
    });
    COIN_MATS = [
      new THREE.MeshStandardMaterial({ color: 0xd9a73a, metalness: 0.5, roughness: 0.3, emissive: 0x5a3c00, emissiveIntensity: 0.3 }),
      coinFace,
      coinFace
    ];
  }
  return COIN_MATS;
}
let ALLOW_COIN = true; // 建築本體不放金幣，金幣只屬於持有 3 的鑲金裝飾
function coin(k, x, y, z, r) {
  if (!ALLOW_COIN) return;
  k.anim({ type: 'spinY', speed: 0.9, bob: 0.18 * r }, x, y, z, 0, (s) => {
    s.extra(new THREE.Mesh(COIN_GEO, getCoinMats()), 0, 0, 0, 0, 0, 0, r, r, r);
    s.add(G.torus, 0xffd56b, 0, 0, 0, r * 2.7, r * 2.7, r * 2.7, 0, 0, 0, 'glow');
  });
  k.add(G.torus, 0xffe09a, x, 0.05, z, r * 2.6, r * 2.6, r * 2.6, Math.PI / 2, 0, 0, 'glow');
}

const fallTex = (() => {
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = 'rgba(190,230,245,.55)';
  g.fillRect(0, 0, 64, 256);
  const r = rng(7);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
    g.fillRect(r() * 64, r() * 256, 2 + r() * 4, 20 + r() * 60);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1.6);
  return t;
})();
const fallMat = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true });
const fallGeo = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0);

/* ============================================================
   陸地（溫暖咖啡/奶茶色系岩壁 + 可愛草地）
   ============================================================ */
function hexVertex(i, r) {
  const a = i * 60 * DEG;
  return [Math.sin(a) * r, Math.cos(a) * r];
}
function buildLand(k, L, seed, fallVertex) {
  const rnd = rng(seed * 97 + L * 13);
  const top = -0.5;
  // 主體岩盤：暖咖啡/奶茶色 (#8c6b53)
  k.add(G.hex, 0x8c6b53, 0, SEA - 1.6, 0, R * 2 * 0.965, top - (SEA - 1.6), R * 2 * 0.965);
  // 玄武岩柱：暖咖啡調漸層
  const n = 16 + L * 10;
  for (let i = 0; i < n; i++) {
    const e = Math.floor(rnd() * 6), t = rnd();
    const [ax, az] = hexVertex(e, R * 0.95), [bx, bz] = hexVertex(e + 1, R * 0.95);
    const x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    const h = top - 0.05 - rnd() * (L >= 3 ? 2.1 : 1.3);
    const d = 0.55 + rnd() * 0.45;
    const shade = [0x9b785d, 0xa8856a, 0x85654d, 0xad8c72][Math.floor(rnd() * 4)];
    k.add(G.hex, shade, x, SEA - 1.2, z, d, h - (SEA - 1.2), d, 0, rnd() * 0.5, 0);
  }
  // 土層 + 草皮
  k.add(G.hex, L >= 3 ? 0xccbba5 : 0x9e7a57, 0, top, 0, R * 2, -0.12 - top, R * 2);
  const grass = [0xb0b882, 0xa3b26e, 0x98af60, 0x8ca75c, 0x809d56][L - 1]; // 黏土預覽的柔和橄欖綠
  k.add(G.hex, grass, 0, -0.12, 0, R * 2 * 0.985, 0.12, R * 2 * 0.985);
  // 沙灘與浪花
  k.add(G.hex, 0xfaedd0, 0, SEA - 0.4, 0, R * 2 * 1.1, 0.46, R * 2 * 1.1);
  k.add(G.hex, 0xf5fcfc, 0, SEA - 0.4, 0, R * 2 * 1.2, 0.42, R * 2 * 1.2);
  // 環島步道
  if (L >= 2) {
    const r = 3.6, c = L >= 3 ? 0xdcd5c6 : 0xe2c992;
    for (let e = 0; e < 6; e++) {
      const f = (30 + e * 60) * DEG;
      k.box(Math.sin(f) * r, 0, Math.cos(f) * r, r * 1.1547 + 0.2, 0.03, 0.42, c, f);
    }
  }
  // 路燈、金邊改由 buildDecor 依「真實帳戶持有」顯示（D016）
  // 樹
  const spots = [];
  for (let i = 0; i < 6; i++) {
    if (L < 5 && i !== fallVertex) spots.push([...hexVertex(i, 4.6), 1]);
    spots.push([...hexVertex(i - 0.17, 4.28), 0.75], [...hexVertex(i + 0.17, 4.28), 0.75]);
  }
  const want = [4, 8, 12, 16, 18][L - 1];
  for (let i = 0; i < Math.min(want, spots.length); i++) {
    const s = spots[(i * 7) % spots.length];
    tree(k, s[0], s[1], s[2] * (0.8 + rnd() * 0.35), Math.floor(rnd() * 3));
  }
  // 瀑布
  if (L >= 4) {
    const [x, z] = hexVertex(fallVertex, 4.98), a = fallVertex * 60 * DEG;
    k.extra(new THREE.Mesh(fallGeo, fallMat), x, 0.02, z, 0, a, 0, 1.3, -SEA + 0.1, 1);
    k.add(G.box, 0x6fb7d6, Math.sin(a) * 4.2, 0.005, Math.cos(a) * 4.2, 0.55, 0.02, 1.7, 0, a, 0);
    for (let i = 0; i < 4; i++) k.gsph(x + Math.sin(a) * 0.5 + (rnd() - 0.5), SEA + 0.15, z + Math.cos(a) * 0.5 + (rnd() - 0.5), 0.2 + rnd() * 0.2, 0xe8f6ff);
  }
}

// D016：裝飾層由真實帳戶持有等級決定。H=2 路燈＋旗子；H=3 再加鑲金邊、金色方尖碑、旋轉金幣
function buildDecor(k, H, fallVertex) {
  for (let i = 0; i < 6; i++) {
    if (i === fallVertex) continue;
    const [x, z] = hexVertex(i, 4.12);
    lamp(k, x, z);
  }
  const flagCols = [0xff9db0, 0x8fd3ec, 0xffd56b];
  for (let n = 0; n < 3; n++) {
    const v = (fallVertex + 1 + n * 2) % 6 + 0.5;
    const [x, z] = hexVertex(v, 4.05);
    k.cyl(x, 0, z, 0.03, 1.15, 0xf6efe0, 8);
    k.box(x + 0.17, 0.9, z, 0.32, 0.2, 0.03, flagCols[n], 0);
  }
  if (H < 3) return;
  for (let e = 0; e < 6; e++) {
    const f = (30 + e * 60) * DEG, r = R * 0.866;
    k.box(Math.sin(f) * r, -0.08, Math.cos(f) * r, R + 0.05, 0.14, 0.14, C.gold, f);
  }
  for (let i = 0; i < 6; i++) {
    if (i === fallVertex) continue;
    const [x, z] = hexVertex(i, 4.72);
    k.hip(x, 0, z, 0.3, 1.3, 0.3, C.gold);
    k.gsph(x, 1.38, z, 0.1, 0xffd56b);
  }
  const [cx, cz] = hexVertex(fallVertex + 3, 3.4);
  coin(k, cx, 1.6, cz, 0.45);
}

/* ============================================================
   建築函式
   ============================================================ */
function temple(k, x, z, w, d, h, n) {
  for (let i = 0; i < 3; i++) k.box(x, i * 0.12, z, w + 0.7 - i * 0.22, 0.12, d + 0.7 - i * 0.22, i % 2 ? C.marble2 : C.marble);
  const y0 = 0.36;
  k.box(x, y0, z - d * 0.12, w * 0.82, h, d * 0.68, C.marble2);
  k.box(x, y0, z - d * 0.12 + d * 0.34, w * 0.16, h * 0.62, 0.05, 0x6b4a2f);
  const r = 0.07 + h * 0.035, zf = z + d / 2 - 0.18;
  for (let i = 0; i < n; i++) {
    const xi = x - w / 2 + 0.2 + i * (w - 0.4) / (n - 1);
    k.cyl(xi, y0, zf, r, h, C.marble);
    k.box(xi, y0, zf, r * 2.6, 0.08, r * 2.6, C.marble2);
    k.box(xi, y0 + h - 0.08, zf, r * 2.6, 0.08, r * 2.6, C.marble2);
  }
  for (const sx of [-1, 1]) for (let j = 1; j < 3; j++) k.cyl(x + sx * (w / 2 - 0.2), y0, zf - j * (d - 0.4) / 2.2, r, h, C.marble);
  k.box(x, y0 + h, z, w + 0.12, 0.22, d + 0.12, C.marble);
  k.box(x, y0 + h + 0.22, z, w + 0.16, 0.06, d + 0.16, C.gold);
  k.roof(x, y0 + h + 0.28, z, d + 0.14, w * 0.24, w + 0.14, C.marble, Math.PI / 2);
  return y0 + h;
}
function goldBars(k, x, z, rows) {
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < rows - r; i++) {
      k.box(x + (i - (rows - r - 1) / 2) * 0.34, r * 0.12, z, 0.3, 0.12, 0.16, r % 2 ? 0xe0b13f : C.gold);
    }
  }
}
function bank(k, L) {
  if (L === 1) {
    k.box(0, 0, 0.5, 1.3, 0.8, 1, C.marble);
    k.roof(0, 0.8, 0.5, 1.5, 0.45, 1.2, C.navy);
    k.box(0, 0, 1.01, 0.35, 0.5, 0.04, 0x6b4a2f);
    for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) k.cyl(0.95, j * 0.07, 1.25 - i * 0.3, 0.16, 0.07, C.gold);
    goldBars(k, -1.1, 1.2, 2);
    coin(k, 0, 2.3, 0.5, 0.38);
  } else if (L === 2) {
    temple(k, 0, 0.4, 2.2, 1.6, 1.15, 4);
    goldBars(k, -1.7, 1.6, 2);
    goldBars(k, 1.7, 1.6, 2);
    coin(k, 0, 3.3, 0.4, 0.55);
  } else if (L === 3) {
    temple(k, 0, 0.7, 3.2, 2.1, 1.6, 6);
    for (const s of [-1, 1]) {
      k.box(s * 2.45, 0, -0.2, 1.1, 1.3, 1.5, C.marble2);
      windowsOn(k, s * 2.45, 0, -0.2, 1.1, 1.5, 3, 0.42);
      k.box(s * 2.45, 1.3, -0.2, 1.2, 0.1, 1.6, C.gold);
    }
    goldBars(k, -1.9, 2.3, 3);
    goldBars(k, 1.9, 2.3, 3);
    coin(k, 0, 4.5, 0.9, 0.8);
  } else {
    const big = L === 5;
    let y = tower(k, 0, 0, -1.4, big ? 2.8 : 2.2, big ? 2 : 1.6, big ? 12 : 13, C.navy, 0.42);
    if (big) {
      y = tower(k, 0, y, -1.4, 2.1, 1.5, 8, 0x34477a);
      y = tower(k, 0, y, -1.4, 1.4, 1.1, 6, 0x3d528a);
      k.box(0, y, -1.4, 1.6, 0.12, 1.3, C.gold);
      k.hip(0, y + 0.12, -1.4, 1.1, 2.4, 0.8, C.gold);
      k.gsph(0, y + 2.7, -1.4, 0.16, 0xfff1b0);
      k.add(G.torus, C.gold, 0, y + 0.9, -1.4, 1.9, 1.9, 1.9, Math.PI / 2, 0, 0, 'glow');
      for (const s of [-1, 1]) {
        const ty = tower(k, s * 2.45, 0, -0.9, 1.1, 1.1, 14, 0x3a4d7d);
        k.box(s * 2.45, ty, -0.9, 1.2, 0.1, 1.2, C.gold);
        k.hip(s * 2.45, ty + 0.1, -0.9, 0.8, 1.2, 0.8, C.gold);
      }
    } else {
      k.box(0, y, -1.4, 2.3, 0.14, 1.7, C.gold);
      k.cyl(0, y + 0.14, -1.4, 0.05, 1.4, C.dark, 8);
      k.gsph(0, y + 1.6, -1.4, 0.09, 0xff6a5a);
    }
    temple(k, 0, big ? 1.55 : 1.25, big ? 3.6 : 3.2, 2, big ? 2 : 1.8, 6);
    if (!big) {
      for (const s of [-1, 1]) {
        k.box(s * 2.5, 0, 0.3, 1.1, 1.6, 1.6, C.marble2);
        windowsOn(k, s * 2.5, 0, 0.3, 1.1, 1.6, 4, 0.4);
        k.box(s * 2.5, 1.6, 0.3, 1.2, 0.1, 1.7, C.gold);
      }
    }
    goldBars(k, -2.2, 2.3, big ? 4 : 3);
    goldBars(k, 2.2, 2.3, big ? 4 : 3);
    coin(k, 0, big ? 6.8 : 5.6, big ? 2.1 : 1.6, big ? 1.3 : 1.0);
  }
}

function house(k, x, z, w, d, h, ry, wall, roof, chim = true) {
  k.push(x, 0, z, ry);
  k.box(0, 0, 0, w, h, d, wall);
  k.roof(0, h, 0, w + 0.16, Math.min(w, d) * 0.55, d + 0.18, roof);
  k.box(0, 0, d / 2, 0.22, 0.4, 0.04, 0x7a4b2a);
  k.wbox(-w * 0.28, h * 0.5, d / 2, 0.2, 0.2, 0.04);
  k.wbox(w * 0.28, h * 0.5, d / 2, 0.2, 0.2, 0.04);
  if (chim) k.box(w * 0.28, h, -d * 0.15, 0.14, 0.55, 0.14, 0x8c5a48);
  k.pop();
}
function apartment(k, x, z, w, d, floors, wall, garden = false) {
  const fh = 0.42, top = tower(k, x, 0, z, w, d, floors, wall, fh);
  for (let f = 1; f < floors; f++) k.box(x, f * fh - 0.02, z + d / 2 + 0.08, w * 0.92, 0.06, 0.18, 0xf7f3ea);
  k.box(x - w * 0.22, top, z - d * 0.15, w * 0.3, 0.32, d * 0.3, wall);
  k.cyl(x + w * 0.22, top, z + d * 0.1, 0.16, 0.1, C.dark, 8);
  k.cyl(x + w * 0.22, top + 0.1, z + d * 0.1, 0.17, 0.3, 0xe4ecf2);
  if (garden) {
    k.box(x, top, z, w * 0.95, 0.08, d * 0.95, 0x6a9a4a);
    tree(k, x + w * 0.25, z - d * 0.25, 0.45, 1, top + 0.08);
    tree(k, x - w * 0.25, z + d * 0.25, 0.4, 0, top + 0.08);
  }
  return top;
}
const WALLS = [0xf6e7cf, 0xead3b4, 0xf3dad6, 0xdfe8d6, 0xf1e1c0];
const ROOFS = [0xc8553d, 0xb04a3a, 0x9e5a3c, 0x3e6b8c, 0xd06a3e];
function housing(k, L) {
  const H = (i, x, z, w = 1.05, d = 0.9, h = 0.75, ry = 0) => house(k, x, z, w, d, h, ry, WALLS[i % 5], ROOFS[i % 5]);
  if (L === 1) {
    H(0, -1, 0.6, 0.9, 0.8, 0.6, 0.3);
    H(1, 1.1, 0.9, 0.9, 0.8, 0.6, -0.3);
    H(2, 0, -1, 0.95, 0.8, 0.62);
    for (let i = 0; i < 7; i++) k.box(-1.6 + i * 0.5, 0, 1.9, 0.06, 0.3, 0.06, C.wood);
    k.box(0, 0.18, 1.9, 3.1, 0.05, 0.04, C.wood);
  } else if (L === 2) {
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 + 30) * DEG;
      H(i, Math.sin(a) * 2, Math.cos(a) * 2, 1.05, 0.9, 0.75, a);
    }
    tree(k, 0, 0, 1.1, 0);
  } else if (L === 3) {
    apartment(k, -1.2, -1.1, 1.4, 1.2, 5, WALLS[0]);
    apartment(k, 1.2, -1.1, 1.4, 1.2, 6, WALLS[3]);
    H(1, -2.1, 1.4); H(2, -0.7, 2.1); H(4, 0.7, 2.1); H(0, 2.1, 1.4);
  } else if (L === 4) {
    apartment(k, -1.7, -1.1, 1.3, 1.2, 8, WALLS[0]);
    apartment(k, 0, -1.8, 1.4, 1.2, 10, WALLS[3]);
    apartment(k, 1.7, -1.1, 1.3, 1.2, 7, WALLS[2]);
    H(1, -2.2, 1.3); H(2, -0.75, 1.9); H(4, 0.75, 1.9); H(0, 2.2, 1.3);
    tree(k, 0, 0.3, 0.9, 1);
  } else {
    apartment(k, -1.1, -1.3, 1.4, 1.4, 16, 0xe9eef3, true);
    apartment(k, 1.1, -1.3, 1.4, 1.4, 16, 0xe9eef3, true);
    k.box(0, 4.2, -1.3, 0.9, 0.5, 0.7, 0x9cc4dd);
    k.wbox(0, 4.32, -0.95, 0.8, 0.26, 0.04);
    apartment(k, -2.5, 0.6, 1.1, 1.1, 7, WALLS[2]);
    apartment(k, 2.5, 0.6, 1.1, 1.1, 7, WALLS[4]);
    H(1, -1.2, 2.1); H(4, 1.2, 2.1);
    k.box(0, 0, 1.05, 1.3, 0.06, 0.8, 0xe8e0d0);
    k.box(0, 0.04, 1.05, 1.1, 0.04, 0.6, 0x5ec4e6);
  }
}

function field(k, x, z, w, d, kind) {
  const soil = kind === 'rice' ? 0x6a8f8a : 0x8a5a3b;
  k.box(x, 0, z, w, 0.07, d, soil);
  const crop = { green: 0x6fae3e, wheat: 0xe9c46a, cabbage: 0x9fd16b, rice: 0x8ccf5a }[kind];
  const rows = Math.max(2, Math.floor(d / 0.26));
  for (let i = 0; i < rows; i++) {
    const zz = z - d / 2 + (i + 0.5) * d / rows;
    k.box(x, 0.07, zz, w * 0.9, kind === 'wheat' ? 0.22 : 0.12, d / rows * 0.5, crop);
  }
}
function barn(k, x, z, ry, s = 1) {
  k.push(x, 0, z, ry, s);
  k.box(0, 0, 0, 1.6, 1.0, 1.2, 0xb23a2e);
  k.roof(0, 1.0, 0, 1.75, 0.7, 1.4, 0x4f2a22, Math.PI / 2);
  k.box(0, 0, 0.61, 0.62, 0.7, 0.03, 0xf4efe6);
  k.box(0, 0.02, 0.63, 0.06, 0.8, 0.02, 0xb23a2e, 0, 0, 0.72);
  k.box(0, 0.02, 0.63, 0.06, 0.8, 0.02, 0xb23a2e, 0, 0, -0.72);
  k.wbox(0, 1.1, 0.6, 0.24, 0.24, 0.04);
  k.pop();
}
function silo(k, x, z, h) {
  k.cyl(x, 0, z, 0.42, h, 0xdcdcd6);
  for (let y = 0.5; y < h; y += 0.7) k.cyl(x, y, z, 0.43, 0.06, 0xa9aba6);
  k.dome(x, h, z, 0.42, 0xb23a2e);
}
function cow(k, x, z, ry) {
  k.push(x, 0, z, ry);
  k.box(0, 0.16, 0, 0.26, 0.22, 0.46, C.white);
  k.box(0, 0.24, 0.26, 0.16, 0.16, 0.16, 0x2a2a2a);
  k.box(0.08, 0.3, -0.05, 0.11, 0.08, 0.14, 0x2a2a2a);
  k.box(-0.07, 0.22, 0.1, 0.12, 0.1, 0.1, 0x2a2a2a);
  for (const a of [[-0.09, -0.16], [0.09, -0.16], [-0.09, 0.16], [0.09, 0.16]]) k.box(a[0], 0, a[1], 0.05, 0.16, 0.05, 0x2a2a2a);
  k.pop();
}
function hay(k, x, z) { k.add(G.cyl8, 0xe6c264, x, 0.2, z, 0.4, 0.4, 0.4, 0, 0, Math.PI / 2); }
function greenhouse(k, x, z, len) {
  k.box(x, 0, z, len, 0.18, 1, 0xe8ece9);
  k.add(G.half, 0xd8f0ea, x, 0.18, z, len, 0.95, 0.95);
  for (let i = 0; i <= 4; i++) k.add(G.torus, 0xf6f8f7, x - len / 2 + i * len / 4, 0.18, z, 0.95, 0.95, 1, 0, Math.PI / 2, 0);
}
function agri(k, L) {
  if (L === 1) {
    field(k, -1, 0.6, 1.4, 1.4, 'green');
    field(k, 0.9, 0.9, 1.2, 1.2, 'wheat');
    k.box(1.2, 0, -1.1, 0.8, 0.55, 0.7, 0xa0703f);
    k.roof(1.2, 0.55, -1.1, 0.9, 0.4, 0.8, 0x7a4b2a);
    hay(k, -0.3, -1.2);
  } else if (L === 2) {
    field(k, -1.6, 1.3, 1.3, 1.3, 'green');
    field(k, 0, 1.5, 1.3, 1.3, 'wheat');
    field(k, 1.6, 1.3, 1.3, 1.3, 'rice');
    field(k, -1.1, -0.3, 1.3, 1.1, 'cabbage');
    barn(k, 1.3, -1.2, -0.3);
    cow(k, -1.9, -1.6, 0.6);
    cow(k, -1.1, -1.95, -0.4);
  } else if (L === 3) {
    field(k, -1.7, 1.5, 1.3, 1.3, 'green');
    field(k, 0, 1.8, 1.3, 1.3, 'wheat');
    field(k, 1.7, 1.5, 1.3, 1.3, 'rice');
    field(k, -2.1, 0.1, 1.1, 1.1, 'cabbage');
    field(k, -0.7, 0.2, 1.2, 1.1, 'wheat');
    barn(k, 0.9, -1.2, -0.2);
    silo(k, 2.35, -0.6, 2.1);
    hay(k, 0.4, 0.1); hay(k, 1.0, 0.25); hay(k, 1.5, 0.05);
    cow(k, -1.8, -1.5, 0.6); cow(k, -1.0, -1.9, -0.4); cow(k, -1.6, -2.3, 1.8);
  } else {
    field(k, -1.9, 1.8, 1.4, 1.2, 'green');
    field(k, 0, 2.1, 1.5, 1.2, 'wheat');
    field(k, 1.9, 1.8, 1.4, 1.2, 'rice');
    field(k, 0.9, 0.55, 1.2, 1.0, 'cabbage');
    greenhouse(k, -1.5, 0.5, 1.9);
    greenhouse(k, -1.5, -0.7, 1.9);
    barn(k, 1.2, -0.9, -0.25);
    silo(k, 2.5, -1.4, 2.6);
    silo(k, 1.9, -2.3, 2.1);
    cow(k, -0.2, -1.4, 0.4);
    cow(k, 0.3, -1.9, -1.2);
    if (L === 5) {
      let y = 0;
      for (let i = 0; i < 6; i++) {
        k.box(-0.6, y, -2.1, 1.3, 0.7, 1.1, 0xcfe8e6);
        k.box(-0.6, y + 0.12, -2.1, 1.1, 0.3, 0.9, 0x5fae45);
        k.box(-0.6, y + 0.62, -2.1, 1.4, 0.08, 1.2, 0xf2f2ee);
        y += 0.7;
      }
      k.dome(-0.6, y, -2.1, 0.55, 0xbfe6e2);
      k.gsph(-0.6, y + 0.6, -2.1, 0.1, 0xc9ffb0);
      k.add(G.dome, 0xbfe3ea, -2.3, 0, -1.7, 1.3, 1.3, 1.3);
    } else {
      k.box(-0.4, 0, -2.0, 1.1, 0.03, 1.0, 0x5aa6c8);
      hay(k, -0.6, -1.0); hay(k, -0.1, -0.85);
    }
  }
}

function containers(k, x, z, nx, nz, ny, seed) {
  const cols = [0xe76f51, 0x2a9d8f, 0xf4a261, 0x457b9d, 0xe9c46a, 0xd1495b], r = rng(seed);
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const h = 1 + Math.floor(r() * ny);
      for (let y = 0; y < h; y++) k.box(x + i * 0.72, y * 0.3, z + j * 0.32, 0.7, 0.29, 0.3, cols[Math.floor(r() * cols.length)]);
    }
  }
}
function ship(k, x, z, len, loaded) {
  k.anim({ type: 'bob', bob: 0.05, roll: 0.015 }, x, SEA - 0.18, z, 0, (s) => {
    s.box(0, 0, 0, len, 0.28, 1.0, 0x9e2f2f);
    s.box(0, 0.28, 0, len, 0.32, 1.0, 0x253461);
    s.add(G.gable, 0x253461, len / 2, 0, 0, 0.5, 0.6, 1.0, 0, -Math.PI / 2, 0);
    s.box(-len / 2 + 0.45, 0.6, 0, 0.7, 0.8, 0.8, C.white);
    s.wbox(-len / 2 + 0.45, 1.1, 0.41, 0.6, 0.12, 0.02);
    s.cyl(-len / 2 + 0.3, 1.4, 0, 0.12, 0.45, 0xe76f51, 8);
    if (loaded) containers(s, -len / 2 + 1.1, -0.32, Math.floor((len - 1.4) / 0.72), 3, 3, len * 10);
  });
}
function gantry(k, x, z, h, boom) {
  const O = 0xf77f00;
  for (const sx of [-0.55, 0.55]) for (const sz of [-0.6, 0.6]) k.box(x + sx, 0, z + sz, 0.14, h, 0.14, O);
  for (const sx of [-0.55, 0.55]) k.box(x + sx, h * 0.45, z, 0.1, 0.1, 1.3, O);
  k.box(x, h, z + boom / 2 - 0.7, 1.3, 0.22, boom + 1.4, O);
  k.box(x, h + 0.22, z - 0.3, 0.5, 0.35, 0.5, 0xf4f1e8);
  k.wbox(x, h + 0.32, z - 0.04, 0.4, 0.14, 0.03);
  k.box(x, h - 1.2, z + boom * 0.7, 0.02, 1.2, 0.02, C.dark);
  k.box(x, h - 1.42, z + boom * 0.7, 0.5, 0.2, 0.3, 0x457b9d);
}
const BEAM_GEO = new THREE.ConeGeometry(0.7, 7, 16, 1, true).translate(0, -3.5, 0).rotateX(Math.PI / 2);
const BEAM_MAT = new THREE.MeshBasicMaterial({ color: 0xfff1b5, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
function lighthouse(k, x, z, h, beam) {
  const seg = 5;
  for (let i = 0; i < seg; i++) k.add(G.taper, i % 2 ? 0xd1495b : C.white, x, i * h / seg, z, 0.8 - i * 0.08, h / seg, 0.8 - i * 0.08);
  k.cyl(x, h, z, 0.38, 0.06, C.dark);
  k.cyl(x, h + 0.06, z, 0.22, 0.32, 0x9bd0e6);
  k.gsph(x, h + 0.22, z, 0.14, 0xfff0a0);
  k.cone(x, h + 0.38, z, 0.3, 0.3, 0xd1495b);
  if (beam) k.anim({ type: 'spinY', speed: 1.1 }, x, h + 0.22, z, 0, (s) => s.extra(new THREE.Mesh(BEAM_GEO, BEAM_MAT), 0, 0, 0));
}
function pier(k, x, z0, z1, w, c) {
  k.box(x, -0.28, (z0 + z1) / 2, w, 0.16, z1 - z0, c);
  for (let z = z0 + 0.6; z < z1; z += 0.9) for (const s of [-1, 1]) k.cyl(x + s * w * 0.42, SEA - 0.3, z, 0.07, -SEA + 0.1, 0x5d4632, 8);
}
function warehouse(k, x, z, len) {
  k.box(x, 0, z, len, 0.8, 1.3, 0xc9ccd1);
  k.add(G.half, 0x8e97a3, x, 0.8, z, len, 0.8, 1.3);
  k.box(x, 0, z + 0.66, len * 0.5, 0.6, 0.03, 0x5b6470);
}
function port(k, L) {
  if (L === 1) {
    pier(k, 0.9, 3.3, 6.2, 0.7, 0x9c7a52);
    k.anim({ type: 'bob', bob: 0.04, roll: 0.04 }, 1.75, SEA - 0.05, 5.5, 0.4, (s) => {
      s.box(0, 0, 0, 0.9, 0.18, 0.4, 0x8a5a3b);
      s.box(0, 0.18, 0, 0.7, 0.02, 0.3, 0xb08a5a);
    });
    k.box(-0.8, 0, 1.2, 1.1, 0.7, 0.8, 0x9c7a52);
    k.roof(-0.8, 0.7, 1.2, 1.2, 0.4, 0.9, 0x6b4a2f);
    k.box(0.3, 0, 1.6, 0.35, 0.3, 0.35, 0xb08a5a);
    k.box(0.65, 0, 1.75, 0.3, 0.25, 0.3, 0xa07a4a);
  } else if (L === 2) {
    pier(k, 1.2, 3.3, 6.6, 0.9, 0xa9a49a);
    pier(k, -1.2, 3.3, 5.6, 0.6, 0x9c7a52);
    ship(k, 0.05, 6.4, 1.8, false);
    lighthouse(k, -2.4, 2.1, 1.6, false);
    k.box(-0.4, 0, 1.2, 1.3, 0.8, 0.9, 0x9fa6ad);
    k.roof(-0.4, 0.8, 1.2, 1.4, 0.4, 1.0, 0x5b6470);
    containers(k, 0.9, 0.9, 2, 1, 1, 4);
  } else {
    pier(k, 0, 3.2, 5.9, 4.6, 0xa9a49a);
    k.box(0, -0.12, 5.9, 4.7, 0.12, 0.25, 0xf2c14e);
    if (L === 3) {
      ship(k, 0.4, 6.9, 3.2, true);
      for (const s of [-1, 1]) k.box(1.6 + s * 0.5, 0, 3.6, 0.14, 2.2, 0.14, 0xf77f00, 0, 0, s * 0.25);
      k.box(1.6, 2.1, 4.2, 0.2, 0.2, 2.4, 0xf77f00);
      containers(k, -1.9, 0.4, 3, 3, 3, 7);
      containers(k, 0.3, 0.7, 2, 2, 2, 9);
      warehouse(k, -0.2, -1.8, 2.4);
      lighthouse(k, -2.5, 2.3, 2.2, false);
    } else {
      const big = L === 5;
      ship(k, 0.3, 7.2, big ? 5.6 : 4.2, true);
      gantry(k, big ? -0.6 : 0.8, 3.0, big ? 4.2 : 3.6, 4.6);
      if (big) gantry(k, 1.8, 3.0, 4.2, 4.6);
      containers(k, -2.3, 0.2, 4, 4, big ? 5 : 4, 11);
      containers(k, 0.6, 0.5, 3, 3, big ? 4 : 3, 13);
      warehouse(k, -0.9, -1.9, 2.4);
      warehouse(k, 1.6, -1.6, 1.5);
      lighthouse(k, -2.6, 2.4, big ? 3.4 : 2.6, big);
    }
  }
}

function turbine(k, x, z, h, blade, y = 0) {
  k.add(G.taper, 0xf2f4f6, x, y, z, 0.32 * h / 3, h, 0.32 * h / 3);
  k.box(x, y + h - 0.05, z - 0.1, 0.26, 0.24, 0.55, 0xe6e9ec);
  k.anim({ type: 'spinZ', speed: 1.6 + Math.random() * 0.5 }, x, y + h + 0.07, z + 0.2, 0, (s) => {
    s.sph(0, 0, 0, 0.12, 0xe6e9ec);
    for (let i = 0; i < 3; i++) s.box(0, 0, 0, 0.12, blade, 0.04, 0xf7f8f9, 0, 0, i * 120 * DEG);
  });
}
function solarRow(k, x, z, len, n = 1) {
  for (let r = 0; r < n; r++) {
    const zz = z + r * 0.55;
    k.box(x, 0, zz, 0.05, 0.25, 0.05, C.dark);
    k.box(x, 0.22, zz, len, 0.04, 0.42, 0x23407a, 0, -0.5);
    for (let i = 1; i < 4; i++) k.box(x - len / 2 + i * len / 4, 0.245, zz - 0.01, 0.015, 0.02, 0.4, 0x9fb7dd, 0, -0.5);
  }
}
function battery(k, x, z) {
  k.box(x, 0, z, 0.8, 0.5, 0.45, 0xeef2f0);
  k.gbox(x, 0.5, z, 0.82, 0.05, 0.47, 0x7dff9a);
}
function energy(k, L) {
  if (L === 1) {
    turbine(k, 1.1, -0.8, 2.2, 0.85);
    solarRow(k, -1, 0.8, 1.3, 1);
  } else if (L === 2) {
    turbine(k, -1.4, -1.1, 3, 1.1);
    turbine(k, 1.4, -1.4, 3, 1.1);
    solarRow(k, -0.3, 1.0, 2.6, 2);
    battery(k, 1.6, 0.5);
  } else if (L === 3) {
    turbine(k, -2.0, -1.0, 3.6, 1.3);
    turbine(k, 0, -2.0, 3.6, 1.3);
    turbine(k, 2.0, -1.0, 3.6, 1.3);
    solarRow(k, -0.2, 0.5, 3.0, 4);
    battery(k, 2.1, 1.1); battery(k, 2.1, 1.8);
  } else if (L === 4) {
    turbine(k, -2.3, -1.0, 4.2, 1.5);
    turbine(k, -0.8, -2.2, 4.2, 1.5);
    turbine(k, 0.8, -2.2, 4.2, 1.5);
    turbine(k, 2.3, -1.0, 4.2, 1.5);
    solarRow(k, -0.1, 0.3, 3.2, 4);
    battery(k, -2.3, 1.4); battery(k, 2.3, 1.4);
    for (const s of [-1, 1]) {
      k.cyl(s * 2.4, SEA - 0.3, 7, 0.35, 0.7, 0xf2c14e);
      turbine(k, s * 2.4, 7, 3.8, 1.4, SEA + 0.4);
    }
  } else {
    k.cyl(0, 0, -0.5, 0.55, 0.4, 0xd8d2c4);
    k.add(G.taper, 0xf2f2ee, 0, 0.4, -0.5, 0.7, 5.2, 0.7);
    k.cyl(0, 5.6, -0.5, 0.42, 0.9, 0x3a3f48);
    k.add(G.cyl, 0xffc35a, 0, 5.75, -0.5, 0.9, 0.6, 0.9, 0, 0, 0, 'glow');
    k.cone(0, 6.5, -0.5, 0.3, 0.5, 0x3a3f48);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, r = 1.35 + ring * 0.55, mx = Math.sin(a) * r, mz = -0.5 + Math.cos(a) * r;
      k.box(mx, 0, mz, 0.04, 0.2, 0.04, C.dark);
      k.box(mx, 0.2, mz, 0.36, 0.03, 0.28, 0xbfe0f2, a, -0.6);
    }
    for (const p of [[-2.6, -1.4], [2.6, -1.4], [-1.3, -2.8], [1.3, -2.8]]) turbine(k, p[0], p[1], 4.6, 1.6);
    solarRow(k, -1.6, 1.9, 1.6, 2);
    solarRow(k, 1.6, 1.9, 1.6, 2);
    for (const p of [[-3.2, 7.2], [-1.1, 7.8], [1.1, 7.8], [3.2, 7.2]]) {
      k.cyl(p[0], SEA - 0.3, p[1], 0.35, 0.7, 0xf2c14e);
      turbine(k, p[0], p[1], 4.2, 1.5, SEA + 0.4);
    }
  }
}

function chip(k, x, y, z, s) {
  k.box(x, y, z, s, 0.14, s, 0x1d2330);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = -s / 2 + (i + 0.5) * s / n;
    k.box(x + t, y, z + s / 2, s / n * 0.45, 0.06, 0.22, C.gold);
    k.box(x + t, y, z - s / 2 - 0.22, s / n * 0.45, 0.06, 0.22, C.gold);
    k.box(x + s / 2, y, z + t, 0.22, 0.06, s / n * 0.45, C.gold);
    k.box(x - s / 2 - 0.22, y, z + t, 0.22, 0.06, s / n * 0.45, C.gold);
  }
  k.box(x, y + 0.14, z, s * 0.55, 0.04, s * 0.55, 0x3a4252);
  k.gbox(x, y + 0.18, z, s * 0.3, 0.02, s * 0.3, 0x35e0ff);
  for (let i = 0; i < 3; i++) {
    k.gbox(x - s * 0.4, y + 0.145, z - s * 0.3 + i * s * 0.3, s * 0.12, 0.01, 0.03, 0x35e0ff);
    k.gbox(x + s * 0.28, y + 0.145, z - s * 0.3 + i * s * 0.3, s * 0.12, 0.01, 0.03, 0x35e0ff);
  }
}
function dish(k, x, z, h, ry) {
  k.cyl(x, 0, z, 0.07, h, 0x8a96a3, 8);
  k.push(x, h, z, ry);
  k.add(G.dome, 0xf2f4f6, 0, 0, 0, 1.1, 0.45, 1.1, -2.2, 0, 0);
  k.box(0, 0, 0, 0.03, 0.5, 0.03, C.dark, 0, -0.6);
  k.pop();
}
function datacenter(k, x, z, w, d) {
  k.box(x, 0, z, w, 0.9, d, 0x2c3440);
  for (let i = 0; i < 4; i++) k.gbox(x - w / 2 + (i + 0.5) * w / 4, 0.1, z + d / 2, 0.05, 0.7, 0.02, 0x35e0ff);
  k.box(x, 0.9, z, w * 0.9, 0.12, d * 0.9, 0x4a5568);
}
function radioTower(k, x, z, h) {
  k.add(G.taper, 0xd1495b, x, 0, z, 0.3, h, 0.3);
  for (let y = 0.8; y < h; y += 0.9) k.add(G.torus, 0xe6e9ec, x, y, z, 0.5 - y / h * 0.25, 0.5 - y / h * 0.25, 0.5 - y / h * 0.25, Math.PI / 2, 0, 0);
  k.gsph(x, h + 0.05, z, 0.09, 0xff4040);
}
function tech(k, L) {
  if (L === 1) {
    k.box(0, 0, 0, 1.4, 0.8, 1, 0x7d8b99);
    k.box(0, 0.8, 0, 1.5, 0.08, 1.1, 0x5d6b7a);
    chip(k, 0, 0.88, 0, 0.55);
    k.cyl(0.9, 0, -0.6, 0.03, 1.4, C.dark, 8);
    k.gsph(0.9, 1.42, -0.6, 0.05, 0xff5050);
  } else if (L === 2) {
    const y = tower(k, -0.7, 0, -0.3, 1.5, 1.3, 4, 0x6c7b8b);
    chip(k, -0.7, y, -0.3, 0.95);
    dish(k, 1.5, 0.8, 0.9, 0.6);
    k.box(1.1, 0, -1.2, 1.0, 0.5, 0.8, 0x5d6b7a);
  } else {
    const big = L >= 4, s = L === 5 ? 2.15 : big ? 1.9 : 1.6;
    k.box(0, 0, -0.6, 3.1, 1.2, 2.2, 0xe4e8ec);
    windowsOn(k, 0, 0, -0.6, 3.1, 2.2, 2, 0.55);
    k.box(0, 1.2, -0.6, 3.2, 0.08, 2.3, 0x9aa5b1);
    chip(k, 0, 1.28, -0.6, s);
    for (const p of [[-1.3, -1.5], [1.3, -1.5]]) k.box(p[0], 1.28, p[1], 0.4, 0.3, 0.3, 0xb8c0c8);
    dish(k, 2.2, 1.5, 1.0, 0.5);
    if (!big) {
      const y = tower(k, -2.0, 0, 1.3, 0.9, 0.9, 4, 0x6c7b8b);
      k.box(-2.0, y, 1.3, 1.0, 0.06, 1.0, 0x9aa5b1);
    }
    if (big) {
      datacenter(k, -1.6, 1.7, 1.3, 0.9);
      datacenter(k, -0.1, 2.0, 1.2, 0.8);
      radioTower(k, 2.4, -0.1, L === 5 ? 4.5 : 4.2);
      for (const a of [-1, 1]) k.gbox(a * 1.65, 0.01, 0.7, 0.05, 0.01, 2.4, 0x35e0ff);
      k.gbox(0, 0.01, 1.0, 3.3, 0.01, 0.05, 0x35e0ff);
    }
    if (L === 5) {
      k.add(G.hex, 0x7fb3d5, 2.1, 0, -2.0, 1.2, 7.5, 1.2);
      windowsOn(k, 2.1, 0, -2.0, 0.95, 0.95, 17, 0.44);
      k.cone(2.1, 7.5, -2.0, 0.55, 1.2, 0xe4e8ec);
      k.anim({ type: 'spinY', speed: 0.6, bob: 0.12 }, 2.1, 7.0, -2.0, 0, (sub) => {
        sub.add(G.torus, 0x35e0ff, 0, 0, 0, 2.2, 2.2, 2.2, Math.PI / 2, 0, 0, 'glow');
        sub.add(G.torus, 0x9ff3ff, 0, 0.35, 0, 1.6, 1.6, 1.6, Math.PI / 2 + 0.3, 0, 0, 'glow');
      });
    }
  }
}

function track(k, x, z, len, wid) {
  k.box(x, 0, z, len, 0.04, wid, 0xc0503a);
  for (const s of [-1, 1]) k.add(G.cyl, 0xc0503a, x + s * len / 2, 0, z, wid, 0.04, wid);
  const iw = wid * 0.62;
  k.box(x, 0.02, z, len, 0.04, iw, 0x5fa64a);
  for (const s of [-1, 1]) k.add(G.cyl, 0x5fa64a, x + s * len / 2, 0.02, z, iw, 0.04, iw);
  for (const s of [-1, 1]) k.box(x, 0.041, z + s * (iw / 2 + (wid - iw) / 4), len, 0.01, 0.015, C.white);
  k.box(x, 0.061, z, 0.02, 0.01, iw * 0.9, C.white);
}
function clockTower(k, x, z, h, roofC = 0x3f6e5a) {
  k.box(x, 0, z, 0.9, h, 0.9, 0xf1e3c8);
  k.box(x, h, z, 1.0, 0.1, 1.0, 0xb5654a);
  for (let i = 0; i < 4; i++) {
    k.push(x, h - 0.55, z, i * Math.PI / 2);
    k.add(G.cyl, C.white, 0, 0, 0.45, 0.55, 0.04, 0.55, Math.PI / 2, 0, 0);
    k.box(0, 0, 0.5, 0.04, 0.2, 0.02, C.dark);
    k.box(0.05, 0, 0.5, 0.14, 0.04, 0.02, C.dark, 0, 0, 0);
    k.pop();
  }
  k.hip(x, h + 0.1, z, 1.0, 1.1, 1.0, roofC);
  k.gsph(x, h + 1.25, z, 0.07, 0xffd56b);
  for (let f = 1; f < h - 0.9; f += 0.7) k.wbox(x, f, z + 0.45, 0.2, 0.3, 0.03);
}
function school(k, x, z, w, d, floors, ry = 0) {
  k.push(x, 0, z, ry);
  const top = tower(k, 0, 0, 0, w, d, floors, 0xb5654a, 0.48);
  k.roof(0, top, 0, w + 0.2, 0.55, d + 0.2, 0x4a5d7e);
  k.box(0, 0, d / 2, 0.5, 0.55, 0.1, 0xf1e3c8);
  k.pop();
}
function book(k, x, z, s, y = 0) {
  k.box(x, y, z, 0.5 * s, 0.4 * s, 0.4 * s, 0xb5654a);
  for (const sgn of [-1, 1]) {
    k.box(x + sgn * 0.38 * s, y + 0.4 * s, z, 0.78 * s, 0.07 * s, 1.0 * s, 0x2b3a67, 0, 0, sgn * 0.32);
    k.box(x + sgn * 0.36 * s, y + 0.45 * s, z, 0.7 * s, 0.06 * s, 0.92 * s, 0xfbf6ea, 0, 0, sgn * 0.32);
  }
  k.box(x, y + 0.4 * s, z, 0.06 * s, 0.1 * s, 1.0 * s, 0x2b3a67);
}
function library(k, x, z, r, gold) {
  for (let i = 0; i < 2; i++) k.cyl(x, i * 0.12, z, r + 0.35 - i * 0.12, 0.12, 0xe2d6c3, 16);
  k.cyl(x, 0.24, z, r, 1.1, 0xf1e3c8, 16);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    k.cyl(x + Math.sin(a) * (r + 0.12), 0.24, z + Math.cos(a) * (r + 0.12), 0.06, 1.1, C.white, 8);
  }
  k.cyl(x, 1.34, z, r + 0.2, 0.12, 0xe2d6c3, 16);
  k.cyl(x, 1.46, z, r * 0.8, 0.4, 0xf1e3c8, 16);
  k.dome(x, 1.86, z, r * 0.8, gold ? C.gold : 0x6fa58c);
  k.cone(x, 1.86 + r * 0.8, z, 0.08, 0.5, C.gold);
}
function edu(k, L) {
  if (L === 1) {
    k.box(0, 0, -0.4, 1.6, 0.8, 1.0, 0xb5654a);
    k.roof(0, 0.8, -0.4, 1.75, 0.5, 1.15, 0x4a5d7e);
    k.box(0, 0.8, -0.4, 0.35, 0.7, 0.35, 0xf1e3c8);
    k.cone(0, 1.5, -0.4, 0.3, 0.45, 0x4a5d7e);
    k.wbox(-0.45, 0.35, 0.1, 0.3, 0.25, 0.03);
    k.wbox(0.45, 0.35, 0.1, 0.3, 0.25, 0.03);
    k.cyl(1.3, 0, 0.8, 0.03, 1.6, C.white, 8);
    k.box(1.48, 1.3, 0.8, 0.35, 0.22, 0.02, 0xd1495b);
  } else if (L === 2) {
    k.box(0, 0, -1.2, 1.8, 0.9, 1.0, 0xb5654a);
    k.roof(0, 0.9, -1.2, 1.95, 0.5, 1.15, 0x4a5d7e);
    k.box(0, 0.9, -1.2, 0.35, 0.75, 0.35, 0xf1e3c8);
    k.cone(0, 1.65, -1.2, 0.3, 0.45, 0x4a5d7e);
    windowsOn(k, 0, 0, -1.2, 1.8, 1.0, 2, 0.42);
    track(k, 0, 1.3, 1.6, 1.2);
    k.cyl(-1.8, 0, 0.2, 0.03, 1.6, C.white, 8);
    k.box(-1.62, 1.3, 0.2, 0.35, 0.22, 0.02, 0xd1495b);
  } else if (L === 3) {
    school(k, 0.3, -1.5, 3.0, 1.0, 3);
    clockTower(k, -2.2, -0.4, 2.8);
    track(k, 0.4, 1.5, 2.0, 1.3);
    k.cyl(-1.9, 0, 1.6, 0.03, 1.8, C.white, 8);
    k.box(-1.72, 1.5, 1.6, 0.35, 0.22, 0.02, 0xd1495b);
  } else {
    const big = L === 5;
    school(k, -0.6, -2.0, 2.7, 1.0, big ? 4 : 3);
    clockTower(k, -2.5, -0.5, big ? 4.4 : 3.5);
    library(k, 1.8, -1.2, big ? 1.05 : 0.9, big);
    track(k, 0, 1.7, 2.2, 1.3);
    book(k, -2.0, 1.5, big ? 1.1 : 0.9);
    if (big) {
      k.cyl(2.4, 0, 1.4, 0.55, 0.8, C.white);
      k.dome(2.4, 0.8, 1.4, 0.55, 0xe8edf2);
      k.box(2.4, 0.9, 1.4, 0.12, 0.5, 0.9, 0x3a3f48, 0.5, -0.3);
    }
  }
}

function cardTexture(style) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 322;
  const g = cv.getContext('2d');
  const S = [
    ['#16224a', '#2f6fa8', '#9fe3ff'],
    ['#7a5512', '#e8b84a', '#fff1c2'],
    ['#3c3f46', '#b9c0c8', '#ffffff']
  ][style];
  const grd = g.createLinearGradient(0, 0, 512, 322);
  grd.addColorStop(0, S[0]); grd.addColorStop(1, S[1]);
  g.fillStyle = grd; g.fillRect(0, 0, 512, 322);
  g.globalAlpha = 0.18; g.fillStyle = S[2];
  g.beginPath(); g.arc(430, 40, 180, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(470, 300, 120, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
  g.fillStyle = '#e9c46a'; g.fillRect(52, 112, 82, 62);
  g.strokeStyle = '#a67c1e'; g.lineWidth = 3;
  for (const y of [132, 154]) { g.beginPath(); g.moveTo(52, y); g.lineTo(134, y); g.stroke(); }
  g.beginPath(); g.moveTo(93, 112); g.lineTo(93, 174); g.stroke();
  g.strokeStyle = S[2]; g.lineWidth = 5;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(160, 143, 14 + i * 12, -0.7, 0.7); g.stroke(); }
  g.fillStyle = S[2]; g.font = 'bold 34px Menlo,monospace'; g.fillText('**** **** **** 8888', 52, 238);
  g.font = 'bold 30px Helvetica,Arial,sans-serif'; g.fillText(['REWARDS', 'GOLD', 'PLATINUM'][style], 52, 72);
  g.globalAlpha = 0.9; g.beginPath(); g.moveTo(440, 252);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.lineTo(440 + Math.sin(a) * 30, 270 - Math.cos(a) * 30); }
  g.fill(); g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const CARD_GEO = new THREE.BoxGeometry(1, 0.63, 0.05).translate(0, 0.315, 0);
let CARD_MATS = null;
function getCardMats() {
  if (!CARD_MATS) {
    CARD_MATS = [0, 1, 2].map((s) => {
      const face = new THREE.MeshStandardMaterial({ map: cardTexture(s), roughness: 0.35, metalness: 0.15, emissive: 0xffffff, emissiveIntensity: 0 });
      const edge = new THREE.MeshStandardMaterial({ color: [0x16224a, 0xc99a2e, 0x9aa1aa][s], roughness: 0.4, metalness: 0.4 });
      return [edge, edge, edge, edge, face, face];
    });
  }
  return CARD_MATS;
}
function card(k, x, y, z, w, style = 0, ry = 0, rz = 0) {
  k.extra(new THREE.Mesh(CARD_GEO, getCardMats()[style]), x, y, z, 0, ry, rz, w, w, w);
}
function bag(k, x, z, c, s = 1) {
  k.box(x, 0, z, 0.36 * s, 0.46 * s, 0.2 * s, c);
  k.add(G.torus, 0x3a3f48, x, 0.46 * s, z, 0.24 * s, 0.3 * s, 0.24 * s);
}
function pos(k, x, z) {
  k.box(x, 0, z, 0.08, 0.55, 0.08, C.dark);
  k.box(x, 0.55, z, 0.3, 0.06, 0.22, 0x3a3f48, 0, -0.4);
  k.gbox(x, 0.6, z + 0.01, 0.2, 0.02, 0.12, 0x7dff9a);
}
function cardIsland(k, L) {
  if (L === 1) {
    k.box(0, 0, 0.2, 1.0, 1.1, 0.7, 0xdfe5ec);
    k.box(0, 1.1, 0.2, 1.1, 0.1, 0.8, C.navy);
    k.gbox(0, 0.55, 0.56, 0.5, 0.32, 0.02, 0x6fd3ff);
    k.box(0, 0.3, 0.56, 0.42, 0.05, 0.05, C.dark);
    card(k, 0, 1.2, 0.2, 1.2, 0);
    bag(k, 1.2, 0.9, 0xe76f51);
    pos(k, -1.1, 0.9);
  } else if (L === 2) {
    k.box(0, 0, -0.3, 2.3, 1.1, 1.4, 0xf4efe6);
    k.wbox(0, 0.1, 0.41, 1.9, 0.7, 0.04);
    for (let i = 0; i < 6; i++) k.box(-1.0 + i * 0.4, 1.0, 0.55, 0.4, 0.06, 0.4, i % 2 ? C.white : 0xe63946, 0, 0.35);
    card(k, 0, 1.1, -0.3, 1.9, 0);
    bag(k, 1.5, 1.0, 0xe76f51);
    bag(k, 1.85, 0.7, 0x2a9d8f, 0.8);
    pos(k, -1.4, 0.9);
  } else if (L === 3) {
    const y = tower(k, 0, 0, -0.6, 3.4, 2.0, 3, 0xe9edf2, 0.45);
    k.box(0, y, -0.6, 3.5, 0.1, 2.1, 0x9aa5b1);
    card(k, 0, y + 0.1, -0.6, 3.2, 0);
    for (const [x, c] of [[-1.9, 0xe76f51], [-1.5, 0x2a9d8f], [1.7, 0xf4a261]]) bag(k, x, 1.5, c, 1.4);
    pos(k, -0.4, 1.4);
    pos(k, 0.4, 1.4);
  } else {
    const big = L === 5;
    let y = tower(k, 0, 0, -0.9, 3.6, 2.2, big ? 9 : 5, big ? 0xdfe6ee : 0xe9edf2, 0.45);
    k.box(0, y, -0.9, 3.7, 0.12, 2.3, C.gold);
    if (big) {
      card(k, -0.5, y + 0.12, -1.2, 3.4, 2, 0, 0.3);
      card(k, 0, y + 0.12, -0.9, 3.4, 1, 0, 0);
      card(k, 0.5, y + 0.12, -0.6, 3.4, 0, 0, -0.3);
    } else {
      card(k, -0.3, y + 0.12, -1.1, 3.3, 1, 0, 0.16);
      card(k, 0.3, y + 0.12, -0.75, 3.3, 0, 0, -0.12);
    }
    for (const s of [-1, 1]) {
      const wy = tower(k, s * 2.55, 0, 0.3, 1.1, 1.6, big ? 5 : 3, 0xf4efe6, 0.45);
      k.box(s * 2.55, wy, 0.3, 1.2, 0.1, 1.7, 0xe63946);
    }
    for (const [x, c] of [[-1.3, 0xe76f51], [-0.85, 0x2a9d8f], [1.1, 0xf4a261], [1.55, 0x5b4b8a]]) bag(k, x, 1.9, c, 1.6);
    pos(k, -0.2, 1.5);
    pos(k, 0.4, 1.5);
    if (big) {
      k.anim({ type: 'spinY', speed: 0.7, bob: 0.2 }, 0, 0, 2.2, 0, (s) => {
        s.extra(new THREE.Mesh(CARD_GEO, getCardMats()[1]), 0, 2.6, 0, 0, 0, 0, 1.6, 1.6, 1.6);
        s.add(G.torus, 0xffd56b, 0, 3.1, 0, 2.6, 2.6, 2.6, Math.PI / 2, 0, 0, 'glow');
      });
    }
  }
}

/* ============================================================
   九座島定義（中央 uni，外圈 6 座功能島，外圍外匯島、信託島）
   ============================================================ */
const DEFS = [
  { id: 'uni',     name: '財寶大學', fn: edu,        a: null, r: 0 },
  { id: 'savings', name: '存錢果園', fn: agri,       a: -30,  r: 1 },
  { id: 'payment', name: '支付港口', fn: port,       a: 30,   r: 1 },
  { id: 'credit',  name: '信用卡山', fn: cardIsland, a: 90,   r: 1 },
  { id: 'invest',  name: '投資森林', fn: tech,       a: 150,  r: 1 },
  { id: 'loan',    name: '貸款峽谷', fn: housing,    a: 210,  r: 1 },
  { id: 'insure',  name: '保險燈塔', fn: bank,       a: 270,  r: 1 },
  { id: 'fx',      name: '外匯島',   fn: energy,     a: 0,    r: Math.sqrt(3) },
  { id: 'trust',   name: '信託島',   fn: bank,       a: 180,  r: Math.sqrt(3) },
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
.m3-info { aspect-ratio:1;flex:none;padding:0;justify-content:center;color:var(--brown);font:bold 24px Georgia,serif;cursor:pointer }
@media(max-width:359px){.m3-hud{padding-inline:5px}.m3-hud-r{gap:3px}.m3-brand{padding-right:6px;gap:3px}.m3-brand-pup{width:28px;height:28px}.m3-grow-btn{padding-inline:5px}}
.m3-coin-ic {
  font-size: 16px;
  line-height: 1;
}
.m3-grow-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px 0 6px;
  border-radius: var(--r-pill, 999px);
  background: #ffffff;
  border: none;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  font: 600 13px var(--round, PingFang TC, system-ui, sans-serif);
  color: var(--ink, #333333);
  cursor: pointer;
  white-space: nowrap;
  transition: opacity .15s;
}
.m3-grow-btn span:first-child {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--chb-yellow, #FFC72C);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex: none;
}
.m3-grow-btn:active {
  opacity: .85;
}

.m3-labels {
  display: none !important; /* 使用者要求：地圖不顯示文字標籤 */
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 5;
}
.m3-pill {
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
let islandOutline = null;
let walkers = null;
let labelsContainer = null, rotWrapEl = null, hudCoinEl = null;
let dirty = true, ro = null;
let animRaf = 0, simT = 0, lastTime = nowSec();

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
  const goal = viewStop * 2 * Math.PI / VIEW_COUNT;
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

// 進場鏡頭：從正上方俯瞰往下降（拉近），再傾斜至固定俯角。
function playIntro() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const minPolar = ctl2.minPolarAngle;
  const endPolar = 90 * DEG - ISO_EL;
  const startPolar = 0.5 * DEG;               // 幾乎正上方（完全 0° 會讓 lookAt 失去方向）
  const startZoom = 0.45, endZoom = 1;
  const setCam = (polar, zoom) => {
    ortho.position.set(0, Math.cos(polar) * ISO_DIST, Math.sin(polar) * ISO_DIST).add(ctl2.target);
    ortho.lookAt(ctl2.target);
    ortho.zoom = zoom;
    ortho.updateProjectionMatrix();
    dirty = true;
  };
  ctl2.enabled = false;
  ctl2.minPolarAngle = 0;
  setCam(startPolar, startZoom);
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  tween(2.4, 0.15, (p) => {
    const z = easeOut(seg(p, 0, 0.6));           // 前段：俯瞰下降
    const t = easeInOut(seg(p, 0.45, 1));         // 後段：傾斜至固定俯角
    setCam(startPolar + (endPolar - startPolar) * t, startZoom + (endZoom - startZoom) * z);
  }, () => {
    ctl2.minPolarAngle = minPolar;
    ctl2.enabled = true;
  }, 'intro');
}

function flyToOverview() {
  moveTarget(new THREE.Vector3(0, 1, 0), 1, 0.65);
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
  if (!s || !s.previewMesh) return;
  s.previewMesh.visible = true;
  dirty = true;
  if (s.previewTimer) clearTimeout(s.previewTimer);
  s.previewTimer = setTimeout(() => {
    s.previewMesh.visible = false;
    dirty = true;
    s.previewTimer = null;
  }, 3000);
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

function updateIslandVisual(s, popAnimation = false) {
  const id = s.id;
  const isUni = id === 'uni';
  const isPreviewOnly = isPreviewIsland(id);

  const envLv = isUni ? getUniEnvLevel() : getEnvLevel(id);
  const holdLv = isUni ? 2 : (isPreviewOnly ? 0 : getHoldLevel(id));
  const held = isUni ? true : (isPreviewOnly ? false : isHeld(id));

  // 陸地對應：未持有且 envLevel=0 -> land[0]（灰暗）；否則 envLevel 0/1/2/3 -> land[1]/[2]/[4]/[5]
  let targetLandIdx = 0;
  if (isPreviewOnly) {
    targetLandIdx = 0;
  } else if (!held && envLv === 0) {
    targetLandIdx = 0;
  } else {
    const landMap = [1, 2, 4, 5];
    targetLandIdx = landMap[Math.min(3, Math.max(0, envLv))];
  }

  // 更新陸地顯示
  for (let L = 0; L <= 5; L++) {
    if (s.land[L]) s.land[L].visible = (L === targetLandIdx);
  }

  if (s.clay) {
    // 黏土模型：所有方塊建築與 map3d 裝飾層一律隱藏（黏土有自己的旗燈與金飾）
    Object.keys(s.build).forEach((key) => { s.build[key].visible = false; });
    s.decor.forEach((dg) => { if (dg) dg.visible = false; });

    const newLearning = envLv;
    const newHolding = isPreviewOnly ? 0 : holdLv;
    const oldLearning = s.clay.learning;
    const oldHolding = s.clay.holding;
    const changed = (oldLearning !== newLearning || oldHolding !== newHolding);

    if (popAnimation && changed) {
      cancelTween('clay_' + s.idx);
      s.ring.visible = true;
      s.ring.scale.setScalar(2);
      s.ring.material.opacity = 0.9;
      tween(0.9, 0, (p) => {
        const curL = oldLearning + (newLearning - oldLearning) * p;
        const curH = oldHolding + (newHolding - oldHolding) * p;
        s.clay.learning = curL;
        s.clay.holding = curH;
        s.clay.appearance(curL, curH);

        const rp = Math.min(1, p * 1.3);
        s.ring.scale.setScalar(2 + rp * 4.5);
        s.ring.material.opacity = (1 - rp) * 0.9;

        const bounce = 1 + 0.12 * Math.sin(p * Math.PI);
        s.clay.wrap.scale.set(CLAY_SCALE, CLAY_SCALE * bounce, CLAY_SCALE);
        dirty = true;
      }, () => {
        s.clay.learning = newLearning;
        s.clay.holding = newHolding;
        s.clay.appearance(newLearning, newHolding);
        s.clay.wrap.scale.setScalar(CLAY_SCALE);
        s.ring.visible = false;
        dirty = true;
      }, 'clay_' + s.idx);
    } else {
      cancelTween('clay_' + s.idx);
      s.clay.learning = newLearning;
      s.clay.holding = newHolding;
      s.clay.appearance(newLearning, newHolding);
      s.clay.wrap.scale.setScalar(CLAY_SCALE);
      s.ring.visible = false;
    }
  } else {
    // 建築對應（D016）：大小看知識＋行動 envLevel 0/1/2/3 -> L1/L2/L4/L5；
    // 沒有真實帳戶 -> 奶油白模（'d'）；持有 1 上色；持有 2 加路燈旗子；持有 3 鑲金。財寶大學人人平等，只上色不鑲金
    const sizeL = [1, 2, 4, 5][Math.min(3, Math.max(0, envLv))];
    const painted = isUni || (!isPreviewOnly && holdLv > 0);
    const targetBuildIdx = sizeL + (painted ? '' : 'd');
    const decorLv = (isUni || isPreviewOnly) ? 0 : holdLv;
    s.decor.forEach((dg, H) => { if (dg) dg.visible = decorLv >= 2 && H === Math.min(3, decorLv); });

    // 更新建築顯示
    const prevBuildIdx = s.currentBuildIdx;
    const BKEYS = Object.keys(s.build);
    if (popAnimation && targetBuildIdx !== prevBuildIdx) {
      cancelTween('build_' + s.idx);
      const growNew = () => {
        BKEYS.forEach((key) => { s.build[key].visible = (key === targetBuildIdx); });
        const nb = s.build[targetBuildIdx];
        nb.scale.set(0.001, 0.001, 0.001);
        s.ring.visible = true;
        s.ring.scale.setScalar(2);
        s.ring.material.opacity = 0.9;
        tween(0.75, 0, (p) => {
          const e = Math.max(0.001, easeOutBack(p));
          nb.scale.set(0.55 + 0.45 * e, e, 0.55 + 0.45 * e);
          const rp = Math.min(1, p * 1.3);
          s.ring.scale.setScalar(2 + rp * 4.5);
          s.ring.material.opacity = (1 - rp) * 0.9;
          dirty = true;
        }, () => {
          nb.scale.set(1, 1, 1);
          s.ring.visible = false;
          dirty = true;
        }, 'build_' + s.idx);
      };

      if (prevBuildIdx !== -1 && s.build[prevBuildIdx]) {
        const ob = s.build[prevBuildIdx];
        tween(0.2, 0, (p) => {
          const e = 1 - easeInOut(p);
          ob.scale.set(1, Math.max(0.001, e), 1);
          dirty = true;
        }, () => {
          ob.visible = false;
          ob.scale.set(1, 1, 1);
          growNew();
        }, 'build_' + s.idx);
      } else {
        growNew();
      }
    } else {
      BKEYS.forEach((key) => {
        s.build[key].visible = (key === targetBuildIdx);
        s.build[key].scale.set(1, 1, 1);
      });
      s.ring.visible = false;
    }

    s.currentBuildIdx = targetBuildIdx;
  }

  s.currentLandIdx = targetLandIdx;
  updatePillContent(s);

  // 依等級設定工作人員走動人數：灰暗未開發或預覽島 0，否則 envLv 0/1/2/3 -> 1/2/4/6
  const crewTable = [1, 2, 4, 6];
  const targetCrew = (isPreviewOnly || targetLandIdx === 0) ? 0 : crewTable[Math.min(3, Math.max(0, envLv))];
  const prevCrew = s.crewCount || 0;
  s.crewCount = targetCrew;
  if (walkers) {
    walkers.setCrew(s.id, targetCrew, { enter: popAnimation && targetCrew > prevCrew });
  }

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
    focus(list[0].id);
    setTimeout(() => list.forEach((s) => updateIslandVisual(s, true)), 650);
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
  if (!hudCoinEl) return;
  const coins = SB.state && SB.state.coins != null ? SB.state.coins : 0;
  hudCoinEl.textContent = typeof SB.fmt === 'function' ? SB.fmt(coins) : String(coins);
}

/* ============================================================
   場景建立與主迴圈
   ============================================================ */
let clouds = null;
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const AX = { y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
let waterU = null, skyU = null;

function setupScene() {
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffebd6, 70, 260);

  // 天空：粉嫩奶油＋淡桃色
  skyU = {
    top: { value: new THREE.Color(0xfff4e6) },
    horizon: { value: new THREE.Color(0xffd8be) },
    low: { value: new THREE.Color(0xffe4d0) },
    sunDir: { value: new THREE.Vector3(0.45, 0.8, 0.4).normalize() },
    sunCol: { value: new THREE.Color(0xffe8ba) },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyU,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top,horizon,low,sunDir,sunCol; varying vec3 vD;
        void main(){ float h=vD.y; vec3 c = h>0. ? mix(horizon,top,pow(clamp(h,0.,1.),.5)) : mix(horizon,low,clamp(-h*6.,0.,1.));
          float s=max(dot(normalize(vD),normalize(sunDir)),0.);
          c += sunCol*(pow(s,900.)*5. + pow(s,40.)*.3 + pow(s,6.)*.15);
          gl_FragColor=vec4(c,1.); }`,
    })
  );
  sky.renderOrder = -1;
  scene.add(sky);

  // 海水：薄荷藍綠（#62c6dd / #3aa6c4 系）＋奶油霧色
  waterU = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x8fd8e0) },
    uShallow: { value: new THREE.Color(0xc4f0ea) },
    uSunDir: { value: new THREE.Vector3(0.45, 0.8, 0.4).normalize() },
    uSun: { value: new THREE.Color(0xfff5e6) },
    uFog: { value: new THREE.Color(0xffebd6) },
  };
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(600, 72).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: waterU,
      vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform float uTime; uniform vec3 uDeep,uShallow,uSunDir,uSun,uFog; varying vec3 vW;
        void main(){ vec2 p=vW.xz; float d=length(p);
          float w = sin(p.x*.35+uTime*.9)*.5 + sin(p.y*.42-uTime*.7)*.5 + sin((p.x+p.y)*.9+uTime*1.7)*.25;
          vec3 col = mix(uDeep,uShallow,(1.-smoothstep(8.,40.,d))*.85) + w*.02;
          vec3 V = normalize(cameraPosition-vW);
          vec3 N = normalize(vec3(cos(p.x*.8+uTime)*.07+cos(p.y*1.7-uTime*1.4)*.05, 1., sin(p.y*.7+uTime*.8)*.07+sin(p.x*1.9+uTime*1.1)*.05));
          vec3 H = normalize(V+normalize(uSunDir)); col += uSun*pow(max(dot(N,H),0.),220.)*1.8;
          col = mix(col,uFog,smoothstep(60.,380.,d));
          gl_FragColor=vec4(col,1.); }`,
    })
  );
  water.position.y = SEA;
  scene.add(water);

  // 陽光與環境光：照黏土預覽的明亮打光（天空光為主、太陽偏弱、背面補光），陰影淡
  const sun = new THREE.DirectionalLight(0xfff2e9, 1.48);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 180 });
  sun.position.set(36, 64, 32);
  sun.target.position.set(0, 0, 0);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  sun.shadow.radius = 3.5;
  const hemi = new THREE.HemisphereLight(0xfff9ef, 0xc7a28a, 2.25);
  const fill = new THREE.DirectionalLight(0xfff8ef, 0.36);
  fill.position.set(-32, 36, -48);
  scene.add(hemi, fill);

  // 群島根結點
  islandRoot = new THREE.Group();
  scene.add(islandRoot);
  // 一次只標示一座島；與升級光環分開，避免兩種回饋互相蓋掉。
  islandOutline = new THREE.Mesh(
    new THREE.RingGeometry(R * 0.95, R * 1.045, 6, 1, Math.PI / 2).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff831d, toneMapped: false })
  );
  islandOutline.visible = false;
  islandRoot.add(islandOutline);

  // 建立 9 座島
  islands = DEFS.map((d, i) => {
    const g = new THREE.Group();
    const dd = D * (d.r || 1);
    const pos = d.a === null ? new THREE.Vector2(0, 0) : new THREE.Vector2(Math.sin(d.a * DEG) * dd, Math.cos(d.a * DEG) * dd);
    g.position.set(pos.x, 0, pos.y);
    if (d.id === 'uni') g.scale.setScalar(1.14);
    g.userData.islandId = d.id;
    islandRoot.add(g);

    const rot = d.a === null ? 0 : d.a * DEG;
    const fallVertex = d.a === null ? 0 : (((Math.round((d.a + 30) / 60) % 6) + 6) % 6);
    const land = [], build = {};

    // land[0]：灰暗未開發
    {
      const kl = new Kit();
      buildLand(kl, 1, i + 1, fallVertex);
      const lg = kl.finalize(true);
      lg.visible = false;
      g.add(lg);
      land[0] = lg;
    }

    // land[1..5] 與 build[1..5]
    for (let L = 1; L <= 5; L++) {
      const kl = new Kit();
      buildLand(kl, L, i + 1, fallVertex);
      const lg = kl.finalize();
      lg.visible = false;
      g.add(lg);
      land[L] = lg;

      // D016：建築大小看知識＋行動（L），質感看持有：每級預建「白模」與「上色」兩版
      if (L === 3) continue;
      ALLOW_COIN = false;
      for (const dim of [false, true]) {
        const kb = new Kit();
        kb.push(0, 0, 0, rot);
        d.fn(kb, L);
        kb.pop();
        const bg = kb.finalize(dim);
        bg.visible = false;
        g.add(bg);
        build[L + (dim ? 'd' : '')] = bg;
      }
      ALLOW_COIN = true;
    }

    // 裝飾層：decor[2] 路燈＋旗子；decor[3] 再加鑲金
    const decor = [];
    for (const H of [2, 3]) {
      const kd = new Kit();
      buildDecor(kd, H, fallVertex);
      const dg = kd.finalize();
      dg.visible = false;
      g.add(dg);
      decor[H] = dg;
    }

    // 黏土建築模型（若有黏土模型則加入 wrapper，方塊建築仍預建保留回退但保持隱藏）
    const clay = makeClayBuilding(d.id);
    let clayState = null;
    if (clay) {
      const wrap = new THREE.Group();
      wrap.scale.setScalar(CLAY_SCALE);
      wrap.rotation.y = rot;
      wrap.position.y = 0;
      wrap.add(clay.group);
      g.add(wrap);
      clayState = {
        wrap,
        appearance: clay.appearance,
        learning: 0,
        holding: 0,
      };
    }

    // 預覽持有外觀專用模型（半透明 build[3]）
    let previewMesh = null;
    {
      const kp = new Kit();
      kp.push(0, 0, 0, rot);
      d.fn(kp, 3);
      kp.pop();
      previewMesh = kp.finalize(true);
      previewMesh.traverse((o) => {
        if (o.isMesh && o.material) {
          if (Array.isArray(o.material)) {
            o.material = o.material.map((m) => {
              const cm = m.clone();
              cm.transparent = true;
              cm.opacity = 0.65;
              return cm;
            });
          } else {
            o.material = o.material.clone();
            o.material.transparent = true;
            o.material.opacity = 0.65;
          }
        }
      });
      previewMesh.visible = false;
      g.add(previewMesh);
    }

    // 升級光環
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1, 6, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffd56b, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
    );
    ring.raycast = () => {};
    ring.position.y = 0.08;
    ring.visible = false;
    g.add(ring);

    // HTML 膠囊標籤
    const pillEl = document.createElement('div');
    pillEl.className = 'm3-pill';
    pillEl.dataset.id = d.id;
    labelsContainer.appendChild(pillEl);

    // 各建設等級已預建。取一次聯集，涵蓋外匯島延伸的碼頭，轉向時即可直接投影邊界。
    const bounds = new THREE.Box3().setFromObject(g);
    const footprint = {
      x: Math.max(g.position.x - bounds.min.x, bounds.max.x - g.position.x, 1.25 * R * g.scale.x),
      z: Math.max(g.position.z - bounds.min.z, bounds.max.z - g.position.z, 1.25 * R * g.scale.z),
    };
    const s = {
      idx: i,
      id: d.id,
      name: getIslandName(d.id),
      def: d,
      group: g,
      footprint,
      clay: clayState,
      land,
      build,
      decor,
      previewMesh,
      ring,
      pillEl,
      currentLandIdx: -1,
      currentBuildIdx: -1,
      previewTimer: null,
    };
    return s;
  });

  islandMap = {};
  islands.forEach((s) => { islandMap[s.id] = s; });

  // 木橋連接
  (() => {
    const k = new Kit();
    const pairs = [];
    for (let i = 1; i <= 6; i++) {
      pairs.push([0, i]);
      pairs.push([i, (i % 6) + 1]);
    }
    // fx (7, a=0) 連接 savings (1, a=-30) 與 payment (2, a=30)
    pairs.push([7, 1], [7, 2]);
    // trust (8, a=180) 連接 invest (4, a=150) 與 loan (5, a=210)
    pairs.push([8, 4], [8, 5]);

    for (const [a, b] of pairs) {
      const A = islands[a].group.position, B = islands[b].group.position;
      const u = new THREE.Vector3().subVectors(B, A).normalize();
      const p0 = A.clone().addScaledVector(u, 3.95 * islands[a].group.scale.x);
      const p1 = B.clone().addScaledVector(u, -3.95 * islands[b].group.scale.x);
      const len = p0.distanceTo(p1), mid = p0.clone().add(p1).multiplyScalar(0.5), yaw = Math.atan2(u.x, u.z);
      k.push(mid.x, 0, mid.z, yaw);
      const N = 14, H = 0.55;
      for (let j = 0; j < N; j++) {
        const t0 = j / N, t1 = (j + 1) / N, z0 = -len / 2 + t0 * len, z1 = -len / 2 + t1 * len;
        const y0 = Math.sin(Math.PI * t0) * H, y1 = Math.sin(Math.PI * t1) * H, sl = Math.atan2(y1 - y0, z1 - z0);
        k.box(0, y0 - 0.14, z0 + (z1 - z0) / 2 - 0.02, 1.05, 0.14, (z1 - z0) + 0.06, j % 2 ? 0xb89b72 : 0xa98b62, 0, -sl);
        for (const s of [-1, 1]) k.box(s * 0.52, y0 + 0.08, (z0 + z1) / 2, 0.08, 0.08, (z1 - z0) + 0.04, 0xe8dcc6, 0, -sl);
        if (j % 3 === 0) for (const s of [-1, 1]) k.box(s * 0.52, y0 - 0.02, z0, 0.1, 0.32, 0.1, 0xd8cbb2);
      }
      for (const t of [0.28, 0.72]) {
        const z = -len / 2 + t * len, y = Math.sin(Math.PI * t) * H;
        k.cyl(0, SEA - 0.3, z, 0.28, y - SEA + 0.1, 0xbcae96, 8);
        k.box(0, y - 0.32, z, 1.2, 0.18, 0.5, 0xcabda6);
      }
      for (const z of [-len / 2 + 0.1, len / 2 - 0.1]) for (const s of [-1, 1]) lamp(k, s * 0.62, z);
      k.pop();
    }
    islandRoot.add(k.finalize());
  })();

  // 航行小帆船
  (() => {
    const k = new Kit();
    for (let i = 0; i < 5; i++) {
      const r = COAST_RADIUS + 2 + i * 2.8, a0 = i * 1.3;
      k.anim({ type: 'orbit', r, a0, speed: (i % 2 ? 1 : -1) * (0.035 + i * 0.006) }, 0, SEA, 0, 0, (s) => {
        s.box(0, -0.1, 0, 0.5, 0.3, 1.5, i % 2 ? 0xf2f4f6 : 0x8a5a3b);
        s.add(G.gable, i % 2 ? 0xf2f4f6 : 0x8a5a3b, 0, -0.1, 0.75, 0.5, 0.3, 0.3, 0, Math.PI / 2, 0);
        s.cyl(0, 0.2, 0.05, 0.03, 1.7, C.wood, 8);
        s.add(G.gable, i % 3 ? 0xfbf7ee : 0xf2c14e, 0, 0.35, -0.2, 0.05, 1.5, 0.85, 0, Math.PI / 2, 0);
      });
    }
    scene.add(k.finalize());
  })();

  // 漂浮雲朵
  clouds = (() => {
    const k = new Kit(), r = rng(99);
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2, d = COAST_RADIUS + 20 + r() * 30, x = Math.sin(a) * d, z = Math.cos(a) * d, y = 9 + r() * 9, s = 1.2 + r() * 1.6;
      for (let j = 0; j < 5; j++) {
        k.add(G.ico, 0xffffff, x + (j - 2) * s * 0.7, y + (r() - 0.3) * s * 0.4, z + (r() - 0.5) * s, s * (1.2 + r() * 0.6), s * (0.8 + r() * 0.4), s * (1 + r() * 0.5));
      }
    }
    const g = k.finalize();
    g.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = false; o.receiveShadow = false;
        o.material = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25, flatShading: true, roughness: 1, transparent: true, opacity: 0.92, vertexColors: true });
      }
    });
    scene.add(g);
    return g;
  })();
}

function updateAnims(t, dt = 0.016) {
  for (const a of ANIMS) {
    if (a.frozen) continue;
    const o = a.obj;
    if (a.type === 'spinY' || a.type === 'spinZ') {
      o.quaternion.copy(a.baseQ).multiply(_q.setFromAxisAngle(a.type === 'spinY' ? AX.y : AX.z, t * a.speed + a.phase));
    }
    if (a.bob) o.position.y = a.baseY + Math.sin(t * 1.3 + a.phase) * a.bob;
    if (a.roll) o.quaternion.copy(a.baseQ).multiply(_q.setFromAxisAngle(AX.z, Math.sin(t * 1.1 + a.phase) * a.roll));
    if (a.type === 'orbit') {
      const ang = a.a0 + t * a.speed;
      o.position.set(Math.sin(ang) * a.r, a.baseY, Math.cos(ang) * a.r);
      o.rotation.set(0, ang + (a.speed > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
      o.position.y = a.baseY + Math.sin(t * 1.4 + a.phase) * 0.06;
    }
  }
  fallTex.offset.y = -t * 0.9;
  if (waterU) waterU.uTime.value = t;
  if (clouds) clouds.rotation.y = t * 0.004;
  if (walkers) walkers.update(t, dt, ortho);
}

function updateLabels() {
  if (!wrapEl || !labelsContainer) return;
  const cw = wrapEl.clientWidth || 390;
  const ch = wrapEl.clientHeight || 700;
  for (const s of islands) {
    _p.copy(s.group.position);
    _p.y = 4.2;
    _p.project(ortho);
    const screenX = ((_p.x + 1) / 2) * cw;
    const screenY = ((1 - _p.y) / 2) * ch;
    s.pillEl.style.left = `${screenX.toFixed(1)}px`;
    s.pillEl.style.top = `${screenY.toFixed(1)}px`;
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
  renderer.render(scene, ortho);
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
    island.group.traverseVisible((obj) => { if (obj.isMesh) meshes.push(obj); });
  }
  const [hit] = ray.intersectObjects(meshes, false);
  if (!hit) return null;
  let group = hit.object;
  while (group.userData.islandId === undefined) group = group.parent;
  return islandMap[group.userData.islandId];
}

function setOutline(island) {
  islandOutline.visible = !!island;
  if (island) {
    islandOutline.position.copy(island.group.position);
    islandOutline.position.y = 0.065;
    islandOutline.scale.copy(island.group.scale);
  }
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
    if (tapped && pickIsland(e.clientX, e.clientY) === tapped) onIslandClick(tapped.id);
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

  const brand = SB.h('div', { class: 'm3-brand' },
    SB.h('span', { class: 'm3-brand-pup' }, pupImg),
    SB.h('span', { class: 'm3-brand-t' }, '柴寶島')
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
    SB.h('span', null, '📈'),
    SB.h('span', null, '我的成長')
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
      // 建築大小跟著知識＋行動變（D016）。任務多半在島嶼頁、財寶大學等頁面裡完成，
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
      if (s) updateIslandVisual(s, true);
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

  // 建立 WebGL Renderer（手機像素比上限 1.5）
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;   // 搭配 shadow.radius 做柔邊
  renderer.toneMapping = THREE.NoToneMapping;     // 不用 ACES，避免畫面變暗變灰
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  wrapEl.appendChild(renderer.domElement);

  // 2.5D 正交相機
  ortho = new THREE.OrthographicCamera(-20, 20, 30, -30, 0.5, 1200);

  // 左鍵和單指都只平移，旋轉由右下按鈕控制。
  ctl2 = new OrbitControls(ortho, renderer.domElement);
  Object.assign(ctl2, {
    enableRotate: false,
    enableZoom: true,
    mouseButtons: { LEFT: THREE.MOUSE.PAN, MIDDLE: null, RIGHT: null },
    touches: { ONE: THREE.TOUCH.PAN, TWO: null },
    minZoom: 0.7,
    maxZoom: 3.0,
    screenSpacePanning: false,
    enabled: true,
  });
  ctl2.addEventListener('start', () => {
    cancelTween('cam_target');
  });
  viewStop = 0;
  ctl2.target.set(0, 1, 0);

  // 初始相機位置
  ortho.position.set(0, Math.sin(ISO_EL) * ISO_DIST, Math.cos(ISO_EL) * ISO_DIST).add(ctl2.target);
  ortho.lookAt(ctl2.target);
  playIntro();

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
    renderer.setSize(w, h);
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
