import {list,save,remove} from './journal.js';
import {playNote} from './keys.js';
const dialog=document.querySelector('dialog'),page=document.querySelector('#page');
const names={sofa:['Le salon','沙发对话'],diary:['Le journal','写日记'],books:['La bibliothèque','记忆书柜'],piano:['Le piano','窗边钢琴'],about:['Yuni · 0.1','雪光客厅']};
let draft='',edited=null,stop=()=>{},lights;
function el(tag,text,cls,parent=page){
  const n=document.createElement(tag);
  if(text)n.textContent=text;
  if(cls)n.className=cls;
  parent.append(n);return n;
}
function button(label,handler,parent,cls='chip'){
  const b=el('button',label,cls,parent);b.onclick=handler;return b;
}
document.querySelector('#dismiss').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{stop();page.replaceChildren()});
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
export function openPage(id,toggle){
  if(toggle)lights=toggle;
  stop();stop=()=>{};
  page.replaceChildren();
  const [sub,title]=names[id];
  document.querySelector('#section').textContent=sub;
  document.querySelector('#title').textContent=title;
  ({books,diary,piano,sofa,about})[id]();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function diary(){
  if(edited)document.querySelector('#title').textContent='编辑日记';
  const message=el('small','仅存此浏览器，清除网站数据会丢失。请勿填写敏感信息。');
  message.setAttribute('role','status');
  const input=el('textarea');
  input.placeholder='今天，想记下哪个瞬间？';input.maxLength=4000;
  input.setAttribute('aria-label','日记正文');
  input.value=draft;
  const bar=el('div','','actions');
  const count=el('small','',null,bar);
  const submit=button('存入书柜',()=>{
    try{save(input.value,edited)}
    catch{message.textContent='未保存。请复制保留文字，检查浏览器存储权限或其他页面的修改。';return}
    draft='';edited=null;openPage('books');
  },bar,'primary');
  input.oninput=()=>{
    draft=input.value;submit.disabled=!draft.trim();count.textContent=draft.length+' / 4000';
  };
  input.oninput();
  if(edited){
    const more=el('div','','actions');
    button('取消编辑',()=>{edited=null;draft='';openPage('books')},more,'quiet');
    const del=button('删除此篇',()=>{
      del.textContent='确认删除';
      del.onclick=()=>{
        try{remove(edited)}catch{message.textContent='未删除，请重新打开书柜确认内容。';return}
        edited=null;draft='';openPage('books');
      };
    },more,'quiet');
  }
}
function books(){
  const q=el('input');q.type='search';q.placeholder='搜索日记内容';q.setAttribute('aria-label',q.placeholder);
  const bar=el('div','','actions');
  const count=el('small','',null,bar);
  button(draft||edited?'继续编辑':'写一篇',()=>openPage('diary'),bar,'primary');
  const results=el('div');
  function search(){
    results.replaceChildren();
    let items;
    try{items=list(q.value)}catch{count.textContent='无法读取本机数据';return}
    count.textContent='此浏览器 · '+items.length+' 篇';
    if(!items.length)el('p',q.value?'没找到含有这段文字的日记。':'书架还空着。在书桌写下的日记会收在这里。','',results);
    for(const item of items){
      const entry=button('',()=>{
        if((draft||edited)&&item.id!==edited?.id){
          count.textContent='请先保存或清空草稿';return;
        }
        if(!edited){edited=item;draft=item.text}
        openPage('diary');
      },results,'entry');
      el('small',new Date(item.at).toLocaleString('zh-CN'),'',entry);
      el('span',item.text.slice(0,130)+(item.text.length>130?'…':''),'',entry);
    }
  }
  q.oninput=search;search();
}
function sofa(){
  el('small','互动示例 · 预设对话，未连接 AI');
  const log=el('div');log.id='history';log.setAttribute('aria-live','polite');
  const choices=el('div');
  el('div','外面下雪了。坐一会儿吧。','bubble',log);
  function options(){
    choices.replaceChildren();
    const night=document.body.classList.contains('night');
    for(const [label,action] of [
      [night?'想看看白天的窗景':'把灯调暗一点',()=>{lights();return night?'天亮了，窗边那束光正好落在书桌上。':'好。留一盏小灯，陪你看雪。'}],
      ['给我一个日记灵感',()=> '今天有没有一个很小的瞬间，让你希望时间慢一点？'],
      ['去书桌写下来',()=>openPage('diary')],
      ['想弹一首小曲',()=>openPage('piano')]
    ]){
      button(label,()=>{
        const reply=action();
        if(!reply)return;
        el('div',label,'bubble mine',log);el('div',reply,'bubble',log);
        while(log.childElementCount>15)log.firstElementChild.remove();
        log.scrollTop=log.scrollHeight;options();
      },choices);
    }
  }
  options();
}
function piano(){
  const line=el('small','点击琴键试音，或用键盘 A S D F G H J K 演奏。');
  if(!window.AudioContext)line.textContent='此浏览器不支持音频合成。';
  const keys=el('div');keys.id='keyboard';
  const notes=[];
  function add(i,name,black){
    const k=button(black?'':name,()=>hit(i),keys,black?'key black':'key');
    k.setAttribute('aria-label',name);notes[i]=k;
    if(black)k.style.left=(black*12.5)+'%';
  }
  for(const [i,n] of [0,2,4,5,7,9,11,12].entries())add(n,'CDEFGABC'[i]+(i===7?5:4));
  for(const [n,pos,name] of [[1,1,'C'],[3,2,'D'],[6,4,'F'],[8,5,'G'],[10,6,'A']])add(n,name+'♯4',pos);
  function hit(i){
    try{playNote(39+i)}catch{line.textContent='无法启动音频，请检查设备声音设置。'}
    notes[i].classList.add('down');setTimeout(()=>notes[i].classList.remove('down'),200);
  }
  const score=[0,4,7,11,9,7,4,null,2,5,9,12,11,7,4,null,0,4,7,9,7,4,2,null,5,4,2,0];
  let timer,index;
  const demo=button('试听《落雪》',()=>{
    if(timer)return end();
    index=0;demo.textContent='停止试听';
    function next(){
      if(index>=score.length)return end();
      const n=score[index++];if(n!==null)hit(n);
      timer=setTimeout(next,320);
    }
    next();
  });
  function end(){clearTimeout(timer);timer=null;demo.textContent='试听《落雪》'}
  function press(e){
    if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return;
    const i='asdfghjk'.indexOf(e.key.toLowerCase());if(i>=0)hit([0,2,4,5,7,9,11,12][i]);
  }
  addEventListener('keydown',press);
  stop=()=>{end();removeEventListener('keydown',press)};
}
function about(){
  el('p','左右拖动房间，点沙发试试对话，去书桌写下今天，再从书柜里找回它。点右上角的 3D 可以切换到实时漫游。');
  el('p','对话采用预设选项。日记仅保存在此浏览器中，同一浏览器的使用者也能看到。清除网站数据前请自行备份。');
  el('small','体验版未接入账号、通话、模型或云端记忆。');
}
