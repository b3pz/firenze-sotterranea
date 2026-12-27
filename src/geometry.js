// Vertex layout: position, normal, color, surface type.
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)};
export class Mesh {
  constructor(){this.v=[];}
  quad(a,b,c,d,col,mat=0){
    const n=norm(cross(sub(b,a),sub(c,a)));
    for(const p of [a,b,c,a,c,d])this.v.push(...p,...n,...col,mat);
  }
  picture(a,b,c,d,uv,mat){
    const n=norm(cross(sub(b,a),sub(c,a)));
    const points=[a,b,c,d], coords=[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]];
    for(const i of [0,1,2,0,2,3])this.v.push(...points[i],...n,...coords[i],1,mat);
  }
  box(x,y,z,w,h,d,c,m=0){
    let a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,g=z-d/2,k=z+d/2;
    this.quad([a,e,g],[a,f,g],[b,f,g],[b,e,g],c,m);
    this.quad([b,e,k],[b,f,k],[a,f,k],[a,e,k],c,m);
    this.quad([a,e,k],[a,f,k],[a,f,g],[a,e,g],c,m);
    this.quad([b,e,g],[b,f,g],[b,f,k],[b,e,k],c,m);
    this.quad([a,f,g],[a,f,k],[b,f,k],[b,f,g],c,m);
    this.quad([a,e,k],[a,e,g],[b,e,g],[b,e,k],c,m);
  }
  oval(x,y,z,rx,ry,rz,c,m=0,tilt=0){
    const pt=(a,b)=>{
      let xx=rx*Math.sin(a)*Math.cos(b), yy=ry*Math.cos(a), zz=rz*Math.sin(a)*Math.sin(b);
      return [x+xx,y+yy*Math.cos(tilt)-zz*Math.sin(tilt),z+yy*Math.sin(tilt)+zz*Math.cos(tilt)];
    };
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      let a=i*Math.PI/6,b=j*Math.PI/5;
      this.quad(pt(a,b),pt(a+Math.PI/6,b),pt(a+Math.PI/6,b+Math.PI/5),pt(a,b+Math.PI/5),c,m);
    }
  }
  data(){return new Float32Array(this.v);}
}
const stone=[.53,.47,.37],trim=[.28,.27,.25],dark=[.13,.16,.18],glass=[.28,.39,.43],metal=[.23,.25,.24],gold=[.62,.39,.17];
export function buildStation(){
  let b=new Mesh();
  // Platform and tracks
  b.box(1.1,-.17,0,6.8,.32,24,[.38,.36,.33],1);
  b.box(-4.3,-.4,0,4.0,.15,24,[.21,.20,.19],1);
  for(let z=-11.8;z<12;z+=.7){
    b.box(-4.3,-.29,z,2.4,.09,.16,[.28,.23,.19]);
    b.box(-1.5,.008,z,.12,.018,.58,[.76,.59,.22]);
  }
  for(let x of [-5.3,-3.3])b.box(x,-.20,0,.09,.12,24,metal);
  // Long canopy and repeating columns
  b.box(0,4.3,0,9,.22,24,dark,2);
  for(let z=-11;z<12;z+=4){
    b.box(3.9,2.1,z,.23,4.2,.23,trim);
    b.box(0,4.05,z,8.8,.18,.16,metal);
    b.box(2.2,4.0,z,1.1,.07,.19,[.98,.78,.47],4);
    b.box(-5.4,2,z,.24,4,.24,trim);
    b.box(-5.4,3.7,z,.32,.2,3.9,metal);
  }
  // Platform facade, with recessed windows and stone pilasters.
  b.box(4.5,2.1,0,.28,4.2,24,stone,3);
  b.box(4.29,.35,0,.22,.7,24,trim,3);
  b.box(4.25,3.55,0,.28,.16,24,trim,3);
  for(let z=-10;z<12;z+=3.8){
    b.box(4.28,1.94,z,.16,2.35,2.45,trim);
    b.box(4.17,1.96,z,.08,2.04,2.12,glass,5);
    for(const zz of [z-.7,z,z+.7])b.box(4.10,1.96,zz,.07,2.08,.055,metal);
    b.box(4.10,2.2,z,.07,.07,2.15,metal);
    b.box(4.12,.84,z,.48,.14,2.6,stone,3);
    b.box(4.15,2.05,z+1.67,.42,4.1,.42,stone,3);
  }
  // Train on adjacent track
  b.box(-4.3,1.35,-1,1.6,2.7,20,[.55,.59,.59],0);
  b.box(-3.48,.63,-1,.035,.28,19.8,[.34,.13,.12]);
  for(let z=-10;z<9;z+=1.55)b.box(-3.47,1.83,z,.045,.75,1.05,glass,5);
  // Silver roof, window frames, doors and carriage joints.
  b.oval(-4.3,2.64,-1,.81,.34,10,[.53,.56,.54],0);
  for(let z=-10;z<9;z+=1.55){
    b.box(-3.43,1.83,z,.07,.84,1.15,metal);
    b.box(-3.38,1.84,z,.045,.69,1.00,glass,5);
    b.box(-3.35,2.05,z,.035,.035,1.0,metal);
  }
  for(const z of [-8,1,8]){
    b.box(-3.39,1.32,z,.10,2.25,.78,trim);
    b.box(-3.32,1.78,z,.06,.70,.58,glass,5);
    b.box(-3.28,1.15,z+.25,.055,.27,.055,gold);
  }
  // Parked consist on the third track.
  b.box(-13.9,1.28,-1,1.8,2.65,20,[.49,.53,.52]);
  b.box(-13.9,2.65,-1,1.85,.22,19.8,metal);
  for(let z=-10;z<9;z+=1.55){
   b.box(-12.98,1.83,z,.07,.82,1.16,metal);
   b.box(-12.93,1.83,z,.045,.67,1.02,glass,5);
  }
  b.box(-12.95,.62,-1,.04,.22,19.8,[.34,.13,.12]);
  // Main hall, alternating stone floor bands
  b.box(0,-.15,25,16,.3,26,[.68,.59,.48],6);
  b.box(-8.1,2.8,26.5,.3,5.6,23,stone,3);
  b.box(8.1,2.8,25,.3,5.6,26,stone,3);
  b.box(0,5.6,25,16.3,.24,26,dark,2);
  // Portal from platform, with clear central passage
  for(let z of [12,38]){
    if(z===38)b.box(-5.5,2.7,z,5,5.4,.34,stone,3);
    b.box(5.5,2.7,z,5,5.4,.34,stone,3);
    b.box(0,4.65,z,6,1.5,.36,stone,3);
    b.box(0,3.93,z,6,.12,.4,trim);
  }
  for(let z=14;z<37;z+=3.5){
    for(let x of [-7.86,7.86]){
      b.box(x,1.45,z,.16,2.8,2.55,trim);
      b.box(x+(x<0?.09:-.09),1.6,z,.13,2.25,2.25,glass,5);
      b.box(x,3.6,z,.22,.11,3.4,gold);
    }
    b.box(0,5.38,z,16,.14,.12,metal);
    b.box(0,5.26,z,2.3,.09,.22,[.95,.74,.43],4);
  }
  // Waiting room seats and the folded newspaper, on the right of the passage.
  for(const z of [18,20,22]){
    b.box(2.8,.52,z,1.05,.14,1.65,[.34,.23,.16]);
    b.box(3.28,.88,z,.14,.66,1.65,[.38,.26,.17]);
    for(const zz of [z-.55,z+.55]) b.box(2.8,.25,zz,.72,.50,.10,metal);
  }
  b.box(2.65,.615,20,.52,.045,.72,[.76,.70,.57]);
  b.box(2.65,.642,19.77,.44,.012,.07,[.22,.19,.16]);
  for(let z=19.86;z<20.32;z+=.055)
    for(const x of [2.54,2.77])b.box(x,.642,z,.17,.009,.012,[.32,.29,.24]);
  // Glass roof panels and clock above the exit
  b.box(4.5,5.43,25,5.5,.07,24,[.40,.51,.55],5);
  for(let z=13;z<37;z+=1.4)b.box(4.5,5.36,z,5.5,.06,.055,metal);
  b.oval(0,4.65,37.76,.52,.52,.08,[.73,.69,.59]);
  b.box(0,4.67,37.64,.045,.34,.035,dark);
  b.box(.13,4.65,37.63,.28,.045,.035,dark);
  // Forecourt
  b.box(0,-.16,45,24,.32,14,[.36,.37,.35],1);
  b.box(-12,1.1,45,.28,2.2,14,stone,3);
  b.box(12,1.1,45,.28,2.2,14,stone,3);
  for(let z=39;z<52;z+=2.6){
    b.box(-10.8,.35,z,1.2,.7,1.2,trim);
    b.oval(-10.8,.95,z,.7,.75,.7,[.19,.25,.20]);
  }
  // Stone frontage of the square and framed station entrance.
  b.box(-7.5,3.1,38,9,6.2,.36,stone,3);
  b.box(7.5,3.1,38,9,6.2,.36,stone,3);
  b.box(0,5.15,38,6,2.1,.36,stone,3);
  b.box(0,5.9,38,24.3,.28,.62,trim,3);
  b.box(0,3.97,38,6,.12,.65,trim);
  for(const x of [-10,-7.3,-4.6,4.6,7.3,10]){
    b.box(x,2.15,38.24,2.1,3.55,.18,trim,3);
    b.box(x,2.18,38.36,1.77,3.20,.12,glass,5);
    b.box(x,2.18,38.45,.07,3.2,.08,metal);
    b.box(x,2.9,38.45,1.8,.08,.08,metal);
    b.box(x,.46,38.42,2.2,.17,.55,stone,3);
  }
  b.box(-7.5,2.7,51.9,9,5.4,.25,stone,3);
  b.box(7.5,2.7,51.9,9,5.4,.25,stone,3);
  b.box(0,4.8,51.9,6,1.2,.25,stone,3);
  for(const x of [-9,-5,5,9]){
    b.box(x,2.5,51.72,2.1,3.4,.13,trim,3);
    b.box(x,2.5,51.62,1.8,3.1,.1,glass,5);
    b.box(x,2.5,51.55,.07,3.1,.09,metal);
  }
  b.box(4,.07,46,.65,.14,.65,metal);
  b.box(4,.25,46,.37,.38,.37,metal);
  b.box(4,1.72,46,.12,3.4,.12,metal);
  b.box(4,3.42,46,.47,.12,.47,metal);
  b.box(4,3.72,46,.34,.50,.34,[.85,.64,.34],4);
  b.box(4,4.0,46,.56,.12,.56,metal);
  b.oval(4,4.13,46,.14,.19,.14,metal);
  // Printed sheet fixed to the pole
  b.box(4,1.62,45.89,.48,.60,.025,[.76,.68,.53],3);
  b.box(4,1.67,45.87,.36,.40,.018,[.33,.29,.24]);
  b.box(4,1.91,45.85,.22,.055,.02,[.62,.53,.35]);
  // Illustrated shop elevation set into the east wall of the concourse.
  b.box(7.72,2.38,24, .24,4.76,13.2,trim);
  b.quad([7.57,0,17.4],[7.57,4.76,17.4],[7.57,4.76,30.6],[7.57,0,30.6],[.6,.5,.4],7);
  // Projecting frames and sills around the shop illustrations.
  for(const z of [17.45,21.8,26.2,30.55]){
   b.box(7.43,2.38,z,.28,4.76,.14,[.36,.24,.14]);
   b.box(7.36,.24,z,.38,.48,.28,stone,3);
  }
  for(const z of [19.6,24,28.4]){
   b.box(7.35,.68,z,.45,.12,4.1,[.39,.24,.14]);
   b.box(7.42,3.3,z,.29,.12,4.1,[.36,.23,.13]);
  }
  b.box(7.48,4.84,24,.42,.18,13.6,stone,3);
  b.box(7.48,.10,24,.44,.2,13.6,trim);
  // Wall clock and departure board above the exit.
  b.oval(0,4.68,37.67,.67,.67,.12,metal);
  b.quad([-.55,4.13,37.52],[.55,4.13,37.52],[.55,5.23,37.52],[-.55,5.23,37.52],[.7,.6,.4],8);
  b.box(-4.9,3.55,37.72,3.4,1.3,.16,metal);
  b.quad([-6.52,2.98,37.61],[-3.28,2.98,37.61],[-3.28,4.12,37.61],[-6.52,4.12,37.61],[.5,.4,.3],9);
  // Planters and clipped hedges along the edge of the forecourt.
  for(let z=40;z<51;z+=2.2){
    b.box(-9.8,.26,z,1.2,.52,1.95,stone,3);
    b.box(-9.8,.53,z,1.28,.13,2.02,trim);
    b.box(-9.8,.87,z,1.02,.65,1.75,[.19,.28,.16],10);
    for(let i=0;i<5;i++){
      let zz=z-.66+i*.33;
      b.oval(-9.8,.99,zz,.52,.33,.32,[.24,.33,.18],10);
    }
  }
  // Seats and waste bins on the platform.
  for(const z of [-5,3]){
    b.box(3.12,.52,z,.75,.13,1.65,[.39,.24,.14]);
    b.box(3.48,.87,z,.12,.65,1.65,[.38,.23,.14]);
    for(const zz of [z-.55,z+.55])b.box(3.12,.25,zz,.54,.5,.1,metal);
  }
  b.box(3.15,.42,8,.50,.84,.50,metal);
  b.box(3.15,.86,8,.56,.10,.56,trim);
  b.box(-9.1,-.4,-34,3.8,.16,92,[.22,.23,.22],1);
  for(const x of [-10.15,-8.05])b.box(x,-.25,-34,.1,.12,92,metal);
  // Island platforms and the transverse head concourse, behind the buffers.
  for(const x of [-6.7,-11.5,-16.3,-21.2]){
   const width=x===-21.2?2.4:1.3;
   b.box(x,-.17,0,width,.32,24,[.38,.36,.33],1);
   for(let z=-11.7;z<12;z+=.75){
    b.box(x+width/2-.11,.008,z,.10,.018,.58,[.76,.59,.22]);
    b.box(x-width/2+.11,.008,z,.10,.018,.58,[.76,.59,.22]);
   }
   for(const z of [-8,-2,4,9]){
    b.box(x,2.12,z,.13,4.2,.13,metal);
    b.box(x,4.23,z,1.3,.14,.18,metal);
   }
   b.box(x,4.35,0,width+.4,.18,24,dark,2);
  }
  for(const x of [-13.9,-18.7]){
   b.box(x,-.4,0,3.4,.16,24,[.22,.23,.22],1);
   for(const xx of [x-1,x+1])b.box(xx,-.24,0,.1,.12,24,metal);
  }
  b.box(-9.1,-.4,0,3.7,.16,24,[.22,.23,.22],1);
  b.box(-8.9,-.185,13.55,27.2,.32,3.1,[.39,.36,.32],1);
  b.box(-14.6,4.35,12.05,15.8,.18,.55,metal);
  for(const x of [-21.2,-16.3,-11.5,-6.7])b.box(x,2.1,12.1,.14,4.2,.14,metal);
  b.box(0,4.65,12,6,1.5,.36,stone,3);
  b.box(-5.5,4.65,12,5,1.5,.34,stone,3);
  // Platform number signs, readable from the head concourse.
  const segments=[[0,1,1,0],[.5,.5,0,1],[.5,-.5,0,1],[0,-1,1,0],[-.5,-.5,0,1],[-.5,.5,0,1],[0,0,1,0]];
  const digits=[[1,2],[0,1,6,4,3],[0,1,6,2,3],[5,6,1,2]];
  for(const [i,x] of [-1,-6.7,-11.5,-16.3].entries()){
   b.box(x,2.9,10.5,.62,.75,.10,[.12,.20,.27]);
   b.box(x,3.8,10.5,.045,1.1,.045,metal);
   for(const k of digits[i]){
    const [dx,dy,h,v]=segments[k];
    b.box(x+dx*.27,2.9+dy*.24,10.57,h?.27:.055,v?.24:.055,.025,[.9,.8,.55]);
   }
  }
  // Buffer stops at the terminal end. Tracks never enter the forecourt.
  for(const x of [-4.3,-9.1,-13.9,-18.7]){
   b.box(x,.13,11.1,2.8,.28,.7,ironColor());
   for(const xx of [x-.9,x+.9])b.box(xx,.55,10.95,.18,.9,.42,metal);
   b.box(x,.83,10.95,2.65,.23,.38,[.57,.14,.10]);
  }
  function ironColor(){return [.22,.23,.22];}
  // Slatted timber seats on cast iron supports.
  for(const z of [18,20,22]){
   for(let i=0;i<5;i++)b.box(2.38+i*.19,.605,z,.15,.035,1.62,[.39+i*.012,.23+i*.009,.13]);
   for(let i=0;i<3;i++)b.box(3.19,.78+i*.18,z,.035,.13,1.62,[.42,.25,.14]);
  }
  // Continuous ground beneath the street blocks.
  b.box(0,-.43,78,72,.4,54,[.35,.32,.28],1);
  // The main street and cross street use three reusable building types.
  b.box(0,-.17,73,9,.32,42,[.38,.35,.30],1);
  b.box(0,-.19,78,48,.32,8,[.38,.35,.30],1);
  for(const x of [-4.3,4.3])for(let z=53;z<96;z+=1.2){
   if(z>73&&z<83)continue;
   b.box(x,.04,z,.36,.15,1.15,stone,3);
  }
  const facades=[[.53,.39,.27],[.48,.44,.35],[.56,.43,.33]];
  function house(x,z,w,d,type){
   let c=facades[type],h=8+type*1.6;
   b.box(x,h/2,z,w,h,d,c,14);
   b.box(x,h+.12,z,w+.45,.26,d+.45,trim);
   b.box(x,h+.44,z,w+.25,.38,d+.25,[.32,.19,.13]);
   for(let y=3.7;y<h-.8;y+=2.6){
    b.box(x,y-.95,z-d/2-.06,w+.12,.12,.17,stone);
    for(let xx=x-w/2+1;xx<x+w/2-.5;xx+=1.9){
     b.box(xx,y,z-d/2-.08,1.06,1.75,.16,trim);
     b.box(xx,y,z-d/2-.18,.81,1.48,.09,glass,5);
     b.box(xx,y-.85,z-d/2-.25,1.24,.13,.43,stone);
     for(const sx of [-.64,.64])b.box(xx+sx,y,z-d/2-.14,.22,1.7,.1,[.20,.27,.20]);
    }
   }
   for(let zz=z-d/2+1;zz<z+d/2-.4;zz+=1.9)
    for(let y=3.7;y<h-.8;y+=2.6){
     let side=x<0?x+w/2:x-w/2,sg=x<0?1:-1;
     b.box(side+sg*.06,y,zz,.14,1.75,1.06,trim);
     b.box(side+sg*.15,y,zz,.08,1.48,.81,glass,5);
     b.box(side+sg*.21,y-.85,zz,.4,.13,1.24,stone);
    }
  }
  for(const side of [-1,1]){
   for(let i=0;i<3;i++)house(side*8.6,56.5+i*6.2,7.3,6.1,i%3);
   for(let i=0;i<2;i++)house(side*17,69+i*18,9,7,(i+1)%3);
  }
  // Three recessed 3D shop entrances on the street.
  for(const [x,z,kind] of [[-4.86,56.5,0],[4.86,62.7,1],[-4.86,68.9,2]]){
   let dir=x<0?1:-1;
   b.box(x,1.5,z,.16,3,3.8,trim);
   b.box(x+dir*.09,1.4,z,.10,2.45,3.35,[.20,.16,.12]);
   b.box(x+dir*.15,.62,z,.20,.64,3.15,[.38,.22,.13]);
   for(const zz of [z-1.6,z,z+1.6])b.box(x+dir*.22,1.55,zz,.20,2.8,.11,[.34,.21,.13]);
   b.box(x+dir*.38,2.96,z,.9,.18,4.05,[.32,.14,.10]);
   b.box(x+dir*.20,3.25,z,.22,.48,3.85,[.30,.16,.10]);
   b.quad([x+dir*.33,3.05,z-1.85],[x+dir*.33,3.45,z-1.85],[x+dir*.33,3.45,z+1.85],[x+dir*.33,3.05,z+1.85],[.5,.4,.2],11+kind);
  }
  house(-13,100,13,7,0);house(13,100,13,7,0);
  b.box(0,-.17,100,9,.32,10,[.38,.35,.30],1);
  buildCity(b);
  house(-29,78,9,8,1);house(29,78,9,8,2);
  // Shelves, bottles and projecting awnings give the street shops depth.
  for(const [x,z,kind] of [[-4.86,56.5,0],[4.86,62.7,1],[-4.86,68.9,2]]){
   const d=x<0?1:-1;
   for(const y of [1.05,1.65,2.25]){
    b.box(x+d*.23,y,z,.32,.07,3.05,[.36,.22,.13]);
    for(let i=0;i<8;i++){
     let zz=z-1.28+i*.36;
     if(kind===0)b.box(x+d*.29,y+.20,zz,.12,.33,.23,[.65-i*.025,.55-i*.018,.39]);
     else{
      b.box(x+d*.26,y+.17,zz,.13,.27,.12,[.24,.31,.16]);
      b.box(x+d*.26,y+.33,zz,.07,.07,.07,[.51,.35,.17]);
     }
    }
   }
   for(let i=0;i<12;i++)
    b.box(x+d*.58,2.91,z-1.85+i*.335,.9,.09,.32,i%2?[.64,.52,.33]:[.34,.16,.12]);
  }
  // Outdoor tables beside the tavern.
  for(const z of [67.5,70.3]){
   b.box(-3.75,.39,z,.10,.78,.10,metal);
   b.box(-3.75,.78,z,.72,.10,.72,[.42,.25,.14]);
   b.box(-3.75,.05,z,.46,.10,.46,metal);
  }
  for(let z=55;z<94;z+=8){
   if(z>73&&z<83)continue;
   for(const x of [-3.7,3.7]){
    b.box(x,.12,z,.48,.24,.48,metal);b.box(x,1.65,z,.10,3.1,.10,metal);
    b.box(x,3.3,z,.32,.5,.32,[.83,.64,.34],4);b.box(x,3.58,z,.5,.1,.5,metal);
   }
  }
  return b.data();
}
const skins=[[.59,.39,.27],[.71,.51,.37],[.40,.28,.21]];
export function peopleMesh(time){
  let b=new Mesh();
  const people=[
    {x:0.1,z:-1,range:7,coat:[.25,.24,.23],s:0},
    {x:2,z:5,range:5,coat:[.33,.25,.21],s:1},
    {x:-4,z:19,range:13,coat:[.26,.32,.35],s:2},
    {x:3,z:25,range:12,coat:[.38,.26,.22],s:1},
    {x:-1,z:31,range:10,coat:[.22,.27,.25],s:0},
    {x:-5,z:43,range:8,coat:[.35,.29,.23],s:2}
  ];
  for(let i=0;i<people.length;i++){
    const p=people[i],t=time*.46+i*1.7,z=p.z+Math.sin(t)*p.range*.35,x=p.x;
    const stride=Math.sin(time*5+i)*.12, bob=Math.abs(Math.sin(time*5+i))*.025;
    let y=bob,skin=skins[p.s],coat=p.coat;
    b.oval(x,y+1.57,z,.16,.21,.16,skin);
    b.oval(x,y+1.73,z,.17,.10,.17,[.18,.15,.13]);
    b.oval(x,y+1.15,z,.26,.39,.16,coat);
    b.oval(x,y+.91,z,.23,.20,.15,coat);
    for(let s of [-1,1]){
      b.oval(x+s*.12,y+.48,z+s*stride,.10,.42,.10,[.18,.20,.22],0,s*stride);
      b.oval(x+s*.12,y+.09,z+s*stride+.06,.10,.09,.18,[.15,.13,.12]);
      b.oval(x+s*.28,y+1.08,z-s*stride,.085,.32,.09,coat,0,-s*stride);
      b.oval(x+s*.28,y+.80,z-s*stride,.075,.10,.07,skin);
    }
    if(i===2){b.box(x+.46,.35,z,.35,.65,.46,[.28,.20,.15]);b.box(x+.46,.75,z,.05,.22,.06,metal);}
  }
  return b.data();
}

// Shared walkable areas. Tracks and buffer stops are excluded.
export function stationStand(x,z){
 if(z >= 95.5 && z < 104)return Math.abs(x)<4.2;
 if(z >= 104)return cityStand(x,z);
 if(z < -11)return false;
 if(z<12){
  if(x>=-2.15&&x<=3.65)return true;
  return [-6.7,-11.5,-16.3,-21.2].some(c=>Math.abs(x-c)<(c===-21.2?1.05:.52));
 }
 if(z<15 && x>=-22.1 && x<=3.65)return true;
 if(z<15)return false;
 if(z>37.5&&z<38.6)return Math.abs(x)<2.7;
 if(z<38)return Math.abs(x)<7.6 && !(x>2.1&&x<3.6&&z>17&&z<23.2);
 if(z<51)return Math.abs(x)<11.6 && Math.hypot(x-4,z-46)>.55 && x> -9.1;
 if(z<52.6)return Math.abs(x)<2.6;
 return Math.abs(x)<4.35 || (z>74.3&&z<81.7&&Math.abs(x)<23.6);
}

// A compressed, fictionalized street grid for the playable city prototype.
export const cityPlaces=[
 {name:'Palazzo Vecchietti',chapter:'I · Ira',x:0,z:113,w:12,d:10,h:15,kind:'palace'},
 {name:'Santa Maria Maggiore',chapter:'III · Lussuria',x:-40,z:133,w:13,d:12,h:17,kind:'tower'},
 {name:'Piazza della Repubblica',chapter:'Raccordo',x:20,z:133,w:12,d:12,h:0,kind:'square'},
 {name:'Duomo',chapter:'Riferimento urbano',x:40,z:153,w:15,d:13,h:19,kind:'dome'},
 {name:'Santissima Annunziata',chapter:'VIII · Frode',x:60,z:133,w:13,d:12,h:16,kind:'church'},
 {name:'Piazza della Signoria',chapter:'VI · Violenza',x:20,z:173,w:13,d:12,h:0,kind:'square'},
 {name:'Palazzo Vecchio',chapter:'Riferimento urbano',x:40,z:173,w:12,d:12,h:18,kind:'tower'},
 {name:'Ponte Vecchio',chapter:'V · Avarizia',x:0,z:193,w:14,d:12,h:8,kind:'bridge'},
 {name:'Santa Trinita',chapter:'IX · Tradimento',x:-20,z:173,w:13,d:12,h:14,kind:'church'},
 {name:'Santa Croce',chapter:'Riferimento urbano',x:60,z:173,w:14,d:12,h:17,kind:'church'},
 {name:'San Lorenzo',chapter:'Riferimento urbano',x:-60,z:133,w:13,d:12,h:15,kind:'church'},
 {name:'Galleria degli Uffizi',chapter:'Riferimento urbano',x:20,z:153,w:12,d:12,h:14,kind:'palace'},
 {name:'Palazzo Pucci · finestra murata',chapter:'II · Invidia',x:40,z:133,w:12,d:12,h:13,kind:'palace'},
 {name:'Ospedale degli Innocenti',chapter:'IV · Accidia',x:60,z:153,w:12,d:12,h:11,kind:'loggia'},
 {name:'Chiostrino dei Voti',chapter:'La Madonna senza volto',x:60,z:113,w:12,d:12,h:10,kind:'loggia'},
 {name:'Piazzetta del Giglio',chapter:'XXVI · La sposa resuscitata',x:0,z:153,w:12,d:12,h:0,kind:'square'},
 {name:'Rogo di Savonarola',chapter:'XXXIV · Il rogo',x:0,z:173,w:12,d:12,h:0,kind:'square'},
 {name:'Colonna della Giustizia',chapter:'LI · La giustizia',x:-20,z:153,w:12,d:12,h:0,kind:'square'},
 {name:'Palazzo Pitti',chapter:'Oltrarno',x:0,z:213,w:16,d:12,h:17,kind:'palace'},
 {name:'Santo Spirito',chapter:'Oltrarno',x:-40,z:213,w:13,d:12,h:14,kind:'church'}
];
export const cityBlocks=[];
for(let z=113;z<=213;z+=20)for(let x=-60;x<=60;x+=20){
 if(z===193||z===113&&x===0)continue;
 if(cityPlaces.some(p=>p.x===x&&p.z===z))continue;
 cityBlocks.push({x,z,w:12,d:12,h:8+Math.abs(Math.sin(x*2+z)*3),kind:'house'});
}
export const river={south:186,north:200,bridgeHalfWidth:6};
export const cityStreets=[
 {name:'Via dei Vecchietti',x:0,z:113,w:12,d:20},
 {name:'Via degli Strozzi',x:0,z:123,w:138,d:7},
 {name:'Via Roma',x:10,z:138,w:7,d:29},
 {name:'Via dei Cerretani',x:-35,z:143,w:68,d:7},
 {name:'Via dei Servi',x:50,z:163,w:7,d:25},
 {name:'Via Calzaiuoli',x:30,z:166,w:7,d:42},
 {name:'Lungarno',x:0,z:183,w:138,d:6},
 {name:'Ponte Vecchio',x:0,z:193,w:12,d:14}
];
export function streetAt(x,z){
 if(z<104)return 'Strade di Firenze';
 return cityStreets.find(s=>Math.abs(x-s.x)<=s.w/2&&Math.abs(z-s.z)<=s.d/2)?.name||'Centro storico';
}
export function cityStand(x,z){
 if(x < -69 || x > 69 || z < 104 || z > 222)return false;
 if(z>=river.south&&z<=river.north&&Math.abs(x)>river.bridgeHalfWidth)return false;
 // The bridge is a walkway with shops along its two edges.
 if(z>=river.south&&z<=river.north)return Math.abs(x)<3.2;
 if(parkedCars.some(c=>Math.abs(x-c.x)<2.05&&Math.abs(z-c.z)<.95))return false;
 return ![...cityBlocks,...cityPlaces].some(p=>p.kind!=='square'&&p.kind!=='bridge'&&Math.abs(x-p.x)<p.w/2+.3&&Math.abs(z-p.z)<p.d/2+.3);
}
// Street furniture is anchored to the same ground as the buildings.
export const parkedCars=[];
for(let z=123;z<=183;z+=20)for(let x=-58;x<=58;x+=16)
 parkedCars.push({x,z:z+2.55,angle:0});
const tile=(i,n)=>[(i%n)/n+.002,Math.floor(i/n)/n+.002,((i%n)+1)/n-.002,(Math.floor(i/n)+1)/n-.002];
function spriteSide(b,x,y,z,w,h,index,axis='x'){
 let a,b1,c,d;
 if(axis==='x'){
  a=[x-w/2,y+h,z];b1=[x+w/2,y+h,z];c=[x+w/2,y,z];d=[x-w/2,y,z];
 }else{
  a=[x,y+h,z-w/2];b1=[x,y+h,z+w/2];c=[x,y,z+w/2];d=[x,y,z-w/2];
 }
 b.picture(a,b1,c,d,tile(index,3),21);
}
function facadeBox(b,x,z,w,h,d,index){
 const uv=tile(index,2),a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2;
 b.picture([a,h,f],[c,h,f],[c,0,f],[a,0,f],uv,20);
 b.picture([c,h,g],[a,h,g],[a,0,g],[c,0,g],uv,20);
 b.picture([a,h,g],[a,h,f],[a,0,f],[a,0,g],uv,20);
 b.picture([c,h,f],[c,h,g],[c,0,g],[c,0,f],uv,20);
}
function carMesh(b,x,z,dir=1,tone=0){
 for(let side of [-1,1])spriteSide(b,x,0,z+side*.78,3.8,1.65,tone%2?4:3);
 const colors=[[.40,.22,.17],[.24,.34,.37],[.57,.49,.35],[.29,.31,.23]];
 const c=colors[tone%4], glassCar=[.20,.29,.32], rubber=[.13,.14,.14];
 const box=(dx,y,dz,w,h,d,col,m=16)=>b.box(x+dx*dir,y,z+dz*dir,w,h,d,col,m);
 box(0,.48,0,3.55,.47,1.48,c);
 box(-.12,.87,0,1.85,.56,1.32,c);
 for(let side of [-1,1]){
  box(-.12,.91,side*.672,1.56,.36,.025,glassCar,5);
  box(-.12,.91,side*.69,.055,.38,.03,c);
  for(let dx of [-1.12,1.12])box(dx,.29,side*.72,.48,.48,.19,rubber);
 }
 box(.82,.92,0,.035,.35,1.17,glassCar,5);
 box(-1.06,.92,0,.035,.35,1.17,glassCar,5);
 for(let dz of [-.49,.49]){
  box(1.79,.52,dz,.04,.16,.29,[.86,.73,.43],4);
  box(-1.79,.52,dz,.04,.14,.26,[.55,.15,.10],4);
 }
}
function streetLamp(b,x,z){
 spriteSide(b,x,0,z,1.7,3.8,0);
 spriteSide(b,x,0,z,1.7,3.8,0,'z');
 b.box(x,.12,z,.48,.24,.48,metal,16);
 b.box(x,.38,z,.25,.35,.25,metal,16);
 b.box(x,1.75,z,.105,2.7,.105,metal,16);
 b.box(x,3.02,z,.34,.12,.34,metal,16);
 b.box(x,3.30,z,.28,.48,.28,[.78,.61,.32],4);
 for(let dx of [-.16,.16])for(let dz of [-.16,.16])
  b.box(x+dx,3.3,z+dz,.035,.5,.035,metal,16);
 b.box(x,3.56,z,.42,.13,.42,metal,16);
 b.box(x,3.66,z,.18,.12,.18,metal,16);
}
function cityFurniture(b){
 parkedCars.forEach((c,i)=>carMesh(b,c.x,c.z,1,i));
 for(let z=123;z<=183;z+=20)for(let x=-64;x<=64;x+=20){
  streetLamp(b,x,z-3.65);
  b.box(x+1.1,.38,z-3.75,.12,.76,.12,metal,16);
 }
 // Shops occupy the ground floor of selected houses.
 cityBlocks.filter((p,i)=>i%5===0).forEach((p,i)=>{
  let x=p.x,z=p.z-p.d/2-.20, timber=[.27,.17,.10];
  spriteSide(b,x,0,z-.95,4.8,3.3,1);
  b.box(x,1.48,z,4.7,2.95,.28,timber,16);
  b.box(x,1.35,z-.17,4.12,1.95,.08,[.25,.36,.39],5);
  for(let dx of [-2.18,-.72,.72,2.18])
   b.box(x+dx,1.35,z-.23,.11,2.15,.12,timber,16);
  b.box(x,2.64,z-.20,4.7,.45,.18,[[.38,.22,.15],[.24,.32,.26],[.44,.28,.17]][i%3],16);
  b.box(x,2.94,z-.28,4.95,.13,.46,stone,16);
  for(let j=0;j<5;j++){
   let xx=x-2.25+j*.9;
   b.quad([xx,2.43,z-.23],[xx+.9,2.43,z-.23],[xx+.9,2.18,z-.85],[xx,2.18,z-.85],j%2?[.69,.55,.35]:[.34,.27,.19],16);
  }
 });
}
export function cityLifeMesh(time){
 const b=new Mesh();
 // Traffic runs along the east-west streets, within their road width.
 for(let i=0;i<4;i++){
  let phase=(time*(2.2+i*.35)+i*31)%136;
  let dir=i%2?-1:1, x=dir*(phase-68);
  carMesh(b,x,123+i*20-.8,dir,i);
 }
 // Small articulated pigeons, with wings changing angle in flight.
 for(let i=0;i<9;i++){
  let a=time*.42+i*2.39,x=20+Math.cos(a)*(3+i*.55),
      z=153+Math.sin(a)*(3+i*.4), y=1.5+(i%3)*.65+Math.sin(a*2)*.24;
  spriteSide(b,x,y-.25,z, .75,.65,6);
  let f=Math.sin(time*10+i)*.22, c=[.32,.34,.34];
  b.box(x,y,z,.17,.12,.30,c,16);
  b.box(x,y+.045,z-.15,.10,.10,.10,[.24,.31,.28],16);
  for(let side of [-1,1])
   b.quad([x+side*.06,y,z-.09],[x+side*.36,y+f,z-.04],
     [x+side*.31,y+f*.85,z+.11],[x+side*.06,y,z+.10],c,16);
 }
 return b.data();
}
function buildCity(b,only=null){
 const walls=[[.55,.40,.27],[.49,.42,.33],[.57,.45,.32]],roof=[.36,.20,.14];
 if(!only){
 b.box(0,-.35,144.5,140,.55,83,[.36,.33,.28],1);
 b.box(0,-.35,211,140,.55,22,[.36,.33,.28],1);
 // Street surfaces follow the gaps between blocks.
 for(let x=-70;x<=70;x+=20){
  b.box(x,-.06,144,6.8,.10,82,[.32,.30,.27],1);
 }
 for(let z=123;z<=183;z+=20){
  b.box(0,-.055,z,138,.10,6.8,[.32,.30,.27],1);

 }


 for(let x=-70;x<=70;x+=20)b.box(x,-.06,212,6.8,.10,20,[.32,.30,.27],1);
 b.box(0,-.055,203,138,.10,5,[.32,.30,.27],1);
 // The Arno sits below the street. Only the bridge spans the water.
 b.box(0,-3.85,193,140,.18,14,[.27,.39,.40],5);
 for(let zz of [185.8,200.2]){
  for(let xx=-69;xx<69;xx+=2){
   if(Math.abs(xx)<7)continue;
   b.box(xx,-1.85,zz,1.98,3.8,.65,stone,3);
   b.box(xx,.08,zz,1.98,.32,.72,stone,3);
  }
 }
 // Ponte Vecchio. Three open arches run below the walking deck.
 const bridgeStone=[.53,.43,.31], deck=-.06;
 b.box(0,deck-.16,193,11,.32,16,[.48,.42,.33],1);
 for(let zz of [186.2,190.6,195.1,199.8]){
  b.box(0,-2.05,zz,11,3.8,1.05,bridgeStone,3);
 }
 for(let [start,end] of [[186.72,190.08],[191.12,194.58],[195.62,199.28]]){
  const n=14;
  for(let i=0;i<n;i++){
   let t=i/n,tt=(i+1)/n,z0=start+(end-start)*t,z1=start+(end-start)*tt;
   let y0=-3.65+2.9*Math.sin(Math.PI*t)**.65,y1=-3.65+2.9*Math.sin(Math.PI*tt)**.65;
   for(let x of [-5.5,5.5]){
    b.quad([x,y0,z0],[x,y1,z1],[x,-.30,z1],[x,-.30,z0],bridgeStone,3);
    b.quad([x*1.003,y0,z0],[x*1.003,y1,z1],[x*1.003,y1+.22,z1],[x*1.003,y0+.22,z0],[.65,.53,.38],3);
   }
   b.quad([-5.5,y0,z0],[5.5,y0,z0],[5.5,y1,z1],[-5.5,y1,z1],bridgeStone,3);
  }
 }
 for(let xx of [-5.53,5.53]){
  b.picture([xx,4.8,185.5],[xx,4.8,200.5],[xx,-3.6,200.5],[xx,-3.6,185.5],tile(1,2),22);
 }
 for(let xx of [-4.6,4.6]){
  b.box(xx,.36,193,.42,.72,15,stone,3);
  for(let zz=187.8;zz<=198.5;zz+=2.7){
   let h=2.1+Math.abs(Math.sin(zz))*1.4;
   b.box(xx,h/2+.12,zz,1.65,h,2.55,[.58,.39,.21],14);
   b.box(xx,1.45,zz,1.74,1.1,1.45,[.26,.19,.12]);
   b.box(xx,h+.23,zz,1.95,.28,2.8,roof);
  }
 }
 // Contact shadows and raised stone foundations anchor painted landmarks.
 for(const q of cityPlaces.filter(q=>['Palazzo Vecchietti','Duomo'].includes(q.name))){
  b.oval(q.x,.012,q.z,q.w*.54,.008,q.d*.54,[.30,.27,.23],15);
 }
 cityFurniture(b);
 } // Ground and street furniture belong to the static city.
 for(let p of [...cityBlocks,...cityPlaces]){
  if(only && p.name!==only)continue;
  let {x,z,w,d,h,kind}=p;
  if(kind==='bridge')continue;
  b.box(x,-.015,z,w+1.6,.16,d+1.6,[.52,.46,.36],1);
  const storyArt={
   'Santa Maria Maggiore':0,'Palazzo Pucci · finestra murata':1,
   'Ospedale degli Innocenti':2,'Colonna della Giustizia':3
  };
  if(p.name in storyArt){
   const f=z-d/2-.45,top=kind==='square'?8:h*1.25;
   b.picture([x-w/2,top,f],[x+w/2,top,f],[x+w/2,0,f],[x-w/2,0,f],tile(storyArt[p.name],2),25);
  }
  if(kind==='square'){
   for(let xx of [x-w/2+1,x+w/2-1])for(let zz of [z-d/2+1,z+d/2-1]){
    b.box(xx,.15,zz,.5,.3,.5,metal);b.box(xx,1.5,zz,.1,2.7,.1,metal);b.box(xx,2.9,zz,.35,.45,.35,gold);
   }
   if(p.name==='Colonna della Giustizia'){
    b.box(x,.24,z,1.7,.48,1.7,stone,3);
    b.box(x,2.9,z,.72,5.3,.72,stone,3);
    b.box(x,5.55,z,1.15,.28,1.15,stone,3);
    b.oval(x,6.35,z,.32,.72,.28,[.30,.26,.18],16);
   }else if(p.name==='Rogo di Savonarola'){
    b.oval(x,.035,z,1.1,.035,1.1,[.39,.31,.21],16);
   }
   continue;
  }
  // Lamp posts at the edge of each sidewalk.
  for(let zz of [z-d/2-.55,z+d/2+.55]){
   let xx=x+w/2+.55;
   b.box(xx,.12,zz,.38,.24,.38,metal);
   b.box(xx,1.5,zz,.09,2.8,.09,metal);
   b.box(xx,2.92,zz,.28,.40,.28,gold);
   b.box(xx,3.15,zz,.39,.10,.39,metal);
  }
  let col=kind==='dome'||kind==='church'?[.68,.61,.49]:walls[Math.abs(Math.round(x+z))%3];
  if(kind==='house')facadeBox(b,x,z,w,h,d,Math.abs(Math.round(x/20+z))%4);
  else b.box(x,h/2,z,w,h,d,col,14);
  b.box(x,h,z,w+.45,.35,d+.45,stone);
  b.box(x,h+.4,z,w+.3,.45,d+.3,roof);
  if(kind==='house'||kind==='palace'){
   let a=x-w/2-.22,c=x+w/2+.22,f=z-d/2-.22,g=z+d/2+.22,r=h+.48;
   b.quad([a,r,f],[a,r,g],[x,r+.95,g],[x,r+.95,f],roof,24);
   b.quad([x,r+.95,f],[x,r+.95,g],[c,r,g],[c,r,f],[.43,.23,.15],24);
   b.quad([a,r,f],[x,r+.95,f],[c,r,f],[c,r,f],roof);
   b.quad([a,r,g],[x,r+.95,g],[c,r,g],[c,r,g],roof);
   if(kind==='house'){
    b.box(x+w*.24,h+1.02,z+d*.22,.55,1.15,.55,stone,3);
    b.box(x+w*.24,h+1.62,z+d*.22,.74,.18,.74,roof);
   }
  }
  for(let yy=3.5;kind!=='house'&&yy<h-1;yy+=3){
   for(let xx=x-w/2+1;xx<x+w/2-.5;xx+=2){
    for(let side of [-1,1]){
     b.box(xx,yy,z+side*(d/2+.05),1.1,1.8,.12,trim);
     b.box(xx,yy,z+side*(d/2+.14),.8,1.5,.1,glass,5);
     b.box(xx,yy-.91,z+side*(d/2+.22),1.25,.12,.38,stone,3);
     if(kind==='house')for(let dx of [-.64,.64])
      b.box(xx+dx,yy,z+side*(d/2+.12),.23,1.55,.10,[.23,.29,.19]);
    }
   }
   for(let zz=z-d/2+1;zz<z+d/2-.5;zz+=2)for(let side of [-1,1]){
    b.box(x+side*(w/2+.05),yy,zz,.12,1.8,1.1,trim);
    b.box(x+side*(w/2+.14),yy,zz,.1,1.5,.8,glass,5);
   }
  }
  if(kind!=='house')b.box(x,1.4,z-d/2-.08,1.8,2.8,.18,[.27,.17,.10]);
  if(kind==='dome'){
   b.box(x,h+1,z,w*.65,2,d*.7,stone);
   // Octagonal terracotta dome with stone ribs and a lantern.
   const levels=[[0,1],[1.7,.95],[3.6,.76],[5.2,.43],[6,.14]];
   const point=(i,y,r)=>[x+w*.21+Math.cos(i*Math.PI/4)*w*.25*r,h+2+y*1.35,z+Math.sin(i*Math.PI/4)*d*.33*r];
   for(let i=0;i<8;i++)for(let j=0;j<levels.length-1;j++){
    let [y,r]=levels[j],[yy,rr]=levels[j+1];
    b.quad(point(i,y,r),point(i+1,y,r),point(i+1,yy,rr),point(i,yy,rr),[.58,.31,.19]);
    let a=point(i,y,r*1.005),d1=point(i+.035,y,r*1.005),c=point(i+.035,yy,rr*1.005),e=point(i,yy,rr*1.005);
    b.quad(a,d1,c,e,stone);
   }
   b.box(x+w*.21,h+10.9,z,1.25,1.4,1.25,stone,3);
   b.box(x+w*.21,h+11.7,z,1.5,.22,1.5,roof);
   // Giotto's campanile, beside the cathedral.
   let tx=x-w*.39,tz=z-d*.28,th=h+5;
   b.box(tx,th/2,tz,2.4,th,2.4,stone,3);
   for(let yy=3;yy<th;yy+=2.5){
    b.box(tx,yy,tz,2.52,.16,2.52,[.29,.37,.31]);
    b.box(tx,yy+1,tz-1.23,1.1,1.3,.12,[.24,.29,.26]);
    b.box(tx+1.23,yy+1,tz,.12,1.3,1.1,[.24,.29,.26]);
   }
   b.box(tx,th+.15,tz,2.8,.3,2.8,stone,3);

  }else if(kind==='tower'){
   b.box(x-w*.25,h+2,z,2.5,4,2.5,stone);
   b.box(x-w*.25,h+4.1,z,2.9,.4,2.9,roof);
  }
  if(p.name==='Palazzo Vecchietti'||p.name==='Duomo'||p.name==='Palazzo Pitti'){
   const k=p.name==='Duomo'?0:p.name==='Palazzo Vecchietti'?2:3;
   const top=p.name==='Duomo'?h+13:h+.6;
   const f=z-d/2-.4;
   b.picture([x-w/2,top,f],[x+w/2,top,f],[x+w/2,0,f],[x-w/2,0,f],tile(k,2),22);
  }
  if(kind==='loggia'){
   const f=z-d/2-.65;
   b.box(x,.13,f,w+.5,.25,1.5,stone,3);
   b.box(x,h*.38,f,w+.3,.22,1.45,stone,3);
   for(let xx=x-w/2+.5;xx<x+w/2;xx+=1.55){
    b.box(xx,h*.18,f,.22,h*.35,.22,stone,3);
    b.box(xx,.27,f,.40,.25,.40,stone,3);
    b.box(xx,h*.34,f,.42,.18,.42,stone,3);
    b.oval(xx,h*.43,f,.17,.17,.13,[.22,.39,.52],16);
   }
  }
  if(p.name==='Palazzo Pucci · finestra murata'){
   b.box(x,1.5,z-d/2-.22,1.65,2.7,.16,stone,3);
   b.box(x,1.5,z-d/2-.32,1.34,2.35,.08,[.46,.39,.29],14);
  }
  if(kind==='palace'){
   // Rusticated courses, arched window heads and a projecting corner sculpture.
   for(let yy=3;yy<h;yy+=3)b.box(x,yy,z,w+.22,.15,d+.22,stone,3);
   function arch(cx,base,rad,side){
    const P=(u,y)=>side===0?[cx+u,y,z-d/2-.23]:[x+w/2+.23,y,cx+u];
    for(let i=0;i<10;i++){
     let a=Math.PI*i/10,aa=Math.PI*(i+1)/10;
     let v=(r,t)=>P(Math.cos(t)*r,base+Math.sin(t)*r);
     b.quad(P(0,base),v(rad,a),v(rad,aa),P(0,base),[.25,.25,.21]);
     b.quad(v(rad,a),v(rad+.21,a),v(rad+.21,aa),v(rad,aa),stone,3);
    }
   }
   for(let yy=3.5;kind!=='house'&&yy<h-1;yy+=3){
    for(let xx=x-w/2+1;xx<x+w/2-.5;xx+=2)arch(xx,yy+.65,.43,0);
    for(let zz=z-d/2+1;zz<z+d/2-.5;zz+=2)arch(zz,yy+.65,.43,1);
   }
   const bx=x+w/2+.20,bz=z-d/2-.18,bronze=[.25,.25,.15];
   b.box(bx,3.8,bz,.7,.25,.7,stone,3);
   b.oval(bx,4.27,bz,.22,.35,.19,bronze);
   b.oval(bx,4.65,bz,.16,.17,.16,bronze);
   for(let s of [-1,1]){
    b.oval(bx+s*.15,4.78,bz,.06,.15,.06,bronze);
    b.oval(bx+s*.19,4.05,bz-.09,.12,.19,.15,bronze);
   }
  }
  if(kind==='church'||kind==='dome'){
   for(let yy=1;yy<h;yy+=1.3){
    b.box(x,yy,z-d/2-.04,w,.14,.10,[.30,.38,.32]);
    b.box(x+w/2+.04,yy,z,.10,.14,d,[.30,.38,.32]);
   }
   b.oval(x, h*.66,z-d/2-.13,.85,.85,.12,[.24,.32,.30],5);
  }
 }
}

export function landmarkMesh(name){
 const b=new Mesh();buildCity(b,name);return b.data();
}
