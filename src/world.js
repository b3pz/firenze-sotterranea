export const stations = [
  {id:'file',x:1.9,z:20,label:'Leggi il giornale',goal:'Leggi il giornale nella sala d’attesa'},
  {id:'photo',x:4,z:46,label:'Stacca la fotografia',goal:'Esamina la fotografia sul palo'}
];
export const spawn = {x:0,z:-9,yaw:0,pitch:0};
export function bounds(z){
  if(z < 12) return [-1.8,3.8];
  if(z < 38) return [-7.8,7.8];
  return [-11.8,11.8];
}
export function canStand(x,z){
  if(z < -11 || z > 52) return false;
  const [a,b]=bounds(z);
  if(x<a || x>b) return false;
  if((Math.abs(z-12)<.38 || Math.abs(z-38)<.38) && Math.abs(x)>2.9) return false;
  // Keep the bench, its dossier, and the pole solid.
  if(x>2.25 && x<3.65 && z>-6.7 && z<-3.3) return false;
  if(x>2.25 && x<3.65 && z>17 && z<23) return false;
  if(Math.hypot(x-4,z-46)<.38) return false;
  return true;
}
export function movePlayer(p,dx,dz){
  let q={...p};
  // Substeps prevent crossing thin obstacles at low frame rates.
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
  for(let i=0;i<n;i++){
    if(canStand(q.x+dx/n,q.z)) q.x+=dx/n;
    if(canStand(q.x,q.z+dz/n)) q.z+=dz/n;
  }
  return q;
}
export function goalFor(stage){
  if(stage===0)return {x:1.9,z:20,label:'Leggi il giornale nella sala d’attesa'};
  if(stage===1)return {x:0,z:37,label:'Attraversa l’atrio e raggiungi il piazzale'};
  if(stage===2)return {x:4,z:46,label:'Esamina la fotografia sul palo'};
  if(stage===3)return {x:4,z:46,label:'Gira la fotografia'};
  if(stage===4)return {x:4,z:46,label:'Comunica la scoperta a Vanni'};
  return {x:4,z:46,label:'Capitolo Zero completato'};
}
