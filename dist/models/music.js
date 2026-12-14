import { build } from '../player-model.js';
import * as THREE from '../vendor/three.js';
import { scene } from '../engine.js';
import {
  std,
  M,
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
  strip,
  frameRect,
  shell,
  cabriole,
  turnedLeg,
  ribbonBow,
  SPOTS,
  spot,
} from './kit.js';
// Curled-up white kitten with a rose bow.
{
  const g = group(1.6, 0.007, 3.3);
  g.rotation.y = -0.23;
  g.name = 'mimi';
  const coat = std(0xfff8f1, 0.91),
    blush = std(0xf2babb, 0.7),
    nose = std(0xbc737d, 0.69),
    lash = std(0x593f42, 0.7);
  const oval = (p, mat, x, y, z, a, b, c) => {
    const m = mesh(new THREE.SphereGeometry(1, 22, 14), mat, x, y, z, p, false);
    m.scale.set(a, b, c);
    return m;
  };
  oval(g, coat, -0.058, 0.134, -0.02, 0.269, 0.139, 0.169);
  oval(g, coat, -0.148, 0.12, 0.044, 0.161, 0.12, 0.143);
  const head = group(0.161, 0.164, 0.093, g);
  head.rotation.z = -0.11;
  head.rotation.x = 0.095;
  oval(head, coat, 0, 0, 0, 0.153, 0.134, 0.13);
  for (const d of [-1, 1]) {
    const ear = group(d * 0.099, 0.078, -0.013, head);
    ear.rotation.z = -d * 0.34;
    const shell = new THREE.Shape();
    shell.moveTo(-0.071, 0);
    shell.quadraticCurveTo(-0.062, 0.08, -0.008, 0.119);
    shell.quadraticCurveTo(0.027, 0.139, 0.063, 0);
    shell.lineTo(-0.071, 0);
    const earGeo = new THREE.ExtrudeGeometry(shell, {
      depth: 0.033,
      bevelThickness: 0.014,
      bevelSize: 0.009,
      bevelSegments: 4,
    });
    mesh(earGeo, coat, 0, 0, -0.02, ear, false);
    const inner = mesh(earGeo, blush, 0, 0.011, 0.02, ear, false);
    inner.scale.set(0.68, 0.71, 0.61);
    oval(head, coat, d * 0.026, -0.037, 0.12, 0.038, 0.026, 0.018);
    tube(
      [
        [d * 0.031, 0.008, 0.129],
        [d * 0.062, -0.004, 0.12],
        [d * 0.091, 0.007, 0.103],
      ],
      0.004,
      lash,
      head,
      { steps: 10, seg: 6, shadow: false },
    );
    tube(
      [
        [0, -0.034, 0.14],
        [d * 0.017, -0.049, 0.14],
        [d * 0.029, -0.043, 0.14],
      ],
      0.0022,
      lash,
      head,
      { steps: 8, seg: 5, shadow: false },
    );
    oval(head, blush, d * 0.088, -0.02, 0.105, 0.022, 0.009, 0.004).rotation.y = d * 0.65;
    const paw = group(0.13 + d * 0.073, 0.046, 0.193, g);
    oval(paw, coat, 0, 0, 0, 0.062, 0.044, 0.079);
    for (let i = -1; i <= 1; i++) oval(paw, coat, i * 0.027, -0.008, 0.056, 0.021, 0.023, 0.026);
    for (let i = 0; i < 2; i++)
      tube(
        [
          [d * 0.065, -0.031 - i * 0.012, 0.123],
          [d * 0.13, -0.026 - i * 0.021, 0.145],
          [d * 0.194, -0.015 - i * 0.035, 0.123],
        ],
        0.0012,
        M.cream,
        head,
        { steps: 8, seg: 4, shadow: false },
      );
  }
  oval(head, nose, 0, -0.026, 0.139, 0.012, 0.009, 0.007);
  ribbonBow(M.rose, M.gold, 0.098, 0.112, 0.086, head, 0.76).rotation.z = -0.56;
  const tail = group(-0.264, 0.079, -0.054, g);
  tail.name = 'mimi-tail';
  tube(
    [
      [0, 0, 0],
      [-0.071, 0.017, 0.055],
      [-0.077, -0.006, 0.193],
      [-0.008, -0.031, 0.281],
      [0.108, -0.031, 0.316],
      [0.194, -0.02, 0.306],
    ],
    0.041,
    coat,
    tail,
    { steps: 26, seg: 12, shadow: false },
  );
  sph(0.041, coat, 0.194, -0.02, 0.306, tail, false);
  SPOTS.push({ id: 'cat', group: g, anchor: new THREE.Vector3(1.6, 0.465, 3.3), level: 'room', cat: true });
}
// ---- 三角钢琴（珠白 + 金边）----
{
  const g = group(5.7, 0, 1.5);
  g.name = 'grand-piano';
  g.rotation.y = -0.43;
  const lacquer = std(0xf7e9df, 0.24, { metalness: 0.09 });
  const ormolu = std(0xc79457, 0.25, { metalness: 0.54 });
  const walnut = std(0x81504a, 0.38);
  const ebony = std(0x211b27, 0.25);
  const inlay = std(0xffdcac, 0.28, { metalness: 0.36 });
  const s = new THREE.Shape();
  s.moveTo(-0.75, -0.7);
  s.lineTo(0.75, -0.7);
  s.lineTo(0.75, -0.26);
  s.bezierCurveTo(0.74, 0.28, 0.29, 0.068, 0.155, 0.53);
  s.bezierCurveTo(0.013, 1.16, -0.74, 1.12, -0.75, 0.669);
  s.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  bodyGeo.rotateX(-Math.PI / 2);
  mesh(bodyGeo, lacquer, 0, 0.56, 0, g);
  const outline = s.getPoints(16).slice(0, -1);
  function lip(parent, y, width, mat, offset = 0, scale = 1) {
    const points = outline.map((p) => new THREE.Vector3(p.x * scale + offset, y, -p.y * scale));
    const path = new THREE.CurvePath();
    points.forEach((v, i) => path.add(new THREE.LineCurve3(v, points[(i + 1) % points.length])));
    mesh(new THREE.TubeGeometry(path, 170, width, 6, true), mat, 0, 0, 0, parent, false);
  }
  lip(g, 0.577, 0.013, ormolu, 0, 1.022);
  lip(g, 0.829, 0.007, ormolu, 0, 1.029);
  lip(g, 0.873, 0.019, ormolu, 0, 1.008);
  const inside = new THREE.ShapeGeometry(s, 24);
  inside.rotateX(-Math.PI / 2);
  mesh(inside, walnut, 0, 0.883, 0, g).scale.set(0.948, 1, 0.952);
  for (let i = 0; i < 4; i++) {
    const x = -0.62 + 0.33 * i;
    const length = 1.24 - 0.18 * i;
    const bar = box(0.035, 0.03, length, ormolu, x, 0.905, 0.51 - length / 2, g, false);
    bar.rotation.y = 0.1;
  }
  const lidGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  lidGeo.rotateX(-Math.PI / 2);
  lidGeo.translate(0.75, 0, 0);
  const hinge = group(-0.75, 0.88, 0, g);
  hinge.rotation.z = 0.702;
  mesh(lidGeo, lacquer, 0, 0, 0, hinge);
  lip(hinge, 0.014, 0.012, ormolu, 0.75, 1.011);
  lip(hinge, -0.013, 0.007, ormolu, 0.75, 0.936);
  lip(hinge, -0.013, 0.004, ormolu, 0.75, 0.886);
  // Curved gilt arabesque on the inner lid.
  for (const sign of [-1, 1]) {
    tube(
      [
        [0.75, -0.016, 0.14],
        [0.75 + sign * 0.13, -0.016, 0.21],
        [0.75 + sign * 0.245, -0.016, 0.11],
        [0.75 + sign * 0.18, -0.016, 0.015],
        [0.75 + sign * 0.132, -0.016, 0.079],
      ],
      0.008,
      ormolu,
      hinge,
    );
    tube(
      [
        [0.75 + sign * 0.22, -0.016, 0.13],
        [0.75 + sign * 0.29, -0.016, 0.23],
        [0.75 + sign * 0.39, -0.016, 0.19],
        [0.75 + sign * 0.4, -0.016, 0.116],
      ],
      0.005,
      ormolu,
      hinge,
    );
  }
  const central = torus(0.088, 0.011, ormolu, 0.75, -0.016, 0.095, hinge);
  central.rotation.x = Math.PI / 2;
  central.scale.y = 1.4;
  tube(
    [
      [0.6, 0.906, 0.18],
      [0.334, 1.785, 0.18],
    ],
    0.015,
    ormolu,
    g,
    { steps: 1, seg: 10 },
  );
  for (const z of [-0.39, 0.02, 0.44])
    cyl(0.024, 0.024, 0.115, ormolu, -0.75, 0.9, z, g, 12).rotation.x = Math.PI / 2;
  [
    [-0.62, 0.55],
    [0.62, 0.55],
    [0.0, -0.8],
  ].forEach(([x, z]) => {
    turnedLeg(0.56, lacquer, x, 0, z, g);
    for (const h of [0.078, 0.396, 0.445, 0.523]) cyl(0.051, 0.05, 0.015, ormolu, x, h, z, g, 20, false);
    for (let i = 0; i < 8; i++)
      cyl(
        0.004,
        0.004,
        0.2,
        ormolu,
        x + 0.03 * Math.sin((i * Math.PI) / 4),
        0.234,
        z + 0.03 * Math.cos((i * Math.PI) / 4),
        g,
        6,
        false,
      );
    sph(0.045, M.gold, x, 0.02, z, g);
  });
  for (const sign of [-1, 1]) {
    const d = sign;
    tube(
      [
        [0.11 * d, 0.544, 0.432],
        [0.054 * d, 0.34, 0.445],
        [0.115 * d, 0.156, 0.47],
        [0.076 * d, 0.103, 0.47],
      ],
      0.02,
      ormolu,
      g,
    );
    tube(
      [
        [0.29 * d, 0.54, 0.12],
        [0.105 * d, 0.12, 0.46],
      ],
      0.012,
      ormolu,
      g,
      { steps: 1 },
    );
    rbox(0.048, 0.119, 0.255, 0.009, lacquer, 0.738 * d, 0.861, 0.774, g);
  }
  rbox(0.272, 0.054, 0.115, 0.015, lacquer, 0, 0.094, 0.47, g);
  for (const x of [-0.068, 0, 0.068]) {
    tube(
      [
        [x, 0.1, 0.5],
        [x, 0.085, 0.568],
        [x, 0.07, 0.641],
      ],
      0.011,
      ormolu,
      g,
      { steps: 6 },
    );
    sph(0.025, inlay, x, 0.072, 0.643, g).scale.set(0.84, 0.4, 1.64);
  }
  box(1.49, 0.085, 0.24, lacquer, 0, 0.843, 0.773, g);
  box(1.5, 0.012, 0.016, ormolu, 0, 0.84, 0.901, g);
  box(1.41, 0.034, 0.009, walnut, 0, 0.905, 0.684, g);
  rbox(1.41, 0.093, 0.054, 0.008, lacquer, 0, 0.96, 0.641, g);
  box(1.419, 0.006, 0.009, ormolu, 0, 0.997, 0.677, g);
  for (const d of [-1, 1])
    tube(
      [
        [0, 0.962, 0.684],
        [d * 0.105, 0.976, 0.684],
        [d * 0.151, 0.961, 0.684],
        [d * 0.19, 0.97, 0.684],
      ],
      0.003,
      ormolu,
      g,
      { steps: 12 },
    );
  sph(0.012, ormolu, 0, 0.961, 0.683, g).scale.set(1.6, 1, 0.5);
  // One draw call per key colour while keeping each lever separately addressable.
  const white = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0257, 0.012, 0.18), M.paper, 52);
  const black = new THREE.InstancedMesh(new THREE.BoxGeometry(0.015, 0.022, 0.11), ebony, 36);
  const offset = new THREE.Matrix4();
  let accidental = 0;
  for (let i = 0; i < 52; i++) {
    const x = -0.689 + i * 0.027;
    white.setMatrixAt(i, offset.makeTranslation(x, 0.9, 0.78));
    if ([0, 2, 3, 5, 6].includes(i % 7) && i < 51)
      black.setMatrixAt(accidental++, offset.makeTranslation(x + 0.0135, 0.912, 0.745));
  }
  white.name = 'ivory-keys';
  black.name = 'ebony-keys';
  g.add(white, black);
  for (let n = 0; n < 32; n++) {
    const x = -0.62 + n * 0.039;
    tube(
      [
        [x, 0.922, 0.49],
        [x, 0.922, n < 18 ? -0.59 : -0.29 + (n - 18) * 0.017],
      ],
      0.0025,
      inlay,
      g,
      { steps: 1, seg: 4, shadow: false },
    );
  }
  const stand = group(0.037, 0.942, 0.482, g);
  box(0.68, 0.04, 0.075, ormolu, 0, 0.941, 0.482, g);
  for (const x of [-0.18, 0.18]) box(0.021, 0.077, 0.026, ormolu, x, 0.973, 0.46, g);
  stand.scale.y = 0.9;
  stand.rotation.x = -0.35;
  frameRect(0, 0.22, 0.56, 0.4, 0.02, 0.012, M.gold, stand, 0);
  shell(M.gold, 0, 0.44, 0.01, stand, 0.32);
  for (const d of [-1, 1]) {
    box(0.249, 0.342, 0.014, M.cream, d * 0.127, 0.22, 0, stand, false);
    for (let row = 0; row < 3; row++)
      for (let k = 0; k < 5; k++)
        box(0.2, 0.0014, 0.002, M.ink, 0.126 * d, 0.317 - row * 0.105 + k * 0.011, 0.009, stand, false);
  }
  for (let n = 0; n < 14; n++) {
    const x = -0.186 + n * 0.028,
      y = 0.272 - 0.135 * (n % 2) + 0.032 * Math.cos(n * 4);
    sph(0.008, M.dark, x, y, 0.013, stand, false).scale.x = 1.32;
    box(0.002, 0.04, 0.002, M.dark, x + 0.008, y + 0.02, 0.012, stand, false);
  }
  const stool = group(0, 0, 1.45, g);
  rbox(0.64, 0.42, 0.11, 0.05, M.rose, 0, 0.5, 0, stool).rotation.x = Math.PI / 2;
  rbox(0.608, 0.396, 0.047, 0.022, lacquer, 0, 0.409, 0, stool).rotation.x = Math.PI / 2;
  for (const h of [0.409, 0.475]) {
    const points = [];
    for (const [x, z, a] of [
      [0.271, 0.16, 0],
      [-0.271, 0.16, 1],
      [-0.271, -0.16, 2],
      [0.271, -0.16, 3],
    ]) {
      for (let i = 0; i <= 6; i++) {
        const t = ((a + i / 6) * Math.PI) / 2;
        points.push([x + 0.056 * Math.cos(t), h, z + 0.056 * Math.sin(t)]);
      }
    }
    tube(points, 0.006, ormolu, stool, { steps: 80, closed: true });
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) sph(0.012, M.gold, -0.2 + i * 0.2, 0.574, -0.1 + j * 0.2, stool, false);
  [
    [-0.26, -0.16],
    [0.26, -0.16],
    [-0.26, 0.16],
    [0.26, 0.16],
  ].forEach(([x, z]) => cabriole(0.42, M.ivory, M.gold, stool, x, 0, z, Math.sign(x), Math.sign(z), 0.018));
  const pRug = mesh(new THREE.CircleGeometry(1.52, 48), std(0xf7f0ee, 1), 5.7, 0.004, 1.75, scene, false);
  pRug.rotation.x = -Math.PI / 2;
  pRug.receiveShadow = true;
  mesh(new THREE.RingGeometry(1.4, 1.45, 48), M.blush, 5.7, 0.005, 1.75, scene, false).rotation.x = -Math.PI / 2;
  mesh(new THREE.RingGeometry(1.34, 1.355, 48), M.gold, 5.7, 0.0055, 1.75, scene, false).rotation.x = -Math.PI / 2;
  spot('piano', 'le piano', '钢琴', { scene: 'piano' }, g, [5.7, 2.0, 1.6]);
}

// Match the instrument in the listening room. The lower plinth is a separate cabinet.
{
  const g = group(7.68, 0, 0.63);
  const cabinet = group(0, 0, 0, g);
  const rosewood = std(0xba8792, 0.35);
  for (const x of [-0.39, 0.39])
    for (const z of [-0.275, 0.275])
      cabriole(0.27, M.ivory, M.gold, cabinet, x, 0, z, Math.sign(x), Math.sign(z), 0.052);
  rbox(0.89, 0.5, 0.635, 0.014, M.ivory, 0, 0.49, 0, cabinet);
  for (const y of [0.258, 0.708, 0.764]) box(0.94, 0.016, 0.674, M.gold, 0, y, 0, cabinet);
  for (const x of [-0.21, 0.21]) {
    frameRect(x, 0.49, 0.39, 0.365, 0.018, 0.013, rosewood, cabinet, 0.337);
    sph(0.027, M.gold, x * 0.32, 0.49, 0.374, cabinet);
  }
  rbox(1.032, 0.745, 0.037, 0.02, M.marble, 0, 0.75, 0, cabinet).rotation.x = Math.PI / 2;
  const { group: phonograph } = build();
  phonograph.position.set(0.037, 0.79, 0.02);
  phonograph.scale.setScalar(0.344);
  phonograph.rotation.y = 0.176;
  g.add(phonograph);
  spot('gramo', 'le gramophone', '听歌', { route: 'music' }, g, [7.63, 2.16, 0.6], 'room', true);
}

// ---- 旅行箱（粉皮 + 金）+ 地图 ----
{
  const g = group(9.1, 0, 0.7);
  rbox(0.92, 0.42, 0.58, 0.03, M.blush, 0, 0.21, 0, g).rotation.x = 0;
  const lid = cyl(0.29, 0.29, 0.92, M.blush, 0, 0.42, 0, g, 24, true);
  lid.rotation.z = Math.PI / 2;
  lid.scale.y = 1;
  lid.scale.z = 0.85; // 圆顶盖
  box(0.92, 0.25, 0.5, M.blush, 0, 0.41, 0, g);
  [-0.3, 0.3].forEach((x) => {
    box(0.06, 0.7, 0.6, M.gold, x, 0.35, 0, g, false);
  });
  [
    [-0.46, 0.18],
    [0.46, 0.18],
    [-0.46, 0.62],
    [0.46, 0.62],
  ].forEach(([x, y]) => sph(0.035, M.gold, x, y, 0.3, g));
  box(0.12, 0.08, 0.02, M.gold, 0, 0.32, 0.3, g);
  torus(0.02, 0.005, M.gold, 0, 0.3, 0.32, g);
  box(0.05, 0.085, 0.008, M.black, -0.05, 0.25, 0.315, g).rotation.z = -0.18;
  box(0.05, 0.085, 0.008, M.rose, 0.045, 0.245, 0.318, g).rotation.z = 0.16;
  [
    [-0.15, 0.1, M.cream],
    [0.08, 0.05, M.paper],
    [0.22, 0.14, M.rose],
  ].forEach(([x, y, m]) => {
    const st = box(0.14, 0.1, 0.008, m, x, 0.18 + y, 0.3, g, false);
    st.rotation.z = (Math.random() - 0.5) * 0.3;
  });
  box(0.42, 0.012, 0.32, M.paper, -0.1, 0.72, 0.05, g).rotation.y = 0.3;
  rbox(0.22, 0.16, 0.03, 0.01, M.blush, 0.22, 0.73, -0.05, g).rotation.x = Math.PI / 2;
  const map = group(0, 2.55, -0.66, g);
  frameRect(0, 0, 1.4, 1.0, 0.03, 0.02, M.ivory, map, 0);
  box(1.3, 0.9, 0.01, M.paper, 0, 0, 0, map, false);
  for (let i = 0; i < 6; i++) {
    const c = sph(
      0.1 + Math.random() * 0.14,
      std(0xeee3e5, 1),
      -0.5 + Math.random(),
      -0.3 + Math.random() * 0.6,
      0.0,
      map,
      false,
    );
    c.scale.z = 0.05;
  }
  [
    [-0.4, 0.2],
    [-0.1, -0.1],
    [0.3, 0.15],
    [0.45, -0.25],
  ].forEach(([x, y]) => {
    cyl(0.004, 0.004, 0.02, M.gold, x, y, 0.015, map, 6);
    sph(0.012, M.rose, x, y, 0.025, map, false);
  });
  [
    [-0.4, 0.2, -0.1, -0.1],
    [-0.1, -0.1, 0.3, 0.15],
    [0.3, 0.15, 0.45, -0.25],
  ].forEach(([x0, y0, x1, y1]) => {
    const l = box(
      Math.hypot(x1 - x0, y1 - y0),
      0.004,
      0.004,
      M.rose,
      (x0 + x1) / 2,
      (y0 + y1) / 2,
      0.012,
      map,
      false,
    );
    l.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  });
  spot('trunk', 'le voyage', '旅行', { route: 'travel' }, g, [9.1, 1.05, 1.1]);
}

// ---- 小圆桌（象牙 + 金）：电话（粉）+ 信 ----
{
  const g = group(10.4, 0, 0.8);
  cyl(0.4, 0.4, 0.035, M.ivory, 0, 0.7, 0, g, 40);
  torus(0.4, 0.012, M.gold, 0, 0.72, 0, g).rotation.x = Math.PI / 2;
  lathe(
    [
      [0.04, 0],
      [0.05, 0.05],
      [0.03, 0.1],
      [0.035, 0.3],
      [0.06, 0.36],
      [0.04, 0.42],
      [0.04, 0.6],
      [0.07, 0.66],
      [0.05, 0.68],
    ],
    M.ivory,
    0,
    0,
    0,
    g,
    20,
  );
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    tube(
      [
        [0, 0.1, 0],
        [Math.cos(a) * 0.12, 0.06, Math.sin(a) * 0.12],
        [Math.cos(a) * 0.24, 0.0, Math.sin(a) * 0.24],
      ],
      0.02,
      M.ivory,
      g,
      { steps: 10 },
    );
    sph(0.025, M.gold, Math.cos(a) * 0.24, 0.02, Math.sin(a) * 0.24, g);
  }
  const ph = group(-0.1, 0.72, 0.04, g);
  rbox(0.26, 0.22, 0.11, 0.04, M.rose, 0, 0.06, 0, ph).rotation.x = Math.PI / 2;
  torus(0.06, 0.012, M.gold, 0.02, 0.13, 0.05, ph).rotation.x = Math.PI / 2;
  cyl(0.04, 0.04, 0.012, M.cream, 0.02, 0.125, 0.05, ph, 24);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    sph(0.006, M.black, 0.02 + Math.cos(a) * 0.045, 0.135, 0.05 + Math.sin(a) * 0.045, ph, false);
  }
  tube(
    [
      [-0.12, 0.17, -0.06],
      [-0.08, 0.2, -0.06],
      [0, 0.18, -0.06],
      [0.08, 0.2, -0.06],
      [0.12, 0.17, -0.06],
    ],
    0.022,
    M.rose,
    ph,
    { steps: 16 },
  );
  sph(0.032, M.rose, -0.12, 0.165, -0.06, ph);
  sph(0.032, M.rose, 0.12, 0.165, -0.06, ph);
  tube(
    [
      [0.12, 0.03, 0],
      [0.18, 0.08, 0.04],
      [0.14, 0.14, 0.02],
      [0.13, 0.16, -0.04],
    ],
    0.006,
    M.gold,
    ph,
    { steps: 16 },
  ); // 电话线
  spot('phone', 'le téléphone', '电话', { route: 'phone' }, ph, [10.3, 1.25, 1.0], 'room', true);
  const lt = group(0.2, 0.72, -0.08, g);
  lt.rotation.y = 0.4;
  for (let i = 0; i < 6; i++)
    box(
      0.22,
      0.011,
      0.15,
      i % 2 ? M.cream : M.paper,
      (Math.random() - 0.5) * 0.01,
      i * 0.012,
      (Math.random() - 0.5) * 0.01,
      lt,
    );
  box(0.24, 0.006, 0.02, M.rose, 0, 0.074, 0, lt, false);
  box(0.02, 0.006, 0.17, M.rose, 0, 0.074, 0, lt, false);
  const lb = ribbonBow(M.rose, M.gold, 0, 0.08, 0, lt, 0.45);
  lb.rotation.x = -Math.PI / 2;
  cyl(0.014, 0.014, 0.006, M.gold, 0.06, 0.078, 0.04, lt, 12);
  spot('letters', 'les lettres', '信笺', { route: 'letters' }, lt, [10.95, 0.55, 1.1], 'room', true);
}

// ---- 幕布（次要结构浅暖灰轮廓）+ 放映机（象牙 + 金）----
{
  const g = group(11.0, 0, 0);
  const scr = group(0, 0, 0, g);
  cyl(0.045, 0.045, 1.9, M.clay, 0, 3.62, 0.1, scr, 16).rotation.z = Math.PI / 2;
  [-1, 1].forEach((s) => (cyl(0.06, 0.06, 0.04, M.gold, s * 0.96, 3.62, 0.1, scr, 16).rotation.z = Math.PI / 2));
  box(1.8, 1.3, 0.01, std(0xfcf7f4, 1), 0, 2.9, 0.08, scr, false);
  box(1.8, 0.04, 0.03, M.clay, 0, 2.24, 0.08, scr);

  const pr = group(-0.3, 0, 2.2, g);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const l = cyl(0.016, 0.02, 0.74, M.ivory, Math.cos(a) * 0.14, 0.36, Math.sin(a) * 0.14, pr, 8);
    l.rotation.z = -Math.cos(a) * 0.18;
    l.rotation.x = Math.sin(a) * 0.18;
  }
  cyl(0.2, 0.2, 0.03, M.ivory, 0, 0.74, 0, pr, 24);
  torus(0.2, 0.008, M.gold, 0, 0.755, 0, pr).rotation.x = Math.PI / 2;
  rbox(0.32, 0.22, 0.22, 0.03, M.ivory, 0, 0.87, 0, pr).rotation.x = 0;
  lathe(
    [
      [0.045, 0],
      [0.05, 0.1],
      [0.06, 0.16],
    ],
    M.gold,
    0,
    0.87,
    -0.2,
    pr,
    16,
  ).rotation.x = Math.PI / 2;
  sph(0.045, M.glass, 0, 0.87, -0.3, pr, false);
  [-0.1, 0.12].forEach((x) => {
    torus(0.11, 0.012, M.gold, x, 1.1, 0.02, pr);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      box(0.2, 0.008, 0.008, M.gold, x, 1.1, 0.02, pr, false).rotation.z = a;
    }
  });
  spot('screen', 'le cinéma', '电影', { route: 'movies' }, g, [11.0, 1.95, 0.4]);
}
