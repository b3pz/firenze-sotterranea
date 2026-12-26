import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn,canStand,movePlayer,goalFor} from '../src/world.js';
import {buildStation,peopleMesh} from '../src/geometry.js';
test('the entire route is walkable through both portals',()=>{
 let p={...spawn};
 assert.ok(canStand(p.x,p.z));
 for(let i=0;i<1300;i++)p=movePlayer(p,0,.05);
 assert.ok(p.z>45);
 assert.equal(canStand(7,12),false);
 assert.equal(canStand(5,38),false);
 assert.equal(canStand(4,46),false);
});
test('all goals are reachable from a nearby standing position',()=>{
 for(const [x,z] of [[0,-5],[0,37],[3,45]])assert.ok(canStand(x,z));
 for(let i=0;i<=5;i++)assert.ok(goalFor(i).label);
});
test('geometry is finite and uses the expected vertex layout',()=>{
 for(const data of [buildStation(),peopleMesh(0),peopleMesh(1)]){
  assert.equal(data.length%30,0);
  assert.ok(data.every(Number.isFinite));
 }
});
