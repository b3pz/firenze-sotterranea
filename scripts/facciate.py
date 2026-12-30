from PIL import ImageChops,ImageFilter
# Monta le facciate di art/nuovi in un atlante 4x4 (ogni casella: fronte, destra, retro, sinistra).
# Uso: python3 scripts/facciate.py   (richiede Pillow)
import base64,io
from PIL import Image,ImageDraw,ImageFilter,ImageFont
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
# lotto 28: celle di disegni a fondo trasparente, ritagliate sul disegno
def disegni(name,cols,rows):
 im=Image.open('art/nuovi/'+name).convert('RGBA');w,h=im.width/cols,im.height/rows
 for r in range(rows):
  for c in range(cols):
   p=im.crop((round(c*w),round(r*h),round((c+1)*w),round((r+1)*h)))
   yield p.crop(p.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
def metti(dest,p,x,y,w,h,k=None):
 k=k or min((w-4)/p.width,(h-3)/p.height)
 p=p.resize((max(1,round(p.width*k)),max(1,round(p.height*k))),Image.LANCZOS)
 dest.paste(p,(x+(w-p.width)//2,y+h-1-p.height))
def clear(p,seeds,white=232):
 for s in seeds:
  c=p.getpixel(s)
  if c[3] and min(c[:3])>white: ImageDraw.floodfill(p,s,(0,0,0,0),thresh=40)
def views(name,white=232):
 # quattro viste (davanti, fianco destro, dietro, fianco sinistro), ritagliate sul disegno
 im=Image.open('art/nuovi/'+name).convert('RGBA');w,h=im.size
 for x,y in ((0,0),(1,0),(0,1),(1,1)):
  p=im.crop((x*w//2,y*h//2,(x+1)*w//2,(y+1)*h//2));a,b=p.size
  clear(p,white=white,seeds=[(u,v) for u in range(0,a,9) for v in (0,b-1)]+[(u,v) for v in range(0,b,9) for u in (0,a-1)])
  yield p.crop(p.getbbox())
for slot,name in ((11,'68_autobus.png'),(12,'69_palina.png')):
 for f,p in enumerate(views(name)):
  atlas.paste(p.resize((512,512),Image.LANCZOS),((slot%4)*1024+(f%2)*512,(slot//4)*1024+(f//2)*512))
for f,p in enumerate(views('12_casa_fiorentina_b.png')):
 atlas.paste(p.resize((512,512),Image.LANCZOS),(1*1024+(f%2)*512,3*1024+(f//2)*512))
# casa in pietra (13): foglio pieno, griglia a metà
casa=Image.open('art/nuovi/13_casa_fiorentina_c.png').convert('RGBA')
for f in range(4):
 x,y=f%2,f//2;w,h=casa.size
 p=casa.crop((x*w//2+4,y*h//2+1,(x+1)*w//2-4,(y+1)*h//2-1))
 atlas.paste(p.resize((512,512),Image.LANCZOS),(2*1024+x*512,3*1024+y*512))
# portici di piazza della Repubblica (48): casella 15, viste caffè, portico, muro, portico con portone
p48=Image.open('art/nuovi/48_piazza_della_repubblica.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)
for f,box in enumerate(((3,18,510,505),(515,18,1022,505),(3,527,510,1015),(515,527,1022,1015))):
 atlas.paste(p48.crop(box).resize((512,512),Image.LANCZOS),(3*1024+(f%2)*512,3*1024+(f//2)*512))
# cartelli: alfabeto, targa, segnali e semafori in un secondo atlante 2048
signs=Image.new('RGBA',(2048,2048),(0,0,0,0))
abc=Image.open('art/nuovi/43_alfabeto.png').convert('L')
ink=abc.point(lambda v:255 if v<140 else 0)
def bands(line):
 out=[];start=None
 for i,v in enumerate(line+[0]):
  if v and start is None:start=i
  if not v and start is not None:
   if i-start>6:out.append((start,i))
   start=None
 return out
rows=bands([1 if ink.crop((0,y,ink.width,y+1)).getbbox() else 0 for y in range(ink.height)])
assert len(rows)==6,rows
for r,(y0,y1) in enumerate(rows):
 cols=bands([1 if ink.crop((x,y0,x+1,y1)).getbbox() else 0 for x in range(ink.width)])
 assert len(cols)==6,(r,cols)
 for c,(x0,x1) in enumerate(cols):
  a=abc.crop((x0-2,y0-2,x1+2,y1+2)).point(lambda v:max(0,min(255,(200-v)*2)))
  g=Image.new('RGBA',a.size,(38,30,24,0));g.putalpha(a)
  signs.paste(g.resize((150,160),Image.LANCZOS),(c*170+10,r*170+5))
def cut(p):
 a,b=p.size
 clear(p,[(u,v) for u in range(0,a,7) for v in (0,b-1)]+[(u,v) for v in range(0,b,7) for u in (0,a-1)])
 return p.crop(p.getbbox())
tg=Image.open('art/nuovi/42_targhe_delle_vie.png').convert('RGBA')
signs.paste(cut(tg.crop((0,0,768,512))).resize((1024,512),Image.LANCZOS),(1024,0))
for n,name in enumerate(('44_segnali_stradali.png','45_semaforo.png')):
 im=Image.open('art/nuovi/'+name).convert('RGBA')
 for i in range(8):
  p=cut(im.crop(((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512)))
  signs.paste(p.resize((250,378),Image.LANCZOS),(n*1024+(i%4)*256+3,1024+(i//4)*384+3))
# arredo (17), semaforo pedonale (62), diavolino (21) e pavimentazioni (18): atlante largo 4096x2048
wide=Image.new('RGBA',(4096,2048),(0,0,0,0));wide.paste(signs,(0,0))
def sheet(name):return Image.open('art/nuovi/'+name).convert('RGBA')
pv=sheet('18_pavimentazioni.png')
for i in range(4):
 x,y=i%2,i//2;w=pv.width//2
 wide.paste(pv.crop((x*w+6,y*w+6,(x+1)*w-6,(y+1)*w-6)).resize((512,512),Image.LANCZOS),(2048+x*512,y*512))
ar=sheet('17_arredo.png')
for i in range(16):
 w=ar.width//4;p=cut(ar.crop(((i%4)*w,(i//4)*w,(i%4+1)*w,(i//4+1)*w)))
 wide.paste(p.resize((250,250),Image.LANCZOS),(3072+(i%4)*256+3,(i//4)*256+3))
pl=sheet('62_semaforo_pedonale.png')
for i in range(4):
 p=cut(pl.crop((i*384,0,(i+1)*384,512)))
 wide.paste(p.resize((250,378),Image.LANCZOS),(2048+i*256+3,1024+3))
def vuoti(p,soglia=244,scarto=12,area=20):
 # bianco rimasto chiuso fra braccio e busto, catene, zampe: non si raggiunge dai bordi; via anche l'orlo chiaro
 import numpy as np,cv2
 a=np.array(p.convert('RGBA'));v=a[...,:3].astype(int)
 bianco=((v.min(2)>=soglia)&(v.max(2)-v.min(2)<=scarto)&(a[...,3]>0)).astype(np.uint8)
 n,l,s,_=cv2.connectedComponentsWithStats(bianco,4)
 # le strisce sottili e lunghe sono riflessi del marmo dei piedistalli: restano
 riflesso=lambda w,h:(w>2.6*h and h<14) or (h>2.6*w and w<8)
 togli=np.isin(l,[i for i in range(1,n) if s[i,4]>=area and not riflesso(s[i,2],s[i,3])])
 for _ in range(2):
  fuori=(togli|(a[...,3]<40)).astype(np.uint8)
  togli|=(cv2.dilate(fuori,np.ones((3,3),np.uint8))>0)&(v.min(2)>=205)&(v.max(2)-v.min(2)<=30)&(a[...,3]>0)
 a[togli,3]=0
 return Image.fromarray(a)
dv=sheet('21_diavolino.png')
for i in range(4):
 w=dv.width//2;p=vuoti(cut(dv.crop(((i%2)*w,(i//2)*w,(i%2+1)*w,(i//2+1)*w))),238,16,12)
 wide.paste(p.resize((506,506),Image.LANCZOS),(3072+(i%2)*512+3,1024+(i//2)*512+3))
# monumenti (22,23,53,58,59,60) e lapide (24): seconda metà dell'atlante, 4 viste da 512 in fila
tall=Image.new('RGBA',(4096,4096),(0,0,0,0));tall.paste(wide,(0,0))
def buchi(p):
 # il bianco chiuso fra le zampe dei cavalli: non si raggiunge dai bordi
 px=p.load();w,h=p.size;visti=set()
 bianco=lambda x,y:px[x,y][3] and min(px[x,y][:3])>240
 for y0 in range(int(h*.62)):
  for x0 in range(w):
   if (x0,y0) in visti or not bianco(x0,y0):continue
   zona=[(x0,y0)];visti.add((x0,y0))
   for x,y in zona:
    for a,b in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
     if 0<=a<w and 0<=b<h and (a,b) not in visti and bianco(a,b):visti.add((a,b));zona.append((a,b))
   if len(zona)>60:
    for x,y in zona:px[x,y]=(255,255,255,0)
 return p
for n,name in enumerate(('22_colonna_della_giustizia','23_fontana_del_porcellino','53_marzocco','58_ferdinando_primo','59_dante','60_colonna_dell_abbondanza')):
 im=sheet(name+'.png');w=im.width//2
 vs=[cut(im.crop(((i%2)*w,(i//2)*w,(i%2+1)*w,(i//2+1)*w))) for i in range(4)]
 if name=='58_ferdinando_primo':vs=[buchi(v) for v in vs]
 # il bianco chiuso fra muso, getto e zampe del Porcellino (solo le macchie grandi: il getto resta)
 if name=='23_fontana_del_porcellino':
  import numpy as np,cv2
  def vuota(p):
   a=np.array(p.convert('RGBA'));c=a[...,:3].astype(int)
   n,l,st,_=cv2.connectedComponentsWithStats(((c.min(2)>=240)&(c.max(2)-c.min(2)<=10)&(a[...,3]>0)).astype(np.uint8),4)
   a[np.isin(l,[i for i in range(1,n) if st[i,4]>=250]),3]=0
   return Image.fromarray(a)
  vs=[vuota(v) for v in vs]
 if name!='23_fontana_del_porcellino':vs=[vuoti(v) for v in vs]
 k=504/max(max(v.size) for v in vs)
 for i,v in enumerate(vs):
  v=v.resize((max(1,round(v.width*k)),max(1,round(v.height*k))),Image.LANCZOS)
  tall.paste(v,((n%2)*2048+i*512+(512-v.width)//2,2048+(n//2)*512+508-v.height))
def lapide():
 # il testo disegnato nella 24 non è quello vero: si cancella e si scrive l'iscrizione reale
 im=sheet('24_lapide_savonarola.png').resize((1024,1024)).convert('RGBA')
 m=Image.new('L',im.size,0);ImageDraw.Draw(m).ellipse((512-335,515-335,512+335,515+335),fill=255)
 im.paste(im.filter(ImageFilter.MedianFilter(31)),(0,0),m)
 d=ImageDraw.Draw(im);y=235
 for t,s in (('QUI',42),('DOVE CON I SUOI CONFRATELLI',27),('FRA DOMENICO BUONVICINI',29),('E FRA SILVESTRO MARUFFI',29),
   ('IL XXIII MAGGIO DEL MCCCCXCVIII',27),('PER INIQUA SENTENZA',31),('FU IMPICCATO ED ARSO',31),
   ('FRA GIROLAMO SAVONAROLA',34),('DOPO QUATTRO SECOLI',31),('FU COLLOCATA',31),('QUESTA MEMORIA',31)):
  d.text((512,y),t,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',s),fill=(105,84,56),anchor='mm');y+=54
 return im
tall.paste(cut(lapide()).resize((504,504),Image.LANCZOS),(4,3588))
signs=tall
# colline (67): in alto il nero sfuma in trasparenza
sk=sheet('67_cielo_e_sfondo.png').resize((1536,1024)).crop((0,590,1536,880))
al=Image.new('L',sk.size,255)
for y in range(70):ImageDraw.Draw(al).line([(0,y),(sk.width,y)],fill=int(255*y/70))
sk.putalpha(al);b3=io.BytesIO();sk.resize((2048,512),Image.LANCZOS).save(b3,'WEBP',quality=86)
open('public/facade-sheets/colline.b64','w').write(base64.b64encode(b3.getvalue()).decode())
# cose da strada (65): 16 oggetti, in due file da 8 sotto i monumenti
varie=Image.open('art/nuovi/65_cose_varie_da_strada.png').convert('RGBA')
for i in range(16):
 w,h=varie.size
 p=varie.crop((i%4*w//4,i//4*h//4,(i%4+1)*w//4,(i//4+1)*h//4));a,b=p.size
 clear(p,[(u,v) for u in range(0,a,5) for v in (0,b-1)]+[(u,v) for v in range(0,b,5) for u in (0,a-1)])
 p=p.crop(p.getbbox());k=250/max(p.size);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
 cell=Image.new('RGBA',(256,256),(0,0,0,0));cell.paste(p,((256-p.width)//2,253-p.height))
 if i not in (12,14): signs.paste(cell,(512+(i%8)*256,3584+(i//8)*256))  # niente cabina inglese né idrante americano
# piccioni (63): 4 pose in volo e 4 a terra, caselle 384x256 accanto agli oggetti
pic=Image.open('art/nuovi/63_piccioni.png').convert('RGBA').resize((1536,1024),Image.LANCZOS)
clear(pic,[(u,v) for u in range(0,1536,8) for v in (0,511,512,1023)]+[(u,v) for v in range(0,1024,8) for u in (0,1535)])
for r,(ys,xs) in enumerate((((20,500),((36,362),(362,790),(782,1162),(1196,1502))),((578,912),((38,345),(395,735),(805,1135),(1168,1496))))):
 k=min(380/max(b-a for a,b in xs),250/(ys[1]-ys[0]))
 for i,(a,b) in enumerate(xs):
  p=pic.crop((a,ys[0],b,ys[1]));p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
  signs.paste(p,(2560+i*384+(384-p.width)//2,3584+r*256+254-p.height))
# Il bianco rimasto CHIUSO dentro i disegni (fra sedie, raggi, pioli, banchi): il riempimento dal bordo non ci arriva.
def buca(foglio,box,soglia=238,scarto=14):
 import numpy as np,cv2
 a=np.array(foglio.crop(box).convert('RGBA'));v=a[...,:3].astype(int)
 vuoto=((v.min(2)>=soglia)&(v.max(2)-v.min(2)<=scarto)&(a[...,3]>0)).astype(np.uint8)
 n,l,s,_=cv2.connectedComponentsWithStats(vuoto,4)
 togli=np.isin(l,[i for i in range(1,n) if s[i,4]>=5])
 # la frangia chiara attorno ai buchi e al contorno
 for _ in range(2):
  fuori=(togli|(a[...,3]<40)).astype(np.uint8)
  togli|=(cv2.dilate(fuori,np.ones((3,3),np.uint8))>0)&(v.min(2)>=212)&(v.max(2)-v.min(2)<=20)&(a[...,3]>0)
 a[togli,3]=0
 foglio.paste(Image.fromarray(a),box[:2])
buca(signs,(3072,0,4096,1024));buca(signs,(512,3584,2560,4096))
# spalletta (137) e limiti della città (138): fascia libera del foglio dei segni
muro=Image.open('art/nuovi/137_spalletta_arno.png').convert('RGBA');h=muro.height//2
signs.paste(muro.crop((0,0,muro.width,h)).resize((1536,512),Image.LANCZOS),(1024,512))
signs.paste(muro.crop((0,h,muro.width,muro.height)).resize((1024,256),Image.LANCZOS),(0,1792))
lim=Image.open('art/nuovi/138_limiti_4_viste.png').convert('RGBA')
for r in range(4):
 for c in range(2):
  p=lim.crop((c*384,r*512,(c+1)*384,(r+1)*512))
  for s in ((0,0),(383,0),(0,511),(383,511),(192,0),(192,511)):
   if p.getpixel(s)[3] and min(p.getpixel(s)[:3])>232: ImageDraw.floodfill(p,s,(0,0,0,0),thresh=30)
  p=p.crop(p.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox())
  p=p.resize((252,252),Image.LANCZOS)
  if r<2: # siepi e fioriere sono solidi: ogni riga occupa tutta la faccia, così gli spigoli si chiudono
   for y in range(252):
    riga=p.crop((0,y,252,y+1));bb=riga.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox()
    if bb and bb[2]-bb[0]>150: p.paste(riga.crop((bb[0]+1,0,bb[2]-1,1)).resize((252,1),Image.LANCZOS),(0,y))
  signs.paste(p,(1024+(r*2+c)*256+2,1794))
# lastrico pedonale (166) al posto della sezione di muro
signs.paste(Image.open('art/nuovi/166_lastrico_pedonale.png').convert('RGBA').resize((512,512),Image.LANCZOS),(2048,512))
b2=io.BytesIO();signs.save(b2,'WEBP',quality=88)
open('public/facade-sheets/segni.b64','w').write(base64.b64encode(b2.getvalue()).decode())
signs.save('/tmp/fsqa/segni.png')
# interno dell'autobus: il finestrino bianco diventa un buco
inside=Image.open('art/nuovi/70_finestrino.png').convert('RGBA')
ImageDraw.floodfill(inside,(inside.width//2,inside.height//4),(0,0,0,0),thresh=40)
buf=io.BytesIO();inside.resize((1200,800),Image.LANCZOS).save(buf,'WEBP',quality=84)
open('public/facade-sheets/finestrino.b64','w').write(base64.b64encode(buf.getvalue()).decode())
out=io.BytesIO();atlas.save(out,'WEBP',quality=80)
open('public/facade-sheets/nuove.b64','w').write(base64.b64encode(out.getvalue()).decode())
atlas.save('/tmp/fsqa/atlas.png')
# secondo atlante delle case (71-74): 2x2 caselle da 1024
case=Image.new('RGBA',(2048,2048),(0,0,0,0))
for i,name in enumerate(('71_casa_fiorentina_c.png','72_palazzetto_pietra_grigia.png','73_casa_fiorentina_e.png','74_casa_torre.png')):
 for f,p in enumerate(views(name,215)):
  if i==3:
   # la torre ha il coronamento più largo del fusto: si taglia sul fusto, o restano fessure agli spigoli
   b=p.crop((0,p.height//2,p.width,p.height)).getbbox();p=p.crop((b[0]+2,0,b[2]-2,p.height))
  case.paste(p.resize((512,512),Image.LANCZOS),((i%2)*1024+(f%2)*512,(i//2)*1024+(f//2)*512))
out=io.BytesIO();case.save(out,'WEBP',quality=82)
open('public/facade-sheets/case.b64','w').write(base64.b64encode(out.getvalue()).decode())
case.save('/tmp/fsqa/case.png')

# vita.b64 (2048x2048): banchi del mercato (64) e cose sull'Arno (66)
vita=Image.new('RGBA',(2048,4096),(0,0,0,0))
def pezzo(im,box,dest,size):
 p=im.crop(box);p=p.crop(p.getbbox()).resize(size,Image.LANCZOS);vita.paste(p,dest)
m=Image.open('art/nuovi/64_banchi_del_mercato.png').convert('RGBA').resize((1536,1024),Image.LANCZOS)
clear(m,[(u,v) for u in range(0,1536,6) for v in (0,511,1023)]+[(u,v) for v in range(0,1024,6) for u in (0,1535)],225)
for i,(a,b) in enumerate(((10,384),(394,762),(776,1138),(1156,1520))): pezzo(m,(a,50,b,456),(i*384,0),(384,400))
for i,(a,b) in enumerate(((55,325),(440,702),(825,1088),(1198,1476))): pezzo(m,(a,535,b,980),(i*384,400),(384,400))
r=Image.open('art/nuovi/66_cose_sullarno.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)
clear(r,[(u,v) for u in range(0,1024,6) for v in (0,511,1023)]+[(u,v) for v in range(0,1024,6) for u in (0,511,1023)],225)
pezzo(r,(0,0,511,511),(0,800),(1024,400))
pezzo(r,(512,0,1024,511),(1024,800),(384,472))
pezzo(r,(0,600,511,1000),(0,1280),(768,320))
pezzo(r,(560,600,960,1000),(800,1280),(240,300))
# auto d'epoca (51): 3 colori x 8 viste, caselle 384x256 da y=1600, quattro per riga
for c,name in enumerate(('rosso','turchese','avorio')):
 a=Image.open(f'art/nuovi/51_auto_epoca_{name}.png').convert('RGBA').resize((1536,1024),Image.LANCZOS)
 clear(a,[(u,v) for u in range(0,1536,6) for v in (0,511,1023)]+[(u,v) for v in range(0,1024,6) for u in (0,1535)],225)
 righe=(((40,328),(362,728),(750,1158),(1168,1528)),((30,310),(340,695),(712,1128),(1150,1515)))
 for r,(y0,y1) in enumerate(((100,450),(590,940))):
  for i,(l,rr) in enumerate(righe[r]):
   p=a.crop((l,y0,rr,y1));p=p.crop(p.getbbox());k=.775;p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
   n=c*8+r*4+i
   vita.paste(p,((n%4)*384+(384-p.width)//2,1600+(n//4)*256+254-p.height))
# arcone di Piazza della Repubblica (49)
arco=Image.open('art/nuovi/49_arcone_piazza_della_repubblica.png').convert('RGBA')
box=arco.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox()
vita.paste(arco.crop(box).resize((1024,920),Image.LANCZOS),(0,3144))
# palazzo di Via Cavour (50): fronte col portone e fianco
p50=Image.open('art/nuovi/50_palazzo_via_cavour.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)
for i,box in enumerate(((10,3,506,510),(534,3,1014,510))):
 vita.paste(p50.crop(box).resize((512,512),Image.LANCZOS),(1024+i*512,3144))
# cavallo nero (76): 8 viste in caselle 256x220 da (1024,3656), stessa scala
h=Image.open('art/nuovi/76_cavallo_nero.png').convert('RGBA').resize((1536,1024),Image.LANCZOS)
clear(h,[(u,v) for u in range(0,1536,6) for v in (0,511,1023)]+[(u,v) for v in range(0,1024,6) for u in (0,384,768,1152,1535)],232)
# il bianco chiuso fra criniera, coda e zampe non viene raggiunto dal secchiello: il cavallo è nero,
# quindi ogni chiaro senza colore è fondo; poi si mangia un pixel di alone
r,g,bl,al=h.split()
chiaro=ImageChops.darker(ImageChops.darker(r,g),bl).point(lambda v:255 if v>118 else 0)
al=ImageChops.subtract(al,chiaro).filter(ImageFilter.MinFilter(3));h.putalpha(al)
for i in range(8):
 p=h.crop(((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512));p=p.crop(p.getbbox())
 p=p.resize((round(p.width*.7),round(p.height*.7)),Image.LANCZOS)
 vita.paste(p,(1024+(i%4)*256+(256-p.width)//2,3656+(i//4)*220+218-p.height))
# scaffalature d'archivio (77): 4 varianti 512x512 in colonna da x=1536
sc=Image.open('art/nuovi/77_scaffalatura_archivio.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)
for i in range(4): vita.paste(sc.crop(((i%2)*512,(i//2)*512,(i%2+1)*512,(i//2+1)*512)),(1536,i*512))
# sotterranei (75, 80, 79, 78, 81): metà destra dell'atlante, portato a 4096 di larghezza
grande=Image.new('RGBA',(4096,4096),(0,0,0,0));grande.paste(vita,(0,0));vita=grande
def arte(n):return Image.open('art/nuovi/'+n+'.png').convert('RGBA')
for n,y in (('75_pareti_corte_sotterranea',0),('80_superfici_sotterranei',512)):
 im=arte(n).resize((1024,1024),Image.LANCZOS)
 for i in range(4):vita.paste(im.crop(((i%2)*512+2,(i//2)*512+2,(i%2+1)*512-2,(i//2+1)*512-2)).resize((512,512),Image.LANCZOS),(2048+i*512,y))
def senza_bianco(p):
 p.putalpha(Image.composite(Image.new('L',p.size,0),p.getchannel('A'),Image.merge('RGB',p.split()[:3]).point(lambda v:255 if v>242 else 0).convert('L').point(lambda v:255 if v>=255 else 0)))
 return p
for n,y in (('79_oggetti_sotterranei',1024),('78_carrello_archivio',2048)):
 im=arte(n).resize((1536,1024),Image.LANCZOS)
 for i in range(8):
  p=senza_bianco(im.crop(((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512)));p=p.crop(p.getbbox())
  # ogni oggetto riempie la sua casella, appoggiato in basso
  k=min(380/p.width,508/p.height);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
  vita.paste(p,(2048+(i%4)*384+(384-p.width)//2,y+(i//4)*512+510-p.height))
im=arte('81_specchi').resize((1024,1024),Image.LANCZOS)
for i in range(4):
 p=im.crop(((i%2)*512,(i//2)*512,(i%2+1)*512,(i//2+1)*512))
 clear(p,[(u,v) for u in range(0,512,5) for v in (0,511)]+[(u,v) for v in range(0,512,5) for u in (0,511)]+([(256,170),(256,90),(256,260),(150,385),(362,385),(160,420),(352,420),(140,350),(372,350)] if i==1 else []),238)
 if i==1:p=senza_bianco(p)
 p=p.crop(p.getbbox());k=min(508/p.width,508/p.height);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
 vita.paste(p,(2048+i*512+(512-p.width)//2,3072+510-p.height))
buca(vita,(0,0,1536,1600))
# banco della verdura: il contorno chiaro dei buchi si vedeva sul fondo scuro della vetrina
import numpy as np,cv2
a=np.array(vita.crop((0,0,384,400)).convert('RGBA'));v=a[...,:3].astype(int)
bordo=(cv2.dilate((a[...,3]<40).astype(np.uint8),np.ones((5,5),np.uint8))>0)&(a[...,3]>0)&(v.min(2)>=130)&(v.max(2)-v.min(2)<=70)
a[bordo,3]=0;vita.paste(Image.fromarray(a),(0,0))
alte=Image.open('art/nuovi/141_botteghe_ponte_vecchio_alte.png').convert('RGBA');m=alte.width//2
for i in range(4): vita.paste(alte.crop(((i%2)*m,(i//2)*m,(i%2+1)*m,(i//2+1)*m)).resize((512,512),Image.LANCZOS),(2048+i*512,3584))
# bus (172), otto viste come le auto: caselle 512x256, scala unica
bus=list(disegni('172_bus_coerente.png',4,2));kb=min(508/max(p.width for p in bus),252/max(p.height for p in bus))
for n,p in enumerate(bus): metti(vita,p,1536 if n<4 else 3584,2048+(n%4)*256,512,256,kb)
metti(vita,next(disegni('167_cabina_telefonica_italiana.png',1,1)),3584,1024,256,512)
for n,p in enumerate(disegni('168_bandiere_fiorentine.png',4,1)): metti(vita,p,3840+(n%2)*128,1024+(n//2)*256,128,256)
for n,p in enumerate(disegni('169_panni_stesi.png',2,2)): metti(vita,p,3584+(n%2)*256,1792+(n//2)*128,256,128)
metti(vita,next(disegni('170_lanterna_fiorentina.png',2,1)),3584,1536,128,256)
out=io.BytesIO();vita.save(out,'WEBP',quality=84)
open('public/facade-sheets/vita.b64','w').write(base64.b64encode(out.getvalue()).decode())
vita.save('/tmp/fsqa/vita.png')

# cripta.b64 (4096x4096): statue (52, 54-57) e stanze dei capitoli (82-86)
cripta=Image.new('RGBA',(4096,4096),(0,0,0,0))
def bordo(p,soglia,passo=5):
 w,h=p.size
 clear(p,[(u,v) for u in range(0,w,passo) for v in (0,h-1)]+[(u,v) for v in range(0,h,passo) for u in (0,w-1)],soglia);return p
for n,(x,y) in zip(('52_david','55_cosimo_primo','54_fontana_del_nettuno','56_perseo','57_ratto_delle_sabine'),((0,0),(1024,0),(2048,0),(3072,0),(0,1024))):
 im=arte(n).resize((1024,1024),Image.LANCZOS)
 viste=[]
 for i in range(4):
  p=bordo(im.crop(((i%2)*512,(i//2)*512,(i%2+1)*512,(i//2+1)*512)),247)
  p=vuoti(p)
  viste.append(p.crop(p.getbbox()))
 k=min(508/max(p.width for p in viste),508/max(p.height for p in viste))
 for i,p in enumerate(viste):
  p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
  cripta.paste(p,(x+(i%2)*512+(512-p.width)//2,y+(i//2)*512+510-p.height))
for n,x in (('82_carta_e_custodia',1024),('85_chiostro',2048),('86_sala_del_ghiaccio',3072)):
 im=arte(n).resize((1024,1024),Image.LANCZOS)
 for i in range(4):
  p=im.crop(((i%2)*512+2,(i//2)*512+2,(i%2+1)*512-2,(i//2+1)*512-2)).resize((512,512),Image.LANCZOS)
  if n.startswith('86') and i==2:p=vuoti(bordo(p,238),236,16,12)
  cripta.paste(p,(x+(i%2)*512,1024+(i//2)*512))
for n,x in (('187_ombre_2006',0),('84_arredi',1536)):
 im=arte(n).resize((1536,1024),Image.LANCZOS)
 for i in range(8):
  p=bordo(im.crop(((i%4)*384,(i//4)*512,(i%4+1)*384,(i//4+1)*512)),240);p=p.crop(p.getbbox())
  k=min(380/p.width,508/p.height);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
  cripta.paste(p,(x+(i%4)*384+(384-p.width)//2,2048+(i//4)*512+510-p.height))
cripta.paste(arte('87_porta_inferno').resize((1024,1024),Image.LANCZOS),(3072,2048))
for n,x,cw,cols in (('88_confraternita',0,384,4),('89_oggetti_soglia',1536,512,2)):
 im=arte(n)
 for i in range(cols*2):
  w,h=im.width//cols,im.height//2
  p=bordo(im.crop(((i%cols)*w,(i//cols)*h,(i%cols+1)*w,(i//cols+1)*h)),246);p=p.crop(p.getbbox())
  k=min((cw-4)/p.width,508/p.height);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
  cripta.paste(p,(x+(i%cols)*cw+(cw-p.width)//2,3072+(i//cols)*512+510-p.height))
def fotogrammi(n,x,y,cw,ch):
 im=arte(n);w,h=im.width//4,im.height//2
 for i in range(8):
  p=bordo(im.crop(((i%4)*w,(i//4)*h,(i%4+1)*w,(i//4+1)*h)),244).resize((cw,ch),Image.LANCZOS);cripta.paste(p,(x+(i%4)*cw,y+(i//4)*ch))
fotogrammi('100_specchio_girevole',2560,3072,256,341)
fotogrammi('99_manovella',3584,3072,128,128)
out=io.BytesIO();cripta.save(out,'WEBP',quality=84)
open('public/facade-sheets/cripta.b64','w').write(base64.b64encode(out.getvalue()).decode())
cripta.save('/tmp/fsqa/cripta.png')

# arredi.b64 (2048x2048): banco e cassetta (105), tavoli (107), colonne e lanterne (108), segni a terra (109),
# presenza (110), soffitti e pareti (111), corte (112)
arredi=Image.new('RGBA',(2048,2048),(0,0,0,0))
def celle(n,cols,rows,cw,ch,dove,soglia=244,ritaglia=True):
 im=arte(n);w,h=im.width//cols,im.height//rows
 for i,(x,y) in enumerate(dove):
  p=bordo(im.crop(((i%cols)*w,(i//cols)*h,(i%cols+1)*w,(i//cols+1)*h)),soglia,3)
  if ritaglia:
   p=p.crop(p.getbbox());k=min((cw-4)/p.width,(ch-4)/p.height);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
   arredi.paste(p,(x+(cw-p.width)//2,y+ch-2-p.height))
  else:arredi.paste(p.resize((cw,ch),Image.LANCZOS),(x,y))
celle('105_banco_e_quadranti',2,2,256,256,[(i*256,0) for i in range(4)])
celle('112_corte_oggetti',2,2,256,256,[(1024+i*256,0) for i in range(4)])
celle('114_tavoli_sotterranei',2,2,384,384,[(i*384,256) for i in range(4)])
# il bianco racchiuso sotto i tavoli
t=arredi.crop((0,256,1536,640));t.putdata([(r,g,b,0 if min(r,g,b)>244 else a) for r,g,b,a in t.getdata()]);arredi.paste(t,(0,256))
celle('108_ponte_e_colonne',4,2,192,256,[((i%4)*192,640+(i//4)*256) for i in range(8)])
celle('109_segni_a_terra',2,2,256,256,[(768+(i%2)*256,640+(i//2)*256) for i in range(4)],ritaglia=False)
celle('110_presenza',4,2,256,341,[((i%4)*256,1152+(i//4)*341) for i in range(8)],ritaglia=False)
m=arte('111_soffitti_e_pareti')
for i in range(4):
 w=m.width//2;arredi.paste(m.crop(((i%2)*w+6,(i//2)*w+6,(i%2+1)*w-6,(i//2+1)*w-6)).resize((384,384),Image.LANCZOS),(1280+(i%2)*384,640+(i//2)*384))
# la volta di ghiaccio (115) della sala del giudizio
arredi.paste(arte('115_volta_di_ghiaccio').resize((384,384),Image.LANCZOS),(1536,256))
out=io.BytesIO();arredi.save(out,'WEBP',quality=85)
open('public/facade-sheets/arredi.b64','w').write(base64.b64encode(out.getvalue()).decode())
arredi.save('/tmp/fsqa/arredi.png')

# leggio, schedario e pozzo da quattro lati (119, righe 2-4): fascia in basso, atlante alto il doppio
alto=Image.new('RGBA',(2048,4096),(0,0,0,0));alto.paste(arredi,(0,0));arredi=alto
m=arte('119_arredi_4_lati').convert('RGBA');cw,ch=m.width//4,m.height//4
def lato(r,v):
 c=m.crop((v*cw,r*ch,(v+1)*cw,(r+1)*ch))
 for xy in [(x,y) for x in range(0,cw,8) for y in (0,ch-1)]+[(x,y) for y in range(0,ch,8) for x in (0,cw-1)]:
  if min(c.getpixel(xy)[:3])>236 and c.getpixel(xy)[3]:ImageDraw.floodfill(c,xy,(255,255,255,0),thresh=28)
 if r==3 or (r==1 and v in (1,3)):  # il libro di fronte ha pagine bianche, da non bucare
  # i vuoti chiusi (traforo del leggio, arco del pozzo) stanno nella metà alta: in basso restano i riflessi della pietra
  su=c.crop((0,0,cw,int(ch*.55)));su.putdata([(a,b,d,0 if min(a,b,d)>236 else e) for a,b,d,e in su.getdata()]);c.paste(su,(0,0))
 return c.crop(c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
for riga,r in enumerate((1,2,3)):
 viste=[lato(r,v) for v in range(4)]
 k=min(500/max(v.height for v in viste),378/max(v.width for v in viste))
 print('119 riga',r,'altezza in cella',round(max(v.height for v in viste)*k))
 for v,p in enumerate(viste):
  p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
  p.putalpha(p.getchannel('A').filter(ImageFilter.MinFilter(3)))
  arredi.alpha_composite(p,(v*384+(384-p.width)//2,2048+riga*512+508-p.height))

# icone degli oggetti da raccogliere (90) nel terzo atlante, 8 per riga da 128
im=arte('90_icone_oggetti_a');w=im.width//4
for i in range(16):
 p=bordo(im.crop(((i%4)*w,(i//4)*w,(i%4+1)*w,(i//4+1)*w)),244,3);p=p.crop(p.getbbox())
 k=124/max(p.size);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
 arredi.paste(p,(1024+(i%8)*128+(128-p.width)//2,1408+(i//8)*128+126-p.height))
out=io.BytesIO();arredi.save(out,'WEBP',quality=85)
open('public/facade-sheets/arredi.b64','w').write(base64.b64encode(out.getvalue()).decode())
arredi.save('/tmp/fsqa/arredi.png')

# Rifinitura: via il bordino bianco dalle sagome e arredi un po' più in ombra, come le stanze.
from PIL import ImageFilter
def ombra(img,riquadri):
 for box in riquadri:
  p=img.crop(box);r,g,b,a=p.split()
  img.paste(Image.merge('RGBA',(r.point(lambda v:int(v*.74)),g.point(lambda v:int(v*.68)),b.point(lambda v:int(v*.62)),a)),box[:2])
for img,nome,buie in ((cripta,'cripta',[(1536,2048,3072,3072),(0,3072,2560,4096)]),
  (arredi,'arredi',[(0,0,1536,256),(0,256,1536,640),(0,640,384,896),(768,640,1024,896)])):
 img.putalpha(img.getchannel('A').filter(ImageFilter.MinFilter(3)))
 ombra(img,buie)
 out=io.BytesIO();img.save(out,'WEBP',quality=85)
 open(f'public/facade-sheets/{nome}.b64','w').write(base64.b64encode(out.getvalue()).decode())
 img.save(f'/tmp/fsqa/{nome}.png')

# capitolo II (113): sportello, neon, scalini, faldone
im=arte('113_inventari_oggetti');w=im.width//2
for i in range(4):
 p=bordo(im.crop(((i%2)*w,(i//2)*w,(i%2+1)*w,(i//2+1)*w)),244,3);p=p.crop(p.getbbox()).resize((256,256),Image.LANCZOS)
 p.putalpha(p.getchannel('A').filter(ImageFilter.MinFilter(3)));arredi.paste(p,(1024+i*256,1664))
ombra(arredi,[(1024,1664,1280,1920),(1536,1664,2048,1920)])
out=io.BytesIO();arredi.save(out,'WEBP',quality=85)
open('public/facade-sheets/arredi.b64','w').write(base64.b64encode(out.getvalue()).decode())
arredi.save('/tmp/fsqa/arredi.png')

# arredo nitido (126): otto oggetti 256x512 nell'ultima fascia libera dell'atlante arredi
nit=Image.open('art/nuovi/126_arredo_nitido.png').convert('RGBA')
for n,box in enumerate(((0,0,512,1024),(512,0,1024,1024),(1024,0,1536,1024),(1536,0,2048,1024),
                        (0,1024,512,2048),(512,1024,1012,2048),(1024,1024,1362,2048),(1396,1024,2048,2048))):
 p=nit.crop(box)
 a,b=p.size
 for s in [(x,y) for x in range(0,a,7) for y in (0,b-1)]+[(x,y) for y in range(0,b,7) for x in (0,a-1)]:
  c=p.getpixel(s)
  if c[3] and min(c[:3])>236: ImageDraw.floodfill(p,s,(0,0,0,0),thresh=28)
 if n==7: p.putdata([(r,g,bl,0 if min(r,g,bl)>243 else al) for r,g,bl,al in p.getdata()]) # bianco fra i raggi
 p=p.crop(p.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
 print('nitido',n,round(p.width/p.height,3))
 arredi.paste(p.resize((256,512),Image.LANCZOS),(n*256,3584))
# staffa della lanterna, neon a soffitto, gabbia della lanterna, lampione/orologio/ombrellone nuovi
for box in ((1800,0,2048,256),(1346,1685,1442,1834),(1479,1458,1526,1526),(0,3584,256,4096),(256,3584,512,4096),(768,3584,1024,4096)):
 buca(arredi,box,240,12)
buca(arredi,(0,1150,1024,1820));buca(arredi,(1820,1535,1890,1575))  # demoni di fumo e manico della lanterna
for box in ((512,3584,768,4096),(1536,3584,1792,4096)): buca(arredi,box,256,12)  # solo la frangia chiara di edicola e fontana
# gente in piazza (171): otto gruppi 256x384 nel riquadro libero, scala unica
gente=list(disegni('171_gente_in_piazza.png',4,2));kg=min(254/max(p.width for p in gente),381/max(p.height for p in gente))
for n,p in enumerate(gente): metti(arredi,p,1536+(n%2)*256,2048+(n//2)*384,256,384,kg)
# i due volti (174, 175): Importuno, Dante asciutto e bagnato, tre caselle 256 libere
from PIL import ImageEnhance
from PIL import ImageChops,ImageFilter
imp=Image.open('art/nuovi/174_importuno.png').convert('RGBA');al=imp.getchannel('A')
g=imp.convert('L')
# il tratto inciso è tenue: si ricava per differenza dalla pietra sfocata e si ripassa
solco=ImageChops.subtract(g.filter(ImageFilter.GaussianBlur(7)),g).point(lambda v:min(255,max(0,v-4)*9)).filter(ImageFilter.MaxFilter(3))
pietra=imp.convert('RGB').point(lambda v:int(v*.78))
pietra.paste((48,30,18),(0,0),solco);imp=pietra.convert("RGBA").crop((150,150,874,874))  # solo il cuore del concio, senza alone
arredi.paste(imp.resize((254,254),Image.LANCZOS),(257,1793))
dv=Image.open('art/nuovi/175_volto_dante.png').convert('RGBA')
for n in (0,1):
 p=dv.crop((n*dv.width//2,0,(n+1)*dv.width//2,dv.height))
 p=p.crop(p.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
 arredi.paste(p.resize((254,254),Image.LANCZOS),(513+n*256,1793))
out=io.BytesIO();arredi.save(out,'WEBP',quality=86)
open('public/facade-sheets/arredi.b64','w').write(base64.b64encode(out.getvalue()).decode())
arredi.save('/tmp/fsqa/arredi.png')

# monumenti fedeli (120-125): quinto atlante 4096x2048, un riquadro 1024 per edificio (fronte, destra, retro, sinistra)
import glob
monu=Image.new('RGBA',(4096,2048),(0,0,0,0))
for i in range(6):
 trovati=glob.glob('art/nuovi/%d_*.png'%(120+i))
 if not trovati:continue
 im=Image.open(trovati[0]).convert('RGBA');w,h=im.width//2,im.height//2
 for f in range(4):
  p=im.crop(((f%2)*w,(f//2)*h,(f%2+1)*w,(f//2+1)*h))
  for s in [(x,y) for x in range(0,w,9) for y in (0,h-1)]+[(x,y) for y in range(0,h,9) for x in (0,w-1)]:
   c=p.getpixel(s)
   if c[3] and min(c[:3])>236: ImageDraw.floodfill(p,s,(0,0,0,0),thresh=30)
  if i==3: # Loggia: dentro ci si cammina, gli archi devono essere vuoti
   dr=ImageDraw.Draw(p)
   archi=(([(188,355),(405,572),(618,787)],388,880),([(1273,1453),(1505,1665)],388,880),
          ([(188,355),(405,572),(618,787)],1358,1848),([(1270,1450),(1505,1665)],1358,1848))[f]
   for x0,x1 in archi[0]:
    a,c,t,g=[v*1.06 for v in (x0,x1,archi[1],archi[2])]
    a-=(f%2)*w;c-=(f%2)*w;t-=(f//2)*h;g-=(f//2)*h
    dr.ellipse((a,t,c,t+(c-a)),fill=(0,0,0,0));dr.rectangle((a,t+(c-a)/2,c,g),fill=(0,0,0,0))
  p=p.crop(p.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()).resize((512,512),Image.LANCZOS)
  monu.paste(p,((i%4)*1024+(f%2)*512,(i//4)*1024+(f//2)*512))
# Bargello: il quadrante "retro" mostra il cortile interno; al suo posto il fianco senza torre.
if glob.glob('art/nuovi/121_*.png'):
 p=monu.crop((1536,0,2048,512));p.paste((0,0,0,0),(0,0,512,189));monu.paste(p,(1024,512))
# bicicletta (133): nel riquadro libero del quinto atlante, senza il bianco fra i raggi
bici=Image.open('art/nuovi/133_rastrelliera.png').convert('RGBA')
bici.putdata([(r,g,b,0 if min(r,g,b)>240 else al) for r,g,b,al in bici.getdata()])
monu.paste(bici.crop(bici.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()).resize((1024,688),Image.LANCZOS),(2048,1024))
# targhe delle vie: lastre di marmo 256x96 nel riquadro libero (3072,1024); i nomi vengono da geometry.js
from PIL import ImageFont
import re,random
nomi=re.findall(r"'([^']+)'",re.search(r'export const plaqueNames=\[(.*?)\];',open('src/geometry.js').read(),re.S).group(1))
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
for n,nome in enumerate(nomi):
 rnd=random.Random(n);t=Image.new('RGBA',(256,96),(226,221,208,255));d=ImageDraw.Draw(t)
 for _ in range(7): # venature
  x,y=rnd.randrange(256),rnd.randrange(96)
  for _ in range(14):
   u,v=x+rnd.randrange(4,16),y+rnd.randrange(-6,7);d.line((x,y,u,v),fill=(204,199,188,255),width=1);x,y=u,v
 d.rectangle((0,0,255,95),outline=(120,110,96,255),width=4);d.rectangle((8,8,247,87),outline=(150,140,122,255),width=2)
 parole=nome.upper().split(' ')
 k=2 if len(parole)>2 and parole[1] in ('DI','DE’','DEI','DEGLI','DELLA','DELLE','DELL’','DEL','DA') else 1
 sopra,sotto=' '.join(parole[:k]),' '.join(parole[k:])
 for testo,cy,corpo in ((sopra,28,24),(sotto,64,34)):
  while ImageFont.truetype(serif,corpo).getlength(testo)>220: corpo-=1
  d.text((128,cy),testo,font=ImageFont.truetype(serif,corpo),fill=(48,42,36,255),anchor='mm')
 monu.paste(t,(3072+(n%4)*256,1024+(n//4)*96))
# insegne dei negozi: tavole dipinte 512x112 sotto la bicicletta (2048,1712), nell'ordine di shopDetails
for n,(nome,fondo) in enumerate((('LIBRERIA',(48,72,52)),('CAFFÈ',(104,42,32)),('EDICOLA',(68,54,36)),('PELLETTERIA',(48,62,78)),('BOTTEGA',(98,66,32)),('OSTERIA',(84,42,40)))):
 rnd=random.Random(100+n);t=Image.new('RGBA',(512,112),fondo+(255,));d=ImageDraw.Draw(t)
 for _ in range(150): # venature del legno
  x,y,l=rnd.randrange(512),rnd.randrange(112),rnd.randrange(20,110);k=rnd.choice((-12,-7,7,10))
  d.line((x,y,x+l,y+rnd.randrange(-1,2)),fill=tuple(max(0,c+k) for c in fondo)+(255,),width=1)
 oro=(228,196,122,255)
 d.rectangle((0,0,511,111),outline=(38,26,18,255),width=7);d.rectangle((13,13,498,98),outline=oro,width=3)
 corpo=62
 while ImageFont.truetype(serif,corpo).getlength(nome)>400: corpo-=1
 f=ImageFont.truetype(serif,corpo)
 d.text((259,59),nome,font=f,fill=(30,20,14,255),anchor='mm');d.text((256,56),nome,font=f,fill=oro,anchor='mm')
 for x in (32,480): d.polygon(((x,46),(x+8,56),(x,66),(x-8,56)),fill=oro)
 monu.paste(t,(2048+(n%2)*512,1712+(n//2)*112))
# treno (173) nella metà bassa: l'atlante raddoppia, lo shader dimezza la v dei monumenti
alto=Image.new('RGBA',(4096,4096),(0,0,0,0));alto.paste(monu,(0,0));monu=alto
tr=Image.open('art/nuovi/173_treno_viste.png').convert('RGBA');kx=tr.width/1872;ky=tr.height/1024
def vagone(box,x,y,w,h):
 p=tr.crop((round(box[0]*kx),round(box[1]*ky),round(box[2]*kx),round(box[3]*ky)))
 p=p.crop(p.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
 monu.paste(p.resize((w,h),Image.LANCZOS),(x,y))
lamp=Image.open('art/nuovi/178_lampione_fiorentino.png').convert('RGBA')
lamp=lamp.crop(lamp.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
lamp=lamp.resize((round(lamp.width*1022/lamp.height),1022),Image.LANCZOS)
monu.paste(lamp,(3072+(256-lamp.width)//2,2049))
# pulsanti (176) e oggetti (177) dell'interfaccia
import json as _json
def url(p,l):
 b=io.BytesIO();p.thumbnail((l,l),Image.LANCZOS);p.save(b,'WEBP',quality=88);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def griglia(name,l):
 im=Image.open('art/nuovi/'+name).convert('RGBA');w,h=im.width//4,im.height//2
 for n in range(8):
  p=im.crop(((n%4)*w,(n//4)*h,(n%4+1)*w,(n//4+1)*h))
  yield url(p.crop(p.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox()),l)
ui={'btn':list(griglia('176_pulsanti.png',168)),'item':dict(zip(('biglietti','telefono','chiaveauto','giornale','fotografia','foglietto','torciaoggi','acqua'),griglia('177_oggetti_inventario.png',128)))}
open('public/facade-sheets/interfaccia.json','w').write(_json.dumps(ui))
vagone((920,100,1872,420),0,2048,2048,576)      # fiancata lunga
vagone((1010,560,1800,1010),0,2624,1152,576)    # fiancata con la porta
vagone((320,10,660,500),2048,2048,384,608)      # testa
vagone((320,520,660,1015),2432,2048,384,608)    # coda
# mobili dei sotterranei (206): 16 facce piatte da 256, riga r a partire da x=r*1024, y=3328
_m=Image.open('art/nuovi/206_mobili_facce.png').convert('RGBA');_lato=_m.width//4
for r in range(4):
 for c in range(4):
  t=_m.crop((c*_lato,r*_lato,(c+1)*_lato,(r+1)*_lato))
  px=t.load()
  for j in range(t.height):
   for i in range(t.width):
    R,G,B,A=px[i,j]
    if R>100 and B>100 and R>G*1.3 and B>G*1.3: px[i,j]=(R,G,B,0)
  t=t.crop(t.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
  monu.paste(t.resize((256,256),Image.LANCZOS),(r*1024+c*256,3328))
# la borsa di Giulia (215), ritagliata dal selciato, per posarla sul piazzale
def borsa():
 import numpy as np,cv2
 a=np.array(Image.open('art/nuovi/215_borsa_giulia.png').convert('RGB').resize((768,512),Image.LANCZOS))
 m=np.zeros(a.shape[:2],np.uint8)
 cv2.grabCut(a[...,::-1].copy(),m,(8,6,752,500),np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_RECT)
 p=Image.fromarray(np.dstack([a,np.where((m==1)|(m==3),255,0).astype(np.uint8)]))
 p=p.crop(p.getbbox());p.thumbnail((250,250),Image.LANCZOS)
 monu.paste(p,(3840+(256-p.width)//2,3840+(256-p.height)//2))
 p.save('/tmp/fsqa/borsa.png')
borsa()
out=io.BytesIO();monu.save(out,'WEBP',quality=88)
open('public/facade-sheets/monumenti.b64','w').write(base64.b64encode(out.getvalue()).decode())
monu.save('/tmp/fsqa/monumenti.png')

# nicchia della corte (164) e segno della Soglia (194) nei riquadri liberi dell'atlante della cripta
cripta=Image.open('/tmp/fsqa/cripta.png').convert('RGBA')
n=arte('164_nicchia_corte');n=n.crop(n.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()).resize((342,512),Image.LANCZOS)
cripta.paste(n,(3584,3328))
s=arte('194_segno_soglia');s=s.crop(s.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox());s.thumbnail((252,252),Image.LANCZOS)
alfa=s.getchannel('A').filter(ImageFilter.MaxFilter(3)).point(lambda v:int(v*.8));s=Image.new('RGBA',s.size,(198,180,148,0));s.putalpha(alfa)
cripta.paste(s,(3328+(256-s.width)//2,3840+(256-s.height)//2))
out=io.BytesIO();cripta.save(out,'WEBP',quality=85)
open('public/facade-sheets/cripta.b64','w').write(base64.b64encode(out.getvalue()).decode())
cripta.save('/tmp/fsqa/cripta.png')
