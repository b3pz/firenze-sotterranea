import test from 'node:test';
import assert from 'node:assert/strict';
import {speaker,inventory} from '../src/inventory.js';
import {NOTES,PROPS,newRoomState} from '../src/chapters.js';

test('il ritratto segue chi parla',()=>{
 assert.equal(speaker('Leone Vieri','«…»').id,'vieri');
 assert.equal(speaker('Silenzio','Virgilio, sottovoce: «Il telo».').id,'virgilio');
 assert.equal(speaker('La grata','È chiusa.'),null);
});
test('lo zaino elenca oggetti del capitolo e fogli di Dante',()=>{
 const room=newRoomState();room.inv.push('vetro');
 const list=inventory(3,room,PROPS,NOTES,id=>id==='foglio-1');
 assert.deepEqual(list.map(i=>i.name),['Il vetro di uno specchio','Foglio di Dante 1']);
});
