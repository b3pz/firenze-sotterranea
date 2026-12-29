# Superfici dipinte (public/illustrated/surfaces.b64), 2048x1024:
# a sinistra le quattro originali, a destra cordolo (197), vernice (198), tettoia (196) e volta (199).
import base64,io
from PIL import Image,ImageDraw,ImageChops,ImageFilter
path='public/illustrated/surfaces.b64'
old=Image.open(io.BytesIO(base64.b64decode(open(path).read()))).convert('RGB').crop((0,0,1024,1024))
out=Image.new('RGBA',(2048,4096),(0,0,0,0));out.paste(old,(0,0))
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
# botteghe (209), negozianti (207) e clienti (208) interi, galoppo (205)
def senza_magenta(n):
    im=arte(n).convert('RGBA');r,g,b,al=im.split()
    mag=ImageChops.subtract(ImageChops.darker(r,b),g).point(lambda v:255 if v>60 else 0)
    im.putalpha(ImageChops.subtract(al,mag).filter(ImageFilter.MinFilter(3)));return im
fondi=arte('209_fondi_botteghe').convert('RGBA');fw,fh=fondi.width//2,fondi.height//3
for i in range(6):
    out.paste(fondi.crop(((i%2)*fw+4,(i//2)*fh+4,(i%2+1)*fw-4,(i//2+1)*fh-4)).resize((512,342),Image.LANCZOS),((i%4)*512,2048+(i//4)*342))
for k,n in enumerate(('207_negozianti_interi','208_clienti')):
    im=senza_magenta(n)
    box=im.getchannel('A').getbbox();w=im.width//6
    for i in range(6):
        out.paste(im.crop((i*w,box[1],(i+1)*w,box[3])).resize((170,682),Image.LANCZOS),(k*1024+i*170,3414))
g=senza_magenta('205_cavallo_galoppo');cw,ch=g.width//4,g.height//3
for r in range(3):
    righe=[g.crop((c*cw,r*ch,(c+1)*cw,(r+1)*ch)) for c in range(4)]
    bb=[q.getchannel('A').getbbox() for q in righe]
    x0,y0,x1,y1=min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb)
    for c,q in enumerate(righe):
        p=q.crop((x0,y0,x1,y1));k=min(380/p.width,225/p.height);p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
        out.paste(p,(c*384+(384-p.width)//2,2732+r*227+226-p.height))
buf=io.BytesIO();out.save(buf,'WEBP',quality=88)
open(path,'w').write(base64.b64encode(buf.getvalue()).decode())
