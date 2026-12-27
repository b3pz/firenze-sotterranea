import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,facadeBox} from '../src/geometry.js';
test('four independent painted elevations share building corners',()=>{
 for(const [style,material] of [['house',32],['palace',33],['church',34]]){
  const b=new Mesh();facadeBox(b,10,20,8,12,6,0,0,style);
  const faces=[];
  for(let i=0;i<24*10;i+=60){
   assert.equal(b.v[i+9],material);
   const uv=[b.v[i+6],b.v[i+7]];
   faces.push(uv.join(','));
  }
  assert.equal(new Set(faces).size,4);
 }
});
