import test from 'node:test';
import assert from 'node:assert/strict';
import {scenes,advance,initialState} from '../src/story.js';
test('all transitions point to existing scenes',()=>{
  for(const scene of Object.values(scenes)) for(const action of scene.actions) assert.ok(scenes[action.next]);
});
test('both contacts lead to the end and preserve notes',()=>{
  for(const contact of [0,1]){
    let state=initialState();
    for(const choice of [0,contact,0,0,0,0]) state=advance(state,choice);
    assert.equal(state.scene,'end');
    assert.ok(state.notes.length>=3);
  }
});
