import test from 'node:test';
import assert from 'node:assert/strict';
import {stationStand} from '../src/geometry.js';
test('four platforms connect through the head concourse',()=>{
 for(const x of [-1,-6.7,-11.5,-16.3,-21.2]){
  for(let z=-10;z<12.5;z+=.1)assert.ok(stationStand(x,z),x+','+z);
  for(let xx=x;xx<=1;xx+=.1)assert.ok(stationStand(xx,13.5),'cross '+xx);
 }
 for(let z=13.5;z<=20;z+=.1)assert.ok(stationStand(0,z));
});
test('tracks cannot be crossed before the head concourse',()=>{
 for(const x of [-4.3,-9.1,-13.9,-18.7])
  for(const z of [-10,0,10,11.8])assert.equal(stationStand(x,z),false);
});
