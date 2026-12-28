# Ritratti dei dialoghi: mezzo busto ritagliato dai personaggi 25-28 (poi 92-94).
from PIL import Image
import base64,io,json
FILE={'vanni':'26_elena_vanni','neri':'27_paolo_neri','vieri':'28_leone_vieri','andrea':'25_andrea_rinaldi'}
out={}
for k,n in FILE.items():
 im=Image.open(f'art/nuovi/{n}.png').convert('RGBA')
 white=Image.new('RGBA',im.size,(255,255,255,255));white.alpha_composite(im)
 white=white.crop((0,0,im.width//4,im.height//5))  # la prima posa di fronte
 box=white.convert('L').point(lambda v:255 if v<244 else 0).getbbox()
 h=box[3]-box[1];side=int(h*.36);cx=(box[0]+box[2])//2
 p=white.crop((cx-side//2,box[1],cx+side//2,box[1]+side)).resize((192,192),Image.LANCZOS)
 buf=io.BytesIO();p.convert('RGB').save(buf,'WEBP',quality=86)
 out[k]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
open('src/ui-art.js','w').write('// Generato da scripts/ritratti.py\nexport const PORTRAITS='+json.dumps(out)+';\n')
sheet=Image.new('RGB',(768,192))
for i,v in enumerate(out.values()):sheet.paste(Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))),(i*192,0))
sheet.save('/tmp/fsqa/ritratti.jpg')
