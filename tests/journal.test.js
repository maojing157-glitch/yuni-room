import {test} from 'node:test';
import assert from 'node:assert/strict';
import {list,save,remove} from '../dist/journal.js';

function setup() {
  const storage = Object.create({
    getItem(key) { return this[key] ?? null },
    setItem(key,value) { this[key] = value },
    removeItem(key) { delete this[key] }
  });
  storage.unrelated = 'keep';
  globalThis.localStorage = storage;
  return storage;
}

test('save, case-insensitive search, update, delete only the selected entry',()=>{
  const storage=setup();
  const one=save('  雪天 Piano  ');
  save('钢琴');
  assert.deepEqual(list('PIANO'),[one]);
  assert.equal(list('雪天').length,1);
  const edit=save('窗外',one);
  assert.equal(list('雪天').length,0);
  assert.equal(list().length,2);
  remove(edit);
  assert.equal(list().length,1);
  assert.equal(storage.unrelated,'keep');
});

test('reject invalid input and stale edits',()=>{
  setup();
  assert.throws(()=>save('  '));
  assert.throws(()=>save('a'.repeat(4001)));
  const old=save('first');
  const current=save('second',old);
  assert.throws(()=>save('stale',old));
  assert.throws(()=>remove(old));
  assert.deepEqual(list(),[current]);
  remove(current);
  assert.throws(()=>save('stale',current));
});

test('storage quota and storage access errors propagate to caller',()=>{
  const storage=setup();
  Object.defineProperty(storage,'setItem',{value(){throw Error('quota')}});
  assert.throws(()=>save('draft'),/quota/);
  assert.deepEqual(list(),[]);
  delete globalThis.localStorage;
  assert.throws(()=>list());
  assert.throws(()=>save('draft'));
});
