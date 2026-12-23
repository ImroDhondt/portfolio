from lib import *
s=reset(11); world('#06181b',.25)
shell=mat('shell','#d3122c',.14,.15,coat=1); body=mat('body','#3a0b12',.25,.5,coat=.6); limb=mat('limb','#4a0f16',.2,.6,coat=.5); gold=mat('gold','#d98f4a',.25,1)
wing=mat('wing','#ffd6cf',.12,trans=.9,ior=1.15,alpha=.45); eye=mat('eye','#04060a',.03,coat=1); led_m=mat('ledm','#46ffd0',emit=7); led_r=mat('ledr','#ff4a5e',emit=6); led_a=mat('leda','#ffbf5a',emit=5)
metal=mat('metal','#2a3a3e',.38,.8,bump=.15,bscale=9,color2='#141f22',rough2=.65,wear='#6c8286'); conc=mat('conc','#46585b',.85,bump=.8,bscale=5,color2='#27363a',wear='#7d9194'); black=mat('blk','#070d0f',.45,.4); cable=mat('cable','#0a1012',.4)
# ---- the bug: Edge Case's own mascot in 3D. Capsule body, dome head below, prompt on its chest, seen from -Y ----
def bug():
    n=64
    prof=[(0,1.1)]+[(.72*math.sin(a),.38+.72*math.cos(a)) for a in np.linspace(.12,math.pi/2,14)]+[(.72,.1),(.72,-.02)]
    lathe(prof+[(.70,-.06),(.60,-.09)],shell,n=n)                      # upper shell
    lathe([(.60,-.08),(.66,-.10),(.66,-.16),(.60,-.18)],dark,n=n)       # belt
    lathe([(.60,-.17),(.70,-.2),(.72,-.24),(.72,-.34)]+[(.72*math.cos(a),-.34-.6*math.sin(a)) for a in np.linspace(.1,1.05,10)]+[(.3,-.88)],shell,n=n)
    lathe([(.30,-.86),(.46,-.93),(.5,-.98),(.3,-1.0)],dark,n=n)
    lathe([(0,-.95),(.5,-.95),(.55,-.99),(.55,-1.03)]+[(.55*math.cos(a),-1.03-.44*math.sin(a)) for a in np.linspace(.08,math.pi/2,12)],shell,n=n)   # head
    torus((0,0,.12),.722,.012,gold); torus((0,0,-.3),.722,.012,gold); torus((0,0,-1.02),.552,.011,gold)
    for sg in(-1,1): # eyes
        d=Vector((sg*.42,-.82,-.35)).normalized(); c=Vector((0,0,-1.03))+Vector((d.x*.55,d.y*.55,d.z*.44)); ball(c,.1,eye,36); torus(c-d*.01,.1,.018,gold,d.to_track_quat('Z','Y').to_euler(),s=48,t=10); ball(c+Vector((-.03,-.085,.035)),.018,ink,12)
    # screen, sunk in the chest, with the prompt
    N=28;v=[];f=[]
    for j in range(N+1):
        for i in range(N+1):
            u=(i/N-.5)*1.25; z=.08+(j/N)*.62; r=.735 if z<.38 else math.sqrt(max(.01,.735**2-(z-.38)**2)); v.append((r*math.sin(u),-r*math.cos(u),z))
    for j in range(N):
        for i in range(N): f.append((j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i))
    sc=mesh('screen',v,f,glass); sc.modifiers.new('s','SOLIDIFY').thickness=.03
    rim=[v[i] for i in range(0,N+1,4)]+[v[j*(N+1)+N] for j in range(4,N+1,4)]+[v[N*(N+1)+i] for i in range(N-4,-1,-4)]+[v[j*(N+1)] for j in range(N-4,3,-4)]; tube(rim,.022,gold,cyclic=True,res=4)
    def on(u,z): r=.752 if z<.38 else math.sqrt(.752**2-(z-.38)**2); return (r*math.sin(u),-r*math.cos(u),z)
    for P in([(-.38,.54),(-.1,.38),(-.38,.22)],[(.06,.22),(.38,.22)]):
        for p,q in zip(P,P[1:]): tube([on(p[0]+(q[0]-p[0])*k/8,p[1]+(q[1]-p[1])*k/8) for k in range(9)],.04,ink,res=6)
    for u,w in((-.38,.54),(-.1,.38),(-.38,.22),(.06,.22),(.38,.22)): ball(on(u,w),.04,ink,16)
    for k in range(5): tube([on(-.56,.12+k*.13),on(-.28,.12+k*.13),on(0,.12+k*.13),on(.28,.12+k*.13),on(.56,.12+k*.13)],.002,gold,res=1)
    for sg in(-1,1):
        for y0,z0,pts in((-.25,.45,[(1.12,-.35,.72),(1.42,-.55,1.22)]),(-.32,-.0,[(1.2,-.5,.02),(1.62,-.75,-.1)]),(-.25,-.42,[(1.08,-.5,-.72),(1.3,-.72,-1.22)])):
            a=(sg*.6,y0,z0); k=(sg*pts[0][0],pts[0][1],pts[0][2]); e=(sg*pts[1][0],pts[1][1],pts[1][2]); mid=lambda p,q,t:[p[i]+(q[i]-p[i])*t for i in range(3)]
            ball(a,.13,dark,28); torus(a,.12,.02,gold,(0,math.pi/2,0),s=40,t=10)
            tube([a,mid(a,k,.5),k],1,shell,radii=[.075,.105,.07]); ball(k,.088,gold,28); tube([k,mid(k,e,.5),e],1,dark,radii=[.06,.05,.03]); ball(e,.045,gold,20)
            tube([mid(a,k,.12),[x+.1*(i==2) for i,x in enumerate(mid(a,k,.5))],mid(a,k,.95)],.012,led_r,res=3)
            f2=[e[0]+sg*.05,e[1]-.05,e[2]+(.16 if pts[1][2]>0.5 else -.14)]; tube([e,f2],1,dark,radii=[.028,.006]) if False else ball(f2,.022,led_r,12)
        tube([(sg*.2,-.05,-1.35),(sg*.3,-.12,-1.6),(sg*.5,-.2,-1.78)],1,dark,radii=[.05,.035,.022]); ball((sg*.5,-.2,-1.78),.055,led_r,20)
    lathe([(0,1.2),(.09,1.18),(.12,1.12),(.14,1.06)],gold); torus((0,0,1.26),.07,.018,gold,(math.pi/2,0,0),s=40,t=10)
    for a in np.linspace(0,2*math.pi,9)[:-1]:
        if abs(math.sin(a)+1)>.35: cyl((.728*math.cos(a),.728*math.sin(a),-.13+.06),.022,.02,gold,(0,math.pi/2,a),12,0)
dark=mat('dk','#1a1216',.28,.85,rough2=.45,bump=.05); ink=mat('ink','#fff0ea',.3,emit=5,emitcol='#ffd9cf'); glass=mat('glass','#17040a',.05,.2,coat=1)
b=place(group(bug)); 
# ---- the stack: a shaft of server floors, each with a hole punched through ----
R=random.Random(5)
def rack(x,y,z,rot,h):
    objs=[box((0,0,h/2),(1.05,.7,h),black,bevel=.02)]
    n=int(h/.2)
    for i in range(n):
        zz=.12+i*.2; objs.append(box((0,-.36,zz),(.94,.06,.165),metal,bevel=.01))
        for k in range(R.randint(3,9)): objs.append(box((-.4+R.random()*.8,-.395,zz+R.choice([-.035,.035])),(.035 if R.random()<.7 else .1,.012,.018),R.choices([led_m,led_r,led_a],[12,1.2,2])[0],bevel=0))
    return place(objs,(x,y,z),(0,0,rot))
def deck(z,hole,S,seed):
    q=random.Random(seed); N=56; ring=[]
    for i in range(N): a=2*math.pi*i/N; r=hole*(1+.16*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,seed*3)))+.1*noise.noise(Vector((math.cos(a)*7,math.sin(a)*7,seed)))); ring.append((r*math.cos(a),r*math.sin(a)))
    out=[]
    for i in range(N): a=2*math.pi*i/N; m=max(abs(math.cos(a)),abs(math.sin(a))); out.append((S*math.cos(a)/m,S*math.sin(a)/m))
    v=[(x,y,z) for x,y in ring]+[(x,y,z) for x,y in out]+[(x*1.05,y*1.05,z-.34) for x,y in ring]+[(x,y,z-.34) for x,y in out]
    f=[];
    for i in range(N): j=(i+1)%N; f+=[(i,N+i,N+j,j),(2*N+j,3*N+j,3*N+i,2*N+i),(j,2*N+j,2*N+i,i)]
    mesh('deck',v,f,conc,smooth=False,bevel=.02)
    for k in range(5): # tile seams and rails
        torus((0,0,z+.004),hole*1.35+k*.7,.012,black,s=64,t=6)
    for i in range(20): # rebar and torn cables
        a=q.uniform(0,6.28); x,y=hole*.98*math.cos(a),hole*.98*math.sin(a); d=q.uniform(.15,.45); tube([(x*1.08,y*1.08,z-.17),(x*(1-d*.5),y*(1-d*.5),z-.17),(x*(1-d*.8),y*(1-d*.8),z-.17-d*q.uniform(.1,1.6))],.016 if i%2 else .03,metal if i%2 else cable,res=3)
    for i in range(34): a=q.uniform(0,6.28); r=hole*q.uniform(1.0,1.45); rock((r*math.cos(a),r*math.sin(a),z+.05),q.uniform(.04,.16),conc,i+seed*50,sub=2)
TIERS=['#c9d3de','#f2c84b','#3ddc97','#4ea3ff','#b07cff','#ff4d5e'] # the game's own depth colours
def terrace(z0,z1,R0,R1,col,i):
    m=mat('ter%d'%i,'#1a2a2f',.42,.55,bump=.25,bscale=6,color2='#0b1518',rough2=.7,wear='#48606a'); glow=mat('glow%d'%i,col,.4,emit=5.5,emitcol=col)
    n=120; q=random.Random(i+3); v=[];f=[]
    nk=[R1*(1+.035*noise.noise(Vector((math.cos(2*math.pi*k/n)*5,math.sin(2*math.pi*k/n)*5,i*3)))) for k in range(n)]
    for r,z in((R0+.1,z0),(None,z0),(None,z0-.12),(None,z1-.4)):
        for k in range(n): a=2*math.pi*k/n; rr=r or nk[k]; v.append((rr*math.cos(a),rr*math.sin(a),z))
    for a_ in range(3):
        for k in range(n): b_=(k+1)%n; f.append((a_*n+k,(a_+1)*n+k,(a_+1)*n+b_,a_*n+b_))
    mesh('ter',v,f,m,smooth=False)
    tube([(nk[k]*1.004*math.cos(2*math.pi*k/n),nk[k]*1.004*math.sin(2*math.pi*k/n),z0+.015) for k in range(n)],.035,glow,cyclic=True,res=3)
    for k in range(int(R1*13)): # server modules set in the wall below each edge
        a=2*math.pi*(k+.5)/int(R1*13); r=R1*.985; h=z0-z1-.55
        if q.random()<.1: continue
        box((r*math.cos(a),r*math.sin(a),z0-.3-h/2),(.09,.38,h),black,(0,0,a),.012)
        for w in range(int(h/.13)):
            if q.random()<.6: box(((r-.05)*math.cos(a)-q.uniform(-.12,.12)*math.sin(a),(r-.05)*math.sin(a)+q.uniform(-.12,.12)*math.cos(a),z0-.38-w*.13),(.012,q.choice((.05,.05,.13)),.022),glow,(0,0,a),0)
    for k in range(30): a=q.uniform(0,6.28); w=q.uniform(R1*1.03,R0*.97); rock((w*math.cos(a),w*math.sin(a),z0+.03),q.uniform(.03,.12),conc,k+i*40,sub=2)
    for k in range(9): # floor plates and torn cables
        a=q.uniform(0,6.28); tube([(R0*1.02*math.cos(a),R0*1.02*math.sin(a),z0+.03),((R0+R1)/2*math.cos(a+.08),(R0+R1)/2*math.sin(a+.08),z0+.05),(nk[0]*math.cos(a+.02),nk[0]*math.sin(a+.02),z0+.02),(R1*.93*math.cos(a),R1*.93*math.sin(a),z0-q.uniform(.4,1.2))],.028,cable,res=3)
    for k in range(3): a=2*math.pi*k/3+i; w=(R0+R1)/2; point((w*math.cos(a),w*math.sin(a),z0+.55),26+R1*9,col,.15)
rad=[8.6,4.7,3.75,2.95,2.25,1.65,1.1]; zz=[-1.6-1.55*k for k in range(7)]
for i in range(6): terrace(zz[i],zz[i+1],rad[i],rad[i+1],TIERS[i],i)
cyl((0,0,zz[6]-.2),1.5,.3,mat('core','#ff9aa8',emit=6,emitcol='#ff3a55'),v=64); point((0,0,zz[6]+.8),420,'#ff4a66',.4)
for i in range(46):
    z=R.uniform(-8,1.5); a=R.uniform(0,6.28); r=R.uniform(.5,1.0)*max(.8,4.4+z*.42); (abs(a-4.71)<1.2 and z>-3) or rock((r*math.cos(a),r*math.sin(a),z),R.uniform(.03,.13),conc,i+900,sub=2)
embers(110,(-2.6,-2.6,-14),(2.6,2.6,1.5),'#ff6a4a',9,(.006,.018))
silk=mat('silk','#fff1e8',emit=5)
b.location=(0,0,.35)
b.rotation_euler=(math.radians(-44),math.radians(5),math.radians(-9))
tube([(.1,.95,1.2),(.12,1.0,4),(.1,1.0,9)],.012,silk)
fog(.006,'#a5c0dc',(16,16,46),(0,0,-12),.3)
area((-3.4,-3.0,5.6),(0,0,0),1.8,480,'#fff0e6'); area((3.6,-2.2,1.5),(0,0,0),1.6,260,'#4ea3ff'); area((1.5,3.8,2.5),(0,0,0),1.2,300,'#ff8a70')
camera((0,-6.0,7.4),(0,.12,-.35),44,3.2,(0,-.6,.8))
s['near']=3.; render('edge',[b])
