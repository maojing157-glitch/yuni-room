import { openPage } from './pages.js';
const $=id=>document.getElementById(id);
const room=$('room'), pan=$('pan'), mode=$('mode'), light=$('light'), canvas=$('gl');
const marks={books:[-4.4,.31,'书柜'],sofa:[-2.3,.54,'沙发'],diary:[2.6,.65,'书桌'],piano:[5.7,.44,'钢琴']};
const home=()=>innerWidth/innerHeight<.83 ? -2.3 : -.9;
let x=home(), scale, grab, space, live=false, timer, slide;
const nodes={};
for(const [key,[,,name]] of Object.entries(marks)){
  const pin=document.createElement('button');
  pin.className='pin'; pin.dataset.go=key; pin.textContent=name;
  pin.append(document.createElement('i'));
  $('pins').append(pin); nodes[key]=pin;
}
for (let i=0;i<75;i++){
  const f=document.createElement('i');
  f.style.left=Math.random()*100+'%';
  f.style.animationDuration=(5+Math.random()*8)+'s';
  f.style.animationDelay=(-Math.random()*15)+'s';
  $('snow').append(f);
}
function notice(text) {
  const el=$('notice');el.hidden=false;el.textContent=text;
  clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3200);
}
function put(id,u,v){
  const p=nodes[id];
  p.hidden=u<34 || u>innerWidth-34;
  p.style.left=u+'px';p.style.top=v+'px';
}
function render(){
  const w=innerWidth,h=innerHeight;
  const limit=Math.max(0,(live?11.3:11.97)-w/(2*scale));
  x=Math.min(limit,Math.max(-limit,x));
  if(live){space.place(x,put);return}
  pan.style.transform='translate3d('+(w/2-(11.97+x)*scale)+'px,'+(h/2-23.94*scale/8)+'px,0)';
  for(const [key,[u,v]] of Object.entries(marks))put(key,w/2+(u-x)*scale,h/2+(v-.5)*23.94*scale/4);
}
function resize(){
  scale=Math.max(innerHeight/(live?5.98:5.985),innerWidth/(live?22.6:23.94));
  pan.style.width=23.94*scale+'px';pan.style.height=23.94*scale/4+'px';
  if(live)space.resize();
  render();
}
function move(dest){
  cancelAnimationFrame(slide);
  const start=performance.now(),from=x;
  function step(t){
    const f=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,(t-start)/570);
    x=from+(dest-from)*(1-(1-f)**3);render();
    if(f<1)slide=requestAnimationFrame(step);
  }
  slide=requestAnimationFrame(step);
}
function setMode(value){
  live=value;space?.enable(live);
  mode.textContent=live?'全景':'3D';mode.setAttribute('aria-pressed',live);
  mode.title=live?'切换全景':'切换实时 3D 渲染';
  pan.hidden=live;canvas.hidden=!live;resize();
}
mode.onclick=async()=>{
  if(live)return setMode(false);
  mode.disabled=true;mode.textContent='…';
  try{
    if(!canvas.getContext('webgl2',{antialias:true,alpha:false}))throw Error('WebGL2 unavailable');
    space??=await import('./space.js');
    setMode(true);
  }catch(err){
    console.warn('3D',err);setMode(false);notice('当前设备无法打开 3D，已保留全景模式');
  }finally{mode.disabled=false}
};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setMode(false);notice('已切回全景模式')});
function toggle(){
  const night=document.body.classList.toggle('night');
  light.querySelector('use').setAttribute('href',night?'#sun':'#moon');
  light.setAttribute('aria-label',night?'切换至白天':'切换至夜晚');
  dispatchEvent(new CustomEvent('maison:night',{detail:night}));
  render();
}
light.onclick=toggle;
function go(key) {
  $('guide').style.opacity=0;
  if(marks[key])move(marks[key][0]);
  openPage(key,toggle);
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('center').onclick=()=>move(home());
room.onpointerdown=e=>{
  if(e.target.closest('button')||!e.isPrimary||e.button!==0)return;
  room.setPointerCapture(e.pointerId);
  cancelAnimationFrame(slide);
  grab={x,px:e.clientX,py:e.clientY,drag:false};
};
room.onpointermove=e=>{
  if(!grab||!e.isPrimary)return;
  if(Math.hypot(e.clientX-grab.px,e.clientY-grab.py)>6)grab.drag=true;
  if(!grab.drag)return;
  $('guide').style.opacity=0;
  x=grab.x+(grab.px-e.clientX)/scale;render();
};
room.onpointerup=e=>{
  if(!grab||!e.isPrimary)return;
  const was=grab;grab=null;
  if(was.drag)return;
  const u=x+(e.clientX-innerWidth/2)/scale,v=.5+(e.clientY-innerHeight/2)/(23.94*scale/4);
  const key=live?space.pick(e.clientX,e.clientY):Object.keys(marks).find(k=>{
    const [cx,cy]=marks[k];return Math.abs(u-cx)<(k==='books' ? .81 : 1.02)&&v>cy&&v<.88;
  });
  if(key)go(key);
};
room.onpointercancel=()=>grab=null;
room.onwheel=e=>{cancelAnimationFrame(slide);x+=(e.deltaX||e.deltaY)/scale;render()};
addEventListener('keydown',e=>{
  if(document.querySelector('dialog').open)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key))move(x+(e.key==='ArrowLeft'?-2:2));
});
addEventListener('resize',resize);
resize();
setTimeout(()=>$('guide').style.opacity=0,5800);
