import {cityStreets,cityStand,streetFronts,cityBlocks,cityPlaces,cityExtras,urbanPlazas,inPlaza} from '../src/geometry.js';
const buildings=[...cityBlocks,...cityPlaces,...cityExtras].filter(p=>!['square','marker','bridge'].includes(p.kind));
function covered(x,z){
 return streetFronts.some(p=>{
  const dx=x-p.x,dz=z-p.z;
  return Math.abs(dx*p.ux+dz*p.uz)<p.w/2+3&&Math.abs(dx*p.uz-dz*p.ux)<p.d/2+3;
 })||buildings.some(p=>Math.abs(x-p.x)<p.w/2+3&&Math.abs(z-p.z)<p.d/2+3);
}
for(const r of cityStreets){
 let samples=0,walk=0,edges=0,closed=0;
 for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
  for(let t=2;t<l;t+=4){
   const x=a.x+dx*t/l,z=a.z+dz*t/l;
   samples++;if(cityStand(x,z))walk++;
   for(const side of [-1,1]){
    const xx=x+side*dz/l*(r.width/2+4),zz=z-side*dx/l*(r.width/2+4);
    if(urbanPlazas.some(p=>inPlaza(xx,zz,p)))continue;
    edges++;if(covered(xx,zz))closed++;
   }
  }
 }
 console.log(r.name+' | asse libero '+walk+'/'+samples+' | fronti vicini '+closed+'/'+edges);
}
