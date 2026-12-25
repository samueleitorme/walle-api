import sys;from kit import *;import numpy as np,station,sats
WHAT=sys.argv[1];SZ=int(sys.argv[2]);s=reset();roots=station.build() if WHAT=='station' else sats.build()
def tree(r):
    out=[]
    def go(o):
        for c in o.children:
            if c.type in('MESH','CURVE'):out.append(c)
            go(c)
    go(r);return out
dg=bpy.context.evaluated_depsgraph_get();objs=[]
for r in roots:
    parts=tree(r);bpy.ops.object.select_all(action='DESELECT')
    for p in parts:p.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.duplicates_make_real() if 0 else None
    bpy.ops.object.convert(target='MESH');bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bpy.ops.object.join();o=bpy.context.object;o.name=r.name;objs.append(o)
    print(o.name,'tris',sum(len(f.vertices)-2 for f in o.data.polygons))
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    o.select_set(True)
    for u in list(o.data.uv_layers):o.data.uv_layers.remove(u)
    o.data.uv_layers.new(name='UVMap')
bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0015,area_weight=.3);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.0015);bpy.ops.object.mode_set(mode='OBJECT')
if WHAT=='sats':
    for i,o in enumerate(objs):o.location.x=i*20
img=bpy.data.images.new('b',SZ,SZ,float_buffer=True);img.colorspace_settings.name='Non-Color'
mats=set(m for o in objs for m in o.data.materials);s.cycles.use_denoising=False;s.render.bake.margin=6
info={}
for m in mats:
    t=m.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=img;t.nodes.active=n;e=t.nodes.new('ShaderNodeEmission');info[m]=(t,t.nodes['Principled BSDF'],e,t.nodes['Material Output'],t.nodes['Material Output'].inputs[0].links[0].from_socket)
def grab():a=np.empty(SZ*SZ*4,'f4');img.pixels.foreach_get(a);return a.reshape(SZ,SZ,4)[::-1,:,:3].copy()
def channel(name,smp):
    s.cycles.samples=smp
    for t,p,e,o,src in info.values():
        i=p.inputs[name]
        for l in list(e.inputs[0].links):t.links.remove(l)
        k=p.inputs['Emission Strength'].default_value if name=='Emission Color' else 1
        if i.links:t.links.new(i.links[0].from_socket,e.inputs[0])
        else:
            v=i.default_value;e.inputs[0].default_value=(v,v,v,1) if isinstance(v,float) else tuple(x*k for x in v[:3])+(1,)
        t.links.new(e.outputs[0],o.inputs[0])
    bpy.ops.object.bake(type='EMIT');return grab()
from PIL import Image
srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-6)**(1/2.4)-.055)
def save(a,n,q,sz=None):
    i=Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
    if sz:i=i.resize((sz,sz),Image.LANCZOS)
    i.save(f'renders/{WHAT}_{n}.webp',quality=q,method=6);i.save(f'renders/{WHAT}_{n}.png')
c=channel('Base Color',24);r=channel('Roughness',8)[...,0];me=channel('Metallic',1)[...,0];em=channel('Emission Color',1)
for t,p,e,o,src in info.values():t.links.new(src,o.inputs[0])
s.cycles.samples=48;w=bpy.data.worlds.new('w');s.world=w;w.light_settings.distance=1.6;bpy.ops.object.bake(type='AO');ao=grab()[...,0]
save(srgb(c),'color',84);save(np.dstack([ao,r,me]),'orm',80,SZ//2);save(srgb(em),'glow',80,SZ//2)
for i,o in enumerate(objs):
    o.location.x=0;o.data.materials.clear();o.data.materials.append(bpy.data.materials.new('atlas') if i==0 else objs[0].data.materials[0])
bpy.ops.object.select_all(action='DESELECT')
for o in objs:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'renders/{WHAT}.glb',use_selection=True,export_format='GLB',export_yup=True,export_image_format='NONE' if 0 else 'AUTO',export_apply=False,export_animations=False)
print('DONE')
