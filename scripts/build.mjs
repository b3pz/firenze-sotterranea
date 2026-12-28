import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
for(const name of ['vecchietti','ponte-vecchio','duomo']){
 const data=await readFile(new URL('public/landmarks/'+name+'.b64',root),'utf8');
 await writeFile(new URL('public/landmarks/'+name+'.webp',root),Buffer.from(data,'base64'));
}

const read=p=>readFile(new URL(p,root),'utf8');
let html=await read('index.html');
html=html.replace('<link rel="stylesheet" href="./style.css">','<style>\n'+await read('style.css')+'\n</style>');
const modules=['src/world.js','src/geometry.js','src/depth-art.js','src/panorama.js','src/sprite-art.js','src/sprite-renderer.js','src/renderer.js','src/main.js'];
let js=(await Promise.all(modules.map(async p=>(await read(p)).replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')))).join('\n');
const images={};
for(const zone of ['banchina','atrio','piazzale'])for(const suffix of ['v2','reverse','side']){
 const name=zone+'-'+suffix+'.jpg';
 images[name]='data:image/jpeg;base64,'+(await readFile(new URL('public/scenes/'+name,root))).toString('base64');
}
images['foto-v2.jpg']='data:image/jpeg;base64,'+(await readFile(new URL('public/scenes/foto-v2.jpg',root))).toString('base64');
js=js.replace("const artUrl=name=>'./public/scenes/'+name;","const artUrl=name=>ART_ASSETS[name];");
html=html.replace('<script type="module" src="./src/main.js"></script>','<script>\nconst ART_ASSETS='+JSON.stringify(images)+';\n'+js.replaceAll('</script','<\\/script')+'\n</script>');
await writeFile(new URL('play.html',root),html);
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/index.html',root),html);
console.log('Build 2.5D creata in dist/index.html e play.html');

await import('./build-studio.mjs');

await import('./build-level-zero.mjs');
await import('./build-real-3d.mjs');

await (await import('node:fs/promises')).copyFile(new URL('mappa.html',root),new URL('dist/mappa.html',root));

await (await import('node:fs/promises')).copyFile(new URL('citta.html',root),new URL('dist/citta.html',root));

await (await import('node:fs/promises')).cp(new URL('public/landmarks/',root),new URL('dist/public/landmarks/',root),{recursive:true});
// La pagina iniziale porta al gioco completo; la vecchia demo resta in demo.html.
{const fs=await import('node:fs/promises');
 const out=name=>new URL('dist/'+name,root);
 await fs.copyFile(out('index.html'),out('demo.html'));
 const icon="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='%2324201d'/><text x='16' y='24' font-size='22' text-anchor='middle' fill='%23ffd98a'>%E2%9A%9C</text></svg>";
 await fs.writeFile(out('index.html'),'<!doctype html><html lang="it"><meta charset="utf-8"><title>La Sesta Stanza · Un mistero a Firenze</title><link rel="icon" href="'+icon+'"><script>location.replace("./real-3d.html"+location.search)</script><noscript><meta http-equiv="refresh" content="0;url=./real-3d.html"></noscript><a href="./real-3d.html">Entra in La Sesta Stanza</a></html>');
}
