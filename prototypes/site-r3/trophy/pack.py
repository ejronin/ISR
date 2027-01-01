# Packs the rendered statuettes into the AWARD_ART block of js/public-ia.js.  pack.py STILL_DIR SPIN_DIR public-ia.js
from PIL import Image
import glob,os,io,sys,base64,re
still,spin,target=sys.argv[1:4]; names=sorted(os.path.basename(p)[:-4] for p in glob.glob(still+'/*.png')); ims={n:Image.open(f'{still}/{n}.png') for n in names}
bb=[ims[n].getbbox() for n in names if n!='fly']; w,h=ims['bull'].size; box=(min(b[0] for b in bb)-4,0,max(b[2] for b in bb)+4,max(b[3] for b in bb)); fr=[b/s for b,s in zip(box,(w,h,w,h))]
def cut(im,width):
    a=im.crop([round(f*s) for f,s in zip(fr,(im.width,im.height)*2)]); return a.resize((width,round(a.height*width/a.width)),Image.LANCZOS)
def uri(o): return 'data:image/avif;base64,'+base64.b64encode(o.getvalue()).decode()
art={}
for n in names:
    im=ims[n].crop(ims[n].getbbox()).resize((64,round(64*(lambda b:(b[3]-b[1])/(b[2]-b[0]))(ims[n].getbbox()))),Image.LANCZOS) if n=='fly' else cut(ims[n],600 if n=='tank' else 440)
    o=io.BytesIO(); im.save(o,'AVIF',quality=48,speed=2); art[n]=uri(o)
    if n=='tank': size=im.size
f=[cut(Image.open(p),300) for p in sorted(glob.glob(spin+'/tank-*.png'))]; o=io.BytesIO(); f[0].save(o,'AVIF',save_all=True,append_images=f[1:],duration=90,quality=40,speed=3); art['tankSpin']=uri(o)
block='  // AWARD_ART start: 3D renders packed by prototypes/site-r3/trophy/pack.py. Do not edit by hand.\n  const AWARD_ART = Object.freeze({\n'+',\n'.join(f"    {k}: '{v}'" for k,v in art.items())+'\n  });\n  // AWARD_ART end\n'
s=open(target,encoding='utf8').read(); s=re.sub(r'  // AWARD_ART start[\s\S]*?// AWARD_ART end\n',lambda m:block,s); assert 'AWARD_ART start' in s; open(target,'w',encoding='utf8',newline='').write(s)
print(size,len(block),{k:len(v) for k,v in art.items()})
m=Image.new('RGB',(size[0]*4,size[1]),(31,47,53))
for i,n in enumerate(('bull','ship','tank','calculator')): a=cut(ims[n],440); m.paste(a,(i*440,0),a)
m.save(os.path.join(still,'..','sheet.png'))
