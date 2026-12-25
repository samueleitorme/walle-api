import sys;from kit import *;import kit,robot
from mathutils import noise as mn
LAYER=sys.argv[1];VIEW=sys.argv[2];Q=float(sys.argv[3]);OUT=sys.argv[4];YAW=float(sys.argv[5]) if len(sys.argv)>5 else -14;LID=float(sys.argv[6]) if len(sys.argv)>6 else 0
s=reset()
kit.HAZE=('#f3a36c',14,330,.86) if LAYER in('far','all') else None
if LAYER=='mid':kit.HAZE=('#f0a070',14,330,.86)
def sand(name,a,b):
    k=N(name);n=k.noise(.35,8,.6);f=k.noise(9,8,.75);w=k.n('TexWave');w.inputs['Scale'].default_value=1.7;w.inputs['Distortion'].default_value=5;w.inputs['Detail'].default_value=4;k.l(k.co(),w.inputs['Vector'])
    c=k.mix(k.ramp(n,.32,.68),a,b);c=k.mix(k.ramp(f,.55,.8,0,.55),c,'#7a4632');k.l(c,k.p.inputs['Base Color']);k.p.inputs['Roughness'].default_value=.95
    b1=k.n('Bump');b1.inputs['Strength'].default_value=.45;b1.inputs['Distance'].default_value=.07;k.l(k.math('ADD',k.math('MULTIPLY',w.outputs[0],.35),k.math('MULTIPLY',f,.65)),b1.inputs['Height']);k.l(b1.outputs[0],k.p.inputs['Normal']);haze(k);return k.m
def hz(x,y):
    d=math.hypot(x,y);h=.9*mn.noise((x*.05,y*.05,3))+.25*mn.noise((x*.2,y*.2,9))
    h+=9*max(0,mn.noise((x*.012,y*.012,1.7)))*min(1,max(0,(y-18)/60))
    return h*min(1,max(.0,(d-1.2)/7))
def terrain(x0,x1,y0,y1,n,mat):
    v=[];f=[];ny=n
    for j in range(ny+1):
        t=j/ny;y=y0+(y1-y0)*t**2.2
        for i in range(n+1):
            x=(x0+(x1-x0)*i/n)*(1 if y1<40 else .12+.88*t**1.4);v.append((x,y,hz(x,y)))
    for j in range(ny):
        for i in range(n):q=j*(n+1)+i;f.append((q,q+1,q+n+2,q+n+1))
    return mesh('t',v,f,mat)
def dish(loc,R0,az,el,mats,seedv=1,broken=.12,parent=None):
    rr=random.Random(seedv);wh,st,rst=mats;root=empty(loc);root.rotation_euler=(0,0,math.radians(az))
    P=empty((0,0,0),root);P.rotation_euler=(math.radians(90-el),0,0)
    f=.62*R0;depth=lambda r:r*r/(4*f);rings=7;sec=28
    for j in range(rings):
        for i in range(sec):
            if rr.random()<broken*(.4+j/rings*1.4):continue
            r0,r1=R0*(j/rings)**.9+.004*R0,R0*((j+1)/rings)**.9-.006*R0;a0,a1=(i+.012)/sec*2*math.pi,(i+.988)/sec*2*math.pi;v=[];fa=[]
            tilt=rr.uniform(-.012,.012)*R0*(1 if rr.random()<.15 else .1)
            for a in(0,1/3,2/3,1):
                for b in(0,1):
                    A=a0+(a1-a0)*a;r=r0+(r1-r0)*b;v.append((r*math.cos(A),r*math.sin(A),depth(r)+tilt*b))
            for a in range(3):fa.append((a*2,a*2+1,a*2+3,a*2+2))
            o=mesh('p',v,fa,rst if rr.random()<.1 else wh,P);m=o.modifiers.new('s','SOLIDIFY');m.thickness=.008*R0
    for i in range(sec//2):
        a=i/(sec//2)*2*math.pi;tube([(r*math.cos(a),r*math.sin(a),depth(r)-.02*R0-(.1*R0)*(1-r/R0)) for r in(.12*R0,.4*R0,.7*R0,R0)],.009*R0,st,P)
    for r in(.35,.65,.97):torus(r*R0,.009*R0,st,P,(0,0,depth(r*R0)-.03*R0-(.1*R0)*(1-r)),seg=56)
    top=(0,0,.72*R0)
    for i in range(3):
        a=i/3*2*math.pi+.5;tube([(.72*R0*math.cos(a),.72*R0*math.sin(a),depth(.72*R0)),top],.012*R0,st,P)
    cyl(.075*R0,.16*R0,rst,P,top,bevel=.01*R0);cyl(.12*R0,.03*R0,wh,P,(0,0,.64*R0),bevel=.006*R0)
    cyl(.17*R0,.24*R0,st,P,(0,0,-.17*R0),bevel=.02*R0)
    for sx in(-1,1):box((.05*R0,.14*R0,1.15*R0),rst,root,(sx*.26*R0,.14*R0,-.62*R0),bevel=.01*R0)
    cyl(.34*R0,.5*R0,wh,root,(0,.14*R0,-1.35*R0),bevel=.02*R0);return root
def near_stuff():
    paper=simple('papel','#fff0d8',.85);rock=painted('roca','#b07a5c',under='#6d4436',wear=.4,rough=.9,dust=.8,scale=.8,coat=0);straw=simple('paja','#d9a860',.8);rr=random.Random(3)
    for i in range(70):
        x=rr.uniform(-9,9);y=rr.uniform(-3.5,16)
        if math.hypot(x-CX,y)<1.1:continue
        r=rr.uniform(.04,.17)*(2.3 if rr.random()<.12 else 1);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=r,location=(x,y,hz(x,y)+r*.1));o=bpy.context.object
        for v in o.data.vertices:v.co*=1+.55*mn.noise(v.co/r*.9+Vector((i*7,0,0)))
        o.scale=(1,rr.uniform(.7,1.2),rr.uniform(.45,.8));o.rotation_euler=(0,0,rr.uniform(0,6));obj(o,rock)
    # matas de hierba seca
    v=[];f=[]
    for i in range(42):
        cx=rr.uniform(-8,8);cy=rr.uniform(-3,9)
        if math.hypot(cx-CX,cy)<.8:continue
        for j in range(rr.randint(16,34)):
            a=rr.uniform(0,6.28);L=rr.uniform(.14,.42);b=rr.uniform(.05,.55)*L;x=cx+rr.gauss(0,.06);y=cy+rr.gauss(0,.06);z=hz(x,y)-.02;w=.006;n0=len(v);px,py=-math.sin(a)*w,math.cos(a)*w
            for t in(0,.5,1):
                q=1-t*.9;ex=x+math.cos(a)*b*t*t*1.4;ey=y+math.sin(a)*b*t*t*1.4;v+=[(ex-px*q,ey-py*q,z+L*t),(ex+px*q,ey+py*q,z+L*t)]
            f+=[(n0,n0+1,n0+3,n0+2),(n0+2,n0+3,n0+5,n0+4)]
    mesh('hierba',v,f,straw,smooth=False)
    # aviones de papel que no llegaron
    for x,y,rz,rx,k in((CX-1.55,-.75,40,-28,.62),(CX-2.7,1.5,150,-35,.6),(CX+1.7,-.9,-70,-20,.62),(CX-4.6,.2,-20,-40,.6),(CX+2.9,2.2,80,-30,.6),(CX-3.6,4.5,10,-30,.6)):
        q=empty((x,y,hz(x,y)+.1));q.rotation_euler=(math.radians(rx),math.radians(12),math.radians(rz));q.scale=(k,)*3;robot.paperplane(paper,q)
def station(x,y,mats):
    wh,st,rst=mats;z=hz(x,y);E=empty((x,y,z-.15));E.rotation_euler=(0,0,math.radians(18))
    teal=painted('t2','#2c8f8c',under='#8a4526',wear=.9,dust=.3);coral=painted('c2','#dd5c3d',under='#5d3226',wear=.9,dust=.3);warm=simple('ventana','#ffcf80',.4,emit=7,emitc='#ffb050');wood=simple('madera','#7a4d34',.8,bump=.5,scale=8)
    lathe('deposito',[(0,0),(1.5,0),(1.5,.1),(1.42,.14),(1.42,2.1),(1.5,2.16),(1.5,2.24),(1.25,2.62),(.5,2.9),(0,2.92)],wh,E,72)
    for q in(.75,1.45):torus(1.43,.035,rst,E,(0,0,q),seg=72)
    for i in range(24):
        a=i/24*6.283;box((.03,.05,1.95),wh,E,(1.42*math.cos(a),1.42*math.sin(a),1.1),(0,0,a),bevel=.008)
    D=empty((0,0,0),E);D.rotation_euler=(0,0,math.radians(-24));box((.82,.16,1.62),coral,D,(0,-1.4,.85),bevel=.09,seg=5);box((.96,.1,1.76),st,D,(0,-1.38,.88),bevel=.1,seg=5);cyl(.17,.06,warm,D,(0,-1.49,1.22),(math.pi/2,0,0));torus(.18,.035,st,D,(0,-1.5,1.22),(math.pi/2,0,0));ball(.04,st,D,(.28,-1.52,.8));box((1.1,.6,.12),wood,D,(0,-1.75,.02),bevel=.02);box((1.2,.9,.05),teal,D,(0,-1.75,2),(math.radians(16),0,0),bevel=.02)
    for a in(34,68):
        W=empty((0,0,0),E);W.rotation_euler=(0,0,math.radians(a));cyl(.25,.08,warm,W,(0,-1.42,1.35),(math.pi/2,0,0));torus(.26,.05,st,W,(0,-1.45,1.35),(math.pi/2,0,0))
    tube([(.7,.4,2.6),(.7,.4,3.5)],.1,st,E);lathe('g',[(0,3.72),(.2,3.6),(.21,3.55),(0,3.55)],rst,E,32,(.7,.4,0))
    # mástil con banderines y luces
    tube([(-.3,.2,2.8),(-.3,.2,6.8)],.045,st,E)
    for q,w in((5.2,.9),(6,.65),(6.5,.4)):tube([(-.3-w,.2,q),(-.3+w,.2,q)],.022,st,E)
    ball(.09,simple('baliza','#ff5a3a',.3,emit=14),E,(-.3,.2,6.88));dish((0,0,0),.85,150,40,mats,7,0).parent=E;bpy.context.scene.objects[-1]
    end=(-5.4,-1.6,1.9);a0=Vector((-.3,.2,6.2));b0=Vector(end)
    cat=[a0.lerp(b0,t)-Vector((0,0,1.5*4*t*(1-t)*.55)) for t in[i/20 for i in range(21)]];tube(cat,.011,st,E);tube([(end[0],end[1],-.6),end],.045,wood,E);cols=[teal,coral,simple('am','#f2b84b',.8),simple('cr','#fff0d2',.8)]
    for i in range(1,20):
        p=cat[i];mesh('b',[p+Vector((-.12,-.03,-.01)),p+Vector((.12,.03,-.01)),p+Vector((.03,.05,-.34))],[(0,1,2)],cols[i%4],E,smooth=False)
    for i in range(3):box((.5,.5,.42),wood,E,(1.75+(i%2)*.1,-.9+.02*i,.2+.42*i if i<2 else .2),(0,0,i*.3),bevel=.02) if i<2 else box((.42,.42,.4),teal,E,(2.35,-1,.2),(0,0,.5),bevel=.03)
CX=2.05 if VIEW=='d' else .25
if VIEW=='d':
    camera((0,-9.2,1.25),(0,0,2.02),30,(int(2400*Q),int(1350*Q)),int(28+100*Q))
else:
    camera((0,-8.6,1.45),(0,0,2.75),32,(int(1080*Q),int(1920*Q)),int(28+100*Q))
    s.camera.data.sensor_fit='HORIZONTAL';s.camera.data.lens=50 
world([(0,'#7a4a44'),(.47,'#e8946a'),(.53,'#ffd29a'),(.62,'#f0a98a'),(.78,'#8a7fb0'),(1,'#45508c')],.75)
light('SUN',(9,14,5.2),(0,0,0),5.2,'#ffb978',.02)
if LAYER in('robot','near','all'):
    light('AREA',(CX-3.4,-5.5,3.2),(CX,0,1.4),235,'#ffdcc0',3.4);light('AREA',(CX+3,2.5,3.5),(CX,0,1.6),260,'#ffb070',1.5)
if LAYER in('far','all'):
    m=sand('arena lejana','#dd9a68','#c67f55');terrain(-900,900,24,900,260,m)
    mats=(painted('blanco','#e9dcc8',under='#8a4c33',wear=1.0,rough=.6,dust=.3,scale=.12,coat=0,edge=.2),painted('acero','#8c7468',under='#6d3b2a',wear=.9,rough=.6,scale=.2,coat=0),painted('oxido','#a8553a',under='#5a2f25',wear=.8,rough=.8,scale=.2,coat=0))
    if VIEW=='d':
        L=(((41,66,12.5),12.5,142,40,1,.13),((-52,190,17),14,205,58,2,.1),((58,210,20),15,150,34,3,.13),((-128,300,20),17,168,50,5,.1),((8,360,22),15,200,64,6,.1),((-20,480,24),16,150,40,8,.1))
    else:L=(((13,74,11.5),10,146,42,1,.13),((-15,130,13),9.5,205,58,2,.1),((-2,260,18),12,160,34,3,.12))
    for q in L:dish(q[0],q[1],q[2],q[3],mats,q[4],q[5])
if LAYER in('mid','all'):
    m=sand('arena','#e0a070','#c98358');terrain(-60,60,6.5,34,170,m)
    mats=(painted('blanco2','#eee0c8',under='#8a4c33',wear=1.0,rough=.5,dust=.35,scale=.6,coat=.1,edge=.03),metal('acero2','#8f8580',.45,1),painted('oxido2','#b05a3c',under='#5a2f25',wear=.8,rough=.75,scale=1,coat=0))
    station(*((6.6,11) if VIEW=='d' else (3.4,15)),mats)
if LAYER in('near','all','robot'):
    m=sand('arena cerca','#e6a878','#cd8a5e')
    g=terrain(-16,16,-8.5,9,230,m)
    if LAYER=='robot':g.visible_camera=False
    else:near_stuff()
    r=robot.build(yaw=YAW,pitch=-3,lid=LID,plane=LAYER=='all');r.location=(CX,0,hz(CX,0)+.0);r.rotation_euler=(0,0,math.radians(-12))
    if LAYER=='near':
        for o in s.objects:
            q=o
            while q.parent:q=q.parent
            if q==r:o.visible_camera=False
if LAYER=='robot':
    r0=s.render;r0.use_border=True;r0.use_crop_to_border=True
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update();z=hz(CX,0);P=[wc(s,s.camera,Vector((CX+x,0,z+y))) for x in(-1.25,1.35) for y in(-.12,2.62)]
    r0.border_min_x=min(p.x for p in P);r0.border_max_x=max(p.x for p in P);r0.border_min_y=min(p.y for p in P);r0.border_max_y=max(p.y for p in P)
    q=empty((.86,-.53,1.36+.72),r);bpy.context.view_layer.update();p=wc(s,s.camera,q.matrix_world.translation);print('PLANE',VIEW,p.x,p.y)
    print('BORDER',VIEW,r0.border_min_x,r0.border_min_y,r0.border_max_x,r0.border_max_y)
render(OUT)
