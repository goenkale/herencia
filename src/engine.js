'use strict';
const sq=[], through=Array.from({length:49},()=>[]), rays=[], own=['','Marfil','Tinta'];
const xy=i=>[i%7,Math.floor(i/7)], co=i=>'ABCDEFG'[i%7]+(1+Math.floor(i/7)), pos=s=>s.toUpperCase().charCodeAt(0)-65+7*(+s[1]-1);
const src=m=>Math.floor(m/49), dst=m=>m%49, move=s=>pos(s.slice(0,2))*49+pos(s.slice(-2)), notation=m=>co(src(m))+' → '+co(dst(m));
function seed(){const b=new Int8Array(49);b[24]=1;return b;}
for(let a=0;a<49;a++){
 const [x,y]=xy(a);
 for(let L=1;L<=6-Math.max(x,y);L++){
  const g=[a,a+L,a+8*L,a+7*L];sq.push(g);for(const i of g)through[i].push(g);
 }
 rays[a]=[[1,0],[0,1],[-1,0],[0,-1]].map(([u,v])=>{
  const ray=[];
  for(let i=x+u,j=y+v;i>=0&&i<7&&j>=0&&j<7;i+=u,j+=v)ray.push(i+j*7);
  return ray;
 });
}
function targets(b,a){
 const out=[];for(const ray of rays[a])for(const j of ray){if(b[j])break;out.push(j);}return out;
}
function mobile(b,p){
 for(let a=0;a<49;a++)if(b[a]===p)for(const r of rays[a])if(r.length&&!b[r[0]])return true;
 return false;
}
function legal(b,p,m){return Number.isInteger(m)&&m>=0&&m<2401&&b[src(m)]===p&&targets(b,src(m)).includes(dst(m));}
function choices(b,p){
 const ms=[];for(let i=0;i<49;i++)if(b[i]===p)for(const j of targets(b,i))ms.push(49*i+j);return ms;
}
function square(b,p,i){
 for(const g of through[i])if(b[g[0]]===p&&b[g[1]]===p&&b[g[2]]===p&&b[g[3]]===p)return g;
 return null;
}
function play(b,p,m){b[src(m)]=3-p;b[dst(m)]=p;}
function unplay(b,p,m){b[dst(m)]=0;b[src(m)]=p;}
function result(b,p,m){
 const gift=square(b,3-p,src(m)),arr=square(b,p,dst(m));
 if(gift)return {win:3-p,shape:gift,why:'gift',double:!!arr};
 if(arr)return {win:p,shape:arr,why:'finish'};
 if(!mobile(b,3-p))return {win:p,shape:null,why:'blocked'};
 return null;
}
function state(hist){
 const b=seed();let p=1,end=null;
 for(const m of hist){
  if(end||!legal(b,p,m))throw Error('Secuencia no válida');
  play(b,p,m);end=result(b,p,m);p=3-p;
 }
 return {b,p,end};
}
const puzzles=[
 {title:'A primera vista',task:'Tinta gana en una jugada. Busca las tres esquinas que ya están en el tablero.',history:'d4a4 d4g4 a4a7 a4a1 a7f7 g4g7 g4g5',line:['g4g1'],tip:'Abre el campo de visión. El cuadrado puede ser tan grande como el propio tablero.',explain:'G4 → G1 completa el cuadrado más grande posible. Las piedras intermedias no afectan a sus cuatro esquinas.'},
 {title:'El mismo destino',task:'Dos piedras de Tinta pueden cerrar el mismo cuadrado. Solo una gana.',history:'d4a4 d4d6 a4c4 a4a7 c4c2 d6b6 a4b4 c4c6 c4c5',line:['a7a6'],tip:'Busca dos caminos hasta A6. Antes de decidir, mira qué dejas en B6.',explain:'A7 → A6 gana. Si sale la de B6, Marfil hereda B6 y completa B4, D4, D6 y B6 antes que Tinta.'},
 {title:'Dos amenazas',task:'Marfil puede forzar la victoria en dos turnos propios. Encuentra la primera jugada.',history:'d4d5 d4f4 d5f5 f4f1 f4e4 f1c1 d4b4 c1c6',line:['c1b1','c1e1','b4b5'],tip:'Prepara dos cuadrados que compartan la esquina B1. Tu rival solo podrá tapar un hueco.',mid:'Tinta ha tapado E1. Encuentra el otro cuadrado antes de que pueda defenderlo.',explain:'C1 → B1 amenaza F1 → E1 y B4 → B5. Las dos defensas son posibles por separado, pero ninguna cubre ambas a la vez.'},
 {title:'El regalo imposible',task:'Tinta gana en dos turnos propios. Regala a Marfil una piedra que no podrá usar para defenderse.',history:'d4d1 d4c4 d1d3 c4b4 d3g3 b4b5 d4g4 d3c3 g4g5 b5c5 g5g7',line:['d1g1','d3d2','c3c1'],tip:'La primera jugada debe dejar la única defensa de C1 clavada en D1.',mid:'Marfil ha jugado D3 → D2. La única piedra que podía cubrir C1 sigue atrapada en D1. Remata la partida.',explain:'D1 → G1 deja una piedra de Marfil en D1. Si va a C1, devuelve D1 a Tinta y cierra D1, G1, G4 y D4. Si se queda, C3 → C1 gana.'}
].map(z=>({...z,start:z.history.split(' ').map(move),sol:z.line.map(move)}));
const MATE=500000;
function evaluate(b,p){
 let score=0;
 for(let k=0;k<sq.length;k++){
  const g=sq[k];let a=0,d=0;
  for(let j=0;j<4;j++){let v=b[g[j]];if(v===p)a++;else if(v)d++;}
  if(!d)score+=a===3?92:a===2?14:a;
  else if(!a)score-=d===3?94:d===2?14:d;
  else if(a===3)score+=10;else if(d===3)score-=10;
 }
 return score;
}
function rank(b,p,i){
 let val=0;
 for(let k=0;k<through[i].length;k++){
  const g=through[i][k];let a=0,d=0;
  for(let j=0;j<4;j++){let u=g[j];if(u===i)continue;let v=b[u];if(v===p)a++;else if(v)d++;}
  if(!d)val+=a===3?MATE:a===2?80:a?13:1;
  else if(!a)val+=d===3?80:d===2?13:1;
 }
 return val;
}
function choose(input,side,strength=1,limit=260){
 const b=input.slice(),until=performance.now()+limit;
 const early=b.filter(Boolean).length<10;
 let nodes=0,stopped=false,pick=-1;
 const order=(p,root)=>{
  const rows=[];let bad=-1;
  for(let a=0;a<49;a++)if(b[a]===p){
   const dest=targets(b,a);if(!dest.length)continue;
   b[a]=3-p;
   if(square(b,3-p,a)){bad=49*a+dest[0];b[a]=p;continue;}
   const loss=rank(b,p,a);
   for(const j of dest){
    let h=rank(b,p,j);
    if(h>=MATE){b[a]=p;return {win:a*49+j};}
    rows.push({m:a*49+j,h:h-loss+(root?Math.random()*(strength===0?105:strength===1?10:2):0)});
   }
   b[a]=p;
  }
  rows.sort((a,b)=>b.h-a.h);return {rows,bad};
 };
 function search(p,depth,lo,hi,ply){
  if((++nodes&63)===0&&performance.now()>until){stopped=true;return 0;}
  if(!depth)return mobile(b,p)?evaluate(b,p):-MATE+ply;
  const set=order(p,!ply);
  if(set.win!=null){if(!ply)pick=set.win;return MATE-ply-1;}
  if(!set.rows.length){if(!ply)pick=set.bad;return -MATE+ply+(set.bad<0?0:1);}
  if(!ply&&strength===0){pick=set.rows[0].m;return 0;}
  let best=-Infinity;
  for(const entry of set.rows){
   const m=entry.m;play(b,p,m);
   const variety=!ply?Math.random()*(strength===1?(early?38:22):(early?24:7)):0;
   let score=-search(3-p,depth-1,-hi,-lo+variety,ply+1);
   unplay(b,p,m);
   if(stopped)return 0;
   if(!ply&&Math.abs(score)<MATE/2)score+=variety;
   if(score>best){best=score;if(!ply)pick=m;}
   if(best>lo)lo=best;
   if(lo>=hi||best>=MATE-ply-2)break;
  }
  return best;
 }
 let done=-1;
 for(let d=1;d<=[1,2,4][strength];d++){
  const v=search(side,d,-Infinity,Infinity,0);
  if(stopped)break;
  done=pick;
  if(Math.abs(v)>MATE/2)break;
 }
 return done>=0?done:choices(input,side)[0];
}
