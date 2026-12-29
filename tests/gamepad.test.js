import test from 'node:test';
import assert from 'node:assert/strict';
import {joyLayout,joyPressed,joyActions,COMANDI} from '../src/gamepad.js';
const pad=(pressed=[],axes=[0,0])=>({buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i),value:0})),axes});
test('il controller PlayStation Classic usa la croce sugli assi e × per agire',()=>{
 const l=joyLayout('Sony Interactive Entertainment Controller (Vendor: 054c Product: 0cda)');
 assert.deepEqual([...joyActions(joyPressed(pad([2],[0,-1])),l)].sort(),['act','su']);
});
test('ogni comando ha un tasto in entrambe le disposizioni',()=>{
 for(const id of ['','054c 0cda'])for(const [k] of COMANDI)assert.ok(joyLayout(id)[k]?.length,k);
});
