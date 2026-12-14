import * as THREE from './vendor/three.js';
const canvas = document.getElementById('gl');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(pointer: coarse)').matches;
const mobile = isTouch || innerWidth < 800;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'default' });
function initializeShadowCache() {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // The light-space maps depend on the room geometry, not the viewing angle.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
}
initializeShadowCache();
canvas.addEventListener('webglcontextrestored', initializeShadowCache);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfaf4f0);
scene.fog = new THREE.Fog(0xf5ebee, 14, 31);
const camera = new THREE.PerspectiveCamera(38, 2, 0.1, 80);

export { canvas, reduced, isTouch, mobile, renderer, scene, camera };
