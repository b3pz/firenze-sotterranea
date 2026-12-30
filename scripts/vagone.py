# Il vagone del prologo (219-226): public/facade-sheets/vagone.json
import base64,io,json
import numpy as np
from PIL import Image
def arte(n):return Image.open('art/nuovi/'+n+'.png').convert('RGBA')
def buca(im):
 a=np.array(im);r,g,b=(a[...,i].astype(int) for i in range(3))
 m=(r>150)&(b>150)&(g<120)&(np.minimum(r,b)-g>70);a[m,3]=0
 # l'orlo violaceo lasciato dal ritaglio
 orlo=(~m)&(np.minimum(r,b)-g>25)&(np.abs(r-b)<70)
 vicino=m.copy()
 for s in ((1,0),(-1,0),(2,0),(-2,0),(0,1),(0,-1),(0,2),(0,-2)):vicino|=np.roll(m,s,(1,0))
 a[orlo&vicino,3]=0
 return Image.fromarray(a)
def url(im,size=None,q=85):
 if size:im=im.resize(size,Image.LANCZOS)
 b=io.BytesIO();im.save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def taglio(p,lato=512):
 p=p.crop(p.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox());p.thumbnail((lato,lato),Image.LANCZOS);return url(p)
def celle(n,cols,rows):
 im=buca(arte(n));w,h=im.width//cols,im.height//rows
 return [im.crop(((i%cols)*w,(i//cols)*h,(i%cols+1)*w,(i//cols+1)*h)) for i in range(cols*rows)]
ps=arte('222_vagone_pavimento_soffitto');w=ps.width//2
sedili=celle('220_vagone_sedili',4,1);cose=celle('221_vagone_cose',3,2)
tavolo=arte('225_tavolino_dall_alto').crop((52,66,1528,958))
# angoli tondi del piano
from PIL import ImageDraw
m=Image.new('L',tavolo.size,0);ImageDraw.Draw(m).rounded_rectangle((0,0,tavolo.width-1,tavolo.height-1),radius=110,fill=255);tavolo.putalpha(m)
out={'parete':url(buca(arte('219_vagone_parete')),(1024,384)),'porta':url(buca(arte('223_vagone_porta')),(512,768)),
 'pavimento':url(ps.crop((0,0,w,ps.height)),(512,512)),'soffitto':url(ps.crop((w,0,2*w,ps.height)),(512,512)),
 'paesaggio':url(arte('224_paesaggio_scorrimento'),(2048,512)),'tavolo':url(tavolo,(512,320)),
 'davanti':taglio(sedili[0]),'fianco':taglio(sedili[1]),'dietro':taglio(sedili[2]),'fianco2':taglio(sedili[3]),
 'fronte':taglio(buca(arte('226_sedile_di_fronte')),768),
 'cappotto':taglio(cose[0],256),'fascicolo':taglio(cose[1],256),'telefono':taglio(cose[2],256),'cartolina':taglio(cose[3],256),'nota':taglio(cose[4],256)}
open('public/facade-sheets/vagone.json','w').write(json.dumps(out,separators=(',',':')))
print({k:len(v)//1024 for k,v in out.items()})
