import test from 'node:test';
import assert from 'node:assert/strict';
import {stationStand,cityStand} from '../src/geometry.js';
test('station square has a lateral pedestrian connection',()=>{
 for(let x=0;x<=24;x+=.5)assert.ok(stationStand(x,46),`blocked at ${x}`);
});
test('station cross street is connected to the city',()=>{
 for(let x=0;x<=26;x+=.5)assert.ok(cityStand(x,114),`blocked at ${x}`);
 assert.equal(cityStand(-40,114),false);
});
test('forecourt houses remain solid',()=>{
 assert.equal(stationStand(-15,58),false);
 assert.equal(stationStand(15,70),false);
});
