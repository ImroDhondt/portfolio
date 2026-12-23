from lib import *
s=reset(9); world('#123a4a',.55)
china=mat('china','#fbfaf4',.16,coat=1,sss=.25); navy=mat('navy','#1b2745',.25,coat=1); steel=mat('steel','#4a5674',.22,metal=.75,coat=.6); gold=mat('gold','#ffb52e',.2,metal=.85,coat=.7)
leaf=mat('leaf','#1f8f3c',.32,sss=.15,coat=.7,color2='#46b352',bump=.12,bscale=12); vein=mat('vein','#2b8a45',.4,sss=.3); petal=mat('petal','#ff8a05',.28,sss=.15,coat=.6); heart=mat('heart','#ffc233',.3,sss=.15,coat=.6)
leather=mat('leather','#b8702c',.42,coat=.3,bump=.25,bscale=24,color2='#8f4f1c'); flap=mat('flap','#7c431a',.42,coat=.3,bump=.25,bscale=24); wood=mat('wood','#dda675',.5,coat=.2,bump=.15,bscale=14,color2='#c98c58'); ink=mat('ink','#8d6343',.6); tongue=mat('tongue','#ff5b80',.2,sss=.5,coat=1); blush=mat('blush','#ff6f93',.4,sss=.6)
ice=mat('ice','#d8f6ff',.05,trans=1,ior=1.31,bump=.25,bscale=3); dice=mat('dice','#5cc6ee',.08,trans=.7,ior=1.31); snow=mat('snow','#dcefff',.7,sss=.5,bump=.7,bscale=9); sand=mat('sand','#ffb44d',.7,sss=.3,bump=.6,bscale=9,color2='#ff8f2e')
PROF=[(0,0),(.7,0),(1.0,.06),(1.22,.26),(1.32,.6),(1.3,1.0),(1.22,1.3),(1.16,1.46),(1.12,1.52)]
def R(z):
    for (r0,z0),(r1,z1) in zip(PROF[2:],PROF[3:]):
        if z0<=z<=z1: k=(z-z0)/(z1-z0); return r0+(r1-r0)*k
    return 1.2
def on(x,z,out=0): r=R(z)+out; return (x,-math.sqrt(max(.01,r*r-x*x)),z)
def blade(L,W,m,bend=.35):
    v=[];f=[];N=26;M=14
    for i in range(N+1):
        t=i/N; w=W*(math.sin(math.pi*min(1,t*.97+.03))**.62)
        for j in range(M+1): u=j/M*2-1; v.append((t*L,u*w,bend*math.sin(t*2.2)*L*.45+.16*w*abs(u)**1.6-.03*(1-abs(u))**3+.02*math.sin(t*26+abs(u)*5)*(abs(u))))
    for i in range(N):
        for j in range(M): a=i*(M+1)+j; f.append((a,a+1,a+M+2,a+M+1))
    o=mesh('blade',v,f,m); q=o.modifiers.new('so','SOLIDIFY'); q.thickness=.07; q.offset=0; q=o.modifiers.new('sb','SUBSURF'); q.levels=q.render_levels=1
    tube([(t/8*L*.9,0,bend*math.sin(t/8*.9*2.2)*L*.45+.03) for t in range(9)],1,vein,radii=[.032*(1-t/9.5) for t in range(9)])
def arc(cx,z,r,a0,a1,out,th,m):
    p=[]
    for i in range(9): a=math.radians(a0+(a1-a0)*i/8); x=cx+r*math.cos(a); zz=z+r*math.sin(a); p.append(on(x,zz,out))
    tube(p,1,m,radii=[th*(.55+.45*math.sin(math.pi*i/8)) for i in range(9)])
def doctor():
    lathe(PROF,china,n=128,sub=1)
    # screw band, lid, head mirror
    cyl((0,0,1.6),1.22,.26,steel,v=96,bevel=.05)
    for i in range(40): a=2*math.pi*i/40; box((1.225*math.cos(a),1.225*math.sin(a),1.6),(.03,.05,.2),navy,(0,0,a),.01)
    cyl((0,0,1.86),1.3,.27,china,v=96,bevel=.1); torus((0,0,1.735),1.24,.035,navy)
    p=on(-.42,1.45,.0); c=(-.44,-1.27,1.63); cyl(c,.25,.1,navy,(math.radians(80),0,math.radians(-18)),bevel=.03); cyl((c[0]-.03,c[1]-.06,c[2]+.01),.2,.1,gold,(math.radians(80),0,math.radians(-18)),bevel=.04); 
    # face
    for sg in(-1,1):
        pts=[]
        for i in range(24): a=2*math.pi*i/24; pts.append(on(sg*.4+.31*math.cos(a),.98+.31*math.sin(a),.05))
        tube(pts,.04,gold,True)
        arc(sg*.4,.93,.175,18,162,.012,.052,navy)
        q=on(sg*.75,.66,-.045); ball(q,.17,blush,32,(1,.42,.72))
        tube([on(sg*.71,1.02,.05),on(sg*1.0,1.08,.06),(sg*1.28,-.35,1.12)],.032,gold)
    tube([on(-.09,1.0,.05),on(0,1.04,.08),on(.09,1.0,.05)],.036,gold)
    ball(on(0,.5,-.1),.27,navy,40,(1,.72,1)); ball(on(0,.5,-.03),.2,tongue,40,(1,.72,1))
    # leaf collar
    for sg in(-1,1): place(group(lambda:blade(.62,.16,leaf,.1)),on(sg*.68,1.36,.03),(math.radians(75),math.radians(28 if sg>0 else 152),math.radians(sg*28)))
    # plant
    tube([(0,0,1.8),(.02,0,2.3),(-.03,0,2.8),(0,-.02,3.22)],1,leaf,radii=[.17,.14,.12,.1])
    place(group(lambda:blade(1.65,.5,leaf,.3)),(-.03,-.03,2.62),(math.radians(-42),math.radians(-20),math.radians(188)))
    place(group(lambda:blade(1.25,.42,leaf,.25)),(.03,-.02,2.62),(math.radians(42),math.radians(6),math.radians(-10)))
    place(group(lambda:blade(1.05,.34,leaf,.3)),(.02,.0,2.86),(math.radians(48),math.radians(-28),math.radians(4)))
    for i in range(5): a=math.pi/2+2*math.pi*i/5; ball((.31*math.cos(a),-.05,3.4+.31*math.sin(a)),.235,petal,40,(1,.8,1))
    ball((0,-.2,3.4),.225,heart,40)
    # satchel with strap
    tube([(-1.0,-.85,1.5),(-1.28,-.75,1.2),(-1.5,-.72,.85)],1,leather,radii=[.07,.08,.08])
    box((-1.5,-.72,.5),(.72,.42,.72),leather,(0,0,math.radians(-14)),.13); box((-1.505,-.78,.71),(.76,.42,.36),flap,(0,0,math.radians(-14)),.12); ball((-1.56,-1.0,.55),.085,gold,24)
    # clipboard
    def board():
        box((0,0,0),(.8,.09,1.05),wood,bevel=.07); box((0,-.05,.5),(.36,.12,.17),steel,bevel=.05)
        for i,w in enumerate((.5,.42,.3)): box((-.25+w/2,-.055,.2-i*.24),(w,.02,.065),ink,bevel=.02)
    place(group(board),(1.48,-.86,.74),(math.radians(-7),math.radians(11),math.radians(12)))
h=place(group(doctor),(0,0,.12),(math.radians(4),0,math.radians(5)))
def crystal(p,d,L,r,m=ice):
    n=6; v=[];f=[]; R_=random.Random(p[0]*31+p[1]*7+L)
    for z,k in((-.1,.9),(.62,1),(1,0.02)):
        for i in range(n): a=2*math.pi*i/n; q=k*(1+R_.uniform(-.12,.12)); v.append((r*q*math.cos(a),r*q*math.sin(a),L*(z+(R_.uniform(-.06,.06) if 0<z<1 else 0))))
    for j in range(2):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    f+=[tuple(range(n-1,-1,-1)),tuple(range(2*n,3*n))]
    o=mesh('crystal',v,f,m,smooth=False,bevel=.012); o.location=p; o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); return o
Q=random.Random(4)
for i in range(46):
    x=-Q.uniform(1.9,7); y=Q.uniform(-.9,4.4); crystal((x,y,-.1),(Q.uniform(-.35,.4),Q.uniform(-.3,.2),1),Q.uniform(.6,1.4)+.28*max(0,y)+.16*abs(x),Q.uniform(.14,.42),ice if i%3 else dice)
# split ground
for sg,m in((-1,snow),(1,sand)):
    v=[];f=[];N=110
    for j in range(N+1):
        for i in range(N+1):
            x=sg*(i/N)**1.3*13; y=-6+j/N*13; e=.35*noise.noise(Vector((y*.8,3,0)))+.16*noise.noise(Vector((y*3,9,0))); k=min(1,abs(x)*2.2); d=max(0,math.hypot(x,y)-1.5)
            v.append((x*1+e*(1-i/N)+sg*.06,y,-.45*(1-k)**2+.2*noise.fractal(Vector((x*.55,y*.55,3)),1,2,5)*min(1,d)*k))
    for j in range(N):
        for i in range(N): a=j*(N+1)+i; f.append((a,a+1,a+N+2,a+N+1) if sg>0 else (a,a+N+1,a+N+2,a+1))
    mesh('ground',v,f,m)
box((0,0,-.6),(3,14,.05),mat('crack','#9fe8ff',emit=2.2,emitcol='#79dcff'),bevel=0)
# the two-coloured sky disc of the logo, with rays
C=(0,6.6,3.3)
for sg,(a,b) in((-1,('#1f9be0','#48bff2')),(1,('#ff9a12','#ffbb3d'))):
    ms=[mat('sky%d%d'%(sg,i),c,.7,emit=.16,emitcol=c) for i,c in enumerate((a,b))]
    for i in range(14):
        a0=math.pi/2+sg*-1*math.pi*i/14; a1=math.pi/2+sg*-1*math.pi*(i+1)/14; n=8; v=[(C[0]+sg*.1,C[1],C[2])]+[(C[0]+sg*.1+5.6*math.cos(a0+(a1-a0)*t/n),C[1]+(0 if i%2 else .02),C[2]+5.6*math.sin(a0+(a1-a0)*t/n)) for t in range(n+1)]
        mesh('ray',v,[(0,t+1,t+2) for t in range(n)],ms[i%2],smooth=False)
torus((0,6.55,3.3),5.75,.2,navy,(math.pi/2,0,0),160)
box((0,9,4),(40,.1,24),mat('wall','#0d3b4c',.9,emit=.5,emitcol='#0d3f50'),bevel=0)
# snow flakes left, sneeze bubbles and clouds right
def flake(r):
    m=mat('fl','#f4fcff',.3,coat=.6,emit=.35,emitcol='#dff6ff')
    for i in range(3): cylr=math.pi*i/3; box((0,0,0),(2*r,r*.13,r*.15),m,(0,cylr,0),r*.05)
    for i in range(6):
        a=math.pi*i/3
        for sg in(-1,1): b=a+sg*math.radians(48); box((.62*r*math.cos(a)+.16*r*math.cos(b),0,.62*r*math.sin(a)+.16*r*math.sin(b)),(.42*r,r*.12,r*.13),m,(0,-b,0),r*.045)
for x,y,z,r,q in((-2.5,2.2,4.0,.55,.2),(-4.2,3.8,5.3,.7,.5),(-1.65,3.6,4.9,.32,.1),(-3.9,1.0,3.2,.27,.8)): place(group(lambda:flake(r)),(x,y,z),(q*.5,q,q*.6))
bub=mat('bub','#3fb6ec',.06,trans=.55,ior=1.25,coat=1); bub2=mat('bub2','#8fe0ff',.05,trans=.85,ior=1.2,coat=1)
for i in range(30): t=Q.random(); ball((1.9+t*3.6+Q.gauss(0,.15),.5+t*1.4,1.75+t*1.1+Q.gauss(0,.14+.4*t)),Q.uniform(.07,.25)*(1-.35*t),bub if i%3 else bub2,32)
cl=mat('cloud','#fffaf0',.8,sss=.5)
for cx,cy,cz,k in((3.6,5.2,5.6,1),(5.6,4.2,3.9,.75),(2.0,5.6,6.9,.6)):
    for dx,dz,r in((-.62,0,.42),(0,.2,.62),(.62,.02,.46),(0,-.16,.5)): ball((cx+dx*k,cy,cz+dz*k),r*k,cl,40)
for i in range(26): x=Q.uniform(2.1,7); y=Q.uniform(-1.5,4.5); z=.06; place(group(lambda:[ball((.09*math.cos(a*1.2566),.09*math.sin(a*1.2566),0),.07,petal,14) for a in range(5)]+[ball((0,0,.04),.06,heart,14)]),(x,y,z+.06),(Q.random()*.5,Q.random()*.5,0),Q.uniform(.8,1.8))
embers(80,(-5,-3.4,.1),(-.6,5,4.8),'#ffffff',1.6,(.007,.024)); embers(50,(.8,-3.4,.1),(5,5,4.8),'#ffc861',2.4,(.007,.022))
area((-3.6,-4.4,5.2),(0,0,1.6),2.2,430,'#eaf8ff'); area((4.2,-2.4,3.4),(0,0,1.6),1.8,430,'#ffb35a'); area((-3.4,2.2,3.6),(0,0,2),1.6,520,'#5cc8ff'); area((2.8,2.8,5),(0,0,2.3),1.6,560,'#ffc070'); area((0,3.6,8),(0,6.5,3.4),5,330,'#ffffff')
camera((0,-13.6,2.5),(0,0,1.92),52,2.8,(0,-1.1,1.6))
s['near']=9; render('freeze',[h],exposure=-.35)
