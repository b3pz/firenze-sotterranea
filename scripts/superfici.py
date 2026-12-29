# Superfici dipinte (public/illustrated/surfaces.b64), 2048x1024:
# a sinistra le quattro originali, a destra cordolo (197), vernice (198), tettoia (196) e volta (199).
import base64,io
from PIL import Image
path='public/illustrated/surfaces.b64'
old=Image.open(io.BytesIO(base64.b64decode(open(path).read()))).convert('RGB').crop((0,0,1024,1024))
out=Image.new('RGB',(2048,1024));out.paste(old,(0,0))
def arte(n):return Image.open(f'art/nuovi/{n}.png').convert('RGB')
c=arte('197_cordolo').resize((512,128),Image.LANCZOS)
for i in range(4):out.paste(c,(1024,i*128))
for n,xy in (('198_vernice_strada',(1536,0)),('196_tettoia_stazione',(1024,512)),('199_volta_corte',(1536,512))):
    out.paste(arte(n).resize((512,512),Image.LANCZOS),xy)
buf=io.BytesIO();out.save(buf,'JPEG',quality=86)
open(path,'w').write(base64.b64encode(buf.getvalue()).decode())
