// Pannelli da manipolare con dito o mouse. Lo stato vive nella stanza: chiudendo non si perde nulla.
import {UI_ART,PUZZLE_ART} from './ui-art.js';
import {placePiece,turnPiece,spin,addPart,nudge,aligned} from './mechanics.js';

const node=(tag,props={},parent)=>{const e=document.createElement(tag);Object.assign(e,props);if(parent)parent.appendChild(e);return e;};
const sheet=(w,h)=>{const c=node('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};

const picture=(src,ready)=>{const img=new Image();img.onload=()=>ready(img);img.src=src;return img;};

// Disegno intero dei due mosaici, 3 caselle per 2, caselle da 100.
function drawing(kind,ready){
 const [c,g]=sheet(600,400);g.scale(2,2);
 if(kind==='verbale'){
  picture(PUZZLE_ART.verbale,img=>{g.drawImage(img,0,0,300,200);ready();});
 }else{
  // la pianta dipinta (103); i numeri delle stanze li scrive il gioco
  picture(PUZZLE_ART.pianta,img=>{
   g.drawImage(img,0,0,300,200);
   for(let i=0;i<5;i++){const x=(i%3)*100+17,y=Math.floor(i/3)*100+17;
    g.fillStyle='#efe4c6';g.beginPath();g.arc(x,y,10,0,7);g.fill();g.strokeStyle='#3b2e1c';g.lineWidth=1.5;g.stroke();
    g.fillStyle='#2a2018';g.font='bold 14px serif';g.textAlign='center';g.fillText(String(i+1),x,y+5);}
   ready();
  });
 }
 return c;
}

function jigsaw(box,cfg,changed){
 const art=drawing(cfg.art,()=>draw()),j=cfg.state;
 const grid=node('div',{className:'pz-grid'},box),tray=node('div',{className:'pz-tray'},box);
 const tile=(p,host)=>{
  const [c,g]=sheet(200,200);g.translate(100,100);g.rotate(j.turn[p]*Math.PI/2);g.drawImage(art,(p%3)*200,Math.floor(p/3)*200,200,200,-100,-100,200,200);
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
  const col=node('div',{className:'pz-dial'},row),up=node('button',{textContent:'▲'},col),face=node('img',{src:PUZZLE_ART.digits[v],alt:v,className:'pz-wheel'},col),down=node('button',{textContent:'▼'},col);
  const turn=d=>()=>{spin(cfg.state,i,d);face.src=PUZZLE_ART.digits[cfg.state[i]];face.alt=cfg.state[i];changed();};
  up.onclick=turn(1);down.onclick=turn(-1);up.dataset.dial=i;
 });
}

function assemble(box,cfg,changed){
 const bench=node('div',{className:'pz-bench'},box),made=node('img',{className:'pz-made',alt:''},box),shelf=node('div',{className:'pz-row'},box),names=Object.fromEntries(cfg.parts);
 let wrong=false;
 const draw=()=>{
  bench.textContent=cfg.state.length?cfg.state.map(k=>names[k]).join('  +  '):wrong?'Non regge: si smonta tutto. Riprova.':'Banco vuoto';
  // il disegno di quello che si sta montando (106): lanterna 0-2, torcia 4-7
  const lantern=cfg.parts.some(([k])=>k==='lanterna'),n=cfg.state.length;
  const torch=cfg.parts.some(([k])=>k==='legno');
  made.hidden=!n||!(lantern||torch);if(!made.hidden)made.src=PUZZLE_ART.banco[(lantern?0:4)+n-1];
  shelf.textContent='';
  for(const [k,label] of cfg.parts)if(!cfg.state.includes(k)){
   const b=node('button',{textContent:label},shelf);b.dataset.part=k;
   b.onclick=()=>{wrong=!addPart(cfg.state,k,cfg.recipe);draw();changed();};
  }
 };
 draw();
}

function scale(box,cfg,changed){
 const [c,g]=sheet(640,440);box.appendChild(c);
 const pan=cfg.state,row=node('div',{className:'pz-row'},box),art=[];
 // disegna un pezzo largo w, con l'angolo alto a metà di x
 const put=(i,x,y,w)=>{const a=art[i];if(a?.complete&&a.width)g.drawImage(a,x-w/2,y,w,w*a.height/a.width);};
 const draw=()=>{
  const tilt=(pan.length-2.5)*.07;g.clearRect(0,0,640,440);
  put(0,320,60,130);
  g.save();g.translate(320,100);g.rotate(tilt);const beam=art[1];if(beam?.complete&&beam.width){const h=440*beam.height/beam.width;g.drawImage(beam,-220,-h/2,440,h);}g.restore();
  for(const [s,n] of [[-1,null],[1,pan.length]]){
   const x=320+s*200*Math.cos(tilt),y=100+s*200*Math.sin(tilt);
   put(2,x,y,170);
   for(let k=0;k<(n===null?3:n);k++)put(3,x-24+(k%3)*24,y+150-k*14,82);
  }
  row.textContent='';
  for(const [k,label] of cfg.parts){
   const b=node('button',{textContent:(pan.includes(k)?'✓ ':'')+label},row);b.dataset.part=k;
   b.onclick=()=>{const i=pan.indexOf(k);if(i>=0)pan.splice(i,1);else if(pan.length<3)pan.push(k);draw();changed();};
  }
 };
 PUZZLE_ART.scale.forEach((src,i)=>{art[i]=picture(src,()=>draw());});
 draw();
}

// Velina da centrare e poi sfregare: sotto affiora la scrittura cancellata.
function trace(box,cfg,changed){
 const s=cfg.state,[c,g]=sheet(300,170);c.className='pz-paper';box.appendChild(c);
 const [mask,m]=sheet(300,170),cells=new Set(),row=node('div',{className:'pz-row'},box),info=node('p',{},box);
 const paper=picture(PUZZLE_ART.copia,()=>draw()),sheer=picture(PUZZLE_ART.velina,()=>draw());
 const draw=()=>{
  g.clearRect(0,0,300,170);g.fillStyle='#e9dfc2';g.fillRect(0,0,300,170);if(paper.complete&&paper.width)g.drawImage(paper,0,0,300,170);g.fillStyle='#2a2018';g.font='bold 14px serif';g.fillText('VERBALE · COPIA B',86,28);
  g.font='22px serif';g.fillText('14 novembre 2006',68,92);
  if(!aligned(s)){
   g.save();g.translate(150+s.x*9,85+s.y*9);g.rotate(s.r*.1);g.globalAlpha=.55;
   if(sheer.complete&&sheer.width)g.drawImage(sheer,-150,-85,300,170);g.restore();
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
 const s=cfg.state,row=node('div',{className:'pz-row'},box),sigillo=cfg.art==='sigillo',radii=sigillo?[[93,128],[57,93],[0,57]]:[[84,122],[48,84],[14,48]];
  const [art,a]=sheet(260,260);
 // il disco dipinto: il sigillo (96) o il corridoio (97), che ha un solo verso giusto per ogni anello
 picture(sigillo?UI_ART.seal:PUZZLE_ART.corridor,img=>{a.drawImage(img,2,2,256,256);draw();});
 const draw=()=>{
  g.clearRect(0,0,260,260);
  (sigillo?radii:[...radii,[0,14]]).forEach(([r0,r1],i)=>{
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
