from lib import *
s=reset(12); w=world('#12283a',.35)
ivory=mat('ivory','#e8d3b0',.55,bump=.12,bscale=12,color2='#c9ad84',rough2=.75); brass=mat('brass','#e0a04a',.24,1); dark=mat('dark','#1b2024',.35,.5); red=mat('red','#c4472c',.4,bump=.1); glassD=mat('gd','#12303c',.04,.6,coat=1)
R=random.Random(8)
warm=[mat('w%d'%i,c,.3,emit=e,emitcol=c) for i,(c,e) in enumerate([('#ffb04a',1.5),('#ff9a35',1.0),('#ffc36a',2.2),('#ff8030',.8)])]; teal=mat('tealw','#69f0dd',.3,emit=3.4)
def curtain(x,z,y): 
    for q in(-1,1): box((x+q*.115,y-.012,z),(.05,.012,.33),ivory,bevel=0)
def hotel():
    def wing(cx,cy,W,D,F,z0=.55,fh=.46,cols=6):
        H=F*fh; box((cx,cy,z0+H/2),(W,D,H),ivory,bevel=.03)
        for fl in range(F):
            z=z0+fh*(fl+.5); box((cx,cy,z0+fh*fl),(W+.09,D+.09,.045),ivory,bevel=.012)
            for c in range(cols):
                x=cx-W/2+W*(c+.5)/cols; u=R.random(); m=R.choice(warm) if u<.66 else glassD; m=teal if u<.05 else m
                box((x,cy-D/2-.004,z+.01),(.3,.03,.33),m,bevel=0); box((x,cy-D/2-.02,z+.01),(.018,.03,.33),dark,bevel=0); box((x,cy-D/2-.02,z+.04),(.3,.03,.014),dark,bevel=0)
                for e in(-1,1): box((x+e*.16,cy-D/2-.02,z+.01),(.022,.05,.36),brass,bevel=0)
                if u<.66: curtain(x,z,cy-D/2-.012)
                if c%2==fl%2: # balcony
                    box((x,cy-D/2-.13,z-.18),(.42,.24,.03),ivory,bevel=.006); box((x,cy-D/2-.24,z-.03),(.42,.01,.012),brass,bevel=0)
                    for k in range(8): box((x-.2+k*.057,cy-D/2-.24,z-.1),(.008,.008,.14),brass,bevel=0)
            for e in(-1,1): # sides
                for c in range(3): y=cy-D/2+D*(c+.5)/3; m=R.choice(warm) if R.random()<.55 else glassD; box((cx+e*(W/2+.004),y,z+.01),(.03,.26,.32),m,bevel=0)
        return z0+H
    t=wing(0,0,2.1,1.5,9); 
    a=wing(-1.75,.25,1.45,1.2,5,cols=4); b=wing(1.75,.25,1.45,1.2,6,cols=4)
    for x,z,W,D,y in((0,t,2.1,1.5,0),(-1.75,a,1.45,1.2,.25),(1.75,b,1.45,1.2,.25)):
        box((x,y,z+.05),(W+.22,D+.22,.12),ivory,bevel=.03); box((x,y,z+.13),(W+.05,D+.05,.05),red,bevel=.02)
    # stepped crown with a beacon
    z=t+.15
    for k,(W,h) in enumerate([(1.5,.42),(1.05,.36),(.62,.32)]):
        box((0,0,z+h/2),(W,W*.8,h),ivory,bevel=.03); box((0,0,z+h),(W+.1,W*.8+.1,.05),brass,bevel=.015)
        for q in np.linspace(-W*.38,W*.38,5-k): box((q,-W*.4-.005,z+h/2),(.09,.03,h*.62),warm[2],bevel=0)
        z+=h
    ball((0,0,z+.12),.17,mat('beacon','#7dfff0',emit=9),32); torus((0,0,z+.03),.19,.03,brass,s=48,t=10); cyl((0,0,z+.65),.018,.9,brass,v=12,bevel=0)
    for k in range(3): torus((0,0,z+.45+k*.17),.16-.045*k,.012,brass,s=40,t=8)
    for q in(-.95,-.32,.32,.95): box((q,-.79,.55+4.14/2),(.07,.08,4.14),ivory,bevel=.015); box((q,-.835,.55+4.14/2),(.018,.02,4.1),brass,bevel=0)
    # entrance
    box((0,-.02,.28),(5.4,2.0,.55),ivory,bevel=.03); box((0,-1.25,.62),(1.5,.75,.07),brass,bevel=.02); box((0,-1.63,.62),(1.5,.02,.03),warm[2],bevel=0)
    for q in(-.65,.65): cyl((q,-1.5,.3),.035,.62,brass,v=20)
    for q in(-.3,0,.3): box((q,-1.03,.27),(.26,.03,.48),warm[2],bevel=0); box((q+.13,-1.05,.27),(.02,.03,.5),brass,bevel=0)
    for q in range(-7,8):
        if abs(q)>2: box((q*.34,-1.03,.3),(.22,.03,.34),R.choice(warm),bevel=0); 
h=place(group(hotel),(0,0,.05),(0,0,math.radians(-17)))
# quay, palms, lamps
stone=mat('stone','#574f49',.8,bump=.6,bscale=8,color2='#332f2e'); leaf=mat('leaf','#1c4a35',.5,bump=.2,color2='#0f3226')
cyl((0,.3,-.22),4.0,.5,stone,v=96,bevel=.05); 
for i in range(60): a=2*math.pi*i/60; rock((4.0*math.cos(a),.3+4.0*math.sin(a),-.4),R.uniform(.16,.4),stone,i,sub=2)
def palm(x,y,H):
    c=[(x+.12*math.sin(t*2),y,H*t) for t in np.linspace(0,1,6)]; tube(c,1,mat('trunk','#4a3526',.9,bump=1,bscale=20),radii=[.06,.05,.045,.04,.038,.035]); top=Vector(c[-1])
    for k in range(13):
        a=2*math.pi*k/13+R.random()*.3; L=R.uniform(.5,.75); P=[top+Vector((math.cos(a)*L*t,math.sin(a)*L*t,.24*math.sin(t*2.6)-.42*t*t)) for t in np.linspace(0,1,9)]; v=[];f=[]
        sd=Vector((-math.sin(a),math.cos(a),0))
        for i,p in enumerate(P): w_=.085*math.sin(math.pi*(i+.6)/9.4); v+=[p-sd*w_+Vector((0,0,-w_*.6)),p,p+sd*w_+Vector((0,0,-w_*.6))]
        for i in range(8): f+=[(3*i,3*i+1,3*i+4,3*i+3),(3*i+1,3*i+2,3*i+5,3*i+4)]
        mesh('leaf',v,f,leaf)
for x,y,H in[(-2.3,-2.0,1.3),(2.55,-1.75,1.5),(-3.2,-1.0,1.7),(3.35,-.7,1.25),(-1.45,-2.7,1.0),(1.75,-2.7,1.05)]: palm(x,y,H)
for i in range(9): a=math.pi*(1.12+.76*i/8); x,y=3.6*math.cos(a),.3+3.6*math.sin(a); cyl((x,y,.32),.014,.6,brass,v=10,bevel=0); ball((x,y,.64),.05,warm[2],16); point((x,y-.1,.66),7,'#ffb45a',.05)
# sea with an ocean modifier
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-.33)); sea=bpy.context.object; oc=sea.modifiers.new('o','OCEAN'); oc.geometry_mode='GENERATE'; oc.repeat_x=5; oc.repeat_y=5; oc.resolution=11; oc.spatial_size=26; oc.wave_scale=.28; oc.choppiness=.9; oc.wind_velocity=6; oc.time=3; oc.random_seed=4; sea.location=(-65,-40,-.36)
sea.data.materials.append(mat('sea','#06212b',.055,ior=1.33,coat=.0,bump=.06,bscale=18)); sea.modifiers.new('sm','SMOOTH').iterations=1
# coast lights and moon
hill=mat('hill','#0c1c28',1)
for i in range(13): x=-60+i*10; ball((x,70+R.uniform(-4,8),-2),R.uniform(7,13),hill,32,(1.6,1,.55))
for i in range(150): x=R.uniform(-55,55); ball((x,57+R.uniform(0,2),R.uniform(-.1,1.6)),R.uniform(.05,.13),R.choice(warm),8)
ball((23,130,33),9,mat('moon','#ffe0b0',emit=2.2,emitcol='#ffc078'),64)
st=mat('star','#ffffff',emit=5); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=(0,0,-900)); so=bpy.context.object; so.data.materials.append(st)
for i in range(420): a=R.uniform(-1,1); e=R.uniform(.05,.75); clone(so,(190*math.sin(a),190*math.cos(a),190*math.tan(e)*.8),scale=R.uniform(.07,.24))
nt=s.world.node_tree; bg=[n for n in nt.nodes if n.type=='BACKGROUND'][0]; tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],rp.inputs[0]); e=rp.color_ramp.elements; e[0].position=0; e[0].color=rgb('#e07a4c'); e[1].position=.55; e[1].color=rgb('#041419'); x=e.new(.07); x.color=rgb('#7a4a55'); x=e.new(.17); x.color=rgb('#154250'); nt.links.new(rp.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.75
area((-6,-8,7),(0,0,2),3,520,'#ffd9a6'); area((7,-2,5),(0,0,2.5),3,900,'#3fb8c8'); point((0,-2,1.6),60,'#ffb050',.3); area((3,6,8),(0,0,3),3,900,'#ff9a5a')
camera((0,-17.5,1.3),(0,0,3.0),55,4,(0,-1,2.5))
s['near']=8.; render('adria',[h])
