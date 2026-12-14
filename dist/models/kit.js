import * as THREE from '../vendor/three.js';
import { scene, renderer } from '../engine.js';
const std = (color, roughness = 0.9, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
const M = {
  wall: std(0xf9f3ee, 0.93), // 建筑底色：温润暖奶白
  clay: std(0xf5ede8, 0.88), // 次要结构：低饱和暖瓷白
  marble: std(0xf8f1ec, 0.38), // 壁炉暖白大理石
  floor: std(0xf5ece7, 0.36, { metalness: 0.02 }),
  ivory: std(0xf5eadc, 0.58), // 交互主家具：法式象牙木
  cream: std(0xfaf3ea, 0.86), // 奶白瓷/织物
  rose: std(0xe3aeb9, 0.8), // 浅藕粉丝绒
  blush: std(0xf1d3d8, 0.88), // 柔雾淡粉
  mauve: std(0xd8bcc4, 0.86), // 低饱和藕荷点缀
  gold: new THREE.MeshStandardMaterial({ color: 0xd8c196, roughness: 0.4, metalness: 0.56 }), // 克制哑光香槟金
  black: std(0x1e1b21, 0.36, { metalness: 0.08 }),
  paper: std(0xfcf9f5, 0.96),
  ink: std(0xcfc4c8, 1),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xfffcfa,
    roughness: 0.06,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
  }),
  sky: new THREE.MeshBasicMaterial({ color: 0xfff8ef }),
  dark: std(0x3c3338, 0.9),
  ember: new THREE.MeshBasicMaterial({ color: 0xf7caa8 }),
  flame: new THREE.MeshBasicMaterial({ color: 0xffddb6 }),
};

const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const mkRng = (seed = 1) => {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
function tex(w, h, draw, { rep, color = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  return t;
}
function normalFromHeight(draw, S = 256, k = 2.4, rep) {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  draw(x, S);
  const src = x.getImageData(0, 0, S, S).data,
    out = x.createImageData(S, S),
    o = out.data,
    H = (i, j) => src[(((j + S) % S) * S + ((i + S) % S)) * 4] / 255;
  for (let j = 0; j < S; j++)
    for (let i = 0; i < S; i++) {
      const dx = (H(i + 1, j) - H(i - 1, j)) * k,
        dy = (H(i, j + 1) - H(i, j - 1)) * k,
        l = Math.hypot(dx, dy, 1),
        q = (j * S + i) * 4;
      o[q] = ((-dx / l) * 0.5 + 0.5) * 255;
      o[q + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      o[q + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      o[q + 3] = 255;
    }
  x.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = ANISO;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  return t;
}

/* ---------- 建模小工具 ---------- */
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  parent.add(m);
  return m;
}
const box = (w, h, d, mat, x, y, z, parent, shadow) =>
  mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, shadow);
const rbox = (w, h, d, r, mat, x, y, z, parent, shadow) => {
  // 圆角盒：挤出圆角矩形
  const s = new THREE.Shape();
  const hw = w / 2 - r,
    hh = h / 2 - r;
  s.moveTo(-hw, -h / 2);
  s.lineTo(hw, -h / 2);
  s.absarc(hw, -hh, r, -Math.PI / 2, 0, false);
  s.lineTo(w / 2, hh);
  s.absarc(hw, hh, r, 0, Math.PI / 2, false);
  s.lineTo(-hw, h / 2);
  s.absarc(-hw, hh, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w / 2, -hh);
  s.absarc(-hw, -hh, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: Math.min(r, 0.02),
    bevelSize: Math.min(r, 0.02),
    bevelSegments: 3,
  });
  g.translate(0, 0, -d / 2);
  return mesh(g, mat, x, y, z, parent, shadow);
};
const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 24, shadow) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent, shadow);
const sph = (r, mat, x, y, z, parent, shadow) =>
  mesh(new THREE.SphereGeometry(r, r < 0.025 ? 10 : 18, r < 0.025 ? 7 : 12), mat, x, y, z, parent, shadow);
const cap = (r, len, mat, x, y, z, parent, shadow) =>
  mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mat, x, y, z, parent, shadow);
const torus = (R, r, mat, x, y, z, parent, arc = Math.PI * 2, shadow) =>
  mesh(new THREE.TorusGeometry(R, r, 6, R < 0.05 ? 20 : 40, arc), mat, x, y, z, parent, shadow);
function group(x = 0, y = 0, z = 0, parent = scene) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
const V3 = (p) => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2]));
function tube(points, r, mat, parent, { seg = 6, steps = 28, closed = false, shadow = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(V3), closed, 'centripetal');
  return mesh(new THREE.TubeGeometry(curve, steps, r, seg, closed), mat, 0, 0, 0, parent, shadow);
}
function lathe(profile, mat, x, y, z, parent, seg = 32, shadow) {
  return mesh(
    new THREE.LatheGeometry(
      profile.map(([r, h]) => new THREE.Vector2(r, h)),
      seg,
    ),
    mat,
    x,
    y,
    z,
    parent,
    shadow,
  );
}
/* 线脚截面（x = 朝外的深度，y = 沿墙面的宽度） */
function ogee(w, d) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(d, 0);
  s.lineTo(d, w * 0.22);
  s.lineTo(d * 0.72, w * 0.36);
  s.lineTo(d * 0.78, w * 0.56);
  s.lineTo(d * 0.42, w * 0.74);
  s.lineTo(d * 0.3, w);
  s.lineTo(0, w);
  s.closePath();
  return s;
}
function cove(w, d) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(d * 0.3, 0);
  s.lineTo(d * 0.3, w * 0.1);
  s.quadraticCurveTo(d * 0.32, w * 0.8, d, w);
  s.lineTo(0, w);
  s.closePath();
  return s;
}
function stepped(w, d) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(d * 0.45, 0);
  s.lineTo(d * 0.45, w * 0.3);
  s.lineTo(d * 0.75, w * 0.3);
  s.lineTo(d * 0.75, w * 0.6);
  s.lineTo(d, w * 0.6);
  s.lineTo(d, w);
  s.lineTo(0, w);
  s.closePath();
  return s;
}
/* 沿 x（dir 'h'）或沿 y（dir 'v'）挤出一段线脚；截面的 x 朝 +z（墙外），y 朝 +y（h）或 +x（v） */
function strip(profile, len, dir, mat, x, y, z, parent, shadow = true) {
  const geo = new THREE.ExtrudeGeometry(profile, { depth: len, bevelEnabled: false, steps: 1 });
  geo.translate(0, 0, -len / 2);
  if (dir === 'h') geo.rotateY(-Math.PI / 2);
  else {
    geo.rotateX(-Math.PI / 2);
    geo.rotateY(-Math.PI / 2);
  }
  return mesh(geo, mat, x, y, z, parent, shadow);
}
/* 矩形线脚框：中心 (cx,cy)，外尺寸 w×h，截面宽 pw 深 pd */
function frameRect(cx, cy, w, h, pw, pd, mat, parent, z = 0, profile = ogee) {
  const g = group(cx, cy, z, parent);
  strip(profile(pw, pd), w, 'h', mat, 0, h / 2 - pw, 0, g);
  strip(profile(pw, pd), w, 'h', mat, 0, -h / 2, 0, g);
  strip(profile(pw, pd), h, 'v', mat, -w / 2, 0, 0, g);
  strip(profile(pw, pd), h, 'v', mat, w / 2 - pw, 0, 0, g);
  return g;
}
/* 洛可可贝壳饰：一簇压扁的球 + 小环 */
function shell(mat, x, y, z, parent, s = 1) {
  const g = group(x, y, z, parent);
  g.scale.setScalar(s);
  [
    [0, 0, 0.07, 0.04],
    [-0.07, -0.02, 0.045, 0.03],
    [0.07, -0.02, 0.045, 0.03],
    [-0.11, -0.06, 0.03, 0.02],
    [0.11, -0.06, 0.03, 0.02],
    [0, -0.07, 0.035, 0.025],
  ].forEach(([dx, dy, r, h]) => {
    const b = sph(r, mat, dx, dy, 0, g, false);
    b.scale.set(1, (h / r) * 1.2, 0.45);
  });
  torus(0.035, 0.008, mat, 0, -0.11, 0.005, g, Math.PI).rotation.z = Math.PI;
  return g;
}
/* 弯腿（cabriole）：S 形管 + 膝部 + 脚；朝向 (sx, sz) 象限 */
function cabriole(h, mat, footMat, parent, x, y, z, sx, sz, r = 0.028) {
  const g = group(x, y, z, parent);
  g.rotation.y = sx > 0 ? (sz > 0 ? 0 : Math.PI / 2) : sz > 0 ? -Math.PI / 2 : Math.PI;
  const k = h / 0.7;
  tube(
    [
      [0, h, 0],
      [0.01, h * 0.84, 0.01],
      [0.055, h * 0.62, 0.055],
      [0.04, h * 0.42, 0.04],
      [0.0, h * 0.2, 0.0],
      [0.028, 0.02, 0.028],
    ],
    r * k,
    mat,
    g,
    { steps: 28 },
  );
  const knee = sph(r * 1.5 * k, mat, 0.05 * k, h * 0.62, 0.05 * k, g);
  knee.scale.set(1, 1.35, 1);
  sph(r * 1.35 * k, footMat || mat, 0.03 * k, 0.025, 0.03 * k, g);
  box(0.08 * k, 0.09, 0.08 * k, mat, 0, h - 0.045, 0, g);
  return g;
}
/* 车旋腿（turned leg） */
function turnedLeg(h, mat, x, y, z, parent) {
  const p = [
    [0.028, 0],
    [0.04, 0.015],
    [0.03, 0.04],
    [0.03, 0.1],
    [0.045, 0.14],
    [0.038, 0.19],
    [0.03, 0.24],
    [0.03, 0.6],
    [0.042, 0.66],
    [0.036, 0.72],
    [0.05, 0.78],
    [0.045, 0.84],
    [0.035, 1],
  ].map(([r, t]) => [r, t * h]);
  return lathe(p, mat, x, y, z, parent, 20);
}

/* 丝带蝴蝶结（替代植物点缀） */
function ribbonBow(mat, knotMat, x, y, z, parent, s = 1) {
  const g = group(x, y, z, parent);
  g.scale.setScalar(s);
  [-1, 1].forEach((d) => {
    const loop = torus(0.032, 0.009, mat, d * 0.03, 0.01, 0, g, Math.PI * 1.65, false);
    loop.rotation.z = d * 0.35;
    loop.scale.set(1.15, 0.72, 0.7);
    tube(
      [
        [d * 0.01, 0, 0.004],
        [d * 0.032, -0.045, 0.008],
        [d * 0.048, -0.085, 0.01],
      ],
      0.006,
      mat,
      g,
      { steps: 8, shadow: false },
    );
  });
  sph(0.013, knotMat || mat, 0, 0.006, 0.006, g, false).scale.set(1, 0.85, 0.7);
  return g;
}

const SPOTS = [];
const spot = (id, fr, cn, to, g, anchor, level = 'room') => {
  SPOTS.push({ id, fr, cn, to, group: g, anchor: new THREE.Vector3(...anchor), level });
  return g;
};

export {
  M,
  SPOTS,
  V3,
  box,
  cabriole,
  cap,
  cove,
  cyl,
  frameRect,
  group,
  lathe,
  mesh,
  mkRng,
  normalFromHeight,
  ogee,
  rbox,
  ribbonBow,
  shell,
  sph,
  spot,
  std,
  stepped,
  strip,
  tex,
  torus,
  tube,
  turnedLeg,
};
