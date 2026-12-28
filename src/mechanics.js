// Meccaniche degli enigmi: solo stato e regole, senza disegno né DOM.

// Raggio di luce in pianta. Ogni specchio ha tre posizioni: 0 «/», 1 «\», 2 di taglio (lascia passare).
export function traceBeam(source,dir,mirrors,target,limit=[6,7]){
 let [x,z]=source,[dx,dz]=dir;const path=[[x,z]];
 for(let i=0;i<400;i++){
  x+=dx*.5;z+=dz*.5;
  if(Math.abs(x-target[0])<.01&&Math.abs(z-target[1])<.01){path.push([x,z]);return {path,hit:true};}
  if(Math.abs(x)>=limit[0]||Math.abs(z)>=limit[1])break;
  const m=mirrors.find(m=>Math.abs(m.x-x)<.01&&Math.abs(m.z-z)<.01);
  if(!m)continue;
  path.push([x,z]);
  if(!m.glass||m.turn===2){if(!m.glass)return {path,hit:false};continue;}
  [dx,dz]=m.turn===0?[dz,dx]:[-dz,-dx];
 }
 path.push([x,z]);return {path,hit:false};
}

// Mosaico: pezzi ruotati da rimettere al loro posto. slot[i] = pezzo nella casella i, turn[p] = quarti di giro.
export const newJigsaw=(count,turns)=>({slot:Array(count).fill(null),turn:turns.slice(0,count),held:null});
export function placePiece(j,piece,slot){
 const from=j.slot.indexOf(piece),other=j.slot[slot];
 if(from>=0)j.slot[from]=other;
 j.slot[slot]=piece;j.held=null;
}
export const turnPiece=(j,piece)=>{j.turn[piece]=(j.turn[piece]+1)%4;};
export const jigsawSolved=(j,holes=[])=>j.slot.every((p,i)=>holes.includes(i)?p===null:p===i&&j.turn[p]===0);

// Ghiere numeriche e anelli dipinti.
export const spin=(wheels,i,step,size=10)=>{wheels[i]=((wheels[i]+step)%size+size)%size;};
export const wheelsMatch=(wheels,code)=>wheels.join('')===code;

// Costruzione: i pezzi vanno uniti nell'ordine giusto; un errore smonta tutto.
export function addPart(built,part,recipe){
 if(recipe[built.length]!==part){built.length=0;return false;}
 built.push(part);return true;
}
export const crafted=(built,recipe)=>built.length===recipe.length;

// Due fogli da sovrapporre: spostamento e rotazione della velina.
export const aligned=a=>a.x===0&&a.y===0&&a.r===0;
export function nudge(a,dx,dy,dr){a.x+=dx;a.y+=dy;a.r=((a.r+dr+2)%4+4)%4-2;}
