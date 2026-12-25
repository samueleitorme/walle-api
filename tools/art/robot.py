from kit import *
import kit
# Faro: un robot farero que reparte señales. Diseño propio.
def build(yaw=0,pitch=0,lid=0,plane=True):
    teal=painted('teal','#2c8f8c',under='#8a4526',wear=.95,rough=.36,dust=.3,coat=.45,edge=.03)
    cream=painted('cream','#efe0c2',under='#7a4a30',wear=.8,rough=.42,dust=.3)
    coral=painted('coral','#e2603f',under='#6d3a28',wear=.85,rough=.38,dust=.25)
    brass=metal('brass','#c98f45',.3,.8);steel=metal('steel','#8b8a90',.36,.8)
    rubber=simple('rubber','#2b2530',.75,bump=.25,scale=60);leather=simple('leather','#8a4f2c',.55,bump=.5,scale=45,coat=.15);paper=simple('paper','#fff3dc',.8,sheen=.2)
    glass=N('glass');g=glass.p;g.inputs['Base Color'].default_value=(1,.97,.9,1);g.inputs['Roughness'].default_value=.03;g.inputs['Transmission Weight'].default_value=1;g.inputs['IOR'].default_value=1.12
    glass=glass.m
    root=empty(name='faro')
    # Botas y piernas
    for s in(-1,1):
        L=empty((s*.27,0,0),root)
        b=ball(.25,coral,L,(0,-.09,.13),(.86,1.28,.74));b.data=b.data.copy()
        for v in b.data.vertices:v.co.z=max(v.co.z,-.1)
        o=cyl(.25,.085,rubber,L,(0,-.09,.04),bevel=.03);o.scale=(.93,1.36,1)
        torus(.135,.035,cream,L,(0,.02,.3))
        lathe('fuelle',[(.095+.018*(i%2),.3+i*.026) for i in range(9)],rubber,L,40,(0,.02,0))
        ball(.115,brass,L,(0,.02,.55));cyl(.03,.27,steel,L,(0,.02,.55),(0,math.pi/2,0),bevel=.008)
        cyl(.075,.24,steel,L,(0,.02,.66));torus(.1,.022,brass,L,(0,.02,.72))
    # Cuerpo: campana esmaltada
    B=empty((0,0,.72),root)
    prof=[(0,0),(.3,0),(.44,.03),(.53,.1),(.575,.2),(.585,.32),(.565,.46),(.52,.6),(.455,.72),(.385,.8),(.3,.85),(0,.86)]
    lathe('cuerpo',prof,teal,B,96,sub=2)
    for z,r,m in((.1,.545,brass),(.5,.565,cream),(.74,.452,brass)):torus(r,.021,m,B,(0,0,z),seg=96)
    for i in range(28):
        a=i/28*2*math.pi;ball(.0135,brass,B,(.578*math.cos(a),.578*math.sin(a),.16),seg=12)
    # Esfera del pecho con aguja y luz
    D=empty((-.245,-.5,.27),B);D.rotation_euler=(math.radians(91),0,math.radians(-26));D.scale=(.82,)*3
    lathe('marco',[(.0,.0),(.185,.0),(.2,.02),(.2,.05),(.18,.068),(.155,.062),(.15,.03)],brass,D,64)
    cyl(.152,.012,simple('dial','#ffe2a6',.5,emit=1.3,emitc='#ffb45a'),D,(0,0,.03),bevel=0)
    for i in range(9):
        a=math.radians(210-i*30);box((.026,.008,.004),rubber,D,(.125*math.cos(a),.125*math.sin(a),.04),(0,0,a),bevel=0)
    a=math.radians(62);box((.12,.012,.006),coral,D,(.045*math.cos(a),.045*math.sin(a),.047),(0,0,a),bevel=.002);cyl(.018,.02,brass,D,(0,0,.048),bevel=.003)
    gl=lathe('cristal',[(.155,.055),(.13,.085),(.08,.1),(0,.105)],glass,D,48);gl.visible_shadow=False
    # Válvula y chapa lateral
    for i,(x,z) in enumerate(((-.27,.2),(-.33,.24))):pass
    cyl(.05,.05,cream,B,(.4,-.38,.3),(math.radians(90),0,math.radians(46)));cyl(.028,.06,simple('piloto','#ff6a4a',.3,emit=5),B,(.41,-.39,.3),(math.radians(90),0,math.radians(46)))
    # Cuello de fuelle
    lathe('cuello',[(.2+.026*(i%2),.84+i*.026) for i in range(8)],rubber,B,56);torus(.235,.028,brass,B,(0,0,1.03))
    # Cabeza: farol
    H=empty((0,0,1.05),B);H.rotation_euler=(math.radians(pitch),0,math.radians(yaw));H.scale=(1.16,)*3
    lathe('base',[(0,0),(.24,0),(.35,.03),(.405,.075),(.415,.13),(.385,.155),(0,.155)],cream,H,96,sub=1)
    g=lathe('farol',[(.365,.15),(.388,.24),(.392,.38),(.372,.5),(.33,.585)],glass,H,96,sub=1);g.visible_shadow=False
    so=g.modifiers.new('so','SOLIDIFY');so.thickness=.014
    for i in range(6):
        a=math.radians(30+i*60)
        if i in(3,4):continue
        tube([(.375*math.cos(a),.375*math.sin(a),.14),(.408*math.cos(a),.408*math.sin(a),.34),(.345*math.cos(a),.345*math.sin(a),.595)],.0135,brass,H)
    lathe('tapa',[(0,.56),(.33,.56),(.405,.575),(.42,.605),(.395,.64),(.3,.72),(.2,.775),(.1,.8),(0,.805)],teal,H,96,sub=1)
    torus(.405,.017,brass,H,(0,0,.6),seg=96)
    cyl(.095,.1,brass,H,(0,0,.84));lathe('sombrerete',[(0,.99),(.05,.985),(.14,.93),(.15,.9),(.12,.885),(0,.885)],coral,H,48)
    torus(.1,.013,steel,H,(0,0,1.06),(math.pi/2,0,0))
    # Ojo: diafragma y lente de faro
    E=empty((0,-.13,.355),H);E.rotation_euler=(math.radians(90),0,0)
    lathe('aro',[(.0,-.05),(.205,-.05),(.232,-.02),(.236,.04),(.215,.07),(.19,.055),(.185,.0)],steel,E,72)
    cyl(.187,.01,simple('retina','#ffb347',.4,emit=2.2,emitc='#ff8a22'),E,(0,0,.005),bevel=0)
    dark=simple('iris','#33221f',.45,.4);k=11
    for i in range(k):
        a=i/k*2*math.pi;v=[(.188*math.cos(a),.188*math.sin(a),.02),(.188*math.cos(a+.62),.188*math.sin(a+.62),.02),(.128*math.cos(a+1.0),.128*math.sin(a+1.0),.03),(.132*math.cos(a+.45),.132*math.sin(a+.45),.032)]
        mesh('hoja',v,[(0,1,2,3)],dark,E,smooth=False)
    cyl(.062,.01,simple('pupila','#fff0c2',.3,emit=6,emitc='#ffc766'),E,(0,0,.016),bevel=0);torus(.085,.012,dark,E,(0,0,.018))
    for r,z in((.165,.05),(.125,.066),(.085,.08)):torus(r,.011,glass,E,(0,0,z))
    le=lathe('lente',[(.19,.055),(.16,.092),(.1,.12),(.04,.13),(0,.131)],glass,E,64);le.visible_shadow=False
    # Párpado
    lid_a=math.radians(200-lid*1.9);  # 0 abierto, 90 cerrado
    seg=20;v=[];f=[];top=math.radians(90)
    half=math.radians(62+lid)
    for j in range(7):
        for i in range(seg+1):
            a=top-half+2*half*i/seg;rr=.226;edge=.226*math.cos(half)
            x=rr*math.cos(a);y=rr*math.sin(a);t=j/6;yy=y+(edge-y)*t;z=.075+.085*math.sqrt(max(0,1-(x*x+yy*yy)/.0535));v.append((x,yy,z))
    for j in range(6):
        for i in range(seg):q=j*(seg+1)+i;f.append((q,q+1,q+seg+2,q+seg+1))
    o=mesh('parpado',v,f,teal,E);m=o.modifiers.new('so','SOLIDIFY');m.thickness=.014
    pl=light('POINT',(0,0,0),(0,0,-1),6,'#ffb15a',.12);pl.parent=H;pl.location=(0,-.02,.36)
    # Antenas laterales
    for s in(-1,1):
        cyl(.075,.07,coral,H,(s*.425,0,.1),(0,math.pi/2,0));cyl(.045,.1,brass,H,(s*.45,0,.1),(0,math.pi/2,0))
    tube([(.47,0,.1),(.53,.02,.35),(.6,.05,.72)],.011,steel,H);ball(.03,coral,H,(.6,.05,.73))
    # Brazos de manguera
    def arm(pts,side,hand_rot):
        s0=Vector(pts[0]);ball(.105,brass,B,s0);n=22
        tube(pts,.05,rubber,B)
        c=bpy.data.curves.new('g','CURVE')
        from mathutils.geometry import interpolate_bezier
        P=[Vector(p) for p in pts]
        def at(t):
            t=min(max(t,0),.9999)*(len(P)-1);i=int(t);t-=i;p0=P[max(i-1,0)];p1=P[i];p2=P[i+1];p3=P[min(i+2,len(P)-1)]
            return .5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)
        for i in range(1,n):
            t=i/n;p=at(t);d=(at(t+.01)-at(t-.01)).normalized();o=torus(.052,.013,steel if i%4 else brass,B,p,seg=28);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        h=empty(P[-1],B);h.rotation_euler=[math.radians(a) for a in hand_rot]
        lathe('muñeca',[(0,-.02),(.075,-.02),(.095,.02),(.09,.08),(.07,.1),(0,.1)],cream,h,40);ball(.088,coral,h,(0,0,.14),(1,.72,1))
        return h
    h=arm([(.5,-.06,.62),(.78,-.12,.58),(.92,-.3,.78),(.86,-.46,1.02)],1,(18,-8,0))
    for x,a in((-.062,8),(0,0),(.062,-8)):
        o=empty((x,-.02,.2),h);o.rotation_euler=(math.radians(28),math.radians(-a),0);cyl(.03,.1,cream,o,(0,0,.03),bevel=.014);ball(.033,rubber,o,(0,0,.09))
    o=empty((-.085,-.05,.13),h);o.rotation_euler=(math.radians(55),math.radians(-38),0);cyl(.03,.09,cream,o,(0,0,.03),bevel=.014);ball(.033,rubber,o,(0,0,.085))
    if plane:
        q=empty((.86,-.53,1.36),B);q.rotation_euler=(math.radians(32),math.radians(-20),math.radians(48));q.scale=(1.05,)*3;paperplane(paper,q)
    h=arm([(-.5,-.06,.62),(-.74,-.1,.5),(-.8,-.2,.28),(-.68,-.34,.12)],-1,(150,0,-14))
    for x,a in((-.062,8),(0,0),(.062,-8)):
        o=empty((x,-.02,.2),h);o.rotation_euler=(math.radians(38),math.radians(-a),0);cyl(.03,.1,cream,o,(0,0,.03),bevel=.014);ball(.033,rubber,o,(0,0,.09))
    # Bandolera y cartera de correo
    pts=[]
    for i in range(20):
        a=i/20*2*math.pi;x=math.cos(a);y=math.sin(a);z=.47-.27*x-.05*max(0,-y);t=z/.86
        r=.6 if z<.45 else .6-.3*(z-.45)**1.25*2.0
        pts.append((r*x*.99,r*y,z))
    st=tube(pts,.012,leather,B,cyclic=True);st.data.bevel_depth=0;st.data.extrude=.035;st.data.twist_mode='Z_UP';so=st.modifiers.new('s','SOLIDIFY');so.thickness=.014
    C=empty((.6,.02,.05),B);C.rotation_euler=(0,math.radians(8),math.radians(90))
    box((.44,.17,.32),leather,C,(0,0,-.02),bevel=.045,seg=4);box((.46,.05,.24),leather,C,(0,-.085,.045),bevel=.022);box((.06,.03,.07),brass,C,(0,-.12,-.05),bevel=.01)
    for i in range(3):box((.3,.012,.24),paper,C,(-.03+i*.03,.02-i*.03,.12+i*.018),(0,math.radians(-6+i*7),0),bevel=.002)
    return root
def paperplane(mat,parent):
    v=[(0,.5,0),(-.33,-.4,.07),(-.055,-.4,.045),(0,-.4,-.13),(.055,-.4,.045),(.33,-.4,.07)]
    o=mesh('avion',v,[(0,1,2),(0,2,3),(0,3,4),(0,4,5)],mat,parent,smooth=False);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.006;return o
if __name__=='__main__':
    import sys
    s=reset();build(yaw=float(sys.argv[1]) if len(sys.argv)>1 else 12,pitch=4)
    world([(0,'#8a5a4a'),(.48,'#f0a070'),(.55,'#ffd9a8'),(.75,'#8fb0d8'),(1,'#4f6fb0')],.55)
    light('SUN',(5,3,2.6),(0,0,1),4.6,'#ffc890',.03);light('AREA',(-3,-4,3.2),(0,0,1.2),160,'#ffd9b8',3);light('AREA',(-2.5,3,2.5),(0,0,1.4),190,'#8fb4ff',2)
    bpy.ops.mesh.primitive_plane_add(size=30);obj(bpy.context.object,simple('suelo','#d8a070',.9))
    camera((-.9,-5.6,1.5),(.1,0,1.2),50,(900,1050),48);render('/tmp/bl/robot.png')
