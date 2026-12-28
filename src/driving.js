// Guida: fisica dell'auto, separata dal disegno. road(x,z) dice se lì c'è carreggiata.
export const newCar=(x,z,yaw,id)=>({id,x,z,yaw,speed:0,fuel:100,damage:0,steer:0});
export const broken=c=>c.damage>=100;
const free=(c,x,z,yaw,road)=>road(x,z)&&road(x+Math.sin(yaw)*1.3*Math.sign(c.speed||1),z+Math.cos(yaw)*1.3*Math.sign(c.speed||1));
// input: gas -1..1, turn -1..1. others: auto in circolazione. Restituisce 0, oppure la forza dell'urto.
export function stepCar(c,input,dt,road,others=[]){
 const can=!broken(c)&&c.fuel>0,top=11*(1-c.damage/250);
 if(input.gas>0&&can)c.speed=Math.min(top,c.speed+(c.speed<0?14:4.5)*dt);
 else if(input.gas<0)c.speed=c.speed>0?Math.max(0,c.speed-12*dt):can?Math.max(-3,c.speed-3*dt):0;
 else c.speed-=Math.sign(c.speed)*Math.min(Math.abs(c.speed),2*dt);
 c.steer+=(input.turn-c.steer)*Math.min(1,dt*8);
 if(!c.speed)return 0;
 const yaw=c.yaw+c.steer*1.6*Math.min(1,Math.abs(c.speed)/4)*Math.sign(c.speed)*dt;
 const x=c.x+Math.sin(yaw)*c.speed*dt,z=c.z+Math.cos(yaw)*c.speed*dt;
 c.fuel=Math.max(0,c.fuel-Math.abs(c.speed)*dt/18);
 const hit=power=>{if(power<2.5)return 0;c.damage=Math.min(100,c.damage+power*1.8);return power;};
 const other=others.find(o=>Math.hypot(o.x-x,o.z-z)<2.1&&Math.hypot(o.x-x,o.z-z)<Math.hypot(o.x-c.x,o.z-c.z));
 if(other){const power=Math.abs(c.speed);c.speed=-c.speed*.25;return hit(power);}
 if(free(c,x,z,yaw,road)){c.x=x;c.z=z;c.yaw=yaw;return 0;}
 // di striscio si scivola lungo il cordolo, di muso si sbatte
 for(const a of [.12,-.12,.25,-.25,.4,-.4]){
  const y=c.yaw+a,xx=c.x+Math.sin(y)*c.speed*dt*.8,zz=c.z+Math.cos(y)*c.speed*dt*.8;
  if(free(c,xx,zz,y,road)){c.x=xx;c.z=zz;c.yaw=y;const power=Math.abs(c.speed)*Math.abs(a);c.speed*=1-Math.abs(a)*.6;return hit(power);}
 }
 const power=Math.abs(c.speed);c.speed=-c.speed*.25;return hit(power);
}
