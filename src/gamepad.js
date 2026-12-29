// Joystick: ogni comando è legato a un tasto ('b3') o a una direzione di un asse ('a1-').
export const COMANDI=[['su','Avanti'],['giu','Indietro'],['sinistra','Gira a sinistra'],['destra','Gira a destra'],['act','Azione'],['back','Chiudi'],['map','Mappa'],['notes','Taccuino'],['bag','Borsa'],['run','Corri'],['passoS','Passo a sinistra'],['passoD','Passo a destra'],['menu','Menu']];
const STANDARD={su:['b12','a1-'],giu:['b13','a1+'],sinistra:['b14','a0-'],destra:['b15','a0+'],act:['b0'],back:['b1'],notes:['b2'],map:['b3'],passoS:['b4'],passoD:['b5'],run:['b7','b6'],bag:['b8'],menu:['b9']};
// PlayStation Classic (054c:0cda): △ ○ × □ L2 R2 L1 R1 Select Start, croce sugli assi.
const CLASSIC={su:['a1-'],giu:['a1+'],sinistra:['a0-'],destra:['a0+'],map:['b0'],back:['b1'],act:['b2'],notes:['b3'],run:['b5','b4'],passoS:['b6'],passoD:['b7'],bag:['b8'],menu:['b9']};
export const joyLayout=(id='',saved=null)=>saved||(/0cda/i.test(id)?CLASSIC:STANDARD);
export function joyPressed(pad){
 const on=new Set();
 pad.buttons.forEach((b,i)=>{if(b.pressed||b.value>.5)on.add('b'+i);});
 pad.axes.slice(0,4).forEach((v,i)=>{if(v<-.55)on.add('a'+i+'-');if(v>.55)on.add('a'+i+'+');});
 return on;
}
export const joyActions=(on,layout)=>new Set(Object.keys(layout).filter(k=>layout[k].some(c=>on.has(c))));
