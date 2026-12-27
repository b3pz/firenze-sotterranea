import test from 'node:test';
import assert from 'node:assert/strict';
import {urbanPlazas,inPlaza,roadMode,cityStreets,cityPlaces,cityStand} from '../src/geometry.js';
test('piazzas have explicit boundaries and distinct street uses',()=>{
 const plaza=urbanPlazas.find(p=>p.name==='Piazza del Duomo');
 const d=cityPlaces.find(p=>p.name==='Duomo');
 assert.ok(inPlaza(d.x,d.z,plaza));
 assert.equal(inPlaza(d.x+100,d.z,plaza),false);
 assert.equal(roadMode(cityStreets.find(r=>r.name==='Via Calzaiuoli')),'pedestrian');
 assert.equal(roadMode(cityStreets.find(r=>r.name==='Via Cavour')),'traffic');
});
test('baptistery and cathedral leave an accessible square',()=>{
 const b=cityPlaces.find(p=>p.name==='Battistero di San Giovanni');
 assert.equal(cityStand(b.x,b.z),false);
 assert.ok(cityStand(b.x+11,b.z));
});
