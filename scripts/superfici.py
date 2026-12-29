# Superfici dipinte (public/illustrated/surfaces.b64), 2048x1024:
# a sinistra le quattro originali, a destra cordolo (197), vernice (198), tettoia (196) e volta (199).
import base64,io
from PIL import Image,ImageDraw
path='public/illustrated/surfaces.b64'
old=Image.open(io.BytesIO(base64.b64decode(open(path).read()))).convert('RGB').crop((0,0,1024,1024))
out=Image.new('RGB',(2048,2048));out.paste(old,(0,0))
def arte(n):return Image.open(f'art/nuovi/{n}.png').convert('RGB')
c=arte('197_cordolo').resize((512,128),Image.LANCZOS)
for i in range(4):out.paste(c,(1024,i*128))
for n,xy in (('198_vernice_strada',(1536,0)),('196_tettoia_stazione',(1024,512)),('199_volta_corte',(1536,512))):
    out.paste(arte(n).resize((512,512),Image.LANCZOS),xy)
# sotto: muro della stazione (201), i tre fronti (202) e i sei interni (203, 204)
muro=arte('201_muro_stazione').resize((512,512),Image.LANCZOS);out.paste(muro,(0,1024))
chiaro=muro.getpixel((256,60))
f=arte('202_fronti_stazione');w=f.width//3
for i in range(3):
    p=f.crop((i*w,0,(i+1)*w,f.height))
    box=p.convert('L').point(lambda v:255 if v<235 else 0).getbbox();p=p.crop(box)
    for s in [(0,0),(p.width//2,0),(p.width-1,0),(4,p.height//8),(p.width-5,p.height//8)]:
        if min(p.getpixel(s))>232: ImageDraw.floodfill(p,s,chiaro,thresh=30)
    out.paste(p.resize((512,512),Image.LANCZOS),(512+i*512,1024))
a=arte('203_interni_a');b=arte('204_interni_b');aw,ah=a.width//2,a.height//2
parti=[a.crop((c*aw+3,r*ah+3,(c+1)*aw-3,(r+1)*ah-3)) for r in range(2) for c in range(2)]
parti+=[b.crop((0,0,b.width//2-3,b.height)),b.crop((b.width//2+3,0,b.width,b.height))]
for i,p in enumerate(parti):
    # in formato 2:1, tenendo banco e volto
    h=p.width//2;y=max(0,min(p.height-h,int(p.height*(.03 if i==3 else .10 if i<4 else .17))))
    out.paste(p.crop((0,y,p.width,y+h)).resize((512,256),Image.LANCZOS),((i%4)*512,1536+(i//4)*256))
buf=io.BytesIO();out.save(buf,'JPEG',quality=86)
open(path,'w').write(base64.b64encode(buf.getvalue()).decode())
