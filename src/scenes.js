export const scenes = [
 {id:'banchina',name:'Banchina · 09:47',image:'banchina-v2.jpg',points:[
  {id:'file',x:87,y:79,icon:'◈',label:'Fascicolo sulla panca'},
  {id:'atrio',x:57,y:54,icon:'↗',label:'Entra nell’atrio'}]},
 {id:'atrio',name:'Atrio di Santa Maria Novella',image:'atrio-v2.jpg',points:[
  {id:'back',x:12,y:84,icon:'←',label:'Torna alla banchina'},
  {id:'clock',x:53,y:41,icon:'◉',label:'Osserva l’orologio'},
  {id:'piazzale',x:53,y:69,icon:'↗',label:'Esci sul piazzale'}]},
 {id:'piazzale',name:'Piazzale della Stazione',image:'piazzale-v2.jpg',points:[
  {id:'back',x:20,y:60,icon:'←',label:'Rientra nell’atrio'},
  {id:'photo',x:90,y:52,icon:'◈',label:'Fotografia sul palo'}]}
];
export function available(scene,stage){
 return scenes[scene].points.filter(p=>p.id!=='atrio'||stage>=1).filter(p=>p.id!=='piazzale'||stage>=1);
}
export function nextScene(scene,id){
 if(id==='atrio'&&scene===0)return 1;
 if(id==='piazzale'&&scene===1)return 2;
 if(id==='back'&&scene>0)return scene-1;
 return scene;
}
export function cycleSelection(index,count,delta){
 if(count<=0)return 0;
 return ((index+delta)%count+count)%count;
}
