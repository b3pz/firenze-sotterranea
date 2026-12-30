// Il vagone del prologo: una stanza a sé, con il suo disegnatore. Metri; x<0 è il lato del nostro posto.
export function creaVagone(gl,art){
 const prog=gl.createProgram();
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
 gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec3 pos; attribute vec2 uv; attribute float luce; uniform vec3 eye,rightV,upV,forwardV; uniform float aspect; varying vec2 tc; varying float l; void main(){vec3 d=pos-eye;float z=dot(d,forwardV);gl_Position=vec4(dot(d,rightV)*1.25/aspect,dot(d,upV)*1.25,z*1.00004-.05,z);tc=uv;l=luce;}'));
 gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float; uniform sampler2D t; varying vec2 tc; varying float l; void main(){vec4 c=texture2D(t,tc);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*l,1.);}'));
 gl.linkProgram(prog);
 const U=n=>gl.getUniformLocation(prog,n),u={eye:U('eye'),rightV:U('rightV'),upV:U('upV'),forwardV:U('forwardV'),aspect:U('aspect')};
 const A=['pos','uv','luce'].map(n=>gl.getAttribLocation(prog,n)),buf=gl.createBuffer(),tex={},pronte=new Set();
 for(const [k,src] of Object.entries(art)){
  const t=tex[k]=gl.createTexture(),img=new Image();
  img.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   // il paesaggio è 2048x512 e si ripete a specchio
   const wrap=k==='paesaggio'?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);pronte.add(k);};
  img.src=src;
 }
 const L=6.4,W=1.6,H=2.4;
 // Le cose sul tavolino: centro, larghezza, profondità.
 const cose={fascicolo:[-1.27,.09,.25,.33],nota:[-.98,.13,.19,.26],telefono:[-.77,-.02,.1,.19],cartolina:[-1.0,-.17,.24,.16]};
 const punti={...Object.fromEntries(Object.entries(cose).map(([k,[x,z]])=>[k,[x,.775,z]])),cappotto:[-.86,.82,.66]};
 let quads=[];
 // a,b,c,d: in alto a sinistra, in alto a destra, in basso a destra, in basso a sinistra, per chi guarda
 const q=(k,a,b,c,d,uv=[0,0,1,1],luce=1)=>quads.push({k,pts:[a,b,c,d],uv,luce});
 const sedile=(x0,x1,z,verso)=>{
  // verso: +1 guarda a +z, -1 a -z. Davanti, schiena e il fianco sul corridoio.
  const h=1.18,f=z+verso*.2,r=z-verso*.22,aisle=Math.abs(x0)<Math.abs(x1)?x0:x1;
  const piano=(k,zz,dir,luce)=>{const a=dir>0?x1:x0,b=dir>0?x0:x1;q(k,[a,h,zz],[b,h,zz],[b,0,zz],[a,0,zz],[0,0,1,1],luce);};
  piano('davanti',f,verso,1);piano('dietro',r,-verso,.92);
  const za=z-.34,zb=z+.34;
  // visto dal corridoio; il disegno "fianco" guarda a sinistra di chi osserva o a destra secondo il verso
  const sinistra=aisle>0?zb:za,destra=aisle>0?za:zb; // lato corridoio
  const guardaDestra=(verso>0)===(destra>sinistra);
  q(guardaDestra?'fianco2':'fianco',[aisle,h,sinistra],[aisle,h,destra],[aisle,0,destra],[aisle,0,sinistra],guardaDestra?[1,0,0,1]:[0,0,1,1],.9);
 };
 function scena(t,prog01,fermo,presi){
  quads=[];
  // fuori: il paesaggio lontano scorre piano verso Firenze, la massicciata corre
  const c=.16+.66*prog01,corsa=fermo?0:t*1.7;
  for(const s of [-1,1]){
   const x=s*3.1,u0=c-11/14,u1=c+11/14,a=s<0?-11:11,b=-a;
   q('paesaggio',[x,3.1,a],[x,3.1,b],[x,-.7,b],[x,-.7,a],[u0,0,u1,1],1.04);
   const xx=s*2.7,v=fermo?0:corsa%2;
   q('paesaggio',[xx,.38,a],[xx,.38,b],[xx,-.7,b],[xx,-.7,a],[v,.86,v+6,1],.95);
   // le pareti: tre finestrini per lato, quello di mezzo è il nostro
   for(const m of [-1.5,-.5,.5]){const z0=m*L/1.5,z1=z0+L/1.5,za=s<0?z0:z1,zb=s<0?z1:z0;q('parete',[s*W,H,za],[s*W,H,zb],[s*W,0,zb],[s*W,0,za]);}
  }
  for(let z=-L;z<L-.1;z+=W*2){
   q('pavimento',[-W,0,z+W*2],[W,0,z+W*2],[W,0,z],[-W,0,z],[0,0,1,1],.9);
   q('soffitto',[-W,H,z],[W,H,z],[W,H,z+W*2],[-W,H,z+W*2]);
  }
  for(const s of [-1,1]){const z=s*L,a=s>0?-W:W;q('porta',[a,H,z],[-a,H,z],[-a,0,z],[a,0,z]);}
  // gli altri posti
  for(const z of [-5,-3.4,3.4,5])for(const s of [-1,1])sedile(s<0?-1.56:.52,s<0?-.52:1.56,z,z<0?1:-1);
  for(const z of [-1.7,1.7]){sedile(.52,1.56,z<0?-1.05:1.05,z<0?1:-1);}
  // il nostro scompartimento: tavolino, posto di fronte col cappotto, schienale del nostro
  sedile(-1.56,-.52,-1.02,1);
  const h=1.28;
  q(presi.has('cappotto')?'davanti':'fronte',[-1.58,h,.82],[-.5,h,.82],[-.5,0,.82],[-1.58,0,.82]);
  q('dietro',[-.5,1.18,1.08],[-1.56,1.18,1.08],[-1.56,0,1.08],[-.5,0,1.08]);
  q('tavolo',[-1.6,.76,.36],[-.55,.76,.36],[-.55,.76,-.34],[-1.6,.76,-.34]);
  q('tavolo',[-1.6,.76,-.34],[-.55,.76,-.34],[-.55,.71,-.34],[-1.6,.71,-.34],[.1,.9,.9,1],.6);
  for(const [k,[x,z,w,d]] of Object.entries(cose))if(!presi.has(k))
   q(k,[x-w/2,.772,z+d/2],[x+w/2,.772,z+d/2],[x+w/2,.772,z-d/2],[x-w/2,.772,z-d/2],[0,0,1,1],1.05);
 }
 function draw(cam,w,h,t,prog01,fermo,presi){
  const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch);
  scena(t,prog01,fermo,presi);
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);
  gl.viewport(0,0,w,h);gl.clearColor(.08,.06,.05,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const scossa=fermo?0:Math.sin(t*13)*.0035+Math.sin(t*7.3)*.0025;
  gl.uniform3f(u.eye,cam.x,cam.y+scossa,cam.z);gl.uniform3f(u.rightV,cy,0,-sy);
  gl.uniform3f(u.upV,-sy*sp,cp,-cy*sp);gl.uniform3f(u.forwardV,sy*cp,sp,cy*cp);gl.uniform1f(u.aspect,w/h);
  const attivi=gl.getParameter(gl.MAX_VERTEX_ATTRIBS),accesi=[];
  for(let i=0;i<attivi;i++)if(gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_ENABLED)){accesi.push(i);gl.disableVertexAttribArray(i);}
  A.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,2,1][i],gl.FLOAT,false,24,[0,12,20][i]);});
  for(const r of quads){
   if(!pronte.has(r.k))continue;
   const [a,b,c,d]=r.uv,uv=[[a,b],[c,b],[c,d],[a,d]],v=[];
   for(const i of [0,1,2,0,2,3])v.push(...r.pts[i],...uv[i],r.luce);
   gl.bindTexture(gl.TEXTURE_2D,tex[r.k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6);
  }
  A.forEach(a=>gl.disableVertexAttribArray(a));accesi.forEach(i=>gl.enableVertexAttribArray(i));
 }
 // Dove cade sullo schermo un punto del vagone: frazioni da 0 a 1, null se è alle spalle.
 function schermo(cam,aspect,[x,y,z]){
  const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch),d=[x-cam.x,y-cam.y,z-cam.z];
  const depth=d[0]*sy*cp+d[1]*sp+d[2]*cy*cp;if(depth<.15)return null;
  const rx=(d[0]*cy-d[2]*sy)*1.25/aspect/depth,uy=(-d[0]*sy*sp+d[1]*cp-d[2]*cy*sp)*1.25/depth;
  return [(rx+1)/2,(1-uy)/2,depth];
 }
 return {draw,schermo,punti,fine:L};
}
