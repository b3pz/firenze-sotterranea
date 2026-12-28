import test from 'node:test';
import assert from 'node:assert/strict';
import {marketStalls,cityStand,sceneWalkers,stationStand} from '../src/geometry.js';

test('market tables occupy fixed positions and leave merchants accessible',()=>{
 assert.ok(marketStalls.length>=6);
 for(const p of marketStalls){
  assert.equal(cityStand(p.x,p.z),false);
  assert.equal(cityStand(p.merchant.x,p.merchant.z),true);
 }
});
test('station pedestrians stay on platforms and concourse',()=>{
 for(let t=0;t<80;t+=.4)for(const p of sceneWalkers(t,{x:1,z:0})){
  if(p.z<104)assert.equal(stationStand(p.x,p.z),true);
 }
});
