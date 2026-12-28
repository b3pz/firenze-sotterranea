import {spawn,canStand,movePlayer,goalFor} from './world.js';
import {createRenderer} from './renderer.js';
import {artUrl} from './depth-art.js';
const $=s=>document.querySelector(s);
const canvas=$('#world'),overlay=$('#overlay'),action=$('#interact');
let player={...spawn},stage=0,notes=[],modal='',renderer=null,keys=new Set(),last=0,clock=0,stamina=1,joy={x:0,y:0},drag=null,noticeTimer;
const saveKey='firenze-sotterranea-zero-v1';
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({player,stage,notes}));}catch{}
}
function restore(){
 try{
  const s=JSON.parse(localStorage.getItem(saveKey));
  if(!s||!Number.isInteger(s.stage)||s.stage<0||s.stage>5||!canStand(s.player.x,s.player.z))return false;
  player={...spawn,...s.player};stage=s.stage;notes=Array.isArray(s.notes)?s.notes:[];return true;
 }catch{return false;}
}
const resumed=restore();
function note(s){if(!notes.includes(s))notes.push(s);save();}
function notify(s){
 const el=$('#notice');el.textContent=s;el.classList.add('show');
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),2600);
}
function close(){
 if(!renderer){textRoute();return;}
 modal='';overlay.hidden=true;overlay.replaceChildren();keys.clear();joy={x:0,y:0};drag=null;canvas.focus();
}
function show(type,title,html,buttons=[]){
 modal=type;keys.clear();joy={x:0,y:0};drag=null;
 overlay.hidden=false;
 overlay.innerHTML='<section class="dialog"><small>FIRENZE SOTTERRANEA</small><h2 id="dialogTitle"></h2><div class="content"></div><div class="buttons"></div></section>';
 overlay.querySelector('h2').textContent=title;
 overlay.querySelector('.content').innerHTML=html;
 const box=overlay.querySelector('.buttons');
 for(const [label,fn,primary] of buttons){
  const b=document.createElement('button');b.textContent=label;if(primary)b.className='primary';
  b.onclick=fn;box.append(b);
 }
 overlay.querySelector('button')?.focus();
}
const back=['Torna alla scena',close];
function intro(){
 show('intro','L’ultimo arrivo','<p>Firenze Santa Maria Novella, ore 09:47. Il treno si ferma. Tra i passi e gli annunci ti aspetta un incarico della Questura.</p><p>Sei Andrea Rinaldi, consulente investigativo. Tre persone sono scomparse. Lo storico Paolo Neri è l’ultima.</p><p><b>WASD</b> per camminare, <b>frecce</b> o trascina per guardarti attorno. <b>Spazio / E</b> per agire. <b>Shift</b> per correre.</p><p>Su touch usa il joystick e trascina sulla scena.</p>',[['Scendi dal treno',close,true]]);
}
function newspaper(){
 show('paper','Il giornale nella sala d’attesa','<p>Una copia del quotidiano di stamani è aperta sulla panca. In cronaca si parla della scomparsa dello storico Paolo Neri.</p><p>Un appunto a matita sul margine rimanda al fascicolo della Questura.</p>',[['Consulta il fascicolo',file,true],back]);
}
function file(){
 show('file','Il fascicolo di Neri','<p>Tre persone scomparse in nove giorni. Lo storico Paolo Neri stava confrontando gli inventari di un deposito documentale.</p><p><i>«Non sto più seguendo la mappa. Seguo solo quello che manca.»</i></p><p>Una fotografia nel fascicolo mostra il Diavolino all’angolo di Palazzo Vecchietti.</p>',[['Parla con Vanni',police,true],['Richiama Virgilio',guide],back]);
}
function police(){
 show('police','Collegamento · Vanni','<p>«Rinaldi, la collaborazione è registrata. Il telefono di Neri è stato repertato. Ci serve capire dove cercarlo. Mi comunichi ogni nuovo elemento.»</p>',[['Conferma l’incarico',()=>{
  stage=Math.max(stage,1);note('Vanni ha confermato l’incarico. Neri cercava documenti mancanti.');close();notify('Incarico confermato');
 },true],back]);
}
function guide(){
 const hints=[
 '«Legga il giornale nella sala d’attesa, sulla panca a destra.»',
 '«Attraversi l’atrio verso l’uscita. Il piazzale è davanti a lei.»',
 '«Sul palo c’è un foglio fissato con nastro. Guardi anche il retro.»',
 '«La fotografia ha due lati. La giri.»',
 '«Comunichi l’indirizzo a Vanni. Conserverà una copia della scoperta.»',
 '«Il collegamento è completo. Palazzo Vecchietti è il prossimo riferimento.»'
 ];
 show('guide','Virgilio · Auricolare','<p>'+hints[stage]+'</p><p>Virgilio è Davide Serra, storico consulente della squadra.</p>',[back]);
}
function photo(front=true){
 if(front){
  show('photo','Una fotografia stampata','<img class="photoProp" id="portrait" alt="Stampa di una strada di Firenze"><p>La stampa mostra l’angolo di un palazzo. Sul bordo compare un piccolo numero di catalogo.</p>',[['Gira la fotografia',()=>{stage=Math.max(stage,3);save();photo(false);},true],back]);
  $('#portrait').src=artUrl('foto-v2.jpg');
 }else{
  stage=Math.max(stage,4);note('Foto sul palo: sul retro, Palazzo Vecchietti, 2006. Numero di catalogo leggibile sul bordo.');
  show('photoBack','Il retro della fotografia','<p><b>Palazzo Vecchietti</b></p><p>Data manoscritta · 2006</p><p>Chi ha lasciato questa stampa sul piazzale? Conserva la foto e comunica l’indirizzo a Vanni.</p>',[['Comunica a Vanni',finish,true],back]);
 }
}
function finish(){
 stage=5;note('La fotografia è stata comunicata a Vanni. Prossimo riferimento: Palazzo Vecchietti.');
 show('end','Fine del Capitolo Zero','<p>Vanni conserva una copia della fotografia. L’indirizzo conduce a Palazzo Vecchietti.</p><p>«Ci vada con cautela, Rinaldi. Resti in collegamento.»</p><p>Il Diavolino attende nel capitolo successivo.</p>',[['Continua l’avventura',()=>{location.href='./real-3d.html';},true],['Riesamina la foto',()=>photo(true)],['Rigioca',restart]]);
}
function restart(){
 player={...spawn};stage=0;notes=[];stamina=1;save();intro();
}
function journal(){
 show('journal','Taccuino',notes.length?'<ul>'+notes.map(n=>'<li>'+n+'</li>').join('')+'</ul>':'<p>Non hai ancora annotato indizi.</p>',[back]);
}
function menu(){
 show('menu','Pausa','<p>I progressi vengono salvati su questo dispositivo.</p>',[['Riprendi',close,true],['Comandi',intro],['Ricomincia',()=>show('confirm','Ricominciare?','<p>Il progresso di questo capitolo verrà azzerato.</p>',[['Ricomincia',restart,true],['Annulla',menu]])]]);
}
function near(){
 if(stage===0&&Math.hypot(player.x-1.9,player.z-20)<2.35)return 'file';
 if(stage>=2&&Math.hypot(player.x-4,player.z-46)<2.5)return 'photo';
 return '';
}
function interact(){
 if(modal)return;
 const t=near();
 if(t==='file')newspaper();
 else if(t==='photo'){
  stage=Math.max(stage,2);save();
  if(stage===4||stage===5)photo(false);else photo(true);
 }else notify('Avvicinati all’oggetto indicato.');
}
$('#journalBtn').onclick=journal;$('#guideBtn').onclick=guide;$('#menuBtn').onclick=menu;action.onclick=interact;
canvas.tabIndex=0;
try{renderer=createRenderer(canvas);}catch(e){console.error(e);}
function textRoute(){
 if(stage===0)show('text','Percorso accessibile','<p>Santa Maria Novella, ore 09:47. La visuale 3D non è disponibile. Puoi seguire il capitolo in modalità testuale.</p>',[['Leggi il fascicolo',file,true]]);
 else if(stage===1)show('text','Attraversa l’atrio','<p>Le fasce del pavimento conducono al piazzale. Sul palo è fissata una fotografia.</p>',[['Raggiungi il piazzale',()=>{stage=2;save();photo(true);},true]]);
 else if(stage===2||stage===3)photo(true);
 else if(stage===4)photo(false);
 else finish();
}
if(!renderer){textRoute();$('#menuBtn').onclick=textRoute;
}else if(resumed&&stage===5)finish();else if(resumed&&stage===4)photo(false);else if(resumed&&stage===3)photo(true);else if(!resumed)intro();else close();
document.addEventListener('keydown',e=>{
 if(modal){
  const buttons=[...overlay.querySelectorAll('button:not(:disabled)')];
  if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)&&buttons.length){
   e.preventDefault();const i=buttons.indexOf(document.activeElement);
   const d=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
   buttons[(Math.max(0,i)+d+buttons.length)%buttons.length].focus();return;
  }
  if(e.key.toLowerCase()==='e'&&document.activeElement instanceof HTMLButtonElement&&!e.repeat){e.preventDefault();document.activeElement.click();return;}
  if(e.key==='Escape'&&!['intro','end'].includes(modal)){close();e.preventDefault();}return;}
 const k=e.key.toLowerCase();
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){keys.add(k);e.preventDefault();}
 if(k===' '||k==='e'){if(e.target instanceof HTMLButtonElement&&k===' ')return;e.preventDefault();if(!e.repeat)interact();}
 if(k==='j'||k==='tab'){e.preventDefault();journal();}
 if(k==='h'){e.preventDefault();guide();}
 if(k==='escape'){e.preventDefault();menu();}
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();joy={x:0,y:0};drag=null;save();});
canvas.addEventListener('pointerdown',e=>{
 if(modal)return;canvas.focus();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||modal)return;
 player.yaw+=(e.clientX-drag.x)*.004;player.pitch=Math.max(-1.25,Math.min(1.25,player.pitch-(e.clientY-drag.y)*.004));
 drag.x=e.clientX;drag.y=e.clientY;
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=null);
const stick=$('#stick');
function stickMove(e){
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(36,Math.hypot(x,y));
 joy={x:x/l,y:y/l};stick.querySelector('i').style.transform='translate('+joy.x*30+'px,'+joy.y*30+'px)';
}
stick.onpointerdown=e=>{if(modal)return;stick.setPointerCapture(e.pointerId);stickMove(e);};
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickMove(e);};
stick.onpointerup=stick.onpointercancel=()=>{joy={x:0,y:0};stick.querySelector('i').style.transform='';};
let saveTimer=0,wasExit=false,gateNotice=false;
function notifyOnce(){if(!gateNotice){notify("Prima leggi il giornale nella sala d’attesa e conferma l’incarico.");gateNotice=true;setTimeout(()=>gateNotice=false,3500);}}
function tick(ms){
 const dt=last?Math.min(.045,(ms-last)/1000):0;last=ms;clock+=dt;
 if(!modal&&renderer){
  const turn=(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0);
  const look=(keys.has('arrowup')?1:0)-(keys.has('arrowdown')?1:0);
  player.yaw+=turn*dt*1.7;player.pitch=Math.max(-1.25,Math.min(1.25,player.pitch+look*dt*1.3));
  let f=(keys.has('w')?1:0)-(keys.has('s')?1:0)-joy.y;
  let r=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joy.x;
  const mag=Math.hypot(f,r);if(mag>1){f/=mag;r/=mag;}
  const running=keys.has('shift')&&mag>.05&&stamina>.04;
  stamina=Math.max(0,Math.min(1,stamina+(running?-dt*.24:dt*.16)));
  const speed=(running?5:2.5)*dt;
  const next=movePlayer(player,(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)*speed,(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)*speed);
  if(stage===0&&next.z>35){next.z=Math.min(player.z,35);notifyOnce();}
  player=next;
  if(stage===1&&player.z>39){
   stage=2;note('Raggiunto il piazzale. Una fotografia è fissata a un palo.');
   notify('Sul piazzale c’è una fotografia.');
  }
  saveTimer+=dt;if(saveTimer>1){save();saveTimer=0;}
 }
 const zone=player.z<12?'Banchina':player.z<38?'Atrio':'Piazzale';
 $('#zone').textContent=zone+' · 09:47';
 const goal=goalFor(stage),dx=goal.x-player.x,dz=goal.z-player.z,dist=Math.hypot(dx,dz);
 $('#goal').textContent=goal.label;
 $('#distance').textContent=stage===5?'Completato':Math.round(dist)+' m';
 $('#arrow').style.transform='rotate('+((Math.atan2(dx,dz)-player.yaw)*180/Math.PI)+'deg)';
 const t=near();action.disabled=!t||!!modal;
 action.textContent=t==='file'?'Spazio · Leggi il giornale':t==='photo'?'Spazio · Esamina la foto':'Spazio · Interagisci';
 if(renderer)renderer.draw(player,clock);
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
