const $=s=>document.querySelector(s), el=id=>document.getElementById(id);
const art={
 game:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
 retos:'<path d="m12 2 3.2 6.8 7.3 1-5.3 5.2 1.3 7-6.5-3.5L5.5 22l1.3-7-5.3-5.2 7.3-1Z"/>',
 info:'<path d="M12 6C9 4 6 3.5 2 4.5v15c4-1 7-.5 10 1.5 3-2 6-2.5 10-1.5v-15C18 3.5 15 4 12 6Zm0 0v15"/>',
 on:'<path d="m11 4-6 5H2v6h3l6 5ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
 off:'<path d="m11 4-6 5H2v6h3l6 5Zm5 5 6 6m0-6-6 6"/>',
 undo:'<path d="m8 4-6 6 6 6M2 10h12c6 0 8 3 8 9"/>',
 hint:'<path d="M9 17c0-3.5-4-4.2-4-9a7 7 0 0 1 14 0c0 4.8-4 5.5-4 9ZM9 20h6m-5 2h4"/>',
 again:'<path d="M3 4v6h6M3.3 10a9 9 0 1 1 1 7"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 next:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 sliders:'<path d="M3 6h4m4 0h10M3 18h10m4 0h4M3 12h9m4 0h5"/><circle cx="9" cy="6" r="2"/><circle cx="14" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
 two:'<circle cx="8" cy="7" r="4"/><path d="M1 21v-2a7 6 0 0 1 14 0v2m1-18a4 4 0 0 1 0 8m2 3c3 1 4 3 4 7"/>',
 one:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 21h10m-5-4v4"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',chev:'<path d="m9 6 6 6-6 6"/>'
};
const ico=k=>`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">${art[k]}</svg>`;
const chip=p=>`<i aria-hidden="true" class="stone s${p}"></i>`;
const gridPos=i=>[80+i%7*100,680-Math.floor(i/7)*100];
const toPath=ids=>ids.map((i,k)=>(k?'L':'M')+gridPos(i).join(' ')).join('');
const cells=[],board=el('board');
let baseIndex=24;
function makeBoard(){
 let grain='',seedG=23931;const r=()=>((seedG=(seedG*16807)%2147483647)/2147483647);
 for(let j=0;j<310;j++){
  const y=r()*800-20,v=6*r()+1;
  grain+=`<path d="M-5 ${y.toFixed(1)} q180 ${(Math.cos(y/15)*v).toFixed(1)} 340 ${(9*Math.sin(y/36)).toFixed(1)} t440 ${(Math.sin(y/21)*8).toFixed(1)}" stroke="${r()>.5?'#935629':'#b57343'}" stroke-width="${(.35+r()*1.7).toFixed(1)}" opacity="${(.04+r()*.29).toFixed(2)}"/>`;
 }
 $('.grain').innerHTML=`<svg viewBox="0 0 760 760" fill="none">${grain}</svg>`;
 let grid='',labels='',points='';
 for(let i=0;i<7;i++){
  const v=80+i*100;grid+=`M80 ${v}H680 M${v} 80V680 `;
  labels+=`<text x="${v}" y="731">${'ABCDEFG'[i]}</text><text x="33" y="${v+8}">${7-i}</text>`;
 }
 for(let i=0;i<49;i++){
  const [x,y]=gridPos(i);
  if(i===24)points+=`<circle cx="380" cy="380" r="16" stroke="#573018" stroke-width="1.6" fill="none"/>`;
  points+=`<circle cx="${x}" cy="${y}" r="${i===24?7:[0,6,42,48].includes(i)?5.3:3.3}" fill="#573421"/>`;
  const btn=document.createElement('button');btn.className='cell';btn.id='point'+i;btn.style.left=x/7.6+'%';btn.style.top=y/7.6+'%';btn.tabIndex=i===24?0:-1;btn.dataset.i=i;
  el('cells').appendChild(btn);cells.push(btn);
 }
 $('.grid').innerHTML=`<g fill="none"><rect x="13" y="13" width="734" height="734" rx="14" stroke="#7e4c29" stroke-width="1.2" opacity=".55"/><path d="${grid}" transform="translate(0 1.4)" stroke="#ffe0a6" stroke-width="2.3"/><path d="${grid}" stroke="#62391f" stroke-width="1.9" opacity=".86"/></g>${points}<g text-anchor="middle" fill="#704126" font-family="Body,sans-serif" font-weight="700" font-size="21">${labels}</g><g transform="translate(711 33)" fill="none" stroke="#8c4d2a" stroke-width="1.5"><rect width="17" height="17"/><path d="M0 8.5 8.5 0 17 8.5 8.5 17Z"/></g>`;
}
const age=n=>String(n).padStart(2,'0');
const levels=['Fácil','Medio','Difícil'], key='herencia.tablero.v1';
let game={hist:[],level:1,side:1,two:false},sound=true,solved=[false,false,false,false];
try{
 const v=JSON.parse(localStorage.getItem(key));
 if(v&&v.game&&Array.isArray(v.game.hist)&&v.game.hist.length<=48&&[0,1,2].includes(v.game.level)&&[1,2].includes(v.game.side)){
  state(v.game.hist);game=v.game;sound=v.sound!==false;if(Array.isArray(v.solved)&&v.solved.length===4)solved=v.solved;
 }
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({game,sound,solved}));}catch{}}
let context;
function wake(){
 if(!sound)return;
 try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{});}catch{}
}
function clack(p,won=false){
 if(!context||!sound)return;
 try{
  function tone(f,start,d,gain){
   const t=context.currentTime+start,o=context.createOscillator(),v=context.createGain();
   o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.86,t+d*.44);
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.003);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(context.destination);o.start(t);o.stop(t+d+.03);
  }
  const f=p===1?593:428;tone(f,0,.14,.12);tone(f*2.7,.001,.068,.04);tone(f*.6,.063,.17,.035);
  if(won)[392,493.88,587.33].forEach((a,i)=>tone(a,.21+.115*i,.65,.062));
 }catch{}
}
let puzzle=-1,trial=[],failed='',mark=-1,hint=-1,notice='',timer=null,token=0,busy=false,stage,press=null,ignore=false;
const inPuzzle=()=>puzzle>=0, current=()=>puzzles[puzzle], historyNow=()=>inPuzzle()?[...current().start,...trial]:game.hist;
const isCpu=()=>!inPuzzle()&&!game.two&&!stage.end&&stage.p!==game.side;
function clearPick(){mark=-1;hint=-1;notice='';}
function cancel(){
 clearTimeout(timer);token++;busy=false;press=null;clearPick();
}
const intro=`<div class="first"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M10 10H70V70H10Z" fill="none" stroke="#84a299" stroke-width="1.4"/><path d="M10 30H70M10 50H70M30 10V70M50 10V70" stroke="#84a299" opacity=".7"/><path d="M10 30H50V70H10Z" fill="#f3c68811" stroke="#f3c688" stroke-width="2.4"/><g fill="#faedd7"><circle cx="10" cy="30" r="6.8"/><circle cx="50" cy="30" r="6.8"/><circle cx="50" cy="70" r="6.8"/><circle cx="10" cy="70" r="6.8"/></g><circle cx="30" cy="50" r="6" stroke="#89a59e" fill="#091e1d"/></svg><div><b>Forma un cuadrado</b><p>De cualquier tamaño, con los lados paralelos al tablero. Solo cuentan las esquinas.</p></div></div>`;
function renderBoard(){
 const {b,p,end}=stage, opts=mark>=0?targets(b,mark):[],active=!busy&&!isCpu()&&!failed&&!end;
 const all=historyNow(),lm=all.length&&(!inPuzzle()||trial.length)?all.at(-1):-1,from=lm<0?-1:src(lm),to=lm<0?-1:dst(lm);
 let svg='';
 if(end?.shape){
  svg=`<path d="${toPath(end.shape)}Z" stroke="#ffedbd" fill="#f9ea981f" stroke-width="12"/><path d="${toPath(end.shape)}Z" stroke="#a8331b" fill="none" stroke-width="7"/>`;
 }else if(hint>=0){
  svg=`<path d="${toPath([src(hint),dst(hint)])}" stroke="#b53f21" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="11 13"/>`;
 }else if(lm>=0&&mark<0){
  svg=`<path d="${toPath([from,to])}" stroke="#913d1c" stroke-width="4" opacity=".85" stroke-linecap="round" stroke-dasharray="3 11"/>`;
 }
 $('.marks').innerHTML=svg;
 for(let i=0;i<49;i++){
  const c=cells[i],ok=opts.includes(i),v=b[i];
  const states=['cell'];
  if(active&&(v===p||ok))states.push('possible');
  if(ok)states.push('goal');
  if(mark===i)states.push('chosen');
  if(hint>=0&&dst(hint)===i)states.push('hint');
  if(!end&&mark===-1&&i===to)states.push('last');
  if(!end&&mark===-1&&i===from)states.push('left');
  if(end?.shape?.includes(i))states.push('won');
  c.className=states.join(' ');
  if(c.dataset.val!==String(v)){c.innerHTML=v?chip(v):'';c.dataset.val=v;}
  c.setAttribute('aria-label',co(i)+', '+(v?own[v]:ok?'destino disponible':'vacío')+(mark===i?', seleccionada':'')+(end?.shape?.includes(i)?', esquina ganadora':''));
 }
}
function action(id,ic,label,func,off=false,primary=false){
 const e=el(id);e.innerHTML=ico(ic)+label;e.onclick=func;e.disabled=off;e.classList.toggle('primary',primary);
}
function render(){
 stage=state(historyNow());const {p,end,b}=stage, pu=inPuzzle(),z=current(),hist=historyNow();
 const winner=pu&&failed?'':end?.win, color=end?end.win:p,cpu=isCpu(), h=hist.length;
 el('gameTab').setAttribute('aria-pressed',!pu);el('puzzleTab').setAttribute('aria-pressed',pu);
 el('sound').innerHTML=ico(sound?'on':'off');el('sound').setAttribute('aria-pressed',sound);el('sound').title=sound?'Silenciar':'Activar sonido';
 el('config').hidden=pu;el('steps').hidden=!pu;
 if(!pu)el('config').innerHTML=`<span>${ico(game.two?'two':'one')}${game.two?'Dos personas':'Máquina · '+levels[game.level]}</span><span><small>${game.two?'Local':'Juegas con '+own[game.side]}</small>${ico('sliders')}</span>`;
 else{
  el('steps').innerHTML=puzzles.map((_,i)=>`<button aria-label="Reto ${i+1}${solved[i]?', resuelto':''}" aria-pressed="${i===puzzle}" class="${i===puzzle?'here ':''}${solved[i]?'solved':''}">${i+1}${solved[i]?ico('tick'):''}</button>`).join('');
  [...el('steps').children].forEach((e,i)=>e.onclick=()=>loadPuzzle(i));
 }
 el('meta').innerHTML=chip(color)+own[color]+'<i class="sep"></i><span class="num">'+(pu?'Reto '+(puzzle+1)+' de 4':(end?'Fin en '+h+' jugadas':'Jugada '+age(h+1)))+'</span>';
 let title=pu?z.title:game.two?'Juega '+own[p]:cpu?'Turno de la máquina':'Tu turno';
 let msg=pu?(trial.length?z.mid||z.task:z.task):cpu?'El rival está eligiendo qué punto dejarte.':h?'Elige una piedra de '+own[p]+' y muévela en horizontal o vertical.':'Toca la piedra central. Al moverla, dejarás una de Tinta en su lugar.';
 if(pu&&trial.length===1&&!failed&&!end)msg='El rival prepara su respuesta.';
 if(mark!==-1){
  const can=targets(b,mark).length;
  msg=can?'Elige un punto marcado. '+own[3-p]+' heredará '+co(mark)+'.':'Esa piedra está rodeada. Selecciona otra.';
 }
 if(notice)msg=notice;
 if(failed){title='Inténtalo de nuevo';msg=failed;}
 else if(end){
  title=pu?'Reto resuelto':game.two?'Gana '+own[winner]:winner===game.side?'Has ganado':'Gana la máquina';
  const gs=end.shape?.map(co).join(', ');
  msg=pu?z.explain:end.why==='blocked'?own[3-winner]+' se ha quedado sin movimientos.':end.why==='gift'?(end.double?'Se formaron dos cuadrados. ':'')+own[winner]+' heredó '+co(src(hist.at(-1)))+' y cerró antes su cuadrado.':own[winner]+' ha unido las cuatro esquinas de '+gs+'.';
 }
 el('title').textContent=title;el('message').textContent=msg;
 const log=hist.at(-1), lp=3-p;
 if(!h)el('more').innerHTML=intro;
 else if(!pu||trial.length){
  const extra=pu?(failed?'Reinicia el reto para buscar la jugada ganadora.':end?'Puedes revisar todas las jugadas de esta posición.':trial.length===1?'Has hecho la primera jugada.':'La respuesta del rival ya está en el tablero.'):end?(end.why==='gift'?'La herencia se comprueba antes que la llegada.':'En la revancha se intercambian los colores.'):`<b>${own[p]}</b> ha heredado ${co(src(log))}. ${h===1&&!cpu?'Muévela para empezar.':''}`;
  el('more').innerHTML=`<button class="logbtn" id="log" aria-label="Ver historial de jugadas"><small>Última jugada</small><strong>${chip(lp)}${notation(log)}</strong>${ico('chev')}</button><p class="description">${extra}</p>`;
  el('log').onclick=openHistory;
 }else{
  el('more').innerHTML=`<button class="logbtn" id="log"><small>Ver cómo se llegó aquí</small><strong>${h} jugadas</strong>${ico('chev')}</button>`;
  el('log').onclick=openHistory;
 }
 action('undo','undo','Deshacer',undo,pu?!trial.length:!h||(!game.two&&game.side===2&&h===1));
 action('hint','hint','Pista',suggest,!!end||busy||cpu||!!failed);
 if(pu)action('reset',winner?'next':'again',winner?(puzzle===3?'Partida':'Siguiente'):'Reiniciar',winner?()=>puzzle===3?resume():loadPuzzle(puzzle+1):()=>loadPuzzle(puzzle),false,!!failed||!!winner);
 else action('reset',end?'next':'again',end?'Revancha':'Nueva',end?rematch:()=>config(true),false,!!end);
 renderBoard();
}
function animate(m){
 if(!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const a=cells[src(m)],d=cells[dst(m)],s=d.firstElementChild, start=a.getBoundingClientRect(),to=d.getBoundingClientRect();
 const off=`translate(${start.left-to.left}px,${start.top-to.top}px)`;
 const flight=s.animate([{transform:off},{transform:'translate(0,0)'}],{duration:285,easing:'cubic-bezier(.15,.55,.3,1)'});
 d.style.zIndex=5;flight.onfinish=()=>d.style.zIndex='';
 a.firstElementChild.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:215,easing:'ease-out'});
}
function next(){
 if(stage.end||failed)return;
 const willReply=inPuzzle()&&trial.length===1;
 if(!willReply&&!isCpu())return;
 busy=true;render();const tag=++token;
 timer=setTimeout(()=>{
  if(tag!==token)return;
  const m=willReply?current().sol[1]:choose(stage.b,stage.p,game.level);
  busy=false;commit(m,true);
 },willReply?870:game.hist.length?660:500);
}
function commit(m,auto=false){
 const {p,b}=stage;
 if(!legal(b,p,m)||stage.end)return;
 clearPick();
 if(inPuzzle()){
  const z=current(),expected=z.sol[trial.length];trial.push(m);
  const out=state(historyNow()).end;
  if(!auto&&m!==expected){
   failed=out?.why==='gift'?(out.double?'Has cerrado tu cuadrado, pero ':'')+own[3-p]+' ha heredado '+co(src(m))+' y ha cerrado su cuadrado antes.':z.sol.length===1||trial.length>1?'Ese movimiento no completa el cuadrado. Deshazlo y busca otras tres esquinas.':'Esa jugada permite una defensa. Deshazla e intenta crear una amenaza que no se pueda parar.';
  }else if(out)solved[puzzle]=true;
 }else game.hist.push(m);
 save();render();animate(m);clack(p,!!stage.end&&!failed);next();
}
function pick(i){
 if(stage.end||busy||isCpu()||failed)return;
 const {b,p}=stage;wake();
 if(mark!==-1&&legal(b,p,mark*49+i)){commit(mark*49+i);return;}
 hint=-1;notice='';
 if(b[i]===p)mark=mark===i?-1:i;
 else if(b[i]&&mark===-1)notice='Le toca a '+own[p]+'. Elige una de sus piedras.';
 else if(!b[i]&&mark!==-1)notice='Elige un punto marcado. Las piedras no pueden saltar ni moverse en diagonal.';
 else{mark=-1;notice='Primero selecciona una piedra de '+own[p]+'.';}
 render();
}
function undo(){
 cancel();
 if(inPuzzle()){
  const count=trial.length;
  failed='';trial.length=count===3?2:0;
 }else{
  game.hist.pop();
  if(!game.two&&game.hist.length&&state(game.hist).p!==game.side)game.hist.pop();
 }
 save();render();next();
}
function suggest(){
 if(isCpu()||busy||stage.end||failed)return;
 const {b,p}=stage,z=current();let m;
 if(inPuzzle()&&hint<0){
  if(notice!==(trial.length?z.mid:z.tip)){clearPick();notice=trial.length?z.mid:z.tip;render();return;}
 }
 m=inPuzzle()?z.sol[trial.length]:choose(b,p,2,330);
 if(!legal(b,p,m))return;
 mark=src(m);hint=m;
 const cb=b.slice();play(cb,p,m);const out=result(cb,p,m);
 notice=notation(m)+'. '+(out?.win===p?'Esa jugada gana la partida.':out?'Todas las salidas entregan un cuadrado.':'Es una posibilidad. '+own[3-p]+' heredaría '+co(mark)+'.');
 render();
}
function loadPuzzle(i){cancel();puzzle=i;trial=[];failed='';render();}
function resume(){cancel();puzzle=-1;trial=[];failed='';render();next();}
function rematch(){game.hist=[];game.side=3-game.side;resume();save();}
const dialog=el('dialog');
function box(title,inner){
 el('dtitle').textContent=title;el('dbody').innerHTML=inner;dialog.showModal();dialog.scrollTop=0;
}
function rules(){
 box('Cómo jugar',`<p><b>Ganas al ocupar las cuatro esquinas de un cuadrado.</b> Puede ser de cualquier tamaño y ha de tener sus lados paralelos al tablero. Las piedras que haya dentro o entre sus esquinas no importan.</p>
 <p><b>Para empezar</b> pon una sola piedra de Marfil en D4, en el centro. Marfil mueve primero. Tinta empieza sin piedras.</p>
 <svg class="rulesPic" viewBox="0 0 360 142" aria-label="Marfil va de D4 a F4 y deja una piedra de Tinta en D4" role="img">
 <g fill="#e3b67d"><rect x="0" y="0" width="154" height="114" rx="8"/><rect x="206" y="0" width="154" height="114" rx="8"/></g>
 <path d="M25 25H129M25 57H129M25 89H129M25 25V89M59 25V89M94 25V89M129 25V89m102-64H335M231 57H335M231 89H335M231 25V89M265 25V89M300 25V89M335 25V89" stroke="#794e2b" stroke-width="1.25" fill="none"/>
 <path d="M70 57H119m-8-7 8 7-8 7M166 57H193m-8-7 8 7-8 7" fill="none" stroke="#ac4224" stroke-width="2.6"/>
 <g stroke="#916947" fill="#fffae8"><circle cx="59" cy="57" r="13"/><circle cx="335" cy="57" r="13"/></g><circle cx="265" cy="57" r="13" fill="#113331"/>
 <g text-anchor="middle" fill="#204039" font-family="Body" font-weight="700" font-size="12"><text x="77" y="134">D4 → F4</text><text x="283" y="134">Tinta hereda D4</text></g></svg>
 <p><b>Por turnos</b> desliza una piedra tuya a un punto vacío, en horizontal o vertical. Puedes recorrer cualquier distancia sin saltar sobre otras piedras.</p>
 <p><b>Al salir,</b> deja una piedra rival en el punto de salida. El rival ya puede usarla en su siguiente turno. En pantalla, el aro pequeño marca la herencia y el punto rojo señala la llegada.</p>
 <p><b>Comprueba primero</b> si la herencia le da un cuadrado al rival. Si es así, gana aunque tú cierres otro. Después comprueba tu llegada. Si nadie ha ganado y el siguiente no puede mover, pierde.</p>
 <p><b>Jugad la revancha</b> con los colores cambiados para compensar la posible ventaja de salida.</p>
 <button class="primary" id="ok">Entendido</button>`);
 el('ok').onclick=()=>dialog.close();
}
function openHistory(){
 box('Jugadas',`<p><b>Marfil empieza en D4.</b> La primera coordenada de cada jugada es la que hereda el rival.</p><br><div class="history">${historyNow().map((m,i)=>`<span><small>${age(i+1)}</small>${chip(i%2+1)}${notation(m)}</span>`).join('')}</div><button class="primary" id="ok">Volver al tablero</button>`);
 el('ok').onclick=()=>dialog.close();
}
function config(fresh=false){
 const draft={...game};
 box(fresh?'Nueva partida':'Opciones de partida',`<p class="formtitle">Rival</p><div class="field" id="players"><button>${ico('one')}Máquina</button><button>${ico('two')}Dos personas</button></div>
 <div id="computer"><p class="formtitle">Dificultad</p><div class="field" id="level">${levels.map(l=>'<button>'+l+'</button>').join('')}</div>
 <p class="formtitle">Tu color</p><div class="field" id="color"><button>${chip(1)}Marfil</button><button>${chip(2)}Tinta</button></div></div>
 <p class="sub" style="color:#395b56;margin-top:16px" id="modeHelp"></p><p class="warning" id="warning"></p><button class="primary" id="submit"></button>`);
 function update(){
  function options(id,n,callback){
   [...el(id).children].forEach((btn,i)=>{btn.setAttribute('aria-pressed',i===n);btn.onclick=()=>{callback(i);update();};});
  }
  options('players',+draft.two,i=>draft.two=!!i);options('level',draft.level,i=>draft.level=i);options('color',draft.side-1,i=>draft.side=i+1);
  el('computer').hidden=draft.two;
  el('modeHelp').textContent=draft.two?'Jugad por turnos en este dispositivo. Empieza Marfil.':draft.side===1?'Mueves primero desde D4.':'La máquina abre con Marfil. Tú recibes D4.';
  el('warning').textContent=fresh&&game.hist.length&&!stage.end?'La partida actual se sustituirá al empezar.':'';
  el('submit').textContent=fresh||!game.hist.length?'Empezar partida':'Aplicar y continuar';
 }
 el('submit').onclick=()=>{cancel();dialog.close();game={...draft,hist:fresh?[]:game.hist};save();resume();};
 update();
}
el('gameTab').innerHTML=ico('game')+'Partida';el('puzzleTab').innerHTML=ico('retos')+'Retos';
el('gameTab').onclick=()=>{if(inPuzzle())resume();};el('puzzleTab').onclick=()=>{if(!inPuzzle())loadPuzzle(Math.max(0,solved.findIndex(t=>!t)));};
el('rules').innerHTML=ico('info')+'Reglas';el('rules').onclick=rules;
el('close').innerHTML=ico('close');el('close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
el('sound').onclick=()=>{sound=!sound;save();wake();if(sound)clack(1);render();};
el('config').onclick=()=>config();
function focusAt(i){cells[baseIndex].tabIndex=-1;baseIndex=i;cells[i].tabIndex=0;}
makeBoard();
for(let i=0;i<49;i++){
 const c=cells[i];
 c.addEventListener('click',e=>{if(ignore&&e.detail>0){ignore=false;return;}focusAt(i);pick(i);});
 c.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  ignore=false;
  if(!stage.end&&!busy&&!failed&&stage.b[i]===stage.p&&!isCpu()){
   press={i,x:e.clientX,y:e.clientY,id:e.pointerId};c.setPointerCapture?.(e.pointerId);
  }
 });
 c.addEventListener('pointermove',e=>{
  if(!press||press.id!==e.pointerId||press.drag)return;
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>8){
   press.drag=true;mark=i;hint=-1;notice='';render();
  }
 });
 c.addEventListener('pointercancel',()=>{press=null;});
 c.addEventListener('pointerup',e=>{
  if(!press||press.id!==e.pointerId)return;
  const drag=press.drag;press=null;if(!drag)return;
  ignore=true;const r=board.getBoundingClientRect();
  const x=Math.round(((e.clientX-r.left)*760/r.width-80)/100),y=Math.round((680-(e.clientY-r.top)*760/r.height)/100);
  if(x>=0&&x<7&&y>=0&&y<7&&legal(stage.b,stage.p,i*49+7*y+x)){wake();focusAt(x+7*y);commit(i*49+7*y+x);}
 });
 c.addEventListener('keydown',e=>{
  const [x,y]=xy(i);
  if(e.key==='Escape'){clearPick();render();return;}
  const j={ArrowUp:y<6?i+7:i,ArrowRight:x<6?i+1:i,ArrowDown:y>0?i-7:i,ArrowLeft:x>0?i-1:i}[e.key];
  if(j==null)return;e.preventDefault();focusAt(j);cells[j].focus({preventScroll:true});
 });
}
makeInit();
function makeInit(){save();render();next();}

