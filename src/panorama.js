// Continuous full-screen reprojection of painted directional views.
// The world simulation retains its 3D coordinates and collision geometry.
export function createPanorama(gl){
 const vs=`
 attribute vec2 corner;
 varying vec2 screen;
 void main(){screen=corner;gl_Position=vec4(corner,0.,1.);}
 `;
 const fs=`
 precision highp float;
 varying vec2 screen;
 uniform vec2 angles;
 uniform float aspect,alpha;
 uniform vec3 offset;
 uniform sampler2D front,side,back,leftView;
 vec4 sampleView(sampler2D img,vec3 ray,vec2 dir,float mirrorView){
  vec2 right=vec2(dir.y,-dir.x);
  float forward=dot(ray.xz,dir);
  float weight=smoothstep(.57,.76,forward);
  float safe=max(.1,forward);
  float horizontal=dot(ray.xz,right)/safe;
  float vertical=ray.y/safe;
  // A bounded translation provides gentle parallax without bending the painting.
  horizontal+=dot(offset.xz,right)*.045;
  vertical+=offset.y*.045;
  vec2 uv=vec2(.5+horizontal*1.35/(2.*1.777),.5-vertical*1.35/2.);
  uv.x=mix(uv.x,1.-uv.x,mirrorView);
  return vec4(texture2D(img,clamp(uv,vec2(.001),vec2(.999))).rgb,weight);
 }
 void main(){
  vec3 f=vec3(sin(angles.x)*cos(angles.y),sin(angles.y),cos(angles.x)*cos(angles.y));
  vec3 r=vec3(cos(angles.x),0.,-sin(angles.x));
  vec3 u=vec3(-sin(angles.x)*sin(angles.y),cos(angles.y),-cos(angles.x)*sin(angles.y));
  vec3 ray=normalize(f+r*screen.x*aspect/1.35+u*screen.y/1.35);
  vec4 a=sampleView(front,ray,vec2(0.,1.),0.);
  vec4 b=sampleView(side,ray,vec2(1.,0.),0.);
  vec4 c=sampleView(back,ray,vec2(0.,-1.),0.);
  vec4 d=sampleView(leftView,ray,vec2(-1.,0.),1.);
  // Keep the horizon covered even when looking steeply up or down.
  float total=a.a+b.a+c.a+d.a;
  if(total<.001){
   vec3 col=texture2D(front,vec2(clamp(.5+ray.x*.4,0.,1.),ray.y>0.? .002:.998)).rgb;
   gl_FragColor=vec4(col,alpha);return;
  }
  gl_FragColor=vec4((a.rgb*a.a+b.rgb*b.a+c.rgb*c.a+d.rgb*d.a)/total,alpha);
 }
 `;
 function compile(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const prog=gl.createProgram();
 gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
 const corner=gl.getAttribLocation(prog,'corner');
 const un=Object.fromEntries(['angles','aspect','alpha','offset','front','side','back','leftView'].map(k=>[k,gl.getUniformLocation(prog,k)]));
 const zones=['banchina','atrio','piazzale'].map(name=>['v2','side','reverse','side'].map(suffix=>{
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([37,32,28,255]));
  for(const [key,value] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,key,value);
  const item={tex,ready:false};const img=new Image();
  img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);item.ready=true;};
  img.src=artUrl(name+'-'+suffix+'.jpg');return item;
 }));
 function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
 return {
  draw(p,ratio){
   gl.useProgram(prog);gl.disable(gl.DEPTH_TEST);
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(corner);gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
   gl.uniform2f(un.angles,p.yaw,p.pitch);gl.uniform1f(un.aspect,ratio);
   const t1=smooth(9,15,p.z),t2=smooth(35,41,p.z);
   const weights=[1-t1,t1*(1-t2),t2],anchors=[-9,15,42];
   let painted=0;
   for(let z=0;z<3;z++){
    if(weights[z]<.001||!zones[z].every(t=>t.ready))continue;
    const a=weights[z]/(painted+weights[z]);
    if(painted>0){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}else gl.disable(gl.BLEND);
    gl.uniform1f(un.alpha,a);
    gl.uniform3f(un.offset,Math.max(-3,Math.min(3,p.x)),0,Math.max(-3,Math.min(3,p.z-anchors[z])));
    ['front','side','back','leftView'].forEach((name,i)=>{
     gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,zones[z][i].tex);gl.uniform1i(un[name],i);
    });
    gl.drawArrays(gl.TRIANGLES,0,6);painted+=weights[z];
   }
   gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
  },
  destroy(){for(const zone of zones)for(const t of zone)gl.deleteTexture(t.tex);gl.deleteBuffer(buf);gl.deleteProgram(prog);}
 };
}
