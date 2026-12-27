import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPlaces,cityBlocks,cityStand,stationStand,river,streetAt} from '../src/geometry.js';
test('city connects to the station and blocks buildings',()=>{
 assert.ok(stationStand(0,99));assert.ok(stationStand(0,104));
 assert.equal(cityStand(0,113),false);
 assert.ok(cityStand(0,105));assert.equal(cityStand(100,120),false);
 for(const p of cityBlocks)assert.equal(cityStand(p.x,p.z),false);
});
test('all landmarks have an accessible street edge',()=>{
 for(const p of cityPlaces){
  assert.ok(cityStand(p.kind==='bridge'?0:p.x+p.w/2+1,p.z),p.name);
 }
});

test('river can only be crossed on the bridge',()=>{
 for(let z=river.south;z<=river.north;z+=.25){
  assert.ok(cityStand(0,z));assert.equal(cityStand(12,z),false);
 }
});
test('all landmarks connect to the station through walkable streets',()=>{
 const step=1,queue=[[0,104]],seen=new Set(['0,104']);
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i];
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const xx=x+dx,zz=z+dz,k=xx+','+zz;
   if(!seen.has(k)&&cityStand(xx,zz)){seen.add(k);queue.push([xx,zz]);}
  }
 }
 for(const p of cityPlaces){
  assert.ok(queue.some(([x,z])=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2))<2),p.name);
 }
 assert.equal(streetAt(0,193),'Ponte Vecchio');
});
