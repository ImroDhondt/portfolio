"""Rebuilds the real Ghost Haunter map (map/Map.json) from the game's repository."""
from lib import *
import json
SRC=os.environ.get('GHOST_MAP','Map.json') # map/Map.json of the Ghost Haunter repository
def load(zones,origin,scale=.1,skip=()):
    d=json.load(open(SRC))['instances']; mats={}; lights=[]; byp={i['path']:i for i in d}; objs=[]
    # Roblox is Y up; Blender is Z up. (x,y,z) -> (x,-z,y) and look from -Y.
    C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
    def material(i):
        c='%02x%02x%02x'%tuple(i['color']); k=(c,i['mat'],round(i.get('tr',0),1))
        if k not in mats:
            m=i['mat']; h=[int(c[j:j+2],16) for j in(0,2,4)]; d2='%02x%02x%02x'%tuple(int(x*.62) for x in h)
            if m=='Neon': q=mat('neon'+c,c,.3,emit=3.2*(1-i.get('tr',0)*.7),emitcol=c)
            elif m in('Wood','WoodPlanks'): q=mat('wood'+c,c,.7,bump=.5,bscale=9,color2=d2)
            elif m in('Slate','Cobblestone','Concrete','Brick'): q=mat('stone'+c,c,.8,bump=.9,bscale=6,color2=d2)
            elif m=='Grass': q=mat('grass'+c,c,.95,bump=1,bscale=14,color2=d2)
            elif m=='Metal': q=mat('metal'+c,c,.35,.9)
            elif m=='ForceField': q=mat('ff'+c,c,.2,alpha=.12,emit=.3)
            else: q=mat('plain'+c,c,.62,bump=.25,bscale=7,color2='%02x%02x%02x'%tuple(int(x*.8) for x in h))
            mats[k]=q
        return mats[k]
    for i in d:
        if not any(z in i['path'] for z in zones) or any(x in i['path'] for x in skip): continue
        if i['c']=='PointLight':
            p=byp.get(i['p'])
            if p: lights.append((p['cf'][:3],i))
            continue
        if 'size' not in i or i.get('tr',0)>.93: continue
        cf=i['cf']; P=C@Vector(cf[:3]); R=C@Matrix((cf[3:6],cf[6:9],cf[9:12]))
        s=Vector(i['size']); P=(P-Vector(origin))*scale; m=material(i); n=i['n']
        if i.get('shape')=='Ball': o=ball((0,0,0),.5,m,40)
        elif i.get('shape')=='Cylinder': o=cyl((0,0,0),.5,1,m,v=64,bevel=0); R=R@Matrix(((0,0,1),(0,1,0),(-1,0,0)))@Matrix.Identity(3); s=Vector((s[2],s[1],s[0]))
        elif 'Gable' in n or i['c']=='WedgePart':
            w=i['c']=='WedgePart'
            def b(bm):
                a=[(-.5,-.5),( .5,-.5),(0,.5)] if s.x>s.z else None
                if w: v=[(x,y,z) for x in(-.5,.5) for y,z in((-.5,-.5),(-.5,.5),(.5,.5))]
                elif a: v=[(x,y,z) for z in(-.5,.5) for x,y in a]
                else: v=[(x,y,z) for x in(-.5,.5) for z,y in((-.5,-.5),(.5,-.5),(0,.5))]
                v=[bm.verts.new(q) for q in v]; [bm.faces.new([v[k] for k in f]) for f in((0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0))]
            import lib; o=lib._add(lib._mesh(('gab',w,s.x>s.z),m,b,False),(0,0,0),(0,0,0),m)
        else: o=box((0,0,0),(1,1,1),m,bevel=0)
        o.matrix_world=Matrix.Translation(P)@R.to_4x4()@Matrix.Diagonal((*(s*scale),1)); o['path']=i['path']; objs.append(o)
        if i['c']!='Part' or i.get('shape') in(None,'Block'):
            if min(s)*scale>.02 and 'Gable' not in n: b=o.modifiers.new('b','BEVEL'); b.width=.012; b.segments=2; b.offset_type='ABSOLUTE' if False else 'OFFSET'
    for p,l in lights:
        P=(C@Vector(p)-Vector(origin))*scale; c='%02x%02x%02x'%tuple(int(x) for x in l['color']); point(P,6*l['brightness'],c,.08)
    print('MAP',len(objs),len(lights)); return objs
