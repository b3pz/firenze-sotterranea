import test from 'node:test';
import assert from 'node:assert/strict';
import {PEOPLE,questState,questPlace} from '../src/quests.js';
import {cityPlaces,cityExtras,cityStand,safeSpawn} from '../src/geometry.js';

test('ogni incarico parte, si svolge e si chiude in luoghi che esistono',()=>{
 const names=new Set([...cityPlaces,...cityExtras].map(q=>q.name));
 for(const q of PEOPLE){
  for(const n of [q.place,...q.steps.map(s=>s.place)])assert.ok(names.has(n),n);
  const done=new Set(),has=id=>done.has(id);
  assert.equal(questState(q,has),'new');
  done.add('q:'+q.id+':on');
  q.steps.forEach((s,i)=>{assert.equal(questPlace(q,has),s.place);done.add('q:'+q.id+':'+i);});
  assert.equal(questState(q,has),'return');assert.equal(questPlace(q,has),q.place);
  done.add('q:'+q.id+':done');assert.equal(questState(q,has),'done');
 }
});
test('accanto a ogni luogo c’è dove stare in piedi',()=>{
 for(const q of [...cityPlaces,...cityExtras].filter(q=>PEOPLE.some(p=>p.place===q.name||p.steps.some(s=>s.place===q.name))))
  assert.ok(safeSpawn(q.x,q.z+(q.d||0)/2+1.5,cityStand),q.name);
});
