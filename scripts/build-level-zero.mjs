import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=p=>readFile(new URL(p,root));
const assets={};
for(const [key,file] of Object.entries({plate:'plate.jpg',hall:'hall.jpg',square:'square.jpg',strozzi:'strozzi.jpg',vecchietti:'vecchietti.jpg',column:'column.png',cleaner:'cleaner-turn.png',inspector:'inspector-turn.png'})){
 assets[key]='data:image/'+(file.endsWith('.png')?'png':'jpeg')+';base64,'+(await read('public/studio/'+file)).toString('base64');
}
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/level-zero.html',root),(await read('level-zero.html')).toString().replace('/*LEVEL_ASSETS*/null',JSON.stringify(assets)));
