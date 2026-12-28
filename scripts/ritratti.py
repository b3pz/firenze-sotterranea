# Interfaccia: ritratti dei dialoghi (92, per ora 27 e 28 per Neri e Vieri) e icone dello zaino (90, 91).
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
a=apri('92_ritratti_a')
for k,i in (('andrea',0),('vanni',4)):
 p=soggetto(a.crop(((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512)))
 ritratti[k]=uri(p.crop((0,0,p.width,p.width)).resize((192,192),Image.LANCZOS))
for k,n in (('neri','27_paolo_neri'),('vieri','28_leone_vieri')):
 im=apri(n);p=soggetto(im.crop((0,0,im.width//4,im.height//5)))  # la prima posa di fronte
 side=int(p.height*.36);cx=p.width//2
 white=Image.new('RGB',(side,side),'white');white.paste(p,(side//2-cx,0));ritratti[k]=uri(white.resize((192,192),Image.LANCZOS))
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
open('src/ui-art.js','w').write('// Generato da scripts/ritratti.py\nexport const PORTRAITS='+json.dumps(ritratti)+';\nexport const ICONS='+json.dumps(icone)+';\n')
sheet=Image.new('RGBA',(8*96,192+3*96),(60,50,40,255))
for i,v in enumerate(ritratti.values()):sheet.paste(Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))),(i*192,0))
for i,v in enumerate(icone.values()):
 t=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA');sheet.alpha_composite(t,((i%8)*96,192+(i//8)*96))
sheet.convert('RGB').save('/tmp/fsqa/ritratti.jpg')
