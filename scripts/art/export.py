"""Turns the renders into web assets: python export.py"""
import os,sys,numpy as np
from PIL import Image
MAP={'edge-case':'edge','keepers-of-conflict':'keepers','ghost-haunter-incremental':'ghost','freeze-or-sneeze':'freeze','howestprime':'howest','adria':'adria','qhse-platform':'qhse'}
D='../../public/art/'
for slug,n in MAP.items():
    o=D+slug+'/'; os.makedirs(o,exist_ok=True); p=lambda k:f'out/{n}_{k}.png'
    final=os.path.exists(p('plate'))
    if final: plate=Image.open(p('plate')).convert('RGB'); hero=Image.open(p('hero')).convert('RGBA'); g=np.asarray(Image.open(p('depth')).convert('RGB').resize((640,360)),float)[...,0]; depth=Image.fromarray(np.clip(g,0,255).astype('uint8'))
    else:
        f=f'out/d_{n}_full.png'
        if not os.path.exists(f): continue
        plate=Image.open(f).convert('RGB'); hero=Image.new('RGBA',plate.size,(0,0,0,0)); depth=Image.new('L',(640,360),40)
    plate=plate.resize((1600,900),3); hero=hero.resize((1600,900),3)
    cw=732; cx=800; box=(cx-cw//2,0,cx+cw//2,900)
    def save(im,name,size,q): im.resize(size,Image.LANCZOS).save(o+name+'.webp',quality=q,method=6)
    save(plate,'wide',(1600,900),82); save(hero,'wide-hero',(1600,900),86); save(plate,'small',(800,450),80); save(hero,'small-hero',(800,450),84)
    save(plate.crop(box),'card',(732,900),84); save(hero.crop(box),'card-hero',(732,900),88); pw=880; b2=(cx-pw//2,0,cx+pw//2,900); pop=hero.crop(b2); a=np.asarray(pop).astype(float); fx=np.clip(np.minimum(np.arange(pw),np.arange(pw)[::-1])/70,0,1); fy=np.clip(np.arange(900)[::-1]/60,0,1); fy2=np.clip(np.arange(900)/14,0,1); a[...,3]*=(fx*fx*(3-2*fx))[None,:]*(fy*fy*(3-2*fy))[:,None]*fy2[:,None]; save(Image.fromarray(a.astype('uint8'),'RGBA'),'card-pop',(880,900),86); save(depth,'depth',(640,360),80)
    full=plate.copy(); full.paste(hero,(0,0),hero); save(full,'full',(1600,900),80); save(full.crop(box),'card-full',(488,600),80)
    print(slug,'final' if final else 'draft',sum(os.path.getsize(o+f) for f in os.listdir(o))//1024,'KB')
