import * as T from 'three';
import { WATER_Y, shadowUniforms, sunlight } from './city-models.js?v=quest-20261202';

// Layer 0 contains architecture. Water, highlights and tiny residents need colour only.
export function createPixelRenderer(renderer) {
  const filters = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false };
  const color = new T.WebGLRenderTarget(1, 1, filters);
  const surface = new T.WebGLRenderTarget(1, 1, filters);
  const shadowSize = 768;
  const shadow = new T.WebGLRenderTarget(shadowSize, shadowSize, filters);
  shadow.depthTexture = new T.DepthTexture(shadowSize, shadowSize, T.UnsignedIntType);
  const shadowCamera = new T.OrthographicCamera(-60,60,60,-60,1,175);
  shadowCamera.position.copy(sunlight).multiplyScalar(65);
  shadowCamera.lookAt(0,0,0);
  shadowCamera.updateMatrixWorld();
  shadowUniforms.shadowMap.value = shadow.depthTexture;
  shadowUniforms.shadowTexel.value = 1 / shadowSize;
  shadowUniforms.shadowMatrix.value.multiplyMatrices(shadowCamera.projectionMatrix,shadowCamera.matrixWorldInverse);
  color.texture.colorSpace = T.SRGBColorSpace;
  const black = new T.Color(0);
  // R identifies the silhouette owner, GB encode faces marked for red ink, and A orders overlaps.
  const mask = new T.ShaderMaterial({
    uniforms: {owner:{value:0}, detail:{value:false}, waterY:{value:WATER_Y}},
    blending: T.NoBlending, side:T.DoubleSide,
    vertexShader:`varying vec3 face; varying float height;
      void main(){
        height=(modelMatrix*vec4(position,1.)).y;
        face=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float owner,waterY; uniform bool detail;
      varying vec3 face; varying float height;
      void main(){
        if(height<waterY) discard;
        vec2 n=detail ? .54+.45*normalize(face).xy : vec2(0.);
        gl_FragColor=vec4(owner,n,gl_FragCoord.z);
      }`,
  });
  const satData = new Uint8Array(256 * 4);
  satData.fill(255);
  const satTex = new T.DataTexture(satData, 256, 1, T.RGBAFormat);
  satTex.minFilter = T.NearestFilter;
  satTex.magFilter = T.NearestFilter;
  satTex.generateMipmaps = false;
  satTex.needsUpdate = true;
  const uniforms = {image:{value:color.texture}, mask:{value:surface.texture},
    satMap:{value:satTex}, red:{value:new T.Color(0xe4544b)}, texel:{value:new T.Vector2()}};
  const pass = new T.ShaderMaterial({
    uniforms, depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform sampler2D image,mask,satMap;uniform vec2 texel;uniform vec3 red;
      vec3 normalOf(vec4 p){
        vec2 xy=(p.gb-.54)/.45;
        return vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
      }
      float silhouette(vec4 p,vec4 q){
        if(p.r==q.r) return 0.;
        // Paint inside the nearer owner. A narrow water gap always stays water.
        return (q.r==0. || p.a<q.a || (p.a==q.a && p.r>q.r)) ? 1. : 0.;
      }
      vec2 edges(vec4 p,vec2 dir){
        vec4 q=texture2D(mask,vUv+dir*texel);
        float outer=silhouette(p,q);
        vec4 second=texture2D(mask,vUv+2.*dir*texel);
        if(q.r==p.r) outer=max(outer,.88*silhouette(p,second));
        float roof=0.;
        if(p.g>0. && q.r==p.r){
          if(q.g==0. || q.a-p.a>.006) roof=1.;
          else {
            vec3 n=normalOf(p), m=normalOf(q);
            if(dot(n,m)<.88 && dot(n-m,vec3(.29,.47,.83))>0.) roof=1.;
          }
        }
        return vec2(outer,roof);
      }
      void main(){
        vec3 rgb=texture2D(image,vUv).rgb;
        vec4 p=texture2D(mask,vUv);
        if(p.r>0.){
          vec2 e=max(max(edges(p,vec2(1,0)),edges(p,vec2(-1,0))),
                     max(edges(p,vec2(0,1)),edges(p,vec2(0,-1))));
          rgb=mix(rgb,red,e.y*.91*(1.-step(.1,e.x)))*(1.-e.x);
          float sat=texture2D(satMap,vec2((floor(p.r*255.+.5)+.5)/256.,.5)).r;
          if(sat<.999){
            float luma=dot(rgb,vec3(.2126,.7152,.0722));
            rgb=mix(vec3(luma),rgb,sat);
          }
        }
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`,
  });
  const screen = new T.Scene();
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), pass));
  const flat = new T.Camera(), snapped = new T.OrthographicCamera();
  const right = new T.Vector3(), up = new T.Vector3();
  return {
    setSaturation(id, value) {
      const idx = Math.max(0, Math.min(255, id | 0));
      const byte = Math.round(T.MathUtils.clamp(value, 0, 1) * 255);
      const base = idx * 4;
      if (satData[base] === byte) return;
      satData[base] = satData[base + 1] = satData[base + 2] = byte;
      satData[base + 3] = 255;
      satTex.needsUpdate = true;
    },
    tag(mesh,id,detail=true) {
      if (!mesh.isMesh) return;
      mesh.onBeforeRender = (renderer,scene,camera,geometry,material) => {
        if (material !== mask) return;
        mask.uniforms.owner.value = id / 255;
        mask.uniforms.detail.value = detail;
        mask.uniformsNeedUpdate = true;
      };
    },
    resize(w, h) {
      // One scene texel per CSS pixel at every camera zoom and viewport size.
      const width = Math.max(1, Math.round(w)), height = Math.max(1, Math.round(h));
      renderer.setSize(width, height, false);
      color.setSize(width, height);
      surface.setSize(width, height);
      uniforms.texel.value.set(1 / width, 1 / height);
    },
    draw(scene, camera) {
      snapped.copy(camera);
      camera.updateMatrixWorld();
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      const pixel = (camera.right - camera.left) / camera.zoom / color.width;
      for (const axis of [right, up]) {
        const pos = snapped.position.dot(axis);
        snapped.position.addScaledVector(axis, Math.round(pos / pixel) * pixel - pos);
      }
      snapped.updateMatrixWorld();
      const backdrop = scene.background;
      scene.background = black;
      scene.overrideMaterial = mask;
      renderer.setRenderTarget(shadow);
      renderer.render(scene, shadowCamera);
      snapped.layers.set(0);
      renderer.setRenderTarget(surface);
      renderer.render(scene, snapped);
      scene.overrideMaterial = null;
      scene.background = backdrop;
      snapped.layers.enable(1);
      renderer.setRenderTarget(color);
      renderer.render(scene, snapped);
      renderer.setRenderTarget(null);
      renderer.render(screen, flat);
    },
  };
}

// Signed distance to a point-up hexagon. The feather is wider than a map texel.
export function shoreGlow(radius) {
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { opacity: { value: 0 }, tint: { value: new T.Color(0xffab67) } },
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv; uniform float opacity; uniform vec3 tint;
      void main(){
        vec2 p=abs((vUv-.5)*2.32);
        float rim=max(p.x,dot(p,vec2(.5,.8660254)))-.8660254;
        float a=1.-smoothstep(0.,.105,abs(rim));
        gl_FragColor=vec4(tint,opacity*a*a);
      }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(radius * 2.32, radius * 2.32), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = .1;
  mesh.layers.set(1);
  mesh.visible = false;
  mesh.raycast = () => {};
  return mesh;
}
