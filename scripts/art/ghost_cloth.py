from lib import *
s=reset(4); world('#1c1238',.22)
bark=mat('bark','#0d0b16',.9,bump=.8,bscale=14,color2='#1d1830')
stone=mat('stone','#4a4766',.85,bump=.7,bscale=7,color2='#2a2840',wear='#7d7a9c')
soil=mat('soil','#15121f',.95,bump=1,bscale=5,color2='#262038')
cloth=mat('cloth','#e9e4ff',.75,sss=.35,sheen=.6,bump=.12,bscale=60); 
# drape a sheet over a head with a real cloth simulation
n=130; S=3.5; v=[];f=[]
for j in range(n):
    for i in range(n):
        x=(i/(n-1)-.5)*S; y=(j/(n-1)-.5)*S; d=math.hypot(x,y)
        v.append((x,y,2.62+.02*math.sin(x*5)*math.cos(y*4)))
idx=lambda i,j:j*n+i
for j in range(n-1):
    for i in range(n-1):
        cx=((i+.5)/(n-1)-.5)*S; cy=((j+.5)/(n-1)-.5)*S
        if math.hypot(cx,cy)<1.72+.07*math.sin(math.atan2(cy,cx)*9): f.append((idx(i,j),idx(i+1,j),idx(i+1,j+1),idx(i,j+1)))
sheet=mesh('sheet',v,f,cloth)
import bmesh
bm=bmesh.new(); bm.from_mesh(sheet.data); bmesh.ops.delete(bm,geom=[x for x in bm.verts if not x.link_faces],context='VERTS'); bm.to_mesh(sheet.data); bm.free()
tmp=mat('tmp')
col=[ball((0,0,2.0),.42,tmp,scale=(.95,1,1.12)),ball((0,.05,1.35),.36,tmp,scale=(1.25,.8,1.1)),ball((-.72,-.28,1.5),.13,tmp),ball((.7,-.42,1.72),.13,tmp)]
for a in (-1,1):
    e=(-.72,-.28,1.5) if a<0 else (.7,-.42,1.72)
    for k in range(5): t=k/5; col.append(ball((a*.3+(e[0]-a*.3)*t,-.0+e[1]*t,1.55+(e[2]-1.55)*t),.13,tmp,seg=20))
for c in col: c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=.012; c.collision.cloth_friction=12
cl=sheet.modifiers.new('cl','CLOTH'); q=cl.settings; q.quality=6; q.mass=.25; q.bending_stiffness=.25; q.tension_stiffness=12; q.compression_stiffness=12; q.air_damping=1.5
cl.collision_settings.distance_min=.012; cl.collision_settings.use_self_collision=False
s.frame_start=1; s.frame_end=46; cl.point_cache.frame_end=46
w=bpy.ops.object.effector_add(type='WIND',location=(-3,2,1.5),rotation=(0,math.radians(75),math.radians(-30))); bpy.context.object.field.strength=130
for fr in range(1,46): s.frame_set(fr)
dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(sheet.evaluated_get(dg)); ghost=bpy.data.objects.new('ghost',me); bpy.context.collection.objects.link(ghost)
for o in col+[sheet]: bpy.data.objects.remove(o)
fin(ghost,cloth,sub=1); so=ghost.modifiers.new('so','SOLIDIFY'); so.thickness=.012
# eyes: holes into the dark
dark=mat('dark','#020107',.4); glow=mat('glow','#c9a7ff',emit=14)
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
eyes=[]
for x,z,sx in((-.155,2.07,1),(.155,2.07,1),(0,1.84,.6)):
    hit,loc,nor,i=ghost.ray_cast(Vector((x,-3,z)),Vector((0,1,0)))
    e=ball((loc.x,loc.y+.012 if sx==1 else loc.y+.004,loc.z),.085*sx,dark,scale=(.8,.35,1.25)); eyes.append(e)
    if sx==1: eyes.append(ball((loc.x+.012,loc.y-.02,loc.z+.015),.02,glow,16))
g=[ghost]+eyes
em=place(g,loc=(0,0,.35),rot=(math.radians(4),math.radians(-5),math.radians(8)))
# ground
bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=160,size=44,location=(0,10,0)); gr=bpy.context.object
for p in gr.data.vertices:
    c=p.co; p.co.z=.35*noise.fractal(Vector((c.x*.25,c.y*.25,0)),1,2,5)+.05*noise.noise(Vector((c.x*3,c.y*3,2)))-.1+max(0,(abs(c.x)-5)*.12)
fin(gr,soil)
def tomb(x,y,h,r,kind):
    o=[]
    if kind==0:
        pts=[(-.42,0)]+[(-.42,h*.62)]+[(-.42*math.cos(a),h*.62+.42*math.sin(a)) for a in np.linspace(0,math.pi,16)][1:]+[(.42,0)]
        v=[(a,-.09,b) for a,b in pts]+[(a,.09,b) for a,b in pts]; n=len(pts)
        o=mesh('tomb',v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],stone,bevel=.03); 
        o.location=(x,y,-.1); o.rotation_euler=r
    else:
        a=box((0,0,h*.5),(.17,.15,h),stone,bevel=.03); b=box((0,0,h*.72),(.72,.15,.17),stone,bevel=.03); c=box((0,0,.08),(.6,.42,.3),stone,bevel=.04); place([a,b,c],(x,y,-.05),r)
R=random.Random(3)
for x,y,h,k in[(-2.1,.4,1.1,0),(2.2,1.0,1.5,1),(-1.35,3.2,1.5,1),(1.5,3.6,1.1,0),(-3.6,2.6,1.2,0),(3.9,3.4,1.2,0),(-2.7,5.6,1.7,1),(3.0,6.2,1.7,1),(.4,6.8,1.1,0),(-4.9,5,1.2,0),(5.6,5.8,1.5,1),(-.8,-1.7,.7,0)]:
    if y>-1: tomb(x,y,h,(R.uniform(-.12,.12),R.uniform(-.1,.1),R.uniform(-.3,.3)),k)
def branch(p,d,l,r,depth):
    pts=[p];q=p.copy();dd=d.copy()
    for i in range(5):
        dd=(dd+Vector((R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(-.1,.22)))).normalized(); q=q+dd*l/5; pts.append(q.copy())
    tube(pts,1,bark,res=3,radii=[r*(1-.14*i) for i in range(6)])
    if depth:
        for _ in range(3 if depth>1 else 2):
            k=R.randint(2,5); nd=(dd+Vector((R.uniform(-1,1),R.uniform(-.8,.8),R.uniform(-.2,.8)))).normalized(); branch(pts[k],nd,l*R.uniform(.5,.75),r*.45,depth-1)
for x,y,h,r in[(-3.4,1.4,4,.26),(4.0,2.2,4.4,.3),(-5.6,6,5,.32),(6.2,7.5,5,.34),(-1.9,10,5,.3),(2.6,11,5.5,.34)]: branch(Vector((x,y,-.2)),Vector((R.uniform(-.2,.2),0,1)).normalized(),h,r,3)
# souls
orb=mat('orb','#ffd48a',emit=7); 
for x,y,z,r in[(-1.35,-.5,1.35,.055),(1.5,-.7,2.55,.07),(1.05,.9,.7,.04),(-1.0,.8,2.95,.05),(-2.4,-.2,2.4,.035),(2.3,.2,1.5,.045),(-.7,-1.2,.55,.04)]:
    ball((x,y,z),r,orb,20); point((x,y,z),9*(r/.05)**2,'#ffbe6a',.05)
embers(70,(-4,-2,.1),(4,6,4),'#b69aff',7,(.005,.013))
bpy.ops.mesh.primitive_uv_sphere_add(radius=4.2,location=(1.2,34,9.5),segments=64,ring_count=32); fin(bpy.context.object,mat('moon','#cbb9ff',emit=1.1,emitcol='#b9a4ff'))
fog(.013,'#a99cf0',(60,44,14),(0,16,6),.5)
spot((2.5,13,9),(0,0,1.2),15000,'#9a5cff',60,.6,.6); area((-3.2,-3.4,4),(0,0,1.8),1.6,240,'#fff0e0'); area((3.5,.5,1.2),(0,0,1.6),1.2,220,'#8a3dff')
camera((0,-7.2,1.05),(0,0,1.72),50,2.2,(0,-.2,2.2))
s['near']=4.; render('ghost',[em])
