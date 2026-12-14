import * as T from './vendor/three.js';
// Keep per-object picking and emissive highlights intact. Leave articulated meshes alone.
export function batch(scene, spots) {
  scene.updateMatrixWorld(true);
  const roots = new Map(spots.map((s) => [s.group, s.id]));
  const batches = new Map();
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.material.transparent || Array.isArray(o.material) || o.children.length)
      return;
    let root = o;
    while (root.parent && !roots.has(root)) root = root.parent;
    if (
      ['cat'].includes(roots.get(root)) ||
      o === root ||
      o.parent.name === 'hearth'
    )
      return;
    const geo = o.geometry;
    if (
      !geo.attributes.normal ||
      !geo.attributes.uv ||
      geo.attributes.color ||
      geo.attributes.position.count > 3500 ||
      o.matrixWorld.determinant() < 0
    )
      return;
    const x = o.matrixWorld.elements[12];
    const key = [
      root.id,
      root === scene ? Math.floor(x / 3) : 0,
      o.material.id,
      o.castShadow,
      o.receiveShadow,
    ].join('/');
    if (!batches.has(key)) batches.set(key, { root, list: [] });
    batches.get(key).list.push(o);
  });
  for (const { root, list } of batches.values()) {
    if (list.length < 3) continue;
    const inv = root.matrixWorld.clone().invert(),
      positions = [],
      normals = [],
      uv = [],
      indices = [];
    for (const m of list) {
      const geo = m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)),
        a = geo.attributes;
      const off = positions.length / 3;
      for (const [key, arr] of [
        ['position', positions],
        ['normal', normals],
        ['uv', uv],
      ])
        for (const v of a[key].array) arr.push(v);
      const count = geo.index?.count || a.position.count;
      for (let i = 0; i < count; i++) indices.push(off + (geo.index ? geo.index.getX(i) : i));
      m.removeFromParent();
      geo.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeBoundingSphere();
    const merged = new T.Mesh(g, list[0].material);
    merged.castShadow = list[0].castShadow;
    merged.receiveShadow = list[0].receiveShadow;
    root.add(merged);
  }
}
