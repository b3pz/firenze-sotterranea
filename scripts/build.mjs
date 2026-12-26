import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=p=>readFile(new URL(p,root),'utf8');
let html=await read('index.html');
html=html.replace('<link rel="stylesheet" href="./style.css">','<style>\n'+await read('style.css')+'\n</style>');
let js=(await Promise.all(['src/scenes.js','src/illustrated.js'].map(async p=>(await read(p)).replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')))).join('\n');
const images={};
for(const name of ['banchina-v2.jpg','atrio-v2.jpg','piazzale-v2.jpg','foto-v2.jpg']){
 images[name]='data:image/jpeg;base64,'+(await readFile(new URL('public/scenes/'+name,root))).toString('base64');
}
js=js.replaceAll("'./public/scenes/'+s.image","ASSETS[s.image]").replaceAll("'./public/scenes/'+image","ASSETS[image]");
html=html.replace('<script type="module" src="./src/illustrated.js"></script>','<script>\nconst ASSETS='+JSON.stringify(images)+';\n'+js.replaceAll('</script','<\\/script')+'\n</script>');
await writeFile(new URL('play.html',root),html);
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/index.html',root),html);
console.log('Build illustrata creata in dist/index.html e play.html');
