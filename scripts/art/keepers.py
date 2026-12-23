from lib import *
s=reset(7); world('#0d2c33',.7)
steel=mat('steel','#d5dde0',.13,1,rough2=.24,bscale=4); gold=mat('gold','#e0a040',.22,1,rough2=.42,bump=.1,bscale=26); leather=mat('leather','#3a1512',.6,bump=.5,bscale=30)
gem=mat('gem','#ff5a2a',.02,trans=.85,ior=1.7,emit=1.6,emitcol='#ff3b10'); stone=mat('stone','#3b4648',.8,bump=.8,bscale=4,color2='#1d2628',wear='#768588'); rune=mat('rune','#ffb648',emit=5); dark=mat('d','#0d1d20',.35,.4)
def sword():
    # diamond-section blade with a fuller
    L=3.1; W=.2; prof=lambda t:W*(1-.18*t) if t<.86 else W*.845*(1-(t-.86)/.14)**.75
    v=[];f=[];N=60
    for i in range(N+1):
        t=i/N; w=max(prof(t),.002); z=-t*L; d=.055*(1-.3*t)*(1 if t<.86 else max(.05,(1-(t-.86)/.14))); fu=.4 if t<.62 else 1
        ring=[(-w,0),(-w*.42,-d),(-w*.16,-d*fu),(w*.16,-d*fu),(w*.42,-d),(w,0),(w*.42,d),(w*.16,d*fu),(-w*.16,d*fu),(-w*.42,d)]
        v+=[(x,y,z) for x,y in ring]
    for i in range(N):
        for k in range(10): f.append((i*10+k,i*10+(k+1)%10,(i+1)*10+(k+1)%10,(i+1)*10+k))
    b=mesh('blade',v,f,steel,smooth=False)
    for sgn in(-1,1):
        tube([(0,0,.06),(sgn*.35,0,.05),(sgn*.62,0,-.03),(sgn*.82,0,-.2),(sgn*.93,0,-.16),(sgn*.9,0,-.05)],1,gold,radii=[.095,.085,.075,.065,.05,.025]); ball((sgn*.9,0,-.04),.05,gold)
        tube([(sgn*.05,-.0,.0),(sgn*.2,0,-.2),(sgn*.13,0,-.42)],1,gold,radii=[.06,.045,.01])
    lathe([(0,.18),(.15,.16),(.17,.07),(.17,-.02),(.13,-.1),(0,-.12)],gold)
    ball((0,-.13,.04),.085,gem,scale=(1,.7,1.2)); torus((0,-.14,.04),.095,.016,gold,(math.pi/2,0,0))
    lathe([(.07,.15),(.082,.5),(.07,.92)],leather)
    for i in range(12): torus((0,0,.2+i*.06),.078,.012,gold if i%3==0 else leather,s=32,t=8)
    lathe([(0,.9),(.09,.9),(.11,.95),(.07,1.0),(.15,1.08),(.17,1.17),(.15,1.26),(.06,1.33),(0,1.35)],gold); ball((0,-.13,1.17),.06,gem)
h=place(group(sword),(0,0,3.02),(math.radians(3),math.radians(-7),math.radians(-10)))
# dais, cracked where the blade went in
def slab(R,z,hh,n,j):
    for i in range(n):
        a0=2*math.pi*i/n+.012; a1=2*math.pi*(i+1)/n-.012; r0=R*.0 if R<1.4 else R-.95
        P=[(r0,a0),(R,a0),(R,(a0+a1)/2),(R,a1),(r0,a1)]; o=random.uniform(-j,j); v=[(r*math.cos(a),r*math.sin(a),z+o) for r,a in P]+[(r*math.cos(a),r*math.sin(a),z+hh+o) for r,a in P]
        mesh('slab',v,[(4,3,2,1,0),(5,6,7,8,9)]+[(k,(k+1)%5,(k+1)%5+5,k+5) for k in range(5)],stone,smooth=False,bevel=.025)
slab(1.3,-.02,.3,9,.02); slab(2.4,-.25,.28,18,.02); slab(3.5,-.5,.3,26,.02); slab(4.6,-.75,.3,34,.03)
torus((0,0,.29),1.02,.013,rune); torus((0,0,.05),2.02,.012,rune)
for i in range(24):
    a=2*math.pi*i/24; box((1.75*math.cos(a),1.75*math.sin(a),.038),(.03,.16 if i%2 else .26,.012),rune,(0,0,a+math.pi/2*(i%3==0)),0)
for i in range(16):
    a=random.uniform(0,6.28);r=random.uniform(.16,.5); rock((r*math.cos(a),r*math.sin(a),.32),random.uniform(.04,.13),stone,i,sub=2)
for i in range(7):
    a=i*.9+.3; tube([(0,0,.285),(.22*math.cos(a),.22*math.sin(a),.287),(.45*math.cos(a+.2),.45*math.sin(a+.2),.286),(.75*math.cos(a+.05),.75*math.sin(a+.05),.284)],1,rune,radii=[.022,.014,.009,.002],res=2)
fl=box((0,8,-.9),(60,60,.4),mat('floor','#0d1a1c',.25,bump=.35,bscale=1.3,rough2=.6),bevel=0)
# hall: colossal pillars and an arch
def pillar(x,y,H=13):
    lathe([(.95,-.8),(.95,-.3),(.8,-.2),(.72,0),(.62,.2),(.58,H*.5),(.55,H),(.8,H+.3),(1,H+.6)],stone,(x,y,0),n=20)
    for k in range(12):
        a=2*math.pi*k/12; cyl((x+.6*math.cos(a),y+.6*math.sin(a),H/2),.07,H,stone,v=10,bevel=0)
    for z in(1.2,1.35,5): torus((x,y,z),.68,.05,gold,s=48,t=10)
for y in(2.8,7,11.5,17,24):
    for x in(-4.9,4.9): pillar(x*(1+.04*y/3),y)
for y in(17,24): 
    for k in range(3): torus((0,y,9),5.2-k*.35,.18,stone,(math.pi/2,0,0),s=80,t=10)
# the deck: cards circling the blade
def card(i):
    t=i/11; a=t*2*math.pi+.35; r=1.75+.25*math.sin(i*2.2); z=1.9+.75*math.sin(a*1+.6)+.18*math.cos(i*3); x=r*math.cos(a)*1.35; y0=0; y=r*math.sin(a)
    if y<0 and abs(x)<.95: x=math.copysign(1.25,x)
    red=i%2; W,H=.5,.72
    base=mat('cb%d'%i,'#7c1a14' if red else '#103f6b',.3,.3,coat=.6); g=[]
    g.append(box((0,0,0),(W,.022,H),gold,bevel=.01)); g.append(box((0,-.008,0),(W*.88,.022,H*.91),base,bevel=.008)); g.append(box((0,.008,0),(W*.88,.022,H*.91),base,bevel=.008))
    for sg in(-1,1):
        for R,rr in((.15,.009),(.115,.006)): g.append(torus((0,sg*.021,0),R,rr,gold,(math.pi/2,0,0),s=48,t=8))
        for k in range(4): q=box((0,sg*.02,0),(.012,.008,.44 if k%2==0 else .3),gold,(0,k*math.pi/4,0),0); g.append(q)
        d=ball((0,sg*.024,0),.05,gem if red else mat('bg%d%d'%(i,sg),'#4db4ff',.05,emit=2.5),4,scale=(1,.4,1.5)); g.append(d)
    place(g,(x,y,z),(random.uniform(-.35,.35),random.uniform(-.45,.45),math.atan2(y,x)+math.pi/2+random.uniform(-.5,.5)))
for i in range(11): card(i)
embers(190,(-3.5,-3,0),(3.5,5,4.6),'#ff8a2c',9,(.005,.017))
fog(.006,'#bcd6d4',(40,46,18),(0,14,7),.55)
area((0,12,9),(0,0,3),4,1500,'#3fa7b8')
spot((.8,19,13.5),(0,0,1.4),60000,'#ffb765',26,.5,.5); point((0,-.2,.55),70,'#ff9a30',.25)
area((-3.4,-3,4.4),(0,0,1.8),1.4,260,'#ffe3b0'); area((4,-1.2,2.6),(0,0,1.8),1.3,420,'#46c8ff'); area((0,-6,6),(0,0,0),3,60,'#8fd0d6')
camera((0,-10.6,1.35),(0,0,2.3),47,2.4,(0,-.1,2.4))
s['near']=3.5; render('keepers',[h])
