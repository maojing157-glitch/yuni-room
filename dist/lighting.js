import * as THREE from './vendor/three.js';
import { scene, renderer, mobile, reduced } from './engine.js';
import { M, tex } from './models/kit.js';

import { hearth, silk, windowsLit } from './models/architecture.js';
const sun = new THREE.DirectionalLight(0xfff2ec, 3.05);
sun.position.set(-3.5, 9.5, -8.5);
sun.target.position.set(3.2, 0, 3.2);
scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(mobile ? 2048 : 3072, mobile ? 2048 : 3072);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 10, bottom: -9, near: 1, far: 40 });
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 2.4;
const bounce = new THREE.HemisphereLight(0xfff9fc, 0xd4c1cc, 1.16);
scene.add(bounce);
scene.add(new THREE.AmbientLight(0xfceef2, 0.22));
const fill = new THREE.DirectionalLight(0xfff6f2, 0.62);
fill.position.set(3, 11, 9);
scene.add(fill, fill.target);
fill.castShadow = !mobile;
fill.shadow.mapSize.set(2048, 2048);
Object.assign(fill.shadow.camera, { left: -16, right: 16, top: 9, bottom: -9, near: 1, far: 40 });
fill.shadow.bias = -0.0004;
fill.shadow.normalBias = 0.03;
fill.shadow.radius = 6;
/* ---------- 浮尘 ---------- */
let dust;
if (!reduced) {
  const n = mobile ? 100 : 196,
    pos = new Float32Array(n * 3),
    spd = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = -0.6 + Math.random() * 5.6;
    pos[i * 3 + 1] = Math.random() * 4.2;
    pos[i * 3 + 2] = Math.random() * 5.2;
    spd[i] = 0.05 + Math.random() * 0.12;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const gr = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,250,240,1)');
  gr.addColorStop(0.3, 'rgba(255,250,240,.5)');
  gr.addColorStop(1, 'rgba(255,250,240,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 64, 64);
  dust = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(c),
      size: 0.035,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  dust.userData.spd = spd;
  scene.add(dust);
}

const cat = scene.getObjectByName('mimi'),
  tail = scene.getObjectByName('mimi-tail');
const sky = (n) =>
  tex(64, 512, (c) => {
    const g = c.createLinearGradient(0, 40, 0, 365);
    (n ? ['#14132f', '#433965', '#a36987', '#e9a684'] : ['#b6b4cb', '#e1d3dd', '#f6d9d7', '#fff3e3']).forEach(
      (v, i) => g.addColorStop(i / 3, v),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 512);
  });
const skies = [sky(false), sky(true)];
const halo = tex(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, v] of [
    [0, 1],
    [0.12, 0.6],
    [0.43, 0.15],
    [1, 0],
  ])
    g.addColorStop(r, 'rgba(255,174,86,' + v + ')');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
const glow = new THREE.SpriteMaterial({
  map: halo,
  depthWrite: false,
  transparent: true,
  blending: THREE.AdditiveBlending,
});
for (const [x, y, z, r] of [
  [-0.91, 1.85, 1.35, 1.4],
  [1.5, 3.86, 2.75, 1.84],
  [-8.4, 0.35, 0.55, 1.56],
  ...[-9.6, -7.2, -4.8, 4.8, 7.2, 9.6].map((x) => [x, 3.72, 0.25, 1.17]),
]) {
  const sprite = new THREE.Sprite(glow);
  sprite.position.set(x, y, z);
  sprite.scale.set(r, r, 1);
  scene.add(sprite);
}
const snowPos = Array.from(
  { length: 360 },
  () => new THREE.Vector3(-2 + Math.random() * 7, Math.random() * 5, -0.44 - Math.random() * 2),
);
const snow = new THREE.Points(
  new THREE.BufferGeometry().setFromPoints(snowPos),
  new THREE.PointsMaterial({ size: 0.026, color: 0xfffaff, transparent: true, opacity: 0.88, depthWrite: false }),
);
scene.add(snow);
const reading = new THREE.PointLight(0xffb16c, 1, 3, 2);
reading.position.set(-0.91, 1.52, 1.4);
scene.add(reading);
function mood(night) {
  M.sky.map = skies[Number(night)];
  M.sky.color.setHex(0xffffff);
  M.sky.needsUpdate = true;
  sun.intensity = night ? 0.64 : 3.15;
  sun.color.setHex(night ? 0x9baeff : 0xffe1b3);
  fill.intensity = night ? 0.24 : 0.83;
  fill.color.setHex(night ? 0xff9e88 : 0xfff3eb);
  bounce.intensity = night ? 0.53 : 1.15;
  bounce.color.setHex(night ? 0x9c91fc : 0xfff7ef);
  glow.opacity = night ? 0.76 : 0.27;
  silk.emissiveIntensity = night ? 1.5 : 0.22;
  windowsLit.emissiveIntensity = night ? 1.7 : 0.3;
  reading.intensity = night ? 1.6 : 0.26;
  renderer.toneMappingExposure = night ? 0.93 : 1.1;
}
mood(document.body.classList.contains('night'));
addEventListener('maison:night', (e) => mood(e.detail));
function animateLight(t, dt) {
  if (reduced) return;
  tail.rotation.x = -0.134 * (1 + Math.sin(1.4 * t)) * Math.pow(Math.sin(0.42 * t), 6);
  cat.scale.y = 1 + 0.032 * Math.sin(t * 2.28);
  hearth.children.forEach(
    (f, i) => (f.scale.y = 1.55 + 0.95 * Math.cos(i * 3.45) + 0.24 * Math.sin(t * 6 + i * 4)),
  );
  const p = snow.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, (snowPos[i].y + 5 - ((t * (0.13 + 0.037 * (i % 7))) % 5)) % 5);
    p.setX(i, snowPos[i].x + 0.14 * Math.sin(t * 0.7 + i));
  }
  p.needsUpdate = true;
  if (dust) {
    const a = dust.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) a.setY(i, (a.getY(i) + dust.userData.spd[i] * dt) % 4.3);
    a.needsUpdate = true;
  }
}
export { animateLight };
