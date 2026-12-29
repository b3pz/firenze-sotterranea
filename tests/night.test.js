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

import {gridPath,raiseWalls,stepHunt,walled,bearing} from '../src/night.js';
// un reticolo di vie larghe 6 ogni 24 metri
const grid=(x,z)=>x>=0&&x<=150&&z>=0&&z<=150&&(x%24<6||z%24<6);
test('labirinto: le vie si sbarrano ma una strada resta',()=>{
 const from={x:3,z:3},goal={x:99,z:99},h=raiseWalls(grid,from,goal);
 assert.ok(h.walls.length>=2);assert.ok(gridPath(grid,from,goal,h.walls));
 assert.ok(h.path.every(q=>!walled(h.walls,q.x,q.z)));
});
test('labirinto: chi resta fermo viene preso, chi arriva alla pattuglia è salvo',()=>{
 const c={x:3,z:3,path:[],safe:{x:99,z:3},walls:[],t:0,think:0,state:'run'},p={x:51,z:3};
 for(let i=0;i<400&&c.state==='run';i++)stepHunt(c,p,.1,grid);
 assert.equal(c.state,'caught');
 const d={...c,x:3,state:'run',path:[],t:0};assert.equal(stepHunt(d,{x:98,z:3},.1,grid),'safe');
 assert.equal(bearing({x:0,z:0,yaw:0},{x:0,z:5}),'davanti');assert.equal(bearing({x:0,z:0,yaw:0},{x:5,z:0}),'a destra');
});
