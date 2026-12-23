import re
src=open('ghost_cloth.py').read()
from map import *
s=reset(4); world('#1a1240',.55)
# 1. the ghost: same cloth simulation as before
a=src.index("cloth=mat("); b=src.index("# ground"); exec(src[a:b])
em.location=(-.12,-13.2,.55); em.scale=(.92,)*3; em.rotation_euler=(math.radians(4),math.radians(-6),math.radians(-14))
s.frame_set(45)
# 2. Void Manor, straight from the game's own map file
load(['06_VoidManor'],(0,-2560,0))
orb=mat('orb','#ffd48a',emit=6)
for x,y,z,r in[(a,b-7,c,d) for a,b,c,d in[(-2.0,-5.6,1.0,.03),(.2,-5.4,2.0,.035),(-1.6,-4.2,2.3,.03),(.35,-6,.6,.025),(1.6,-4.9,1.5,.035),(-2.7,-4.0,1.7,.03),(2.4,-3.5,2.6,.04)]]: ball((x,y,z),r,orb,18); point((x,y,z),5,'#ffbe6a',.05)
embers(160,(-7,-15,-1),(7,2,6),'#b69aff',5,(.006,.018))
st=mat('star','#ffffff',emit=3); R=random.Random(1)
for i in range(300): u=R.uniform(-1.1,1.1); e=R.uniform(-.1,.8); ball((150*math.sin(u),150*math.cos(u),150*math.tan(e)*.8),R.uniform(.06,.2),st,6)
fog(.010,'#a99cf0',(60,60,22),(0,16,2),.5)
area((-4,-18,5),(-.1,-13.2,1.9),2,460,'#fff0e0'); area((2.6,-11.6,3.4),(-.1,-13.2,2),1,300,'#b46bff'); point((-.1,-13.1,1.0),26,'#c9b4ff',.3); area((5,-14,4),(0,-9,2),2,420,'#a04dff'); area((0,0,9),(0,-11,1.5),4,2600,'#8f74ff')
if len(sys.argv)>1 and sys.argv[1]=='--probe': pass
camera((0,-19.5,2.3),(0,-8,2.75),44,3.2,(-.1,-13.5,2))
s['near']=5.; render('ghost',[em])
