# Tres satélites de reparto. Diseño propio.
from kit import *
def build():
    teal=painted('teal','#2a8a88',under='#7d4128',wear=.9,rough=.42,dust=0,scale=1.4,edge=.03);cream=painted('cream','#efe0c4',under='#7a5140',wear=.9,rough=.48,dust=0,scale=1.2,edge=.03);coral=painted('coral','#e2603f',under='#5d3226',wear=.9,rough=.45,dust=0,scale=1.4,edge=.03);mustard=painted('mustard','#e8ad45',under='#6a4028',wear=.9,rough=.45,dust=0,scale=1.4,edge=.03)
    brass=metal('brass','#d09a50',.34,.8,0);steel=metal('steel','#8b8c98',.4,.9,0);lamp=simple('lamp','#ffd48a',.4,emit=1,emitc='#ffc066');dark=simple('dark','#2a2636',.6)
    k=N('cell');w=k.n('TexBrick');w.offset=0;w.inputs['Scale'].default_value=7;w.inputs['Color1'].default_value=lin('#27408f');w.inputs['Color2'].default_value=lin('#3a5cb0');w.inputs['Mortar'].default_value=lin('#c9b48c');w.inputs['Mortar Size'].default_value=.02;w.inputs['Brick Width'].default_value=.5;w.inputs['Row Height'].default_value=.5;k.l(k.co(),w.inputs['Vector']);k.l(w.outputs[0],k.p.inputs['Base Color']);k.p.inputs['Roughness'].default_value=.3;cell=k.m
    out=[]
    # 1. Buzón: cuerpo de buzón redondeado con alas solares y banderín
    A=empty(name='buzon');out.append(A);v=[];n=18;prof=[(.45*math.cos(math.pi*i/n),.45*math.sin(math.pi*i/n)) for i in range(n+1)]+[(-.45,-.38),(.45,-.38)]
    for y in(-.62,.62):v+=[(x,y,z) for x,z in prof]
    m=len(prof);f=[tuple(range(m)),tuple(range(2*m-1,m-1,-1))]+[(i,i+m,(i+1)%m+m,(i+1)%m) for i in range(m)];o=mesh('b',v,f,coral,A,bevel=.045);import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    for y in(-.45,.45):
        o=mesh('aro',[(x*1.04,y+q,z*1.04) for q in(-.03,.03) for x,z in prof],[(i,i+m,(i+1)%m+m,(i+1)%m) for i in range(m)],brass,A);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.03
    box((.56,.06,.11),dark,A,(0,-.63,.12),bevel=.03);box((.64,.05,.05),brass,A,(0,-.65,.2),bevel=.015);cyl(.1,.05,lamp,A,(0,-.65,-.14),(math.pi/2,0,0),seg=24);torus(.11,.022,brass,A,(0,-.66,-.14),(math.pi/2,0,0),seg=24)
    for s in(-1,1):
        cyl(.035,.5,steel,A,(s*.68,0,-.05),(0,math.pi/2,0),seg=12);box((1.35,.62,.035),cell,A,(s*1.6,0,-.05),bevel=.008,seg=1)
        for y in(-.33,.33):box((1.4,.05,.06),cream,A,(s*1.6,y,-.05),bevel=.01,seg=1)
        for x in(.92,1.6,2.28):box((.05,.66,.06),cream,A,(s*x,0,-.05),bevel=.01,seg=1)
    box((.03,.04,.42),brass,A,(.5,.2,.32),bevel=.008,seg=1);box((.03,.24,.16),mustard,A,(.5,.3,.46),bevel=.01,seg=1)
    # 2. Farolillo: linterna con plato
    A=empty(name='farolillo');out.append(A)
    lathe('c',[(0,-.7),(.16,-.68),(.3,-.55),(.42,-.38),(.44,-.3),(.36,-.26)],teal,A,36);lathe('v',[(.36,-.27),(.4,-.05),(.36,.2)],lamp,A,36);lathe('t',[(0,.6),(.1,.59),(.3,.44),(.46,.27),(.47,.21),(.36,.19)],teal,A,36);torus(.45,.025,brass,A,(0,0,.23),seg=36);torus(.43,.025,brass,A,(0,0,-.3),seg=36)
    for i in range(8):
        a=i*math.pi/4;tube([(.37*math.cos(a),.37*math.sin(a),-.28),(.425*math.cos(a),.425*math.sin(a),-.04),(.37*math.cos(a),.37*math.sin(a),.22)],.017,brass,A).data.bevel_resolution=1
    H=empty((0,0,.72),A);H.rotation_euler=(math.radians(24),math.radians(18),0);o=lathe('p',[(r*.62,.42*r*r) for r in(0,.25,.5,.75,1)],cream,H,36);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.025;torus(.62,.022,coral,H,(0,0,.42),seg=36);cyl(.015,.6,steel,H,(0,0,.3),seg=8,bevel=0);ball(.05,coral,H,(0,0,.62),seg=14);cyl(.06,.2,steel,A,(0,0,.64),seg=14)
    for i in range(3):
        a=i*2.094;o=tube([(.3*math.cos(a),.3*math.sin(a),-.52),(.75*math.cos(a),.75*math.sin(a),-1.0),(.95*math.cos(a),.95*math.sin(a),-1.55)],.02,steel,A);o.data.bevel_resolution=1;ball(.05,mustard,A,(.95*math.cos(a),.95*math.sin(a),-1.55),seg=12)
    # 3. Tonel: depósito viejo con costillas y tobera
    A=empty(name='tonel');out.append(A)
    lathe('d',[(0,.86),(.2,.84),(.36,.74),(.42,.6),(.42,-.6),(.36,-.72),(.2,-.78),(0,-.78)],cream,A,40)
    lathe('f1',[(.425,.12),(.435,.14),(.435,.42),(.425,.44)],mustard,A,40)
    for z in(.58,.05,-.2,-.58):torus(.425,.028,brass if abs(z)>.5 else steel,A,(0,0,z),seg=40)
    lathe('n',[(.12,-.76),(.16,-.86),(.3,-1.12),(.33,-1.2),(.3,-1.2),(.13,-.9),(0,-.88)],steel,A,32)
    for i in range(3):
        a=i*2.094+.4;G=empty((0,0,0),A);G.rotation_euler=(0,0,a);box((.16,.1,.5),coral,G,(.47,0,-.32),bevel=.03);cyl(.055,.36,steel,G,(.5,0,.24),seg=14)
    cyl(.09,.05,lamp,A,(0,0,.88),seg=20);tube([(.2,0,.8),(.35,.1,1.1),(.3,.2,1.45)],.013,steel,A).data.bevel_resolution=1;ball(.035,coral,A,(.3,.2,1.45),seg=10)
    return out
