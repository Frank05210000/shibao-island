import * as THREE from './vendor/three.module.js';
import { islands, makeIsland, makeBridges, makeHexOutline } from './models.js';
import { makeFixedMapCamera } from './map-camera.js';

const map = document.querySelector('#map');
const labels = document.querySelector('#labels');
const list = document.querySelector('#island-list');
const referenceImage = document.querySelector('#reference-image');
const title = document.querySelector('#island-title');
const service = document.querySelector('#island-service');
const error = document.querySelector('#map-error');
const zoomIn = document.querySelector('#zoom-in');
const zoomOut = document.querySelector('#zoom-out');
const reset = document.querySelector('#reset');
const rotateLeft = document.querySelector('#rotate-left');
const rotateRight = document.querySelector('#rotate-right');
const levels = document.querySelector('#levels');
const embedded = new URLSearchParams(location.search).has('embed');
document.body.classList.toggle('embedded', embedded);
const assets = '/classic/assets/img';
const controls = [zoomIn, zoomOut, reset, rotateLeft, rotateRight];
const buttons = new Map();

const scenarios = new Map(islands.map(island => [island.id, {
  learning: island.id === 'savings' ? 2 : 1,
  holding: 1,
}]));
const axes = {
  learning: ['Lv0｜荒地、小模型', 'Lv1｜草地、小樹', 'Lv2｜花園、加大主體與基座', 'Lv3｜森林、主體完整長成'],
  holding: ['持有 0｜奶油白模', '持有 1｜主體上色', '持有 2｜加上旗子與路燈', '持有 3｜鑲金、方尖碑與金幣'],
};
const axisButtons = {};
let selected = islands.find(island => island.id === 'savings');
let updateScene = () => {};
let changeAppearance = () => {};

function refreshLevels() {
  levels.hidden = selected.id === 'home';
  const values = scenarios.get(selected.id);
  for (const [axis, descriptions] of Object.entries(axes)) {
    axisButtons[axis].forEach((button, level) => {
      button.setAttribute('aria-pressed', String(level === values[axis]));
    });
    document.querySelector('#' + axis + '-status').textContent = descriptions[values[axis]];
  }
}

for (const [axis, descriptions] of Object.entries(axes)) {
  const container = document.querySelector('#' + axis);
  axisButtons[axis] = descriptions.map((description, level) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Lv' + level;
    button.setAttribute('aria-label', description);
    button.addEventListener('click', () => {
      const values = scenarios.get(selected.id);
      if (values[axis] === level) return;
      const rising = level > values[axis];
      values[axis] = level;
      refreshLevels();
      changeAppearance(selected.id, axis, rising);
    });
    container.append(button);
    return button;
  });
}
function select(island) {
  selected = island;
  title.textContent = island.name;
  service.textContent = island.service;
  referenceImage.src = `${assets}/island-${island.id}.png`;
  referenceImage.alt = `Classic 的${island.name}黏土圖示`;
  for (const { id } of islands) {
    for (const button of buttons.get(id)) button.setAttribute('aria-pressed', String(id === island.id));
  }
  refreshLevels();
  updateScene();
}

for (const island of islands) {
  const name = document.createElement('span');
  name.textContent = island.name;
  const icon = document.createElement('img');
  icon.src = `${assets}/island-${island.id}.png`;
  icon.alt = '';

  const listButton = document.createElement('button');
  listButton.type = 'button';
  listButton.append(icon, name);
  listButton.addEventListener('click', () => select(island));
  list.append(listButton);

  const mapButton = document.createElement('button');
  mapButton.type = 'button';
  mapButton.className = 'map-label';
  mapButton.textContent = island.name;
  mapButton.addEventListener('click', () => select(island));
  labels.append(mapButton);

  buttons.set(island.id, [listButton, mapButton]);
}
select(selected);

function start() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  map.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const view = makeFixedMapCamera(renderer.domElement);
  const { camera, orbit } = view;

  scene.add(new THREE.HemisphereLight('#fff9ef', '#c7a28a', 2.25));
  const sun = new THREE.DirectionalLight('#fff2e9', 1.48);
  sun.position.set(-7, 23, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 3.5;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 49 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.055;
  sun.shadow.bias = -0.00014;
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#fff8ef', 0.36);
  fill.position.set(8, 9, -12);
  scene.add(fill);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.ShadowMaterial({
    color: '#427d70', opacity: 0.17, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.66;
  shadow.receiveShadow = true;
  scene.add(shadow);

  const states = new Map();
  const root = new THREE.Group();
  for (const [index, island] of islands.entries()) {
    const visual = makeIsland(island, index);
    root.add(visual.group);
    states.set(island.id, { ...visual, current: { ...scenarios.get(island.id) } });
  }
  scene.add(root, makeBridges());
  scene.updateMatrixWorld(true);

  const halo = new THREE.Mesh(makeHexOutline(2.82, 2.93), new THREE.MeshBasicMaterial({
    color: '#fcf4ca', transparent: true, opacity: 0.88, depthWrite: false,
  }));
  scene.add(halo);

  const ripplePaths = [
    [-9.15, -4.75, 0.74], [-8.7, 3.45, 0.90], [-6.4, 7.1, 0.49],
    [-0.12, -7.25, 0.52], [-0.6, 4.70, 0.74], [0.53, -3.2, 0.62],
    [7.15, -4.56, 0.68], [9.4, 1.9, 0.80], [7.0, 6.1, 0.98],
  ];
  const rippleMaterial = new THREE.MeshBasicMaterial({
    color: '#edf9e7', transparent: true, opacity: 0.50,
  });
  const rippleGeometry = new THREE.SphereGeometry(1, 12, 8);
  for (const [x, z, width] of ripplePaths) {
    for (let i = 0; i < 2; i++) {
      const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial);
      ripple.scale.set(width * (i ? 0.62 : 1), 0.014, 0.047);
      ripple.position.set(x + i * 0.25, -0.64, z + i * 0.23);
      scene.add(ripple);
    }
  }

  const pulse = new THREE.Mesh(makeHexOutline(2.78, 2.89), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false,
  }));
  pulse.visible = false;
  scene.add(pulse);

  const box = new THREE.Box3();
  const projected = new THREE.Box2();
  const point = new THREE.Vector3();
  const bounds = new THREE.Vector2();
  const framingCenter = new THREE.Vector2();
  let framedAzimuth;
  const anchors = new THREE.Vector3();
  const envelopes = [...states.values()].map(({ group }) => box.setFromObject(group).clone());
  function frameCamera() {
    projected.makeEmpty();
    framedAzimuth = view.azimuth;
    for (const extent of envelopes) {
      for (const x of [extent.min.x, extent.max.x]) {
        for (const y of [extent.min.y, extent.max.y + 0.75]) {
          for (const z of [extent.min.z, extent.max.z]) {
            point.set(x, y, z).add(orbit.target).applyMatrix4(camera.matrixWorldInverse);
            projected.expandByPoint(point);
          }
        }
      }
    }
    projected.getSize(bounds);
    projected.getCenter(framingCenter);
  }
  frameCamera();
  for (const { appearance, current } of states.values()) {
    appearance?.(current.learning, current.holding);
  }
  const raycaster = new THREE.Raycaster();

  function draw() {
    const { clientWidth: width, clientHeight: height } = map;
    if (!width || !height) return;
    const aspect = width / height;
    const margin = width < 600 ? 1.20 : 1.13;
    const halfH = (Math.max(bounds.y + 0.5, bounds.x / aspect) * margin) / 2;
    camera.left = framingCenter.x - halfH * aspect;
    camera.right = framingCenter.x + halfH * aspect;
    camera.top = framingCenter.y + halfH;
    camera.bottom = framingCenter.y - halfH;
    camera.updateProjectionMatrix();

    halo.position.set(selected.x, -0.625, selected.z);
    renderer.render(scene, camera);

    for (const island of islands) {
      anchors.set(island.x + Math.sin(view.azimuth) * 1.66, -0.12, island.z + Math.cos(view.azimuth) * 1.66);
      point.copy(anchors).project(camera);
      const px = (point.x + 1) * width / 2, py = (1 - point.y) * height / 2;
      const button = buttons.get(island.id)[1];
      button.style.left = px + 'px';
      button.style.top = py + 'px';
      button.hidden = px < 21 || px > width - 21 || py < 14 || py > height - 14;
    }
    zoomOut.disabled = camera.zoom <= orbit.minZoom;
    zoomIn.disabled = camera.zoom >= orbit.maxZoom;
  }

  orbit.addEventListener('change', () => {
    camera.updateMatrixWorld();
    if (framedAzimuth !== view.azimuth) frameCamera();
    draw();
  });
  zoomIn.addEventListener('click', () => { view.zoomBy(0.3); draw(); });
  zoomOut.addEventListener('click', () => { view.zoomBy(-0.3); draw(); });
  rotateLeft.addEventListener('click', () => view.step(-1));
  rotateRight.addEventListener('click', () => view.step(1));
  reset.addEventListener('click', () => { view.reset(); draw(); });

  const transitions = new Map();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let animationFrame = 0;
  let flash;

  function applyLevels(state) {
    state.appearance(state.current.learning, state.current.holding);
    renderer.shadowMap.needsUpdate = true;
  }

  function animate(now) {
    for (const [id, transition] of transitions) {
      const state = states.get(id);
      const target = scenarios.get(id);
      const time = Math.min(1, (now - transition.start) / 490);
      const eased = 1 - (1 - time) ** 3;
      for (const axis of Object.keys(axes)) {
        state.current[axis] = THREE.MathUtils.lerp(transition.from[axis], target[axis], eased);
      }
      applyLevels(state);
      if (target.holding === 3 && transition.from.holding < 3) state.token.rotation.y = -0.15 + Math.PI * 2 * eased;
      if (time >= 1) transitions.delete(id);
    }
    if (flash) {
      const progress = Math.min(1, (now - flash.start) / 680);
      pulse.scale.setScalar(1 + progress * 0.28);
      pulse.material.opacity = (1 - progress) * 0.85;
      pulse.visible = progress < 1;
      if (progress >= 1) flash = undefined;
    }
    draw();
    animationFrame = transitions.size || flash ? requestAnimationFrame(animate) : 0;
  }

  changeAppearance = (id, axis, rising) => {
    const state = states.get(id);
    if (!state.appearance) return;
    const now = performance.now();
    if (reducedMotion.matches) {
      transitions.delete(id);
      state.current = { ...scenarios.get(id) };
      applyLevels(state);
      draw();
      return;
    }
    transitions.set(id, { start: now, from: { ...state.current } });
    if (rising) {
      pulse.position.set(state.group.position.x, -0.61, state.group.position.z);
      pulse.material.color.set(axis === 'learning' ? '#d7f5b7' : '#ffe8a5');
      flash = { start: now };
    }
    if (!animationFrame) animationFrame = requestAnimationFrame(animate);
  };

  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(root, true).find(({ object }) => {
      for (let node = object; node; node = node.parent) {
        if (!node.visible) return false;
      }
      return true;
    });
    if (hit) {
      let node = hit.object;
      while (node !== root && !node.userData.islandId) node = node.parent;
      return islands.find(({ id }) => id === node.userData.islandId);
    }
    return undefined;
  }
  const pointers = new Set();
  let pointerStart;
  let moved = false;
  let dragged = false;
  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', event => {
    if (!pointers.size) {
      pointerStart = [event.clientX, event.clientY];
      moved = false;
      dragged = false;
    }
    pointers.add(event.pointerId);
    if (pointers.size > 1) moved = true;
  });
  canvas.addEventListener('pointermove', event => {
    if (pointers.size) {
      if (pointerStart && Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 4) moved = true;
      canvas.style.cursor = moved ? 'grabbing' : '';
    } else {
      canvas.style.cursor = pick(event) ? 'pointer' : 'grab';
    }
  });
  for (const name of ['pointerup', 'pointercancel']) {
    canvas.addEventListener(name, event => {
      pointers.delete(event.pointerId);
      dragged = moved || name === 'pointercancel';
      if (!pointers.size) canvas.style.cursor = 'grab';
    });
  }
  canvas.addEventListener('click', event => {
    if (dragged) return;
    const island = pick(event);
    if (island) select(island);
  });
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    error.textContent = '3D 繪圖暫時中斷，重新整理可再試一次。';
    error.hidden = false;
  });

  function resize() {
    renderer.setSize(map.clientWidth, map.clientHeight, false);
    draw();
  }
  renderer.shadowMap.needsUpdate = true;
  updateScene = draw;
  new ResizeObserver(resize).observe(map);
  resize();
}

try {
  start();
} catch (cause) {
  map.querySelector('canvas')?.remove();
  labels.hidden = true;
  controls.forEach((button) => { button.disabled = true; });
  error.textContent = '目前無法啟用 3D 繪圖。你仍可瀏覽 Classic 原圖。';
  error.hidden = false;
  console.error(cause);
}
