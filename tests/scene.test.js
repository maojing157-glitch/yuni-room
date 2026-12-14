import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.js';
import { batch } from '../dist/batch.js';
import { pixelRatio } from '../dist/resolution.js';

test('batching preserves world positions, shadows and independent picking targets', () => {
  const scene = new T.Scene();
  const material = new T.MeshBasicMaterial();
  const box = new T.BoxGeometry();
  const spots = ['desk', 'piano'].map((id, index) => {
    const group = new T.Group();
    group.position.set(4 * index, 1, -2);
    group.rotation.y = Math.PI / 6;
    scene.add(group);
    const shelf = new T.Group();
    shelf.position.y = 1;
    group.add(shelf);
    for (const x of [-1.5, 0, 1.5]) {
      const mesh = new T.Mesh(box, material);
      mesh.position.x = x;
      mesh.castShadow = true;
      shelf.add(mesh);
    }
    return { id, group };
  });
  const bounds = group => new T.Box3().setFromObject(group, true);
  const before = spots.map(({ group }) => bounds(group));
  batch(scene, spots);
  scene.updateMatrixWorld(true);
  for (const [i, { group }] of spots.entries()) {
    const after = bounds(group);
    for (const corner of ['min', 'max']) {
      assert.ok(after[corner].distanceTo(before[i][corner]) < 1e-5);
    }
    const ray = new T.Raycaster(new T.Vector3(i * 4, 2, 5), new T.Vector3(0, 0, -1));
    const hits = ray.intersectObject(scene, true);
    assert.ok(hits.length);
    const mesh = hits[0].object;
    assert.equal(mesh.parent, group);
    assert.equal(mesh.material, material);
    assert.equal(mesh.castShadow, true);
    assert.equal(mesh.geometry.index.count, 3 * box.index.count);
  }
});

test('transparent meshes and mirrored parts remain separate', () => {
  const scene = new T.Scene();
  const glass = new T.MeshBasicMaterial({ transparent: true });
  const solid = new T.MeshBasicMaterial();
  for (let i = 0; i < 3; i++) {
    scene.add(new T.Mesh(new T.BoxGeometry(), glass));
    const mirrored = new T.Mesh(new T.BoxGeometry(), solid);
    mirrored.scale.x = -1;
    scene.add(mirrored);
  }
  const parts = [...scene.children];
  batch(scene, []);
  assert.equal(scene.children.length, parts.length);
  for (const part of parts) assert.equal(part.parent, scene);
});

test('pixel ratio sharpens small displays and limits the render buffer on 4K displays', () => {
  globalThis.devicePixelRatio = 1;
  assert.equal(pixelRatio(800, 600), 1.25);
  globalThis.devicePixelRatio = 4;
  assert.equal(pixelRatio(390, 844), 3);
  const pixels = 3840 * 2160 * pixelRatio(3840, 2160) ** 2;
  assert.ok(Math.abs(pixels - 6300000) < 1);
});
