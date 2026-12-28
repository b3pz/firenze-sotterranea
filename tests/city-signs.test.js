import test from 'node:test';
import assert from 'node:assert/strict';
import {signLabel,openStreets,cityStand,river,cityPlaces,cityExtras} from '../src/geometry.js';
test('street signs carry the name of their own street',()=>{
 assert.equal(signLabel('Via dei Banchi'),'BANCHI');
 assert.equal(signLabel('Via Roma'),'ROMA');
 assert.equal(signLabel('Via del Corso'),'CORSO');
 assert.equal(signLabel('Via de’ Calzaiuoli'),'CALZAIUOLI');
 for(const r of openStreets)assert.ok(signLabel(r.name).length>2,r.name);
});
test('open streets are walkable along their whole axis and stay out of the Arno',()=>{
 const gap=(p,c)=>Math.min(...c.slice(1).map((b,i)=>{const a=c[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}));
 const blocked=[];
 for(const r of openStreets){
  if(r.name.startsWith('Ponte')||r.name.startsWith('Piazza'))continue;
  for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
   for(let k=0;k<=n;k++){const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};
    if(r.name.startsWith('Lungarno'))assert.ok(gap(p,river.points)>river.width/2,r.name);
    const monument=[...cityPlaces,...cityExtras].some(q=>Math.abs(p.x-q.x)<q.w/2+1&&Math.abs(p.z-q.z)<q.d/2+1);
    if(p.z>=130&&!monument&&!cityStand(p.x,p.z))blocked.push(r.name+' '+p.x.toFixed(0)+','+p.z.toFixed(0));}}
 }
 assert.deepEqual(blocked,[]);
});
