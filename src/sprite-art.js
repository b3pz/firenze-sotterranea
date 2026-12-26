// Painted 2D sprites and panels for the station diorama.
export function makeSpriteArt(){
 let seed=5149;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');draw(g,w,h);return c;
 }
 function fill(g,x,y,w,h,top,bottom){
  const grad=g.createLinearGradient(0,y,0,y+h);grad.addColorStop(0,top);grad.addColorStop(1,bottom);
  g.fillStyle=grad;g.fillRect(x,y,w,h);
 }
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
 function line(g,pts,c,width=2){
  g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(...pts[0]);
  for(const p of pts.slice(1))g.lineTo(...p);g.stroke();
 }
 function grain(g,w,h,count){
  for(let i=0;i<count;i++){
   const x=random()*w,y=random()*h;
   g.fillStyle=random()<.5?'rgba(26,19,17,.10)':'rgba(255,224,172,.11)';
   g.fillRect(x,y,1+random()*5,1+random()*2);
  }
 }
 const floor=canvas(512,512,(g,w,h)=>{
  rect(g,0,0,w,h,'#52483f');
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
   const light=(x+y)%2===0;
   fill(g,x*128+2,y*128+2,124,124,light?'#a69981':'#746a5d',light?'#827563':'#554d45');
   line(g,[[x*128+3,y*128+124],[x*128+3,y*128+3],[x*128+124,y*128+3]],'#b1a28b',2);
   for(let j=0;j<13;j++){
    const xx=x*128+random()*110,yy=y*128+random()*115;
    line(g,[[xx,yy],[xx+random()*15,yy+random()*5],[Math.min(x*128+125,xx+25),yy+4]],'rgba(53,42,35,.18)',1);
   }
  }grain(g,w,h,13000);
 });
 const train=canvas(1536,512,(g,w,h)=>{
  fill(g,0,0,w,h,'#797977','#302f30');
  fill(g,0,0,w,80,'#3b3d40','#727373');
  rect(g,0,80,w,7,'#252628');rect(g,0,89,w,4,'#aaa196');
  for(let x=20;x<w-130;x+=160){
   rect(g,x,116,132,161,'#29282a');rect(g,x+5,121,122,151,'#aaa093');
   fill(g,x+10,126,112,140,'#343c42','#5a524c');
   rect(g,x+17,132,13,129,'#693f39');rect(g,x+102,132,11,129,'#693f39');
   line(g,[[x+34,137],[x+89,240]],'rgba(189,181,160,.25)',5);
   rect(g,x+9,171,114,5,'#827b71');
  }
  rect(g,0,298,w,5,'#a69983');fill(g,0,305,w,41,'#74453e','#4c302d');
  rect(g,0,349,w,4,'#a3957d');rect(g,0,431,w,11,'#29292a');
  for(let x=0;x<w;x+=192){rect(g,x,95,3,331,'#4d4945');for(let y=105;y<425;y+=32)rect(g,x+5,y,3,3,'#c0ab8b');}
  grain(g,w,h,23000);
 });
 const wall=canvas(512,512,(g,w,h)=>{
  fill(g,0,0,w,h,'#a5947b','#66584b');
  for(let y=0;y<512;y+=64){
   rect(g,0,y,512,3,'#51483e');
   for(let x=(y/64%2)*64;x<512;x+=128)rect(g,x,y,2,64,'#625448');
  }
  rect(g,0,0,512,10,'#4b4037');rect(g,0,12,512,4,'#b7a58a');
  rect(g,0,433,512,12,'#50453b');rect(g,0,448,512,64,'#564c41');
  fill(g,85,70,342,350,'#4f4036','#54473d');
  rect(g,96,81,320,327,'#b1a189');rect(g,105,91,302,307,'#343437');
  fill(g,113,99,286,292,'#555b5b','#282f35');
  for(let x=119;x<394;x+=48){
   rect(g,x,101,5,289,'#302e2c');rect(g,x+5,101,2,289,'#8b7c67');
   line(g,[[x+8,118],[x+38,203]],'rgba(194,177,150,.22)',7);
  }
  for(const y of [195,292])rect(g,110,y,291,6,'#403a33');
  rect(g,74,410,364,11,'#ad9b7d');grain(g,w,h,18000);
 });
 const column=canvas(160,512,(g,w,h)=>{
  rect(g,36,26,88,449,'#53463a');
  const grad=g.createLinearGradient(39,0,121,0);
  grad.addColorStop(0,'#605043');grad.addColorStop(.26,'#b8a58a');grad.addColorStop(.58,'#9b876c');grad.addColorStop(1,'#59493b');
  g.fillStyle=grad;g.fillRect(40,38,80,419);
  for(let y=80;y<450;y+=66)rect(g,41,y,78,2,'rgba(63,47,37,.4)');
  for(const [x,y,ww,hh] of [[22,15,116,12],[29,27,102,12],[32,449,96,12],[24,461,112,15],[15,477,130,17]]){
   fill(g,x,y,ww,hh,'#b09a7d','#625242');rect(g,x,y,ww,2,'#cab393');
  }
  g.save();g.globalCompositeOperation='source-atop';grain(g,w,h,9000);g.restore();
 });
 const sky=canvas(1024,512,(g,w,h)=>{
  fill(g,0,0,w,h,'#536071','#d1aa79');
  for(let i=0;i<100;i++){
   const x=random()*w,y=30+random()*220;
   line(g,[[x,y],[x+20+random()*70,y-4]],'rgba(229,200,163,.10)',3+random()*6);
  }
  for(let x=0;x<w;x+=28){
   const y=275+random()*70;rect(g,x,y,30,512-y,'#635546');
   line(g,[[x-3,y],[x+15,y-14],[x+32,y]],'#423a35',4);
   for(let yy=y+12;yy<450;yy+=19)rect(g,x+7,yy,5,9,'#a58a68');
  }grain(g,w,h,12000);
 });
 const paper=canvas(256,320,(g,w,h)=>{
  fill(g,0,0,w,h,'#dfcfab','#bca884');rect(g,12,12,232,3,'#534638');
  g.fillStyle='#3d342a';g.textAlign='center';g.font='bold 30px Georgia';g.fillText('Il Corriere',128,46);
  g.font='11px Georgia';g.fillText('FIRENZE · EDIZIONE DEL MATTINO',128,65);
  rect(g,12,73,232,2,'#534638');g.font='bold 18px Georgia';g.fillText('Scompare uno storico',128,99);
  rect(g,14,112,228,76,'#796b59');
  for(let x=15;x<238;x+=9)rect(g,x,125+random()*24,4,36,'#95816a');
  for(let x=14;x<235;x+=77)for(let y=200;y<305;y+=6)rect(g,x,y,50+random()*19,2,'#625544');
  grain(g,w,h,3500);
 });
 const lamp=canvas(160,512,(g,w,h)=>{
  const metal='#292928',edge='#8d795d';
  rect(g,72,105,16,365,metal);rect(g,75,108,3,356,edge);
  for(const [x,y,ww,hh] of [[61,130,38,9],[64,420,32,12],[56,449,48,17],[46,467,68,18],[39,487,82,13]]){rect(g,x,y,ww,hh,metal);rect(g,x,y,ww,3,edge);}
  g.fillStyle='#e2b875';g.beginPath();g.moveTo(49,43);g.lineTo(111,43);g.lineTo(101,107);g.lineTo(59,107);g.closePath();g.fill();
  for(const x of [49,80,111])line(g,[[x,43],[80+(x-80)*.65,107]],metal,5);
  line(g,[[43,43],[80,15],[117,43],[43,43]],metal,7);
  rect(g,76,6,8,14,edge);
 });
 return {floor,train,wall,column,sky,paper,lamp};
}
