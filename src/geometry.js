import {buildDungeon,cuv} from './dungeon.js';
import {buildChapters} from './chapters.js';
import {makeStreetNetwork,Traffic,vehiclePosition,signalPhase,sidewalkWalkers} from './urban-mobility.js';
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
function spriteStation(b,x,y,z,w,h,index,mat,axis='x'){
 const uv=cell(index,3,mat===29?3:2);
 if(axis==='z')b.picture([x,y+h,z-w/2],[x,y+h,z+w/2],[x,y,z+w/2],[x,y,z-w/2],uv,mat);
 else b.picture([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],uv,mat);
}
// Niente arredi dove si cammina o si guida: sulle carrabili stanno fuori dall'asfalto,
// sulle pedonali solo accostati al bordo. E mai due uno dentro l'altro.
export function intralcia(x,z,half=.5){
 return openStreets.some(r=>lineDist(x,z,r.points)<(roadMode(r)==='traffic'?r.width/2+1.5+half*.6:r.width/2-1));
}
const posti=[];
export function postoLibero(x,z,half=.5){
 if(intralcia(x,z,half)||posti.some(p=>Math.hypot(p.x-x,p.z-z)<(p.half+half)*.75))return false;
 posti.push({x,z,half});return true;
}
// A bench is fixed to the floor, with timber slats and iron feet.
function bench(b,x,z){
 if(!postoLibero(x,z,1))return;
 const wood=[.43,.25,.13],iron=[.16,.19,.19];
 for(const dz of [-.68,.68]){
  for(const dx of [-.22,.22]){
   b.box(x+dx,.23,z+dz,.075,.46,.075,iron);
   b.box(x+dx,.035,z+dz,.20,.06,.22,iron);
  }
  b.box(x,.43,z+dz,.65,.09,.09,iron);
  b.box(x+.27,.73,z+dz,.065,.66,.065,iron);
  b.box(x,.77,z+dz,.60,.06,.065,iron);
 }
 for(let j=0;j<4;j++)b.box(x-.23+j*.15,.54,z,.13,.09,1.9,wood,16);
 for(let j=0;j<3;j++)b.box(x+.29,.70+j*.15,z,.09,.12,1.9,wood,16);
}
export function buildStation(){
  let b=new Mesh();
  // Terminal platforms extend away from the head concourse.
  // Continuous subgrade closes the view below and beside the station.
  b.box(-12,-.83,-3,160,.32,214,[.33,.32,.29],1);
  // The train shed is open along the platforms. Its glass and steel
  // roof spans the tracks, with supports on the platforms only.
  b.box(4.45,-.04,-30,.24,.14,84,[.50,.48,.42],42);
  // The lateral station wing closes the platform view toward the city.
  // Glazed bays sit within a continuous horizontal travertine elevation.
  const facade=[.69,.64,.53],wingFrame=[.26,.28,.25];
  b.box(6.1,2.2,-30,.42,4.4,84,facade,66);
  b.box(5.83,.38,-30,.22,.76,84,[.46,.43,.36],3);
  b.box(5.83,4.20,-30,.25,.32,84,facade,3);
  for(let z=-70;z<12;z+=3.4){
   b.box(5.83,2.38,z,.18,2.95,3.05,wingFrame);
   b.box(5.71,2.38,z,.09,2.73,2.85,[.32,.39,.39],5);
   b.box(5.65,2.38,z,.07,2.73,.055,wingFrame);
   b.box(5.65,3.18,z,.07,.06,2.85,wingFrame);
  }
  b.box(10.3,4.48,-30,8.7,.19,84,facade,3);

  b.box(1.1,-.17,-30,6.8,.32,84,[.38,.36,.33],1);
  b.box(-4.3,-.4,-30,4,.15,84,[.21,.20,.19],1);
  for(let z=-71.8;z<12;z+=.7){
   b.box(-4.3,-.29,z,2.4,.09,.16,[.28,.23,.19]);
   b.box(-1.5,.008,z,.12,.018,.58,[.76,.59,.22]);
  }
  for(const x of [-5.3,-3.3])b.box(x,-.20,-30,.09,.12,84,metal);
  for(let z=-72;z<12;z+=3){
   for(let x=-22.5;x<4.4;x+=3){
    const tint=(Math.round(z+72)/3+Math.round(x+22.5)/3)%3;
    b.box(x+1.5,4.48,z+1.5,2.96,.07,2.96,
     tint===0?[.40,.49,.50]:[.34,.43,.45],64);
   }
   b.box(-9,4.37,z,27.2,.15,.13,metal);
  }
  for(const x of [-22.5,-19.5,-16.5,-13.5,-10.5,-7.5,-4.5,-1.5,1.5,4.5])
   b.box(x,4.4,-30,.07,.11,84,metal);
  for(let z=-70;z<12;z+=4){
   b.box(3.9,2.1,z,.16,4.2,.16,metal);
   b.box(2.2,4.22,z,1.1,.07,.19,[.98,.78,.47],4);
  }
  // I treni sono il disegno 173: fiancate, testa e coda, due carrozze per convoglio.
  const tuv=(x,y,w,h)=>[(x+1)/4096,(y+1)/4096,(x+w-1)/4096,(y+h-1)/4096];
  const testa=tuv(2048,2048,384,608),coda=tuv(2432,2048,384,608),lungo=tuv(0,2048,2048,576),porta=tuv(0,2624,1152,576);
  for(const x of [-4.3,-9.1,-13.9,-18.7]){
   for(let z=-69;z+18<=9;z+=19){
    b.box(x,.36,z+9,1.3,.5,17.6,[.16,.14,.12]);
    for(const [k,uv] of [[0,lungo],[1,porta]]){
     const z0=z+k*9,z1=z0+9,e=x+.83,o=x-.83;
     b.picture([e,2.85,z0],[e,2.85,z1],[e,.02,z1],[e,.02,z0],uv,96);
     b.picture([o,2.85,z1],[o,2.85,z0],[o,.02,z0],[o,.02,z1],uv,96);
    }
    b.picture([x-.86,2.95,z],[x+.86,2.95,z],[x+.86,.02,z],[x-.86,.02,z],coda,96);
    b.picture([x+.86,2.95,z+18],[x-.86,2.95,z+18],[x-.86,.02,z+18],[x+.86,.02,z+18],testa,96);
    b.quad([x-.6,2.66,z],[x+.6,2.66,z],[x+.6,2.66,z+18],[x-.6,2.66,z+18],[.40,.40,.39]);
   }
  }
  // The head canopy covers the full transverse platform. Every sign and
  // column below it is attached to a real structural member.
  b.box(-9.0,4.43,13.6,27.5,.18,3.4,metal,64);
  for(let x=-22.5;x<4.4;x+=2.7){
   b.box(x+1.35,4.54,13.6,2.56,.07,3.24,[.38,.47,.49],64);
   b.box(x,4.32,13.6,.10,.15,3.4,metal);
  }
  b.box(-22.7,2.15,-29,.32,4.3,87,facade,66);
  b.box(-22.46,.36,-29,.19,.72,87,[.43,.41,.35],16);
  for(let z=-70;z<13;z+=3.5){
   b.box(-22.48,2.45,z,.12,2.65,3.12,wingFrame);
   b.box(-22.39,2.45,z,.08,2.43,2.91,[.30,.38,.40],5);
   b.box(-22.32,2.45,z,.07,2.43,.06,wingFrame);
  }
  // Close the rear of the transverse platform where it meets the hall.
  // The opening at x=-8..3 remains the unobstructed passenger connection.
  b.box(-15.35,2.2,15.10,14.4,4.4,.28,facade,66);
  b.box(-15.35,.35,14.92,14.4,.70,.18,[.45,.42,.35],16);
  b.box(-15.35,4.30,14.94,14.4,.18,.20,wingFrame);
  for(let x=-21.8;x< -8.7;x+=2.65){
   b.box(x,2.48,14.92,2.34,2.80,.15,wingFrame);
   b.box(x,2.48,14.82,2.16,2.62,.08,[.32,.39,.39],5);
   b.box(x,2.48,14.76,.06,2.62,.06,wingFrame);
  }
  // Main hall, alternating stone floor bands
  b.box(0,-.15,25,16,.3,26,[.68,.59,.48],6);
  b.box(-8.1,2.8,26.5,.3,5.6,23,facade,66);
  b.box(8.1,2.8,25,.3,5.6,26,facade,66);
  b.box(0,5.6,25,16.3,.24,26,[.38,.47,.49],64);
  // Portal from platform, with clear central passage
  for(let z of [12,38]){
    if(z===38)b.box(-5.5,2.7,z,5,5.4,.34,facade,66);
    b.box(5.5,2.7,z,5,5.4,.34,facade,66);
    b.box(0,4.65,z,6,1.5,.36,facade,66);
    b.box(0,3.93,z,6,.12,.4,trim);
  }
  for(let z=14;z<37;z+=3.5){
    b.box(0,5.38,z,16,.14,.12,metal);
    // Suspended luminaires, with a thin diffuser and a metal housing.
    for(const x of [-3.6,3.6]){
     for(const dx of [-.68,.68])b.box(x+dx,5.19,z,.025,.32,.025,metal);
     b.box(x,5.02,z,1.8,.075,.22,metal);
     b.box(x,4.967,z,1.69,.035,.16,[1,.87,.63],4);
    }
  }
  // Di fronte, le stesse botteghe delle strade.
  for(const [n,zc] of [[0,19.6],[3,24],[5,28.4]])stationFront(b,-7.9,zc,1,n);
  // Waiting room seats and the folded newspaper, on the right of the passage.
  for(const z of [18,20,22]){
    bench(b,2.8,z);
  }
  b.box(2.65,.615,20,.52,.045,.72,[.76,.70,.57]);
  b.box(2.65,.642,19.77,.44,.012,.07,[.22,.19,.16]);
  for(let z=19.86;z<20.32;z+=.055)
    for(const x of [2.54,2.77])b.box(x,.642,z,.17,.009,.012,[.32,.29,.24]);
  // Glass roof panels and clock above the exit
  b.box(4.5,5.43,25,5.5,.07,24,[.40,.51,.55],5);
  for(let z=13;z<37;z+=1.4)b.box(4.5,5.36,z,5.5,.06,.055,metal);

  // Rationalist travertine frontage, with a low horizontal profile.
  // The head building is parallel to the transverse concourse.
  const trav=[.72,.66,.54],joint=[.48,.44,.36],frame=[.24,.27,.25];
  for(const [cx,width] of [[-21,18],[13,10]]){
   b.box(cx,2.65,33,width,5.3,10,trav,3);
   b.box(cx,5.36,33,width+.25,.22,10.25,joint,3);
  }
  b.box(0,-.16,45,64,.32,14,[.52,.49,.42],42);
  // Replace the former courtyard walls with an open station square.
  for(const [cx,width] of [[-21,18],[13,10]]){
   b.box(cx,.32,38.07,width,.64,.20,joint,3);
   for(let x=cx-width/2+.6;x<cx+width/2-.6;x+=1.55){
    b.box(x,2.6,38.11,1.15,3.8,.12,frame);
    b.box(x,2.6,38.19,1.02,3.60,.07,glass,5);
    b.box(x,2.6,38.24,.045,3.60,.06,frame);
    b.box(x,3.72,38.24,1.05,.06,.06,frame);
   }
  }
  b.box(-3.9,5.98,38,24.3,.28,.62,joint,3);
  b.box(0,4.0,38.18,6,.12,.65,frame);
  // Sloping glass cascade over the main entrance.
  for(let x=-3;x<3;x+=.75){
   b.quad([x,6.12,35.8],[x+.75,6.12,35.8],
    [x+.75,4.12,38.25],[x,4.12,38.25],[.38,.49,.51],5);
   b.quad([x,6.12,35.8],[x+.035,6.12,35.8],
    [x+.035,4.12,38.25],[x,4.12,38.25],frame);
  }
  // Expansion joints and a border distinguish the square from the road.
  for(const x of [-15,15])b.box(x,.01,45,.18,.025,13,joint,42);
  streetLamp(b,4,46);
  // La borsa di Giulia, per terra ai piedi del lampione (215)
  b.oval(4,.03,45.3,.55,.004,.4,[0,0,0],97);
  const u=3840/4096,v=3840/2048;
  // appoggiata al palo e inclinata verso chi arriva, così si vede da lontano
  b.picture([3.4,.78,45.55],[4.6,.78,45.55],[4.6,.03,45.1],[3.4,.03,45.1],[u,v,1,4096/2048],95);
  // Edicola, bar e biglietteria della stazione (disegno 202).
  [28.4,24,19.6].forEach((zc,i)=>{
   const u=(1+i)/4;
   b.picture([7.9,4.3,zc+2.15],[7.9,4.3,zc-2.15],[7.9,0,zc-2.15],[7.9,0,zc+2.15],[u+.001,.2505,u+.249,.3745],67);
  });
  // Hang the clock and compact departure board in front of the glazing.
  // Faces look toward the platforms and remain clear of the exit canopy.
  for(const x of [-3.1,0])b.box(x,4.91,33.2,.045,.88,.045,metal);
  b.box(0,4.12,33.2,.82,.82,.12,metal);
  b.picture([-.38,4.50,33.13],[.38,4.50,33.13],[.38,3.74,33.13],[-.38,3.74,33.13],[0,0,1,1],8);
  b.box(-3.1,4.12,33.2,2.15,.78,.12,metal);
  b.picture([-4.10,4.46,33.13],[-2.10,4.46,33.13],[-2.10,3.78,33.13],[-4.10,3.78,33.13],[0,0,1,1],9);

  // Planters and clipped hedges along the edge of the forecourt.
  for(let z=41;z<50;z+=3.2)spriteFace(b,-14.5,0,z,2.1,1.55,cell(8,3,3),21,0,1);
  // Seats and waste bins on the platform.
  for(const z of [-5,3])bench(b,3.12,z);
  b.box(3.15,.45,8,.45,.9,.45,metal);

  // Island platforms and the transverse head concourse, behind the buffers.
  for(const x of [-6.7,-11.5,-16.3,-21.2]){
   const width=x===-21.2?2.4:1.3;
   b.box(x,-.17,-30,width,.32,84,[.38,.36,.33],1);
   for(let z=-71.7;z<12;z+=.75){
    b.box(x+width/2-.11,.008,z,.10,.018,.58,[.76,.59,.22]);
    b.box(x-width/2+.11,.008,z,.10,.018,.58,[.76,.59,.22]);
   }
   for(let z=-68;z<12;z+=6){
    b.box(x,2.12,z,.13,4.2,.13,metal);
    b.box(x,4.23,z,1.3,.14,.18,metal);
   }

  }
  for(const x of [-9.1,-13.9,-18.7]){
   b.box(x,-.4,-30,3.4,.16,84,[.22,.23,.22],1);
   for(const xx of [x-1,x+1])b.box(xx,-.24,-30,.1,.12,84,metal);
  }

  b.box(-8.9,-.185,13.55,27.2,.32,3.1,[.39,.36,.32],1);
  b.box(-14.6,4.35,12.05,15.8,.18,.55,metal);
  for(const x of [-21.2,-16.3,-11.5,-6.7])b.box(x,2.1,12.1,.14,4.2,.14,metal);
  b.box(0,4.65,12,6,1.5,.36,stone,3);
  b.box(-5.5,4.65,12,5,1.5,.34,stone,3);
  // Platform signs face the transverse concourse, clear of the tracks.
  const digitSegments=[[0,1,1,0],[.5,.5,0,1],[.5,-.5,0,1],[0,-1,1,0],[-.5,-.5,0,1],[-.5,.5,0,1],[0,0,1,0]];
  const numbers=[[1,2],[0,1,6,4,3],[0,1,6,2,3],[5,6,1,2]];
  for(const [i,x] of [-1,-6.7,-11.5,-16.3].entries()){
   b.box(x,3.97,13.3,.055,.78,.055,metal);
   b.box(x,3.22,13.3,.78,.85,.10,dark);
   for(const seg of numbers[i]){
    const [u,v,horizontal,vertical]=digitSegments[seg];
    b.box(x+u*.36,3.22+v*.31,13.365,horizontal?.35:.055,vertical?.30:.055,.025,[.94,.76,.39],4);
   }
  }
  // Buffer stops at the terminal end. Tracks never enter the forecourt.
  for(const x of [-4.3,-9.1,-13.9,-18.7]){
   b.box(x,.13,11.1,2.8,.28,.7,ironColor());
   for(const xx of [x-.9,x+.9])b.box(xx,.55,10.95,.18,.9,.42,metal);
   b.box(x,.83,10.95,2.65,.23,.38,[.57,.14,.10]);
  }
  function ironColor(){return [.22,.23,.22];}
  // The station exit joins the geographic street network.
  b.box(0,-.17,77.5,7.8,.43,53,[.38,.35,.30],41);
  // A continuous forecourt, sidewalks and street connect to the city.
  b.box(0,-.33,77,52,.35,52,[.42,.39,.33],42);
  for(const side of [-1,1]){
   b.box(side*6.95,.015,78,6.1,.25,52,[.58,.53,.44],42);
   b.box(side*3.90,.09,78,.16,.12,52,stone,42);
   for(const z of [58,70,89,101]){
    if(side===1&&z>=89)continue;
    const x=side*15;
    facadeBox(b,x,z,12,10+(z%3)*1.5,11,0,0,'house');
    roof(b,x,10+(z%3)*1.5+.2,z,12.5,11.5,1.6);
   }
   for(let z=57;z<103;z+=12)streetLamp(b,side*7.1,z);
  }
  // Low stone borders identify the limits of the forecourt.
  // Leave the crossing and the city entrance open.
  for(const [a,c] of [[53,73],[83,96]]){
   b.box(-8.1,.13,(a+c)/2,.26,.26,c-a,stone,42);
   for(let z=a+.8;z<c;z+=2.1){
    b.box(-8.65,.21,z,.7,.42,1.8,[.48,.43,.33],42);
    b.oval(-8.65,.48,z,.32,.28,.8,[.29,.38,.20],17);
   }
  }
  // Garden and diagonal paths in front of the terminal.
  b.box(16,.00,88,16,.20,18,[.55,.47,.36],42);
  b.box(16,.105,88,14.4,.08,16.4,[.29,.40,.22],17);
  for(const z of [82,94])b.box(16,.16,z,14.5,.04,1.3,[.60,.49,.38],42);
  b.quad([9,.19,80],[10.5,.19,80],[23,.19,96],[21.5,.19,96],[.60,.49,.38],42);
  b.quad([21.5,.19,80],[23,.19,80],[10.5,.19,96],[9,.19,96],[.60,.49,.38],42);
  for(const zz of [82,94]){
   bench(b,9.3,zz);
   b.box(22.7,.32,zz,.5,.5,.5,stone,3);
  }
  // Low planted beds leave the crossing and the pavement clear.
  for(const [xx,zz] of [[16,82],[16,94],[10,88],[22,88]]){
   b.box(xx,.26,zz,1.2,.22,1.1,stone,3);
   b.oval(xx,.51,zz,.57,.30,.51,[.27,.39,.19],17);
  }
  for(let z=54;z<103;z+=3)b.box(0,.01,z,.12,.02,1.3,[.73,.63,.40]);
  // A zebra crossing links both pavements.
  for(let z=77.5;z<81;z+=.8)b.box(0,.028,z,8.5,.025,.42,[.76,.71,.60],63);
  stationApproach(b);
  buildCity(b);
  shopRoom(b);
  buildDungeon(b,70+hero['Ospedale degli Innocenti']);
  buildChapters(b);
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

// Street-facing blocks close the lateral edges of the station forecourt.
function stationApproach(b){
 for(const side of [-1,1]){
  for(const [i,z] of [43.5,55,65,88,98].entries()){
   const x=side*28.5,w=i===0?9:9.8,d=7.2,h=9+(i%3)*1.15;
   const m=new Mesh();
   facadeBox(m,0,0,w,h,d,1+(i%3)*4,0,'house');
   houseRoof(m,0,h+.14,0,w+.34,d+.45,.85);
   m.box(w*.27,h+1.25,0,.53,1.3,.53,stone,3);
   shopDetails(m,{x,z,w,seed:i},d/2+.035);
   // Local front faces the square, with a threshold on the pavement.
   m.box(0,.11,d/2+.08,w*.94,.18,.38,stone,3);
   const uz=-side;
   for(let k=0;k<m.v.length;k+=10){
    const lx=m.v[k],lz=m.v[k+2],nx=m.v[k+3],nz=m.v[k+5];
    b.v.push(x+uz*lz,m.v[k+1],z+uz*lx,
      uz*nz,m.v[k+4],uz*nx,...m.v.slice(k+6,k+10));
   }
  }
  b.box(side*23.9,.015,72,.25,.13,66,stone,42);
  b.box(side*25.1,-.005,72,2.1,.15,66,[.58,.53,.44],42);
  for(const z of [49,61,72,85,96])streetLamp(b,side*23.1,z);
 }
}

// Shared walkable areas. Tracks and buffer stops are excluded.
export function stationStand(x,z){
 if(z>=40&&z<104&&Math.abs(x)<24.4){
  if([-1,1].some(side=>[58,70,89,101].some(zz=>
   !(side===1&&zz>=89)&&Math.abs(x-side*15)<6.35&&Math.abs(z-zz)<5.85)))return false;
  if(x>8&&x<24&&z>79&&z<97){
   const diagonal=Math.min(Math.abs((x-9)-(z-80)*12.5/16),Math.abs((23-x)-(z-80)*12.5/16));
   return z<83||z>93||diagonal<1.3;
  }
  return true;
 }
 if(z >= 97 && z < 104)return Math.abs(x)<10;
 if(z >= 104)return cityStand(x,z);
 if(z < -72)return false;
 if(z<12){
  if(x>=-2.15&&x<=3.65)return true;
  return [-6.7,-11.5,-16.3,-21.2].some(c=>Math.abs(x-c)<(c===-21.2?1.05:.52));
 }
 if(z<15 && x>=-22.1 && x<=3.65)return true;
 if(z<15)return false;
 if(z>37.5&&z<38.6)return Math.abs(x)<2.7;
 if(z<38)return Math.abs(x)<7.6 && !(x>2.1&&x<3.6&&z>17&&z<23.2);
 if(z<51)return Math.abs(x)<11.6 && Math.hypot(x-4,z-46)>.55;
 if(z<52.6)return Math.abs(x)<2.6;
 if(z<104){
  if(x>8&&x<24&&z>79&&z<97){
   const diagonal=Math.min(Math.abs((x-9)-(z-80)*12.5/16),Math.abs((23-x)-(z-80)*12.5/16));
   return z<83||z>93||diagonal<1.3;
  }
  return Math.abs(x)<7.6||(z>74.3&&z<81.7&&Math.abs(x)<23.6);
 }
 return Math.abs(x)<4.35 || (z>74.3&&z<81.7&&Math.abs(x)<23.6);
}

// Compressed city coordinates. +x is south, +z is east.
export const cityScale=.52;
export const geoPoint=(lat,lon)=>({x:(43.77595-lat)*111132*cityScale,z:104+(lon-11.24810)*80300*cityScale});
const point=(lat,lon)=>geoPoint(lat,lon);
const place=(name,chapter,lat,lon,w,d,h,kind)=>({name,chapter,...point(lat,lon),w:w*cityScale,d:d*cityScale,h:h*cityScale,kind});
export const cityPlaces=[
 place('Palazzo Vecchietti','I · Ira',43.7716167,11.2529639,20,23,19,'palace'),
 place('Palazzo Pucci · finestra murata','II · Invidia',43.77485,11.25815,23,26,21,'palace'),
 place('Santa Maria Maggiore','III · Lussuria',43.7732,11.2527,23,35,24,'church'),
 place('Ospedale degli Innocenti','IV · Accidia',43.77659,11.26065,68,20,17,'loggia'),
 place('Ponte Vecchio','V · Avarizia',43.76798,11.25328,90,33,0,'bridge'),
 place('Piazza della Signoria','VI · Violenza',43.76958,11.25595,40,65,0,'square'),
 place('Colonna della Giustizia','LI · Giustizia',43.77007,11.2512,3,3,7,'marker'),
 place('Duomo','Riferimento urbano',43.77305,11.25645,90,153,92,'dome'),
 place('Palazzo Vecchio','Riferimento urbano',43.76929,11.25647,48,54,94,'tower'),
 place('Rogo di Savonarola','XXXIV · Il rogo',43.7695,11.25582,3,3,0,'marker'),
 place('Piazzetta del Giglio','XXVI · La sposa resuscitata',43.77184,11.2556,16,16,0,'square'),
 place('Piazza della Repubblica','Raccordo',43.77151,11.25402,45,65,0,'square'),
 place('Santissima Annunziata','Riferimento urbano',43.77659,11.26032,48,48,0,'square'),
 place('Santa Croce','Riferimento urbano',43.76836,11.26289,33,90,35,'church'),
 place('San Lorenzo','Riferimento urbano',43.77507,11.25406,55,80,30,'church'),
 place('Galleria degli Uffizi','Riferimento urbano',43.7684,11.2553,75,25,26,'palace'),
 place('Chiostrino dei Voti','XIV · La Madonna senza volto',43.7763,11.2600,20,24,14,'loggia'),
 place('Palazzo Pitti','Oltrarno',43.76506,11.24982,45,100,30,'palace'),
 place('Santo Spirito','Oltrarno',43.76715,11.2502,36,55,26,'church'),
 place('Battistero di San Giovanni','Riferimento urbano',43.77314,11.25518,27,27,27,'baptistery')
];
// Additional landmarks orient exploration without changing the case sequence.
export const cityExtras=[
 place('Loggia del Mercato Nuovo','Riferimento urbano',43.769992,11.254294,27,19,10,'market'),
 place('Palazzo Strozzi','Riferimento urbano',43.7713028,11.2523917,49,49,27,'palace'),
 place('Badia Fiorentina','Riferimento urbano',43.7704333,11.2577167,24,34,25,'abbey'),
 place('Museo del Bargello','Riferimento urbano',43.7703981,11.2580081,33,38,23,'bargello'),
 place('Cappelle Medicee','Riferimento urbano',43.7752028,11.2531167,25,30,30,'chapel')
];
const P=point;
// Badia e Bargello, a due passi l'una dall'altro, si compenetravano: li scostiamo lungo Via del Proconsolo.
for(const [name,dz,depth] of [['Badia Fiorentina',-2.6,28],['Museo del Bargello',2.6,32]]){const q=[...cityPlaces,...cityExtras].find(p=>p.name===name);q.z+=dz;q.d=depth*cityScale;}
// Gli Uffizi come sono davvero: subito a sud di Palazzo Vecchio, dietro la Loggia, lunghi fino all'Arno.
{const q=cityPlaces.find(p=>p.name==='Galleria degli Uffizi');q.x=415;q.z=440;q.w=30;q.d=24;}
// La basilica della Santissima Annunziata chiude la piazza a nord: le case generiche le lasciano il posto.
{const sq=cityPlaces.find(p=>p.name==='Santissima Annunziata'),w=11,d=19;
 // Come nella realtà: basilica a nord (-x), Spedale degli Innocenti a est (+z), piazza aperta a sud.
 const bx=sq.x-sq.w/2-w/2;
 cityExtras.push({name:'Basilica della Santissima Annunziata',chapter:'Riferimento urbano',x:bx,z:sq.z-1.2,w,d,h:14.4,kind:'basilica'});
 const chiostro=cityPlaces.find(p=>p.name==='Chiostrino dei Voti');chiostro.x=bx;chiostro.z=sq.z-1.2-d/2-chiostro.d/2-.2;}
const station={x:0,z:104};
const smn=P(43.7740,11.2496), scala=P(43.77425,11.2505),
 banchi=P(43.77225,11.2519), vec=P(43.77162,11.25296),
 rep=P(43.77151,11.25402), roma=P(43.7723,11.2549),
 bapt=P(43.77312,11.25545), duomo=P(43.77305,11.25645),
 sign=P(43.76958,11.25595), ponte=P(43.76798,11.25328),
 trin=P(43.77007,11.2512), ann=P(43.77659,11.26032);
export const santaBridge={...P(43.76901,11.25033),w:56,d:7};
const road=(name,width,...points)=>({name,width:width*cityScale,points});
export const cityStreets=[
 // senza questo vicolo Badia e Bargello restavano chiusi fra gli isolati
 road('Via Dante Alighieri',6,{x:319,z:483},{x:319,z:494}),
 road('Piazza della Stazione',15,station,{x:0,z:122},P(43.7750,11.2489),smn),
 {name:'Via di raccordo della Stazione',width:5.2,points:[{x:0,z:114},{x:26,z:114},{x:31,z:128}]},
 road('Piazza Santa Maria Novella',20,smn,P(43.7735,11.2500),scala),
 road('Via della Scala',10,scala,P(43.7732,11.2527)),
 road('Via dei Banchi',9,smn,P(43.7730,11.2509),banchi,vec),
 road('Via degli Strozzi',10,vec,rep),
 road('Via de’ Panzani',10,P(43.7732,11.2527),P(43.77315,11.2544)),
 road('Via de’ Cerretani',10,P(43.77315,11.2544),bapt),
 road('Piazza San Giovanni',10,bapt,{x:duomo.x-24,z:bapt.z}),
 road('Piazza del Duomo',10,{x:duomo.x-24,z:bapt.z},{x:duomo.x-24,z:duomo.z}),
 road('Via Roma',10,bapt,roma,rep),
 road('Via Calzaiuoli',8,roma,P(43.77065,11.2552),sign),
 road('Via del Corso',8,roma,P(43.77184,11.2556),P(43.7721,11.2594)),
 road('Via de’ Tornabuoni',11,vec,trin),
 road('Via della Vigna Nuova',9,trin,P(43.7706,11.2490)),
 road('Via delle Terme',8,rep,P(43.7705,11.2532),P(43.7690,11.2535)),
 road('Via Por Santa Maria',9,P(43.7690,11.2535),ponte),
 road('Lungarno degli Acciaiuoli',10,P(43.7687,11.2512),P(43.7689,11.2534),P(43.7688,11.2550)),
 road('Lungarno degli Archibusieri',9,P(43.7688,11.2550),P(43.7688,11.2575)),
 road('Ponte Santa Trinita',12,
  {x:santaBridge.x-30,z:santaBridge.z},{x:santaBridge.x+30,z:santaBridge.z}),
 road('Accesso Santa Trinita',10,trin,{x:santaBridge.x-30,z:santaBridge.z}),
 road('Ponte Vecchio',17,P(43.76855,11.25328),P(43.76740,11.25328)),
 road('Via de’ Guicciardini',11,P(43.76740,11.25328),P(43.7658,11.2508),P(43.76506,11.24982)),
 road('Via dei Servi',10,P(43.7735,11.2578),ann),
 road('Via de’ Martelli',10,P(43.77335,11.25545),P(43.7739,11.2553)),
 road('Via dei Pucci',8,P(43.7739,11.2553),P(43.77485,11.25815),P(43.7758,11.2597)),
 road('Via di Calimala',8,rep,{x:348,z:348},{x:361,z:352},P(43.7690,11.2535)),
 road('Via dei Calzaiuoli',8,sign,P(43.7688,11.2550)),
 road('Via dei Gondi',9,sign,P(43.76929,11.25614)),
 road('Borgo degli Albizi',10,P(43.7721,11.2594),P(43.7719,11.2624)),
 road('Via del Proconsolo',10,P(43.7735,11.2569),P(43.7718,11.2572),P(43.7704,11.2572),P(43.7692,11.2572),sign),
 road('Via dell’Oriuolo',9,P(43.7730,11.2576),P(43.7711,11.2620)),
 road('Via Ghibellina',10,sign,P(43.7701,11.2590),P(43.7691,11.2630)),
 road('Piazza Santa Croce',24,P(43.76836,11.26289),P(43.7691,11.2630)),
 road('Via Cavour',13,P(43.7739,11.2553),P(43.7761,11.2546)),
 road('Piazza San Lorenzo',20,P(43.77507,11.25406),P(43.7739,11.2553)),
 road('Via dei Ginori',9,P(43.77507,11.25406),P(43.77315,11.2544)),
 road('Via Maggio',10,{x:santaBridge.x+30,z:santaBridge.z},P(43.7678,11.2503),P(43.76715,11.2502)),
 // Collegamenti: nessuna via deve finire nel nulla.
 road('Lungarno Corsini',9,P(43.7706,11.2490),P(43.7694,11.2497),P(43.7687,11.2512)),
 road('Lungarno delle Grazie',9,P(43.7688,11.2575),P(43.7678,11.2610)),
 road('Via de’ Benci',9,P(43.7678,11.2610),P(43.76836,11.26289)),
 road('Borgo degli Albizi',9,P(43.7719,11.2624),P(43.7711,11.2620)),
 road('Via Verdi',9,P(43.7711,11.2620),P(43.7691,11.2630)),
 road('Via del Castellaccio',8,P(43.7735,11.2569),P(43.7735,11.2578),P(43.7730,11.2576)),
 road('Via degli Alfani',9,P(43.7761,11.2546),P(43.7765,11.2575),P(43.7758,11.2597))
];
// Oltrarno oltre Ponte Vecchio: per ora resta come sfondo.
const closedStreets=new Set(['Via de’ Guicciardini','Via Maggio','Ponte Santa Trinita','Accesso Santa Trinita']);
for(const r of cityStreets)r.closed=closedStreets.has(r.name);
for(const p of [...cityPlaces,...cityExtras])
 p.closed=['Palazzo Pitti','Santo Spirito'].includes(p.name);
export const openStreets=cityStreets.filter(r=>!r.closed);
// I lungarni restano sulla riva nord, fuori dall'acqua.
for(const r of cityStreets.filter(r=>r.name.startsWith('Lungarno'))){
 const limit=90*cityScale/2+r.width/2+3;
 const course=[[43.7700,11.2475],[43.76901,11.25033],[43.76798,11.25328],[43.7678,11.2565],[43.7668,11.2645]].map(v=>P(...v));
 const gap=p=>Math.min(...course.slice(1).map((b,i)=>{const a=course[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}));
 const dense=[];
 for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i];for(let k=i===1?0:1;k<=4;k++)dense.push({x:a.x+(b.x-a.x)*k/4,z:a.z+(b.z-a.z)*k/4});}
 for(const p of dense)while(gap(p)<limit)p.x-=.5;
 r.points=dense;
 // Davanti agli Uffizi il lungarno corre sulla riva, lasciando il posto alle due ali.
 if(r.name==='Lungarno degli Archibusieri')r.points=[[413,392],[417,398],[428,408],[435,416],[437,424],[437,458],[433,468],[421,484],[413,497]].map(([x,z])=>({x,z}));
}
// Route streets around landmark footprints before generating houses, paving
// and traffic. Some source points denote the centre of a landmark.
function routeStreetAroundLandmarks(r){
 if(r.name.startsWith('Ponte ')||r.name.startsWith('Piazza'))return;
 const pad=r.width/2+2.5;
 const obstacles=[...cityPlaces,...cityExtras].filter(p=>
  !['square','marker','bridge'].includes(p.kind)).map(p=>({
   l:p.x-p.w/2-pad,r:p.x+p.w/2+pad,
   t:p.z-p.d/2-pad,b:p.z+p.d/2+pad
  }));
 const inside=(p,o)=>p.x>o.l&&p.x<o.r&&p.z>o.t&&p.z<o.b;
 function outside(p){
  if(!obstacles.some(o=>inside(p,o)))return {...p};
  // Adjacent padded landmarks can overlap. Search their union's edges.
  const xs=[p.x,...obstacles.flatMap(o=>[o.l-.02,o.r+.02])];
  const zs=[p.z,...obstacles.flatMap(o=>[o.t-.02,o.b+.02])];
  let best=null,dist=Infinity;
  for(const x of xs)for(const z of zs){
   const d=Math.hypot(x-p.x,z-p.z);
   if(d<dist&&!obstacles.some(o=>inside({x,z},o))){best={x,z};dist=d;}
  }
  return best||{...p};
 }
 function hits(a,b,o){
  let lo=0,hi=1;
  for(const [v,d,l,h] of [[a.x,b.x-a.x,o.l+.001,o.r-.001],[a.z,b.z-a.z,o.t+.001,o.b-.001]]){
   if(Math.abs(d)<1e-8){if(v<=l||v>=h)return false;}
   else {const u=(l-v)/d,w=(h-v)/d;lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w));if(lo>hi)return false;}
  }return lo<=hi;
 }
 const clear=(a,b)=>!obstacles.some(o=>hits(a,b,o));
 const points=r.points.map(outside),out=[points[0]];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  if(clear(a,b)){out.push(b);continue;}
  const nodes=[a,b];
  for(const o of obstacles){
   if(o.r<Math.min(a.x,b.x)-60||o.l>Math.max(a.x,b.x)+60||o.b<Math.min(a.z,b.z)-60||o.t>Math.max(a.z,b.z)+60)continue;
   for(const x of [o.l-.02,o.r+.02])for(const z of [o.t-.02,o.b+.02])
    if(!obstacles.some(q=>inside({x,z},q)))nodes.push({x,z});
  }
  const dist=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),used=new Set();dist[0]=0;
  while(used.size<nodes.length){
   let u=-1;for(let j=0;j<nodes.length;j++)if(!used.has(j)&&(u<0||dist[j]<dist[u]))u=j;
   if(u<0||!Number.isFinite(dist[u])||u===1)break;
   used.add(u);
   for(let v=0;v<nodes.length;v++)if(!used.has(v)&&clear(nodes[u],nodes[v])){
    const d=dist[u]+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);
    if(d<dist[v]){dist[v]=d;prev[v]=u;}
   }
  }
  if(!Number.isFinite(dist[1])){out.push(b);continue;}
  const path=[];for(let v=1;v!==0&&v>=0;v=prev[v])path.push(nodes[v]);
  out.push(...path.reverse());
 }
 r.points=out.filter((p,i)=>!i||Math.hypot(p.x-out[i-1].x,p.z-out[i-1].z)>.01);
}
// Raccordi del giro delle auto (Santa Maria Novella, Duomo, Santa Croce).
const raccordo=(name,width,...points)=>{const r={name,width,points:points.map(([x,z])=>({x,z}))};cityStreets.push(r);openStreets.push(r);};
raccordo('Via degli Ottaviani',4.68,[98,204],[113,167]);
raccordo('Via de’ Cerretani',5.2,[175,408],[150,408]);
raccordo('Piazza del Duomo',5.2,[150,408],[144,411]);
raccordo('Piazza del Duomo',5.2,[144,453],[140,471]);
raccordo('Via de’ Benci',4.68,[425,722],[396,726]);
for(const road of cityStreets)routeStreetAroundLandmarks(road);
// Niente spigoli: ogni svolta diventa una curva (e la mezzeria la segue). I capi restano dove sono.
for(const r of cityStreets){
 const p=r.points,out=[p[0]];
 for(let i=1;i<p.length-1;i++){
  const a=p[i-1],v=p[i],c=p[i+1],l1=Math.hypot(v.x-a.x,v.z-a.z),l2=Math.hypot(c.x-v.x,c.z-v.z);
  const turn=Math.acos(Math.max(-1,Math.min(1,((v.x-a.x)*(c.x-v.x)+(v.z-a.z)*(c.z-v.z))/(l1*l2||1))));
  if(turn<.12){out.push(v);continue;}
  const d=Math.min(7,l1*.45,l2*.45),from={x:v.x-(v.x-a.x)/l1*d,z:v.z-(v.z-a.z)/l1*d},to={x:v.x+(c.x-v.x)/l2*d,z:v.z+(c.z-v.z)/l2*d};
  for(let k=0;k<=6;k++){const t=k/6,u=1-t;out.push({x:u*u*from.x+2*u*t*v.x+t*t*to.x,z:u*u*from.z+2*u*t*v.z+t*t*to.z});}
 }
 if(p.length>1)out.push(p[p.length-1]);
 r.points=out;
}
// Shared street classifications and plaza outlines for rendering, movement and map.
const trafficNames=new Set(['Via della Scala','Via dei Banchi','Via de’ Panzani','Via de’ Cerretani','Via de’ Tornabuoni','Via della Vigna Nuova',
 'Lungarno degli Acciaiuoli','Lungarno degli Archibusieri','Via Cavour','Via del Proconsolo','Via dell’Oriuolo','Via Ghibellina','Lungarno Corsini','Lungarno delle Grazie','Via Verdi','Via degli Alfani',
 // tratti che chiudono il giro: nessuna strada per auto finisce nel nulla
 'Piazza del Duomo','Via de’ Martelli','Via dei Pucci','Via del Castellaccio','Via de’ Benci','Via degli Ottaviani']);
export const roadMode=r=>trafficNames.has(r.name)?'traffic':'pedestrian';
function outline(x,z,w,d){
 const a=w/2,b=d/2,k=Math.min(3,a*.20,b*.20);
 return [[x-a+k,z-b],[x+a-k,z-b],[x+a,z-b+k],[x+a,z+b-k],
  [x+a-k,z+b],[x-a+k,z+b],[x-a,z+b-k],[x-a,z-b+k]];
}
const plaza=(name,x,z,w,d)=>({name,points:outline(x,z,w,d)});
const duomoAnchor=cityPlaces.find(p=>p.name==='Duomo');
export const urbanPlazas=[
 plaza('Piazza del Duomo',duomoAnchor.x+2,duomoAnchor.z-8,66,119),
 ...cityPlaces.filter(p=>p.kind==='square').map(p=>plaza(p.name,p.x,p.z,p.w+5,p.d+5)),
 ...cityExtras.map(p=>plaza('Sagrato · '+p.name,p.x,p.z,p.w+7,p.d+7)),
 ...cityPlaces.filter(p=>['Santa Croce','San Lorenzo'].includes(p.name))
  .map(p=>p.name==='Santa Croce'?plaza('Piazza Santa Croce',p.x,p.z-p.d/2-15,p.w+25,32):plaza('Sagrato · '+p.name,p.x,p.z-p.d/2-9,p.w+12,20))
];
const closedPlazas=[];
const openPlazas=urbanPlazas.filter(p=>!closedPlazas.includes(p.name));
export function inPlaza(x,z,pl){
 let inside=false;
 for(let i=0,j=pl.points.length-1;i<pl.points.length;j=i++){
  const [xi,zi]=pl.points[i],[xj,zj]=pl.points[j];
  if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;
 }
 return inside;
}
export const river={width:90*cityScale,points:[P(43.7700,11.2475),P(43.76901,11.25033),P(43.76798,11.25328),P(43.7678,11.2565),P(43.7668,11.2645),{x:(43.77595-43.7668)*111132*cityScale,z:1100}]};
const segDist=(x,z,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
};
const lineDist=(x,z,pts)=>Math.min(...pts.slice(1).map((b,i)=>segDist(x,z,pts[i],b)));
const near=(x,z,p,pad=0)=>Math.abs(x-p.x)<p.w/2+pad&&Math.abs(z-p.z)<p.d/2+pad;
const bridge=cityPlaces.find(p=>p.kind==='bridge');
// Mezzeria dell'Arno alla quota z: le sponde disegnate stanno a ± mezza larghezza in x.
export function riverX(z){
 const p=river.points;
 for(let i=1;i<p.length;i++)if(z<=p[i].z)return p[i-1].x+(p[i].x-p[i-1].x)*Math.max(0,z-p[i-1].z)/(p[i].z-p[i-1].z);
 return p.at(-1).x;
}
const offBank=(x,z)=>Math.abs(x-riverX(z))-river.width/2;
const roadBounds=cityStreets.map(r=>({...r,minX:Math.min(...r.points.map(p=>p.x))-r.width/2-7,maxX:Math.max(...r.points.map(p=>p.x))+r.width/2+7,minZ:Math.min(...r.points.map(p=>p.z))-r.width/2-7,maxZ:Math.max(...r.points.map(p=>p.z))+r.width/2+7}));
const onRoad=(x,z,r,pad=0)=>lineDist(x,z,r.points)<=r.width/2+pad;
// Segment against an expanded rectangle, used to keep facades clear of roads.
function roadHitsBox(x,z,w,d,r){
 const hx=w/2+r.width/2+.5,hz=d/2+r.width/2+.5;
 for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],dx=b.x-a.x,dz=b.z-a.z;
  let lo=0,hi=1;
  for(const [v,delta,half] of [[a.x-x,dx,hx],[a.z-z,dz,hz]]){
   if(Math.abs(delta)<1e-8){if(Math.abs(v)>half){hi=-1;break;}}
   else{
    const t0=(-half-v)/delta,t1=(half-v)/delta;
    lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
   }
  }
  if(lo<=hi)return true;
 }
 return false;
}
export const cityBlocks=[];
// Repeated infill follows the street edges, with deterministic variation.
for(const [ri,r] of cityStreets.entries())for(let j=1;j<r.points.length;j++){
 const a=r.points[j-1],b=r.points[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
 for(let t=8;t<len-5;t+=12)for(const side of [-1,1])for(const row of [0,1]){
  const seed=Math.abs(Math.sin(ri*31+j*13+t*7+side)),w=8+seed*3,d=8+(1-seed)*3;
  const off=r.width/2+(Math.abs(dz/len)*w+Math.abs(dx/len)*d)/2+1.1+row*11;
  const x=a.x+dx*t/len+side*dz/len*off,z=a.z+dz*t/len-side*dx/len*off;
  const p={x,z,w,d,h:8+Math.floor(seed*4)*2.2,kind:'house'};
  const rad=Math.hypot(w,d)/2;
  if(z<120||lineDist(x,z,river.points)<river.width/2+rad+3||
   cityPlaces.some(q=>near(x,z,q,rad+3))||cityBlocks.some(q=>Math.abs(x-q.x)<(w+q.w)/2+.5&&Math.abs(z-q.z)<(d+q.d)/2+.5)||
   cityStreets.some(q=>roadHitsBox(x,z,w,d,q)))continue;
  cityBlocks.push(p);
 }
}
// Join neighbouring houses along shared party walls. Keep roads, squares,
// waterways and landmark approaches clear.
const detachedHouses=cityBlocks.slice();
for(let i=0;i<detachedHouses.length;i++){
 const a=detachedHouses[i];
 for(let j=i+1;j<detachedHouses.length;j++){
  const c=detachedHouses[j];
  if(Math.abs(a.x-c.x)>22||Math.abs(a.z-c.z)>22)continue;
  for(const axis of ['x','z']){
   const other=axis==='x'?'z':'x',size=axis==='x'?'w':'d',crossSize=axis==='x'?'d':'w';
   const first=a[axis]<c[axis]?a:c,last=first===a?c:a;
   const lo=first[axis]+first[size]/2,hi=last[axis]-last[size]/2,gap=hi-lo;
   const nearEdge=Math.max(a[other]-a[crossSize]/2,c[other]-c[crossSize]/2);
   const farEdge=Math.min(a[other]+a[crossSize]/2,c[other]+c[crossSize]/2);
   if(gap<.15||gap>5.5||farEdge-nearEdge<Math.min(a[crossSize],c[crossSize])*.65)continue;
   const center=(lo+hi)/2,depth=farEdge-nearEdge,mid=(nearEdge+farEdge)/2;
   const p={x:axis==='x'?center:mid,z:axis==='z'?center:mid,
    w:axis==='x'?gap+.12:depth,d:axis==='z'?gap+.12:depth,
    h:Math.min(a.h,c.h)*.96,kind:'house'};
   const rad=Math.hypot(p.w,p.d)/2;
   if(cityPlaces.some(q=>near(p.x,p.z,q,rad+2))||
      lineDist(p.x,p.z,river.points)<river.width/2+rad+2||
      cityStreets.some(r=>roadHitsBox(p.x,p.z,p.w,p.d,r))||
      cityBlocks.some(q=>q!==a&&q!==c&&Math.abs(p.x-q.x)<(p.w+q.w)/2+.05&&Math.abs(p.z-q.z)<(p.d+q.d)/2+.05))continue;
   cityBlocks.push(p);
  }
 }
}
// Close gaps along street fronts with adjoining buildings, keeping routes clear.
for(const [ri,r] of cityStreets.entries())for(let j=1;j<r.points.length;j++){
 const a=r.points[j-1],c=r.points[j],dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);
 if(len<12)continue;
 for(let t=4;t<len-3;t+=8.2)for(const side of [-1,1]){
  const w=7.8,d=7.8,nx=dz/len,nz=-dx/len;
  const off=r.width/2+2.2+(Math.abs(nx)*w+Math.abs(nz)*d)/2;
  const x=a.x+dx*t/len+nx*side*off,z=a.z+dz*t/len+nz*side*off;
  if(z<120||lineDist(x,z,river.points)<river.width/2+7)continue;
  if(cityStreets.some(v=>roadHitsBox(x,z,w,d,v)))continue;
  if([...cityPlaces,...cityExtras,...cityBlocks].some(v=>Math.abs(x-v.x)<(w+v.w)/2+.15&&Math.abs(z-v.z)<(d+v.d)/2+.15))continue;
  if(urbanPlazas.some(pl=>inPlaza(x,z,pl)))continue;
  cityBlocks.push({x,z,w,d,h:9+((ri+j+Math.floor(t))%4)*1.5,kind:'house'});
 }
}
// Continuous frontage frames the approach beyond the station forecourt.
for(const x of [-14,-23,-32])for(const z of [110,118,126,134]){
 const w=8.5,d=7.8;
 if(cityStreets.some(r=>roadHitsBox(x,z,w,d,r)))continue;
 if([...cityPlaces,...cityExtras,...cityBlocks].some(q=>Math.abs(x-q.x)<(w+q.w)/2+.1&&Math.abs(z-q.z)<(d+q.d)/2+.1))continue;
 if(urbanPlazas.some(pl=>inPlaza(x,z,pl)))continue;
 cityBlocks.push({x,z,w,d,h:9+((Math.abs(x)+z)%4)*1.1,kind:'house'});
}
// Keep the full designed piazza footprint clear of procedural infill.
for(let i=cityBlocks.length-1;i>=0;i--){
 const b=cityBlocks[i];
 if(cityExtras.some(q=>Math.abs(b.x-q.x)<(b.w+q.w)/2+1&&Math.abs(b.z-q.z)<(b.d+q.d)/2+1)||urbanPlazas.some(pl=>{
  const xs=pl.points.map(v=>v[0]),zs=pl.points.map(v=>v[1]);
  return b.x+b.w/2>Math.min(...xs)-.5&&b.x-b.w/2<Math.max(...xs)+.5&&
   b.z+b.d/2>Math.min(...zs)-.5&&b.z-b.d/2<Math.max(...zs)+.5;
 }))cityBlocks.splice(i,1);
}
// Street walls follow the actual direction of each street. Their footprints
// are shared with collision detection, so the narrow pavements remain usable.
export const streetFronts=[];
function frontageOverlaps(x,z,ux,uz,w,d,q,pad=0){
 const vx=uz,vz=-ux,dx=q.x-x,dz=q.z-z;
 return Math.abs(dx*ux+dz*uz)<w/2+Math.abs(ux)*q.w/2+Math.abs(uz)*q.d/2+pad&&
  Math.abs(dx*vx+dz*vz)<d/2+Math.abs(vx)*q.w/2+Math.abs(vz)*q.d/2+pad;
}
function addFront(x,z,ux,uz,w,d,seed,ownRoad=null){
 const vx=uz,vz=-ux;
 const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>
  ({x:x+ux*a*w/2+vx*b*d/2,z:z+uz*a*w/2+vz*b*d/2}));
 if(z<122||z>1040||corners.concat([{x,z}]).some(q=>lineDist(q.x,q.z,river.points)<river.width/2+1.5))return;
 if([...cityPlaces.filter(q=>q.kind!=='square'),...cityExtras].some(q=>frontageOverlaps(x,z,ux,uz,w,d,q,1)))return;
 if(urbanPlazas.some(pl=>inPlaza(x,z,pl)||corners.some(q=>inPlaza(q.x,q.z,pl))))return;
 if(cityStreets.some(r=>r!==ownRoad&&corners.concat([{x,z}]).some(q=>onRoad(q.x,q.z,r,2.1))))return;
 if(streetFronts.some(q=>{
  const dx=q.x-x,dz=q.z-z;
  return Math.hypot(dx,dz)<(Math.hypot(w,d)+Math.hypot(q.w,q.d))/2-.5 &&
   Math.abs(dx*ux+dz*uz)<w/2+Math.abs(q.ux*ux+q.uz*uz)*q.w/2+Math.abs(q.uz*ux-q.ux*uz)*q.d/2-.15&&
   Math.abs(dx*vx+dz*vz)<d/2+Math.abs(q.ux*vx+q.uz*vz)*q.w/2+Math.abs(q.uz*vx-q.ux*vz)*q.d/2-.15;
 }))return;
 for(let i=cityBlocks.length-1;i>=0;i--){
  if(frontageOverlaps(x,z,ux,uz,w,d,cityBlocks[i],.1))cityBlocks.splice(i,1);
 }
 streetFronts.push({x,z,ux,uz,w,d,h:8.2+(seed%4)*1.25,seed});
}
for(const [ri,r] of cityStreets.entries()){
 if(r.name.startsWith('Piazza')||r.name.startsWith('Ponte '))continue;
 for(let j=1;j<r.points.length;j++){
  const a=r.points[j-1],c=r.points[j],dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);
  if(len<12)continue;
  const ux=dx/len,uz=dz/len,vx=uz,vz=-ux;
  const count=Math.floor((len-6)/7.2),w=(len-6)/Math.max(1,count),d=5.8;
  for(let k=0;k<count;k++)for(const side of [-1,1]){
   const t=3+(k+.5)*w,off=side*(r.width/2+2.35+d/2);
   addFront(a.x+ux*t+vx*off,a.z+uz*t+vz*off,side>0?-ux:ux,side>0?-uz:uz,w-.05,d,ri*13+j*3+k,r);
  }
 }
}
// Follow the actual polygon edges of every square. The same footprints
// are used for rendering and collision; road openings remain clear.
for(const [pi,pl] of urbanPlazas.entries()){
 const center=pl.points.reduce((v,p)=>[v[0]+p[0]/pl.points.length,v[1]+p[1]/pl.points.length],[0,0]);
 for(let j=0;j<pl.points.length;j++){
  const a=pl.points[j],c=pl.points[(j+1)%pl.points.length],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
  if(len<5)continue;
  const ux=dx/len,uz=dz/len;
  let nx=-uz,nz=ux;
  if((center[0]-(a[0]+c[0])/2)*nx+(center[1]-(a[1]+c[1])/2)*nz>0){nx=-nx;nz=-nz;}
  const count=Math.max(1,Math.floor(len/7)),w=len/count;
  for(let k=0;k<count;k++){
   const t=(k+.5)*w,x=a[0]+ux*t+nx*3.4,z=a[1]+uz*t+nz*3.4;
   if(cityStreets.some(r=>onRoad(x,z,r,4.2)))continue;
   addFront(x,z,nz,-nx,w-.08,5.8,Math.abs(pi*17+j*7+k));
  }
 }
}
// Interior blocks fill the gaps behind street fronts. Reject any parcel
// touching a street, square, monument, river or existing frontage.
for(let x=-70;x<850;x+=7.5)for(let z=122;z<940;z+=7.5){
 const w=7.42,d=7.42;
 const nearest=Math.min(...cityStreets.map(r=>lineDist(x,z,r.points)));
 if(nearest>34||nearest<9||lineDist(x,z,river.points)<river.width/2+8)continue;
 if(cityStreets.some(r=>roadHitsBox(x,z,w+1,d+1,r)))continue;
 if([...cityPlaces,...cityExtras,...cityBlocks].some(q=>Math.abs(x-q.x)<(w+q.w)/2+.15&&Math.abs(z-q.z)<(d+q.d)/2+.15))continue;
 if(streetFronts.some(q=>frontageOverlaps(x,z,1,0,w,d,{x:q.x,z:q.z,w:Math.abs(q.ux)*q.w+Math.abs(q.uz)*q.d,d:Math.abs(q.uz)*q.w+Math.abs(q.ux)*q.d},.15)))continue;
 if(urbanPlazas.some(pl=>[[x,z],[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].some(([a,b])=>inPlaza(a,b,pl))))continue;
 const seed=Math.abs(Math.sin(x*12.7+z*4.3));
 cityBlocks.push({x,z,w,d,h:8+Math.floor(seed*4)*1.45,kind:'house',infill:true});
}
// Behind the street-facing buildings, close exposed blocks in successive
// rows. Keep the same exclusion tests as the street frontage so squares,
 // waterways and connecting roads remain open.
for(const [ri,r] of cityStreets.entries()){
 if(r.name.startsWith('Piazza')||r.name.startsWith('Ponte '))continue;
 for(let j=1;j<r.points.length;j++){
  const a=r.points[j-1],c=r.points[j],dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);
  if(len<18)continue;
  const ux=dx/len,uz=dz/len,nx=uz,nz=-ux,count=Math.floor((len-4)/8.5),w=(len-4)/count;
  for(const row of [0,1,2])for(const side of [-1,1])for(let k=0;k<count;k++){
   const t=2+(k+.5)*w,off=side*(r.width/2+11.8+row*7.15);
   const x=a.x+ux*t+nx*off,z=a.z+uz*t+nz*off,before=streetFronts.length;
   addFront(x,z,side>0?-ux:ux,side>0?-uz:uz,w-.05,7.05,
    Math.abs(ri*19+j*7+k+row*11),r);
   if(streetFronts.length>before)streetFronts[streetFronts.length-1].back=true;
  }
 }
}
// Joined houses along the new transverse lane at the station exit.
const stationLaneHouses=[];
for(const z of [106,122])for(const x of [13,20]){
 const q={x,z,w:6.8,d:5.8,h:9+((x+z)%3)*1.1,kind:'house',infill:true};
 if(cityStreets.some(r=>roadHitsBox(x,z,q.w,q.d,r)))continue;
 if([...cityPlaces,...cityExtras].some(v=>Math.abs(x-v.x)<(q.w+v.w)/2+.2&&Math.abs(z-v.z)<(q.d+v.d)/2+.2))continue;
 for(let i=cityBlocks.length-1;i>=0;i--){
  const v=cityBlocks[i];
  if(Math.abs(x-v.x)<(q.w+v.w)/2+.1&&Math.abs(z-v.z)<(q.d+v.d)/2+.1)cityBlocks.splice(i,1);
 }
 for(let i=streetFronts.length-1;i>=0;i--){
  const v=streetFronts[i];
  if(frontageOverlaps(v.x,v.z,v.ux,v.uz,v.w,v.d,q,.1))streetFronts.splice(i,1);
 }
 cityBlocks.push(q);stationLaneHouses.push(q);
}
// Separating-axis tests use the complete oriented footprint, including edges.
// Corner-only tests miss roads crossing the middle of a building.
export function footprintsOverlap(a,b,margin=0){
 const axes=q=>[[q.ux??1,q.uz??0],[q.uz??0,-(q.ux??1)]];
 const aa=axes(a),bb=axes(b),dx=b.x-a.x,dz=b.z-a.z;
 const radius=(q,ax,u,v)=>Math.abs(ax[0]*u[0]+ax[1]*u[1])*q.w/2+
  Math.abs(ax[0]*v[0]+ax[1]*v[1])*q.d/2;
 return [...aa,...bb].every(ax=>Math.abs(dx*ax[0]+dz*ax[1])<
  radius(a,ax,...aa)+radius(b,ax,...bb)+margin);
}
export function footprintOnRoad(q,r,pad=.5){
 for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  if(!len)continue;
  const segment={x:(a.x+b.x)/2,z:(a.z+b.z)/2,ux:dx/len,uz:dz/len,
   w:len+2*pad,d:r.width+2*pad};
  if(footprintsOverlap(q,segment))return true;
 }
 return false;
}
// Reserve all carriageways before emitting houses. The same arrays drive
// rendering and collisions, so removed footprints cannot leave invisible walls.
for(const list of [cityBlocks,streetFronts]){
 for(let i=list.length-1;i>=0;i--){
  if(cityStreets.some(r=>footprintOnRoad(list[i],r,.55)))list.splice(i,1);
 }
}
// Remove axis-aligned infill that intersects a street-facing building.
for(let i=cityBlocks.length-1;i>=0;i--){
 if(streetFronts.some(q=>footprintsOverlap(cityBlocks[i],q,.02)))cityBlocks.splice(i,1);
}
// At junctions a rear row can overlap a street-facing house.
for(let i=streetFronts.length-1;i>=0;i--){
 const q=streetFronts[i];
 if(streetFronts.slice(0,i).some(p=>footprintsOverlap(p,q,-.06)))streetFronts.splice(i,1);
}
export function streetAt(x,z){
 if(z<104)return 'Strade di Firenze';
 if(Math.abs(x-bridge.x)<bridge.w/2&&Math.abs(z-bridge.z)<bridge.d/2)return 'Ponte Vecchio';
 if(Math.abs(x-santaBridge.x)<santaBridge.w/2&&Math.abs(z-santaBridge.z)<santaBridge.d/2)return 'Ponte Santa Trinita';
 const square=urbanPlazas.find(p=>inPlaza(x,z,p));
 if(square)return square.name;
 return cityStreets.reduce((best,r)=>onRoad(x,z,r,2)&&(!best||lineDist(x,z,r.points)<lineDist(x,z,best.points))?r:best,null)?.name||'Centro storico';
}
const marketStalls=[];
const solidiInPiazza=[];
const signoriaPalace=cityPlaces.find(p=>p.name==='Palazzo Vecchio');
const signoriaProps=[
 {dx:-7,dz:-17,type:0,r:1.05},
 {dx:-11,dz:-18,type:5,r:.85},
 {dx:-28,dz:-13,type:2,r:3.1},
 {dx:-19,dz:-27,type:1,r:2.1},
 {dx:6,dz:-24,type:3,r:1},
 {dx:6,dz:-20,type:4,r:1}
];
function statueLocations(){
 return signoriaProps.map(o=>({...o,x:signoriaPalace.x+o.dx,z:signoriaPalace.z+o.dz}));
}
const signoriaStatues=statueLocations();
// I due volti veri: l'Importuno sulla facciata, a destra dell'ingresso, e Dante nel selciato.
export const faces={
 importuno:{x:signoriaPalace.x+4.2,z:signoriaPalace.z-signoriaPalace.d/2},
 dante:{x:319,z:489}
};
let voltoBagnato=false;
export function bagnaVolto(v){voltoBagnato=v;}
const faceUV=i=>[(257+i*256)/2048,1793/4096,(511+i*256)/2048,2047/4096];
// Fermate dell'autobus: sul bordo di una strada carrabile, vicino al luogo indicato.
let busCache=null;
export function busStops(){
 if(busCache)return busCache;
 const wanted=[['stazione','Stazione · Via della Scala',{x:100,z:208}],
  ['duomo','Duomo · Via de’ Cerretani',P(43.7733,11.2537)],
  ['sanmarco','San Marco · Via Cavour',{x:30,z:385}],
  ['bargello','Bargello · Santa Croce',P(43.7703,11.2592)],
  ['pontevecchio','Lungarno · Ponte Vecchio',P(43.7687,11.2531)],
  ['tornabuoni','Via de’ Tornabuoni',P(43.7706,11.2515)]];
 const roads=openStreets.filter(r=>roadMode(r)==='traffic');
 busCache=wanted.map(([id,name,to])=>{
  let best=null;
  for(const r of roads)for(let j=1;j<r.points.length;j++){
   const a=r.points[j-1],b=r.points[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
   for(let t=3;t<len-2;t+=2)for(const side of [-1,1]){
    const off=side*(r.width/2+.6),x=a.x+dx/len*t+dz/len*off,z=a.z+dz/len*t-dx/len*off;
    const d=Math.hypot(x-to.x,z-to.z);
    if((!best||d<best.d)&&cityStand(x,z)&&cityStand(x+1,z)&&cityStand(x-1,z)&&cityStand(x,z+1)&&cityStand(x,z-1))
     best={id,name,x,z,d,dirx:dx/len,dirz:dz/len,out:{x:dz/len*side,z:-dx/len*side}};
   }
  }
  return best;
 }).filter(Boolean);
 return busCache;
}

var gasSolids;
export function cityStand(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||z<104||z>1100||x< -160||x>1100)return false;
 // Sul Ponte Vecchio si cammina nel passaggio tra le botteghe, non dentro.
 const along=Math.abs(x-bridge.x),across=Math.abs(z-bridge.z);
 const onBridge=along<bridge.w/2+12&&across<(along<bridge.w/2?5.5:bridge.d/2);
 if(offBank(x,z)<.45&&!onBridge)return false;

 if(gasSolids?.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.3))return false;
 if(marketStalls.some(p=>Math.abs(x-p.x)<p.w/2+.24&&Math.abs(z-p.z)<p.d/2+.24))return false;
 if(solidiInPiazza.some(p=>Math.hypot(x-p.x,z-p.z)<p.r))return false;
 if(signoriaStatues.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.35))return false;
 if(cityBlocks.some(p=>near(x,z,p,.72)))return false;
 if(streetFronts.some(q=>{
  const dx=x-q.x,dz=z-q.z;
  return Math.abs(dx*q.ux+dz*q.uz)<q.w/2+.72&&Math.abs(dx*q.uz-dz*q.ux)<q.d/2+.72;
 }))return false;
 if([...cityPlaces,...cityExtras].some(p=>{
  if(p.kind==='market'){
   const ax=Math.abs(x-p.x),az=Math.abs(z-p.z);
   if(ax>p.w/2+.5||az>p.d/2+.5)return false;
   return (ax>p.w/2-1.1&&az>p.d/2-1.1)||
    (Math.abs(ax-p.w/6)<.7&&az>p.d/2-1.1);
  }
  if(p.name==='Battistero di San Giovanni')return Math.hypot(x-p.x,z-p.z)<8.6+.4;
  if(p.name==='Duomo'){
   const k=cityScale;
   return near(x,z,{x:p.x,z:p.z-28*k,w:39*k,d:96*k},.4)||
    near(x,z,{x:p.x,z:p.z+32*k,w:46*k,d:50*k},.4)||
    [[-28,32],[28,32],[0,61]].some(([dx,dz])=>Math.hypot(x-p.x-dx*k,z-p.z-dz*k)<18*k+.4)||
    near(x,z,{x:p.x+31*k,z:p.z-58*k,w:15*k,d:15*k},.4);
  }
  if(p.name==='Galleria degli Uffizi'){
   const wing=p.d*.28;
   return near(x,z,{x:p.x,z:p.z-p.d/2+wing/2,w:p.w,d:wing},.4)||
    near(x,z,{x:p.x,z:p.z+p.d/2-wing/2,w:p.w,d:wing},.4)||
    [-1,1].some(k=>near(x,z,{x:p.x+p.w/2-1.6,z:p.z+k*(p.d/4+1.5),w:3.2,d:p.d/2-3},.2));
  }
  return p.kind!=='square'&&p.kind!=='marker'&&p.kind!=='bridge'&&near(x,z,p,.4);
 }))return false;
 // At the station, only the approach and its cross street are open.
 if(z<130){
  return Math.abs(x)<8.1 ||
   openStreets.some(r=>onRoad(x,z,r,2.4));
 }
 return walkableGround(x,z)||onBridge;
}
// Corridoio fra le facciate, piazze aperte e l'immediato intorno dei monumenti.
function walkableGround(x,z){
 return openStreets.some(r=>onRoad(x,z,r,2.6))||
  openPlazas.some(pl=>inPlaza(x,z,pl))||
  [...cityPlaces,...cityExtras].some(p=>!p.closed&&p.kind!=='bridge'&&near(x,z,p,5))||
  // lungo l'Arno si arriva fino alla spalletta: niente muri invisibili davanti all'acqua
  (offBank(x,z)<30&&openStreets.some(r=>r.name.startsWith('Lungarno')&&onRoad(x,z,r,34)))||
  (offBank(x,z)<14&&openStreets.some(r=>onRoad(x,z,r,20)));
}
// A spawn must have room to move in every direction, including diagonals.
// Station storefronts are reached from the concourse, clear of the seats.
export const stationShopEntrances=[
 {x:6.25,z:28.4,name:'Edicola'},
 {x:6.25,z:24,name:'Bar della stazione'},
 {x:6.25,z:19.6,name:'Biglietteria'}
];
// Shop entrances are selected on accessible street frontages.
export const shopEntrances=(()=>{
 const out=[];
 for(const p of cityBlocks){
  if(out.length>=8)break;
  const candidates=[
   {x:p.x+p.w/2+.85,z:p.z,axis:'x',sign:1},
   {x:p.x-p.w/2-.85,z:p.z,axis:'x',sign:-1},
   {x:p.x,z:p.z+p.d/2+.85,axis:'z',sign:1},
   {x:p.x,z:p.z-p.d/2-.85,axis:'z',sign:-1}
  ].filter(q=>cityStand(q.x,q.z));
  const nearest=q=>Math.min(...openStreets.map(r=>lineDist(q.x,q.z,r.points)));
  candidates.sort((a,b)=>nearest(a)-nearest(b));
  const q=candidates[0];
  if(!q||nearest(q)>12||out.some(v=>Math.hypot(v.x-q.x,v.z-q.z)<20))continue;
  out.push({...q,name:['Libreria','Bottega del cuoio','Caffè','Antiquario'][out.length%4],id:out.length});
 }
 return out;
})();
// Sei botteghe, sei stanze uguali una accanto all'altra: cambia il disegno in fondo (203, 204).
const SHOPS=['Libreria','Caffè','Bottega del cuoio','Antiquario','Edicola','Bar della stazione'];
export const shopX=name=>1500-14*Math.max(0,SHOPS.indexOf(name));
export function shopRoomStand(x,z){
 const k=Math.round((1500-x)/14),dx=x-(1500-14*k);
 return k>=0&&k<SHOPS.length&&Math.abs(dx)<3.65&&z>-4.65&&z<-.9;
}
// Figura intera dell'atlante delle superfici (207, 208), rivolta verso l'ingresso.
function person(b,x,z,w,h,px,y){
 b.picture([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],[(px+1)/2048,3415/4096,(px+169)/2048,4095/4096],67);
 b.oval(x,.011,z,w*.3,.004,w*.18,[0,0,0],97);
}
function shopRoom(b){
 const wall=[.56,.43,.29],wood=[.32,.19,.10];
 SHOPS.forEach((name,k)=>{
  const x=1500-14*k;
  b.box(x,-.10,-1,8.3,.20,8.3,wood,16);
  for(const side of [-1,1]){
   b.box(x+side*4,1.8,-1,.25,3.6,8.1,wall,66);
   b.box(x+side*2.65,1.8,-5,2.7,3.6,.25,wall,66);
  }
  b.box(x,3.45,-5,2.6,.30,.25,wall,66);
  b.box(x,3.65,-1,8.2,.20,8.2,wall,66);
  for(const bx of [-2,0,2])b.box(x+bx,3.5,-2.2,.16,.14,5.6,wood,16);
  for(const bx of [-1.3,1.3]){b.box(x+bx,3.2,-1.2,.03,.46,.03,[.12,.11,.1],17);b.oval(x+bx,2.93,-1.2,.2,.13,.2,[1,.86,.55],19);}
  // fondo dipinto (209), negoziante in carne e ossa dietro un banco vero, due clienti
  const u=(k%4)/4,v=(2048+Math.floor(k/4)*342)/4096,dv=342/4096;
  b.picture([x-2.7,3.55,.9],[x+2.7,3.55,.9],[x+2.7,0,.9],[x-2.7,0,.9],[u+.001,v+.001,u+.249,v+dv-.001],67);
  const who=[0,1,2,3,4,5][k];
  person(b,x,.15,1.1,2.2,who*170,0);
  b.picture([x-2.7,1.02,-.25],[x+2.7,1.02,-.25],[x+2.7,0,-.25],[x-2.7,0,-.25],[u+.001,v+dv*.76,u+.249,v+dv-.001],67);
  b.box(x,1.05,-.05,5.4,.07,.5,[.36,.21,.11],16);
  for(const [dx,dz,n] of [[-1.25,-1.5,(k+1)%6],[1.3,-.9,[3,0,2,4,1,5][k]]])person(b,x+dx,dz,.9,1.78,1024+n*170,0);
 });
}
export function safeSpawn(x,z,stand=stationStand){
 const clear=(a,b)=>stand(a,b)&&Array.from({length:8},(_,i)=>
  stand(a+Math.cos(i*Math.PI/4)*1.1,b+Math.sin(i*Math.PI/4)*1.1)).every(Boolean);
 if(clear(x,z))return {x,z};
 for(let r=1;r<=100;r++)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r;
  if(clear(xx,zz))return {x:xx,z:zz};
 }
 return null;
}
const tile=(i,n)=>[(i%n)/n+.002,Math.floor(i/n)/n+.002,((i%n)+1)/n-.002,(Math.floor(i/n)+1)/n-.002];
const cell=(i,cols,rows)=>[(i%cols+.008)/cols,(Math.floor(i/cols)+.008)/rows,(i%cols+.992)/cols,(Math.floor(i/cols)+.992)/rows];
function spriteFace(b,x,y,z,w,h,uv,mat,rx=1,rz=0){
 b.picture([x-rx*w/2,y+h,z-rz*w/2],[x+rx*w/2,y+h,z+rz*w/2],
 [x+rx*w/2,y,z+rz*w/2],[x-rx*w/2,y,z-rz*w/2],uv,mat);
}
// Each elevation has its own painted panel. The same corner coordinates
// are shared by adjacent walls so the artwork remains attached while turning.
export function facadeBox(b,x,z,w,h,d,index=0,y=0,style=index===3?'church':'palace'){
 const a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2,top=y+h;
 const mat=style==='house'?(index===0?32:52+Math.abs(Math.floor(index))%4):style==='church'?34:style==='vecchio'?35:33;
 b.picture([a,top,f],[c,top,f],[c,y,f],[a,y,f],tile(0,2),mat);
 b.picture([c,top,g],[a,top,g],[a,y,g],[c,y,g],tile(2,2),mat);
 b.picture([a,top,g],[a,top,f],[a,y,f],[a,y,g],tile(3,2),mat);
 b.picture([c,top,f],[c,top,g],[c,y,g],[c,y,f],tile(1,2),mat);
 b.box(x,top,z,w,.16,d,stone);
}

// Facciate dipinte in art/nuovi: quattro lati per edificio nell'atlante 4x4.
export const hero={'San Lorenzo':0,'Santa Maria Maggiore':1,'Battistero di San Giovanni':2,'Palazzo Strozzi':3,
 'Ospedale degli Innocenti':4,'Palazzo Pucci · finestra murata':5,'Palazzo Vecchietti':6,'Loggia della Signoria':7,
 'Bottega A':8,'Bottega B':9,'Casa fiorentina':10,'Casa rossa':13,'Casa di pietra':14,'Casa gialla':16,'Casa grigia':17,'Casa verde':18,'Casa torre':19};
// Le caselle da 16 in su stanno nel secondo atlante (materiali 87-90).
const heroMat=slot=>slot<16?70+slot:87+slot-16;
const houses=['Casa fiorentina','Casa rossa','Casa di pietra','Casa gialla','Casa grigia','Casa verde'];
const face=(f,top=0)=>[(f%2)/2+.002,Math.floor(f/2)/2+.002+top*.5,(f%2)/2+.498,Math.floor(f/2)/2+.498];
// gable: quota (0..1) della gronda misurata dall'alto del disegno; il frontone resta sagomato.
export function heroBox(b,x,z,w,h,d,slot,gable=0,flip=false){
 const a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2,mat=heroMat(slot),eave=h*(1-gable);
 b.picture([a,h,f],[c,h,f],[c,0,f],[a,0,f],face(flip?2:0),mat);
 b.picture([c,h,g],[a,h,g],[a,0,g],[c,0,g],face(flip?0:2),mat);
 b.picture([a,eave,g],[a,eave,f],[a,0,f],[a,0,g],face(3,gable),mat);
 b.picture([c,eave,f],[c,eave,g],[c,0,g],[c,0,f],face(1,gable),mat);
 if(gable){
  const clay=[.45,.25,.16],i=.08;
  b.quad([a,eave,f+i],[a,eave,g-i],[x,h-.06,g-i],[x,h-.06,f+i],clay,24);
  b.quad([x,h-.06,f+i],[x,h-.06,g-i],[c,eave,g-i],[c,eave,f+i],clay,24);
 }else b.box(x,h,z,w,.16,d,stone);
}

// Monumenti dipinti (120-125), materiale 95: riquadro i, faccia 0 fronte, 1 destra, 2 retro, 3 sinistra.
// Il disegno si stende fra i punti a sinistra e a destra di chi guarda; s0..s1 ne prende una fetta.
function painted(b,i,face,[ax,az],[cx,cz],h,s0=0,s1=1,t0=0){
 const u=((i%4)*1024+(face%2)*512+1)/4096,v=(Math.floor(i/4)*1024+Math.floor(face/2)*512+1)/2048;
 b.picture([ax,h,az],[cx,h,cz],[cx,0,cz],[ax,0,az],[u+s0*510/4096,v+t0*510/2048,u+s1*510/4096,v+510/2048],95);
}
function roof(b,x,y,z,w,d,rise,col=[.38,.22,.15]){
 const a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2;
 b.quad([a,y,f],[a,y,g],[x,y+rise,g],[x,y+rise,f],col,24);
 b.quad([x,y+rise,f],[x,y+rise,g],[c,y,g],[c,y,f],col,24);
 b.quad([a,y,f],[x,y+rise,f],[c,y,f],[c,y,f],col);
 b.quad([a,y,g],[x,y+rise,g],[c,y,g],[c,y,g],col);
}
function houseRoof(b,x,y,z,w,d,rise){
 const a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2, inset=Math.min(w,d)*.23;
 const l=a+inset,r=c-inset,clay=[.43,.25,.16];
 b.quad([a,y,f],[c,y,f],[r,y+rise,z],[l,y+rise,z],clay,24);
 b.quad([c,y,g],[a,y,g],[l,y+rise,z],[r,y+rise,z],clay,24);
 b.quad([a,y,g],[a,y,f],[l,y+rise,z],[l,y+rise,z],clay,24);
 b.quad([c,y,f],[c,y,g],[r,y+rise,z],[r,y+rise,z],clay,24);
 b.box(x,y-.07,z,w,.16,d,[.38,.29,.21],16);
}
// Oggetti tondi (lampioni, ombrelloni, vasi, cestini, edicole): la forma è uguale da ogni lato,
// quindi un solo disegno rivolto a chi guarda li rende pieni senza farli incrociare.
const tondi=new Map();
function streetLamp(b,x,z){
 if(intralcia(x,z,.3))return;
 b.box(x,.10,z,.42,.20,.42,[.19,.22,.20]);
 // Lampione fiorentino in ghisa (178).
 const uv=[3073/4096,2049/4096,3327/4096,3071/4096],h=4.1,w=h/8;
 tondi.set(x+','+z,{x,z,y:.08,w:w*2,h:h-.08,uv,mat:96});
}
function cathedral(b,p){
 const {x,z}=p, marble=[.70,.69,.60],green=[.27,.39,.33],terra=[.56,.27,.15];
 // Nave, crossing and apses follow the cathedral's east-west axis.
 // Navata: fronte ritagliato sul disegno, senza gli angoli scuri dello sfondo.
 {const a=x-19.5,c=x+19.5,f=z-76,g=z+20,[u0,v0,u1,v1]=tile(0,2),cut=v0+(v1-v0)*.15,l=u0+(u1-u0)*.23,r=u0+(u1-u0)*.77;
  b.picture([a,22.1,f],[c,22.1,f],[c,0,f],[a,0,f],[u0,cut,u1,v1],34);
  b.picture([a+39*.23,26,f],[a+39*.77,26,f],[a+39*.77,22.1,f],[a+39*.23,22.1,f],[l,v0,r,cut],34);
  for(const [p,q] of [[[c,f],[c,g]],[[c,g],[a,g]],[[a,g],[a,f]]])
   b.picture([p[0],26,p[1]],[q[0],26,q[1]],[q[0],0,q[1]],[p[0],0,p[1]],tile(1,2),34);
  b.box(x,26,z-28,39,.16,96,stone);}
 // Transetto: usa l'alzato laterale su tutti i lati (gli altri hanno il fondo scuro nel disegno).
 {const a=x-23,c=x+23,f=z+7,g=z+57;
  for(const [u,v] of [[[a,f],[c,f]],[[c,f],[c,g]],[[c,g],[a,g]],[[a,g],[a,f]]])
   b.picture([u[0],33,u[1]],[v[0],33,v[1]],[v[0],0,v[1]],[u[0],0,u[1]],tile(1,2),34);
  b.box(x,33,z+32,46,.16,50,stone);}
 // Three polygonal apses around the crossing.
 for(const [ax,az] of [[x-28,z+32],[x+28,z+32],[x,z+61]]){
  const pt=(i,y,r)=>[ax+Math.cos((i+.5)*Math.PI/4)*r,y,az+Math.sin((i+.5)*Math.PI/4)*r];
  for(let i=0;i<8;i++){
   for(const [lo,hi,col] of [[0,3,marble],[3,4,green],[4,12,marble],[12,12.5,green],[12.5,24,marble],[24,25,green],[25,28,marble]])
    b.picture(pt(i,hi,18),pt(i+1,hi,18),pt(i+1,lo,18),pt(i,lo,18),tile(3,2),34);
   b.quad(pt(i,28,18),pt(i+1,28,18),pt(i+1,33,3),pt(i,33,3),terra,24);
  }
 }
 // Repeated narrow bays retain the scale of the marble decoration.
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const zz=z-76+i*12,xx=x+side*19.54;
  b.picture([xx,26,zz],[xx,26,zz+12],[xx,0,zz+12],[xx,0,zz],tile(1,2),34);
 }
 roof(b,x,26,z-28,40,97,5,terra);
 for(const side of [-1,1])for(const y of [2,6,12,22,25]){
  b.box(x+side*19.56,y,z-28,.22,.38,96,green);
 }
 // Marble bands and pointed windows on the nave elevations.
 for(const side of [-1,1])for(let zz=z-68;zz<z+12;zz+=12){
  const xx=x+side*19.72;
  b.box(xx,15.4,zz,.24,7.8,2.1,green);
  b.box(xx+side*.14,15.3,zz,.12,6.8,1.35,[.20,.26,.24]);
  b.box(xx+side*.18,15.3,zz,.12,6.8,.14,marble);
  b.box(xx,10.8,zz,.45,.35,2.6,marble);
  b.box(xx,13,zz+5,.3,23,.4,green);
 }
 const cx=x,cz=z+32;
 function ring(y,r,i){let a=(i+.5)*Math.PI/4;return [cx+Math.cos(a)*r,y,cz+Math.sin(a)*r];}
 const levels=[[33,23],[48,23],[50,24],[59,22],[69,17.7],[78,11.5],[84,4.7]];
 for(let i=0;i<8;i++){
  for(let j=0;j<levels.length-1;j++){
   const [y,r]=levels[j],[yy,rr]=levels[j+1];
   if(j<2)b.picture(ring(yy,rr,i),ring(yy,rr,i+1),ring(y,r,i+1),ring(y,r,i),tile(1,2),34);
   else b.quad(ring(y,r,i),ring(y,r,i+1),ring(yy,rr,i+1),ring(yy,rr,i),terra,24);
   if(j>=2)b.quad(ring(y,r*1.003,i),ring(y,r*1.003,i+.045),ring(yy,rr*1.003,i+.045),ring(yy,rr*1.003,i),marble);
  }
  b.quad(ring(35,23.1,i+.4),ring(35,23.1,i+.6),ring(45,23.1,i+.6),ring(45,23.1,i+.4),green);
 }
 b.box(cx,86.5,cz,7,5,7,marble,3);
 roof(b,cx,89,cz,8,8,3,marble);
 // Giotto's campanile stands separately on the south side.
 const tx=x+31,tz=z-58;
 // Divide the tower into individual storeys instead of stretching one
 // church elevation over its entire height.
 for(const [lo,hi] of [[0,13],[13,26],[26,39],[39,54],[54,69],[69,84]]){
  const a=tx-7.5,c=tx+7.5,f=tz-7.5,g=tz+7.5;
  for(const [v0,v1] of [
   [[a,f],[c,f]],[[c,f],[c,g]],[[c,g],[a,g]],[[a,g],[a,f]]
  ]){
   b.picture([v0[0],hi,v0[1]],[v1[0],hi,v1[1]],
    [v1[0],lo,v1[1]],[v0[0],lo,v0[1]],tile(1,2),34);
  }
  b.box(tx,hi,tz,15.25,.25,15.25,marble,3);
 }
 b.box(tx,84,tz,17,1.4,17,marble,3);
}
// Keep a view until the observer crosses the next sector by a small margin.
export function carView(angle,previous){
 const step=Math.PI/4;
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const nearest=(Math.round(angle/step)+16)%8;
 if(previous===undefined)return nearest;
 return Math.abs(wrap(angle-previous*step))>step/2+.14?nearest:previous;
}
// Incroci: da qui nascono strisce, semafori e ingressi delle zone pedonali.
export const urbanLayout=(()=>{
 const lines=openStreets.map(r=>{
  const at=[0];for(let i=1;i<r.points.length;i++)at.push(at[i-1]+Math.hypot(r.points[i].x-r.points[i-1].x,r.points[i].z-r.points[i-1].z));
  return {r,at,len:at.at(-1),mode:roadMode(r)};
 });
 const pos=(l,t)=>{
  let i=1;while(i<l.at.length-1&&l.at[i]<t)i++;
  const a=l.r.points[i-1],c=l.r.points[i],d=l.at[i]-l.at[i-1]||1,k=(t-l.at[i-1])/d;
  return {x:a.x+(c.x-a.x)*k,z:a.z+(c.z-a.z)*k,tx:(c.x-a.x)/d,tz:(c.z-a.z)/d};
 };
 const crossings=[],mouths=[];
 const inRoad=(x,z,self)=>lines.some(l=>l!==self&&l.mode==='traffic'&&lineDist(x,z,l.r.points)<l.r.width/2+.4);
 for(const l of lines){
  if(l.r.name.startsWith('Piazza')||l.r.name.startsWith('Ponte '))continue;
  for(const o of lines){
   if(o===l||o.mode!=='traffic'&&l.mode!=='traffic')continue;
   // tratti di l che toccano la strada o
   const hits=[];
   for(let t=0;t<=l.len;t+=.5){const p=pos(l,t);if(lineDist(p.x,p.z,o.r.points)<.6)hits.push(t);}
   if(!hits.length)continue;
   const gap=o.r.width/2+1.7;
   for(const t of [hits[0]-gap,hits.at(-1)+gap]){
    if(t<1||t>l.len-1)continue;
    const p=pos(l,t);
    if(p.z<130||inRoad(p.x,p.z,l))continue;
    const item={x:p.x,z:p.z,tx:p.tx,tz:p.tz,width:l.r.width,street:l.r.name};
    if(l.mode==='traffic'){if(!crossings.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<4.5))crossings.push(item);}
    else if(o.mode==='traffic'&&!mouths.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<4.5))mouths.push(item);
   }
  }
 }
 // Semafori pedonali sulle strisce principali, distanziati fra loro.
 const signals=[];
 for(const c of crossings)if(!signals.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<28))signals.push({...c,axis:Math.abs(c.tx)>Math.abs(c.tz)?1:0});
 return {crossings,mouths,signals};
})();
export const urbanNetwork=makeStreetNetwork(openStreets,roadMode);
urbanNetwork.stops=urbanLayout.signals;
// Ultimo giro: fra una casa e l'altra restavano fessure da cui si vedeva il terreno vuoto
// fino all'orizzonte. Dove non si cammina, ma si vede, si tira su un'altra casa.
{
 const solid=(x,z)=>cityBlocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.d/2)||
  streetFronts.some(q=>{const dx=x-q.x,dz=z-q.z;return Math.abs(dx*q.ux+dz*q.uz)<q.w/2&&Math.abs(dx*q.uz-dz*q.ux)<q.d/2;});
 const marks=[...cityPlaces,...cityExtras];
 for(let x=-60;x<=640;x+=7)for(let z=150;z<=760;z+=7){
  const probe=[-3.5,0,3.5].flatMap(u=>[-3.5,0,3.5].map(v=>[x+u,z+v]));
  if(probe.some(([u,v])=>solid(u,v)||cityStand(u,v)))continue;
  if(lineDist(x,z,river.points)<river.width/2+14)continue;
  if(cityStreets.some(r=>lineDist(x,z,r.points)<r.width/2+6))continue;
  if(marks.some(q=>Math.abs(x-q.x)<(q.w||0)/2+8&&Math.abs(z-q.z)<(q.d||0)/2+8))continue;
  if(![12,22,34,46].some(r=>Array.from({length:8},(_,i)=>i*Math.PI/4).some(a=>cityStand(x+Math.sin(a)*r,z+Math.cos(a)*r))))continue;
  cityBlocks.push({x,z,w:7.4,d:7.4,h:8.5+((x+z*3)%4+4)%4*1.4,kind:'house'});
 }
}
const traffic=new Traffic(urbanNetwork);
// Fixed world-space planes, with different paintings on each elevation.
function fixedViews(b,x,y,z,w,h,d,heading,uvs,mat){
 const fx=Math.sin(heading),fz=Math.cos(heading),sx=fz,sz=-fx;
 const pt=(u,v,yy)=>[x+sx*u+fx*v,y+yy,z+sz*u+fz*v];
 for(const [a,c,k] of [
  [[-w/2,d/2],[w/2,d/2],0],[[w/2,-d/2],[-w/2,-d/2],2],
  [[w/2,d/2],[w/2,-d/2],1],[[-w/2,-d/2],[-w/2,d/2],3]
 ]){
  const side=k===1||k===3;
  // Face dimensions are the physical dimensions of the object.
  b.picture(pt(a[0],a[1],h),pt(c[0],c[1],h),pt(c[0],c[1],0),pt(a[0],a[1],0),uvs(k,side),mat);
 }
}
export const trafficSpots=()=>traffic.cars.map(c=>vehiclePosition(c.edge,c.d));
export function cityLifeMesh(time,eye={x:0,z:0},carViews=new Map(),night=false,extraCars=[],tapes=[]){
 const b=new Mesh(),close=(x,z)=>Math.hypot(x-eye.x,z-eye.z)<110;
 // One elevation per statue. The plinth remains at the surveyed game position
 // and the selected view follows the observer around that position.
 for(const p of signoriaStatues){
  if(!close(p.x,p.z))continue;
  const dx=eye.x-p.x,dz=eye.z-p.z,len=Math.hypot(dx,dz)||1;
  if(p.type===5){monument(b,eye,2,p.x,p.z,3.0);continue;}
  // David, Cosimo I, Nettuno, Perseo, Ratto delle Sabine (52, 55, 54, 56, 57): quattro viste in un riquadro 2x2.
  const [ox,oy]=[[0,0],[1024,0],[2048,0],[3072,0],[0,1024]][p.type],h=[4.6,5.8,6.4,5,5][p.type];
  // Dove guarda la statua vera: David, Cosimo e Nettuno verso la piazza (ovest); le due della Loggia a nord.
  const face=[Math.PI,Math.PI,Math.PI,Math.PI*1.5,Math.PI*1.5][p.type];
  const view=((Math.round((Math.atan2(dx,dz)-face)/(Math.PI/2))%4)+4)%4;
  const [rx,rz]=across(face+view*Math.PI/2),at=(u,y)=>[p.x+rx*u,y+.04,p.z+rz*u];
  groundShadow(b,p.x,p.z,h*.26);
  b.picture(at(h/2,h),at(-h/2,h),at(-h/2,0),at(h/2,0),cuv(ox+(view%2)*512,oy+Math.floor(view/2)*512,512,512),92);
 }
 pigeons(b,time,eye);
 cityMonuments(b,eye,close);
 // Palina e pensilina disegnate: stanno sul bordo esterno, parallele alla strada.
 for(const g of crowds){
  if(!close(g.x,g.z))continue;
  const [ux,uz]=across(Math.atan2(eye.x-g.x,eye.z-g.z)),q=(u,y)=>[g.x+ux*u,y,g.z+uz*u],n=g.tipo;
  const u0=(1536+(n%2)*256+1)/2048,v0=(2048+Math.floor(n/2)*384+1)/4096;
  b.oval(g.x,.09,g.z,1.1,.004,1.1,[0,0,0],97);
  b.picture(q(-1.3,3),q(1.3,3),q(1.3,.09),q(-1.3,.09),[u0,v0,u0+254/2048,v0+382/4096],93);
 }
 {
  const i=faces.importuno,d=faces.dante,h=.55;
  if(close(i.x,i.z))b.picture([i.x-h,2.1,i.z-.12],[i.x+h,2.1,i.z-.12],[i.x+h,1,i.z-.12],[i.x-h,1,i.z-.12],faceUV(0),93);
  if(close(d.x,d.z))b.picture([d.x-.7,.14,d.z+.7],[d.x+.7,.14,d.z+.7],[d.x+.7,.14,d.z-.7],[d.x-.7,.14,d.z-.7],faceUV(voltoBagnato?2:1),93);
 }
 for(const c of booths){
  if(!close(c.x,c.z))continue;
  b.oval(c.x,.09,c.z,.7,.004,.7,[0,0,0],97);
  b.picture([c.x-.6,2.45,c.z],[c.x+.6,2.45,c.z],[c.x+.6,.06,c.z],[c.x-.6,.06,c.z],vitaUV(3584,1024,256,512),91);
 }
 for(const s of busStops()){
  if(!close(s.x,s.z))continue;
  const at=(u,v,y)=>[s.x+s.dirx*u+s.out.x*v,y,s.z+s.dirz*u+s.out.z*v];
  const wall=(u0,v0,u1,v1,f)=>b.picture(at(u0,v0,2.6),at(u1,v1,2.6),at(u1,v1,.08),at(u0,v0,.08),face(f),70+12);
  wall(-1.25,.72,1.25,.72,0);wall(1.25,.75,-1.25,.75,2);wall(1.25,.74,1.25,-.1,1);
 }
 function bus(x,z,heading,id){
  const view=carView(Math.atan2(eye.x-x,eye.z-z)-heading,carViews.get('bus'+id));carViews.set('bus'+id,view);
  const [ux,uz]=across(heading+view*Math.PI/4),q=(u,y)=>[x+ux*u,y,z+uz*u],n=view;
  const fx=Math.sin(heading),fz=Math.cos(heading),pt=(u,v)=>[x+fz*u+fx*v,.10,z-fx*u+fz*v];
  b.quad(pt(-1,-2.5),pt(1,-2.5),pt(1,2.5),pt(-1,2.5),[.19,.18,.16],97);
  b.picture(q(-2.7,2.78),q(2.7,2.78),q(2.7,.08),q(-2.7,.08),vitaUV(n<4?1536:3584,2048+(n%4)*256,512,256),91);
 }
 function car(id,x,z,heading){
  if(!close(x,z))return;
  if(typeof id==='number'&&id%12===0&&id<10000){bus(x,z,heading,id);return;}
  const fx=Math.sin(heading),fz=Math.cos(heading),sx=fz,sz=-fx;
  const pt=(u,v)=>[x+sx*u+fx*v,.10,z+sz*u+fz*v];
  b.quad(pt(-.5,-1.75),pt(.5,-1.75),pt(.8,-1.25),pt(-.8,-1.25),[.19,.18,.16],97);b.quad(pt(-.8,-1.25),pt(.8,-1.25),pt(.8,1.25),pt(-.8,1.25),[.19,.18,.16],97);b.quad(pt(-.8,1.25),pt(.8,1.25),pt(.5,1.75),pt(-.5,1.75),[.19,.18,.16],97);
  const who=String(id),mix=Array.from(who).reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,7)%7;
  if(mix<3){
   // Utilitaria d'epoca (51), tre colori, otto viste.
   const view=carView(Math.atan2(eye.x-x,eye.z-z)-heading,carViews.get(who));carViews.set(who,view);
   const [ux,uz]=across(heading+view*Math.PI/4),n=mix*8+view;
   const q=(u,y)=>[x+ux*u,y,z+uz*u];
   b.picture(q(-1.25,1.76),q(1.25,1.76),q(1.25,.10),q(-1.25,.10),vitaUV((n%4)*384,1600+Math.floor(n/4)*256,384,256),91);
   return;
  }
  // One camera-facing painted view, anchored at the vehicle's position.
  // Never draw the four elevations simultaneously.
  const key=String(id),hash=Array.from(key).reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,0);
  const angle=Math.atan2(eye.x-x,eye.z-z)-heading;
  const view=carView(angle,carViews.get(key));carViews.set(key,view);
  const bearing=view*Math.PI/4, width=1.75*Math.abs(Math.cos(bearing))+3.6*Math.abs(Math.sin(bearing));
  const [rx,rz]=across(heading+bearing);
  const at=(u,y)=>[x+rx*u,y,z+rz*u];
  b.picture(at(-width/2,1.66),at(width/2,1.66),at(width/2,.11),at(-width/2,.11),
   // In questo foglio i due fianchi sono scambiati (la 2 ha il muso a destra): si incrociano.
   cell(view===2||view===6?8-view:view,4,2),48+hash%4);
 }
 for(const side of [-1,1]){
  const x=side*4.8,z=76;
  b.box(x,1.8,z,.10,3.6,.10,metal);b.box(x,3.35,z,.38,.95,.35,dark);
  const phase=signalPhase(time,0);
  for(let j=0;j<3;j++){
   const active=['red','amber','green'][j]===phase;
   b.oval(x,3.65-j*.28,z-.19,.105,.105,.04,
    active?[[.8,.15,.1],[.9,.6,.1],[.15,.7,.25]][j]:[.22,.21,.17],active?4:0);
  }
 }
 for(const side of [-1,1]){
  const t=(time+side*7+64)%32;
  // Hold before the pedestrian crossing during the red interval.
  const start=side>0?54:101,end=side>0?101:54,dir=side>0?1:-1;
  const stop=side>0?73:82,wait=side>0?Math.abs(stop-start):Math.abs(stop-start);
  const approach=wait/3.5,release=Math.max(approach,side>0?16:16);
  const d=t<approach?t*3.5:t<release?wait:wait+(t-release)*3.5;
  car('station-'+side,side*1.65,start+dir*Math.min(47,d),side>0?0:Math.PI);
 }
 for(const q of extraCars)car(q.id,q.x,q.z,q.yaw);
 // nastro e transenne attorno alle scene dei delitti (disegno 138)
 for(const q of tapes){const ux=Math.cos(q.yaw)*.65,uz=-Math.sin(q.yaw)*.65,uv=signUV(1024+2*512+2,1794,252,252);
  b.picture([q.x-ux,1.15,q.z-uz],[q.x+ux,1.15,q.z+uz],[q.x+ux,0,q.z+uz],[q.x-ux,0,q.z-uz],uv,86);}
 for(const c of traffic.update(time,eye)){
  const q=vehiclePosition(c.edge,c.d);car(c.id,q.x,q.z,q.heading);
 }
 for(const [i,s] of urbanNetwork.segments.entries()){
  if(s.mode!=='traffic'||s.len<18||s.width/2-.90-Math.min(s.width*.22,1.35)<1.85)continue;
  for(let t=8;t<s.len-5;t+=18){
   const x=s.a.x+s.dx/s.len*t+s.dz/s.len*(s.width/2-.90);
   const z=s.a.z+s.dz/s.len*t-s.dx/s.len*(s.width/2-.90);
   if(urbanPlazas.some(pl=>inPlaza(x,z,pl)))continue;
   car('sosta-'+i+'-'+t,x,z,Math.atan2(s.dx,s.dz));
  }

 }
 for(const n of urbanNetwork.nodes){
  if(n.axes.size<2||n.out.length<3||!close(n.x,n.z))continue;
  const widest=Math.max(...n.out.map(o=>o.width));
  for(const arm of n.out){
   // il palo sta sul marciapiede, a destra di chi arriva all'incrocio
   const back=widest/2+1.8,side=arm.width/2+.4;
   const x=n.x+arm.dx*back-arm.dz*side,z=n.z+arm.dz*back+arm.dx*side;
   if(openStreets.some(r=>roadMode(r)==='traffic'&&lineDist(x,z,r.points)<r.width/2))continue;
   flatSign(b,x,z,arm.dx,arm.dz,1.15,3.6,roadUV(1,['red','amber','green'].indexOf(signalPhase(time,arm.axis))),roadUV(1,5));
  }
 }
 for(const c of urbanLayout.signals){
  if(!close(c.x,c.z))continue;
  const lamp=roadUV(1,['red','amber','green'].indexOf(signalPhase(time,c.axis)));
  for(const side of [-1,1]){
   const x=c.x+c.tz*side*(c.width/2+.4),z=c.z-c.tx*side*(c.width/2+.4);
   if(onCarriage(x,z,-.05))continue;
   flatSign(b,x,z,c.tx*side,c.tz*side,1.15,3.6,lamp,roadUV(1,5));
   const walk=signalPhase(time,c.axis)==='red'?2:0;
   flatSign(b,x+c.tx*.9,z+c.tz*.9,-c.tz*side,c.tx*side,.85,2.7,signUV(2048+walk*256+3,1027,250,378),signUV(2048+3*256+3,1027,250,378));
  }
 }
 diavolino(b,eye,close);
 for(const o of tondi.values()){
  if(!close(o.x,o.z))continue;
  const [rx,rz]=across(Math.atan2(eye.x-o.x,eye.z-o.z)),at=(u,v)=>[o.x+rx*u,v,o.z+rz*u];
  b.picture(at(-o.w/2,o.y+o.h),at(o.w/2,o.y+o.h),at(o.w/2,o.y),at(-o.w/2,o.y),o.uv,o.mat);
 }
 return b.data();
}
export function cityWalkers(time,eye){
 return sidewalkWalkers(urbanNetwork,time,eye,cityStand);
}
// Screen the edges of the walkable district with planted masonry boundaries.
// Every segment is checked against the same collision map used by the player.
// Dove finisce il terreno percorribile c'è sempre qualcosa da vedere: un muro di casa,
// una fioriera con la siepe, oppure la spalletta sull'Arno. Mai un muro invisibile.
export function onCarriage(x,z,margin=0){return openStreets.some(r=>roadMode(r)==='traffic'&&lineDist(x,z,r.points)<r.width/2+margin);}
// Il benzinaio sta sul tratto di carreggiata più lontano dal centro, con il lato libero per la pensilina.
function farthestPump(){
 const centre=cityPlaces.find(p=>p.name==='Piazza della Signoria'),all=[];
 for(const r of openStreets)if(roadMode(r)==='traffic')for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],len=Math.hypot(b.x-a.x,b.z-a.z);
  for(let t=4;t<len-4;t+=4)for(const side of [-1,1]){
   const ux=(b.x-a.x)/len,uz=(b.z-a.z)/len,nx=uz*side,nz=-ux*side,x=a.x+ux*t,z=a.z+uz*t;
   if(z>130)all.push({x,z,ux,uz,nx,nz,half:r.width/2,far:Math.hypot(x-centre.x,z-centre.z)});
  }
 }
 const clear=q=>[2,3.5,5,6.5].every(o=>[-4,0,4].every(u=>{
  const x=q.x+q.nx*(q.half+o)+q.ux*u,z=q.z+q.nz*(q.half+o)+q.uz*u;
  return !onCarriage(x,z)&&offBank(x,z)>2&&!cityBlocks.some(b=>near(x,z,b,.5))&&!cityPlaces.some(b=>near(x,z,b,.5))&&
   !streetFronts.some(f=>{const dx=x-f.x,dz=z-f.z;return Math.abs(dx*f.ux+dz*f.uz)<f.w/2+.5&&Math.abs(dx*f.uz-dz*f.ux)<f.d/2+.5;});
 }));
 all.sort((a,b)=>b.far-a.far);
 return all.find(clear)||all[0];
}
export const gasStation=farthestPump();
// Punti del piazzale: chiosco e pompe, dove non si passa a piedi.
const gasPoint=(u,o)=>({x:gasStation.x+gasStation.ux*u+gasStation.nx*(gasStation.half+o),z:gasStation.z+gasStation.uz*u+gasStation.nz*(gasStation.half+o)});
gasSolids=[{...gasPoint(0,5),r:1.5},{...gasPoint(-2,1.8),r:.45},{...gasPoint(2,1.8),r:.45}];
// Auto che si possono prendere, accostate al cordolo.
export const parkedSpots=['Via de’ Panzani','Via de’ Cerretani','Via de’ Tornabuoni','Via de’ Martelli','Lungarno degli Acciaiuoli'].map(name=>{
 const r=openStreets.find(r=>r.name===name&&roadMode(r)==='traffic');if(!r)return null;
 for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],len=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/len,uz=(b.z-a.z)/len;
  for(const f of [.5,.35,.65,.2,.8]){
   const off=r.width/2-1.2,x=a.x+ux*len*f+uz*off,z=a.z+uz*len*f-ux*off;
   if(z>135&&onCarriage(x,z,-.9)&&onCarriage(x+ux*2,z+uz*2,-.9))return {x,z,yaw:Math.atan2(ux,uz),name};
  }
 }
 return null;
}).filter(Boolean);
function gasMesh(b){
 const g=gasStation,at=(u,o,y)=>{const q=gasPoint(u,o);return [q.x,y,q.z];};
 const slab=(u0,u1,o0,o1,y0,y1,col)=>{
  const f=(p,q,r,s)=>b.quad(p,q,r,s,col,0);
  f(at(u0,o0,y0),at(u1,o0,y0),at(u1,o0,y1),at(u0,o0,y1));f(at(u1,o1,y0),at(u0,o1,y0),at(u0,o1,y1),at(u1,o1,y1));
  f(at(u0,o1,y0),at(u0,o0,y0),at(u0,o0,y1),at(u0,o1,y1));f(at(u1,o0,y0),at(u1,o1,y0),at(u1,o1,y1),at(u1,o0,y1));
  f(at(u0,o0,y1),at(u1,o0,y1),at(u1,o1,y1),at(u0,o1,y1));f(at(u0,o0,y0),at(u1,o0,y0),at(u1,o1,y0),at(u0,o1,y0));
 };
 const red=[.62,.16,.12],cream=[.90,.84,.68],dark=[.22,.20,.18],glass=[.32,.46,.50];
 slab(-4,4,.6,6.6,.05,.17,[.55,.53,.49]);
 for(const u of [-3.6,3.6])slab(u-.09,u+.09,1.0,1.18,.17,3.4,cream);
 slab(-4.2,4.2,.4,4.2,3.4,3.62,cream);slab(-4.25,4.25,.35,4.25,3.62,3.95,red);
 slab(-1.4,1.4,4.3,6.2,.17,2.7,cream);slab(-1.55,1.55,4.15,6.35,2.7,2.95,red);
 slab(-1.0,1.0,4.26,4.3,1.0,2.1,glass);slab(-.35,.35,4.22,4.27,.17,2.1,dark);
 for(const u of [-2,2]){slab(u-.28,u+.28,1.55,2.05,.17,1.5,red);slab(u-.2,u+.2,1.52,2.08,1.0,1.35,cream);slab(u-.22,u+.22,1.62,1.98,1.5,1.75,[.95,.78,.30]);}
}
let edgeCache=null;
export function cityEdges(){
 if(edgeCache)return edgeCache;
 // nella pagina pubblicata i bordi sono già calcolati dalla build (calcolarli al volo costa secondi)
 if(typeof BAKED_EDGES!=='undefined')return edgeCache=BAKED_EDGES.map(([x,z,tx,tz,water])=>({x,z,tx,tz,water:!!water}));
 const statues=signoriaStatues,marks=[...cityPlaces,...cityExtras].filter(q=>!['square','marker','bridge'].includes(q.kind));
 const solid=(x,z,m)=>cityBlocks.some(q=>Math.abs(x-q.x)<q.w/2+m&&Math.abs(z-q.z)<q.d/2+m)||
  streetFronts.some(q=>{const dx=x-q.x,dz=z-q.z;return Math.abs(dx*q.ux+dz*q.uz)<q.w/2+m&&Math.abs(dx*q.uz-dz*q.ux)<q.d/2+m;})||
  marks.some(q=>Math.abs(x-q.x)<q.w/2+m&&Math.abs(z-q.z)<q.d/2+m)||
  marketStalls.some(q=>Math.abs(x-q.x)<q.w/2+m&&Math.abs(z-q.z)<q.d/2+m)||
  statues.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+m);
 const out=[],grid=new Map(),cell=v=>Math.round(v/.8);
 const add=(x,z,tx,tz,water)=>{
  const i=cell(x),j=cell(z);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)if((grid.get((i+a)+','+(j+c))||[]).some(q=>Math.hypot(q.x-x,q.z-z)<.75))return;
  const q={x,z,tx,tz,water};out.push(q);const k=i+','+j;(grid.get(k)||grid.set(k,[]).get(k)).push(q);
 };
 // si parte da dentro e si va in fuori finché i piedi non si fermano
 const probe=(x,z,nx,nz,reach)=>{
  if(!cityStand(x,z))return;
  let d=.2;while(d<=reach&&cityStand(x+nx*d,z+nz*d))d+=.2;
  if(d>reach)return;
  const ex=x+nx*d,ez=z+nz*d;
  if(ez<106||cityStand(ex+nx*.8,ez+nz*.8))return;
  // lungo l'acqua c'è già la spalletta continua
  if(offBank(ex,ez)<1.6)return;
  if(solid(ex+nx*.6,ez+nz*.6,1.1))return;
  const px=ex+nx*.15,pz=ez+nz*.15;
  if(onCarriage(px,pz,-.1)||Math.hypot(px-gasStation.x,pz-gasStation.z)<gasStation.half+7)return;
  add(px,pz,-nz,nx,false);
 };
 for(const r of openStreets){
  for(let k=1;k<r.points.length;k++){
   const a=r.points[k-1],c=r.points[k],dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);if(len<.5)continue;
   const tx=dx/len,tz=dz/len;
   for(let t=0;t<=len;t+=.8)for(const s of [-1,1])probe(a.x+tx*t,a.z+tz*t,tz*s,-tx*s,r.width/2+9);
  }
  for(const e of [r.points[0],r.points.at(-1)])for(let h=0;h<Math.PI*2;h+=.14)probe(e.x,e.z,Math.sin(h),Math.cos(h),r.width/2+7);
 }
 for(const pl of openPlazas){
  const cx=pl.points.reduce((v,q)=>v+q[0],0)/pl.points.length,cz=pl.points.reduce((v,q)=>v+q[1],0)/pl.points.length;
  for(let j=0;j<pl.points.length;j++){
   const [ax,az]=pl.points[j],[bx,bz]=pl.points[(j+1)%pl.points.length],len=Math.hypot(bx-ax,bz-az);if(len<.5)continue;
   let nx=(bz-az)/len,nz=-(bx-ax)/len;if(nx*((ax+bx)/2-cx)+nz*((az+bz)/2-cz)<0){nx=-nx;nz=-nz;}
   for(let t=.4;t<len;t+=.8)probe(ax+(bx-ax)*t/len-nx*.5,az+(bz-az)*t/len-nz*.5,nx,nz,12);
  }
 }
 return edgeCache=out;
}
function cityBoundaries(b){
 gasMesh(b);
 // Spalletta continua sulle due sponde (disegno 137), aperta solo al Ponte Vecchio.
 const wall=signUV(1024,512,1536,512),cap=signUV(0,1792,1024,256);
 for(const side of [-1,1])for(let z=106;z<1096;z+=3){
  const bank=v=>riverX(v)+side*(river.width/2+.22);
  if(Math.abs(z+1.5-bridge.z)<bridge.d/2+1.5)continue;
  const x0=bank(z),x1=bank(z+3),len=Math.hypot(x1-x0,3),nx=-3/len*.2,nz=(x1-x0)/len*.2;
  const at=(s,o,y)=>[(s?x1:x0)+nx*o,y,(s?z+3:z)+nz*o];
  for(const o of [-1,1])b.picture(at(o>0?1:0,o,1.02),at(o>0?0:1,o,1.02),at(o>0?0:1,o,-.08),at(o>0?1:0,o,-.08),wall,86);
  b.picture(at(0,-1.25,1.03),at(1,-1.25,1.03),at(1,1.25,1.03),at(0,1.25,1.03),cap,86);
 }
 // Ai limiti della città (disegni 138): siepi, fioriere, transenne sulle strade e bancarelle chiuse al mercato.
 const kinds=[{w:1.3,h:.95,d:.44,top:[.19,.28,.12]},{w:1.3,h:.86,d:.46,top:[.30,.36,.16]},{w:1.3,h:1.15,d:.4},{w:1.55,h:1.2,d:.6,top:[.80,.73,.58]}];
 const market=cityPlaces.find(p=>p.name==='San Lorenzo');
 let last=[];
 for(const q of cityEdges()){
  const {x,z,tx,tz}=q,nx=-tz,nz=tx;
  if(solidiInPiazza.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+1))continue; // intorno alle persone non servono barriere
  if(last.some(o=>Math.hypot(o.x-x,o.z-z)<1.25))continue;last.push(q);
  const kind=onCarriage(x,z,3.5)?2:Math.hypot(x-market.x,z-market.z)<34?3:openPlazas.some(pl=>pl.points.some(([a,c])=>Math.hypot(x-a,z-c)<16))?1:0;
  const {w,h,d,top}=kinds[kind],at=(u,v,y)=>[x+tx*u+nx*v,y,z+tz*u+nz*v];
  const front=signUV(1024+kind*512+2,1794,252,252),end=signUV(1024+kind*512+258,1794,252,252);
  const side=(u0,v0,u1,v1,uv)=>b.picture(at(u0,v0,h),at(u1,v1,h),at(u1,v1,0),at(u0,v0,0),uv,86);
  side(-w/2,-d/2,w/2,-d/2,front);side(w/2,d/2,-w/2,d/2,front);
  side(-w/2,d/2,-w/2,-d/2,end);side(w/2,-d/2,w/2,d/2,end);
  if(top){const y=kind===3?h*.86:h*.9;b.quad(at(-w/2+.08,-d/2+.04,y),at(w/2-.08,-d/2+.04,y),at(w/2-.08,d/2-.04,y),at(-w/2+.08,d/2-.04,y),top,0);}
 }
}
// Painted street signs use the same world coordinates in both lighting modes.
// Secondo atlante 2048: alfabeto, targa, segnali (44) e semafori (45).
const signUV=(x,y,w,h)=>[(x+1)/4096,(y+1)/4096,(x+w-1)/4096,(y+h-1)/4096];
const decoUV=i=>signUV(3072+(i%4)*256+3,Math.floor(i/4)*256+3,250,250);
// Cose da strada (65): 0 carretto, 1 carriola, 2 cassette, 3 botte, 4 sacchi, 5 scala, 6 transenna,
// 7 cono, 8 cestone, 9 vaso, 10 ombrellone chiuso, 11 aperto, 12 cabina, 13 buca, 14 idrante, 15 orologio.
const propUV=i=>signUV(512+(i%8)*256+2,3584+Math.floor(i/8)*256+2,252,252);
// Piccioni (63): beccano in piazza e si alzano in volo se ti avvicini.
const scared=new Map();
let flockSpots=null;
function pigeons(b,time,eye){
 flockSpots||=openPlazas.map(pl=>{
  const xs=pl.points.map(p=>p[0]),zs=pl.points.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  return [x0+(x1-x0)*.36,z0+(z1-z0)*.62];
 }).filter(([x,z])=>cityStand(x,z));
 for(const [f,[cx,cz]] of flockSpots.entries()){
  if(Math.hypot(eye.x-cx,eye.z-cz)>40)continue;
  let t=time-(scared.get(f)??-99);
  if((t<0||t>16)&&Math.hypot(eye.x-cx,eye.z-cz)<3.6){scared.set(f,time);t=0;}
  if(t>=4&&t<16)continue; // sono volati via
  const flying=t>=0&&t<4;
  for(let n=0;n<7;n++){
   const a=f*3+n*2.4,r=.5+(n%4)*.45,phase=time*(1.3+n%3*.35)+n*1.7;
   let x=cx+Math.cos(a)*r+Math.sin(phase*.23)*.25,z=cz+Math.sin(a)*r+Math.cos(phase*.19)*.25,y=.02,frame,mx=Math.cos(phase*.23),mz=-Math.sin(phase*.19);
   if(flying){
    mx=Math.cos(a);mz=Math.sin(a);x+=mx*t*(2.4+n%3*.5);z+=mz*t*(2.4+n%3*.5);y+=t*(1.3+n%4*.25);
    frame=Math.floor(time*11+n)%4;
   }else frame=Math.sin(phase)>0?2+Math.floor(phase*1.6)%2:Math.floor(phase*.5)%2;
   const dx=eye.x-x,dz=eye.z-z,len=Math.hypot(dx,dz)||1;
   let rx=dz/len,rz=-dx/len;
   // il disegno guarda a destra: si specchia se il piccione va dall'altra parte
   if(rx*mx+rz*mz<0){rx=-rx;rz=-rz;}
   const w=flying?.34:.27,h=w*2/1.5,at=(u,v)=>[x+rx*u,v,z+rz*u];
   b.picture(at(-w,y+h),at(w,y+h),at(w,y),at(-w,y),signUV(2560+frame*384+2,3584+(flying?0:256)+2,380,252),86);
  }
 }
}
// Il Diavolino sta murato all'angolo di Palazzo Vecchietti: la mensola tocca il muro e la figura
// guarda sempre in fuori. Chi gli gira intorno vede il fronte o uno dei due fianchi.
function diavolino(b,eye,close){
 const p=cityPlaces[0],wx=p.x+p.w/2,z=p.z-p.d/2+.85;
 if(!close(wx,z))return;
 const w=1.15,y0=3.25,y1=y0+w,cell=(c,r)=>signUV(3072+c*512+3,1024+r*512+3,506,506);
 const a=Math.atan2(eye.z-z,eye.x-wx);
 const show=(l,r,uv)=>b.picture([l[0],y1,l[1]],[r[0],y1,r[1]],[r[0],y0,r[1]],[l[0],y0,l[1]],uv,86);
 if(Math.abs(a)<.8){
  const x=wx+w*.57;
  show([x,z-w/2],[x,z+w/2],cell(0,0));
  // La pietra che regge la mensola, dal muro fino al disegno.
  const s=[.46,.39,.29];
  b.box((wx+x-.04)/2,y0+w*.31,z,x-wx-.04,.06,w*.56,s,3);
  b.box((wx+x-.24)/2,y0+w*.2,z,x-wx-.24,.2,w*.2,s,3);
 }else if(a<0)show([wx-w*.09,z],[wx+w*.91,z],cell(1,0));
 else show([wx+w*.89,z],[wx-w*.11,z],cell(1,1));
}
// Direzione del piano che mostra il lato rivolto verso l'angolo a.
const across=a=>[Math.cos(a),-Math.sin(a)];
const groundShadow=(b,x,z,d,y=0)=>b.oval(x,y+.09,z,d,.004,d,[0,0,0],97);
// Monumento disegnato: mostra la vista del lato da cui lo si guarda.
function monument(b,eye,slot,x,z,size,y=0,face=Math.PI){
 const dx=eye.x-x,dz=eye.z-z,len=Math.hypot(dx,dz)||1;
 const view=((Math.round((Math.atan2(dx,dz)-face)/(Math.PI/2))%4)+4)%4;
 const [rx,rz]=across(face+view*Math.PI/2),at=(u,v)=>[x+rx*u,v,z+rz*u];
 groundShadow(b,x,z,size*.36,y);
 b.picture(at(size/2,y+size),at(-size/2,y+size),at(-size/2,y),at(size/2,y),
  signUV((slot%2)*2048+view*512,2048+Math.floor(slot/2)*512,512,512),86);
}
function cityMonuments(b,eye,close){
 const place=n=>cityPlaces.concat(cityExtras).find(q=>q.name===n);
 const cm=place('Cappelle Medicee');
 if(cm){ // cupola: simmetrica, basta il disegno rivolto a chi guarda
  const dx=eye.x-cm.x,dz=eye.z-cm.z,len=Math.hypot(dx,dz)||1,rx=dz/len*cm.w/2,rz=-dx/len*cm.w/2,low=cm.h*.49;
  const u=1/4096+512/4096,v=1024/2048+1/2048;
  b.picture([cm.x-rx,cm.h,cm.z-rz],[cm.x+rx,cm.h,cm.z+rz],[cm.x+rx,low,cm.z+rz],[cm.x-rx,low,cm.z-rz],[u,v,u+510/4096,v+.51*510/2048],95);
 }
 const list=[['Colonna della Giustizia',0,q=>[q.x,q.z,7.5]],['Loggia del Mercato Nuovo',1,q=>[q.x+q.w/2+1.2,q.z,2.2],Math.PI/2],
  ['Santissima Annunziata',3,q=>[q.x,q.z,6.4],Math.PI/2],['Santa Croce',4,q=>[q.x-q.w/2-2,q.z,5.6]],['Piazza della Repubblica',5,q=>[q.x,q.z,7.2]]];
 // Giovanni dalle Bande Nere (61): una sola sagoma, con la vista del lato da cui la guardi.
 const sl=place('San Lorenzo');
 if(sl){const x=sl.x+sl.w*.42,z=sl.z-sl.d/2-4.1;
  if(close(x,z)){
   const view=((Math.round((Math.atan2(eye.x-x,eye.z-z)-Math.PI)/(Math.PI/2))%4)+4)%4;
   const [rx,rz]=across(Math.PI+view*Math.PI/2),at=(u,v)=>[x+rx*u,v,z+rz*u];
   groundShadow(b,x,z,1.3);
   b.picture(at(1.7,3.8),at(-1.7,3.8),at(-1.7,.03),at(1.7,.03),cell(view,2,2),47);
  }
 }
 for(const [name,slot,where,face] of list){
  const q=place(name);if(!q)continue;
  const [x,z,size,y=0]=where(q);
  if(close(x,z))monument(b,eye,slot,x,z,size,y,face);
 }
}

// Oggetto disegnato: un piano lungo (dx,dz), oppure due incrociati.
// Arredo disegnato ad alta risoluzione (126): indice del vecchio disegno -> [casella, larghezza/altezza].
const NITIDI={0:[0,.18],115:[1,.395],11:[2,.594],111:[3,.709],200:[4,.543],201:[5,.788],6:[6,.363]};
// Ombra di contatto sotto gli oggetti che poggiano a terra.
// Quota del selciato: piazze e vie pedonali 6,6 cm, marciapiedi ai lati delle carreggiate 14 cm.
export function quota(x,z){
 if(Math.abs(z)<30)return .1; // arredi di facciata, in coordinate della casa
 if(urbanPlazas.some(pl=>inPlaza(x,z,pl)))return .066;
 let marciapiede=false;
 for(const r of cityStreets){
  const d=lineDist(x,z,r.points)-r.width/2;
  if(d<0)return .066;
  if(d<6.2&&roadMode(r)==='traffic')marciapiede=true;
 }
 return marciapiede?.14:.066;
}
const posa=(b,x,y,z,dx,dz,w)=>b.oval(x,y+.006,z,Math.abs(dx)*w*.4+Math.abs(dz)*.16,.004,Math.abs(dz)*w*.4+Math.abs(dx)*.16,[0,0,0],97);
// 6 fontanella e 115 orologio hanno un fronte e restano fermi; questi invece sono tondi.
const TONDI=new Set([10,11,108,109,110,111]);
function deco(b,i,x,z,dx,dz,w,h,y=0){
 if(y<.5&&!postoLibero(x,z,Math.min(1.2,(NITIDI[i]?h*NITIDI[i][1]:i===7?h*1.49:w)/2)))return;
 const nitido=NITIDI[i];if(nitido)w=h*nitido[1];
 const bici=i===7;if(bici)w=h*1.49;
 if(y===0){y=quota(x,z);posa(b,x,y,z,dx,dz,i===0||i===115||i===111?.9:w);}
 const u=nitido?nitido[0]/8:0;
 const uv=bici?[2049/4096,1025/2048,3071/4096,1711/2048]:nitido?[u+.001,3584.5/4096,u+.124,4095.5/4096]:i>=100?propUV(i-100):decoUV(i);
 const mat=bici?95:nitido?93:86;
 if(TONDI.has(i)){tondi.set(x+','+z+','+y,{x,z,y,w,h,uv,mat});return;}
 b.picture([x-dx*w/2,y+h,z-dz*w/2],[x+dx*w/2,y+h,z+dz*w/2],[x+dx*w/2,y,z+dz*w/2],[x-dx*w/2,y,z-dz*w/2],uv,mat);
}
const letterUV=ch=>{const i='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.indexOf(ch);return i<0?null:signUV((i%6)*170+4,Math.floor(i/6)*170,162,170);};
const roadUV=(sheet,i)=>signUV(sheet*1024+(i%4)*256+3,1024+Math.floor(i/4)*384+3,250,378);
// Cartello piatto su palo: fronte verso +t, retro verso -t.
function flatSign(b,x,z,tx,tz,w,h,front,back){
 const nx=tz,nz=-tx;
 for(const [v,uv] of [[.03,front],[-.03,back]]){
  const s=v>0?-1:1,at=(u,y)=>[x+nx*u*s+tx*v,y,z+nz*u*s+tz*v];
  b.picture(at(-w/2,h),at(w/2,h),at(w/2,0),at(-w/2,0),uv,86);
 }
}
// Targhe delle vie come a Firenze: piccole lastre di marmo murate, una per capo di strada.
export const plaqueNames=['Piazza della Stazione','Piazza Santa Maria Novella','Via della Scala','Via dei Banchi','Via degli Strozzi','Via de’ Panzani','Via de’ Cerretani','Piazza del Duomo','Via Roma','Via Calzaiuoli','Via del Corso','Via de’ Tornabuoni','Via della Vigna Nuova','Via delle Terme','Via Por Santa Maria','Lungarno degli Acciaiuoli','Lungarno degli Archibusieri','Via de’ Guicciardini','Via dei Servi','Via de’ Martelli','Via dei Pucci','Via di Calimala','Via dei Calzaiuoli','Via dei Gondi','Borgo degli Albizi','Via del Proconsolo','Via dell’Oriuolo','Via Ghibellina','Piazza Santa Croce','Via Cavour','Piazza San Lorenzo','Via dei Ginori','Via Maggio','Lungarno Corsini','Lungarno delle Grazie','Via de’ Benci','Via Verdi','Via del Castellaccio','Via degli Alfani'];
export function streetPlaques(){
 const out=[];
 for(const r of openStreets){
  const id=plaqueNames.indexOf(r.name);if(id<0)continue;
  const path=[];
  for(let k=1;k<r.points.length;k++){const a=r.points[k-1],c=r.points[k],len=Math.hypot(c.x-a.x,c.z-a.z);
   for(let t=0;t<len;t+=1.5)path.push({x:a.x+(c.x-a.x)*t/len,z:a.z+(c.z-a.z)*t/len});}
  for(const walk of [path,[...path].reverse()]){
   for(const p of walk.slice(3,Math.max(4,walk.length>>1))){
    let best=null;
    for(const f of streetFronts){
     const dx=p.x-f.x,dz=p.z-f.z,du=dx*f.ux+dz*f.uz,dv=dx*f.uz-dz*f.ux,gap=Math.abs(dv)-f.d/2;
     if(Math.abs(du)>f.w/2-.8||gap<=0||gap>r.width/2+3||(best&&gap>=best.gap))continue;
     const s=Math.sign(dv),nx=f.uz*s,nz=-f.ux*s;
     best={gap,id,nx,nz,x:f.x+f.ux*du+nx*(f.d/2+.31),z:f.z+f.uz*du+nz*(f.d/2+.31)};
    }
    if(best&&cityStand(best.x+best.nx*1.2,best.z+best.nz*1.2)&&!out.some(q=>q.id===id&&Math.hypot(q.x-best.x,q.z-best.z)<18)){out.push(best);break;}
   }
  }
 }
 return out;
}
function streetPlaque(b,{x,z,nx,nz,id}){
 const rx=-nz,rz=nx,at=(u,y)=>[x+rx*u,y,z+rz*u],u0=(3072+(id%4)*256+1)/4096,v0=(1024+Math.floor(id/4)*96+1)/2048;
 b.picture(at(-.65,3.45),at(.65,3.45),at(.65,2.96),at(-.65,2.96),[u0,v0,u0+254/4096,v0+94/2048],95);
}
export const signLabel=name=>name.replace(/^(Via|Borgo)( di| de’| dei| degli| della| delle| dell’| del)?\s*/,name.startsWith('Borgo')?'BORGO ':'')
 .normalize('NFD').replace(/[^A-Za-z ’]/g,'').replace(/’/g,' ').trim().toUpperCase();
function citySigns(b){
 for(const q of streetPlaques())streetPlaque(b,q);
 for(const [i,r] of cityStreets.entries()){
  if(r.closed||r.name.startsWith('Piazza')||r.name.startsWith('Ponte '))continue;
  for(let k=1;k<r.points.length;k++){
   const a=r.points[k-1],c=r.points[k],len=Math.hypot(c.x-a.x,c.z-a.z);
   if(len<12)continue;
   const tx=(c.x-a.x)/len,tz=(c.z-a.z)/len;
   for(let t=6;t<len-4;t+=30){
    const x=a.x+tx*t+tz*(r.width/2+.85),z=a.z+tz*t-tx*(r.width/2+.85);
    if(cityStand(x,z)&&!urbanPlazas.some(pl=>inPlaza(x,z,pl))){
     if(t===6 && i%3===0 && cityStand(x+tz*1.1,z-tx*1.1))
      bench(b,x+tz*1.1,z-tx*1.1);
    }
   }
  }
 }
}
function paintedStatue(b,x,z,type,height,width,axis='z'){
 const col=type%3,row=Math.floor(type/3);
 const uv=[(col+.008)/3,(row+.008)/2,(col+.992)/3,(row+.992)/2];
 const y=.04;
 if(axis==='x')b.picture([x,y+height,z-width/2],[x,y+height,z+width/2],
  [x,y,z+width/2],[x,y,z-width/2],uv,39);
 else b.picture([x-width/2,y+height,z],[x+width/2,y+height,z],
  [x+width/2,y,z],[x-width/2,y,z],uv,39);
}
function signoriaScene(b){
 const q=signoriaPalace;
 // Loggia on the southern edge, open beneath three vaulted bays.
 const x=q.x+8,z=q.z-24,front=x-3.1,back=x+3.1,span=4.5;
 b.box(x,.13,z,7,.26,15,stone,3);
 b.box(x,.30,z,6.6,.18,14.4,stone,3);
 for(let i=0;i<4;i++){
  const zz=z-3*span/2+i*span;
  for(const xx of [front,back]){
   b.box(xx,.57,zz,.92,.5,.92,stone,3);
   b.box(xx,2.1,zz,.64,2.8,.64,stone,3);
   b.box(xx,3.55,zz,.9,.28,.9,stone,3);
  }
 }
 for(let i=0;i<3;i++){
  const lo=z-3*span/2+i*span+.32,hi=lo+span-.64;
  for(let j=0;j<16;j++){
   const t=j*Math.PI/16,u=(j+1)*Math.PI/16;
   const z0=lo+(hi-lo)*(1-Math.cos(t))/2,z1=lo+(hi-lo)*(1-Math.cos(u))/2;
   const y0=3.55+1.65*Math.sin(t),y1=3.55+1.65*Math.sin(u);
   for(const xx of [front,back])
    b.quad([xx,y0,z0],[xx,y1,z1],[xx,5.7,z1],[xx,5.7,z0],stone,3);
   b.quad([front,y0,z0],[back,y0,z0],[back,y1,z1],[front,y1,z1],stone,3);
  }
 }
 b.picture([back+.5,5.7,z+7.2],[back+.5,5.7,z-7.2],[back+.5,0,z-7.2],[back+.5,0,z+7.2],face(2),70+hero['Loggia della Signoria']);
 b.box(x,5.78,z,7.3,.35,15.2,stone,3);
 b.box(x,6.04,z,7.5,.18,15.4,trim);
 // Ground contact shadows remain fixed while the painted views turn with the observer.
 for(const p of signoriaStatues){
  const dims=[[3.2,3.2],[5.3,5.3],[6.8,7.0],[3.6,3.6],[4.4,3.6],[2.5,2.5]][p.type];
  b.oval(p.x,.07,p.z,p.r*1.15,.004,p.r*1.15,[0,0,0],97);
 }
}
// Open Renaissance market with stone piers and a bronze boar fountain.
function marketLoggia(b,p){
 const {x,z,w,d}=p,top=7,a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2;
 b.box(x,.07,z,w+1,.14,d+1,stone,3);
 b.box(x,.21,z,w+.5,.14,d+.5,stone,3);
 // Disegno 123: gli archi sono trasparenti, si passa e si vede attraverso.
 painted(b,3,0,[a,f],[c,f],top,0,1,.18);painted(b,3,1,[c,f],[c,g],top,0,1,.18);
 painted(b,3,2,[c,g],[a,g],top,0,1,.18);painted(b,3,3,[a,g],[a,f],top,0,1,.18);
 b.box(x,top+.12,z,w+.45,.32,d+.45,stone,3);
 roof(b,x,top+.3,z,w+.7,d+.7,2.2);
 // Stalls leave a central passage open.
 for(const side of [-1,1])for(const dx of [-w*.28,w*.28]){
  const xx=x+dx,zz=z+side*d*.24,n=(side>0?2:0)+(dx>0?1:0);
  for(const v of [-.02,.02])b.picture([xx-1,2.1,zz+v],[xx+1,2.1,zz+v],[xx+1,.02,zz+v],[xx-1,.02,zz+v],vitaUV(n*384,0,384,400),91);
 }
}
// The unfinished stone front and the open-air leather market face the square.
function sanLorenzo(b,p){
 const {x,z,w,d}=p,f=z-d/2,h=12.4,stoneRaw=[.48,.40,.30];
 b.box(x,.13,z,w+1,.26,d+1,stone,3);
 b.box(x,h/2,z,w,h,d,stoneRaw,3);
 roof(b,x,h,z,w+.45,d+.45,3.8);
 // Raised central nave, with lower lateral aisles.
 b.box(x,h+.9,z,w*.45,2,d,stoneRaw,3);
 roof(b,x,h+1.9,z,w*.46,d+.5,2.1);
 const front=f-.04;
 b.quad([x-w*.23,h,front],[x,h+5.9,front],[x+w*.23,h,front],[x+w*.23,h,front],stoneRaw,3);
 for(let i=0;i<4;i++)b.box(x,.045+i*.055,f-1.6+i*.3,w*.83,.09,3.2-i*.6,stone,3);
 function portal(xx,yy,zz,r,height){
  b.quad([xx-r,yy,zz],[xx+r,yy,zz],[xx+r,yy+height,zz],[xx-r,yy+height,zz],[.22,.17,.12],16);
  for(const side of [-1,1])b.box(xx+side*(r+.18),yy+height/2,zz-.05,.34,height,.25,stone,3);
  for(let j=0;j<16;j++){
   const a=j*Math.PI/16,c=(j+1)*Math.PI/16;
   const q=(t,rr)=>[xx+Math.cos(t)*rr,yy+height+Math.sin(t)*rr,zz-.06];
   b.quad(q(a,r),q(c,r),q(c,r+.34),q(a,r+.34),stone,3);
  }
  b.box(xx,yy+height*.48,zz-.07,.055,height*.95,.08,trim);
 }
 portal(x,.28,front-.08,1.35,3.1);
 for(const side of [-1,1])portal(x+side*w*.32,.28,front-.08,.80,2.35);
 // Windows along the flanks are set into the rough masonry.
 for(const side of [-1,1])for(let zz=f+3;zz<z+d/2-2;zz+=5.2){
  const xx=x+side*(w/2+.025);
  b.quad([xx,5.4,zz-.55],[xx,5.4,zz+.55],[xx,9.3,zz+.55],[xx,9.3,zz-.55],[.23,.23,.19],14);
  b.box(xx,5.35,zz,.28,.18,1.45,stone,3);
 }
}
function sanLorenzoMarket(b,p){
 const f=p.z-p.d/2;
 // Monument set to the right of the entrance.
 for(let i=0;i<5;i++){
  const xx=p.x-p.w*.40+i*2.7,zz=f-8.5;
  if(!cityStand(xx,zz))continue;
  // Banchi disegnati (64), gli stessi del resto del mercato: niente pali e teli a codice.
  const n=i%8;
  for(const v of [-.02,.02])b.picture([xx-1.2,2.55,zz+v],[xx+1.2,2.55,zz+v],[xx+1.2,.05,zz+v],[xx-1.2,.05,zz+v],vitaUV((n%4)*384,Math.floor(n/4)*400,384,400),91);
 }
}
function fixedCityArt(b){

}
function squareDetails(b){
 signoriaScene(b);
 for(const p of cityPlaces){
  if(p.name==='Santissima Annunziata'){
   for(const dx of [-8,8]){
    b.oval(p.x+dx,.18,p.z,1.8,.18,1.8,stone,3);
    b.oval(p.x+dx,.39,p.z,1.5,.06,1.5,[.24,.39,.42],5);
   }
  }else if(p.name==='Piazza della Repubblica'){
   // The Arcone belongs to a continuous frontage at the eastern end.
   const x=p.x,z=p.z+p.d/2+2.8,w=p.w+8,opening=7,depth=4,top=12;
   for(const side of [-1,1]){
    const wing=(w-opening)/2,xx=x+side*(opening/2+wing/2);
    facadeBox(b,xx,z,wing,top,depth,0,0,'palace');
    roof(b,xx,top+.15,z,wing+.4,depth+.4,1.1);
    b.box(xx,.22,z,wing+.15,.44,depth+.15,stone,3);
   }
   // L'arcone disegnato (49) sulle due facce, con l'apertura larga quanto il passaggio.
   const half=8,high=14.4;
   for(const s of [-1,1]){
    const zz=z+s*(depth/2+.12);
    b.picture([x+s*-half,high,zz],[x+s*half,high,zz],[x+s*half,0,zz],[x+s*-half,0,zz],vitaUV(0,3144,1024,920),91);
   }
  }else if(p.name==='San Lorenzo'){
   sanLorenzoMarket(b,p);
  }else if(p.name==='Santa Croce'){
  }
 }
}
// Cutout artwork is attached to the street-facing elevation, in world space.
function urbanCutout(b,x,y,z,w,h,index,axis,sign=1){
 // 1-8 sono oggetti da terra: niente margine sotto il disegno, niente rialzo.
 if(index>=1&&index<=8&&y<.3&&!postoLibero(x,z,Math.min(1.2,w/2)))return;
 if(index>=1&&index<=8&&y<.3){y=quota(x,z);posa(b,x,y,z,axis==='x'?0:1,axis==='x'?1:0,index===4?.9:w*.8);}
 const uv=cell(index,4,3);
 const pt=(u,v)=>axis==='x'?[x,y+v,z+u*sign]:[x+u*sign,y+v,z];
 b.picture(pt(-w/2,h),pt(w/2,h),pt(w/2,0),pt(-w/2,0),uv,45);
 // i vasi sono tondi: un secondo piano di traverso, perché di lato non diventino una riga
 if((index===1||index===3)&&h<2){const q=(u,v)=>axis==='x'?[x+u,y+v,z]:[x,y+v,z+u];b.picture(q(-w/2,h),q(w/2,h),q(w/2,0),q(-w/2,0),uv,45);}
}
function streetFurnishings(b){
 // Niente oggetti davanti ai monumenti.
 const keep=cityPlaces.concat(cityExtras).flatMap(q=>q.name==='Loggia del Mercato Nuovo'?[[q.x+q.w/2+1.2,q.z]]:
  ['Colonna della Giustizia','Santissima Annunziata','Piazza della Repubblica','Rogo di Savonarola'].includes(q.name)?[[q.x,q.z]]:
  q.name==='Santa Croce'?[[q.x-q.w/2-2,q.z]]:q.name==='San Lorenzo'?[[q.x+q.w*.42,q.z-q.d/2-4.1]]:[]);
 const kinds=[[10,1.7,1.5],[11,2.4,2.8],[6,.95,1.9],[10,1.7,1.5],[15,1.8,.75],[7,1.7,1.15],
  [100,2,2],[111,2.8,2.8],[109,1.3,1.3],[115,3.8,3.8],[10,1.7,1.5],[102,1.4,1.4],[6,.95,1.9],
  [108,1.3,1.3],[110,2.5,2.5]];
 let n=0;
 for(const pl of openPlazas){
  const cx=pl.points.reduce((v,q)=>v+q[0],0)/pl.points.length,cz=pl.points.reduce((v,q)=>v+q[1],0)/pl.points.length;
  for(let j=0;j<pl.points.length;j++){
   const [ax,az]=pl.points[j],[bx,bz]=pl.points[(j+1)%pl.points.length],len=Math.hypot(bx-ax,bz-az);
   for(let t=5;t<len-4;t+=9){
    const x=ax+(bx-ax)*t/len,z=az+(bz-az)*t/len,dl=Math.hypot(cx-x,cz-z)||1;
    const px=x+(cx-x)/dl*2.2,pz=z+(cz-z)/dl*2.2;
    if(!cityStand(px,pz)||busStops().some(q=>Math.hypot(q.x-px,q.z-pz)<4)||[...crowds,...booths].some(q=>Math.hypot(q.x-px,q.z-pz)<4)||keep.some(([x,z])=>Math.hypot(x-px,z-pz)<8))continue;
    const [i,w,h]=kinds[n++%kinds.length];
    deco(b,i,px,pz,(bx-ax)/len,(bz-az)/len,w,h);
   }
  }
 }
 for(const [i,p] of cityBlocks.entries()){
  let best=null,dist=Infinity;
  for(const r of cityStreets)for(let k=1;k<r.points.length;k++){
   const a=r.points[k-1],c=r.points[k],dx=c.x-a.x,dz=c.z-a.z;
   const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
   const x=a.x+dx*t,z=a.z+dz*t,d=Math.hypot(x-p.x,z-p.z);
   if(d<dist){dist=d;best={x,z};}
  }
  if(!best||dist>22)continue;
  const dx=best.x-p.x,dz=best.z-p.z,axis=Math.abs(dx)/p.w>Math.abs(dz)/p.d?'x':'z';
  const sign=(axis==='x'?dx:dz)>0?1:-1;
  const x=p.x+(axis==='x'?sign*(p.w/2+.055):0);
  const z=p.z+(axis==='z'?sign*(p.d/2+.055):0);
  if(i%3!==0){
   urbanCutout(b,x,0,z,2.1,3.2,11,axis,sign);
   const shift=2.2,xx=x+(axis==='z'?shift:0),zz=z+(axis==='x'?shift:0);
   urbanCutout(b,xx,3.25,zz,.95,1.15,0,axis,sign);
   if(i%2===0)urbanCutout(b,x,5.1,z,1.7,.75,10,axis,sign);
   // Place furniture just outside the frontage, clear of the main walking line.
   const fx=x+(axis==='x'?sign*.65:2.6),fz=z+(axis==='z'?sign*.65:2.6);
   if(!cityBlocks.some(q=>q!==p&&near(fx,fz,q,.7))&&!cityPlaces.some(q=>near(fx,fz,q,1))){
    urbanCutout(b,fx,.15,fz,1.3,1.25,i%2?1:3,axis,sign);
   }
  }
  if(i%5===0){
   const fx=x+(axis==='x'?sign*.55:2.7),fz=z+(axis==='z'?sign*.55:2.7);
   urbanCutout(b,fx,.14,fz,2.1,1.55,2,axis,sign);
  }
 }
 for(const p of cityPlaces.filter(p=>p.kind==='square')){
  if(p.name==='Piazzetta del Giglio')continue;
  for(const side of [-1,1])for(let i=-1;i<=1;i++){
   const x=p.x+side*(p.w/2-1.6),z=p.z+i*p.d*.23;
   if(!cityStand(x,z))continue;
   urbanCutout(b,x,.12,z,1.2,1.4,1,'x',side);
  }
 }
}
// Local palettes distinguish the centre, the station, the river and Oltrarno.
function districtIndex(x,z){
 if(x>485)return 2;
 if(z<235)return 1;
 if(z>520)return 3;
 return 0;
}
function stationFront(b,x,zc,side,n){
 const m=new Mesh();shopDetails(m,{x:0,z:200,w:4.9,seed:0,n},0);
 for(let i=0;i<m.v.length;i+=10){
  const v=m.v;b.v.push(x+side*v[i+2],v[i+1],zc+side*v[i],side*v[i+5],v[i+4],side*v[i+3],v[i+6],v[i+7],v[i+8],v[i+9]);
 }
}
function shopDetails(b,q,zz){
  const colors=[[.22,.31,.24],[.42,.19,.15],[.29,.24,.17],[.24,.29,.34],[.39,.27,.15],[.31,.19,.19]];
 const district=districtIndex(q.x||0,q.z||0);
 const orders=[[0,1,2,3,4,5],[2,1,4,2,1,0],[4,5,0,3,5,1],[5,4,1,3,0,5]];
 const n=q.n??orders[district][Math.abs(q.seed)%6],col=colors[n];
 const w=Math.min(q.w*.88,5.6),top=2.95;
 b.box(0,1.51,zz,w,2.96,.14,col,16);
 b.box(0,1.28,zz+.09,w-.24,2.10,.08,[.21,.17,.12],16);
 // A painted display, with a timber door beside it.
 const display=w*.58,mid=-w*.17;
 // Ogni negozio con la sua vetrina: libri, pelle e verdura dai banchi disegnati; edicola e caffè dalle vetrine.
 const glass=[[mid-display/2,2.12,zz+.15],[mid+display/2,2.12,zz+.15],[mid+display/2,.42,zz+.15],[mid-display/2,.42,zz+.15]];
 const goods=[[815,108,290,175],null,null,[420,100,308,186],[40,105,305,185],null][n];
 if(goods)b.picture(...glass,vitaUV(...goods),91);
 else{const atlas=n===2?0:1;b.picture(...glass,[atlas/3+.04,.43,(atlas+1)/3-.04,.79],38);}
 const door=w*.32;
 b.box(door,1.25,zz+.14,w*.23,2.03,.10,col,16);
 b.box(door,1.59,zz+.20,w*.17,1.08,.055,[.27,.34,.32],5);
 b.box(door-w*.075,1.15,zz+.25,.055,.12,.07,gold);
 b.box(0,2.54,zz+.16,w,.63,.18,col,16);
 // Tavola dipinta (vedi scripts/facciate.py), sporgente quanto basta dalla fascia del colore del negozio.
 const half=Math.min(2.56,w-.2)/2,u0=(2048+(n%2)*512+1)/4096,v0=(1712+Math.floor(n/2)*112+1)/2048;
 b.picture([-half,2.82,zz+.26],[half,2.82,zz+.26],[half,2.26,zz+.26],[-half,2.26,zz+.26],[u0,v0,u0+510/4096,v0+110/2048],95);
 if(n===1||n===4||n===5){
  const top=3.45; // la tenda sta sopra l'insegna
  for(let i=0;i<12;i++){
   const l=-w/2+i*w/12,r=l+w/12,c=i%2?col:[.73,.62,.43];
   b.quad([l,top,zz+.10],[r,top,zz+.10],[r,top-.38,zz+1.0],[l,top-.38,zz+1.0],c,16);
   b.quad([l,top-.38,zz+1.0],[r,top-.38,zz+1.0],[r,top-.57,zz+1.0],[l,top-.57,zz+1.0],c,16);
  }
 }
}
// Palazzi disegnati interi: portici (48) attorno a piazza della Repubblica, bugnato (50) in Via Cavour.
function paintedPalace(m,q,kind){
 const w=q.w/2,d=q.d/2+.035,h=q.h;
 const sides=[[[-w,d],[w,d]],[[w,d],[w,-d]],[[w,-d],[-w,-d]],[[-w,-d],[-w,d]]];
 sides.forEach(([a,c],i)=>{
  const uv=kind==='portici'?face(i===0?[0,1,3][q.seed%3]:2):vitaUV(i===0&&q.seed%4===0?1024:1536,3144,512,512);
  m.picture([a[0],h,a[1]],[c[0],h,c[1]],[c[0],0,c[1]],[a[0],0,a[1]],uv,kind==='portici'?heroMat(15):91);
 });
}
function palaceKind(q){
 if(q.back)return null;
 const sq=cityPlaces.find(p=>p.name==='Piazza della Repubblica');
 if(Math.abs(q.x-sq.x)<sq.w/2+10&&Math.abs(q.z-sq.z)<sq.d/2+10)return 'portici';
 const road=openStreets.find(r=>r.name==='Via Cavour');
 return road&&q.seed%2===0&&lineDist(q.x,q.z,road.points)<18?'cavour':null;
}
function continuousFronts(b){
 for(const q of streetFronts){
  const m=new Mesh();
  const palace=palaceKind(q);
  if(palace){
   paintedPalace(m,q,palace);
   houseRoof(m,0,q.h+.14,0,q.w+.34,q.d+.45,.85);
   placeFront(b,m,q);
   continue;
  }
  facadeBox(m,0,0,q.w,q.h,q.d,1+districtIndex(q.x,q.z)+(q.seed%3)*4,0,'house');
  houseRoof(m,0,q.h+.14,0,q.w+.34,q.d+.45,.85);
  m.box(q.w*.27,q.h+1.35,0,.53,1.5,.53,stone,3);
  // A shop opening and stone threshold face the street.
  const zz=q.d/2+.035;
  const shop=!q.back&&(q.seed%3===0||q.seed%5===0);
  const painted=!shop&&q.seed%3===1;
  if(shop)shopDetails(m,q,zz);
  else if(painted){
   const w=q.w/2,mat=heroMat(hero[houses[Math.floor(q.seed/3)%houses.length]]);
   m.picture([-w,q.h,zz],[w,q.h,zz],[w,0,zz],[-w,0,zz],[.002,.002,.498,.498],mat);
  }else{
   urbanCutout(m,0,0,zz+.08,2.1,3.1,11,'z',1); // portone disegnato con la mostra in pietra
  }
  m.box(0,.12,zz,q.w*.9,.20,.38,stone,3);
  // Biciclette, motorini e cestini appoggiati ai muri.
  if(!shop&&q.seed%9===5)deco(m,7,q.w*.22,zz+.28,1,0,1.7,1.15);
  if(!shop&&q.seed%13===6)deco(m,8,-q.w*.2,zz+.34,1,0,1.55,1.15);
  if(q.seed%8===3)deco(m,9,q.w*.44,zz+.30,1,0,.55,.95);
  // Botteghe e cortili lasciano roba in strada: cassette, botti, sacchi, scale, vasi.
  if(!shop&&q.seed%5===1){
   const [i,s]=[[102,1.4],[103,1.1],[104,1.2],[105,2.1],[109,1.3],[101,1.5]][Math.floor(q.seed/5)%6];
   deco(m,i,-q.w*.34,zz+.55,1,0,s,s);
  }
  if(q.seed%61===4)deco(m,113,q.w*.30,zz+.10,1,0,.75,.75,.95);
  // Tabernacoli e buchette del vino sui muri di casa.
  if(!shop&&q.seed%10===2)deco(m,200,q.w*.33,zz+.07,1,0,1,1.7,1.55);
  if(!shop&&q.seed%10===7)deco(m,201,-q.w*.34,zz+.07,1,0,1,.85,.85);
  // Vita alle finestre: lanterne, panni stesi e qualche bandiera.
  if(q.seed%2===0){
   const x=-q.w*.42;
   m.picture([x-.24,3.7,zz+.2],[x+.24,3.7,zz+.2],[x+.24,2.7,zz+.2],[x-.24,2.7,zz+.2],vitaUV(3584,1536,128,256),91);
  }
  // Panni stesi sotto le finestre e, di rado, uno stendardo di quartiere.
  if(q.seed%7===2&&q.h>7){
   const half=Math.min(q.w*.38,1.9),n=q.seed%4;
   m.picture([-half,5.35,zz+.34],[half,5.35,zz+.34],[half,5.35-half,zz+.34],[-half,5.35-half,zz+.34],vitaUV(3584+(n%2)*256,1792+Math.floor(n/2)*128,256,128),91);
  }else if(q.seed%11===4&&q.h>7){
   const x=q.w*.30,n=Math.floor(q.seed/11)%4;
   m.picture([x-.45,5.2,zz+.32],[x+.45,5.2,zz+.32],[x+.45,3.4,zz+.32],[x-.45,3.4,zz+.32],vitaUV(3840+(n%2)*128,1024+Math.floor(n/2)*256,128,256),91);
  }
  placeFront(b,m,q);
 }
}
function placeFront(b,m,q){
 for(let i=0;i<m.v.length;i+=10){
  const x=m.v[i],z=m.v[i+2],nx=m.v[i+3],nz=m.v[i+5];
  b.v.push(q.x+q.ux*x+q.uz*z,m.v[i+1],q.z+q.uz*x-q.ux*z,
   q.ux*nx+q.uz*nz,m.v[i+4],q.uz*nx-q.ux*nz,...m.v.slice(i+6,i+10));
 }
}
function buildCity(b,only=null){
 if(!only){
  posti.length=0;
  for(const q of marketStalls)posti.push({x:q.x,z:q.z,half:1.3});
  for(const q of crowds)posti.push({x:q.x,z:q.z,half:2.4});
  for(const q of booths)posti.push({x:q.x,z:q.z,half:1.6});
  cityBoundaries(b);citySigns(b);squareDetails(b);streetFurnishings(b);fixedCityArt(b);continuousFronts(b);marketScene(b);riverLife(b);
  for(const q of shopEntrances){
   const n={'Libreria':0,'Caffè':1,'Bottega del cuoio':3,'Antiquario':4}[q.name];
   if(q.axis==='x')stationFront(b,q.x-q.sign*.74,q.z,q.sign,n);
   else{
    const m=new Mesh();shopDetails(m,{x:0,z:200,w:4.9,seed:0,n},0);
    for(let i=0;i<m.v.length;i+=10){
     const v=m.v,s=q.sign;b.v.push(q.x+s*v[i],v[i+1],q.z-s*.74+s*v[i+2],s*v[i+3],v[i+4],s*v[i+5],v[i+6],v[i+7],v[i+8],v[i+9]);
    }
   }
  }
 }
 // The river is below the embankments. Split the ground at both banks.
 const waterY=-3.1,groundY=-.08,half=river.width/2;
 const rp=river.points;
 function strip(a,c,l,r,y,col,mat){
  b.quad([a.x+l,y,a.z],[a.x+r,y,a.z],[c.x+r,y,c.z],[c.x+l,y,c.z],col,mat);
 }
 for(let i=1;i<rp.length;i++){
  const a=rp[i-1],c=rp[i];
  // Fixed outer edges avoid seams at the ends of the segments.
  b.quad([-160,groundY,a.z],[a.x-half,groundY,a.z],[c.x-half,groundY,c.z],[-160,groundY,c.z],[.43,.40,.34],58);
  b.quad([a.x+half,groundY,a.z],[1100,groundY,a.z],[1100,groundY,c.z],[c.x+half,groundY,c.z],[.43,.40,.34],58);
  strip(a,c,-half,half,waterY,[.20,.34,.37],5);
  for(const side of [-1,1]){
   const ax=a.x+side*half,cx=c.x+side*half;
   b.quad([ax,waterY,a.z],[cx,waterY,c.z],[cx,groundY,c.z],[ax,groundY,a.z],stone,3);
  }
 }
 // Clip shared planar surfaces before drawing. Pavements stop at junctions
 // and each carriageway occupies its footprint only once.
 const area=p=>p.reduce((v,a,i)=>{const c=p[(i+1)%p.length];return v+a[0]*c[1]-c[0]*a[1]},0);
 const ccw=p=>area(p)<0?p.slice().reverse():p;
 function split(poly,a,c,inside){
  const side=q=>(c[0]-a[0])*(q[1]-a[1])-(c[1]-a[1])*(q[0]-a[0]);
  const out=[];
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q);
   const pin=inside?u>=-1e-7:u<=1e-7,qin=inside?v>=-1e-7:v<=1e-7;
   if(pin)out.push(p);
   if(pin!==qin&&Math.abs(u-v)>1e-9){const t=u/(u-v);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
  }
  return out.length>=3&&Math.abs(area(out))>1e-5?out:[];
 }
 function subtract(poly,clip){
  let rest=poly,parts=[];
  for(let i=0;i<clip.length&&rest.length;i++){
   const a=clip[i],c=clip[(i+1)%clip.length],outside=split(rest,a,c,false);
   if(outside.length)parts.push(outside);
   rest=split(rest,a,c,true);
  }
  return parts;
 }
 const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[1]))];
 const overlap=(a,c)=>a[0]<c[1]&&a[1]>c[0]&&a[2]<c[3]&&a[3]>c[2];
 function rectangle(a,c,half,extra=0){
  const dx=c.x-a.x,dz=c.z-a.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,nx=-uz*half,nz=ux*half;
  return ccw([[a.x-ux*extra+nx,a.z-uz*extra+nz],[c.x+ux*extra+nx,c.z+uz*extra+nz],
   [c.x+ux*extra-nx,c.z+uz*extra-nz],[a.x-ux*extra-nx,a.z-uz*extra-nz]]);
 }
 const roads=[];
 for(const r of cityStreets)for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],c=r.points[i],poly=rectangle(a,c,r.width/2,.35);
  roads.push({r,a,c,poly,box:bounds(poly),wide:rectangle(a,c,r.width/2+6.2,.35)});
 }
 const plazas=urbanPlazas.map(p=>({poly:ccw(p.points),box:bounds(p.points)}));
 function drawCut(poly,cut,y,col,mat){
  let pieces=[poly];
  for(const item of cut){
   pieces=pieces.flatMap(p=>overlap(bounds(p),item.box)?subtract(p,item.poly):[p]);
   if(!pieces.length)break;
  }
  for(const p of pieces)for(let i=1;i<p.length-1;i++){
   const v=k=>[p[k][0],y,p[k][1]];
   b.quad(v(0),v(i),v(i+1),v(i+1),col,mat);
  }
 }
 // The Arno is handled by the river banks and the dedicated bridge.
 const validRoads=roads.filter(q=>lineDist((q.a.x+q.c.x)/2,(q.a.z+q.c.z)/2,river.points)>=half+1&&!q.r.name.startsWith('Ponte '));
 const walkCuts=[...plazas,...validRoads.map(q=>({poly:q.poly,box:q.box}))];
 const asphalt=[.17,.18,.19],pavement=[.66,.65,.61],pedestrian=[.66,.50,.34];
 const carriage=validRoads.filter(q=>roadMode(q.r)==='traffic');
 const walking=validRoads.filter(q=>roadMode(q.r)!=='traffic');
 // Prima le carreggiate: le piazze e le zone pedonali si fermano al loro bordo.
 const done=[];
 for(const q of carriage){drawCut(q.poly,done,.065,asphalt,44);done.push({poly:q.poly,box:q.box});}
 // Nelle curve i due tratti lasciano uno spigolo: un disco d'asfalto lo arrotonda.
 for(const r of cityStreets.filter(r=>!r.closed&&roadMode(r)==='traffic'))for(const c of r.points){
  if(lineDist(c.x,c.z,river.points)<r.width/2+1)continue;
  const poly=ccw(Array.from({length:12},(_,i)=>[c.x+Math.sin(i*Math.PI/6)*r.width/2,c.z+Math.cos(i*Math.PI/6)*r.width/2])),box=bounds(poly);
  drawCut(poly,done,.065,asphalt,44);done.push({poly,box});
 }
 const asphaltCuts=[...done];
 for(const pl of plazas){drawCut(pl.poly,done,.066,pedestrian,43.3);done.push(pl);}
 for(const q of walking){drawCut(q.poly,done,.066,pedestrian,43.3);done.push({poly:q.poly,box:q.box});}
 // Marciapiedi grigi ai lati delle carreggiate, chiari e rialzati.
 const priorWalk=[];
 for(const q of carriage){
  drawCut(q.wide,[...done,...priorWalk],.14,pavement,43.1);
  priorWalk.push({poly:q.wide,box:bounds(q.wide)});
 }
 for(const q of walking){
  drawCut(q.wide,[...done,...priorWalk],.064,pedestrian,43.3);
  priorWalk.push({poly:q.wide,box:bounds(q.wide)});
 }
 const onAsphalt=(x,z,self)=>carriage.some(q=>q.r!==self&&lineDist(x,z,q.r.points)<q.r.width/2+.15);
 const percorso=new Map();
 for(const q of carriage){
  const dx=q.c.x-q.a.x,dz=q.c.z-q.a.z,len=Math.hypot(dx,dz);if(len<.05)continue;
  const tx=dx/len,tz=dz/len,nx=tz,nz=-tx,half=q.r.width/2;
  const at=(t,v,y)=>[q.a.x+tx*t+nx*v,y,q.a.z+tz*t+nz*v];
  const strip=(t0,t1,v0,v1,y,col,mat)=>b.quad(at(t0,v0,y),at(t1,v0,y),at(t1,v1,y),at(t0,v1,y),col,mat);
  for(let t=0;t<len-.05;t+=1){
   const u=Math.min(len,t+1);
   for(const side of [-1,1]){
    const p=at((t+u)/2,side*(half+.14),0);
    if(onAsphalt(p[0],p[2],q.r))continue;
    strip(t,u,side*half,side*(half+.28),.17,[.83,.81,.74],62);
    b.quad(at(t,side*half,.065),at(u,side*half,.065),at(u,side*half,.17),at(t,side*half,.17),[.45,.43,.39],62);
   }
  }
  // Mezzeria tratteggiata, interrotta agli incroci e sulle strisce.
  const done=percorso.get(q.r)||0;percorso.set(q.r,done+len);
  for(let k=Math.floor((done-1)/3.6);1+k*3.6<done+len;k++){
   const da=Math.max(0,1+k*3.6-done),a1=Math.min(len,1+k*3.6+1.6-done);if(a1-da<.05)continue;
   const p=at((da+a1)/2,0,0);
   if(onAsphalt(p[0],p[2],q.r)||urbanLayout.crossings.some(c=>Math.hypot(c.x-p[0],c.z-p[2])<3))continue;
   strip(da,a1,-.07,.07,.072,[.86,.84,.74],63);
  }
 }
 for(const c of urbanLayout.crossings){
  const nx=c.tz,nz=-c.tx,at=(u,v)=>[c.x+c.tx*u+nx*v,.078,c.z+c.tz*u+nz*v];
  const n=Math.floor((c.width-.3)/.95),start=-(n-1)*.95/2;
  for(let i=0;i<n;i++){const v=start+i*.95;b.quad(at(-1.2,v-.27),at(1.2,v-.27),at(1.2,v+.27),at(-1.2,v+.27),[.93,.92,.86],63);}
 }
 // Ingressi pedonali: paletti e cartello blu, le auto non entrano.
 for(const m of urbanLayout.mouths){
  // niente paletti e cartelli davanti alle statue
  if(signoriaStatues.some(s=>Math.hypot(s.x-m.x,s.z-m.z)<m.width/2+7))continue;
  const nx=m.tz,nz=-m.tx,half=m.width/2;
  for(let v=-half+.25;v<=half;v+=(m.width-.5)/3){
   const x=m.x+nx*v,z=m.z+nz*v;
   deco(b,5,x,z,nx,nz,.30,1.0,0);
  }
  const x=m.x+nx*(half+.6),z=m.z+nz*(half+.6);
  b.box(x,.6,z,.07,1.2,.07,metal);flatSign(b,x,z,m.tx,m.tz,1.15,2.35,roadUV(0,0),roadUV(0,0));
 }
 // Santa Trinita lies downstream of Ponte Vecchio. Its open parapets
 // and three flattened arches leave the view across the Arno unobstructed.
 {
  const {x,z,w,d}=santaBridge,ash=[.49,.47,.40];
  b.box(x,-.12,z,w+2,.36,d,ash,3);
  const spans=[-w/2,-w/6,w/6,w/2];
  for(const t of spans)b.box(x+t,-1.85,z,1.8,3.5,d,ash,3);
  for(let k=0;k<3;k++){
   const l=x+spans[k]+.9,r=x+spans[k+1]-.9;
   for(let j=0;j<20;j++){
    const a=j*Math.PI/20,c=(j+1)*Math.PI/20;
    const x0=l+(r-l)*(1-Math.cos(a))/2,x1=l+(r-l)*(1-Math.cos(c))/2;
    const y0=-3.1+2.55*Math.sin(a),y1=-3.1+2.55*Math.sin(c);
    for(const zz of [z-d/2,z+d/2])
     b.quad([x0,y0,zz],[x1,y1,zz],[x1,-.28,zz],[x0,-.28,zz],ash,3);
    b.quad([x0,y0,z-d/2],[x1,y1,z-d/2],[x1,y1,z+d/2],[x0,y0,z+d/2],ash,3);
   }
  }
  for(const side of [-1,1]){
   b.box(x,.43,z+side*(d/2-.16),w,.86,.32,ash,3);
   b.box(x,.88,z+side*(d/2-.16),w,.14,.44,stone,3);
   for(const end of [-1,1]){
    const xx=x+end*(w/2-1),zz=z+side*(d/2-.2);
    b.box(xx,.55,zz,1.15,1.1,1.15,ash,3);
    b.box(xx,1.13,zz,1.3,.16,1.3,stone,3);
    b.oval(xx,1.72,zz,.28,.53,.27,stone,3);
   }
  }
 }
 // The bridge is a single continuous masonry structure across the Arno.
 const bw=bridge.w,bd=bridge.d;
 b.box(bridge.x,-.12,bridge.z,bw+4,.4,bd,stone,3);
 const spans=[-bw/2,-bw/6,bw/6,bw/2];
 for(const dx of spans)b.box(bridge.x+dx,-1.85,bridge.z,1.8,3.5,bd,stone,3);
 for(let k=0;k<3;k++){
  const left=bridge.x+spans[k]+.9,right=bridge.x+spans[k+1]-.9;
  for(let j=0;j<20;j++){
   const t=j*Math.PI/20,u=(j+1)*Math.PI/20;
   const x0=left+(right-left)*(1-Math.cos(t))/2,x1=left+(right-left)*(1-Math.cos(u))/2;
   const y0=-3.1+2.55*Math.sin(t),y1=-3.1+2.55*Math.sin(u);
   for(const z of [bridge.z-bd/2,bridge.z+bd/2])
    b.quad([x0,y0,z],[x1,y1,z],[x1,-.28,z],[x0,-.28,z],stone,3);
   b.quad([x0,y0,bridge.z-bd/2],[x1,y1,bridge.z-bd/2],[x1,y1,bridge.z+bd/2],[x0,y0,bridge.z+bd/2],stone,3);
  }
 }
 // Joined goldsmiths' shops flank the pedestrian passage. Their overhangs
 // project over the river, and the Vasari corridor runs along one side only.
 const ochres=[[.67,.43,.20],[.77,.57,.29],[.61,.39,.19],[.73,.51,.25]];
 for(const side of [-1,1]){
  const z=bridge.z+side*(bd/2-1.0);
  for(const sign of [-1,1]){
   let edge=6.4,idx=0;
   while(edge<bw/2-.2){
    const w=Math.min([4.3,3.5,4.8,3.9][idx%4],bw/2-edge);
    const x=bridge.x+sign*(edge+w/2),h=[5.6,6.6,6,6.3][idx%4];
    b.box(x,-.38,z,w,.45,3.5,stone,3);
    heroBox(b,x,z,w,h,3.3,hero[(idx+(side>0?1:0))%2?'Bottega A':'Bottega B'],0,side<0);
    // facciate a due piani (disegno 141) sul passaggio e sul fiume
    const front=vitaUV(2048+((idx+(sign>0?1:0)+(side>0?2:0))%4)*512+2,3586,508,508);
    for(const face of [-1,1]){
     const fz=z+face*1.68,l=x+face*w/2,r=x-face*w/2;
     b.picture([l,h,fz],[r,h,fz],[r,0,fz],[l,0,fz],front,91);
    }
    roof(b,x,h+.04,z,w+.14,3.6,.65);
    for(const dx of [-.32,.32])
     b.box(x+dx*w,-.85,z+side*.9,.18,1.3,1.3,[.30,.23,.16],16);
    edge+=w;idx++;
   }
  }
  b.box(bridge.x,.42,bridge.z+side*(bd/2+.5),bw,.84,.38,stone,3);
 }
 const cz=bridge.z+bd/2-1;
 // Open central viewing arches below the elevated corridor.
 for(let i=0;i<4;i++){
  const x=bridge.x-6.4+i*(12.8/3);
  b.box(x,3.2,cz,.55,6.4,2.7,[.69,.55,.35],3);
 }
 for(let i=0;i<3;i++){
  const l=bridge.x-6.4+i*12.8/3+.27,r=bridge.x-6.4+(i+1)*12.8/3-.27;
  for(let j=0;j<12;j++){
   const t=j*Math.PI/12,u=(j+1)*Math.PI/12;
   const x0=l+(r-l)*(1-Math.cos(t))/2,x1=l+(r-l)*(1-Math.cos(u))/2;
   const y0=4.6+1.5*Math.sin(t),y1=4.6+1.5*Math.sin(u);
   for(const z of [cz-1.35,cz+1.35])
    b.quad([x0,y0,z],[x1,y1,z],[x1,6.4,z],[x0,6.4,z],[.69,.55,.35],3);
   b.quad([x0,y0,cz-1.35],[x1,y1,cz-1.35],[x1,y1,cz+1.35],[x0,y0,cz+1.35],stone,3);
  }
 }
 b.box(bridge.x,7.55,cz,bw+1,2.3,2.8,[.75,.65,.46],16);
 for(let dx=-bw/2+1;dx<bw/2;dx+=2.6)
  for(const side of [-1,1])
   b.box(bridge.x+dx,7.65,cz+side*1.43,.68,1.0,.10,[.24,.28,.23],16);
 const bl=bridge.x-(bw+1)/2,br=bridge.x+(bw+1)/2;
 b.quad([bl,8.72,cz-1.6],[br,8.72,cz-1.6],[br,9.42,cz],[bl,9.42,cz],[.38,.22,.15],24);
 b.quad([bl,9.42,cz],[br,9.42,cz],[br,8.72,cz+1.6],[bl,8.72,cz+1.6],[.38,.22,.15],24);
 for(const p of [...cityBlocks,...cityPlaces,...cityExtras]){
  if(only&&p.name!==only)continue;
  const {x,z,w,d,h,kind}=p;
  if(kind==='bridge'||kind==='square')continue;
  if(kind==='marker'){
   if(p.name==='Rogo di Savonarola'){
    const r=1.5,y=.10;
    b.picture([x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r],[x-r,y,z-r],signUV(4,3588,504,504),86);
    continue;
   }
   if(p.name==='Colonna della Giustizia'){
   }else{
    // Bronze plaque flush with the paving at the execution site.
    b.oval(x,.085,z,1.15,.018,1.15,[.40,.35,.29],3);
    b.oval(x,.104,z,.88,.012,.88,[.65,.53,.42],3);
    // Fine engraved lines on the stone face.
    for(let i=0;i<7;i++){
     const zz=z-.48+i*.16,ww=.64-Math.abs(i-3)*.10;
     b.box(x,.12,zz,ww,.006,.016,[.35,.29,.23],3);
    }
   }
   continue;
  }
  if(p.name==='San Lorenzo'){
   heroBox(b,x,z,w,18,d,hero[p.name],.36);
   for(let i=0;i<4;i++)b.box(x,.045+i*.055,z-d/2-1.6+i*.3,w*.83,.09,3.2-i*.6,stone,3);
   continue;
  }
  if(p.name==='Santa Maria Maggiore'){heroBox(b,x,z,w,h*.7,d,hero[p.name],.3);continue;}
  if(p.name==='Palazzo Strozzi'||p.name==='Palazzo Pucci · finestra murata'||p.name==='Palazzo Vecchietti'||p.name==='Ospedale degli Innocenti'){
   heroBox(b,x,z,w,h,d,hero[p.name]);
   roof(b,x,h+.1,z,w+.5,d+.5,1.8);
   continue;
  }
  if(kind==='market'){
   marketLoggia(b,p);
   continue;
  }
  if(kind==='basilica'){
   const a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2;
   painted(b,5,0,[c,f],[c,g],h);painted(b,5,1,[c,g],[a,g],h);
   painted(b,5,2,[a,g],[a,f],h);painted(b,5,3,[a,f],[c,f],h);
   b.box(x,h*.55,z,w-.4,.16,d-.4,[.45,.25,.16],24);
   continue;
  }
  if(kind==='chapel'){
   // Disegno 124: i muri fino all'imposta del tamburo; la cupola segue lo sguardo (vedi cityMonuments).
   const a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2,low=h*.49;
   painted(b,4,0,[c,g],[a,g],low,0,1,.51);painted(b,4,1,[a,g],[a,f],low,0,1,.51);
   painted(b,4,2,[a,f],[c,f],low,0,1,.51);painted(b,4,3,[c,f],[c,g],low,0,1,.51);
   b.box(x,low*.8,z,w*.6,.16,d*.6,[.46,.33,.2]);
   continue;
  }
  if(kind==='abbey'||kind==='bargello'){
   // I disegni 121 e 122 comprendono torre e campanile: un coperchio chiude il corpo alla gronda.
   const bargello=kind==='bargello',i=bargello?1:2,top=h*(bargello?1.1:1.3),a=x-w/2,c=x+w/2,f=z-d/2,g=z+d/2;
   if(bargello){ // fronte verso il vicolo a est; una sola torre, nell'angolo nord-est
    painted(b,i,0,[c,f],[c,g],top);painted(b,i,3,[a,f],[c,f],top);
    painted(b,i,2,[c,g],[a,g],top);painted(b,i,2,[a,g],[a,f],top);
   }else{
    painted(b,i,0,[a,f],[c,f],top);painted(b,i,1,[c,f],[c,g],top);
    painted(b,i,2,[c,g],[a,g],top);painted(b,i,3,[a,g],[a,f],top);
   }
   b.box(x,top*(bargello?.6:.47),z,w-.3,.16,d-.3,bargello?[.33,.27,.2]:[.45,.25,.16],bargello?0:24);
   continue;
  }
  if(kind==='abbey'||kind==='bargello'||kind==='chapel'){
   const base=kind==='bargello'?h*.78:h*.72;
   facadeBox(b,x,z,w,base,d,0,0,kind==='abbey'?'church':'palace');
   roof(b,x,base+.1,z,w+.4,d+.4,2);
   if(kind==='bargello'){
    const tx=x-w*.28,tz=z+d*.22,tw=w*.22;
    facadeBox(b,tx,tz,tw,h*.5,tw,0,base,'palace');
    for(let v=-tw/2;v<=tw/2;v+=1.3)for(const side of [-1,1]){
     b.box(tx+v,base+h*.5+.5,tz+side*tw/2,.7,1,.7,stone,3);
     b.box(tx+side*tw/2,base+h*.5+.5,tz+v,.7,1,.7,stone,3);
    }
   }else{
    const tx=x-w*.30,tz=z-d*.20,tw=w*.25;
    facadeBox(b,tx,tz,tw,h*.55,tw,0,base,'palace');
    if(kind==='abbey'){
     const y=base+h*.55;
     for(let j=0;j<4;j++){
      const a=j*Math.PI/2+Math.PI/4,c=(j+1)*Math.PI/2+Math.PI/4,r=tw*.72;
      b.quad([tx+Math.cos(a)*r,y,tz+Math.sin(a)*r],[tx+Math.cos(c)*r,y,tz+Math.sin(c)*r],
       [tx,y+tw*1.7,tz],[tx,y+tw*1.7,tz],[.35,.28,.20],24);
     }
    }else{
     b.oval(x,h*.85,z,w*.32,h*.27,d*.32,[.45,.29,.19],24);
     b.box(x,h*1.1,z,1.3,1.8,1.3,stone,3);
    }
   }
   continue;
  }
  if(kind==='dome'){
   const model=new Mesh();cathedral(model,p);
   for(let i=0;i<model.v.length;i+=10){
    b.v.push(x+(model.v[i]-x)*cityScale,model.v[i+1]*cityScale,z+(model.v[i+2]-z)*cityScale,...model.v.slice(i+3,i+10));
   }
   continue;
  }
  if(p.name==='Galleria degli Uffizi'){
   // Due lunghe ali aprono il cortile; il braccio a est, con l'arco, lo chiude.
   const wing=d*.28,inner=d-2*wing,x0=x-w/2,x1=x+w/2,n=Math.max(1,Math.round(w/h)),len=w/n;
   for(const side of [-1,1]){
    const zz=z+side*(d/2-wing/2),outer=zz+side*wing/2,court=zz-side*wing/2;
    for(let i=0;i<n;i++){
     const a=x0+i*len,c=a+len;
     painted(b,0,1,side<0?[a,outer]:[c,outer],side<0?[c,outer]:[a,outer],h);
     if(c<=x1+.01)painted(b,0,3,side<0?[c,court]:[a,court],side<0?[a,court]:[c,court],h);
    }
    painted(b,0,2,[x0,side<0?court:outer],[x0,side<0?outer:court],h,.2,.2+Math.min(.6,wing/h));
    roof(b,x,h,zz,w+.6,wing+.6,1.8);
   }
   // Il braccio sull'Arno ha l'arco aperto: si passa sotto e si esce sul lungarno.
   const g=2.6,A=5.6,u=(px,y)=>{const t=(px-.0)*510/4096;return [1/4096+t,1/2048+(1-y/h)*509/2048];};
   const parete=(xx,za,zb,sa,sb,y0)=>{const [ua,v0]=u(sa,h),[ub,v1]=u(sb,y0);b.picture([xx,h,za],[xx,h,zb],[xx,y0,zb],[xx,y0,za],[ua,v0,ub,v1],95);};
   for(const [xx,half,sa,sb,dir] of [[x1,d/2,0,1,-1],[x1-3.2,inner/2,.18,.82,1]]){
    const za=z-dir*half,zb=z+dir*half,at=zz=>sa+(sb-sa)*(zz-za)/(zb-za);
    const p0=z-dir*g,p1=z+dir*g;
    parete(xx,za,p0,sa,at(p0),0);parete(xx,p0,p1,at(p0),at(p1),A);parete(xx,p1,zb,at(p1),sb,0);
   }
   for(const side of [-1,1])b.box(x1-1.6,A/2,z+side*(g+.2),3.3,A,.4,stone,3);
   b.box(x1-1.6,A+.18,z,3.4,.36,g*2+.8,stone,3);
   roof(b,x1-1.6,h,z,3.6,inner+.5,1.6);
   continue;
  }
  if(kind==='baptistery'){
   const pt=(i,y,r)=>[x+Math.cos((i+.5)*Math.PI/4)*r*cityScale,y*cityScale,z+Math.sin((i+.5)*Math.PI/4)*r*cityScale];
   for(let i=0;i<8;i++){
    for(const [lo,hi,col] of [[0,2,stone],[2,3,[.27,.39,.33]],[3,11,[.70,.69,.60]],[11,12,[.27,.39,.33]],[12,21,[.70,.69,.60]],[21,22,[.27,.39,.33]]])
     b.picture(pt(i,hi,14),pt(i+1,hi,14),pt(i+1,lo,14),pt(i,lo,14),((f,v)=>[f[0],f[1]+(1-hi/22)*.496,f[2],f[1]+(1-lo/22)*.496])(face(i%2?[0,2][(i>>1)%2]:1),0),70+hero[p.name]);
    b.quad(pt(i,22,14.4),pt(i+1,22,14.4),pt(i+1,26,2),pt(i,26,2),[.48,.29,.19],24);
   }
   continue;
  }
  const isVecchio=p.name==='Palazzo Vecchio';
  const baseH=isVecchio?h*.42:h;
  if(kind==='house'&&Math.floor(Math.abs(x*7+z*3))%3===0){
   // Ogni tanto, al posto di una casa, una casa torre più alta.
   const k=Math.floor(Math.abs(x+z*5))%(houses.length+1);
   if(k===houses.length)heroBox(b,x,z,w,h*1.6,d,hero['Casa torre']);else heroBox(b,x,z,w,h,d,hero[houses[k]]);
  }
  else facadeBox(b,x,z,w,baseH,d,1+districtIndex(x,z)+(Math.floor(Math.abs(x+z))%3)*4,0,isVecchio?'vecchio':kind==='house'?'house':kind==='palace'||kind==='tower'||p.name==='Santa Maria Maggiore'?'palace':'church');
  b.box(x,baseH,z,w+.7,.5,d+.7,stone);
  if(kind==='tower'){
   const tx=x-w*.24,tz=z+d*.18,tw=w*.23,th=h-baseH;
   facadeBox(b,tx,tz,tw,th,tw,0,baseH,isVecchio?'vecchio':'palace');
   b.box(tx,h,tz,tw+1,1,tw+1,stone,3);
   for(let u=-tw/2;u<=tw/2;u+=2.1)for(const side of [-1,1]){
    b.box(tx+u,h+1,tz+side*tw/2,1.1,2,1.1,stone,3);
    b.box(tx+side*tw/2,h+1,tz+u,1.1,2,1.1,stone,3);
   }
  }else if(kind==='house')houseRoof(b,x,h+.3,z,w+.5,d+.5,1.15);
  else roof(b,x,h+.3,z,w+.5,d+.5,3);
  if(kind==='house'){
   // Shopfronts share the same design language as the street elevations.
   if(!p.infill && z<600 && x<550 && Math.abs(Math.sin(x*3+z))>.35){
    for(const side of [-1,1]){
     const m=new Mesh(),seed=Math.floor(Math.abs(x*3+z*7));
     shopDetails(m,{x,z,w:d,seed},0);
     for(let i=0;i<m.v.length;i+=10){
      const lx=m.v[i],lz=m.v[i+2],nx=m.v[i+3],nz=m.v[i+5];
      b.v.push(x+side*(w/2+.035)+side*lz,m.v[i+1],z+side*lx,
       side*nz,m.v[i+4],side*nx,...m.v.slice(i+6,i+10));
     }
    }
   }
   b.box(x+w*.23,h+2,z+d*.2,.75,2,.75,stone,3);
   b.box(x+w*.23,h+3,z+d*.2,1,.25,1,trim);
  }
  if(p.name==='Santa Croce'){
   const f=z-d/2-.16,top=h;
   b.quad([x-w/2,top,f],[x,top+5.5,f],[x+w/2,top,f],[x+w/2,top,f],[.69,.67,.59],3);
   const cy=top*.69,rad=1.65;
   for(let j=0;j<32;j++){
    const a=j*Math.PI/16,c=(j+1)*Math.PI/16;
    const pt=(t,r)=>[x+Math.cos(t)*r,cy+Math.sin(t)*r,f-.06];
    b.quad(pt(a,rad),pt(c,rad),pt(c,rad*.79),pt(a,rad*.79),[.34,.42,.34],3);
    b.quad([x,cy,f-.04],pt(a,rad*.79),pt(c,rad*.79),[x,cy,f-.04],[.18,.24,.23]);
   }
  }
  if(kind==='loggia'){
   const f=z-d/2-1;
   b.box(x,.16,f,w+.5,.32,3,stone,3);
   for(let xx=x-w/2+1;xx<x+w/2;xx+=3){
    b.box(xx,2.8,f,.52,5.4,.52,stone,3);
    b.box(xx,.45,f,.8,.5,.8,stone,3);
    b.box(xx,5.45,f,.85,.4,.85,stone,3);
   }
   b.box(x,5.9,f,w+1,.7,3,stone,3);
  }
  if(p.name==='Palazzo Pucci · finestra murata'){
   b.box(x,1.6,z-d/2-.10,2.2,3.2,.25,stone,3);
   b.box(x,1.6,z-d/2-.25,1.8,2.8,.12,[.47,.39,.29],14);
  }
 }
}
// Impronte di quello che fa ombra: case, facciate e monumenti (pianta e altezza).
export function shadowCasters(){
 const out=[];
 const rett=(x,z,w,d,h,ux=1,uz=0)=>out.push({h,pts:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,c])=>[x+ux*a+uz*c,z+uz*a-ux*c])});
 for(const q of streetFronts)rett(q.x,q.z,q.w,q.d,q.h,q.ux,q.uz);
 for(const q of cityBlocks)rett(q.x,q.z,q.w,q.d,q.h||9);
 for(const q of cityPlaces)if(!['square','marker','bridge','market'].includes(q.kind)){
  if(q.name==='Galleria degli Uffizi')for(const k of [-1,1])rett(q.x,q.z+k*q.d*.36,q.w,q.d*.28,q.h||13);
  else rett(q.x,q.z,q.w,q.d,q.h||9);
 }
 return out;
}
export function landmarkMesh(name){const b=new Mesh();buildCity(b,name);return b.data();}

// Market tables sit at the edge of selected squares, leaving the central
// pedestrian routes and monuments clear. Each has a fixed merchant position.
for(const name of ['Piazza della Repubblica','Santissima Annunziata','Piazzetta del Giglio']){
 const pl=urbanPlazas.find(p=>p.name===name);
 if(!pl)continue;
 const xs=pl.points.map(p=>p[0]),zs=pl.points.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 let messi=0;
 for(const z of [z0+2.2,z1-2.2,z0+4.4,z1-4.4])for(const t of [.22,.50,.78,.36,.64,.10,.90]){
  const x=x0+(x1-x0)*t,w=2.1,d=1.35;
  if(messi>=3||intralcia(x,z,1)||marketStalls.some(p=>Math.hypot(p.x-x,p.z-z)<4))continue;
  if(!cityStand(x,z)||!cityStand(x-w/2,z)||!cityStand(x+w/2,z)||!cityStand(x,z-1.6))continue;
  marketStalls.push({x,z,w,d,type:marketStalls.length%3,merchant:{x,z:z-1.35}});messi++;
 }
}
export {marketStalls};
// Gente ferma in piazza e cabine del telefono: nei punti larghi, fuori dai passaggi.
export const crowds=[],booths=[];
{
 const occupa=()=>solidiInPiazza.push(...crowds.map(p=>({x:p.x,z:p.z,r:1.2})),...booths.map(p=>({x:p.x,z:p.z,r:.8})));
 const fisse=[...marketStalls,...busStops(),...signoriaStatues,...shopEntrances];
 for(const pl of openPlazas){
  const xs=pl.points.map(p=>p[0]),zs=pl.points.map(p=>p[1]);let n=0,cab=false;
  for(let x=Math.min(...xs)+2.5;x<Math.max(...xs)-2;x+=3.5)for(let z=Math.min(...zs)+2.5;z<Math.max(...zs)-2;z+=3.5){
   if(!inPlaza(x,z,pl)||intralcia(x,z,1.4))continue;
   if([[0,0],[1.9,0],[-1.9,0],[0,1.9],[0,-1.9]].some(([u,v])=>!cityStand(x+u,z+v)))continue;
   if([...fisse,...crowds,...booths].some(p=>Math.hypot(p.x-x,p.z-z)<8))continue;
   if([...cityPlaces,...cityExtras].some(p=>p.kind!=='square'&&near(x,z,p,3.5)))continue;
   if(!cab&&booths.length<4){booths.push({x,z});cab=true;}
   else if(n<5&&crowds.length<30){crowds.push({x,z,tipo:(crowds.length*3)%8});n++;}
  }
 }
 occupa();
}
// Casella dell'atlante vita (64 e 66), materiale 91.
const vitaUV=(x,y,w,h)=>[(x+1)/4096,(y+1)/4096,(x+w-1)/4096,(y+h-1)/4096];
function marketScene(b){
 for(const [i,p] of marketStalls.entries()){
  const {x,z,w,d}=p,t=i%4,half=w/2+.15,front=z+d/2+.1,back=z-d/2-.2,h=2.45;
  b.picture([x-half,h,front],[x+half,h,front],[x+half,0,front],[x-half,0,front],vitaUV(t*384,0,384,400),91);
  for(const xx of [x-half,x+half])
   b.picture([xx,h,front],[xx,h,back],[xx,0,back],[xx,0,front],vitaUV(t*384,400,384,400),91);
 }
}
// Barche dei renaioli, pontili e boe sull'Arno.
function riverLife(b){
 const rp=river.points,y=-3.1,half=river.width/2;
 let done=0,n=0;
 for(let i=1;i<rp.length;i++){
  const a=rp[i-1],c=rp[i],len=Math.hypot(c.x-a.x,c.z-a.z),ux=(c.x-a.x)/len,uz=(c.z-a.z)/len;
  const at=(s,o,v)=>[a.x+ux*s-uz*o,v,a.z+uz*s+ux*o];
  for(let s=18-done;s<len;s+=23,n++){
   const o=(n%2?1:-1)*(half-5-(n%3)*3),q=at(s,o,y);
   if(q[2]<60||q[2]>900)continue;
   const plane=(wx,wz,w,h,uv,base=y-.12)=>b.picture([q[0]-wx*w/2,base+h,q[2]-wz*w/2],[q[0]+wx*w/2,base+h,q[2]+wz*w/2],[q[0]+wx*w/2,base,q[2]+wz*w/2],[q[0]-wx*w/2,base,q[2]-wz*w/2],uv,91);
   if(n%4===2)plane(ux,uz,4.4,1.8,vitaUV(0,1280,768,320));
   else if(n%4===3)plane(ux,uz,.75,.9,vitaUV(800,1280,240,300));
   else{plane(ux,uz,7,2.7,vitaUV(0,800,1024,400));plane(-uz,ux,2.3,2.8,vitaUV(1024,800,384,472));}
  }
  done=(done+len)%23;
 }
}
export function sceneWalkers(time,eye){
 const out=cityWalkers(time,eye);
 for(const [i,[x,base,range]] of [[2.3,-4,5],[-.7,3,5],[-6.7,-23,14],[-11.5,-25,15],[-16.3,-24,14],[-2,18,8],[-3,28,8],[-5,43,3],[2,62,7]].entries()){
  const phase=time*.23+i*1.7,z=base+Math.sin(phase)*range;
  if(stationStand(x,z)&&Math.hypot(eye.x-x,eye.z-z)<45)
   out.push({x,z,heading:Math.cos(phase)>0?0:Math.PI,type:[0,5,1,6,2,7,3,8,9][i%9],step:time*5+i,walking:true});
 }
 // People also cross the squares, following short paths clear of stalls
 // and monuments rather than appearing only along the connecting streets.
 for(const [i,pl] of urbanPlazas.entries()){
  const xs=pl.points.map(p=>p[0]),zs=pl.points.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  for(let j=0;j<4;j++){
   const t=time*.045+i*.19+j*.25,phase=t%2,u=phase<1?phase:2-phase;
   const x=x0+(x1-x0)*(.23+.54*u),z=z0+(z1-z0)*(.36+j*.13);
   if(Math.hypot(eye.x-x,eye.z-z)<55&&inPlaza(x,z,pl)&&cityStand(x,z))
    out.push({x,z,heading:phase<1?Math.PI/2:-Math.PI/2,type:[0,1,2,3,5,6,7,8,9][(i*4+j)%9],step:time*5+i+j,walking:true});
  }
 }
 // Gli addetti alle pulizie spazzano piano l'atrio e le prime piazze.
 const sweepers=[[-3,24,0,3]];
 for(const pl of urbanPlazas.slice(0,4)){
  const xs=pl.points.map(p=>p[0]),zs=pl.points.map(p=>p[1]);
  sweepers.push([(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2+3,1,3,pl]);
 }
 for(const [i,[cx,cz,along,range,pl]] of sweepers.entries()){
  const a=time*.12+i*2,x=cx+(along?Math.sin(a)*range:0),z=cz+(along?0:Math.sin(a)*range);
  if(Math.hypot(eye.x-x,eye.z-z)<55&&(pl?inPlaza(x,z,pl)&&cityStand(x,z):stationStand(x,z)))
   out.push({x,z,heading:(along?Math.PI/2:0)+(Math.cos(a)>0?0:Math.PI),type:4,step:time*2.4+i,walking:true});
 }
 // Un vigile fermo sul bordo di un incrocio semaforizzato ogni quattro.
 for(const [i,c] of urbanLayout.signals.entries()){
  if(i%4)continue;
  const x=c.x+c.tz*(c.width/2+1.2)-c.tx*1.4,z=c.z-c.tx*(c.width/2+1.2)-c.tz*1.4;
  if(Math.hypot(eye.x-x,eye.z-z)<55&&cityStand(x,z))out.push({x,z,heading:Math.atan2(c.x-x,c.z-z),type:10,step:0,walking:false});
 }
 for(const p of marketStalls){
  if(Math.hypot(eye.x-p.merchant.x,eye.z-p.merchant.z)<55)
   out.push({...p.merchant,heading:0,type:p.type%2?9:p.type,step:0,walking:false});
 }
 return out;
}
