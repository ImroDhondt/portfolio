from lib import *
s=reset(6); world('#06201f',.35)
gl=mat('gl','#f4f6ef',.2,0,coat=1); rub=mat('rub','#0c1413',.6,bump=.3,bscale=40); steel=mat('steel','#9fb1b0',.25,1,rough2=.45,bump=.08,bscale=22); pipe=mat('pipe','#2b4a49',.35,.8,rough2=.6,bump=.2,bscale=6,color2='#1a3130',wear='#6f9290'); yellow=mat('yel','#f0b429',.35,coat=.5,wear='#8a6a20',bump=.06); conc=mat('conc','#33474a',.7,bump=.5,bscale=4,color2='#1f2f32',rough2=.4); mint=mat('mint','#7dffe2',emit=7,emitcol='#40ffd0'); paper=mat('paper','#eef5ee',.7); ink=mat('ink','#1b3436',.6); visor=mat('visor','#a8ffee',.03,trans=.95,ior=1.2,alpha=.55,coat=1); ylens=mat('lens','#e9fffb',.05,emit=11,emitcol='#c6fff2')
teal=mat('teal','#12b99c',.16,.05,coat=1)
def helmet():
    N=96;M=40;v=[];f=[]
    for j in range(M+1):
        t=j/M; e=t*math.pi/2
        for i in range(N):
            a=2*math.pi*i/N; x=math.cos(a)*math.sin(e); y=math.sin(a)*math.sin(e); z=math.cos(e)**.86 if e<math.pi/2-1e-6 else 0
            r=1+.0
            # three raised ribs along the crown
            for c,wd,hh in((0,.13,.055),(-.3,.06,.035),(.3,.06,.035)):
                d=abs(x-c); r+=hh*max(0,1-(d/wd)**4)*(1-t**6)*(1 if y<.75 else 0)
            v.append((x*.98*r,y*1.18*r,z*.92*r))
    for j in range(M):
        for i in range(N): f.append((j*N+i,(j+1)*N+i,(j+1)*N+(i+1)%N,j*N+(i+1)%N))
    d=mesh('dome',v,f,gl); d.modifiers.new('s','SOLIDIFY').thickness=.05
    v=[];f=[]; # brim, longer in front (-Y)
    prof=[(.97,.03),(1.0,.05),(1.04,.02),(1.1,-.02),(1.13,-.05),(1.12,-.08),(1.04,-.06),(.96,-.03)]
    for i in range(N):
        a=2*math.pi*i/N; fr=max(0,-math.sin(a))**2.2; 
        for k,(r,z) in enumerate(prof): q=(r-1)*(1+2.7*fr); v.append((math.cos(a)*(.98+q),math.sin(a)*(1.18+q*1.05),z-.09*fr*max(0,(r-1)*7)+.0))
    P=len(prof)
    for i in range(N):
        for k in range(P): f.append((i*P+k,((i+1)%N)*P+k,((i+1)%N)*P+(k+1)%P,i*P+(k+1)%P))
    mesh('brim',v,f,gl)
    # strap clip, ear cups, head lamp
    for sg in(-1,1):
        cyl((sg*1.13,.05,-.3),.34,.2,teal,(0,math.pi/2,0),64,.05); torus((sg*1.03,.05,-.3),.31,.075,rub,(0,math.pi/2,0),s=64,t=16); torus((sg*1.225,.05,-.3),.22,.016,steel,(0,math.pi/2,0),s=64); cyl((sg*1.235,.05,-.3),.1,.03,steel,(0,math.pi/2,0),40)
        tube([(sg*1.12,.05,-.05),(sg*1.14,.05,.12),(sg*1.0,.05,.3)],.035,steel)
        for q in range(4): box((sg*1.0,-.45+q*.09,.2-.02*q),(.06,.045,.16),rub,(0,sg*.25,0),.01)
        tube([(sg*.93,.2,-.1),(sg*.8,-.2,-.75),(sg*.35,-.42,-1.08),(0,-.46,-1.13)],.022,rub)
    box((0,-1.2,.38),(.44,.2,.3),rub,(.3,0,0),.05); cyl((0,-1.32,.4),.155,.12,steel,(math.pi/2+.18,0,0),64,.02); cyl((0,-1.385,.41),.125,.03,ylens,(math.pi/2+.18,0,0),48,.008); torus((0,-1.395,.412),.135,.016,rub,(math.pi/2+.18,0,0),s=48,t=10)
    tube([(-.98,-.3,.32),(-.6,-1.0,.36),(0,-1.17,.38),(.6,-1.0,.36),(.98,-.3,.32),(.75,.95,.3),(0,1.24,.3),(-.75,.95,.3)],.035,rub,cyclic=True)
    # check mark badge on the front rib side
    b=cyl((.0,-1.02,.78),.17,.03,steel,(math.radians(52),0,0),48,.01)
h=place(group(helmet),(0,0,2.18),(math.radians(4),math.radians(-5),math.radians(28)))
# pedestal
cyl((0,0,.35),1.45,.3,steel,v=96,bevel=.04); cyl((0,0,.75),1.15,.55,pipe,v=96,bevel=.04); cyl((0,0,1.05),1.28,.1,steel,v=96,bevel=.03); torus((0,0,.93),1.17,.022,mint); torus((0,0,.52),1.47,.02,mint)
for i in range(24): a=2*math.pi*i/24; cyl((1.36*math.cos(a),1.36*math.sin(a),.52),.035,.05,steel,v=6,bevel=.005)
bpy.ops.object.empty_add()
# head form carrying the helmet
lathe([(0,2.4),(.5,2.3),(.72,2.0),(.7,1.7),(.5,1.45),(.3,1.35),(.28,1.1)],mat('form','#122a2a',.35,.6),n=64)
# floating inspection sheets with ticks
def sheet(x,y,z,rz,rx,k):
    g=[box((0,.012,0),(.82,.02,1.12),pipe,bevel=.01),box((0,0,0),(.76,.012,1.04),paper,bevel=.004),box((0,-.015,.53),(.3,.05,.09),steel,bevel=.015),box((-.12,-.009,.36),(.42,.004,.06),ink,bevel=0)]
    for i in range(5):
        zz=.2-i*.145; g+=[box((-.27,-.009,zz),(.085,.004,.085),mint if i<4 else ink,bevel=0),box((.09,-.009,zz+.02),(.42-.05*(i%3),.004,.022),ink,bevel=0),box((.03,-.009,zz-.02),(.3,.004,.016),pipe,bevel=0)]
    place(g,(x,y,z),(rx,k,rz))
for a in[(-2.35,.3,2.55,.42,.05,.1),(2.4,.5,2.75,-.42,-.05,-.12),(-1.95,-1.0,1.05,.5,-.25,-.16),(2.05,-.9,1.2,-.5,-.2,.14),(-3.3,2.4,3.3,.3,.1,-.1),(3.4,2.6,3.6,-.3,0,.12)]: sheet(*a)
# plant hall
box((0,14,-.1),(40,60,.2),conc,bevel=0)
for k in range(7): torus((0,0,.02),2.2+k*.02 if k<2 else 2.6,.012,yellow,s=96,t=6)
for sg in(-1,1):
    for k in range(-3,24): box((sg*2.9+.0,k*.9,.012),(.16,.55,.01),yellow,(0,0,.6),0)
    for y in np.arange(1.5,34,4.2):
        box((sg*5.4,y,4),(.4,.5,8.4),pipe,bevel=.03)
        for z in(1,3.2,5.4): box((sg*5.4,y,z),(.62,.72,.1),steel,bevel=.02)
        box((sg*3.6,y,7.6),(3.6,.3,.5),pipe,bevel=.03); box((sg*4.9,y-.32,2.4),(.08,.05,1.3),mint,bevel=0); point((sg*4.4,y-.5,2.4),42,'#4fffd8',.3)
    for k,(x,z,r) in enumerate([(4.7,.55,.32),(4.5,1.35,.2),(4.9,3.9,.36),(4.3,4.6,.17),(4.45,5.3,.24),(4.8,6.2,.3)]):
        cyl((sg*x,14,z),r,44,pipe if k%3 else (yellow if k==3 else steel),(math.pi/2,0,0),40,0)
        for y in np.arange(.4,32,2.1): cyl((sg*x,y+k*.35,z),r*1.3,.12,steel,(math.pi/2,0,0),40,.015)
    for y in(2.6,6.8,11):
        cyl((sg*4.45,y,1.6),.05,.5,steel,v=16); torus((sg*4.45,y,1.9),.3,.035,mat('valve','#ff5a4a',.35,coat=.6),s=48,t=12)
        for a in range(4): cyl((sg*4.45,y,1.9),.018,.58,steel,(math.pi/2,0,a*math.pi/4),10,0)
        cyl((sg*4.45,y+1.4,1.95),.25,.12,steel,(math.pi/2,0,0),48,.02); cyl((sg*4.45,y+1.33,1.95),.21,.02,paper,(math.pi/2,0,0),48,0); box((sg*4.45,y+1.31,2.0),(.02,.01,.15),mat('nd','#ff5a4a',.4),(0,.6,0),0)
cyl((0,31,4),3.4,1.2,pipe,(math.pi/2,0,0),96,.1); torus((0,30.3,4),3.4,.22,steel,(math.pi/2,0,0)); torus((0,30.2,4),2.5,.07,mint,(math.pi/2,0,0)); cyl((0,30.6,4),2.3,.6,mat('turb','#bffff0',emit=1.8,emitcol='#58ffd6'),(math.pi/2,0,0),96)
for k in range(18): a=2*math.pi*k/18; box((1.45*math.cos(a),30.2,4+1.45*math.sin(a)),(1.9,.05,.32),pipe,(.0,-a,0),.02)
embers(80,(-3.5,-3,.1),(3.5,6,4.5),'#8dffe6',4,(.004,.012))
fog(.0065,'#a6ece0',(16,46,12),(0,18,5),.45)
spot((0,1.5,8.2),(0,0,1.5),5200,'#d8fff6',42,.6,.4); area((-3.3,-3.6,4.4),(0,0,2),1.6,420,'#fff4e4'); area((3.8,-.4,2.4),(0,0,2),1.4,260,'#25d6b8'); area((0,3.6,4.8),(0,0,2.3),1.6,420,'#8ffff0')
camera((0,-8.4,1.75),(0,0,2.05),48,2.4,(0,-1,2.3))
s['near']=3.6; render('qhse',[h])
