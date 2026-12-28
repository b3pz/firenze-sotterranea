# Monta le facciate di art/nuovi in un atlante 4x4 (ogni casella: fronte, destra, retro, sinistra).
# Uso: python3 scripts/facciate.py   (richiede Pillow)
import base64,io
from PIL import Image,ImageDraw
def q(x0,y0,x1,y1): return (x0,y0,x1,y1)
# riquadri misurati su una miniatura 530x530 del foglio
SHEETS=[
 ('01_san_lorenzo.jpg',[q(0,0,264,265),q(266,0,530,265),q(0,266,264,530),q(266,266,530,530)]),
 ('02_santa_maria_maggiore.png',[q(4,2,220,262),q(228,2,527,262),q(7,283,215,524),q(224,268,524,524)]),
 ('03_battistero_san_giovanni.png',[q(2,0,264,262),q(268,0,528,262),q(2,270,264,529),q(268,270,528,529)]),
 ('04_palazzo_strozzi.png',[q(2,2,326,263),q(331,2,527,263),q(2,270,326,528),q(331,270,527,528)]),
 ('05_ospedale_degli_innocenti.png',[q(1,1,373,264),q(375,1,529,264),q(1,266,341,529),q(344,266,529,529)]),
 ('06_palazzo_pucci.png',[q(2,2,297,265),q(309,2,528,265),q(2,270,297,529),q(309,270,528,529)]),
 ('07_palazzo_vecchietti.png',[q(2,2,299,265),q(303,2,528,265),q(2,268,299,529),q(303,268,528,529)]),
 ('08_loggia_della_signoria.png',[q(4,2,367,261),q(374,2,527,261),q(4,268,367,527),q(374,268,527,527)]),
]
def t(*b): return q(*(v*1.06 for v in b))
SHEETS+=[
 ('09_botteghe_ponte_vecchio_a.png',[t(22,2,236,248),t(296,2,476,248),t(28,252,236,498),t(298,252,478,498)]),
 ('10_botteghe_ponte_vecchio_b.png',[t(24,2,234,248),t(280,2,476,248),t(20,252,236,498),t(278,252,474,498)]),
 ('11_casa_fiorentina_a.png',[t(3,0,250,248),t(270,0,480,248),t(3,251,250,498),t(270,251,480,498)]),
]
# San Lorenzo ha il cielo color pietra: si taglia lungo il profilo dei tetti
ROOF={(0,0):[(0,265),(0,96),(62,58),(62,36),(132,3),(204,36),(204,58),(264,96),(264,265)],
      (0,2):[(0,264),(0,96),(62,58),(62,33),(132,2),(204,33),(204,58),(264,96),(264,264)]}
atlas=Image.new('RGBA',(4096,4096),(0,0,0,0))
for i,(name,boxes) in enumerate(SHEETS):
 im=Image.open('art/nuovi/'+name).convert('RGBA');k=im.width/530
 for f,box in enumerate(boxes):
  p=im.crop(tuple(round(v*k) for v in box))
  if (i,f) in ROOF:
   m=Image.new('L',p.size,0)
   ImageDraw.Draw(m).polygon([(x*k*p.width/((box[2]-box[0])*k),y*k*p.height/((box[3]-box[1])*k)) for x,y in ROOF[(i,f)]],fill=255)
   p.putalpha(m)
  else:
   # il bianco collegato al bordo diventa trasparente
   w,h=p.size
   for s in [(x,y) for x in range(0,w,9) for y in (0,h-1)]+[(x,y) for y in range(0,h,9) for x in (0,w-1)]:
    c=p.getpixel(s)
    if c[3] and min(c[:3])>232: ImageDraw.floodfill(p,s,(0,0,0,0),thresh=40)
   if i==1: p=p.crop(p.getbbox())
  atlas.paste(p.resize((512,512),Image.LANCZOS),((i%4)*1024+(f%2)*512,(i//4)*1024+(f//2)*512))
def clear(p,seeds):
 for s in seeds:
  c=p.getpixel(s)
  if c[3] and min(c[:3])>232: ImageDraw.floodfill(p,s,(0,0,0,0),thresh=40)
def views(name):
 # quattro viste (davanti, fianco destro, dietro, fianco sinistro), ritagliate sul disegno
 im=Image.open('art/nuovi/'+name).convert('RGBA');w,h=im.size
 for x,y in ((0,0),(1,0),(0,1),(1,1)):
  p=im.crop((x*w//2,y*h//2,(x+1)*w//2,(y+1)*h//2));a,b=p.size
  clear(p,[(u,v) for u in range(0,a,9) for v in (0,b-1)]+[(u,v) for v in range(0,b,9) for u in (0,a-1)])
  yield p.crop(p.getbbox())
for slot,name in ((11,'68_autobus.png'),(12,'69_palina.png')):
 for f,p in enumerate(views(name)):
  atlas.paste(p.resize((512,512),Image.LANCZOS),((slot%4)*1024+(f%2)*512,(slot//4)*1024+(f//2)*512))
for f,p in enumerate(views('12_casa_fiorentina_b.png')):
 atlas.paste(p.resize((512,512),Image.LANCZOS),(1*1024+(f%2)*512,3*1024+(f//2)*512))
# interno dell'autobus: il finestrino bianco diventa un buco
inside=Image.open('art/nuovi/70_finestrino.png').convert('RGBA')
ImageDraw.floodfill(inside,(inside.width//2,inside.height//4),(0,0,0,0),thresh=40)
buf=io.BytesIO();inside.resize((1200,800),Image.LANCZOS).save(buf,'WEBP',quality=84)
open('public/facade-sheets/finestrino.b64','w').write(base64.b64encode(buf.getvalue()).decode())
out=io.BytesIO();atlas.save(out,'WEBP',quality=80)
open('public/facade-sheets/nuove.b64','w').write(base64.b64encode(out.getvalue()).decode())
atlas.save('/tmp/fsqa/atlas.png')
