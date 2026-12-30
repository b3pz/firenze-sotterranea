# Disegni del prologo (210-215) per le schermate di dialogo: public/facade-sheets/prologo.json
import base64,io,json
from PIL import Image
def arte(n):return Image.open('art/nuovi/'+n+'.png').convert('RGBA')
def url(im,w=None,q=84):
 if w and im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
 b=io.BytesIO();im.save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def senza_magenta(p):
 p.putdata([(r,g,b,0 if r>170 and b>170 and g<110 else a) for r,g,b,a in p.getdata()]);return p
def celle(n,cols,rows):
 im=arte(n);w,h=im.width//cols,im.height//rows
 for i in range(cols*rows):
  p=senza_magenta(im.crop(((i%cols)*w,(i//cols)*h,(i%cols+1)*w,(i//cols+1)*h)));yield p.crop(p.getbbox())
def icona(p,lato=200):p.thumbnail((lato,lato),Image.LANCZOS);return url(p)
# il paesaggio sta dietro il vetro del finestrino
treno=senza_magenta(arte('210_treno_interno'));vista=arte('211_firenze_dal_treno')
dietro=Image.new('RGBA',treno.size,(40,30,20,255))
v=vista.resize((1000,375),Image.LANCZOS);dietro.paste(v,(-60,40));dietro.alpha_composite(treno)
docs=list(celle('212_documenti',3,2));capo=list(celle('214_cappotto_bottone',2,1))
out={'treno':url(dietro,960),'firenze':url(vista,1280),'ricordo':url(arte('213_ricordo_lucia'),960),
 'borsa':url(arte('215_borsa_giulia'),960),'foto':url(docs[4].copy(),420),
 'fascicolo':icona(docs[0]),'nota':icona(docs[1]),'telefono':icona(docs[2]),'cartolina':icona(docs[3]),
 'cappotto':icona(capo[0]),'bottone':icona(capo[1])}
open('public/facade-sheets/prologo.json','w').write(json.dumps(out,separators=(',',':')))
print({k:len(v)//1024 for k,v in out.items()})
