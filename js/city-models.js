import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const WATER_Y = -1.65;
const white = 0xffffff, red = 0xff2800, orange = 0xff5809, teal = 0x00aeae;
const coral = 0xff958a, gold = 0xffd568, pink = 0xfcc3c0;
export const sunlight = new T.Vector3(-.56,.79,.34).normalize();
export const shadowUniforms = {
  pink:{value:new T.Color(pink)}, shadowMap:{value:null},
  shadowMatrix:{value:new T.Matrix4()}, shadowTexel:{value:0},
};
const shadowShader = `
  uniform sampler2D shadowMap;
  uniform mat4 shadowMatrix;
  uniform float shadowTexel;
  uniform vec3 pink;
  float shadeAt(vec3 worldPosition){
    vec3 p=(shadowMatrix*vec4(worldPosition,1.)).xyz*.5+.5;
    if (p.x<0. || p.x>1. || p.y<0. || p.y>1. || p.z<0. || p.z>1.) return 0.;
    float depth=p.z-.00047;
    float sum=step(texture2D(shadowMap,p.xy).r,depth)*2.;
    sum+=step(texture2D(shadowMap,p.xy+vec2(shadowTexel,0.)).r,depth);
    sum+=step(texture2D(shadowMap,p.xy-vec2(shadowTexel,0.)).r,depth);
    sum+=step(texture2D(shadowMap,p.xy+vec2(0.,shadowTexel)).r,depth);
    sum+=step(texture2D(shadowMap,p.xy-vec2(0.,shadowTexel)).r,depth);
    return sum/6.;
  }`;
const paint = new T.MeshBasicMaterial({ vertexColors: true });
paint.onBeforeCompile = shader => {
  Object.assign(shader.uniforms, shadowUniforms, {sunlight:{value:sunlight}});
  shader.vertexShader = 'uniform vec3 sunlight; varying float shadeFace; varying vec3 surfacePoint;\n' +
    shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 worldNormal=normalize(mat3(modelMatrix)*normal);
      shadeFace=dot(worldNormal,sunlight);
      float normalOffset=mix(.19,.08,clamp(shadeFace,0.,1.));
      surfacePoint=(modelMatrix*vec4(position,1.)).xyz+worldNormal*normalOffset;`);
  shader.fragmentShader = shadowShader + 'varying float shadeFace; varying vec3 surfacePoint;\n' +
    shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float shade=shadeFace>.08 ? shadeAt(surfacePoint)*.72 : .77;
      vec3 tinted=diffuseColor.rgb*pink;
      diffuseColor.rgb=mix(diffuseColor.rgb,tinted,shade);`);
};
const forms = {
  box: new T.BoxGeometry(), round: new T.CylinderGeometry(.5, .5, 1, 12),
  hex: new T.CylinderGeometry(.5, .5, 1, 6), taper: new T.CylinderGeometry(.34, .5, 1, 8),
  roof: new T.ConeGeometry(.71, 1, 4).rotateY(Math.PI / 4),
  crown: new T.IcosahedronGeometry(.5, 0),
  dome: new T.SphereGeometry(.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  wheel: new T.TorusGeometry(.43,.052,5,20),
  globe: new T.SphereGeometry(.5, 16, 9),
  slab: new T.BoxGeometry().rotateY(Math.PI / 12),
};
// An extruded gable, with its ridge running along z.
const triangle = new T.Shape();
triangle.moveTo(-.5, 0); triangle.lineTo(.5, 0); triangle.lineTo(0, 1); triangle.closePath();
forms.gable = new T.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false }).translate(0, -.5, -.5);
for (const key of Object.keys(forms)) {
  if (forms[key].index) forms[key] = forms[key].toNonIndexed();
  forms[key].deleteAttribute('uv');
  forms[key].computeVertexNormals();
}

class Block {
  parts = [];
  part(shape, color, x, base, z, w, h, d, yaw = 0, tilt = 0) {
    const g = forms[shape].clone();
    g.scale(w, h, d).rotateZ(tilt).rotateY(yaw).translate(x, base + h / 2, z);
    const count = g.attributes.position.count, colors = new Float32Array(count * 3);
    const c = new T.Color(color);
    for (let i = 0; i < count; i++) c.toArray(colors, 3 * i);
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    this.parts.push(g);
  }
  box(...args) { this.part('box', ...args); }
  round(...args) { this.part('round', ...args); }
  mesh(material = paint) {
    const mesh = new T.Mesh(mergeGeometries(this.parts), material);
    this.parts.forEach(g => g.dispose());
    return mesh;
  }
}


function cliff(b, radius, top, height, zScale = 1) {
  const cap = height * .12;
  b.part('hex',white,0,top-cap,0,2*radius,cap,2*radius);
  b.part('hex',white,0,top-height,0,1.78*radius,height-cap+.003,1.78*radius);
  const offsets = [.016,.224,.065,.183,.035,.092];
  const tops = [.14,.30,.19,.24,.135,.21];
  const feet = [0,.21,.06,.14,.023,.18];
  const widths = [.14,.18,.12,.16,.15,.14];
  const apothem = Math.sqrt(3)/2*radius;
  for(let side=0;side<6;side++) {
    const yaw = (side+.5)*Math.PI/3;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    let along = -.445*radius;
    for(const [i,fraction] of widths.entries()) {
      const shape = (i+side*2)%widths.length;
      const width = fraction*radius;
      const inset = offsets[shape]*radius/5;
      const depth = radius*.14-inset;
      const middle = apothem-inset-depth/2;
      const bottom = top-height+height*feet[shape];
      const columnTop = top-height*tops[shape];
      const center = along+width/2;
      b.box(white,center*cos+middle*sin,bottom,-center*sin+middle*cos,
        width-.009,columnTop-bottom,depth,yaw);
      along += width;
    }
  }
  if (zScale !== 1) for (const part of b.parts) part.scale(1,1,zScale);
}

export function islandBase() {
  const b = new Block();
  cliff(b,5,0,2);
  return b.mesh();
}

export function islandFloor() {
  const b = new Block();
  b.part('hex', 0xffe9b4, 0, .002, 0, 8.24, .008, 8.24);
  return b.mesh();
}

export const CAMPUS_YAW = -.18;
const districtYaw = { uni: CAMPUS_YAW, savings: .22, payment: -.36, credit: .16,
  invest: -.27, loan: .3, insure: -.15, fx: .29, trust: -.36 };

function tower(b, x, z, w, d, h, floors = 3) {
  b.box(white, x, .025, z, w, h, d);
  const rows = Math.max(floors+1,Math.floor(h/.72));
  const columns = w > 1.65 ? [-.28,0,.28] : [-.21,.21];
  for (let row=0;row<rows;row++) {
    const y = h*(row+.41)/rows;
    for (const [i,offset] of columns.entries()) {
      const color = (i+row)%3===1 ? coral : red;
      for (const side of [-1,1]) {
        b.box(color,x+w*offset,y,z+side*d/2,.19,.24,.039);
        b.box(color,x+side*w/2,y,z+d*offset,.039,.24,.19);
      }
    }
  }
}

function cottage(b, id) {
  tower(b, -.48, -.25, 2.02, 1.62, 1.25, 1);
  if (['savings','loan','trust'].includes(id)) {
    b.part('gable', white, -.48, 1.27, -.25, 2.25, .68, 1.86);
  } else {
    b.box(white, -.48, 1.28, -.25, 2.23, .24, 1.85);
    b.box(coral, -.68, 1.02, .68, 1.06, .16, .28);
  }
  b.box(coral, -.96, .02, .57, .32, .68, .05);
}

function campus(b) {
  const brick = 0xd84e47;
  const opening = 0xad312c;
  // NTU Liberal Arts facade: repeated arch windows and a projecting central gable.
  for (const side of [-1,1]) {
    const x = side*1.86;
    b.box(white,x,.025,-.65,1.99,1.34,1.38);
    b.part('gable',brick,x,1.365,-.65,2.13,.43,1.57);
    for (const shift of [-.56,0,.56]) {
      b.box(opening,x+shift,.26,.06,.25,.45,.055);
      b.part('round',opening,x+shift,.68,.064,.25,.05,.25,-Math.PI/2,Math.PI/2);
      b.box(brick,x+shift,.94,.069,.24,.20,.043);
      b.box(brick,x+shift,.68,-1.35,.25,.36,.04);
    }
  }
  b.box(white,0,.025,-.36,1.75,1.66,1.74);
  b.part('gable',brick,0,1.67,-.35,1.88,.74,1.81);
  b.box(brick,0,.21,.54,.91,.81,.08);
  b.part('round',brick,0,.91,.55,.91,.09,.91,-Math.PI/2,Math.PI/2);
  b.box(opening,0,.20,.592,.64,.80,.06);
  b.part('round',opening,0,.92,.603,.64,.06,.64,-Math.PI/2,Math.PI/2);
  b.box(gold,0,1.49,.55,.33,.11,.08);
  for (let i=0;i<3;i++) b.box(white,0,.015,.44+i*.17,1.63,.22-i*.053,.72);
}

function lighthouse(b, height) {
  b.part('taper',white,-.54,.02,-.43,2.06,height,2.06);
  b.round(red,-.54,height*.75,-.43,1.66,.19,1.66);
  b.round(white,-.54,height,-.43,1.91,.22,1.91);
  b.round(white,-.54,height+.22,-.43,1.21,.54,1.21);
  b.box(gold,-.54,height+.33,.145,.46,.26,.055);
  b.box(gold,.032,height+.33,-.43,.055,.26,.46);
  b.part('roof',white,-.54,height+.76,-.43,1.75,.68,1.75);
  for(let y=.51;y<height-.26;y+=.7) {
    const edge=1.01-.315*y/height;
    b.box(red,-.54,y,-.43+edge,.14,.21,.075);
    b.box(red,-.54+edge,y,-.43,.075,.21,.14);
  }
}

export function lighthouseBeam(level) {
  const height = [0,1.90,3.15,5.85][level];
  const length = 7.4;
  const geometry = new T.CylinderGeometry(.12,.70,length,16,1,true);
  geometry.rotateZ(Math.PI/2).translate(length*.5,0,0);
  const material = new T.ShaderMaterial({
    uniforms:{beamColor:{value:new T.Color(0xffd653)}, beamLength:{value:length}},
    transparent:true,depthWrite:false,
    vertexShader:`varying float along;
      void main(){
        along=position.x;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float beamLength; uniform vec3 beamColor; varying float along;
      void main(){
        float strength=smoothstep(.48,.82,along)*(1.-smoothstep(beamLength*.39,beamLength,along));
        gl_FragColor=vec4(beamColor,strength*.61);
        #include <colorspace_fragment>
      }`,
  });
  const beam = new T.Mesh(geometry,material);
  beam.position.set(-.54,height+.47,-.43).applyAxisAngle(new T.Vector3(0,1,0),districtYaw.insure);
  beam.userData.lampHeight=beam.position.y;
  beam.layers.set(1);
  beam.raycast = () => {};
  return beam;
}

export function paymentPier() {
  const b = new Block();
  const decking = white;
  const pillar = 0xcf544b;
  const y = WATER_Y+.43;
  b.box(decking,0,-.54-.09,4.83,1.12,.18,1.66);
  // Inclined gangway, with a low cross berth and four mooring posts.
  const gangway = b.parts.pop();
  gangway.translate(0,.54,-4.83).rotateX(.77).translate(0,-.54,4.83);
  b.parts.push(gangway);
  b.box(decking,0,y,5.78,1.17,.23,1.35);
  b.box(decking,0,y,6.49,2.75,.24,.65);
  for (const x of [-1.18,1.18]) {
    b.box(pillar,x,WATER_Y-.11,6.63,.14,1.10,.15);
    b.box(coral,x*.62,y+.24,6.53,.35,.27,.40);
  }
  for (const z of [5.43,6.14]) {
    b.box(pillar,-.48,WATER_Y-.10,z,.13,.97,.13);
    b.box(pillar,.48,WATER_Y-.10,z,.13,.97,.13);
  }
  const pier = b.mesh();
  pier.rotation.y = Math.PI/6;
  return pier;
}

function amusementPark(b, level) {
  b.round(white,-1.36,.026,-.65,2.06,.21,1.97);
  for (const x of [-1.97,-.75]) for (const z of [-1.17,-.12]) {
    b.box(red,x,.22,z,.12,.77,.12);
    b.box(orange,x,.24,z,.25,.24,.27);
  }
  b.part('roof',red,-1.36,.95,-.65,2.18,.63,2.02);
  b.box(gold,-1.36,1.55,-.65,.20,.14,.16);
  tower(b,1.12,1.1,1.42,1.15,.93,1);
  b.part('gable',white,1.12,.95,1.1,1.54,.35,1.28);
  b.box(orange,1.12,.76,1.73,1.16,.13,.25);
  if (level===1) return;
  const radius = level===3 ? 1.48 : 1.10;
  const center = radius+1.02, z = -.73, x = 1.05;
  const wheelScale=radius/.43;
  b.part('wheel',red,x,center-wheelScale/2,z,wheelScale,wheelScale,.64);
  b.round(white,x,center-.11,z,.34,.22,.37);
  for (const angle of [0,Math.PI/3,2*Math.PI/3]) {
    b.part('box',white,x,center-.055,z-.035,2*radius,.11,.11,0,angle);
    for (const side of [-1,1]) {
      const cabinX=x+side*Math.cos(angle)*radius, cabinY=center+side*Math.sin(angle)*radius;
      b.box(orange,cabinX,cabinY-.20,z+.12,.40,.35,.38);
      b.box(white,cabinX,cabinY+.15,z+.12,.43,.08,.41);
    }
  }
  for (const side of [-1,1]) b.part('box',white,x+side*.36,.8,z-.1,.22,1.6,.24,0,-side*.40);
  if (level===3) {
    b.box(red,-.45,.16,2.24,1.49,.09,.18);
    for (const x of [-1.18,.29]) b.box(white,x,.025,2.24,.19,.63,.23);
  }
}

function district(b, id, tall) {
  const h = tall ? 5.85 : 3.15, rows = tall ? 3 : 2;
  switch (id) {
    case 'uni':
      campus(b);
      break;
    case 'savings':
      tower(b,-.66,-.43,2.1,1.78,h,rows);
      b.part('gable',white,-.66,h+.03,-.43,2.24,.79,1.92);
      tower(b,1.1,.57,1.43,1.42,1.52,1);
      b.part('gable',white,1.1,1.55,.57,1.6,.54,1.56); break;
    case 'payment':
      tower(b,-.7,-.66,1.8,1.62,h*.81,rows);
      tower(b,.06,1,3.12,1.02,1.17,1);
      b.box(white,1.46,.05,-.46,.34,h*.64,.52);
      b.box(coral,1.76,h*.64,-.46,1.68,.24,.44);
      b.box(red,2.37,h*.64-.62,-.46,.11,.63,.11); break;
    case 'credit':
      tower(b,-.85,-.62,1.93,1.22,h+.58,rows);
      tower(b,1.12,.35,1.32,1.54,h*.65,rows);
      b.box(coral,-.92,h+.02,.01,.64,.29,.07); break;
    case 'invest':
      for (const [x,z,total] of [[-1.52,.52,h*.55],[0,0,h*.77],[1.51,-.53,h]]) {
        tower(b,x,z,1.24,1.23,total,rows);
      }
      {
        const points = [[-2.09,h*.35],[-.99,h*.52],[-.45,h*.49],[.44,h*.71],[.99,h*.67],[2.12,h*.91]];
        const signZ = 1.30;
        for (let i=1;i<points.length;i++) {
          const [x0,y0]=points[i-1], [x1,y1]=points[i];
          b.part('box',red,(x0+x1)/2,(y0+y1)/2-.085,signZ,Math.hypot(x1-x0,y1-y0)+.17,.17,.17,0,Math.atan2(y1-y0,x1-x0));
        }
        b.part('roof',red,2.14,h*.91-.17,signZ,.42,.39,.34,0,-.93);
        for (const [x,y,z] of [[-1.5,h*.46,.52],[.1,h*.63,0],[1.48,h*.77,-.53]]) {
          const length=signZ-z-.59;
          b.box(white,x,y-.06,signZ-length/2,.10,.12,length);
        }
      }
      break;
    case 'trust':
      for (const [x,z,total,width] of [[-.98,-.68,h,1.19],[.75,-.47,h*.77,1.13],[.24,1.0,h*.60,1.02]]) {
        const stem = total*2/3;
        tower(b,x,z,width,width,stem,rows);
        const coins = tall ? 4 : 3;
        const thickness = (total-stem)/coins;
        for (let i=0;i<coins;i++) {
          const diameter = width*(.94-i*.035);
          b.round(i%2 ? 0xf3ba48 : gold,x,stem+.026+i*thickness,z,diameter,thickness*.84,diameter);
        }
      }
      break;
    case 'loan':
      amusementPark(b,tall ? 3 : 2);
      break;
    case 'insure':
      lighthouse(b,h);
      tower(b,1.07,.75,1.48,1.32,1.54,1); break;
    case 'fx':
      tower(b,-1.04,-.43,1.48,1.62,h*.84,rows);
      tower(b,1.07,-.15,1.52,1.66,h,rows);
      b.box(white,0,h*.58,-.25,2.18,.51,.74); break;
  }
}

export function buildings(id, level) {
  if (id !== 'uni' && !level) return new T.Group();
  const b = new Block();
  if (id === 'loan' && level === 1) amusementPark(b,1);
  else if (id === 'insure' && level === 1) lighthouse(b,1.90);
  else if (id !== 'uni' && level === 1) cottage(b,id);
  else district(b,id,level===3);
  // Use the highest roof as a pedestal so the same motif works at each holding level.
  const roof = new T.Box3();
  for (const part of b.parts) {
    part.computeBoundingBox();
    if (part.boundingBox.max.y > roof.max.y) roof.copy(part.boundingBox);
  }
  const {x,z} = roof.getCenter(new T.Vector3());
  const emblemStart = b.parts.length;
  if (id==='invest' && level>1) b.box(gold,x,roof.max.y-.01,z,.23,.11,.23);
  else if (id!=='loan' && (id!=='trust' || level===1)) rooftopEmblem(b, id, x, roof.max.y, z);
  const emblemScale = level === 1 && id !== 'uni' ? .83 : 1.24;
  for (const part of b.parts.slice(emblemStart)) {
    part.translate(-x,-roof.max.y,-z).scale(emblemScale,emblemScale*.94,emblemScale).translate(x,roof.max.y,z);
  }
  const mesh=b.mesh();
  mesh.rotation.y=districtYaw[id];
  return mesh;
}

function rooftopEmblem(b, id, x, y, z) {
  b.box(white,x,y-.065,z,.78,.22,.63);
  b.box(coral,x,y+.085,z,.70,.12,.57);
  b.box(gold,x,y+.101,z+.299,.29,.078,.035);
  y += .155;
  switch (id) {
    case 'savings': // Piggy bank.
      b.part('globe',gold,x,y+.08,z,1.04,.67,.70);
      b.part('globe',gold,x+.43,y+.21,z,.44,.39,.5);
      b.box(gold,x+.43,y+.53,z-.134,.16,.24,.13);
      b.box(gold,x+.43,y+.53,z+.134,.16,.24,.13);
      b.box(coral,x+.65,y+.34,z,.074,.19,.244);
      b.box(red,x-.12,y+.735,z,.20,.032,.072);
      break;
    case 'payment': // Phone and reader.
      b.box(white,x-.13,y,z,.56,1.03,.37);
      b.box(coral,x-.13,y+.33,z+.192,.38,.55,.035);
      b.box(white,x+.35,y+.05,z+.12,.37,.46,.48);
      break;
    case 'credit': // Stacked cards with a chip.
      b.box(white,x-.13,y,z-.04,.91,.58,.20);
      b.part('box',white,x+.12,y+.22,z+.12,.91,.58,.17,0,.20);
      b.box(gold,x+.17,y+.40,z+.218,.19,.13,.025);
      break;
    case 'invest': // Three bars with the rising arrow from the island illustration.
      for (let i=0;i<3;i++) b.box(white,x+(i-1)*.36,y,z-.11,.28,.27+i*.25,.49);
      b.part('box',white,x,y+.29,z+.22,.98,.13,.16,0,.49);
      b.part('roof',gold,x+.45,y+.56,z+.22,.31,.34,.30,0,-.96);
      break;
    case 'insure': // A raised umbrella canopy and shaft.
      b.round(white,x,y,z,.16,.67,.16);
      b.part('dome',coral,x,y+.30,z,1.12,.64,1.12);
      break;
    case 'fx':
      for (const [dx,h] of [[-.27,.64],[.26,.92]]) {
        b.part('round',white,x+dx,y+.03,z,.23,h,h,0,Math.PI/2);
      }
      b.box(gold,x+.22,y+.39,z+.41,.11,.17,.025);
      break;
    case 'uni': // Open book.
    case 'trust':
      b.part('box',white,x-.25,y+.09,z,.49,.17,.62,0,-.30);
      b.part('box',white,x+.25,y+.09,z,.49,.17,.62,0,.30);
      b.box(id === 'trust' ? coral : gold,x,y+.17,z+.32,.16,.12,.035);
      break;
  }
}

export function landscaping(id, level, hold, showProp = false) {
  if (!level && !hold && !showProp) return new T.Group();
  const b = new Block();
  const trees = [[-2.54,.76,1],[2.36,-1.49,.86],[1.52,2.22,.76],
    [-3.18,-.64,.77],[-1.44,-2.98,.71],[.04,-3.46,.75],[2.76,.75,.81],[.14,3.45,.65]];
  for (const [x,z,size] of trees.slice(0,[0,1,2,8][level])) {
    b.round(teal,x,.012,z,.19,.51,.19);
    b.part('crown',teal,x,.35,z,.81*size,1.63*size,.85*size);
  }
  const x = -1.55, z = 2.25;
  const trim = 0xd7544d;
  switch (id) {
    case 'uni': // Track and its infield.
      b.round(coral,-.52,.028,z+.14,2.12,.08,1.05);
      b.round(white,-.52,.105,z+.14,1.66,.035,.71);
      b.box(white,-.52,.141,z+.14,.043,.016,.53);
      break;
    case 'savings': // Orchard beds and fruit.
      for (const dx of [0,.56]) {
        b.box(white,x+dx,.023,z,.45,.12,.82);
        b.part('globe',coral,x+dx,.15,z+.14,.24,.23,.24);
        b.part('globe',coral,x+dx,.15,z-.17,.24,.23,.24);
      }
      break;
    case 'payment': // Stacked shipping crates.
      b.box(coral,x,.025,z,.62,.48,.54);
      b.box(trim,x+.63,.025,z+.09,.54,.32,.47);
      break;
    case 'credit': // Outdoor card terminal and payment plinth.
      b.box(trim,x,.025,z,.38,.63,.38);
      b.part('box',coral,x,.65,z,.51,.14,.42,0,.17);
      break;
    case 'invest': // Low chart sculpture.
      for (let i=0;i<3;i++) b.box([white,coral,trim][i],x+.34*i,.025,z,.26,.29+i*.15,.39);
      break;
    case 'loan': // A model house beside the loan centre.
      b.box(coral,x,.025,z,.56,.44,.49);
      b.part('gable',trim,x,.462,z,.67,.26,.58);
      break;
    case 'insure': // A lifebuoy on the keeper's stand.
      b.box(coral,x,.025,z,.26,.43,.30);
      b.part('round',coral,x,.32,z,.15,.61,.61,0,Math.PI/2);
      b.part('round',white,x,.47,z,.16,.32,.32,0,Math.PI/2);
      break;
    case 'fx': // Two currency discs.
      b.part('round',coral,x,.025,z,.21,.64,.60,0,Math.PI/2);
      b.part('round',trim,x+.32,.025,z+.23,.15,.54,.53,0,Math.PI/2);
      break;
    case 'trust': // Community bench and planter.
      b.box(trim,x,.11,z,.94,.17,.31);
      for (const dx of [-.32,.32]) b.box(white,x+dx,.025,z,.13,.16,.28);
      b.round(white,x+.71,.025,z+.07,.43,.41,.43);
      break;
  }
  const mesh=b.mesh();
  mesh.rotation.y=districtYaw[id];
  return mesh;
}

export function plaza() {
  const path = new T.Shape();
  path.moveTo(-3.28,1.49);
  path.bezierCurveTo(-1.15,1.48,-.99,2.84,1.27,2.48);
  path.lineTo(1.27,2.04);
  path.bezierCurveTo(-.86,2.39,-1.09,1.02,-3.28,1.06);
  path.closePath();
  const loop=new T.Shape();
  loop.absellipse(1.43,2.18,.94,.69,0,Math.PI*2,false,0);
  const hole=new T.Path();
  hole.absellipse(1.43,2.18,.54,.35,0,Math.PI*2,true,0);
  loop.holes.push(hole);
  const geo=new T.ShapeGeometry([path,loop],16).rotateX(Math.PI/2);
  const normals = geo.getAttribute('normal');
  for (let i=0;i<normals.count;i++) normals.setXYZ(i,0,1,0);
  const material = new T.MeshBasicMaterial({color:white,side:T.DoubleSide});
  material.onBeforeCompile = paint.onBeforeCompile;
  const mesh=new T.Mesh(geo,material);
  mesh.position.y=.022;
  return mesh;
}

export function steppingStone(length, width, shape) {
  const b=new Block();
  b.part(shape,white,0,-.49,0,width,.49,length);
  return b.mesh();
}

export function rockyIslet() {
  const b = new Block();
  cliff(b,2.3,.07,1.92,4.2/4.6);
  b.part('hex',0xffedcf,0,.071,0,3.65,.022,3.31);
  b.part('slab',white,-.58,.078,-.22,.85,.43,.82);
  b.part('hex',white,.52,.078,.49,.77,.29,.65);
  return b.mesh();
}

export function sailboat() {
  const b = new Block();
  b.part('hex',white,0,-.12,0,.91,.37,1.82);
  b.box(red,0,.15,-.08,.60,.12,1.06);
  b.box(white,0,.2,0,.07,1.39,.07);
  b.part('gable',white,.009,.45,.15,.095,1.08,.90);
  return b.mesh();
}

export function shibaJetSki() {
  const b = new Block();
  b.part('hex',white,0,-.09,0,.72,.32,1.43);
  b.box(red,0,.17,.13,.51,.20,.79);
  b.part('box',white,0,.28,.18,.08,.45,.09,0,-.18);
  b.box(white,0,.65,.18,.40,.07,.095);
  b.part('globe',0xff958a,0,.28,-.27,.47,.50,.44);
  b.part('globe',0xff958a,0,.69,-.18,.65,.58,.54);
  b.part('roof',0xff958a,-.211,1.09,-.24,.21,.25,.19,0,.13);
  b.part('roof',0xff958a,.211,1.09,-.24,.21,.25,.19,0,-.13);
  b.part('globe',white,0,.73,.012,.45,.23,.28);
  b.box(0x6f2925,0,.83,.16,.10,.07,.065);
  for (const x of [-.142,.142]) b.box(0x6f2925,x,.97,.04,.055,.066,.038);
  b.part('globe',white,.23,.47,-.45,.23,.23,.25);
  return b.mesh();
}

export function shibaCaptainBoat() {
  const b = new Block();
  const navy = 0x243b5a, fur = 0xe8954a, dark = 0x6f2925;
  // 帆船船身放大並加上船尾旗桿與船首飾條（+z 為船頭方向）
  b.part('hex', white, 0, -.12, 0, 1.38, .48, 2.65);
  b.box(red, 0, .24, -.04, .96, .16, 1.64);
  b.box(gold, 0, .27, .82, .56, .10, .24);
  b.box(white, 0, .34, .44, .12, .52, .12);
  b.part('wheel', gold, 0, .62, .38, .42, .42, .42);
  // 船尾小旗
  b.box(white, 0, .36, -1.04, .09, 1.42, .09);
  b.box(red, .34, 1.32, -1.04, .62, .38, .08);
  b.box(gold, .34, 1.44, -1.04, .46, .10, .10);
  // 柴犬船長（沿用 shibaJetSki 圓潤造型）
  b.part('globe', fur, 0, .36, -.20, .70, .70, .64);
  b.part('globe', white, 0, .44, .02, .46, .42, .30);
  b.part('globe', fur, 0, .94, -.08, .92, .82, .78);
  b.part('roof', fur, -.30, 1.50, -.14, .28, .32, .24, 0, .14);
  b.part('roof', fur, .30, 1.50, -.14, .28, .32, .24, 0, -.14);
  b.part('globe', white, 0, 1.00, .18, .62, .32, .38);
  b.box(dark, 0, 1.14, .38, .14, .10, .09);
  for (const x of [-.20, .20]) b.box(dark, x, 1.32, .22, .08, .09, .06);
  b.part('globe', white, .30, .60, -.52, .30, .30, .32);
  // 船長帽（深藍帽簷＋白色帽冠＋金色徽章）
  b.round(navy, 0, 1.66, -.05, .74, .14, .72);
  b.box(navy, 0, 1.66, .28, .54, .09, .30);
  b.round(white, 0, 1.79, -.08, .86, .26, .82);
  b.box(gold, 0, 1.82, .30, .22, .16, .08);
  return b.mesh();
}

export function goalLandmark(type) {
  const b = new Block();
  const brick = 0xd84e47, dark = 0x5c2b26, wood = 0xb94a3e, sky = 0x4ca7b8;
  switch (type) {
    case 'chest': {
      // 第一桶金：石階底座＋開啟的寶箱＋滿滿金幣堆
      b.box(white, 0, .025, 0, 3.8, .36, 3.0);
      b.box(wood, 0, .38, -.05, 2.75, 1.45, 1.95);
      for (const x of [-1.22, 0, 1.22]) b.box(gold, x, .38, -.05, .24, 1.48, 2.02);
      b.box(gold, 0, 1.12, .94, .46, .52, .18);
      // 掀開的弧形箱蓋
      b.part('box', wood, 0, 1.68, -1.06, 2.78, .66, 1.52, 0, 0);
      b.part('round', wood, 0, .91, -1.06, 1.32, 2.78, 1.32, 0, Math.PI / 2);
      for (const x of [-1.22, 1.22]) b.box(gold, x, 1.70, -1.06, .24, .98, 1.56);
      // 湧出的金幣山與金幣柱
      for (const [x, y, z, r] of [
        [-.62, 1.74, .12, .68], [0, 1.84, -.04, .82], [.62, 1.76, .14, .68],
        [-.28, 2.08, .22, .56], [.34, 2.04, .24, .54],
      ]) b.part('globe', gold, x, y, z, r, r * .72, r);
      for (const [x, z, n] of [[-1.78, .85, 4], [1.72, .72, 5], [1.46, -.96, 3]]) {
        for (let i = 0; i < n; i++) {
          b.round(i % 2 ? 0xf3ba48 : gold, x, .38 + i * .22, z, .66, .18, .66);
        }
      }
      break;
    }
    case 'plane': {
      // 出發去旅行：跑道＋機場塔台＋準備起飛的飛機
      b.box(white, -.35, .025, .65, 4.7, .10, 1.55, .18);
      for (let i = -1; i <= 1; i++) b.box(gold, -.35 + i * 1.2, .12, .65 - i * .22, .58, .05, .16, .18);
      // 機場塔台
      b.part('taper', white, 1.55, .025, -1.35, 1.45, 2.95, 1.45);
      b.round(white, 1.55, 2.96, -1.35, 1.92, .26, 1.92);
      b.round(sky, 1.55, 3.22, -1.35, 1.66, .58, 1.66);
      b.round(coral, 1.55, 3.80, -1.35, 1.96, .22, 1.96);
      b.box(white, 1.55, 4.02, -1.35, .14, .62, .14);
      b.part('globe', gold, 1.55, 4.56, -1.35, .36, .36, .36);
      // 飛機（機頭朝右前上方微仰）
      const yaw = .42;
      b.part('round', white, -.45, -.525, .48, .74, 3.15, .74, yaw, -Math.PI / 2 + .14);
      b.part('globe', coral, .87, .96, -.11, .66, .58, .62);
      b.box(sky, .52, 1.22, .05, .48, .26, .54, yaw);
      b.box(red, -.45, .95, .48, .92, .14, 3.45, yaw);
      b.box(coral, -1.68, .82, 1.03, .50, .12, 1.38, yaw);
      b.part('gable', red, -1.64, .90, 1.01, .68, .88, .16, yaw + Math.PI / 2);
      for (const side of [-1, 1]) {
        b.part('round', gold, -.32 - side * .36, .57, .42 + side * .84, .30, .62, .30, yaw, Math.PI / 2);
      }
      break;
    }
    case 'house': {
      // 住進自己的家：雙層紅頂洋房＋煙囪＋花園小樹
      b.box(white, -.35, .025, -.35, 2.95, 2.25, 2.35);
      b.part('gable', brick, -.35, 2.27, -.35, 3.28, 1.28, 2.62);
      b.box(white, .66, 2.55, -.92, .48, 1.18, .48);
      b.box(coral, .66, 3.72, -.92, .60, .14, .60);
      // 門廊與大門
      b.box(coral, -.35, .025, .86, .66, 1.08, .12);
      b.box(coral, -.35, 1.16, 1.02, 1.36, .18, .52);
      b.box(white, -.35, .025, 1.08, 1.56, .22, .64);
      // 溫暖亮燈窗戶
      for (const x of [-1.18, .48]) {
        b.box(gold, x, .58, .84, .54, .54, .08);
        b.box(gold, x, 1.48, .84, .54, .54, .08);
      }
      b.box(gold, -.35, 1.48, .84, .54, .54, .08);
      // 側翼陽光房
      b.box(white, 1.62, .025, .06, 1.12, 1.32, 1.48);
      b.box(coral, 1.62, 1.34, .06, 1.26, .20, 1.62);
      b.box(gold, 1.62, .52, .81, .68, .56, .08);
      // 前院兩棵小樹
      for (const [tx, tz] of [[-2.18, 1.25], [1.96, 1.48]]) {
        b.round(teal, tx, .025, tz, .22, .55, .22);
        b.part('crown', teal, tx, .42, tz, .92, 1.58, .92);
      }
      break;
    }
    case 'car': {
      // 開上自己的車：現代車庫＋紅色小車
      b.box(white, -.35, .025, -1.15, 3.45, 2.08, 1.95);
      b.box(coral, -.35, 2.10, -.95, 3.82, .26, 2.42);
      b.box(gold, -.35, 2.36, -.10, 1.95, .20, .14);
      b.box(dark, -.35, .025, -.14, 2.38, 1.48, .12);
      // 車道
      b.box(white, .05, .025, 1.10, 3.15, .08, 2.10);
      // 停在車道上的紅色小車
      b.box(red, .15, .36, 1.05, 2.48, .66, 1.32);
      b.box(white, -.02, 1.02, 1.05, 1.42, .56, 1.18);
      b.box(sky, .64, 1.06, 1.05, .14, .44, 1.02);
      b.box(sky, -.02, 1.06, 1.66, 1.12, .40, .06);
      b.box(sky, -.02, 1.06, .44, 1.12, .40, .06);
      for (const z of [.66, 1.44]) b.box(gold, 1.40, .56, z, .08, .22, .24);
      for (const [wx, wz] of [[-.64, .38], [.86, .38], [-.64, 1.72], [.86, 1.72]]) {
        b.part('round', dark, wx, .10, wz, .52, .22, .52, Math.PI / 2, Math.PI / 2);
      }
      break;
    }
    default:
      b.part('globe', gold, 0, .5, 0, 1.8, 1.8, 1.8);
  }
  const mesh = b.mesh();
  mesh.rotation.y = CAMPUS_YAW;
  return mesh;
}

export function routeBuoy(passed = false) {
  const b = new Block();
  const cap = passed ? gold : orange;
  b.round(white, 0, -.04, 0, .88, .28, .88);
  b.part('globe', cap, 0, .14, 0, .68, .54, .68);
  return b.mesh();
}

export function questFlag() {
  const b = new Block();
  b.round(white, 0, 0, 0, .18, 3.1, .18);
  b.part('globe', gold, 0, 3.04, 0, .42, .42, .42);
  b.box(red, .84, 2.02, 0, 1.56, .92, .14);
  b.box(gold, .84, 2.36, .01, 1.24, .20, .18);
  return b.mesh();
}

export function offerBalloon(stripeColor, baseColor) {
  const b = new Block();
  b.part('globe',baseColor,0,1.18,0,2.58,2.75,2.58);
  const envelope=b.parts[0], positions=envelope.getAttribute('position'), colors=envelope.getAttribute('color');
  const stripe=new T.Color(stripeColor);
  for(let i=0;i<positions.count;i+=3) {
    const x=positions.getX(i)+positions.getX(i+1)+positions.getX(i+2);
    const z=positions.getZ(i)+positions.getZ(i+1)+positions.getZ(i+2);
    if(Math.floor((Math.atan2(z,x)+Math.PI)*4/Math.PI)%2===0) {
      for(let j=i;j<i+3;j++) colors.setXYZ(j,stripe.r,stripe.g,stripe.b);
    }
  }
  b.part('taper',white,0,.53,0,.69,.84,.69);
  b.box(white,0,0,0,.61,.41,.54);
  return b.mesh();
}

export function seabird() {
  const group=new T.Group(), body=new Block(), wings=[];
  body.part('globe',white,0,-.11,0,.25,.23,.57);
  body.part('globe',white,0,-.035,.26,.168,.16,.21);
  body.box(orange,0,.002,.38,.066,.045,.12);
  group.add(body.mesh());
  for (const side of [-1,1]) {
    const wing=new Block();
    wing.part('slab',white,side*.28,-.026,-.04,.55,.069,.26,side*.20);
    wing.part('slab',white,side*.61,-.023,-.12,.23,.052,.16,side*.27);
    const mesh=wing.mesh();
    group.add(mesh); wings.push(mesh);
  }
  return {group,wings};
}

export function ocean(islands) {
  // xy = shore centre, z = circumradius, w = emergence (0 underwater, 1 surfaced).
  const shores = islands.map(s => new T.Vector4(s.group.position.x,s.group.position.z,5*s.group.scale.x,0));
  const pulses = new Float32Array(shores.length);
  const uniforms = {
    ...shadowUniforms, waterLevel:{value:WATER_Y},
    shores:{value:shores}, pulses:{value:pulses}, time:{value:0},
    sea:{value:new T.Color(0xfff3ee).convertLinearToSRGB()},
    orange:{value:new T.Color(orange).convertLinearToSRGB()},
    bloom:{value:new T.Color(0xff8173).convertLinearToSRGB()},
    reflection:{value:new T.Color(0xffefe3).convertLinearToSRGB()},
  };
  const material=new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 world;
      void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`${shadowShader}
      varying vec2 world; uniform float waterLevel;
      uniform float time,pulses[${shores.length}];
      uniform vec4 shores[${shores.length}];
      uniform vec3 sea,orange,bloom,reflection;
      vec2 seed(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
      float cells(vec2 p){
        vec2 grid=floor(p), f=fract(p);
        float first=9.,second=9.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
          vec2 k=vec2(float(x),float(y));
          vec2 site=.5+.29*sin(6.283*seed(grid+k)+time*.16);
          float dist=length(k+site-f);
          if(dist<first){second=first;first=dist;}else second=min(second,dist);
        }
        return second-first;
      }
      void main(){
        float tint=0.,glow=0.,shoreline=0.,shine=0.; vec2 drift=vec2(0.);
        for(int i=0;i<${shores.length};i++){
          vec2 v=world-shores[i].xy, a=abs(v);
          float d=max(a.x,dot(a,vec2(.5,.8660254)))-.8660254*shores[i].z;
          float up=shores[i].w,pulse=pulses[i];
          float shadow=(1.-smoothstep(-.14,.14,d))*.29;
          float radius=shores[i].z;
          float halo=exp(-pow(length(v)/(radius*1.105),2.8))*.83;
          tint=max(tint,(shadow+.055*exp(-abs(d)/1.1))*(1.-up));
          glow=max(glow,halo*up);
          float ring=abs(d-(.24+2.6*pulse));
          shoreline=max(shoreline,(1.-smoothstep(.035,.19,ring))*sin(pulse*3.14159)*.72);
          float wetEdge=1.-smoothstep(.045,.30,abs(d-.14));
          shine=max(shine,wetEdge*up*(.56+.19*sin(dot(v,vec2(.42,-.33))+time*.65)));
          drift+=v/max(length(v),.01)*exp(-abs(d)*.6)*sin(3.14159*pulse)*.95;
        }
        vec2 p=world-drift;
        p+=.52*vec2(sin(.56*p.y+time*.16),sin(.49*p.x-time*.14));
        float ridge=cells(p*.34);
        float gaps=sin(p.x*.32+time*.12)+cos(p.y*.41-time*.1)+.62*sin(dot(p,vec2(.54,.28)));
        float width=clamp(fwidth(ridge),.024,.10);
        float line=(1.-smoothstep(width*.25,width*1.24,ridge))*smoothstep(.27,.88,gaps);
        vec3 water=mix(mix(sea,orange,tint),bloom,glow);
        vec3 display=mix(mix(water,reflection,shine),vec3(1.),max(shoreline,line));
        vec3 linear=mix(display/12.92,pow((display+.055)/1.055,vec3(2.4)),step(.04045,display));
        gl_FragColor=vec4(mix(linear,linear*pink,shadeAt(vec3(world.x,waterLevel,world.y))*.64),1.);
      }`,
  });
  material.extensions.derivatives=true;
  const mesh = new T.Mesh(new T.PlaneGeometry(900,900),material);
  mesh.rotation.x=-Math.PI/2; mesh.position.y=WATER_Y; mesh.layers.set(1);
  return {mesh,shores,pulses,time:uniforms.time};
}
