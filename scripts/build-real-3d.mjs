import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=p=>readFile(new URL(p,root),'utf8');
let html=await read('real-3d.html');
let js=(await read('src/geometry.js')).replace(/^export /gm,'')+'\n'+(await read('src/real-3d.js')).replace(/^import .*?;\s*$/gm,'');
let asset='data:image/png;base64,'+(await readFile(new URL('public/studio/inspector-turn.png',root))).toString('base64');
let paint='data:image/jpeg;base64,'+(await readFile(new URL('public/studio/painted-materials.jpg',root))).toString('base64');
let shop='data:image/jpeg;base64,'+(await readFile(new URL('public/studio/shopfront.jpg',root))).toString('base64');
let cleaner='data:image/png;base64,'+(await readFile(new URL('public/studio/cleaner-turn.png',root))).toString('base64');
let landmarks={};
for(const name of ['vecchietti','ponte-vecchio','duomo']){
 landmarks[name]='data:image/webp;base64,'+(await readFile(new URL('public/landmarks/'+name+'.webp',root))).toString('base64');
}
html=html.replace('<script type="module" src="./src/real-3d.js"></script>','<script>const LANDMARK_ASSETS='+JSON.stringify(landmarks)+';const CLEANER_ASSET='+JSON.stringify(cleaner)+';const SHOP_ASSET='+JSON.stringify(shop)+';const PAINT_ASSET='+JSON.stringify(paint)+';const INSPECTOR_ASSET='+JSON.stringify(asset)+';\n'+js.replaceAll('</script','<\\/script')+'\n</script>');
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/real-3d.html',root),html);
