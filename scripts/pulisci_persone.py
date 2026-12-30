# Via il bianco rimasto nelle persone: fra braccio e busto e fra i capelli.
# Lavora sui fogli già composti (ui-art.js, public/actors, crowd). Da rilanciare dopo ritratti.py o personaggi.py.
import base64,io,re
import numpy as np,cv2
from PIL import Image
def pulisci(im,soglia=244,orlo=True):
 a=np.array(im.convert('RGBA'));v=a[...,:3].astype(int);lo=v.min(2);sp=v.max(2)-lo
 bianco=((lo>=soglia)&(sp<=14)&(a[...,3]>40)).astype(np.uint8)
 n,l,s,_=cv2.connectedComponentsWithStats(bianco,4)
 togli=np.isin(l,np.where(s[:,4]>=8)[0][1:] if n>1 else [])&(bianco>0)
 if orlo:
  for _ in range(3):
   fuori=(togli|(a[...,3]<60)).astype(np.uint8)
   togli|=(cv2.dilate(fuori,np.ones((3,3),np.uint8))>0)&(lo>=196)&(sp<=42)&(a[...,3]>0)
 a[togli&(a[...,3]>0),3]=0
 return Image.fromarray(a)
def apri(b64):return Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGBA')
def scrivi(im,fmt,**kw):
 b=io.BytesIO();im.save(b,fmt,**kw);return base64.b64encode(b.getvalue()).decode()
f='src/ui-art.js';s=open(f).read()
for k in ('PEOPLE_ART','INFORMANTS_ART'):
 m=re.search('export const %s="data:image/webp;base64,([^"]+)"'%k,s)
 im=pulisci(apri(m.group(1)));im.save('/tmp/fsqa/%s.png'%k)
 s=s[:m.start(1)]+scrivi(im,'WEBP',quality=88)+s[m.end(1):]
open(f,'w').write(s)
nomi='padre teresa nico sara addetto pendolare studentessa anziano turista commerciante vigile vanni neri vieri poliziotto scientifica soglia'.split()
for f in ['public/actors/%s.b64'%n for n in nomi]+['public/illustrated/crowd.b64']:
 # la tuta bianca della scientifica è bianca davvero
 if 'scientifica' in f:continue
 im=pulisci(apri(open(f).read()))
 open(f,'w').write(scrivi(im.quantize(256,method=Image.Quantize.FASTOCTREE),'PNG'))
