// Capitoli III-IX: stanze, enigmi, dialoghi e finali.
import {iconFor} from './inventory.js';
import {traceBeam,newJigsaw,jigsawSolved,wheelsMatch,crafted,aligned} from './mechanics.js';
import {cuv,auv,ART,billboard,decal,smooth,panels,figure,furniture,shelfPanel,vUV,floorTiles,roomTiles,sprite,thing,cartSprite,turned,still,prop} from './dungeon.js';
// La logica parla con il gioco solo attraverso G (say, ask, note, has, chime, finish, end).

export const NOTES={
 'treno-fascicolo':'Bellini Giulia, 34 anni, archivista all’Archivio di Stato. Stava ricostruendo l’incendio del 2006 in un deposito di documenti.',
 'treno-nota':'Sono aggregato alla Questura di Firenze. Mi affiancherà un consulente, il professor Virgilio Sarti.',
 'treno-telefono':'Vanni: prima di sparire la Bellini è venuta in Questura e ha chiesto di me, per nome.',
 'treno-cartolina':'La grafia di mia madre: «Non tornare per me. Torna solo se qualcuno ha bisogno.»',
 'devil-match':'Il Diavolino di Palazzo Vecchietti guarda in una vetrina: nel vetro c’è una scala che in strada non esiste.',
 'bellini':'Giulia Bellini, archivista. Il suo fascicolo: deposito 2006, movimentazione non autorizzata.',
 'register-0':'Inventario 2005: 03, 04, 05, 07, 08.',
 'register-1':'Verbale dopo l’incendio: nel totale manca un faldone.',
 'register-2':'Registro di versamento 2006: il 06 è la segnalazione L. Rinaldi.',
 'neri-page':'Pagina di Neri: «Lo hanno tolto dalle mappe, non dagli scaffali».',
 'mirror':'Sotto Santa Maria Maggiore: uno specchio inverte il lato. Non tutto ciò che somiglia è un riflesso.',
 'revisions':'Il verbale ha tre revisioni originali: 2002, 2004, 2006. Le altre sono copie.',
 'receipt':'Ricevuta A e registro del deposito B coincidono sul numero 14. La firma è di Leone Vieri.',
 'santi':'Marco Santi, archivista scomparso: la regola della sua cassetta l’ha lasciata a una vicina, in Piazzetta del Giglio.',
 'transfers':'Registro originale dei trasferimenti (deposito B, 2006).',
 'sequence':'La sera dell’incendio: un carrello entra vuoto, i faldoni escono, poi suona l’allarme. Le carte furono portate via prima del fuoco.',
 'altered':'Verbale, copia B: data spostata al 14. L’originale dice 12 novembre 2006.',
 'report':'Segnalazione di Lucia Rinaldi: denunciava il trasferimento prima dell’incendio. In fondo: «Nel catalogo la foto è sotto l’anno e il numero dell’uscita».',
 'photo-lucia':'Catalogo 0614: nella foto col cappotto c’è Lucia, nel 2006. Non sei tu.',
 'accused':'Hai messo a verbale un sospetto su Lucia.',
 'retraction':'Rettifica: l’accusa a Lucia è ritirata.',
 'position':'Ricostruita la pianta: la casella vuota è la sesta stanza, quella in cui ti trovi.'
};

// I nove fogli attribuiti a Dante (invenzione del gioco): uno per capitolo, raccontano la Soglia.
export const PAGES={
 1:'«Sotto la mia città vi sono porte. La Confraternita della Soglia vuole aprirle perché i demoni salgano.»',
 2:'«Cancellano le stanze dalle carte, perché nessuno scenda a richiuderle.»',
 3:'«Ne trovai una socchiusa. Non vi entrai: guardai. E quel che vidi non mi lasciò più.»',
 4:'«Vidi cerchi, uno sotto l’altro, e a ciascuno la sua colpa. Lo scriverò come un viaggio, perché nessuno mi crederebbe testimone.»',
 5:'«Mi offrirono oro per tacere. Poi mi offrirono l’esilio.»',
 6:'«Quando una porta è aperta, ciò che sta sotto ripete i gesti di sopra: ombre, voci, bestie.»',
 7:'«Diranno che inventai. Lasciate che lo dicano: chi crede a un poema non cerca la porta.»',
 8:'«Fondai i Custodi del Giglio. Il sigillo passa di madre in figlio, a chi sa tacere e scendere.»',
 9:'«L’ultima porta si chiude solo da dentro: si girino i tre cerchi del sigillo finché il giglio torni intero.»'
};
for(const [n,t] of Object.entries(PAGES))NOTES['foglio-'+n]='Foglio di Dante '+n+': '+t;
const PAGE_AT={3:[5,-6],4:[-3,9],5:[0,-2.5],6:[4.2,12],7:[0,-6],8:[5.5,-6.5],9:[0,-4]};

export const CHAPTERS={
 3:{roman:'III',name:'Lussuria',title:'Gli specchi',x:1800,hx:6,hz:7,entry:'Santa Maria Maggiore',floor:[.24,.20,.22],wall:[.32,.20,.24]},
 4:{roman:'IV',name:'Gola',title:'Il deposito delle copie',x:1900,hx:5,hz:11,entry:null,floor:[.30,.25,.18],wall:[.36,.30,.20]},
 5:{roman:'V',name:'Avarizia',title:'Le camere di custodia',x:2000,hx:6,hz:9,entry:'Ponte Vecchio',floor:[.26,.25,.23],wall:[.34,.30,.24]},
 6:{roman:'VI',name:'Violenza',title:'La camera della folla',x:2100,hx:5,hz:16,entry:'Rogo di Savonarola',floor:[.20,.17,.16],wall:[.28,.19,.16]},
 7:{roman:'VII',name:'Eresia',title:'La biblioteca delle versioni',x:2200,hx:6,hz:8,entry:null,floor:[.25,.17,.10],wall:[.22,.24,.20]},
 8:{roman:'VIII',name:'Frode',title:'Il chiostro dipinto',x:2300,hx:7,hz:8,entry:'Santissima Annunziata',floor:[.36,.33,.28],wall:[.50,.45,.36]},
 9:{roman:'IX',name:'Tradimento',title:'La sala del giudizio',x:2400,hx:6,hz:10,entry:'Colonna della Giustizia',floor:[.44,.52,.60],wall:[.30,.38,.48]}
};

export const newRoomState=()=>({solved:false,view:[],escape:'idle',threat:0,stamina:1,torch:false,panel:false,stage:0,proof:null,t:0,
 inv:[],crank:false,lantern:false,door:false,seal:[2,5,7],
 // III: specchi (0 «/», 1 «\», 2 di taglio); a quello centrale manca il vetro
 mirrors:[{x:-1,z:-4,turn:0,glass:true},{x:3,z:-4,turn:1,glass:true},{x:3,z:1,turn:0,glass:false},{x:-3,z:1,turn:0,glass:true}],
 torn:newJigsaw(6,[1,2,3,1,0,2]),plan:newJigsaw(5,[2,1,3,0,1]),
 safe:[0,0,0,0],catalog:[0,0,0,0],date:[0,0,0,0],
 lamp:[],events:[],stick:[],sheet:{x:3,y:-2,r:1,rub:0},rings:[3,6,1],pan:[]});

const PAPER=[.86,.82,.68],DARK=[.06,.05,.05],WOOD=[.28,.18,.09],STONE=[.46,.41,.33],LAMP=[1,.78,.36],GREEN=[.35,1,.55],IRON=[.20,.22,.22];
// Stanze con pietra dipinta: [superficie del pavimento, superficie del soffitto].
const PAINTED={3:[0,3],4:[1,3],5:[0,3],7:[1,3],8:[0,null]};
// Pareti dipinte delle singole stanze: riquadri nel secondo atlante.
const CARTE=[1024,1024],COPIE=[1536,1024],CASSETTE=[1024,1536];
const CHIOSTRO=[[2048,1024],[2560,1536],[2560,1024],[2560,1536]],GHIACCIO=[3072,1024];
function walls(b,c,side,front){
 const {x,hx,hz}=c;
 panels(b,[x+hx-.03,0,hz],[0,0,-2*hz],4.6,side);panels(b,[x-hx+.03,0,-hz],[0,0,2*hz],4.6,side);
 if(front){panels(b,[x+hx,0,hz-.03],[-2*hx,0,0],4.6,front);panels(b,[x-hx,0,-hz+.03],[2*hx,0,0],4.6,front);}
}
const STAND={};let building=0;
const stand=(x,z,w,h,uv,y=0)=>(STAND[building]??=[]).push([x,z,w,h,uv,y]);
// Tavoli e casse sono solidi con le facce dipinte (206): stanno fermi e ci si gira intorno.
const MOBILI={};
const table=(x,z,kind=0,w=1.25)=>(MOBILI[building]??=[]).push([x,z,kind,w]);
// riga e colonna del disegno 206
const faccia=(r,c)=>[(r*1024+c*256+3)/4096,(3328+3)/2048,(r*1024+c*256+253)/4096,(3328+253)/2048];
function mobile(b,x,z,kind,w,cx){
 // il fronte guarda il centro della stanza
 const [fx,fz]=Math.abs(x-cx)>Math.abs(z)?[x>cx?-1:1,0]:[0,z>0?-1:1];
 const at=(u,y,d)=>[x-fz*u+fx*d,y,z+fx*u+fz*d];
 const lati=(W,D,y0,y1,fronte,fianco,retro,u0=0,d0=0)=>{
  const l=u0-W/2,r=u0+W/2,n=d0+D/2,f=d0-D/2;
  for(const [a,c,uv] of [[[l,n],[r,n],fronte],[[r,n],[r,f],fianco],[[r,f],[l,f],retro],[[l,f],[l,n],fianco]])
   b.picture(at(a[0],y1,a[1]),at(c[0],y1,c[1]),at(c[0],y0,c[1]),at(a[0],y0,a[1]),uv,95);
 };
 const piano=(W,D,y,uv)=>b.picture(at(-W/2,y,-D/2),at(W/2,y,-D/2),at(W/2,y,D/2),at(-W/2,y,D/2),uv,95);
 b.oval(x,.011,z,w*.5,.004,w*.42,[0,0,0],97);
 if(kind===3){const W=w*.86,D=w*.66,H=w*.72;lati(W,D,0,H,faccia(0,0),faccia(0,1),faccia(0,3));piano(W,D,H,faccia(0,2));return;}
 const W=w*.95,D=w*.62,H=w*.56;
 if(kind===2){lati(W,D,0,H,faccia(2,1),faccia(2,2),faccia(2,2));piano(W,D,H,faccia(2,0));return;}
 const gamba=faccia(1,2),g=w*.09;
 for(const u of [-1,1])for(const d of [-1,1])lati(g,g,0,H-w*.14,gamba,gamba,gamba,u*(W/2-g),d*(D/2-g));
 lati(W,D,H-w*.14,H,faccia(1,kind===1?1:0),faccia(1,0),faccia(1,0));
 piano(W,D,H,faccia(1,kind===0?3:0));
}
function chLamp(b,x,z,y=2.8,col=LAMP){stand(x,z,.6,.8,ART.colonne(col===GREEN?3:2),y-.4);}
function chShell(b,c){
 const {x,hx,hz,floor,wall}=c;
 b.box(x,-.12,0,hx*2,.24,hz*2,floor,3);
 b.box(x,4.75,0,hx*2+.4,.3,hz*2+.4,[.10,.09,.09]);
 for(const s of [-1,1]){
  b.box(x+s*(hx+.1),2.3,0,.2,4.7,hz*2,wall,3);
  b.box(x,2.3,s*(hz+.1),hx*2,4.7,.2,wall,3);
  for(let z=-hz+3;z<hz-1;z+=6)chLamp(b,x+s*(hx-.3),z);
 }
 // zoccolatura e cornice
 for(const s of [-1,1])for(const [y,h] of [[.2,.4],[4.35,.22]]){
  b.box(x+s*(hx-.05),y,0,.14,h,hz*2,STONE,3);b.box(x,y,s*(hz-.05),hx*2,h,.14,STONE,3);
 }
}
// Posizioni fisse degli oggetti, relative al centro della stanza.
// items: [sigla, x, z, nome, colore] da raccogliere.
const CARTA=[.93,.88,.70],VETRO=[.55,.85,1],FERRO=[.70,.72,.74],LEGNO=[.62,.42,.20],STOFFA=[.80,.30,.24],OLIO=[.85,.68,.18];
export const PROPS={
 3:{source:[-5,-4],target:[-3,5],decoy:[3,5],items:[['vetro',5,5.5,'Il vetro di uno specchio',VETRO]]},
 4:{folders:[[-3.6,-7],[3.6,-4.5],[-3.6,-2],[3.6,.5],[-3.6,3]],cart:[0,5.4],
  items:[[0,-3.6,-6,'Un frammento strappato',CARTA],[1,3.6,-3.5,'Un frammento strappato',CARTA],[2,-3.6,-1,'Un frammento strappato',CARTA],
   [3,3.6,1.5,'Un frammento strappato',CARTA],[4,-3.6,4,'Un frammento strappato',CARTA],[5,3,4.8,'Un frammento strappato',CARTA]]},
 5:{a:[-3.5,-1],b:[3.5,-1],c:[-3.5,3.5],desk:[0,5.5],santi:[3.8,4],items:[]},
 6:{views:[[-3.6,-11],[3.6,-7],[-3.6,-3]],register:[3.6,-3],desk:[0,-1],shelters:[[-3.2,3.5],[3.2,8.5]],light:[0,15],items:[]},
 7:{lecterns:[[-3.5,-2],[3.5,-2],[-3.5,2.5],[3.5,2.5]],desk:[0,5.5],
  items:[['velina',4.6,-6,'Un foglio di carta velina',CARTA],['matita',-4.6,5.5,'Una matita grassa',FERRO]]},
 8:{wall:[6.9,1],torch:[5.4,-3.2],catalog:[-4,3],
  items:[['legno',-5.5,-5,'Un bastone di legno',LEGNO],['stoffa',5.5,5,'Una striscia di stoffa',STOFFA],['olio',-5.5,5.5,'Un’ampolla d’olio',OLIO],['fiammiferi',3,-6,'Una scatola di fiammiferi',CARTA]]},
 9:{neri:[2.6,7.5],vieri:[-1.6,5.5],desk:[0,1.5],scales:[0,8],
  items:[[0,-4.2,-7,'Un pezzo della pianta',CARTA],[1,4.2,-5,'Un pezzo della pianta',CARTA],[2,-4.2,0,'Un pezzo della pianta',CARTA],[3,4.2,2.5,'Un pezzo della pianta',CARTA],[4,-4.2,6.5,'Un pezzo della pianta',CARTA]]}
};
const got=(st,id)=>st.inv.includes(id);
const count=(st,n)=>PROPS[n].items.filter(i=>got(st,i[0])).length;

const BUILD={
 3(b,c){
  const x=c.x,p=PROPS[3];
  for(const s of [-1,1])for(let z=-5;z<=5;z+=2.5){
   const xx=x+s*5.93,a=s>0?z+.85:z-.85,d=s>0?z-.85:z+.85;
   b.picture([xx,3.6,a],[xx,3.6,d],[xx,.7,d],[xx,.7,a],vUV(2048,3072,512,512),91);
  }
  // la lanterna da cui parte il raggio e le pedane degli specchi
  stand(x+p.source[0]-.3,p.source[1],.8,1.5,ART.colonne(0));chLamp(b,x+p.source[0]-.3,p.source[1],1.8);
  for(const m of newRoomState().mirrors)decal(b,x+m.x,m.z,.7,ART.segno(0),.03);
  decal(b,x+p.target[0],p.target[1],.8,ART.segno(1));decal(b,x+p.decoy[0],p.decoy[1],.8,ART.segno(1));
 },
 4(b,c){
  const x=c.x;
  for(const [i,[px,pz]] of PROPS[4].folders.entries()){table(x+px,pz,i%2?3:0);}
  // cataste di copie lungo i muri
  let n=7;
  for(let z=-10;z<=8;z+=1.15)for(const s of [-1,1]){
   n=(n*29+11)%101;const h=.4+(n%9)*.22;
   b.box(x+s*(4.45-(n%3)*.08),h/2,z,.8,h,.8,[.78,.74,.62]);
   // facce dipinte: le carte sono il centro del riquadro "muro di carta" (82)
   const half=h/2>0?.4:0,xf=x+s*(4.45-(n%3)*.08)-s*(half+.006),uv=(w)=>cuv(1650+(n%5)*14,1470-Math.round(h*140),w,Math.round(h*140));
   const za=z-s*half,zb=z+s*half,back=xf+s*2*half;
   b.picture([xf,h,za],[xf,h,zb],[xf,0,zb],[xf,0,za],uv(150),92);
   for(const [zz,d] of [[z-half-.006,1],[z+half+.006,-1]]){const x0=d*s>0?xf:back,x1=d*s>0?back:xf;b.picture([x0,h,zz],[x1,h,zz],[x1,0,zz],[x0,0,zz],uv(150),92);}
  }
 },
 5(b,c){
  const x=c.x,p=PROPS[5];
  // ponte di pietra sopra il vuoto
  b.box(x,.015,0,3,.03,18,[.52,.45,.34],3);
  for(const s of [-1,1])for(let z=-7;z<=7;z+=3.5){stand(x+s*1.6,z,.9,1.25,ART.colonne(0));}
  for(const k of ['a','b','c']){const [px,pz]=p[k];table(x+px,pz,0);}
  table(x+p.desk[0],p.desk[1],1);
  table(x+p.santi[0],p.santi[1],3,1.1);
 },
 6(b,c){
  const x=c.x,p=PROPS[6];
  for(const [px,pz] of p.views){decal(b,x+px,pz,.85,ART.segno(1),.03);}
  table(x+p.register[0],p.register[1],0);
  table(x+p.desk[0],p.desk[1],1,1.5);
  for(const [px,pz] of p.shelters){
   decal(b,x+px,pz,1,ART.segno(2),.03);
   stand(x+px+Math.sign(px)*.5,pz-.7,1.7,2.3,ART.colonne(4));
  }
 },
 7(b,c){
  const x=c.x,p=PROPS[7];
  for(const s of [-1,1])for(let i=0;i<8;i++){
   for(let row=0;row<2;row++)shelfPanel(b,x+s*5.6,s,-8+i*2,-6+i*2,.1+row*2,2.1+row*2,i+row*2+(s>0?1:0));
   b.box(x+s*5.75,2.1,-8+i*2,.34,4,.1,WOOD,16);
  }
  for(const [i,[px,pz]] of p.lecterns.entries()){}
  table(x+p.desk[0],p.desk[1],1,1.5);
 },
 8(b,c){
  const x=c.x,p=PROPS[8];
  for(const s of [-1,1])for(let z=-6;z<=6;z+=3){
   stand(x+s*4.2,z,1.6,4.2,ART.colonne(1));
  }
  // la prospettiva dipinta: un corridoio che non c'è
  const [wx,wz]=p.wall,xx=x+wx-.06;
  b.picture([xx,3.6,wz+1.5],[xx,3.6,wz-1.5],[xx,0,wz-1.5],[xx,0,wz+1.5],cuv(2048,1536,512,512),92);
  decal(b,x+p.torch[0],p.torch[1],.65,ART.segno(1),.03);
 },
 9(b,c){
  const x=c.x,p=PROPS[9];
  table(x+p.desk[0],p.desk[1],2,1.7);
  table(x+p.neri[0],p.neri[1]+.5,3,1);
 }
};
export function buildChapters(b){for(const [n,c] of Object.entries(CHAPTERS)){
 building=+n;STAND[n]=[];MOBILI[n]=[];
 chShell(b,c);
 const art=PAINTED[n];
 if(art){
  roomTiles(b,c.x,c.hx,c.hz,4.6,2);floorTiles(b,c.x-c.hx,c.x+c.hx,-c.hz,c.hz,.006,art[0]);
  if(art[1]!==null)floorTiles(b,c.x-c.hx,c.x+c.hx,-c.hz,c.hz,4.59,art[1]);
 }
 const {x,hx,hz}=c;
 // il segno della Soglia, graffiato accanto alla porta d'uscita
 if(n!=='9')b.picture([x+2.9,2.1,hz-.14],[x+1.9,2.1,hz-.14],[x+1.9,1.1,hz-.14],[x+2.9,1.1,hz-.14],cuv(3328,3840,256,256),92);
 if(n==='6'){smooth(b,[x-hx,0,hz-.04],[2*hx,0,0],[0,4.6,0],1);smooth(b,[x+hx,0,-hz+.04],[-2*hx,0,0],[0,4.6,0],1);smooth(b,[x+hx-.04,0,hz],[0,0,-2*hz],[0,4.6,0],1);smooth(b,[x-hx+.04,0,-hz],[0,0,2*hz],[0,4.6,0],1);}
 if(n==='8')smooth(b,[x-hx,.008,-hz],[2*hx,0,0],[0,0,2*hz],3);
 if(n==='6'||n==='8'||n==='9')smooth(b,[x-hx,4.58,-hz],[2*hx,0,0],[0,0,2*hz],n==='8'?2:n==='9'?4:0,n==='9'?7:2.5);
 if(n==='4')walls(b,c,[CARTE]);
 if(n==='5')walls(b,c,[CASSETTE]);
 if(n==='8')walls(b,c,CHIOSTRO,[[2560,1536]]);
 if(n==='9'){walls(b,c,[GHIACCIO],[GHIACCIO]);for(let zz=-c.hz;zz<c.hz;zz+=4)for(let xx=-c.hx;xx<c.hx;xx+=4)b.picture([c.x+xx,.008,zz],[c.x+xx+4,.008,zz],[c.x+xx+4,.008,zz+4],[c.x+xx,.008,zz+4],cuv(3584,1536,512,512),92);}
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
 st.threat+=dt*(running?6.4:3.5);
 if(safe&&st.threat>pz-2.5){st.t+=dt;st.threat=pz-2.5;if(st.t>2.5){st.threat=pz-12;st.t=0;}}
 else if(!safe)st.t=0;
 if(pz>PROPS[6].light[1]-1.6)st.escape='safe';
 else if(!safe&&st.threat>=pz-.4)st.escape='caught';
 return st.escape;
}

// La porta di ogni stanza (84); nel caveau è la grata di ferro (82).
function door(b,c,open,grate){
 const z=c.hz-.07,uv=grate&&!open?cuv(1536,1536,512,512):furniture(open?3:2),w=1.25;
 b.picture([c.x+w,3.4,z],[c.x-w,3.4,z],[c.x-w,0,z],[c.x+w,0,z],uv,92);
 // alle spalle, la porta della scala da cui sei sceso
 const e=-c.hz+.07;
 b.picture([c.x-w,3.4,e],[c.x+w,3.4,e],[c.x+w,0,e],[c.x-w,0,e],furniture(3),92);
}
export function chapterDynamic(b,eye,st,time){
 const n=chapterAt(eye.x);if(!n)return;
 const c=CHAPTERS[n],x=c.x,p=PROPS[n];
 if(n!==9)door(b,c,st.solved,n===5);
 else if(st.door){
  // la porta dipinta (87), con le braci che salgono
  const z=c.hz-.09;
  b.picture([x+2.3,4.6,z],[x-2.3,4.6,z],[x-2.3,0,z],[x+2.3,0,z],cuv(3072,2048,1024,1024),92);
  for(let i=0;i<14;i++){const h=(time*.7+i*.29)%1;b.box(x+((i*7)%13-6)*.2,h*4,c.hz-.16,.05,.1*(1-h)+.03,.02,[1,.5*(1-h)+.15,.08]);}
 }
 // la Confraternita (88): accorre quando la porta si apre; lo stendardo (89) e il libro incatenato restano in sala
 if(n===9){
  if(st.door)for(const [i,[fx,fz]] of [[-3.6,9],[-2.3,10.2],[2.3,10.2],[3.6,9]].entries())figure(b,eye,x+fx,fz,1.5,2,cuv(((i*3)%4)*384,3072+(i%2)*512,384,512));
  for(const s of [-1,1])prop(b,eye,x+s*3.4,c.hz-.5,2.2,2.2,cuv(1536,3584,512,512),1);
  prop(b,eye,x+p.desk[0]+.3,p.desk[1]-.05,.38,.38,cuv(2048,3584,512,512),.97);
 }
 for(const [mx,mz,kind,w] of MOBILI[n]||[])mobile(b,mx,mz,kind,w,x);
 for(const [sx,sz,w,h,uv,y] of STAND[n]||[])still(b,eye,sx,sz,w,h,uv,y,x,c.hx,c.hz);
 // il foglio di Dante, se non è già nel taccuino
 if(PAGE_AT[n]&&!st.pageTaken){const [fx,fz]=PAGE_AT[n],y=.3+Math.sin(time*2)*.06;decal(b,x+fx,fz,.45,ART.segno(3),.035);prop(b,eye,x+fx,fz,.55,.55,cuv(1536,3072,512,512),y-.1);}
 // oggetti ancora da raccogliere
 for(const [id,ix,iz,,tone] of p.items){
  if(got(st,id))continue;
  const y=.55+Math.sin(time*3+ix)*.1;
  decal(b,x+ix,iz,.42,ART.segno(1),.03);
  billboard(b,eye,x+ix,iz,.6,.6,ART.oggetto(iconFor(n,id)),y-.2);
 }
 if(n===9){
  for(const side of [-1,1])for(let z=-8;z<=8;z+=4)prop(b,eye,x+side*4.9,z+.9,2.4,2.6,cuv(3584,1024,512,512));
  prop(b,eye,x+p.scales[0],p.scales[1]+1,3.6,3.6,cuv(3072,1536,512,512));
 }
 if(n===8)turned(b,eye,x+p.catalog[0],p.catalog[1],1.75,1,Math.PI/2);
 if(n===3){
  for(const m of st.mirrors){
   // senza vetro resta la cornice vuota (81); col vetro si vede lo specchio girevole (100) dal lato giusto
   if(!m.glass){sprite(b,eye,x+m.x,0,m.z,1.9,1.9,vUV(2560,3072,512,512));continue;}
   const face=[-Math.PI/4,Math.PI/4,0][m.turn],seen=Math.atan2(eye.x-x-m.x,eye.z-m.z);
   let d=face-seen;if(Math.cos(d)<0)d+=Math.PI;
   const k=((Math.round(d/(Math.PI/4))%8)+8)%8;
   figure(b,eye,x+m.x,m.z,1.55,2.07,cuv(2560+(k%4)*256,3072+Math.floor(k/4)*341,256,341));
  }
  const beam=traceBeam(p.source,[1,0],st.mirrors,p.target);
  for(let i=1;i<beam.path.length;i++){
   const [ax,az]=beam.path[i-1],[bx,bz]=beam.path[i];
   // nucleo chiaro all'altezza degli specchi e la sua scia sul pavimento
   const w=Math.abs(bx-ax),d=Math.abs(bz-az),pulse=.02*Math.sin(time*5+i);
   b.box(x+(ax+bx)/2,1.32,(az+bz)/2,w+.025+pulse*.4,.025+pulse*.4,d+.025+pulse*.4,[1,.95,.7],98);
   b.box(x+(ax+bx)/2,.025,(az+bz)/2,w+.09,.008,d+.09,[.55,.43,.2],98);
  }
  if(!st.solved)sprite(b,eye,x+p.target[0],0,p.target[1],1.9,1.9,vUV(3072,3072,512,512));
  if(!st.solved)sprite(b,eye,x+p.decoy[0],0,p.decoy[1],1.9,1.9,vUV(3584,3072,512,512));
  if(beam.hit)b.oval(x+p.target[0],2.15,p.target[1],.14,.14,.14,[1,.95,.55]);
 }else if(n===4){
  const [cx,cz]=p.cart;
  if(!st.solved){
   panels(b,[x-5,0,6.3],[10,0,0],2.5,[COPIE]);
   for(let i=0;i<7;i++){const s=(time*.4+i*.37)%1;billboard(b,eye,x-3+i,6.25,.4,.5,ART.colonne(7),3*(1-s));}
  }
  cartSprite(b,eye,x+cx+(st.solved?3.6:0),cz);
 }else if(n===5){
  // la cassetta con la manovella e le quattro ghiere
  const [dx,dz]=p.desk;
  still(b,eye,x+dx,dz-.12,1,1,st.solved?ART.cassettaAperta:ART.cassettaChiusa,.8,x,c.hx,c.hz);
  if(st.crank){const k=st.solved?2:Math.floor(time*3)%8;prop(b,eye,x+dx-.6,dz-.25,.55,.55,cuv(3584+(k%4)*128,3072+Math.floor(k/4)*128,128,128),1.05);}
 }else if(n===6){
  if(st.escape==='idle')for(let i=0;i<9;i++){
   const zz=-13+(i*2.9)%13,xx=((i*37)%7-3)*1.2+Math.sin(time*.6+i)*.25;
   if(Math.abs(xx)>1.2){const k=(i+Math.floor(time*.7+i))%8;figure(b,eye,x+xx,zz,1.4,1.9,cuv((k%4)*384,2048+Math.floor(k/4)*512,384,512));}
  }
  still(b,eye,x,p.light[1],.8,1.1,ART.colonne(st.escape==='idle'?5:3),1.9,x,c.hx,c.hz);
  if(st.lantern)still(b,eye,x+p.desk[0],p.desk[1]-.1,.5,.7,ART.colonne(3),1.1,x,c.hx,c.hz);
  if(st.escape==='run'||st.escape==='safe'){
   const tz=Math.max(-15,Math.min(15,st.threat));
   billboard(b,eye,x,tz,4.4,4.2,ART.ombra(Math.floor(time*8)%8));
  }
 }else if(n===7){
  for(const [px,pz] of p.lecterns)turned(b,eye,x+px,pz,1.35,0,Math.atan2(-px,-.001));
 }else if(n===8){
  const [wx,wz]=p.wall;
  if(st.torch){
   still(b,eye,x+p.torch[0],p.torch[1],.4,1.3,furniture(5),.4,x,c.hx,c.hz);
   for(const dz of [-1.35,1.35])b.box(x+wx-.12,1.7,wz+dz,.03,3.4,.06,[1,.92,.60]);
   b.box(x+wx-.12,3.42,wz,.03,.06,2.76,[1,.92,.60]);
  }
  if(st.panel){
   b.box(x+wx-.14,1.25,wz,.02,2.5,1.5,[.20,.14,.09]);
   for(const dz of [-.8,.8])b.box(x+wx-.18,1.3,wz+dz,.1,2.6,.12,WOOD,16);
   b.box(x+wx-.18,2.62,wz,.1,.12,1.72,WOOD,16);billboard(b,eye,x+wx-.3,wz,.6,.8,ART.colonne(2),1.8);
   prop(b,eye,x+wx-.45,wz,.8,1.05,furniture(7),.6);
  }
 }
}

const near=(G,c,[px,pz],r=1.5)=>Math.hypot(G.pos().x-c.x-px,G.pos().z-pz)<r;
const atDoor=(G,c)=>Math.hypot(G.pos().x-c.x,G.pos().z-c.hz)<2;
// Apre un pannello da manipolare: done() dice se è risolto, poi scatta una volta solve().
function puzzle(G,cfg,done,solve){
 let over=false;
 const card={...cfg,check:()=>{if(over||!done())return false;over=true;return true;},solved:solve};
 G.puzzle(card);
}
const pieces=(st,n)=>PROPS[n].items.map(i=>i[0]).filter(id=>got(st,id));
// Dopo ogni specchio girato: il raggio arriva alla donna vera?
function light(G,st){
 const p=PROPS[3];
 if(!st.solved&&!st.fooled&&traceBeam(p.source,[1,0],st.mirrors,p.decoy).hit){st.fooled=true;G.chime();G.say('La luce passa oltre','Il raggio attraversa la donna e a terra non resta nessuna ombra. È il riflesso. Virgilio: «Quella vera la luce la ferma».');return;}
 if(st.solved||!traceBeam(p.source,[1,0],st.mirrors,p.target).hit)return;
 st.solved=true;G.note('mirror');G.chime();
 G.say('La luce la trova','La donna getta un’ombra. Si volta a metà, senza mostrare il viso, e svanisce: era una sera del 2006 che si ripeteva. A terra resta uno scontrino. La porta si apre.','Vai alla porta');
}

function vieriSpeech(G,st){
   if(st.solved){G.say('Leone Vieri','Si siede e non dice più nulla. Aspetta.','Non rispondere');return;}
   const virgilio=()=>{G.scene?.('notte');G.say('Virgilio · Auricolare','«Non glielo dia. Sua madre ha taciuto fino all’ultimo per tenerlo lontano da quell’uomo.»','Continua');};
   G.scene?.('evocazione');G.say('Leone Vieri','«Ci siamo già parlati, in Piazza della Repubblica. Vent’anni fa portai fuori dal deposito le carte con le porte, poi chiamai quello che sta sotto: il fuoco fu suo. Sua madre e i Custodi del Giglio lo ricacciarono giù con un disco di bronzo. Finché quel disco esiste, ogni porta che apro si può richiudere.»','Continua',()=>G.say('Leone Vieri','«Lei lo nascose, e poteva trovarlo solo suo figlio: per questo la foto sul lampione, per questo i cerchi. Me lo dia, lo fonderò. E agli atti risulterà che ha fatto tutto sua madre.»','Non rispondere',virgilio));
}
const USE={
 3(G,st,c){
  const p=PROPS[3],m=st.mirrors.find(m=>near(G,c,[m.x,m.z],1.4));
  if(m){
   if(!m.glass){
    if(!got(st,'vetro')){G.say('La cornice vuota','A questo specchio manca il vetro: il raggio si perde qui. Dev’essere in giro per la sala.');return;}
    m.glass=true;G.chime();G.say('Il vetro torna al suo posto','Ora anche questo specchio riflette. Giralo per guidare il raggio.','Continua',()=>light(G,st));return;
   }
   if(!st.solved){m.turn=(m.turn+1)%3;G.chime();light(G,st);return;}
  }
  if(near(G,c,p.target,1.7)&&!st.solved){G.say('La donna a sinistra','È di spalle, immobile. Il nastro è al polso destro, dalla parte della tua mano destra.');return;}
  if(near(G,c,p.decoy,1.7)&&!st.solved){G.say('La donna a destra','È di spalle, immobile. Il nastro è al polso sinistro, dalla parte della tua mano sinistra.');return;}
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La porta','È chiusa. La luce deve fermarsi sulla donna vera.');return;}
  G.say('Gli specchi','La lanterna manda un raggio dritto e gli specchi sulle pedane si girano. Sulla cornice è inciso: «La donna porta il nastro al polso destro. Il riflesso no». Guardale da vicino prima di scegliere.');
 },
 4(G,st,c){
  const p=PROPS[4];
  if(near(G,c,p.cart,1.8)&&!st.solved){
   if(count(st,4)<6){G.say('Il tavolo di ricomposizione','Sul carrello c’è l’impronta di un foglio strappato. Hai '+count(st,4)+' frammenti su 6.');return;}
   puzzle(G,{type:'jigsaw',title:'Il verbale strappato',text:'Tocca un pezzo e poi una casella. Toccalo di nuovo per girarlo.',art:'verbale',state:st.torn,pieces:pieces(st,4),holes:[]},
    ()=>jigsawSolved(st.torn),()=>{st.solved=true;G.note('revisions');G.chime();
     G.say('Il foglio è intero','È la revisione originale, con sigillo e firma. In alto a destra la data: 12 novembre 2006. Le copie non servono più: la montagna di carta si apre.','Passa');});return;
  }
  if(atDoor(G,c)&&st.solved){G.finish();return;}
  G.say('Carta ovunque','Copie di copie fino al soffitto. L’originale è stato strappato: i frammenti brillano sul pavimento.');
 },
 5(G,st,c){
  const p=PROPS[5];
  if(near(G,c,p.a)){G.say('Ricevuta A','Deposito documentale, 2006. Uscita n. 14 verso il deposito B. Ingresso n. 18. Firma per autorizzazione: L. Vieri.');return;}
  if(near(G,c,p.b)){G.say('Registro del deposito B','2006: ricevuto dal deposito principale il trasferimento n. 14. Nessun protocollo registrato.');return;}
  if(near(G,c,p.c)){G.say('Fascicolo C','Ingresso n. 18 · anno 2009. Forniture per le pulizie.');return;}
  if(near(G,c,p.santi)){
   G.note('santi');if(!got(st,'manovella'))st.inv.push('manovella');
   G.say('Marco Santi','Il tesserino di Marco Santi, l’archivista scomparso. Sul retro: «Cassetta in fondo. La regola l’ho lasciata alla mia vicina, in Piazzetta del Giglio». È sporco di sangue. Accanto c’è una manovella: la prendi.');return;
  }
  if(near(G,c,p.desk,1.8)&&!st.solved){
   if(!st.crank){
    if(!got(st,'manovella')){G.say('La cassetta bloccata','Quattro ghiere numerate, ferme. Sul fianco c’è il perno di una manovella che non c’è.');return;}
    st.crank=true;G.chime();G.say('La manovella','La innesti sul perno. Ora le ghiere girano.','Continua');return;
   }
   if(!G.has('up-5c')){G.note('need-5');G.say('Quattro ghiere','La manovella gira, ma quali quattro cifre? Santi ha lasciato la regola alla vicina, in Piazzetta del Giglio. La scala per risalire è quella da cui sei sceso.');return;}
   puzzle(G,{type:'dials',title:'La cassetta di custodia',text:'Gira le ghiere.',state:st.safe},
    ()=>wheelsMatch(st.safe,'1406'),()=>{st.solved=true;G.note('receipt');G.note('transfers');G.chime();
     G.say('La cassetta si apre','Dentro c’è il registro originale dei trasferimenti. Vanni: «Confronto con i dati acquisiti. L’uscita n. 14 è autorizzata da Leone Vieri, allora direttore del deposito».','Continua',()=>accuse(G));});return;
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La grata','Si apre solo quando la cassetta in fondo è aperta.');return;}
  G.say('Cassette di custodia','Centinaia di sportelli. I leggii hanno le carte, la cassetta che conta è in fondo.');
 },
 6(G,st,c){
  const p=PROPS[6];
  if(st.escape==='run')return;
  const finds=[['lanterna','Un uomo spinge dentro un carrello vuoto; gli scaffali sono pieni di faldoni. A terra resta il corpo di una lanterna: lo prendi.'],
   ['olio','Due uomini caricano sul carrello i faldoni e li spingono fuori. L’aria è limpida. Uno lascia cadere olio e stoppino: li prendi.'],
   ['vetro','Una campanella, gente che corre, fumo. Gli scaffali in fondo sono già vuoti e il carrello non c’è più. Raccogli un vetro verde.']];
  const v=p.views.findIndex(q=>near(G,c,q,1.3));
  if(v>=0){const [id,text]=finds[v];if(!st.view.includes(v))st.view.push(v);if(!got(st,id))st.inv.push(id);G.say('Punto di vista '+(v+1),text);return;}
  if(near(G,c,p.register)){G.say('Registro di custodia','La pagina di quella sera è bruciata a metà. Si legge solo: «…chi ha visto, rimetta in ordine quello che ha visto».');return;}
  if(near(G,c,p.desk,1.7)&&!st.solved){
   if(!st.lantern){
    if(['lanterna','olio','vetro'].some(id=>!got(st,id))){G.say('Il leggio degli eventi','È troppo buio per leggere. Servono i pezzi di una lanterna: sono nei tre punti segnati a terra.');return;}
    puzzle(G,{type:'assemble',title:'Costruisci la lanterna',text:'Monta i pezzi nell’ordine in cui si può davvero montare.',state:st.lamp,
      parts:[['vetro','Vetro verde'],['lanterna','Corpo della lanterna'],['olio','Olio e stoppino']],recipe:['lanterna','olio','vetro']},
     ()=>crafted(st.lamp,['lanterna','olio','vetro']),()=>{st.lantern=true;G.chime();G.say('La luce verde','La lanterna si accende. Sul leggio compaiono tre riquadri: la sera del 2006 va rimessa in ordine.','Continua');});return;
   }
   puzzle(G,{type:'assemble',title:'La sera dell’incendio',text:'Metti le tre scene nell’ordine in cui accaddero.',state:st.events,
     parts:[['allarme','La campanella e il fumo'],['ingresso','Il carrello vuoto'],['trasferimento','I faldoni portati via']],recipe:['ingresso','trasferimento','allarme']},
    ()=>crafted(st.events,['ingresso','trasferimento','allarme']),()=>{st.solved=true;G.note('sequence');G.chime();
     G.say('Le ombre si voltano','Prima portarono via le carte, poi scoppiò l’incendio. Le figure si girano tutte verso di te. In fondo si accende una luce verde: corri, e usa i cerchi verdi per lasciarle passare. Correre consuma il fiato.','Via',()=>{st.escape='run';st.threat=-5;st.stamina=1;st.t=0;});});return;
  }
  if(atDoor(G,c)&&st.escape==='safe'){G.finish();return;}
  G.say('La camera della folla','Ombre che ripetono sempre gli stessi gesti. Tre punti a terra sono più chiari.');
 },
 7(G,st,c){
  const p=PROPS[7];
  const docs=[['Registro originale','Incendio al deposito: 12 novembre 2006. Firma dei due custodi di turno.'],['Ricevuta d’archivio','Consegna del verbale: fa riferimento ai fatti del 12 novembre 2006.'],
   ['Verbale · copia A','Data dei fatti: 12 novembre 2006. «Incidente elettrico».'],['Verbale · copia B','Data dei fatti: 14 novembre 2006. Il 4 sembra ripassato sopra qualcosa.']];
  const i=p.lecterns.findIndex(q=>near(G,c,q));
  if(i>=0){G.say(docs[i][0],docs[i][1]);return;}
  if(near(G,c,p.desk,1.8)&&!st.solved){
   if(count(st,7)<2){G.say('Il tavolo da ricalco','Per scoprire che cosa c’è sotto una correzione servono carta velina e una matita grassa. Sono in questa sala.');return;}
   const trace=()=>puzzle(G,{type:'trace',title:'Il ricalco',text:'Sovrapponi la velina alla copia B con le frecce. Quando combacia, sfregaci sopra la matita.',state:st.sheet},
    ()=>aligned(st.sheet)&&st.sheet.rub>=1,()=>{st.solved=true;G.note('altered');G.chime();
     G.say('Sotto il 4 c’è un 2','Il ricalco fa affiorare il solco della prima scrittura: 12 novembre, poi corretto in 14. Virgilio: «Il 14 lo avevo preso da questa copia. Ho sbagliato». La porta si apre.','Vai alla porta');});
   const no=why=>()=>G.say('Niente solco',why);
   G.ask('Il tavolo da ricalco','Velina e matita ci sono. Ma quale carta è stata ritoccata? Si ricalca una volta sola con cura: scegli dopo aver confrontato le date sui leggii.',
    [['Il registro originale',no('La scrittura è pulita: qui nessuno ha corretto niente.')],['La ricevuta d’archivio',no('La data è intatta. La ricevuta conferma, non nasconde.')],['Il verbale, copia A',no('Sotto non affiora nulla: questa copia dice quello che ha sempre detto.')],['Il verbale, copia B',trace]],'Ci penso');return;
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La porta','Chiusa. Il tavolo in fondo aspetta una prova, non un’opinione.');return;}
  G.say('La biblioteca','Scaffali di versioni ufficiali. Quattro leggii sono illuminati.');
 },
 8(G,st,c){
  const p=PROPS[8],front=[p.wall[0]-1.2,p.wall[1]];
  if(near(G,c,p.torch,1.1)&&!st.torch){
   if(count(st,8)<4){G.say('Il segno a terra','Da qui, di lato, una luce di taglio direbbe se il corridoio è vero. Ti manca una torcia: hai '+count(st,8)+' pezzi su 4.');return;}
   puzzle(G,{type:'assemble',title:'Costruisci la torcia',text:'Una torcia che prenda fuoco e resti accesa.',state:st.stick,
     parts:[['fiammiferi','Fiammiferi'],['olio','Olio'],['legno','Bastone'],['stoffa','Stoffa']],recipe:['legno','stoffa','olio','fiammiferi']},
    ()=>crafted(st.stick,['legno','stoffa','olio','fiammiferi']),()=>{st.torch=true;G.chime();G.say('Luce radente','Di taglio, la fiamma mostra un bordo netto attorno al corridoio. Non ha profondità: è dipinto su un pannello.','Vai al pannello');});return;
  }
  if(near(G,c,front,2)&&!st.panel){
   if(!st.torch){G.say('Il corridoio','Sembra proseguire per metri, ma i passi non fanno eco. Virgilio: «Verifichi la profondità. Di lato, con una luce».');return;}
   puzzle(G,{type:'rings',title:'La serratura dipinta',text:'Gira i tre anelli finché il corridoio torna in prospettiva.',state:st.rings},
    ()=>wheelsMatch(st.rings,'000'),()=>{st.panel=true;G.note('report');G.chime();
     G.say('Dietro il pannello','Una cartella: la segnalazione di Lucia Rinaldi, 9 novembre 2006. Denunciava un trasferimento di carte non autorizzato, l’uscita n. 14, tre giorni prima dell’incendio. In fondo: «Allego la fotografia. Nel catalogo la trovate con le due cifre dell’anno, poi il numero dell’uscita che contesto».','Cerca il catalogo');});return;
  }
  if(near(G,c,p.catalog,1.7)&&!st.solved){
   if(st.panel&&!G.has('up-8c')){G.note('need-8');G.say('La scheda che manca','Dove dovrebbe stare quella scheda c’è un vuoto. Qualcuno l’ha portata via: chiedi al Chiostrino dei Voti, qui sopra.');return;}
   if(!st.panel){G.say('Il catalogo fotografico','Migliaia di schede. Senza un numero non sai che cosa cercare.');return;}
   puzzle(G,{type:'dials',title:'Lo schedario',text:'Componi il numero di catalogo per estrarre la scheda.',state:st.catalog},
    ()=>wheelsMatch(st.catalog,'0614'),()=>{st.solved=true;G.note('photo-lucia');G.chime();
     G.scene?.('scheda');G.say('La scheda 0614','«Lucia Rinaldi davanti a Santa Maria Novella, 2006.» Il cappotto è quello che porti oggi. La persona della foto non sei tu: è tua madre. Nella fodera trovi un disco di bronzo con un giglio e un biglietto di Lucia: «Sono una Custode del Giglio, come Dante volle. Se leggi, tocca a te tenere chiusa la porta».','Continua',()=>{
      if(G.has('accused'))G.say('Rettifica','Scrivi a Vanni che il sospetto messo a verbale su Lucia era sbagliato: la foto la mostra, non la accusa. «Registrata la rettifica, Rinaldi.»','Invia',()=>G.note('retraction'));});});return;
  }
  if(atDoor(G,c)){if(st.solved)G.finish();else G.say('La porta','Prima di uscire ti serve sapere chi c’è in quella fotografia.');return;}
  G.say('Il chiostro','Colonne, e in fondo a destra un corridoio che non compare nella pianta.');
 },
 9(G,st,c){
  const p=PROPS[9];
  if(G.has('chapter9')){if(atDoor(G,c))G.finish();else G.say('La sala del giudizio','La sala è vuota. La bilancia è ferma e il muro è di nuovo un muro.');return;}
  if(near(G,c,p.neri,1.8)){
   G.say('Paolo Neri',st.solved?'«La squadra sta arrivando. Ce la faccio.»':'«Rinaldi? Sono Neri. È di là, torna subito. È il maestro della Confraternita della Soglia: ha ucciso Giulia e Marco per le loro carte, quelle con le porte. La pianta del deposito l’ho strappata e buttata qui intorno perché non se la portasse via. La rimetta insieme: è la prova di dove siamo.»');return;
  }
  if(st.stage>=1&&near(G,c,p.vieri,2)){
   vieriSpeech(G,st);return;
  }
  if(st.door&&!st.solved){
   puzzle(G,{type:'rings',art:'sigillo',title:'Il sigillo di Lucia',text:'Gira i tre anelli finché il giglio torna intero.',state:st.seal},()=>wheelsMatch(st.seal,'000'),()=>{st.door=false;st.solved=true;G.end(verdictKind(G.has,st.proof),['report','transfers','altered'].filter(k=>!G.has(k)).map(k=>NOTES[k]));});return;
  }
  if(near(G,c,p.desk,1.8)&&!st.solved){
   if(st.stage===0){
    if(count(st,9)<5){G.say('Il tavolo del giudizio','La pianta va ricomposta: hai '+count(st,9)+' pezzi su 5.');return;}
    puzzle(G,{type:'jigsaw',title:'La pianta del deposito',text:'Cinque stanze le hai attraversate: mettile in fila nell’ordine in cui ci sei passato, tre per riga. Il sesto posto resta vuoto.',art:'pianta',state:st.plan,pieces:pieces(st,9),holes:[5]},
     ()=>jigsawSolved(st.plan,[5]),()=>{st.stage=1;G.note('position');G.chime();
      G.say('La sesta stanza','La casella che resta vuota è la sesta: non è in nessuna pianta perché è quella in cui sei. Vanni riceve la posizione. Alle tue spalle, passi: Leone Vieri è tornato.','Voltati',()=>vieriSpeech(G,st));});return;
   }
   const good=['report','transfers','altered'];
   const have=[['report','Segnalazione di Lucia'],['transfers','Registro dei trasferimenti'],['altered','Verbale alterato'],['mirror','La sala degli specchi'],['santi','Il tesserino di Santi'],['neri-page','La pagina di Neri']].filter(([k])=>G.has(k));
   if(!good.every(k=>G.has(k))){verdict(G,st);return;}
   if(st.stage===1){
    puzzle(G,{type:'scale',title:'La bilancia',text:'Sul piatto di Vieri c’è il suo verbale. Metti sull’altro le tre carte che lo smentiscono.',state:st.pan,parts:have,alt:['Trasmetto solo la posizione',()=>verdict(G,st)]},
     ()=>st.pan.length===3&&good.every(k=>st.pan.includes(k)),()=>{st.stage=2;st.proof=true;G.chime();
      G.say('La bilancia si abbassa','Il piatto delle prove pesa di più. Resta un sigillo sul dossier: giorno e mese dell’incendio vero.','Continua');});return;
   }
   puzzle(G,{type:'dials',title:'Il sigillo del dossier',text:'Giorno e mese dell’incendio.',state:st.date},()=>wheelsMatch(st.date,'1211'),()=>verdict(G,st));return;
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
 // prima di chiudere il caso va chiusa la porta
 const close=kind=>{
  st.door=true;
  G.say('La porta si apre','Vieri posa la mano sul muro dietro la bilancia. La pietra diventa rossa e si spalanca: zoccoli, voci, e dietro, i demoni che salgono. «Allora me lo prendo dopo. La Soglia aspetta da settecento anni, Rinaldi.» Nella tasca del cappotto di tua madre senti il peso di un disco di bronzo.','Usa il sigillo',()=>{
   puzzle(G,{type:'rings',art:'sigillo',title:'Il sigillo di Lucia',text:'Gira i tre anelli finché il giglio torna intero. Virgilio: «Da dentro. Adesso».',state:st.seal},
    ()=>wheelsMatch(st.seal,'000'),()=>{st.door=false;st.solved=true;G.end(kind,missing);});
  });
 };
 G.ask('Vanni','«Posizione ricevuta, squadra in arrivo. Il dossier lo trasmette così o vuole altre verifiche prima di fare un nome?»',[
  ['Trasmetto il dossier completo',()=>close(verdictKind(G.has,st.proof))],
  ['Chiedo altre verifiche prima di accusare',()=>close('open')]],'Ci penso');
}
export function ending(kind,has,missing){
 const truth=kind==='truth';
 const door='Gli anelli si fermano: il giglio è intero. La pietra si richiude su zoccoli e voci, e il rosso si spegne. Vieri resta di qua, con la mano su un muro che non gli risponde più.';
 let record=truth?'La squadra raggiunge la sesta stanza e Neri viene portato su. Vieri è arrestato. Segnalazione, registro e verbale mostrano che nel 2006 fece uscire i documenti e falsificò gli atti. Bellini e Santi avevano ritrovato quelle prove: li ha uccisi, ha sequestrato Neri e ha messo in scena i cerchi per far ricadere tutto su Lucia. Marco Santi viene trovato due giorni dopo, sotto il Ponte Vecchio. Il nome di Lucia torna dov’era: tra chi aveva denunciato.':
  'La squadra raggiunge la sesta stanza e Neri viene soccorso. Vieri è fermato per il sequestro, ma senza prove complete non si può dire perché abbia ucciso: il fascicolo resta aperto.'+(missing.length?' Manca: '+missing.join(' '):' Le verifiche richieste sono in corso.');
 record+=' Se l’incendio fu doloso, a verbale nessuno può provarlo. Della porta non c’è una riga.';
 if(has('q:tassista:done'))record+=' Il tassista riconosce il direttore che quella notte accompagnò al deposito.';
 if(has('retraction'))record+=' Agli atti resta anche la tua rettifica su Lucia.';
 else if(has('accused'))record+=' Il sospetto che avevi messo a verbale su tua madre viene archiviato senza una tua parola.';
 const pages=Object.keys(PAGES).filter(n=>has('foglio-'+n)).length;
 let own='Quello che non va agli atti lo sai tu. Vent’anni fa Vieri evocò ciò che sta sotto, e tua madre lo ricacciò giù insieme a compagni che non tornarono. Si ammalò, e tacque fino alla fine perché tu non dovessi scendere qui. Ci sei sceso lo stesso, facendo il mestiere che hai scelto per somigliarle. Da stasera il Custode del Giglio sei tu.';
 if(has('q:suora:done'))own+=' Passi da Santa Croce e accendi tre ceri, come faceva lei.';
 own+=pages===9?' Con i nove fogli sai anche che Dante non aveva inventato nulla, e che a Firenze di porte ne restano altre.':' Hai '+pages+' fogli di Dante su 9: le scale sono ancora aperte, puoi tornare a cercarli.';
 const list=[['La porta si richiude',door],[truth?'La verità agli atti':'Il fascicolo aperto',record],['Quello che sai tu',own]];
 return {title:list[1][0],text:list.map(q=>q[1]).join(' '),pages:list};
}

export function chapterInteract(G,st){
 const n=chapterAt(G.pos().x);if(!n)return;
 const c=CHAPTERS[n],item=PROPS[n].items.find(([id,x,z])=>!got(st,id)&&near(G,c,[x,z],1.3));
const page=PAGE_AT[n];
 if(page&&!G.has('foglio-'+n)&&near(G,c,page,1.2)){G.note('foglio-'+n);st.pageTaken=true;G.chime();G.say('Un foglio antico',PAGES[n]+' La grafia è di sette secoli fa.','Nel taccuino');return;}
 if(item){
  st.inv.push(item[0]);G.chime();const many=PROPS[n].items.length>1,text=item[3]+'. '+(many?count(st,n)+' di '+PROPS[n].items.length+'.':'Lo metti in tasca.');
  // i pezzi in serie non fermano il gioco: si avvisa, e si continua a camminare
  if(many&&G.toast&&count(st,n)<PROPS[n].items.length)G.toast(text);else G.say('Raccolto',text,'Prendi');return;
 }
 USE[n](G,st,c);
}
export const INTRO={
 3:'Sale di specchi sotto Santa Maria Maggiore. In fondo, ai due angoli, due donne identiche di spalle: una è il riflesso dell’altra. Sullo stipite è graffiata una porta socchiusa, il segno della Soglia. Sulla cornice al centro è inciso: «La donna porta il nastro al polso destro. Il riflesso no».',
 4:'Un deposito soffocato dalle copie. La carta si muove da sola e chiude il passaggio. Sullo stipite, di nuovo la porta socchiusa.',
 5:'Un ponte di pietra tra pareti di cassette blindate. Qui sono rimaste le ricevute. Su una cassetta qualcuno ha graffiato la porta socchiusa.',
 6:'Buio, voci sovrapposte, ombre che rifanno una scena del 2006. Tre punti a terra sono chiari. La porta socchiusa è tracciata sul muro col nerofumo.',
 7:'La biblioteca delle versioni ufficiali. Ogni leggio racconta lo stesso fatto in modo diverso. Sul dorso di un registro, la porta socchiusa.',
 8:'Un chiostro che non torna con la pianta. In fondo a destra, un corridoio troppo perfetto. Qui accanto alla porta socchiusa qualcuno ha inciso un giglio.',
 9:'Gelo. Questa stanza non è in nessuna pianta. Una bilancia, un tavolo, e in fondo Neri seduto a terra. Di Vieri nessuna traccia.'
};
export function chapterGoal(n,st){
 const have=(what)=>what+' ('+count(st,n)+'/'+PROPS[n].items.length+')';
 if(n===3)return st.solved?'Raggiungi la porta':!got(st,'vetro')?'Cerca il vetro e gira gli specchi':!st.mirrors[2].glass?'Monta il vetro nella cornice vuota':'Porta la luce sulla donna vera';
 if(n===4)return st.solved?'Raggiungi la porta':count(st,4)<6?have('Raccogli i frammenti'):'Ricomponi il verbale al carrello';
 if(n===5)return st.solved?'Raggiungi la porta':!got(st,'manovella')?'Cerca come aprire la cassetta':!st.crank?'Monta la manovella':'Componi la combinazione';
 if(n===6){const parts=['lanterna','olio','vetro'].filter(id=>got(st,id)).length;
  return st.escape==='run'?'Raggiungi la luce verde':st.escape==='safe'?'Raggiungi la porta':parts<3?'Raccogli i pezzi nei tre punti ('+parts+'/3)':!st.lantern?'Costruisci la lanterna al leggio':'Rimetti in ordine la sera del 2006';}
 if(n===7)return st.solved?'Raggiungi la porta':count(st,7)<2?have('Cerca velina e matita'):'Ricalca la copia al tavolo';
 if(n===8)return st.solved?'Raggiungi la porta':!st.torch?(count(st,8)<4?have('Raccogli i pezzi della torcia'):'Monta la torcia sul segno a terra'):!st.panel?'Sblocca il pannello dipinto':'Estrai la scheda dallo schedario';
 return st.solved?'':st.stage===0?(count(st,9)<5?have('Raccogli la pianta strappata'):'Ricomponi la pianta al tavolo'):st.stage===1?'Pesa le prove':'Apri il sigillo del dossier';
}
export function chapterHint(n,st){
 if(n===3)return !st.mirrors[2].glass?'Uno specchio ha la cornice vuota. Cerchi il vetro, poi lo monti.':'Segua il raggio: dove finisce, lì c’è lo specchio da girare. Uno va messo di taglio per lasciarlo passare.';
 if(n===4)return 'Raccolga tutti i frammenti. È un verbale: titolo in alto a sinistra, data a destra, sigillo in basso e firma nell’angolo.';
 if(n===5)return 'Ricevuta A e registro B hanno un numero in comune. Il tesserino di Santi dice come usarlo.';
 if(n===6)return st.escape==='run'?'Il verde è riparo. Ci resti finché passano.':!st.lantern?'Prima il corpo, poi quello che brucia, infine il vetro.':'Guardi che cosa c’è sugli scaffali in ognuna delle tre scene.';
 if(n===7)return 'Confronti le date sui leggii: tre dicono la stessa cosa, una no. Poi la velina va diritta e centrata.';
 if(n===8)return !st.torch?'Legno, stoffa, olio, poi la fiamma.':!st.panel?'Parta dall’anello grande: le linee devono arrivare tutte allo stesso punto.':'La segnalazione dice come si compone: anno, poi numero dell’uscita contestata.';
 return st.stage===0?'La corte, gli scaffali, gli specchi; poi le carte e le cassette. Da sinistra a destra, tre per fila.':st.stage===1?'Servono la denuncia, il registro e il verbale falso.':'La data è quella del registro originale.';
}
