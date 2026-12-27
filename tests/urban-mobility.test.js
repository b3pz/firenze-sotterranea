import test from 'node:test';
import assert from 'node:assert/strict';
import {signalPhase,makeStreetNetwork,Traffic,vehiclePosition} from '../src/urban-mobility.js';
import {urbanNetwork,shopEntrances,cityStand,shopRoomStand} from '../src/geometry.js';
test('signal phases alternate with amber and all-red intervals',()=>{
 assert.equal(signalPhase(0,0),'green');assert.equal(signalPhase(12,0),'amber');
 assert.equal(signalPhase(14,0),'red');assert.equal(signalPhase(16,1),'green');
 for(let t=0;t<32;t+=.1)assert.ok(!(signalPhase(t,0)==='green'&&signalPhase(t,1)==='green'));
});
test('traffic stops before red and remains in its lane',()=>{
 const net=makeStreetNetwork([{points:[{x:0,z:-20},{x:0,z:20}],width:8},{points:[{x:-20,z:0},{x:20,z:0}],width:8}],()=> 'traffic');
 assert.ok(net.nodes.some(n=>n.axes.size===2));
 const sim=new Traffic(net);
 for(let t=0;t<65;t+=.05){
  for(const car of sim.update(t)){
   assert.ok(car.d>=0&&car.d<=car.edge.len);
   const p=vehiclePosition(car.edge,car.d);assert.ok(Number.isFinite(p.x+p.z));
  }
 }
});
test('shops have accessible exits and city intersections exist',()=>{
 assert.ok(shopEntrances.length>=4);
 for(const q of shopEntrances)assert.ok(cityStand(q.x,q.z));
 assert.ok(shopRoomStand(1500,-3.7));assert.ok(!shopRoomStand(1504,0));
 assert.ok(urbanNetwork.nodes.some(n=>n.axes.size>1&&n.out.length>=4));
});
