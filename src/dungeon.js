// Stanze sotterranee immaginarie: capitolo I (corte del Diavolino) e capitolo II (corridoio degli inventari).
// Nessun import: le funzioni ricevono il costruttore di mesh, così il file si incolla nel build.
export const COURT={x:1600,z:0,spawn:{x:1600,z:-7.6,yaw:0},shelter:{x:1605.4,z:2.5,r:1.7},
 scene:{x:1600,z:3.6},door:{x:1600,z:8.6}};
export const ARCHIVE={x:1700,z:0,spawn:{x:1700,z:-12,yaw:0},gap:{x:1701.9,z:4},
 cartStops:[-6,-1,4,8.5],correctStop:2,
 registers:[{x:1698.5,z:-8},{x:1698.5,z:0},{x:1698.5,z:8}],exit:{x:1700,z:12.4}};
export const underground=x=>x>1550&&x<1750;

export function dungeonStand(x,z,state){
 if(x<1650){
  // La nicchia illuminata sporge oltre il muro di destra.
  if(x>=1606.4)return x<1606.9&&Math.abs(z-COURT.shelter.z)<1.3;
  if(Math.abs(x-COURT.x)>6.4||Math.abs(z)>8.4)return false;
  // il telo al centro
  return !(Math.abs(x-COURT.scene.x)<1.2&&Math.abs(z-COURT.scene.z)<.7);
 }
 const dx=x-ARCHIVE.x;
 if(Math.abs(dx)>1.85||Math.abs(z)>12.6)return false;
 const cz=ARCHIVE.cartStops[state?.cart??0];
 if(dx>.75&&Math.abs(z-cz)<.95)return false;
 return !ARCHIVE.registers.some(r=>Math.abs(x-r.x)<.55&&Math.abs(z-r.z)<.55);
}

// La presenza: avviso, avvicinamento, passaggio. Correre fa rumore e la avvicina più in fretta.
export const newPresence=()=>({phase:'idle',distance:30,t:0});
export function stepPresence(s,dt,sheltered,running){
 if(s.phase==='warning'){s.t+=dt;if(s.t>=3){s.phase='hunt';s.t=0;}}
 else if(s.phase==='hunt'){
  s.distance-=dt*(running?3.6:2.4);
  if(s.distance<=0){s.phase=sheltered?'passing':'caught';s.distance=0;s.t=0;}
 }else if(s.phase==='passing'){
  s.t+=dt;
  if(!sheltered)s.phase='caught';else if(s.t>=4)s.phase='done';
 }
 return s.phase;
}

const GLYPH={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111',
 '4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001001001',
 '8':'111101111101111','9':'111101111001111'};
// Cartellino numerato su una parete x=cost; side=1 guarda verso -x, side=-1 verso +x.
function plate(b,x,y,z,side,text){
 const s=.045,w=text.length*4*s;
 b.box(x,y,z,.02,7*s,w+2*s,[.88,.84,.70]);
 for(let k=0;k<text.length;k++)for(let i=0;i<15;i++){
  if(GLYPH[text[k]][i]!=='1')continue;
  const u=-w/2+(k*4+i%3+.5)*s+s/2,v=(2-Math.floor(i/3))*s;
  b.box(x-side*.02,y+v,z-side*u,.01,s,s,[.10,.08,.07]);
 }
}
const WALL=[.30,.26,.22],WOOD=[.27,.17,.09],DARK=[.07,.06,.06],LAMP=[1,.78,.36],PAPER=[.86,.82,.68];

function court(b,wallMat){
 const x=COURT.x;
 b.box(x,-.12,0,14,.24,18,[.34,.30,.26],3);
 b.box(x,6.6,0,14.4,.3,18.4,DARK);
 // Portici dipinti su tre lati, su due campate.
 const uv=[.002,.002,.498,.498];
 for(const c of [-3.5,3.5]){
  b.picture([x+c-3.5,6.5,9],[x+c+3.5,6.5,9],[x+c+3.5,0,9],[x+c-3.5,0,9],uv,wallMat);
  b.picture([x+c+3.5,6.5,-9],[x+c-3.5,6.5,-9],[x+c-3.5,0,-9],[x+c+3.5,0,-9],uv,wallMat);
 }
 for(const c of [-4.5,4.5])b.picture([x-7,6.5,c-4.5],[x-7,6.5,c+4.5],[x-7,0,c+4.5],[x-7,0,c-4.5],uv,wallMat);
 // Muro di destra con la nicchia illuminata.
 const sz=COURT.shelter.z;
 b.box(x+7.1,3.25,(-9+sz-1.5)/2,.2,6.5,sz-1.5+9,WALL,3);
 b.box(x+7.1,3.25,(sz+1.5+9)/2,.2,6.5,9-sz-1.5,WALL,3);
 b.box(x+7.1,4.75,sz,.2,3.5,3,WALL,3);
 b.box(x+7.35,1.5,sz,.1,3,3,[.62,.42,.20],3);
 for(const d of [-1.55,1.55])b.box(x+7,1.5,sz+d,.35,3,.2,[.55,.46,.32],3);
 b.box(x+7.2,2.55,sz,.22,.34,.34,LAMP);
 b.oval(x+5.6,.02,sz,1.5,.012,1.3,[.66,.50,.24]);
 // Pozzo, botti e casse lungo i muri.
 b.oval(x-4.6,.45,-3,1,.5,1,[.40,.36,.30],3);b.oval(x-4.6,.93,-3,.75,.03,.75,DARK);
 for(const [dx,dz] of [[-6,6],[-5.2,6.8],[5.8,-6.6]])b.box(x+dx,.4,dz,.8,.8,.8,WOOD,16);
 // Il telo, la sedia e il fascicolo.
 const s=COURT.scene;
 b.oval(s.x,.16,s.z,1.05,.22,.42,[.74,.73,.68]);b.oval(s.x-.8,.2,s.z,.26,.22,.26,[.74,.73,.68]);
 b.box(s.x+1.7,.45,s.z+.3,.5,.08,.5,WOOD,16);b.box(s.x+1.7,.85,s.z+.54,.5,.75,.07,WOOD,16);
 for(const [dx,dz] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])b.box(s.x+1.7+dx,.21,s.z+.3+dz,.06,.42,.06,WOOD,16);
 b.box(s.x+1.7,.52,s.z+.25,.36,.05,.28,PAPER);
 // Lanterne.
 for(const [dx,dz] of [[-6.8,-6],[-6.8,4],[6.8,-4],[-2.6,8.8],[2.6,8.8]]){
  b.box(x+dx,2.9,dz,.2,.34,.2,LAMP);b.box(x+dx,3.14,dz,.3,.1,.3,DARK);
 }
}

function archive(b){
 const x=ARCHIVE.x;
 b.box(x,-.12,0,6,.24,27,[.30,.25,.20],16);
 b.box(x,4.55,0,6.4,.3,27.4,[.14,.13,.13]);
 for(const z of [-13.4,13.4])b.box(x,2.2,z,6.4,4.5,.3,WALL,3);
 for(let z=-10;z<=10;z+=5)b.box(x,4.36,z,1.6,.08,.35,[.95,.97,1]);
 for(const side of [-1,1]){
  const face=x+side*2.3;
  b.box(x+side*3.05,2.2,0,.2,4.5,27,WALL,3);
  for(const y of [.15,1.05,1.95,2.85,3.75])b.box(x+side*2.6,y,0,.66,.07,26.4,WOOD,16);
  for(let z=-13.2;z<=13.2;z+=2.2)b.box(face,2.1,z,.1,4.2,.12,WOOD,16);
  // Faldoni, con un buco nello scaffale di destra all'altezza degli occhi.
  let n=side>0?3:11;
  for(const y of [.2,1.1,2,2.9])for(let z=-13;z<13;z+=.2){
   n=(n*31+17)%97;
   if(n%11===0)continue;
   if(side>0&&y===2&&Math.abs(z-ARCHIVE.gap.z)<.55)continue;
   const h=.52+(n%5)*.06,tone=[[.45,.36,.24],[.36,.22,.18],[.28,.31,.27],[.55,.47,.32]][n%4];
   b.box(x+side*2.6,y+h/2,z,.5,h,.15,tone);
   if(n%3===0)b.box(x+side*2.33,y+h*.62,z,.02,.1,.1,PAPER);
  }
 }
 plate(b,x+2.24,2.0,ARCHIVE.gap.z+.75,1,'05');
 plate(b,x+2.24,2.0,ARCHIVE.gap.z-.75,1,'07');
 // Tre leggii con i registri.
 for(const [i,r] of ARCHIVE.registers.entries()){
  b.box(r.x,.5,r.z,.12,1,.12,WOOD,16);b.box(r.x,.04,r.z,.6,.08,.6,WOOD,16);
  b.box(r.x,1.04,r.z,.6,.08,.8,WOOD,16);b.box(r.x,1.11,r.z,.46,.05,.66,PAPER);
  plate(b,r.x+.33,.82,r.z,-1,String(i+1));
 }
 // Scala di uscita in fondo.
 for(let i=0;i<4;i++)b.box(x,.1+i*.2,12.2+i*.28,2,.2,.3,[.45,.40,.33],3);
 b.box(x,2.1,13.2,1.8,2.6,.08,DARK);
}

export function buildDungeon(b,wallMat){court(b,wallMat);archive(b);}

// Parti che si muovono: carrello, faldone 06, porta della corte, sagoma della presenza.
export function dungeonDynamic(b,eye,state,time){
 if(eye.x<1650){
  const d=COURT.door;
  if(state.presence.phase!=='done')b.box(d.x,1.5,8.92,2.2,3,.14,WOOD,16);
  else{b.box(d.x,1.5,8.94,2.2,3,.06,DARK);b.box(d.x,3.15,8.85,2.5,.2,.2,LAMP);}
  const s=state.presence;
  if((s.phase==='hunt'&&s.distance<22)||s.phase==='passing'){
   // Il cavallo nero (76): attraversa la corte davanti alla nicchia, visto da otto lati.
   const hz=s.phase==='hunt'?-8.4+(22-s.distance)*.5:2.6+s.t*1.6,hx=COURT.x+.8,bob=Math.abs(Math.sin(time*7))*.07;
   if(hz<8.5){
    const view=((Math.round(Math.atan2(eye.x-hx,eye.z-hz)/(Math.PI/4))%8)+8)%8,n=(8-view)%8;
    const l=Math.hypot(eye.x-hx,eye.z-hz)||1,ux=(eye.z-hz)/l*1.45,uz=-(eye.x-hx)/l*1.45,x0=1024+(n%4)*256,y0=3656+Math.floor(n/4)*220;
    const q=(u,y)=>[hx+ux*u,y+bob,hz+uz*u];
    b.picture(q(-1,2.5),q(1,2.5),q(1,0),q(-1,0),[(x0+1)/2048,(y0+1)/4096,(x0+255)/2048,(y0+219)/4096],91);
   }
  }
  return;
 }
 const cz=ARCHIVE.cartStops[state.cart],cx=ARCHIVE.x+1.38,metal=[.22,.25,.24];
 for(const y of [.3,.85])b.box(cx,y,cz,.9,.07,1.5,WOOD,16);
 for(const dx of [-.4,.4])for(const dz of [-.68,.68]){
  b.box(cx+dx,.55,cz+dz,.06,.9,.06,metal);b.oval(cx+dx,.09,cz+dz,.05,.09,.09,DARK);
 }
 b.box(cx-.48,1.08,cz,.05,.05,1.4,metal);
 if(state.cart===ARCHIVE.correctStop&&!state.taken){
  b.box(ARCHIVE.x+2.45,2.34,ARCHIVE.gap.z,.42,.62,.16,[.62,.16,.12]);
  plate(b,ARCHIVE.x+2.21,2.4,ARCHIVE.gap.z,1,'06');
 }
}
