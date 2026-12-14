import './chandelier.js';
import * as THREE from '../vendor/three.js';
import { scene } from '../engine.js';
import {
  std,
  M,
  tex,
  mesh,
  box,
  rbox,
  cyl,
  sph,
  cap,
  torus,
  group,
  tube,
  lathe,
  ogee,
  cove,
  stepped,
  strip,
  frameRect,
  shell,
  spot,
} from './kit.js';
const ROOM = { x0: -12, x1: 12, h: 5, depth: 9 };
const WIN = [
  { cx: 0.2, r: 1.0, b: 0.9, t: 3.5 },
  { cx: 2.8, r: 1.0, b: 0.9, t: 3.5 },
];
const DOOR = { cx: -10.6, r: 0.9, b: 0, t: 3.0 };
function archPath(P, cx, b, t, r) {
  P.moveTo(cx - r, b);
  P.lineTo(cx - r, t);
  P.absarc(cx, t, r, Math.PI, 0, true);
  P.lineTo(cx + r, b);
  P.closePath();
  return P;
}
function archPoints(cx, b, t, r, z, n = 24) {
  // 拱形轮廓上的点（给管子用）
  const pts = [
    [cx - r, b, z],
    [cx - r, t, z],
  ];
  for (let i = 1; i < n; i++) {
    const a = Math.PI - (Math.PI * i) / n;
    pts.push([cx + Math.cos(a) * r, t + Math.sin(a) * r, z]);
  }
  pts.push([cx + r, t, z], [cx + r, b, z]);
  return pts;
}

// 地板 + 暖灰拼缝 + 靠墙细香槟金压边
{
  const floor = mesh(
    new THREE.PlaneGeometry(ROOM.x1 - ROOM.x0 + 2, ROOM.depth + 2),
    M.floor,
    0,
    0,
    ROOM.depth / 2,
    scene,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  M.floor.map = tex(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#ecd7c6';
      c.fillRect(0, 0, w, h);
      for (let row = 0; row < 8; row++)
        for (let col = -1; col < 4; col++) {
          const x = 128 * col + (row % 2) * 64,
            y = row * 64;
          c.fillStyle = ['#eddacc', '#e2c9ba', '#e7cfc2', '#efddd1'][(row * 7 + col + 4) % 4];
          c.fillRect(x, y, 127, 63);
          c.strokeStyle = '#94664f14';
          c.lineWidth = 0.8;
          for (let i = 0; i < 9; i++) {
            c.beginPath();
            c.moveTo(x, y + 6 * i);
            c.bezierCurveTo(x + 36, y + 6 * i + 8, x + 70, y + 6 * i - 5, x + 128, y + 6 * i);
            c.stroke();
          }
        }
    },
    { rep: [9, 4] },
  );
  M.floor.map.rotation = 0.7854;
  box(ROOM.x1 - ROOM.x0, 0.003, 0.022, M.gold, 0, 0.0015, 0.58, scene, false);
}
// 背墙（带窗洞和门洞）、端墙、天花
{
  const shape = new THREE.Shape();
  shape.moveTo(ROOM.x0, 0);
  shape.lineTo(ROOM.x1, 0);
  shape.lineTo(ROOM.x1, ROOM.h);
  shape.lineTo(ROOM.x0, ROOM.h);
  shape.closePath();
  WIN.forEach((w) => shape.holes.push(archPath(new THREE.Path(), w.cx, w.b, w.t, w.r)));
  shape.holes.push(archPath(new THREE.Path(), DOOR.cx, DOOR.b, DOOR.t, DOOR.r));
  mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false }), M.wall, 0, 0, -0.3, scene);
  box(0.3, ROOM.h, ROOM.depth + 2, M.wall, ROOM.x0 - 0.15, ROOM.h / 2, ROOM.depth / 2 - 1);
  box(0.3, ROOM.h, ROOM.depth + 2, M.wall, ROOM.x1 + 0.15, ROOM.h / 2, ROOM.depth / 2 - 1);
  const ceil = mesh(
    new THREE.PlaneGeometry(ROOM.x1 - ROOM.x0 + 2, ROOM.depth + 2),
    M.wall,
    0,
    ROOM.h,
    ROOM.depth / 2 - 1,
    scene,
    false,
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.receiveShadow = true;
}
// 檐口（凹弧 + 细香槟金压线）、腰线、踢脚线；腰线和踢脚线在窗/门处断开
{
  const mg = group(0, 0, 0, scene);
  strip(cove(0.34, 0.3), ROOM.x1 - ROOM.x0, 'h', M.wall, 0, ROOM.h - 0.34, 0, mg);
  strip(ogee(0.06, 0.04), ROOM.x1 - ROOM.x0, 'h', M.wall, 0, ROOM.h - 0.42, 0, mg);
  box(ROOM.x1 - ROOM.x0, 0.012, 0.016, M.gold, 0, ROOM.h - 0.425, 0.032, scene, false);
  const spans = (skips) => {
    let segs = [[ROOM.x0, ROOM.x1]];
    skips.forEach(([a, b]) => {
      segs = segs.flatMap(([s, e]) =>
        b <= s || a >= e
          ? [[s, e]]
          : [
              [s, Math.max(s, a)],
              [Math.min(e, b), e],
            ].filter(([p, q]) => q - p > 0.01),
      );
    });
    return segs;
  };
  const winSkips = WIN.map((w) => [w.cx - w.r - 0.22, w.cx + w.r + 0.22]);
  const doorSkip = [[DOOR.cx - DOOR.r - 0.14, DOOR.cx + DOOR.r + 0.14]];
  spans([...winSkips, ...doorSkip]).forEach(([s, e]) =>
    strip(ogee(0.09, 0.05), e - s, 'h', M.wall, (s + e) / 2, 0.98, 0, mg),
  );
  spans(doorSkip).forEach(([s, e]) => strip(stepped(0.17, 0.035), e - s, 'h', M.wall, (s + e) / 2, 0, 0, mg));
}
// 护墙板：上板洛可可双框 + 拱冠细金线 + 贝壳雕饰，腰线下矮板；壁柱；壁灯
{
  const bg = group(0, 0, 0, scene);
  const skip = (x) => WIN.some((w) => Math.abs(x - w.cx) < 1.75) || Math.abs(x - DOOR.cx) < 1.55;
  for (let x = ROOM.x0 + 1.2; x < ROOM.x1; x += 2.4) {
    if (skip(x)) continue;
    frameRect(x, 2.9, 1.6, 2.9, 0.055, 0.035, M.wall, bg, 0);
    frameRect(x, 2.86, 1.28, 2.48, 0.026, 0.018, M.clay, bg, 0.005);
    frameRect(x, 2.86, 1.16, 2.36, 0.009, 0.006, M.gold, scene, 0.012);
    torus(0.32, 0.008, M.gold, x, 3.92, 0.018, scene, Math.PI, false);
    shell(M.gold, x, 4.22, 0.032, scene, 0.78);
    shell(M.clay, x, 1.6, 0.028, bg, 0.58).rotation.z = Math.PI;
    frameRect(x, 0.56, 1.6, 0.66, 0.045, 0.03, M.wall, bg, 0);
    frameRect(x, 0.56, 1.34, 0.44, 0.008, 0.005, M.gold, scene, 0.008);
  }
  // 壁灯：挂在壁柱上，避开画和地图
  [-9.6, -7.2, -4.8, 4.8, 7.2, 9.6].forEach((x) => {
    {
      const s = group(x, 3.45, 0.1);
      const back = sph(0.05, M.gold, 0, 0, 0, s);
      back.scale.set(1, 1.6, 0.5);
      [-1, 1].forEach((d) => {
        tube(
          [
            [0, 0, 0.02],
            [d * 0.07, -0.03, 0.07],
            [d * 0.13, 0.04, 0.09],
            [d * 0.14, 0.12, 0.09],
          ],
          0.008,
          M.gold,
          s,
          { steps: 16 },
        );
        cyl(0.03, 0.02, 0.02, M.gold, d * 0.14, 0.13, 0.09, s, 12);
        cyl(0.013, 0.013, 0.14, M.paper, d * 0.14, 0.21, 0.09, s, 10);
        sph(0.016, M.flame, d * 0.14, 0.3, 0.09, s, false);
      });
    }
  });
  for (let x = ROOM.x0 + 2.4; x < ROOM.x1; x += 2.4) {
    if (WIN.some((w) => Math.abs(x - w.cx) < 1.45) || Math.abs(x - DOOR.cx) < 1.25) continue;
    box(0.2, ROOM.h - 0.9, 0.07, M.wall, x, (ROOM.h - 0.9) / 2 + 0.17, 0.035, bg);
    strip(stepped(0.1, 0.06), 0.34, 'h', M.wall, x, ROOM.h - 0.55, 0, bg);
    strip(stepped(0.08, 0.05), 0.32, 'h', M.wall, x, 0.17, 0, bg);
    frameRect(x, 2.6, 0.12, 3.2, 0.02, 0.01, M.clay, bg, 0.07);
  }
}
// 窗：拱形窗套、窗棂、玻璃、窗台、窗帘、阳台栏杆、窗外
WIN.forEach((w) => {
  const g = group(w.cx, 0, 0);
  tube(archPoints(0, w.b - 0.05, w.t, w.r + 0.07, 0.03), 0.05, M.wall, g, { steps: 38 }); // 外圈窗套
  tube(archPoints(0, w.b - 0.05, w.t, w.r + 0.13, 0.015), 0.025, M.wall, g, { steps: 38 }); // 第二圈细线
  const key = box(0.16, 0.26, 0.08, M.wall, 0, w.t + w.r + 0.06, 0.04, g);
  key.rotation.z = 0; // 拱心石
  shell(M.gold, 0, w.t + w.r + 0.24, 0.04, g, 0.68);
  const bar = 0.042,
    D = 0.07,
    gi = group(0, 0, -0.15, g);
  [-w.r + 0.02, -w.r / 3, w.r / 3, w.r - 0.02].forEach((dx) =>
    box(bar, w.t - w.b, D + 0.006, M.wall, dx, (w.t + w.b) / 2, 0, gi),
  );
  for (let i = 0; i <= 4; i++) box(w.r * 2, bar, D, M.wall, 0, w.b + ((w.t - w.b) * i) / 4, 0, gi);
  [Math.PI / 6, Math.PI / 3, Math.PI / 2, (2 * Math.PI) / 3, (5 * Math.PI) / 6].forEach((a) => {
    const m = box(bar, w.r, D + 0.009, M.wall, (Math.cos(a) * w.r) / 2, w.t + (Math.sin(a) * w.r) / 2, 0, gi);
    m.rotation.z = a - Math.PI / 2;
  });
  sph(0.073, M.gold, 0, w.t, 0.041, gi).scale.z = 0.38;
  torus(w.r, 0.03, M.wall, 0, w.t, 0, gi, Math.PI);

  const gs = new THREE.Shape();
  archPath(gs, 0, w.b, w.t, w.r);
  mesh(new THREE.ShapeGeometry(gs, 24), M.glass, 0, 0, -0.02, gi, false);
  strip(ogee(0.07, 0.3), w.r * 2 + 0.5, 'h', M.wall, 0, w.b - 0.07, 0, g); // 窗台
  // 窗帘：几道竖褶 + 束带 + 下摆
  [-1, 1].forEach((s) => {
    // 窗帘：一片带波浪截面的布，上宽、腰部束起、下摆散开（用挤出 + 顶点缩放做）
    const cx = s * (w.r + 0.4),
      cg = group(cx, 0, 0.3, g);
    const prof = new THREE.Shape();
    const n = 7,
      pw = 0.3;
    prof.moveTo(-pw / 2, 0);
    for (let i = 0; i <= n; i++) {
      const x = -pw / 2 + (pw * i) / n;
      prof.lineTo(x, i % 2 ? 0.07 : 0);
    }
    for (let i = n; i >= 0; i--) {
      const x = -pw / 2 + (pw * i) / n;
      prof.lineTo(x, i % 2 ? 0.1 : 0.035);
    }
    prof.closePath();
    const geo = new THREE.ExtrudeGeometry(prof, { depth: 4.45, bevelEnabled: false, steps: 24 });
    geo.rotateX(-Math.PI / 2); // 挤出方向改为 +y
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // 腰部收、下摆放：随高度缩放 x
      const y = p.getY(i),
        k =
          y < 2.05 ? 0.55 + 0.75 * Math.pow((2.05 - y) / 2.05, 1.6) : 0.55 + 0.6 * Math.pow((y - 2.05) / 2.4, 0.9);
      p.setX(i, p.getX(i) * k);
    }
    geo.computeVertexNormals();
    const drape = mesh(geo, M.rose, 0, 0.02, 0, cg);
    drape.material = M.rose.clone();
    drape.material.side = THREE.DoubleSide;
    torus(0.1, 0.016, M.gold, 0, 2.05, 0.05, cg);
    cyl(0.012, 0.03, 0.14, M.gold, 0.0, 1.9, 0.1, cg, 10); // 束带 + 流苏
    const head = cg.position.x > 0 ? 0.012 : -0.012;
    for (let i = 0; i < 4; i++)
      torus(0.049, 0.009, M.gold, head + (i - 1.5) * 0.081, 4.588, 0.024, cg).rotation.y = Math.PI / 2;
    for (const d of [-1, 1]) {
      const trim = [];
      for (let i = 0; i <= 24; i++) {
        const y = (i * 4.45) / 24,
          k = y < 2.05 ? 0.55 + 0.75 * ((2.05 - y) / 2.05) ** 1.6 : 0.55 + 0.6 * ((y - 2.05) / 2.4) ** 0.9;
        trim.push([d * 0.149 * k, y + 0.023, 0.011]);
      }
      tube(trim, 0.008, M.gold, cg, { steps: 32, shadow: false });
    }
    for (const d of [-1, 1]) {
      const tassel = group(0.045 * d, 1.8 + 0.047 * d, 0.107, cg);
      tube(
        [
          [0, 0.215, 0],
          [0.012 * d, 0.091, 0],
          [0.02 * d, 0, 0.012],
        ],
        0.006,
        M.gold,
        tassel,
        { steps: 9 },
      );
      sph(0.022, M.gold, 0.02 * d, 0, 0.012, tassel, false);
      cyl(0.013, 0.037, 0.122, M.gold, 0.02 * d, -0.081, 0.012, tassel, 12, false);
    }
  });
  cyl(0.028, 0.028, w.r * 2 + 1.3, M.gold, 0, 4.62, 0.32, g, 10).rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => sph(0.05, M.gold, s * (w.r + 0.65), 4.62, 0.32, g));
  // Gathered satin with a piped scallop and a line of small brass curtain rings.
  const satin = std(0xe9aebb, 0.72, { side: THREE.DoubleSide });
  const positions = [],
    indices = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80,
      bow = Math.sin(t * Math.PI),
      pleat = Math.sin(20 * Math.PI * t);
    for (let j = 0; j <= 10; j++) {
      const u = j / 10;
      positions.push(
        (t - 0.5) * 2.63,
        4.63 - 0.125 * u - 0.206 * bow * (0.26 + 0.74 * u) + 0.013 * pleat * u,
        0.368 + 0.043 * pleat + 0.063 * Math.sin(Math.PI * u) + 0.064 * bow,
      );
      const a = i * 11 + j;
      if (i * j) indices.push(a - 12, a - 1, a, a - 12, a, a - 11);
    }
  }
  const silkGeo = new THREE.BufferGeometry();
  silkGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  silkGeo.setIndex(indices);
  silkGeo.computeVertexNormals();
  mesh(silkGeo, satin, 0, 0, 0, g);
  for (const j of [8, 10]) {
    const trim = Array.from({ length: 81 }, (_, i) => {
      const k = (i * 11 + j) * 3;
      return [positions[k], positions[k + 1], positions[k + 2] + 0.006];
    });
    tube(trim, j === 10 ? 0.011 : 0.005, j === 10 ? M.gold : M.cream, g, { steps: 108, shadow: false });
  }
  for (let i = 0; i <= 10; i++) {
    torus(0.047, 0.008, M.gold, (i - 5) * 0.258, 4.623, 0.326, g).rotation.y = Math.PI / 2;
  }
  // 阳台栏杆（窗外）
  const rail = group(0, 0, -0.55, g);
  cyl(0.018, 0.018, w.r * 2 + 0.2, M.gold, 0, 1.8, 0, rail, 8).rotation.z = Math.PI / 2;
  cyl(0.014, 0.014, w.r * 2 + 0.2, M.gold, 0, 1.0, 0, rail, 8).rotation.z = Math.PI / 2;
  for (let i = -4; i <= 4; i++) {
    cyl(0.01, 0.01, 0.9, M.gold, i * 0.24, 1.4, 0, rail, 6);
    if (i % 2) torus(0.06, 0.006, M.gold, i * 0.24 + 0.12, 1.4, 0, rail);
  }
});
// Window vista built at three depths so the roofline shifts as the camera moves.
const vista = group(),
  windowsLit = std(0xffe4bc, 0.6, { emissive: 0xffaf60, emissiveIntensity: 0.35 });
const slate = std(0x827690, 0.8),
  roseStone = std(0xdaa99d),
  chalk = std(0xfff5f2);
const lead = std(0x645968, 0.45, { metalness: 0.26 });
const dormer = std(0xbcb2bb, 0.74);
for (let i = -5; i <= 5; i++) {
  const h = 1.52 + 0.32 * Math.cos(i * 4.25),
    row = group(1.5 + i * 1.42, h, -3.1 - 0.43 * (i % 2), vista);
  box(1.42, 2, 0.83, roseStone, 0, -1, 0, row, false);
  const roof = cyl(0.58, 1.04, 0.44, slate, 0, 0.22, 0, row, 4, false);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.68;
  box(1.49, 0.052, 1.03, chalk, 0, 0, 0, row, false);
  box(0.86, 0.038, 0.6, chalk, 0, 0.45, 0, row, false);
  box(0.13, 0.46, 0.14, roseStone, 0.37, 0.46, 0, row, false);
  box(0.16, 0.05, 0.17, chalk, 0.37, 0.7, 0, row, false);
  if (Math.abs(i) <= 3) {
    // Zinc dormers with snowy caps, lintels, iron balconies and divided lights.
    for (const dx of [-0.34, 0.18]) {
      const dorm = group(dx, 0.154, 0.327, row);
      box(0.198, 0.259, 0.196, dormer, 0, 0.01, 0, dorm, false);
      box(0.143, 0.175, 0.01, lead, 0, 0.013, 0.103, dorm, false);
      box(0.114, 0.148, 0.012, windowsLit, 0, 0.012, 0.113, dorm, false);
      box(0.012, 0.15, 0.008, lead, 0, 0.012, 0.122, dorm, false);
      for (const sign of [-1, 1]) {
        const cap = box(0.169, 0.031, 0.277, chalk, 0.071 * sign, 0.177, 0, dorm, false);
        cap.rotation.z = -0.49 * sign;
      }
      box(0.226, 0.026, 0.046, chalk, 0, -0.087, 0.114, dorm, false);
    }
    for (const x of [-0.626, 0.626]) {
      box(0.076, 1.08, 0.048, dormer, x, -0.549, 0.412, row, false);
      box(0.115, 0.084, 0.07, chalk, x, -0.105, 0.43, row, false);
    }
    box(1.43, 0.046, 0.089, dormer, 0, -0.074, 0.428, row, false);
    box(1.43, 0.041, 0.179, chalk, 0, -0.58, 0.464, row, false);
    box(1.39, 0.016, 0.018, lead, 0, -0.404, 0.531, row, false);
    for (let k = -9; k <= 9; k++) box(0.009, 0.16, 0.008, lead, k * 0.072, -0.484, 0.53, row, false);
  }
  for (let j = -1; j <= 1; j++) {
    box(0.21, 0.33, 0.02, slate, j * 0.4, -0.32, 0.422, row, false);
    box(0.155, 0.255, 0.02, windowsLit, j * 0.4, -0.32, 0.442, row, false);
    box(0.25, 0.032, 0.07, chalk, j * 0.4, -0.5, 0.452, row, false);
    box(0.012, 0.267, 0.012, lead, j * 0.4, -0.32, 0.456, row, false);
    box(0.159, 0.012, 0.012, lead, j * 0.4, -0.282, 0.456, row, false);
    box(0.25, 0.036, 0.074, chalk, j * 0.4, -0.149, 0.44, row, false);
  }
}
const skyPlane = mesh(new THREE.PlaneGeometry(44, 14), M.sky, 1.5, 3, -7, scene, false);
M.sky.fog = false;
M.sky.toneMapped = false;
// Scalloped, double-welted sitting-room carpet.
const matGroup = group(-2.3, 0.009, 2.08);
const carpet = std(0xe7bac3, 0.98),
  trim = std(0xffe6c5, 0.74);
const disk = mesh(new THREE.CircleGeometry(1, 96), carpet, 0, 0, 0, matGroup, false);
disk.scale.set(1.97, 1.55, 1);
disk.rotation.x = -Math.PI / 2;
disk.receiveShadow = true;
for (const [r, w, m] of [
  [0.992, 0.024, trim],
  [0.942, 0.013, M.cream],
  [0.915, 0.032, M.rose],
  [0.823, 0.009, trim],
  [0.72, 0.01, M.cream],
]) {
  const band = mesh(new THREE.RingGeometry(r - w, r, 96), m, 0, 0.001, 0, matGroup, false);
  band.scale.set(1.97, 1.55, 1);
  band.rotation.x = -Math.PI / 2;
  band.receiveShadow = true;
}
for (let n = 0; n < 2; n++) {
  const path = Array.from({ length: 240 }, (_, i) => {
    const a = (i * Math.PI) / 120,
      r = 0.858 + 0.032 * Math.cos(28 * a + n * Math.PI);
    return [1.97 * r * Math.cos(a), 0.004, 1.55 * r * Math.sin(a)];
  });
  tube(path, 0.006, trim, matGroup, { steps: 280, seg: 4, closed: true, shadow: false });
}
// A pleated brass reading lamp next to the chaise.
const lamp = group(-0.91, 0, 1.02);
lathe(
  [
    [0, 0],
    [0.24, 0.018],
    [0.208, 0.042],
    [0.09, 0.07],
    [0.034, 0.13],
    [0.019, 0.32],
    [0.017, 1.5],
    [0.06, 1.55],
    [0.02, 1.67],
  ],
  M.gold,
  0,
  0,
  0,
  lamp,
  28,
);
const silk = std(0xffdfcc, 0.85, { side: THREE.DoubleSide, emissive: 0xffba78, emissiveIntensity: 0.32 });
const shade = new THREE.CylinderGeometry(0.191, 0.327, 0.425, 72, 1, true),
  pos = shade.attributes.position;
for (let i = 0; i < pos.count; i++) {
  const k = (i % 73) % 2 ? 1 : 0.934;
  pos.setX(i, pos.getX(i) * k);
  pos.setZ(i, pos.getZ(i) * k);
}
shade.computeVertexNormals();
mesh(shade, silk, 0, 1.84, 0, lamp, false);
for (const [r, y] of [
  [0.32, 1.63],
  [0.19, 2.05],
])
  torus(r, 0.008, M.gold, 0, y, 0, lamp).rotation.x = Math.PI / 2;
sph(0.038, M.gold, 0, 2.08, 0, lamp);
const hearth = group(-8.4, 0.135, 0.387);
hearth.name = 'hearth';
const firelight = std(0xffaf54, 0.8, { emissive: 0xff6b19, emissiveIntensity: 2 });
for (let i = 0; i < 11; i++) {
  const flame = sph(0.062, firelight, (i - 5) * 0.078, 0.076, 0.035 * Math.cos(i), hearth, false);
  flame.rotation.z = 0.24 * Math.sin(i);
  flame.scale.y = 1.5 + 1.2 * Math.cos(i * 3.45);
}
// 门：拱形门套 + 两扇微开的玻璃门 + 门后的卧室
{
  const g = group(DOOR.cx, 0, 0);
  tube(archPoints(0, 0, DOOR.t, DOOR.r + 0.08, 0.03), 0.055, M.wall, g, { steps: 38 });
  tube(archPoints(0, 0, DOOR.t, DOOR.r + 0.15, 0.015), 0.022, M.wall, g, { steps: 38 });
  shell(M.gold, 0, DOOR.t + DOOR.r + 0.22, 0.04, g, 0.68);
  [-1, 1].forEach((s) => {
    const wing = group(s * DOOR.r, 0, -0.12, g);
    wing.rotation.y = s * 0.42;
    const lw = DOOR.r - 0.01;
    box(0.05, DOOR.t - 0.03, 0.05, M.wall, -s * 0.025, (DOOR.t - 0.03) / 2, 0, wing);
    box(0.05, DOOR.t - 0.03, 0.05, M.wall, -s * (lw - 0.025), (DOOR.t - 0.03) / 2, 0, wing);
    [0, 1.0, 2.0, 2.95].forEach((yy) => box(lw, 0.05, 0.05, M.wall, (-s * lw) / 2, yy + 0.02, 0, wing));
    box(lw - 0.1, 0.85, 0.03, M.clay, (-s * lw) / 2, 0.47, 0, wing);
    for (let i = 0; i < 2; i++) {
      box(lw - 0.1, 0.93, 0.02, M.glass, (-s * lw) / 2, 1.5 + i, 0, wing, false);
      box(0.03, 0.93, 0.03, M.wall, (-s * lw) / 2, 1.5 + i, 0, wing);
    }
    tube(
      [
        [-s * (lw - 0.1), 1.1, 0.03],
        [-s * (lw - 0.1), 1.1, 0.08],
        [-s * (lw - 0.18), 1.1, 0.09],
      ],
      0.012,
      M.gold,
      wing,
      { steps: 10 },
    );
  });
  mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: 0xfbf4f2 }), 0, 2.5, -2.4, g, false);
  const bed = group(0.2, 0, -1.5, g);
  rbox(1.7, 2.1, 0.45, 0.06, M.clay, 0, 0.3, 0, bed, false).rotation.x = Math.PI / 2;
  rbox(1.6, 2.0, 0.32, 0.1, M.blush, 0, 0.62, 0, bed, false).rotation.x = Math.PI / 2;
  rbox(1.7, 1.1, 0.12, 0.3, M.clay, 0, 1.0, -1.0, bed, false);
  [-0.38, 0.38].forEach((x, idx) => {
    const p = cap(0.14, 0.28, idx ? M.blush : M.cream, x, 0.86, -0.75, bed, false);
    p.rotation.z = Math.PI / 2;
    torus(0.135, 0.008, idx ? M.rose : M.black, x, 0.86, -0.75, bed, Math.PI * 2, false).rotation.y = Math.PI / 2;
  });
  lathe(
    [
      [0.2, 0],
      [0.22, 0.03],
      [0.06, 0.06],
      [0.06, 0.6],
      [0.24, 0.64],
      [0.24, 0.68],
    ],
    M.clay,
    -1.15,
    0,
    -0.7,
    bed,
    20,
    false,
  );
  lathe(
    [
      [0.02, 0],
      [0.02, 0.25],
      [0.16, 0.3],
      [0.16, 0.45],
    ],
    M.cream,
    -1.15,
    0.68,
    -0.7,
    bed,
    20,
    false,
  );

  const pl = new THREE.PointLight(0xffeedd, 0.62, 4.2, 2);
  pl.position.set(-1.1, 1.0, -0.7);
  bed.add(pl);
}

/* ---------- 窗与门的拾取面 ---------- */
{
  const w = WIN[0];
  const s = new THREE.Shape();
  archPath(s, 0, w.b, w.t, w.r);
  const pick = mesh(
    new THREE.ShapeGeometry(s, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    w.cx,
    0,
    -0.05,
    scene,
    false,
  );
  spot('window', 'la fenêtre', '窗影', { route: 'window-shadow' }, pick, [w.cx - 0.2, 3.68, 0.3]);
  const ds = new THREE.Shape();
  archPath(ds, 0, DOOR.b, DOOR.t, DOOR.r);
  const dpick = mesh(
    new THREE.ShapeGeometry(ds, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    DOOR.cx,
    0,
    0.02,
    scene,
    false,
  );
  spot('door', 'les rêves', '梦境', { route: 'dreams' }, dpick, [DOOR.cx, 4.3, 0.2]);
}

export { ROOM, WIN, hearth, silk, windowsLit };
