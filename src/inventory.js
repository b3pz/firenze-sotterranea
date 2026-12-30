// Zaino e voci dei dialoghi: logica senza DOM.
export function speaker(title,text){
 const q=[['orafo',/^Ugo,|La chiave del nonno/],['studentessa',/^Irene,/],['vigile',/vigile Bruni/],['turista',/^Claire,/],['anziano',/signor Ettore/],['fioraia',/fioraia di Via Cavour/],['banchiere',/ragionier Lapi/],['restauratrice',/^Marta,/],['guida',/^Piero,/],['campanaro',/^Il campanaro/],['libraio',/^Il libraio/],['suora',/^Suor Agnese/],['tassista',/^Dino,/],['archivista',/signora Pacini/]].find(([,re])=>re.test(title));
 if(q)return {id:'q-'+q[0],name:title.split(',')[0]};
 for(const [re,id,name] of [[/Vieri/,'vieri','Leone Vieri'],[/pensionato/,'q-pensionato','Un pensionato'],[/Paolo Neri/,'neri','Paolo Neri'],[/Vanni/,'vanni','Commissaria Vanni'],[/Virgilio/,'virgilio','Virgilio'],[/scheda 0614/,'lucia','Lucia Rinaldi'],[/sacrestano/,'inf0','Il sacrestano'],[/tipografo/,'inf1','Il tipografo'],[/orefice/,'inf2','L’orefice'],[/vicina di Santi/,'inf3','La vicina di Santi'],[/^La fioraia$/,'inf4','La fioraia'],[/bibliotecario/,'inf5','Il bibliotecario'],[/portinaia/,'inf6','La portinaia'],[/custode del chiostrino/,'inf7','La custode del chiostrino']])if(re.test(title))return {id,name};
 return /^«.*Virgilio|Virgilio[^«.]*:\s*«/.test(text)?{id:'virgilio',name:'Virgilio'}:null;
}
const SPECIAL={manovella:['La manovella','Di Marco Santi. Si monta sulla cassetta.'],lanterna:['Lanterna','Il corpo della lanterna, vuoto.'],olio:['Olio','Un’ampolla d’olio.'],vetro:['Vetro','Un vetro da rimettere al suo posto.']};
// Disegno (90, 91) di ogni oggetto raccolto.
export function iconFor(chapter,id){
 if(typeof id==='number')return chapter===9?'pianta':'frammento';
 return chapter===6&&id==='vetro'?'lente':id;
}
// Carte che diventano prove.
const EVIDENCE=[['treno-fascicolo','verbale','Il fascicolo Bellini'],['treno-nota','lettera','La nota di servizio'],['treno-telefono','lettera','Il messaggio di Vanni'],['treno-cartolina','foto','La cartolina di mia madre'],['report','lettera','La segnalazione di Lucia'],['photo-lucia','foto','La foto col cappotto'],['transfers','registro','Il registro dei trasferimenti'],['altered','verbale','Il verbale alterato']];
export function inventory(chapter,room,items,notes,has){
 const list=[];
 for(const id of room.inv){
  const known=items[chapter]?.items.find(i=>i[0]===id);
  const [name,info]=known?[known[3],'Raccolto in questo capitolo.']:SPECIAL[id]||[String(id),''];
  list.push({key:chapter+':'+id,icon:iconFor(chapter,id),name,info,color:known?.[4]||[.82,.66,.26]});
 }
 if(room.lantern)list.push({key:'lanterna-accesa',icon:'lanternaAccesa',name:'La lanterna accesa',info:'Corpo, olio e vetro: ora fa luce.',color:[.9,.7,.3]});
 if(room.torch)list.push({key:'torcia',icon:'torcia',name:'La torcia',info:'Di taglio mostra i bordi che l’occhio non vede.',color:[.9,.5,.2]});
 if(room.door||has('photo-lucia'))list.push({key:'sigillo',icon:'sigillo',name:'Il sigillo di Lucia',info:'Un disco di bronzo col giglio, cucito nel cappotto. Richiude le porte.',color:[.7,.5,.2]});
 for(const [id,icon,name] of EVIDENCE)if(has(id))list.push({key:id,icon,name,info:notes[id],color:[.7,.3,.2]});
 for(let n=1;n<=9;n++)if(has('foglio-'+n))list.push({key:'foglio-'+n,icon:'pergamena',name:'Foglio di Dante '+n,info:notes['foglio-'+n],color:[.90,.80,.55]});
 return list;
}
