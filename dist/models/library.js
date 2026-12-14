import * as THREE from '../vendor/three.js';
import { scene } from '../engine.js';
import {
  std,
  M,
  box,
  rbox,
  cyl,
  sph,
  torus,
  group,
  tube,
  lathe,
  ogee,
  stepped,
  strip,
  frameRect,
  shell,
  cabriole,
  ribbonBow,
  spot,
} from './kit.js';
{
  const g = group(-8.4, 0, 0);
  strip(ogee(0.1, 0.5), 2.2, 'h', M.marble, 0, 1.22, 0, g); // 炉台板
  box(2.1, 0.22, 0.46, M.marble, 0, 1.11, 0.23, g);
  [-1, 1].forEach((s) => {
    const jamb = group(s * 0.82, 0, 0.18, g);
    box(0.34, 1.0, 0.4, M.marble, 0, 0.5, 0, jamb);
    tube(
      [
        [0, 0.98, 0.2],
        [-s * 0.06, 0.9, 0.26],
        [-s * 0.1, 0.78, 0.26],
        [-s * 0.05, 0.68, 0.24],
        [-s * 0.09, 0.6, 0.26],
      ],
      0.035,
      M.marble,
      jamb,
      { steps: 20 },
    ); // 卷涡
    shell(M.marble, 0, 0.78, 0.21, jamb, 0.55);
  });
  shell(M.marble, 0, 1.0, 0.46, g, 0.8);
  box(1.3, 0.9, 0.3, M.dark, 0, 0.45, 0.1, g, false);
  box(1.5, 0.1, 1.0, M.marble, 0, 0.05, 0.5, g); // 炉膛 + 炉前石
  [-0.25, 0, 0.25].forEach((x, i) => {
    const l = cyl(0.035, 0.035, 0.55, M.dark, x, 0.1 + (i % 2) * 0.05, 0.12, g, 8);
    l.rotation.z = Math.PI / 2;
    l.rotation.y = 0.1 * i;
  });
  sph(0.09, M.ember, 0, 0.22, 0.14, g, false);
  sph(0.06, M.ember, -0.14, 0.18, 0.16, g, false);
  sph(0.05, M.ember, 0.13, 0.17, 0.15, g, false);
  const fl = new THREE.PointLight(0xffc49a, 0.55, 2.6, 2);
  fl.position.set(0, 0.4, 0.4);
  g.add(fl);
  [-1, 1].forEach((s) => {
    cyl(0.02, 0.02, 0.4, M.gold, s * 0.5, 0.22, 0.45, g, 8);
    sph(0.04, M.gold, s * 0.5, 0.44, 0.45, g);
  }); // 柴架
  [-0.75, 0.75].forEach((x) => {
    lathe(
      [
        [0.05, 0],
        [0.05, 0.02],
        [0.02, 0.04],
        [0.02, 0.3],
        [0.035, 0.33],
        [0.028, 0.4],
      ],
      M.gold,
      x,
      1.3,
      0.25,
      g,
      16,
    );
    cyl(0.014, 0.014, 0.18, M.paper, x, 1.78, 0.25, g, 10);
    sph(0.018, M.flame, x, 1.89, 0.25, g, false);
  });
  lathe(
    [
      [0.0, 0],
      [0.08, 0.01],
      [0.095, 0.14],
      [0.05, 0.25],
      [0.08, 0.36],
      [0.0, 0.38],
    ],
    M.cream,
    -0.09,
    1.3,
    0.22,
    g,
    20,
  );
  torus(0.052, 0.005, M.black, -0.09, 1.55, 0.22, g).rotation.x = Math.PI / 2;
  lathe(
    [
      [0.0, 0],
      [0.075, 0.01],
      [0.09, 0.11],
      [0.048, 0.2],
      [0.072, 0.29],
      [0.0, 0.31],
    ],
    M.cream,
    0.1,
    1.3,
    0.24,
    g,
    20,
  );
  ribbonBow(M.rose, M.gold, 0.1, 1.5, 0.29, g, 0.45);

  const p = group(0, 2.8, 0.04, g);
  frameRect(0, 0, 1.6, 1.25, 0.09, 0.06, M.gold, p, 0, stepped);
  shell(M.gold, 0, 0.7, 0.03, p, 0.7);
  shell(M.gold, 0, -0.7, 0.03, p, 0.5).rotation.z = Math.PI;
  box(1.42, 1.07, 0.03, M.blush, 0, 0, 0.0, p, false);
  box(1.3, 0.5, 0.01, std(0xe9c9cf, 1), 0, -0.15, 0.02, p, false);
  sph(0.12, std(0xf6e3e6, 1), 0.3, 0.18, 0.02, p, false).scale.z = 0.1;
  spot('painting', 'les scènes', '场景', { route: 'scenes' }, p, [-8.4, 3.6, 0.1]);
}

// ---- 食物柜（象牙 + 金，玻璃门）----
{
  const g = group(-6.3, 0, 0.34);
  // 柜身：两侧板 + 顶底 + 背板，前面留给玻璃门
  [-1, 1].forEach((s) => box(0.07, 2.3, 0.5, M.ivory, s * 0.54, 1.3, 0, g));
  box(1.15, 0.08, 0.52, M.ivory, 0, 2.41, 0, g);
  box(1.15, 0.1, 0.52, M.ivory, 0, 0.2, 0, g);
  box(1.02, 2.2, 0.03, M.cream, 0, 1.3, -0.235, g, false);
  for (let i = 0; i < 3; i++) box(1.0, 0.025, 0.44, M.ivory, 0, 0.66 + i * 0.6, -0.01, g);
  strip(ogee(0.12, 0.06), 1.3, 'h', M.ivory, 0, 2.45, -0.26, g);
  shell(M.gold, 0, 2.62, 0, g, 0.5);
  [
    [-0.45, -0.2],
    [0.45, -0.2],
    [-0.45, 0.2],
    [0.45, 0.2],
  ].forEach(([x, z]) => cabriole(0.18, M.ivory, M.gold, g, x, 0, z, Math.sign(x), Math.sign(z), 0.02));
  // 玻璃门 + 金棂
  box(1.0, 2.0, 0.01, M.glass, 0, 1.32, 0.27, g, false);
  box(0.02, 2.0, 0.025, M.gold, 0, 1.32, 0.27, g);
  [0, 0.66, 1.32, 1.98].forEach((yy) => box(1.0, 0.02, 0.025, M.gold, 0, 0.33 + yy, 0.27, g));
  [-0.1, 0.1].forEach((x) => torus(0.03, 0.006, M.gold, x, 1.3, 0.29, g));
  // 吃的与器皿（无植物）
  lathe(
    [
      [0.0, 0],
      [0.14, 0.01],
      [0.17, 0.06],
      [0.14, 0.11],
      [0.0, 0.13],
    ],
    std(0xf0e2d6, 1),
    -0.26,
    0.68,
    0.06,
    g,
    20,
  ).scale.z = 0.7;
  lathe(
    [
      [0.0, 0],
      [0.16, 0.02],
      [0.2, 0.08],
      [0.17, 0.1],
      [0.0, 0.1],
    ],
    M.cream,
    0.22,
    1.28,
    0.06,
    g,
    24,
  );
  [0, 1, 2, 3].forEach((i) =>
    sph(0.05, i % 2 ? M.rose : M.blush, 0.1 + (i % 2) * 0.12, 1.4, 0.02 + Math.floor(i / 2) * 0.08, g, false),
  );
  [-0.3, -0.12].forEach((x, idx) => {
    lathe(
      [
        [0.05, 0],
        [0.05, 0.2],
        [0.04, 0.22],
        [0.045, 0.26],
      ],
      M.glass,
      x,
      1.88,
      0.06,
      g,
      16,
      false,
    );
    cyl(0.05, 0.05, 0.02, M.gold, x, 2.14, 0.06, g, 16);
    if (idx) ribbonBow(M.rose, M.gold, x, 2.11, 0.11, g, 0.38);
  });
  lathe(
    [
      [0.04, 0],
      [0.045, 0.2],
      [0.02, 0.27],
      [0.02, 0.32],
    ],
    M.paper,
    0.25,
    1.88,
    0.06,
    g,
    16,
  );
  spot('pantry', 'le garde-manger', '食物', { route: 'food' }, g, [-6.3, 2.85, 0.4]);
}

// ---- 书柜（象牙 + 金，粉色书）----
const BOOKCASE = { x: -4.4, w: 1.8, h: 3.05, d: 0.46 };
{
  const { w, h, d } = BOOKCASE,
    g = group(BOOKCASE.x, 0, d / 2);
  box(0.07, h, d, M.ivory, -w / 2, h / 2, 0, g);
  box(0.07, h, d, M.ivory, w / 2, h / 2, 0, g);
  box(w, 0.07, d, M.ivory, 0, h - 0.035, 0, g);
  box(w, 0.14, d, M.ivory, 0, 0.07, 0, g);
  box(w, h, 0.03, M.cream, 0, h / 2, -d / 2 + 0.015, g, false);
  strip(ogee(0.16, 0.08), w + 0.3, 'h', M.ivory, 0, h, -d / 2, g); // 檐口
  [-1, 1].forEach((s) => {
    torus(0.14, 0.03, M.ivory, s * 0.5, h + 0.24, 0, g, Math.PI).rotation.y = 0;
  }); // 断额卷涡
  shell(M.gold, 0, h + 0.3, 0.02, g, 0.9);
  strip(stepped(0.12, 0.05), w + 0.2, 'h', M.ivory, 0, 0, -d / 2, g);
  [
    [-0.75, 0.18],
    [0.75, 0.18],
  ].forEach(([x, z]) => cabriole(0.14, M.ivory, M.gold, g, x, -0.0, z, Math.sign(x), 1, 0.018));
  box(0.025, h - 0.4, 0.01, M.gold, -w / 2 + 0.05, h / 2 + 0.05, d / 2 - 0.005, g, false);
  box(0.025, h - 0.4, 0.01, M.gold, w / 2 - 0.05, h / 2 + 0.05, d / 2 - 0.005, g, false);
  const shelves = 5,
    sy = (h - 0.25) / shelves,
    books = group(0, 0, 0, g);
  const spineMats = [M.paper, M.cream, M.rose, M.blush, M.mauve, M.paper, M.ivory];
  for (let i = 0; i < shelves; i++) {
    const y = 0.14 + i * sy;
    box(w - 0.1, 0.04, d - 0.03, M.ivory, 0, y, 0, g);
    box(w - 0.1, 0.012, 0.012, M.gold, 0, y + 0.026, d / 2 - 0.03, g, false);
    let x = -w / 2 + 0.12;
    while (x < w / 2 - 0.4) {
      const bw = 0.045 + Math.random() * 0.055,
        bh = 0.2 + Math.random() * 0.24;
      const mat = spineMats[Math.floor(Math.random() * spineMats.length)];
      const b = box(bw, bh, d - 0.16, mat, x + bw / 2, y + 0.02 + bh / 2, -0.02, books);
      if (mat === M.rose || mat === M.blush || mat === M.mauve)
        box(bw + 0.004, 0.012, d - 0.17, M.gold, x + bw / 2, y + 0.02 + bh * 0.85, -0.02, books, false);
      if (Math.random() < 0.15) {
        b.rotation.z = -0.14;
        b.position.x += 0.02;
      }
      x += bw + 0.01;
      if (Math.random() < 0.2) x += 0.09;
    }
  }
  const album = group(0.5, 0.14 + 3 * sy + 0.02, 0.02, g);
  rbox(0.44, 0.34, 0.1, 0.02, M.cream, 0, 0.05, 0, album).rotation.x = Math.PI / 2;
  box(0.46, 0.01, 0.03, M.rose, 0, 0.105, 0, album, false);
  box(0.03, 0.01, 0.36, M.rose, 0, 0.105, 0, album, false);
  torus(0.03, 0.008, M.rose, 0.0, 0.11, 0, album).rotation.x = Math.PI / 2;
  spot(
    'album',
    'l’album',
    '相册',
    { route: 'album' },
    album,
    [BOOKCASE.x + 0.5, 0.14 + 3 * sy + 0.32, 0.3],
    'bookcase',
  );
  const jar = group(0.58, 0.14 + 2 * sy + 0.02, 0, g);
  lathe(
    [
      [0.1, 0],
      [0.11, 0.02],
      [0.11, 0.28],
      [0.09, 0.3],
      [0.09, 0.34],
    ],
    M.glass,
    0,
    0,
    0,
    jar,
    24,
    false,
  );
  for (let i = 0; i < 20; i++) {
    const c = cyl(
      0.04,
      0.04,
      0.005,
      M.gold,
      (Math.random() - 0.5) * 0.09,
      0.01 + i * 0.008,
      (Math.random() - 0.5) * 0.09,
      jar,
      12,
      false,
    );
    c.rotation.x = (Math.random() - 0.5) * 0.35;
  }
  lathe(
    [
      [0.0, 0.34],
      [0.1, 0.34],
      [0.1, 0.37],
      [0.0, 0.37],
    ],
    M.gold,
    0,
    0,
    0,
    jar,
    24,
  );
  spot(
    'jar',
    'la tirelire',
    '零花钱',
    { route: 'allowance' },
    jar,
    [BOOKCASE.x + 0.58, 0.14 + 2 * sy + 0.52, 0.3],
    'bookcase',
  );
  const tin = group(-0.48, 0.14 + sy + 0.02, 0.03, g);
  lathe(
    [
      [0.0, 0],
      [0.16, 0],
      [0.165, 0.12],
      [0.0, 0.12],
    ],
    M.cream,
    0,
    0,
    0,
    tin,
    28,
  );
  lathe(
    [
      [0.0, 0.12],
      [0.17, 0.12],
      [0.17, 0.15],
      [0.0, 0.15],
    ],
    M.blush,
    0,
    0,
    0,
    tin,
    28,
  );
  torus(0.11, 0.004, M.gold, 0, 0.152, 0, tin).rotation.x = Math.PI / 2;
  const tb = ribbonBow(M.rose, M.gold, 0, 0.156, 0, tin, 0.65);
  tb.rotation.x = -Math.PI / 2;
  spot(
    'tin',
    'la mémoire',
    '记忆',
    { route: 'memory' },
    tin,
    [BOOKCASE.x - 0.48, 0.14 + sy + 0.35, 0.3],
    'bookcase',
  );
  lathe(
    [
      [0.0, 0],
      [0.08, 0.01],
      [0.1, 0.04],
      [0.06, 0.07],
      [0.0, 0.08],
    ],
    M.cream,
    -0.55,
    0.14 + 3 * sy + 0.02,
    0.03,
    g,
    20,
  ).scale.set(1.3, 0.8, 1); // 贝壳饰件
  lathe(
    [
      [0.0, 0],
      [0.07, 0.01],
      [0.09, 0.09],
      [0.05, 0.15],
      [0.07, 0.18],
      [0.0, 0.21],
    ],
    M.cream,
    -0.64,
    h + 0.07,
    0.04,
    g,
    20,
  ); // 柜顶古典盖罐
  sph(0.018, M.gold, -0.64, h + 0.29, 0.04, g);
  spot(
    'books',
    'la lecture',
    '读书',
    { route: 'reading' },
    books,
    [BOOKCASE.x - 0.12, 0.14 + 4 * sy + 0.45, 0.3],
    'bookcase',
  );
  spot('bookcase', 'la bibliothèque', '书柜', { scene: 'bookcase' }, g, [BOOKCASE.x, h + 0.7, 0.3]);
}

export { BOOKCASE };
