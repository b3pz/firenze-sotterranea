import {scenes,advance,initialState} from './story.js';
let state=initialState();
const scene=document.querySelector('#scene'),actions=document.querySelector('#actions'),notes=document.querySelector('#notes');
function render(){
  const current=scenes[state.scene];
  scene.textContent=current.text;
  actions.replaceChildren();
  notes.replaceChildren();
  for(const note of state.notes){const li=document.createElement('li');li.textContent=note;notes.append(li);}
  current.actions.forEach((action,index)=>{
    const button=document.createElement('button');
    button.textContent=action.label;
    button.onclick=()=>{state=advance(state,index);render();actions.querySelector('button')?.focus();};
    actions.append(button);
  });
  if(!current.actions.length){const button=document.createElement('button');button.textContent='Ricomincia';button.onclick=()=>{state=initialState();render();actions.querySelector('button')?.focus();};actions.append(button);}
}
render();
