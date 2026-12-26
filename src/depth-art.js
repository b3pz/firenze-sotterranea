// Image-based 2.5D surfaces, reconstructed in world space from the painted views.
const artAspect=1672/941, focal=1.35;
const views=[];
for(const [kind,name,z] of [[0,'banchina',-9],[1,'atrio',15],[2,'piazzale',42]]){
 for(const [yaw,suffix,mirror] of [[0,'v2',false],[Math.PI/2,'side',false],[Math.PI,'reverse',false],[-Math.PI/2,'side',true]]){
  views.push({image:name+'-'+suffix+'.jpg',z,x:0,kind,yaw,mirror});
 }
}
export const artUrl=name=>'./public/scenes/'+name;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function depthAt(u,v,kind){
 const rx=(u-.5)*2*artAspect/focal, ry=(.5-v)*2/focal;
 // Approximate floor, ceiling and lateral planes. The painting supplies surface detail.
 let floor=v>.535?1.62/Math.max(.035,-ry):38;
 let ceiling=ry>.06?3.1/ry:38;
 let side=Math.abs(rx)>.09?(kind===1?8:5.5)/Math.abs(rx):38;
 let d=Math.min(38,floor,ceiling,side);
 if(kind===0){
  // The train and bench sit in front of the platform architecture.
  if(u<.28&&v>.25&&v<.77&&rx<-.1)d=Math.min(d,4.2/Math.abs(rx));
  if(u>.75&&v>.60&&v<.94)d=Math.min(d,2.95/Math.max(.25,rx));
 }
 if(kind===1&&v>.18&&v<.54&&u>.30&&u<.72)d=Math.min(d,23);
 if(kind===2&&u>.855&&u<.96&&v>.20&&v<.98)d=Math.min(d,3.8/Math.max(.3,rx));
 return clamp(d,1.35,38);
}
export function depthMesh(view){
 const cols=112,rows=64,out=[];
 function point(u,v){
  const d=depthAt(u,v,view.kind);
  const rx=(u-.5)*2*artAspect/focal*d;
  return [view.x+rx*Math.cos(view.yaw)+d*Math.sin(view.yaw),1.62+(.5-v)*2/focal*d,view.z-rx*Math.sin(view.yaw)+d*Math.cos(view.yaw),view.mirror?1-u:u,v];
 }
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const a=point(x/cols,y/rows),b=point((x+1)/cols,y/rows),c=point((x+1)/cols,(y+1)/rows),d=point(x/cols,(y+1)/rows);
  out.push(...a,...b,...c,...a,...c,...d);
 }
 return new Float32Array(out);
}
export function viewFor(z){return z<12?0:z<38?1:2;}
export function angleDistance(a,b){return Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));}
export function createDepthArt(gl){
 const vs=`
 attribute vec3 pos; attribute vec2 uv;
 uniform vec3 eye; uniform vec2 angles; uniform float aspect; uniform float zoom;
 varying vec2 tex;
 void main(){
  vec3 r=pos-eye;
  float side=r.x*cos(angles.x)-r.z*sin(angles.x);
  float depth=r.x*sin(angles.x)+r.z*cos(angles.x);
  float up=r.y*cos(angles.y)-depth*sin(angles.y);
  float z=depth*cos(angles.y)+r.y*sin(angles.y);
  gl_Position=vec4(side*1.35*zoom/aspect,up*1.35*zoom,1.0003*z-.075,z);tex=uv;
 }`;
 const fs=`
 precision mediump float;
 uniform sampler2D painting; uniform float opacity; varying vec2 tex;
 void main(){gl_FragColor=vec4(texture2D(painting,tex).rgb,opacity);}
 `;
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const pos=gl.getAttribLocation(prog,'pos'),uv=gl.getAttribLocation(prog,'uv');
 const uniforms=Object.fromEntries(['eye','angles','aspect','zoom','opacity','painting'].map(n=>[n,gl.getUniformLocation(prog,n)]));
 const layers=views.map(v=>{
  const data=depthMesh(v),buffer=gl.createBuffer(),texture=gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([36,32,28,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const layer={buffer,texture,count:data.length/5,ready:false};
  const im=new Image();
  im.onload=()=>{
   gl.bindTexture(gl.TEXTURE_2D,texture);
   // UV origin is the top left of the painting.
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   layer.ready=true;
  };
  im.src=artUrl(v.image);
  return layer;
 });
 return {
  draw(p,ratio){
   const zone=viewFor(p.z);
   const candidates=[0,1,2,3].map(n=>({i:zone*4+n,d:angleDistance(p.yaw,views[zone*4+n].yaw)})).sort((a,b)=>a.d-b.d);
   const pitchFade=clamp((1.25-Math.abs(p.pitch))/.35,0,1);
   function paint(i,opacity){
   const l=layers[i];if(!l.ready||opacity<.01)return;
   gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,l.buffer);
   gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);
   gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
   gl.uniform3f(uniforms.eye,p.x,1.62,p.z);gl.uniform2f(uniforms.angles,p.yaw,p.pitch);
   gl.uniform1f(uniforms.aspect,ratio);gl.uniform1f(uniforms.zoom,Math.max(1,ratio/artAspect));gl.uniform1f(uniforms.opacity,opacity);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,l.texture);gl.uniform1i(uniforms.painting,0);
   gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.drawArrays(gl.TRIANGLES,0,l.count);gl.disable(gl.BLEND);
   }
   paint(candidates[0].i,pitchFade);
   const blend=clamp((candidates[0].d-.48)/(.785398-.48),0,1)*.5;
   if(blend>0)paint(candidates[1].i,blend*pitchFade);
  },
  destroy(){for(const l of layers){gl.deleteBuffer(l.buffer);gl.deleteTexture(l.texture);}gl.deleteProgram(prog);}
 };
}
