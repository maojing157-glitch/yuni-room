import * as T from './vendor/three.js';
import { camera, reduced, scene, renderer } from './engine.js';
import { SPOTS } from './models/kit.js';
import './models/architecture.js';
import './models/library.js';
import './models/salon.js';
import './models/desk.js';
import './models/music.js';
import { animateLight } from './lighting.js';
import { batch } from './batch.js';
import { pixelRatio } from './resolution.js';

batch(scene, SPOTS);
const targets = {sofa:'sofa', books:'bookcase', diary:'desk', piano:'piano'};
const anchors = Object.fromEntries(Object.entries(targets).map(([id, spot]) => {
  const p = SPOTS.find(s => s.id === spot).anchor.clone();
  if (id === 'books') p.y = 2.9;
  if (id === 'sofa') p.y = 1.8;
  return [id, p];
}));
const ray = new T.Raycaster();
export function pick(x,y) {
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
  const hits=ray.intersectObjects(SPOTS.filter(s=>Object.values(targets).includes(s.id)).map(s=>s.group),true);
  let o=hits[0]?.object;
  while(o) {
    const name = SPOTS.find(s => s.group === o)?.id;
    const id = Object.keys(targets).find(k=>targets[k]===name);
    if(id) return id;
    o=o.parent;
  }
}
let prev=0, raf, active=false;
function draw(t, force=false) {
  const dt = (t-prev)/1000;
  if (force || (dt >= .031 && !document.hidden)) {
    animateLight(t/1000, Math.min(dt,.05));
    renderer.render(scene,camera);
    prev=t;
  }
}
function tick(t) {
  if (!active || reduced) return;
  draw(t);
  raf=requestAnimationFrame(tick);
}
export function enable(value) {
  active=value;
  cancelAnimationFrame(raf);
  if (value) raf=requestAnimationFrame(tick);
}
export function resize() {
  const w=innerWidth, h=innerHeight;
  camera.aspect=w/h;
  camera.fov=2*Math.atan(Math.min(.356,1.42/camera.aspect))*180/Math.PI;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio(w,h));
  renderer.setSize(w,h);
}
export function place(x,put) {
  camera.position.set(x,2.56,8.4);
  camera.lookAt(x,1.91,0);
  camera.updateMatrixWorld(true);
  for(const [id,anchor] of Object.entries(anchors)){
    const p=anchor.clone().project(camera);
    put(id,(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2);
  }
  draw(performance.now(),true);
}
