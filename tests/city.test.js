import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPlaces,cityBlocks,cityStand,stationStand,geoPoint,river,streetAt,cityScale} from '../src/geometry.js';
test('metric anchors and station connection',()=>{
 assert.deepEqual(geoPoint(43.77595,11.24810),{x:0,z:104});
 assert.ok(stationStand(0,104));
 const d=cityPlaces.find(p=>p.name==='Duomo');
 assert.ok(Math.abs(Math.hypot(d.x,d.z-104)-760*cityScale)<30);
 assert.equal(d.h,92*cityScale);
 for(const p of cityBlocks)assert.equal(cityStand(p.x,p.z),false);
});
test('river crossing follows Ponte Vecchio',()=>{
 const b=cityPlaces.find(p=>p.kind==='bridge');
 assert.ok(cityStand(b.x,b.z));
 assert.equal(cityStand(b.x,b.z+25),false);
 assert.equal(streetAt(b.x,b.z),'Ponte Vecchio');
});
test('landmark approaches are connected to the station',()=>{
 const step=3,queue=[[0,104]],seen=new Set(['0,104']);
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i];
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const xx=x+dx,zz=z+dz,k=xx+','+zz;
   if(!seen.has(k)&&cityStand(xx,zz)){seen.add(k);queue.push([xx,zz]);}
  }
 }
 for(const p of cityPlaces.filter(p=>!p.closed)){
  assert.ok(queue.some(([x,z])=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2))<8),p.name);
 }
});
