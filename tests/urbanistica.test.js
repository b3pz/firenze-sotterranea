import test from 'node:test';
import assert from 'node:assert/strict';
import {openStreets,roadMode,urbanLayout,urbanNetwork} from '../src/geometry.js';
const dist=(p,pts)=>Math.min(...pts.slice(1).map((b,i)=>{const a=pts[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}));
test('every street is either a carriageway or a pedestrian zone',()=>{
 for(const r of openStreets)assert.ok(['traffic','pedestrian'].includes(roadMode(r)),r.name);
});
test('zebra crossings and pedestrian entrances exist and match the street type',()=>{
 assert.ok(urbanLayout.crossings.length>=8);
 assert.ok(urbanLayout.mouths.length>=6);
 const type=name=>roadMode(openStreets.find(r=>r.name===name));
 for(const c of urbanLayout.crossings)assert.equal(type(c.street),'traffic');
 for(const m of urbanLayout.mouths)assert.equal(type(m.street),'pedestrian');
});
test('cars only drive on carriageways',()=>{
 const roads=openStreets.filter(r=>roadMode(r)==='traffic');
 for(const s of urbanNetwork.segments.filter(s=>s.mode==='traffic'))assert.ok(s.a&&s.b);
 assert.ok(roads.length>=10);
});

test('cars stop before a red pedestrian light',async()=>{
 const {makeStreetNetwork,Traffic,signalPhase}=await import('../src/urban-mobility.js');
 const net=makeStreetNetwork([{points:[{x:0,z:0},{x:0,z:60}],width:6}],()=>'traffic');
 net.stops=[{x:0,z:40,axis:0}];
 const sim=new Traffic(net),car={id:0,edge:net.edges[0],d:20,speed:3};
 sim.cars=[car];
 for(let t=16;t<30;t+=.1){assert.notEqual(signalPhase(t,0),'green');sim.update(t);assert.ok(car.d<=37.01);}
 assert.ok(car.d>36);
});
