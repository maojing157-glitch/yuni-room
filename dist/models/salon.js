import * as THREE from '../vendor/three.js';
import { scene, mobile, renderer } from '../engine.js';
import {
  std,
  M,
  tex,
  mesh,
  box,
  rbox,
  sph,
  cap,
  torus,
  group,
  V3,
  tube,
  lathe,
  ogee,
  frameRect,
  shell,
  cabriole,
  ribbonBow,
  spot,
} from './kit.js';
// ---- 沙发（粉绒 + 金框）、茶几、地毯；便签板、日历 ----
{
  const g = group(-2.3, 0, 1.0);
  // 沙发单独分组：沿用原位置与尺寸，不影响后面的茶几及入口。
  const sofa = group(0, 0, 0, g);
  sofa.name = 'sofa-rococo';

  const sofaTexture = (draw, repeat = 1, color = false, w = 128, h = 128) =>
    tex(w, h, draw, { color, rep: [repeat, repeat] });
  let grainSeed = 7241;
  const grainRandom = () => {
    grainSeed = (Math.imul(grainSeed, 1664525) + 1013904223) >>> 0;
    return grainSeed / 4294967296;
  };
  const grain = sofaTexture((ctx, w, h) => {
    const data = ctx.createImageData(w, h);
    for (let i = 0; i < data.data.length; i += 4) {
      const value = 140 + Math.floor(grainRandom() * 60);
      data.data.set([value, value, value, 255], i);
    }
    ctx.putImageData(data, 0, 0);
  }, 12);
  const giltWear = sofaTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#fff5e2';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = 'rgba(135,105,65,' + (0.025 + grainRandom() * 0.09) + ')';
        ctx.fillRect(grainRandom() * w, grainRandom() * h, 1, 1 + grainRandom() * 3);
      }
    },
    5,
    true,
  );
  const reflection = sofaTexture(
    (ctx, w, h) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      [
        [0, '#c4b8a8'],
        [0.35, '#fff9ed'],
        [0.51, '#c4b3a3'],
        [1, '#71615a'],
      ].forEach(([p, c]) => gradient.addColorStop(p, c));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
      [
        [0.12, 0.11],
        [0.55, 0.05],
        [0.81, 0.13],
      ].forEach(([x, width]) => {
        const light = ctx.createLinearGradient(w * x, 0, w * (x + width), 0);
        light.addColorStop(0, 'rgba(255,252,240,0)');
        light.addColorStop(0.45, 'rgba(255,252,240,.9)');
        light.addColorStop(1, 'rgba(255,252,240,0)');
        ctx.fillStyle = light;
        ctx.fillRect(w * x, h * 0.12, w * width, h * 0.62);
      });
    },
    1,
    true,
    512,
    256,
  );
  reflection.mapping = THREE.EquirectangularReflectionMapping;
  const sofaPmrem = new THREE.PMREMGenerator(renderer),
    sofaReflection = sofaPmrem.fromEquirectangular(reflection);
  sofaPmrem.dispose();
  reflection.dispose();
  const lacquer = new THREE.MeshPhysicalMaterial({
    color: 0xf5eadc,
    roughness: 0.39,
    clearcoat: 0.24,
    clearcoatRoughness: 0.32,
    bumpMap: grain,
    bumpScale: 0.00012,
    envMap: sofaReflection.texture,
    envMapIntensity: 0.2,
  });
  const seam = std(0xc595a1, 1);
  const velvet = new THREE.MeshPhysicalMaterial({
    color: 0xdfaab5,
    roughness: 0.94,
    metalness: 0,
    sheen: 1,
    sheenColor: 0xf8dce1,
    sheenRoughness: 0.83,
    bumpMap: grain,
    bumpScale: 0.00035,
  });
  const linen = std(0xfaf2e5, 0.99, { side: THREE.DoubleSide }),
    lace = std(0xfff8ed, 0.98);
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xcdb38b,
    metalness: 0.84,
    roughness: 0.29,
    clearcoat: 0.16,
    clearcoatRoughness: 0.32,
    map: giltWear,
    bumpMap: grain,
    bumpScale: 0.0001,
    envMap: sofaReflection.texture,
    envMapIntensity: 0.78,
  });
  const goldRecess = new THREE.MeshStandardMaterial({
    color: 0x9d7c4c,
    metalness: 0.72,
    roughness: 0.43,
    envMap: sofaReflection.texture,
    envMapIntensity: 0.52,
  });
  function fabricSurface(nu, nv, f, material, parent) {
    const p = [],
      uv = [],
      ix = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        p.push(...f(i / nu, j / nv));
        uv.push(i / nu, j / nv);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i,
          b = a + nu + 1;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return mesh(geo, material, 0, 0, 0, parent);
  }
  function carve(shape, depth, material, parent, bevel = 0.008) {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 6,
      curveSegments: 40,
    });
    geo.translate(0, 0, -depth / 2);
    return mesh(geo, material, 0, 0, 0, parent);
  }
  // Closed variable-section carving: width follows the curve plane, depth remains solid.
  function carvedSweep(points, widths, depths, material, parent, steps = 62, sides = 14) {
    const path = new THREE.CatmullRomCurve3(points.map(V3), false, 'centripetal');
    const p = [],
      uv = [],
      ix = [],
      rings = sides + 1;
    const profile = (values, t) => {
      const f = t * (values.length - 1),
        k = Math.min(values.length - 2, Math.floor(f)),
        u = f - k;
      return THREE.MathUtils.lerp(values[k], values[k + 1], u * u * (3 - 2 * u));
    };
    const at = (t) => {
      const c = path.getPoint(t),
        tangent = path.getTangent(t);
      const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      return { c, normal, width: profile(widths, t), depth: profile(depths, t) };
    };
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        { c, normal, width, depth } = at(t);
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * Math.PI * 2,
          reed = 1 + 0.025 * Math.cos(a * 4);
        p.push(
          c.x + normal.x * width * Math.cos(a) * reed,
          c.y + normal.y * width * Math.cos(a) * reed,
          c.z + depth * Math.sin(a),
        );
        uv.push(j / sides, t);
        if (i < steps && j < sides) {
          const k = i * rings + j;
          ix.push(k, k + 1, k + rings, k + 1, k + rings + 1, k + rings);
        }
      }
    }
    for (const [ring, t] of [
      [0, 0],
      [steps, 1],
    ]) {
      const c = path.getPoint(t),
        center = p.length / 3;
      p.push(c.x, c.y, c.z);
      uv.push(0.5, t);
      for (let j = 0; j < sides; j++) {
        const k = ring * rings + j;
        if (ring === 0) ix.push(center, k + 1, k);
        else ix.push(center, k, k + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    const normals = geo.attributes.normal;
    for (let i = 0; i <= steps; i++) {
      const a = i * rings,
        b = a + sides;
      const n = new THREE.Vector3()
        .fromBufferAttribute(normals, a)
        .add(new THREE.Vector3().fromBufferAttribute(normals, b))
        .normalize();
      normals.setXYZ(a, n.x, n.y, n.z);
      normals.setXYZ(b, n.x, n.y, n.z);
    }
    const solid = mesh(geo, material, 0, 0, 0, parent);
    solid.userData.sectionSamples = widths;
    return { solid, at };
  }
  // Scalloped shell with straight radiating ribs: only geometric ornament.
  function shellRelief(parent, x, y, z, scale = 1, material = gold) {
    const ornament = group(x, y, z, parent);
    ornament.scale.setScalar(scale);
    const fan = new THREE.Shape();
    fan.moveTo(0, 0);
    fan.bezierCurveTo(-0.012, 0.004, -0.045, 0.031, -0.045, 0.049);
    fan.bezierCurveTo(-0.046, 0.064, -0.031, 0.065, -0.028, 0.059);
    fan.bezierCurveTo(-0.031, 0.08, -0.011, 0.083, -0.01, 0.073);
    fan.bezierCurveTo(-0.011, 0.095, 0.011, 0.095, 0.01, 0.073);
    fan.bezierCurveTo(0.011, 0.083, 0.031, 0.08, 0.028, 0.059);
    fan.bezierCurveTo(0.031, 0.065, 0.046, 0.064, 0.045, 0.049);
    fan.bezierCurveTo(0.045, 0.031, 0.012, 0.004, 0, 0);
    fan.closePath();
    carve(fan, 0.012, material, ornament, 0.003);
    for (let k = -2; k <= 2; k++) {
      tube(
        [
          [k * 0.0015, 0.007, 0.01],
          [k * 0.01, 0.036, 0.016],
          [k * 0.016, 0.078 - Math.abs(k) * 0.013, 0.009],
        ],
        0.0018,
        goldRecess,
        ornament,
        { steps: 24, seg: 8, shadow: false },
      );
      tube(
        [
          [k * 0.0015 + 0.002, 0.009, 0.013],
          [k * 0.01 + 0.002, 0.036, 0.019],
          [k * 0.016 + 0.001, 0.076 - Math.abs(k) * 0.013, 0.012],
        ],
        0.0014,
        gold,
        ornament,
        { steps: 24, shadow: false },
      );
    }
    return ornament;
  }
  // Bow-front apron: curved in plan and scalloped in elevation, with convex/recessed mouldings.
  const apronBottom = (x) =>
    0.346 +
    0.021 * Math.exp(-Math.pow((Math.abs(x) - 0.4) / 0.24, 2)) -
    0.029 * Math.exp(-Math.pow(x / 0.17, 2)) -
    0.014 * Math.exp(-Math.pow((Math.abs(x) - 0.84) / 0.13, 2));
  const apronFront = (x, v) =>
    0.453 +
    0.032 * (1 - Math.pow(x / 1.025, 2)) +
    0.01 * Math.sin(Math.PI * v) +
    0.005 * Math.sin(Math.PI * v * 3);
  const apronPoint = (u, v, back = false) => {
    const x = (u * 2 - 1) * 1.025,
      top = 0.447 - 0.004 * Math.cos(x * Math.PI);
    return [x, THREE.MathUtils.lerp(top, apronBottom(x), v), apronFront(x, v) - (back ? 0.07 : 0)];
  };
  fabricSurface(100, 20, (u, v) => apronPoint(1 - u, v), lacquer, sofa).name = 'sofa-bowed-carved-apron';
  fabricSurface(100, 8, (u, v) => apronPoint(u, v, true), lacquer, sofa);
  [0, 1].forEach((v) =>
    fabricSurface(
      100,
      6,
      (u, d) => {
        const p = apronPoint(v === 0 ? u : 1 - u, v);
        p[2] -= d * 0.07;
        return p;
      },
      lacquer,
      sofa,
    ),
  );
  [0, 1].forEach((u) =>
    fabricSurface(
      6,
      20,
      (d, v) => {
        const p = apronPoint(u, u === 0 ? 1 - v : v);
        p[2] -= d * 0.07;
        return p;
      },
      lacquer,
      sofa,
    ),
  );
  [0.07, 0.78, 0.98].forEach((v, row) => {
    const edge = [];
    for (let i = 0; i <= 128; i++) {
      const p = apronPoint(i / 128, v);
      p[2] += 0.003;
      edge.push(p);
    }
    tube(edge, row === 1 ? 0.007 : 0.006, lacquer, sofa, { steps: 101, seg: 12 });
    tube(
      edge.map(([x, y, z]) => [x, y + (row === 2 ? 0.002 : 0), z + 0.005]),
      row === 1 ? 0.0026 : 0.002,
      gold,
      sofa,
      { steps: 101, seg: 10, shadow: false },
    );
  });
  rbox(1.99, 0.77, 0.085, 0.07, lacquer, 0, 0.419, 0.035, sofa).rotation.x = Math.PI / 2;
  [-1, 1].forEach((s) => {
    const rail = new THREE.Shape();
    rail.moveTo(-0.33, 0.447);
    rail.lineTo(0.43, 0.447);
    rail.bezierCurveTo(0.47, 0.42, 0.45, 0.36, 0.4, 0.349);
    rail.bezierCurveTo(0.14, 0.385, -0.06, 0.353, -0.33, 0.349);
    rail.closePath();
    const sideRail = carve(rail, 0.065, lacquer, sofa, 0.009);
    sideRail.rotation.y = -Math.PI / 2;
    sideRail.position.x = s * 0.982;
    tube(
      [
        [s * 1.019, 0.357, -0.3],
        [s * 1.024, 0.365, 0.02],
        [s * 1.024, 0.371, 0.23],
        [s * 1.019, 0.354, 0.42],
      ],
      0.003,
      gold,
      sofa,
      { steps: 40, shadow: false },
    );
  });
  const apronBadge = group(0, 0.339, 0.503, sofa);
  shellRelief(apronBadge, 0, 0, 0, 0.78, lacquer);
  [-1, 1].forEach((s) => {
    const c = [
      [s * 0.018, 0.014, 0.002],
      [s * 0.07, -0.008, 0.002],
      [s * 0.112, 0.012, 0],
      [s * 0.104, 0.042, 0],
      [s * 0.078, 0.042, 0.003],
      [s * 0.078, 0.027, 0.005],
    ];
    carvedSweep(
      c,
      [0.009, 0.011, 0.01, 0.008, 0.006, 0.002],
      [0.009, 0.011, 0.01, 0.008, 0.006, 0.002],
      lacquer,
      apronBadge,
      44,
      12,
    );
    tube(
      c.map(([x, y, z]) => [x, y, z + 0.01]),
      0.0022,
      gold,
      apronBadge,
      { steps: 40, shadow: false },
    );
  });
  // Four identical solid cabrioles, reflected at the four corners.
  [-1, 1].forEach((side) =>
    [-1, 1].forEach((end) => {
      const leg = group(side * 0.94, 0.007495, end > 0 ? 0.37 : -0.29, sofa);
      leg.name = 'sofa-cabriole-' + side + '-' + end;
      // The front tenon ends inside the apron after removing the arm-face trim.
      const legCurve = [
        [0, end > 0 ? 0.4 : 0.438, end > 0 ? 0.055 : 0],
        [side * 0.018, 0.378, end * 0.008],
        [side * 0.057, 0.31, end * 0.029],
        [side * 0.045, 0.252, end * 0.031],
        [side * 0.006, 0.171, end * 0.01],
        [-side * 0.01, 0.105, -end * 0.004],
        [side * 0.011, 0.055, end * 0.021],
        [side * 0.039, 0.036, end * 0.037],
      ];
      const body = carvedSweep(
        legCurve,
        [end > 0 ? 0.03 : 0.05, 0.06, 0.063, 0.047, 0.032, 0.024, 0.025, 0.027],
        [end > 0 ? 0.016 : 0.047, 0.056, 0.059, 0.047, 0.033, 0.026, 0.027, 0.028],
        lacquer,
        leg,
      );
      body.solid.name = 'solid-knee-tapered-ankle';
      [-0.48, 0.48].forEach((offset) => {
        const points = [];
        for (let i = 0; i <= 92; i++) {
          const t = 0.06 + (i / 92) * 0.89,
            { c, normal, width, depth } = body.at(t);
          points.push([
            c.x + normal.x * width * offset,
            c.y + normal.y * width * offset,
            c.z + end * (depth * Math.sqrt(1 - offset * offset) + 0.001),
          ]);
        }
        tube(points, 0.0023, gold, leg, { steps: 69, seg: 10, shadow: false });
      });
      const kneeBoss = sph(0.044, lacquer, side * 0.045, 0.315, end * 0.078, leg);
      kneeBoss.scale.set(1, 1.2, 0.55);
      const knee = shellRelief(leg, side * 0.045, 0.278, end * 0.104, 0.8);
      if (end < 0) knee.rotation.y = Math.PI;
      [-1, 1].forEach((s) => {
        const curl = [
          [s * 0.009, 0.002, 0.011],
          [s * 0.03, 0.016, 0.013],
          [s * 0.031, 0.034, 0.012],
          [s * 0.018, 0.04, 0.009],
          [s * 0.012, 0.029, 0.01],
        ];
        tube(curl, 0.0024, gold, knee, { steps: 32, seg: 10, shadow: false });
      });
      const toe = carvedSweep(
        [
          [side * 0.01, 0.068, end * 0.019],
          [side * 0.035, 0.038, end * 0.039],
          [side * 0.067, 0.032, end * 0.048],
          [side * 0.084, 0.046, end * 0.047],
          [side * 0.081, 0.066, end * 0.044],
          [side * 0.065, 0.074, end * 0.043],
          [side * 0.053, 0.064, end * 0.043],
          [side * 0.059, 0.055, end * 0.044],
        ],
        [0.025, 0.029, 0.028, 0.022, 0.017, 0.012, 0.008, 0.0035],
        [0.028, 0.034, 0.034, 0.029, 0.023, 0.018, 0.013, 0.007],
        gold,
        leg,
        54,
        14,
      );
      toe.solid.name = 'gilded-curled-scroll-toe';
      const toeRecess = [];
      for (let i = 0; i <= 72; i++) {
        const t = 0.17 + (i / 72) * 0.81,
          { c, depth } = toe.at(t);
        toeRecess.push([c.x, c.y, c.z + end * (depth + 0.0008)]);
      }
      tube(toeRecess, 0.0017, goldRecess, leg, { steps: 58, seg: 8, shadow: false });
    }),
  );
  // Crowned cushion with a continuous soft shoulder and two stitched welts.
  const signedPower = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
  function seatPoint(a, latitude) {
    const q = Math.pow(Math.max(0, Math.cos(latitude)), 0.25);
    const x = 0.995 * signedPower(Math.cos(a), 0.28) * q;
    const z = 0.045 + 0.438 * signedPower(Math.sin(a), 0.36) * q;
    return [
      x,
      0.534 + 0.102 * signedPower(Math.sin(latitude), 0.62),
      z + 0.016 * Math.pow(Math.max(0, Math.sin(a)), 6) * (1 - Math.pow(x / 1.01, 4)) * q,
    ];
  }
  fabricSurface(100, 40, (u, v) => seatPoint(-u * Math.PI * 2, (v - 0.5) * Math.PI), velvet, sofa).name =
    'crowned-velvet-seat';
  [0.42, -0.43].forEach((latitude, row) => {
    const welt = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2,
        p = seatPoint(a, latitude);
      p[0] += Math.cos(a) * 0.002;
      p[2] += Math.sin(a) * 0.002;
      welt.push(p);
    }
    tube(welt, row === 0 ? 0.005 : 0.0027, seam, sofa, { steps: 121, seg: 10, closed: true, shadow: false });
    if (row === 0)
      tube(
        welt.map(([x, y, z]) => [x, y + 0.0025, z + 0.001]),
        0.0033,
        velvet,
        sofa,
        { steps: 121, seg: 10, closed: true, shadow: false },
      );
  });
  // 曲线靠背：菱格是连续表面的真实凹陷，不再拼接球体。
  const back = group(0, 0, -0.3, sofa);
  back.rotation.x = -0.075;
  const topY = (x) =>
    1.28 +
    0.205 * Math.exp(-Math.pow(x / 0.5, 2)) +
    0.028 * Math.exp(-Math.pow((Math.abs(x) - 0.78) / 0.16, 2)) -
    0.135 * Math.pow(Math.abs(x) / 1.035, 16);
  const lowY = (x) => 0.615 + 0.028 * Math.pow(Math.abs(x) / 1.035, 16);
  const rim = [];
  for (let i = 0; i <= 96; i++) {
    const x = -1.035 + (2.07 * i) / 96;
    rim.push([x, topY(x), 0.083]);
  }
  rim.push(
    [1.049, 0.94, 0.083],
    [1.035, 0.68, 0.083],
    [0.97, 0.616, 0.083],
    [0, 0.607, 0.083],
    [-0.97, 0.616, 0.083],
    [-1.035, 0.68, 0.083],
    [-1.049, 0.94, 0.083],
  );
  const outlineShape = new THREE.Shape(rim.map(([x, y]) => new THREE.Vector2(x, y)));
  carve(outlineShape, 0.12, lacquer, back, 0.018).position.z = 0.01;
  tube(rim, 0.026, lacquer, back, { steps: 126, closed: true, seg: 10 });
  tube(
    rim.map(([x, y, z]) => [x, y + 0.003, z + 0.023]),
    0.0055,
    gold,
    back,
    { steps: 126, closed: true, shadow: false },
  );
  const tuftZ = (x, y) => {
    const a = (x / 0.18 + (y - 0.72) / 0.215) / 2,
      b = (x / 0.18 - (y - 0.72) / 0.215) / 2;
    const diamond = Math.pow(Math.abs(Math.sin(Math.PI * a) * Math.sin(Math.PI * b)), 0.55);
    const da = a - Math.round(a),
      db = b - Math.round(b);
    return 0.116 + 0.041 * diamond - 0.009 * Math.exp(-(da * da + db * db) / 0.012);
  };
  fabricSurface(
    120,
    56,
    (u, v) => {
      const x = (u * 2 - 1) * 1.024,
        lo = lowY(x),
        y = lo + (topY(x) - 0.012 - lo) * v;
      const fade = Math.pow(Math.max(0, Math.sin(Math.PI * u) * Math.sin(Math.PI * v)), 0.18);
      return [x, y, 0.099 + (tuftZ(x, y) - 0.099) * fade];
    },
    velvet,
    back,
  );
  for (let row = 0; row < 4; row++)
    for (let col = -3; col <= 3; col++) {
      const x = col * 0.36 + (row % 2) * 0.18,
        y = 0.72 + row * 0.215;
      if (Math.abs(x) > 0.95 || y > topY(x) - 0.095) continue;
      torus(0.01, 0.002, gold, x, y, 0.112, back, Math.PI * 2, false);
      sph(0.009, seam, x, y, 0.109, back, false).scale.z = 0.48;
    }
  // 中央小扇贝与 C 形卷线顶饰，全部采用非植物几何。
  const crest = group(0, 1.472, 0.11, back),
    fan = new THREE.Shape();
  fan.moveTo(0, -0.007);
  fan.bezierCurveTo(-0.035, 0.007, -0.112, 0.035, -0.1, 0.073);
  fan.bezierCurveTo(-0.084, 0.099, -0.057, 0.089, -0.046, 0.108);
  fan.bezierCurveTo(-0.028, 0.133, -0.023, 0.156, 0, 0.167);
  fan.bezierCurveTo(0.023, 0.156, 0.028, 0.133, 0.046, 0.108);
  fan.bezierCurveTo(0.057, 0.089, 0.084, 0.099, 0.1, 0.073);
  fan.bezierCurveTo(0.112, 0.035, 0.035, 0.007, 0, -0.007);
  fan.closePath();
  carve(fan, 0.024, lacquer, crest, 0.005);
  tube(
    fan.getPoints(48).map((p) => [p.x, p.y, 0.023]),
    0.0036,
    gold,
    crest,
    { steps: 57, closed: true, shadow: false },
  );
  for (let k = -2; k <= 2; k++)
    tube(
      [
        [k * 0.008, 0.009, 0.025],
        [k * 0.021, 0.064, 0.032],
        [k * 0.021, 0.124 - Math.abs(k) * 0.021, 0.024],
      ],
      0.003,
      gold,
      crest,
      { steps: 18, shadow: false },
    );
  [-1, 1].forEach((s) => {
    tube(
      [
        [s * 0.025, 0.012, 0.026],
        [s * 0.104, -0.008, 0.021],
        [s * 0.165, 0.008, 0.016],
        [s * 0.166, 0.048, 0.016],
        [s * 0.135, 0.05, 0.022],
        [s * 0.136, 0.027, 0.027],
      ],
      0.009,
      lacquer,
      crest,
      { steps: 32 },
    );
    tube(
      [
        [s * 0.027, 0.016, 0.035],
        [s * 0.104, -0.003, 0.031],
        [s * 0.16, 0.013, 0.026],
        [s * 0.16, 0.044, 0.026],
        [s * 0.14, 0.044, 0.031],
      ],
      0.0026,
      gold,
      crest,
      { steps: 28, shadow: false },
    );
  });
  // Upholstered outward roll: barrel fullness, sculpted end cap and compressed gathering seams.
  [-1, 1].forEach((s) => {
    const wing = new THREE.Shape();
    wing.moveTo(-0.32, 0.465);
    wing.lineTo(0.4, 0.465);
    wing.bezierCurveTo(0.48, 0.49, 0.48, 0.7, 0.43, 0.78);
    wing.bezierCurveTo(0.32, 0.9, -0.08, 0.91, -0.32, 0.91);
    wing.closePath();
    const panel = carve(wing, 0.155, velvet, sofa, 0.025);
    panel.rotation.y = -Math.PI / 2;
    panel.position.x = s * 1.01;
    fabricSurface(
      50,
      40,
      (u, v) => {
        const a = u * Math.PI * 2,
          fullness = Math.sin(Math.PI * v);
        const rx = 0.127 + 0.014 * fullness,
          ry = 0.119 + 0.018 * fullness;
        return [
          s * (1.025 + 0.007 * fullness) + Math.cos(a) * rx,
          0.8 + 0.027 * (1 - v) + Math.sin(a) * ry,
          -0.29 + v * 0.73,
        ];
      },
      velvet,
      sofa,
    );
    const scrollSeam = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100,
        a = -0.34 * Math.PI + t * Math.PI * 1.94;
      const r = 0.77 - 0.55 * Math.pow(t, 1.5);
      scrollSeam.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    function capPoint(a, r) {
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      let distance = 1;
      for (const p of scrollSeam) distance = Math.min(distance, Math.hypot(x - p[0], y - p[1]));
      const tuck = 0.007 * Math.exp(-Math.pow(distance / 0.031, 2));
      const gathered = 0.0024 * Math.cos(a * 19 + r * 3) * Math.pow(r, 6);
      return [
        s * (1.025 + x * 0.127),
        0.8 + y * 0.119,
        0.462 + 0.031 * Math.sqrt(Math.max(0, 1 - r * r)) - tuck + gathered,
      ];
    }
    fabricSurface(90, 27, (u, v) => capPoint(-u * Math.PI * 2 * s, v), velvet, sofa).material = velvet;
    const endWelt = [];
    for (let i = 0; i <= 120; i++) {
      const p = capPoint((i / 120) * Math.PI * 2, 0.975);
      p[2] += 0.002;
      endWelt.push(p);
    }
    tube(endWelt, 0.0024, seam, sofa, { steps: 91, seg: 10, closed: true, shadow: false });
    tube(
      scrollSeam.map(([x, y]) => {
        const p = capPoint(Math.atan2(y, x), Math.hypot(x, y));
        p[2] += 0.0013;
        return p;
      }),
      0.0013,
      seam,
      sofa,
      { steps: 76, seg: 8, shadow: false },
    );
    for (let k = 0; k < 13; k++) {
      const a = 0.1 + (k * Math.PI * 1.75) / 12,
        pleat = [];
      for (let i = 0; i <= 12; i++) {
        const r = 0.73 + (0.25 * i) / 12,
          p = capPoint(a + 0.04 * (1 - i / 12), r);
        p[2] += 0.0007;
        pleat.push(p);
      }
      tube(pleat, 0.00065, seam, sofa, { steps: 18, seg: 5, shadow: false });
    }
  });
  // 两只奶白素面靠枕；蕾丝只有几何线环，没有印花。
  function pillow(x, tilt) {
    const p = group(x, 0.839, -0.015, sofa);
    p.rotation.set(-0.16, 0, tilt);
    rbox(0.414, 0.376, 0.055, 0.035, linen, 0, 0, 0, p);
    fabricSurface(
      22,
      20,
      (u, v) => {
        const a = 2 * u - 1,
          b = 2 * v - 1;
        return [
          0.207 * a * (1 - 0.075 * Math.pow(b, 8)),
          0.188 * b * (1 - 0.075 * Math.pow(a, 8)),
          0.029 + 0.067 * Math.pow(Math.max(0, (1 - a * a) * (1 - b * b)), 0.65),
        ];
      },
      linen,
      p,
    );
    const border = new THREE.CatmullRomCurve3(
      [
        V3([-0.17, -0.192, 0.036]),
        V3([0.17, -0.192, 0.036]),
        V3([0.212, -0.15, 0.036]),
        V3([0.212, 0.15, 0.036]),
        V3([0.17, 0.192, 0.036]),
        V3([-0.17, 0.192, 0.036]),
        V3([-0.212, 0.15, 0.036]),
        V3([-0.212, -0.15, 0.036]),
      ],
      true,
      'centripetal',
    );
    tube(border.getPoints(100), 0.004, lace, p, { steps: 63, closed: true, shadow: false });
    const loops = new THREE.InstancedMesh(new THREE.TorusGeometry(0.0105, 0.0019, 5, 12), lace, 64);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 64; i++) {
      const t = i / 64,
        c = border.getPointAt(t),
        tangent = border.getTangentAt(t);
      const normal = new THREE.Vector3(tangent.y, -tangent.x, 0);
      dummy.position.copy(c).addScaledVector(normal, 0.009);
      dummy.rotation.set(0, 0, Math.atan2(normal.y, normal.x));
      dummy.scale.set(1.25, 0.84, 1);
      dummy.updateMatrix();
      loops.setMatrixAt(i, dummy.matrix);
    }
    loops.instanceMatrix.needsUpdate = true;
    loops.castShadow = false;
    p.add(loops);
  }
  pillow(-0.63, 0.075);
  pillow(0.59, -0.085);
  // 薄毯沿坐面前缘折下；细褶和开放线环形成素色蕾丝。
  const drapePath = new THREE.CatmullRomCurve3([
    V3([0.68, 0.675, -0.12]),
    V3([0.7, 0.677, 0.13]),
    V3([0.72, 0.677, 0.38]),
    V3([0.74, 0.655, 0.505]),
    V3([0.75, 0.5, 0.555]),
    V3([0.74, 0.325, 0.565]),
  ]);
  function drapePoint(u, v) {
    const c = drapePath.getPointAt(v),
      wave = Math.sin(u * Math.PI * 9 + v * 1.7);
    const front = THREE.MathUtils.smoothstep(v, 0.48, 0.8);
    return [c.x + (u - 0.5) * 0.45, c.y + wave * 0.009 * (1 - front) + 0.006, c.z + wave * 0.012 * front];
  }
  fabricSurface(33, 48, (u, v) => drapePoint(u, 1 - v), linen, sofa);
  [0, 1].forEach((u) => {
    const edge = [],
      scallop = [];
    for (let i = 0; i <= 120; i++) {
      const v = i / 120,
        p = drapePoint(u, v),
        s = u === 0 ? -1 : 1;
      edge.push([p[0], p[1] + 0.002, p[2] + 0.003]);
      scallop.push([p[0] + s * (0.007 + 0.007 * Math.cos(v * Math.PI * 40)), p[1] + 0.003, p[2] + 0.004]);
    }
    tube(edge, 0.0025, lace, sofa, { steps: 76, shadow: false });
    tube(scallop, 0.002, lace, sofa, { steps: 113, shadow: false });
  });
  const hem = [];
  for (let i = 0; i <= 96; i++) {
    const u = i / 96,
      p = drapePoint(u, 1);
    hem.push([p[0], p[1] - 0.009 * (1 + Math.cos(u * Math.PI * 32)), p[2] + 0.004]);
  }
  tube(hem, 0.003, lace, sofa, { steps: 101, shadow: false });
  const hemLoops = new THREE.InstancedMesh(new THREE.TorusGeometry(0.008, 0.0016, 5, 12), lace, 48);
  const stitch = new THREE.Object3D();
  for (let i = 0; i < 48; i++) {
    const u = ((i % 24) + 0.5) / 24,
      row = Math.floor(i / 24),
      p = drapePoint(u, 1);
    stitch.position.set(p[0], p[1] + 0.013 + row * 0.021, p[2] + 0.006);
    stitch.rotation.z = Math.PI / 4;
    stitch.scale.set(1, 1.12, 1);
    stitch.updateMatrix();
    hemLoops.setMatrixAt(i, stitch.matrix);
  }
  hemLoops.instanceMatrix.needsUpdate = true;
  sofa.add(hemLoops);
  // 茶几：椭圆面 + 金边 + 弯腿
  const t = group(0, 0, 1.3, g);
  t.name = 'table-louis-xv';
  // Same lacquer and restrained champagne gilding as the sofa. All dimensions
  // stay inside the original 1.264 x .6952 m outline; the tea service stays at .52 m.
  const tableWood = group(0, 0, 0, t);
  tableWood.name = 'table-carved-frame';
  const tableTexture = sofaTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#f8f1ed';
      ctx.fillRect(0, 0, w, h);
      // Fixed-seed mineral clouds and branching stone fissures, entirely on canvas.
      let seed = 1571;
      const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 38; i++) {
        const x = random() * w,
          y = random() * h,
          r = 40 + random() * 150;
        const cloud = ctx.createRadialGradient(x, y, 0, x, y, r);
        cloud.addColorStop(0, i % 3 ? 'rgba(216,178,188,.10)' : 'rgba(255,253,246,.45)');
        cloud.addColorStop(1, 'rgba(246,238,233,0)');
        ctx.fillStyle = cloud;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let k = 0; k < 7; k++) {
        const y0 = -h * 0.35 + k * h * 0.26,
          phase = random() * 6.28,
          points = [];
        for (let i = 0; i <= 64; i++) {
          const x = (w * i) / 64;
          points.push([x, y0 + x * 0.39 + Math.sin(i * 0.13 + phase) * 19 + Math.sin(i * 0.47 + phase) * 3.5]);
        }
        [
          [9, 'rgba(196,159,170,.025)'],
          [3, 'rgba(196,159,170,.055)'],
          [0.7, 'rgba(172,145,155,.19)'],
        ].forEach(([width, color]) => {
          ctx.beginPath();
          points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.stroke();
        });
        [19, 43].forEach((i) => {
          const [x, y] = points[i];
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.bezierCurveTo(x + 15, y - 8, x + 29, y - 37, x + 67, y - 26);
          ctx.lineWidth = 0.55;
          ctx.strokeStyle = 'rgba(185,154,166,.12)';
          ctx.stroke();
        });
      }
    },
    1,
    true,
    512,
    512,
  );
  const tableStone = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf8,
    map: tableTexture,
    roughness: 0.31,
    clearcoat: 0.28,
    clearcoatRoughness: 0.24,
    envMap: sofaReflection.texture,
    envMapIntensity: 0.17,
  });
  const tableBlush = lacquer.clone();
  tableBlush.color.setHex(0xe9cdd1);
  const oval = (a, r, y) => {
    // A very slight serpentine inflection, zero at the four original extrema.
    const q = r * (1 - 0.006 * Math.pow(Math.sin(a * 2), 2));
    return [0.62 * Math.cos(a) * q, y, 0.341 * Math.sin(a) * q];
  };
  // Solid rounded ogee: level inlay, ivory lip, convex bead, hollow, lower fillet.
  const edgeProfile = [
    [0.94, 0.52],
    [0.963, 0.52],
    [0.982, 0.517],
    [0.995, 0.511],
    [1.001, 0.504],
    [1.014, 0.498],
    [1.01935484, 0.49],
    [1.016, 0.482],
    [1.004, 0.475],
    [0.985, 0.47],
    [0.959, 0.464],
    [0.94, 0.464],
  ];
  fabricSurface(
    96,
    edgeProfile.length - 1,
    (u, v) => {
      const [r, y] = edgeProfile[Math.round(v * (edgeProfile.length - 1))];
      return oval(u * Math.PI * 2, r, y);
    },
    lacquer,
    tableWood,
  ).name = 'table-rounded-solid-ogee';
  fabricSurface(60, 1, (u, v) => oval(u * Math.PI * 2, v * 0.94, 0.52), tableStone, t).name = 'table-marble-inlay';
  // Planar UVs avoid polar pinching of the stone texture at the centre.
  const inlay = t.getObjectByName('table-marble-inlay'),
    inlayUV = inlay.geometry.attributes.uv;
  const inlayP = inlay.geometry.attributes.position;
  for (let i = 0; i < inlayUV.count; i++)
    inlayUV.setXY(i, inlayP.getX(i) / 1.24 + 0.5, inlayP.getZ(i) / 0.682 + 0.5);
  fabricSurface(50, 1, (u, v) => oval(-u * Math.PI * 2, v * 0.94, 0.464), lacquer, tableWood);
  [
    [0.984, 0.516, 0.0024],
    [1.006, 0.475, 0.0017],
  ].forEach(([r, y, radius]) => {
    const points = Array.from({ length: 96 }, (_, i) => oval((i / 96) * Math.PI * 2, r, y));
    tube(points, radius, gold, tableWood, { steps: 96, seg: 6, closed: true, shadow: false });
  });
  // A continuous closed apron follows the oval in plan and rises between the
  // four knee blocks. Shell cartouches sit on its lower scallops.
  const apronLow = (a) => 0.399 - 0.025 * Math.cos(a * 4) - 0.009 * Math.pow(Math.sin(a), 2);
  const tableApron = (a, v, inner = false) => {
    const r =
      0.902 +
      0.012 * Math.sin(v * Math.PI) +
      0.005 * Math.sin(v * Math.PI * 3) +
      0.078 * Math.pow(Math.max(0, Math.sin(a)), 32) -
      (inner ? 0.065 : 0);
    return oval(a, r, THREE.MathUtils.lerp(0.472, apronLow(a), v));
  };
  fabricSurface(60, 12, (u, v) => tableApron(u * Math.PI * 2, v), lacquer, tableWood).name =
    'table-scalloped-apron';
  fabricSurface(60, 4, (u, v) => tableApron(-u * Math.PI * 2, v, true), lacquer, tableWood);
  [0, 1].forEach((v) =>
    fabricSurface(
      96,
      1,
      (u, d) => {
        const a = (v ? u : -u) * Math.PI * 2,
          p = tableApron(a, v);
        const inner = tableApron(a, v, true);
        return p.map((x, i) => THREE.MathUtils.lerp(x, inner[i], d));
      },
      lacquer,
      tableWood,
    ),
  );
  [0.15, 0.82, 0.99].forEach((v, row) => {
    const points = Array.from({ length: 96 }, (_, i) => {
      const a = (i / 96) * Math.PI * 2,
        p = tableApron(a, v);
      p[0] += Math.cos(a) * 0.002;
      p[2] += Math.sin(a) * 0.002;
      return p;
    });
    tube(points, row === 1 ? 0.0045 : 0.0035, row === 0 ? tableBlush : lacquer, tableWood, {
      steps: 96,
      seg: 6,
      closed: true,
    });
    if (row === 2)
      tube(
        points.map(([x, y, z], i) => {
          const a = (i / 96) * Math.PI * 2;
          return [x + Math.cos(a) * 0.003, y + 0.001, z + Math.sin(a) * 0.003];
        }),
        0.0016,
        gold,
        tableWood,
        { steps: 96, seg: 6, closed: true, shadow: false },
      );
  });
  // Cupped fan shell: scalloped crown and straight radiating ribs.
  // All ornament is shell, C-scroll or geometric moulding.
  function tableShell(parent, scale = 1) {
    const relief = group(0, 0, 0, parent);
    relief.scale.setScalar(scale);
    function point(u, v) {
      const a = -0.49 * Math.PI + u * 0.98 * Math.PI;
      const r = v * (1 - 0.035 * (1 + Math.cos(u * Math.PI * 10)));
      return [
        0.043 * Math.sin(a) * r,
        0.07 * Math.cos(a * 0.77) * r,
        0.004 + 0.011 * Math.sin(v * Math.PI * 0.85) + 0.0022 * Math.cos(u * Math.PI * 10) * v,
      ];
    }
    fabricSurface(30, 8, point, lacquer, relief);
    fabricSurface(
      30,
      1,
      (u, v) => {
        const p = point(u, 1);
        p[2] *= 1 - v;
        return p;
      },
      lacquer,
      relief,
    );
    fabricSurface(
      30,
      1,
      (u, v) => {
        const p = point(1 - u, v);
        p[2] = 0;
        return p;
      },
      lacquer,
      relief,
    );
    [0, 1].forEach((side) =>
      fabricSurface(
        8,
        1,
        (u, v) => {
          const p = point(side, side ? u : 1 - u);
          p[2] *= 1 - v;
          return p;
        },
        lacquer,
        relief,
      ),
    );
    const border = Array.from({ length: 31 }, (_, i) => point(i / 30, 1));
    tube(border, 0.0015, gold, relief, { steps: 36, seg: 5, shadow: false });
    for (let k = 1; k < 6; k++) {
      const points = Array.from({ length: 9 }, (_, i) => {
        const p = point(k / 6, 0.12 + (0.83 * i) / 8);
        p[2] += 0.001;
        return p;
      });
      tube(points, 0.00125, gold, relief, { steps: 12, seg: 5, shadow: false });
    }
    return relief;
  }
  [-1, 1].forEach((end) => {
    const badge = new THREE.Group();
    tableShell(badge, 1.02);
    [-1, 1].forEach((s) => {
      const points = [
        [s * 0.012, 0.01, 0],
        [s * 0.047, -0.005, -0.001],
        [s * 0.083, 0.006, -0.005],
        [s * 0.091, 0.025, -0.007],
        [s * 0.077, 0.037, -0.004],
        [s * 0.063, 0.029, 0],
        [s * 0.071, 0.02, 0.001],
      ];
      carvedSweep(
        points,
        [0.006, 0.008, 0.008, 0.006, 0.004, 0.003, 0.0015],
        [0.006, 0.008, 0.008, 0.006, 0.004, 0.003, 0.0015],
        lacquer,
        badge,
        32,
        10,
      );
      tube(
        points.map(([x, y, z]) => [x, y, z + 0.006]),
        0.0014,
        gold,
        badge,
        { steps: 32, seg: 5, shadow: false },
      );
    });
    const badgeBounds = new THREE.Box3().setFromObject(badge);
    badge.position.set(0, 0.382, end > 0 ? 0.3526 - badgeBounds.max.z : -0.307);
    if (end < 0) badge.rotation.y = Math.PI;
    tableWood.add(badge);
  });
  // Batch static carvings by material and shadow state. Keep each leg group
  // separate, but share the batched master geometry across its four reflections.
  function tableBatch(parent) {
    parent.updateWorldMatrix(true, true);
    const inverse = parent.matrixWorld.clone().invert(),
      batches = new Map(),
      sources = [];
    parent.traverse((o) => {
      if (!o.isMesh) return;
      const key = o.material.uuid + '-' + o.castShadow + '-' + o.receiveShadow;
      if (!batches.has(key))
        batches.set(key, { material: o.material, cast: o.castShadow, receive: o.receiveShadow, items: [] });
      batches.get(key).items.push(o);
      sources.push(o);
    });
    for (const { material, cast, receive, items } of batches.values()) {
      const positions = [],
        normals = [],
        uv = [],
        indices = [];
      for (const o of items) {
        const geometry = o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld));
        const offset = positions.length / 3;
        positions.push(...geometry.attributes.position.array);
        normals.push(...geometry.attributes.normal.array);
        uv.push(...geometry.attributes.uv.array);
        if (geometry.index) for (const i of geometry.index.array) indices.push(i + offset);
        else for (let i = 0; i < geometry.attributes.position.count; i++) indices.push(i + offset);
        geometry.dispose();
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(indices);
      const merged = mesh(geometry, material, 0, 0, 0, parent, cast);
      merged.receiveShadow = receive;
      if (material === lacquer) merged.name = 'table-knee-taper-ankle';
      if (material === gold && cast) merged.name = 'table-gilded-scroll-foot';
    }
    for (const o of sources) {
      o.removeFromParent();
      o.geometry.dispose();
    }
    // Empty ornament groups are discarded after baking their transforms.
    for (const o of [...parent.children]) if (o.isGroup) parent.remove(o);
  }
  tableBatch(tableWood);
  // One closed cabriole, sharing geometry at all four corners: swollen knee,
  // concave shin, narrow ankle and outward curled solid metal sabot.
  const tableLeg = new THREE.Group();
  const legBody = carvedSweep(
    [
      [0, 0.468, 0],
      [0.01, 0.427, 0.004],
      [0.032, 0.366, 0.011],
      [0.027, 0.303, 0.013],
      [0.001, 0.221, 0.004],
      [-0.013, 0.135, -0.005],
      [-0.004, 0.09, 0.007],
      [0.002, 0.068, 0.01],
    ],
    [0.03, 0.043, 0.048, 0.037, 0.024, 0.017, 0.018, 0.013],
    [0.026, 0.037, 0.042, 0.035, 0.024, 0.019, 0.02, 0.014],
    lacquer,
    tableLeg,
    52,
    14,
  );
  legBody.solid.name = 'table-knee-taper-ankle';
  [-0.48, 0.48].forEach((offset) => {
    const points = [];
    for (let i = 0; i <= 40; i++) {
      const { c, normal, width, depth } = legBody.at(0.05 + (i / 40) * 0.9);
      points.push([
        c.x + normal.x * width * offset,
        c.y + normal.y * width * offset,
        c.z + depth * Math.sqrt(1 - offset * offset) + 0.0008,
      ]);
    }
    tube(points, 0.0015, gold, tableLeg, { steps: 48, seg: 5, shadow: false });
  });
  const boss = mesh(new THREE.SphereGeometry(0.031, 16, 10), tableBlush, 0.029, 0.365, 0.044, tableLeg);
  boss.scale.set(1, 1.12, 0.52);
  const kneeBadge = group(0.029, 0.336, 0.058, tableLeg);
  tableShell(kneeBadge, 0.72);
  [-1, 1].forEach((s) =>
    tube(
      [
        [s * 0.01, 0.007, 0.004],
        [s * 0.025, 0.017, 0.004],
        [s * 0.025, 0.031, 0.002],
        [s * 0.016, 0.036, 0.002],
      ],
      0.0015,
      gold,
      kneeBadge,
      { steps: 16, seg: 5, shadow: false },
    ),
  );
  const toe = carvedSweep(
    [
      [0.002, 0.075, 0.01],
      [0.023, 0.04, 0.023],
      [0.052, 0.029, 0.03],
      [0.073, 0.039, 0.03],
      [0.076, 0.057, 0.028],
      [0.064, 0.068, 0.026],
      [0.052, 0.06, 0.026],
      [0.059, 0.051, 0.027],
    ],
    [0.019, 0.023, 0.024, 0.019, 0.014, 0.01, 0.006, 0.0025],
    [0.023, 0.027, 0.028, 0.024, 0.018, 0.013, 0.009, 0.004],
    gold,
    tableLeg,
    48,
    12,
  );
  toe.solid.name = 'table-gilded-scroll-foot';
  const toeLine = [];
  for (let i = 0; i <= 32; i++) {
    const { c, depth } = toe.at(0.18 + (i / 32) * 0.79);
    toeLine.push([c.x, c.y, c.z + depth + 0.0007]);
  }
  tube(toeLine, 0.0012, goldRecess, tableLeg, { steps: 40, seg: 5, shadow: false });
  tableBatch(tableLeg);
  const footBounds = new THREE.Box3().setFromObject(tableLeg),
    footLift = 0.0065 - footBounds.min.y;
  [-1, 1].forEach((side) =>
    [-1, 1].forEach((end) => {
      const leg = tableLeg.clone(true);
      leg.name = 'table-cabriole-' + side + '-' + end;
      leg.position.set(side * 0.42, footLift, end * 0.2);
      leg.scale.set(side, 1, end);
      tableWood.add(leg);
    }),
  );
  const tea = group(0, 0.52, 0, t);
  // Match the teapot glaze and trim to the two porcelain settings.
  {
    const service = group(-0.25, 0, 0.05, tea);
    service.name = 'cup1-service';
    const china = new THREE.MeshPhysicalMaterial({
      color: 0xfffaf3,
      roughness: 0.19,
      clearcoat: 0.42,
      clearcoatRoughness: 0.16,
      envMap: sofaReflection.texture,
      envMapIntensity: 0.32,
    });
    const roseBand = china.clone();
    roseBand.color.setHex(0xe7cbd0);
    const darkBand = china.clone();
    darkBand.color.setHex(0x302730);
    const finishes = [china, gold, roseBand, darkBand];

    // Adjoining faces carry trim, avoiding coplanar layers and z-fighting.
    function porcelainSection(name, start, sections, parent, scallop = false) {
      const points = [new THREE.Vector2(...start)],
        bands = [];
      for (const s of sections) {
        const curved = s.length > 3,
          finish = curved ? s[7] || 0 : s[2] || 0;
        const next = curved
          ? new THREE.CubicBezierCurve(
              points.at(-1),
              new THREE.Vector2(s[0], s[1]),
              new THREE.Vector2(s[2], s[3]),
              new THREE.Vector2(s[4], s[5]),
            )
              .getPoints(s[6])
              .slice(1)
          : [new THREE.Vector2(s[0], s[1])];
        for (const p of next) {
          points.push(p);
          bands.push(finish);
        }
      }
      const segments = mobile ? (scallop ? 64 : 48) : scallop ? 96 : 64;
      const geometry = new THREE.LatheGeometry(points, segments);
      if (scallop) {
        const p = geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i),
            z = p.getZ(i),
            r = Math.hypot(x, z);
          const w = THREE.MathUtils.smoothstep(r, 0.075, 0.139);
          const wave = Math.cos(Math.atan2(x, z) * 12) * w;
          p.setXYZ(i, x * (1 + wave * 0.007), p.getY(i) + wave * 0.00055, z * (1 + wave * 0.007));
        }
        geometry.computeVertexNormals();
        const n = geometry.attributes.normal,
          count = points.length;
        for (let j = 0; j < count; j++) {
          const a = j,
            b = segments * count + j;
          const normal = new THREE.Vector3()
            .fromBufferAttribute(n, a)
            .add(new THREE.Vector3().fromBufferAttribute(n, b))
            .normalize();
          n.setXYZ(a, normal.x, normal.y, normal.z);
          n.setXYZ(b, normal.x, normal.y, normal.z);
        }
      }
      const indices = geometry.index.array,
        grouped = finishes.map(() => []);
      for (let i = 0; i < indices.length; i += 3) {
        const row = Math.min(
          indices[i] % points.length,
          indices[i + 1] % points.length,
          indices[i + 2] % points.length,
        );
        grouped[bands[row]].push(indices[i], indices[i + 1], indices[i + 2]);
      }
      geometry.clearGroups();
      const sorted = [];
      grouped.forEach((indices, finish) => {
        if (indices.length) geometry.addGroup(sorted.length, indices.length, finish);
        sorted.push(...indices);
      });
      geometry.setIndex(sorted);
      const solid = mesh(geometry, finishes, 0, 0, 0, parent);
      solid.name = name;
      return solid;
    }

    // Closed dish with an underside foot ring and a .010 m horizontal cup seat.
    porcelainSection(
      'cup1-saucer',
      [0, 0.005],
      [
        [0.039, 0.005],
        [0.043, 0.005, 0.045, 0.003, 0.045, 0.0012, 4],
        [0.045, 0],
        [0.053, 0],
        [0.054, 0.001, 0.054, 0.003, 0.055, 0.004, 4],
        [0.073, 0.0045, 0.105, 0.007, 0.13, 0.014, 10],
        [0.135, 0.0155, 0.139, 0.017, 0.139, 0.0185, 5],
        [0.139, 0.0198, 0.1378, 0.0207, 0.1365, 0.0207, 4, 1],
        [0.1352, 0.0207, 0.134, 0.0201, 0.133, 0.0195, 4, 1],
        [0.125, 0.0165, 0.111, 0.0135, 0.099, 0.0122, 7],
        [0.096, 0.0119, 0.092, 0.0116, 0.089, 0.0115, 3, 2],
        [0.065, 0.0108, 0.049, 0.011, 0.039, 0.0122, 7],
        [0.035, 0.0127, 0.032, 0.012, 0.031, 0.01, 4],
        [0.0295, 0.01],
        [0, 0.01],
        [0, 0.005],
      ],
      service,
      true,
    );

    const cup = group(0, 0.01, 0, service);
    cup.name = 'cup1-cup';
    // Ring foot -> heel -> belly -> rounded flared lip -> inner wall -> floor
    // -> recessed underside -> ring foot: a continuous, closed porcelain shell.
    porcelainSection(
      'cup1-hollow-bowl',
      [0.022, 0],
      [
        [0.027, 0],
        [0.029, 0.0005, 0.03, 0.0025, 0.0285, 0.0042, 5, 1],
        [0.0272, 0.0054, 0.0245, 0.0065, 0.024, 0.0095, 5],
        [0.0235, 0.014, 0.029, 0.018, 0.034, 0.021, 6],
        [0.046, 0.029, 0.052, 0.039, 0.0515, 0.052, 10],
        [0.0514, 0.055, 0.0512, 0.057, 0.0513, 0.059, 3],
        [0.0514, 0.062, 0.0517, 0.064, 0.052, 0.066, 4, 2],
        [0.0521, 0.0665, 0.0522, 0.067, 0.0523, 0.0675, 2, 1],
        [0.0526, 0.071, 0.0535, 0.075, 0.0543, 0.078, 5],
        [0.0546, 0.079, 0.0549, 0.08, 0.0552, 0.081, 3, 3],
        [0.0555, 0.082, 0.056, 0.083, 0.0565, 0.084, 3],
        [0.0578, 0.086, 0.0571, 0.087, 0.0558, 0.087, 5, 1],
        [0.0545, 0.087, 0.054, 0.086, 0.0542, 0.0848, 5, 1],
        [0.0505, 0.076, 0.0485, 0.064, 0.0486, 0.052, 10],
        [0.049, 0.039, 0.043, 0.028, 0.032, 0.022, 9],
        [0.021, 0.0165, 0.009, 0.018, 0, 0.018, 8],
        [0, 0.0135],
        [0.011, 0.0135, 0.018, 0.012, 0.02, 0.007, 6],
        [0.021, 0.004, 0.021, 0.001, 0.022, 0, 5],
      ],
      cup,
    );

    // Open C/ear handle, with both cut ends buried in oval attachment pads.
    const handlePath = new THREE.CatmullRomCurve3(
      [
        [0.054, 0.073, 0],
        [0.065, 0.078, 0],
        [0.082, 0.076, 0],
        [0.093, 0.063, 0],
        [0.094, 0.048, 0],
        [0.087, 0.033, 0],
        [0.074, 0.026, 0],
        [0.059, 0.029, 0],
        [0.0485, 0.036, 0],
      ].map(V3),
      false,
      'centripetal',
    );
    const handleSteps = mobile ? 32 : 48,
      handleSides = mobile ? 8 : 10;
    const handleGeo = new THREE.TubeGeometry(handlePath, handleSteps, 1, handleSides, false);
    const hp = handleGeo.attributes.position,
      hn = handleGeo.attributes.normal;
    for (let i = 0; i <= handleSteps; i++) {
      const u = i / handleSteps,
        center = handlePath.getPointAt(u);
      const radius =
        0.0033 + 0.001 * Math.pow(Math.cos(u * Math.PI), 6) + 0.00075 * Math.pow(Math.sin(u * Math.PI), 2);
      for (let j = 0; j <= handleSides; j++) {
        const k = i * (handleSides + 1) + j;
        hp.setXYZ(
          k,
          center.x + hn.getX(k) * radius,
          center.y + hn.getY(k) * radius,
          center.z + hn.getZ(k) * radius,
        );
      }
    }
    handleGeo.computeVertexNormals();
    const handleNormals = handleGeo.attributes.normal;
    for (let i = 0; i <= handleSteps; i++) {
      const a = i * (handleSides + 1),
        b = a + handleSides;
      const n = new THREE.Vector3()
        .fromBufferAttribute(handleNormals, a)
        .add(new THREE.Vector3().fromBufferAttribute(handleNormals, b))
        .normalize();
      handleNormals.setXYZ(a, n.x, n.y, n.z);
      handleNormals.setXYZ(b, n.x, n.y, n.z);
    }
    mesh(handleGeo, gold, 0, 0, 0, cup).name = 'cup1-tapered-gilt-handle';
    [
      [0.054, 0.073],
      [0.048, 0.035],
    ].forEach(([x, y]) => {
      const pad = mesh(new THREE.SphereGeometry(1, 12, 8), gold, x, y, 0, cup);
      pad.scale.set(0.0023, 0.0045, 0.004);
      pad.name = 'cup1-handle-joint';
    });

    // Roughly half the interior volume; one transparent meniscus surface.
    const teaMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xb6733f,
      roughness: 0.17,
      metalness: 0,
      transparent: true,
      opacity: 0.76,
      clearcoat: 0.32,
      clearcoatRoughness: 0.14,
      depthWrite: false,
      envMap: sofaReflection.texture,
      envMapIntensity: 0.3,
    });
    const liquidProfile = [
      [0, 0.0565],
      [0.02, 0.0565],
      [0.04, 0.0565],
      [0.0474, 0.05655],
      [0.04835, 0.0568],
      [0.0486, 0.0571],
    ];
    lathe(liquidProfile.reverse(), teaMaterial, 0, 0, 0, cup, mobile ? 48 : 64, false).name = 'cup1-half-full-tea';
    const secondService = service.clone(true);
    secondService.position.set(0.12, 0, 0.12);
    secondService.traverse((part) => {
      part.name = part.name.replace(/^cup1-/, 'cup2-');
    });
    tea.add(secondService);

    const teapot = group(0.38, 0, -0.1, tea);
    teapot.name = 'teapot-porcelain';
    // Ring foot, rounded belly and a smaller neck with a gilt rim.
    porcelainSection(
      'teapot-body',
      [0, 0.004],
      [
        [0.049, 0.004],
        [0.052, 0.004, 0.054, 0.002, 0.055, 0, 4],
        [0.061, 0],
        [0.066, 0.001, 0.067, 0.004, 0.066, 0.006, 4, 1],
        [0.066, 0.012, 0.071, 0.019, 0.077, 0.024, 5],
        [0.094, 0.036, 0.105, 0.052, 0.105, 0.079, 12],
        [0.106, 0.104, 0.092, 0.12, 0.077, 0.13, 12],
        [0.074, 0.132, 0.071, 0.133, 0.069, 0.134, 3, 2],
        [0.066, 0.136, 0.064, 0.139, 0.064, 0.142, 5],
        [0.065, 0.145],
        [0.064, 0.147, 0.061, 0.148, 0.059, 0.148, 4, 1],
        [0.056, 0.146],
        [0.056, 0.137],
        [0, 0.137],
      ],
      teapot,
    );
    porcelainSection(
      'teapot-seated-lid',
      [0, 0.14],
      [
        [0.052, 0.14],
        [0.055, 0.142],
        [0.055, 0.149],
        [0.061, 0.149],
        [0.065, 0.149, 0.066, 0.153, 0.064, 0.155, 5, 1],
        [0.057, 0.161, 0.048, 0.17, 0.035, 0.174, 9],
        [0.026, 0.177, 0.016, 0.178, 0.01, 0.178, 5],
        [0, 0.178],
      ],
      teapot,
    );
    porcelainSection(
      'teapot-gilt-finial',
      [0, 0.177],
      [
        [0.012, 0.177],
        [0.014, 0.179],
        [0.013, 0.182, 0.009, 0.182, 0.008, 0.185, 4],
        [0.008, 0.188],
        [0.01, 0.19, 0.016, 0.19, 0.016, 0.197, 5, 1],
        [0.016, 0.205, 0.01, 0.212, 0, 0.212, 8, 1],
      ],
      teapot,
    );

    // Sweep a porcelain profile along the gooseneck, turning it back into
    // the opening to give the gilt lip and the bore their own surfaces.
    const spoutPath = new THREE.CatmullRomCurve3(
      [
        [-0.077, 0.09, 0],
        [-0.109, 0.088, 0],
        [-0.149, 0.101, 0],
        [-0.172, 0.139, 0],
        [-0.193, 0.17, 0],
        [-0.211, 0.181, 0],
      ].map(V3),
      false,
      'centripetal',
    );
    const spout = porcelainSection(
      'teapot-open-gooseneck',
      [0.023, 0],
      [
        [0.025, 0.06],
        [0.023, 0.16],
        [0.019, 0.26],
        [0.016, 0.36],
        [0.014, 0.46],
        [0.0118, 0.56],
        [0.01, 0.66],
        [0.009, 0.76],
        [0.0085, 0.84],
        [0.009, 0.92],
        [0.0104, 0.97],
        [0.0108, 0.986],
        [0.0102, 0.998, 1],
        [0.0081, 1, 1],
        [0.0073, 0.988],
        [0.0071, 0.955],
        [0.0067, 0.91, 3],
        [0, 0.9, 3],
      ],
      teapot,
    );
    const spoutPositions = spout.geometry.attributes.position;
    const crossSections = spout.geometry.parameters.points.length;
    for (let row = 0; row < crossSections; row++) {
      const distance = spoutPositions.getY(row);
      const center = spoutPath.getPoint(distance),
        tangent = spoutPath.getTangent(distance);
      for (let i = row; i < spoutPositions.count; i += crossSections) {
        const x = spoutPositions.getX(i),
          z = spoutPositions.getZ(i);
        spoutPositions.setXYZ(i, center.x + tangent.y * x, center.y - tangent.x * x, z);
      }
    }
    spout.geometry.computeVertexNormals();
    const spoutNormals = spout.geometry.attributes.normal;
    for (let row = 0; row < crossSections; row++) {
      const last = spoutNormals.count - crossSections + row;
      const normal = new THREE.Vector3()
        .fromBufferAttribute(spoutNormals, row)
        .add(new THREE.Vector3().fromBufferAttribute(spoutNormals, last))
        .normalize();
      spoutNormals.setXYZ(row, normal.x, normal.y, normal.z);
      spoutNormals.setXYZ(last, normal.x, normal.y, normal.z);
    }

    const handle = carvedSweep(
      [
        [0.075, 0.127, 0],
        [0.108, 0.143, 0],
        [0.141, 0.136, 0],
        [0.154, 0.111, 0],
        [0.143, 0.074, 0],
        [0.114, 0.048, 0],
        [0.08, 0.042, 0],
      ],
      [0.01, 0.009, 0.008, 0.008, 0.007, 0.008, 0.01],
      [0.01, 0.009, 0.007, 0.007, 0.007, 0.008, 0.01],
      china,
      teapot,
      mobile ? 32 : 48,
      12,
    );
    handle.solid.name = 'teapot-c-handle';
    const giltLine = Array.from({ length: 27 }, (_, i) => {
      const section = handle.at(0.13 + (i / 26) * 0.72);
      return [section.c.x, section.c.y, section.c.z + section.depth + 0.0005];
    });
    tube(giltLine, 0.0014, gold, teapot, { steps: 26, seg: 6, shadow: false }).name = 'teapot-handle-gilding';
  }
  spot('sofa', 'le salon', '沙发', { scene: 'sofa' }, sofa, [-2.3, 1.55, 1.1]);
  spot('table', 'la table basse', '茶几', { scene: 'table' }, t, [-2.3, 0.33, 2.67]);
  // 便签板 + 日历
  const pin = group(-2.9, 2.6, 0.04);
  frameRect(0, 0, 0.74, 0.94, 0.04, 0.03, M.ivory, pin, 0);
  box(0.66, 0.86, 0.012, M.blush, 0, 0, 0.0, pin, false);
  [
    [-0.18, 0.22, M.paper],
    [0.16, 0.12, M.cream],
    [-0.04, -0.22, M.paper],
    [0.19, -0.24, M.paper],
  ].forEach(([x, y, m]) => {
    const n = box(0.17, 0.15, 0.006, m, x, y, 0.012, pin, false);
    n.rotation.z = (Math.random() - 0.5) * 0.3;
    sph(0.01, M.gold, x, y + 0.06, 0.018, pin, false);
  });
  ribbonBow(M.rose, M.gold, 0.23, 0.28, 0.018, pin, 0.6);
  spot('pinboard', 'les notes', '便签', { route: 'memos' }, pin, [-2.9, 3.25, 0.1], 'room', true);
  const cal = group(-1.75, 2.5, 0.04);
  box(0.42, 0.58, 0.012, M.paper, 0, 0, 0, cal);
  box(0.42, 0.15, 0.014, M.rose, 0, 0.215, 0, cal, false);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++)
      box(0.045, 0.045, 0.003, M.ink, -0.15 + j * 0.06, 0.09 - i * 0.07, 0.008, cal, false);
  torus(0.03, 0.005, M.rose, 0.03, -0.05, 0.01, cal);
  torus(0.012, 0.004, M.gold, 0, 0.3, 0.01, cal);
  spot('calendar', 'le calendrier', '日程', { route: 'calendar' }, cal, [-1.75, 3.0, 0.1], 'room', true);
}
