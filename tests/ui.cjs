const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf-8'), code=html.split('<script>')[1].split('</script>')[0];
let persisted=null;
function boot(){
 let lookup={},elements=[],jobs=[],clock=0;
 class Element {
  constructor(name='div'){this.name=name;this.children=[];this.handlers={};this.style={};this.dataset={};this.className='';this.classList={toggle:(k,on)=>{let cl=new Set(this.className.split(' '));on?cl.add(k):cl.delete(k);this.className=Array.from(cl).join(' ');}};elements.push(this)}
  set id(x){this._id=x;lookup[x]=this}get id(){return this._id}
  set innerHTML(html){
   this._html=html;this.children=[];const stack=[this];
   for(let tag of html.matchAll(/<(\/?)([a-zA-Z0-9]+)([^<>]*?)>/g)){
    if(tag[1]==='/'){if(stack.length>1)stack.pop();continue;}
    const e=new Element(tag[2]);let id=tag[3].match(/\bid="([^"]+)"/);if(id)e.id=id[1];const cl=tag[3].match(/\bclass="([^"]+)"/);if(cl)e.className=cl[1];
    stack.at(-1).appendChild(e);if(!tag[3].endsWith('/')&&!['br','meta'].includes(tag[2]))stack.push(e);
   }
  }
  get innerHTML(){return this._html||''}
  get firstElementChild(){return this.children[0]}
  appendChild(x){this.children.push(x)}
  addEventListener(x,f){this.handlers[x]=f}
  click(){if(!this.disabled){if(this.handlers.click)this.handlers.click({detail:1});else this.onclick?.();}}
  setAttribute(a,b){this[a]=b}
  focus(){}
  showModal(){this.open=true}close(){this.open=false}
  getBoundingClientRect(){return {width:760,height:760,left:0,top:0}}
  animate(){return {}}
 }
 const root=new Element('root');root.innerHTML=html.split('<body>')[1].split('<script>')[0];
 const document={querySelector:s=>elements.find(e=>e.className===s.slice(1)),getElementById:s=>lookup[s],createElement:s=>new Element(s)};
 const context=vm.createContext({
  Element,console,document,window:{},performance,matchMedia:()=>({matches:false}),
  setTimeout:f=>{jobs[++clock]=f;return clock},clearTimeout:n=>{jobs[n]=null},
  localStorage:{getItem:k=>persisted,setItem:(k,v)=>persisted=v}
 });
 const run=s=>vm.runInContext(s,context);
 run(code);
 const e=k=>lookup[k],click=k=>e(k).click(),pt=s=>e('point'+run('pos("'+s+'")')).click(),flush=()=>{for(const t in jobs){const f=jobs[t];jobs[t]=null;f?.();}};
 return {run,e,click,pt,flush};
}
let {run,e,click,pt,flush}=boot();
assert.equal(run('cells.length'),49);assert.equal(run('stage.b[24]'),1);assert.equal(e('meta').innerHTML.includes('01'),true);
click('rules');assert(e('dialog').open);click('ok');assert(!e('dialog').open);
click('sound');assert(!run('sound'));
pt('d4');assert.equal(run('cells.filter(c=>c.className.includes("goal")).length'),12);pt('d6');assert.equal(run('stage.p'),2);
click('undo');flush();assert.equal(run('game.hist.length'),0);
click('hint');assert(run('hint>=0'));pt('f4');flush();assert.equal(run('game.hist.length'),2);
({run,e,click,pt,flush}=boot());assert.equal(run('game.hist.length'),2);
click('log');assert(e('dialog').open);click('close');
click('undo');assert.equal(run('game.hist.length'),0);
click('config');e('players').children[1].click();click('submit');assert.equal(run('game.two'),true);
for(const s of ['d4a4','d4d6','a4c4','a4a7','c4c2','d6b6','a4b4','c4c6','c4c5','b6a6']){
 pt(s.slice(0,2));pt(s.slice(2));
}
assert(run('stage.end.double&&stage.end.win===1'));
click('undo');pt('a7');pt('a6');assert(run('stage.end.win===2'));click('reset');assert(!run('game.hist.length'));
click('reset');e('players').children[0].click();e('color').children[1].click();e('level').children[2].click();click('submit');flush();
assert(run('game.side===2&&game.level===2&&game.hist.length===1'));
click('puzzleTab');
for(let i=0;i<4;i++){
 assert(run('puzzle')===i);
 if(i===1){
  pt('b6');pt('a6');assert(run('failed.length>0&&stage.end.double'));click('undo');
 }
 click('hint');click('hint');
 assert(run('hint===current().sol[0]'));pt(run('co(dst(hint))'));flush();
 if(i>1){
  assert(run('trial.length===2&&!busy'));click('hint');click('hint');pt(run('co(dst(hint))'));
 }
 assert(run('solved[puzzle]'));assert.equal(e('title').textContent,'Reto resuelto');click('reset');
}
assert(run('game.hist.length===1&&puzzle===-1'));click('reset');e('color').children[0].click();click('submit');
const p=e('point24');p.handlers.pointerdown({button:0,isPrimary:true,pointerId:100,clientX:380,clientY:380});p.handlers.pointermove({pointerId:100,clientX:580,clientY:380});p.handlers.pointerup({pointerId:100,clientX:580,clientY:380});assert(run('game.hist[0]===move("d4f4")'));flush();
for(let i=0;i<10;i++){
 for(let j=0;j<48&&!run('stage.end');j++){
  run('commit(choose(stage.b,stage.p,1))');flush();
 }
 assert(run('stage.end.win>0'));click('reset');flush();
}
console.log('PASS. Saved standalone script, 49 controls, dialogs, move selection, undo, restore, AI, local play, simultaneous square, 4 exercises, drag and 10 full matches with rematches.');
