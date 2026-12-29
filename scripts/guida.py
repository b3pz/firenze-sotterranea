# Abitacolo (144), volante (145), crepe (146) e oggetti degli incarichi (149) per il gioco.
import base64,io
from PIL import Image
def save(name,path,size):
 im=Image.open('art/nuovi/'+path).convert('RGBA')
 if name=='oggetti':
  # fondo bianco -> trasparente
  from PIL import ImageDraw
  for x in range(0,im.width,96):
   for y in (0,im.height//2,im.height-1):
    c=im.getpixel((x,y))
    if c[3] and min(c[:3])>232: ImageDraw.floodfill(im,(x,y),(0,0,0,0),thresh=30)
 b=io.BytesIO();im.resize(size,Image.LANCZOS).save(b,'WEBP',quality=86)
 open(f'public/drive/{name}.b64','w').write(base64.b64encode(b.getvalue()).decode())
save('cruscotto','144_cruscotto.png',(1536,1024))
save('volante','145_volante.png',(768,768))
save('crepe','146_parabrezza_crepato.png',(1024,683))
save('oggetti','149_oggetti_missioni.png',(768,384))
# spaventi (156, 157, 159); la mano alla finestra (158) non ha fonte nella storia e non si usa
for name,path in (('spavento_ombra','156_spavento_ombra.png'),('spavento_uomo','157_spavento_uomo.png'),('spavento_cavallo','159_spavento_cavallo.png')): save(name,path,(960,640))
