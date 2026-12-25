import bpy, math, random
from mathutils import Vector, Matrix, Euler
R=random.Random(5)
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.max_bounces=6;s.cycles.transparent_max_bounces=12
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print('look',e)
    s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    return s
class N:
    """Pequeño ayudante para nodos"""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.p=s.t.nodes['Principled BSDF'];s.out=s.t.nodes['Material Output']
    def n(s,k,**kw):
        x=s.t.nodes.new('ShaderNode'+k)
        for a,b in kw.items():setattr(x,a,b)
        return x
    def l(s,a,b):s.t.links.new(a,b)
    def math(s,op,a,b=0,clamp=False):
        x=s.n('Math',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b)):
            if hasattr(v,'node'):s.l(v,x.inputs[i])
            else:x.inputs[i].default_value=v
        return x.outputs[0]
    def noise(s,scale,detail=6,rough=.6,co=None,dist=0):
        x=s.n('TexNoise');x.inputs['Scale'].default_value=scale;x.inputs['Detail'].default_value=detail;x.inputs['Roughness'].default_value=rough;x.inputs['Distortion'].default_value=dist
        s.l(co or s.co(),x.inputs['Vector']);return x.outputs[0]
    def co(s):
        if not hasattr(s,'_c'):s._c=s.n('TexCoord').outputs['Object']
        return s._c
    def ramp(s,v,a,b,lo=0,hi=1):
        x=s.n('MapRange');x.interpolation_type='SMOOTHSTEP';s.l(v,x.inputs[0])
        for i,k in enumerate((a,b,lo,hi)):x.inputs[i+1].default_value=k
        return x.outputs[0]
    def mix(s,f,a,b):
        x=s.n('MixRGB')
        for i,v in enumerate((f,a,b)):
            if hasattr(v,'node'):s.l(v,x.inputs[i])
            else:x.inputs[i].default_value=v if i==0 else (lin(v) if isinstance(v,str) else v)
        return x.outputs[0]
HAZE=None # (color, inicio, fin, fuerza)
def haze(k):
    if not HAZE:return
    col,a,b,f=HAZE;cam=k.n('CameraData').outputs['View Distance'];fac=k.ramp(cam,a,b,0,f)
    e=k.n('Emission');e.inputs[0].default_value=lin(col);m=k.n('MixShader');k.l(fac,m.inputs[0]);src=k.out.inputs[0].links[0].from_socket;k.l(src,m.inputs[1]);k.l(e.outputs[0],m.inputs[2]);k.l(m.outputs[0],k.out.inputs[0])
def painted(name,color,under='#8a4a2c',wear=.5,rough=.38,metal=0,dust=.35,dustc='#d9a877',scale=1,coat=.3,edge=.02,stripe=None):
    k=N(name);p=k.p
    n1=k.noise(3*scale,8,.65);n2=k.noise(22*scale,6,.7);n3=k.noise(90*scale,3,.5)
    bev=k.n('Bevel');bev.samples=4;bev.inputs[0].default_value=edge
    geo=k.n('NewGeometry');dot=k.n('VectorMath',operation='DOT_PRODUCT');k.l(bev.outputs[0],dot.inputs[0]);k.l(geo.outputs['Normal'],dot.inputs[1])
    ed=k.ramp(dot.outputs['Value'],.995,.86)
    e=k.ramp(k.math('ADD',k.math('MULTIPLY',ed,.62),n2),.98-wear*.22,1.04-wear*.22)
    chips=k.ramp(k.math('ADD',k.math('MULTIPLY',n1,.6),k.math('MULTIPLY',n2,.4)),.665-wear*.09,.675-wear*.09)
    mask=k.math('MAXIMUM',e,chips)
    var=k.mix(k.ramp(n1,.3,.75),color,[c*.72 for c in lin(color)[:3]]+[1])
    u=k.mix(k.ramp(n2,.35,.65),under,[c*.45 for c in lin(under)[:3]]+[1])
    c=k.mix(mask,var,u)
    ao=k.n('AmbientOcclusion');ao.samples=6;ao.inputs['Distance'].default_value=.12
    c=k.mix(k.ramp(ao.outputs['AO'],.75,.25,0,.65),c,'#2a1a18')
    sep=k.n('SeparateXYZ');k.l(geo.outputs['Normal'],sep.inputs[0])
    d=k.math('MULTIPLY',k.ramp(sep.outputs[2],.25,.95),k.ramp(n1,.35,.6,.25,1));d=k.math('MULTIPLY',d,dust)
    c=k.mix(d,c,dustc)
    k.l(c,p.inputs['Base Color'])
    r=k.math('ADD',k.math('MULTIPLY',n2,.25),rough-.12);r=k.math('ADD',r,k.math('MULTIPLY',k.math('MAXIMUM',mask,d),.35),True);k.l(r,p.inputs['Roughness'])
    p.inputs['Metallic'].default_value=metal
    k.l(k.math('MULTIPLY',k.math('SUBTRACT',1,mask),coat),p.inputs['Coat Weight']);p.inputs['Coat Roughness'].default_value=.18
    b=k.n('Bump');b.inputs['Strength'].default_value=.28;b.inputs['Distance'].default_value=.01;h=k.math('SUBTRACT',k.math('MULTIPLY',n3,.12),k.math('MULTIPLY',mask,.8));k.l(h,b.inputs['Height']);k.l(b.outputs[0],p.inputs['Normal'])
    haze(k);return k.m
def metal(name,color,rough=.32,dirt=.5,dust=.2):
    return painted(name,color,under='#3a2a22',wear=.15*dirt*2,rough=rough,metal=1,dust=dust,coat=0)
def simple(name,color,rough=.6,metal=0,emit=0,emitc=None,bump=0,scale=30,trans=0,coat=0,sheen=0):
    k=N(name);p=k.p;p.inputs['Base Color'].default_value=lin(color);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Transmission Weight'].default_value=trans;p.inputs['Coat Weight'].default_value=coat;p.inputs['Sheen Weight'].default_value=sheen
    if emit:p.inputs['Emission Color'].default_value=lin(emitc or color);p.inputs['Emission Strength'].default_value=emit
    if bump:
        b=k.n('Bump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.02;n=k.noise(scale,8,.7);k.l(n,b.inputs['Height']);k.l(b.outputs[0],p.inputs['Normal'])
        c=k.mix(k.ramp(n,.3,.7),color,[x*.6 for x in lin(color)[:3]]+[1]);k.l(c,p.inputs['Base Color'])
    haze(k);return k.m
def obj(o,mat=None,parent=None,smooth=True,bevel=0,sub=0,seg=3):
    if mat:o.data.materials.clear();o.data.materials.append(mat)
    if parent:o.parent=parent
    if smooth:
        for f in o.data.polygons:f.use_smooth=True
    if bevel:
        m=o.modifiers.new('b','BEVEL');m.width=bevel;m.segments=seg;m.limit_method='ANGLE';m.angle_limit=math.radians(35);m.harden_normals=False
    if sub:m=o.modifiers.new('s','SUBSURF');m.levels=sub;m.render_levels=sub
    if smooth and bevel:o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def mesh(name,v,f,mat=None,parent=None,**k):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return obj(o,mat,parent,**k)
def lathe(name,prof,mat,parent=None,seg=64,loc=(0,0,0),rot=(0,0,0),arc=2*math.pi,**k):
    full=abs(arc-2*math.pi)<1e-6;n=seg if full else seg+1;v=[];f=[]
    for r,z in prof:
        for i in range(n):a=arc*i/seg;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg):
            q=(i+1)%n;f.append((j*n+i,j*n+q,(j+1)*n+q,(j+1)*n+i))
    o=mesh(name,v,f,mat,parent,**k);o.location=loc;o.rotation_euler=rot
    import bmesh;b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(o.data);b.free()
    for p in o.data.polygons:p.use_smooth=True
    return o
def cyl(r,h,mat,parent=None,loc=(0,0,0),rot=(0,0,0),r2=None,seg=40,bevel=.01,**k):
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=h,location=loc,rotation=rot);return obj(bpy.context.object,mat,parent,bevel=bevel,**k)
def box(s,mat,parent=None,loc=(0,0,0),rot=(0,0,0),bevel=.02,**k):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return obj(o,mat,parent,bevel=bevel,**k)
def ball(r,mat,parent=None,loc=(0,0,0),scale=(1,1,1),seg=48,**k):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=loc);o=bpy.context.object;o.scale=scale;return obj(o,mat,parent,**k)
def torus(R0,r,mat,parent=None,loc=(0,0,0),rot=(0,0,0),seg=64,**k):
    bpy.ops.mesh.primitive_torus_add(major_radius=R0,minor_radius=r,major_segments=seg,minor_segments=16,location=loc,rotation=rot);return obj(bpy.context.object,mat,parent,**k)
def tube(pts,r,mat,parent=None,cyclic=False,taper=None):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=16;c.use_fill_caps=True;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for i,(b,p) in enumerate(zip(s.bezier_points,pts)):
        b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
        if taper:b.radius=taper[i]
    s.use_cyclic_u=cyclic;o=bpy.data.objects.new('t',c);bpy.context.scene.collection.objects.link(o);o.data.materials.append(mat)
    if parent:o.parent=parent
    return o
def empty(loc=(0,0,0),parent=None,name='e'):
    o=bpy.data.objects.new(name,None);bpy.context.scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
def light(kind,loc,target,energy,color,size=1,**k):
    d=bpy.data.lights.new('l',kind);d.energy=energy;d.color=lin(color)[:3]
    if kind=='AREA':d.size=size
    elif kind=='SUN':d.angle=size
    else:d.shadow_soft_size=size
    o=bpy.data.objects.new('l',d);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(loc,target,lens,res,samples,dof=None,shift=(0,0)):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.lens=lens;c.shift_x,c.shift_y=shift;c.clip_end=5000;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();s.camera=o
    s.render.resolution_x,s.render.resolution_y=res;s.render.resolution_percentage=100;s.cycles.samples=samples
    if dof:c.dof.use_dof=True;c.dof.focus_distance=dof[0];c.dof.aperture_fstop=dof[1]
    return o
def world(stops,strength=1,sunset=None):
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;t=w.node_tree;bg=t.nodes['Background'];c=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');m=t.nodes.new('ShaderNodeMapRange');m.inputs[1].default_value=-1
    t.links.new(c.outputs['Generated'],x.inputs[0]);t.links.new(x.outputs[2],m.inputs[0]);t.links.new(m.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=strength
    e=r.color_ramp.elements
    while len(e)<len(stops):e.new(.5)
    for q,(p,h) in zip(e,stops):q.position=p;q.color=lin(h)
def render(path):
    import time;t=time.time();bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True);print('RENDER',path,round(time.time()-t,1),'s',flush=True)
