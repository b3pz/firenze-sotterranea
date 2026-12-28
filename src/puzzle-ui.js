// Pannelli da manipolare con dito o mouse. Lo stato vive nella stanza: chiudendo non si perde nulla.
import {placePiece,turnPiece,spin,addPart,nudge,aligned} from './mechanics.js';

const node=(tag,props={},parent)=>{const e=document.createElement(tag);Object.assign(e,props);if(parent)parent.appendChild(e);return e;};
const sheet=(w,h)=>{const c=node('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};

// Disegno intero dei due mosaici, 3 caselle per 2, caselle da 100.
function drawing(kind){
 const [c,g]=sheet(300,200);
 if(kind==='verbale'){
  g.fillStyle='#e9dfc2';g.fillRect(0,0,300,200);g.fillStyle='#2a2018';g.font='bold 20px serif';g.fillText('VERBALE · REV. 3',62,30);
  g.font='13px serif';for(const [i,t] of ['Deposito documentale, Firenze','Incendio del 12 novembre 2006','I custodi di turno dichiarano','che il deposito era chiuso','e nessuna carta era uscita.'].entries())g.fillText(t,22,62+i*22);
  g.strokeStyle='#8c2f24';g.lineWidth=3;g.beginPath();g.arc(248,158,27,0,7);g.stroke();g.font='bold 10px serif';g.fillStyle='#8c2f24';g.fillText('ARCHIVIO',226,162);
  g.strokeStyle='#1c2b55';g.lineWidth=2;g.beginPath();g.moveTo(30,182);for(let i=0;i<14;i++)g.lineTo(38+i*9,182-(i%3)*9);g.stroke();
 }else{
  g.fillStyle='#d8cba6';g.fillRect(0,0,300,200);g.strokeStyle='#3b2e1c';
  for(let i=0;i<5;i++){const x=(i%3)*100,y=Math.floor(i/3)*100;
   g.lineWidth=5;g.strokeRect(x+9,y+9,82,82);g.fillStyle='#3b2e1c';g.font='bold 30px serif';g.fillText(String(i+1),x+40,y+56);
   g.lineWidth=2;g.beginPath();g.moveTo(x+9,y+72);g.lineTo(x+26+i*6,y+72);g.lineTo(x+26+i*6,y+91);g.stroke();}
  g.font='12px serif';g.fillText('DEPOSITO · pianta',206,190);
 }
 return c;
}

function jigsaw(box,cfg,changed){
 const art=drawing(cfg.art),j=cfg.state;
 const grid=node('div',{className:'pz-grid'},box),tray=node('div',{className:'pz-tray'},box);
 const tile=(p,host)=>{
  const [c,g]=sheet(100,100);g.translate(50,50);g.rotate(j.turn[p]*Math.PI/2);g.drawImage(art,(p%3)*100,Math.floor(p/3)*100,100,100,-50,-50,100,100);
  c.className='pz-piece'+(j.held===p?' on':'');c.dataset.piece=p;host.appendChild(c);return c;
 };
 const draw=()=>{
  grid.textContent='';tray.textContent='';
  j.slot.forEach((p,i)=>{
   const cell=node('button',{className:'pz-cell'},grid);cell.dataset.slot=i;
   if(p!==null)tile(p,cell);
   cell.onclick=()=>{
    if(j.held!==null&&j.held!==p)placePiece(j,j.held,i);
    else if(p!==null){turnPiece(j,p);j.held=p;}
    draw();changed();
   };
  });
  for(const p of cfg.pieces)if(!j.slot.includes(p)){
   const c=tile(p,tray);c.onclick=()=>{if(j.held===p)turnPiece(j,p);j.held=p;draw();};
  }
 };
 draw();
}

function dials(box,cfg,changed){
 const row=node('div',{className:'pz-row'},box);
 cfg.state.forEach((v,i)=>{
  const col=node('div',{className:'pz-dial'},row),up=node('button',{textContent:'▲'},col),face=node('b',{textContent:v},col),down=node('button',{textContent:'▼'},col);
  const turn=d=>()=>{spin(cfg.state,i,d);face.textContent=cfg.state[i];changed();};
  up.onclick=turn(1);down.onclick=turn(-1);up.dataset.dial=i;
 });
}

function assemble(box,cfg,changed){
 const bench=node('div',{className:'pz-bench'},box),shelf=node('div',{className:'pz-row'},box),names=Object.fromEntries(cfg.parts);
 let wrong=false;
 const draw=()=>{
  bench.textContent=cfg.state.length?cfg.state.map(k=>names[k]).join('  +  '):wrong?'Non regge: si smonta tutto. Riprova.':'Banco vuoto';
  shelf.textContent='';
  for(const [k,label] of cfg.parts)if(!cfg.state.includes(k)){
   const b=node('button',{textContent:label},shelf);b.dataset.part=k;
   b.onclick=()=>{wrong=!addPart(cfg.state,k,cfg.recipe);draw();changed();};
  }
 };
 draw();
}

function scale(box,cfg,changed){
 const [c,g]=sheet(320,120);box.appendChild(c);
 const pan=cfg.state,row=node('div',{className:'pz-row'},box);
 const draw=()=>{
  const tilt=(pan.length-2.5)*.07;g.clearRect(0,0,320,120);g.strokeStyle='#c9a85c';g.fillStyle='#c9a85c';g.lineWidth=5;
  g.beginPath();g.moveTo(160,110);g.lineTo(160,25);g.moveTo(160-110*Math.cos(tilt),25-110*Math.sin(tilt));g.lineTo(160+110*Math.cos(tilt),25+110*Math.sin(tilt));g.stroke();
  for(const [s,n] of [[-1,null],[1,pan.length]]){
   const x=160+s*110*Math.cos(tilt),y=25+s*110*Math.sin(tilt)+55;g.lineWidth=1;
   g.beginPath();g.moveTo(x,y-55);g.lineTo(x-34,y);g.moveTo(x,y-55);g.lineTo(x+34,y);g.stroke();g.fillRect(x-36,y,72,5);
   for(let k=0;k<(n===null?3:n);k++)g.fillRect(x-24+(k%3)*17,y-10-Math.floor(k/3)*10,14,9);
  }
  row.textContent='';
  for(const [k,label] of cfg.parts){
   const b=node('button',{textContent:(pan.includes(k)?'✓ ':'')+label},row);b.dataset.part=k;
   b.onclick=()=>{const i=pan.indexOf(k);if(i>=0)pan.splice(i,1);else if(pan.length<3)pan.push(k);draw();changed();};
  }
 };
 draw();
}

// Velina da centrare e poi sfregare: sotto affiora la scrittura cancellata.
function trace(box,cfg,changed){
 const s=cfg.state,[c,g]=sheet(300,170);c.className='pz-paper';box.appendChild(c);
 const [mask,m]=sheet(300,170),cells=new Set(),row=node('div',{className:'pz-row'},box),info=node('p',{},box);
 const draw=()=>{
  g.clearRect(0,0,300,170);g.fillStyle='#e9dfc2';g.fillRect(0,0,300,170);g.fillStyle='#2a2018';g.font='bold 14px serif';g.fillText('VERBALE · COPIA B',86,28);
  g.font='22px serif';g.fillText('14 novembre 2006',68,92);g.strokeRect(62,66,180,38);
  if(!aligned(s)){
   g.save();g.translate(150+s.x*9,85+s.y*9);g.rotate(s.r*.1);g.fillStyle='rgba(235,240,250,.45)';g.fillRect(-105,-42,210,84);
   g.strokeStyle='#33558c';g.strokeRect(-90,-19,180,38);g.restore();
   info.textContent='La cornice blu della velina deve coprire quella nera.';
  }else{
   g.drawImage(mask,0,0);
   if(cells.size){g.save();g.globalAlpha=Math.min(1,s.rub);g.fillStyle='#fff';g.font='bold 22px serif';g.fillText('12',68,92);g.restore();}
   info.textContent=s.rub<1?'Combacia. Ora sfrega sulla data.':'Sotto il 14 si legge 12.';
  }
 };
 const rub=e=>{
  if(!aligned(s)||!(e.buttons||e.type==='pointerdown'))return;
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*300/r.width,y=(e.clientY-r.top)*170/r.height;
  m.fillStyle='rgba(60,60,70,.55)';m.beginPath();m.arc(x,y,11,0,7);m.fill();
  if(x>62&&x<102&&y>66&&y<104)for(const dx of [-8,0,8])for(const dy of [-8,0,8])cells.add(Math.floor((x+dx)/8)+':'+Math.floor((y+dy)/8));
  s.rub=Math.max(s.rub,cells.size/18);draw();changed();
 };
 c.onpointerdown=rub;c.onpointermove=rub;
 for(const [label,dx,dy,dr,key] of [['←',-1,0,0,'left'],['→',1,0,0,'right'],['↑',0,-1,0,'up'],['↓',0,1,0,'down'],['⟳',0,0,1,'turn']]){
  const b=node('button',{textContent:label},row);b.dataset.move=key;b.onclick=()=>{if(aligned(s))return;nudge(s,dx,dy,dr);draw();changed();};
 }
 draw();
}

// Tre anelli concentrici: a posto quando i raggi puntano tutti verso il centro.
function rings(box,cfg,changed){
 const [c,g]=sheet(260,260);c.className='pz-paper';box.appendChild(c);
 const s=cfg.state,row=node('div',{className:'pz-row'},box),radii=[[84,122],[48,84],[14,48]];
 // Il corridoio dipinto: non è simmetrico, quindi c'è un solo verso giusto per ogni anello.
 const [art,a]=sheet(260,260),face=(pts,col)=>{a.fillStyle=col;a.beginPath();pts.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.fill();};
 if(cfg.art!=='sigillo'){
 face([[0,0],[260,0],[160,95],[100,95]],'#8a7656');face([[0,260],[260,260],[160,175],[100,175]],'#3a2a1c');
 face([[0,0],[100,95],[100,175],[0,260]],'#6b573c');face([[260,0],[160,95],[160,175],[260,260]],'#55432f');
 a.strokeStyle='#e8cf92';a.lineWidth=3;a.beginPath();
 for(const [x0,y0,x1,y1] of [[0,0,100,95],[260,0,160,95],[0,260,100,175],[260,260,160,175],[130,0,130,95],[65,260,115,175],[195,260,145,175]]){a.moveTo(x0,y0);a.lineTo(x1,y1);}a.stroke();
 a.fillStyle='#120d09';a.fillRect(100,95,60,80);a.fillStyle='#ffd46b';for(const [x,y] of [[130,45],[42,105],[58,120]]){a.beginPath();a.arc(x,y,9,0,7);a.fill();}
 }else{
  // un giglio di bronzo: punta in alto, legatura in basso
  face([[0,0],[260,0],[260,260],[0,260]],'#6b4a22');a.fillStyle='#f0d189';
  const petal=(x,y,rx,ry,r)=>{a.save();a.translate(x,y);a.rotate(r);a.beginPath();a.ellipse(0,0,rx,ry,0,0,7);a.fill();a.restore();};
  petal(130,66,24,62,0);petal(70,104,18,54,-.75);petal(190,104,18,54,.75);petal(130,196,16,44,0);
  a.fillRect(72,140,116,18);a.beginPath();a.arc(130,236,9,0,7);a.fill();
 }
 const draw=()=>{
  g.clearRect(0,0,260,260);
  [...radii,[0,14]].forEach(([r0,r1],i)=>{
   g.save();g.beginPath();g.arc(130,130,r1,0,2*Math.PI);g.arc(130,130,r0,2*Math.PI,0,true);g.clip();
   g.translate(130,130);g.rotate((s[i]||0)*Math.PI/4);g.drawImage(art,-130,-130);g.restore();
   g.strokeStyle='#0d0b09';g.lineWidth=2;g.beginPath();g.arc(130,130,r1,0,7);g.stroke();
  });
 };
 const turn=i=>{spin(s,i,1,8);draw();changed();};
 c.onclick=e=>{const r=c.getBoundingClientRect(),d=Math.hypot((e.clientX-r.left)*260/r.width-130,(e.clientY-r.top)*260/r.height-130),i=radii.findIndex(([a,b])=>d>=a&&d<b);if(i>=0)turn(i);};
 ['Anello grande','Anello medio','Anello piccolo'].forEach((label,i)=>{const b=node('button',{textContent:label},row);b.dataset.ring=i;b.onclick=()=>turn(i);});
 draw();
}

const KINDS={jigsaw,dials,assemble,scale,trace,rings};
export function openPuzzle(host,cfg,close){
 host.textContent='';
 const card=node('article',{},host);
 node('h2',{textContent:cfg.title},card);node('p',{textContent:cfg.text},card);
 const body=node('div',{className:'pz-body'},card);
 const shut=()=>{host.hidden=true;host.textContent='';close();};
 KINDS[cfg.type](body,cfg,()=>{ if(cfg.check()){const solved=cfg.solved;shut();solved?.();}});
 const foot=node('div',{className:'pz-row'},card);
 if(cfg.alt){const a=node('button',{textContent:cfg.alt[0]},foot);a.onclick=()=>{shut();cfg.alt[1]();};}
 const x=node('button',{textContent:'Lascia stare',id:'pzClose'},foot);x.onclick=shut;
 host.hidden=false;
}
