# Estación Alba: la oficina de correos en órbita. Diseño propio.
from kit import *
def build():
    teal=painted('teal','#2a8a88',under='#7d4128',wear=.7,rough=.4,dust=0,scale=.5,edge=.03);cream=painted('cream','#efe3ca',under='#7a5140',wear=.6,rough=.45,dust=0,scale=.45,edge=.03);coral=painted('coral','#e2603f',under='#5d3226',wear=.65,rough=.42,dust=0,scale=.5,edge=.03)
    brass=metal('brass','#d09a50',.34,.6,0);steel=metal('steel','#8b8c98',.4,.8,0);navy=painted('navy','#2b2c52',under='#8b8c98',wear=.5,rough=.5,dust=0,scale=.6)
    warm=simple('warm','#ffce82',.5,emit=1,emitc='#ffb45a');dim=simple('dim','#33365c',.3);lamp=simple('lamp','#fff0cc',.4,emit=1,emitc='#ffe0a0');green=simple('green','#5fae6a',.8,emit=.35,emitc='#6fc77a');cell=None
    k=N('cell');w=k.n('TexBrick');w.offset=0;w.inputs['Scale'].default_value=5;w.inputs['Color1'].default_value=lin('#27408f');w.inputs['Color2'].default_value=lin('#33539f');w.inputs['Mortar'].default_value=lin('#c9b48c');w.inputs['Mortar Size'].default_value=.018;w.inputs['Brick Width'].default_value=.5;w.inputs['Row Height'].default_value=.5;k.l(k.co(),w.inputs['Vector']);k.l(w.outputs[0],k.p.inputs['Base Color']);k.p.inputs['Roughness'].default_value=.28;cell=k.m
    A=empty(name='alba')
    # Torre central
    lathe('torre',[(0,-3.9),(.12,-3.88),(.2,-3.6),(.34,-3.2),(.62,-2.7),(.72,-2.5),(.72,-2.1),(.6,-2.0),(.6,-1.35),(.95,-1.1),(1.12,-.85),(1.15,-.5),(1.15,.5),(1.08,.75),(.82,1.0),(.62,1.1),(.55,1.3),(.5,2.2),(.62,2.35),(.86,2.42),(.9,2.5),(.86,2.58),(0,2.58)],cream,A,56,sub=0)
    for z,r,m in((-2.5,.725,brass),(-2.1,.725,brass),(-1.02,1.02,brass),(-.56,1.155,coral),(.56,1.155,coral),(1.05,.72,brass),(2.36,.66,brass)):torus(r,.045,m,A,(0,0,z),seg=56)
    lathe('faja',[(1.158,-.42),(1.17,-.4),(1.17,.4),(1.158,.42)],teal,A,56);lathe('faja2',[(.61,-1.9),(.622,-1.88),(.622,-1.5),(.61,-1.48)],coral,A,48);lathe('faja3',[(.56,1.45),(.572,1.47),(.55,1.95),(.53,1.97)],teal,A,48)
    rr=random.Random(4)
    def win(r,z,n,w,h,off=0,t=.03):
        for i in range(n):
            a=(i+off)/n*2*math.pi;box((t,w,h),warm if rr.random()<.75 else dim,A,(r*math.cos(a),r*math.sin(a),z),(0,0,a),bevel=.012,seg=1)
    win(1.165,0,26,.12,.26);win(1.165,.32,26,.05,.05,.5);win(1.165,-.3,26,.05,.05,.5);win(.725,-2.3,16,.12,.14);win(.55,2.1,14,.06,.12);win(.56,1.7,10,.07,.18)
    # Fanal: la cabeza de la torre, pariente de Faro
    lathe('fanal',[(.62,2.6),(.68,2.8),(.68,3.15),(.58,3.4)],simple('fanalv','#ffdf9f',.15,emit=1,emitc='#ffcf80'),A,48);
    for i in range(10):
        a=i/10*6.2832;tube([(.66*math.cos(a),.66*math.sin(a),2.58),(.72*math.cos(a),.72*math.sin(a),2.98),(.6*math.cos(a),.6*math.sin(a),3.42)],.028,brass,A).data.bevel_resolution=2
    torus(.715,.022,brass,A,(0,0,2.98),seg=48);lathe('tapa',[(0,3.38),(.7,3.38),(.84,3.43),(.86,3.5),(.78,3.6),(.55,3.8),(.3,3.94),(.12,4.0),(0,4.0)],teal,A,56);torus(.84,.03,brass,A,(0,0,3.47),seg=56);cyl(.15,.18,brass,A,(0,0,4.07),seg=24);ball(.12,coral,A,(0,0,4.24),seg=20);cyl(.014,1.5,steel,A,(0,0,4.95),seg=6,bevel=0);ball(.045,simple('bal','#ff5d44',.4,emit=1),A,(0,0,5.72),seg=12)
    for z,w in((5.0,.42),(5.35,.26)):cyl(.01,w,steel,A,(0,0,z),(0,math.pi/2,0),seg=6,bevel=0)
    # Invernaderos y brazos con muelles
    for i in range(4):
        a=math.radians(45+90*i);G=empty((0,0,-1.68),A);G.rotation_euler=(0,0,a);cyl(.1,.75,steel,G,(.9,0,0),(0,math.pi/2,0),seg=16);cyl(.36,.16,brass,G,(1.42,0,-.02),seg=32);lathe('cup',[(.0,-.42),(.16,-.4),(.31,-.24),(.36,-.05)],cream if i%2 else coral,G,32,(1.42,0,0))
        lathe('domo',[(.33,.05),(.31,.2),(.22,.33),(.1,.39),(0,.4)],simple('domo','#a9e3dd',.08,emit=.12,emitc='#9fe8d0',coat=1),G,28,(1.42,0,0))
        for j in range(6):b=j/6*6.283;tube([(1.42+.335*math.cos(b),.335*math.sin(b),.05),(1.42+.23*math.cos(b),.23*math.sin(b),.33),(1.42,0,.41)],.014,brass,G).data.bevel_resolution=1
    # Pétalos solares
    for i in range(6):
        a=math.radians(60*i);G=empty((0,0,-3.05),A);G.rotation_euler=(0,math.radians(18),a);box((.9,.07,.07),steel,G,(.75,0,0),bevel=.01,seg=1)
        o=box((2.5,.98,.045),cell,G,(2.35,0,0),bevel=.01,seg=1)
        for y in(-.51,.51):box((2.56,.05,.075),brass,G,(2.35,y,0),bevel=.01,seg=1)
        for x in(1.09,1.93,2.77,3.61):box((.05,1.06,.075),brass,G,(x,0,0),bevel=.01,seg=1)
    # Plato de comunicaciones
    G=empty((0,0,1.25),A);G.rotation_euler=(0,0,math.radians(200));tube([(.5,0,0),(1.0,0,.2),(1.45,0,.2)],.06,steel,G);H=empty((1.55,0,.25),G);H.rotation_euler=(0,math.radians(62),0);prof=[(r*.9,.5*r*r) for r in(0,.2,.4,.6,.8,1)]
    o=lathe('plato',prof,cream,H,44);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.03;torus(.9,.03,coral,H,(0,0,.5),seg=44)
    for i in range(3):a=i*2.094;tube([(.7*math.cos(a),.7*math.sin(a),.32),(0,0,.95)],.014,steel,H).data.bevel_resolution=1
    cyl(.07,.16,brass,H,(0,0,.95),seg=16)
    # Anillo de correos (gira aparte)
    B=empty(name='anillo');R0=3.3;w=.36
    pr=[(R0-.2,-w),(R0+.14,-w),(R0+.26,-w*.62),(R0+.29,0),(R0+.26,w*.62),(R0+.14,w),(R0-.2,w),(R0-.27,w*.6),(R0-.27,-w*.6),(R0-.2,-w)]
    n=12
    for i in range(n):
        a0=i/n*6.28319;m=(teal,cream,cream,coral,cream,cream)[i%6];o=lathe('seg',pr,m,B,14,(0,0,0),(0,0,a0+.012),arc=6.28319/n-.024)
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
        for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
        c=lathe('junta',[(R0-.24,-w-.04),(R0+.16,-w-.04),(R0+.32,0),(R0+.16,w+.04),(R0-.24,w+.04),(R0-.31,0),(R0-.24,-w-.04)],brass,B,2,(0,0,0),(0,0,a0-.018),arc=.036)
        for j in range(7):
            a=a0+(j+.9)/n/7.8*6.28319
            for zz in(-.14,.14):box((.03,.1,.13),warm if rr.random()<.78 else dim,B,((R0+.275)*math.cos(a),(R0+.275)*math.sin(a),zz),(0,0,a),bevel=.012,seg=1)
            box((.1,.1,.03),warm if rr.random()<.6 else dim,B,((R0+.0)*math.cos(a),(R0+.0)*math.sin(a),w+.005),(0,0,a),bevel=.01,seg=1)
    for i in range(6):
        a=i/6*6.28319;d=empty((0,0,0),B);d.rotation_euler=(0,0,a)
        for z in(-.1,.1):cyl(.035,R0-1.2,steel,d,((R0+.95)/2,0,z),(0,math.pi/2,0),seg=10,bevel=0)
        cyl(.11,.5,cream if i%2 else coral,d,(2.2,0,0),(0,math.pi/2,0),seg=20);
        for x in(1.6,2.75):box((.03,.03,.24),steel,d,(x,0,0),bevel=0)
    torus(1.27,.07,brass,B,(0,0,0),seg=56)
    return A,B
if __name__=='__main__':
    s=reset();A,B=build();A.rotation_euler=B.rotation_euler=(math.radians(-16),math.radians(14),0)
    world([(0,'#5a2f4a'),(.45,'#3b3a72'),(.6,'#6a5fa0'),(1,'#20264f')],.6);light('SUN',(-6,-5,6),(0,0,0),4.5,'#ffd9ae',.02);light('SUN',(6,8,1),(0,0,0),3,'#8f7bff',.05)
    camera((0,-19,2.5),(0,0,.4),48,(900,900),40);render('/tmp/bl/station.png')
