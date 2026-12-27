import {buildStation} from './geometry.js';
const $=s=>document.querySelector(s), canvas=$('#view');
const gl=canvas.getContext('webgl',{antialias:true});
const modal=$('#modal'),goal=$('#goal');
let stage=0,p={x:1,z:-9,yaw:0,pitch:0},keys=new Set(),drag=null,paused=true;
function dialog(t,b,label,fn){
 paused=true;keys.clear();$('#title').textContent=t;$('#body').textContent=b;
 $('#next').textContent=label;$('#next').onclick=()=>{modal.hidden=true;paused=false;fn?.();};
 modal.hidden=false;$('#next').focus();
}
function intro(){dialog('L’ultimo arrivo','Santa Maria Novella, 09:47. Sei Andrea Rinaldi, consulente della Questura. Cerca il giornale sulle panche nell’atrio, poi raggiungi la foto sul lampione. WASD per muoverti, frecce o trascina per guardare.','Scendi dal treno');}
function canStand(x,z){
 if(z < -11 || z > 51 || x < -7.7 || x > 11.6)return false;
 if(z<11.6)return x>=-1.25&&x<=3.65;
 if(z<12.5 || z>37.5&&z<38.6)return Math.abs(x)<2.7;
 if(z<38)return Math.abs(x)<7.6 && !(x>2.1&&x<3.6&&z>17&&z<23.2);
 return x>=-11.6 && Math.hypot(x-4,z-46)>.55;
}
function move(dx,dz){
 if(canStand(p.x+dx,p.z))p.x+=dx;
 if(canStand(p.x,p.z+dz))p.z+=dz;
}
function distance(){return stage===0?Math.hypot(p.x-2.65,p.z-20):Math.hypot(p.x-4,p.z-46);}
function interact(){
 if(paused)return;
 if(distance()>2.5){dialog('Troppo lontano','Avvicinati al punto indicato dalla freccia.','Continua');return;}
 if(stage===0){
 stage=1;dialog('Il giornale','La cronaca parla della scomparsa dello storico Paolo Neri. Un appunto rimanda al fascicolo della Questura. Vanni conferma l’incarico. Sul margine leggi «Non sto più seguendo la mappa. Seguo solo quello che manca.»','Esci sul piazzale');
 }else if(stage===1){
 stage=2;dialog('Una foto sul lampione','Una stampa è fissata al palo. Mostra un angolo di Firenze. Sul retro trovi scritto Palazzo Vecchietti.','Comunica a Vanni',()=>{stage=3;dialog('Fine del prologo','Vanni ha ricevuto l’indirizzo. Il prossimo riferimento è il Diavolino di Palazzo Vecchietti.','Torna alla scena');});
 }else dialog('Prologo concluso','Hai comunicato l’indirizzo a Vanni. Puoi ancora esplorare la scena.','Esplora');
}
$('#act').onclick=interact;
$('#hint').onclick=()=>dialog('Virgilio · Auricolare',stage===0?'Il giornale è sulla panca a destra, dentro la sala. Segui il passaggio centrale.':'Il lampione è sul piazzale oltre l’uscita, sulla destra.','Continua');
$('#reset').onclick=()=>{stage=0;p={x:1,z:-9,yaw:0,pitch:0};intro();};
document.addEventListener('keydown',e=>{
 if(paused){
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)$('#next').click();}return;
 }
 let k=e.key.toLowerCase();
 if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){keys.add(k);e.preventDefault();}
 if(k===' '||k==='e'){e.preventDefault();if(!e.repeat)interact();}
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(!drag||paused)return;p.yaw+=(e.clientX-drag.x)*.004;p.pitch=Math.max(-1.35,Math.min(1.35,p.pitch-(e.clientY-drag.y)*.004));drag={x:e.clientX,y:e.clientY};};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
for(const b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k);};
 b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.k);
}
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function init(){
 if(!gl)throw Error('WebGL non disponibile');
 let prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,"attribute vec3 pos; attribute vec3 normal; attribute vec3 color; attribute float material;\nuniform vec3 eye; uniform vec3 rightV; uniform vec3 upV; uniform vec3 forwardV; uniform float aspect;\nvarying vec3 vColor; varying vec3 world; varying vec3 norm; varying float m; varying float light; varying float dist;\nvoid main(){vec3 d=pos-eye;float z=dot(d,forwardV);gl_Position=vec4(dot(d,rightV)*1.25/aspect,dot(d,upV)*1.25,z*1.002-.15,z);vColor=color;world=pos;norm=normal;m=material;dist=length(d);light=.75+.23*abs(dot(normal,normalize(vec3(.4,.8,-.4))));}"));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,"precision mediump float;\nuniform sampler2D paint;\nvarying vec3 vColor; varying vec3 world; varying vec3 norm; varying float m; varying float light; varying float dist;\nvoid main(){\n vec3 c=vColor;\n vec2 uv=abs(norm.y)>.6?world.xz:(abs(norm.x)>.6?world.zy:world.xy);\n if((m>2.5&&m<4.5)||m==1.||m==6.){\n  bool floorMat=m==1.||m==6.;\n  vec2 q=fract(uv/(floorMat?3.2:3.8));\n  vec2 atlas=vec2(q.x*.496+(floorMat?.502:.002),q.y*.996+.002);\n  vec3 pigment=texture2D(paint,atlas).rgb;\n  c=mix(c,pigment,floorMat?.83:.79);\n }else if(m==5.){\n  c+=vec3(.08,.11,.13)*pow(abs(sin(world.z*1.7+world.y*2.)),8.);\n }\n c*=light;\n float fog=smoothstep(20.,65.,dist)*.65;\n c=mix(c,vec3(.34,.32,.29),fog);\n gl_FragColor=vec4(c,1.);\n}"));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const paintTex=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,paintTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([140,120,98,255]));
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.uniform1i(gl.getUniformLocation(prog,'paint'),1);
 gl.activeTexture(gl.TEXTURE0);
 const paintImg=new Image();
 paintImg.onload=()=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,paintTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paintImg);gl.activeTexture(gl.TEXTURE0);};
 paintImg.src=typeof PAINT_ASSET!=='undefined'?PAINT_ASSET:'./public/studio/painted-materials.jpg';
 let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 let data=buildStation();gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(const [name,n,offset] of [['pos',3,0],['normal',3,12],['color',3,24],['material',1,36]]){
  let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,offset);
 }
 let u=Object.fromEntries(['eye','rightV','upV','forwardV','aspect'].map(n=>[n,gl.getUniformLocation(prog,n)]));

 const sp=gl.createProgram();
 gl.attachShader(sp,shader(gl.VERTEX_SHADER,'attribute vec3 pos; attribute vec2 uv; uniform vec3 eye; uniform vec3 rightV; uniform vec3 upV; uniform vec3 forwardV; uniform float aspect; varying vec2 tc; void main(){vec3 d=pos-eye;float z=dot(d,forwardV);gl_Position=vec4(dot(d,rightV)*1.25/aspect,dot(d,upV)*1.25,z*1.002-.15,z);tc=uv;}'));
 gl.attachShader(sp,shader(gl.FRAGMENT_SHADER,'precision mediump float; uniform sampler2D sheet; varying vec2 tc; void main(){vec4 c=texture2D(sheet,tc);if(c.a<.45)discard;gl_FragColor=c;}'));
 gl.linkProgram(sp);if(!gl.getProgramParameter(sp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(sp));
 const su=Object.fromEntries(['eye','rightV','upV','forwardV','aspect'].map(n=>[n,gl.getUniformLocation(sp,n)]));
 const sa=gl.getAttribLocation(sp,'pos'),ta=gl.getAttribLocation(sp,'uv');
 const sb=gl.createBuffer(),tex=gl.createTexture();let ready=false;
 gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const img=new Image();
 img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);ready=true;};
 img.src=typeof INSPECTOR_ASSET!=='undefined'?INSPECTOR_ASSET:'./public/studio/inspector-turn.png';
 function sprites(w,h,sy,cy,spitch,cp){
  if(!ready)return;
  gl.useProgram(sp);gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindBuffer(gl.ARRAY_BUFFER,sb);
  for(const [a,n,off] of [[sa,3,0],[ta,2,12]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,20,off);}
  gl.uniform3f(su.eye,p.x,1.65,p.z);gl.uniform3f(su.rightV,cy,0,-sy);
  gl.uniform3f(su.upV,-sy*spitch,cp,-cy*spitch);gl.uniform3f(su.forwardV,sy*cp,spitch,cy*cp);gl.uniform1f(su.aspect,w/h);
  let verts=[];
  for(const [x,z,dir] of [[3,4,0],[ -3,25,2],[0,42,4]]){
   let angle=Math.atan2(p.x-x,p.z-z)-dir*Math.PI/4;
   let idx=(Math.round(angle/(Math.PI/4))+16)%8;
   let l=idx/8,r=(idx+1)/8,dx=cy*.42,dz=-sy*.42;
   let pts=[[x-dx,1.85,z-dz,l,0],[x+dx,1.85,z+dz,r,0],[x+dx,.015,z+dz,r,1],[x-dx,.015,z-dz,l,1]];
   for(const i of [0,1,2,0,2,3])verts.push(...pts[i]);
  }
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,verts.length/5);
 }
 const staticBuf=buf;
 function bindStatic(){
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);
  for(const [name,n,offset] of [['pos',3,0],['normal',3,12],['color',3,24],['material',1,36]]){
   let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,offset);
  }
 }
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.34,.32,.29,1);
 return (w,h)=>{
  const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  bindStatic();gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(u.eye,p.x,1.65,p.z);gl.uniform3f(u.rightV,cy,0,-sy);
  gl.uniform3f(u.upV,-sy*sp,cp,-cy*sp);gl.uniform3f(u.forwardV,sy*cp,sp,cy*cp);
  gl.uniform1f(u.aspect,w/h);gl.drawArrays(gl.TRIANGLES,0,data.length/10);sprites(w,h,sy,cy,sp,cp);
 };
}
try{
 let render=init(),last=0;
 function frame(t){
  let dt=Math.min(.04,(t-last)/1000||0);last=t;
  if(!paused){
   let down=k=>keys.has(k)?1:0;
   p.yaw+=(down('arrowright')-down('arrowleft'))*dt*1.7;
   p.pitch=Math.max(-1.35,Math.min(1.35,p.pitch+(down('arrowup')-down('arrowdown'))*dt*1.4));
   let f=down('w')-down('s'),r=down('d')-down('a'),l=Math.hypot(f,r)||1,v=dt*(keys.has('shift')?4.8:2.5)/l;
   move((Math.sin(p.yaw)*f+Math.cos(p.yaw)*r)*v,(Math.cos(p.yaw)*f-Math.sin(p.yaw)*r)*v);
  }
  let d=Math.min(devicePixelRatio||1,1.5),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  render(w,h);
  let tx=stage===0?2.65:4,tz=stage===0?20:46;
  let angle=Math.atan2(tx-p.x,tz-p.z)-p.yaw;angle=Math.atan2(Math.sin(angle),Math.cos(angle));
  goal.textContent=(stage===0?'Giornale in atrio':stage===1?'Foto sul lampione':'Prologo concluso')+' · '+Math.round(distance())+' m '+(Math.abs(angle)<.35?'↑':angle>0?'→':'←');
  $('#zone').textContent=p.z<12?'Banchina · 09:47':p.z<38?'Atrio · 09:49':'Piazzale · 09:51';
  requestAnimationFrame(frame);
 }
 intro();requestAnimationFrame(frame);
}catch(e){dialog('Visualizzazione non disponibile',String(e),'Riprova',()=>location.reload());}
