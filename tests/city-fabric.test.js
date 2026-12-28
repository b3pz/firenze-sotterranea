import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBlocks,streetFronts,cityStreets,urbanPlazas,inPlaza,cityStand} from '../src/geometry.js';
test('backstreet infill stays outside the playable street network',()=>{
 const infill=cityBlocks.filter(p=>p.infill);
 assert.ok(infill.length>50);
 for(const p of infill){
  assert.equal(cityStand(p.x,p.z),false);
  assert.ok(!urbanPlazas.some(pl=>inPlaza(p.x,p.z,pl)));
 }
});
test('street front elevations have finite, orthonormal directions',()=>{
 for(const p of streetFronts){
  assert.ok(Math.abs(Math.hypot(p.ux,p.uz)-1)<1e-6);
  assert.ok(Number.isFinite(p.x+p.z+p.w+p.d+p.h));
 }
});
test('every named route retains a walkable approach',()=>{
 for(const r of cityStreets){
  if(r.name==='Ponte Vecchio'||r.name.startsWith('Piazza')||r.closed)continue;
  const samples=r.points.slice(1).flatMap((b,i)=>{
   const a=r.points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
   return [.2,.5,.8].flatMap(t=>[-1,0,1].map(side=>({
    x:a.x+dx*t+side*dz/l*r.width*.35,z:a.z+dz*t-side*dx/l*r.width*.35
   })));
  });
  assert.ok(samples.some(p=>cityStand(p.x,p.z)),r.name);
 }
});
