import test from 'node:test';
import assert from 'node:assert/strict';
import {santaBridge,cityStand,streetAt,cityStreets,carView} from '../src/geometry.js';
test('Santa Trinita is a separate crossing with a walkable deck',()=>{
 const b=santaBridge;
 assert.equal(streetAt(b.x,b.z),'Ponte Santa Trinita');
 assert.ok(cityStreets.some(r=>r.name==='Ponte Santa Trinita'));
 for(let dx=-b.w/2;dx<=b.w/2;dx+=2)assert.ok(cityStand(b.x+dx,b.z),String(dx));
 assert.equal(cityStand(b.x,b.z+15),false);
});
test('vehicle views cover eight directions and wrap around',()=>{
 for(let i=0;i<8;i++)assert.equal(carView(i*Math.PI/4),i);
 assert.equal(carView(-Math.PI/4),7);
});
