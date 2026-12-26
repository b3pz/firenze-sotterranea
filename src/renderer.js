import {createPanorama} from './panorama.js';
import {buildStation,peopleMesh} from './geometry.js';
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
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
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
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const attrs=['pos','norm','color','material'].map(n=>gl.getAttribLocation(prog,n));
 const eye=gl.getUniformLocation(prog,'eye'),angles=gl.getUniformLocation(prog,'angles'),aspect=gl.getUniformLocation(prog,'aspect');
 const art=createPanorama(gl);
 return {
  draw(p,time){
   const ratio=Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.floor(canvas.clientWidth*ratio)),h=Math.max(1,Math.floor(canvas.clientHeight*ratio));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   gl.viewport(0,0,w,h);gl.clearColor(.12,.10,.08,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   art.draw(p,w/h);
  },
  destroy(){art.destroy();gl.deleteProgram(prog);}
 };
}
