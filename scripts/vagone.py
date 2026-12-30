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
def smagra(im):
 # via l'orlo violetto: due pixel di contorno
 a=np.array(im);p=a[...,3]>0
 for s in ((1,0),(-1,0),(2,0),(-2,0),(0,1),(0,-1),(0,2),(0,-2)):a[~np.roll(p,s,(1,0)),3]=0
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
cose=celle('221_vagone_cose',3,2)
tavolo=arte('225_tavolino_dall_alto').crop((52,66,1528,958))
# angoli tondi del piano
from PIL import ImageDraw
m=Image.new('L',tavolo.size,0);ImageDraw.Draw(m).rounded_rectangle((0,0,tavolo.width-1,tavolo.height-1),radius=110,fill=255);tavolo.putalpha(m)
def giacca():
 # il cappotto, staccato dal disegno del sedile di fronte
 import cv2
 im=np.array(buca(arte('226_sedile_di_fronte')));rgb=cv2.cvtColor(im[...,:3],cv2.COLOR_RGB2BGR)
 P=np.array([(815,352),(892,418),(942,488),(946,772),(912,800),(912,950),(860,968),(803,985),(752,1150),(700,1172),(668,1248),(560,1252),(452,1215),(448,1128),(388,1104),(418,1005),(462,962),(385,952),(344,925),(352,890),(440,838),(498,778),(540,648),(618,498),(690,418),(752,368)],np.int32)
 fuori=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(fuori,[P],255)
 m=np.where(fuori>0,cv2.GC_PR_FGD,cv2.GC_BGD).astype(np.uint8)
 m[cv2.erode(fuori,np.ones((41,41),np.uint8))>0]=cv2.GC_FGD
 bg=np.zeros((1,65));fg=np.zeros((1,65));cv2.grabCut(rgb,m,None,bg,fg,4,cv2.GC_INIT_WITH_MASK)
 im[...,3]=np.where((m==cv2.GC_FGD)|(m==cv2.GC_PR_FGD),im[...,3],0)
 return url(Image.fromarray(im).crop((330,340,960,1260)),(420,613))
def seduto(n):
 # quattro viste in fila; i piedi vanno alla stessa riga (752 di 768)
 im=smagra(buca(arte(n)));b=im.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox()
 t=Image.new('RGBA',im.size,(0,0,0,0));t.paste(im,(0,752-b[3]),im)
 return url(t,(1024,384))
out={'parete':url(buca(arte('219_vagone_parete')),(1024,384)),'porta':url(buca(arte('223_vagone_porta')),(512,768)),
 'pavimento':url(ps.crop((0,0,w,ps.height)),(512,512)),'soffitto':url(ps.crop((w,0,2*w,ps.height)),(512,512)),
 'paesaggio':url(arte('224_paesaggio_scorrimento'),(2048,512)),'tavolo':url(tavolo,(512,320)),
 # il foglio dei sedili intero: il gioco ne ritaglia le facce dei sedili veri
 'sedili':url(smagra(buca(arte('220_vagone_sedili'))).crop((0,440,2048,1024))),'giacca':giacca(),
 'signora':seduto('227_seduta_signora'),'studente':seduto('228_seduto_studente'),'pendolare':seduto('229_seduto_pendolare'),
 'ragazza':seduto('230_seduta_ragazza'),'turista':seduto('231_seduto_turista'),
 'cappotto':taglio(cose[0],256),'fascicolo':taglio(cose[1],256),'telefono':taglio(cose[2],256),'cartolina':taglio(cose[3],256),'nota':taglio(cose[4],256)}
open('public/facade-sheets/vagone.json','w').write(json.dumps(out,separators=(',',':')))
print({k:len(v)//1024 for k,v in out.items()})
