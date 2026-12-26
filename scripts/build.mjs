import {readFile,writeFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const modules=['src/world.js','src/geometry.js','src/renderer.js','src/photo.js','src/main.js'];
const code=(await Promise.all(modules.map(async f=>(await read(f))
 .replace(/^import .*?;\s*$/gm,'')
 .replace(/^export /gm,'')))).join('\n');
let html=await read('index.html');
html=html.replace('<link rel="stylesheet" href="./style.css">','<style>\n'+await read('style.css')+'\n</style>');
html=html.replace('<script type="module" src="./src/main.js"></script>','<script>\n'+code.replaceAll('</script','<\\/script')+'\n</script>');
await writeFile(new URL('../play.html',import.meta.url),html);
console.log('Creato play.html');
