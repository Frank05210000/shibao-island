import * as THREE from 'three';

const { PI } = Math;
const colors = {
  cream: '#f0d6a6', vanilla: '#fff1d6', coral: '#e97253',
  gold: '#f5b943', amber: '#cf8635', green: '#83a177', moss: '#5f884f',
  mint: '#8bbfa6', sky: '#87c6df', blue: '#589dbd', soil: '#c69771',
  caramel: '#af794c', wood: '#8f6245', dark: '#533626', pink: '#e8a1a7',
  rose: '#c47884',
};

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const grainCanvas = document.createElement('canvas');
grainCanvas.width = grainCanvas.height = 256;
const grainContext = grainCanvas.getContext('2d');
const pixels = grainContext.createImageData(256, 256);
const grainRandom = random(1909);
for (let i = 0; i < pixels.data.length; i += 4) {
  const value = 95 + grainRandom() * 66;
  pixels.data.set([value, value, value, 255], i);
}
grainContext.putImageData(pixels, 0, 0);
const grain = new THREE.CanvasTexture(grainCanvas);
grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
grain.anisotropy = 4;

const materials = new Map();
function clay(color, doubleSided = false) {
  const hex = colors[color] || color;
  const key = hex + doubleSided;
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshStandardMaterial({
      color: hex, roughness: 0.93, bumpMap: grain, bumpScale: 0.019,
      side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    }));
  }
  return materials.get(key);
}

function mesh(group, geo, color, x, y, z, doubleSided = false) {
  const piece = new THREE.Mesh(geo, clay(color, doubleSided));
  piece.position.set(x, y, z);
  piece.castShadow = piece.receiveShadow = true;
  group.add(piece);
  return piece;
}

const ball = new THREE.SphereGeometry(1, 24, 16);
function lump(group, color, x, y, z, w, h, d) {
  const piece = mesh(group, ball, color, x, y, z);
  piece.scale.set(w, h, d);
  return piece;
}

function beveled(shape, depth, round, curveSegments = 12, bevelSegments = 5) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: round, bevelSize: round,
    bevelSegments, curveSegments, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function extrude(group, shape, color, x, y, z, depth, round) {
  return mesh(group, beveled(shape, depth, round), color, x, y, z);
}

function blockGeometry(w, h, d, bevel, detail = 8) {
  const r = Math.min(bevel, w * 0.23, h * 0.23, d * 0.45);
  const a = w / 2 - r, b = h / 2 - r;
  const corner = Math.min(r, a / 2, b / 2);
  const s = new THREE.Shape();
  s.moveTo(-a + corner, -b);
  s.lineTo(a - corner, -b);
  s.quadraticCurveTo(a, -b, a, -b + corner);
  s.lineTo(a, b - corner);
  s.quadraticCurveTo(a, b, a - corner, b);
  s.lineTo(-a + corner, b);
  s.quadraticCurveTo(-a, b, -a, b - corner);
  s.lineTo(-a, -b + corner);
  s.quadraticCurveTo(-a, -b, -a + corner, -b);
  return beveled(s, d - 2 * r, r, detail, 4);
}

function block(group, color, x, y, z, w, h, d, bevel = 0.08) {
  return mesh(group, blockGeometry(w, h, d, bevel), color, x, y, z);
}

function tube(group, color, coordinates, radius) {
  const curve = new THREE.CatmullRomCurve3(coordinates.map((p) => new THREE.Vector3(...p)));
  const geometry = new THREE.TubeGeometry(curve, Math.max(12, coordinates.length * 4), radius, 9);
  const piece = mesh(group, geometry, color, 0, 0, 0);
  lump(group, color, ...coordinates[0], radius, radius, radius);
  lump(group, color, ...coordinates.at(-1), radius, radius, radius);
  return piece;
}

function coin(group, x, y, z, r = 0.32, standing = false) {
  const disk = new THREE.Group();
  disk.position.set(x, y, z);
  group.add(disk);
  if (standing) disk.rotation.set(0.16, -0.15, -0.14);
  else disk.rotation.x = -PI / 2;
  lump(disk, 'amber', 0, 0, 0, r, r, r * 0.19);
  lump(disk, 'gold', 0, 0, r * 0.075, r * 0.86, r * 0.86, r * 0.17);
  const rim = new THREE.TorusGeometry(r * 0.71, r * 0.034, 8, 28);
  mesh(disk, rim, 'cream', 0, 0, r * 0.17);
  return disk;
}

const sixty = PI / 3;
const halfSide = Math.cos(sixty / 2);
const islandRadius = 2.72;

function hexRadius(angle) {
  const local = Math.abs(angle - Math.round(angle / sixty) * sixty);
  const corner = sixty / 2 - local;
  const bevel = 0.072;
  const rounded = corner < bevel ? (bevel - corner) ** 2 / (2 * bevel) : 0;
  return halfSide / Math.cos(local - rounded);
}

export function makeHexOutline(inner, outer) {
  const geometry = new THREE.RingGeometry(inner, outer, 96).rotateX(-PI / 2);
  const points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), z = points.getZ(i);
    const stretch = hexRadius(Math.atan2(z, x));
    points.setXYZ(i, x * stretch, 0, z * stretch);
  }
  return geometry;
}

function slab(group, color, profile, phase, turf = false) {
  const geometry = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  const points = geometry.attributes.position;
  const tints = [];
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const angle = Math.atan2(z, x);
    const radius = Math.hypot(x, z);
    const edge = radius / islandRadius;
    const wobble = 1 + edge * (0.007 * Math.cos(9 * angle + phase) + 0.005 * Math.sin(17 * angle + phase));
    const stretch = hexRadius(angle) * wobble;
    points.setXYZ(i, x * stretch, y + edge * 0.013 * Math.sin(angle * 7 + phase), z * stretch);
    const variation = edge * (0.054 * Math.sin(angle * 15 + phase * 3) + 0.035 * Math.cos(angle * 26 - phase));
    const shade = turf ? 0.97 + variation - (y < 0 ? 0.20 : 0) : 0.94 + variation + y * 0.11;
    tints.push(shade, shade * (turf ? 1.015 : 1), shade * (turf ? 0.98 : 0.96));
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  geometry.computeVertexNormals();
  const piece = mesh(group, geometry, color, 0, 0, 0);
  piece.material = piece.material.clone();
  piece.material.vertexColors = true;
  return piece;
}

function flower(group, x, z, size, color) {
  const y = size * 0.56;
  lump(group, 'moss', x - size * 0.7, 0.035, z, size * 0.85, 0.042, size * 0.46).rotation.y = 0.4;
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * PI / 5;
    lump(group, color, x + size * Math.cos(a), y, z + size * Math.sin(a), size * 0.57, size * 0.37, size * 0.57);
  }
  lump(group, 'gold', x, y + size * 0.29, z, size * 0.52, size * 0.34, size * 0.52);
}

function pebble(group, x, z, size, seed) {
  const piece = lump(group, seed > 0.5 ? 'cream' : '#d4b6a1', x, 0.036, z, size, size * 0.22, size * 0.7);
  piece.rotation.y = seed * PI;
}

function islandBase(group, index, turf, greenery) {
  const phase = index * 0.87;
  slab(group, 'soil', [[0, -0.62], [1.90, -0.62], [2.34, -0.57], [2.55, -0.47], [2.65, -0.32], [2.64, -0.17], [2.57, -0.10], [0, -0.10]], phase);
  const surface = slab(group, turf, [[0, -0.29], [2.40, -0.29], [2.61, -0.24], [islandRadius, -0.15], [islandRadius, -0.07], [2.65, 0.005], [2.53, 0.049], [2.09, 0.055], [1.31, 0.056], [0, 0.055]], phase, true);
  const rng = random(index + 15);
  for (let i = 0; i < 24; i++) {
    const a = (i + 0.48) * 2 * PI / 24;
    const offset = Math.abs(a - Math.round(a / sixty) * sixty);
    if (offset < 0.15) continue; // 留出靠橋的六個入口
    const s = (2.28 + rng() * 0.26) * hexRadius(a);
    const x = Math.cos(a) * s;
    const z = Math.sin(a) * s;
    const patch = new THREE.Group();
    patch.position.set(x, 0, z);
    group.add(patch);
    if (i % 3 === 1) {
      flower(patch, 0, 0, 0.08 + rng() * 0.065, i % 8 ? 'vanilla' : '#f2b6a0');
      greenery.push({ piece: patch, level: 2 });
    } else {
      lump(patch, i % 2 ? '#9bb765' : '#829f58', 0, 0.034, 0, 0.10 + rng() * 0.18, 0.055 + rng() * 0.042, 0.1 + rng() * 0.16);
      greenery.push({ piece: patch, level: 1 });
    }
  }
  for (let i = 0; i < 31; i++) {
    const a = 0.1 + i * 2 * PI / 31;
    const r = 2.59 * hexRadius(a);
    const tint = ['#cb956e', '#d9aa80', '#b67e57'][i % 3];
    const stone = lump(group, tint, Math.cos(a) * r, -0.44 + rng() * 0.13, Math.sin(a) * r,
      0.09 + rng() * 0.09, 0.055 + rng() * 0.038, 0.11);
    stone.rotation.y = -a;
  }
  for (let i = 0; i < 5; i++) pebble(group, (i % 2 ? 0.13 : -0.15) + (index % 2) * 0.23, 1.12 + i * 0.14, 0.14 + rng() * 0.11, rng());
  return surface;
}

function arch(group, color, x, y, z, w, h, depth, round) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h - w / 2);
  s.quadraticCurveTo(w / 2, h, 0, h);
  s.quadraticCurveTo(-w / 2, h, -w / 2, h - w / 2);
  s.closePath();
  return extrude(group, s, color, x, y, z, depth, round);
}

function cottage(group, key = false) {
  const walls = new THREE.Shape();
  walls.moveTo(-0.91, 0);
  walls.lineTo(0.91, 0);
  walls.lineTo(0.91, 1.35);
  walls.lineTo(0, 2.28);
  walls.lineTo(-0.91, 1.35);
  walls.closePath();
  extrude(group, walls, 'cream', 0, 0.12, -0.14, 1.16, 0.13);
  for (const side of [-1, 1]) {
    const roof = block(group, 'coral', 0.54 * side, 1.99, -0.18, 1.49, 0.31, 1.79, 0.14);
    roof.rotation.z = -side * 0.73;
    for (let j = 0; j < 3; j++) {
      const tile = block(group, '#ec815f', 0.54 * side, 2.107, -0.75 + 0.48 * j, 1.36, 0.10, 0.17, 0.05);
      tile.rotation.z = -side * 0.73;
    }
  }
  tube(group, 'coral', [[0, 2.46, -1.01], [0, 2.49, -0.21], [0, 2.46, 0.68]], 0.105);
  arch(group, 'caramel', 0, 0.12, 0.53, 0.84, 1.27, 0.14, 0.08);
  arch(group, key ? 'wood' : 'dark', 0, 0.12, 0.62, 0.61, 1.09, 0.1, 0.05);
  if (key) {
    lump(group, 'gold', 0.18, 0.55, 0.709, 0.055, 0.055, 0.035);
    arch(group, 'caramel', 0, 1.6, 0.52, 0.40, 0.49, 0.10, 0.045);
    arch(group, 'vanilla', 0, 1.65, 0.59, 0.28, 0.34, 0.06, 0.022);
    block(group, 'caramel', 0, 1.8, 0.643, 0.04, 0.30, 0.04, 0.015);
    block(group, 'caramel', 0, 1.78, 0.647, 0.29, 0.045, 0.04, 0.015);
    const largeKey = new THREE.Group();
    largeKey.position.set(1.31, 1.12, 0.23);
    largeKey.rotation.z = 0.33;
    group.add(largeKey);
    mesh(largeKey, new THREE.TorusGeometry(0.29, 0.105, 12, 32), 'gold', 0, 0.63, 0);
    block(largeKey, 'gold', 0, -0.02, 0, 0.21, 1.1, 0.18, 0.08);
    block(largeKey, 'gold', 0.135, -0.43, 0, 0.28, 0.13, 0.18, 0.05);
    block(largeKey, 'gold', 0.12, -0.22, 0, 0.24, 0.14, 0.18, 0.05);
  } else {
    lump(group, 'sky', -0.7, 0.11, 1.15, 0.32, 0.13, 0.29);
    lump(group, 'vanilla', -0.7, 0.204, 1.15, 0.22, 0.05, 0.19);
    block(group, 'amber', 1.28, 0.31, 0.69, 0.40, 0.59, 0.38, 0.10);
    block(group, 'cream', 1.28, 0.35, 0.88, 0.28, 0.13, 0.06, 0.025);
  }
}

function pig(group) {
  const face = new THREE.Group();
  face.rotation.y = -0.49;
  group.add(face);
  lump(face, 'pink', 0, 1.09, 0, 1.00, 0.91, 1.14);
  for (const x of [-0.56, 0.56]) {
    for (const z of [-0.53, 0.54]) lump(face, 'pink', x, 0.27, z, 0.24, 0.29, 0.25);
    lump(face, 'pink', x * 1.18, 1.86, 0.48, 0.26, 0.38, 0.17).rotation.z = -x * 0.85;
    lump(face, 'rose', x * 1.18, 1.91, 0.615, 0.137, 0.24, 0.048).rotation.z = -x * 0.85;
    lump(face, 'dark', x * 1.11, 1.30, 0.863, 0.06, 0.07, 0.047);
  }
  lump(face, '#f4b2ae', 0, 0.97, 0.99, 0.50, 0.33, 0.30);
  for (const x of [-0.16, 0.16]) lump(face, 'rose', x, 0.97, 1.266, 0.066, 0.104, 0.027);
  block(face, 'rose', 0, 1.986, 0.01, 0.68, 0.035, 0.13, 0.014);
  coin(face, 0, 2.17, 0.015, 0.36, true);
  for (let i = 0; i < 4; i++) coin(group, 1.53, 0.12 + i * 0.105, 0.87, 0.33);
  coin(group, 1.17, 0.13, 1.30, 0.26);
}

function card(group) {
  const back = new THREE.Group();
  group.add(back);
  back.position.set(-0.36, 1.25, -0.47);
  back.rotation.set(-0.14, -0.20, 0.19);
  block(back, 'sky', 0, 0, 0, 2.92, 1.98, 0.29, 0.16);
  const front = new THREE.Group();
  group.add(front);
  front.position.set(0.14, 1.14, 0.03);
  front.rotation.set(-0.14, -0.12, 0.08);
  block(front, 'coral', 0, 0, 0, 2.92, 1.98, 0.34, 0.16);
  block(front, 'gold', -0.85, 0.13, 0.20, 0.55, 0.49, 0.1, 0.055);
  for (const y of [0.04, 0.23]) block(front, 'amber', -0.85, y, 0.255, 0.47, 0.035, 0.035, 0.012);
  block(front, 'amber', -0.85, 0.13, 0.257, 0.041, 0.43, 0.036, 0.013);
  block(front, 'cream', -0.42, -0.34, 0.191, 1.35, 0.11, 0.075, 0.033);
  block(front, 'cream', -0.69, -0.59, 0.194, 0.82, 0.10, 0.075, 0.032);
}

function payment(group) {
  const phone = new THREE.Group();
  phone.position.set(-0.13, 1.25, -0.10);
  phone.rotation.set(-0.12, -0.12, 0.08);
  group.add(phone);
  block(phone, 'vanilla', 0, 0, 0, 1.50, 2.57, 0.39, 0.18);
  block(phone, 'sky', 0, 0, 0.20, 1.24, 2.29, 0.10, 0.08);
  block(phone, 'vanilla', 0, 0.91, 0.268, 0.37, 0.055, 0.046, 0.019);
  lump(phone, 'moss', 0, 0.31, 0.266, 0.40, 0.38, 0.103);
  tube(phone, 'vanilla', [[-0.17, 0.31, 0.375], [-0.047, 0.18, 0.382], [0.18, 0.44, 0.38]], 0.062);
  block(phone, 'coral', 0, -0.49, 0.268, 0.90, 0.43, 0.11, 0.055);
  for (const side of [-1, 1]) {
    for (let shell = 0; shell < 2; shell++) {
      const points = Array.from({ length: 9 }, (_, i) => {
        const a = -0.72 + i * 0.18;
        const radius = 0.50 + shell * 0.31;
        return [side * (0.76 + radius * Math.cos(a)), 1.57 + side * 0.39 + radius * Math.sin(a), 0.18];
      });
      tube(group, shell ? 'gold' : 'blue', points, 0.075);
    }
  }
  coin(group, 1.25, 0.28, 0.72, 0.25, true);
  coin(group, 1.52, 0.11, 1.03, 0.23);
}

function invest(group) {
  const bars = [
    [-1.31, 0.77, 'green'], [-0.59, 1.22, 'mint'], [0.15, 1.87, 'moss'], [0.89, 2.48, 'green'],
  ];
  for (const [x, h, color] of bars) block(group, color, x, h / 2 + 0.03, -0.18, 0.67, h, 0.76, 0.15);
  tube(group, 'amber', [[-1.38, 0.54, 0.48], [-0.66, 0.70, 0.51], [0.13, 1.06, 0.54], [0.81, 1.65, 0.55], [1.39, 2.42, 0.55]], 0.16);
  tube(group, 'gold', [[-1.37, 0.62, 0.58], [-0.66, 0.78, 0.63], [0.13, 1.14, 0.64], [0.81, 1.73, 0.65], [1.39, 2.53, 0.65]], 0.128);
  const arrow = new THREE.Shape();
  arrow.moveTo(-0.34, -0.22);
  arrow.lineTo(0.35, -0.20);
  arrow.lineTo(0.01, 0.41);
  arrow.closePath();
  extrude(group, arrow, 'gold', 1.41, 2.43, 0.64, 0.15, 0.09).rotation.z = -0.56;
  for (let i = 0; i < 3; i++) coin(group, 1.02, 0.10 + i * 0.08, 1.03, 0.28);
  const leaf = lump(group, 'mint', 1.30, 0.48, 0.99, 0.23, 0.10, 0.11);
  leaf.rotation.z = 0.49;
}

function insure(group) {
  const canopy = new THREE.Group();
  canopy.position.set(0.09, 1.68, -0.26);
  canopy.rotation.z = -0.32;
  canopy.rotation.x = 0.13;
  group.add(canopy);
  const sectors = 8, radialSteps = 12, spanSteps = 12;
  for (let sector = 0; sector < sectors; sector++) {
    const surface = new THREE.BufferGeometry();
    const vertices = [], indices = [], uv = [];
    for (let j = 0; j <= radialSteps; j++) {
      const t = Math.max(0.002, j / radialSteps);
      for (let i = 0; i <= spanSteps; i++) {
        const a = 2 * PI * (sector + i / spanSteps) / sectors;
        const r = 1.46 * t * (1 - 0.062 * Math.sin(PI * i / spanSteps) * t ** 3);
        const y = 0.88 * Math.sqrt(1 - (0.95 * t) ** 2) - 0.14 * t ** 6;
        vertices.push(Math.cos(a) * r, y, Math.sin(a) * r);
        uv.push(i / spanSteps, t);
        if (i < spanSteps && j < radialSteps) {
          const k = j * (spanSteps + 1) + i, next = k + spanSteps + 1;
          indices.push(k, k + 1, next, k + 1, next + 1, next);
        }
      }
    }
    surface.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    surface.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    const color = sector % 2 ? 'vanilla' : 'coral';
    mesh(canopy, surface, color, 0, 0, 0, true);
    const edge = Array.from({ length: 9 }, (_, i) => {
      const a = 2 * PI * (sector + i / 8) / sectors;
      const r = 1.46 * (1 - 0.062 * Math.sin(PI * i / 8));
      return [Math.cos(a) * r, 0.135, Math.sin(a) * r];
    });
    tube(canopy, color, edge, 0.055);
  }
  lump(canopy, 'wood', 0, 0.94, 0, 0.08, 0.13, 0.08);
  tube(group, 'wood', [[0.63, 0.47, 0.24], [0.49, 0.18, 0.22], [0.25, 0.21, 0.17], [0.16, 0.50, 0.05], [0.00, 1.06, -0.13], [-0.16, 1.78, -0.30], [-0.22, 2.27, -0.34]], 0.069);
  const shelter = new THREE.Group();
  shelter.position.set(-0.87, 0.02, 0.33);
  shelter.scale.setScalar(0.49);
  group.add(shelter);
  cottage(shelter);
}

const centerSpacing = 6.65;
const rim = [
  { id: 'savings', name: '存錢果園', service: '活存・定存', color: '#98af60', model: pig },
  { id: 'payment', name: '支付港口', service: '行動支付・轉帳', color: '#8da76c', model: payment },
  { id: 'credit', name: '信用卡山', service: '信用卡', color: '#9ab363', model: card },
  { id: 'invest', name: '投資森林', service: '基金・定期定額', color: '#86a464', model: invest },
  { id: 'loan', name: '貸款峽谷', service: '信貸・房貸', color: '#a1b56c', model: group => cottage(group, true) },
  { id: 'insure', name: '保險燈塔', service: '保險', color: '#93aa62', model: insure },
];
export const islands = [
  { id: 'home', name: '柴寶小屋', service: '群島起點', x: 0, z: 0, color: '#96af5e', model: cottage },
  ...rim.map((island, index) => ({
    ...island,
    x: centerSpacing * Math.cos(PI + index * sixty),
    z: centerSpacing * Math.sin(PI + index * sixty),
  })),
];

const deckLength = centerSpacing - 2 * (islandRadius * halfSide - 0.30);
const plankCount = 9;
const plankDepth = deckLength / plankCount;
const plank = blockGeometry(0.81, 0.105, plankDepth * 0.93, 0.043, 2);
const post = blockGeometry(0.095, 0.35, 0.095, 0.038, 2);
const pier = new THREE.CylinderGeometry(0.085, 0.117, 0.88, 10);
const deckArc = t => 0.037 + Math.sin(t * PI) * 0.27;

export function makeBridges() {
  const bridges = new THREE.Group();
  bridges.name = 'wooden-bridges';
  const deckFinishes = ['#c79262', '#dda978', '#d09a68'];
  const pairs = rim.flatMap((island, index) => [
    [islands[0], islands[index + 1]],
    [islands[index + 1], islands[(index + 1) % rim.length + 1]],
  ]);
  for (const [first, second] of pairs) {
    const bridge = new THREE.Group();
    bridge.name = first.id + '-' + second.id;
    bridge.position.set((first.x + second.x) / 2, 0, (first.z + second.z) / 2);
    bridge.rotation.y = Math.atan2(second.x - first.x, second.z - first.z);
    bridges.add(bridge);
    for (let i = 0; i < plankCount; i++) {
      const t = (i + 0.5) / plankCount;
      const slope = Math.cos(t * PI) * PI * 0.27 / deckLength;
      const board = mesh(bridge, plank, deckFinishes[i % 3], 0, deckArc(t), (t - 0.5) * deckLength);
      board.rotation.x = -Math.atan(slope);
    }
    for (const side of [-1, 1]) {
      const railX = side * 0.385;
      const railPath = Array.from({ length: 9 }, (_, i) => {
        const t = (i + 0.3) / 8.6;
        return [railX, deckArc(t) + 0.34, (t - 0.5) * deckLength];
      });
      tube(bridge, '#d5a17a', railPath, 0.038);
      for (const t of [0.06, 0.50, 0.94]) {
        mesh(bridge, post, 'wood', railX, deckArc(t) + 0.20, (t - 0.5) * deckLength);
      }
      for (const t of [0.30, 0.70]) {
        mesh(bridge, pier, 'wood', side * 0.28, deckArc(t) - 0.46, (t - 0.5) * deckLength);
      }
    }
  }
  return bridges;
}

const scaleByLevel = [0.55, 0.8, 1.05, 1.32];
const elevations = [0, 0.04, 0.14, 0.3];
const dryClay = new THREE.Color('#c9b197');
const whiteClay = new THREE.Color('#f1dfbe');
const goldBand = new THREE.TorusGeometry(1.06, 0.036, 10, 64).rotateX(-PI / 2);

function clayTree(group, x, z, height, palette) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  group.add(tree);
  lump(tree, 'wood', 0, height * 0.24, 0, 0.085, height * 0.26, 0.084);
  lump(tree, palette, 0.01, height * 0.66, 0, height * 0.27, height * 0.37, height * 0.25);
  lump(tree, palette, -height * 0.17, height * 0.62, 0.04, height * 0.16, height * 0.22, height * 0.17);
  lump(tree, palette, height * 0.15, height * 0.69, -0.03, height * 0.15, height * 0.21, height * 0.17);
  return tree;
}

function makeFlagAndLamps(group) {
  const flags = new THREE.Group();
  group.add(flags);
  const x = -1.96, z = 0.62;
  lump(flags, 'wood', x, 0.49, z, 0.039, 0.48, 0.039);
  lump(flags, 'cream', x, 0.97, z, 0.062, 0.061, 0.061);
  const pennant = new THREE.Shape();
  pennant.moveTo(0, -0.16);
  pennant.lineTo(0.44, 0);
  pennant.lineTo(0, 0.16);
  pennant.closePath();
  extrude(flags, pennant, 'coral', x, 0.76, z, 0.047, 0.025);
  for (const side of [-1, 1]) {
    const lampX = side * 1.73, lampZ = 1.17;
    lump(flags, 'wood', lampX, 0.24, lampZ, 0.057, 0.23, 0.057);
    lump(flags, 'cream', lampX, 0.48, lampZ, 0.104, 0.106, 0.104);
    lump(flags, 'wood', lampX, 0.565, lampZ, 0.115, 0.041, 0.108);
  }
  return flags;
}

function personalizeMaterials(group) {
  const variants = new Map();
  group.traverse(piece => {
    if (!piece.isMesh) return;
    const original = piece.material;
    if (!variants.has(original)) {
      const material = original.clone();
      const { r, g, b } = original.color;
      const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const cream = whiteClay.clone().multiplyScalar(0.72 + brightness * 0.34);
      variants.set(original, { material, cream });
    }
    piece.material = variants.get(original).material;
  });
  return variants;
}

function levelValue(values, level) {
  const below = Math.floor(level), above = Math.ceil(level);
  return THREE.MathUtils.lerp(values[below], values[above], level - below);
}

function grow(piece, progress, level) {
  const amount = THREE.MathUtils.clamp(progress - level + 1, 0, 1);
  piece.visible = amount > 0;
  piece.scale.setScalar(amount);
}

export function makeIsland(island, index) {
  const group = new THREE.Group();
  group.position.set(island.x, 0, island.z);
  group.userData.islandId = island.id;

  const greenery = [];
  const surface = islandBase(group, index, island.color, greenery);
  surface.name = 'terrain';
  const building = new THREE.Group();
  building.name = 'main-model';
  group.add(building);
  island.model(building);
  if (island.id === 'home') return { group };

  const vegetation = [
    [-1.57, -0.72, 0.85, '#91aa62', 1], [1.50, -0.80, 0.70, '#82a663', 1],
    [-1.68, -0.83, 1.28, 'moss', 2], [1.51, -0.91, 1.40, '#86a660', 2],
    [-0.77, -1.25, 1.62, '#748e54', 3], [0.78, -1.32, 1.72, '#6e9b60', 3],
    [1.88, -0.26, 1.10, '#9db66a', 3],
  ];
  for (const [x, z, h, color, level] of vegetation) {
    greenery.push({ piece: clayTree(group, x, z, h, color), level });
  }
  const surfaceColor = new THREE.Color(island.color);
  const forestColor = surfaceColor.clone().lerp(new THREE.Color('#729752'), 0.68);

  const foundation = new THREE.Group();
  group.add(foundation);
  lump(foundation, 'caramel', 0, 0.075, 0, 1.49, 0.14, 0.96);
  lump(foundation, 'vanilla', 0, 0.15, 0, 1.45, 0.11, 0.93);
  block(foundation, 'cream', 0, 0.11, 0.96, 0.94, 0.15, 0.40, 0.061);
  const materials = [...personalizeMaterials(building), ...personalizeMaterials(foundation)];

  const flags = makeFlagAndLamps(group);
  const gold = new THREE.Group();
  group.add(gold);
  const band = mesh(gold, goldBand, 'gold', 0, 0.12, 0);
  const obelisk = block(gold, 'gold', 1.72, 0.37, 0.63, 0.29, 0.60, 0.29, 0.06);
  obelisk.rotation.y = PI / 4;
  lump(gold, 'gold', 1.72, 0.70, 0.63, 0.13, 0.11, 0.13);
  const token = coin(gold, 1.72, 1.03, 0.63, 0.24, true);

  function appearance(learning, holding) {
    const scale = levelValue(scaleByLevel, learning);
    building.scale.setScalar(scale);
    building.position.y = levelValue(elevations, learning);
    grow(foundation, learning, 2);
    foundation.scale.multiplyScalar(scale);
    surface.material.color.copy(dryClay).lerp(surfaceColor, Math.min(learning, 1));
    surface.material.color.lerp(forestColor, Math.max(0, learning - 1) / 2);
    for (const { piece, level } of greenery) grow(piece, learning, level);

    const pigment = Math.min(holding, 1);
    for (const [original, { material, cream }] of materials) {
      material.color.copy(cream).lerp(original.color, pigment);
    }
    grow(flags, holding, 2);
    grow(gold, holding, 3);
    band.scale.set(1.39 * scale, 1, 0.91 * scale);
    band.position.y = building.position.y + 0.018;
  }
  return { group, appearance, token };
}

export function makeClayBuilding(id) {
  const island = rim.find(item => item.id === id);
  if (!island) return null;

  const group = new THREE.Group();
  group.userData.islandId = island.id;

  const building = new THREE.Group();
  building.name = 'main-model';
  group.add(building);
  island.model(building);

  const greenery = [];
  const vegetation = [
    [-1.57, -0.72, 0.85, '#91aa62', 1], [1.50, -0.80, 0.70, '#82a663', 1],
    [-1.68, -0.83, 1.28, 'moss', 2], [1.51, -0.91, 1.40, '#86a660', 2],
    [-0.77, -1.25, 1.62, '#748e54', 3], [0.78, -1.32, 1.72, '#6e9b60', 3],
    [1.88, -0.26, 1.10, '#9db66a', 3],
  ];
  for (const [x, z, h, color, level] of vegetation) {
    greenery.push({ piece: clayTree(group, x, z, h, color), level });
  }

  const foundation = new THREE.Group();
  group.add(foundation);
  lump(foundation, 'caramel', 0, 0.075, 0, 1.49, 0.14, 0.96);
  lump(foundation, 'vanilla', 0, 0.15, 0, 1.45, 0.11, 0.93);
  block(foundation, 'cream', 0, 0.11, 0.96, 0.94, 0.15, 0.40, 0.061);
  const materials = [...personalizeMaterials(building), ...personalizeMaterials(foundation)];

  const flags = makeFlagAndLamps(group);
  const gold = new THREE.Group();
  group.add(gold);
  const band = mesh(gold, goldBand, 'gold', 0, 0.12, 0);
  const obelisk = block(gold, 'gold', 1.72, 0.37, 0.63, 0.29, 0.60, 0.29, 0.06);
  obelisk.rotation.y = PI / 4;
  lump(gold, 'gold', 1.72, 0.70, 0.63, 0.13, 0.11, 0.13);
  const token = coin(gold, 1.72, 1.03, 0.63, 0.24, true);

  function appearance(learning, holding) {
    const scale = levelValue(scaleByLevel, learning);
    building.scale.setScalar(scale);
    building.position.y = levelValue(elevations, learning);
    grow(foundation, learning, 2);
    foundation.scale.multiplyScalar(scale);
    for (const { piece, level } of greenery) grow(piece, learning, level);

    const pigment = Math.min(holding, 1);
    for (const [original, { material, cream }] of materials) {
      material.color.copy(cream).lerp(original.color, pigment);
    }
    grow(flags, holding, 2);
    grow(gold, holding, 3);
    band.scale.set(1.39 * scale, 1, 0.91 * scale);
    band.position.y = building.position.y + 0.018;
  }
  appearance(0, 0);
  return { group, appearance };
}
