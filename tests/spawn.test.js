import test from 'node:test';
import assert from 'node:assert/strict';
import {safeSpawn,stationStand,cityPlaces} from '../src/geometry.js';
test('all preview spawns have space to move',()=>{
 const d=cityPlaces.find(p=>p.name==='Duomo'),r=cityPlaces.find(p=>p.name==='Rogo di Savonarola');
 for(const [x,z] of [[1,-9],[0,105],[d.x,d.z-d.d/2-18],[d.x+23,d.z-43],[r.x-8,r.z-10]]){
  const p=safeSpawn(x,z);assert.ok(p);
  assert.ok(stationStand(p.x,p.z));
  for(let i=0;i<8;i++)assert.ok(stationStand(p.x+Math.cos(i*Math.PI/4)*1.1,p.z+Math.sin(i*Math.PI/4)*1.1));
 }
});
