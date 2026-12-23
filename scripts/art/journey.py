"""The three stops on the about page: `journey.py screen|school|howest [--final]`."""
from lib import *
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
WHICH=sys.argv[1]
s=reset(6)
wood=mat('deskwood','#3a2418',.38,coat=.35,bump=.18,bscale=5,color2='#22140d',rough2=.55)
key=mat('key','#0b1a1d',.5,coat=.2); glass=mat('scr','#041417',.12,coat=1); steel=mat('steel','#8fa6a8',.28,1,rough2=.4,bscale=6)
gold=mat('gold2','#e0a040',.25,1); petrol=mat('petrol','#0f4a50',.35,coat=.8); black=mat('black','#0a1214',.4,coat=.3)
CODE=[mat('c%d'%i,c,emit=e) for i,(c,e) in enumerate([('#62d8c8',5),('#d6fff8',3.2),('#ffb765',4),('#8fb4ff',4),('#2c6a70',2)])]
Q=random.Random(5)
def lines(w,h,n,y,left=.08,t=.05):
    """Lines of code on a screen that faces -y; the origin is the middle of the screen."""
    for r in range(n):
        x=-w/2+w*left+w*.06*Q.choice((0,1,1,2,2,3)); z=h/2-h*(r+1)/(n+1)
        for _ in range(Q.randint(1,4)):
            L=w*Q.choice((.06,.1,.15,.2))
            if x+L>w*.44: break
            box((x+L/2,y,z),(L,.006,t),Q.choice(CODE[:4]),bevel=0); x+=L+w*.03
def room(a,b):
    box((0,0,-.1),(16,12,.2),wood,bevel=.05); box((0,3.2,4),(18,.2,12),mat('wall',a,.85,bump=.25,bscale=3,color2=b),bevel=0)
def books(at,n,w=1.5):
    z=0
    for i in range(n):
        c=('#0f5a5e','#c9b27a','#7a2f28','#1b3a52')[i%4]; r=Q.uniform(-.2,.2); h=Q.uniform(.17,.24); L=w*Q.uniform(.88,1)
        e=place([box((0,0,h/2),(L,1.05,h),mat('bk%d'%i,c,.5,bump=.1),bevel=.025),box((0,-.03,h/2),(L-.06,1.04,h-.06),mat('page','#e8dfc8',.8,bump=.3,bscale=30),bevel=0)],(at[0],at[1],z),(0,0,r)); z+=h
    return z
def mug(x,y,c='#e9efe9'):
    cup=mat('cup',c,.2,coat=1); lathe([(0,.02),(.2,.02),(.23,.06),(.24,.5),(.21,.5),(.2,.1),(0,.09)],cup,(x,y,0)); torus((x+.26,y,.27),.13,.035,cup,(math.pi/2,0,0)); cyl((x,y,.42),.21,.01,mat('cof','#2a1207',.08,coat=1))
def screen():
    room('#1c1c4a','#141436')
    beige=mat('beige','#d8cba6',.45,bump=.08,bscale=40,color2='#c9ba92'); dark=mat('dk','#857a5e',.6)
    def pc():
        box((0,.1,.3),(2.9,2.0,.56),beige,bevel=.07)
        box((.72,-.905,.38),(1.0,.02,.16),dark,bevel=.01); box((.72,-.92,.38),(.8,.02,.03),black,bevel=0); box((1.1,-.92,.2),(.12,.03,.06),beige,bevel=.01)
        for i in range(9): box((-1.2+i*.09,-.905,.3),(.035,.02,.3),dark,bevel=0)
        ball((.3,-.92,.2),.025,CODE[0],12)
        cyl((0,.1,.66),.55,.16,beige,bevel=.03)
        box((0,-.32,1.76),(2.55,.72,2.05),beige,bevel=.12); mb=mesh('back',[(-1.15,0,-.9),(1.15,0,-.9),(1.15,0,.9),(-1.15,0,.9),(-.7,1.3,-.6),(.7,1.3,-.6),(.7,1.3,.5),(-.7,1.3,.5)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],beige,False,.05); mb.location=(0,.02,1.76)
        box((0,-.685,1.84),(2.14,.05,1.62),dark,bevel=.05);
        box((0,-.7,1.84),(1.94,.05,1.42),glass,bevel=.1)
        place(group(lambda:lines(1.8,1.25,8,-.735,t=.055)),(0,0,1.84))
        for i in range(3): cyl((.75+i*.16,-.69,.86),.035,.04,dark,(math.pi/2,0,0),bevel=.005)
    place(group(pc),(-.1,.5,0),(0,0,math.radians(-9)))
    def kb():
        box((0,0,.08),(2.5,.95,.14),beige,(math.radians(4),0,0),.04)
        for r in range(5):
            for c in range(15): box((-1.12+c*.16,.32-r*.155,.17+(.32-r*.155)*.07),(.13,.125,.07),beige if (c*r)%7 else dark,(math.radians(4),0,0),.015)
    place(group(kb),(-.35,-1.25,0),(0,0,math.radians(-6)))
    ball((1.45,-1.3,.09),.2,beige,40,(1,1.45,.75)); tube([(1.45,-1.0,.1),(1.5,-.5,.04),(1.75,.1,.03),(1.5,1,.03)],.02,dark)
    for i,(x,y,r,c) in enumerate(((-2.05,-.95,.4,'#2b4fa8'),(-2.0,-1.2,-.15,'#a83232'))):
        place([box((0,0,.02),(.62,.64,.035),mat('fd%d'%i,c,.4,coat=.4),bevel=.012),box((0,.2,.04),(.34,.22,.01),steel,bevel=.003),box((0,-.13,.04),(.46,.3,.006),mat('lbl','#efe9d8',.8),bevel=0)],(x,y,i*.045),(0,0,r))
    # the window with the night behind it
    fr=mat('frame','#c9c3e6',.6); box((-2.55,3.08,3.0),(1.9,.02,2.1),mat('sky','#2a3f9c',emit=.35),bevel=0); ball((-2.2,3.02,3.45),.25,mat('moon','#fff0cc',emit=4),40,(1,.1,1))
    for x in(-3.5,-2.55,-1.6): box((x,3.0,3.0),(.09,.12,2.2),fr,bevel=.015)
    for z in(1.95,3.0,4.05): box((-2.55,3.0,z),(1.98,.12,.09),fr,bevel=.015)
    for _ in range(14): ball((Q.uniform(-3.4,-1.7),3.04,Q.uniform(2.1,3.95)),Q.uniform(.008,.018),CODE[1],8)
    box((2.35,2.75,2.75),(2.0,.6,.09),wood,bevel=.02)
    x=1.55
    for i in range(7):
        w=Q.uniform(.14,.23); h=Q.uniform(.6,.85); box((x+w/2,2.72,2.8+h/2),(w,.45,h),mat('sb%d'%i,('#0f5a5e','#c9b27a','#7a2f28','#5a4a9c')[i%4],.5,bump=.1),(0,math.radians(9) if i==6 else 0,0),.015); x+=w+.01
    world('#141a48',.35); fog(.008,'#a9a8ff',(18,14,12),(0,0,4),.4)
    point((-.2,-1.2,1.7),22,'#62d8c8',.4).visible_glossy=False
    area((-3.6,-4.6,5),(0,0,1.2),2,300,'#ffd9b0'); area((3.6,-1.6,3.6),(0,0,1.4),1.6,260,'#ff9d5c'); area((-3.2,2.2,4.4),(0,0,1.8),1.4,300,'#7f8cff'); area((0,1.8,6.5),(0,3.2,3),3,120,'#8f7bff')
def school():
    room('#5a3a20','#432a17')
    board=mat('board','#123f36',.8,bump=.12,bscale=6,color2='#0d322b'); chalk=mat('chalk','#e6efe6',.95,emit=.5)
    box((-1.05,3.05,3.25),(4.3,.06,2.3),board,bevel=0)
    for z in(2.05,4.45): box((-1.05,3.02,z),(4.5,.14,.12),wood,bevel=.02)
    for x in(-3.25,1.15): box((x,3.02,3.25),(.12,.14,2.5),wood,bevel=.02)
    def rect(x,z,w,h):
        for dz in(-h/2,h/2): box((x,2.99,z+dz),(w,.01,.03),chalk,bevel=0)
        for dx in(-w/2,w/2): box((x+dx,2.99,z),(.03,.01,h),chalk,bevel=0)
    rect(-2.45,3.8,.95,.5); rect(-.8,3.8,.95,.5); rect(-.8,2.85,.95,.5); rect(.5,2.85,.6,.5)
    for a,b in(((-1.97,3.8),(-1.28,3.8)),((-.8,3.55),(-.8,3.1)),((-.32,2.85),(.2,2.85))):
        d=(b[0]-a[0],b[1]-a[1]); box(((a[0]+b[0])/2,2.99,(a[1]+b[1])/2),(abs(d[0])+.03,.01,abs(d[1])+.03),chalk,bevel=0)
    for i in range(3): box((-2.45,2.99,3.05-i*.2),(.9-.2*i,.01,.03),chalk,bevel=0)
    # an open tower
    case=mat('case','#4a6268',.4,.6,coat=.3,bump=.05,bscale=40); pcb=mat('pcb','#0b4a3a',.45,coat=.5,bump=.2,bscale=20,color2='#0d5a48')
    def tower():
        W,D,H=1.25,2.3,2.9
        box((W/2,0,H/2),(.06,D,H),case,bevel=.02); box((0,0,.06),(W,D,.1),case,bevel=.02); box((0,0,H-.05),(W,D,.1),case,bevel=.02); box((0,-D/2,H/2),(W,.12,H),case,bevel=.04); box((0,D/2,H/2),(W,.06,H),case,bevel=.02)
        for i in range(2): box((0,-D/2-.07,H-.4-i*.34),(W-.2,.03,.26),black,bevel=.015)
        ball((0,-D/2-.07,1.5),.06,CODE[0],20)
        for i in range(8): box((0,-D/2-.065,.3+i*.1),(W-.3,.02,.035),black,bevel=0)
        X=W/2-.05
        box((X,.12,1.62),(.04,1.7,1.9),pcb,bevel=.01)
        cyl((X-.2,.2,1.95),.36,.28,steel,(0,math.pi/2,0)); torus((X-.35,.2,1.95),.35,.035,black,(0,math.pi/2,0))
        for k in range(7): a=k*math.tau/7; box((X-.36,.2+.17*math.cos(a),1.95+.17*math.sin(a)),(.02,.26,.1),petrol,(a+.5,0,0),.004)
        cyl((X-.38,.2,1.95),.08,.05,CODE[0],(0,math.pi/2,0))
        for k in range(4): box((X-.12,-.33-k*.1,1.95),(.2,.035,.95),(CODE[3] if k%2 else gold) if k in(1,) else mat('ram','#23383d',.4,.4),bevel=.005)
        box((X-.32,.1,1.12),(.6,1.4,.16),mat('gpu','#7a2f28',.35,coat=.6),bevel=.03); box((X-.62,.1,1.12),(.02,1.0,.05),CODE[2],bevel=0)
        box((X-.4,.55,.42),(.85,1.0,.62),black,bevel=.03); 
        for k in range(5): torus((X-.84,.55,.42),.06+k*.05,.008,steel,(0,math.pi/2,0),48,8)
        for k,c in enumerate(('#e0a040','#c0392b','#e8e0d0','#2b4fa8')): tube([(X-.6,.2-k*.07,.65),(X-.75,-.25-k*.1,.8+k*.05),(X-.55,-.7,1.2+k*.12),(X-.12,-.6,1.5+k*.16)],.024,mat('w%d'%k,c,.45))
        for i in range(2): box((X-.4,-.75,.34+i*.24),(.7,.62,.17),steel,bevel=.015)
        point((X-.55,.0,1.55),26,'#9ff5ea',.15).visible_glossy=False
    place(group(tower),(.75,.35,0),(0,0,math.radians(56)),1.0)
    h=books((-1.55,.1),4,1.7); 
    box((-1.5,.02,h+.05),(.95,.7,.05),pcb,(0,0,.3),.01)
    for i in range(4): box((-1.75+i*.17,.05+i*.04,h+.1),(.11,.16,.06),black,(0,0,.3),.008)
    sd=mat('sd','#c0392b',.35,coat=.7); place([cyl((0,0,0),.075,.5,sd,(0,math.pi/2,0),bevel=.03),cyl((.52,0,0),.022,.6,steel,(0,math.pi/2,0),bevel=.004)],(-1.1,-1.55,.08),(0,0,.35))
    for _ in range(7): x,y=Q.uniform(-.2,.6),Q.uniform(-1.9,-1.4); cyl((x,y,.03),.045,.05,steel,v=24,bevel=.006)
    # the lamp
    red=mat('lampred','#b8402e',.35,coat=.8); cyl((2.75,.5,.05),.38,.09,red,bevel=.03); tube([(2.75,.5,.08),(2.8,.55,.7),(2.95,.7,1.6)],.04,steel); tube([(2.95,.7,1.6),(2.8,.5,2.4),(2.3,.25,3.05)],.04,steel); ball((2.95,.7,1.6),.09,red,24)
    place([lathe([(.1,.35),(.16,.3),(.42,-.15),(.39,-.15),(.13,.27)],red),ball((0,0,-.02),.13,mat('lb','#ffe0a0',emit=14),24)],(2.2,.2,3.0),(0,math.radians(28),0))
    spot((2.15,.2,2.9),(.7,-.2,.4),900,'#ffc987',100,.6,.12)
    world('#3a2412',.35); fog(.008,'#ffd9a8',(18,14,12),(0,0,4),.4)
    area((-3.6,-4.8,5),(0,0,1.2),2.2,900,'#ffe6c4'); area((-3.4,1.9,4.4),(0,0,1.4),1.6,220,'#58d8d0'); area((3.2,-4.6,3.4),(.7,0,1.4),1.6,300,'#ffe0b8'); area((0,1.6,6.8),(-1,3.2,3.2),3,420,'#ffc58a')
def howest():
    room('#12383f','#0b262b')
    def laptop():
        box((0,0,.06),(3.0,2.0,.1),steel,bevel=.04); box((0,.22,.113),(2.7,.98,.012),key,bevel=.02)
        for r in range(5):
            for c in range(14): box((-1.24+c*.191,.6-r*.19,.13),(.16,.155,.03),key,bevel=.012)
        box((0,-.62,.113),(.95,.55,.008),steel,bevel=.02)
        def lid():
            box((0,0,.98),(3.0,.07,1.96),steel,bevel=.04); box((0,-.037,.99),(2.86,.012,1.8),glass,bevel=.01); place(group(lambda:lines(2.7,1.7,11,-.047,t=.05)),(0,0,.99))
        place(group(lid),(0,.98,.1),(math.radians(-14),0,0))
    place(group(laptop),(0,-.25,0),(0,0,math.radians(4)))
    # the project cards rise out of the screen, with the art of the site on them
    A=HERE+'../../public/art/'
    def card(slug,at,rot):
        im=bpy.data.images.load(A+slug+'/card-full.webp'); w,h=.98,1.4; m=bpy.data.materials.new(slug); m.use_nodes=True; nt=m.node_tree; p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]
        tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=im; nt.links.new(tx.outputs[0],p.inputs['Base Color']); nt.links.new(tx.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.45; p.inputs['Roughness'].default_value=.35; p.inputs['Coat Weight'].default_value=.5
        a=im.size[0]/im.size[1]; iw,ih=w-.12,h-.12; k=(iw/ih)/a; u0,u1,v0,v1=(0,1,.5-.5/k,.5+.5/k) if k>1 else (.5-k/2,.5+k/2,0,1)
        o=mesh(slug,[(-iw/2,-.022,-ih/2),(iw/2,-.022,-ih/2),(iw/2,-.022,ih/2),(-iw/2,-.022,ih/2)],[(0,1,2,3)],m,False); uv=o.data.uv_layers.new()
        for i,c in enumerate(((u0,v0),(u1,v0),(u1,v1),(u0,v1))): uv.data[i].uv=c
        place([box((0,0,0),(w,.035,h),petrol,bevel=.015),o],at,rot)
    for i,slug in enumerate(('howestprime','freeze-or-sneeze','edge-case','keepers-of-conflict','adria')):
        d=i-2; card(slug,(d*.86,.15+abs(d)*.12-.02*i,2.95-abs(d)**1.6*.17),(math.radians(-6),math.radians(d*11),math.radians(-d*5)))
    mug(2.3,-1.15,'#e0a040'); books((-2.6,.35),3,1.4)
    for x,y,r in((-1.95,-1.55,.5),(-1.72,-1.7,.15)): place([box((0,0,.012),(.42,.6,.014),gold,bevel=.004),box((0,0,.018),(.37,.55,.012),petrol,bevel=.004)],(x,y,.02*(r<.3)),(0,0,r))
    embers(30,(-3,-1.5,.8),(3,2,4),'#ffd9a0',3,(.004,.011))
    world('#0a2a30',.35); fog(.007,'#a8dadb',(18,14,12),(0,0,4),.4)
    point((0,-.1,.9),16,'#7ff0e2',.2).visible_glossy=False
    area((-3.6,-4.8,5),(0,0,1.6),2.2,420,'#ffe6c4'); area((3.8,-1.8,3.8),(0,0,1.6),1.6,280,'#ffb060'); area((-3.2,2.1,4.4),(0,0,2),1.6,360,'#46d8e8'); area((0,1.6,6.8),(0,3.2,3.2),3,200,'#3fb7bd')
CAM={'screen':((.7,-8.6,3.7),(-.15,0,1.62)),'school':((-.2,-8.8,3.7),(.1,0,1.62)),'howest':((0,-8.8,3.5),(0,0,1.62))}
globals()[WHICH]()
camera(*CAM[WHICH],46,4.5,(0,-.6,1.5))
src=open(HERE+'lib.py').read()
exec(src[src.index('def render('):].replace('w,h,samples=1600,900,32','w,h,samples=1000,700,48').replace('r.threads=3','r.threads=4'),globals())
render('stop_'+WHICH,None,w=1000,h=700)
