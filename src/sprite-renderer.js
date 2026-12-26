import {makeSpriteArt} from './sprite-art.js';
import {artUrl} from './depth-art.js';
export function createSpriteRenderer(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false});if(!gl)return null;
 const vs=`
 attribute vec3 pos; attribute vec2 uv;
 uniform vec3 eye; uniform vec2 angles; uniform float aspect;
 varying vec2 tex; varying float distanceToEye;
 void main(){
  vec3 r=pos-eye;
  float side=r.x*cos(angles.x)-r.z*sin(angles.x);
  float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
  float up=r.y*cos(angles.y)-depth*sin(angles.y);
  float z=depth*cos(angles.y)+r.y*sin(angles.y);
  gl_Position=vec4(side*1.35/aspect,up*1.35,1.0003*z-.075,z);
  tex=uv;distanceToEye=length(r);
 }`;
 const fs=`
 precision mediump float;
 uniform sampler2D image; uniform float repeatTile;
 varying vec2 tex; varying float distanceToEye;
 void main(){
  vec2 coord=mix(tex,fract(tex),repeatTile);
  vec4 c=texture2D(image,coord);
  if(c.a<.45)discard;
  float fog=clamp((distanceToEye-13.)*.009,0.,.55);
  gl_FragColor=vec4(mix(c.rgb,vec3(.36,.32,.28),fog),c.a);
 }`;
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const un=Object.fromEntries(['eye','angles','aspect','image','repeatTile'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 const pos=gl.getAttribLocation(prog,'pos'),uv=gl.getAttribLocation(prog,'uv');
 const art=makeSpriteArt(),textures={};
 function texture(name,source){
  const t=gl.createTexture();textures[name]=t;gl.bindTexture(gl.TEXTURE_2D,t);
  const upload=img=>{
   gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  };
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(typeof source==='string'){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([180,160,130,255]));
   const img=new Image();img.onload=()=>upload(img);img.src=source;
  }else upload(source);
 }
 for(const [name,img] of Object.entries(art))texture(name,img);
 texture('photo',artUrl('foto-v2.jpg'));
 const groups=new Map(),billboards=[];
 function quad(name,points,us=1,vs=1){
  const key=name+':'+(us!==1||vs!==1?'repeat':'single');
  if(!groups.has(key))groups.set(key,{name,repeat:us!==1||vs!==1,vertices:[]});
  const coords=[[0,0],[us,0],[us,vs],[0,vs]],out=groups.get(key).vertices;
  for(const i of [0,1,2,0,2,3])out.push(...points[i],...coords[i]);
 }
 function side(name,x,z0,z1,y0,y1,u=1,v=1){
  quad(name,[[x,y1,z0],[x,y1,z1],[x,y0,z1],[x,y0,z0]],u,v);
 }
 function end(name,z,x0,x1,y0,y1,u=1,v=1){
  quad(name,[[x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z]],u,v);
 }
 function ground(name,x0,x1,z0,z1,y,u=1,v=1){
  quad(name,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],u,v);
 }
 function sprite(name,x,y,z,w,h){billboards.push({name,x,y,z,w,h});}
 // The environment is made of flat painted panels in world coordinates.
 end('sky',-75,-75,75,-12,38);
 end('sky',75,-75,75,-12,38);
 side('sky',-75,-75,75,-12,38);side('sky',75,-75,75,-12,38);
 ground('floor',-2.25,4.5,-12,12,0,3.4,12);
 ground('floor',-5.8,-2.25,-12,12,-.38,1.8,12);
 side('train',-3.42,-11,10,-.27,2.85);
 for(let z=-12;z<12;z+=3.8)side('wall',4.48,z,Math.min(12,z+3.8),0,4.25);
 ground('wall',-5.7,4.5,-12,12,4.25,5,12);
 for(let z=-10;z<12;z+=4)sprite('column',-2.05,0,z,.95,4.25);
 // Waiting hall, with open passages on both ends.
 ground('floor',-8,8,12,38,0,8,13);
 ground('wall',-8,8,12,38,5.6,8,13);
 for(let z=12;z<38;z+=4){
  side('wall',-8,z,Math.min(38,z+4),0,5.6);
  side('wall',8,z,Math.min(38,z+4),0,5.6);
 }
 for(const z of [12,38]){
  end('wall',z,-8,-3,0,5.6);end('wall',z,3,8,0,5.6);
  end('wall',z,-3,3,3.8,5.6);
 }
 ground('paper',2.25,3.05,19.5,20.5,.58);
 side('wall',3.3,18.3,21.7,0,1.05);
 sprite('paper',2.65,.59,20,.65,.82);
 // Forecourt and printed clue on the lamp.
 ground('floor',-12,12,38,52,0,12,7);
 side('wall',-12,38,52,0,5);side('wall',12,38,52,0,5);
 end('wall',52,-12,12,0,5);
 sprite('lamp',4,0,46,.86,4.1);
 sprite('photo',4,1.37,45.94,.42,.55);
 const fixed=[];
 for(const g of groups.values()){
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.vertices),gl.STATIC_DRAW);
  fixed.push({...g,buffer:b,count:g.vertices.length/5});
 }
 const dynamic=gl.createBuffer();
 function bind(buffer){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);
  gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
 }
 function drawGroup(name,repeat,count){
  gl.bindTexture(gl.TEXTURE_2D,textures[name]);gl.uniform1f(un.repeatTile,repeat?1:0);
  gl.drawArrays(gl.TRIANGLES,0,count);
 }
 gl.enable(gl.DEPTH_TEST);
 return {
  draw(p){
   const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   gl.viewport(0,0,w,h);gl.clearColor(.34,.36,.41,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.useProgram(prog);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(un.image,0);
   gl.uniform3f(un.eye,p.x,1.62,p.z);gl.uniform2f(un.angles,p.yaw,p.pitch);gl.uniform1f(un.aspect,w/h);
   for(const g of fixed){bind(g.buffer);drawGroup(g.name,g.repeat,g.count);}
   // Camera-facing sprites keep their feet anchored in world space.
   const rx=Math.cos(p.yaw),rz=-Math.sin(p.yaw);
   bind(dynamic);
   for(const b of billboards){
    const l=[b.x-rx*b.w/2,b.z-rz*b.w/2],r=[b.x+rx*b.w/2,b.z+rz*b.w/2];
    const pts=[[l[0],b.y+b.h,l[1],0,0],[r[0],b.y+b.h,r[1],1,0],[r[0],b.y,r[1],1,1],[l[0],b.y,l[1],0,1]];
    const data=[];for(const i of [0,1,2,0,2,3])data.push(...pts[i]);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);drawGroup(b.name,false,6);
   }
  },
  destroy(){for(const g of fixed)gl.deleteBuffer(g.buffer);gl.deleteBuffer(dynamic);for(const t of Object.values(textures))gl.deleteTexture(t);gl.deleteProgram(prog);}
 };
}
