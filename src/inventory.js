// Zaino e voci dei dialoghi: logica senza DOM.
export function speaker(title,text){
 for(const [re,id,name] of [[/Vieri/,'vieri','Leone Vieri'],[/Paolo Neri/,'neri','Paolo Neri'],[/Vanni/,'vanni','Commissaria Vanni'],[/Virgilio/,'virgilio','Virgilio']])if(re.test(title))return {id,name};
 return /^«.*Virgilio|Virgilio[^«.]*:\s*«/.test(text)?{id:'virgilio',name:'Virgilio'}:null;
}
const SPECIAL={manovella:['La manovella','Di Marco Santi. Si monta sulla cassetta.'],lanterna:['Lanterna','Il corpo della lanterna, vuoto.'],olio:['Olio','Un’ampolla d’olio.'],vetro:['Vetro','Un vetro da rimettere al suo posto.']};
export function inventory(chapter,room,items,notes,has){
 const list=[];
 for(const id of room.inv){
  const known=items[chapter]?.items.find(i=>i[0]===id);
  const [name,info]=known?[known[3],'Raccolto in questo capitolo.']:SPECIAL[id]||[String(id),''];
  list.push({key:chapter+':'+id,name,info,color:known?.[4]||[.82,.66,.26]});
 }
 for(let n=1;n<=9;n++)if(has('foglio-'+n))list.push({key:'foglio-'+n,name:'Foglio di Dante '+n,info:notes['foglio-'+n],color:[.90,.80,.55]});
 return list;
}
