import {bounds as actorBounds} from './actor-bounds.js';
import {COMANDI,joyLayout,joyPressed,joyActions} from './gamepad.js';
import {busStops,buildStation,Mesh,stationStand,cityPlaces,cityBlocks,streetFronts,streetAt,river,landmarkMesh,cityLifeMesh,cityStreets,cityWalkers,urbanPlazas,roadMode,safeSpawn,quota,cityStand,cityExtras,shopEntrances,stationShopEntrances,shopRoomStand,shopX,onCarriage,riverX,shadowCasters,gasStation,parkedSpots,trafficSpots,faces,bagnaVolto} from './geometry.js';
import {COURT,ARCHIVE,underground,dungeonStand,newPresence,stepPresence,dungeonDynamic} from './dungeon.js';
import {CASE,INQUIRY_NOTES,pendingStep,ready,RIDDLES,ENTRY_RIDDLES} from './inquiry.js';
import {speaker,inventory} from './inventory.js';
import {PEOPLE,personStep,questState,questPlace} from './quests.js';
import {newCar,broken,stepCar} from './driving.js';
import {activeScenes,SCARES,remember,raiseWalls,stepHunt,walled,bearing} from './night.js';
import {PORTRAITS,ICONS,UI_ART,INFORMANTS_ART,PEOPLE_ART,SCENES,PUZZLE_ART} from './ui-art.js';
import {NOTES,CHAPTERS,PROPS,newRoomState,chapterSpawn,chapterStand,chapterDynamic,chapterInteract,stepChase,ending,INTRO,chapterGoal,chapterHint} from './chapters.js';
import {openPuzzle} from './puzzle-ui.js';
import {creaVagone} from './treno.js';
const $=s=>document.querySelector(s), canvas=$('#view');
let motivo3d='';
canvas.addEventListener('webglcontextcreationerror',e=>{motivo3d=e.statusMessage||'';});
const gl=canvas.getContext('webgl',{antialias:true})||canvas.getContext('webgl');
// Se la scheda video si arrende durante la partita lo diciamo, invece di lasciare lo schermo fermo.
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();
 const d=document.createElement('div');d.id='persa';
 d.style.cssText='position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:#14110d;color:#f2e6d0;font:17px/1.5 system-ui;text-align:center';
 d.innerHTML='<p style="max-width:28em">La scheda video si è fermata. La partita salvata resta: ricarica la pagina. Se non riparte, chiudi del tutto il browser e riaprilo.</p><button style="font:inherit;padding:10px 24px">Ricarica</button>';
 d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d);});
// Memoria video: coi disegni a grandezza piena il gioco ne chiedeva 600 MB e faceva saltare la grafica.
// Nessun foglio sale sulla scheda con un lato oltre 2048 (le coordinate sono relative: non cambia altro).
if(gl){
 const carica=gl.texImage2D.bind(gl);
 gl.texImage2D=(...a)=>{
  const s=a.length===6?a[5]:null;
  if(s&&Math.max(s.width,s.height)>2048){
   let w=s.width,h=s.height;while(Math.max(w,h)>2048){w>>=1;h>>=1;}
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,w,h);
   a[5]=c;carica(...a);c.width=c.height=0;return;
  }
  carica(...a);
 };
}
const modal=$('#modal'),goal=$('#goal');
let visited=new Set(),caseNotes=new Set();
let stage=0,p={x:1,z:-9,yaw:0,pitch:0},keys=new Set(),drag=null,paused=true;
let night=false,insideShop=null;
// Sotterranei: dove eri in superficie, stato della presenza, carrello e faldone.
const newUnder=()=>({back:null,presence:newPresence(),cart:0,taken:false});
let under=newUnder(),lastBeat=0,room=newRoomState();
let audio=null,master=null,trainGain=null,soundOn=true,lastChime=0;
function startAudio(){
 if(!soundOn)return;
 try{
  if(!audio){
   audio=new AudioContext();master=audio.createGain();master.gain.value=.19;master.connect(audio.destination);
   let size=audio.sampleRate*3,buffer=audio.createBuffer(1,size,audio.sampleRate),d=buffer.getChannelData(0),last=0;
   for(let i=0;i<size;i++){last=(last+.025*(Math.random()*2-1))/1.025;d[i]=last*3;}
   let noise=audio.createBufferSource();noise.buffer=buffer;noise.loop=true;
   let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;
   trainGain=audio.createGain();trainGain.gain.value=.12;
   noise.connect(filter);filter.connect(trainGain);trainGain.connect(master);noise.start();
   let hum=audio.createOscillator(),gain=audio.createGain();hum.type='sine';hum.frequency.value=55;gain.gain.value=.025;
   hum.connect(gain);gain.connect(master);hum.start();
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function chime(){
 if(!audio||!soundOn||audio.state!=='running')return;
 let now=audio.currentTime;
 for(const [i,f] of [660,880,740].entries()){
  let osc=audio.createOscillator(),gain=audio.createGain(),t=now+i*.24;
  osc.type='sine';osc.frequency.value=f;gain.gain.setValueAtTime(.001,t);
  gain.gain.exponentialRampToValueAtTime(.045,t+.025);gain.gain.exponentialRampToValueAtTime(.001,t+.48);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+.5);
 }
}
$('#sound').onclick=()=>{
 soundOn=!soundOn;$('#sound').title=soundOn?'Audio attivo':'Audio disattivato';$('#sound').classList.toggle('off',!soundOn);
 $('#sound').setAttribute('aria-pressed',String(soundOn));
 if(soundOn)startAudio();if(master)master.gain.value=soundOn?.19:0;
};
document.addEventListener('pointerdown',startAudio,{passive:true});
document.addEventListener('keydown',startAudio,{once:true});
document.addEventListener('visibilitychange',()=>{
 if(!audio)return;
 if(document.hidden)audio.suspend().catch(()=>{});else if(soundOn)audio.resume().catch(()=>{});
});

// Atmosfera: ora del giorno legata ai capitoli, dissolvenze, passi, campane e Arno.
let nightChoice=null,riverGain=null,walked=0,lastStep=null,lastBell=-20000,guideFrom=null;
const layer=(id,css,after=canvas)=>{const el=document.createElement('div');el.id=id;el.style.cssText=css;after.after(el);return el;};
const full='position:fixed;inset:0;pointer-events:none;';
const tint=layer('tint',full+'mix-blend-mode:multiply;transition:background 2s');
const fade=layer('fade',full+'background:#0b0a0a;opacity:0',tint);
const dayPhase=()=>{const n=stage<3?5:nextChapter();return n<=2?'mattina':n<=4?'pomeriggio':n<=6?'tramonto':n<=9?'notte':'alba';};
function noiseBurst(freq,type,gain,dur,delay=0){
 const t=audio.currentTime+delay,n=Math.ceil(audio.sampleRate*dur),buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=buf;f.type=type;f.frequency.value=freq;g.gain.value=gain;src.connect(f);f.connect(g);g.connect(master);src.start(t);
}
// Tre rintocchi, più forti quanto più si è vicini alla cupola.
function bells(volume){
 for(let k=0;k<3;k++)for(const [f,a] of [[196,1],[392,.6],[466,.35],[784,.18]]){
  const t=audio.currentTime+k*1.35,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09*a*volume,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+2.4);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+2.5);
 }
}
// Musica e rumori, generati dal browser: un bordone scuro che cambia con il luogo, il battito quando
// qualcosa insegue, e rumori radi sottoterra e di notte.
let score=null,nextNote=0,nextNoise=0,nextHeart=0,mood='';
const inDanger=()=>!!chase||(underground(p.x)&&(room.escape==='run'||['warning','hunt','passing'].includes(under.presence.phase)));
function tone(f,dur,gain,type='sine',attack=.02,delay=0,slide=0){
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);
}
function music(t){
 if(!score){
  const out=audio.createGain(),f=audio.createBiquadFilter();out.gain.value=0;f.type='lowpass';f.frequency.value=420;f.connect(out);out.connect(master);
  const voices=[0,1,2].map(i=>{const o=audio.createOscillator(),g=audio.createGain();o.type=i?'sawtooth':'triangle';o.frequency.value=55*(i+1);g.gain.value=i?.16:.5;
   const lfo=audio.createOscillator(),depth=audio.createGain();lfo.frequency.value=.05+i*.037;depth.gain.value=i?.09:.2;lfo.connect(depth);depth.connect(g.gain);
   o.connect(g);g.connect(f);o.start();lfo.start();return o;});
  score={out,f,voices};
 }
 const now=audio.currentTime,danger=inDanger(),next=danger?'fuga':underground(p.x)?'sotto':night?'notte':'giorno';
 if(next!==mood){
  mood=next;
  const [chord,level,cut]={giorno:[[110,164.8,220],.05,500],notte:[[73.4,110,155.6],.16,430],sotto:[[55,82.4,87.3],.22,340],fuga:[[61.7,87.3,92.5],.34,900]}[next];
  score.voices.forEach((o,i)=>o.frequency.setTargetAtTime(chord[i],now,1.2));
  score.out.gain.setTargetAtTime(level,now,danger?.3:2);score.f.frequency.setTargetAtTime(cut,now,1.5);
 }
 if(danger&&t>nextHeart){nextHeart=t+620;tone(62,.16,.5);tone(52,.2,.38,'sine',.02,.19);}
 if(t>nextNote){
  nextNote=t+5000+Math.random()*7000;
  if(mood!=='giorno'&&!danger){const scale=[220,233.1,261.6,311.1,329.6,415.3];tone(scale[Math.random()*scale.length|0],3.6,.05,'sine',.9);}
 }
 if(t>nextNoise){
  nextNoise=t+7000+Math.random()*11000;
  if(mood==='sotto'){const k=Math.random()*4|0;
   if(k===0){tone(1500,.09,.07,'sine',.005,0,620);tone(1200,.09,.04,'sine',.005,.32,500);} // goccia
   else if(k===1)tone(95,1.8,.11,'sawtooth',.5,0,61); // ferro che si assesta
   else if(k===2){noiseBurst(700,'bandpass',.5,1.1);noiseBurst(520,'bandpass',.35,1.4,1.5);} // respiro
   else for(let i=0;i<3;i++)noiseBurst(300,'lowpass',1.3,.12,i*.55); // passi dietro
  }else if(mood==='notte'){
   if(Math.random()<.5){tone(392,.7,.045,'triangle',.2,0,370);tone(370,1,.035,'triangle',.3,.8,330);} // richiamo lontano
   else noiseBurst(900,'highpass',.12,1.6); // vento
  }
 }
}
function atmosphere(t){
 const below=underground(p.x),phase=dayPhase();
 night=nightChoice??phase==='notte';
 tint.style.background=below||night||insideShop?'transparent':phase==='tramonto'?'#ffb877':phase==='alba'?'#ffd9c4':phase==='pomeriggio'?'#fff0d4':'transparent';
 // Un salto di posizione (scale, botteghe, autobus) passa da una dissolvenza.
 const moved=lastStep?Math.hypot(p.x-lastStep.x,p.z-lastStep.z):0;lastStep={x:p.x,z:p.z};
 if(moved>6){
  fade.style.transition='none';fade.style.opacity='1';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{fade.style.transition='opacity .8s';fade.style.opacity='0';}));
 }
 guide(moved);
 if(!audio||!soundOn||audio.state!=='running')return;
 music(t);
 if(!driving&&!paused&&moved<6&&(walked+=moved)>.85){
  walked=0;
  if(below||insideShop){noiseBurst(520,'lowpass',.9,.09);noiseBurst(420,'lowpass',.3,.09,.13);}
  else if(p.z>=130&&onCarriage(p.x,p.z))noiseBurst(850,'lowpass',.55,.07);
  else noiseBurst(1700,'bandpass',.8,.05);
 }
 if(!riverGain){
  const n=audio.sampleRate*2,buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=audio.createBufferSource(),f=audio.createBiquadFilter();src.buffer=buf;src.loop=true;f.type='bandpass';f.frequency.value=480;f.Q.value=.6;
  riverGain=audio.createGain();riverGain.gain.value=0;src.connect(f);f.connect(riverGain);riverGain.connect(master);src.start();
 }
 const bank=Math.abs(p.x-riverX(p.z))-river.width/2,water=below||p.z<106?0:Math.max(0,1-Math.max(0,bank)/28);
 riverGain.gain.setTargetAtTime(water*.3*(.8+.2*Math.sin(t/700)),audio.currentTime,.4);
 const duomo=cityPlaces.find(q=>q.name==='Duomo'),far=Math.hypot(p.x-duomo.x,p.z-duomo.z);
 if(!paused&&!below&&far<110&&t-lastBell>40000){lastBell=t;bells(1-far/140);}
}
// Guida ai comandi, solo la prima volta: sparisce camminando o toccandola.
let guideBox=null;
function guide(moved){
 let seen=false;try{seen=!!localStorage.getItem('sesta-guida');}catch{}
 const done=()=>{guideBox?.remove();guideBox=null;guideFrom=-1;try{localStorage.setItem('sesta-guida','1');}catch{}};
 if(guideBox)guideBox.style.display=paused?'none':'';
 if(guideFrom===-1||seen)return;
 if(paused)return;
 if(!guideBox){
  const touch=matchMedia('(pointer:coarse)').matches;
  guideBox=layer('guide','position:fixed;left:50%;top:max(8px,10%);transform:translateX(-50%);width:min(64vw,360px);max-height:64dvh;overflow:auto;background:#25211eee;border:1px solid #917858;border-radius:12px;padding:14px 18px;font-size:14px;line-height:1.55;white-space:pre-line;z-index:3;cursor:pointer',fade);
  guideBox.textContent=(touch?'Muoviti con la levetta a sinistra (fino in fondo corri)\nTrascina il dito per guardarti intorno\nIl tasto con la mano serve per agire':'Muoviti con W A S D (Maiusc per correre)\nGuarda con le frecce o trascinando il mouse\nSpazio per agire · I zaino · M mappa · Esc menu')+'\nPer le distanze lunghe c’è l’autobus, alle paline\nApri la mappa e tocca un punto: la linea ti ci porta\n\nTocca qui per chiudere';
  guideBox.onclick=done;guideFrom=0;setTimeout(()=>{if(guideBox)done();},45000);
 }
 if(moved<6&&(guideFrom+=moved)>14)done();
}

// Illustrazione a tutta larghezza per il prossimo dialogo.
let nextScene=null;
const scene=id=>{nextScene=id;};
function illustrate(id){
 $('#scene')?.remove();$('#modal article').classList.toggle('illustrated',!!id);
 if(!id)return;
 const img=document.createElement('img');img.id='scene';img.src=SCENES[id];img.alt='';
 // un ricordo non è una fotografia: si vede sfocato e sbiadito
 if(id==='pro-ricordo')img.style.cssText='filter:blur(2.5px) sepia(.45) brightness(1.08);-webkit-mask-image:radial-gradient(ellipse at center,#000 45%,transparent 76%);mask-image:radial-gradient(ellipse at center,#000 45%,transparent 76%)';
 $('#title').before(img);
}
// Da computer: un clic sulla scena aggancia il mouse per guardarsi intorno, Esc lo libera.
const finePointer=matchMedia('(pointer:fine)');
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement!==canvas||paused||mapOpen)return;
 p.yaw+=e.movementX*.0025;p.pitch=Math.max(-1.35,Math.min(1.35,p.pitch-e.movementY*.0025));
});
canvas.addEventListener('click',()=>{if(finePointer.matches&&!paused&&!mapOpen&&!document.pointerLockElement)canvas.requestPointerLock?.()?.catch?.(()=>{});});
function dialog(t,b,label,fn){
 if(document.pointerLockElement)document.exitPointerLock();
 paused=true;keys.clear();document.querySelector('#caseChoices')?.remove();
 $('#modal small').textContent=underground(p.x)?'CAPITOLO '+romanHere():stage<3?'CAPITOLO ZERO':caseNotes.has('chapter9')?'EPILOGO':'CAPITOLO '+roman(nextChapter());
 const over=/^Fine del capitolo (\S+)$/.exec(t);if(over)$('#modal small').textContent='CAPITOLO '+over[1];
 $('#title').textContent=t;$('#body').textContent=b;
 portrait(speaker(t,b));
 illustrate(nextScene);nextScene=null;
 $('#next').textContent=label;$('#next').onclick=()=>{modal.hidden=true;paused=false;fn?.();};
 modal.hidden=false;$('#next').focus({preventScroll:true});$('#modal article').scrollTop=0;modal.scrollTop=0;
}
if(typeof UI2026!=='undefined')for(const [sel,n] of [['#mapBtn',0],['#notes',1],['#bag',2],['#act',3],['#sound',4],['#menu summary',5],['#hint',7]]){
 const el=$(sel);if(!el)continue;el.classList.add('art');el.style.backgroundImage='url('+UI2026.btn[n]+')';
}
$('#notes').title='Missioni';$('#notes').setAttribute('aria-label','Missioni');
for(const k of ['balloon','plate','panel','slot'])document.documentElement.style.setProperty('--'+k,'url('+UI_ART[k]+')');
// Chi parla: ritratto e nuvoletta; senza disegno resta l'iniziale.
function portrait(who){
 const card=$('#modal article'),face=$('#face');
 card.classList.remove('bagopen');card.classList.toggle('talk',!!who);face.hidden=!who;face.textContent='';
 if(!who)return;
 const art=PORTRAITS[who.id],pic=document.createElement(art?'img':'i');
 if(art){pic.src=art;pic.alt=who.name;}else pic.textContent=who.name[0];
 const tag=document.createElement('span');tag.textContent=who.name;face.append(pic,tag);
}
function backpack(){
 if(treno)return;
 if(paused)return;
 const list=inventory(chapterHere(),room,PROPS,NOTES,id=>caseNotes.has(id));
 say('Zaino','Tocca un oggetto per guardarlo.','Chiudi');
 const grid=document.createElement('div');grid.id='caseChoices';grid.className='bag';$('#modal article').classList.add('bagopen');
 for(const item of list){
  const b=document.createElement('button'),i=document.createElement('img');b.type='button';
  i.src=ICONS[item.icon]||ICONS.taccuino;i.alt='';
  b.append(i,item.name);b.onclick=()=>{$('#body').textContent=item.name+'. '+item.info;};grid.appendChild(b);
 }
 for(const [ok,icon,name,info] of [[true,'telefono','Telefono','In cuffia c’è Virgilio.'],[stage>0,'giornale','Il giornale','Tre persone scomparse in nove giorni.'],[hasTickets(),'biglietti','Biglietti del bus','Valgono su tutta la linea.'],[hasCar(),'chiaveauto','Chiave dell’auto','Le auto parcheggiate col lampeggio.']]){
  if(!ok||typeof UI2026==='undefined')continue;
  const b=document.createElement('button'),i=document.createElement('img');b.type='button';i.src=UI2026.item[icon];i.alt='';
  b.append(i,name);b.onclick=()=>{$('#body').textContent=name+'. '+info;};grid.appendChild(b);
 }
 $('#next').before(grid);
}
// The plaque can be examined independently of the order of the city tour.
function inspectSavonarola(){
 if(!caseNotes.has('rogo-plaque')){
  caseNotes.add('rogo-plaque');
  dialog('La targa nella pietra','Il disco sul selciato ricorda l’esecuzione di Girolamo Savonarola e dei suoi due confratelli, il 23 maggio 1498. Hai annotato la data sul taccuino.','Confronta la data',inspectSavonarola);
  return;
 }
 if(caseNotes.has('rogo-date')){
  dialog('Taccuino aggiornato','Il confronto è già stato annotato. La data corretta è il 23 maggio 1498.','Continua');return;
 }
 dialog('Confronta gli indizi','Il fascicolo contiene tre date candidate. Quale coincide con la targa che hai appena letto?','Chiudi');
 const box=document.createElement('div');box.id='caseChoices';
 for(const date of ['23 maggio 1497','23 maggio 1498','23 maggio 1499']){
  const button=document.createElement('button');button.textContent=date;
  button.style.margin='4px';
  button.onclick=()=>{
   if(date==='23 maggio 1498'){
    caseNotes.add('rogo-date');visited.add('Rogo di Savonarola');
    dialog('Indizio confermato','La data coincide con quella sulla targa. Il confronto è stato registrato nel taccuino.','Continua');
   }else{
    $('#body').textContent='La data non coincide con la targa. Rileggila e riprova.';
   }
  };
  box.append(button);
 }
 $('#body').after(box);box.querySelector('button').focus();
}
function choices(list,extra){
 const box=document.createElement('div');box.id='caseChoices';if(extra)box.append(extra);
 for(const [label,fn] of list){
  const bt=document.createElement('button');bt.textContent=label;bt.style.margin='4px';
  bt.onclick=()=>fn(box);box.append(bt);
 }
 $('#body').after(box);box.querySelector('button')?.focus();
}
const say=(t,b,label='Continua',fn)=>dialog(t,b,label,fn);
const devilCorner=()=>{const q=cityPlaces[0];return {x:q.x+q.w/2+.3,z:q.z-q.d/2+.85};};
// Finché il capitolo I è da aprire, la freccia porta al punto preciso: prima sotto il diavolo, poi tra le due croci.
function vecchiettiSpot(){
 if(stage!==3||caseNotes.has('chapter1')||caseNotes.has('chapter2'))return null;
 const [a,b]=marks();
 return caseNotes.has('devil-match')?{x:(a.x+b.x)/2,z:(a.z+b.z)/2,nome:'Croci di gesso'}:{x:a.x,z:a.z,nome:'Diavolino'};
}
// Due segni a terra davanti alla vetrina: solo dal secondo il riflesso combacia.
let markCache=null;
function marks(){
 if(markCache)return markCache;
 const c=devilCorner();
 return markCache=[[2.2,.4],[2.2,3.2]].map(([dx,dz])=>safeSpawn(c.x+dx,c.z+dz)||{x:c.x+dx,z:c.z+dz});
}
const onMark=()=>caseNotes.has('devil-match')&&!caseNotes.has('chapter1')?marks().findIndex(m=>Math.hypot(m.x-p.x,m.z-p.z)<1.1):-1;
// La vetrina dipinta (200). Dal segno sbagliato la scala nel vetro si vede due volte,
// sfalsata; da quello giusto le due immagini diventano una.
function reflection(i){
 const cv=document.createElement('canvas');cv.width=cv.height=512;cv.style.cssText='width:100%;max-width:280px;height:auto;margin:0 auto 10px';
 const c=cv.getContext('2d'),img=new Image();
 img.onload=()=>{
  c.drawImage(img,0,0,512,512);
  if(i===1)return;
  c.save();c.beginPath();c.arc(262,258,186,0,7);c.clip();c.globalAlpha=.5;c.drawImage(img,46,-30,512,512);c.restore();
 };
 img.src=PUZZLE_ART.vetrina;
 return cv;
}
function lookInWindow(i){
 say('La vetrina',i===1?'Da qui le due scale nel vetro diventano una sola: il riflesso combacia. Accanto a te la pietra si apre su gradini che scendono.':'Nel vetro vedi una scala che alle tue spalle non c’è, ma la vedi doppia. Da questa croce non combacia: fai due passi e mettiti sopra l’altra, poi guarda di nuovo.',i===1?'Resto qui':'Continua');
 choices(i===1?[['Scendi nella corte',()=>{modal.hidden=true;paused=false;enterCourt();}]]:[],reflection(i));
}
function goUnder(spawn,title,text,label){
 if(!under.back)under.back={x:p.x,z:p.z,yaw:p.yaw};
 keys.clear();p={x:spawn.x,z:spawn.z,yaw:spawn.yaw,pitch:0};
 say(title,text,label);
}
function surface(){
 const b=under.back||devilCorner();p={x:b.x,z:b.z,yaw:b.yaw||0,pitch:0};under.back=null;
}
function enterCourt(){
 under.presence=newPresence();
 goUnder(COURT.spawn,'Capitolo I · Ira','La scala finisce in una corte che nessuna pianta riporta. Al centro c’è un telo bianco. Da qualche parte, lontano, qualcosa batte sulla pietra.','Guarda intorno');
}
// Che cosa si può fare sottoterra dal punto in cui si è: serve all'invito a schermo e al tasto azione.
function underSpot(){
 const d=q=>Math.hypot(p.x-q.x,p.z-q.z);
 if(p.x<1650){
  const s=under.presence;
  if(d(COURT.door)<3)return{id:'porta',label:s.phase==='done'?'Apri la porta':'Guarda la porta'};
  if(d(COURT.scene)<2.6&&s.phase==='idle')return{id:'fascicolo',label:'Leggi il fascicolo'};
  return null;
 }
 if(p.x>1750)return null;
 const i=ARCHIVE.registers.findIndex(q=>d(q)<2.3);
 if(i>=0)return{id:'registro',i,label:'Leggi il registro '+(i+1)};
 const cart={x:ARCHIVE.x+1.38,z:ARCHIVE.cartStops[under.cart]};
 if(d(ARCHIVE.gap)<2.4&&under.cart===ARCHIVE.correctStop&&!under.taken)return{id:'faldone',label:'Sali e prendi il faldone'};
 if(d(cart)<2.2&&!under.taken)return{id:'carrello',label:'Sposta il carrello'};
 if(d(ARCHIVE.exit)<2.2)return{id:'scala',label:'Risali la scala'};
 if(d(ARCHIVE.gap)<2.4)return{id:'vuoto',label:'Guarda il vuoto'};
 return null;
}
function courtInteract(){
 const s=under.presence,near=(q,r)=>Math.hypot(p.x-q.x,p.z-q.z)<r,qui=underSpot();
 if(qui?.id==='porta'){
  if(s.phase!=='done'){say('La porta','È chiusa dall’interno della parete. Prima capisci che cosa è successo qui.');return;}
  enterArchive();return;
 }
 if(near(COURT.scene,2.6)){
  if(s.phase==='done'){say('Giulia Bellini','Hai già comunicato tutto a Vanni. La porta in fondo è aperta.');return;}
  if(s.phase!=='idle')return;
  say('Il fascicolo sulla sedia','Sotto il telo c’è Giulia Bellini, archivista. Sulla sedia, un fascicolo: «Deposito 2006, movimentazione non autorizzata». In margine qualcuno ha scritto il nome di Lucia Rinaldi: tua madre. Gli zoccoli si avvicinano. Raggiungi la nicchia illuminata, a destra, e resta lì. Hai il tempo di arrivarci camminando: correre fa rumore e li chiama.','Muoviti',()=>{s.phase='warning';s.t=0;caseNotes.add('bellini');caseNotes.add('foglio-1');});
  return;
 }
}
function enterArchive(){
 goUnder(ARCHIVE.spawn,'Capitolo II · Limbo','Un corridoio di scaffali, luce bianca che va e viene. Tre registri sui leggii, un carrello. I numeri dei faldoni saltano.','Cerca');
}
const registers=[
 'Inventario 2005, ricopiato a macchina. Voci: 03, 04, 05, 07, 08. Nessuna nota sul salto.',
 'Verbale dopo l’incendio, 2006. «Faldoni dal 05 al 08 integri.» Nel totale però ne conta uno in meno.',
 'Registro di versamento, novembre 2006. 05, contratti. 06, segnalazione L. Rinaldi: trasferimento. 07, ricevute. La riga del 06 è cerchiata a matita.'];
function archiveInteract(){
 const qui=underSpot();if(!qui)return;
 if(qui.id==='registro'){
  caseNotes.add('register-'+qui.i);
  const letti=[0,1,2].filter(n=>caseNotes.has('register-'+n)).length;
  say('Registro '+(qui.i+1)+' di 3',registers[qui.i]+(letti<3?' (Ne hai letti '+letti+' su 3.)':' Confronto: nel primo il 06 non c’è, nel secondo dal 05 all’08 manca un faldone, nel terzo il 06 esiste. Qualcuno lo ha tolto dalle carte: cerca sullo scaffale di destra il vuoto tra 05 e 07 e spingici sotto il carrello.'));return;
 }
 if(qui.id==='faldone'){
  if(!caseNotes.has('register-2')){say('Faldone 06','Salito sul carrello vedi un faldone rosso, ma non sai che cosa dovrebbe contenere. Controlla prima i registri.');return;}
  under.taken=true;caseNotes.add('neri-page');
  say('La pagina di Neri','Dentro il 06 c’è una pagina scritta a mano: «Il sei esiste. Lo hanno tolto dalle mappe, non dagli scaffali. Se mi prendono, cercate dove la Berta guarda: Santa Maria Maggiore. P. Neri». Con la pagina c’è un foglio antico: «Cancellano le stanze dalle carte, perché nessuno scenda a richiuderle».','Metti tutto nel taccuino',()=>(caseNotes.add('foglio-2'),()=>say('Collegamento · Vanni','«Ricevuto, Rinaldi. Neri è passato di lì ed era vivo. Torni su: la aspetto in Piazza della Repubblica, a due passi da Santa Maria Maggiore.»','Vai alla scala')));
  return;
 }
 if(qui.id==='carrello'){
  say('Carrello','È pesante, corre solo lungo il corridoio. Salendoci sopra arrivi al terzo ripiano.','Lascialo');
  const list=[];
  if(under.cart<ARCHIVE.cartStops.length-1)list.push(['Spingi in avanti',()=>{under.cart++;modal.hidden=true;paused=false;}]);
  if(under.cart>0)list.push(['Tira indietro',()=>{under.cart--;modal.hidden=true;paused=false;}]);
  choices(list);return;
 }
 if(qui.id==='scala'){
  if(!under.taken){say('La scala','Risalire adesso significa lasciare qui quello che Neri voleva far trovare.');return;}
  caseNotes.add('chapter2');surface();under=newUnder();save();
  say('Fine del capitolo II','Sei di nuovo in strada. La pagina di Neri porta a Santa Maria Maggiore: prima passa da Vanni, lì vicino in Piazza della Repubblica.');return;
 }
 say('Uno spazio vuoto','Tra il faldone 05 e il 07 c’è un vuoto, troppo in alto per vedere che cosa c’è in fondo. Sotto ci vorrebbe il carrello.');
}
// Perché si va avanti: la traccia che chiude ogni capitolo.
const LEADS={
 3:'Dove stava la donna, a terra resta uno scontrino di copisteria del 2006.',
 6:'Nella sera ricostruita si vede un verbale con due date. Virgilio: «Strano. Per me l’incendio era il 14 novembre».',
 4:'Sotto l’ultima copia c’è un’etichetta di consegna: «Originali in camera di custodia, Ponte Vecchio».',
 5:'Nella cassa c’è un biglietto di Santi: «Per rifare quella sera, scendere dove bruciarono il frate». Vanni: «Il suo tesserino è tutto quello che abbiamo di lui, Rinaldi».',
 7:'Sulla copia B c’è un timbro di deposito. Virgilio: «È del chiostro della Santissima Annunziata. L’originale della denuncia potrebbe essere lì».',
 8:'Il telefono vibra: numero sconosciuto. «Hai trovato quello che ti ha lasciato. Ho Neri. Colonna della Giustizia. Porta il disco». Vanni: «Scenda, ma non consegni niente. Mi serve solo la posizione».'
};
// Ordine della storia: il primo capitolo non ancora chiuso.
const roman=n=>['','I','II','III','IV','V','VI','VII','VIII','IX'][n]||'IX';
function nextChapter(){for(let n=1;n<=9;n++)if(!caseNotes.has('chapter'+n))return n;return 10;}
const known=id=>caseNotes.has(id);
const placeOf=name=>cityPlaces.find(q=>q.name===name)||cityExtras.find(q=>q.name===name);
// Dopo il capitolo II: il passo d'indagine aperto in città, se c'è.
const openStep=()=>stage===3&&caseNotes.has('chapter2')&&!underground(p.x)&&!insideShop?pendingStep(nextChapter(),known):null;
let roomChapter=0,rooms={};
// Dove sta in piedi chi ti aspetta: il primo posto libero accanto al luogo.
const spots={};
function spotFor(s){
 if(s.who===undefined)return null;
 if(!spots[s.id]){
  const q=placeOf(s.place);
  const at=[[-q.w/2-1.5,0],[q.w/2+1.5,0],[0,-q.d/2-1.5],[0,q.d/2+1.5]].map(([a,b])=>safeSpawn(q.x+a,q.z+b)).find(Boolean);
  if(at){const c=raggiungibile(at.x,at.z);at.x=c.x;at.z=c.z;}
  spots[s.id]={x:at.x,z:at.z,w:0,d:0,name:s.place,heading:Math.atan2(at.x-q.x,at.z-q.z)};
 }
 return spots[s.id];
}
// dove andare per il passo aperto, e quanto vicino bisogna arrivare
const stepTarget=s=>spotFor(s)||placeOf(s.place);
const atStep=s=>s&&cityDistance(stepTarget(s))<(s.who===undefined?4:3.2);
const chapterHere=()=>p.x<1650?1:p.x<1750?2:Math.round((p.x-1800)/100)+3;
const romanHere=()=>roman(chapterHere());
const entryName=n=>CHAPTERS[n]?.entry||CHAPTERS[n-1]?.entry;
// «a Santa Maria Maggiore», ma «al rogo», «sul ponte», «alla colonna».
const atPlace=name=>({'Ponte Vecchio':'sul Ponte Vecchio','Rogo di Savonarola':'al disco del rogo di Savonarola, in Piazza della Signoria','Santissima Annunziata':'alla Santissima Annunziata','Colonna della Giustizia':'alla Colonna della Giustizia'})[name]||'a '+name;
// Dal capitolo III la meta non si dà: si ricava dall'indizio. La freccia si riaccende dal menu o chiedendo aiuto.
let guided=false,shown=new Set(),helped={};
try{guided=localStorage.getItem('sesta-freccia')==='1';shown=new Set(JSON.parse(localStorage.getItem('sesta-svelate'))||[]);}catch{}
function goalKey(n){const s=pendingStep(n,known);return s?s.id:entryName(n);}
function riddleFor(n){const s=pendingStep(n,known);return s?RIDDLES[s.id]:ENTRY_RIDDLES[entryName(n)];}
function hiddenGoal(){
 const n=nextChapter();
 return !guided&&stage===3&&caseNotes.has('chapter2')&&n<=9&&!shown.has(goalKey(n))&&!!riddleFor(n);
}
// Tre aiuti, uno alla volta: l'indizio, la direzione, e solo alla fine il nome con la freccia.
function askHelp(){
 const n=nextChapter(),k=goalKey(n),level=helped[k]=(helped[k]||0)+1,q=cityTarget();
 if(level===1)return '«'+riddleFor(n)+'» Se non le basta, mi richiami.';
 if(level===2){
  const nord=p.x-q.x,est=q.z-p.z,a=Math.round(Math.atan2(est,nord)/(Math.PI/4)),via=['nord','nord-est','est','sud-est','sud','sud-ovest','ovest','nord-ovest'][(a+8)%8];
  return 'Vada verso '+via+', sono circa '+Math.round(Math.hypot(nord,est)/10)*10+' metri in linea d’aria. «'+riddleFor(n)+'» Se mi richiama, le segno il posto sulla mappa.';
 }
 shown.add(k);routeKey='';try{localStorage.setItem('sesta-svelate',JSON.stringify([...shown]));}catch{}
 return 'Va bene: è '+atPlace(q.name)+'. Gliela segno sulla mappa.';
}
function toggleArrow(){
 guided=!guided;routeKey='';try{localStorage.setItem('sesta-freccia',guided?'1':'0');}catch{}
 $('#arrowBtn').textContent=guided?'Freccia guida: sì':'Freccia guida: no';
}
function whereNow(n){
 const s=pendingStep(n,known);
 if(!guided&&n>=3&&riddleFor(n))return '«'+riddleFor(n)+'»';
 if(s)return '«Prossima tappa: '+s.place+'. '+(s.who===undefined?'La richiamo quando è lì.':'La aspetta '+(/^Commissaria/.test(s.title)?'la ':'')+(s.title[0].toLowerCase()+s.title.slice(1))+'.')+(n<4?' Segua la linea oro.':'')+'»';
 return '«Adesso si scende. La scala è '+atPlace(entryName(n))+'.'+(n<4?' Segua la linea oro e si fermi lì davanti.':'')+'»';
}
const nearFace=()=>underground(p.x)||insideShop?null:Object.keys(faces).find(k=>Math.hypot(p.x-faces[k].x,p.z-faces[k].z)<2.6)||null;
// I due volti aiutano quando ci si blocca: uno dice dove andare, l'altro che cosa manca.
function faceHelp(who){
 const n=nextChapter(),started=caseNotes.has('chapter2');
 if(who==='importuno'){
  caseNotes.add('volto-importuno');save();
  say('L’Importuno','Un profilo graffiato nella pietra. A Firenze si racconta che sia di Michelangelo. '+(n>9?'«Ormai la strada la sa.»':started?whereNow(n):'«Guarda dove guarda lui, poi torna a '+cityTarget().name+'.»'));return;
 }
 const read=()=>{
  const s=started&&n<=9?pendingStep(n,known):null;
  say('Il volto di Dante',n>9?'Il profilo nel selciato ti guarda, e stavolta non ha niente da chiederti.':!started?'Bagnato, il profilo si vede bene. «Il poeta torna utile più avanti», dice Virgilio.':'«Capitolo '+CHAPTERS[n].roman+', '+CHAPTERS[n].title+'. '+(s?'Le manca ancora questo: '+s.title+'.':'In superficie ha tutto: la risposta è di sotto.')+'»');
 };
 if(caseNotes.has('volto-dante')){read();return;}
 G.ask('Una faccia in terra','Nel selciato davanti alla casa di Dante c’è un profilo inciso. Così asciutto si vede appena.',[['Versaci un po’ d’acqua',()=>{caseNotes.add('volto-dante');bagnaVolto(true);save();read();}]],'Lascia stare');
}
function atEntrance(){
 const n=nextChapter();if(n<3||n>9||stage!==3||underground(p.x)||insideShop)return null;
 const q=cityPlaces.find(q=>q.name===entryName(n));
 return q&&cityDistance(q)<(q.kind==='marker'?4:3.5)?{n,q}:null;
}
function save(){
 if(/[?&](zona|vista)=/.test(location.search))return;
 try{localStorage.setItem('firenze-sotterranea',JSON.stringify({notes:[...caseNotes],visited:[...visited],
  pos:under.back||{x:p.x,z:p.z,yaw:p.yaw},stage,roomChapter,room,rooms,
  here:underground(p.x)?{x:p.x,z:p.z,yaw:p.yaw}:null,under:{back:under.back,cart:under.cart,taken:under.taken}}));}catch{}
}
// Si riprende esattamente da dove si era: anche a metà prologo o dentro una stanza.
function resume(kept){
 trenoVia();
 caseNotes=new Set(kept.notes);visited=new Set(kept.visited);stage=kept.stage??3;
 p={x:kept.pos.x,z:kept.pos.z,yaw:kept.pos.yaw||0,pitch:0};
 rooms=kept.rooms||{};roomChapter=kept.roomChapter||0;room={...newRoomState(),...kept.room};
 if(room.escape==='run')room.escape='idle';
 under=newUnder();
 if(kept.here){
  Object.assign(under,kept.under);p={...kept.here,pitch:0};
  if(p.x<1650){if(caseNotes.has('chapter1'))under.presence.phase='done';else p={x:COURT.spawn.x,z:COURT.spawn.z,yaw:COURT.spawn.yaw,pitch:0};}
 }
 modal.hidden=true;paused=false;
}
let savedAt=0;
function autosave(t){if(t-savedAt<2000||titleEl||(!stage&&!caseNotes.size))return;savedAt=t;save();}
addEventListener('pagehide',()=>{if(!titleEl&&(stage||caseNotes.size))save();});
function loadSave(){try{return JSON.parse(localStorage.getItem('firenze-sotterranea'));}catch{return null;}}
// Una stanza già chiusa, ricostruita risolta: serve a tornare per i fogli lasciati indietro.
function solvedRoom(n){
 const r=newRoomState();Object.assign(r,{solved:true,inv:PROPS[n].items.map(i=>i[0]),crank:true,lantern:true,torch:true,panel:true,escape:n===6?'safe':'idle',pageTaken:caseNotes.has('foglio-'+n)});
 if(n===3)r.mirrors.forEach((m,i)=>{m.glass=true;m.turn=[2,0,1,1][i];});
 return r;
}
// Le scale dei capitoli già chiusi che si trovano qui davanti.
function doneHere(){
 if(stage!==3||underground(p.x)||insideShop)return [];
 return [3,4,5,6,7,8,9].filter(n=>{if(!caseNotes.has('chapter'+n))return false;const q=cityPlaces.find(q=>q.name===entryName(n));return q&&cityDistance(q)<(q.kind==='marker'?4:3.5);});
}
const backTo=list=>list.map(n=>['Torna al capitolo '+roman(n),()=>enterChapter(n)]);
function enterChapter(n){
 const c=CHAPTERS[n];
 // risalendo e tornando giù la stanza resta come l'avevi lasciata
 if(roomChapter!==n){
  if(roomChapter)rooms[roomChapter]=room;
  room=rooms[n]||(caseNotes.has('chapter'+n)?solvedRoom(n):newRoomState());roomChapter=n;
 }
 if(room.escape==='run')room.escape='idle';
 if(caseNotes.has('chapter'+n)&&!room.solved)room=solvedRoom(n);
 goUnder(chapterSpawn(n),'Capitolo '+c.roman+' · '+c.name,INTRO[n],'Entra');
}
let toastBox=null,toastTimer=0;
const G={
 toast(text){
  if(!toastBox)toastBox=layer('toast','position:fixed;left:50%;top:max(72px,14%);transform:translateX(-50%);max-width:min(80vw,340px);background:#25211eee;border:1px solid #c9a24f;border-radius:10px;padding:8px 14px;font-size:14px;text-align:center;z-index:3;pointer-events:none',fade);
  toastBox.textContent=text;toastBox.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastBox.hidden=true,2200);
 },
 puzzle(cfg){
  keys.clear();paused=true;
  openPuzzle($('#puzzle'),cfg,()=>{paused=false;});
 },
 pos:()=>p,has:id=>caseNotes.has(id),note:id=>{caseNotes.add(id);},chime:()=>chime(),say,scene,
 ask(title,text,list,close='Chiudi'){
  say(title,text,close);
  choices(list.map(([label,fn])=>[label,box=>{box.remove();modal.hidden=true;paused=false;fn();}]));
 },
 finish(){
  const n=chapterHere();
  if(caseNotes.has('chapter'+n)){surface();save();say('In strada','Sei di nuovo in città.','In cammino');return;}
  caseNotes.add('chapter'+n);
  surface();save();
  say('Fine del capitolo '+roman(n),(LEADS[n]||'')+' Virgilio, in cuffia: '+whereNow(n+1),'In cammino');
 },
 end(kind,missing){
  const e=ending(kind,id=>caseNotes.has(id),missing);caseNotes.add('chapter9');surface();save();
  const last=()=>{
   say('Fine','La Sesta Stanza. Hai chiuso il caso. Puoi restare in città, tornare nelle stanze a cercare i fogli, o ricominciare.','Resto in città');
   choices([['Ricomincia da capo',()=>{modal.hidden=true;paused=false;restart();}]]);
  };
  const show=i=>{const [title,text]=e.pages[i];scene(['porta','arresto','lucia'][i]);say(title,text,'Continua',i+1<e.pages.length?()=>show(i+1):last);};
  show(0);
 }
};
function restart(){
 try{localStorage.removeItem('firenze-sotterranea');localStorage.removeItem('sesta-guida-mappa');pins=[];track='main';hailed.clear();localStorage.removeItem('sesta-auto');driving=null;showCockpit(false);cars=[newCar(parkedSpots[2].x,parkedSpots[2].z,parkedSpots[2].yaw,'mia-0')];}catch{}
 bagSeen.clear();visited.clear();caseNotes.clear();shown.clear();helped={};try{localStorage.removeItem('sesta-svelate');}catch{}under=newUnder();room=newRoomState();rooms={};roomChapter=0;stage=0;p={x:1,z:-9,yaw:0,pitch:0};intro();
}
function notebook(){
 if(treno)return;
 if(paused)return;
 const done=[1,2,3,4,5,6,7,8,9].filter(n=>caseNotes.has('chapter'+n)).length;
 const side=activeQuests().map(q=>'• '+q.title+': '+questPlace(q,known));
 say('Missioni','ADESSO\n'+$('#goal').textContent+(route.length>1?' · '+Math.round(routeLength())+' m':'')+'\n\nFAVORI\n'+(side.join('\n')||'Nessuno in sospeso.')+'\n\nCapitoli risolti: '+done+' di 9','Chiudi');
 choices([['Rileggi gli indizi',box=>{
  box.remove();const list=[...caseNotes].map(k=>NOTES[k]||INQUIRY_NOTES[k]).filter(Boolean).map(t=>'• '+t);
  $('#title').textContent='Indizi';$('#body').textContent=list.length?list.join('\n'):'Ancora nessuno.';
 }]]);
}
// La fuga del capitolo VI: fiato, presenza alle spalle, ripari.
function chaseTick(dt){
 const veil=$('#presence'),warn=$('#presenceText');
 if(chapterHere()!==6||room.escape!=='run'){veil.style.opacity=0;warn.textContent='';return;}
 if(!paused&&!mapOpen){
  const running=keys.has('shift')&&room.stamina>0;
  room.stamina=Math.max(0,Math.min(1,room.stamina+dt*(running?-.3:.16)));
  stepChase(room,p.x,p.z,dt,running);
 }
 const gap=Math.max(0,p.z-room.threat),closeness=Math.max(0,1-gap/10);
 veil.style.background='radial-gradient(circle,transparent 35%,#2a0303 100%)';veil.style.opacity=.2+closeness*.7;
 warn.textContent='Presenza a '+Math.ceil(gap)+' m · fiato '+Math.round(room.stamina*100)+'% · aspetta nei cerchi verdi che passino';
 const now=performance.now();
 if(!paused&&now-lastBeat>800-closeness*500){lastBeat=now;beat(.12+closeness*.3);}
 if(room.escape==='caught'){
  const c=CHAPTERS[6],passed=PROPS[6].shelters.filter(([,z])=>z<p.z),[sx,sz]=passed.at(-1)||[0,-1];
  p={x:c.x+sx,z:sz,yaw:0,pitch:0};Object.assign(room,{escape:'run',threat:sz-5,stamina:1,t:0});
  gameOver('ombra','Le ombre ti raggiungono','Correre in linea retta non basta: sono più veloci. Riparti dall’ultimo riparo, le prove sono ancora nel taccuino.');
 }else if(room.escape==='safe'){
  veil.style.opacity=0;warn.textContent='';
  say('La luce verde','Le voci si spengono alle tue spalle. La porta è aperta.','Riprendi fiato');
 }
}
// Presenza, zoccoli e segnali a schermo.
function beat(strength){
 if(!audio||!soundOn||audio.state!=='running')return;
 const now=audio.currentTime;
 for(const at of [0,.14]){
  const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(130,now+at);
  o.frequency.exponentialRampToValueAtTime(45,now+at+.1);g.gain.setValueAtTime(strength,now+at);
  g.gain.exponentialRampToValueAtTime(.001,now+at+.13);o.connect(g);g.connect(master);o.start(now+at);o.stop(now+at+.15);
 }
}
function underTick(dt,t){
 const veil=$('#presence'),warn=$('#presenceText'),s=under.presence;
 if(!underground(p.x)||insideShop){veil.style.opacity=0;warn.textContent='';return;}
 if(p.x>1750){chaseTick(dt);return;}
 if(p.x>1650){
  // luce al neon che va e viene
  veil.style.background='#000';veil.style.opacity=Math.sin(t/90)>.97||Math.sin(t/1370)>.985?.45:0;warn.textContent='';return;
 }
 const sheltered=Math.hypot(p.x-COURT.shelter.x,p.z-COURT.shelter.z)<COURT.shelter.r;
 if(!paused&&!mapOpen)stepPresence(s,dt,sheltered,keys.has('shift'));
 const active=['warning','hunt','passing'].includes(s.phase),closeness=s.phase==='warning'?.15:1-s.distance/30;
 veil.style.background='radial-gradient(circle,transparent 35%,#2a0303 100%)';
 veil.style.opacity=active?Math.min(1,.25+closeness):0;
 // il terreno trema quando gli zoccoli sono vicini
 const quake=active&&!paused&&s.phase!=='warning'&&s.distance<12?(12-s.distance)*.45:0;
 canvas.style.transform=quake?'translate('+((Math.random()-.5)*quake).toFixed(1)+'px,'+((Math.random()-.5)*quake).toFixed(1)+'px) scale(1.03)':'';
 warn.textContent=!active?'':s.phase==='passing'?'Resta fermo nel riparo…':(sheltered?'Sei al riparo · ':'Raggiungi la nicchia illuminata · ')+'zoccoli a '+Math.ceil(s.phase==='warning'?30:s.distance)+' m';
 if(active&&!paused&&t-lastBeat>900-closeness*600){lastBeat=t;beat(.12+closeness*.35);}
 if(s.phase==='caught'){
  under.presence=newPresence();p={x:COURT.spawn.x,z:COURT.spawn.z,yaw:0,pitch:0};
  gameOver('cavallo','Il cavallo nero','Gli zoccoli ti passano addosso. Riapri gli occhi ai piedi della scala: torna al fascicolo, poi entra nella nicchia illuminata e non uscire finché non è passato.');
 }else if(s.phase==='done'&&!caseNotes.has('chapter1')){
  caseNotes.add('chapter1');visited.add('Palazzo Vecchietti');save();
  say('Silenzio','Gli zoccoli si allontanano. In fondo alla corte una porta si è aperta. Torni accanto al telo. Giulia Bellini ha ancora al polso l’orologio: cammina.','Chiama Vanni',()=>say('Vanni','«Giulia Bellini… Mi aveva cercata giovedì, e l’ho richiamata troppo tardi. Non tocchi niente, Rinaldi: la squadra sta cercando un accesso dall’alto. Santi e Neri possono essere ancora vivi. Vada avanti solo se se la sente.»','Continua',()=>say('Virgilio · Auricolare','«Quel telo l’ha steso un uomo. Il cavallo no. C’è una vecchia storia che non ho mai preso sul serio: la Confraternita della Soglia, che vuole aprire ai demoni, e i Custodi del Giglio, fondati da Dante per fermarla. Accanto al fascicolo c’era un foglio: lo tenga.»','Alla porta')));
 }
}
function inspectVecchietti(){
 const c=devilCorner(),lontano=Math.hypot(p.x-c.x,p.z-c.z);
 if(lontano>5){
  dialog('Palazzo Vecchietti','La figura di bronzo è su un altro angolo del palazzo, a '+Math.round(lontano)+' metri. Segui la freccia gialla.','Continua');return;
 }
 if(caseNotes.has('devil-match')){
  if(caseNotes.has('chapter1')){
   say('La vetrina','La scala nel riflesso è ancora lì.','Resto in strada');
   if(!caseNotes.has('chapter2'))choices([['Scendi di nuovo',()=>{modal.hidden=true;paused=false;enterArchive();under.back=devilCorner();}]]);
   return;
  }
  say('Il riflesso','Nella vetrina accanto al Diavolino si vede una scala. Sul marciapiede ci sono due croci di gesso: mettiti sopra una finché compare «Guarda nella vetrina». Se non combacia, prova sull’altra.');return;
 }
 caseNotes.add('devil-observed');caseNotes.add('devil-match');save();
 dialog('Il Diavolino','All’angolo, sopra la tua testa, c’è il diavolo di bronzo. Non guarda la strada: guarda in basso, dentro la vetrina accanto. Nel vetro, per un istante, vedi una scala che alle tue spalle non c’è. Sul marciapiede ci sono due croci di gesso'+(caseNotes.has('pro-gesso')?', uguali a quella nella borsa di Giulia.':'.'),'Cerca le croci');
}
// Prologo: si è seduti sul treno, le proprie cose sul tavolino, il cappotto di fronte.
// Il viaggio dura il suo tempo, anche mentre si legge; alla fermata restano pochi secondi.
const PRO=typeof PROLOGO_ART!=='undefined'?PROLOGO_ART:{};
for(const k of ['firenze','ricordo','borsa','foto'])if(PRO[k])SCENES['pro-'+k]=PRO[k];
const CARTE=[
 ['fascicolo','Il fascicolo','Bellini Giulia, 34 anni, archivista all’Archivio di Stato. Scomparsa da quattro giorni. Stava ricostruendo l’incendio che nel 2006 distrusse un deposito di documenti.'],
 ['nota','La nota di servizio','«L’ispettore Rinaldi è aggregato alla Questura di Firenze. Gli sarà affiancato un consulente esterno, il professor Virgilio Sarti.»'],
 ['telefono','Il messaggio','Commissaria Vanni, ore 14:12: «Prima di sparire la Bellini è venuta in Questura. Ha chiesto di lei, per nome. Venga.»'],
 ['cartolina','La cartolina','Firenze dai colli, gli angoli consumati. Dietro, la grafia di sua madre: «Non tornare per me. Torna solo se qualcuno ha bisogno.»'],
 ['cappotto','Il cappotto','']];
const lette=new Set();
const VIAGGIO=80,ANNUNCIO=54,SOSTA=20;
let treno=null,vagoneGL=null;
function train(){
 trenoVia();
 const ui=document.createElement('div');ui.id='trenoUI';
 ui.innerHTML='<style>#trenoUI{position:fixed;inset:0;z-index:3;pointer-events:none;font-family:inherit}#trenoUI button{pointer-events:auto;font:inherit;color:#f6e7c8;background:#241d17e6;border:1px solid #c9a86a;border-radius:10px;box-shadow:0 3px 14px #0009}'+
  '.tr-cosa{position:absolute;transform:translate(-50%,-130%);padding:7px 11px;font-size:14px;white-space:nowrap}.tr-cosa::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:12px;background:#c9a86a}'+
  '#trAvviso{position:absolute;left:50%;top:74px;transform:translateX(-50%);width:min(92vw,520px);text-align:center;background:#10233ae8;color:#fff;border-radius:10px;padding:10px 14px;font-size:15px;line-height:1.35}#trAvviso[hidden]{display:none}'+
  '#trComandi{position:absolute;right:14px;bottom:18px;display:flex;flex-direction:column;gap:10px;align-items:flex-end}#trComandi button{padding:12px 18px;font-size:16px}#trComandi button[hidden]{display:none}'+
  'body.in-treno aside,body.in-treno #bar,body.in-treno #radarWrap,body.in-treno #act,body.in-treno #prompt,body.in-treno #ret{display:none!important}body.in-treno.seduto #touch{display:none!important}body.in-treno #tint{display:none}body.in-treno #caseChoices button{display:block;width:100%;margin:0 0 8px!important}body.in-treno #next{width:100%}</style>'+
  '<div id="trAvviso" role="status" hidden></div><div id="trCose"></div><div id="trComandi"><button type="button" id="trScendi" hidden>Scendi dal treno</button><button type="button" id="trPosa">Alzati</button></div>';
 document.body.append(ui);document.body.classList.add('in-treno','seduto');
 treno={t:0,sosta:SOSTA,presi:new Set(),in_piedi:false,annunci:0,prima:performance.now(),ritorno:{yaw:p.yaw,pitch:p.pitch},bottoni:{}};
 p.yaw=0;p.pitch=-.46;
 for(const [k,nome] of CARTE){
  const bt=document.createElement('button');bt.type='button';bt.className='tr-cosa';bt.textContent=nome;bt.hidden=true;bt.onclick=()=>guarda(k);
  ui.querySelector('#trCose').append(bt);treno.bottoni[k]=bt;
 }
 ui.querySelector('#trPosa').onclick=()=>{treno.in_piedi=!treno.in_piedi;treno.x=0;treno.z=-.2;p.pitch=treno.in_piedi?-.2:-.46;p.yaw=0;document.body.classList.toggle('seduto',!treno.in_piedi);};
 ui.querySelector('#trScendi').onclick=()=>scendi(false);
 dialog('Sul treno per Firenze','Sei Andrea Rinaldi, ispettore della Questura di Roma. A Firenze sei nato. L’hai lasciata a quindici anni, quando è morta tua madre: adesso ne hai trenta. Le tue carte sono sul tavolino, il cappotto sul sedile di fronte. Trascina per guardarti intorno, tocca un cartellino per guardare e metti via: a Firenze il treno non aspetta.','Guarda le tue cose',()=>{treno.partito=true;treno.prima=performance.now();});
}
function trenoVia(){$('#trenoUI')?.remove();document.body.classList.remove('in-treno','seduto');try{speechSynthesis.cancel();}catch{}treno=null;}
const trenoFermo=()=>!!treno&&treno.t>=VIAGGIO;
function avviso(testo,voce){
 const box=$('#trAvviso');if(!box)return;box.textContent=testo;box.hidden=!testo;
 if(voce&&soundOn){chime();try{const u=new SpeechSynthesisUtterance(voce);u.lang='it-IT';u.rate=.95;speechSynthesis.speak(u);}catch{}}
}
function prendi(k){
 if(!treno||treno.presi.has(k))return;
 treno.presi.add(k);lette.add(k);treno.bottoni[k].hidden=true;
 // tutto raccolto: non c'è motivo di far aspettare
 if(treno.presi.size===CARTE.length&&treno.t<ANNUNCIO-3)treno.t=ANNUNCIO-3;
}
function guarda(k){
 if(!treno||paused||treno.presi.has(k))return;
 // col treno fermo non c'è tempo di leggere: si afferra e basta
 if(trenoFermo()){prendi(k);return;}
 const [,nome,testo]=CARTE.find(c=>c[0]===k);
 if(k==='cappotto'){
  scene('pro-ricordo');
  dialog('Un ricordo','La cucina, la luce della sera. Lei cuce con il tuo cappotto sulle ginocchia, senza alzare gli occhi: «Ti sta grande. Ci crescerai dentro.» Il resto della frase non te lo ricordi.','Prendi il cappotto',()=>prendi(k));
  return;
 }
 dialog(nome,testo,'Mettilo via',()=>prendi(k));
 choices([['Lascialo sul tavolino',box=>{box.remove();modal.hidden=true;paused=false;}]]);
 const big=document.createElement('img');big.src=PRO[k]||'';big.alt='';big.id='scene';big.style.cssText='display:block;margin:0 auto 10px;max-height:200px';$('#title').before(big);
}
const vicinoPorta=()=>treno?.in_piedi&&Math.abs(treno.z)>vagoneGL.fine-1.7;
function scendi(diCorsa){
 if(!treno)return;
 const presi=new Set(treno.presi),ritorno=treno.ritorno;
 const persi=CARTE.filter(([k])=>k!=='cappotto'&&!presi.has(k));
 // il cappotto si prende comunque: non si scende senza
 for(const k of presi)if(k!=='cappotto')caseNotes.add('treno-'+k);
 trenoVia();p.yaw=ritorno.yaw;p.pitch=ritorno.pitch;modal.hidden=true;paused=false;document.querySelector('#caseChoices')?.remove();
 arrive((diCorsa?'Le porte stanno per chiudersi: afferri il cappotto e salti giù. ':'')+(persi.length?'Il treno si porta via quello che hai lasciato sul tavolino: '+persi.map(c=>c[1].toLowerCase()).join(', ')+'. ':''));
}
function arrive(prima){
 scene('pro-firenze');
 dialog('Santa Maria Novella, 18:47',(prima||'')+'La cupola è arancione, come in un ricordo che non sapevi di avere. La commissaria Vanni ti aspetta sul piazzale. Nell’atrio, su una panca, c’è il giornale della sera.','Vai');
}
// Chiamata a ogni fotogramma finché si è sul treno.
function trenoTick(w,h){
 const ora=performance.now(),dt=Math.min(.25,(ora-treno.prima)/1000);treno.prima=ora;
 if(treno.partito&&!titleEl&&!document.hidden){
  treno.t+=dt;
  if(treno.annunci<1&&treno.t>=ANNUNCIO){treno.annunci=1;avviso('🔊 «Prossima fermata: Firenze Santa Maria Novella. Controllate di non lasciare nulla a bordo.»','Prossima fermata, Firenze Santa Maria Novella. Controllate di non lasciare nulla a bordo.');}
  if(treno.annunci<2&&treno.t>=ANNUNCIO+12){treno.annunci=2;avviso('');}
  if(treno.annunci<3&&trenoFermo()){treno.annunci=3;avviso('','Firenze Santa Maria Novella. Firenze Santa Maria Novella.');if(!paused&&!treno.in_piedi)p.pitch=Math.max(p.pitch,-.46);}
  if(trenoFermo()){
   treno.sosta-=dt;
   avviso('Firenze Santa Maria Novella. Prendi le tue cose e scendi: le porte si chiudono tra '+Math.max(0,Math.ceil(treno.sosta))+' secondi.');
   if(treno.sosta<=0){scendi(true);return false;}
  }
 }
 if(treno.in_piedi&&!paused){
  const down=k=>keys.has(k)?1:0;
  p.yaw+=(down('arrowright')-down('arrowleft'))*dt*1.7;
  const f=down('w')-down('s')||stick.f,r=down('d')-down('a')||stick.r,v=2.4*dt/Math.max(1,Math.hypot(f,r));
  treno.x=Math.max(-.36,Math.min(.36,treno.x+(Math.sin(p.yaw)*f+Math.cos(p.yaw)*r)*v));
  treno.z=Math.max(-vagoneGL.fine+.5,Math.min(vagoneGL.fine-.5,treno.z+(Math.cos(p.yaw)*f-Math.sin(p.yaw)*r)*v));
 }else if(!paused){
  const down=k=>keys.has(k)?1:0;
  p.yaw+=(down('arrowright')-down('arrowleft'))*dt*1.7;
 }
 const cam=treno.in_piedi?{x:treno.x,y:1.62,z:treno.z,yaw:p.yaw,pitch:p.pitch}:{x:-1.02,y:1.3,z:-.74,yaw:p.yaw,pitch:p.pitch};
 treno.cam=cam;
 const k=Math.min(1,treno.t/VIAGGIO);
 vagoneGL.draw(cam,w,h,treno.t||ora/1000,k*k*(3-2*k),trenoFermo(),treno.presi);
 const minuto=40+Math.floor(k*7);$('#zone').textContent='Treno per Firenze · 18:'+minuto;
 $('#trPosa').textContent=treno.in_piedi?'Siediti':'Alzati';
 $('#trScendi').hidden=!(trenoFermo()&&vicinoPorta());
 if(trenoFermo()&&!treno.in_piedi)$('#trPosa').textContent='Alzati e vai alla porta';
 const box=canvas.getBoundingClientRect(),messi=[];
 for(const [nome,bt] of Object.entries(treno.bottoni)){
  const s=treno.presi.has(nome)||paused?null:vagoneGL.schermo(cam,w/h,vagoneGL.punti[nome]);
  const vicino=s&&Math.hypot(vagoneGL.punti[nome][0]-cam.x,vagoneGL.punti[nome][2]-cam.z)<2.1;
  bt.hidden=!(vicino&&s[0]>0&&s[0]<1&&s[1]>0&&s[1]<1);
  if(bt.hidden)continue;
  const x=Math.max(bt.offsetWidth/2+4,Math.min(box.width-bt.offsetWidth/2-4,s[0]*box.width));
  let y=box.top+s[1]*box.height;
  // due cartellini non si coprono
  for(const m of messi)if(Math.abs(m[0]-x)<(m[2]+bt.offsetWidth)/2&&Math.abs(m[1]-y)<40)y=m[1]-40;
  messi.push([x,y,bt.offsetWidth]);bt.style.left=box.left+x+'px';bt.style.top=y+'px';
 }
 return true;
}
// Spazio o il tasto del joystick: la cosa al centro dello sguardo, oppure la porta.
function trenoAct(){
 if(trenoFermo()&&vicinoPorta()){scendi(false);return;}
 let scelta=null,meglio=.3;
 for(const [nome,bt] of Object.entries(treno.bottoni)){
  if(bt.hidden)continue;
  const s=vagoneGL.schermo(treno.cam,canvas.width/canvas.height,vagoneGL.punti[nome]),d=Math.hypot(s[0]-.5,s[1]-.5);
  if(d<meglio){meglio=d;scelta=nome;}
 }
 if(scelta)guarda(scelta);
}
function intro(){lette.clear();train();}
// La borsa di Giulia: tre indizi. Il telefono va a verbale, la foto si consegna o si tiene,
// il segno di gesso lo trova solo chi guarda bene la fodera.
const bagSeen=new Set();
const indizi=()=>['pro-telefono','pro-foto','pro-gesso'].filter(k=>bagSeen.has(k)).length;
function openBag(nota){
 scene(null);
 dialog('La borsa di Giulia · Indizi '+indizi()+'/3',nota||'L’agente della scientifica ti passa i guanti. «L’hanno lasciata qui stasera, poco prima del suo treno. La apra lei: poi la sigillo.»','Consegna la borsa',()=>{
  if(!bagSeen.has('pro-telefono')||!bagSeen.has('pro-foto')){openBag('Non puoi andartene così: ci sono cose in vista che non hai ancora guardato.');return;}
  leaveBag();
 });
 const box=document.createElement('div');box.id='caseChoices';box.style.cssText='position:relative;margin:0 0 10px';
 const img=document.createElement('img');img.src=PRO.borsa||'';img.alt='La borsa aperta';img.style.cssText='display:block;width:100%';box.append(img);
 const spot=(id,label,x,y,w,h,fn)=>{
  const bt=document.createElement('button');bt.type='button';bt.dataset.spot=id;bt.setAttribute('aria-label',label);
  bt.style.cssText=`position:absolute;left:${x}%;top:${y}%;width:${w}%;height:${h}%;background:${bagSeen.has(id)?'#f4dfb433':'transparent'};border:${bagSeen.has(id)?'2px solid #f4dfb4':'0'};border-radius:10px;padding:0;margin:0`;
  bt.onclick=fn;box.append(bt);
 };
 spot('pro-telefono','Il telefono',23,37,19,41,()=>{bagSeen.add('pro-telefono');openBag('Il telefono si accende. Ultima posizione: via de’ Vecchietti, all’angolo con via Strozzi, ieri alle 23:10. Questo va a verbale: non si discute.');});
 spot('pro-foto','La fotografia',43,37,23,32,()=>{if(bagSeen.has('pro-foto')){openBag('La foto l’hai già decisa.');return;}photo();});
 spot('pro-chiavi','Le chiavi',67,40,11,27,()=>openBag('Due chiavi di casa. Niente di strano.'));
 spot('pro-gesso','La fodera',46,19,11,12,()=>{bagSeen.add('pro-gesso');openBag('Nella fodera, un segno di gesso: una piccola croce. Qualcuno l’ha fatto di proposito, dove nessuno guarda.');});
 $('#body').after(box);
}
function photo(){
 scene('pro-foto');
 dialog('La fotografia','Sul davanti, il Ponte Vecchio. La giri: dietro è incollata la foto del tuo tesserino, con due corna disegnate a matita. Quella foto ce l’hanno solo in Questura.','Indietro',()=>openBag());
 const keep=held=>{bagSeen.add('pro-foto');bagSeen.add(held?'foto-tenuta':'foto-verbale');openBag(held?'Mentre l’agente guarda altrove, la foto finisce nella tasca del cappotto. Non è regolare, e lo sai.':'La foto va a verbale. Vanni la guarda a lungo, e non dice niente.');};
 choices([['La metto a verbale',()=>keep(false)],['La tengo nel cappotto',()=>keep(true)]]);
}
function leaveBag(){
 for(const k of bagSeen)if(k!=='pro-chiavi')caseNotes.add(k);
 stage=3;save();
 dialog('Virgilio · Auricolare','La scientifica sigilla la borsa. In cuffia, una voce: «Buonasera, ispettore. Sono Virgilio Sarti: ho insegnato storia per trent’anni e conoscevo sua madre. Via de’ Vecchietti, all’angolo, c’è un diavolo di bronzo. Alzi gli occhi quando ci arriva: segua la linea oro.»','In cammino');
}
function canStand(x,z){return insideShop?shopRoomStand(x,z):underground(p.x)?(p.x>1750?chapterStand(x,z,room):dungeonStand(x,z,under)):stationStand(x,z)&&!(chase&&walled(chase.walls,x,z));}
const SPALLA=.28,SPALLA_FUORI=.6;
const distante=(x,z,r)=>canStand(x,z)&&canStand(x+r,z)&&canStand(x-r,z)&&canStand(x,z+r)&&canStand(x,z-r);
const largo=(x,z)=>distante(x,z,z>=104&&x<1550&&!insideShop?SPALLA_FUORI:SPALLA);
function move(dx,dz){
 // Si tiene la distanza comoda dai muri; se lì non si passa (un varco, uno spigolo) ci si stringe,
 // e chi è già a ridosso di qualcosa deve potersene staccare.
 for(const si of [largo,(x,z)=>distante(x,z,SPALLA),canStand]){
  if(!si(p.x,p.z))continue;
  const x=p.x,z=p.z;
  if(si(p.x+dx,p.z))p.x+=dx;
  if(si(p.x,p.z+dz))p.z+=dz;
  if(Math.hypot(p.x-x,p.z-z)>Math.hypot(dx,dz)*.5)return;
 }
}
function libero(q){
 const d=Math.hypot(q.x-p.x,q.z-p.z),n=Math.ceil(d/.4);
 for(let i=1;i<=n;i++)if(!distante(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n,SPALLA))return false;
 return true;
}
function puntoDritto(meta){
 // route[0] è il punto più vicino, spesso già alle spalle: si guarda da quello dopo.
 let wp=null;
 for(const q of route.slice(1)){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>16)break;if(d>.6&&libero(q))wp=q;}
 if(wp)return wp;
 const primo=route[0];
 if(primo&&Math.hypot(primo.x-p.x,primo.z-p.z)>.6&&libero(primo))return primo;
 return route[1]||meta;
}
// La freccia sullo schermo: sta sopra l'obiettivo, o sul bordo dalla parte in cui girarsi.
let bussolaEl=null;
function bussola(){
 if(!bussolaEl){
  bussolaEl=document.createElement('div');bussolaEl.id='bussola';
  bussolaEl.style.cssText='position:fixed;z-index:1;transform:translate(-50%,-100%);pointer-events:none;text-align:center;white-space:nowrap;font:700 14px system-ui;color:#ffd46b;text-shadow:0 1px 4px #000,0 0 6px #000';
  document.body.append(bussolaEl);
 }
 const fuga=underground(p.x)&&p.x<1650&&['warning','hunt'].includes(under.presence.phase);
 const meta=treno||paused||mapOpen?null:fuga?COURT.shelter:underground(p.x)||insideShop||driving||chase?null:navTarget();
 bussolaEl.hidden=!meta;if(!meta)return;
 let wp=meta,nome=fuga?(Math.hypot(p.x-meta.x,p.z-meta.z)<meta.r?'Resta qui':'Nicchia'):stage===0?'Giornale':stage<3?'Borsa di Giulia':meta.nome||'';
 // dall'atrio si passa dalla porta; in città si segue la strada segnata sulla mappa
 if(!fuga&&stage<3&&p.z<37.6&&meta.z>38.6){wp={x:0,z:39};nome='Uscita';}
 else if(stage===3&&route.length>1&&!(meta.nome&&Math.hypot(meta.x-p.x,meta.z-p.z)<5))wp=puntoDritto(meta);
 const metri=Math.round(Math.hypot(meta.x-p.x,meta.z-p.z));
 const dx=wp.x-p.x,dz=wp.z-p.z,dy=1.5-1.65,sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
 const W=canvas.clientWidth,H=canvas.clientHeight,prof=dx*sy*cp+dy*sp+dz*cy*cp,lato=dx*cy-dz*sy;
 let x=.5+lato*1.25/(W/H)/Math.max(prof,.01)/2,y=.5-(-dx*sy*sp+dy*cp-dz*cy*sp)*1.25/Math.max(prof,.01)/2;
 let segno='▼';
 if(prof<.3||x<.08||x>.92){segno=lato<0?'◀':'▶';x=lato<0?.1:.9;y=.5;}
 bussolaEl.textContent=(segno==='◀'?'◀ ':'')+(nome?nome+' · ':'')+metri+' m'+(segno==='▶'?' ▶':segno==='▼'?' ▼':'');
 // la scritta resta tutta dentro lo schermo, anche su un telefono; sul telefono lascia libera la colonna dei pulsanti
 const mezzo=bussolaEl.offsetWidth/2+8,destra=W<600?64:0;
 bussolaEl.style.left=Math.max(mezzo,Math.min(W-destra-mezzo,x*W))+'px';bussolaEl.style.top=Math.max(.2,Math.min(.72,y))*H+'px';
}
function cityTarget(){
 // Ordine della storia: prima il Diavolino, dopo la pagina di Neri Santa Maria Maggiore.
 const open=openStep();
 if(open)return stepTarget(open);
 const story=caseNotes.has('chapter2')?entryName(nextChapter()):'Palazzo Vecchietti';
 const next=cityPlaces.find(q=>q.name===story&&(caseNotes.has('chapter2')||story==='Palazzo Vecchietti'||!visited.has(q.name)));
 if(next)return next;
 return cityPlaces.find(q=>!q.closed&&!visited.has(q.name))||cityPlaces[0];
}
function cityDistance(q){
 // Distance to the closest accessible edge of a landmark.
 return Math.hypot(Math.max(0,Math.abs(p.x-q.x)-q.w/2),Math.max(0,Math.abs(p.z-q.z)-q.d/2));
}
function distance(){if(stage===3)return cityDistance(cityTarget());return stage===0?Math.hypot(p.x-2.65,p.z-20):Math.hypot(p.x-4,p.z-46);}
const storyHere=()=>stage===3&&(onMark()>=0||!!atStep(openStep())||!!atEntrance()||cityDistance(cityTarget())<4);
function shopWord(name){
 const out=' Per uscire torna alla porta.';
 if(name==='Edicola')return '«Il giornale è sulla panca, nell’atrio: l’hanno appena lasciato. Parla di quegli archivisti scomparsi.»'+out;
 if(name==='Bar della stazione')return '«Una signora della Questura ha chiesto due volte del treno delle 18:47. Aspetta fuori, sul piazzale.»'+out;
 if(name==='Caffè')return '«Si siede? Qui si sente di tutto.» '+whereNow(nextChapter())+out;
 if(name==='Libreria')return '«Dante? Certi vecchi fiorentini dicono che la porta dell’Inferno non era un modo di dire. E che qualcuno la tiene chiusa.»'+out;
 if(name==='Antiquario')return '«I gigli di bronzo non li compro e non li vendo. Chi ne ha uno in famiglia, se lo tiene.»'+out;
 return '«Cappotti come il suo ne ho rifoderati pochi. Uno fu per una signora che lavorava fra gli archivi, tanti anni fa.»'+out;
}
function interact(){
 if(paused)return;
 if(treno){trenoAct();return;}
 if(driving){carInteract();return;}
 if(insideShop){
  if(p.z< -3.2){
   const exit=insideShop;insideShop=null;p={x:exit.x,z:exit.z,yaw:exit.yaw,pitch:0};
   dialog('Uscita',exit.name+' · Sei tornato in strada.','Continua');
  }else dialog(insideShop.name,'Avvicinati alla porta per uscire.','Continua');
  return;
 }
 if(underground(p.x)&&p.x>1750){
  const n=chapterHere(),c=CHAPTERS[n];
  if(Math.abs(p.x-c.x)<1.3&&p.z<=-c.hz+1.25){
   G.ask('La scala','Da qui si torna in strada. Quello che hai fatto qui sotto resta com’è.',[['Risali in città',()=>{surface();save();}]],'Resta');return;
  }
 }
 if(underground(p.x)){p.x<1650?courtInteract():p.x<1750?archiveInteract():chapterInteract(G,room);return;}
 const open=openStep();
 if(atStep(open)){
  say(open.title,open.text,'Nel taccuino',()=>{caseNotes.add(open.id);save();say('Virgilio · Auricolare',whereNow(nextChapter()),'In cammino');});return;
 }
 if(stage===3){
  const chore=nearErrand();if(chore){errand(chore);return;}
  const back=nearReturn();if(back){meet(back);return;}
 }
 const entrance=atEntrance();
 if(entrance){
  const {n}=entrance,c=CHAPTERS[n];
  if(!ready(n,known)){const s=pendingStep(n,known);say('Non ancora','La scala è qui, ma non sai ancora che cosa cercare. Prima: '+s.place+'.');return;}
  G.ask(entryName(n),'Qui, dove le piante non segnano niente, c’è una scala che scende. Capitolo '+c.roman+': '+c.title+'.',
   [['Scendi',()=>enterChapter(n)],...backTo(doneHere()),...(entrance.q.name==='Rogo di Savonarola'?[['Guarda la targa',inspectSavonarola]]:[])],'Non ancora');return;
 }
 const old=doneHere();
 if(old.length){G.ask(entryName(old[0]),'La scala che hai già sceso è ancora qui.',backTo(old),'Resta in città');return;}
 if(stage===3&&onMark()>=0){lookInWindow(onMark());return;}
 if(vecchiettiSpot()&&Math.hypot(p.x-devilCorner().x,p.z-devilCorner().z)<=5){inspectVecchietti();return;}
 // La borsa viene prima di Vanni e di chiunque passi.
 if(stage>=1&&stage<3&&Math.hypot(p.x-4,p.z-45.3)<2.8){openBag();return;}
 // La storia viene prima: gente, polizia e auto rispondono solo se qui non c'è altro da fare.
 if(!storyHere()){
  if(stage===3&&nearFace()){faceHelp(nearFace());return;}
  const chore=nearErrand();if(chore){errand(chore);return;}
  const person=nearPerson();if(person){meet(person);return;}
  const agent=nearAgent();if(agent){say(agent.who,agent.line);return;}
  const ride=nearCar();if(ride){takeCar(ride);return;}
 }
 if(stage>=1&&stage<3&&Math.hypot(p.x-VANNI.x,p.z-VANNI.z)<2.2){
  say('Commissaria Vanni',stage===1?'«Rinaldi. Quella è la borsa della Bellini: l’hanno posata lì venti minuti prima che arrivasse il suo treno. Non l’abbiamo aperta del tutto, l’aspettavamo. Prenda i guanti.»':'«Cominci dal giornale, è nell’atrio. Poi venga a vedere una cosa.»');return;
 }
 if(stage===0){
  const shop=stationShopEntrances.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.9);
  if(shop){
   if(shop.name==='Biglietteria'){
    dialog('Biglietteria','Gli sportelli sono aperti. Il tabellone indica i binari in partenza.','Continua');return;
   }
   insideShop={...shop,yaw:p.yaw};p={x:shopX(shop.name),z:-3.7,yaw:0,pitch:0};
   dialog(shop.name,shopWord(shop.name),'Entra');return;
  }
 }
 const stop=nearStop();
 if(stop){busMenu(stop);return;}
 if(stage===3){
  const shop=shopEntrances.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.1);
  if(shop){
   insideShop={...shop,yaw:p.yaw};p={x:shopX(shop.name),z:-3.7,yaw:0,pitch:0};
   dialog(shop.name,shopWord(shop.name),'Entra');
   return;
  }
  let marker=cityPlaces.find(q=>!q.closed&&q.kind==='marker'&&Math.hypot(p.x-q.x,p.z-q.z)<4);
  let nearby=marker||cityPlaces.filter(q=>!q.closed).sort((a,b)=>cityDistance(a)-cityDistance(b))[0];
  if(cityDistance(nearby)>3){dialog('Esplora Firenze','Avvicinati a un monumento per osservarlo. La mappa mostra il percorso narrativo.','Continua');return;}
  if(nearby.name==='Rogo di Savonarola'){inspectSavonarola();return;}
  if(nearby.name==='Palazzo Vecchietti'){inspectVecchietti();return;}
  visited.add(nearby.name);
  dialog(nearby.name,SIGHTS[nearby.name]||'Nulla che riguardi il caso, per ora.','Continua');
  return;
 }
 if(distance()>3.3){dialog('Troppo lontano','Avvicinati al punto indicato dalla freccia.','Continua');return;}
 if(stage===0){
  stage=1;save();say('Il giornale','ARCHIVISTA SCOMPARSA\n\nFirenze. Da quattro giorni non si hanno notizie di Giulia Bellini, 34 anni, dell’Archivio di Stato. È la terza persona legata a certe vecchie carte che sparisce in nove giorni, dopo Marco Santi e il professor Paolo Neri. La Questura non commenta.','Posa il giornale');
 }else openBag();
}
let mapOpen=false, lastMapDraw=0;
const VANNI={x:2.4,z:42.6};
// Due righe su quello che si guarda, quando non c'entra con l'indagine.
const SIGHTS={
 'Palazzo Pucci · finestra murata':'Palazzo dei Pucci. La finestra murata ricorda la congiura contro Cosimo I: di lì doveva partire il colpo.',
 'Santa Maria Maggiore':'Una delle chiese più antiche di Firenze. Dal campanile sporge una testa di pietra: la chiamano la Berta.',
 'Ospedale degli Innocenti':'Il portico di Brunelleschi. Qui per secoli si lasciarono i bambini che nessuno poteva crescere.',
 'Ponte Vecchio':'Le botteghe degli orafi stanno qui dalla fine del Cinquecento, al posto dei macellai.',
 'Piazza della Signoria':'La piazza del potere: le statue fanno la guardia davanti a Palazzo Vecchio.',
 'Colonna della Giustizia':'Una colonna antica venuta da Roma, con in cima la Giustizia voluta da Cosimo I.',
 'Duomo':'Santa Maria del Fiore. La cupola di Brunelleschi si vede da mezza città.',
 'Palazzo Vecchio':'Il palazzo dei Priori, con la torre di Arnolfo.',
 'Piazzetta del Giglio':'Un angolo appartato, che porta il nome del fiore della città.',
 'Piazza della Repubblica':'Qui c’era il foro romano, poi il Mercato Vecchio.',
 'Santissima Annunziata':'La piazza dei Serviti, con Ferdinando I a cavallo.',
 'Santa Croce':'La chiesa delle tombe illustri. Quella di Dante è vuota: lui riposa a Ravenna.',
 'San Lorenzo':'La basilica dei Medici. La facciata non è mai stata finita.',
 'Galleria degli Uffizi':'Le costruì il Vasari per gli uffici delle magistrature.',
 'Chiostrino dei Voti':'L’ingresso della Santissima Annunziata, tra affreschi ed ex voto.',
 'Battistero di San Giovanni':'Il «bel San Giovanni» di Dante, che qui fu battezzato.',
 'Palazzo Strozzi':'La grande mole di bugnato degli Strozzi.'
};
// Autobus: una fermata si attiva quando la raggiungi a piedi la prima volta.
const busKnown=new Set(['stazione']);let busRides=0;
const nearStop=(reach=2.8)=>stage===3&&!insideShop&&!underground(p.x)?busStops().find(q=>Math.hypot(q.x-p.x,q.z-p.z)<reach):null;
const rideNotes=['Un passeggero scende in fretta. Sul sedile resta un biglietto: «Non fidarti della strada più corta».',
 'Dal finestrino vedi qualcuno con il tuo cappotto, fermo sul marciapiede. Quando l’autobus svolta non c’è più.',
 'L’autista dice che ieri un uomo ha chiesto di scendere dove non esiste nessuna fermata.'];
// Sull'autobus si sale col biglietto: il blocchetto lo regala il vigile Bruni, in cambio di un favore.
const hasTickets=()=>caseNotes.has('q:vigile:done');
function busMenu(stop){
 busKnown.add(stop.id);
 if(!hasTickets()){
  const vigile=PEOPLE.find(q=>q.id==='vigile');
  dialog('Fermata · '+stop.name,'Senza biglietto non si sale. Il vigile Bruni, in Piazza della Repubblica, ne ha un blocchetto: in cambio di un favore.','Vado a piedi');
  choices([['Segnalo sulla mappa',()=>{modal.hidden=true;paused=false;setPin({...personSpot(vigile),name:vigile.name});}]]);return;
 }
 const others=busStops().filter(q=>q.id!==stop.id&&busKnown.has(q.id));
 if(!others.length){dialog('Fermata · '+stop.name,'Nessun’altra fermata sulla tua linea. Raggiungine un’altra a piedi e la troverai qui.','Continua');return;}
 dialog('Fermata · '+stop.name,'Dove vuoi scendere?','Resto a piedi');
 const box=document.createElement('div');box.id='caseChoices';
 for(const q of others){
  const bt=document.createElement('button');bt.textContent=q.name;
  bt.onclick=()=>{box.remove();modal.hidden=true;rideBus(q);};box.append(bt);
 }
 $('#next').before(box);box.querySelector('button').focus();
}
let insideLoaded=false;
function loadInside(){
 if(insideLoaded)return;insideLoaded=true;const img=$('#busInside');
 if(typeof BUS_INSIDE!=='undefined')img.src=BUS_INSIDE;
 else fetch('./public/facade-sheets/finestrino.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
}
function rideBus(q){
 loadInside();
 const ride=$('#busRide');$('#busTo').textContent=q.name;ride.hidden=false;paused=true;keys.clear();
 setTimeout(()=>{
  p={x:q.x,z:q.z,yaw:Math.atan2(-q.out.x,-q.out.z),pitch:.02};
  ride.hidden=true;paused=false;busRides++;
  if(busRides%2===0)dialog('Sull’autobus',rideNotes[(busRides/2-1)%rideNotes.length],'Scendi');
 },2600);
}
// Percorso a piedi: A* su una griglia di due metri, con le stesse collisioni di chi cammina.
const stepCache=new Map();
// Dove si arriva davvero a piedi partendo dalla stazione: nessuno deve aspettare oltre un muro.
let celle=null;
const spazio=(x,z)=>[0,1,2,3,4,5,6,7].every(i=>stationStand(x+2.2*Math.cos(i*Math.PI/4),z+2.2*Math.sin(i*Math.PI/4)));
function raggiungibile(x,z){
 if(!celle){
  celle=[[0,106]];const viste=new Set(['0,106']);
  for(let i=0;i<celle.length;i++){const [a,b]=celle[i];
   for(const [u,v] of [[a+2,b],[a-2,b],[a,b+2],[a,b-2]]){const k=u+','+v;
    if(viste.has(k)||v<104||Math.abs(u)>900||v>1100)continue;viste.add(k);
    if(walkable(u,v)&&walkable((u+a)/2,(v+b)/2))celle.push([u,v]);}}
 }
 // si preferisce un punto con spazio intorno: niente persone o consegne infilate in una fessura
 if(spazio(x,z)&&celle.some(c=>Math.hypot(c[0]-x,c[1]-z)<1.6))return{x,z};
 let q=null,min=Infinity;for(const c of celle){const d=(c[0]-x)**2+(c[1]-z)**2;if(d<min&&spazio(c[0],c[1])){min=d;q=c;}}
 return q?{x:q[0],z:q[1]}:{x,z};
}
function comodo(x,z){const r=z>=104?.65:0;return stationStand(x,z)&&(!r||(stationStand(x+r,z)&&stationStand(x-r,z)&&stationStand(x,z+r)&&stationStand(x,z-r)));}
function walkable(x,z){const k=x*4096+z;let v=stepCache.get(k);if(v===undefined){v=comodo(x,z);stepCache.set(k,v);}return v;}
const rectGap=(x,z,q)=>Math.hypot(Math.max(0,Math.abs(x-q.x)-(q.w||0)/2),Math.max(0,Math.abs(z-q.z)-(q.d||0)/2));
function findRoute(from,to){
 const S=2,sx=Math.round(from.x),sz=Math.round(from.z),key=(x,z)=>x*4096+z,heap=[];
 const push=n=>{heap.push(n);let i=heap.length-1;while(i){const j=(i-1)>>1;if(heap[j].f<=n.f)break;heap[i]=heap[j];i=j;}heap[i]=n;};
 const pop=()=>{const top=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let j=i*2+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=n.f)break;heap[i]=heap[j];i=j;}heap[i]=n;}return top;};
 const start={x:sx,z:sz,g:0,h:rectGap(sx,sz,to),up:null};start.f=start.h;push(start);
 const best=new Map([[key(sx,sz),0]]);let near=start,count=0;
 while(heap.length&&count<40000){
  const n=pop();if(n.g>best.get(key(n.x,n.z)))continue;count++;
  if(n.h<near.h)near=n;if(n.h<2.5){near=n;break;}
  for(const [u,v] of [[S,0],[-S,0],[0,S],[0,-S],[S,S],[S,-S],[-S,S],[-S,-S]]){
   const x=n.x+u,z=n.z+v;if(!walkable(x,z)||!walkable(n.x+u/2,n.z+v/2))continue;
   if(u&&v&&(!walkable(x,n.z)||!walkable(n.x,z)))continue;
   const g=n.g+Math.hypot(u,v),k=key(x,z);if(best.has(k)&&best.get(k)<=g)continue;best.set(k,g);
   const h=rectGap(x,z,to);push({x,z,g,h,f:g+h*1.15,up:n});
  }
 }
 const path=[];for(let n=near;n;n=n.up)path.push({x:n.x,z:n.z});
 path.reverse();
 // si tirano dritti i gradini della griglia, poi si rimettono punti ogni due metri
 const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(!walkable(Math.round(x*2)/2,Math.round(z*2)/2))return false;}return true;};
 const out=[path[0]];
 for(let i=0;i<path.length-1;){
  let j=i+1;while(j+1<path.length&&j-i<20&&clear(path[i],path[j+1]))j++;
  const a=path[i],b=path[j],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2);
  for(let k=1;k<=n;k++)out.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});
  i=j;
 }
 return out;
}
// Auto: cinque in sosta, se ne prende una alla volta. Benzina e danni restano salvati.
let cars=[newCar(parkedSpots[2].x,parkedSpots[2].z,parkedSpots[2].yaw,'mia-0')],driving=null,shake=0,lookOff=0,lastYaw=0,engine=null,engineGain=null;
try{const saved=JSON.parse(localStorage.getItem('sesta-auto'));if(saved)for(const c of cars)Object.assign(c,saved.find(o=>o.id===c.id)||{},{speed:0,steer:0});}catch{}
const keepCars=()=>{try{localStorage.setItem('sesta-auto',JSON.stringify(cars));}catch{}};
// L'auto è di servizio: la consegna Vanni dopo il capitolo VI, quando cominciano le notti. Prima c'è l'autobus.
const hasCar=()=>stage===3&&caseNotes.has('chapter6');
const myCars=()=>hasCar()?cars:[];
const nearCar=()=>hasCar()&&!driving&&!underground(p.x)&&!insideShop?cars.find(c=>Math.hypot(c.x-p.x,c.z-p.z)<2.8)||null:null;
const atPump=()=>driving&&Math.hypot(driving.x-gasStation.x,driving.z-gasStation.z)<8;
const carRoad=(x,z)=>onCarriage(x,z,.5);
const dash=layer('dash','position:fixed;inset:0;pointer-events:none;z-index:1;display:none',canvas);
const driveArt=name=>typeof DRIVE_ART!=='undefined'?DRIVE_ART[name]:'';
const full100='position:absolute;left:0;width:100%';
dash.innerHTML=[0,1,2].map(i=>'<svg class="c'+(i+1)+'" viewBox="0 '+i*341+' 1536 341" preserveAspectRatio="xMidYMid slice" style="'+full100+';top:12%;height:52%;opacity:0"><image width="1536" height="1024" href="'+driveArt('crepe')+'"/></svg>').join('')+
'<svg viewBox="0 620 1536 510" preserveAspectRatio="xMidYMax slice" style="'+full100+';bottom:0;height:min(43vh,72vw);overflow:visible"><rect x="-800" y="1018" width="3136" height="130" fill="#2b1c14"/><image width="1536" height="1024" href="'+driveArt('cruscotto')+'"/>'+
'<g stroke="#8a2318" stroke-linecap="round"><line id="needle" x1="672" y1="852" x2="672" y2="772" stroke-width="11"/><line id="gauge" x1="895" y1="849" x2="895" y2="795" stroke-width="9"/></g>'+
'<circle id="lamp" cx="785" cy="800" r="14" fill="#4b2018"/><text id="carInfo" x="768" y="660" fill="#ffe9bd" stroke="#241708" stroke-width="8" paint-order="stroke" font-size="44" font-family="system-ui" text-anchor="middle"></text>'+
'<g id="wheel"><image x="487" y="748" width="562" height="562" href="'+driveArt('volante')+'"/></g></svg>';
const part=id=>dash.querySelector('#'+id);
function showCockpit(on){
 dash.style.display=on?'block':'none';$('#radarWrap').classList.toggle('drive',on);$('#touch').classList.toggle('drive',on);
}
function takeCar(c){
 driving=c;c.speed=0;c.steer=0;p={x:c.x,z:c.z,yaw:c.yaw,pitch:-.05};lastYaw=c.yaw;lookOff=0;showCockpit(true);
 if(broken(c))say('È conciata male','Il motore non parte. Fallo aggiustare: un incarico per il benzinaio, che con un colpo di telefono viene a prendersela.','Chiama',()=>{c.x=gasStation.x;c.z=gasStation.z;c.yaw=Math.atan2(gasStation.ux,gasStation.uz);c.damage=0;c.fuel=Math.max(c.fuel,30);p.x=c.x;p.z=c.z;p.yaw=c.yaw;lastYaw=c.yaw;keepCars();});
}
function leaveCar(){
 const c=driving,out=[1,-1].map(s=>safeSpawn(c.x+Math.cos(c.yaw)*s*2,c.z-Math.sin(c.yaw)*s*2,cityStand)).find(Boolean);
 driving=null;c.speed=0;p={x:out.x,z:out.z,yaw:c.yaw,pitch:0};showCockpit(false);keepCars();
 if(engineGain)engineGain.gain.value=0;
}
function carInteract(){
 const c=driving;
 if(atPump()&&Math.abs(c.speed)<1){
  G.ask('Distributore Il Giglio','«Buongiorno. Benzina al '+Math.round(c.fuel)+'%, carrozzeria '+(c.damage<10?'a posto':c.damage<60?'ammaccata':'da buttare')+'.»',
   [['Fai il pieno',()=>{c.fuel=100;chime();keepCars();}],['Ripara i danni',()=>{c.damage=0;chime();keepCars();}],['Scendi',leaveCar]],'Riparti');return;
 }
 if(Math.abs(c.speed)<1)leaveCar();
}
function crash(power){
 shake=Math.min(1,power/8);
 if(audio&&soundOn&&audio.state==='running'){noiseBurst(300,'lowpass',2.2,.35);noiseBurst(2600,'highpass',.6,.18,.04);}
 keepCars();
 if(broken(driving))say('Motore fuso','Troppi urti: l’auto non va più. Scendi, oppure risali più tardi e chiama il benzinaio.','Scendi',leaveCar);
}
function driveTick(dt,t){
 const c=driving;
 if(!c)return;
 if(underground(p.x)||insideShop||Math.hypot(p.x-c.x,p.z-c.z)>6){driving=null;showCockpit(false);if(engineGain)engineGain.gain.value=0;return;}
 let power=0;
 if(!paused&&!mapOpen){
  const down=(...k)=>k.some(k=>keys.has(k))?1:0;
  power=stepCar(c,{gas:down('w','arrowup')-down('s','arrowdown')||stick.f,turn:down('d','arrowright')-down('a','arrowleft')||stick.r},dt,carRoad,trafficSpots());
  // trascinando si guarda di lato, poi lo sguardo torna sulla strada
  lookOff=Math.max(-1.2,Math.min(1.2,lookOff+Math.atan2(Math.sin(p.yaw-lastYaw),Math.cos(p.yaw-lastYaw))))*(drag?1:Math.max(0,1-dt*3));
  if(power)crash(power);
  if(!driving)return;
  p.x=c.x;p.z=c.z;p.yaw=lastYaw=c.yaw+lookOff;
 }
 shake=Math.max(0,shake-dt*2.5);
 p.pitch=-.05+Math.sin(t*.07)*shake*.05+Math.sin(t*.03)*Math.abs(c.speed)*.0004;
 part('wheel').setAttribute('transform','rotate('+(c.steer*105).toFixed(1)+' 768 1025)');
 const turn=(id,cx,f)=>part(id).setAttribute('transform','rotate('+(-120+240*f).toFixed(1)+' '+cx+' 850)');
 turn('needle',672,Math.min(1,Math.abs(c.speed)*3.6/60));turn('gauge',895,c.fuel/100);
 part('lamp').setAttribute('fill',c.damage>60||c.fuel<15?'#ff5b3c':c.damage>30?'#ffb13c':'#4b2018');
 part('carInfo').textContent=c.fuel<=0?'Senza benzina':c.fuel<15?'Sei in riserva: il benzinaio è sulla mappa':c.damage>60?'L’auto è messa male':'';
 ['c1','c2','c3'].forEach((k,i)=>dash.querySelector('.'+k).style.opacity=c.damage>[30,55,80][i]&&!(i<2&&c.damage>[30,55,80][i+1])?'1':'0');
 if(audio&&soundOn&&audio.state==='running'){
  if(!engine){engine=audio.createOscillator();const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=260;engine.type='sawtooth';engineGain=audio.createGain();engineGain.gain.value=0;engine.connect(f);f.connect(engineGain);engineGain.connect(master);engine.start();}
  engine.frequency.setTargetAtTime(48+Math.abs(c.speed)*9,audio.currentTime,.08);engineGain.gain.setTargetAtTime(paused||c.fuel<=0?0:.09,audio.currentTime,.1);
 }
}
// Notte: polizia sulle scene, un uomo che ti segue e qualche spavento (si possono spegnere dal menu).
let chase=null,trail=[],nightWalk=0,scares=true,blue=null;
try{scares=localStorage.getItem('sesta-spaventi')!=='no';}catch{}
const scenes=()=>stage===3?activeScenes(known).map(s=>({...s,at:besidePlace(s.place,2)})):[];
const nearAgent=()=>underground(p.x)||insideShop?null:scenes().find(s=>cityDistance(s.at)<3.2)||null;
const officers=()=>{
 const out=scenes().flatMap(s=>[s.at,{x:s.at.x+1.6,z:s.at.z+.7}]);
 if(chase)out.push(chase.safe,{x:chase.safe.x+1.4,z:chase.safe.z});
 return out;
};
const tapes=()=>scenes().flatMap(s=>{const {x,z,heading}=s.at,fx=Math.sin(heading),fz=Math.cos(heading);return [-1.4,0,1.4].map(u=>({x:x+fx*1.5+fz*u,z:z+fz*1.5-fx*u,yaw:heading}));});
const wallTapes=()=>(chase?.walls||[]).flatMap(([ax,az,bx,bz])=>{const l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/1.3),yaw=Math.atan2(az-bz,bx-ax);
 return Array.from({length:n},(_,i)=>({x:ax+(bx-ax)*(i+.5)/n,z:az+(bz-az)*(i+.5)/n,yaw}));});
function screech(){
 if(!audio||!soundOn||audio.state!=='running')return;
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';
 o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(1400,t+.25);o.frequency.exponentialRampToValueAtTime(90,t+.8);
 g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.85);o.connect(g);g.connect(master);o.start(t);o.stop(t+.9);
 noiseBurst(1200,'bandpass',2,.5);
}
const scareBox=layer('scare','position:fixed;inset:0;pointer-events:none;display:none;background:#000;z-index:6',document.body.lastElementChild);
function scare(kind){
 if(!scares)return;
 scareBox.innerHTML='<img alt="" src="'+driveArt('spavento_'+kind)+'" style="width:100%;height:100%;object-fit:cover">';
 scareBox.style.display='block';scareBox.firstChild.animate([{transform:'scale(.6)'},{transform:'scale(1.35)'}],{duration:650,easing:'ease-out'});
 screech();navigator.vibrate?.([120,60,200]);setTimeout(()=>scareBox.style.display='none',650);
}
function endChase(){chase=null;trail=[];nightWalk=0;huntText.textContent='';}
const huntText=layer('huntText','position:fixed;left:8px;right:64px;top:112px;text-align:center;pointer-events:none;color:#ffd9c2;font:600 15px system-ui;text-shadow:0 2px 6px #000;z-index:2',document.body.lastElementChild);
const overBox=layer('gameover','position:fixed;inset:0;display:none;z-index:7;background:#080505;color:#f1e4ce;text-align:center;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px',document.body.lastElementChild);
function gameOver(art,title,text,retry){
 paused=true;keys.clear();canvas.style.transform='';screech();navigator.vibrate?.([200,80,300]);
 overBox.innerHTML='<img alt="" src="'+driveArt('spavento_'+art)+'" style="width:min(520px,100%);border-radius:10px;opacity:.85"><div style="font:700 34px Georgia,serif;color:#c4483a;letter-spacing:.08em">SEI STATO PRESO</div><b></b><p style="max-width:420px;margin:0"></p><button id="retry">Riprova</button>';
 overBox.querySelector('b').textContent=title;overBox.querySelector('p').textContent=text;overBox.style.display='flex';
 overBox.animate([{opacity:0},{opacity:1}],{duration:500});
 overBox.querySelector('#retry').onclick=()=>{overBox.style.display='none';paused=false;retry?.();};
}
function giveKeys(){
 if(paused||!hasCar()||caseNotes.has('chiavi-auto')||underground(p.x)||insideShop)return;
 caseNotes.add('chiavi-auto');save();
 say('Commissaria Vanni','«Rinaldi, da stanotte non la voglio a piedi. C’è un’utilitaria di servizio in Via de’ Tornabuoni: le chiavi sono nel cruscotto. Il pieno e le ammaccature li sistema il distributore in fondo alla città: è tutto segnato sulla mappa.»','Ricevuto');
}
function nightTick(dt){
 const out=stage===3&&!underground(p.x)&&!insideShop&&!driving&&dayPhase()==='notte';
 if(!out){if(chase)endChase();return;}
 if(paused||mapOpen)return;
 // gli spaventi: una volta ciascuno, passando vicino al posto
 const s=SCARES.find(s=>!caseNotes.has('spavento-'+s.id)&&cityDistance(placeOf(s.place))<7);
 if(s&&!chase){caseNotes.add('spavento-'+s.id);scare(s.kind);save();return;}
 if(chase){
  const state=stepHunt(chase,p,dt,walkable,4.2);
  if(state==='safe'){caseNotes.add('inseguito-'+nextChapter());save();endChase();say('Agente di pattuglia','«Si calmi, è al sicuro. Lì dietro non c’è più nessuno… ma ho visto anch’io un cappello scuro svoltare l’angolo.»');}
  else if(state==='caught'){const c=chase;scare('uomo');setTimeout(()=>gameOver('uomo','Una mano sulla spalla','«Il cappotto di sua madre. Bene: lo porti fino in fondo.» Le vie sbarrate restano tali: cerchi un’altra strada.',()=>{
    p.x=c.from.x;p.z=c.from.z;Object.assign(c,{x:c.start.x,z:c.start.z,path:[],t:0,think:0,state:'run'});}),650);}
  else huntText.textContent='Pattuglia '+bearing(p,chase.safe)+' · '+Math.ceil(Math.hypot(chase.safe.x-p.x,chase.safe.z-p.z))+' m — inseguitore a '+Math.ceil(Math.hypot(chase.x-p.x,chase.z-p.z))+' m';
  return;
 }
 remember(trail,p);
 const n=nextChapter();
 if(n<7||n>9||caseNotes.has('inseguito-'+n)||(nightWalk+=dt)<8||trail.length<30||scenes().some(s=>cityDistance(s.at)<30))return;
 // la pattuglia è lontana, e la strada più corta per arrivarci viene sbarrata
 const goals=cityPlaces.filter(q=>!q.closed&&q.kind!=='bridge').map(q=>({q,d:cityDistance(q)})).filter(o=>o.d>90&&o.d<180).sort((a,b)=>b.d-a.d);
 nightWalk=0;
 for(const goal of goals.slice(0,3)){
  const safe=besidePlace(goal.q.name,3),from={x:p.x,z:p.z},h=raiseWalls(walkable,from,safe);
  if(!h||!h.walls.length)continue;
  const start=trail.at(-30);
  chase={x:start.x,z:start.z,start:{...start},from,safe,walls:h.walls,path:[],t:0,think:0,state:'run'};screech();
  say('Le strade si chiudono','Un uomo col cappello scuro si è fermato a guardarla, poi comincia a camminare. Virgilio: «La via più diretta è sbarrata. C’è una pattuglia vicino a '+goal.q.name+': trovi un’altra strada e non torni indietro».','Corri');
  return;
 }
}
// La guida segue una cosa per volta: la missione, un incarico o un segnaposto salvato.
let route=[],routeKey='',routeAt=0,pins=[],track='main';
try{
 const saved=JSON.parse(localStorage.getItem('sesta-guida-mappa'));
 if(saved){pins=saved.pins||[];track=saved.track||'main';}
}catch{}
function keepGuide(){routeKey='';try{localStorage.setItem('sesta-guida-mappa',JSON.stringify({pins,track}));}catch{}}
const trackedPin=()=>track.startsWith('pin:')?pins[+track.slice(4)]||null:null;
const activeQuests=()=>stage===3?PEOPLE.filter(q=>['active','return'].includes(questState(q,known))):[];
const trackedQuest=()=>activeQuests().find(q=>track==='q:'+q.id)||null;
function follow(t){track=t;keepGuide();}
function setPin(q){
 if(!q){const i=+track.slice(4);if(trackedPin())pins.splice(i,1);follow('main');return;}
 const near=pins.findIndex(o=>Math.hypot(o.x-q.x,o.z-q.z)<4);
 if(near>=0){follow('pin:'+near);return;}
 pins.push(q);if(pins.length>8)pins.shift();follow('pin:'+(pins.length-1));
}
// Dove stanno le persone degli incarichi e dove si va a fare il loro favore.
const corners={};
function besidePlace(name,side=0){
 const k=name+':'+side;
 if(!(k in corners)){
  const q=placeOf(name),w=(q.w||0)/2+2,d=(q.d||0)/2+2,all=[[0,d],[w,0],[-w,0],[0,-d]];
  let at=null;
  for(let i=0;i<8&&!at;i++){
   const [a,b]=all[(side+i)%4],c=safeSpawn(q.x+a+(i>3?3:0),q.z+b+(i>3?3:0),cityStand);
   if(c&&!onCarriage(c.x,c.z,.6))at=c;
  }
  at=at||safeSpawn(q.x,q.z,cityStand);
  at=raggiungibile(at.x,at.z);
  corners[k]={x:at.x,z:at.z,w:0,d:0,name,heading:Math.atan2(q.x-at.x,q.z-at.z)+Math.PI};
 }
 return corners[k];
}
const personSpot=q=>besidePlace(q.place,1);
const questSpot=q=>questState(q,known)==='return'?personSpot(q):besidePlace(questPlace(q,known),0);
const nearPerson=()=>stage===3&&!underground(p.x)&&!insideShop?PEOPLE.find(q=>cityDistance(personSpot(q))<3)||null:null;
const nearErrand=()=>underground(p.x)||insideShop?null:activeQuests().find(q=>questState(q,known)==='active'&&cityDistance(questSpot(q))<4.5)||null;
const nearReturn=()=>underground(p.x)||insideShop?null:activeQuests().find(q=>questState(q,known)==='return'&&cityDistance(personSpot(q))<3)||null;
function meet(q){
 const state=questState(q,known);
 if(state==='new'){
  say(q.name,'«'+q.hail+'»\n'+q.hint+'\n\n'+q.title+': «'+q.ask+'»','Non ora');
  choices([['Ci penso io',box=>{box.remove();modal.hidden=true;paused=false;caseNotes.add('q:'+q.id+':on');follow('q:'+q.id);save();}]]);
 }else if(state==='return'){
  caseNotes.add('q:'+q.id+':done');follow('main');save();chime();say(q.name,q.thanks+(q.id==='vigile'?'\n\n«E tenga: un blocchetto di biglietti dell’autobus. A me non servono.»':'')+'\n\nIncarico concluso: '+q.title+'.');
 }else say(q.name,state==='done'?'«Torni quando vuole.»\n'+q.hint:'«Allora, ci è stato?»\n'+q.hint);
}
function errand(q){
 const i=personStep(q,known),s=q.steps[i];
 say(s.title,s.text,'Nel taccuino',()=>{caseNotes.add('q:'+q.id+':'+i);follow('q:'+q.id);save();});
 const item={orafo:1,anziano:4,banchiere:0,tassista:7,guida:7,fioraia:7,libraio:3,archivista:0}[q.id];
 if(item!==undefined){
  const pic=document.createElement('div');pic.id='caseChoices';
  pic.style.cssText='width:120px;height:120px;margin:8px auto;background:url('+driveArt('oggetti')+') '+(item%4)*100/3+'% '+Math.floor(item/4)*100+'% / 400% 200%';
  $('#body').after(pic);
 }
}
// Chi ha qualcosa da dire ti chiama quando gli passi vicino, una volta sola.
let hailBox=null,hailUntil=0,hailNext=0;const hailed=new Set();
function hail(t){
 const q=t>hailNext&&!paused&&!driving&&!chase&&!night&&activeQuests().length<2&&stage===3&&!underground(p.x)&&!insideShop&&PEOPLE.find(q=>!hailed.has(q.id)&&questState(q,known)==='new'&&cityDistance(personSpot(q))<6);
 if(q){
  hailed.add(q.id);hailBox??=layer('hail','position:fixed;left:50%;bottom:150px;transform:translateX(-50%);max-width:80vw;background:#f4e8cf;color:#2b2016;border-radius:14px;padding:9px 16px;font-size:14px;z-index:2',fade);
  hailBox.textContent=q.name+': «'+q.hail+'»';hailBox.hidden=false;hailUntil=t+3500;hailNext=t+90000;
 }else if(hailBox&&(t>hailUntil||paused))hailBox.hidden=true;
}
let approdoK='',approdoQ=null;
function approdo(q){
 if(!q||!q.name||!(q.w>0))return q;
 if(approdoK!==q.name){
  approdoK=q.name;
  raggiungibile(0,106);
  // abbastanza vicino perché compaia l'invito, con un po' di spazio intorno, dalla parte da cui si arriva
  const vicine=celle.map(([x,z])=>({x,z})).filter(c=>{const g=rectGap(c.x,c.z,q);return g>.6&&g<2.6;});
  const libere=vicine.filter(c=>[[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]].every(([u,v])=>stationStand(c.x+u,c.z+v)));
  const scelte=libere.length?libere:vicine;
  const meglio=scelte.reduce((m,c)=>!m||Math.hypot(c.x-p.x,c.z-p.z)<Math.hypot(m.x-p.x,m.z-p.z)?c:m,null);
  approdoQ=meglio?{x:meglio.x,z:meglio.z,nome:q.name}:null;
 }
 return approdoQ||q;
}
function mapGoal(){
 return stage===3?(hiddenGoal()?null:cityTarget()):stage===0?{x:2.65,z:20}:{x:4,z:46};
}
const navTarget=()=>track==='safe'&&chase?chase.safe:track==='gas'?gasStation:trackedPin()||(trackedQuest()?questSpot(trackedQuest()):vecchiettiSpot()||approdo(mapGoal()));
const guideColor=()=>track==='safe'?'#ff3b30':track==='gas'?'#ff7a5c':trackedPin()?'#56c3ff':trackedQuest()?'#8fe07a':'#ffc04d';
function updateRoute(now){
 if(insideShop||underground(p.x))return;
 const to=navTarget();
 if(!to){route=[];routeKey='';return;}
 const k=to.x+','+to.z;
 // arrivato al segnaposto si torna alla missione, ma il punto resta salvato
 if(track==='gas'&&atPump()){follow('main');return;}
 if(trackedPin()&&rectGap(p.x,p.z,trackedPin())<4){follow('main');return;}
 // si accorcia il tratto già percorso; si ricalcola se la meta cambia o se si esce dalla strada
 if(chase){route=[];routeKey='';return;} // in fuga la strada va trovata da soli
 let at=0,off=Infinity;route.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<off){off=d;at=i;}});
 if(k===routeKey&&off<6){if(at>0)route.splice(0,at);return;}
 if(now-routeAt<600)return;
 routeKey=k;routeAt=now;route=findRoute(p,to);
}
const routeLength=()=>route.reduce((s,q,i)=>i?s+Math.hypot(q.x-route[i-1].x,q.z-route[i-1].z):s,0);
function worldBounds(){
 const pts=[{x:0,z:0},...cityStreets.flatMap(r=>r.points),...cityPlaces,...cityExtras];
 return {minX:Math.min(...pts.map(q=>q.x-(q.w||0)/2))-18,maxX:Math.max(...pts.map(q=>q.x+(q.w||0)/2))+18,
  minZ:Math.min(...pts.map(q=>q.z-(q.d||0)/2))-12,maxZ:Math.max(...pts.map(q=>q.z+(q.d||0)/2))+12};
}
// Mappa grande: z verso destra, x verso il basso. Si trascina, si ingrandisce, si tocca per mettere il segnaposto.
const view={x:0,z:0,zoom:1,fit:1};
let mapSpots=[];
// Entrambe le mappe usano le coordinate del movimento e delle collisioni.
function drawMap(el,large=false){
 const mapP=insideShop||under.back||p;
 const c=el.getContext('2d');
 const dpr=large?Math.min(devicePixelRatio||1,2):1;
 if(large){const w=Math.round(el.clientWidth*dpr),h=Math.round(el.clientHeight*dpr);if(el.width!==w||el.height!==h){el.width=w;el.height=h;}}
 const W=el.width,H=el.height;
 const goalPoint=mapGoal();
 const scale=large?view.fit*view.zoom*dpr:W/70;
 const turn=large?0:mapP.yaw;
 const screen=(x,z)=>{
  if(large)return [W/2+(z-view.z)*scale,H/2+(x-view.x)*scale];
  const dx=x-mapP.x,dz=z-mapP.z;
  return [W/2+(dx*Math.cos(turn)-dz*Math.sin(turn))*scale,
   H/2-(dx*Math.sin(turn)+dz*Math.cos(turn))*scale];
 };
 c.clearRect(0,0,W,H);c.fillStyle='#594c3b';c.fillRect(0,0,W,H);
 function rect(x,z,w,d,color){
  polygon([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],color);
 }
 function polygon(pts,color){
  c.beginPath();pts.forEach(([x,z],i)=>{const [a,b]=screen(x,z);i?c.lineTo(a,b):c.moveTo(a,b);});
  c.closePath();c.fillStyle=color;c.fill();
 }
 function line(pts,width,color){
  c.beginPath();pts.forEach((p,i)=>{const [a,b]=screen(p.x,p.z);i?c.lineTo(a,b):c.moveTo(a,b);});
  c.lineWidth=width*scale;c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.stroke();
 }
 line(river.points,river.width+7,'#998363');line(river.points,river.width,'#557478');
 const open=cityStreets.filter(r=>!r.closed);
 for(const r of open)line(r.points,r.width+6,'#b29b76');
 for(const r of open.filter(r=>roadMode(r)!=='traffic'))line(r.points,r.width,'#e0b887');
 for(const pl of urbanPlazas)polygon(pl.points,'#cfb78e');
 for(const r of open.filter(r=>roadMode(r)==='traffic'))line(r.points,r.width,'#4a4c50');
 rect(0,76,10,56,'#b29b76');
 rect(0,26,16,30,'#ab987a');rect(0,45,24,14,'#c5b28e');
 rect(-9,0,27,24,'#675d50');
 for(let x of [-21.2,-16.3,-11.5,-6.7,-1])rect(x,0,1.3,24,'#c8b694');
 for(const q of streetFronts){
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
   [q.x+q.ux*u*q.w/2+q.uz*v*q.d/2,q.z+q.uz*u*q.w/2-q.ux*v*q.d/2]);
  polygon(pts,'#71523b');
 }
 for(let q of [...cityBlocks,...cityPlaces,...cityExtras]){
  rect(q.x,q.z,q.w,q.d,q.kind==='square'?'#d6c19a':q.kind==='house'?'#71523b':'#8c6144');
 }
 // percorso
 const lw=(large?5:6)*dpr;
 if(route.length>1&&!insideShop&&!under.back){
  for(const [w,col] of [[lw+4*dpr,'#2a1d12'],[lw,guideColor()]]){
   c.beginPath();route.forEach((q,i)=>{const [a,b]=screen(q.x,q.z);i?c.lineTo(a,b):c.moveTo(a,b);});
   c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.stroke();
  }
 }
 function dot(x,z,r,color){let [a,b]=screen(x,z);c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fillStyle=color;c.fill();c.lineWidth=1.5*dpr;c.strokeStyle='#30251d';c.stroke();}
 function diamond(x,z,r,color){let [a,b]=screen(x,z);c.beginPath();c.moveTo(a,b-r);c.lineTo(a+r,b);c.lineTo(a,b+r);c.lineTo(a-r,b);c.closePath();c.fillStyle=color;c.fill();c.lineWidth=1.5*dpr;c.strokeStyle='#30251d';c.stroke();}
 function drop(x,z,r){let [a,b]=screen(x,z);c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a-r,b-r,a-r,b-2.4*r,a,b-2.4*r);c.bezierCurveTo(a+r,b-2.4*r,a+r,b-r,a,b);c.fillStyle='#56c3ff';c.fill();c.lineWidth=2*dpr;c.strokeStyle='#10293a';c.stroke();c.beginPath();c.arc(a,b-1.55*r,r*.3,0,7);c.fillStyle='#10293a';c.fill();}
 const places=[...cityPlaces,...cityExtras].filter(q=>!q.closed);
 if(large){
  mapSpots=places.map(q=>{const [x,y]=screen(q.x,q.z);return {q,x:x/dpr,y:y/dpr};});
  for(const q of places)diamond(q.x,q.z,6*dpr,visited.has(q.name)?'#9fe08a':'#f1d29a');
  if(stage===3)for(const q of PEOPLE)if(questState(q,known)!=='done'){const a=personSpot(q),[x,y]=screen(a.x,a.z);mapSpots.push({q:{x:a.x,z:a.z,w:0,d:0,name:q.name},x:x/dpr,y:y/dpr});}
 }else for(const q of places)diamond(q.x,q.z,4,visited.has(q.name)?'#9fe08a':'#f1d29a');
 if(goalPoint)diamond(goalPoint.x,goalPoint.z,(large?10:8)*dpr,'#ffb854');
 const mark=(x,z,text,col)=>{const [a,b]=screen(x,z),r=(large?9:7)*dpr;c.fillStyle=col;c.strokeStyle='#241708';c.lineWidth=2*dpr;c.beginPath();c.rect(a-r,b-r,2*r,2*r);c.fill();c.stroke();c.fillStyle='#fff';c.font='bold '+1.4*r+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(text,a,b+dpr);c.textBaseline='alphabetic';};
 if(large&&stage===3)for(const q of shopEntrances){mark(q.x,q.z,'N','#8a5a2b');const [x,y]=screen(q.x,q.z);mapSpots.push({q:{x:q.x,z:q.z,w:0,d:0,name:q.name},x:x/dpr,y:y/dpr});}
 if(hasCar()){for(const q of cars)if(q!==driving)mark(q.x,q.z,'A','#3f6f8a');mark(gasStation.x,gasStation.z,'B','#b23a2a');}
 for(const s of scenes())mark(s.at.x,s.at.z,'P','#2c4fa3');
 if(chase)mark(chase.safe.x,chase.safe.z,'P','#d0342c');
 for(const q of pins)drop(q.x,q.z,(large?(q===trackedPin()?10:7):6)*dpr);
 if(stage===3)for(const q of PEOPLE){const s=questState(q,known);if(s!=='done'){const a=personSpot(q);dot(a.x,a.z,(large?6:4)*dpr,s==='new'?'#d9a0ff':'#8fe07a');}}
 for(const q of activeQuests()){const a=questSpot(q);diamond(a.x,a.z,(large?9:7)*dpr,'#8fe07a');}
 if(large){
  // Scritte senza sovrapposizioni: prima meta e segnaposto, poi i luoghi, infine le vie dove c'è posto.
  const used=[];
  const put=(text,x,y,size,color,tries)=>{
   c.font=size*dpr+'px system-ui';const w=c.measureText(text).width+8*dpr,h=(size+5)*dpr;
   for(const [dx,dy] of tries){
    const bx=x+dx*(w/2+9*dpr)-w/2,by=y+dy*(h/2+10*dpr)-h/2;
    if(bx<2||by<2||bx+w>W-2||by+h>H-2||used.some(([ux,uy,uw,uh])=>bx<ux+uw&&bx+w>ux&&by<uy+uh&&by+h>uy))continue;
    used.push([bx,by,w,h]);c.textAlign='center';c.textBaseline='middle';c.lineWidth=4*dpr;c.lineJoin='round';c.strokeStyle='#2b2016';c.strokeText(text,bx+w/2,by+h/2);c.fillStyle=color;c.fillText(text,bx+w/2,by+h/2);return true;
   }
   return false;
  };
  const around=[[0,-1],[0,1],[1,0],[-1,0]];
  for(const s of mapSpots){const r=9*dpr;used.push([s.x*dpr-r/2,s.y*dpr-r/2,r,r]);}
  if(stage===3){
   for(const q of activeQuests()){const a=questSpot(q),[x,y]=screen(a.x,a.z);put('◆ '+q.title,x,y,13,'#b9f7a6',around);}
   for(const q of PEOPLE)if(questState(q,known)!=='done'){const a=personSpot(q),[x,y]=screen(a.x,a.z);put(q.name,x,y,12,'#e9c8ff',around);}
  }
  const order=places.slice().sort((a,b)=>(!!goalPoint&&rectGap(b.x,b.z,goalPoint)<1)-(!!goalPoint&&rectGap(a.x,a.z,goalPoint)<1)||(b.w*b.d||0)-(a.w*a.d||0));
  for(const q of order){const [x,y]=screen(q.x,q.z);put(q.name,x,y,14,goalPoint&&rectGap(q.x,q.z,goalPoint)<1?'#ffd27a':'#fff3da',around);}
  if(view.fit*view.zoom>1.3){
   const done=[];
   for(const r of cityStreets.filter(r=>!r.closed&&r.name))for(let i=1;i<r.points.length;i++){
    const a=r.points[i-1],b=r.points[i],m=screen((a.x+b.x)/2,(a.z+b.z)/2);
    if(Math.hypot(a.x-b.x,a.z-b.z)*scale<60*dpr||done.some(([n,x,y])=>n===r.name&&Math.hypot(x-m[0],y-m[1])<260*dpr))continue;
    if(put(r.name,m[0],m[1],11,'#d9d2c4',[[0,0]]))done.push([r.name,...m]);
   }
  }
  c.textBaseline='alphabetic';
 }
 let [px,py]=screen(mapP.x,mapP.z);
 c.save();c.translate(px,py);c.rotate(large?Math.PI/2-mapP.yaw:0);c.scale(dpr,dpr);
 c.beginPath();c.moveTo(0,-13);c.lineTo(9,9);c.lineTo(0,5);c.lineTo(-9,9);c.closePath();c.fillStyle='#fff2ae';c.strokeStyle='#352718';c.lineWidth=2;c.fill();c.stroke();c.restore();
 if(!large){
  // freccia sul bordo: indica da che parte andare
  const next=route.find(q=>Math.hypot(q.x-mapP.x,q.z-mapP.z)>7)||navTarget();
  if(next){
  const [nx,ny]=screen(next.x,next.z),a=Math.atan2(ny-H/2,nx-W/2);
  c.save();c.translate(W/2+Math.cos(a)*W*.39,H/2+Math.sin(a)*H*.39);c.rotate(a);
  c.beginPath();c.moveTo(17,0);c.lineTo(-7,-13);c.lineTo(-1,0);c.lineTo(-7,13);c.closePath();c.fillStyle=guideColor();c.strokeStyle='#241708';c.lineWidth=3;c.stroke();c.fill();c.restore();
  }
  c.font='bold 14px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f8e6c7';c.strokeStyle='#241708';c.lineWidth=3;
  const tx=W/2+Math.sin(-turn)*W*.43,ty=H/2-Math.cos(turn)*H*.43;c.strokeText('N',tx,ty);c.fillText('N',tx,ty);c.textBaseline='alphabetic';
 }
}
function redrawMap(){
 drawMap($('#bigMap'),true);$('#pinClear').hidden=!trackedPin();
 $('#mapKey').innerHTML=[['#ffc04d','Missione'],['#d9a0ff','Persona con un incarico'],['#8fe07a','Incarico preso'],['#56c3ff','Segnaposto'],['#2c4fa3','Polizia (P)'],['#8a5a2b','Negozi (N)'],...(hasCar()?[['#3f6f8a','Auto (A)'],['#b23a2a','Benzinaio (B)']]:[])].map(([col,name])=>'<i style="background:'+col+'"></i>'+name).join(' ');
 const bar=$('#mapTracks'),list=[['main','★ Missione'],...activeQuests().map(q=>['q:'+q.id,'◆ '+q.title]),...(hasCar()?[['gas','⛽ Benzinaio']]:[]),...pins.map((q,i)=>['pin:'+i,'● '+(q.name||'Punto '+(i+1))])];
 bar.replaceChildren(...list.map(([id,label])=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(id===track||id==='main'&&!trackedPin()&&!trackedQuest()));
  b.onclick=()=>{follow(id);routeAt=0;updateRoute(performance.now());redrawMap();};return b;
 }));
 $('#mapInfo').textContent=(track==='gas'?'Benzinaio':trackedPin()?'Segnaposto':trackedQuest()?'Incarico':'Missione')+(route.length>1?' · '+Math.round(routeLength())+' m a piedi':' · la meta si ricava dall’indizio')+'. Tocca la mappa per salvare un punto.';
}
function centerMap(){const m=insideShop||under.back||p;view.x=m.x;view.z=m.z;}
function zoomMap(f,sx,sy){
 const el=$('#bigMap'),w=el.clientWidth,h=el.clientHeight,old=view.fit*view.zoom;
 view.zoom=Math.max(1,Math.min(6/view.fit,view.zoom*f));const now=view.fit*view.zoom;
 if(sx!==undefined){view.z+=(sx-w/2)*(1/old-1/now);view.x+=(sy-h/2)*(1/old-1/now);}
 redrawMap();
}
function toggleMap(){
 if(treno)return;
 if(document.pointerLockElement)document.exitPointerLock();
 if(!mapOpen&&paused)return;
 mapOpen=!mapOpen;$('#mapPanel').hidden=!mapOpen;keys.clear();
 if(mapOpen){
  const el=$('#bigMap'),b=worldBounds();
  view.fit=Math.min(el.clientWidth/(b.maxZ-b.minZ),el.clientHeight/(b.maxX-b.minX));
  view.zoom=Math.max(1,Math.min(el.clientWidth,el.clientHeight)/230/view.fit);
  centerMap();routeAt=0;updateRoute(performance.now());redrawMap();$('#mapClose').focus();
 }
 else canvas.focus();
}
{
 const el=$('#bigMap'),pts=new Map();let moved=0;
 const at=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);if(!pts.size)moved=0;else moved=99;pts.set(e.pointerId,at(e));});
 el.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;const was=pts.get(e.pointerId),now=at(e),others=[...pts].filter(([i])=>i!==e.pointerId).map(x=>x[1]);
  pts.set(e.pointerId,now);moved+=Math.hypot(now[0]-was[0],now[1]-was[1]);
  if(others.length){const o=others[0],d0=Math.hypot(was[0]-o[0],was[1]-o[1]),d1=Math.hypot(now[0]-o[0],now[1]-o[1]);if(d0>10)zoomMap(d1/d0,(now[0]+o[0])/2,(now[1]+o[1])/2);}
  else{view.z-=(now[0]-was[0])/(view.fit*view.zoom);view.x-=(now[1]-was[1])/(view.fit*view.zoom);redrawMap();}
 });
 const end=e=>{
  if(!pts.delete(e.pointerId)||pts.size||moved>8||e.type!=='pointerup')return;
  const [x,y]=at(e),s=view.fit*view.zoom,hit=mapSpots.find(m=>Math.hypot(m.x-x,m.y-y)<22);
  setPin(hit?{x:hit.q.x,z:hit.q.z,w:hit.q.w,d:hit.q.d,name:hit.q.name}:{x:view.x+(y-el.clientHeight/2)/s,z:view.z+(x-el.clientWidth/2)/s});
  routeAt=0;updateRoute(performance.now());redrawMap();
 };
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('wheel',e=>{e.preventDefault();zoomMap(e.deltaY<0?1.2:1/1.2,...at(e));},{passive:false});
}
$('#zoomIn').onclick=()=>zoomMap(1.4);$('#zoomOut').onclick=()=>zoomMap(1/1.4);
$('#mapCenter').onclick=()=>{centerMap();redrawMap();};$('#pinClear').onclick=()=>{setPin(null);routeAt=0;updateRoute(performance.now());redrawMap();};
$('#mapBtn').onclick=toggleMap;$('#mapClose').onclick=toggleMap;$('#radarButton').onclick=toggleMap;
canvas.tabIndex=0;
$('#act').onclick=interact;
function toggleNight(){
 night=!night;nightChoice=night;
 $('#nightBtn').textContent=night?'Torna al giorno':'Anteprima notte';
 $('#menu').open=false;
 $('#nightBtn').setAttribute('aria-pressed',String(night));
}
$('#nightBtn').onclick=toggleNight;
{const b=document.createElement('button');b.type='button';const label=()=>b.textContent='Spaventi: '+(scares?'sì':'no');label();
 b.onclick=()=>{scares=!scares;try{localStorage.setItem('sesta-spaventi',scares?'si':'no');}catch{}label();};$('#nightBtn').after(b);}

const underHint=()=>p.x>1750?chapterHint(chapterHere(),room):p.x<1650?(under.presence.phase==='done'?'La porta in fondo alla corte è aperta.':under.presence.phase==='idle'?'C’è un fascicolo sulla sedia, accanto al telo. Guardi prima dov’è la nicchia illuminata, a destra.':'La nicchia a destra, quella con la luce. Cammini, e ci resti.'):
 under.taken?'Ha la pagina. La scala è in fondo al corridoio.':!caseNotes.has('register-2')?'Confronti i tre registri sui leggii. Uno elenca un numero che gli altri saltano.':'Il 06 sta tra il 05 e il 07, in alto. Spinga il carrello fin lì.';
$('#hint').onclick=()=>underground(p.x)?dialog('Virgilio · Auricolare',underHint(),'Ho capito'):hiddenGoal()?dialog('Virgilio · Auricolare',askHelp(),'Ho capito'):dialog('Virgilio · Auricolare',stage===0?'Il giornale è su una panca dentro la sala, a destra del passaggio. Segui la freccia: quando ci sei sopra compare «Leggi il giornale».':stage<3?'La borsa di Giulia è sul piazzale, sotto il lampione, subito fuori dall’uscita. La commissaria è lì accanto.':vecchiettiSpot()?(caseNotes.has('devil-match')?'Le croci di gesso sono sul marciapiede all’angolo del diavolo. Ci salga sopra, una per volta, e guardi nella vetrina.':'Segua la freccia «Diavolino»: la porta sotto la figura di bronzo, all’angolo di Palazzo Vecchietti.'):caseNotes.has('rogo-date')?'Il confronto sulla targa di Savonarola è registrato. Puoi proseguire verso '+cityTarget().name+'.':'Segui il rombo dorato sulla mappa verso '+cityTarget().name+'. Per il Diavolino cerca la figura all’angolo del palazzo e premi Spazio.','Continua');
$('#shareView').onclick=async()=>{
 $('#menu').open=false;
 if(insideShop||underground(p.x)){dialog('Condividi vista','Esci dal locale per condividere una vista della città.','Continua');return;}
 const url=new URL(location.href);
 url.search='';url.searchParams.set('vista',[p.x,p.z,p.yaw,p.pitch].map(n=>n.toFixed(3)).join(','));
 dialog('Copia il collegamento',url.href,'Continua');
 navigator.clipboard?.writeText(url.href).then(()=>{if($('#title').textContent==='Copia il collegamento')$('#title').textContent='Collegamento copiato';}).catch(()=>{});
};
$('#arrowBtn').onclick=()=>{$('#menu').open=false;toggleArrow();};
$('#arrowBtn').textContent=guided?'Freccia guida: sì':'Freccia guida: no';
$('#reset').onclick=()=>{$('#menu').open=false;restart();};
$('#prompt').onclick=interact;
$('#notes').onclick=notebook;$('#bag').onclick=backpack;
// --- menu iniziale (e di pausa) ---
let titleEl=null,wasPaused=true,keptSave=null,joyCapture=null;
const overlayButtons=()=>{
 const top=titleEl||($('#mapPanel').hidden?null:$('#mapPanel'))||($('#puzzle').hidden?null:$('#puzzle'))||(modal.hidden?null:modal);
 return top?[...top.querySelectorAll('button:not([disabled]),canvas[data-piece]')].filter(el=>el.offsetParent!==null||el.getClientRects().length):[];
};
function moveFocus(step){
 const all=overlayButtons();if(!all.length)return;
 let i=all.indexOf(document.activeElement);
 i=i<0?0:(i+step+all.length)%all.length;all[i].tabIndex=0;all[i].focus();
}
function closeTitle(){titleEl?.remove();titleEl=null;joyCapture=null;keys.clear();paused=wasPaused;if(!modal.hidden)$('#next').focus();}
function titleButtons(list){
 const box=titleEl.querySelector('#titleList');box.textContent='';
 for(const [label,fn] of list){const b=document.createElement('button');b.textContent=label;b.onclick=()=>fn(b);box.append(b);}
 box.querySelector('button')?.focus();
}
function titleMain(start){
 const audioLabel=()=>'Audio: '+($('#sound').classList.contains('off')?'no':'sì');
 let sure=false;
 titleButtons([
  ...(start&&keptSave?[['Continua',()=>{const kept=keptSave;closeTitle();resume(kept);}]]:[]),
  ...(start?[]:[['Riprendi',closeTitle]]),
  ['Nuova partita',b=>{
   if(start&&!keptSave){closeTitle();return;}
   if(!sure){sure=true;b.textContent='Sicuro? Il salvataggio si cancella';return;}
   closeTitle();modal.hidden=true;paused=false;restart();
  }],
  ['Comandi',()=>titleControls(start)],
  [audioLabel(),b=>{$('#sound').click();b.textContent=audioLabel();}]
 ]);
}
function titleControls(start){
 const pad=[...(navigator.getGamepads?.()||[])].find(Boolean);
 titleEl.querySelector('#titleHelp').textContent=pad?'Joystick collegato: '+pad.id.split('(')[0].trim():'Tastiera: WASD cammina (Maiusc corre), frecce o mouse trascinato guardano, Spazio agisce, I zaino, Tab taccuino, M mappa, Esc menu. Telefono: levetta per camminare, dito per guardare, la mano per agire. Joystick: collegalo e premi un tasto.';
 titleButtons([
  ...(pad?[['Riassegna i tasti del joystick',()=>learnJoy(start)],['Tasti di partenza',()=>{try{localStorage.removeItem('sesta-joy');}catch{}joySaved=null;titleEl.querySelector('#titleHelp').textContent='Ripristinati.';}]]:[]),
  ['Indietro',()=>{titleEl.querySelector('#titleHelp').textContent='';titleMain(start);}]
 ]);
}
// Si preme un tasto per volta: così va bene qualunque controller.
function learnJoy(start){
 const found={};let i=0,armed=false;
 const ask=()=>titleEl.querySelector('#titleHelp').textContent='Premi il tasto per: '+COMANDI[i][1]+' ('+(i+1)+' di '+COMANDI.length+')';
 titleButtons([['Annulla',()=>titleControls(start)]]);ask();
 joyCapture=on=>{
  if(!on.size){armed=true;return;}
  if(!armed)return;armed=false;
  found[COMANDI[i][0]]=[[...on][0]];
  if(++i<COMANDI.length){ask();return;}
  joyCapture=null;joySaved=found;try{localStorage.setItem('sesta-joy',JSON.stringify(found));}catch{}
  titleControls(start);titleEl.querySelector('#titleHelp').textContent='Tasti salvati.';
 };
}
function openTitle(start){
 if(titleEl)return;
 wasPaused=start?true:paused;paused=true;keys.clear();
 titleEl=document.createElement('div');titleEl.id='titleScreen';
 titleEl.innerHTML='<div><h1>La Sesta Stanza</h1><p>Un mistero a Firenze</p><div id="titleList"></div><p id="titleHelp" role="status"></p></div>';
 const art=typeof COVER_ART!=='undefined'?COVER_ART:{wide:'./art/nuovi/136_copertina_larga.png',tall:'./art/nuovi/134_copertina.png'};
 titleEl.style.setProperty('--wide','url('+art.wide+')');titleEl.style.setProperty('--tall','url('+art.tall+')');
 document.body.append(titleEl);titleMain(start);
}
// --- joystick ---
let joySaved=null,joyHeld=new Set(),joyBefore=new Set();
try{joySaved=JSON.parse(localStorage.getItem('sesta-joy'));}catch{}
const JOY_KEYS={su:'w',giu:'s',sinistra:'arrowleft',destra:'arrowright',passoS:'a',passoD:'d',run:'shift'};
function joyTick(){
 const pad=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!pad)return;
 const on=joyPressed(pad);
 if(joyCapture){joyCapture(on);joyBefore=joyActions(on,joyLayout(pad.id,joySaved));return;}
 const now=joyActions(on,joyLayout(pad.id,joySaved)),before=joyBefore,hit=a=>now.has(a)&&!before.has(a);
 joyBefore=now;
 const menuOpen=titleEl||mapOpen||!modal.hidden||!$('#puzzle').hidden;
 for(const [a,k] of Object.entries(JOY_KEYS)){
  if(now.has(a)&&!menuOpen){keys.add(k);joyHeld.add(k);}
  else if(joyHeld.has(k)){keys.delete(k);joyHeld.delete(k);}
 }
 if(menuOpen){
  if(hit('su')||hit('sinistra'))moveFocus(-1);
  if(hit('giu')||hit('destra'))moveFocus(1);
  if(hit('act')){const all=overlayButtons();if(all.includes(document.activeElement))document.activeElement.click();else moveFocus(1);}
  if(hit('map')&&mapOpen)toggleMap();
  if(hit('back')){
   if(titleEl){if(!wasPaused||modal.hidden===false)closeTitle();}
   else if(mapOpen)toggleMap();
   else if(!$('#puzzle').hidden)$('#pzClose')?.click();
   else if(!modal.hidden&&!document.querySelector('#caseChoices'))$('#next').click();
  }
  if(hit('menu')&&titleEl)closeTitle();
  return;
 }
 if(hit('act'))interact();
 if(hit('map'))toggleMap();
 if(hit('notes'))notebook();
 if(hit('bag'))backpack();
 if(hit('menu'))openTitle(false);
}
document.addEventListener('keydown',e=>{
 if(titleEl){
  if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();moveFocus(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);}
  else if(e.key==='Escape'&&!wasPaused)closeTitle();
  return;
 }
 if(e.key==='Escape'&&!mapOpen&&!paused){openTitle(false);return;}
 if(mapOpen){if(e.key==='Escape'||e.key.toLowerCase()==='m'){e.preventDefault();toggleMap();}return;}
 if(e.code==='KeyI'&&!paused){backpack();return;}
 if(e.key==='Tab'&&!paused){e.preventDefault();notebook();return;}
 if(e.key.toLowerCase()==='m'&&!paused){e.preventDefault();toggleMap();return;}
 if(paused){
  const choices=[...document.querySelectorAll('#caseChoices button')];
  if(choices.length&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();let i=choices.indexOf(document.activeElement);
   choices[(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+choices.length)%choices.length].focus();return;
  }
  if(e.key===' '||e.key==='Enter'){
   e.preventDefault();if(!e.repeat)(choices.includes(document.activeElement)?document.activeElement:$('#next')).click();
  }return;
 }
 let k=e.key.toLowerCase();
 if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){keys.add(k);e.preventDefault();}
 if(k===' '||k==='e'){e.preventDefault();if(!e.repeat)interact();}
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();stickReset();drag=null;});
canvas.onpointerdown=e=>{if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||paused)return;p.yaw+=(e.clientX-drag.x)*.004;p.pitch=Math.max(-.85,Math.min(.75,p.pitch-(e.clientY-drag.y)*.0025));drag={id:e.pointerId,x:e.clientX,y:e.clientY};};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)drag=null;};
// Levetta: avanti/indietro cammina, ai lati fa il passo laterale, spinta fino in fondo si corre.
// Lo sguardo si sposta trascinando lo schermo con l'altro dito.
const stick={f:0,r:0,id:null},pad3=$('#touch'),knob=$('#knob');
function stickSet(f,r){
 stick.f=f;stick.r=r;
 knob.style.transform='translate('+(r*37)+'px,'+(-f*37)+'px)';
 pad3.classList.toggle('run',Math.hypot(f,r)>.96);
}
function stickReset(){stick.id=null;stickSet(0,0);}
function stickAt(e){
 const box=pad3.getBoundingClientRect(),x=(e.clientX-box.left-box.width/2)/(box.width*.38),y=(e.clientY-box.top-box.height/2)/(box.height*.38),l=Math.max(1,Math.hypot(x,y));
 const dead=v=>Math.abs(v)<.18?0:v;
 stickSet(-dead(y/l),dead(x/l));
}
pad3.onpointerdown=e=>{if(stick.id!==null)return;e.preventDefault();stick.id=e.pointerId;try{pad3.setPointerCapture(e.pointerId);}catch{}stickAt(e);};
pad3.onpointermove=e=>{if(e.pointerId===stick.id)stickAt(e);};
pad3.onpointerup=pad3.onpointercancel=pad3.onlostpointercapture=e=>{if(e.pointerId===stick.id)stickReset();};
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{keys.clear();stickReset();drag=null;});
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
// Se il browser toglie la grafica a partita aperta, lo si dice invece di restare sul nero.
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();paused=true;
 const d=document.createElement('div');d.id='persa';d.style.cssText='position:fixed;inset:0;z-index:99;display:grid;place-content:center;gap:14px;padding:24px;text-align:center;background:#171719;color:#f1e4ce';
 d.innerHTML='<p>La grafica 3D si è interrotta.</p><button onclick="location.reload()" style="font:inherit;padding:10px 22px;border-radius:8px;cursor:pointer">Ricarica il gioco</button>';
 document.body.append(d);
});
function init(){
 if(!gl){
 document.body.innerHTML='<main style="max-width:30em;margin:18vh auto;padding:24px;font:17px/1.5 system-ui"><h1>Il gioco in 3D non può partire</h1><p>'+(/context loss|blocked/i.test(motivo3d)?'Il browser ha bloccato la grafica 3D di questo sito dopo un blocco della scheda video. Chiudi del tutto il browser (sul Mac: Cmd+Q) e riaprilo.':'Il browser in questo momento non concede la grafica 3D. Chiudi le altre schede del gioco e riprova; se non basta, chiudi e riapri il browser.')+'</p><p><button onclick="location.reload()" style="font:inherit;padding:10px 22px;border-radius:8px;cursor:pointer">Riprova</button></p><p>Serve un computer o un telefono con la scheda grafica attiva: nei browser remoti, senza, il gioco non può funzionare.</p></main>';
 throw Error('WebGL non disponibile');
}
 let prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,"attribute vec3 pos; attribute vec3 normal; attribute vec3 color; attribute float material;\nuniform vec3 eye; uniform vec3 offsetV; uniform vec3 rightV; uniform vec3 upV; uniform vec3 forwardV; uniform float aspect;\nvarying vec3 vColor; varying vec3 world; varying vec3 norm; varying float m; varying float light; varying float dist;\nvoid main(){vec3 d=pos+offsetV-eye;float z=dot(d,forwardV);gl_Position=vec4(dot(d,rightV)*1.25/aspect,dot(d,upV)*1.25,z*1.00004-.2,z);vColor=color;world=pos+offsetV;norm=normal;m=material;dist=length(d);light=.75+.23*abs(dot(normal,normalize(vec3(.4,.8,-.4))));}"));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,"precision highp float;\nuniform float nightMode; uniform sampler2D shade; uniform sampler2D paint; uniform sampler2D shop; uniform sampler2D details; uniform sampler2D facadeArt; uniform sampler2D propArt; uniform sampler2D landmarkArt; uniform sampler2D surfaceArt; vec4 surf(vec2 t){return texture2D(surfaceArt,vec2(t.x,t.y*.25));} uniform sampler2D monumentArt; uniform sampler2D heroArt; uniform sampler2D signArt; uniform sampler2D houseArt; uniform sampler2D vitaArt; uniform sampler2D criptaArt; uniform sampler2D arrediArt; uniform sampler2D monumentiArt;\nvarying vec3 vColor; varying vec3 world; varying vec3 norm; varying float m; varying float light; varying float dist;\nvoid main(){\n if(m>97.5&&m<98.5){ gl_FragColor=vec4(vColor,1.); return; }\n if(m>96.5&&m<97.5){ if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<.5)discard; gl_FragColor=vec4(.04,.03,.025,1.); return; }\n vec3 c=vColor;\n vec2 uv=abs(norm.y)>.6?world.xz:(abs(norm.x)>.6?world.zy:world.xy);\n if(m>85.5&&m<86.5){\n  vec4 ink=texture2D(signArt,vColor.xy); if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>92.5&&m<93.5){\n  vec4 ink=texture2D(arrediArt,vColor.xy); if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>94.5&&m<95.5){\n  vec4 ink=texture2D(monumentiArt,vec2(vColor.x,vColor.y*.5)); if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>95.5&&m<96.5){\n  vec4 ink=texture2D(monumentiArt,vColor.xy); if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>91.5&&m<92.5){\n  vec4 ink=texture2D(criptaArt,vColor.xy); if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>90.5&&m<91.5){\n  vec4 ink=texture2D(vitaArt,vColor.xy); if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>86.5&&m<90.5){\n  float s=floor(m-87.+.5); vec4 ink=texture2D(houseArt,(vec2(mod(s,2.),floor(s/2.))+vColor.xy)/2.);\n  if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>69.5&&m<85.5){\n  float s=floor(m-70.+.5); vec4 ink=texture2D(heroArt,(vec2(mod(s,4.),floor(s/4.))+vColor.xy)/vec2(4.,4.));\n  if(ink.a<.5)discard; c=ink.rgb;\n }else if(m>66.5&&m<67.5){\n  vec4 t67=texture2D(surfaceArt,vColor.xy); if(t67.a<.5) discard; c=t67.rgb;\n }else if(m>61.5&&m<66.5){\n  float k=floor(m-62.+.5); vec2 q=fract(k<.5?uv/1.6:(k<1.5?world.xz/1.4:(k<2.5?world.xz/3.4:world.xz/3.2)));\n  vec2 cell=k<.5?vec2(.5,0.):(k<1.5?vec2(.75,0.):(k<2.5?vec2(.5,.5):vec2(.75,.5)));\n  c=surf(cell+vec2(.002,.004)+q*vec2(.246,.492)).rgb*(k<1.5?1.:.82);\n  if(k>3.5)c=texture2D(surfaceArt,vec2(.001+fract(uv.x/4.4)*.248,.25+clamp(1.-world.y/4.4,.004,.996)*.125)).rgb*vec3(.97,.94,.88);\n }else if(m>57.5&&m<58.5){\n  vec2 q=fract(world.xz/3.2);\n  vec3 paving=surf(vec2(.5,1.)*vec2(q.x*.496+.002,q.y*.496+.002)).rgb;\n  c=mix(paving,vec3(.46,.43,.37),smoothstep(25.,110.,dist)*.75);\n }else if(m>56.5&&m<57.5){\n  vec4 ink=texture2D(monumentArt,vec2(vColor.x,.875+vColor.y*.125));\n  if(min(ink.r,min(ink.g,ink.b))>.78&&max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b))<.10)discard;\n  c=ink.rgb;\n }else if(m>55.5&&m<56.5){\n  vec4 ink=texture2D(monumentArt,vec2(vColor.x,.5+vColor.y*.375));\n  if(ink.a<.45)discard;c=ink.rgb;\n }else if(m>51.5&&m<55.5){\n  vec3 ink=texture2D(facadeArt,vColor.xy*.5+vec2(.5,0.)).rgb;\n  float tint=floor(m-52.+.5);\n  vec3 hue=tint<.5?vec3(1.,.92,.78):tint<1.5?vec3(.89,.94,.96):tint<2.5?vec3(1.,.83,.71):vec3(.91,.87,.80);\n  c=ink*hue;\n }else if(m>47.5&&m<51.5){\n  vec4 ink=texture2D(propArt,vColor.xy/vec2(3.,2.)+vec2(1./3.,0.));if(ink.a<.45)discard;\n  float tint=floor(m-48.+.5); c=ink.rgb; if(tint>.5){float l=dot(c,vec3(.30,.59,.11)); vec3 hue=tint<1.5?vec3(.38,.57,.60):tint<2.5?vec3(.70,.65,.49):vec3(.35,.43,.37);c=hue*l*1.65;}\n }else if(m>46.5&&m<47.5){\n  vec4 ink=texture2D(monumentArt,vec2(.25+vColor.x*.25,.25+vColor.y*.25));if(ink.a<.45)discard;c=ink.rgb;\n }else if(m>45.5&&m<46.5){\n  vec4 ink=texture2D(monumentArt,vec2(vColor.x*.25,.25+vColor.y*.25));if(ink.a<.45)discard;c=ink.rgb;\n }else if(m>44.5&&m<45.5){\n  vec4 ink=texture2D(monumentArt,vec2(.5+vColor.x*.5,vColor.y*.5));if(ink.a<.45)discard;c=ink.rgb;\n }else if((m>43.05&&m<43.4)||(m>43.6&&m<44.4)){\n  vec2 cellp=m>43.6?vec2(0.,0.):(m<43.2?vec2(1.,0.):vec2(0.,1.)); vec3 warm=vec3(1.); float size=m<43.2?3.2:(m<43.4?5.2:3.6);\n  vec2 at=(vec2(2048.,0.)+cellp*512.+2.+fract(world.xz/size)*508.)/vec2(4096.,4096.);\n  vec3 flat_=cellp.x>.5?vec3(.64,.64,.62):(cellp.y>.5?vec3(.68,.60,.47):vec3(.24,.24,.25));\n  c=mix(texture2D(signArt,at).rgb,flat_,smoothstep(14.,75.,dist))*warm;\n }else if(m>40.5&&m<44.5){\n  vec2 q=world.xz; float n=fract(sin(dot(floor(q*28.),vec2(12.9898,78.233)))*43758.5453);\n  if(m<41.5){\n   vec2 tile=vec2(q.x/.36+mod(floor(q.y/.24),2.)*.5,q.y/.24);\n   vec2 f=fract(tile);\n   float seam=min(min(f.x,1.-f.x),min(f.y,1.-f.y));\n   float stone=fract(sin(dot(floor(tile),vec2(41.7,93.1)))*4375.3);\n   c=vec3(.39,.36,.31)*(.86+.12*stone+.07*n)*mix(.82,1.,smoothstep(.015,.07,seam));\n  }\n  else if(m>43.05&&m<43.2){\n   vec2 tile=vec2(q.x/1.3+mod(floor(q.y/.65),2.)*.5,q.y/.65); vec2 f=fract(tile);\n   float seam=min(min(f.x,1.-f.x),min(f.y,1.-f.y));\n   c=vec3(.66,.66,.63)*(.95+.07*n)*mix(.72,1.,smoothstep(.008,.03,seam));\n  }\n  else if(m>43.2&&m<43.4){\n   vec2 tile=vec2(q.x/.46+mod(floor(q.y/.23),2.)*.5,q.y/.23); vec2 f=fract(tile);\n   float seam=min(min(f.x,1.-f.x),min(f.y,1.-f.y));\n   float stone=fract(sin(dot(floor(tile),vec2(41.7,93.1)))*4375.3); c=vec3(.69,.48,.34)*(.88+.14*stone+.06*n)*mix(.80,1.,smoothstep(.015,.07,seam));\n  }\n  else if(m<43.5){\n   float size=m<42.5?.78:.72; float depth=m<42.5?.48:.50; vec2 tile=vec2(q.x/size+mod(floor(q.y/depth),2.)*.5,q.y/depth); vec2 f=fract(tile);\n   float seam=min(min(f.x,1.-f.x),min(f.y,1.-f.y));\n   vec3 base=m<42.5?vec3(.55,.49,.39):vec3(.50,.44,.35);\n   float stone=fract(sin(dot(floor(tile),vec2(41.7,93.1)))*4375.3); c=base*(.87+.10*stone+.08*n)*mix(.78,1.,smoothstep(.006,.035,seam));\n  }else{c=vec3(.19,.20,.22)*(.90+.18*n);}\n }else if(m>39.5&&m<40.5){\n  vec4 ink=texture2D(monumentArt,vec2(vColor.x,.5+vColor.y*.5));if(ink.a<.45)discard; if(vColor.y>.75 && min(ink.r,min(ink.g,ink.b))>.70 && max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b))<.09)discard; c=ink.rgb;\n }else if(m>38.5&&m<39.5){\n  vec4 ink=texture2D(monumentArt,vec2(vColor.x*.5,vColor.y*.25));if(ink.a<.45)discard;c=ink.rgb;\n }else if(m>37.5&&m<38.5){\n  c=texture2D(shop,vColor.xy).rgb;\n }else if(m>31.5){\n  vec2 offset=m>34.5?vec2(0.,0.):(m<32.5?vec2(.5,0.):(m<33.5?vec2(0.,.5):vec2(.5,.5)));\n  c=texture2D(facadeArt,vColor.xy*.5+offset).rgb;\n }else if(m>30.5&&m<31.5){\n  c=texture2D(landmarkArt,vec2(vColor.x*.5,vColor.y)).rgb;\n }else if(m>25.5&&m<30.5){\n  float k=floor(m-25.+.5);\n  vec2 q=vec2(mod(k,3.),floor(k/3.));\n  vec4 ink=texture2D(propArt,vColor.xy/vec2(3.,2.)+q/vec2(3.,2.));\n  if(ink.a<.45)discard;\n  c=ink.rgb;\n }else if(m>3.5&&m<4.5){\n  c=vec3(1.,.88,.65);\n }else if(m>6.5&&m<7.5){\n  c=texture2D(shop,vec2((30.6-world.z)/13.2,1.-world.y/4.76)).rgb;\n }else if(m>7.5&&m<8.5){\n  vec2 q=vColor.xy;\n  c=texture2D(details,vec2(q.x*.5,q.y*.5)).rgb;\n }else if(m>8.5&&m<9.5){\n  vec2 q=vColor.xy;\n  c=texture2D(details,vec2(.5+q.x*.5,q.y*.5)).rgb;\n  }else if(m>24.5&&m<25.5){\n  vec4 ink=texture2D(landmarkArt,vec2(.5+vColor.x*.5,vColor.y));\n  if(ink.a<.45)discard;\n  c=ink.rgb;\n }else if(m>23.5&&m<24.5){\n  vec2 q=fract(world.xz/3.);\n  c=surf(vec2(.5,1.)*vec2(q.x*.496+.002,q.y*.496+.502)).rgb;\n }else if(m>21.5&&m<22.5){\n  vec4 ink=texture2D(landmarkArt,vec2(vColor.x*.5,vColor.y));\n  if(ink.a<.45)discard;\n  c=ink.rgb;\n }else if(m>20.5&&m<21.5){\n  vec4 ink=texture2D(propArt,vColor.xy/vec2(3.,2.));\n  if(ink.a<.45)discard;\n  c=ink.rgb;\n }else if(m>19.5&&m<20.5){\n  c=texture2D(facadeArt,vColor.xy*.5).rgb;\n }else if(m>15.5){\n  vec2 q=fract(uv/2.1);\n  vec3 grain=texture2D(paint,vec2(q.x*.496+.002,q.y*.996+.002)).rgb;\n  c*=.81+.28*dot(grain,vec3(.30,.59,.11));\n  c*=.94+.06*sin(uv.y*22.);\n }else if(m>14.5){\n  vec2 q=fract(world.xz/3.2);\n  c=texture2D(paint,vec2(q.x*.496+.502,q.y*.996+.002)).rgb*.80;\n }else if(m>13.5){\n  vec2 q=fract(uv/3.8);\n  vec3 grain=texture2D(paint,vec2(q.x*.496+.002,q.y*.996+.002)).rgb;\n  c*=.73+.42*dot(grain,vec3(.30,.59,.11));\n  float row=floor(uv.y/.72);\n  vec2 cell=fract(vec2(uv.x/1.5+mod(row,2.)*.5,uv.y/.72));\n  float seam=min(min(cell.x,1.-cell.x)*1.5,min(cell.y,1.-cell.y)*.72);\n  c*=mix(.72,1.,smoothstep(.008,.035,seam));\n  c*=.93+.07*sin(uv.y*8.)+.05*fract(sin(dot(floor(uv*35.),vec2(12.9,78.2)))*4375.);\n }else if(m>10.5){\n  float kind=clamp(floor(m-11.+.5),0.,2.);\n  float center=world.x<0. ? (kind<.5?56.5:68.9):62.7;\n  vec2 q=vec2((world.z-center)*(world.x>0.?-1.:1.)/3.7+.5,(3.45-world.y)/.4);\n  c=texture2D(details,vec2((kind+clamp(q.x,.01,.99))/3.,.5+clamp(q.y,.01,.99)*.5)).rgb;\n }else if(m>9.5){\n  float n=fract(sin(dot(floor(uv*42.),vec2(12.9898,78.233)))*4375.5);\n  c*=.64+n*.75;\n }else if((m>2.5&&m<4.5)||abs(m-1.)<.3||abs(m-6.)<.3){\n  bool floorMat=abs(m-1.)<.3||abs(m-6.)<.3;\n  vec2 q=fract(uv/(floorMat?3.2:3.8));\n  vec2 atlas=vec2(q.x*.496+(floorMat?.502:.002),q.y*.996+.002);\n  if(floorMat&&world.z>104.){\n   vec2 q2=fract(world.xz/3.2);\n   c=surf(vec2(.5,1.)*vec2(q2.x*.496+.002,q2.y*.496+.002)).rgb;\n  }else if(floorMat&&world.x<900.&&world.y>-.1){\n     vec2 q2=fract(world.xz/2.4);\n     c=surf(vec2(.502,.004)+q2*vec2(.246,.492)).rgb*(m>5.5?vec3(1.2,1.12,1.):vec3(.84,.81,.76));\n    }else c=mix(c,texture2D(paint,atlas).rgb,floorMat?.83:.79);\n }else if(abs(m-5.)<.3){\n  c+=vec3(.08,.11,.13)*pow(abs(sin(world.z*1.7+world.y*2.)),8.);\n }\n c*=m>3.5&&m<4.5?1.:mix(light, floor(light*8.)/8., .65);\n if(nightMode>.5){\n  float lit=0.;\n  if(m>31.5 && m<37.5 && c.b>c.r*.88 && max(c.r,max(c.g,c.b))<.55){lit=.48;}\n  c=c*vec3(.31,.39,.57)+vec3(1.,.61,.27)*lit;\n  if(m>3.5 && m<4.5)c=vec3(1.,.75,.41);\n }\n float fog=world.z<104.?smoothstep(20.,65.,dist)*.65:smoothstep(130.,1100.,dist)*.48;\n if(world.y<.3&&world.z>104.&&world.x<900.&&norm.y!=0.){vec2 su=vec2((world.x+200.)/1100.,(world.z-100.)/1100.); float om=texture2D(shade,su).a; c*=1.-om*(nightMode>.5?.18:.36);}\n c=mix(c,nightMode>.5?vec3(.075,.09,.15):vec3(.34,.32,.29),fog);\n gl_FragColor=vec4(c,1.);\n}"));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const monumentTex=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,monumentTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
 for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
 for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
 gl.uniform1i(gl.getUniformLocation(prog,'monumentArt'),0);
 function monumentImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
 function monumentSource(value,path){return value?Promise.resolve(value):fetch(path).then(r=>r.text()).then(s=>'data:image/png;base64,'+s.replace(/\s/g,''));}
 Promise.all([
  monumentSource(typeof MONUMENT_ASSET!=='undefined'?MONUMENT_ASSET:null,'./public/monuments/signoria.b64'),
  monumentSource(typeof MONUMENT_VIEWS!=='undefined'?MONUMENT_VIEWS:null,'./public/monuments/views.b64'),
  monumentSource(typeof PERSEUS_VIEWS!=='undefined'?PERSEUS_VIEWS:null,'./public/monuments/perseus.b64'),
  monumentSource(typeof URBAN_ART!=='undefined'?URBAN_ART:null,'./public/monuments/urban.b64'),
  monumentSource(typeof PORCELLINO_ART!=='undefined'?PORCELLINO_ART:null,'./public/monuments/porcellino.b64'),
  monumentSource(typeof BANDE_NERE_ART!=='undefined'?BANDE_NERE_ART:null,'./public/monuments/bande-nere.b64')
 ]).then(a=>Promise.all(a.map(monumentImage))).then(([old,views,perseus,urban,porcellino,bande])=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d');ctx.drawImage(old,0,0,1024,512);ctx.drawImage(urban,1024,0,1024,1024);
  ctx.drawImage(porcellino,0,512,512,512);ctx.drawImage(bande,512,512,512,512);
  ctx.drawImage(views,0,1024,2048,768);ctx.drawImage(perseus,0,1792,2048,256);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,monumentTex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
 }).catch(()=>{});
 const paintTex=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,paintTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([140,120,98,255]));
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.uniform1i(gl.getUniformLocation(prog,'paint'),1);
 // Shopfront illustration and the clock / departure-board artwork.
 function textureUnit(unit,source){
  let t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const upload=img=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof source==='string'){let im=new Image();im.onload=()=>upload(im);im.src=source;}else upload(source);
 }
 const detail=document.createElement('canvas');detail.width=1024;detail.height=1024;
 const g=detail.getContext('2d');
 g.fillStyle='#59452e';g.fillRect(0,0,512,512);
 g.fillStyle='#dec797';g.beginPath();g.arc(256,256,239,0,Math.PI*2);g.fill();
 g.strokeStyle='#352a21';g.lineWidth=7;g.stroke();
 for(let i=0;i<60;i++){
  let a=i*Math.PI/30;g.lineWidth=i%5?2:6;
  g.beginPath();g.moveTo(256+Math.sin(a)*210,256-Math.cos(a)*210);
  g.lineTo(256+Math.sin(a)*(i%5?199:184),256-Math.cos(a)*(i%5?199:184));g.stroke();
 }
 g.fillStyle='#352a21';g.font='bold 34px Georgia';g.textAlign='center';g.textBaseline='middle';
 for(let i=1;i<=12;i++){let a=i*Math.PI/6;g.fillText(String(i),256+Math.sin(a)*157,256-Math.cos(a)*157);}
 function hand(a,l,w){g.lineWidth=w;g.beginPath();g.moveTo(256,256);g.lineTo(256+Math.sin(a)*l,256-Math.cos(a)*l);g.stroke();}
 hand((9+47/60)*Math.PI/6,115,13);hand(47*Math.PI/30,176,8);
 g.beginPath();g.arc(256,256,12,0,Math.PI*2);g.fill();
 g.fillStyle='#20251f';g.fillRect(512,0,512,512);g.textAlign='left';g.fillStyle='#dfbd74';g.font='bold 36px Georgia';g.fillText('PARTENZE',542,49);
 g.font='25px monospace';
 ['09:52  BOLOGNA     8','10:00  ROMA       12','10:10  PISA        4','10:18  LUCCA       6','10:25  MILANO     10'].forEach((v,i)=>g.fillText(v,542,125+i*73));
 for(const [i,label] of ['EDICOLA','CAFFÈ','OSTERIA'].entries()){
  let x=i*1024/3;
  g.fillStyle=['#42271e','#582b20','#343b2a'][i];g.fillRect(x,512,1024/3,512);
  g.strokeStyle='#cba66a';g.lineWidth=7;g.strokeRect(x+12,535,1024/3-24,465);
  g.fillStyle='#f0d7a4';g.font='bold 49px Georgia';g.textAlign='center';g.textBaseline='middle';
  g.fillText(label,x+1024/6,770);
 }
 textureUnit(2,typeof SHOP_ASSET!=='undefined'?SHOP_ASSET:'./public/studio/shopfront.jpg');
 textureUnit(3,detail);
 gl.useProgram(prog);gl.uniform1i(gl.getUniformLocation(prog,'shop'),2);gl.uniform1i(gl.getUniformLocation(prog,'details'),3);
 // Remove only the background connected to each illustration's edges.
 function cutBackground(px,w,h){
  const d=px.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
  const tw=Math.floor(w/2),th=Math.floor(h/2);
  for(let ty=0;ty<2;ty++)for(let tx=0;tx<2;tx++){
   const x0=tx*tw,y0=ty*th,x1=x0+tw-1,y1=y0+th-1;
   let head=0,tail=0;
   function add(x,y){
    if(x<x0||x>x1||y<y0||y>y1)return;
    const k=y*w+x,j=k*4;
    if(seen[k])return;seen[k]=1;
    const r=d[j],g=d[j+1],b=d[j+2];
    if(r>115&&Math.max(r,g,b)-Math.min(r,g,b)<30){
     d[j+3]=0;queue[tail++]=k;
    }
   }
   for(let x=x0;x<=x1;x++){add(x,y0);add(x,y1);}
   for(let y=y0;y<=y1;y++){add(x0,y);add(x1,y);}
   while(head<tail){
    const k=queue[head++],x=k%w,y=Math.floor(k/w);
    add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1);
   }
  }
 }
 // Pack the six painted sprite sheets after removing their magenta backgrounds.
 function packSprites(first,tex,unit){
  const files=[
   typeof CAR_ART!=='undefined'?CAR_ART:null,typeof DEVIL_ART!=='undefined'?DEVIL_ART:null,
   typeof BIRD_ART!=='undefined'?BIRD_ART:null,typeof STATION_ART!=='undefined'?STATION_ART:null,
   typeof RAIL_ART!=='undefined'?RAIL_ART:null
  ];
  if(files.some(x=>!x))return;
  Promise.all(files.map(src=>new Promise((resolve,reject)=>{
   const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;
  }))).then(rest=>{
   const atlas=document.createElement('canvas');atlas.width=3072;atlas.height=2048;
   const out=atlas.getContext('2d'),layouts=[[3,3],[4,2],[3,2],[4,2],[3,3],[3,2]];
   [first,...rest].forEach((im,k)=>{
    const src=document.createElement('canvas');src.width=im.width;src.height=im.height;
    const c=src.getContext('2d');c.drawImage(im,0,0);
    const px=c.getImageData(0,0,src.width,src.height),d=px.data;
    for(let i=0;i<d.length;i+=4){
     if(d[i]>100&&d[i+2]>100&&d[i]>d[i+1]*1.3&&d[i+2]>d[i+1]*1.3)d[i+3]=0;
    }
    c.putImageData(px,0,0);
    const [cols,rows]=layouts[k],sw=src.width/cols,sh=src.height/rows;
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
     const x0=Math.floor(col*sw)+3,y0=Math.floor(row*sh)+3;
     const x1=Math.floor((col+1)*sw)-3,y1=Math.floor((row+1)*sh)-3;
     let l=x1,r=x0,t=y1,b=y0;
     for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(d[(y*src.width+x)*4+3]>200){
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
     }
     if(r<=l||b<=t)continue;
     const cw=1024/cols,ch=1024/rows;
     out.drawImage(src,l,t,r-l+1,b-t+1,
      (k%3)*1024+col*cw+cw*.008,Math.floor(k/3)*1024+row*ch+ch*.008,cw*.984,ch*.984);
    }
   });
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.activeTexture(gl.TEXTURE0);
  }).catch(()=>{});
 }
 function artTexture(unit,uniform,file,embedded,kind){
  const tex=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([145,119,88,255]));
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.uniform1i(gl.getUniformLocation(prog,uniform),unit);
  const im=new Image();
  im.onload=()=>{
   if(kind==='prop'){packSprites(im,tex,unit);return;}
   let source=im;
   if(kind){
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
    const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
    const pixels=ctx.getImageData(0,0,c.width,c.height),d=pixels.data;
    for(let i=0;i<d.length;i+=4){
     const r=d[i],g=d[i+1],b=d[i+2];
     if(kind==='prop'&&r>115&&b>115&&r>g*1.35&&b>g*1.35)d[i+3]=0;

    }
    if(kind==='land')cutBackground(pixels,c.width,c.height);
    ctx.putImageData(pixels,0,0);source=c;
   }
   if(kind==='land'&&typeof PLACE_ART!=='undefined'){
    const second=new Image();
    second.onload=()=>{
     const both=document.createElement('canvas');both.width=im.width*2;both.height=im.height;
     const ctx=both.getContext('2d');ctx.drawImage(source,0,0);
     const tmp=document.createElement('canvas');tmp.width=im.width;tmp.height=im.height;
     const tc=tmp.getContext('2d');tc.drawImage(second,0,0,tmp.width,tmp.height);
     const px=tc.getImageData(0,0,tmp.width,tmp.height),v=px.data;
     cutBackground(px,tmp.width,tmp.height);
     tc.putImageData(px,0,0);ctx.drawImage(tmp,im.width,0);
     gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,both);gl.activeTexture(gl.TEXTURE0);
    };second.src=PLACE_ART;
   }
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
   gl.activeTexture(gl.TEXTURE0);
  };
  im.src=embedded||('./public/illustrated/'+file+'.jpg');
 }
 // Le ombre: una mappa dall'alto, il sole viene da est-nord-est e le ombre cadono dall'altra parte.
 function shadeTexture(unit){
  const size=2048,k=size/1100,c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),P=(x,z)=>[(x+200)*k,(z-100)*k];
  const poly=pts=>{g.beginPath();pts.forEach(([x,z],i)=>g[i?'lineTo':'moveTo'](...P(x,z)));g.closePath();g.fill();};
  g.fillStyle=g.strokeStyle='#000';g.shadowColor='#000';g.shadowBlur=3;g.lineJoin='round';g.lineWidth=1.3*k;
  for(const {pts,h} of shadowCasters()){
   const far=pts.map(([x,z])=>[x-h*.32,z+h*.32]);
   for(let i=0;i<4;i++){const j=(i+1)%4;poly([pts[i],pts[j],far[j],far[i]]);}
   poly(far);poly(pts);g.stroke();
  }
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  gl.uniform1i(gl.getUniformLocation(prog,'shade'),unit);gl.activeTexture(gl.TEXTURE0);return tex;
 }
 // Pack the original art and the three four-elevation sheets into one GPU texture.
 function facadeAtlas(){
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([145,119,88,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'facadeArt'),4);gl.activeTexture(gl.TEXTURE0);
  const old=sheet('vecchio');
  async function sheet(name){
   if(typeof FACADE_SHEETS!=='undefined')return FACADE_SHEETS[name];
   const response=await fetch('./public/facade-sheets/'+name+'.b64');
   if(!response.ok)throw Error('Foglio facciate non disponibile');
   return 'data:image/jpeg;base64,'+(await response.text()).replace(/\s/g,'');
  }
  Promise.all([old,...['house','palace','church'].map(sheet)])
   .then(urls=>Promise.all(urls.map(url=>new Promise((resolve,reject)=>{
    const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url;
   })))).then(images=>{
    const atlas=document.createElement('canvas');atlas.width=atlas.height=2048;
    const ctx=atlas.getContext('2d');
    images.forEach((im,i)=>ctx.drawImage(im,(i%2)*1024,Math.floor(i/2)*1024,1024,1024));
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);gl.activeTexture(gl.TEXTURE0);
   }).catch(e=>console.error('Atlante facciate',e));
 }
 facadeAtlas();
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
  gl.uniform1i(gl.getUniformLocation(prog,'signArt'),9);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof SIGN_ART!=='undefined')img.src=SIGN_ART;
  else fetch('./public/facade-sheets/segni.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([145,119,88,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'heroArt'),8);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof HERO_ART!=='undefined')img.src=HERO_ART;
  else fetch('./public/facade-sheets/nuove.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([145,119,88,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'houseArt'),11);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof HOUSE_ART!=='undefined')img.src=HOUSE_ART;
  else fetch('./public/facade-sheets/case.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([145,119,88,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'vitaArt'),12);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof VITA_ART!=='undefined')img.src=VITA_ART;
  else fetch('./public/facade-sheets/vita.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,100,80,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'criptaArt'),13);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof CRIPTA_ART!=='undefined')img.src=CRIPTA_ART;
  else fetch('./public/facade-sheets/cripta.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,100,80,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'arrediArt'),14);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof ARREDI_ART!=='undefined')img.src=ARREDI_ART;
  else fetch('./public/facade-sheets/arredi.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 {const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
  for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,100,80,255]));
  gl.uniform1i(gl.getUniformLocation(prog,'monumentiArt'),15);
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof MONUMENTI_ART!=='undefined')img.src=MONUMENTI_ART;
  else fetch('./public/facade-sheets/monumenti.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());
  gl.activeTexture(gl.TEXTURE0);}
 // le 16 unità sono tutte occupate: la 10 fa da colline per il cielo e da ombre per la città
const shadeTex=shadeTexture(10);
artTexture(5,'propArt','props',typeof PROP_ART!=='undefined'?PROP_ART:null,'prop');
 artTexture(6,'landmarkArt','landmarks',typeof LAND_ART!=='undefined'?LAND_ART:null,'land');
 artTexture(7,'surfaceArt','surfaces',typeof SURFACE_ART!=='undefined'?SURFACE_ART:null,null);
 gl.activeTexture(gl.TEXTURE0);
 const paintImg=new Image();
 paintImg.onload=()=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,paintTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paintImg);gl.activeTexture(gl.TEXTURE0);};
 paintImg.src=typeof PAINT_ASSET!=='undefined'?PAINT_ASSET:'./public/studio/painted-materials.jpg';
 let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 let data=buildStation();gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(const [name,n,offset] of [['pos',3,0],['normal',3,12],['color',3,24],['material',1,36]]){
  let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,offset);
 }
 const nightUniform=gl.getUniformLocation(prog,'nightMode');
 let u=Object.fromEntries(['eye','rightV','upV','forwardV','aspect','offsetV'].map(n=>[n,gl.getUniformLocation(prog,n)]));

 const sp=gl.createProgram();
 gl.attachShader(sp,shader(gl.VERTEX_SHADER,'attribute vec3 pos; attribute vec2 uv; uniform vec3 eye; uniform vec3 rightV; uniform vec3 upV; uniform vec3 forwardV; uniform float aspect; varying vec2 tc; void main(){vec3 d=pos-eye;float z=dot(d,forwardV);gl_Position=vec4(dot(d,rightV)*1.25/aspect,dot(d,upV)*1.25,z*1.00004-.2,z);tc=uv;}'));
 gl.attachShader(sp,shader(gl.FRAGMENT_SHADER,'precision mediump float; uniform sampler2D sheet; uniform float nightMode; uniform float soft; varying vec2 tc; void main(){vec4 c=texture2D(sheet,tc);if(soft>.5){gl_FragColor=vec4(0.,0.,0.,c.a);return;}if(c.a<.45)discard;if(nightMode>.5)c.rgb*=vec3(.46,.51,.66);gl_FragColor=c;}'));
 gl.linkProgram(sp);if(!gl.getProgramParameter(sp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(sp));
 const su=Object.fromEntries(['eye','rightV','upV','forwardV','aspect','nightMode'].map(n=>[n,gl.getUniformLocation(sp,n)]));
 const sa=gl.getAttribLocation(sp,'pos'),ta=gl.getAttribLocation(sp,'uv'),softU=gl.getUniformLocation(sp,'soft');
 // Painted landmarks remain anchored at every viewing distance.
 const sb=gl.createBuffer(),tex=gl.createTexture();let ready=false;
 gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const crowdTex=gl.createTexture();let crowdReady=false;
 gl.bindTexture(gl.TEXTURE_2D,crowdTex);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const crowd=new Image();crowd.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,crowdTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,crowd);crowdReady=true;};
 if(typeof CROWD_ART!=='undefined')crowd.src=CROWD_ART;
 else fetch('./public/illustrated/crowd.b64').then(r=>r.text()).then(s=>{crowd.src='data:image/png;base64,'+s.replace(/\s/g,'');});
 const cleanerTex=gl.createTexture();let cleanerReady=false;
 gl.bindTexture(gl.TEXTURE_2D,cleanerTex);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const cleaner=new Image();cleaner.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,cleanerTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cleaner);cleanerReady=true;};
 cleaner.src=typeof CLEANER_ASSET!=='undefined'?CLEANER_ASSET:'./public/studio/cleaner-turn.png';
 const img=new Image();
 img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);ready=true;};
 img.src=typeof INSPECTOR_ASSET!=='undefined'?INSPECTOR_ASSET:'./public/studio/inspector-turn.png';
 const actorNames=['padre','teresa','nico','sara','addetto','pendolare','studentessa','anziano','turista','commerciante','vigile','vanni','neri','vieri','poliziotto','scientifica','soglia'];
 const actorTextures=actorNames.map(name=>{
  const texture=gl.createTexture(),entry={texture,ready:false};
  const image=new Image();
  image.onload=()=>{
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);entry.ready=true;
  };
  if(typeof ACTOR_ART!=='undefined')image.src=ACTOR_ART[name];
  else fetch('./public/actors/'+name+'.b64').then(r=>r.text()).then(t=>{image.src='data:image/png;base64,'+t.replace(/\s/g,'')});
  return entry;
 });
 // An angular panorama stays on the horizon when the player turns.
 const sky=gl.createProgram();
 gl.attachShader(sky,shader(gl.VERTEX_SHADER,`
 attribute vec2 corner; varying vec2 uv;
 void main(){uv=corner;gl_Position=vec4(corner,1.,1.);}
 `));
 gl.attachShader(sky,shader(gl.FRAGMENT_SHADER,`
 precision highp float; varying vec2 uv;
 uniform vec3 forward, right, up;uniform float aspect,night;uniform sampler2D hills;
 float hash(float x){return fract(sin(x*127.1+31.7)*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;
  return mix(mix(hash(n*.013),hash((n+1.)*.013),f.x),mix(hash((n+57.)*.013),hash((n+58.)*.013),f.x),f.y);}
 void main(){
  vec3 ray=normalize(forward+right*uv.x*aspect/1.25+up*uv.y/1.25);
  float a=atan(ray.x,ray.z)/6.2831853+.5;
  float elev=asin(clamp(ray.y,-1.,1.));
  vec3 horizon=mix(vec3(.77,.70,.60),vec3(.18,.20,.27),night);
  vec3 zenith=mix(vec3(.34,.53,.74),vec3(.035,.05,.11),night);
  vec3 col=mix(horizon,zenith,smoothstep(0.,.9,elev));
  // Nuvole, sole e due file di colline intorno alla città.
  vec2 cp=ray.xz/(max(ray.y,0.)+.16)*1.3;
  float cl=noise(cp)*.55+noise(cp*2.3)*.3+noise(cp*5.1)*.15;
  cl=smoothstep(.50,.76,cl)*smoothstep(.02,.2,elev);
  col=mix(col,mix(vec3(.97,.92,.84),vec3(.20,.22,.30),night),cl*.85);
  float sun=max(dot(ray,normalize(vec3(.45,.38,.80))),0.);
  col+=mix(vec3(1.,.82,.52),vec3(.55,.60,.72),night)*(pow(sun,900.)*(1.-night*.3)+pow(sun,18.)*.16*(1.-night))*(1.-cl*.6);
  if(night>.5){vec2 st=floor(vec2(a*900.,elev*300.));col+=step(.9975,hash(st.x*13.1+st.y*71.7))*(1.-cl)*.7*smoothstep(.1,.3,elev);}
  float farHill=.085+.022*sin(a*25.132)+.012*sin(a*69.115);
  if(elev<farHill)col=mix(vec3(.50,.56,.60),vec3(.10,.12,.19),night);
  float hill=.050+.018*sin(a*37.699+2.)+.012*sin(a*81.681)+.005*sin(a*251.327);
  if(elev<hill)col=mix(vec3(.38,.43,.32),vec3(.09,.12,.14),night)*(.94+.12*noise(vec2(a*400.,elev*220.)));
  if(elev>-.05&&elev<.14){
   vec4 h=texture2D(hills,vec2(abs(fract(a*3.)*2.-1.),clamp((.14-elev)/.19,0.,1.)));
   col=mix(col,h.rgb*mix(vec3(1.),vec3(.22,.26,.40),night),h.a);
  }
  for(int j=0;j<2;j++){
   float n=float(j),count=256.+n*128.;
   float x=fract(a*count),id=mod(floor(a*count),count);
   float roof=.012+n*.006+hash(id+n*53.)*(.032+n*.012);
   float top=roof+(.5-abs(x-.5))*.012;
   if(elev<top&&elev>-.10){
    col=mix(vec3(.49,.39,.29)*( .78+hash(id+8.)*.30),vec3(.18,.16,.17),night);
    if(elev>roof-.003)col*=.72;
    float win=step(.24,fract(x*3.))*step(fract(x*3.),.67)*step(.3,fract(elev*105.))*step(fract(elev*105.),.72);
    col=mix(col,mix(vec3(.28,.28,.25),vec3(.85,.55,.24),night),win*.72);
   }
  }
  gl_FragColor=vec4(col,1.);
 }`));
 gl.linkProgram(sky);
 if(!gl.getProgramParameter(sky,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(sky));
 const skyCorner=gl.getAttribLocation(sky,'corner'),skyBuf=gl.createBuffer();
 const hillTex=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,hillTex);
 for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
 for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
 {const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,hillTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.activeTexture(gl.TEXTURE0);};
  if(typeof HILL_ART!=='undefined')img.src=HILL_ART;
  else fetch('./public/facade-sheets/colline.b64').then(r=>r.text()).then(t=>img.src='data:image/webp;base64,'+t.trim());}
 gl.activeTexture(gl.TEXTURE0);
 gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const skyU=Object.fromEntries(['forward','right','up','aspect','night'].map(k=>[k,gl.getUniformLocation(sky,k)]));
 function drawSky(sy,cy,sp,cp,aspect){
  gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,hillTex);gl.activeTexture(gl.TEXTURE0);gl.useProgram(sky);gl.uniform1i(gl.getUniformLocation(sky,'hills'),10);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);
  gl.enableVertexAttribArray(skyCorner);gl.vertexAttribPointer(skyCorner,2,gl.FLOAT,false,0,0);
  gl.uniform3f(skyU.forward,sy*cp,sp,cy*cp);gl.uniform3f(skyU.right,cy,0,-sy);
  gl.uniform3f(skyU.up,-sy*sp,cp,-cy*sp);gl.uniform1f(skyU.aspect,aspect);gl.uniform1f(skyU.night,night?1:0);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(skyCorner);gl.enable(gl.DEPTH_TEST);
  gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,shadeTex);gl.activeTexture(gl.TEXTURE0);
 }
 function sprites(w,h,sy,cy,spitch,cp,time){
  gl.useProgram(sp);gl.uniform1f(su.nightMode,night?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindBuffer(gl.ARRAY_BUFFER,sb);
  for(const [a,n,off] of [[sa,3,0],[ta,2,12]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,20,off);}
  gl.uniform3f(su.eye,p.x,driving?1.3:1.65,p.z);gl.uniform3f(su.rightV,cy,0,-sy);
  gl.uniform3f(su.upV,-sy*spitch,cp,-cy*spitch);gl.uniform3f(su.forwardV,sy*cp,spitch,cy*cp);gl.uniform1f(su.aspect,w/h);
  const standing=sheetPeople();
  shadows(standing);
  for(let type=0;type<actorNames.length;type++){
   const name=actorNames[type],entry=actorTextures[type],atlas=actorBounds[name];
   if(!entry.ready)continue;
   gl.bindTexture(gl.TEXTURE_2D,entry.texture);
   const verts=[];
   const extraActors=stage>=1&&!underground(p.x)&&Math.hypot(p.x-VANNI.x,p.z-VANNI.z)<30?
    [{x:VANNI.x,z:VANNI.z,type:11,heading:Math.atan2(p.x-VANNI.x,p.z-VANNI.z),step:0,walking:false},{x:5.3,z:45.7,type:15,heading:Math.atan2(p.x-5.3,p.z-45.7),step:0,walking:false}]:[];
   const who=openStep();
   if(who?.who==='vanni'){const s=spotFor(who);extraActors.push({x:s.x,z:s.z,type:11,heading:s.heading,step:0,walking:false});}
   if(underground(p.x)&&p.x>2350){
    const stand=(x,z,type)=>({x,z,type,heading:Math.atan2(p.x-x,p.z-z),step:0,walking:false}),x0=CHAPTERS[9].x;
    if(!caseNotes.has('chapter9'))extraActors.push(stand(x0+PROPS[9].neri[0],PROPS[9].neri[1],12));if(room.stage>=1)extraActors.push(stand(x0+PROPS[9].vieri[0],PROPS[9].vieri[1],13));
   }
   if(!underground(p.x)){
    for(const [i,o] of officers().entries())if(Math.hypot(p.x-o.x,p.z-o.z)<60)extraActors.push({x:o.x,z:o.z,type:i%2&&!chase?15:14,heading:Math.atan2(p.x-o.x,p.z-o.z),step:0,walking:false});
    if(chase)extraActors.push({x:chase.x,z:chase.z,type:16,heading:Math.atan2(p.x-chase.x,p.z-chase.z),step:time*7,walking:chase.t>1.5});
   }
   for(const walker of [...sceneWalkers(time,p),...extraActors,...vigili]){
    const {x,z,heading,step}=walker;
    if(walker.type!==type)continue;
    // un passante praticamente addosso alla telecamera coprirebbe tutto lo schermo
    if(walker.walking!==false&&walker.type!==16&&Math.hypot(x-p.x,z-p.z)<1.25)continue;
    const angle=Math.atan2(p.x-x,p.z-z)-heading;
    const oct=((Math.round(angle/(Math.PI/4))%8)+8)%8,row=oct<=4?oct:8-oct,mirror=oct>4;
    const frame=walker.walking===false?1:Math.floor(step*2/Math.PI)%4,cell=atlas.cells[row*4+frame];
    if(!cell)continue;
    const height=1.72+(type===0?.08:type===2?-.08:0),width=height*cell.w/cell.h;
    const dx=cy*width/2,dz=-sy*width/2,bob=Math.abs(Math.sin(step))*.012;
    const l=cell.x/atlas.w,r=(cell.x+cell.w)/atlas.w,top=cell.y/atlas.h,bot=(cell.y+cell.h)/atlas.h;
    const u0=mirror?r:l,u1=mirror?l:r;
    const g=ground(x,z)+bob,pts=[[x-dx,g+height,z-dz,u0,top],[x+dx,g+height,z+dz,u1,top],
     [x+dx,g,z+dz,u1,bot],[x-dx,g,z-dz,u0,bot]];
    for(const i of [0,1,2,0,2,3])verts.push(...pts[i]);
   }
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);
   gl.drawArrays(gl.TRIANGLES,0,verts.length/5);
  }
  drawPeople(cy,sy,standing);
 }
 // Chi sta fermo ad aspettare: informatori, incarichi e il pensionato. Quattro viste dipinte,
 // con un verso fisso (spalle al luogo): girandogli attorno si vedono fianchi e schiena.
 const ground=(x,z)=>underground(x)||z<104?0:quota(x,z);
 const vigili=[];
 function sheetPeople(){
  const out=[];vigili.length=0;if(underground(p.x))return out;
  const facing=(s,name)=>{const q=placeOf(name);return Math.atan2(s.x-q.x,s.z-q.z);};
  const step=openStep();
  if(step&&typeof step.who==='number'){const s=spotFor(step);out.push({x:s.x,z:s.z,heading:s.heading,art:0,i:step.who});}
  if(step?.who==='vieri'){const s=spotFor(step);out.push({x:s.x,z:s.z,heading:s.heading,art:1,i:13});}
  if(stage===3)for(const [i,q] of PEOPLE.entries()){
   if(q.id==='vigile'){const a=personSpot(q);if(Math.hypot(p.x-a.x,p.z-a.z)<60)vigili.push({x:a.x,z:a.z,type:10,heading:facing(a,q.place),step:0,walking:false});continue;}const s=personSpot(q);if(Math.hypot(p.x-s.x,p.z-s.z)<60)out.push({x:s.x,z:s.z,heading:facing(s,q.place),art:1,i:i>2?i-1:i});
  }
  return out;
 }
 const sheets=[INFORMANTS_ART,PEOPLE_ART].map(src=>{
  const t={tex:gl.createTexture(),ready:false},image=new Image();
  image.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.tex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
   for(const a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR);
   t.ready=true;};
  image.src=src;return t;
 });
 function drawPeople(cy,sy,list){
  for(const q of list){
   const sheet=sheets[q.art];if(!sheet.ready)continue;
   const view=((Math.round((Math.atan2(p.x-q.x,p.z-q.z)-q.heading)/(Math.PI/2))%4)+4)%4;
   const h=1.76,w=h/2,dx=cy*w/2,dz=-sy*w/2;
   // informatori: una colonna a persona, una riga a vista; gente: due persone per riga, viste in fila
   const l=q.art?((q.i%2)*1024+view*256)/2048:q.i/8,r=q.art?((q.i%2)*1024+(view+1)*256)/2048:(q.i+1)/8;
   const top=q.art?Math.floor(q.i/2)/8:view/4,bot=q.art?(Math.floor(q.i/2)+1)/8:(view+1)/4;
   const g=ground(q.x,q.z),pts=[[q.x-dx,g+h,q.z-dz,l,top],[q.x+dx,g+h,q.z+dz,r,top],[q.x+dx,g,q.z+dz,r,bot],[q.x-dx,g,q.z-dz,l,bot]];
   const verts=[];for(const i of [0,1,2,0,2,3])verts.push(...pts[i]);
   gl.bindTexture(gl.TEXTURE_2D,sheet.tex);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6);
  }
 }
 // Un'ombra morbida sotto i piedi di ognuno: senza, le figure sembrano sospese.
 const blob=gl.createTexture();
 {const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),f=g.createRadialGradient(32,32,4,32,32,31);
  f.addColorStop(0,'rgba(0,0,0,.55)');f.addColorStop(.6,'rgba(0,0,0,.32)');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(0,0,64,64);
  gl.bindTexture(gl.TEXTURE_2D,blob);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  for(const a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR);}
 function shadows(standing){
  const feet=[...standing,...vigili,...sceneWalkers(performance.now()/1000,p)];
  if(!underground(p.x)){
   feet.push(...officers());if(chase)feet.push(chase);
   if(stage>=1)feet.push(VANNI,{x:5.3,z:45.7});const who=openStep();if(who?.who==='vanni')feet.push(spotFor(who));
  }
  const verts=[];
  for(const q of feet){
   if(Math.hypot(p.x-q.x,p.z-q.z)>45)continue;const n=.46,y=ground(q.x,q.z)+.012;
   const pts=[[q.x-n,y,q.z-n,0,0],[q.x+n,y,q.z-n,1,0],[q.x+n,y,q.z+n,1,1],[q.x-n,y,q.z+n,0,1]];
   for(const i of [0,1,2,0,2,3])verts.push(...pts[i]);
  }
  if(!verts.length)return;
  gl.uniform1f(softU,1);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
  gl.bindTexture(gl.TEXTURE_2D,blob);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,verts.length/5);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(softU,0);
 }
 const lifeBuf=gl.createBuffer();
 let lifeTime=-1,lifeData=new Float32Array();
 const carViews=new Map();
 const staticBuf=buf;
 function bindStatic(){
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,monumentTex);
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);
  for(const [name,n,offset] of [['pos',3,0],['normal',3,12],['color',3,24],['material',1,36]]){
   let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,offset);
  }
 }
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.48,.52,.55,1);
 return (w,h,time)=>{
  const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  bindStatic();gl.uniform1f(nightUniform,night?1:0);
  gl.clearColor(...(night?[.07,.09,.16,1]:[.48,.52,.55,1]));
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  drawSky(sy,cy,sp,cp,w/h);bindStatic();
  gl.uniform3f(u.eye,p.x,driving?1.3:1.65,p.z);gl.uniform3f(u.rightV,cy,0,-sy);
  gl.uniform3f(u.upV,-sy*sp,cp,-cy*sp);gl.uniform3f(u.forwardV,sy*cp,sp,cy*cp);
  gl.uniform1f(u.aspect,w/h);gl.uniform3f(u.offsetV,0,0,0);
  gl.drawArrays(gl.TRIANGLES,0,data.length/10);
  {
   gl.bindBuffer(gl.ARRAY_BUFFER,lifeBuf);
   if(Math.floor(time*20)!==lifeTime){
    lifeTime=Math.floor(time*20);
    const extra=new Mesh();
    if(underground(p.x)){if(p.x>1750)chapterDynamic(extra,p,room,time);else dungeonDynamic(extra,p,under,time);}
    else if(caseNotes.has('devil-match')&&!caseNotes.has('chapter1'))for(const m of marks()){
     for(let k=-22;k<=22;k++)for(const v of [1,-1])extra.box(m.x+k*.017,.14,m.z+k*.017*v,.05,.012,.05,[.95,.93,.86]);
    }
    bagnaVolto(caseNotes.has('volto-dante'));
    const city=underground(p.x)?[]:cityLifeMesh(time,p,carViews,night,myCars().filter(c=>c!==driving),[...tapes(),...wallTapes()]);
    if(!underground(p.x))for(const w of sceneWalkers(time,p))if(Math.hypot(w.x-p.x,w.z-p.z)<45)extra.oval(w.x,.15,w.z,.34,.003,.34,[0,0,0],97);
    lifeData=new Float32Array(city.length+extra.v.length);lifeData.set(city);lifeData.set(extra.v,city.length);
    gl.bufferData(gl.ARRAY_BUFFER,lifeData,gl.DYNAMIC_DRAW);
   }
   for(const [name,n,off] of [['pos',3,0],['normal',3,12],['color',3,24],['material',1,36]]){
    let a=gl.getAttribLocation(prog,name);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,off);
   }
   gl.drawArrays(gl.TRIANGLES,0,lifeData.length/10);
  }
  sprites(w,h,sy,cy,sp,cp,time);
 };
}
try{
 let render=init(),last=0;
 vagoneGL=creaVagone(gl,typeof VAGONE_ART!=='undefined'?VAGONE_ART:{});
 function frame(t){
  let dt=Math.min(.04,(t-last)/1000||0);last=t;
  underTick(dt,t);
  autosave(t);
  atmosphere(t);
  hail(t);
  driveTick(dt,t);
  nightTick(dt);
  giveKeys();
  joyTick();
  if((paused||mapOpen)&&stick.id!==null)stickReset();
  if(treno&&vagoneGL){
   const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   if(trenoTick(w,h)){requestAnimationFrame(frame);return;}
  }
  if(!paused&&!mapOpen&&!driving){
   let down=k=>keys.has(k)?1:0;
   p.yaw+=(down('arrowright')-down('arrowleft'))*dt*1.7;
   p.pitch=Math.max(-.85,Math.min(.75,p.pitch+(down('arrowup')-down('arrowdown'))*dt*1.1));
   let f=down('w')-down('s')||stick.f,r=down('d')-down('a')||stick.r,l=Math.max(1,Math.hypot(f,r)),v=dt*((keys.has('shift')||Math.hypot(stick.f,stick.r)>.96||(chase&&matchMedia('(pointer:coarse)').matches))&&!(room.escape==='run'&&room.stamina<=0&&underground(p.x))?(chase?5.2:5):2.7)/l;
   move((Math.sin(p.yaw)*f+Math.cos(p.yaw)*r)*v,(Math.cos(p.yaw)*f-Math.sin(p.yaw)*r)*v);
  }
  let d=Math.min(devicePixelRatio||1,1.5),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  render(w,h,t/1000);
  if(t-lastMapDraw>100){updateRoute(t);drawMap($('#radar'));$('#dist').textContent=route.length>1?Math.round(routeLength())+' m':'MAPPA';lastMapDraw=t;}
  if(audio&&trainGain){
   let trainZ=-1.6-27*(1+Math.cos(t/1000*.12));
   trainGain.gain.setTargetAtTime(.05+.22/(1+Math.abs(trainZ-p.z)*.12),audio.currentTime,.5);
   if(!paused&&soundOn&&t-lastChime>45000){lastChime=t;chime();}
  }
  goal.textContent=stage===0?'Il giornale, nell’atrio':stage<3?'La borsa di Giulia, sul piazzale':stage===3?(hiddenGoal()?riddleFor(nextChapter()):cityTarget().name):'Prologo concluso';
  const objective=goal.textContent;
  const nearbyShop=insideShop?null:(stage===0?stationShopEntrances:stage===3?shopEntrances:[]).find(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.9);
  const stopNear=nearStop(6);
  if(stopNear){busKnown.add(stopNear.id);}
  if(insideShop)goal.textContent='Spazio · Alla porta si esce';
  else if(nearStop())goal.textContent='Spazio · Prendi l’autobus';
  else if(nearbyShop)goal.textContent='Spazio · Entra in '+nearbyShop.name;
  $('#zone').textContent=p.z<12?'Banchina · 18:47':p.z<38?'Atrio · 18:49':p.z<52?'Piazzale · 18:52':p.z<104?'Strade di Firenze':streetAt(p.x,p.z);
  if(p.z>=130&&cityStreets.some(r=>r.name===$('#zone').textContent&&roadMode(r)==='pedestrian'))$('#zone').textContent+=' · zona pedonale';
  if(insideShop)$('#zone').textContent=insideShop.name;
  $('#radarWrap').hidden=underground(p.x)||!!insideShop;
  if(underground(p.x)&&p.x>1750){
   const n=chapterHere(),up=pendingStep(n,known),c=CHAPTERS[n];$('#zone').textContent='Sotterranei · '+c.title;
   goal.textContent=Math.abs(p.x-c.x)<1.3&&p.z<=-c.hz+1.25?'Spazio · Risali in città':up?.need&&known(up.need)?'Risali: '+up.place:chapterGoal(n,room);
  }else if(underground(p.x)){
   const court=p.x<1650;
   $('#zone').textContent=court?'Sotterranei · La corte':'Sotterranei · Gli inventari';
   goal.textContent=court?(under.presence.phase==='done'?'Raggiungi la porta':under.presence.phase==='idle'?'Guarda il fascicolo sulla sedia':'Riparati'):under.taken?'Risali dalla scala in fondo':'Trova il faldone mancante';
  }else if(onMark()>=0)goal.textContent='Spazio · Guarda nella vetrina';
  else if(atStep(openStep()))goal.textContent='Spazio · Indaga: '+openStep().title;
  else if(stage===3&&nearErrand())goal.textContent='Spazio · '+nearErrand().steps[personStep(nearErrand(),known)].title;
  else if(stage===3&&nearReturn())goal.textContent='Spazio · Parla con '+nearReturn().name;
  else if(atEntrance()&&ready(nextChapter(),known))goal.textContent='Spazio · Scendi nei sotterranei';
  else if(!atStep(openStep())&&doneHere().length)goal.textContent='Spazio · Torna nei sotterranei';
  else if(!storyHere()&&nearErrand())goal.textContent='Spazio · '+nearErrand().steps[personStep(nearErrand(),known)].title;
  else if(!storyHere()&&nearPerson())goal.textContent='Spazio · Parla con '+nearPerson().name;
  else if(!storyHere()&&nearAgent())goal.textContent='Spazio · Parla con la polizia';
  else if(!storyHere()&&nearCar())goal.textContent='Spazio · Sali in auto';
  if(driving)goal.textContent=Math.abs(driving.speed)<1?(atPump()?'Spazio · Benzinaio':'Spazio · Scendi'):objective;
  if(!underground(p.x)&&!insideShop){
   if(stage===0&&distance()<=3.3)goal.textContent='Spazio · Leggi il giornale';
   else if((stage===1||stage===2)&&Math.hypot(p.x-4,p.z-45.3)<2.8)goal.textContent='Spazio · Apri la borsa';
  }
  bussola();
  const underGoal=goal.textContent;
  if(underground(p.x)&&p.x<1750){const qui=underSpot();if(qui)goal.textContent='Spazio · '+qui.label;}
  else if(!underground(p.x)&&!insideShop&&!driving&&stage===3&&!caseNotes.has('devil-match')&&Math.hypot(p.x-devilCorner().x,p.z-devilCorner().z)<=3.2)goal.textContent='Spazio · Osserva il diavolo di bronzo';
  // Il suggerimento d'azione sta in basso, l'obiettivo resta in alto.
  const action=/^Spazio/.test(goal.textContent)?goal.textContent.replace(/^Spazio( · | )/,''):'';
  if(action)goal.textContent=underground(p.x)?underGoal:objective;
  if($('#prompt').dataset.t!==action){$('#prompt').dataset.t=action;$('#promptText').textContent=action;$('#prompt').hidden=!action;}
  if(!underground(p.x)&&p.z>=104&&dayPhase()!=='mattina'||night&&!underground(p.x))$('#zone').textContent+=' · '+(night?'notte':dayPhase());
  requestAnimationFrame(frame);
 }
 const requestedZone=new URLSearchParams(location.search).get('zona');
 const stationViews={
  binari:{x:1,z:-9,yaw:-Math.PI/2},
  raccordo:{x:0,z:13.6,yaw:-Math.PI/2},
  atrio:{x:0,z:17,yaw:Math.PI},
  botteghe:{x:0,z:24,yaw:Math.PI/2},
  piazzale:{x:0,z:44,yaw:Math.PI}
 };
 const savedView=new URLSearchParams(location.search).get('vista')?.split(',').map(Number);
 if(savedView?.length===4&&savedView.every(Number.isFinite)&&stationStand(savedView[0],savedView[1])){
  const [x,z,yaw,pitch]=savedView;
  p={x,z,yaw,pitch:Math.max(-1.35,Math.min(1.35,pitch))};
  stage=z>=104?3:z>=46?1:0;modal.hidden=true;paused=false;
 }else if(Object.hasOwn(stationViews,requestedZone)){
  const q=stationViews[requestedZone];
  p={...q,pitch:0};modal.hidden=true;paused=false;
 }else if(requestedZone==='corte'||requestedZone==='inventari'){
  stage=3;p={...devilCorner(),x:devilCorner().x+2.2,yaw:0,pitch:0};modal.hidden=true;paused=false;
  caseNotes.add('devil-match');under.back={x:p.x,z:p.z,yaw:0};
  if(requestedZone==='corte')enterCourt();else{caseNotes.add('chapter1');visited.add('Palazzo Vecchietti');enterArchive();}
 }else if(/^cap[3-9]$/.test(requestedZone||'')){
  const n=+requestedZone.slice(3);stage=3;modal.hidden=true;paused=false;
  for(let k=1;k<n;k++)caseNotes.add('chapter'+k);
  for(let k=3;k<=n;k++)for(const s of CASE[k])if(!s.need)caseNotes.add(s.id);
  for(const k of ['devil-match','neri-page','report','transfers','altered'])if(n>8||k==='devil-match'||k==='neri-page')caseNotes.add(k);
  const q=cityPlaces.find(q=>q.name===entryName(n)),s=safeSpawn(q.x-q.w/2-1.5,q.z);
  p={x:s.x,z:s.z,yaw:0,pitch:0};enterChapter(n);
 }else if(['signoria','duomo','centro'].includes(requestedZone)){
  const q=requestedZone==='signoria'?cityPlaces.find(q=>q.name==='Rogo di Savonarola'):
   requestedZone==='duomo'?cityPlaces.find(q=>q.name==='Duomo'):{x:0,z:105};
  const proposed=requestedZone==='signoria'?{x:q.x-8,z:q.z-10}:
   requestedZone==='duomo'?{x:q.x+23,z:q.z-43}:{x:0,z:105};
  const safe=safeSpawn(proposed.x,proposed.z);
  if(!safe){intro();}else{
   stage=3;p={...safe,yaw:Math.atan2(q.x-safe.x,q.z-safe.z),pitch:requestedZone==='duomo'?.12:-.1};
   modal.hidden=true;paused=false;
  }
 }else{
  intro();
  const kept=loadSave();keptSave=kept?.pos?kept:null;
  openTitle(true);
 }
 requestAnimationFrame(frame);
 $('#carico')?.remove();
}catch(e){$('#carico')?.remove();dialog('Visualizzazione non disponibile',String(e),'Riprova',()=>location.reload());}
