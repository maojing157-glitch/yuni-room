import * as T from './vendor/three.js';
export function build() {
  const group = new T.Group();
  const paint = (color, metalness = 0.12, roughness = 0.4) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const ivory = paint(0xfff4ef),
    rose = paint(0xe0afba),
    brass = paint(0xbd9581, 0.58, 0.25),
    ink = paint(0x443943, 0.28),
    ribbon = paint(0xc599a8),
    dark = paint(0x594653),
    shell = paint(0xf6dbe1);
  function add(geo, mat, x, y, z, parent = group) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function box(w, h, d, y, mat, x = 0, z = 0) {
    const s = new T.Shape(),
      a = w / 2,
      b = h / 2,
      r = Math.min(0.058, b * 0.9);
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, -b + r);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, -b + r);
    s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelSize: 0.009, bevelThickness: 0.012, bevelSegments: 3 });
    g.center();
    return add(g, mat, x, y, z);
  }
  const coin = (x, y, z, r, h, mat, parent) => add(new T.CylinderGeometry(r, r, h, 80), mat, x, y, z, parent);
  const bead = (x, y, z, r, mat, parent) => add(new T.SphereGeometry(r, 24, 16), mat, x, y, z, parent);
  const wire = (points, r, mat = brass, parent) =>
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))), 48, r, 10),
      mat,
      0,
      0,
      0,
      parent,
    );
  for (const x of [-0.72, 0.72]) for (const z of [-0.52, 0.52]) bead(x, 0.12, z, 0.114, brass);
  for (const [w, h, d, y, m] of [
    [1.8, 0.1, 1.45, 0.21, ivory],
    [1.78, 0.026, 1.44, 0.28, brass],
    [1.72, 0.44, 1.38, 0.5, shell],
    [1.78, 0.04, 1.42, 0.732, brass],
    [1.86, 0.09, 1.5, 0.809, ivory],
    [1.78, 0.028, 1.44, 0.87, ribbon],
  ])
    box(w, h, d, y, m);
  for (const x of [-0.79, 0.79])
    for (const z of [-0.643, 0.643]) {
      coin(x, 0.5, z, 0.079, 0.42, ivory);
      for (const y of [0.34, 0.66]) coin(x, y, z, 0.084, 0.035, brass);
    }
  box(1.26, 0.31, 0.018, 0.5, brass, 0, 0.69);
  box(1.23, 0.275, 0.025, 0.5, ivory, 0, 0.704);
  for (let i = -8; i <= 8; i++) box(0.023, 0.12 + 0.06 * Math.cos(i), 0.018, 0.5, dark, i * 0.062, 0.723);
  bead(0, 0.5, 0.742, 0.109, brass).scale.z = 0.38;
  bead(0, 0.5, 0.766, 0.085, rose).scale.z = 0.37;
  wire(
    [
      [0.85, 0.53, 0.23],
      [1.18, 0.53, 0.23],
      [1.22, 0.33, 0.23],
      [1.44, 0.33, 0.23],
    ],
    0.026,
  );
  bead(1.445, 0.33, 0.23, 0.065, ink).scale.x = 1.38;
  const record = new T.Group();
  group.add(record);
  record.position.set(-0.065, 0.932, 0.06);
  coin(0, 0, 0, 0.6, 0.065, ink, record);
  for (let i = 0; i < 10; i++)
    add(new T.TorusGeometry(0.26 + i * 0.033, 0.003, 6, 84), dark, 0, 0.034, 0, record).rotation.x = Math.PI / 2;
  coin(0, 0.036, 0, 0.204, 0.012, rose, record);
  coin(0, 0.056, 0, 0.032, 0.046, brass, record);
  bead(0.105, 0.044, 0, 0.028, ivory, record);
  coin(0.696, 0.98, -0.34, 0.091, 0.21, brass);
  wire(
    [
      [0.69, 1.05, -0.34],
      [0.69, 1.18, -0.21],
      [0.42, 1.129, 0.15],
      [0.38, 1.045, 0.19],
    ],
    0.026,
    brass,
  );
  bead(0.38, 1.044, 0.19, 0.066, ink);
  const origin = [-0.64, 1.58, -0.42];
  coin(-0.67, 0.948, -0.55, 0.146, 0.128, brass);
  wire([[-0.67, 0.968, -0.55], [-0.67, 1.12, -0.62], [-0.55, 1.38, -0.68], origin], 0.083);
  const horn = new T.Group();
  group.add(horn);
  horn.position.set(...origin);
  horn.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-0.54, 0.79, 0.36).normalize());
  const point = (i, t) => {
    const a = (2 * Math.PI * i) / 144,
      r = 0.08 + (0.85 * t ** 3 + 0.175 * t) * (1 + 0.052 * Math.cos(a * 12) * t);
    return [r * Math.cos(a), 1.22 * t + 0.051 * Math.cos(a * 12) * t ** 5, r * Math.sin(a)];
  };
  const rim = [];
  for (let k = 0; k < 12; k++) {
    const p = [],
      idx = [],
      flute = [];
    for (let j = 0; j <= 28; j++) {
      flute.push(point(k * 12, j / 28));
      for (let i = 0; i <= 12; i++) {
        p.push(...point(i + k * 12, j / 28));
        if (j === 28 && i < 12) rim.push(point(i + k * 12, 1));
        const v = j * 13 + i;
        if (i * j) idx.push(v - 14, v - 1, v, v - 14, v, v - 13);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(g, k % 2 ? shell : ivory, 0, 0, 0, horn);
    wire(flute, 0.009, brass, horn);
  }
  add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        rim.map((v) => new T.Vector3(...v)),
        true,
      ),
      240,
      0.019,
      8,
      true,
    ),
    brass,
    0,
    0,
    0,
    horn,
  );
  return { group, record };
}
