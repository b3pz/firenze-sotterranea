// Original illustrated prop. The reverse carries the clue as accessible HTML.
export function drawPortrait(canvas){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.scale(w/400,h/490);
 const fill=(color)=>{c.fillStyle=color;c.fill();};
 const poly=(pts,color)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();fill(color);};
 c.fillStyle='#b9a583';c.fillRect(0,0,400,490);
 c.fillStyle='#82775f';c.fillRect(0,30,400,250);
 for(let y=42;y<280;y+=32){c.fillStyle='#635e50';c.fillRect(0,y,400,2);}
 c.fillStyle='#434b48';c.fillRect(36,95,88,170);c.fillRect(280,95,84,170);
 c.fillStyle='#9e8d70';c.fillRect(45,105,70,145);c.fillRect(289,105,66,145);
 poly([[75,490],[83,325],[143,265],[175,252],[227,253],[282,278],[326,327],[348,490]],'#343935');
 poly([[150,271],[195,311],[227,267],[259,294],[223,399],[174,365]],'#686151');
 poly([[155,276],[190,312],[174,351],[135,302]],'#92816a');
 poly([[226,269],[206,312],[235,345],[258,292]],'#827158');
 poly([[176,227],[173,266],[200,288],[226,263],[221,223]],'#94745d');
 c.beginPath();c.ellipse(198,166,67,86,-.05,0,Math.PI*2);fill('#3c3630');
 c.beginPath();c.moveTo(143,149);c.bezierCurveTo(155,99,236,96,254,153);
 c.lineTo(247,205);c.quadraticCurveTo(229,246,199,251);c.quadraticCurveTo(162,244,148,207);c.closePath();fill('#b8997a');
 poly([[140,163],[149,118],[177,98],[218,92],[250,111],[263,150],[246,142],[229,122],[200,135],[171,127],[151,169]],'#494039');
 c.strokeStyle='#594637';c.lineWidth=4;
 for(const x of [163,213]){c.beginPath();c.moveTo(x,165);c.quadraticCurveTo(x+13,158,x+26,166);c.stroke();}
 c.lineWidth=2;c.beginPath();c.moveTo(200,166);c.lineTo(195,194);c.lineTo(205,196);c.moveTo(181,216);c.quadraticCurveTo(199,223,218,213);c.stroke();
 for(const x of [176,224]){c.beginPath();c.arc(x,169,3,0,Math.PI*2);fill('#39332e');}
 c.strokeStyle='#201f1d55';c.lineWidth=1;
 for(let i=0;i<130;i++){let x=(i*67)%400,y=(i*97)%490;c.beginPath();c.moveTo(x,y);c.lineTo(x+12,y-8);c.stroke();}
 c.strokeStyle='#e2d0aa';c.lineWidth=13;c.strokeRect(6,6,388,478);
}
