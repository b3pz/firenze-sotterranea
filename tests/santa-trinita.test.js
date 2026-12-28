import test from 'node:test';
import assert from 'node:assert/strict';
import {santaBridge,cityStand,cityPlaces,cityStreets,carView} from '../src/geometry.js';
test('only the Oltrarno detour is closed, chapter places stay open',()=>{
 assert.equal(cityStand(santaBridge.x,santaBridge.z),false);
 assert.equal(cityStreets.filter(r=>r.closed).length,4);
 for(const name of ['Via Cavour','Via Ghibellina','Borgo degli Albizi'])assert.equal(cityStreets.find(r=>r.name===name).closed,false,name);
 for(const name of ['Palazzo Vecchietti','Palazzo Pucci · finestra murata','Santa Maria Maggiore','Ospedale degli Innocenti','Ponte Vecchio','Piazza della Signoria'])
  assert.equal(cityPlaces.find(p=>p.name===name)?.closed,false,name);
});
test('vehicle views cover eight directions and wrap around',()=>{
 for(let i=0;i<8;i++)assert.equal(carView(i*Math.PI/4),i);
 assert.equal(carView(-Math.PI/4),7);
});
