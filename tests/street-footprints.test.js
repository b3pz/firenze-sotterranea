import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBlocks,streetFronts,cityStreets,footprintOnRoad,footprintsOverlap} from '../src/geometry.js';
test('all generated houses leave carriageways clear',()=>{
 for(const q of [...cityBlocks,...streetFronts])for(const r of cityStreets)
  assert.equal(footprintOnRoad(q,r,.55),false,`house ${q.x},${q.z} on ${r.name}`);
});
test('street-facing houses do not intersect each other',()=>{
 for(let i=0;i<streetFronts.length;i++)for(let j=i+1;j<streetFronts.length;j++)
  assert.equal(footprintsOverlap(streetFronts[i],streetFronts[j],-.06),false);
});
