import bpy, math, random, sys, time, os
import numpy as np
from mathutils import Vector, Matrix, noise
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','')
def reset(seed=1):
    _cache.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(seed)
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def rgb(h,k=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4)*k for x in c)+(1,)
def world(color='#04161a',strength=.3,vol=0,volcol='#9fd6d8',aniso=.4):
    nt=bpy.context.scene.world.node_tree; nt.nodes.clear()
    o=nt.nodes.new('ShaderNodeOutputWorld'); b=nt.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=rgb(color); b.inputs[1].default_value=strength
    nt.links.new(b.outputs[0],o.inputs[0])
def fog(density=.02,color='#a8dadb',size=(60,60,30),loc=(0,0,10),aniso=.45):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.scale=size; o.name='fog'
    m=bpy.data.materials.new('fog'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); v=nt.nodes.new('ShaderNodeVolumeScatter')
    v.inputs['Color'].default_value=rgb(color); v.inputs['Density'].default_value=density; v.inputs['Anisotropy'].default_value=aniso
    nt.links.new(v.outputs[0],out.inputs['Volume']); o.data.materials.append(m); o['fog']=1; return o
def mat(name,color='#888888',rough=.5,metal=0,emit=0,emitcol=None,trans=0,ior=1.45,coat=0,sss=0,bump=0,bscale=8,detail=6,vary=0,color2=None,rough2=None,alpha=1,sheen=0,wear=None):
    """Principled with noise-driven colour, roughness and bump; wear = edge colour from pointiness."""
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    p=[n for n in N if n.type=='BSDF_PRINCIPLED'][0]; I=p.inputs
    I['Base Color'].default_value=rgb(color); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['IOR'].default_value=ior; I['Transmission Weight'].default_value=trans; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08
    I['Subsurface Weight'].default_value=sss; I['Subsurface Scale'].default_value=.25; I['Alpha'].default_value=alpha; I['Sheen Weight'].default_value=sheen
    if emit: I['Emission Color'].default_value=rgb(emitcol or color); I['Emission Strength'].default_value=emit
    if color2 or rough2 is not None or bump or wear:
        tc=N.new('ShaderNodeTexCoord'); nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=bscale; nz.inputs['Detail'].default_value=detail; nz.inputs['Roughness'].default_value=.62
        L.new(tc.outputs['Object'],nz.inputs['Vector']); src=None
        if color2:
            r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.66
            r.color_ramp.elements[0].color=rgb(color); r.color_ramp.elements[1].color=rgb(color2); L.new(nz.outputs['Fac'],r.inputs[0]); src=r.outputs[0]; L.new(src,I['Base Color'])
        if rough2 is not None:
            mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.35; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=rough; mr.inputs[4].default_value=rough2
            L.new(nz.outputs['Fac'],mr.inputs[0]); L.new(mr.outputs[0],I['Roughness'])
        if wear:
            g=N.new('ShaderNodeNewGeometry'); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.5; r.color_ramp.elements[1].position=.56
            L.new(g.outputs['Pointiness'],r.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(r.outputs[0],mx.inputs[0])
            if src: L.new(src,mx.inputs[6])
            else: mx.inputs[6].default_value=rgb(color)
            mx.inputs[7].default_value=rgb(wear); L.new(mx.outputs[2],I['Base Color'])
        if bump:
            b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.05; L.new(nz.outputs['Fac'],b.inputs['Height']); L.new(b.outputs[0],I['Normal'])
    return m
def fin(o,m=None,bevel=0,smooth=True,seg=3,sub=0):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.harden_normals=False
        o.modifiers.new('wn','WEIGHTED_NORMAL')
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub
    return o
_cache={}
def _add(d,loc,rot,m,bevel=0,scale=None,smooth=True):
    o=bpy.data.objects.new('p',d); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if scale: o.scale=scale
    if bevel:
        q=o.modifiers.new('b','BEVEL'); q.width=bevel; q.segments=2 if bevel<.03 else 3; q.limit_method='ANGLE'; o.modifiers.new('wn','WEIGHTED_NORMAL')
    return o
def _mesh(key,m,build,smooth):
    k=(key,m.name if m else '')
    if k not in _cache:
        import bmesh
        d=bpy.data.meshes.new('p'); bm=bmesh.new(); build(bm); 
        if smooth:
            for f in bm.faces: f.smooth=True
        bm.to_mesh(d); bm.free()
        if m: d.materials.append(m)
        _cache[k]=d
    return _cache[k]
def box(loc,size,m,rot=(0,0,0),bevel=.02):
    import bmesh
    if not bevel: return _add(_mesh('cube',m,lambda bm:bmesh.ops.create_cube(bm,size=1),False),loc,rot,m,scale=size)
    def b(bm):
        bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    return _add(_mesh(('box',)+tuple(round(x,4) for x in size),m,b,True),loc,rot,m,bevel)
def cyl(loc,r,d,m,rot=(0,0,0),v=48,bevel=.01,r2=None):
    import bmesh
    def b(bm): bmesh.ops.create_cone(bm,cap_ends=True,segments=v,radius1=r,radius2=r if r2 is None else r2,depth=d)
    o=_add(_mesh(('cyl',round(r,4),round(d,4),v,r2),m,b,True),loc,rot,m,bevel)
    if not bevel: q=o.modifiers.new('es','EDGE_SPLIT'); q.split_angle=.7
    return o
def ball(loc,r,m,seg=48,scale=(1,1,1)):
    import bmesh
    return _add(_mesh(('ball',seg),m,lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=max(4,seg//2),radius=1),True),loc,(0,0,0),m,scale=tuple(r*x for x in scale))
def torus(loc,R,r,m,rot=(0,0,0),s=96,t=20):
    def b(bm):
        g=[[bm.verts.new(((R+r*math.cos(2*math.pi*j/t))*math.cos(2*math.pi*i/s),(R+r*math.cos(2*math.pi*j/t))*math.sin(2*math.pi*i/s),r*math.sin(2*math.pi*j/t))) for j in range(t)] for i in range(s)]
        for i in range(s):
            for j in range(t): bm.faces.new((g[i][j],g[(i+1)%s][j],g[(i+1)%s][(j+1)%t],g[i][(j+1)%t]))
    return _add(_mesh(('tor',round(R,4),round(r,5),s,t),m,b,True),loc,rot,m)
def mesh(name,v,f,m=None,smooth=True,bevel=0,sub=0):
    d=bpy.data.meshes.new(name); d.from_pydata([tuple(x) for x in v],[],f); d.update(); o=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(o); return fin(o,m,bevel,smooth,sub=sub)
def lathe(profile,m,loc=(0,0,0),rot=(0,0,0),n=96,sub=0):
    v=[];f=[]
    for r,z in profile:
        for i in range(n): a=2*math.pi*i/n; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(profile)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    o=mesh('lathe',v,f,m,sub=sub); o.location=loc; o.rotation_euler=rot; return o
def tube(points,r,m,cyclic=False,res=8,radii=None):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True
    s=c.splines.new('NURBS'); s.points.add(len(points)-1)
    for i,p in enumerate(points): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    s.use_endpoint_u=True; s.use_cyclic_u=cyclic; s.order_u=4
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def rock(loc,r,m,seed=0,rough=.5,sub=4,scale=(1,1,1),cuts=6):
    import bmesh
    seed=seed%24 if sub<3 else seed; R=random.Random(seed)
    planes=[(Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(),R.uniform(.45,.8)) for _ in range(cuts)]
    def b(bm):
        bmesh.ops.create_icosphere(bm,subdivisions=sub+1,radius=1)
        for v in bm.verts:
            p=v.co.copy()
            for n,d in planes:
                k=p.dot(n)
                if k>d: p-=n*(k-d)
            v.co=p*(1+rough*.18*noise.fractal(p*2.2+Vector((seed*7.1,0,0)),1,2,5))
    return _add(_mesh(('rock',seed,sub,rough),m,b,False),loc,(0,0,loc[0]*37+loc[1]*13),m,scale=tuple(r*x for x in scale))
def clone(o,loc=None,rot=None,scale=None):
    n=o.copy(); bpy.context.collection.objects.link(n)
    if loc is not None:n.location=loc
    if rot is not None:n.rotation_euler=rot
    if scale is not None:n.scale=(scale,)*3 if not hasattr(scale,'__len__') else scale
    return n
def area(loc,target,size,power,color='#ffffff',size_y=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=rgb(color)[:3]; l.size=size
    if size_y: l.shape='RECTANGLE'; l.size_y=size_y
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def spot(loc,target,power,color='#ffffff',angle=40,blend=.4,r=.1):
    l=bpy.data.lights.new('s','SPOT'); l.energy=power; l.color=rgb(color)[:3]; l.spot_size=math.radians(angle); l.spot_blend=blend; l.shadow_soft_size=r
    o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,power,color,r=.1):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=rgb(color)[:3]; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=loc; return o
def camera(loc,target,lens=50,fstop=None,focus=None,roll=0):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc
    q=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler()
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    c.clip_end=500; bpy.context.scene.camera=o; return o
def group(fn):
    """Objects created inside fn."""
    before=set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in before]
def place(objs,loc=(0,0,0),rot=(0,0,0),scale=1):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(scale,)*3; return e
def embers(n,boxmin,boxmax,color,strength=20,r=(.006,.025)):
    m=mat('ember',color,emit=strength)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); b=bpy.context.object; b.data.materials.append(m); b.location=(0,0,-500)
    for _ in range(n): clone(b,[random.uniform(a,c) for a,c in zip(boxmin,boxmax)],scale=random.uniform(*r)*(1 if random.random()<.9 else 2))
def render(name,hero=None,w=1920,h=1080,samples=160,exposure=0,look='AgX - Medium High Contrast'):
    draft='--final' not in sys.argv
    s=bpy.context.scene; r=s.render; r.engine='CYCLES'; c=s.cycles
    if draft: w,h,samples=w*2//5,h*2//5,28
    if not draft: w,h,samples=1600,900,32
    r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.04; c.use_denoising=True
    c.max_bounces=8; c.volume_bounces=1; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
    r.threads_mode='FIXED'; r.threads=3; r.use_persistent_data=True
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look=look
    except Exception as e: print(e)
    s.view_settings.exposure=exposure; r.image_settings.color_depth='16' 
    t=time.time(); tag='d_' if draft else ''
    def go(kind,transparent):
        r.film_transparent=transparent; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA' if transparent else 'RGB'; r.image_settings.color_depth='16'
        r.filepath=OUT+tag+name+'_'+kind+'.png'; bpy.ops.render.render(write_still=True)
    if draft or not hero: go('full',False)
    if hero and not draft:
        hs=set(hero)
        for o in hero:
            for ch in o.children_recursive: hs.add(ch)
        hs={o for o in hs if o.type in('MESH','CURVE')}
        for o in hs: o.visible_camera=False
        go('plate',False)
        rest=[o for o in s.objects if o.type in('MESH','CURVE') and o not in hs]
        for o in hs: o.visible_camera=True
        old={o:o.visible_camera for o in rest}
        for o in rest: o.visible_camera=False
        go('hero',True)
        for o in rest: o.visible_camera=old[o]
        # Depth of the plate as grey, near = white.
        for o in hs: o.visible_camera=False
        for o in s.objects:
            if o.get('fog') or o.type=='LIGHT': o.hide_render=True
        cam=s.camera; cam.data.dof.use_dof=False; c.samples=8; c.use_denoising=False
        dm=bpy.data.materials.new('depth'); dm.use_nodes=True; nt=dm.node_tree; nt.nodes.clear()
        cd=nt.nodes.new('ShaderNodeCameraData'); ma=nt.nodes.new('ShaderNodeMath'); ma.operation='DIVIDE'; ma.inputs[0].default_value=s.get('near',2.)
        nt.links.new(cd.outputs['View Z Depth'],ma.inputs[1]); em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(ma.outputs[0],em.inputs[0]); ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],ou.inputs[0])
        s.view_layers[0].material_override=dm; world('#000000',0); s.view_settings.view_transform='Raw'; s.view_settings.look='None'; s.view_settings.exposure=0
        go('depth',False)
    print('RENDERED',name,round(time.time()-t,1),flush=True)
