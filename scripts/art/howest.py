from lib import *
s=reset(5); world('#071525',.2)
steel=mat('steel','#c3ccd8',.2,1,rough2=.27,bscale=3); dsteel=mat('ds','#3d4c60',.3,1,rough2=.5,bump=.08,bscale=14); brass=mat('brass','#d9a558',.24,1); film=mat('film','#0c1016',.18,coat=1); frame=mat('fr','#7fb0ff',.15,emit=1.5,emitcol='#3f7dff',coat=1); velvet=mat('velvet','#0f2f78',.85,sheen=1,bump=.15,bscale=60,color2='#0a1f52'); wood=mat('wood','#1a1012',.4); floor=mat('floor','#0b1626',.35,rough2=.6,bump=.1); wall=mat('wall','#0c1b33',.8,bump=.3,bscale=3,color2='#081224')
import bmesh
def disc_with_holes(z,R,m):
    d=cyl((0,0,z),R,.045,m,v=128,bevel=0)
    for k in range(5):
        a=2*math.pi*k/5+.3; c=cyl((R*.58*math.cos(a),R*.58*math.sin(a),z),R*.235,.4,m,v=64,bevel=0); b=d.modifiers.new('b','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'; b.solver='EXACT'; c.hide_render=True; c.hide_viewport=True; c['cut']=1
    for k in range(10): a=2*math.pi*k/10+.3+.314; c=cyl((R*.9*math.cos(a),R*.9*math.sin(a),z),R*.035,.4,m,v=24,bevel=0); b=d.modifiers.new('b','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'; b.solver='EXACT'; c.hide_render=True
    b=d.modifiers.new('bv','BEVEL'); b.width=.012; b.segments=3; b.limit_method='ANGLE'
    for k in range(5): a=2*math.pi*k/5+.3; torus((R*.58*math.cos(a),R*.58*math.sin(a),z+math.copysign(.024,z)),R*.24,.014,brass,s=64,t=10)
    torus((0,0,z),R,.035,m,s=128,t=12); torus((0,0,z+math.copysign(.02,z)),R*.93,.008,brass,s=128,t=8)
def strip(pts,W=.36):
    """35mm film along a path; pts are (position, side) pairs."""
    P=[Vector(p) for p,_ in pts]; SD=[Vector(q).normalized() for _,q in pts]; n=len(P)
    acc=[0]; 
    for a,b in zip(P,P[1:]): acc.append(acc[-1]+(b-a).length)
    v=[];f=[]
    for p,q in zip(P,SD): v+=[p-q*W/2,p+q*W/2]
    o=mesh('film',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],film); o.modifiers.new('s','SOLIDIFY').thickness=.006
    def at(d):
        for i in range(n-1):
            if acc[i+1]>=d: t=(d-acc[i])/(acc[i+1]-acc[i]+1e-9); return P[i].lerp(P[i+1],t),(P[i+1]-P[i]).normalized(),SD[i].lerp(SD[i+1],t).normalized()
        return P[-1],(P[-1]-P[-2]).normalized(),SD[-1]
    fv=[];ff=[];hv=[];hf=[]
    d=.16
    while d<acc[-1]-.15:
        p,t,q=at(d); nn=t.cross(q).normalized()
        for sg in(-1,1):
            for L,ww,V,F in((.105,.12,fv,ff),): 
                k=len(V); V+=[tuple(p+t*a*L+q*b_*ww+nn*sg*.0052) for a,b_ in((-1,-1),(1,-1),(1,1),(-1,1))]; F.append((k,k+1,k+2,k+3))
        for e in(-.066,0,.066):
            p2,t2,q2=at(d+e*1.1); nn=t2.cross(q2).normalized()
            for side in(-1,1):
                for sg in(-1,1): k=len(hv); hv+=[tuple(p2+q2*side*W*.43+t2*a*.018+q2*b_*.013+nn*sg*.0055) for a,b_ in((-1,-1),(1,-1),(1,1),(-1,1))]; hf.append((k,k+1,k+2,k+3))
        d+=.245
    mesh('frames',fv,ff,frame,smooth=False); mesh('perf',hv,hf,mat('perf','#cfe0ff',.4,emit=.7),smooth=False)
def reel():
    for z in(-.24,.24): disc_with_holes(z,1.3,steel)
    lathe([(0,.36),(.12,.36),(.16,.33),(.17,.28),(.24,.27),(.27,.24),(.27,-.24),(.24,-.27),(.17,-.28),(.16,-.33),(0,-.36)],dsteel); torus((0,0,.31),.13,.02,brass); cyl((0,0,.37),.06,.03,brass)
    for r in np.linspace(.42,1.08,24): torus((0,0,0),r,.2,film,s=96,t=4) if False else None
    lathe([(.3,-.17),(1.06,-.17),(1.09,-.16),(1.09,.16),(1.06,.17),(.3,.17)],mat('wound','#0f1722',.28,coat=.5,bump=.6,bscale=2))
    for r in np.linspace(.38,1.05,22): torus((0,0,.172),r,.004,dsteel,s=96,t=4); torus((0,0,-.172),r,.004,dsteel,s=96,t=4)
r=place(group(reel),(0,0,2.2),(math.radians(80),math.radians(0),math.radians(24)))
bpy.context.view_layer.update(); M=r.matrix_world
pts=[]
for i in range(60): # leaves the reel, loops to the camera and away
    t=i/59; 
    if t<.34: a=math.radians(80-300*t/.34*.62); p=M@Vector((1.1*math.cos(a),1.1*math.sin(a),0)); q=M.to_3x3()@Vector((0,0,1)); pts.append((p,q)); last=p; lq=q; 
    else:
        break
a0=pts[-2][0]; a1=pts[-1][0]; tdir=(a1-a0).normalized()
ctrl=[a1,a1+tdir*.7,Vector((-1.25,-1.7,.75)),Vector((-.1,-2.3,.55)),Vector((1.15,-1.7,.95)),Vector((1.9,-.4,1.7)),Vector((2.7,.4,1.4)),Vector((4.4,.2,2.4))]
def cr(p,t):
    n=len(p)-1; x=t*n; i=min(int(x),n-1); u=x-i; a=p[max(i-1,0)];b=p[i];c=p[i+1];d=p[min(i+2,n)]
    return .5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)
sq=lq.normalized()
for i in range(1,130):
    t=i/129; p=cr(ctrl,t); tw=Vector((.12*math.sin(t*6),.25*math.sin(t*5+1),1)).normalized(); 
    dirr=(cr(ctrl,min(1,t+.01))-cr(ctrl,max(0,t-.01))).normalized(); side=(lq.normalized()*(1-min(1,t*3))+tw*min(1,t*3)); side=(side-dirr*side.dot(dirr)).normalized(); pts.append((p,side))
fs=group(lambda:strip(pts)); f=place(fs)
# auditorium
def seat():
    box((0,.0,.78),(.58,.14,.74),velvet,(math.radians(-10),0,0),bevel=.065); box((0,-.02,1.13),(.44,.13,.14),velvet,(math.radians(-10),0,0),bevel=.05)
    box((0,.3,.44),(.54,.5,.15),velvet,bevel=.06); 
    for q in(-1,1): box((q*.35,.17,.4),(.07,.52,.62),dsteel,bevel=.02); box((q*.35,.14,.73),(.09,.5,.05),wood,bevel=.02)
    box((0,-.095,.78),(.5,.02,.6),dsteel,(math.radians(-10),0,0),bevel=.02)
so=group(seat)
for o in so: o.location.z-=500
def put(x,y,z,a):
    c=[clone(o) for o in so]
    for o in c: o.location=o.location+Vector((0,0,500))
    place(c,(x,y,z),(0,0,a))
for row in range(9):
    y=1.2+row*1.25; z=-.35-row*.2; box((0,y+.2,z-.3),(24,1.24,.6),floor,bevel=.02)
    for sx in(-1,1): box((sx*1.0,y-.42,z+.012),(.5,.03,.02),mat('step','#5aa0ff',emit=5),bevel=0)
    for k in range(-9,10):
        if abs(k)<=1 : continue
        x=(abs(k)-.35)*.8*math.copysign(1,k); put(x,y+.016*x*x,z,-.035*x)
for k in range(-8,9):
    if abs(k)>1: x=(abs(k)-.35)*.8*math.copysign(1,k); put(x,-.25+.016*x*x,-.2,-.035*x)
box((0,-.2,-.55),(24,1.7,.6),floor)
scr=box((0,16.8,3.2),(11.5,.1,5),mat('screen','#6ea4ff',emit=.9,emitcol='#3a78ff'),bevel=0)
for q in(-1,1):
    box((q*7.6,8,3),(.3,20,9),wall)
    for k in range(7): box((q*7.35,1+k*2.4,3),(.22,1.2,5.5),wall,bevel=.05); box((q*7.2,1+k*2.4,1.6),(.05,.06,1.4),mat('sc','#ffb868',emit=6),bevel=0); point((q*6.8,1+k*2.4,1.6),45,'#ffab55',.15)
    for k in range(9): cyl((q*(6.2+.13*k),16.5+.09*(k%2),3),.12,8,velvet,v=20)
box((0,8,7.4),(16,20,.3),wall)
for k in range(6): torus((0,2+k*2.6,7.2),1.4,.05,mat('ring','#79b0ff',emit=3),s=64,t=8)
fog(.009,'#a8c6ff',(18,24,12),(0,6,3),.6)
spot((1.6,-7.5,6.6),(0,16,2.8),9000,'#8fb8ff',17,.25,.04); point((0,15.5,3.2),900,'#4a86ff',1.5)
area((-3.2,-2.8,4.4),(0,0,2.2),1.6,300,'#fff0dc'); area((3.4,-1,3),(0,0,2),1.3,300,'#3f7fff'); area((0,2.6,5.5),(0,0,2.4),1.6,350,'#6fa2ff')
camera((0,-8.6,1.6),(0,0,2.0),46,2.2,(0,-.6,2.2))
s['near']=3.; render('howest',[r,f])
