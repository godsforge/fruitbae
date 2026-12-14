// Renders the real 3D glass (empty, transparent background) to a PNG for the
// loading screen, plus where its inner wall lands in the image so the loader's
// juice can be clipped to it. Bundle and run like tools/export-glb.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import GLB from '../public/assets/3d/juice-glass.glb';

const W = 520, HT = 860;
const R = 1.0, H = 3.6, T = 0.075, BASE = 0.42, FILLET = 0.03, FULL = 0.88;
const RI = R - T;                                     // inner wall radius
const EMPTY_TOP = BASE + FILLET + 0.002, FULL_TOP = BASE + (H - BASE) * FULL;

window.renderLoaderGlass = async () => {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = HT;
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.03).texture;
  scene.add(new THREE.HemisphereLight('#ffffff', '#ffe2d6', 0.4));
  const key = new THREE.DirectionalLight('#ffffff', 1.7); key.position.set(3, 10, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#f4f8ff', 1.5); rim.position.set(-6, 5, -5); scene.add(rim);

  const gltf = await new GLTFLoader().parseAsync(GLB.buffer.slice(GLB.byteOffset, GLB.byteOffset + GLB.byteLength), '');
  const glass = gltf.scene.getObjectByName('Glass');
  glass.removeFromParent(); scene.add(glass);
  glass.material = new THREE.MeshPhysicalMaterial({
    color: '#000000', roughness: 0.04, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.02,
    envMapIntensity: 1.1, transparent: true, side: THREE.DoubleSide, depthWrite: false, premultipliedAlpha: true
  });
  glass.material.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `
      float fres = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6);
      vec3 spec = gl_FragColor.rgb;
      gl_FragColor.rgb = mix(spec, vec3(1.0), 0.2) + vec3(0.95, 0.98, 1.0) * fres * 0.6;
      gl_FragColor.a = clamp(0.008 + fres * 0.55 + max(dot(spec, vec3(0.33)) - 0.32, 0.0) * 1.8, 0.0, 0.92);
      gl_FragColor.rgb *= gl_FragColor.a;
      #include <dithering_fragment>`);
  };

  const camera = new THREE.PerspectiveCamera(22, W / HT, 0.1, 100);
  const target = new THREE.Vector3(0, 1.82, 0), el = 17 * Math.PI / 180, d = 11.4;
  camera.position.set(0, target.y + d * Math.sin(el), d * Math.cos(el)); camera.lookAt(target);
  camera.updateMatrixWorld();
  renderer.render(scene, camera);

  const px = v => { v.project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * HT]; };
  const ellipse = (y, r) => {
    const [lx] = px(new THREE.Vector3(-r, y, 0)), [rx] = px(new THREE.Vector3(r, y, 0));
    const [, fy] = px(new THREE.Vector3(0, y, r)), [, by] = px(new THREE.Vector3(0, y, -r));
    return { cx: +((lx + rx) / 2).toFixed(1), cy: +((fy + by) / 2).toFixed(1), rx: +((rx - lx) / 2).toFixed(1), ry: +((fy - by) / 2).toFixed(1) };
  };
  const geo = { W, H: HT, empty: ellipse(EMPTY_TOP, RI), full: ellipse(FULL_TOP, RI), rim: ellipse(H - 0.04, RI) };

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png'); a.download = 'loader-glass.png';
  document.body.appendChild(a); a.click();
  return geo;
};
