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
 const L=9.6,W=1.6,H=2.4;
 // Le cose sul tavolino: centro, larghezza, profondità.
 const cose={fascicolo:[-1.27,.09,.25,.33],nota:[-.98,.13,.19,.26],telefono:[-.77,-.02,.1,.19],cartolina:[-1.0,-.17,.24,.16]};
 const punti={...Object.fromEntries(Object.entries(cose).map(([k,[x,z]])=>[k,[x,.775,z]])),cappotto:[-.84,.84,.9]};
 let quads=[];
 // a,b,c,d: in alto a sinistra, in alto a destra, in basso a destra, in basso a sinistra, per chi guarda
 const q=(k,a,b,c,d,uv=[0,0,1,1],luce=1)=>quads.push({k,pts:[a,b,c,d],uv,luce});
 // I sedili sono solidi veri: i profili (righe di [y, dietro, davanti]) sono in pixel del disegno 220.
 const SCHIENA=[[458,634,660],[468,622,678],[480,615,687],[492,612,690],[520,612,695],[548,614,696],[566,614,669],[600,615,682],[650,620,698],[690,627,714],[722,633,726],[800,652,726],[897,655,726]];
 const SEDUTA=[[797,655,900],[806,652,918],[820,650,925],[856,650,926],[878,650,919],[892,654,898]];
 const BRACCIOLO=[[720,642,804],[730,632,830],[744,631,840],[766,636,842],[850,653,842],[880,661,836],[896,669,828],[906,694,814]];
 const px=(x,y)=>[x/2048,(y-440)/584],patch=(x0,y0,x1,y1)=>[px(x0,y0),px(x1,y0),px(x1,y1),px(x0,y1)];
 const BEIGE=patch(690,765,790,845),STOFFA=patch(90,600,200,720),FODERA=patch(112,476,208,536);
 const Y=py=>(1003-py)/465;
 function scatola(x0,x1,y0,y1,z0,z1,uv,luce=1){
  q('sedili',[x0,y1,z1],[x1,y1,z1],[x1,y0,z1],[x0,y0,z1],uv,luce);
  q('sedili',[x1,y1,z0],[x0,y1,z0],[x0,y0,z0],[x1,y0,z0],uv,luce*.85);
  q('sedili',[x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[x0,y0,z0],uv,luce*.78);
  q('sedili',[x1,y1,z1],[x1,y1,z0],[x1,y0,z0],[x1,y0,z1],uv,luce*.78);
  q('sedili',[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],uv,luce*1.06);
 }
 // Un solido estruso lungo x a partire dal suo profilo di fianco.
 function estruso(xa,xb,righe,Z,davanti,dietro,fianco,sopra){
  for(let i=0;i<righe.length-1;i++){
   const [y0,b0,f0]=righe[i],[y1,b1,f1]=righe[i+1];
   q('sedili',[xa,Y(y0),Z(f0)],[xb,Y(y0),Z(f0)],[xb,Y(y1),Z(f1)],[xa,Y(y1),Z(f1)],davanti(y0,y1),1);
   q('sedili',[xb,Y(y0),Z(b0)],[xa,Y(y0),Z(b0)],[xa,Y(y1),Z(b1)],[xb,Y(y1),Z(b1)],dietro(y0,y1),.9);
   for(const x of [xa,xb])q('sedili',[x,Y(y0),Z(b0)],[x,Y(y0),Z(f0)],[x,Y(y1),Z(f1)],[x,Y(y1),Z(b1)],fianco(b0,f0,y0,b1,f1,y1),.8);
  }
  const [y,b,f]=righe[0];
  q('sedili',[xa,Y(y),Z(b)],[xb,Y(y),Z(b)],[xb,Y(y),Z(f)],[xa,Y(y),Z(f)],sopra,1.06);
 }
 const sedile=(x0,x1,zc,verso)=>{
  const w=x1-x0,X=fx=>x0+(fx-18)/475*w,Z=sx=>zc+verso*(sx-757)/465;
  const taglia=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dis=(u0,u1,a,b)=>(y0,y1)=>patch(u0,taglia(y0,a,b),u1,taglia(y1,a,b));
  const profilo=(b0,f0,y0,b1,f1,y1)=>[px(b0+3,y0),px(f0-3,y0),px(f1-3,y1),px(b1+3,y1)];
  // l'ombra sotto: senza, la panca sembra sospesa
  q('sedili',[X(40),.004,zc-.3],[X(470),.004,zc-.3],[X(470),.004,zc+.3],[X(40),.004,zc+.3],STOFFA,.26);
  estruso(X(57),X(453),SCHIENA,Z,dis(57,453,466,893),dis(1074,1488,466,893),profilo,FODERA);
  estruso(X(49),X(463),SEDUTA,Z,dis(52,460,806,892),dis(90,200,806,892),()=>STOFFA,patch(52,815,460,888));
  for(const x of [x0,x1-.06]){
   estruso(x,x+.06,BRACCIOLO,Z,()=>BEIGE,()=>BEIGE,profilo,BEIGE);
  }
  const z=(a,b)=>[Math.min(Z(a),Z(b)),Math.max(Z(a),Z(b))];
  scatola(X(60),X(452),Y(924),Y(892),...z(668,846),BEIGE,.82);
  for(const [a,b] of [[86,122],[392,428]]){
   scatola(X(a),X(b),.015,Y(920),...z(726,790),BEIGE,.9);
   scatola(X(a-7),X(b+7),0,.018,...z(712,804),BEIGE,.8);
  }
 };
 // Il cappotto appoggiato sul sedile: sale sullo schienale, passa sulla seduta e ricade davanti.
 function giacca(x0,x1,zc){
  const X=cx=>x0+(cx-33)/957*(x1-x0);
  const righe=[[340,1.085,-.09],[420,1.0,-.13],[520,.9,-.14],[650,.75,-.09],[780,.6,-.03],[880,.5,.09],[960,.475,.3],[1015,.46,.405],[1260,.08,.42]];
  for(let i=0;i<righe.length-1;i++){
   const [a,ya,da]=righe[i],[b,yb,db]=righe[i+1],va=(a-340)/920,vb=(b-340)/920;
   q('giacca',[X(330),ya,zc-da],[X(960),ya,zc-da],[X(960),yb,zc-db],[X(330),yb,zc-db],[0,va,1,vb],1);
  }
 }
 // Gli altri viaggiatori: [disegno, centro della panca x, z, verso, posto verso il finestrino]
 const GENTE=[['signora',1.04,1.05,-1,.27],['studente',1.04,-3.4,1,.27],['pendolare',-1.04,3.4,-1,.73],['ragazza',-1.04,-5,1,.27],['turista',1.04,5,-1,.73]];
 // Un disegno per volta, fermo al suo posto: quale dipende da dove lo si guarda.
 function passeggero([k,xc,zc,verso,posto],cam){
  const x=xc-.52+posto*1.04,dx=cam.x-x,dz=(cam.z-zc)*verso,mezzo=.4715,alto=752/543,basso=-16/543;
  if(Math.abs(dz)>Math.abs(dx)){
   const davanti=dz>0,i=davanti?0:2,uv0=i/4,uv1=(i+1)/4,s=(davanti?verso:-verso);
   // una superficie sola piegata: busto allo schienale, grembo sulla seduta, gambe oltre il bordo
   const V=y=>(752-y*543)/768,fetta=(y0,d0,v0,y1,d1,v1)=>{const z0=zc+verso*d0,z1=zc+verso*d1;q(k,[x+s*mezzo,y0,z0],[x-s*mezzo,y0,z0],[x-s*mezzo,y1,z1],[x+s*mezzo,y1,z1],[uv0,v0,uv1,v1]);};
   if(davanti){fetta(alto,.03,0,.64,.03,V(.64));fetta(.64,.03,V(.64),.5,.39,V(.42));fetta(.5,.39,V(.42),basso,.39,1);}
   else fetta(alto,-.03,0,basso,-.03,1);
  }else{
   const i=dx*verso>0?1:3,destra=dx>0?1:-1,z=zc+verso*.19;
   q(k,[x,alto,z-destra*mezzo],[x,alto,z+destra*mezzo],[x,basso,z+destra*mezzo],[x,basso,z-destra*mezzo],[i/4,0,(i+1)/4,1]);
  }
 }
 function scena(t,prog01,fermo,presi,cam){
  quads=[];
  // fuori: il paesaggio scorre piano verso Firenze, i pali della linea sfrecciano
  const c=.2+.42*prog01,lungo=16.8; // metri coperti dal disegno, alle sue proporzioni
  for(const s of [-1,1]){
   const x=s*3.1,u0=c-22/lungo,u1=c+22/lungo,a=s<0?-22:22,b=-a;
   q('paesaggio',[x,3.5,a],[x,3.5,b],[x,-.7,b],[x,-.7,a],[u0,0,u1,1],1.04);
   if(!fermo)for(let i=0;i<3;i++){
    const z=((i*11-t*15)%33+33)%33-16.5,xx=s*2.5;
    q('paesaggio',[xx,3,z-.06],[xx,3,z+.06],[xx,-.7,z+.06],[xx,-.7,z-.06],[.5,.93,.502,.99],.32);
   }
   // le pareti: un finestrino ogni 6,4 m, alle proporzioni del disegno; quello di mezzo è il nostro
   for(const z0 of [-L,-3.2,L-6.4]){const z1=z0+6.4,za=s<0?z0:z1,zb=s<0?z1:z0;q('parete',[s*W,H,za],[s*W,H,zb],[s*W,0,zb],[s*W,0,za]);}
  }
  // dietro i vetri delle porte
  for(const s of [-1,1]){const z=s*(L+.8),a=s>0?-3:3;q('paesaggio',[a,3.5,z],[-a,3.5,z],[-a,-.7,z],[a,-.7,z],[c-3/lungo,0,c+3/lungo,1],.8);}
  for(let z=-L;z<L-.1;z+=W*2){
   q('pavimento',[-W,0,z+W*2],[W,0,z+W*2],[W,0,z],[-W,0,z],[0,0,1,1],.9);
   q('soffitto',[-W,H,z],[W,H,z],[W,H,z+W*2],[-W,H,z+W*2]);
  }
  for(const s of [-1,1]){const z=s*L,a=s>0?-W:W;q('porta',[a,H,z],[-a,H,z],[-a,0,z],[a,0,z]);}
  // gli altri posti
  for(const z of [-8.2,-6.6,-5,-3.4,3.4,5,6.6,8.2])for(const s of [-1,1])sedile(s<0?-1.56:.52,s<0?-.52:1.56,z,z<0?1:-1);
  for(const z of [-1.55,1.55])sedile(.52,1.56,z<0?-1.05:1.05,z<0?1:-1);
  for(const g of GENTE)passeggero(g,cam);
  // il nostro scompartimento: il nostro posto, quello di fronte col cappotto, il tavolino
  sedile(-1.56,-.52,-1.04,1);
  sedile(-1.56,-.52,.87,-1);
  if(!presi.has('cappotto'))giacca(-1.56,-.52,.87);
  const piano=[[-1.6,.76,.36],[-.6,.76,.36],[-.6,.76,-.34],[-1.6,.76,-.34]];
  q('tavolo',...piano);
  const bordo=[.1,.9,.9,1];
  for(const [a,b] of [[piano[3],piano[2]],[piano[1],piano[0]],[piano[2],piano[1]]])
   q('tavolo',a,b,[b[0],.725,b[2]],[a[0],.725,a[2]],bordo,.62);
  scatola(-1.2,-1.08,.02,.74,-.05,.07,BEIGE,.85);scatola(-1.3,-.98,0,.025,-.13,.15,BEIGE,.75);
  for(const [k,[x,z,w,d]] of Object.entries(cose))if(!presi.has(k))
   q(k,[x-w/2,.772,z+d/2],[x+w/2,.772,z+d/2],[x+w/2,.772,z-d/2],[x-w/2,.772,z-d/2],[0,0,1,1],1.05);
 }
 function draw(cam,w,h,t,prog01,fermo,presi){
  const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch);
  scena(t,prog01,fermo,presi,cam);
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);
  gl.viewport(0,0,w,h);gl.clearColor(.08,.06,.05,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const scossa=fermo?0:Math.sin(t*13)*.0035+Math.sin(t*7.3)*.0025;
  gl.uniform3f(u.eye,cam.x,cam.y+scossa,cam.z);gl.uniform3f(u.rightV,cy,0,-sy);
  gl.uniform3f(u.upV,-sy*sp,cp,-cy*sp);gl.uniform3f(u.forwardV,sy*cp,sp,cy*cp);gl.uniform1f(u.aspect,w/h);
  const attivi=gl.getParameter(gl.MAX_VERTEX_ATTRIBS),accesi=[];
  for(let i=0;i<attivi;i++)if(gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_ENABLED)){accesi.push(i);gl.disableVertexAttribArray(i);}
  A.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,[3,2,1][i],gl.FLOAT,false,24,[0,12,20][i]);});
  const gruppi=new Map();
  for(const r of quads){
   if(!pronte.has(r.k))continue;
   let uv=r.uv;if(typeof uv[0]==='number'){const [a,b,c,d]=uv;uv=[[a,b],[c,b],[c,d],[a,d]];}
   let v=gruppi.get(r.k);if(!v)gruppi.set(r.k,v=[]);
   for(const i of [0,1,2,0,2,3])v.push(...r.pts[i],...uv[i],r.luce);
  }
  for(const [k,v] of gruppi){gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,v.length/6);}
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
