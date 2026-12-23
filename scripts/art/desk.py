"""Imro's desk: the figures of all seven projects around one laptop."""
from lib import *
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
def model(file,end,make):
    """Runs a project script up to `end` and builds its figure."""
    src=open(HERE+file).read(); src=src[:src.index(end)]
    src='\n'.join(l for l in src.split('\n') if not l.startswith('s=reset'))
    ns=dict(globals()); exec(compile(src,file,'exec'),ns)
    return group(ns[make])
def bounds(objs):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P=[]
    for o in objs:
        if o.type not in('MESH','CURVE') or o.hide_render or o.location.z<-100: continue
        e=o.evaluated_get(dg); P+=[e.matrix_world@Vector(c) for c in e.bound_box]
    return Vector([min(p[i] for p in P) for i in range(3)]),Vector([max(p[i] for p in P) for i in range(3)])
def stand(objs,h,at,rot=(0,0,0)):
    """Scales a figure to height h and puts its lowest point on `at`."""
    e=place(objs,(0,0,0),rot,1); a,b=bounds(objs); k=h/(b.z-a.z); e.scale=(k,)*3
    c=(a+b)/2; e.location=(at[0]-c.x*k,at[1]-c.y*k,at[2]-a.z*k); return e
s=reset(4)
# the ghost first: its cloth simulation must not meet the other figures
src=open(HERE+'ghost_cloth.py').read(); a=src.index('cloth=mat('); b=src.index('# ground'); exec(src[a:b]); s.frame_set(45); ghost_e=em
gb=bounds([o for o in ghost_e.children_recursive]); k=2.0/(gb[1].z-gb[0].z); ghost_e.scale=(k,)*3; ghost_e.rotation_euler=(math.radians(4),math.radians(-6),math.radians(20)); ghost_e.location=(-1.35,1.3,1.95)
hero=[ghost_e]
hero.append(stand(model('edge.py','b=place(group(bug))','bug'),2.0,(.42,.12,1.62),(math.radians(-20),math.radians(12),math.radians(6))))
hero.append(stand(model('sprout.py','h=place(group(doctor)','doctor'),2.3,(-1.62,-1.15,0),(0,0,math.radians(20))))
hero.append(stand(model('qhse.py','h=place(group(helmet)','helmet'),1.35,(1.55,-1.25,.36),(math.radians(6),0,math.radians(-26))))
hero.append(stand(model('keepers.py','h=place(group(sword)','sword'),4.1,(1.5,.95,.05),(math.radians(3),math.radians(-9),math.radians(-14))))
hotel=stand(model('adria.py','h=place(group(hotel)','hotel'),3.1,(2.35,1.9,0),(0,0,math.radians(-22))); hero.append(hotel)
hero.append(stand(model('howest.py','r=place(group(reel)','reel'),2.3,(-2.0,.9,0),(math.radians(78),0,math.radians(24))))
world('#0a2a30',.35)
# laptop
alu=mat('alu','#8fa6a8',.28,1,rough2=.4,bscale=6); key=mat('key','#0b1a1d',.5,coat=.2); glass=mat('scr','#041417',.12,coat=1)
CODE=[mat('c%d'%i,c,emit=e) for i,(c,e) in enumerate([('#62d8c8',4),('#d6fff8',2.6),('#ffb765',3.4),('#8fb4ff',3.2),('#2c6a70',2)])]
Q=random.Random(12)
def laptop():
    box((0,0,.06),(3.0,2.0,.1),alu,bevel=.04); box((0,.22,.113),(2.7,.98,.012),key,bevel=.02)
    for r in range(5):
        for c in range(14): box((-1.24+c*.191,.6-r*.19,.13),(.16,.155,.03),key,bevel=.012)
    box((0,-.62,.113),(.95,.55,.008),alu,bevel=.02)
    def lid():
        box((0,0,.98),(3.0,.07,1.96),alu,bevel=.04); box((0,-.037,.99),(2.86,.012,1.8),glass,bevel=.01)
        for r in range(13):
            x=-1.28+.16*Q.choice((0,1,1,2,2,3)); z=1.72-r*.118
            box((-1.34,-.046,z),(.035,.004,.03),CODE[4],bevel=0)
            for w in range(Q.randint(1,4)):
                L=Q.choice((.14,.22,.34,.46)); 
                if x+L>1.3: break
                box((x+L/2,-.046,z),(L,.004,.042),Q.choice(CODE[:4]),bevel=0); x+=L+.06
    place(group(lid),(0,.98,.1),(math.radians(-14),0,0))
lap=place(group(laptop),(0,-.35,0),(0,0,math.radians(3)))
# the desk, a pile of notebooks, a mug, cards on the table
wood=mat('deskwood','#3a2418',.38,coat=.35,bump=.18,bscale=5,color2='#22140d',rough2=.55); box((0,0,-.1),(16,16,.2),wood,bevel=.05)
for i,(c,r) in enumerate((('#0f5a5e',.10),('#c9b27a',-.06),('#1b3a52',.03))): box((1.55,-1.2,.06+i*.12),(1.75,1.35,.1),mat('bk%d'%i,c,.55,bump=.1),(0,0,r-.25),bevel=.03)
cup=mat('cup','#e9efe9',.2,coat=1); lathe([(0,.02),(.2,.02),(.23,.06),(.24,.5),(.21,.5),(.2,.1),(0,.09)],cup,(.35,-2.2,0)); torus((.61,-2.2,.27),.13,.035,cup,(math.pi/2,0,0)); cyl((.35,-2.2,.42),.21,.01,mat('cof','#2a1207',.08,coat=1))
gold=mat('gold2','#e0a040',.25,1); petrol=mat('petrol','#0f4a50',.35,coat=.8)
for x,y,r in((-.75,-2.45,.5),(-.42,-2.57,.22),(-.1,-2.55,-.08)):
    z=.012+(x+.6)*.03
    place([box((0,0,0),(.42,.6,.014),gold,bevel=.004),box((0,0,.006),(.37,.55,.012),petrol,bevel=.004),torus((0,0,.013),.1,.007,gold),box((0,0,.013),(.07,.07,.008),gold,(0,0,math.pi/4),0)],(x,y,z),(0,0,r))
# room: wall, window with the night, string of lights
wall=mat('wall','#12383f',.85,bump=.25,bscale=3,color2='#0b262b'); box((0,4.4,4),(18,.2,12),wall,bevel=0)
bulb=mat('bulb','#ffc36a',emit=9); wire=mat('wire','#06181b',.5)
P=[(-5+i*.5,4.15,4.75-.45*math.sin(math.pi*((i*.5)%2.5)/2.5)) for i in range(21)]; tube(P,.012,wire,res=3)
for i,p in enumerate(P):
    if i%1==0: ball((p[0],p[1]-.02,p[2]-.09),.05,bulb,16)
embers(45,(-3,-2.5,.6),(3,3,5),'#ffd9a0',3,(.004,.011))
fog(.006,'#a8dadb',(18,14,12),(0,0,4),.4)
point((0,.0,.55),10,'#7ff0e2',.15).visible_glossy=False
area((-3.8,-5.2,6),(0,0,1.4),2.2,620,'#ffe6c4'); area((4.4,-2.6,4.2),(.6,0,1.6),1.8,420,'#ffb060'); area((-3.4,3.2,4.6),(0,0,2),1.8,520,'#46d8e8'); area((3.2,3.4,5.4),(0,.4,2.4),1.6,420,'#b48aff'); area((0,2.2,7.5),(0,4.3,3.4),3,220,'#3fb7bd')
camera((0,-12.6,4.6),(0,0,1.0),54,3.2,(0,-.6,1.4))
s['near']=9.
if __name__=='__main__':
    # Portrait: `render` asks for a landscape format, so the size is set through its arguments.
    import lib
    src=open(HERE+'lib.py').read(); 
    draft='--final' not in sys.argv
    r=s.render
    code=src[src.index('def render('):].replace('w,h,samples=1600,900,32','w,h,samples=1000,1430,48')
    exec(code,globals()); render('desk',hero,w=1000,h=1430)
