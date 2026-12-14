// Exports tools/glass-model.js to a binary glTF (GLB) in the browser.
// Bundled and run by the build steps in js/README-3d.txt.
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildScene } from './glass-model.js';

window.exportGLB = () => new Promise((resolve, reject) => {
  const { scene, animations } = buildScene();
  new GLTFExporter().parse(scene, glb => {
    const blob = new Blob([glb], { type: 'model/gltf-binary' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'juice-glass.glb';
    document.body.appendChild(a); a.click();
    resolve(glb.byteLength);
  }, reject, { binary: true, animations, onlyVisible: false, maxTextureSize: 512 });
});
