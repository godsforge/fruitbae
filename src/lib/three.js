// The 3D juice viewer (Three.js) is loaded on demand in its own chunk,
// so the first paint stays quick. Shared by the hero glass and the juice dialog.
let lib = null;
export const load3D = () => lib || (lib = import('./juice3d.js').catch(e => { lib = null; throw e; }));

