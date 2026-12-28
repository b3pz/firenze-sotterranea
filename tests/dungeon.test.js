import test from 'node:test';
import assert from 'node:assert/strict';
import {COURT,ARCHIVE,dungeonStand,newPresence,stepPresence} from '../src/dungeon.js';

test('gli ingressi e gli obiettivi dei sotterranei sono calpestabili',()=>{
 assert.ok(dungeonStand(COURT.spawn.x,COURT.spawn.z));
 assert.ok(dungeonStand(COURT.shelter.x,COURT.shelter.z));
 assert.ok(dungeonStand(ARCHIVE.spawn.x,ARCHIVE.spawn.z,{cart:0}));
 for(let cart=0;cart<ARCHIVE.cartStops.length;cart++)
  for(let z=-12;z<=12;z+=.25)assert.ok(dungeonStand(ARCHIVE.x,z,{cart}),'corridoio libero a z='+z);
});
test('la presenza passa oltre solo se resti al riparo',()=>{
 const run=sheltered=>{const s=newPresence();s.phase='warning';for(let i=0;i<600;i++)stepPresence(s,.05,sheltered,false);return s.phase;};
 assert.equal(run(true),'done');
 assert.equal(run(false),'caught');
});
test('c’è il tempo di arrivare al riparo anche camminando',()=>{
 const d=Math.hypot(COURT.shelter.x-COURT.scene.x,COURT.shelter.z-COURT.scene.z);
 assert.ok(d/2.5<3+30/2.4-2);
});
