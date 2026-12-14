import * as T from '../vendor/three.js';
import { M, std, mesh, group, tube, lathe, torus, cyl, sph } from './kit.js';

// All dimensions from the centre of the chandelier. Each swag terminates on a candle cup.
const hub = group(1.5, 3.5, 2.2);
hub.name = 'lustre';
const brass = std(0xc69966, 0.27, { metalness: 0.54 });
const bead = std(0xfff4ed, 0.18, { metalness: 0.25, emissive: 0xffd79b, emissiveIntensity: 0.16 });
const prism = std(0xf1e4f4, 0.13, {
  metalness: 0.32,
  flatShading: true,
  emissive: 0xffedda,
  emissiveIntensity: 0.12,
});
const wax = std(0xfff2dd, 0.45),
  fire = std(0xffedc1, 0.25, { emissive: 0xffce80, emissiveIntensity: 1.35 });
const ring = (r, w, y, m = brass, g = hub) => (torus(r, w, m, 0, y, 0, g).rotation.x = Math.PI / 2);
const thread = (points, w, mat, parent, steps = 18) =>
  tube(points, w, mat, parent, { steps, seg: 6, shadow: false });
const pendantGeo = new T.LatheGeometry(
  [
    [0, -1],
    [0.56, -0.36],
    [0.5, 0.03],
    [0.18, 0.75],
    [0, 0.92],
  ].map((p) => new T.Vector2(...p)),
  8,
);
function pendant(parent, x, y, z, size) {
  const drop = mesh(pendantGeo, prism, x, y - size, z, parent, false);
  drop.scale.set(size, size, size);
  sph(0.013, brass, x, y, z, parent, false);
}
// A small stepped ceiling rose connects to the stem through real oval chain links.
lathe(
  [
    [0, -0.13],
    [0.052, -0.13],
    [0.086, -0.1],
    [0.099, -0.067],
    [0.18, -0.035],
    [0.215, -0.023],
    [0.224, 0],
    [0, 0.002],
  ],
  M.ivory,
  0,
  1.5,
  0,
  hub,
  48,
);
for (const [r, h] of [
  [0.218, 1.477],
  [0.118, 1.445],
  [0.061, 1.376],
])
  ring(r, 0.009, h);
for (let i = 0; i < 8; i++) {
  const link = torus(0.033, 0.006, brass, 0, 1.335 - i * 0.05, 0, hub);
  link.scale.set(0.63, 1.18, 1);
  link.rotation.y = i % 2 ? 1.25 : 0.31;
}
lathe(
  [
    [0, -0.17],
    [0.04, -0.14],
    [0.065, -0.09],
    [0.129, -0.05],
    [0.135, -0.026],
    [0.094, 0.014],
    [0.092, 0.07],
    [0.061, 0.12],
    [0.051, 0.24],
    [0.104, 0.29],
    [0.112, 0.327],
    [0.055, 0.37],
    [0.035, 0.82],
    [0.071, 0.9],
    [0.09, 0.93],
    [0.043, 0.97],
    [0, 1],
  ],
  brass,
  0,
  0,
  0,
  hub,
  40,
);
lathe(
  [
    [0, 0.32],
    [0.094, 0.34],
    [0.115, 0.41],
    [0.086, 0.48],
    [0.05, 0.6],
    [0.05, 0.66],
    [0.082, 0.73],
    [0.057, 0.82],
    [0, 0.86],
  ],
  prism,
  0,
  0,
  0,
  hub,
  16,
);
for (const [r, y] of [
  [0.138, -0.028],
  [0.111, 0.309],
  [0.065, 0.81],
  [0.091, 0.93],
])
  ring(r, 0.009, y);
pendant(hub, 0, -0.151, 0, 0.123);
for (let i = 0; i < 8; i++) {
  const arm = group(0, 0, 0, hub);
  arm.rotation.y = ((i + 0.5) * Math.PI) / 4;
  const radius = 0.615;
  thread(
    [
      [0.065, 0.088, 0],
      [0.194, -0.059, 0],
      [0.36, -0.094, 0],
      [0.523, -0.044, 0],
      [radius, 0.128, 0],
    ],
    0.016,
    brass,
    arm,
  );
  thread(
    [
      [0.18, -0.048, 0],
      [0.26, 0.129, 0],
      [0.423, 0.174, 0],
      [0.478, 0.081, 0],
      [0.414, 0.034, 0],
      [0.38, 0.074, 0],
    ],
    0.009,
    M.gold,
    arm,
    22,
  );
  const cup = group(radius, 0.128, 0, arm);
  lathe(
    [
      [0, 0],
      [0.044, 0],
      [0.035, 0.04],
      [0.094, 0.064],
      [0.094, 0.074],
      [0.047, 0.082],
      [0.03, 0.115],
      [0, 0.115],
    ],
    brass,
    0,
    0,
    0,
    cup,
    24,
  );
  ring(0.092, 0.005, 0.076, bead, cup);
  cyl(0.018, 0.02, 0.184, wax, 0, 0.2, 0, cup, 16);
  cyl(0.003, 0.003, 0.024, M.dark, 0, 0.296, 0, cup, 8);
  sph(0.021, fire, 0, 0.333, 0, cup, false).scale.set(0.89, 2.01, 0.89);
  const strand = Array.from({ length: 15 }, (_, j) => {
    const u = j / 14;
    return [0.067 + u * (radius - 0.067), 0.93 - 0.744 * u - 0.245 * 4 * u * (1 - u), 0];
  });
  thread(strand, 0.004, brass, arm);
  for (let j = 1; j < 14; j++) {
    const [x, y, z] = strand[j];
    mesh(new T.OctahedronGeometry(j % 3 === 0 ? 0.025 : 0.017), bead, x, y, z, arm, false);
  }
  // Pearl strand between two adjacent branches.
  const wave = Array.from({ length: 11 }, (_, j) => {
    const u = j / 10,
      a = (u * Math.PI) / 4;
    return [radius * Math.cos(a), 0.167 - 0.189 * 4 * u * (1 - u), radius * Math.sin(a)];
  });
  thread(wave, 0.004, M.gold, arm);
  for (let j = 1; j < 10; j++) {
    const [x, y, z] = wave[j];
    mesh(new T.OctahedronGeometry(0.016), bead, x, y, z, arm, false);
  }
  pendant(arm, wave[5][0], wave[5][1], wave[5][2], 0.084);
  pendant(arm, 0.352, -0.09, 0, 0.069);
}
const light = new T.PointLight(0xffdcaa, 0.41, 5.8, 2);
light.position.set(0, 0.31, 0);
hub.add(light);
addEventListener('maison:night', (e) => {
  light.intensity = e.detail ? 1.15 : 0.41;
  fire.emissiveIntensity = e.detail ? 3.8 : 1.35;
});
