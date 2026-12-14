import * as THREE from '../vendor/three.js';
import { scene, mobile } from '../engine.js';
import {
  std,
  M,
  mkRng,
  tex,
  normalFromHeight,
  mesh,
  box,
  rbox,
  cyl,
  sph,
  cap,
  torus,
  group,
  V3,
  tube,
  lathe,
  frameRect,
  shell,
  spot,
} from './kit.js';
// ---- 书桌（法式洛可可写字台）+ 椭圆软包弯腿椅 + 桌上小物 ----
const DESK = { x: 2.6, z: 1.9 };
{
  const g = group(DESK.x, 0, DESK.z),
    topY = 0.77;
  const lacquer = std(0xf8f1e7, 0.44, { metalness: 0.02 }); // 暖奶白温润漆面
  const velvet = std(0xe2adb8, 0.84); // 浅藕粉软包面料
  // 变截面 S 形洛可可弯腿 + 腿底小卷脚
  function rococoLeg(h, x, z, sx, sz, scaleR = 1, pGrp = g) {
    const lg = group(x, 0, z, pGrp);
    lg.rotation.y = sx > 0 ? (sz > 0 ? -0.15 : Math.PI / 2 + 0.15) : sz > 0 ? -Math.PI / 2 + 0.15 : Math.PI - 0.15;
    const k = h / 0.66;
    const curve = new THREE.CatmullRomCurve3([
      V3([0, h, 0]),
      V3([0.032 * k, h * 0.84, 0.032 * k]),
      V3([0.082 * k, h * 0.64, 0.082 * k]),
      V3([0.042 * k, h * 0.38, 0.042 * k]),
      V3([-0.008 * k, h * 0.15, -0.008 * k]),
      V3([0.036 * k, 0.032, 0.036 * k]),
    ]);
    const steps = 28,
      seg = 14,
      frames = curve.computeFrenetFrames(steps, false),
      pos = [],
      idx = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        p = curve.getPointAt(t),
        N = frames.normals[i],
        B = frames.binormals[i];
      const rad = (0.044 * Math.pow(1 - t, 0.55) + 0.015 + (t > 0.82 ? (t - 0.82) * 0.055 : 0)) * scaleR;
      for (let j = 0; j <= seg; j++) {
        const a = (j / seg) * Math.PI * 2,
          ca = Math.cos(a),
          sa = Math.sin(a);
        pos.push(
          p.x + (N.x * ca + B.x * sa) * rad,
          p.y + (N.y * ca + B.y * sa) * rad,
          p.z + (N.z * ca + B.z * sa) * rad,
        );
      }
    }
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < seg; j++) {
        const a = i * (seg + 1) + j,
          b = a + seg + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    mesh(geo, lacquer, 0, 0, 0, lg);
    // 膝部雕饰线 + 底部小卷脚（volute scroll）与香槟金脚套
    tube(
      [
        [0.052 * k, h * 0.76, 0.052 * k],
        [0.092 * k, h * 0.64, 0.092 * k],
        [0.062 * k, h * 0.5, 0.062 * k],
      ],
      0.005 * scaleR,
      M.gold,
      lg,
      { steps: 12, shadow: false },
    );
    const scroll = torus(0.022 * scaleR, 0.009 * scaleR, lacquer, 0.048 * k, 0.028, 0.048 * k, lg, Math.PI * 1.45);
    scroll.rotation.y = Math.PI / 4;
    sph(0.016 * scaleR, M.gold, 0.062 * k, 0.018, 0.062 * k, lg).scale.set(1.2, 0.85, 1.2);
    return lg;
  }
  // 倒圆角微弧前缘桌面（顶面严格保持在 topY = 0.77）
  const ts = new THREE.Shape(),
    hw = 0.84,
    hd = 0.41,
    cr = 0.08;
  ts.moveTo(-hw + cr, -hd);
  ts.lineTo(hw - cr, -hd);
  ts.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  ts.lineTo(hw, hd - cr);
  ts.quadraticCurveTo(hw, hd, hw - cr, hd);
  ts.bezierCurveTo(0.35, hd + 0.032, -0.35, hd + 0.032, -hw + cr, hd);
  ts.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  ts.lineTo(-hw, -hd + cr);
  ts.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
  const topGeo = new THREE.ExtrudeGeometry(ts, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.016,
    bevelSegments: 5,
  });
  topGeo.rotateX(Math.PI / 2);
  mesh(topGeo, lacquer, 0, topY - 0.012, 0, g);
  const rimPts = ts.getPoints(48).map((p) => [p.x * 1.012, topY - 0.026, p.y * 1.012]);
  tube(rimPts, 0.0055, M.gold, g, { steps: 40, closed: true, shadow: false });
  // 波浪曲线桌裙（前、后、两侧挤出波浪下沿）
  const apronY = topY - 0.038;
  [-1, 1].forEach((side) => {
    const az = side * 0.375,
      as = new THREE.Shape();
    as.moveTo(-0.74, 0);
    as.lineTo(0.74, 0);
    as.lineTo(0.74, -0.21);
    as.bezierCurveTo(0.58, -0.22, 0.46, -0.155, 0.28, -0.155);
    as.bezierCurveTo(0.14, -0.155, 0.08, -0.115, 0, -0.115);
    as.bezierCurveTo(-0.08, -0.115, -0.14, -0.155, -0.28, -0.155);
    as.bezierCurveTo(-0.46, -0.155, -0.58, -0.22, -0.74, -0.21);
    as.closePath();
    const ag = new THREE.ExtrudeGeometry(as, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    ag.translate(0, 0, -0.013);
    mesh(ag, lacquer, 0, apronY, az, g);
    if (side > 0) {
      const wavePts = [
        [-0.73, apronY - 0.208, az + 0.016],
        [-0.52, apronY - 0.185, az + 0.016],
        [-0.28, apronY - 0.155, az + 0.016],
        [0, apronY - 0.115, az + 0.016],
        [0.28, apronY - 0.155, az + 0.016],
        [0.52, apronY - 0.185, az + 0.016],
        [0.73, apronY - 0.208, az + 0.016],
      ];
      tube(wavePts, 0.005, M.gold, g, { steps: 40, shadow: false });
      shell(M.gold, 0, apronY - 0.108, az + 0.02, g, 0.34);
    }
  });
  [-1, 1].forEach((side) => {
    const sx = side * 0.735,
      ss = new THREE.Shape();
    ss.moveTo(-0.37, 0);
    ss.lineTo(0.37, 0);
    ss.lineTo(0.37, -0.21);
    ss.bezierCurveTo(0.18, -0.21, 0.12, -0.145, 0, -0.145);
    ss.bezierCurveTo(-0.12, -0.145, -0.18, -0.21, -0.37, -0.21);
    ss.closePath();
    const sg = new THREE.ExtrudeGeometry(ss, { depth: 0.026, bevelEnabled: false });
    sg.translate(0, 0, -0.013);
    sg.rotateY(Math.PI / 2);
    mesh(sg, lacquer, sx, apronY, 0, g);
  });
  box(1.46, 0.02, 0.74, lacquer, 0, apronY - 0.15, 0, g); // 抽屉底衬板
  // 三只凸起线框抽屉面板 + 香槟金洛可可小拉手
  [
    [-0.46, 0.38, 0.092, apronY - 0.078],
    [0, 0.34, 0.066, apronY - 0.058],
    [0.46, 0.38, 0.092, apronY - 0.078],
  ].forEach(([dx, dw, dh, dy]) => {
    rbox(dw, dh, 0.016, 0.012, lacquer, dx, dy, 0.392, g);
    frameRect(dx, dy, dw - 0.03, dh - 0.024, 0.009, 0.006, M.gold, g, 0.401);
    [-0.048, 0.048].forEach((hx) => sph(0.008, M.gold, dx + hx, dy + 0.004, 0.406, g, false));
    tube(
      [
        [dx - 0.048, dy + 0.004, 0.408],
        [dx - 0.024, dy - 0.018, 0.418],
        [dx, dy - 0.022, 0.42],
        [dx + 0.024, dy - 0.018, 0.418],
        [dx + 0.048, dy + 0.004, 0.408],
      ],
      0.0045,
      M.gold,
      g,
      { steps: 16, shadow: false },
    );
  });
  [
    [-0.72, -0.34],
    [0.72, -0.34],
    [-0.72, 0.34],
    [0.72, 0.34],
  ].forEach(([x, z]) => rococoLeg(0.69, x, z, Math.sign(x), Math.sign(z), 1));
  // 椭圆软包洛可可弯腿椅（原位 ch: 0, 0, 0.9）
  const ch = group(0, 0, 0.9, g);
  const cs = new THREE.Shape();
  cs.moveTo(-0.21, -0.2);
  cs.bezierCurveTo(-0.08, -0.235, 0.08, -0.235, 0.21, -0.2);
  cs.quadraticCurveTo(0.255, -0.19, 0.25, -0.13);
  cs.lineTo(0.23, 0.16);
  cs.quadraticCurveTo(0.22, 0.22, 0.16, 0.225);
  cs.bezierCurveTo(0.06, 0.235, -0.06, 0.235, -0.16, 0.225);
  cs.quadraticCurveTo(-0.22, 0.22, -0.23, 0.16);
  cs.lineTo(-0.25, -0.13);
  cs.quadraticCurveTo(-0.255, -0.19, -0.21, -0.2);
  // 暖奶白弧形座框 + 香槟金细压线
  const railGeo = new THREE.ExtrudeGeometry(cs, {
    depth: 0.046,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 3,
  });
  railGeo.rotateX(Math.PI / 2);
  mesh(railGeo, lacquer, 0, 0.442, 0, ch);
  const cRim = cs.getPoints(36).map((p) => [p.x * 1.015, 0.444, p.y * 1.015]);
  tube(cRim, 0.0045, M.gold, ch, { steps: 30, closed: true, shadow: false });
  shell(M.gold, 0, 0.408, 0.238, ch, 0.22);
  shell(M.gold, 0, 0.408, -0.238, ch, 0.22);
  // 圆角厚实浅藕粉软包坐垫（带饱满鼓起弧面）
  const padGeo = new THREE.ExtrudeGeometry(cs, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: 5,
  });
  padGeo.rotateX(Math.PI / 2);
  const seatPad = mesh(padGeo, velvet, 0, 0.488, 0, ch);
  seatPad.scale.set(0.94, 1, 0.94);
  const seatCrown = sph(0.21, velvet, 0, 0.492, 0, ch);
  seatCrown.scale.set(1.06, 0.22, 0.96);
  // 四条 S 形弯腿 + 腿底小卷脚
  [
    [-0.215, -0.185],
    [0.215, -0.185],
    [-0.205, 0.185],
    [0.205, 0.185],
  ].forEach(([x, z]) => rococoLeg(0.425, x, z, Math.sign(x), Math.sign(z), 0.68, ch));
  // 椭圆软包靠背（S 形侧立柱 + 暖奶白椭圆外框 + 前后双圈香槟金细线脚 + 凸起浅藕粉软垫）
  const bk = group(0, 0.45, 0.205, ch);
  bk.rotation.x = 0.15;
  [-1, 1].forEach((s) => {
    tube(
      [
        [s * 0.175, -0.02, 0],
        [s * 0.205, 0.09, 0.012],
        [s * 0.225, 0.22, 0.004],
        [s * 0.21, 0.33, 0],
      ],
      0.016,
      lacquer,
      bk,
      { steps: 18 },
    );
  });
  const ovalFrame = torus(0.235, 0.024, lacquer, 0, 0.37, 0, bk);
  ovalFrame.scale.set(0.96, 1.24, 0.78);
  [-1, 1].forEach((dir) => {
    const goldRing = torus(0.212, 0.0055, M.gold, 0, 0.37, dir * 0.017, bk);
    goldRing.scale.set(0.96, 1.24, 1);
  });
  const backCushion = sph(0.214, velvet, 0, 0.37, 0, bk);
  backCushion.scale.set(0.95, 1.23, 0.28);
  shell(M.gold, 0, 0.685, 0, bk, 0.3);
  // 桌上：日记+钢笔、账本、茶杯碟勺、切面墨水瓶与火漆章（无植物）
  // 1) 摊开日记本 + 钢笔（原位 jr）
  const jr = group(-0.32, topY + 0.003, 0.12, g);
  jr.rotation.y = 0.08;
  jr.name = 'open-journal';
  {
    const grain = tex(
      192,
      192,
      (ctx, w, h) => {
        const random = mkRng(517);
        ctx.fillStyle = '#888';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2500; i++) {
          const tone = Math.round(103 + random() * 66);
          ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
          ctx.fillRect(random() * w, random() * h, 0.6 + random() * 2, 0.7 + random() * 1.7);
        }
      },
      { rep: [2, 3], color: false },
    );
    const leather = std(0xb97186, 0.67, { bumpMap: grain, bumpScale: 0.00035 });
    const spineLeather = std(0x985c71, 0.77);
    const silk = new THREE.MeshPhysicalMaterial({
      color: 0xb46b83,
      roughness: 0.57,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xe7aec0),
      side: THREE.DoubleSide,
    });
    const cover = new THREE.Shape(),
      a = 0.13,
      b = 0.177,
      r = 0.01;
    cover.moveTo(-a + r, -b);
    cover.lineTo(a - r, -b);
    cover.quadraticCurveTo(a, -b, a, -b + r);
    cover.lineTo(a, b - r);
    cover.quadraticCurveTo(a, b, a - r, b);
    cover.lineTo(-a + r, b);
    cover.quadraticCurveTo(-a, b, -a, b - r);
    cover.lineTo(-a, -b + r);
    cover.quadraticCurveTo(-a, -b, -a + r, -b);
    const coverGeo = new THREE.ExtrudeGeometry(cover, {
      depth: 0.006,
      bevelEnabled: true,
      bevelSize: 0.0015,
      bevelThickness: 0.0015,
      bevelSegments: 2,
      curveSegments: 6,
    });
    coverGeo.rotateX(-Math.PI / 2);
    // ExtrudeGeometry uses world-sized UVs on the broad faces. Normalize those for the leather grain.
    const coverUV = coverGeo.attributes.uv,
      coverPosition = coverGeo.attributes.position;
    for (let i = 0; i < coverUV.count; i++) {
      coverUV.setXY(i, coverPosition.getX(i) / (2 * a) + 0.5, coverPosition.getZ(i) / (2 * b) + 0.5);
    }
    [-1, 1].forEach((side) => {
      mesh(coverGeo, leather, side * 0.135, -0.0015, 0, jr).name = 'journal-leather-board';
      const line = cover
        .getSpacedPoints(32)
        .slice(0, -1)
        .map((p) => [side * 0.135 + p.x * 0.979, 0.0061, p.y * 0.984]);
      tube(line, 0.0009, M.gold, jr, { steps: 36, seg: 5, closed: true, shadow: false }).name =
        'journal-cover-rule';
    });
    const spine = cyl(0.012, 0.012, 0.354, spineLeather, 0, 0.0056, 0, jr, 18);
    spine.rotation.x = Math.PI / 2;
    spine.scale.z = 0.71;
    spine.name = 'journal-spine';

    const pageEdges = tex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#eedacc';
      ctx.fillRect(0, 0, w, h);
      const random = mkRng(319);
      for (let y = 3; y < h - 1; y += 3 + random() * 3) {
        ctx.strokeStyle = random() > 0.2 ? '#bba09266' : '#fff9ee88';
        ctx.lineWidth = 0.6 + random() * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + Math.sin(y) * 1.2);
        ctx.stroke();
      }
    });
    const edgeMaterial = std(0xffffff, 0.92, { map: pageEdges, side: THREE.DoubleSide });
    const paperBase = std(0xffeed9, 0.95);
    const steps = mobile ? 16 : 24;
    function paperPoint(side, u, v, topLeaf) {
      const depth = 2 * v - 1;
      const corner = Math.pow(u, 8) * Math.pow(Math.abs(depth), 12);
      const curl = topLeaf && side === 1 ? 0.01 * Math.pow(u, 8) * Math.pow(v, 10) : 0;
      const x = side * (0.004 + 0.245 * u - 0.006 * corner);
      const y =
        0.013 +
        0.018 * Math.pow(Math.sin(Math.PI * u), 0.9) +
        0.003 * u +
        0.0009 * Math.sin(Math.PI * v) +
        curl +
        (topLeaf ? 0.0008 : 0);
      const z = 0.164 * depth * (1 - 0.03 * Math.pow(u, 8));
      return [x, y, z];
    }
    function paperSurface(side, topLeaf) {
      const geometry = new THREE.PlaneGeometry(1, 1, steps, steps);
      const position = geometry.attributes.position,
        uv = geometry.attributes.uv;
      for (let i = 0; i < position.count; i++) {
        const u = side === 1 ? uv.getX(i) : 1 - uv.getX(i);
        position.setXYZ(i, ...paperPoint(side, u, 1 - uv.getY(i), topLeaf));
      }
      geometry.computeVertexNormals();
      return geometry;
    }
    function bindPageEdges(side) {
      const perimeter = [];
      for (let i = 0; i < steps; i++) perimeter.push([i / steps, 0]);
      for (let i = 0; i < steps; i++) perimeter.push([1, i / steps]);
      for (let i = 0; i < steps; i++) perimeter.push([1 - i / steps, 1]);
      for (let i = 0; i < steps; i++) perimeter.push([0, 1 - i / steps]);
      perimeter.push(perimeter[0]);
      const points = [],
        uv = [],
        indices = [];
      perimeter.forEach(([u, v], index) => {
        const [x, y, z] = paperPoint(side, u, v, false);
        points.push(x, 0.006, z, x, y, z);
        uv.push(index / steps, 0, index / steps, 1);
        if (index === 0) return;
        const j = index * 2;
        indices.push(j - 2, j, j - 1, j - 1, j, j + 1);
      });
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      mesh(geometry, edgeMaterial, 0, 0, 0, jr, false).name = 'journal-layered-edges';
    }
    function makeRuledPage(side) {
      const isLeft = side < 0;
      const map = tex(384, 512, (ctx, w, h) => {
        const gradient = ctx.createLinearGradient(0, 0, w, 0);
        gradient.addColorStop(0, isLeft ? '#f8ecdc' : '#d8b8a4');
        gradient.addColorStop(0.22, '#fff3e1');
        gradient.addColorStop(0.78, '#fff3e1');
        gradient.addColorStop(1, isLeft ? '#d8b8a4' : '#f8ecdc');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
        const random = mkRng(isLeft ? 214 : 215);
        ctx.fillStyle = 'rgba(112, 81, 74, .11)';
        for (let i = 0; i < 1200; i++) ctx.fillRect(random() * w, random() * h, 1.4, 0.5);
        ctx.strokeStyle = 'rgba(137, 97, 91, .40)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let y = 145; y <= 444; y += 22) {
          ctx.moveTo(52, y);
          ctx.lineTo(w - 52, y);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(170, 121, 129, .56)';
        ctx.lineWidth = 1.1;
        const margin = isLeft ? w - 78 : 78;
        ctx.beginPath();
        ctx.moveTo(margin, 136);
        ctx.lineTo(margin, 447);
        ctx.stroke();
        ctx.fillStyle = '#86626a';
        ctx.textAlign = 'center';
        if (isLeft) {
          ctx.font = 'italic 45px Georgia, Times New Roman, serif';
          ctx.fillText('le journal', w / 2, 97);
        } else {
          ctx.font = 'italic 24px Georgia, Times New Roman, serif';
          ctx.fillText('la maison', w / 2, 97);
        }
        ctx.strokeStyle = '#ba9462';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(w * 0.37, 111);
        ctx.lineTo(w * 0.63, 111);
        ctx.stroke();
      });
      return std(0xffffff, 0.91, { map, side: THREE.DoubleSide });
    }
    for (const side of [-1, 1]) {
      bindPageEdges(side);
      mesh(paperSurface(side, false), paperBase, 0, 0, 0, jr, false).name = 'journal-page-block';
      mesh(paperSurface(side, true), makeRuledPage(side), 0, 0, 0, jr).name = 'journal-ruled-leaf';
    }
    const ribbonPath = new THREE.CatmullRomCurve3(
      [
        [0.001, 0.017, 0.127],
        [0.001, 0.017, 0.161],
        [-0.01, 0.012, 0.181],
        [-0.02, 0.003, 0.204],
        [-0.046, -0.0017, 0.235],
      ].map(V3),
      false,
      'centripetal',
    );
    const ribbon = new THREE.PlaneGeometry(1, 1, 2, 18);
    const ribbonPosition = ribbon.attributes.position,
      ribbonUV = ribbon.attributes.uv;
    for (let i = 0; i < ribbonPosition.count; i++) {
      const u = ribbonUV.getX(i),
        v = 1 - ribbonUV.getY(i);
      const p = ribbonPath.getPoint(v);
      const twist = 0.0009 * Math.sin(v * Math.PI * 2);
      ribbonPosition.setXYZ(i, p.x + (u - 0.5) * 0.015, p.y + twist * (u - 0.5), p.z);
    }
    ribbon.computeVertexNormals();
    mesh(ribbon, silk, 0, 0, 0, jr, false).name = 'journal-silk-bookmark';
  }
  const pen = group(0.11, 0.043, 0.055, jr);
  pen.rotation.set(0, 0.52, -0.06);
  const penBody = lathe(
    [
      [0, 0],
      [0.0055, 0.008],
      [0.007, 0.05],
      [0.0072, 0.095],
      [0.0062, 0.128],
      [0, 0.135],
    ],
    M.black,
    0,
    0,
    0,
    pen,
    16,
  );
  penBody.rotation.z = -Math.PI / 2;
  cyl(0.0076, 0.0076, 0.008, M.gold, 0.082, 0, 0, pen, 16).rotation.z = Math.PI / 2;
  tube(
    [
      [0.122, 0.007, 0],
      [0.092, 0.0095, 0],
      [0.086, 0.0075, 0],
    ],
    0.0016,
    M.gold,
    pen,
    { steps: 10, shadow: false },
  );
  cyl(0.0052, 0.0032, 0.018, M.black, -0.009, 0, 0, pen, 14).rotation.z = Math.PI / 2;
  const nib = cyl(0, 0.0034, 0.018, M.gold, -0.026, 0, 0, pen, 4);
  nib.rotation.z = Math.PI / 2;
  nib.scale.y = 0.35;
  spot(
    'journal',
    'le journal',
    '日记',
    { route: 'diary' },
    jr,
    [DESK.x - 0.32, topY + 0.02, DESK.z + 0.32],
    'desk',
  );
  // 2) 硬壳收支账本（原位 lg）
  const lg = group(0.14, topY + 0.003, 0.18, g);
  lg.rotation.y = -0.05;
  lg.name = 'closed-ledger';
  {
    function board(width, length, height, radius, bevel = 0.0014) {
      const a = width / 2,
        b = length / 2,
        r = radius,
        shape = new THREE.Shape();
      shape.moveTo(-a + r, -b);
      shape.lineTo(a - r, -b);
      shape.quadraticCurveTo(a, -b, a, -b + r);
      shape.lineTo(a, b - r);
      shape.quadraticCurveTo(a, b, a - r, b);
      shape.lineTo(-a + r, b);
      shape.quadraticCurveTo(-a, b, -a, b - r);
      shape.lineTo(-a, -b + r);
      shape.quadraticCurveTo(-a, -b, -a + r, -b);
      shape.closePath();
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: height,
        bevelEnabled: true,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelSegments: 2,
        curveSegments: 6,
      });
      geometry.rotateX(-Math.PI / 2);
      const uv = geometry.attributes.uv,
        p = geometry.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / width + 0.5, 0.5 - p.getZ(i) / length);
      return geometry;
    }

    const grain = tex(
      160,
      160,
      (ctx, w, h) => {
        const random = mkRng(810);
        ctx.fillStyle = '#8f8f8f';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2800; i++) {
          const tone = Math.round(112 + 67 * random());
          ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
          ctx.fillRect(random() * w, random() * h, 1.3 + random() * 1.4, 0.6 + random() * 1.5);
        }
      },
      { color: false, rep: [2, 3] },
    );
    const coverMap = tex(384, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#ad788b');
      g.addColorStop(0.48, '#c995a7');
      g.addColorStop(1, '#b78096');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // Frame and lettering are printed onto the leather, with no coplanar geometry.
      function frame(inset, stroke, lineWidth) {
        const size = 14,
          a = inset,
          b = w - inset,
          c = h - inset;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo(a + size, a);
        ctx.lineTo(b - size, a);
        ctx.lineTo(b, a + size);
        ctx.lineTo(b, c - size);
        ctx.lineTo(b - size, c);
        ctx.lineTo(a + size, c);
        ctx.lineTo(a, c - size);
        ctx.lineTo(a, a + size);
        ctx.closePath();
        ctx.stroke();
      }
      frame(24, '#efd3a1', 2.4);
      frame(35, '#85556a90', 1.3);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5dfb4';
      ctx.shadowColor = '#693d50';
      ctx.shadowOffsetY = 1.5;
      ctx.font = 'italic 60px Georgia, Times New Roman, serif';
      ctx.fillText('le carnet', w / 2 - 11, h * 0.44);
      ctx.font = '22px Georgia, Times New Roman, serif';
      ctx.fillText('C O M P T E S', w / 2 - 11, h * 0.6);
      const center = w / 2 - 11,
        y = h * 0.505;
      ctx.strokeStyle = '#ebcb92';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(center - 62, y);
      ctx.lineTo(center - 9, y);
      ctx.moveTo(center + 9, y);
      ctx.lineTo(center + 62, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(center, y - 5);
      ctx.lineTo(center + 5, y);
      ctx.lineTo(center, y + 5);
      ctx.lineTo(center - 5, y);
      ctx.closePath();
      ctx.fill();
    });
    const leather = std(0xb68196, 0.68, { bumpMap: grain, bumpScale: 0.00028 });
    const topLeather = std(0xffffff, 0.67, { map: coverMap, bumpMap: grain, bumpScale: 0.00028 });
    const binding = std(0x9f6c83, 0.72, { bumpMap: grain, bumpScale: 0.00025 });
    const brass = std(0xd5ba88, 0.38, { metalness: 0.62 });
    const keyway = std(0x5f3e4b, 0.78);

    const coverGeo = board(0.204, 0.284, 0.006, 0.012);
    mesh(coverGeo, leather, 0, -0.0016, 0, lg).name = 'ledger-back-cover';
    mesh(coverGeo, [topLeather, leather], 0, 0.03, 0, lg).name = 'ledger-foil-cover';

    const paperMap = tex(128, 128, (ctx, w, h) => {
      const random = mkRng(815);
      ctx.fillStyle = '#f0e2d3';
      ctx.fillRect(0, 0, w, h);
      for (let y = 3; y < h; y += 3 + random() * 3) {
        ctx.strokeStyle = random() > 0.22 ? '#c3a69499' : '#fffbf099';
        ctx.lineWidth = 0.65 + random() * 0.7;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + Math.sin(y) * 0.6);
        ctx.stroke();
      }
    });
    const paperGeo = board(0.185, 0.266, 0.024, 0.007, 0.0009);
    const paperUV = paperGeo.attributes.uv,
      paperPos = paperGeo.attributes.position,
      paperNormal = paperGeo.attributes.normal;
    for (let i = 0; i < paperUV.count; i++) {
      const alongEdge =
        Math.abs(paperNormal.getX(i)) > Math.abs(paperNormal.getZ(i))
          ? paperPos.getZ(i) / 0.266
          : paperPos.getX(i) / 0.185;
      paperUV.setXY(i, 0.5 + alongEdge, paperPos.getY(i) / 0.024);
    }
    mesh(paperGeo, std(0xffffff, 0.9, { map: paperMap }), 0.004, 0.0054, 0, lg).name = 'ledger-layered-page-block';
    const spine = cyl(0.02, 0.02, 0.284, binding, -0.096, 0.0178, 0, lg, 18);
    spine.rotation.x = Math.PI / 2;
    spine.scale.set(0.68, 1, 0.9);
    spine.name = 'ledger-rounded-spine';
    const ribGeo = new THREE.TorusGeometry(0.0202, 0.0013, 5, 24, Math.PI);
    for (const z of [-0.101, -0.047, 0.047, 0.101]) {
      const rib = mesh(ribGeo, brass, -0.096, 0.0178, z, lg, false);
      rib.scale.set(0.72, 0.91, 1);
      rib.name = 'ledger-spine-band';
    }

    const guard = new THREE.Shape();
    guard.moveTo(0.079, -0.141);
    guard.lineTo(0.092, -0.141);
    guard.quadraticCurveTo(0.102, -0.141, 0.102, -0.131);
    guard.lineTo(0.102, -0.117);
    guard.lineTo(0.096, -0.121);
    guard.quadraticCurveTo(0.094, -0.132, 0.082, -0.135);
    guard.closePath();
    const guardGeo = new THREE.ExtrudeGeometry(guard, { depth: 0.0018, bevelEnabled: false, curveSegments: 6 });
    guardGeo.rotateX(-Math.PI / 2);
    for (const sign of [-1, 1]) {
      mesh(guardGeo, brass, 0, 0.0371, 0, lg, false).scale.z = sign;
      cyl(0.0017, 0.0017, 0.001, brass, 0.095, 0.0391, sign * 0.134, lg, 8, false);
    }

    mesh(board(0.049, 0.03, 0.0032, 0.004, 0.0008), binding, 0.085, 0.0372, 0, lg).name =
      'ledger-clasp-leather-strap';
    box(0.004, 0.023, 0.029, binding, 0.1087, 0.0261, 0, lg);
    const hinge = cyl(0.003, 0.003, 0.026, brass, 0.109, 0.014, 0, lg, 10);
    hinge.rotation.x = Math.PI / 2;
    hinge.name = 'ledger-clasp-hinge';
    const plate = mesh(board(0.031, 0.024, 0.0025, 0.004, 0.00065), brass, 0.079, 0.0402, 0, lg);
    plate.name = 'ledger-clasp-brass-plate';
    for (const x of [0.067, 0.091]) cyl(0.0014, 0.0014, 0.0009, brass, x, 0.0437, 0, lg, 8, false);
    cyl(0.0023, 0.0023, 0.0007, keyway, 0.079, 0.04355, -0.0017, lg, 10, false);
    box(0.0024, 0.0007, 0.0045, keyway, 0.079, 0.04355, 0.0011, lg, false).name = 'ledger-keyhole';
  }
  spot(
    'ledger',
    'le carnet',
    '收支',
    { route: 'ledger' },
    lg,
    [DESK.x + 0.14, topY + 0.04, DESK.z + 0.32],
    'desk',
  );
  // 5) 法式高足骨瓷茶杯、浅碟与小茶匙（原位 .64, -.2）
  const cup = group(0.64, topY + 0.002, -0.2, g);
  const saucer = lathe(
    [
      [0, 0.003],
      [0.032, 0.001],
      [0.036, 0],
      [0.056, 0.005],
      [0.072, 0.014],
      [0.074, 0.016],
      [0.052, 0.008],
      [0.032, 0.004],
      [0, 0.004],
    ],
    M.cream,
    0,
    0,
    0,
    cup,
    32,
  );
  saucer.material = M.cream.clone();
  saucer.material.side = THREE.DoubleSide;
  torus(0.073, 0.0016, M.gold, 0, 0.0155, 0, cup).rotation.x = Math.PI / 2;
  const bowl = lathe(
    [
      [0, 0.005],
      [0.022, 0.005],
      [0.024, 0.01],
      [0.018, 0.016],
      [0.028, 0.034],
      [0.04, 0.062],
      [0.044, 0.078],
      [0.041, 0.078],
      [0.036, 0.06],
      [0.024, 0.032],
      [0, 0.022],
    ],
    M.cream,
    0,
    0.004,
    0,
    cup,
    28,
  );
  bowl.material = bowl.material.clone();
  bowl.material.side = THREE.DoubleSide;
  torus(0.0425, 0.0016, M.gold, 0, 0.082, 0, cup).rotation.x = Math.PI / 2;
  torus(0.023, 0.0014, M.gold, 0, 0.012, 0, cup).rotation.x = Math.PI / 2;
  cyl(0.037, 0.037, 0.002, std(0xdba882, 0.25), 0, 0.066, 0, cup, 24, false); // 琥珀红茶液面
  tube(
    [
      [0.039, 0.072, 0],
      [0.062, 0.078, 0],
      [0.066, 0.056, 0],
      [0.05, 0.036, 0],
      [0.03, 0.03, 0],
    ],
    0.0032,
    M.cream,
    cup,
    { steps: 18 },
  );
  tube(
    [
      [0.056, 0.077, 0],
      [0.064, 0.082, 0],
    ],
    0.0022,
    M.gold,
    cup,
    { steps: 6, shadow: false },
  );
  const spoon = group(0.022, 0.013, 0.042, cup);
  spoon.rotation.y = 0.45;
  spoon.rotation.z = -0.08;
  sph(0.009, M.gold, -0.028, 0, 0, spoon, false).scale.set(1.45, 0.32, 0.85);
  tube(
    [
      [-0.018, 0.001, 0],
      [0.012, 0.004, 0],
      [0.038, 0.006, 0],
    ],
    0.0015,
    M.gold,
    spoon,
    { steps: 10, shadow: false },
  );
  // 6) 八角切面水晶墨水瓶 + 车旋手柄火漆印章与蜡条（原位 -.62 / -.52）
  const inkSet = group(-0.58, topY + 0.002, -0.22, g);
  lathe(
    [
      [0, 0],
      [0.042, 0],
      [0.046, 0.012],
      [0.044, 0.048],
      [0.022, 0.062],
      [0.024, 0.078],
      [0.018, 0.078],
      [0.018, 0.058],
    ],
    M.glass,
    -0.04,
    0,
    -0.02,
    inkSet,
    8,
    false,
  );
  cyl(0.032, 0.034, 0.028, M.black, -0.04, 0.018, -0.02, inkSet, 8, false); // 瓶内深色墨水体
  lathe(
    [
      [0.018, 0.076],
      [0.026, 0.078],
      [0.026, 0.088],
      [0.022, 0.094],
      [0.016, 0.104],
      [0, 0.108],
    ],
    M.gold,
    -0.04,
    0,
    -0.02,
    inkSet,
    18,
  );
  sph(0.0055, M.gold, -0.04, 0.112, -0.02, inkSet);
  const stamp = group(0.06, 0, 0.03, inkSet);
  cyl(0.019, 0.02, 0.007, M.gold, 0, 0.0035, 0, stamp, 24);
  lathe(
    [
      [0.016, 0.007],
      [0.012, 0.015],
      [0.007, 0.026],
      [0.01, 0.038],
      [0.017, 0.054],
      [0.015, 0.066],
      [0.008, 0.072],
      [0, 0.075],
    ],
    M.cream,
    0,
    0,
    0,
    stamp,
    20,
  );
  torus(0.011, 0.0018, M.gold, 0, 0.02, 0, stamp).rotation.x = Math.PI / 2;
  const wax = rbox(0.014, 0.068, 0.01, 0.003, M.rose, 0.018, 0.005, 0.055, inkSet);
  wax.rotation.x = Math.PI / 2;
  wax.rotation.z = 0.48;
  cyl(0.014, 0.016, 0.003, M.rose, 0.062, 0.0015, 0.068, inkSet, 18);
  cyl(0.01, 0.01, 0.004, M.rose, 0.062, 0.0025, 0.068, inkSet, 16);
  spot('desk', 'le bureau', '书桌', { scene: 'desk' }, g, [DESK.x, 1.4, DESK.z + 0.1]);
}

export { DESK };
