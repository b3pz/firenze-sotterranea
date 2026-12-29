// La notte: dove c'è la polizia, l'inseguimento per strada e gli spaventi.
// Scene dei delitti: compaiono quando Andrea ha segnalato il posto e restano finché il caso non va avanti.
export const CRIME_SCENES=[
 {place:'Palazzo Vecchietti',from:'chapter1',to:'chapter4',who:'Agente Rossi',line:'«La dottoressa Bellini l’abbiamo trovata qui sotto, grazie alla sua segnalazione. Il nastro resta finché la scientifica non ha finito.»'},
 {place:'Ponte Vecchio',from:'chapter5',to:'chapter8',who:'Agente Conti',line:'«Il tesserino di Santi veniva dalle camere di custodia. La scientifica sta rilevando le impronte sulla cassetta.»'},
 {place:'Colonna della Giustizia',from:'chapter9',to:null,who:'Commissario di turno',line:'«Neri è sull’ambulanza. Vieri è già in questura, e con lui un tale col cappello scuro: era nella sua squadra già nel 2006. Stanotte può dormire, Rinaldi.»'}
];
export const activeScenes=has=>CRIME_SCENES.filter(s=>has(s.from)&&!(s.to&&has(s.to)));

// L'inseguitore rifà i tuoi passi: così non attraversa mai un muro.
export function remember(trail,p,keep=34){
 const last=trail.at(-1);
 if(last&&Math.hypot(last.x-p.x,last.z-p.z)>6)trail.length=0;
 if(!trail.length||Math.hypot(trail.at(-1).x-p.x,trail.at(-1).z-p.z)>.5)trail.push({x:p.x,z:p.z});
 while(trail.length>keep*2)trail.shift();
 return trail;
}
export const trailLength=t=>t.reduce((s,q,i)=>i?s+Math.hypot(q.x-t[i-1].x,q.z-t[i-1].z):s,0);
export function startChase(trail,safe){
 if(trailLength(trail)<14)return null;
 const path=trail.map(q=>({...q})),first=path.shift();
 return {x:first.x,z:first.z,path,safe,from:{...trail.at(-1)},t:0,state:'run'};
}
// speed in metri al secondo: più lento di chi corre, poco meno di chi cammina.
export function stepPursuit(c,p,dt,speed=4){
 if(c.state!=='run')return c.state;
 c.t+=dt;
 const tail=c.path.at(-1)||c;
 if(Math.hypot(tail.x-p.x,tail.z-p.z)>.5)c.path.push({x:p.x,z:p.z});
 // il primo secondo e mezzo si ferma a guardarti: il tempo di capire
 let left=c.t<1.5?0:speed*dt;
 while(left>0&&c.path.length){
  const q=c.path[0],d=Math.hypot(q.x-c.x,q.z-c.z);
  if(d<=left){c.x=q.x;c.z=q.z;c.path.shift();left-=d;}else{c.x+=(q.x-c.x)*left/d;c.z+=(q.z-c.z)*left/d;left=0;}
 }
 if(Math.hypot(c.safe.x-p.x,c.safe.z-p.z)<5)c.state='safe';
 else if(Math.hypot(c.x-p.x,c.z-p.z)<1.3)c.state='caught';
 return c.state;
}
export const SCARES=[
 {id:'colonna',place:'Santa Maria Maggiore',kind:'ombra'},
 {id:'signoria',place:'Palazzo Vecchio',kind:'cavallo'}
];

// La fuga a labirinto: le strade si chiudono, chi insegue conosce le scorciatoie.
export function walled(walls,x,z,r=1.2){
 return walls.some(([ax,az,bx,bz])=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-ax-dx*t,z-az-dz*t)<r;});
}
const WAYS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export function gridPath(walk,a,b,walls=[],step=2,pad=90){
 const x0=Math.min(a.x,b.x)-pad,x1=Math.max(a.x,b.x)+pad,z0=Math.min(a.z,b.z)-pad,z1=Math.max(a.z,b.z)+pad;
 const open=(x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1&&walk(x,z)&&!walled(walls,x,z);
 const seen=new Set(['0,0']),queue=[{i:0,j:0,x:a.x,z:a.z,back:null}];
 for(let h=0;h<queue.length&&h<30000;h++){
  const c=queue[h];
  if(Math.hypot(c.x-b.x,c.z-b.z)<=step*1.5){const path=[{x:b.x,z:b.z}];for(let q=c;q.back;q=q.back)path.unshift({x:q.x,z:q.z});return path;}
  for(const [u,v] of WAYS){
   const i=c.i+u,j=c.j+v,k=i+','+j;if(seen.has(k))continue;
   const x=a.x+i*step,z=a.z+j*step;
   if(!open(x,z)||(u&&v&&(!open(x,c.z)||!open(c.x,z))))continue;
   seen.add(k);queue.push({i,j,x,z,back:c});
  }
 }
 return null;
}
export const pathLength=(from,path)=>path.reduce((s,q,i)=>s+Math.hypot(q.x-(i?path[i-1]:from).x,q.z-(i?path[i-1]:from).z),0);
// Chiude la via più corta in più punti, lasciando sempre un'altra strada.
export function raiseWalls(walk,from,goal,at=[.25,.45,.65,.8]){
 const walls=[];let path=gridPath(walk,from,goal);
 if(!path)return null;
 const longest=pathLength(from,path)*2.8;
 for(const f of at){
  const i=Math.floor(path.length*f),q=path[i],a=path[Math.max(0,i-3)],b=path[Math.min(path.length-1,i+3)];
  if(!q||Math.hypot(q.x-from.x,q.z-from.z)<10||Math.hypot(q.x-goal.x,q.z-goal.z)<10)continue;
  const l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;
  const reach=s=>{let d=0;while(d<15&&walk(q.x+nx*s*(d+.5),q.z+nz*s*(d+.5)))d+=.5;return d;};
  const left=reach(-1),right=reach(1);
  if(left+right>24)continue; // una piazza non si sbarra
  const wall=[q.x-nx*(left+.6),q.z-nz*(left+.6),q.x+nx*(right+.6),q.z+nz*(right+.6)];
  const next=gridPath(walk,from,goal,[...walls,wall]);
  if(next&&pathLength(from,next)<=longest){walls.push(wall);path=next;}
 }
 return {walls,path};
}
export function stepHunt(c,p,dt,walk,speed=5.5){
 if(c.state!=='run')return c.state;
 c.t+=dt;c.think-=dt;
 if(c.think<=0){c.path=gridPath(walk,c,p,c.walls)||c.path;c.think=.7;}
 let left=c.t<2?0:speed*dt; // due secondi per capire e scappare
 while(left>0&&c.path.length){
  const q=c.path[0],d=Math.hypot(q.x-c.x,q.z-c.z);
  if(d<=left){c.x=q.x;c.z=q.z;c.path.shift();left-=d;}else{c.x+=(q.x-c.x)*left/d;c.z+=(q.z-c.z)*left/d;left=0;}
 }
 if(Math.hypot(c.safe.x-p.x,c.safe.z-p.z)<5)c.state='safe';
 else if(Math.hypot(c.x-p.x,c.z-p.z)<1.3)c.state='caught';
 return c.state;
}
// Da che parte sta un punto, rispetto a dove si guarda.
export function bearing(p,q){
 const dx=q.x-p.x,dz=q.z-p.z,a=Math.atan2(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw),dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw));
 return Math.abs(a)<Math.PI/4?'davanti':Math.abs(a)>Math.PI*3/4?'alle spalle':a>0?'a destra':'a sinistra';
}
