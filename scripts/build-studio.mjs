import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=p=>readFile(new URL(p,root));
const assets={plate:'data:image/jpeg;base64,'+(await read('public/studio/plate.jpg')).toString('base64'),
 column:'data:image/png;base64,'+(await read('public/studio/column.png')).toString('base64')};
const html=(await read('studio.html')).toString().replace('/*ASSET_DATA*/null',JSON.stringify(assets));
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/studio.html',root),html);
