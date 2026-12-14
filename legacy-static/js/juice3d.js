/* =========================================================
   Fruitbae 3D juice viewer  (source of js/juice3d.bundle.js — see js/README-3d.txt)
   Model: assets/3d/juice-glass.glb  (Glass, Liquid + "Pour" clip, Fruit_* pieces)
   - the glass starts empty; the GLB "Pour" animation fills it from the floor to ~89 %
   - fruit pieces fall in, splash, and float by buoyancy (some ride on top,
     some sit half under); ripples spread from each splash; bubbles rise
   - drag to orbit, pinch / wheel to zoom
   ========================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import GLB from '../assets/3d/juice-glass.glb';            // embedded at build time: works offline and from file://

// must match tools/glass-model.js
const R = 1.0, H = 3.6, T = 0.075, BASE = 0.42, FILLET = 0.03, GAP = 0.012, FULL = 0.88;
const RL = R - T - GAP;
const EMPTY_TOP = BASE + 0.004 + (FILLET - 0.004) + 0.002;
const FULL_TOP = BASE + (H - BASE) * FULL;
const G = 14;                                               // cinematic (slowed) gravity

// which fruit goes into which juice: [piece, count]
const RECIPES = {
  watermelon: [['WatermelonCube', 6]],
  orange: [['OrangeSlice', 2], ['OrangeChunk', 5]],
  papaya: [['PapayaChunk', 6]],
  grape: [['Grape', 8]],
  lemontea: [['LimeSlice', 2], ['IceCube', 3]],
  mango: [['MangoCube', 6]],
  coffee: [['IceCube', 4]],
  strawberry: [['StrawberryHalf', 5]],
  pineapple: [['PineappleChunk', 6]],
  mixed: [['WatermelonCube', 2], ['MangoCube', 2], ['StrawberryHalf', 2], ['PineappleChunk', 2]]
};
// how clear each juice is (0 = opaque, 1 = see-through)
const CLARITY = { watermelon: .4, orange: .32, papaya: .22, grape: .35, lemontea: .75, mango: .15, coffee: .08 };

export function mixSRGB(hex, k) {
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k + 255 * (1 - k)));
  return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
}

function loadGLB() {
  const buf = GLB.buffer.slice(GLB.byteOffset, GLB.byteOffset + GLB.byteLength);
  return new Promise((ok, fail) => new GLTFLoader().parse(buf, '', ok, fail));
}

// soft studio caustic: bright refracted ring + lobes, tinted by the juice
function causticTexture() {
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(.35, 'rgba(255,255,255,.35)'); grd.addColorStop(.55, 'rgba(255,255,255,.75)');
  grd.addColorStop(.62, 'rgba(255,255,255,.15)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, s, s);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * 6.28, r = Math.random() * s * .3;
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r, 18, 5, a, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// showcase: homepage hero mode — transparent background, no user controls,
// slow turntable, quicker pour; the dialog viewer is the default mode.
/* ---------- real-looking ice ----------
   Clear glassy body, a cloudy frozen core, hairline cracks and trapped air
   (drawn into a texture), slightly melted uneven faces, and bright Fresnel edges. */
function iceTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  // frozen core: soft white cloud, off-centre and lumpy
  for (let i = 0; i < 6; i++) {
    const x = S * (.42 + Math.random() * .16), y = S * (.42 + Math.random() * .16), r = S * (.16 + Math.random() * .14);
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg; g.fillRect(0, 0, S, S);
  }
  // hairline cracks spreading from the core
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    let x = S * (.4 + Math.random() * .2), y = S * (.4 + Math.random() * .2), a = Math.random() * Math.PI * 2;
    g.lineWidth = .6 + Math.random() * 1.2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { a += (Math.random() - .5) * .9; x += Math.cos(a) * S * .05; y += Math.sin(a) * S * .05; g.lineTo(x, y); }
    g.stroke();
  }
  // trapped air bubbles
  for (let i = 0; i < 26; i++) {
    const x = S * (.25 + Math.random() * .5), y = S * (.25 + Math.random() * .5), r = .8 + Math.random() * 2.6;
    g.fillStyle = `rgba(255,255,255,${.4 + Math.random() * .5})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}
function makeIce(obj, premultiply) {
  const mesh = obj.isMesh ? obj : obj.getObjectByProperty('isMesh', true);
  if (!mesh) return;
  // slightly melted: faces bulge and sag a little, never perfectly flat
  const geo = mesh.geometry.clone(), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = 0.018 * (Math.sin(v.x * 17 + 1.3) + Math.sin(v.y * 13 + 2.1) + Math.sin(v.z * 15 + .4)) / 3 - (v.y > 0.12 ? 0.012 : 0);
    v.multiplyScalar(1 + d / Math.max(v.length(), 1e-3)); p.setXYZ(i, v.x, v.y, v.z);
  }
  mesh.geometry = geo;
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#22303a', map: iceTexture(), roughness: 0.04, metalness: 0, ior: 1.31, specularIntensity: 1,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7, transparent: true, depthWrite: false
  });
  if (premultiply) mat.premultipliedAlpha = true;
  mat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <map_fragment>', '')                       // texture is used below, not as paint
      .replace('#include <dithering_fragment>', `
        float fres = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 1.8);
        float cloud = texture2D(map, vMapUv).r;
        vec3 lit = gl_FragColor.rgb;
        gl_FragColor.rgb = lit + vec3(0.9, 0.96, 1.0) * (cloud * 0.75 + fres * 0.4);
        gl_FragColor.a = clamp(0.05 + cloud * 0.5 + fres * 0.5 + max(dot(lit, vec3(0.33)) - 0.5, 0.0) * 1.6, 0.0, 0.92);
        #ifdef PREMULTIPLIED_ALPHA
          gl_FragColor.rgb *= gl_FragColor.a;
        #endif
        #include <dithering_fragment>`);
  };
  mesh.material = mat;
}

export async function createViewer(canvas, { onProgress, showcase = false } = {}) {
  const LEAD = showcase ? 0.25 : 0.6;                       // empty glass on screen before the pour starts
  const STAG = showcase ? 0.22 : 0.3;                       // gap between fruit pieces
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: showcase, powerPreference: 'high-performance' });
  if (showcase) renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;               // keep juice colours true to the brand palette
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;   // studio reflections

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 3.4, 11);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 1.9, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.08; controls.enablePan = false;
  controls.minDistance = 7; controls.maxDistance = 17;
  controls.minPolarAngle = 0.3; controls.maxPolarAngle = 1.6;
  if (showcase) {                                           // hero: a turntable, never grabs the pointer
    controls.enabled = false; controls.autoRotate = true; controls.autoRotateSpeed = 0.7;
    controls.target.set(0, 3.2, 0); camera.position.set(0, 3.2 + 2.6, 14.3);
  }

  // studio lighting: soft key, cool rim, warm fill + contact shadow
  const key = new THREE.DirectionalLight('#ffffff', 1.7);
  key.position.set(3, 10, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 8; key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 2, far: 20 });
  const rim = new THREE.DirectionalLight('#f4f8ff', 1.5); rim.position.set(-6, 5, -5);
  const fill = new THREE.HemisphereLight('#ffffff', '#ffe2d6', 0.4);
  scene.add(key, rim, fill);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.ShadowMaterial({ opacity: 0.1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const caustic = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: causticTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  caustic.rotation.x = -Math.PI / 2; caustic.position.set(-0.9, 0.003, -1.1);
  if (!showcase) scene.add(caustic);                        // additive light patch needs an opaque background

  // ---------- model ----------
  const gltf = await loadGLB();
  const model = gltf.scene;
  const glass = model.getObjectByName('Glass');
  const liquid = model.getObjectByName('Liquid');
  const templates = {};
  model.getObjectByName('Fruits').children.forEach(o => { templates[o.name.replace('Fruit_', '')] = o; });
  model.getObjectByName('Fruits').visible = false;
  scene.add(model);
  if (templates.IceCube) makeIce(templates.IceCube, showcase);

  // Crystal glass. Drawn as a clear coated shell over the juice so the juice
  // (and fruit inside it) stays visible through the walls.
  // Crystal glass: clear where you look straight through it, brighter and more
  // reflective toward the edges (Fresnel), so the juice inside stays vivid.
  glass.material = new THREE.MeshPhysicalMaterial({
    color: '#000000', roughness: 0.04, metalness: 0, ior: 1.5, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02,
    envMapIntensity: 1.1, transparent: true, side: THREE.DoubleSide, depthWrite: false
  });
  glass.material.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `
      float fres = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6);
      vec3 spec = gl_FragColor.rgb;
      gl_FragColor.rgb = mix(spec, vec3(1.0), ${showcase ? '0.25' : '0.55'}) + vec3(0.95, 0.98, 1.0) * fres * 0.6;
      gl_FragColor.a = clamp(0.015 + fres * 0.5 + max(dot(spec, vec3(0.33)) - ${showcase ? '0.3' : '0.12'}, 0.0) * 1.6, 0.0, 0.9);
      #ifdef PREMULTIPLIED_ALPHA
        gl_FragColor.rgb *= gl_FragColor.a;
      #endif
      #include <dithering_fragment>`);
  };
  if (showcase) glass.material.premultipliedAlpha = true;   // see-through canvas composites premultiplied colour
  const juiceMat = liquid.material;                           // from the GLB (transmission + volume)
  juiceMat.side = THREE.FrontSide;
  liquid.castShadow = true;
  const mixer = new THREE.AnimationMixer(model);
  const pourAction = mixer.clipAction(gltf.animations.find(a => a.name === 'Pour'));
  pourAction.setLoop(THREE.LoopOnce); pourAction.clampWhenFinished = true;

  // liquid surface with rings so it can ripple
  const surfGeo = new THREE.RingGeometry(0.0001, 1, 72, 18); surfGeo.rotateX(-Math.PI / 2);
  const surfBase = surfGeo.attributes.position.array.slice();
  const surface = new THREE.Mesh(surfGeo, juiceMat); scene.add(surface);

  // pour stream
  const dropMat = new THREE.MeshPhysicalMaterial({ color: '#f7931e', roughness: 0.08, clearcoat: 1 });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1, 20, 1, true), dropMat); scene.add(stream);

  // splash droplets + bubbles (instanced, cheap)
  const DROPS = 90, BUBS = 90;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), dropMat, DROPS); scene.add(drops);
  const bubs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: 0.25 }), BUBS);
  scene.add(bubs);
  const dropS = Array.from({ length: DROPS }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 0 }));
  const bubS = Array.from({ length: BUBS }, () => ({ life: 0, p: new THREE.Vector3(), v: 0, s: 0 }));
  let dropI = 0, bubI = 0;
  const tmp = new THREE.Object3D();

  // ---------- state ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pieces = [], ripples = [], kind = 'orange';
  let raf = 0, running = false, last = 0, t0 = 0, pausedAt = 0;
  let slosh = 0, sloshV = 0, prevAz = 0;

  const fillLevel = () => (liquid.morphTargetInfluences ? liquid.morphTargetInfluences[0] : 0);
  const surfaceY = () => EMPTY_TOP + (FULL_TOP - EMPTY_TOP) * fillLevel();

  // local surface height (ripples + slosh) so floating fruit rides the waves
  function waveAt(x, z, t, pouring) {
    const d = Math.hypot(x, z);
    let h = (pouring ? 0.03 : 0.006) * Math.sin(d * 10 - t * 8) + 0.008 * Math.sin(x * 4 + t * 1.7) * Math.cos(z * 3 + t * 1.3) + slosh * x * 0.5;
    for (const r of ripples) {
      const age = t - r.t, dd = Math.hypot(x - r.x, z - r.z), front = age * 2.2;
      if (dd < front + 0.3) h += r.a * Math.exp(-age * 1.4) * Math.exp(-Math.abs(dd - front) * 1.5) * Math.sin(dd * 14 - age * 16);
    }
    return h;
  }

  function splash(p, speed, t) {
    ripples.push({ x: p.x, z: p.z, t, a: Math.min(0.09, 0.02 + speed * 0.012) });
    if (ripples.length > 8) ripples.shift();
    const n = Math.min(12, 4 + Math.round(speed * 1.5));
    for (let i = 0; i < n; i++) {
      const d = dropS[dropI++ % DROPS], a = Math.random() * Math.PI * 2, out = 0.6 + Math.random() * 1.4;
      d.life = 1; d.s = 0.012 + Math.random() * 0.022;
      d.p.set(p.x + Math.cos(a) * 0.12, surfaceY(), p.z + Math.sin(a) * 0.12);
      d.v.set(Math.cos(a) * out * 0.7, 1.6 + Math.random() * speed * 0.4, Math.sin(a) * out * 0.7);
    }
  }
  function bubble(x, y, z, size) {
    const b = bubS[bubI++ % BUBS];
    b.life = 1; b.p.set(x, y, z); b.v = 0.35 + Math.random() * 0.5; b.s = size;
  }

  function clearPieces() { pieces.forEach(p => scene.remove(p.obj)); pieces = []; }

  function buildPieces() {
    clearPieces();
    const list = [];
    // homepage glass: ice cubes drop in; the juice dialog uses the fruit for that juice
    (showcase ? [['IceCube', 4]] : RECIPES[kind] || RECIPES.mixed).forEach(([name, n]) => { for (let i = 0; i < n; i++) list.push(name); });
    list.sort(() => Math.random() - 0.5);
    list.forEach((name, i) => {
      const src = templates[name]; if (!src) return;
      const obj = src.clone(true); obj.visible = true; obj.scale.setScalar(name === 'IceCube' ? 1.15 : /Slice/.test(name) ? 1.05 : 1.4);
      obj.traverse(m => { if (m.isMesh) m.castShadow = true; });
      obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0);
      const size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
      const r = Math.max(size.x, size.y, size.z) / 2;
      const flat = /Slice/.test(name), ice = name === 'IceCube';
      // fraction of the piece that sits under the surface once it settles
      const frac = ice ? 0.32 : flat ? 0.45 : [0.4, 0.62, 0.85][i % 3];
      const a = (i / list.length) * Math.PI * 2 + Math.random() * 0.6, rr = (0.35 + Math.random() * 0.55) * (RL - r);
      const rest = new THREE.Quaternion().setFromEuler(new THREE.Euler(flat ? (Math.random() - .5) * .5 : Math.random() * 6, Math.random() * 6, flat ? (Math.random() - .5) * .5 : Math.random() * 6));
      pieces.push({
        obj, r, frac, rest, entered: false, wall: flat ? 1 : 0.85,
        // fruit follows the juice: first piece arrives as the fill nears the top
        delay: LEAD + 2.2 + i * STAG + Math.random() * 0.12,
        p: new THREE.Vector3(Math.cos(a) * rr, H + 2.6 + Math.random() * 0.8, Math.sin(a) * rr),
        v: new THREE.Vector3((Math.random() - .5) * 0.3, -1 - Math.random(), (Math.random() - .5) * 0.3),
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)),
        w: new THREE.Vector3((Math.random() - .5) * 6, (Math.random() - .5) * 6, (Math.random() - .5) * 6),
        bubbleT: Math.random()
      });
      obj.visible = false; scene.add(obj);
    });
  }

  function settleInstantly() {                    // reduced motion: everything already in place
    const y = surfaceY();
    pieces.forEach(pc => { pc.entered = true; pc.p.y = y + pc.r - pc.frac * 2 * pc.r; pc.q.copy(pc.rest); pc.v.set(0, 0, 0); pc.w.set(0, 0, 0); pc.delay = 0; });
  }

  function stepPieces(dt, t, elapsed, yTop, pouring) {
    const tmpV = new THREE.Vector3(), dq = new THREE.Quaternion();
    for (const pc of pieces) {
      if (elapsed < pc.delay) { pc.obj.visible = false; continue; }
      pc.obj.visible = true;
      const local = yTop + waveAt(pc.p.x, pc.p.z, t, pouring);
      const sub = THREE.MathUtils.clamp((local - (pc.p.y - pc.r)) / (2 * pc.r), 0, 1);   // 0 = dry, 1 = fully under
      // gravity + buoyancy (settles where sub === frac) + drag in juice
      let ay = -G;
      if (fillLevel() > 0.02) ay += (G / pc.frac) * sub;
      pc.v.y += ay * dt;
      if (sub > 0) {
        const drag = Math.exp(-3.2 * sub * dt);
        pc.v.multiplyScalar(drag);
        pc.w.multiplyScalar(Math.exp(-2.5 * dt));
        // floating pieces turn to a natural resting pose
        pc.q.slerp(pc.rest, Math.min(1, 1.4 * dt * sub));
        // a gentle drift so the fruit never looks frozen
        pc.v.x += Math.sin(t * 0.7 + pc.delay * 9) * 0.05 * dt; pc.v.z += Math.cos(t * 0.6 + pc.delay * 7) * 0.05 * dt;
        // bubbles cling to and rise from submerged fruit
        pc.bubbleT += dt * sub * 2.2;
        if (pc.bubbleT > 1 && sub > 0.3) { pc.bubbleT = 0; bubble(pc.p.x + (Math.random() - .5) * pc.r, pc.p.y - pc.r * 0.3, pc.p.z + (Math.random() - .5) * pc.r, 0.015 + Math.random() * 0.02); }
      }
      // splash when the piece first breaks the surface
      if (!pc.entered && sub > 0.05 && fillLevel() > 0.02) {
        pc.entered = true;
        const speed = Math.abs(pc.v.y);
        splash(pc.p, speed, t);
        for (let k = 0; k < 6; k++) bubble(pc.p.x + (Math.random() - .5) * pc.r, pc.p.y - pc.r * 0.6, pc.p.z + (Math.random() - .5) * pc.r, 0.02 + Math.random() * 0.03);
        pc.v.y *= 0.3; pc.v.x *= 0.5; pc.v.z *= 0.5;
      }
      pc.p.addScaledVector(pc.v, dt);
      // stay inside the glass: walls and floor (the juice never leaves the glass, nor does the fruit)
      const d = Math.hypot(pc.p.x, pc.p.z), max = Math.max(0.02, RL - pc.r * pc.wall - 0.02);   // whole piece stays inside the wall
      if (d > max && pc.p.y < H) {
        const k = max / d; pc.p.x *= k; pc.p.z *= k;
        tmpV.set(pc.p.x / max, 0, pc.p.z / max);
        const vn = pc.v.dot(tmpV); if (vn > 0) pc.v.addScaledVector(tmpV, -1.4 * vn);
      }
      const floor = BASE + pc.r * 0.55;
      if (pc.p.y < floor) { pc.p.y = floor; if (pc.v.y < 0) pc.v.y *= -0.25; pc.w.multiplyScalar(0.6); }
      // spin
      const wl = pc.w.length();
      if (wl > 1e-4) { dq.setFromAxisAngle(tmpV.copy(pc.w).divideScalar(wl), wl * dt); pc.q.premultiply(dq); }
      pc.obj.position.copy(pc.p); pc.obj.quaternion.copy(pc.q);
    }
    // pieces nudge each other apart instead of overlapping
    for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
      const a = pieces[i], b = pieces[j];
      if (!a.obj.visible || !b.obj.visible) continue;
      tmpV.subVectors(b.p, a.p); const dist = tmpV.length(), min = (a.r + b.r) * 0.82;
      if (dist > 1e-4 && dist < min) { tmpV.multiplyScalar((min - dist) / dist * 0.5); a.p.sub(tmpV); b.p.add(tmpV); }
    }
  }

  function setLook(c1, c2) {
    const c = new THREE.Color(c1), clarity = CLARITY[kind] ?? 0.45;
    juiceMat.color.copy(c); if (showcase) juiceMat.color.multiplyScalar(0.88);   // reads as juice, not glass, on a same-colour background
    juiceMat.attenuationColor.copy(new THREE.Color(c2 || c1)).lerp(c, 0.5);
    juiceMat.attenuationDistance = 0.12 + clarity * 0.9;
    juiceMat.transmission = clarity;   // transparent canvas: little behind the juice to refract
    juiceMat.roughness = 0.1;
    dropMat.color.copy(c);
    caustic.material.color.copy(c).lerp(new THREE.Color('#ffffff'), 0.35);
    if (!showcase) scene.background = new THREE.Color(mixSRGB(c1, 0.12));    // identical to the CSS panel colour
  }

  function pour() {
    t0 = performance.now() / 1000;
    ripples = []; slosh = sloshV = 0;
    dropS.forEach(d => (d.life = 0)); bubS.forEach(b => (b.life = 0));
    buildPieces();
    pourAction.reset();
    if (reduce) { pourAction.time = pourAction.getClip().duration; pourAction.play(); mixer.update(0); settleInstantly(); }
    else { pourAction.startAt(mixer.time + LEAD).play(); mixer.update(0); }   // empty glass first, then the pour
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const dist = showcase ? 14.5 : w / h < 0.8 ? 15 : 11.5;
    camera.position.sub(controls.target).setLength(dist).add(controls.target);
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas);

  function frame(nowMs) {
    raf = requestAnimationFrame(frame);
    const now = nowMs / 1000, dt = Math.min(0.033, now - (last || now)); last = now;
    const elapsed = now - t0;
    mixer.update(reduce ? 0 : dt);

    const lvl = fillLevel(), yTop = surfaceY();
    const pouring = !reduce && pourAction.isRunning() && lvl < 0.999;
    liquid.visible = surface.visible = lvl > 0.004;
    onProgress && onProgress(lvl);

    // slosh follows the visitor spinning the glass, then settles
    const az = controls.getAzimuthalAngle();
    let dAz = az - prevAz; if (dAz > Math.PI) dAz -= 2 * Math.PI; if (dAz < -Math.PI) dAz += 2 * Math.PI; prevAz = az;
    sloshV += (-slosh * 40 - sloshV * 4) * dt + dAz * 1.4; slosh += sloshV * dt;
    ripples = ripples.filter(r => now - r.t < 3);

    // surface mesh
    const pos = surfGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = surfBase[i * 3] * RL, z = surfBase[i * 3 + 2] * RL;
      pos.setXYZ(i, x, Math.hypot(x, z) > RL * 0.97 ? 0 : waveAt(x, z, now, pouring), z);
    }
    pos.needsUpdate = true; surfGeo.computeVertexNormals();
    surface.position.y = yTop;

    // pour stream lands on the rising surface
    stream.visible = pouring;
    if (pouring) {
      const top = H + 3, len = top - yTop;
      stream.scale.set(1 + Math.sin(now * 30) * 0.08, len, 1 + Math.cos(now * 26) * 0.08);
      stream.position.set(0.04, yTop + len / 2, 0);
      if (Math.random() < 0.5) bubble((Math.random() - .5) * 0.3, BASE + 0.05 + Math.random() * (yTop - BASE) * 0.4, (Math.random() - .5) * 0.3, 0.012 + Math.random() * 0.02);
    }

    stepPieces(dt, now, elapsed, yTop, pouring);

    // droplets: fly, fall back into the juice
    for (let i = 0; i < DROPS; i++) {
      const d = dropS[i];
      if (d.life > 0) {
        d.v.y -= G * 1.2 * dt; d.p.addScaledVector(d.v, dt); d.life -= dt * 1.4;
        const dd = Math.hypot(d.p.x, d.p.z);
        if (dd > RL - 0.03) { d.p.x *= (RL - 0.03) / dd; d.p.z *= (RL - 0.03) / dd; d.v.x *= -0.3; d.v.z *= -0.3; }
        if (d.p.y < yTop && d.v.y < 0) d.life = 0;
      }
      tmp.position.copy(d.p); tmp.scale.setScalar(d.life > 0 ? d.s * (0.6 + d.life * 0.4) : 0);
      tmp.scale.y *= 1 + Math.min(1.5, Math.abs(d.v.y) * 0.12);
      tmp.updateMatrix(); drops.setMatrixAt(i, tmp.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;

    // bubbles: rise and pop at the surface
    for (let i = 0; i < BUBS; i++) {
      const b = bubS[i];
      if (b.life > 0) {
        b.p.y += b.v * dt; b.p.x += Math.sin(now * 6 + i) * 0.04 * dt;
        if (b.p.y > yTop - 0.02) b.life = 0;
      }
      tmp.position.copy(b.p); tmp.scale.setScalar(b.life > 0 ? b.s : 0);
      tmp.updateMatrix(); bubs.setMatrixAt(i, tmp.matrix);
    }
    bubs.instanceMatrix.needsUpdate = true;

    // caustic light under the glass grows with the juice
    caustic.material.opacity = 0.55 * lvl;
    caustic.rotation.z = Math.sin(now * 0.4) * 0.05;

    controls.update();
    renderer.render(scene, camera);
  }

  return {
    open({ c1, c2, juice }) {
      kind = juice || 'mixed';
      setLook(c1, c2); resize(); pour();
      if (pausedAt) { pausedAt = performance.now() / 1000; return; }   // off screen: starts on resume()
      if (!running) { running = true; last = 0; prevAz = controls.getAzimuthalAngle(); raf = requestAnimationFrame(frame); }
    },
    replay() { pour(); },
    close() { running = false; cancelAnimationFrame(raf); clearPieces(); },
    // stop drawing while off screen; the animation resumes where it left off
    pause() { if (!running) return; running = false; cancelAnimationFrame(raf); pausedAt = performance.now() / 1000; },
    resume() {
      if (running || !pausedAt) return;
      t0 += performance.now() / 1000 - pausedAt; pausedAt = 0;
      running = true; last = 0; raf = requestAnimationFrame(frame);
    },
    resize
  };
}
