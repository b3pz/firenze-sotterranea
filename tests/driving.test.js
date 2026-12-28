import test from 'node:test';
import assert from 'node:assert/strict';
import {newCar,stepCar,broken} from '../src/driving.js';
import {gasStation,parkedSpots,onCarriage} from '../src/geometry.js';

const road=(x,z)=>Math.abs(x)<4;
const drive=(c,input,s,others)=>{let hits=0;for(let t=0;t<s;t+=.03)if(stepCar(c,input,.03,road,others))hits++;return hits;};
test('si accelera, si frena e la benzina cala',()=>{
 const c=newCar(0,0,0);drive(c,{gas:1,turn:0},4);
 assert.ok(c.speed>10&&c.z>20&&c.fuel<100);drive(c,{gas:-1,turn:0},.9);assert.ok(c.speed<.5);
});
test('contro il muro ci si fa male, e alla lunga l’auto si ferma',()=>{
 const c=newCar(0,0,Math.PI/2);
 for(let i=0;i<12;i++){c.x=0;c.yaw=Math.PI/2;c.speed=9;drive(c,{gas:1,turn:0},.7);}
 assert.ok(broken(c));c.speed=0;drive(c,{gas:1,turn:0},1);assert.equal(c.speed,0);
});
test('un’altra auto davanti è un incidente',()=>{
 const c=newCar(0,0,0);assert.ok(drive(c,{gas:1,turn:0},3,[{x:0,z:10}])>0);assert.ok(c.z<9);
});
test('benzinaio e auto in sosta stanno sulla strada',()=>{
 assert.ok(onCarriage(gasStation.x,gasStation.z));
 assert.ok(parkedSpots.length>=3);
 for(const q of parkedSpots)assert.ok(onCarriage(q.x,q.z,-.5),JSON.stringify(q));
});
