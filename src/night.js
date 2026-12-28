// La notte: dove c'è la polizia, l'inseguimento per strada e gli spaventi.
// Scene dei delitti: compaiono quando Andrea ha segnalato il posto e restano finché il caso non va avanti.
export const CRIME_SCENES=[
 {place:'Palazzo Vecchietti',from:'chapter1',to:'chapter4',who:'Agente Rossi',line:'«La dottoressa Bellini l’abbiamo trovata qui sotto, grazie alla sua segnalazione. Il nastro resta finché la scientifica non ha finito.»'},
 {place:'Ponte Vecchio',from:'chapter5',to:'chapter8',who:'Agente Conti',line:'«Il tesserino di Santi veniva dalle camere di custodia. La scientifica sta rilevando le impronte sulla cassetta.»'},
 {place:'Colonna della Giustizia',from:'chapter9',to:null,who:'Commissario di turno',line:'«Neri è sull’ambulanza. Vieri è già in questura. Stanotte può dormire, Rinaldi.»'}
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
 {id:'lorenzo',place:'San Lorenzo',kind:'finestra'},
 {id:'ponte',place:'Ponte Vecchio',kind:'uomo'},
 {id:'signoria',place:'Palazzo Vecchio',kind:'cavallo'}
];
