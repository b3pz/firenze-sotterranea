import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=p=>readFile(new URL(p,root),'utf8');
let html=await read('real-3d.html');
let mobility=(await read('src/urban-mobility.js')).replace(/^export /gm,'');
let js='const {makeStreetNetwork,Traffic,vehiclePosition,signalPhase,sidewalkWalkers}=(()=>{\n'+mobility+'\nreturn {makeStreetNetwork,Traffic,vehiclePosition,signalPhase,sidewalkWalkers};})();\n'+(await read('src/dungeon.js')).replace(/^export /gm,'')+'\n'+(await read('src/mechanics.js')).replace(/^export /gm,'')+'\n'+'const {creaVagone}=(()=>{\n'+(await read('src/treno.js')).replace(/^export /gm,'')+'\nreturn {creaVagone};})();\n'+'const {openPuzzle}=(()=>{\n'+(await read('src/puzzle-ui.js')).replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')+'\nreturn {openPuzzle};})();\n'+(await read('src/inquiry.js')).replace(/^export /gm,'')+'\n'+(await read('src/inventory.js')).replace(/^export /gm,'')+'\n'+(await read('src/quests.js')).replace(/^export /gm,'')+'\n'+(await read('src/driving.js')).replace(/^export /gm,'')+'\n'+(await read('src/night.js')).replace(/^export /gm,'')+'\n'+(await read('src/ui-art.js')).replace(/^export /gm,'')+'\n'+(await read('src/gamepad.js')).replace(/^export /gm,'')+'\n'+'const {NOTES,CHAPTERS,newRoomState,PROPS,buildChapters,chapterAt,chapterSpawn,chapterStand,stepChase,chapterDynamic,chapterInteract,INTRO,chapterGoal,chapterHint,verdictKind,ending}=(()=>{\n'+(await read('src/chapters.js')).replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')+'\nreturn {NOTES,CHAPTERS,newRoomState,PROPS,buildChapters,chapterAt,chapterSpawn,chapterStand,stepChase,chapterDynamic,chapterInteract,INTRO,chapterGoal,chapterHint,verdictKind,ending};})();\n'+(await read('src/geometry.js')).replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')+'\n'+(await read('src/real-3d.js')).replace(/^import .*?;\s*$/gm,'');
let asset='data:image/png;base64,'+(await readFile(new URL('public/studio/inspector-turn.png',root))).toString('base64');
let paint='data:image/jpeg;base64,'+(await readFile(new URL('public/studio/painted-materials.jpg',root))).toString('base64');
let shop='data:image/jpeg;base64,'+(await readFile(new URL('public/studio/shopfront.jpg',root))).toString('base64');
let cleaner='data:image/png;base64,'+(await readFile(new URL('public/studio/cleaner-turn.png',root))).toString('base64');
let monument='data:image/png;base64,'+(await read('public/monuments/signoria.b64')).replace(/\s/g,'');
let views='data:image/png;base64,'+(await read('public/monuments/views.b64')).replace(/\s/g,'');
let perseus='data:image/png;base64,'+(await read('public/monuments/perseus.b64')).replace(/\s/g,'');
let crowd='data:image/png;base64,'+(await read('public/illustrated/crowd.b64')).replace(/\s/g,'');
let bande='data:image/png;base64,'+(await read('public/monuments/bande-nere.b64')).replace(/\s/g,'');
let porcellino='data:image/png;base64,'+(await read('public/monuments/porcellino.b64')).replace(/\s/g,'');
let urban='data:image/png;base64,'+(await read('public/monuments/urban.b64')).replace(/\s/g,'');
let landmarks={};
for(const name of ['vecchietti','ponte-vecchio','duomo']){
 landmarks[name]='data:image/webp;base64,'+(await readFile(new URL('public/landmarks/'+name+'.webp',root))).toString('base64');
}
let art={};
for(const name of ['facades','props','landmarks','surfaces','places','cars','devil','birds','station','rail']){
 const raw=await read('public/illustrated/'+name+'.b64');
 art[name]='data:image/'+(name==='surfaces'?'webp':'jpeg')+';base64,'+raw.replace(/\s/g,'');
}
const sheets={};
for(const name of ['house','palace','church','vecchio'])sheets[name]='data:image/jpeg;base64,'+(await read('public/facade-sheets/'+name+'.b64')).replace(/\s/g,'');
const hero='data:image/webp;base64,'+(await read('public/facade-sheets/nuove.b64')).trim();
const houseArt='data:image/webp;base64,'+(await read('public/facade-sheets/case.b64')).trim();
const vitaArt='data:image/webp;base64,'+(await read('public/facade-sheets/vita.b64')).trim();
const criptaArt='data:image/webp;base64,'+(await read('public/facade-sheets/cripta.b64')).trim();
const arrediArt='data:image/webp;base64,'+(await read('public/facade-sheets/arredi.b64')).trim();
const monumentiArt='data:image/webp;base64,'+(await read('public/facade-sheets/monumenti.b64')).trim();
const cover={};for(const [k,n] of [['wide','copertina'],['tall','copertina-alta']])cover[k]='data:image/webp;base64,'+(await read('public/facade-sheets/'+n+'.b64')).trim();
const prologo=(await read('public/facade-sheets/prologo.json')).trim();
const vagone=(await read('public/facade-sheets/vagone.json')).trim();
const ui2026=(await read('public/facade-sheets/interfaccia.json')).trim();
const inside='data:image/webp;base64,'+(await read('public/facade-sheets/finestrino.b64')).trim();
const signsArt='data:image/webp;base64,'+(await read('public/facade-sheets/segni.b64')).trim();
const hills='data:image/webp;base64,'+(await read('public/facade-sheets/colline.b64')).trim();
const {bounds:actorBounds}=await import('../src/actor-bounds.js');
const {cityEdges}=await import('../src/geometry.js');
const edges=cityEdges().map(q=>[q.x,q.z,q.tx,q.tz,q.water?1:0].map(v=>Math.round(v*1000)/1000));
const actors={};
for(const name of ['padre','teresa','nico','sara','addetto','pendolare','studentessa','anziano','turista','commerciante','vigile','vanni','neri','vieri','poliziotto','scientifica','soglia'])
 actors[name]='data:image/png;base64,'+(await read('public/actors/'+name+'.b64')).replace(/\s/g,'');
const drive={};for(const n of ['cruscotto','volante','crepe','oggetti','spavento_ombra','spavento_uomo','spavento_cavallo'])drive[n]='data:image/webp;base64,'+(await read('public/drive/'+n+'.b64')).trim();
html=html.replace('<script type="module" src="./src/real-3d.js"></script>','<script>const VAGONE_ART='+vagone+';const PROLOGO_ART='+prologo+';const UI2026='+ui2026+';const COVER_ART='+JSON.stringify(cover)+';const DRIVE_ART='+JSON.stringify(drive)+';const BAKED_EDGES='+JSON.stringify(edges)+';const actorBounds='+JSON.stringify(actorBounds)+';const ACTOR_ART='+JSON.stringify(actors)+';const CROWD_ART='+JSON.stringify(crowd)+';const BANDE_NERE_ART='+JSON.stringify(bande)+';const PORCELLINO_ART='+JSON.stringify(porcellino)+';const URBAN_ART='+JSON.stringify(urban)+';const MONUMENT_VIEWS='+JSON.stringify(views)+';const PERSEUS_VIEWS='+JSON.stringify(perseus)+';const MONUMENT_ASSET='+JSON.stringify(monument)+';const FACADE_SHEETS='+JSON.stringify(sheets)+';const HERO_ART='+JSON.stringify(hero)+';const HOUSE_ART='+JSON.stringify(houseArt)+';const VITA_ART='+JSON.stringify(vitaArt)+';const CRIPTA_ART='+JSON.stringify(criptaArt)+';const ARREDI_ART='+JSON.stringify(arrediArt)+';const MONUMENTI_ART='+JSON.stringify(monumentiArt)+';const BUS_INSIDE='+JSON.stringify(inside)+';const SIGN_ART='+JSON.stringify(signsArt)+';const HILL_ART='+JSON.stringify(hills)+';const CAR_ART='+JSON.stringify(art.cars)+';const DEVIL_ART='+JSON.stringify(art.devil)+';const BIRD_ART='+JSON.stringify(art.birds)+';const STATION_ART='+JSON.stringify(art.station)+';const RAIL_ART='+JSON.stringify(art.rail)+';const SURFACE_ART='+JSON.stringify(art.surfaces)+';const PLACE_ART='+JSON.stringify(art.places)+';const FACADE_ART='+JSON.stringify(art.facades)+';const PROP_ART='+JSON.stringify(art.props)+';const LAND_ART='+JSON.stringify(art.landmarks)+';const LANDMARK_ASSETS='+JSON.stringify(landmarks)+';const CLEANER_ASSET='+JSON.stringify(cleaner)+';const SHOP_ASSET='+JSON.stringify(shop)+';const PAINT_ASSET='+JSON.stringify(paint)+';const INSPECTOR_ASSET='+JSON.stringify(asset)+';\n'+js.replaceAll('</script','<\\/script')+'\n</script>');
await mkdir(new URL('dist/',root),{recursive:true});
await writeFile(new URL('dist/real-3d.html',root),html);
