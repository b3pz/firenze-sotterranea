from PIL import ImageFilter
# Interfaccia: ritratti dei dialoghi (92, 93, 94) e icone dello zaino (90, 91).
from PIL import Image,ImageDraw
import base64,io,json
def apri(n):
 im=Image.open(f'art/nuovi/{n}.png').convert('RGBA')
 white=Image.new('RGBA',im.size,(255,255,255,255));white.alpha_composite(im);return white.convert('RGB')
def uri(im):
 buf=io.BytesIO();im.save(buf,'WEBP',quality=84)
 return 'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
def soggetto(im):
 return im.crop(im.convert('L').point(lambda v:255 if v<244 else 0).getbbox())
ritratti={}
def volto(foglio,i):
 p=soggetto(foglio.crop(((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512)))
 q=p.crop((0,0,p.width,p.width)).resize((192,192),Image.LANCZOS)
 # il bianco attorno al busto prende il colore della pergamena del tondo
 for xy in [(x,y) for x in range(0,192,6) for y in (0,191)]+[(x,y) for y in range(0,192,6) for x in (0,191)]:
  if min(q.getpixel(xy))>236:ImageDraw.floodfill(q,xy,(239,228,198),thresh=26)
 return uri(q)
a,b,c=apri('92_ritratti_a'),apri('93_ritratti_b'),apri('94_ritratti_c')
for k,f,i in (('andrea',a,0),('vanni',a,4),('neri',b,0),('vieri',b,4),('virgilio',c,0),('lucia',c,4)):ritratti[k]=volto(f,i)
def icona(im):
 # lo sfondo bianco diventa trasparente partendo dai bordi
 im=im.convert('RGBA');w,h=im.size
 for xy in [(x,y) for x in range(0,w,8) for y in (0,h-1)]+[(x,y) for y in range(0,h,8) for x in (0,w-1)]:
  if min(im.getpixel(xy)[:3])>238 and im.getpixel(xy)[3]:ImageDraw.floodfill(im,xy,(255,255,255,0),thresh=30)
 im=im.crop(im.getbbox());k=92/max(im.size);im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
 out=Image.new('RGBA',(96,96),(0,0,0,0));out.paste(im,((96-im.width)//2,(96-im.height)//2));return out
icone={}
def foglio(n,cols,rows,nomi):
 im=apri(n);w,h=im.width//cols,im.height//rows
 for i,k in enumerate(nomi):icone[k]=uri(icona(im.crop(((i%cols)*w,(i//cols)*h,(i%cols+1)*w,(i//cols+1)*h))))
foglio('90_icone_oggetti_a',4,4,'vetro frammento manovella lanterna olio lente velina matita legno stoffa fiammiferi pianta pergamena sigillo lanternaAccesa torcia'.split())
foglio('91_icone_prove',4,2,'cartella registro foto lettera verbale ricevute taccuino borsa'.split())
# informatori in città (116, 117): atlante 8 persone x 4 lati e busti per i dialoghi
def scontorna(im):
 im=im.convert('RGBA');w,h=im.size
 for xy in [(x,y) for x in range(0,w,8) for y in (0,h-1)]+[(x,y) for y in range(0,h,8) for x in (0,w-1)]:
  if min(im.getpixel(xy)[:3])>238 and im.getpixel(xy)[3]:ImageDraw.floodfill(im,xy,(255,255,255,0),thresh=28)
 return im
import numpy as np
from scipy import ndimage
def pulisci(p):
 a=np.array(p);alto=a.shape[0]
 bianco=(a[...,3]>0)&(a[...,:3].min(axis=2)>243)
 label,n=ndimage.label(bianco)
 for k in range(1,n+1):
  ys,xs=np.where(label==k)
  if len(ys)>60 and ys.mean()>alto*.55 and ys.max()<alto*.97:a[ys,xs,3]=0
 # l'orlo chiaro lasciato dal fondo bianco
 pieno=a[...,3]>0;orlo=pieno&~ndimage.binary_erosion(pieno,iterations=3)
 a[orlo&(a[...,:3].min(axis=2)>205),3]=0
 return Image.fromarray(a)
gente=Image.new('RGBA',(2048,2048),(0,0,0,0))
for s,n in enumerate(('179_informatori_2026_a','180_informatori_2026_b')):
 f=apri(n);cw,ch=f.width//4,f.height//4
 for r in range(4):
  who=s*4+r
  for v in range(4):
   p=pulisci(scontorna(f.crop((v*cw,r*ch,(v+1)*cw,(r+1)*ch))));p=p.crop(p.getbbox())
   k=min(504/p.height,252/p.width);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
   p.putalpha(p.getchannel('A').filter(ImageFilter.MinFilter(3)))
   gente.alpha_composite(p,(who*256+(256-p.width)//2,v*512+508-p.height))
   if v==0:
    q=soggetto(f.crop((0,r*ch,cw,(r+1)*ch)));lato=round(q.height*.34);cx=q.width//2
    ritratti['inf%d'%who]=uri(q.crop((cx-lato//2,0,cx+lato//2,lato)).resize((192,192),Image.LANCZOS))
# i busti dedicati (118) sostituiscono quelli ritagliati
bu=apri('181_ritratti_informatori_2026');bw,bh=bu.width//4,bu.height//2
for i in range(8):ritratti['inf%d'%i]=uri(soggetto(bu.crop(((i%4)*bw,(i//4)*bh,(i%4+1)*bw,(i//4+1)*bh))).resize((192,192),Image.LANCZOS))
gente.save('/tmp/fsqa/gente.png')
# gente degli incarichi (182-185): nell'ordine di src/quests.js, il quindicesimo è il pensionato
volti=Image.new('RGBA',(2048,4096),(0,0,0,0))
fogli=[(apri(n),righe) for n,righe in (('182_secondari_a',4),('183_secondari_b',4),('184_secondari_c',4),('185_secondari_d',2))]
who=0
for f,righe in fogli:
 cw,ch=f.width//4,f.height//righe
 for r in range(righe):
  # due persone per riga, ciascuna 4 viste da 256x512: who%2 sceglie la metà, who//2 la riga
  for v in range(4):
   p=pulisci(scontorna(f.crop((v*cw,r*ch,(v+1)*cw,(r+1)*ch))));p=p.crop(p.getbbox())
   k=min(504/p.height,252/p.width);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
   p.putalpha(p.getchannel('A').filter(ImageFilter.MinFilter(3)))
   volti.alpha_composite(p,((who%2)*1024+v*256+(256-p.width)//2,(who//2)*512+508-p.height))
  who+=1
br=apri('186_ritratti_secondari');bw=br.width//4
NOMI='orafo studentessa vigile turista anziano fioraia banchiere restauratrice guida campanaro libraio suora tassista archivista pensionato'.split()
for i,k in enumerate(NOMI):ritratti['q-'+k]=uri(soggetto(br.crop(((i%4)*bw,(i//4)*bw,(i%4+1)*bw,(i//4+1)*bw))).resize((192,192),Image.LANCZOS))
volti.save('/tmp/fsqa/volti.png')
buf=io.BytesIO();gente.save(buf,'WEBP',quality=86)
vb=io.BytesIO();volti.save(vb,'WEBP',quality=84)
open('src/ui-art.js','w').write('// Generato da scripts/ritratti.py\nexport const PORTRAITS='+json.dumps(ritratti)+';\nexport const ICONS='+json.dumps(icone)+';\nexport const INFORMANTS_ART="data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()+'";\nexport const PEOPLE_ART="data:image/webp;base64,'+base64.b64encode(vb.getvalue()).decode()+'";\n')
sheet=Image.new('RGBA',(max(8*96,len(ritratti)*192),192+3*96),(60,50,40,255))
for i,v in enumerate(ritratti.values()):sheet.paste(Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))),(i*192,0))
for i,v in enumerate(icone.values()):
 t=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA');sheet.alpha_composite(t,((i%8)*96,192+(i//8)*96))
sheet.convert('RGB').save('/tmp/fsqa/ritratti.jpg')

# Fumetto, targhetta, pannello, casella (95) e sigillo ad anelli (96)
def taglia(im):
 im=im.convert('RGBA');w,h=im.size
 for xy in [(x,y) for x in range(0,w,8) for y in (0,h-1)]+[(x,y) for y in range(0,h,8) for x in (0,w-1)]:
  if min(im.getpixel(xy)[:3])>238 and im.getpixel(xy)[3]:ImageDraw.floodfill(im,xy,(255,255,255,0),thresh=30)
 return im.crop(im.getbbox())
def png(im,q=86):
 buf=io.BytesIO();im.save(buf,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
p=apri('95_fumetto_e_pannelli')
pezzi=[taglia(p.crop(((i%2)*512,(i//2)*512,(i%2+1)*512,(i//2+1)*512))) for i in range(4)]
# il fumetto si allarga: si toglie il giglio in cima, copiando un tratto di bordo liscio
f=pezzi[0];w,h=f.size;x0,x1,alto=int(w*.19),int(w*.34),int(h*.24);liscio=f.crop((x0,0,x1,alto))
x=x1;n=0
while x<int(w*.70):
 pezzo=liscio if n%2 else liscio.transpose(Image.FLIP_LEFT_RIGHT);f.paste(pezzo,(x,0));x+=liscio.width;n+=1
ui={'balloon':png(f),'plate':png(pezzi[1]),'panel':png(pezzi[2]),'slot':png(pezzi[3].resize((160,160),Image.LANCZOS))}
s=taglia(apri('96_sigillo_anelli')).resize((512,512),Image.LANCZOS);ui['seal']=png(s,88)
open('src/ui-art.js','a').write('export const UI_ART='+json.dumps(ui)+';\n')
print({k:len(v) for k,v in ui.items()},[x.size for x in pezzi])
f.save('/tmp/fsqa/balloon.png')

# Enigmi: corridoio ad anelli (97), ghiere (98), bilancia (101), verbale del mosaico (102)
ui={'corridor':png(taglia(apri('97_anelli_corridoio')).resize((512,512),Image.LANCZOS),88)}
d=apri('98_ghiere')
def pezzo(im,box,lato):
 p=taglia(im.crop(box));p.thumbnail((lato,lato),Image.LANCZOS);return png(p)
ui['digits']=[pezzo(d,((i%5)*300,(i//5)*300,(i%5+1)*300,(i//5+1)*300),120) for i in range(10)]
s=apri('101_bilancia_pezzi')
ui['scale']=[pezzo(s,((i%2)*512,(i//2)*512,(i%2+1)*512,(i//2+1)*512),256) for i in range(4)]
# il bianco racchiuso fra le catene del piatto
p=taglia(s.crop((0,512,512,1024)));p.thumbnail((256,256),Image.LANCZOS)
p.putdata([(r,g,b,0 if min(r,g,b)>232 else al) for r,g,b,al in p.getdata()]);ui['scale'][2]=png(p)
ui['verbale']=png(apri('192_verbale_strappato').resize((600,400),Image.LANCZOS),86)
v=apri('104_velina_e_copia')
ui['copia']=png(v.crop((0,167,768,602)).resize((600,340),Image.LANCZOS))
ui['velina']=png(v.crop((768,167,1536,602)).resize((600,340),Image.LANCZOS))
m=apri('106_parti_lanterna_torcia')
ui['banco']=[pezzo(m,((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512),220) for i in range(8)]
ui['pianta']=png(apri('193_pianta_stanze').resize((600,400),Image.LANCZOS),86)
ui['vetrina']=png(apri('200_vetrina_scala').resize((512,512),Image.LANCZOS),86)
open('src/ui-art.js','a').write('export const PUZZLE_ART='+json.dumps(ui)+';\n')

# Scene della storia (127, 128, 129, 131) mostrate nei dialoghi. La 132 sostituisce la 130.
scene={k:png(apri(n).convert('RGB').resize((960,640),Image.LANCZOS),80) for k,n in (('foto','188_foto_lampione_b'),('porta','189_finale_porta'),('arresto','190_finale_arresto'),('lucia','191_finale_lucia'),('scheda','128_foto_0614'),('notte','129_notte_del_2006'),('sigillo','131_porta_sigillata'),('evocazione','132_evocazione_2006'))}
open('src/ui-art.js','a').write('export const SCENES='+json.dumps(scene)+';\n')
