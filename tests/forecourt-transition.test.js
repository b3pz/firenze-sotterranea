import test from 'node:test';
import assert from 'node:assert/strict';
import {stationStand,cityStand} from '../src/geometry.js';
test('the station pavement continues to the city on both sides',()=>{
 for(const x of [-8,-6,0,6,8]){
  for(const z of [97,99,102,103.9])assert.equal(stationStand(x,z),true,JSON.stringify({x,z}));
  assert.equal(cityStand(x,104),true,JSON.stringify({x,z:104}));
 }
});
