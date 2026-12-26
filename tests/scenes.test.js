import test from 'node:test';
import assert from 'node:assert/strict';
import {scenes,available,nextScene} from '../src/scenes.js';
test('navigazione reversibile e accesso dopo incarico',()=>{
 assert(!available(0,0).some(p=>p.id==='atrio'));
 assert(available(0,1).some(p=>p.id==='atrio'));
 assert.equal(nextScene(0,'atrio'),1);
 assert.equal(nextScene(1,'piazzale'),2);
 assert.equal(nextScene(2,'back'),1);
 assert.equal(nextScene(1,'back'),0);
 assert.equal(nextScene(0,'photo'),0);
});
test('tutti i punti sono dentro il fondale',()=>{
 for(const s of scenes)for(const p of s.points)assert(p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100);
});
