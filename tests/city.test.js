import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPlaces,cityBlocks,cityStand,stationStand} from '../src/geometry.js';
test('city connects to the station and blocks buildings',()=>{
 assert.ok(stationStand(0,99));assert.ok(stationStand(0,104));
 assert.equal(cityStand(0,113),false);
 assert.ok(cityStand(0,105));assert.equal(cityStand(100,120),false);
 for(const p of cityBlocks)assert.equal(cityStand(p.x,p.z),false);
});
test('all landmarks have an accessible street edge',()=>{
 for(const p of cityPlaces){
  assert.ok(cityStand(p.x+p.w/2+1,p.z),p.name);
 }
});
