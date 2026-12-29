# Prepara i personaggi 29-33 (griglia 4x5) e la statua 61 (4 viste) per il gioco.
# Uso: python3 scripts/personaggi.py   (richiede Pillow)
import base64,io,json,re
from PIL import Image,ImageDraw
def clear(im,cols,rows):
 w,h=im.size
 xs=[min(w-1,round(w*i/cols)) for i in range(cols+1)];ys=[min(h-1,round(h*i/rows)) for i in range(rows+1)]
 seeds=[(x,y) for x in xs for y in range(0,h,7)]+[(x,y) for y in ys for x in range(0,w,7)]
 for s in seeds:
  c=im.getpixel(s)
  if c[3] and min(c[:3])>232: ImageDraw.floodfill(im,s,(0,0,0,0),thresh=30)
 return im
def save(im,path):
 b=io.BytesIO();im.quantize(256,method=Image.Quantize.FASTOCTREE).save(b,'PNG')
 open(path,'w').write(base64.b64encode(b.getvalue()).decode())
f='src/actor-bounds.js';s=open(f).read()
head='export const bounds=';i=s.index(head)+len(head);d,n=json.JSONDecoder().raw_decode(s[i:])
for key,name in (('addetto','29_addetto_alle_pulizie'),('pendolare','30_pendolare'),('studentessa','31_studentessa'),('anziano','32_anziano'),('turista','33_turista'),('commerciante','34_commerciante'),('vigile','35_vigile'),('vanni','26_elena_vanni'),('neri','27_paolo_neri'),('vieri','28_leone_vieri'),('poliziotto','150_poliziotto'),('scientifica','151_scientifica'),('soglia','152_uomo_della_soglia')):
 im=clear(Image.open(f'art/nuovi/{name}.png').convert('RGBA'),4,5).resize((512,768),Image.LANCZOS)
 cells=[]
 for r in range(5):
  for c in range(4):
   x,y=c*128,round(r*768/5);box=im.crop((x,y,x+128,round((r+1)*768/5))).getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()
   cells.append({'x':x+box[0],'y':y+box[1],'w':box[2]-box[0],'h':box[3]-box[1]})
 save(im,f'public/actors/{key}.b64');im.save(f'/tmp/fsqa/{key}.png')
 d[key]={'w':512,'h':768,'cells':cells}
open(f,'w').write(s[:i]+json.dumps(d,separators=(',',':'))+s[i+n:])
exec('def vuoti'+open('scripts/facciate.py').read().split('def vuoti')[1].split("dv=sheet")[0])
st=vuoti(clear(Image.open('art/nuovi/61_giovanni_dalle_bande_nere.png').convert('RGBA'),2,2)).resize((512,512),Image.LANCZOS)
save(st,'public/monuments/bande-nere.b64')
st.save('/tmp/fsqa/bande_new.png')
