import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

const elevation = THREE.MathUtils.degToRad(34);
const viewStep = Math.PI / 3;
const distance = 90;

export function makeFixedMapCamera(canvas) {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 160);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableRotate = false;
  orbit.screenSpacePanning = true;
  orbit.mouseButtons.LEFT = THREE.MOUSE.PAN;
  orbit.touches.ONE = THREE.TOUCH.PAN;
  orbit.touches.TWO = THREE.TOUCH.DOLLY_PAN;
  orbit.minZoom = 1;
  orbit.maxZoom = 2.2;

  let view = 0;
  function align() {
    camera.position.set(
      Math.sin(view * viewStep) * Math.cos(elevation) * distance,
      Math.sin(elevation) * distance,
      Math.cos(view * viewStep) * Math.cos(elevation) * distance,
    ).add(orbit.target);
    orbit.update();
    camera.updateMatrixWorld();
  }
  align();

  return {
    camera,
    orbit,
    get azimuth() { return view * viewStep; },
    step(direction) {
      view = (view + direction + 6) % 6;
      align();
    },
    zoomBy(step) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom + step, orbit.minZoom, orbit.maxZoom);
      camera.updateProjectionMatrix();
      orbit.update();
    },
    reset() {
      view = 0;
      orbit.target.set(0, 0, 0);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      align();
    },
  };
}
