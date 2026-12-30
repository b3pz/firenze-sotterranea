// Shared metric street network. Vehicles travel only along traffic-classified streets.
const cross=(x,z,u,v)=>x*v-z*u;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function signalPhase(time,axis=0){
 const t=((time%32)+32)%32,phase=axis?16:0;
 const u=(t-phase+32)%32;
 return u<12?'green':u<14?'amber':'red';
}
export function makeStreetNetwork(streets,mode){
 const segments=[];
 for(const [ri,r] of streets.entries())for(let j=1;j<r.points.length;j++){
  const a=r.points[j-1],b=r.points[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  if(len>5)segments.push({a,b,dx,dz,len,ri,part:j,width:r.width,mode:mode(r),cuts:[0,1]});
 }
 const traffic=segments.filter(s=>s.mode==='traffic');
 for(let i=0;i<traffic.length;i++)for(let j=i+1;j<traffic.length;j++){
  const a=traffic[i],b=traffic[j],den=cross(a.dx,a.dz,b.dx,b.dz);
  if(Math.abs(den)<.001)continue;
  const x=b.a.x-a.a.x,z=b.a.z-a.a.z,t=cross(x,z,b.dx,b.dz)/den,u=cross(x,z,a.dx,a.dz)/den;
  if(t>=0&&t<=1&&u>=0&&u<=1){a.cuts.push(t);b.cuts.push(u);}
 }
 const nodes=[],edges=[];
 function node(x,z){
  let n=nodes.find(n=>Math.hypot(n.x-x,n.z-z)<2);
  if(!n){n={id:nodes.length,x,z,out:[],axes:new Set()};nodes.push(n);}return n;
 }
 for(const s of traffic){
  const cuts=[...new Set(s.cuts.map(v=>Math.round(v*100000)/100000))].sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
   const a=node(s.a.x+s.dx*cuts[i-1],s.a.z+s.dz*cuts[i-1]),b=node(s.a.x+s.dx*cuts[i],s.a.z+s.dz*cuts[i]);
   const len=Math.hypot(b.x-a.x,b.z-a.z);if(a===b||len<5)continue;
   const axis=Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?1:0;
   for(const [from,to] of [[a,b],[b,a]]){
    const dx=(to.x-from.x)/len,dz=(to.z-from.z)/len;
    const e={id:edges.length,from,to,len,dx,dz,axis,width:s.width,ri:s.ri};
    edges.push(e);from.out.push(e);from.axes.add(axis);to.axes.add(axis);
   }
  }
 }
 return {segments,nodes,edges};
}
export function vehiclePosition(edge,d){
 // Right-hand lane, with a fixed offset from the center line.
 const off=Math.min(edge.width*.22,1.35);
 return {x:edge.from.x+edge.dx*d+edge.dz*off,z:edge.from.z+edge.dz*d-edge.dx*off,
  heading:Math.atan2(edge.dx,edge.dz)};
}
export class Traffic {
 constructor(network){
  this.net=network;this.last=null;this.cars=[];
  for(const e of network.edges){
   if(e.id%3!==0||e.len<12)continue;
   this.cars.push({id:e.id,edge:e,d:e.len*(.25+((e.id*17)%40)/100),speed:2.5+(e.id%4)*.35});
  }
 }
 update(time,eye=null){
  if(this.last===null){this.last=time;return this.cars;}
  const dt=clamp(time-this.last,0,.15);this.last=time;
  const groups=new Map();
  for(const c of this.cars){if(!groups.has(c.edge.id))groups.set(c.edge.id,[]);groups.get(c.edge.id).push(c);}
  const transfers=[];
  for(const group of groups.values()){
   group.sort((a,b)=>b.d-a.d);
   let ahead=Infinity;
   for(const c of group){
    const e=c.edge,signal=e.to.axes.size>1&&e.to.out.length>=3;
    const green=!signal||signalPhase(time,e.axis)==='green';
    let limit=Math.min(ahead-5.2,green?e.len:e.len-6);
    // Rosso o giallo sulle strisce: l'auto si ferma prima.
    for(const s of this.net.stops||[]){
     const dx=s.x-e.from.x,dz=s.z-e.from.z,stop=dx*e.dx+dz*e.dz-3;
     if(Math.abs(dx*e.dz-dz*e.dx)<1.2&&stop>=c.d-.05&&stop<=e.len&&signalPhase(time,s.axis)!=='green')limit=Math.min(limit,stop);
    }
    // Il pedone davanti al muso: l'auto frena e aspetta.
    if(eye){
     const q=vehiclePosition(e,c.d),ahead2=(eye.x-q.x)*e.dx+(eye.z-q.z)*e.dz,side=(eye.x-q.x)*e.dz-(eye.z-q.z)*e.dx;
     if(ahead2>0&&ahead2<9&&Math.abs(side)<1.8)limit=Math.min(limit,c.d+Math.max(0,ahead2-4.4));
    }
    c.d=Math.max(c.d,Math.min(c.d+c.speed*dt,limit));
    ahead=c.d;
    if(c.d>=e.len-.02&&green)transfers.push(c);
   }
  }
  for(const c of transfers){
   const e=c.edge,options=e.to.out.filter(q=>q.to!==e.from);
   const choices=options.length?options:e.to.out;
   if(!choices.length)continue;
   const next=choices[(c.id+Math.floor(time/32))%choices.length];
   if(this.cars.some(q=>q!==c&&q.edge===next&&q.d<5.2))continue;
   c.edge=next;c.d=0;
  }
  return this.cars;
 }
}
// Continuous out-and-back paths follow every segment, staying on pavement.
export function sidewalkWalkers(network,time,eye,stand){
 const out=[];
 for(const [i,s] of network.segments.entries()){
  const count=Math.max(1,Math.floor(s.len/14));
  for(let k=0;k<count;k++){
   const side=k%2?1:-1,span=Math.max(1,s.len-5);
   const t=(time*(.72+(i%4)*.07)+i*7.31+k*13.7)%(span*2);
   const forward=t<span,d=2.5+(forward?t:2*span-t);
   const off=s.mode==='pedestrian'?side*s.width*.22:side*(s.width/2+.92);
   const x=s.a.x+s.dx/s.len*d+s.dz/s.len*off,z=s.a.z+s.dz/s.len*d-s.dx/s.len*off;
   if(Math.hypot(x-eye.x,z-eye.z)>70||!stand(x,z))continue;
   out.push({x,z,heading:Math.atan2(s.dx*(forward?1:-1),s.dz*(forward?1:-1)),type:[0,1,2,3,5,6,7,8,9][(i*3+k)%9],step:time*5+i});
  }
 }
 return out;
}
