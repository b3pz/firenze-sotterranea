import test from 'node:test';
import assert from 'node:assert/strict';
import {CASE,pendingStep,ready} from '../src/inquiry.js';
import {cityPlaces,cityExtras,safeSpawn} from '../src/geometry.js';

test('ogni passo dell’indagine è in un luogo raggiungibile',()=>{
 for(const s of Object.values(CASE).flat()){
  const q=[...cityPlaces,...cityExtras].find(q=>q.name===s.place&&!q.closed);
  assert.ok(q,'manca il luogo '+s.place);
  assert.ok([[-q.w/2-1.5,0],[q.w/2+1.5,0],[0,-q.d/2-1.5],[0,q.d/2+1.5]].some(([a,b])=>safeSpawn(q.x+a,q.z+b)),'non ci si arriva: '+s.place);
 }
});
test('si scende solo dopo l’indagine; i passi a richiesta compaiono dopo',()=>{
 const notes=new Set(),has=id=>notes.has(id);
 assert.ok(!ready(5,has));notes.add('up-5a');notes.add('up-5b');assert.ok(ready(5,has));
 assert.equal(pendingStep(5,has),null);notes.add('need-5');assert.equal(pendingStep(5,has).id,'up-5c');
});
