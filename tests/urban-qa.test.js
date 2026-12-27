import test from 'node:test';
import assert from 'node:assert/strict';
import {cityPlaces,cityBlocks,cityStand,carView} from '../src/geometry.js';
test('the Savonarola plaque has clear space outside buildings',()=>{
 const q=cityPlaces.find(p=>p.name==='Rogo di Savonarola');
 for(const p of [...cityBlocks,...cityPlaces.filter(p=>!['square','marker','bridge'].includes(p.kind))]){
  assert.ok(Math.abs(q.x-p.x)>p.w/2+1.3||Math.abs(q.z-p.z)>p.d/2+1.3,p.name||'house');
 }
 assert.ok(cityStand(q.x,q.z));
});
test('car views retain their sector near boundaries and wrap around',()=>{
 assert.equal(carView(Math.PI/8+.04,0),0);
 assert.equal(carView(Math.PI/8+.18,0),1);
 assert.equal(carView(-.03,0),0);
 assert.equal(carView(-Math.PI/4,0),7);
});
test('urban exploration stays near the street network',()=>{
 assert.equal(cityStand(1050,1000),false);
});
