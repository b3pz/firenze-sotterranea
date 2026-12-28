import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS,PROPS,newRoomState,chapterSpawn,chapterStand,chapterInteract,stepChase,verdictKind,ending} from '../src/chapters.js';

// Un giocatore finto: va nei punti giusti e sceglie le risposte per nome.
function player(){
 const P={notes:new Set(),pos:{x:0,z:0},choices:[],finished:0,ended:null,title:''};
 let then=null;
 P.G={pos:()=>P.pos,has:id=>P.notes.has(id),note:id=>P.notes.add(id),chime(){},
  say:(t,b,l,fn)=>{P.title=t;P.choices=[];then=fn||null;},
  ask:(t,b,list)=>{P.title=t;P.choices=list;then=null;},
  finish:()=>P.finished++,end:(kind,missing)=>{P.ended={kind,missing};}};
 P.go=(n,[x,z],st)=>{P.pos={x:CHAPTERS[n].x+x,z};chapterInteract(P.G,st);};
 P.pick=label=>{const c=P.choices.find(c=>c[0].startsWith(label));assert.ok(c,'manca la scelta '+label+' in '+P.title);P.choices=[];c[1]();};
 P.ok=()=>{const f=then;then=null;f?.();};
 return P;
}
const door=n=>[0,CHAPTERS[n].hz-.8];

test('ogni stanza ha ingresso e uscita calpestabili',()=>{
 for(const n of [3,4,5,6,7,8,9]){
  const s=chapterSpawn(n);assert.ok(chapterStand(s.x,s.z,newRoomState()),'ingresso '+n);
  assert.ok(chapterStand(CHAPTERS[n].x,CHAPTERS[n].hz-.8,{solved:true}),'uscita '+n);
 }
});
test('capitolo III: cornice, riflesso, uscita',()=>{
 const P=player(),st=newRoomState();
 P.go(3,door(3),st);assert.equal(P.finished,0);
 for(let i=0;i<2;i++){P.go(3,[0,.8],st);P.pick('Ruota a destra');}
 assert.ok(st.aligned);P.go(3,[0,.8],st);P.pick('Quella con il nastro sul lato destro');
 P.go(3,door(3),st);assert.equal(P.finished,1);
});
test('capitolo IV: solo gli originali in ordine aprono il passaggio',()=>{
 const P=player(),st=newRoomState(),cart=PROPS[4].cart;
 P.go(4,cart,st);P.pick('Rev. 1');P.pick('Rev. 2 · crema');P.pick('Rev. 3 · crema');assert.ok(!st.solved);
 assert.ok(!chapterStand(CHAPTERS[4].x,6.8,st));
 P.go(4,cart,st);P.pick('Rev. 1');P.pick('Rev. 2 · grigia');P.pick('Rev. 3 · crema');
 assert.ok(st.solved&&chapterStand(CHAPTERS[4].x,6.8,st));
});
test('capitolo V: ricevuta e registro, numero 14, sospetto facoltativo',()=>{
 const P=player(),st=newRoomState();
 P.go(5,PROPS[5].b,st);P.go(5,PROPS[5].desk,st);P.pick('Ricevuta A');P.pick('Registro deposito B');P.pick('14');
 assert.ok(st.solved&&P.notes.has('transfers'));P.ok();P.pick('Lucia era coinvolta');assert.ok(P.notes.has('accused'));
});
test('capitolo VI: tre visuali, ordine, fuga fra i ripari',()=>{
 const P=player(),st=newRoomState();
 P.go(6,PROPS[6].desk,st);assert.equal(st.escape,'idle');
 for(const v of PROPS[6].views)P.go(6,v,st);
 P.go(6,PROPS[6].desk,st);P.pick('L’ingresso');P.pick('Il trasferimento');P.pick('L’allarme');P.ok();
 assert.equal(st.escape,'run');
 // camminando senza ripari si viene raggiunti
 const lost={...st};let z=-1;for(let i=0;i<400&&lost.escape==='run';i++){z+=2.5*.05;stepChase(lost,CHAPTERS[6].x,z,.05,false);}
 assert.equal(lost.escape,'caught');
 // passando dai ripari si arriva, anche senza correre
 let x=0;z=-1;let wait=0;
 const walk=(tx,tz)=>{while(st.escape==='run'&&Math.hypot(tx-x,tz-z)>.15){const d=Math.hypot(tx-x,tz-z);x+=(tx-x)/d*.125;z+=(tz-z)/d*.125;stepChase(st,CHAPTERS[6].x+x,z,.05,false);}};
 for(const [sx,sz] of PROPS[6].shelters){walk(sx,sz);for(wait=0;wait<400&&st.threat>z-11.5;wait++)stepChase(st,CHAPTERS[6].x+x,z,.05,false);}
 walk(0,15);assert.equal(st.escape,'safe');
});
test('capitoli VII e VIII: verbale falso, pannello, catalogo',()=>{
 const P=player(),a=newRoomState(),b=newRoomState();
 P.go(7,PROPS[7].desk,a);P.pick('Copia B');P.pick('Il registro originale');assert.ok(a.solved&&P.notes.has('altered'));
 P.notes.add('accused');
 const front=[PROPS[8].wall[0]-1.2,PROPS[8].wall[1]];
 P.go(8,front,b);assert.ok(!b.panel);P.go(8,PROPS[8].torch,b);P.go(8,front,b);assert.ok(b.panel);
 P.go(8,PROPS[8].catalog,b);P.pick('0614');P.ok();P.ok();assert.ok(b.solved&&P.notes.has('retraction'));
});
test('capitolo IX: il finale dipende dalle prove',()=>{
 const P=player(),st=newRoomState();
 for(const k of ['report','transfers','altered','neri-page'])P.notes.add(k);
 P.go(9,PROPS[9].desk,st);P.pick('Segnalazione');P.pick('Registro dei trasferimenti');P.pick('Verbale');P.pick('12 novembre');P.pick('La sesta');P.pick('Trasmetto');
 assert.equal(P.ended.kind,'truth');
 const Q=player(),s2=newRoomState();
 Q.go(9,PROPS[9].desk,s2);Q.pick('La sesta');Q.pick('Trasmetto');
 assert.equal(Q.ended.kind,'open');assert.equal(Q.ended.missing.length,3);
 assert.equal(verdictKind(()=>true,false),'open');
 assert.match(ending('truth',k=>k==='retraction',[]).text,/rettifica/);
});
