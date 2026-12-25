import sys;from kit import *
from mathutils import noise as mn
W=sys.argv[1];Q=float(sys.argv[2]);OUT=sys.argv[3];s=reset()
if W=='clouds' or W=='puff':
    k=N('nube');k.t.nodes.remove(k.p);v=k.n('VolumePrincipled');n=k.noise(1.1,7,.62);n2=k.noise(4.5,5,.6);d=k.math('MULTIPLY',k.ramp(k.math('ADD',k.math('MULTIPLY',n,.7),k.math('MULTIPLY',n2,.3)),.36,.52),8);k.l(d,v.inputs['Density']);v.inputs['Color'].default_value=(1,.97,.95,1);v.inputs['Anisotropy'].default_value=.35;k.l(v.outputs[0],k.out.inputs[1]);s.cycles.volume_bounces=5;s.cycles.max_bounces=8
    rr=random.Random(12 if W=='clouds' else 5);bs=[]
    def pile(x,y,z,w,h,n):
        for i in range(n):
            t=rr.uniform(-1,1);r=(1-.62*abs(t))*rr.uniform(.55,1)*h*.62;bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(x+t*w,y+rr.uniform(-.5,.5)*h,z+rr.uniform(0,.75)*h*(1-abs(t)**1.5)));bs.append(bpy.context.object)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(x,y,z-.1*h));bpy.context.object.scale=(w*1.15,h*.6,h*.34);bpy.ops.object.transform_apply(location=False,scale=True);bs.append(bpy.context.object)
    if W=='clouds':
        for q in((-9,3,-2.1,4.2,3.0,16),(-3.4,1,-2.9,3.4,1.9,13),(2.2,3.5,-2.6,3.6,2.3,14),(8.4,1.5,-2.2,4.3,3.5,18),(0,8,-2.2,9,2.6,18),(-13,-1,-3,3,2,9),(13,0,-3,3,2.4,9)):pile(*q)
        cam=((0,-19,.1),(0,0,-.35),34,(int(1800*Q),int(820*Q)))
    else:
        pile(0,0,-.8,3.4,2.3,17);cam=((0,-15,0),(0,0,.1),50,(int(1100*Q),int(620*Q)))
    for b in bs:b.select_set(True)
    bpy.context.view_layer.objects.active=bs[0];bpy.ops.object.join();o=bpy.context.object;m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.085
    for sz,st in((1.5,.75),(.55,.34),(.22,.13)):
        tx=bpy.data.textures.new('t','CLOUDS');tx.noise_scale=sz;tx.noise_depth=3;d=o.modifiers.new('d','DISPLACE');d.texture=tx;d.strength=st;d.mid_level=.42;d.texture_coords='GLOBAL'
    o.data.materials.clear();o.data.materials.append(k.m)
    world([(0,'#b4637a'),(.45,'#d98a86'),(.55,'#f3b691'),(.8,'#9a86c0'),(1,'#5a5aa8')],1.0);light('SUN',(9,6,5),(0,0,0),11,'#ffc48c',.02);s.cycles.volume_step_rate=2 if hasattr(s.cycles,'volume_step_rate') else 0
    camera(*cam,int(24+60*Q))
elif W=='planet':
    k=N('tierra');n=k.noise(.2,14,.6,dist=.5);n2=k.noise(.9,12,.68);land=k.ramp(n,.5,.53);dry=k.mix(k.ramp(n2,.35,.7),'#d98c55','#8c4a3a');sea=k.mix(k.ramp(n2,.3,.7),'#1f5a78','#2c7f8c');c=k.mix(land,sea,dry);cl=k.noise(.34,14,.66,dist=1.6);cm=k.ramp(cl,.52,.68);c=k.mix(cm,c,'#fff1e4');k.l(c,k.p.inputs['Base Color']);k.l(k.math('SUBTRACT',.95,k.math('MULTIPLY',k.math('SUBTRACT',1,land),.5)),k.p.inputs['Roughness'])
    b=k.n('Bump');b.inputs['Strength'].default_value=.5;b.inputs['Distance'].default_value=.02;k.l(k.math('ADD',k.math('MULTIPLY',n2,.4),k.math('MULTIPLY',cm,.6)),b.inputs['Height']);k.l(b.outputs[0],k.p.inputs['Normal'])
    lw=k.n('LayerWeight');lw.inputs[0].default_value=.5;e=k.n('Emission');e.inputs[0].default_value=lin('#ff9c66');e.inputs[1].default_value=.9;mm=k.n('MixShader');k.l(k.ramp(lw.outputs['Facing'],.6,1.0,0,.8),mm.inputs[0]);k.l(k.p.outputs[0],mm.inputs[1]);k.l(e.outputs[0],mm.inputs[2]);k.l(mm.outputs[0],k.out.inputs[0])
    ball(10,k.m,seg=256)
    world([(0,'#0a0818'),(1,'#1a1838')],.25);light('SUN',(-5,-5,8.5),(0,0,0),6,'#ffe0bd',.01);camera((0,-21,13.2),(0,0,10.2),42,(int(2400*Q),int(1000*Q)),int(24+60*Q))
elif W=='plane':
    import robot;q=empty((0,0,0));q.rotation_euler=(math.radians(28),math.radians(-24),math.radians(-52));robot.paperplane(simple('papel','#fff1da',.75,sheen=.3),q)
    world([(0,'#d98a5a'),(.5,'#ffd0a0'),(1,'#7f86c8')],.75);light('SUN',(5,3,4),(0,0,0),3.6,'#ffd09a',.03);camera((0,-4,-.2),(0,0,.02),85,(int(900*Q),int(700*Q)),120)
elif W=='room':
    rr=random.Random(8)
    teal=painted('teal','#1f6f70',under='#7d4128',wear=.6,rough=.45,dust=.05,scale=.8);cream=painted('cream','#e9d8b8',under='#7a5140',wear=.6,rough=.5,dust=.08);coral=painted('coral','#cf5638',under='#5d3226',wear=.7,rough=.45,dust=.05);brass=metal('brass','#c98f45',.3,.8,.05);steel=metal('steel','#77757f',.42,.9,.05);wood=simple('madera','#6b3d27',.45,bump=.35,scale=6,coat=.3);paper=simple('papel','#fff0d6',.8);paper2=simple('papel2','#f0b28a',.8);paper3=simple('papel3','#9fc9c4',.8);bulb=simple('bulb','#ffd89a',.4,emit=26,emitc='#ffb662');dark=simple('dark','#2a1f2c',.7);glassm=simple('luz','#ffcf80',.4,emit=4,emitc='#ffb050')
    # muro curvo de casilleros a los dos lados y gran ventana al fondo
    box((26,16,.2),wood,None,(0,3,-3.1),bevel=0)
    for i in range(27):box((.03,16,.02),dark,None,(-13+i,3,-2.995),bevel=0)
    for sd in(-1,1):
        P=empty((sd*8.2,3.2,0));P.rotation_euler=(0,0,sd*math.radians(-38));cols,rows=9,8;cw,ch=.92,.68
        box((cols*cw+.3,.12,rows*ch+.3),dark,P,(0,.62,-.2),bevel=.02);box((cols*cw+.5,.8,.22),teal,P,(0,.25,rows*ch/2-.02),bevel=.05);box((cols*cw+.5,.9,.45),teal,P,(0,.2,-rows*ch/2-.42),bevel=.06);box((cols*cw+.6,.95,.06),brass,P,(0,.2,rows*ch/2+.12),bevel=.02)
        for i in range(cols+1):box((.05,.7,rows*ch),wood,P,(-cols*cw/2+i*cw,.25,-.2),bevel=.01)
        for j in range(rows+1):box((cols*cw,.7,.05),wood,P,(0,.25,-rows*ch/2+j*ch-.2),bevel=.01)
        for i in range(cols):
            for j in range(rows):
                x=-cols*cw/2+(i+.5)*cw;z=-rows*ch/2+j*ch-.17;q=rr.random()
                if q<.62:
                    for e in range(rr.randint(2,7)):box((.02,.5,rr.uniform(.34,.5)),rr.choice([paper,paper,paper2,paper3]),P,(x-.33+e*.075,.2,z+.26),(0,rr.uniform(-.2,.2),0),bevel=0)
                elif q<.72:box((.55,.45,.36),rr.choice([coral,cream,teal]),P,(x,.2,z+.2),(0,0,rr.uniform(-.2,.2)),bevel=.03)
                elif q<.78:ball(.09,bulb,P,(x,.3,z+.42),seg=16)
                cyl(.028,.02,brass,P,(x,-.115,z-.03),(math.pi/2,0,0),seg=12,bevel=0)
    W0=empty((0,7.4,.9));torus(3.55,.3,teal,W0,rot=(math.pi/2,0,0),seg=128);torus(3.3,.09,brass,W0,(0,-.16,0),(math.pi/2,0,0),seg=128);torus(3.86,.07,brass,W0,(0,-.16,0),(math.pi/2,0,0),seg=128)
    for i in range(24):a=i/24*6.283;ball(.06,brass,W0,(3.58*math.cos(a),-.3,3.58*math.sin(a)),seg=12)
    for a in(0,60,120):o=box((6.6,.09,.09),brass,W0,(0,0,0),(0,math.radians(a),0),bevel=.02)
    torus(1.3,.05,brass,W0,(0,-.02,0),(math.pi/2,0,0),seg=80)
    # muro del fondo con hueco
    v=[];f=[];n=96
    for i in range(n):a=i/n*6.28319;c,q=math.cos(a),math.sin(a);v+=[(3.4*c,0,3.4*q),(16*c,0,12*q)]
    for i in range(n):j=(i+1)%n;f.append((2*i,2*j,2*j+1,2*i+1))
    mesh('muro',v,f,cream,W0,smooth=False).location=(0,.1,0)
    for x in(-5.6,-4.6,4.6,5.6):tube([(x,7,-3),(x,7,4.2),(x*.8,6.6,5.6),(x*.3,5,6.2)],.13,brass if abs(x)>5 else steel)
    for z in(5.2,):
        for y in(6.2,3.4,.6):
            tube([(-11,y,2.6),(-7,y,4.7),(0,y,5.5),(7,y,4.7),(11,y,2.6)],.17,teal);tube([(-11,y-.2,2.45),(-7,y-.2,4.5),(0,y-.2,5.3),(7,y-.2,4.5),(11,y-.2,2.45)],.035,brass)
    for x,y,z in((-3.9,3.2,3.4),(3.9,3.2,3.4),(0,4.6,4.1),(-6.7,1,2.9),(6.7,1,2.9)):
        tube([(x,y,z+.35),(x,y,5.6)],.015,dark);lathe('l',[(.06,.36),(.09,.3),(.36,.08),(.4,0)],coral,None,40,(x,y,z)).modifiers.new('s','SOLIDIFY').thickness=.02;ball(.13,bulb,None,(x,y,z+.06),seg=20);light('POINT',(x,y,z-.05),(0,0,0),170,'#ffbb70',.15)
    # mesa delantera desenfocada con cartas
    k=N('cielo');k.p.inputs['Base Color'].default_value=(0,0,0,1);vv=k.n('TexVoronoi');vv.inputs['Scale'].default_value=2.2;k.l(k.co(),vv.inputs[0]);st=k.ramp(vv.outputs[0],.035,.0);sp=k.n('SeparateXYZ');k.l(k.co(),sp.inputs[0]);gr=k.mix(k.ramp(sp.outputs[2],-3.5,4),'#c56a62','#241a4d');nn=k.noise(.35,8,.6);gr=k.mix(k.ramp(nn,.45,.75,0,.5),gr,'#7d4a94');gr=k.mix(st,gr,'#fff4dc');k.l(gr,k.p.inputs['Emission Color']);k.p.inputs['Emission Strength'].default_value=.95;mesh('fondo',[(-14,12,-9),(14,12,-9),(14,12,12),(-14,12,12)],[(0,1,2,3)],k.m)
    p=ball(6.2,simple('planeta','#e39a6b',.9,emit=.75,emitc='#c8714c'),None,(2.6,17.5,-5.6),seg=96);p.location.y=11.2;p.scale=(1,.05,1)
    light('AREA',(0,6.6,1.5),(0,-3,-1),420,'#d79ac8',5);light('AREA',(0,-7,4.5),(0,3,-.5),520,'#ffcf9c',5)
    world([(0,'#3a2234'),(1,'#3a2f55')],.35);camera((0,-8.6,.35),(0,3,.75),25,(int(2400*Q),int(1350*Q)),int(40+90*Q));s.render.film_transparent=False
if W=='room':s.view_settings.exposure=.45
render(OUT)
