// Capitoli III-IX: stanze, enigmi, dialoghi e finali.
import {shelfPanel,vUV,floorTiles,roomTiles,sprite,thing,cartSprite} from './dungeon.js';
// La logica parla con il gioco solo attraverso G (say, ask, note, has, chime, finish, end).

export const NOTES={
 'devil-match':'Il Diavolino di Palazzo Vecchietti coincide con la foto del fascicolo.',
 'bellini':'Giulia Bellini, archivista. Il suo fascicolo: deposito 2006, movimentazione non autorizzata.',
 'register-0':'Inventario 2005: 03, 04, 05, 07, 08.',
 'register-1':'Verbale dopo l’incendio: nel totale manca un faldone.',
 'register-2':'Registro di versamento 2006: il 06 è la segnalazione L. Rinaldi.',
 'neri-page':'Pagina di Neri: «Lo hanno tolto dalle mappe, non dagli scaffali».',
 'mirror':'Sotto Santa Maria Maggiore: uno specchio inverte il lato. Non tutto ciò che somiglia è un riflesso.',
 'revisions':'Il verbale ha tre revisioni originali: 2002, 2004, 2006. Le altre sono copie.',
 'receipt':'Ricevuta A e registro del deposito B coincidono sul numero 14. La firma è di Leone Vieri.',
 'santi':'Marco Santi, archivista: aveva con sé il registro dei trasferimenti.',
 'transfers':'Registro originale dei trasferimenti (deposito B, 2006).',
 'sequence':'12 novembre 2006: ingresso 16:10, trasferimento 16:25, allarme 16:40. L’incendio seguì il trasferimento.',
 'altered':'Verbale, copia B: data spostata al 14. L’originale dice 12 novembre 2006.',
 'report':'Segnalazione di Lucia Rinaldi: denunciava il trasferimento prima dell’incendio.',
 'photo-lucia':'Catalogo 0614: nella foto col cappotto c’è Lucia, nel 2006. Non sei tu.',
 'accused':'Hai messo a verbale un sospetto su Lucia.',
 'retraction':'Rettifica: l’accusa a Lucia è ritirata.',
 'position':'Comunicata a Vanni la stanza mancante: la sesta, dietro la bilancia.'
};

export const CHAPTERS={
 3:{roman:'III',name:'Lussuria',title:'Gli specchi',x:1800,hx:6,hz:7,entry:'Santa Maria Maggiore',floor:[.24,.20,.22],wall:[.32,.20,.24]},
 4:{roman:'IV',name:'Gola',title:'Il deposito delle copie',x:1900,hx:5,hz:11,entry:null,floor:[.30,.25,.18],wall:[.36,.30,.20]},
 5:{roman:'V',name:'Avarizia',title:'Le camere di custodia',x:2000,hx:6,hz:9,entry:'Ponte Vecchio',floor:[.26,.25,.23],wall:[.34,.30,.24]},
 6:{roman:'VI',name:'Violenza',title:'La camera della folla',x:2100,hx:5,hz:16,entry:'Rogo di Savonarola',floor:[.20,.17,.16],wall:[.28,.19,.16]},
 7:{roman:'VII',name:'Eresia',title:'La biblioteca delle versioni',x:2200,hx:6,hz:8,entry:null,floor:[.25,.17,.10],wall:[.22,.24,.20]},
 8:{roman:'VIII',name:'Frode',title:'Il chiostro dipinto',x:2300,hx:7,hz:8,entry:'Santissima Annunziata',floor:[.36,.33,.28],wall:[.50,.45,.36]},
 9:{roman:'IX',name:'Tradimento',title:'La sala del giudizio',x:2400,hx:6,hz:10,entry:'Colonna della Giustizia',floor:[.44,.52,.60],wall:[.30,.38,.48]}
};

export const newRoomState=()=>({frame:0,aligned:false,solved:false,view:[],escape:'idle',threat:0,stamina:1,torch:false,panel:false,stage:0,proof:null,t:0});

const PAPER=[.86,.82,.68],DARK=[.06,.05,.05],WOOD=[.28,.18,.09],STONE=[.46,.41,.33],LAMP=[1,.78,.36],GREEN=[.35,1,.55],IRON=[.20,.22,.22];
// Stanze con pietra dipinta: [superficie del pavimento, superficie del soffitto].
const PAINTED={3:[0,3],4:[1,3],5:[0,3],7:[1,3],8:[0,null]};
function chTable(b,x,z){b.box(x,.45,z,.14,.9,.14,WOOD,16);b.box(x,.93,z,.9,.08,.7,WOOD,16);}
function chSheet(b,x,z,col=PAPER){b.box(x,.99,z,.5,.04,.38,col);}
function chLamp(b,x,z,y=2.8,col=LAMP){b.box(x,y,z,.22,.34,.22,col);b.box(x,y+.24,z,.32,.09,.32,DARK);}
function chFigure(b,x,z,col){
 b.box(x-.13,.42,z,.18,.84,.2,col);b.box(x+.13,.42,z,.18,.84,.2,col);
 b.box(x,1.16,z,.55,.68,.3,col);b.oval(x,1.68,z,.17,.2,.17,col);
}
function chShell(b,c){
 const {x,hx,hz,floor,wall}=c;
 b.box(x,-.12,0,hx*2,.24,hz*2,floor,3);
 b.box(x,4.75,0,hx*2+.4,.3,hz*2+.4,[.10,.09,.09]);
 for(const s of [-1,1]){
  b.box(x+s*(hx+.1),2.3,0,.2,4.7,hz*2,wall,3);
  b.box(x,2.3,s*(hz+.1),hx*2,4.7,.2,wall,3);
  for(let z=-hz+3;z<hz-1;z+=6)chLamp(b,x+s*(hx-.2),z);
 }
 // zoccolatura e cornice
 for(const s of [-1,1])for(const [y,h] of [[.2,.4],[4.35,.22]]){
  b.box(x+s*(hx-.05),y,0,.14,h,hz*2,STONE,3);b.box(x,y,s*(hz-.05),hx*2,h,.14,STONE,3);
 }
}
// Posizioni fisse degli oggetti, relative al centro della stanza.
export const PROPS={
 3:{frame:[0,2],figure:[-3,3.5],marks:[0,-.6]},
 4:{folders:[[-3.6,-7],[3.6,-4.5],[-3.6,-2],[3.6,.5],[-3.6,3]],cart:[0,5.4]},
 5:{a:[-3.5,-1],b:[3.5,-1],c:[-3.5,3.5],desk:[0,5.5],santi:[3.8,4]},
 6:{views:[[-3.6,-11],[3.6,-7],[-3.6,-3]],register:[3.6,-3],desk:[0,-1],shelters:[[-3.2,3.5],[3.2,8.5]],light:[0,15]},
 7:{lecterns:[[-3.5,-2],[3.5,-2],[-3.5,2.5],[3.5,2.5]],desk:[0,5.5]},
 8:{wall:[6.9,1],torch:[5.4,-3.2],catalog:[-4,3]},
 9:{neri:[2.6,7.5],vieri:[-1.6,5.5],desk:[0,1.5],scales:[0,8]}
};

const BUILD={
 3(b,c){
  const x=c.x,[fx,fz]=PROPS[3].frame;
  for(const s of [-1,1])for(let z=-5;z<=5;z+=2.5){
   const xx=x+s*5.93,a=s>0?z+.85:z-.85,d=s>0?z-.85:z+.85;
   b.picture([xx,3.6,a],[xx,3.6,d],[xx,.7,d],[xx,.7,a],vUV(2048,3072,512,512),91);
  }
  chTable(b,x-4.6,-4);chSheet(b,x-4.6,-4);
 },
 4(b,c){
  const x=c.x;
  for(const [i,[px,pz]] of PROPS[4].folders.entries()){chTable(b,x+px,pz);chSheet(b,x+px,pz,i%2?PAPER:[.80,.72,.52]);}
  // cataste di copie lungo i muri
  let n=7;
  for(let z=-10;z<=8;z+=1.15)for(const s of [-1,1]){
   n=(n*29+11)%101;const h=.4+(n%9)*.22;
   b.box(x+s*(4.45-(n%3)*.08),h/2,z,.8,h,.8,[.78,.74,.62]);
   for(let y=.12;y<h;y+=.22)b.box(x+s*(4.05-(n%3)*.08),y,z,.03,.02,.8,[.45,.40,.30]);
  }
 },
 5(b,c){
  const x=c.x,p=PROPS[5];
  // ponte di pietra sopra il vuoto
  b.box(x,.015,0,3,.03,18,[.52,.45,.34],3);
  for(const s of [-1,1])for(let z=-7;z<=7;z+=3.5){b.box(x+s*1.6,.5,z,.25,1,.25,STONE,3);b.oval(x+s*1.6,1.1,z,.16,.16,.16,STONE,3);}
  for(const s of [-1,1])for(let z=-8;z<=8;z+=1.3)for(let y=.4;y<3.6;y+=.62){
   b.box(x+s*5.82,y,z,.14,.54,1.15,IRON);b.box(x+s*5.73,y,z,.05,.06,.22,[.80,.62,.24]);
  }
  for(const k of ['a','b','c','desk']){const [px,pz]=p[k];chTable(b,x+px,pz);chSheet(b,x+px,pz);}
  b.box(x+p.santi[0],.3,p.santi[1],.6,.6,.45,WOOD,16);b.box(x+p.santi[0],.66,p.santi[1],.26,.12,.34,[.70,.66,.58]);
 },
 6(b,c){
  const x=c.x,p=PROPS[6];
  for(const [px,pz] of p.views){b.oval(x+px,.03,pz,.8,.02,.8,[.60,.52,.34]);}
  chTable(b,x+p.register[0],p.register[1]);chSheet(b,x+p.register[0],p.register[1]);
  chTable(b,x+p.desk[0],p.desk[1]);
  for(let i=0;i<3;i++)chSheet(b,x+p.desk[0]-.28+i*.28,p.desk[1],i===1?[.80,.72,.52]:PAPER);
  for(const [px,pz] of p.shelters){
   b.oval(x+px,.03,pz,.95,.02,.95,[.30,.70,.42]);chLamp(b,x+px+Math.sign(px)*.55,pz,2.2,GREEN);
   b.box(x+px-Math.sign(px)*.2,1.3,pz-1.05,1.3,2.6,.25,STONE,3);
  }
 },
 7(b,c){
  const x=c.x,p=PROPS[7];
  for(const s of [-1,1])for(let i=0;i<8;i++){
   for(let row=0;row<2;row++)shelfPanel(b,x+s*5.6,s,-8+i*2,-6+i*2,.1+row*2,2.1+row*2,i+row*2+(s>0?1:0));
   b.box(x+s*5.75,2.1,-8+i*2,.34,4,.1,WOOD,16);
  }
  for(const [i,[px,pz]] of p.lecterns.entries()){}
  chTable(b,x+p.desk[0],p.desk[1]);
 },
 8(b,c){
  const x=c.x,p=PROPS[8];
  for(const s of [-1,1])for(let z=-6;z<=6;z+=3){
   b.box(x+s*4.2,1.6,z,.36,3.2,.36,[.68,.64,.55],3);b.box(x+s*4.2,3.3,z,.6,.22,.6,STONE,3);
  }
  // la prospettiva dipinta: un corridoio che non c'è
  for(let i=0;i<5;i++){
   const w=2.6-i*.42,h=3.3-i*.48,xx=x+6.86-i*.012,tone=[.36-i*.06,.31-i*.05,.24-i*.04];
   b.box(xx,h/2+i*.22,p.wall[1],.02,h,w,tone);
  }
  chTable(b,x+p.catalog[0],p.catalog[1]);chSheet(b,x+p.catalog[0],p.catalog[1]);
  b.oval(x+p.torch[0],.03,p.torch[1],.55,.02,.55,[.85,.82,.70]);
 },
 9(b,c){
  const x=c.x,p=PROPS[9];
  const [sx,sz]=p.scales;
  b.box(x+sx,1.7,sz+1,.2,3.4,.2,[.62,.50,.22]);b.box(x+sx,3.35,sz+1,3.6,.12,.12,[.62,.50,.22]);
  for(const s of [-1,1]){
   b.box(x+sx+s*1.7,2.75,sz+1,.03,1.2,.03,IRON);b.oval(x+sx+s*1.7,2.1,sz+1,.55,.08,.55,[.62,.50,.22]);
  }
  for(const s of [-1,1])for(let z=-8;z<=8;z+=4){
   b.oval(x+s*4.9,1.4,z,.45,1.5,.45,[.72,.84,.92]);b.oval(x+s*4.4,.6,z+.7,.28,.7,.28,[.80,.90,.96]);
  }
  chTable(b,x+p.desk[0],p.desk[1]);
  for(let i=0;i<3;i++)chSheet(b,x+p.desk[0]-.28+i*.28,p.desk[1]);
  b.box(x+p.neri[0],.3,p.neri[1]+.45,.8,.6,.5,WOOD,16);
 }
};
export function buildChapters(b){for(const [n,c] of Object.entries(CHAPTERS)){
 chShell(b,c);
 const art=PAINTED[n];
 if(art){
  roomTiles(b,c.x,c.hx,c.hz,4.6,2);floorTiles(b,c.x-c.hx,c.x+c.hx,-c.hz,c.hz,.006,art[0]);
  if(art[1]!==null)floorTiles(b,c.x-c.hx,c.x+c.hx,-c.hz,c.hz,4.59,art[1]);
 }
 BUILD[n](b,c);
}}

export const chapterAt=x=>+Object.keys(CHAPTERS).find(n=>Math.abs(x-CHAPTERS[n].x)<20)||0;
export const chapterSpawn=n=>({x:CHAPTERS[n].x,z:-CHAPTERS[n].hz+1.2,yaw:0});
export function chapterStand(x,z,st){
 const n=chapterAt(x);if(!n)return false;
 const c=CHAPTERS[n],dx=x-c.x;
 if(Math.abs(dx)>c.hx-.55||Math.abs(z)>c.hz-.5)return false;
 if(n===3&&Math.abs(dx)<1.3&&Math.abs(z-2)<.6)return false;
 if(n===4){
  if(Math.abs(dx)>3.75&&z<9)return false;
  // il carrello dei duplicati e la montagna di carta chiudono il passaggio
  if(!st?.solved&&z>6&&z<7.6)return false;
 }
 return true;
}

// La fuga del capitolo VI: la presenza avanza alle spalle; nei ripari passa oltre e perde terreno.
export function stepChase(st,px,pz,dt,running){
 if(st.escape!=='run')return st.escape;
 const c=CHAPTERS[6],safe=PROPS[6].shelters.some(([sx,sz])=>Math.hypot(px-c.x-sx,pz-sz)<1.25);
 st.threat+=dt*(running?3.9:3.5);
 if(safe&&st.threat>pz-2.5){st.t+=dt;st.threat=pz-2.5;if(st.t>2.5){st.threat=pz-12;st.t=0;}}
 else if(!safe)st.t=0;
 if(pz>PROPS[6].light[1]-1.6)st.escape='safe';
 else if(!safe&&st.threat>=pz-.4)st.escape='caught';
 return st.escape;
}

function door(b,c,open){
 if(open){b.box(c.x,1.5,c.hz-.02,1.9,3,.05,DARK);b.box(c.x,3.15,c.hz-.1,2.2,.18,.18,GREEN);}
 else{b.box(c.x,1.5,c.hz-.05,1.9,3,.12,WOOD,16);for(const y of [.7,2.3])b.box(c.x,y,c.hz-.14,1.9,.12,.05,IRON);}
}
export function chapterDynamic(b,eye,st,time){
 const n=chapterAt(eye.x);if(!n)return;
 const c=CHAPTERS[n],x=c.x,p=PROPS[n];
 if(n!==9)door(b,c,st.solved);
 if(n===3){
  const [fx,fz]=p.frame,turn=(st.frame-2)*.55,ca=Math.cos(turn),sa=Math.sin(turn);
  const u=1.5*ca,w=1.5*sa;
  b.picture([x+fx-u,3.2,fz-w],[x+fx+u,3.2,fz+w],[x+fx+u,0,fz+w],[x+fx-u,0,fz-w],vUV(2560,3072,512,512),91);
  if(st.aligned)for(const [side,k] of [[-1,3],[1,2]]){
   // nel vetro: viste di fronte alla cornice, la sinistra ha il nastro a sinistra
   const c=x+fx-side*.3;
   b.picture([c+.27,2.75,fz-.02],[c-.27,2.75,fz-.02],[c-.27,1.15,fz-.02],[c+.27,1.15,fz-.02],vUV(2048+k*512,3072,512,512),91);
  }
  sprite(b,eye,x+p.figure[0],0,p.figure[1],1.9,1.9,vUV(3072,3072,512,512));
  if(st.aligned)b.box(x+fx,3.25,fz,.5,.08,.08,[1,.86,.45]);
  // due segni a terra: combaciano quando la cornice è al posto giusto
  b.box(x,.02,p.marks[1],1.6,.02,.08,PAPER);
  const off=(2-st.frame)*.5;
  b.box(x+off,.035,p.marks[1]+off*.6,1.6,.02,.08,[.95,.75,.30]);
 }else if(n===4){
  const [cx,cz]=p.cart;
  if(!st.solved){
   for(let i=0;i<40;i++){
    const px=-4.2+(i%10)*.93,h=.5+((i*7)%11)*.12;
    b.box(x+px,h/2,6.3+Math.floor(i/10)*.36,.9,h,.34,[.78-(i%3)*.05,.74-(i%3)*.05,.62]);
   }
   for(let i=0;i<7;i++){const s=(time*.4+i*.37)%1;b.box(x-3+i,3*(1-s),6.4,.3,.01,.22,PAPER);}
  }
  cartSprite(b,eye,x+cx+(st.solved?3.6:0),cz);
 }else if(n===7){
  for(const [px,pz] of p.lecterns)sprite(b,eye,x+px,0,pz,.95,1.3,thing(0));
 }else if(n===6){
  // ombre e voci: figure senza volto che ripetono la scena
  if(st.escape==='idle')for(let i=0;i<9;i++){
   const zz=-13+(i*2.9)%13,xx=((i*37)%7-3)*1.2+Math.sin(time*.6+i)*.25;
   if(Math.abs(xx)>1.2)chFigure(b,x+xx,zz,[.035,.03,.04]);
  }
  chLamp(b,x,p.light[1],2.4,st.escape==='idle'?[.20,.35,.25]:GREEN);
  if(st.escape==='run'||st.escape==='safe'){
   const tz=Math.max(-15,Math.min(15,st.threat));
   for(let i=0;i<9;i++){
    const w=Math.sin(time*6+i);
    b.oval(x+(i%5-2)*.8+w*.2,.9+(i%3)*.5,tz-(i%3)*.5,.5,.8+w*.15,.4,[.02,.012,.02]);
   }
   b.box(x-.25,1.9,tz+.4,.08,.05,.04,[1,.3,.1]);b.box(x+.25,1.9,tz+.4,.08,.05,.04,[1,.3,.1]);
  }
 }else if(n===8){
  const [wx,wz]=p.wall;
  if(st.torch){
   for(const dz of [-1.35,1.35])b.box(x+wx-.12,1.7,wz+dz,.03,3.4,.06,[1,.92,.60]);
   b.box(x+wx-.12,3.42,wz,.03,.06,2.76,[1,.92,.60]);
  }
  if(st.panel){
   b.box(x+wx-.14,1.25,wz,.02,2.5,1.5,[.20,.14,.09]);
   for(const dz of [-.8,.8])b.box(x+wx-.18,1.3,wz+dz,.1,2.6,.12,WOOD,16);
   b.box(x+wx-.18,2.62,wz,.1,.12,1.72,WOOD,16);chLamp(b,x+wx-.3,wz,2.2);
   b.box(x+wx-.45,.95,wz,.55,.08,1.2,WOOD,16);chSheet(b,x+wx-.45,wz,[.80,.30,.24]);
  }
 }
}

// Scelta ordinata o multipla: una domanda dopo l'altra, senza testo libero.
function pick(G,title,text,items,count,done,chosen=[]){
 if(chosen.length===count){done(chosen);return;}
 G.ask(title,text+(chosen.length?' Scelti: '+chosen.map(k=>items.find(i=>i[0]===k)[1]).join(' → ')+'.':''),
  items.filter(([k])=>!chosen.includes(k)).map(([k,label])=>[label,()=>pick(G,title,text,items,count,done,[...chosen,k])]),'Lascia stare');
}
const near=(G,c,[px,pz],r=1.5)=>Math.hypot(G.pos().x-c.x-px,G.pos().z-pz)<r;
const atDoor=(G,c)=>Math.hypot(G.pos().x-c.x,G.pos().z-c.hz)<2;

const USE={
 3(G,st,c){
  const p=PROPS[3];
  if(near(G,c,p.figure,1.6)){G.say('La donna di spalle','Sta immobile accanto alla cornice, di spalle come te. Ha un nastro rosso al polso destro. Non risponde.');return;}
  if(near(G,c,p.frame,2.3)){
   if(!st.aligned){
    const turn=d=>()=>{st.frame=Math.max(0,Math.min(2,st.frame+d));
     if(st.frame===2){st.aligned=true;G.chime();G.say('Il rintocco','I due segni sul pavimento si sovrappongono. Il bordo della cornice si accende. Ora nel vetro ci sono due donne.','Guarda');}};
    G.ask('La cornice mobile','Sulla cornice c’è una freccia. A terra, due righe quasi parallele.',
     [['Ruota a destra',turn(1)],['Ruota a sinistra',turn(-1)]],'Lascia così');return;
   }
   if(!st.solved){
    G.ask('Qual è il riflesso?','Nel vetro la donna compare due volte: a sinistra con il nastro sul lato sinistro, a destra con il nastro sul lato destro. Tu e quella vera guardate nella stessa direzione.',
     [['Quella con il nastro sul lato destro',()=>{st.solved=true;G.note('mirror');G.chime();
       G.say('Collegamento · Virgilio','«Da qui non distinguo i riflessi, devo fidarmi di lei.» L’altra figura abbassa il polso quando quella vera non si muove, e si spegne. La porta si apre.','Vai alla porta');}],
      ['Quella con il nastro sul lato sinistro',()=>G.say('Non è uno specchio','Uno specchio inverte il lato: il polso destro di chi guarda nella tua direzione resta alla tua destra. Quella figura ti sta imitando.','Ci ripenso')]],'Aspetta');return;
   }
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La porta','È chiusa. La cornice al centro della sala non è ancora al suo posto.');return;}
  G.say('Gli specchi','Cornici sulle pareti, tutte uguali. Quella al centro si può ruotare.');
 },
 4(G,st,c){
  const p=PROPS[4];
  const sheets=[['a','Rev. 1','Timbro tondo originale, 2002. Sul retro nulla.'],['b','Rev. 2 · grigia','Timbro originale, 2004. Sul retro nulla.'],
   ['c','Rev. 2 · crema','Timbro sbiadito, datata 2001, prima della revisione 1. Sul retro: COPIA.'],['d','Rev. 3 · grigia','Timbro a stampa, senza firma. Sul retro: COPIA CONFORME NON VERIFICATA.'],['e','Rev. 3 · crema','Timbro originale e firma, 2006. Sul retro nulla.']];
  const i=p.folders.findIndex(q=>near(G,c,q));
  if(i>=0){G.say('Fascicolo '+sheets[i][1],sheets[i][2]);return;}
  if(near(G,c,p.cart,1.8)&&!st.solved){
   pick(G,'Il carrello dei duplicati','Metti in fila le tre revisioni originali, dalla prima all’ultima.',sheets.map(s=>[s[0],s[1]]),3,got=>{
    if(got.join('')==='abe'){st.solved=true;G.note('revisions');G.chime();G.say('La carta crolla','Tolte le copie, la catena è chiara. Il carrello scorre di lato e la montagna di fogli si apre.','Passa');return;}
    const copy=got.find(k=>k==='c'||k==='d');
    G.say('Il carrello non si muove',copy?'La scheda '+sheets.find(s=>s[0]===copy)[1]+' è una copia: guarda il retro.':'Gli originali sono giusti, l’ordine no. Segui le revisioni.','Riprova');
   });return;
  }
  if(atDoor(G,c)&&st.solved){G.finish();return;}
  G.say('Carta ovunque','Copie di copie fino al soffitto. Cinque fascicoli sono rimasti sui tavoli.');
 },
 5(G,st,c){
  const p=PROPS[5];
  if(near(G,c,p.a)){G.say('Ricevuta A','Deposito documentale. Ingresso n. 14 · uscita n. 18 · 2006. Firma per autorizzazione: L. Vieri.');return;}
  if(near(G,c,p.b)){G.note('transfers');G.say('Registro del deposito B','Trasferimento n. 14 ricevuto dal deposito principale, 2006. Nessun protocollo in uscita.');return;}
  if(near(G,c,p.c)){G.say('Fascicolo C','Ingresso n. 14 · anno 2009. Forniture per le pulizie.');return;}
  if(near(G,c,p.santi)){G.note('santi');G.say('Marco Santi','Una cassa, un tesserino: Marco Santi, archivista, la seconda vittima. Aveva il registro dei trasferimenti: è quello sul leggio del deposito B.');return;}
  if(near(G,c,p.desk,1.8)&&!st.solved){
   pick(G,'Il banco di confronto','Quali due documenti affianchi?',[['A','Ricevuta A'],['B','Registro deposito B'],['C','Fascicolo C']],2,got=>{
    if(got.sort().join('')!=='AB'){G.say('Non coincidono','Uno dei due riguarda un altro anno. Il confronto resta aperto.','Riprova');return;}
    G.ask('Il numero in comune','Ricevuta A e registro del deposito B. Quale numero li lega?',
     [['14',()=>{st.solved=true;G.note('receipt');G.chime();
       G.say('Collegamento · Vanni','«Confronto la sua copia con i dati acquisiti. Confermato: l’uscita è autorizzata da Leone Vieri, allora direttore del deposito. Bellini e Santi avevano un pezzo ciascuno.»','Continua',()=>accuse(G));}],
      ['18',()=>G.say('Non coincide','Il 18 è l’uscita della ricevuta: nel registro B non compare.','Riprova')],
      ['2006',()=>G.say('È l’anno','L’anno è lo stesso su molti documenti. Serve il numero del trasferimento.','Riprova')]],'Aspetta');
   });return;
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La grata','Si apre solo con il confronto giusto sul banco in fondo.');return;}
  G.say('Cassette di custodia','Centinaia di sportelli numerati. Quello che serve è sui leggii.');
 },
 6(G,st,c){
  const p=PROPS[6];
  if(st.escape==='run')return;
  const scenes=['Una porta aperta. Qualcuno entra con un carrello vuoto. L’orologio non si vede.','Due uomini caricano faldoni e li portano via. Uno firma senza leggere.','Una campanella d’allarme, gente che corre nel corridoio. Fumo.'];
  const v=p.views.findIndex(q=>near(G,c,q,1.3));
  if(v>=0){if(!st.view.includes(v))st.view.push(v);G.say('Punto di vista '+(v+1),scenes[v]);return;}
  if(near(G,c,p.register)){st.view.includes('r')||st.view.push('r');G.say('Registro di custodia','12 novembre 2006. Ore 16:10 ingresso. Ore 16:25 trasferimento. Ore 16:40 allarme.');return;}
  if(near(G,c,p.desk,1.7)&&!st.solved){
   if([0,1,2].some(k=>!st.view.includes(k))){G.say('Il leggio degli eventi','Tre riquadri vuoti. Prima guarda la scena dai tre punti segnati a terra.');return;}
   pick(G,'Ricomponi l’ordine','Che cosa è successo prima?',[['allarme','L’allarme'],['ingresso','L’ingresso'],['trasferimento','Il trasferimento']],3,got=>{
    if(got.join()!=='ingresso,trasferimento,allarme'){G.say('Le ombre si confondono','Qualcosa non torna con gli orari. Il registro di custodia è su un tavolo qui accanto.','Riprova');return;}
    st.solved=true;G.note('sequence');G.chime();
    G.say('Le ombre si voltano','Prima il trasferimento, poi l’incendio. Le figure si girano tutte verso di te. In fondo si accende una luce verde: corri, e usa i ripari verdi per lasciarle passare. Correre consuma il fiato.','Via',()=>{st.escape='run';st.threat=-5;st.stamina=1;st.t=0;});
   });return;
  }
  if(atDoor(G,c)&&st.escape==='safe'){G.finish();return;}
  G.say('La camera della folla','Ombre che ripetono sempre gli stessi gesti. Niente di quello che vedi può toccarti, per ora.');
 },
 7(G,st,c){
  const p=PROPS[7];
  const docs=[['Registro originale','Incendio al deposito: 12 novembre 2006. Firma dei due custodi di turno.'],['Ricevuta d’archivio','Consegna del verbale: fa riferimento ai fatti del 12 novembre 2006.'],
   ['Verbale · copia A','Data dei fatti: 12 novembre 2006. «Incidente elettrico».'],['Verbale · copia B','Data dei fatti: 14 novembre 2006. «Incidente elettrico». Il 4 è scritto sopra una cancellatura.']];
  const i=p.lecterns.findIndex(q=>near(G,c,q));
  if(i>=0){st.view.includes(i)||st.view.push(i);G.say(docs[i][0],docs[i][1]);return;}
  if(near(G,c,p.desk,1.8)&&!st.solved){
   G.ask('Quale verbale è alterato?','Scegli la copia che non torna.',[['Copia A',()=>G.say('Ancora in conflitto','La copia A concorda con registro e ricevuta. Il conflitto resta sulla B.','Riprova')],
    ['Copia B',()=>G.ask('La prova','Che cosa alleghi per dimostrarlo?',[['Il registro originale',()=>{st.solved=true;G.note('altered');G.chime();
       G.say('Collegamento · Virgilio','«Ho sbagliato. Avevo preso il 14 da una trascrizione e l’ho data per buona. Faccia verificare a Vanni, non a me.» La porta si apre.','Vai alla porta');}],
      ['La copia A',()=>G.say('Non basta','Una copia non prova un’altra copia. Serve un originale.','Riprova')]],'Aspetta')]],'Aspetta');return;
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La porta','Chiusa. Il banco in fondo chiede quale versione è falsa.');return;}
  G.say('La biblioteca','Scaffali di versioni ufficiali, tutte rilegate allo stesso modo. Quattro leggii sono illuminati.');
 },
 8(G,st,c){
  const p=PROPS[8],front=[p.wall[0]-1.2,p.wall[1]];
  if(near(G,c,p.torch,1.1)&&!st.torch){st.torch=true;G.chime();G.say('Luce radente','Di taglio, la torcia mostra un bordo netto attorno al corridoio. Non ha profondità: è dipinto su un pannello.','Vai al pannello');return;}
  if(near(G,c,front,2)){
   if(!st.torch){G.say('Il corridoio','Sembra proseguire per metri, ma i passi non fanno eco. Virgilio: «Verifichi la profondità. Di lato, forse, con la torcia».');return;}
   if(!st.panel){st.panel=true;G.note('report');G.say('Dietro il pannello','Una cartella: la segnalazione di Lucia Rinaldi, 9 novembre 2006. Denunciava il trasferimento tre giorni prima dell’incendio e chiedeva di metterlo agli atti. In fondo: «allego fotografia, catalogo n. 0614».','Cerca il catalogo');return;}
  }
  if(near(G,c,p.catalog,1.7)&&!st.solved){
   if(!st.panel){G.say('Il catalogo fotografico','Migliaia di schede. Senza un numero non sai che cosa cercare.');return;}
   const wrong=()=>G.say('Non è questa','La scheda descrive un’altra immagine. Il numero è nella segnalazione.','Riprova');
   G.ask('Il catalogo fotografico','Quale scheda confronti con il numero sul bordo della foto?',[['0416',wrong],['0614',()=>{st.solved=true;G.note('photo-lucia');G.chime();
     G.say('La scheda 0614','«Lucia Rinaldi davanti a Santa Maria Novella, 2006.» Il cappotto è quello che porti oggi. La persona della foto non sei tu: è tua madre.','Continua',()=>{
      if(G.has('accused'))G.say('Rettifica','Scrivi a Vanni che il sospetto messo a verbale su Lucia era sbagliato: la foto la mostra, non la accusa. «Registrata la rettifica, Rinaldi.»','Invia',()=>G.note('retraction'));});}],['4106',wrong]],'Aspetta');return;
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La porta','Prima di uscire ti serve sapere chi c’è in quella fotografia.');return;}
  G.say('Il chiostro','Colonne, una Madonna senza volto, e in fondo a destra un corridoio che non compare nella pianta.');
 },
 9(G,st,c){
  const p=PROPS[9];
  if(near(G,c,p.neri,1.8)){
   G.say('Paolo Neri',st.solved?'«La squadra sta arrivando. Ce la faccio.»':'«Rinaldi? Siamo nella sesta stanza, quella che hanno tolto dalle piante: da sopra nessuno la trova. Dica a Vanni dove siamo, non a lui. Ha ucciso Giulia e Marco per le loro carte. Io sono vivo perché non ha ancora la mia.»');st.stage=Math.max(st.stage,1);return;
  }
  if(near(G,c,p.vieri,2)){
   G.say('Leone Vieri',st.solved?'Si siede e non dice più nulla. Aspetta.':'«Nel 2006 quelle carte mi servivano altrove, poi è arrivato il fuoco. Sua madre voleva parlarne. Ora lo scriverà lei, Rinaldi: il deposito era di Lucia. Per questo le ho lasciato la sua foto, e tutte quelle scene. Mi dia la copia di Neri.»','Non rispondere');return;
  }
  if(near(G,c,p.desk,1.8)&&!st.solved){
   const all=[['report','Segnalazione di Lucia'],['transfers','Registro dei trasferimenti'],['altered','Verbale alterato'],['mirror','La sala degli specchi'],['santi','Il tesserino di Santi'],['neri-page','La pagina di Neri']].filter(([k])=>G.has(k));
   const room=()=>G.ask('La posizione','Vanni: «Non vi vedo su nessuna pianta. Dove siete?»',[
     ['La sesta, dietro la bilancia',()=>{G.note('position');verdict(G,st);}],
     ['La nona, sotto il ghiaccio',()=>G.say('Vanni','«In pianta la nona c’è già. Ricontrolli il taccuino di Neri.»','Riprova')],
     ['La corte del Diavolino',()=>G.say('Vanni','«La corte l’abbiamo trovata. Mi serve la stanza dove siete adesso.»','Riprova')]],'Aspetta');
   if(all.length<3){room();return;}
   pick(G,'Il dossier','Scegli i tre documenti che dimostrano la falsificazione.',all,3,got=>{
    const good=['report','transfers','altered'].every(k=>got.includes(k));st.proof=good;
    if(!good){G.ask('Conclusione provvisoria','Questi documenti non bastano a sostenere la falsificazione.',[['Riguardo le prove',()=>{}],['Comunico solo la posizione',room]],'Aspetta');return;}
    G.ask('La data','Segnalazione, registro e verbale originale concordano. In che giorno bruciò il deposito?',
     [['12 novembre 2006',room],['14 novembre 2006',()=>G.say('È la data alterata','Il 14 compare solo nella copia B.','Riprova')]],'Aspetta');
   });return;
  }
  G.say('La sala del giudizio','Ghiaccio alle pareti, una bilancia enorme. Neri è seduto in fondo. Vieri sta in mezzo.');
 }
};
// La rettifica: dopo il capitolo V si può mettere a verbale un sospetto su Lucia.
function accuse(G){
 G.ask('Commissaria Vanni','«La foto lasciata al piazzale mostra un cappotto, e il nome di Lucia Rinaldi è in margine a un fascicolo. Cosa metto a verbale?»',
  [['Aspetto il catalogo prima di dire chi è',()=>G.say('Vanni','«Bene. Si va avanti con quello che è provato.»')],
   ['Lucia era coinvolta nel deposito',()=>{G.note('accused');G.say('Vanni','«Lo registro come sospetto, non come fatto. Se trova altro, me lo dica.»');}]],'Non rispondo');
}
export function verdictKind(has,proof){return proof===true&&['report','transfers','altered'].every(has)?'truth':'open';}
function verdict(G,st){
 const missing=['report','transfers','altered'].filter(k=>!G.has(k)).map(k=>NOTES[k]);
 G.ask('Vanni','«Posizione ricevuta, squadra in arrivo. Il dossier lo trasmette così o vuole altre verifiche prima di fare un nome?»',[
  ['Trasmetto il dossier completo',()=>{st.solved=true;G.end(verdictKind(G.has,st.proof),missing);}],
  ['Chiedo altre verifiche prima di accusare',()=>{st.solved=true;G.end('open',missing);}]],'Ci penso');
}
export function ending(kind,has,missing){
 let text=kind==='truth'?'La squadra raggiunge la sesta stanza. Neri viene portato su. Vieri viene fermato. Segnalazione, registro e verbale mostrano che nel 2006 trasferì i documenti e falsificò gli atti. Bellini e Santi avevano ritrovato quelle prove: li ha uccisi per non farle uscire, ha sequestrato Neri per avere la sua copia e ha messo in scena i cerchi, con la foto al piazzale, per far ricadere tutto su Lucia. Il nome di Lucia torna dov’era: tra chi aveva denunciato. Che l’incendio lo abbia provocato lui, nessuno può dirlo.':
  'La squadra raggiunge la sesta stanza e Neri viene soccorso. Vieri viene fermato per il sequestro, ma senza prove complete non si può dire perché abbia ucciso Bellini e Santi: il fascicolo è ancora aperto.'+(missing.length?' Manca: '+missing.join(' '):' Le verifiche richieste sono in corso.');
 if(has('retraction'))text+=' Agli atti resta anche la tua rettifica su Lucia.';
 return {title:kind==='truth'?'La verità agli atti':'Il fascicolo aperto',text};
}

export function chapterInteract(G,st){const n=chapterAt(G.pos().x);if(n)USE[n](G,st,CHAPTERS[n]);}
export const INTRO={
 3:'Sale di specchi sotto Santa Maria Maggiore. Al centro una cornice che gira. Accanto, una donna di spalle con un nastro al polso.',
 4:'Un deposito soffocato dalle copie. La carta si muove da sola e chiude il passaggio.',
 5:'Un ponte di pietra tra pareti di cassette blindate. Qui sono rimaste le ricevute.',
 6:'Buio, voci sovrapposte, ombre che rifanno una scena del 2006. Tre punti a terra sono chiari.',
 7:'La biblioteca delle versioni ufficiali. Ogni leggio racconta lo stesso fatto in modo diverso.',
 8:'Un chiostro che non torna con la pianta. In fondo a destra, un corridoio troppo perfetto.',
 9:'Gelo. Questa stanza non è in nessuna pianta. Una bilancia, Neri seduto in fondo, e Leone Vieri in piedi che ti aspettava.'
};
export function chapterGoal(n,st){
 if(n===3)return st.solved?'Raggiungi la porta':st.aligned?'Indica il riflesso vero':'Allinea la cornice';
 if(n===4)return st.solved?'Raggiungi la porta':'Ordina le revisioni originali';
 if(n===5)return st.solved?'Raggiungi la porta':'Collega i documenti del 2006';
 if(n===6)return st.escape==='run'?'Raggiungi la luce verde':st.escape==='safe'?'Raggiungi la porta':st.view.filter(v=>v!=='r').length<3?'Guarda la scena dai tre punti':'Ricomponi l’ordine al leggio';
 if(n===7)return st.solved?'Raggiungi la porta':'Trova il verbale alterato';
 if(n===8)return st.solved?'Raggiungi la porta':!st.torch?'Verifica il corridoio':!st.panel?'Apri il pannello':'Confronta il catalogo';
 return st.solved?'':st.stage?'Componi il dossier al tavolo':'Parla con Neri';
}
export function chapterHint(n,st){
 if(n===3)return st.aligned?'Guardi il nastro: lei e la donna guardate nella stessa direzione, e uno specchio tiene il suo destro alla vostra destra.':'La donna porta un nastro. Poi provi a ruotare la cornice finché le due righe a terra si sovrappongono.';
 if(n===4)return 'Legga i timbri e il retro dei fogli. Solo tre sono originali.';
 if(n===5)return 'Due documenti parlano dello stesso anno e dello stesso trasferimento. Il terzo no.';
 if(n===6)return st.escape==='run'?'Il verde è riparo. Ci resti finché passano.':'Guardi dai tre punti a terra. Gli orari sono sul registro di custodia.';
 if(n===7)return 'Confronti solo le date. Un originale vale più di due copie.';
 if(n===8)return !st.torch?'Verifichi la profondità: si metta sul segno a terra, di lato, con la luce di taglio.':!st.panel?'Il bordo illuminato indica il pannello.':'Il numero di catalogo è scritto nella segnalazione.';
 return 'Lei ha: '+['segnalazione di Lucia','registro dei trasferimenti','verbale alterato'].join(', ')+'. La stanza mancante gliela dice Neri.';
}
