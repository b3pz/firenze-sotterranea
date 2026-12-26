import {artUrl} from './depth-art.js';
import {buildStation} from './geometry.js';
const vertex=`
attribute vec3 pos;
attribute vec3 norm;
attribute vec3 color;
attribute float material;
uniform vec3 eye;
uniform vec2 angles;
uniform float aspect;
varying vec3 P,N,C;
varying float M;
void main(){
 P=pos;N=norm;C=color;M=material;
 vec3 r=pos-eye;
 float side=r.x*cos(angles.x)-r.z*sin(angles.x);
 float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
 float up=r.y*cos(angles.y)-depth*sin(angles.y);
 float z=depth*cos(angles.y)+r.y*sin(angles.y);
 gl_Position=vec4(side*1.35/aspect,up*1.35,1.0003*z-.075,z);
}`;
const fragment=`
precision highp float;
varying vec3 P,N,C;
varying float M;
uniform vec3 eye;
uniform sampler2D pigment;
uniform sampler2D artwork;
uniform float artReady;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P),base=C;
 float grain=hash(floor(P*130.));
 if(M>.5&&M<1.5){
   vec2 tile=P.xz*1.4;
   float seam=min(min(fract(tile.x),1.-fract(tile.x)),min(fract(tile.y),1.-fract(tile.y)));
   base*=.88+.12*hash(vec3(floor(tile),1.));
   base*=mix(.56,1.,smoothstep(.005,.025,seam));
 }
 if(M>1.5&&M<2.5){
   vec2 u=abs(n.y)>.6?P.xz:P.xy;
   float grid=min(abs(fract(u.x*1.8)-.5),abs(fract(u.y*1.8)-.5));
   base*=mix(.62,1.,smoothstep(.005,.035,grid));
 }
 if(M>2.5&&M<3.5){
   vec2 u=abs(n.y)>.6?P.xz:(abs(n.x)>.6?P.zy:P.xy);
   float row=floor(u.y*1.8);
   vec2 q=vec2(u.x*.75+mod(row,2.)*.5,u.y*1.8);
   float seam=min(min(fract(q.x),1.-fract(q.x)),min(fract(q.y),1.-fract(q.y)));
   base*=mix(.66,1.,smoothstep(.006,.026,seam));
   base*=.87+.13*hash(vec3(floor(q),4.));
 }
 if(M>3.5&&M<4.5){gl_FragColor=vec4(base,1.);return;}
 if(M>4.5&&M<5.5){
   float stripe=step(.93,fract((P.y+P.z*.35)*2.));
   base=mix(base,vec3(.62,.67,.64),stripe*.28);
 }
 if(M>5.5&&M<6.5){
   float band=step(.5,fract(P.x*.46));
   base=mix(vec3(.64,.59,.49),vec3(.39,.24,.21),band);
   vec2 q=P.xz*1.7;
   float seam=min(min(fract(q.x),1.-fract(q.x)),min(fract(q.y),1.-fract(q.y)));
   base*=mix(.65,1.,smoothstep(.005,.025,seam));
 }
 // Pigment variation stays attached to the surfaces as the camera moves.
 vec3 an=abs(n);
 vec2 paintedUV=an.y>an.x&&an.y>an.z?P.xz:(an.x>an.z?P.zy:P.xy);
 float ink=texture2D(pigment,paintedUV*.38).r;
 base*=.69+.38*ink;
 float tileIndex=2.;
 if(M>.5&&M<1.5||M>5.5&&M<6.5)tileIndex=0.;
 else if(M>1.5&&M<3.5)tileIndex=1.;
 else if(M>4.5&&M<5.5)tileIndex=3.;
 vec2 tileUV=fract(paintedUV*vec2(.55,.55));
 vec2 atlasUV=vec2((tileIndex*256.+2.+tileUV.x*252.)/1024.,(2.+tileUV.y*252.)/256.);
 vec3 painted=texture2D(artwork,atlasUV).rgb;
 float amount=.48;
 if(M>4.5&&M<5.5)amount=.16;
 if(M<.5)amount=.28;
 if(M<3.5||M>4.5)base=mix(base,painted*1.22,artReady*amount);
 float wash=noise3(P*1.7)*.55+noise3(P*6.3)*.30+noise3(P*23.)*.15;
 base*=.82+.30*wash;
 if(M>2.5&&M<3.5){
  float vein=abs(noise3(P*vec3(2.,5.,2.))-.5);
  base=mix(base,base*vec3(.78,.76,.72),(1.-smoothstep(.015,.055,vein))*.35);
 }
 vec3 sun=normalize(vec3(-.48,.85,.35));
 float lam=max(0.,dot(n,sun));
 float cel=mix(lam,floor(lam*4.+.5)/4.,.70);
 float rim=abs(dot(n,v));
 vec3 lit=base*(vec3(.38,.44,.49)+vec3(.66,.57,.45)*cel);
 // Fine ink hatching concentrates on shaded surfaces.
 vec2 uv=abs(n.y)>.65?P.xz:(abs(n.x)>.65?P.zy:P.xy);
 float hatch=1.-smoothstep(.02,.10,abs(fract((uv.x+uv.y*.7)*22.)-.5));
 lit*=1.-hatch*.16*(1.-cel);
 lit*=.96+.04*grain;
 lit*=mix(.60,1.,smoothstep(.02,.24,rim));
 float fog=1.-exp(-length(eye-P)*.012);
 gl_FragColor=vec4(mix(lit,vec3(.19,.24,.26),fog),1.);
}`;
export function createRenderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false});
 if(!gl)return null;
 function program(vs,fs){
  function compile(type,src){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   return s;
  }
  const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
 }
 const world=program(vertex,fragment);
 const mesh=gl.createBuffer(),data=buildStation();
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 // A repeatable 2D pigment tile, sampled in world coordinates.
 const tile=document.createElement('canvas');tile.width=tile.height=512;
 const brush=tile.getContext('2d');brush.fillStyle='#c9c4b8';brush.fillRect(0,0,512,512);
 let inkSeed=817;function inkRand(){inkSeed=(inkSeed*1664525+1013904223)>>>0;return inkSeed/4294967296;}
 for(let i=0;i<32000;i++){
  const x=inkRand()*512,y=inkRand()*512,len=1+inkRand()*9;
  brush.strokeStyle=inkRand()<.55?'rgba(52,45,38,.10)':'rgba(255,244,218,.18)';
  brush.lineWidth=.4+inkRand()*1.2;
  for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
   if(x+dx+len<0||x+dx>512||y+dy+len<0||y+dy>512)continue;
   brush.beginPath();brush.moveTo(x+dx,y+dy);brush.lineTo(x+dx+len,y+dy-len*.38);brush.stroke();
  }
 }
 const pigment=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,pigment);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);
 // Extract material studies from the painted station illustration.
 // Mirrored quadrants make each tile repeat without hard edge seams.
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=256;
 const ac=atlas.getContext('2d');ac.fillStyle='#aa9d86';ac.fillRect(0,0,1024,256);
 const artwork=gl.createTexture();let artReady=false;
 function uploadAtlas(){
  gl.bindTexture(gl.TEXTURE_2D,artwork);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 uploadAtlas();
 const study=new Image();
 study.onload=()=>{
  const crops=[[590,748,350,150],[1172,95,90,340],[55,466,250,54],[1365,190,115,300]];
  crops.forEach(([x,y,w,h],i)=>{
   for(let q=0;q<4;q++){
    ac.save();ac.translate(i*256+(q%2?256:0),q>1?256:0);
    ac.scale(q%2?-1:1,q>1?-1:1);
    ac.drawImage(study,x,y,w,h,0,0,128,128);ac.restore();
   }
  });
  uploadAtlas();artReady=true;
 };
 study.src=artUrl('banchina-v2.jpg');
 const decal=program(`
 attribute vec3 pos; attribute vec2 uv;
 uniform vec3 eye; uniform vec2 angles; uniform float aspect;
 varying vec2 tex;
 void main(){
  vec3 r=pos-eye;
  float side=r.x*cos(angles.x)-r.z*sin(angles.x);
  float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
  float up=r.y*cos(angles.y)-depth*sin(angles.y);
  float z=depth*cos(angles.y)+r.y*sin(angles.y);
  gl_Position=vec4(side*1.35/aspect,up*1.35,1.0003*z-.075,z);tex=uv;
 }`,`
 precision mediump float;
 uniform sampler2D image; varying vec2 tex;
 void main(){gl_FragColor=texture2D(image,tex);}
 `);
 const props=[];
 function addDecal(points,source){
  const buf=gl.createBuffer(),tex=gl.createTexture();
  const uv=[[0,0],[1,0],[1,1],[0,1]],verts=[];
  for(const i of [0,1,2,0,2,3])verts.push(...points[i],...uv[i]);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([185,165,130,255]));
  for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const upload=img=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);};
  if(typeof source==='string'){const img=new Image();img.onload=()=>upload(img);img.src=source;}else upload(source);
  props.push({buf,tex});
 }
 const paper=document.createElement('canvas');paper.width=512;paper.height=700;
 const ctx=paper.getContext('2d');ctx.fillStyle='#c9bb9e';ctx.fillRect(0,0,512,700);
 ctx.fillStyle='#302b25';ctx.textAlign='center';ctx.font='bold 49px Georgia';ctx.fillText('Il Corriere',256,65);
 ctx.font='18px Georgia';ctx.fillText('FIRENZE  ·  EDIZIONE DEL MATTINO',256,96);
 ctx.fillRect(24,111,464,3);ctx.font='bold 30px Georgia';ctx.fillText('Scompare uno storico',256,154);
 ctx.fillStyle='#716654';ctx.fillRect(26,173,460,180);
 let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<8000;i++){ctx.fillStyle='rgba(45,34,22,.045)';ctx.fillRect(rand()*512,rand()*700,2,2);}
 ctx.fillStyle='#554b3c';
 for(let col=0;col<3;col++)for(let y=374;y<676;y+=11){
  ctx.fillRect(26+col*156,y,100+rand()*40,3);
 }
 addDecal([[2.39,.654,19.65],[2.91,.654,19.65],[2.91,.654,20.35],[2.39,.654,20.35]],paper);
 addDecal([[3.76,1.92,45.85],[4.24,1.92,45.85],[4.24,1.32,45.85],[3.76,1.32,45.85]],artUrl('foto-v2.jpg'));
 function camera(p,player,aspect){
  gl.uniform3f(gl.getUniformLocation(p,'eye'),player.x,1.62,player.z);
  gl.uniform2f(gl.getUniformLocation(p,'angles'),player.yaw,player.pitch);
  gl.uniform1f(gl.getUniformLocation(p,'aspect'),aspect);
 }
 function attr(p,name,size,stride,offset){
  const a=gl.getAttribLocation(p,name);if(a<0)return;
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,stride,offset);
 }
 gl.enable(gl.DEPTH_TEST);
 return {
  draw(player){
   const scale=Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.floor(canvas.clientWidth*scale)),h=Math.max(1,Math.floor(canvas.clientHeight*scale));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   gl.viewport(0,0,w,h);gl.clearColor(.19,.24,.26,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.useProgram(world);camera(world,player,w/h);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pigment);gl.uniform1i(gl.getUniformLocation(world,'pigment'),0);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,artwork);
   gl.uniform1i(gl.getUniformLocation(world,'artwork'),1);
   gl.uniform1f(gl.getUniformLocation(world,'artReady'),artReady?1:0);gl.activeTexture(gl.TEXTURE0);
   gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
   attr(world,'pos',3,40,0);attr(world,'norm',3,40,12);attr(world,'color',3,40,24);attr(world,'material',1,40,36);
   gl.drawArrays(gl.TRIANGLES,0,data.length/10);
   gl.useProgram(decal);camera(decal,player,w/h);
   gl.activeTexture(gl.TEXTURE0);gl.uniform1i(gl.getUniformLocation(decal,'image'),0);
   for(const prop of props){
    gl.bindBuffer(gl.ARRAY_BUFFER,prop.buf);attr(decal,'pos',3,20,0);attr(decal,'uv',2,20,12);
    gl.bindTexture(gl.TEXTURE_2D,prop.tex);gl.drawArrays(gl.TRIANGLES,0,6);
   }
  },
  destroy(){gl.deleteTexture(artwork);gl.deleteTexture(pigment);gl.deleteBuffer(mesh);for(const p of props){gl.deleteBuffer(p.buf);gl.deleteTexture(p.tex);}gl.deleteProgram(world);gl.deleteProgram(decal);}
 };
}
