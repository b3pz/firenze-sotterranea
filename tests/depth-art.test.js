import test from 'node:test';
import assert from 'node:assert/strict';
import {depthAt,depthMesh,viewFor,angleDistance} from '../src/depth-art.js';
test('profondità finite e superfici triangolate',()=>{
 for(let kind=0;kind<3;kind++){
  for(let y=0;y<=20;y++)for(let x=0;x<=20;x++){
   const d=depthAt(x/20,y/20,kind);assert(Number.isFinite(d)&&d>=1.35&&d<=38);
  }
  const mesh=depthMesh({x:0,z:0,kind,yaw:Math.PI/2,mirror:true});
  assert.equal(mesh.length%15,0);assert([...mesh].every(Number.isFinite));
 }
});
test('selezione delle zone e rotazione continua',()=>{
 assert.deepEqual([-9,12,38,52].map(viewFor),[0,1,2,2]);
 assert(angleDistance(0,Math.PI*2)<1e-8);
 assert(Math.abs(angleDistance(0,Math.PI)-Math.PI)<1e-8);
});
