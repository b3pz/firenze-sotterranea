import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS,PROPS,newRoomState,chapterSpawn,chapterStand,chapterInteract,stepChase,verdictKind,ending} from '../src/chapters.js';
import {traceBeam,placePiece,turnPiece,spin,addPart,nudge,jigsawSolved,newJigsaw} from '../src/mechanics.js';

// Un giocatore finto: cammina nei punti, legge, raccoglie e manipola i pannelli.
function player(){
 const P={notes:new Set(),pos:{x:0,z:0},choices:[],panel:null,finished:0,ended:null,title:''};
 let then=null;
 P.G={pos:()=>P.pos,has:id=>P.notes.has(id),note:id=>P.notes.add(id),chime(){},
  say:(t,b,l,fn)=>{P.title=t;P.choices=[];then=fn||null;},
  ask:(t,b,list)=>{P.title=t;P.choices=list;then=null;},
  puzzle:cfg=>{P.panel=cfg;},
  finish:()=>P.finished++,end:(kind,missing)=>{P.ended={kind,missing};}};
 P.go=(n,[x,z],st)=>{P.pos={x:CHAPTERS[n].x+x,z};chapterInteract(P.G,st);};
 P.take=(n,st)=>{for(const [id,x,z] of PROPS[n].items){P.go(n,[x,z],st);assert.ok(st.inv.includes(id),'non raccolto '+id);}};
 P.done=()=>{assert.ok(P.panel.check(),'non risolto: '+P.panel.title);const f=P.panel.solved;P.panel=null;f();};
 P.pick=label=>{const c=P.choices.find(c=>c[0].startsWith(label));assert.ok(c,'manca la scelta '+label+' in '+P.title);P.choices=[];c[1]();};
 P.ok=()=>{const f=then;then=null;f?.();};
 return P;
}
const door=n=>[0,CHAPTERS[n].hz-.8];
const solveJigsaw=(j,count)=>{for(let p=0;p<count;p++){while(j.turn[p])turnPiece(j,p);placePiece(j,p,p);}};
const dial=(w,code,size=10)=>[...code].forEach((d,i)=>spin(w,i,+d-w[i],size));

test('ogni stanza ha ingresso, uscita e oggetti raggiungibili',()=>{
 for(const n of [3,4,5,6,7,8,9]){
  const s=chapterSpawn(n),st=newRoomState();assert.ok(chapterStand(s.x,s.z,st),'ingresso '+n);
  assert.ok(chapterStand(CHAPTERS[n].x,CHAPTERS[n].hz-.8,{solved:true}),'uscita '+n);
  for(const [id,x,z] of PROPS[n].items)assert.ok(chapterStand(CHAPTERS[n].x+x,z,st),'capitolo '+n+', oggetto '+id);
 }
});
test('meccaniche: mosaico, costruzione, ghiere',()=>{
 const j=newJigsaw(2,[1,0]);placePiece(j,0,0);placePiece(j,1,1);assert.ok(!jigsawSolved(j));for(let i=0;i<3;i++)turnPiece(j,0);assert.ok(jigsawSolved(j));
 const built=[];assert.ok(!addPart(built,'b',['a','b']));assert.ok(addPart(built,'a',['a','b'])&&addPart(built,'b',['a','b']));
});
test('capitolo III: trovare il vetro, montarlo, girare gli specchi',()=>{
 const P=player(),st=newRoomState(),p=PROPS[3],hit=()=>traceBeam(p.source,[1,0],st.mirrors,p.target).hit;
 P.go(3,[3,1],st);assert.ok(!st.mirrors[2].glass);
 P.take(3,st);P.go(3,[3,1],st);assert.ok(st.mirrors[2].glass&&!hit());P.ok();
 [2,0,1,1].forEach((want,i)=>{const m=st.mirrors[i];while(m.turn!==want&&!st.solved)P.go(3,[m.x,m.z],st);});
 assert.ok(st.solved&&hit()&&P.notes.has('mirror'));P.go(3,door(3),st);assert.equal(P.finished,1);
});
test('capitolo III: nessuna posizione passa senza il vetro',()=>{
 const st=newRoomState(),p=PROPS[3];
 for(let k=0;k<81;k++){st.mirrors.forEach((m,i)=>m.turn=Math.floor(k/3**i)%3);assert.ok(!traceBeam(p.source,[1,0],st.mirrors,p.target).hit);}
});
test('capitolo III: il riflesso si può illuminare ma non apre la porta',()=>{
 const p=PROPS[3],st=newRoomState();st.mirrors[2].glass=true;let fake=0;
 for(let k=0;k<81;k++){st.mirrors.forEach((m,i)=>m.turn=Math.floor(k/3**i)%3);if(traceBeam(p.source,[1,0],st.mirrors,p.decoy).hit){fake++;assert.ok(!traceBeam(p.source,[1,0],st.mirrors,p.target).hit);}}
 assert.ok(fake>0);
});
test('finale in tre tempi: porta, verbale, verità privata',()=>{
 for(const kind of ['truth','open']){const e=ending(kind,()=>false,['x']);assert.equal(e.pages.length,3);}
});
test('capitolo IV: senza tutti i frammenti il mosaico non si apre',()=>{
 const P=player(),st=newRoomState(),cart=PROPS[4].cart;
 P.go(4,cart,st);assert.equal(P.panel,null);
 P.take(4,st);P.go(4,cart,st);assert.ok(!P.panel.check());solveJigsaw(st.torn,6);P.done();
 assert.ok(st.solved&&chapterStand(CHAPTERS[4].x,6.8,st));
});
test('capitolo V: manovella, combinazione, sospetto facoltativo',()=>{
 const P=player(),st=newRoomState();
 P.go(5,PROPS[5].desk,st);assert.equal(P.panel,null);
 P.go(5,PROPS[5].santi,st);P.go(5,PROPS[5].desk,st);assert.ok(st.crank);
 P.go(5,PROPS[5].desk,st);assert.equal(P.panel,null);assert.ok(P.notes.has('need-5'));P.notes.add('up-5c');
 P.go(5,PROPS[5].desk,st);assert.ok(!P.panel.check());dial(st.safe,'1406');P.done();
 assert.ok(st.solved&&P.notes.has('transfers'));P.ok();P.pick('Lucia era coinvolta');assert.ok(P.notes.has('accused'));
});
test('capitolo VI: lanterna, ordine, fuga fra i ripari',()=>{
 const P=player(),st=newRoomState();
 P.go(6,PROPS[6].desk,st);assert.equal(P.panel,null);
 for(const v of PROPS[6].views)P.go(6,v,st);
 P.go(6,PROPS[6].desk,st);for(const k of ['lanterna','olio','vetro'])addPart(st.lamp,k,P.panel.recipe);P.done();assert.ok(st.lantern);
 P.go(6,PROPS[6].desk,st);for(const k of ['ingresso','trasferimento','allarme'])addPart(st.events,k,P.panel.recipe);P.done();P.ok();
 assert.equal(st.escape,'run');
 const lost={...st};let z=-1;for(let i=0;i<400&&lost.escape==='run';i++){z+=2.5*.05;stepChase(lost,CHAPTERS[6].x,z,.05,false);}
 assert.equal(lost.escape,'caught');
 let x=0;z=-1;
 const walk=(tx,tz)=>{while(st.escape==='run'&&Math.hypot(tx-x,tz-z)>.15){const d=Math.hypot(tx-x,tz-z);x+=(tx-x)/d*.125;z+=(tz-z)/d*.125;stepChase(st,CHAPTERS[6].x+x,z,.05,false);}};
 for(const [sx,sz] of PROPS[6].shelters){walk(sx,sz);for(let w=0;w<400&&st.threat>z-11.5;w++)stepChase(st,CHAPTERS[6].x+x,z,.05,false);}
 walk(0,15);assert.equal(st.escape,'safe');
});
test('capitoli VII e VIII: ricalco, torcia, anelli, schedario',()=>{
 const P=player(),a=newRoomState(),b=newRoomState();
 P.take(7,a);P.go(7,PROPS[7].desk,a);assert.equal(P.panel,null);P.pick('Il registro originale');assert.equal(P.panel,null);P.go(7,PROPS[7].desk,a);P.pick('Il verbale, copia B');nudge(a.sheet,-3,2,-1);assert.ok(!P.panel.check());a.sheet.rub=1;P.done();assert.ok(a.solved&&P.notes.has('altered'));
 P.notes.add('accused');
 const front=[PROPS[8].wall[0]-1.2,PROPS[8].wall[1]];
 P.go(8,front,b);assert.equal(P.panel,null);P.take(8,b);
 P.go(8,PROPS[8].torch,b);for(const k of ['legno','stoffa','olio','fiammiferi'])addPart(b.stick,k,P.panel.recipe);P.done();assert.ok(b.torch);
 P.go(8,front,b);b.rings.forEach((v,i)=>spin(b.rings,i,-v,8));P.done();assert.ok(b.panel&&P.notes.has('report'));
 P.go(8,PROPS[8].catalog,b);assert.ok(P.notes.has('need-8'));P.notes.add('up-8c');P.go(8,PROPS[8].catalog,b);dial(b.catalog,'0614');P.done();P.ok();P.ok();assert.ok(b.solved&&P.notes.has('retraction'));
});
test('capitolo IX: pianta, bilancia e sigillo; senza prove il caso resta aperto',()=>{
 const P=player(),st=newRoomState();
 for(const k of ['report','transfers','altered','neri-page'])P.notes.add(k);
 P.take(9,st);P.go(9,PROPS[9].desk,st);solveJigsaw(st.plan,5);P.done();assert.equal(st.stage,1);
 P.go(9,PROPS[9].desk,st);st.pan.push('report','transfers','altered');P.done();assert.equal(st.stage,2);
 P.go(9,PROPS[9].desk,st);dial(st.date,'1211');P.done();P.pick('Trasmetto');assert.ok(st.door&&!P.ended);P.ok();st.seal.forEach((v,i)=>spin(st.seal,i,-v,8));P.done();assert.equal(P.ended.kind,'truth');
 const Q=player(),s2=newRoomState();
 Q.take(9,s2);Q.go(9,PROPS[9].desk,s2);solveJigsaw(s2.plan,5);Q.done();Q.go(9,PROPS[9].desk,s2);Q.pick('Trasmetto');Q.ok();s2.seal.forEach((v,i)=>spin(s2.seal,i,-v,8));Q.done();
 assert.equal(Q.ended.kind,'open');assert.equal(Q.ended.missing.length,3);
 assert.equal(verdictKind(()=>true,false),'open');
 assert.match(ending('truth',k=>k==='retraction',[]).text,/rettifica/);
});
test('i fogli di Dante si raccolgono una volta e contano nel finale',()=>{
 const P=player(),st=newRoomState();
 for(const n of [3,4,5,6,7,8,9]){const at={3:[5,-6],4:[-3,9],5:[0,-2.5],6:[4.2,12],7:[0,-6],8:[5.5,-6.5],9:[0,-4]}[n];
  assert.ok(chapterStand(CHAPTERS[n].x+at[0],at[1],{solved:true}),'foglio '+n);P.go(n,at,st);assert.ok(P.notes.has('foglio-'+n),'foglio '+n);}
 assert.match(ending('truth',k=>k.startsWith('foglio'),[]).text,/nove fogli/);
});
