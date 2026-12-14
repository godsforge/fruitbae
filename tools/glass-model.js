/* =========================================================
   Builds assets/3d/juice-glass.glb  (run: see js/README-3d.txt)
   Separate meshes with embedded PBR materials + textures:
     Glass    – cylindrical tumbler, thick base, rounded rim
     Liquid   – juice volume with a "fill" morph target (empty → 88 %)
     Fruit_*  – fruit pieces (orange slice/chunk, watermelon cube, mango
                cube, papaya chunk, strawberry half, pineapple chunk,
                grape, lime slice, ice cube)
   Animation clip "Pour": Liquid fill morph 0 → 1 over 3.2 s.
   All units: 1 = 4 cm. Glass stands on y = 0.
   ========================================================= */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const DIM = { R: 1.0, H: 3.6, T: 0.075, BASE: 0.42, FILLET: 0.03, GAP: 0.012, FULL: 0.88 };
const { R, H, T, BASE, FILLET, GAP, FULL } = DIM;
const RI = R - T;                         // inner wall radius
const RL = RI - GAP;                      // liquid radius (never touches the glass)
const SEG = 72;

const arc = (cx, cy, rad, a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => {
  const a = a0 + (a1 - a0) * k / n; return new THREE.Vector2(cx + rad * Math.cos(a), cy + rad * Math.sin(a));
});

/* ---------------- textures (canvas → embedded PNG) ---------------- */
function tex(size, paint, repeat) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); paint(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData.mimeType = 'image/jpeg';                 // smaller GLB (textures are opaque)
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);
function speckle(g, s, n, colors, rMin, rMax) {
  for (let i = 0; i < n; i++) { g.fillStyle = colors[i % colors.length]; g.beginPath(); g.ellipse(rnd(0, s), rnd(0, s), rnd(rMin, rMax), rnd(rMin, rMax) * rnd(.5, 1.4), rnd(0, 3), 0, 7); g.fill(); }
}
function fibres(g, s, base, light, dark, n = 220) {
  g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < n; i++) {
    g.strokeStyle = i % 2 ? light : dark; g.globalAlpha = rnd(.08, .25); g.lineWidth = rnd(1, 3);
    const x = rnd(0, s); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd(-20, 20), s * .3, x + rnd(-20, 20), s * .7, x + rnd(-15, 15), s); g.stroke();
  }
  g.globalAlpha = 1;
}
// citrus wheel: rind, pith, segments with juice vesicles
function citrus(g, s, rind, pith, flesh, fleshDark) {
  const c = s / 2;
  g.fillStyle = rind; g.fillRect(0, 0, s, s);
  g.fillStyle = pith; g.beginPath(); g.arc(c, c, c * .93, 0, 7); g.fill();
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2 + .035, a1 = (i + 1) / N * Math.PI * 2 - .035;
    const grd = g.createRadialGradient(c, c, c * .1, c, c, c * .86); grd.addColorStop(0, fleshDark); grd.addColorStop(.6, flesh); grd.addColorStop(1, fleshDark);
    g.fillStyle = grd; g.beginPath(); g.moveTo(c + Math.cos((a0 + a1) / 2) * c * .1, c + Math.sin((a0 + a1) / 2) * c * .1); g.arc(c, c, c * .85, a0, a1); g.closePath(); g.fill();
    for (let k = 0; k < 60; k++) {                         // vesicles
      const a = rnd(a0 + .04, a1 - .04), r = rnd(c * .2, c * .82);
      g.fillStyle = `rgba(255,255,255,${rnd(.05, .22)})`; g.beginPath(); g.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, rnd(2, 5), rnd(5, 11), a, 0, 7); g.fill();
    }
  }
  g.fillStyle = pith; g.beginPath(); g.arc(c, c, c * .09, 0, 7); g.fill();
}

/* ---------------- materials ---------------- */
const phys = o => new THREE.MeshPhysicalMaterial(o);
function materials() {
  return {
    glass: phys({ name: 'Glass', color: '#ffffff', roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.15, ior: 1.5,
      clearcoat: 1, clearcoatRoughness: 0, specularIntensity: 1, attenuationColor: new THREE.Color('#eef9ff'), attenuationDistance: 4 }),
    juice: phys({ name: 'Juice', color: '#f7931e', roughness: 0.12, transmission: 0.6, thickness: 1.6, ior: 1.34,
      attenuationColor: new THREE.Color('#f7931e'), attenuationDistance: 0.7, clearcoat: 1, clearcoatRoughness: 0.05 }),
    orangePeel: phys({ name: 'OrangePeel', map: tex(256, (g, s) => { g.fillStyle = '#f08a12'; g.fillRect(0, 0, s, s); speckle(g, s, 900, ['#f7a233', '#e07a0c'], 1, 2.5); }, true), roughness: .55, clearcoat: .4 }),
    orangeFlesh: phys({ name: 'OrangeFlesh', map: tex(512, (g, s) => citrus(g, s, '#f08a12', '#fff1d2', '#ffa632', '#f07d12')), roughness: .35, clearcoat: .8, sheen: .3 }),
    orangeChunk: phys({ name: 'OrangeChunk', map: tex(256, (g, s) => { fibres(g, s, '#ff9d2a', '#ffd08a', '#e8780f', 160); }, true), roughness: .3, clearcoat: .8 }),
    limePeel: phys({ name: 'LimePeel', map: tex(256, (g, s) => { g.fillStyle = '#4f9a1c'; g.fillRect(0, 0, s, s); speckle(g, s, 900, ['#62b22a', '#3f8414'], 1, 2.5); }, true), roughness: .5, clearcoat: .4 }),
    limeFlesh: phys({ name: 'LimeFlesh', map: tex(512, (g, s) => citrus(g, s, '#4f9a1c', '#f1f8d6', '#b5dc55', '#8fc23a')), roughness: .35, clearcoat: .8 }),
    watermelon: phys({ name: 'Watermelon', map: tex(512, (g, s) => {
      const grd = g.createLinearGradient(0, 0, s, s); grd.addColorStop(0, '#ff3b5c'); grd.addColorStop(1, '#e8284a'); g.fillStyle = grd; g.fillRect(0, 0, s, s);
      speckle(g, s, 700, ['rgba(255,120,140,.35)', 'rgba(200,20,50,.25)'], 2, 6);
      for (let i = 0; i < 7; i++) { const x = rnd(40, s - 40), y = rnd(40, s - 40); g.fillStyle = '#1c1210'; g.beginPath(); g.ellipse(x, y, 7, 13, rnd(0, 3), 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - 2, y - 4, 2, 4, 0, 0, 7); g.fill(); }
    }), roughness: .38, clearcoat: .7, sheen: .4, sheenColor: new THREE.Color('#ffd0d8') }),
    mango: phys({ name: 'Mango', map: tex(256, (g, s) => fibres(g, s, '#ffb21a', '#ffd35c', '#f29a0c'), true), roughness: .3, clearcoat: .9, sheen: .3 }),
    papaya: phys({ name: 'Papaya', map: tex(256, (g, s) => fibres(g, s, '#ff7a3d', '#ffa26b', '#ee5f26'), true), roughness: .32, clearcoat: .8 }),
    pineapple: phys({ name: 'Pineapple', map: tex(256, (g, s) => fibres(g, s, '#ffd23e', '#fff0a0', '#f0b820', 300), true), roughness: .35, clearcoat: .8 }),
    strawSkin: phys({ name: 'StrawberrySkin', map: tex(256, (g, s) => {
      g.fillStyle = '#d4122e'; g.fillRect(0, 0, s, s); speckle(g, s, 400, ['#e8253f', '#b20c24'], 3, 9);
      for (let y = 10; y < s; y += 22) for (let x = (y / 22 % 2) * 11; x < s; x += 22) { g.fillStyle = '#f5d25a'; g.beginPath(); g.ellipse(x, y, 2.2, 3.6, 0, 0, 7); g.fill(); }
    }, true), roughness: .3, clearcoat: 1 }),
    strawCut: phys({ name: 'StrawberryCut', map: tex(512, (g, s) => {
      const grd = g.createRadialGradient(s / 2, s * .55, s * .05, s / 2, s * .5, s * .5);
      grd.addColorStop(0, '#fff3f0'); grd.addColorStop(.35, '#ffb3b8'); grd.addColorStop(.7, '#f04a5c'); grd.addColorStop(1, '#c8102c');
      g.fillStyle = grd; g.fillRect(0, 0, s, s);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3;
      for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * .22; g.beginPath(); g.moveTo(s / 2, s * .5); g.lineTo(s / 2 + Math.cos(a) * s * .4, s * .5 + Math.sin(a) * s * .45); g.stroke(); }
    }), roughness: .3, clearcoat: .9 }),
    grape: phys({ name: 'Grape', color: '#4b1a63', roughness: .42, clearcoat: .5, clearcoatRoughness: .4, sheen: .8, sheenColor: new THREE.Color('#b9a5d6') }),
    ice: phys({ name: 'Ice', color: '#eef8ff', roughness: .12, transparent: true, opacity: .62, ior: 1.31, clearcoat: 1, specularIntensity: 1 })
  };
}

/* ---------------- geometry ---------------- */
function glassGeometry() {
  const p = [new THREE.Vector2(0, 0)];
  p.push(...arc(R - 0.07, 0.07, 0.07, -Math.PI / 2, 0, 8).slice(1));          // polished foot edge
  for (const y of [0.4, 1.2, 2.0, 2.8, H - 0.2]) p.push(new THREE.Vector2(R, y));
  p.push(...arc(R - T / 2, H - T / 2, T / 2, 0, Math.PI, 12));                 // rounded rim
  for (const y of [H - 0.2, 2.8, 2.0, 1.2, BASE + 0.2]) p.push(new THREE.Vector2(RI, y));
  p.push(...arc(RI - FILLET, BASE + FILLET, FILLET, 0, -Math.PI / 2, 6));       // inner floor fillet
  p.push(new THREE.Vector2(0, BASE));
  return new THREE.LatheGeometry(p, SEG);
}

// liquid: lathe whose top ring rises through a morph target (base shape = empty)
function liquidGeometry() {
  const y0 = BASE + 0.004, rf = FILLET - 0.004;
  const bottom = [new THREE.Vector2(0, y0), ...arc(RL - rf, y0 + rf, rf, -Math.PI / 2, 0, 5).slice(1)];
  const emptyTop = y0 + rf + 0.002, fullTop = BASE + (H - BASE) * FULL;
  const mk = top => [...bottom, new THREE.Vector2(RL, top), new THREE.Vector2(RL - 0.0001, top), new THREE.Vector2(0, top)];
  const geo = new THREE.LatheGeometry(mk(emptyTop), SEG);
  const full = new THREE.LatheGeometry(mk(fullTop), SEG);
  geo.morphAttributes.position = [full.attributes.position.clone()];
  geo.morphAttributes.normal = [full.attributes.normal.clone()];
  return geo;
}

function strawberryHalf() {
  const prof = [];
  for (let i = 0; i <= 14; i++) {                                    // tip at y=0, shoulders at top
    const t = i / 14, y = t * 0.58;
    prof.push(new THREE.Vector2(Math.max(0.001, 0.27 * Math.sin(Math.pow(t, .75) * Math.PI * .62) * (1 - Math.pow(t, 6) * .25)), y));
  }
  const skin = new THREE.LatheGeometry(prof, 32, 0, Math.PI);
  const shape = new THREE.Shape(); shape.moveTo(0, 0);
  prof.forEach(v => shape.lineTo(v.x, v.y)); [...prof].reverse().forEach(v => shape.lineTo(-v.x, v.y));
  const cut = new THREE.ShapeGeometry(shape, 12);
  const uv = cut.attributes.uv, pos = cut.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 0.6 + .5, 1 - pos.getY(i) / 0.6);
  // put skin + cut face into one geometry with 2 material groups
  const merged = new THREE.BufferGeometry();
  const nonIdx = g => g.index ? g.toNonIndexed() : g;
  const a = nonIdx(skin), b = nonIdx(cut);
  for (const k of ['position', 'normal', 'uv']) {
    const A = a.attributes[k].array, B = b.attributes[k].array, out = new Float32Array(A.length + B.length);
    out.set(A); out.set(B, A.length); merged.setAttribute(k, new THREE.BufferAttribute(out, a.attributes[k].itemSize));
  }
  merged.addGroup(0, a.attributes.position.count, 0); merged.addGroup(a.attributes.position.count, b.attributes.position.count, 1);
  merged.translate(0, -0.29, 0);
  return merged;
}

function pineappleChunk() {
  const s = new THREE.Shape(); s.moveTo(-0.2, -0.12); s.lineTo(0.2, -0.12); s.lineTo(0.13, 0.14); s.lineTo(-0.13, 0.14); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -0.12); g.computeVertexNormals(); return g;
}

/* ---------------- scene ---------------- */
export function buildScene() {
  const M = materials();
  const scene = new THREE.Scene(); scene.name = 'FruitbaeJuiceGlass';

  const glass = new THREE.Mesh(glassGeometry(), M.glass); glass.name = 'Glass'; scene.add(glass);
  const liquid = new THREE.Mesh(liquidGeometry(), M.juice); liquid.name = 'Liquid';
  liquid.morphTargetInfluences = [0]; liquid.morphTargetDictionary = { fill: 0 }; scene.add(liquid);

  const fruits = new THREE.Group(); fruits.name = 'Fruits'; fruits.position.set(0, 6, 0); scene.add(fruits);
  const add = (name, geo, mat, x) => { const m = new THREE.Mesh(geo, mat); m.name = 'Fruit_' + name; m.position.x = x; fruits.add(m); return m; };
  const slice = (r, peel, flesh) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 48), [peel, flesh, flesh]).geometry;
  add('OrangeSlice', slice(0.42), [M.orangePeel, M.orangeFlesh, M.orangeFlesh], -4);
  add('LimeSlice', slice(0.34), [M.limePeel, M.limeFlesh, M.limeFlesh], -3);
  add('OrangeChunk', new RoundedBoxGeometry(0.24, 0.2, 0.22, 3, 0.05), M.orangeChunk, -2);
  add('WatermelonCube', new RoundedBoxGeometry(0.36, 0.36, 0.36, 3, 0.035), M.watermelon, -1);
  add('MangoCube', new RoundedBoxGeometry(0.3, 0.3, 0.3, 3, 0.05), M.mango, 0);
  add('PapayaChunk', new RoundedBoxGeometry(0.34, 0.26, 0.26, 3, 0.06), M.papaya, 1);
  add('StrawberryHalf', strawberryHalf(), [M.strawSkin, M.strawCut], 2);
  add('PineappleChunk', pineappleChunk(), M.pineapple, 3);
  add('Grape', new THREE.SphereGeometry(0.17, 32, 24).scale(1, 1.12, 1), M.grape, 4);
  add('IceCube', new RoundedBoxGeometry(0.42, 0.4, 0.42, 4, 0.07), M.ice, 5);

  const pour = new THREE.AnimationClip('Pour', 3.2, [
    new THREE.NumberKeyframeTrack('Liquid.morphTargetInfluences[fill]', [0, 0.6, 1.4, 2.4, 3.2], [0, 0.18, 0.52, 0.86, 1])
  ]);
  return { scene, animations: [pour] };
}
