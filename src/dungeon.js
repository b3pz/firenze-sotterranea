// Stanze sotterranee immaginarie: capitolo I (corte del Diavolino) e capitolo II (corridoio degli inventari).
// Nessun import: le funzioni ricevono il costruttore di mesh, così il file si incolla nel build.
export const COURT={x:1600,z:0,spawn:{x:1600,z:-7.6,yaw:0},shelter:{x:1605.4,z:2.5,r:1.7},
 scene:{x:1600,z:3.6},door:{x:1600,z:8.6}};
export const ARCHIVE={x:1700,z:0,spawn:{x:1700,z:-12,yaw:0},gap:{x:1701.9,z:4},
 cartStops:[-6,-1,4,8.5],correctStop:2,
 registers:[{x:1698.5,z:-8},{x:1698.5,z:0},{x:1698.5,z:8}],exit:{x:1700,z:12.4}};
export const underground=x=>x>1550&&x<2450;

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
 b.quad([x-7.2,6.5,-9.2],[x+7.2,6.5,-9.2],[x+7.2,6.5,9.2],[x-7.2,6.5,9.2],[.5,.5,.5],65);
 // Portici dipinti (75): 0 lanterne, 1 nicchia, 2 portone, 3 muro cieco.
 const panel=(k,part=1)=>vUV(2048+k*512,0,Math.round(512*part),512);
 const front=(x0,x1,k,part)=>b.picture([x+x0,6.5,9],[x+x1,6.5,9],[x+x1,0,9],[x+x0,0,9],panel(k,part),91);
 front(7,3.25,3,3.75/6.5);front(3.25,-3.25,2);front(-3.25,-7,3,3.75/6.5);
 for(const c of [-3.5,3.5])b.picture([x+c+3.5,6.5,-9],[x+c-3.5,6.5,-9],[x+c-3.5,0,-9],[x+c+3.5,0,-9],panel(c<0?0:1),91);
 for(const c of [-4.5,4.5])b.picture([x-7,6.5,c-4.5],[x-7,6.5,c+4.5],[x-7,0,c+4.5],[x-7,0,c-4.5],panel(c<0?3:0),91);
 floorTiles(b,x-7,x+7,-9,9,.006,0);
 const shelterZ=COURT.shelter.z;
 tiled(b,[x+6.99,0,shelterZ-1.5],[0,0,-9-(shelterZ-1.5)],[0,6.5,0],2);
 tiled(b,[x+6.99,0,9],[0,0,shelterZ+1.5-9],[0,6.5,0],2);
 tiled(b,[x+6.99,3,shelterZ+1.5],[0,0,-3],[0,3.5,0],2);
 // Muro di destra con la nicchia illuminata.
 const sz=COURT.shelter.z;
 b.box(x+7.1,3.25,(-9+sz-1.5)/2,.2,6.5,sz-1.5+9,WALL,3);
 b.box(x+7.1,3.25,(sz+1.5+9)/2,.2,6.5,9-sz-1.5,WALL,3);
 b.box(x+7.1,4.75,sz,.2,3.5,3,WALL,3);
 // La nicchia è dipinta (164): arco, colonne e lanterna. Dietro, il muro.
 b.box(x+7.15,2.3,sz,.2,4.6,3.2,WALL,3);
 b.picture([x+6.93,4.5,sz+1.5],[x+6.93,4.5,sz-1.5],[x+6.93,0,sz-1.5],[x+6.93,0,sz+1.5],cuv(3584,3328,342,512),92);
 // Il telo, la sedia e il fascicolo.
 const s=COURT.scene;
 // Lanterne a muro (112).
 for(const [dx,dz] of [[-6.95,-6],[-6.95,4]])b.picture([x+dx,3.7,dz-.6],[x+dx,3.7,dz+.6],[x+dx,2.3,dz+.6],[x+dx,2.3,dz-.6],ART.lanternaCorte,93);
}

export const vUV=(x,y,w,h)=>[(x+1)/4096,(y+1)/4096,(x+w-1)/4096,(y+h-1)/4096];
// Secondo atlante (statue e stanze III-IX), materiale 92.
export const cuv=(x,y,w,h)=>[(x+1)/4096,(y+1)/4096,(x+w-1)/4096,(y+h-1)/4096];
// Parete a pannelli dipinti: origine in basso a sinistra, lato lungo u, altezza h; l'ultimo pannello si taglia.
export function panels(b,o,u,h,list,width=h){
 const len=Math.hypot(...u),at=(s,y)=>[o[0]+u[0]*s/len,o[1]+y,o[2]+u[2]*s/len];
 for(let s=0,i=0;s<len-.01;s+=width,i++){
  const s1=Math.min(len,s+width),[x,y]=list[i%list.length];
  b.picture(at(s,h),at(s1,h),at(s1,0),at(s,0),cuv(x,y,Math.round(512*(s1-s)/width),512),92);
 }
}
export function figure(b,eye,x,z,w,h,uv,y=0){
 const l=Math.hypot(eye.x-x,eye.z-z)||1,ux=(eye.z-z)/l*w/2,uz=-(eye.x-x)/l*w/2;
 b.picture([x-ux,y+h,z-uz],[x+ux,y+h,z+uz],[x+ux,y,z+uz],[x-ux,y,z-uz],uv,92);
 if(y<.2&&h>.6)shadow(b,x,z,w);
}
// Arredi (84): 0 leggio, 1 banco con lampada, 2 porta chiusa, 3 porta aperta, 4 schedario, 5 torcia, 6 fotografia, 7 cartella rossa.
export const furniture=i=>cuv(1536+(i%4)*384,2048+Math.floor(i/4)*512,384,512);
// Terzo atlante (arredi 105-112), materiale 93.
export const auv=(x,y,w,h)=>[(x+1)/2048,(y+1)/4096,(x+w-1)/2048,(y+h-1)/4096];
export const ART={
 banco:auv(0,0,256,256),cassettaChiusa:auv(256,0,256,256),cassettaAperta:auv(512,0,256,256),
 porta:auv(1024,0,256,256),portaAperta:auv(1280,0,256,256),telo:auv(1536,0,256,256),lanternaCorte:auv(1792,0,256,256),
 tavolo:i=>auv(i*384,256,384,384),
 colonne:i=>auv((i%4)*192,640+Math.floor(i/4)*256,192,256),
 segno:i=>auv(768+(i%2)*256,640+Math.floor(i/2)*256,256,256),
 ombra:i=>auv((i%4)*256,1152+Math.floor(i/4)*341,256,341),
  oggetto:name=>{const i=['vetro','frammento','manovella','lanterna','olio','lente','velina','matita','legno','stoffa','fiammiferi','pianta'].indexOf(name);return auv(1024+(i%8)*128,1408+Math.floor(i/8)*128,128,128);},
 inventari:i=>auv(1024+i*256,1664,256,256),
 liscio:i=>i===4?[1536,256]:[1280+(i%2)*384,640+Math.floor(i/2)*384]
};
// Un disegno solo, dritto davanti a chi guarda: niente piani incrociati (si vedeva la croce).
function standee(b,eye,x,y,z,w,h,uv,mat){
 const l=Math.hypot(eye.x-x,eye.z-z)||1,ux=(eye.z-z)/l*w/2,uz=-(eye.x-x)/l*w/2;
 b.picture([x-ux,y+h,z-uz],[x+ux,y+h,z+uz],[x+ux,y,z+uz],[x-ux,y,z-uz],uv,mat);
}
export function billboard(b,eye,x,z,w,h,uv,y=0){
 // il telo sulla lastra è steso in un verso solo
 if(uv===ART.telo)b.picture([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],uv,93);
 else standee(b,eye,x,y,z,w,h,uv,93);
 if(y<.2&&h>.6)shadow(b,x,z,w);
}
export function prop(b,eye,x,z,w,h,uv,y=0){
 standee(b,eye,x,y,z,w,h,uv,92);
 if(y<.2&&h>.6)shadow(b,x,z,w);
}
// Arredi da quattro lati (119): riga 0 leggio, 1 schedario, 2 pozzo; facing è la direzione del davanti.
export function turned(b,eye,x,z,h,row,facing=0,y=0){
 const q=((Math.round((Math.atan2(eye.x-x,eye.z-z)-facing)/(Math.PI/2))%4)+4)%4;
 const a=facing+q*Math.PI/2,ux=Math.cos(a)*h*.375,uz=-Math.sin(a)*h*.375,uv=auv([0,3,2,1][q]*384,2048+row*512,384,512);
 b.picture([x-ux,y+h,z-uz],[x+ux,y+h,z+uz],[x+ux,y,z+uz],[x-ux,y,z-uz],uv,93);
 if(y<.2&&h>.6)shadow(b,x,z,h*.75);
}
// Arredo fermo: ha un davanti e non segue chi gioca. Contro una parete le sta parallelo;
// in mezzo alla stanza si offre di fronte a chi guarda.
export function still(b,eye,x,z,w,h,uv,y,cx,hx,hz){
 const plane=(ux,uz,d=0)=>b.picture([x-ux+d*uz,y+h,z-uz+d*ux],[x+ux+d*uz,y+h,z+uz+d*ux],[x+ux+d*uz,y,z+uz+d*ux],[x-ux+d*uz,y,z-uz+d*ux],uv,93);
 if(hx-Math.abs(x-cx)<1.3)plane(0,x<cx?-w/2:w/2);
 else if(hz-Math.abs(z)<1.3)plane(z>0?w/2:-w/2,0);
 else standee(b,eye,x,y,z,w,h,uv,93);
 if(y<.2&&h>.6)shadow(b,x,z,w);
}
// Ombra di contatto: un'ellisse retinata sotto i piedi di chi sta a terra.
export const shadow=(b,x,z,w)=>b.oval(x,.011,z,w*.36,.004,w*.24,[0,0,0],97);
// Segno visto dall'alto, appoggiato sul pavimento.
export function decal(b,x,z,r,uv,y=.02){b.picture([x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r],[x-r,y,z-r],uv,93);}
// Superficie ripetuta (111): origine, lato u, lato v, riquadri di due metri e mezzo.
export function smooth(b,o,u,v,cell,size=2.5){
 const lu=Math.hypot(...u),lv=Math.hypot(...v),at=(s,t)=>o.map((c,i)=>c+u[i]*s/lu+v[i]*t/lv),[x,y]=ART.liscio(cell);
 for(let s=0;s<lu-.01;s+=size)for(let t=0;t<lv-.01;t+=size){
  const s1=Math.min(lu,s+size),t1=Math.min(lv,t+size);
  b.picture(at(s,t1),at(s1,t1),at(s1,t),at(s,t),auv(x,y,Math.round(384*(s1-s)/size),Math.round(384*(t1-t)/size)),93);
 }
}
// Superficie dipinta (80) a riquadri di circa due metri: origine, lato lungo u, lato v.
export function tiled(b,o,u,v,cell,size=2){
 const lu=Math.hypot(...u),lv=Math.hypot(...v),at=(s,t)=>o.map((c,i)=>c+u[i]*s/lu+v[i]*t/lv);
 for(let s=0;s<lu-.01;s+=size)for(let t=0;t<lv-.01;t+=size){
  const s1=Math.min(lu,s+size),t1=Math.min(lv,t+size),w=Math.round(508*(s1-s)/size),h=Math.round(508*(t1-t)/size);
  b.picture(at(s,t1),at(s1,t1),at(s1,t),at(s,t),vUV(2050+cell*512,514,w,h),91);
 }
}
export const floorTiles=(b,x0,x1,z0,z1,y,cell)=>tiled(b,[x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],cell);
// Le quattro pareti interne di una stanza rettangolare.
export function roomTiles(b,x,hx,hz,height,cell){
 const h=[0,height,0];
 tiled(b,[x-hx,0,hz-.01],[2*hx,0,0],h,cell);tiled(b,[x+hx,0,-hz+.01],[-2*hx,0,0],h,cell);
 tiled(b,[x+hx-.01,0,hz],[0,0,-2*hz],h,cell);tiled(b,[x-hx+.01,0,-hz],[0,0,2*hz],h,cell);
}
// Oggetto di scena dipinto, fermo al suo posto.
export function sprite(b,eye,x,y,z,w,h,uv){standee(b,eye,x,y,z,w,h,uv,91);}
// Oggetti (79): 0 leggio, 1 sedia, 2 tavolo col telo, 3 lanterna, 4 pozzo, 5 botte, 6 cassa, 7 faldone rosso.
export const thing=i=>vUV(2048+(i%4)*384,1024+Math.floor(i/4)*512,384,512);
// Carrello (78) visto da otto lati.
export function cartSprite(b,eye,x,z){
 const n=(8-((Math.round(Math.atan2(eye.x-x,eye.z-z)/(Math.PI/4))%8)+8)%8)%8;
 const a=(8-n)*Math.PI/4,ux=Math.cos(a)*.6,uz=-Math.sin(a)*.6;
 b.picture([x-ux,1.6,z-uz],[x+ux,1.6,z+uz],[x+ux,0,z+uz],[x-ux,0,z-uz],vUV(2048+(n%4)*384,2048+Math.floor(n/4)*512,384,512),91);
}
// Un pannello di scaffale dipinto (77) lungo un muro: side +1 guarda verso -x, -1 verso +x.
export function shelfPanel(b,x,side,z0,z1,y0,y1,k){
 const uv=vUV(1536,(k%4)*512,512,512),a=side>0?z1:z0,c=side>0?z0:z1;
 b.picture([x,y1,a],[x,y1,c],[x,y0,c],[x,y0,a],uv,91);
}
function archive(b){
 const x=ARCHIVE.x;
 b.box(x,-.12,0,6,.24,27,[.30,.25,.20],16);
 b.box(x,4.55,0,6.4,.3,27.4,[.34,.27,.21],3);
 for(const z of [-13.4,13.4])b.box(x,2.2,z,6.4,4.5,.3,WALL,3);
 floorTiles(b,x-3,x+3,-13.3,13.3,.006,1);
 tiled(b,[x-2.6,0,13.24],[5.2,0,0],[0,4.4,0],2);tiled(b,[x+2.6,0,-13.24],[-5.2,0,0],[0,4.4,0],2);
 for(let z=-10;z<=10;z+=5)b.picture([x-1,4.38,z+.3],[x+1,4.38,z+.3],[x+1,4.38,z-.3],[x-1,4.38,z-.3],ART.inventari(1),93);
 for(const side of [-1,1]){
  const face=x+side*2.3;
  b.box(x+side*3.05,2.2,0,.2,4.5,27,WALL,3);
  for(let i=0;i<12;i++)for(let row=0;row<2;row++){
   const z0=-13.2+i*2.2;
   shelfPanel(b,x+side*2.6,side,z0,z0+2.2,.1+row*2.1,2.2+row*2.1,i*3+row+(side>0?1:0));
  }
  // il posto vuoto del faldone 06
  if(side>0){const gz=ARCHIVE.gap.z;b.picture([x+2.54,2.55,gz+.5],[x+2.54,2.55,gz-.5],[x+2.54,1.45,gz-.5],[x+2.54,1.45,gz+.5],ART.inventari(0),93);}
 }
 plate(b,x+2.51,2.0,ARCHIVE.gap.z+.75,1,'05');
 plate(b,x+2.51,2.0,ARCHIVE.gap.z-.75,1,'07');
 // Scala di uscita in fondo.
 b.picture([x+1.7,3.3,13.15],[x-1.7,3.3,13.15],[x-1.7,0,13.15],[x+1.7,0,13.15],ART.inventari(2),93);
}

export function buildDungeon(b,wallMat){court(b,wallMat);archive(b);}

// Parti che si muovono: carrello, faldone 06, porta della corte, sagoma della presenza.
export function dungeonDynamic(b,eye,state,time){
 if(eye.x<1650){
  const x=COURT.x,sc=COURT.scene;
  turned(b,eye,x-4.6,-3,2.15,2,Math.PI/2);sprite(b,eye,x-6,0,6,.9,1.25,thing(5));
  sprite(b,eye,x-5.1,0,6.8,1.1,1,thing(6));sprite(b,eye,x+5.8,0,-6.6,1.1,1,thing(6));
  sprite(b,eye,sc.x+1.7,0,sc.z+.3,.8,1.45,thing(1));
  const d=COURT.door;
  // mentre il cavallo arriva, una fila di luci porta alla nicchia
  if(['warning','hunt'].includes(state.presence.phase))for(let i=0;i<8;i++){const k=(i+1)/8,on=(Math.floor(time*6)-i)%4===0;
   b.box(x+(COURT.shelter.x-x)*k,.03,1+(COURT.shelter.z-1)*k,on?.3:.18,.02,on?.3:.18,[1,on?.86:.62,.3],98);}
  // il telo sulla lastra e la porta in fondo (112)
  billboard(b,eye,sc.x,sc.z,2.5,2.1,ART.telo,-.25);
  const open=state.presence.phase==='done';
  b.picture([d.x+2.1,4.4,8.94],[d.x-2.1,4.4,8.94],[d.x-2.1,0,8.94],[d.x+2.1,0,8.94],open?ART.portaAperta:ART.porta,93);
  const s=state.presence;
  if((s.phase==='hunt'&&s.distance<22)||s.phase==='passing'){
   // Il cavallo nero (76): attraversa la corte davanti alla nicchia, visto da otto lati.
   const hz=s.phase==='hunt'?-8.4+(22-s.distance)*.5:2.6+s.t*1.6,hx=COURT.x+.8,bob=Math.abs(Math.sin(time*7))*.07;
   if(hz<8.5){
    const view=((Math.round(Math.atan2(eye.x-hx,eye.z-hz)/(Math.PI/4))%8)+8)%8;
    // Galoppo (205): quattro fasi; di fronte, di spalle o di fianco (specchiato dall'altro lato).
    const row=view===0?1:view===4?2:0,wide=1.95,l=Math.hypot(eye.x-hx,eye.z-hz)||1,ux=(eye.z-hz)/l*wide,uz=-(eye.x-hx)/l*wide;
    const frame=Math.floor(time*10)%4,u0=(frame*384+1)/2048,u1=(frame*384+383)/2048,v0=(2732+row*227+1)/4096,v1=(2732+row*227+226)/4096;
    const q=(u,y)=>[hx+ux*u,y+bob,hz+uz*u];
    b.picture(q(-1,2.3),q(1,2.3),q(1,0),q(-1,0),view>4?[u1,v0,u0,v1]:[u0,v0,u1,v1],67);
   }
  }
  return;
 }
 const cz=ARCHIVE.cartStops[state.cart],cx=ARCHIVE.x+1.38;
 for(const r of ARCHIVE.registers)turned(b,eye,r.x,r.z,1.35,0,Math.atan2(ARCHIVE.x-r.x,-.001));
 cartSprite(b,eye,cx,cz);
 if(state.cart===ARCHIVE.correctStop&&!state.taken){
  {const fx=ARCHIVE.x+2.5,fz=ARCHIVE.gap.z;b.picture([fx,2.75,fz+.36],[fx,2.75,fz-.36],[fx,1.95,fz-.36],[fx,1.95,fz+.36],ART.inventari(3),93);}
  plate(b,ARCHIVE.x+2.47,2.4,ARCHIVE.gap.z,1,'06');
 }
}
