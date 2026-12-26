import {scenes,available,nextScene,cycleSelection} from './scenes.js';
const $=s=>document.querySelector(s);
const dialog=$('#dialog'),frame=$('#frame'),bg=$('#background'),points=$('#points');
const key='firenze-illustrata-v2';
let scene=0,stage=0,selected=0,notes=[],timer,transition;
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved&&Number.isInteger(saved.scene)&&saved.scene>=0&&saved.scene<3&&Number.isInteger(saved.stage)&&saved.stage>=0&&saved.stage<=4){
  scene=saved.scene;stage=saved.stage;notes=Array.isArray(saved.notes)?saved.notes.filter(n=>typeof n==='string'):[];
 }
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({scene,stage,notes}));}catch{}}
function note(n){if(!notes.includes(n))notes.push(n);save();}
function message(s){$('#live').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#live').textContent='',2400);}
function close(){if(dialog.open)dialog.close();focusPoint(false);}
function show(title,paragraphs,buttons=[],image=null){
 $('#dialogContent').replaceChildren();
 const root=$('#dialogContent'),small=document.createElement('small'),h=document.createElement('h2');
 small.textContent='FIRENZE SOTTERRANEA';h.textContent=title;h.id='dialogTitle';root.append(small,h);
 if(image){const im=document.createElement('img');im.src='./public/scenes/'+image;im.alt='Fotografia stampata di una strada di Firenze';im.className='prop';root.append(im);}
 for(const p of paragraphs){const el=document.createElement('p');el.textContent=p;root.append(el);}
 const row=document.createElement('div');row.className='dialogButtons';root.append(row);
 for(const [label,fn,primary] of buttons){const b=document.createElement('button');b.textContent=label;if(primary)b.className='primary';b.onclick=fn;row.append(b);}
 if(!dialog.open)dialog.showModal();
 row.querySelector('button')?.focus();
}
const back=['Torna alla scena',close];
function objective(){
 if(stage===0)return 'Esamina il fascicolo sulla panca.';
 if(scene===0)return 'Attraversa l’atrio della stazione.';
 if(scene===1)return 'Raggiungi il piazzale attraverso l’uscita.';
 if(stage===1)return 'Esamina la fotografia fissata al palo.';
 if(stage===2)return 'Gira la fotografia per leggere il retro.';
 if(stage===3)return 'Comunica l’indirizzo a Vanni.';
 return 'Capitolo Zero completato.';
}
function list(){return available(scene,stage);}
function focusPoint(focus=true){
 const buttons=[...points.querySelectorAll('button')];
 selected=Math.max(0,Math.min(selected,buttons.length-1));
 buttons.forEach((b,i)=>{b.setAttribute('aria-current',String(i===selected));b.tabIndex=i===selected?0:-1;});
 if(focus)buttons[selected]?.focus();
}
function render(){
 const s=scenes[scene];$('#location').textContent=s.name;$('#objective').textContent=objective();
 bg.src='./public/scenes/'+s.image;bg.alt=s.name;
 points.replaceChildren();
 list().forEach((p,i)=>{
  const b=document.createElement('button');b.className='point';b.style.left=p.x+'%';b.style.top=p.y+'%';b.textContent=p.icon;b.setAttribute('aria-label',p.label);
  const tag=document.createElement('span');tag.className='tag';tag.textContent=p.label;b.append(tag);
  b.onfocus=()=>{selected=i;focusPoint(false);};
  b.onclick=()=>{selected=i;activate(p.id);};points.append(b);
 });
 focusPoint(false);save();
}
function travel(id){
 const next=nextScene(scene,id);if(next===scene)return;
 scene=next;selected=0;frame.classList.add('changing');render();
 clearTimeout(transition);transition=setTimeout(()=>frame.classList.remove('changing'),240);
}
function file(){
 show('Il fascicolo di Neri',['Firenze, ore 09:47. Tre persone sono scomparse in nove giorni. Lo storico Paolo Neri è l’ultima.','Nel fascicolo trovi una foto del Diavolino e un appunto di Neri. «Non sto più seguendo la mappa. Seguo solo quello che manca.»'],[['Parla con Vanni',police,true],['Chiedi a Virgilio',guide],back]);
}
function police(){
 show('Vanni · Collegamento',['«Rinaldi, la Questura ha registrato il suo incarico. Il telefono di Neri è stato repertato. Ci serve capire dove cercarlo. Mi comunichi ogni nuovo elemento.»'],[['Conferma l’incarico',()=>{stage=Math.max(stage,1);note('Vanni ha confermato l’incarico. Neri cercava documenti mancanti.');render();close();message('Incarico confermato');},true],back]);
}
function guide(){
 const hints=['Esamini il fascicolo sulla panca.','Attraversi l’atrio verso l’uscita.','Guardi la fotografia fissata al palo.','Giri la fotografia.','Comunichi l’indirizzo a Vanni.','Il prossimo riferimento è Palazzo Vecchietti.'];
 const index=stage===0?0:stage>=4?5:scene<2?1:stage===1?2:stage===2?3:4;
 show('Virgilio · Auricolare',[hints[index],'Davide Serra è lo storico consulente della squadra.'],[back]);
}
function photo(){
 if(stage>=3){photoBack();return;}
 stage=Math.max(stage,2);save();$('#objective').textContent=objective();
 show('La fotografia sul palo',['Una stampa è fissata al metallo con due pezzi di nastro. Sul davanti riconosci l’angolo di un palazzo.'],[['Gira la fotografia',()=>{stage=3;note('La stampa era fissata al palo del piazzale.');save();photoBack();},true],back],'foto-v2.jpg');
}
function photoBack(){
 if(stage===4){finish();return;}
 show('Il retro della fotografia',['A matita leggi Palazzo Vecchietti e la data 2006. Il numero sul bordo rimanda a un catalogo.'],[['Comunica a Vanni',finish,true],back]);
}
let completed=false;
function finish(){
 stage=4;completed=true;note('Foto sul palo: Palazzo Vecchietti, 2006. Indirizzo comunicato a Vanni.');
 show('Fine del Capitolo Zero',['«Ricevuto, Rinaldi. Palazzo Vecchietti. Resti in collegamento.»','Il prossimo indizio ti attende all’angolo del palazzo.'],[['Torna alla scena',close,true],['Rigioca',restart]]);
}
function activate(id){
 if(id==='file'){file();return;}
 if(id==='photo'){photo();return;}
 if(id==='clock'){show('L’orologio',['Le lancette segnano la stessa ora del tuo arrivo. Sotto il quadrante, il passaggio conduce all’uscita.'],[back]);return;}
 if(id==='atrio'&&stage<1){file();return;}
 travel(id);
}
function restart(){scene=0;stage=0;selected=0;notes=[];completed=false;render();close();intro();}
function intro(){show('L’ultimo arrivo',['Santa Maria Novella, ore 09:47. Sei Andrea Rinaldi, consulente investigativo. Tre persone sono scomparse. Lo storico Paolo Neri è l’ultima.','La Questura ti aspetta. Esamina il fascicolo sulla panca per iniziare.'],[['Scendi dal treno',close,true]]);}
$('#journal').onclick=()=>show('Taccuino',notes.length?notes:['Non hai ancora annotato indizi.'],[back]);
$('#guide').onclick=guide;
$('#menu').onclick=()=>show('Menu',['Il progresso viene salvato su questo dispositivo.'],[['Riprendi',close,true],['Comandi',()=>show('Comandi',['Clicca o tocca i punti sulla scena. Con le frecce selezioni un punto, con Spazio o E lo attivi. Usa Esc per chiudere le finestre.'],[back])],['Ricomincia',()=>show('Ricominciare?',['Il progresso verrà azzerato.'],[['Ricomincia',restart,true],['Annulla',close]])]]);
dialog.setAttribute('aria-labelledby','dialogTitle');
document.addEventListener('keydown',e=>{
 if(dialog.open){
  const buttons=[...dialog.querySelectorAll('button:not(:disabled)')];
  if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)&&buttons.length){
   e.preventDefault();
   const current=buttons.indexOf(document.activeElement);
   const delta=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
   buttons[cycleSelection(current<0?0:current,buttons.length,delta)].focus();
  }else if(e.key==='e'&&document.activeElement instanceof HTMLButtonElement&&!e.repeat){
   e.preventDefault();document.activeElement.click();
  }
  return;
 }
 if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
  e.preventDefault();const n=list().length;selected=cycleSelection(selected,n,['ArrowRight','ArrowDown'].includes(e.key)?1:-1);focusPoint();
 }else if(e.key.toLowerCase()==='e'||(e.key===' '&&!(document.activeElement instanceof HTMLButtonElement))){
  e.preventDefault();if(!e.repeat&&list()[selected])activate(list()[selected].id);
 }
});
dialog.addEventListener('close',()=>focusPoint(false));
render();
if(scene===0&&stage===0)intro();
