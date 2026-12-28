import test from 'node:test';
import assert from 'node:assert/strict';
import {activeScenes,CRIME_SCENES,SCARES,remember,startChase,stepPursuit} from '../src/night.js';
import {cityPlaces,cityExtras} from '../src/geometry.js';

test('luoghi di polizia e spaventi esistono',()=>{
 const names=new Set([...cityPlaces,...cityExtras].map(q=>q.name));
 for(const s of [...CRIME_SCENES,...SCARES])assert.ok(names.has(s.place),s.place);
 assert.equal(activeScenes(id=>id==='chapter1').length,1);
 assert.equal(activeScenes(()=>false).length,0);
});
const walk=(speed,safeAt)=>{
 const trail=[];for(let z=0;z<=20;z+=.4)remember(trail,{x:0,z});
 const c=startChase(trail,{x:0,z:safeAt}),p={x:0,z:20};
 for(let i=0;i<3000&&c.state==='run';i++){p.z+=speed*.03;stepPursuit(c,p,.03);}
 return c.state;
};
test('chi scappa arriva dalla polizia, chi si ferma viene preso',()=>{
 assert.equal(walk(4.5,90),'safe');
 assert.equal(walk(0,90),'caught');
});
