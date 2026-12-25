"""Run with blender -b --factory-startup -P tools/gifts.py. Y is up in exported coordinates."""
import bpy, bmesh, math, struct, base64, random, pathlib
from math import sin,cos,tau,pi
from mathutils import Vector,Euler
from mathutils.bvhtree import BVHTree
here=pathlib.Path(__file__).resolve().parent
out=here.parent if here.name=='tools' else here
exec((here/'village.py').read_text(),globals())
gold=0xe5a14b
light=0xffd376
ivory=0xffe2a1
snow=0xc3d9ea
deep=0x123144
fir=0x0c5351
red=0x9e2239
def mesh(verts,faces,c):
    k=len(V)
    V.extend(verts)
    F.extend(tuple(k+i for i in face) for face in faces)
    C.extend([c]*len(faces))
def tri(a,b,c,col):mesh([a,b,c],[(0,1,2)],col)
def box(p,dims,col,rot=(0,0,0)):
    mat=Euler(rot).to_matrix()
    v=[Vector(p)+mat@Vector((x*dims[0]*.5,y*dims[1]*.5,z*dims[2]*.5)) for x in (-1,1) for y in (-1,1) for z in (-1,1)]
    mesh(v,[(1,3,2,0),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],col)
def spindle(p,profile,col,n,rotation=None):
    v=[];faces=[]
    for j,(h,r) in enumerate(profile):
        for i in range(n):
            pt=Vector((r*sin(tau*i/n),h,r*cos(tau*i/n)))
            v.append(Vector(p)+(rotation@pt if rotation else pt))
            if j:
                a=n*(j-1)+i;b=n*(j-1)+(i+1)%n
                faces.append((a,b,b+n,a+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    mesh(v,faces,col)
def cone(p,rbot,rtop,height,col,n=12):
    spindle(p,[(-height*.5,rbot),(height*.5,max(.001,rtop))],col,n)
def rod(a,b,radius,col,n=8):
    d=Vector(b)-Vector(a)
    if d.length<.00001:return
    spindle((Vector(a)+Vector(b))*.5,[(-d.length*.5,radius),(d.length*.5,radius)],col,n,Vector((0,1,0)).rotation_difference(d))
def ball(p,radii,col):
    r=radii if isinstance(radii,(tuple,list,Vector)) else (radii,)*3
    start=len(V);steps,n=(3,6) if max(r)<.09 else (6,10)
    spindle((0,0,0),[(sin(a),max(.005,cos(a))) for a in [(i/steps-.5)*pi for i in range(steps+1)]],col,n)
    for i in range(start,len(V)):V[i]=Vector(p)+Vector([a*b for a,b in zip(V[i],r)])
def pine(x,y,z,h):
    cone((x,y+h*.2,z),h*.043,h*.026,h*.4,0x69413a,6)
    for i in range(3):
        w=h*(.24-.05*i)
        cone((x,y+h*(.35+.21*i),z),w,.002,h*.43,fir,9)
        cone((x,y+h*(.41+.21*i),z),w*.92,.001,h*.38,snow,9)
def base(y,r):
    for dy,a,b,h,c in [(-.29,.73,.81,.11,gold),(-.17,.82,.96,.17,deep),(-.08,.96,.98,.05,gold),(-.03,.984,1,.07,snow)]:
        cone((0,y+dy,0),r*a,r*b,h,c,64)
    for i in range(32):
        a=tau*i/32
        ball((r*.905*sin(a),y-.17,r*.905*cos(a)),.024,light)
def crystal():
    for i in range(10):
        angle=i*pi/5
        def p(a,r,z):return (sin(a)*r,cos(a)*r,z)
        for s in [-1,1]:
            def ray(j,k,z):return p(j*pi/5,(.96 if j%2 else 2.09)*k,z*s)
            a,b,c,d,e,f=[ray(i+off,k,z) for off in [0,1] for k,z in [(1,.05),(.72,.29),(.32,.11)]]
            for u,v,w,t,col in [(a,b,e,d,gold if i%2 else ivory),(b,c,f,e,0x20586c if i%2 else 0x3b888e)]:
                tri(u,v,w,col);tri(u,w,t,col)
            rod(a,d,.022,light);rod(c,f,.024,light);rod(b,e,.016,ivory);rod(b,c,.012,gold)
            if i%2:ball(b,.045,light)
        for k,z,col in [(1,.05,gold),(.32,.11,ivory)]:
            a,b=ray(i,k,z),ray(i+1,k,z)
            c,d=ray(i+1,k,-z),ray(i,k,-z)
            tri(a,b,c,col);tri(a,c,d,col)
def grove():
    base(-1.32,1.77)
    for i in range(11):
        a=1.25+i*.38
        x,z=1.34*sin(a),1.34*cos(a)
        pine(x,-1.31,z,random.uniform(.72,1.5))
    # Scalloped, layered porcelain boughs
    cone((-.18,-.99,0),.11,.092,.72,0x603a35)
    for j in range(6):
        r=.99-j*.133;h=-1.04+j*.351
        for offset,c in [(0,0x075853),(.093,snow)]:
            for i in range(32):
                def v(k):
                    a=tau*k/32+j
                    rr=r*(1 if k%2 else .86)*(1-offset*1.73)
                    return (-.18+rr*sin(a),h+.1*(k%2)+offset,rr*cos(a))
                tri(v(i),v(i+1),(-.18,h+.88+offset,0),c)
                if not offset and i%4==0:
                    p=list(v(i));p[1]-=.04;ball(p,.043,red if (i//4+j)%2 else light)
    ball((-.18,1.691,0),.085,light)
    # Snowman, carrot, stovepipe hat and knitted scarf
    x,z=.81,1.03
    ball((x,-1.07,z),(.24,.26,.24),snow);ball((x,-.73,z),.185,0xd3e6ee)
    cone((x,-.885,z),.198,.188,.078,red);box((x+.105,-.995,z+.188),(.085,.23,.044),red,(0,0,.18))
    for dx in [-.069,.069]:ball((x+dx,-.705,z+.162),.022,0x111a2a)
    rod((x,-.75,z+.17),(x-.072,-.772,z+.33),.03,0xff811d)
    for y in [-1,-1.11,-1.22]:ball((x,y,z+.23),.022,deep)
    cone((x,-.595,z),.2,.2,.042,deep);cone((x,-.49,z),.139,.13,.19,deep);cone((x,-.543,z),.142,.142,.044,red)
    for s in [-1,1]:
        rod((x+s*.18,-1,z),(x+s*.39,-.8,z),.018,0x733f2a)
def tower():
    base(-1.59,1.78)
    for side in (-1,1):
        x=1.28*side
        for z in [-.36,.36]:
            box((x,-.31,z),(.179,2.59,.17),deep)
            for y in [-1.44,-1.25,.53,.84,.96]:
                box((x,y,z),(.24,.06,.235),gold)
            box((x,-.41,z+.085),(.044,1.48,.025),gold)
            rod((x,-.71,z),(x*.54,-1.56,z),.054,gold)
            rod((x,.34,z),(x*.61,.89,z),.066,gold)
        box((x,-1.46,0),(.38,.27,1.04),deep)
        box((x,-1.305,0),(.41,.065,1.07),snow)
        pine(1.02*side,-1.57,.92,.72)
        pine(.63*side,-1.57,1.2,.43)
        for z in [-.6,.6]:
            rod((0,1.94,z),(1.63*side,.98,z),.077,gold)
        box((side*.824,1.54,0),(1.96,.12,1.21),0x195159,(0,0,-side*.533))
        box((side*.852,1.611,0),(1.99,.07,1.27),snow,(0,0,-side*.533))
    box((0,.929,0),(3.15,.181,1.1),deep)
    box((0,1.04,0),(3.16,.046,1.16),gold)
    for i in range(-10,11):ball((i*.145,.89,.563),.033,light)
    rod((0,1.43,-.5),(0,1.43,.66),.466,gold,48)
    rod((0,1.43,.66),(0,1.43,.71),.412,deep,48)
    for i in range(12):
        a=i*tau/12
        box((sin(a)*.344,1.43+cos(a)*.344,.728),(.026,.085,.036),light,(0,0,-a))
    ball((0,2.112,0),.066,light)
    for s in (-1,1):
        rod((s*.576,.7,0),(s*.576,.91,0),.052,gold)
        cone((s*.576,.746,0),.152,.107,.068,gold,24)
        cone((s*.576,.832,0),.091,.088,.061,ivory,16)
def fjord():
    base(-1.13,2.07)
    cone((0,-1.122,0),1.93,1.93,.032,0x23516b,56)
    for j in range(9):
        x=(j-4)*.43
        z=-1.12+.16*abs(j-4)
        r=.46+random.random()*.2;h=random.uniform(.58,1.32)+.34*(1-abs(x)/2)
        peak=Vector((x+.12,-1.1+h,z))
        for k in range(9):
            def foot(i):return Vector((x+r*sin(i*tau/9),-1.11,z+r*cos(i*tau/9)))
            a,b=foot(k),foot(k+1)
            tri(a,b,peak,0x5182a1 if k%2 else 0x30486b)
            def cap(q,i):return q.lerp(peak,.48+.17*(i%2))+Vector((0,.023,0))
            tri(cap(a,k),cap(b,k+1),peak+Vector((0,.023,0)),snow)
    for s in [-1,1]:
        for j in range(16):
            a=.45+j*.093
            r=1.22+random.random()*.57
            x,z=r*s*sin(a),r*cos(a)
            ball((x,-1.095,z),(.29,.12,.31),snow)
            pine(x,-1.038,z,.4+random.random()*.47)
    for j in range(60):
        z=random.uniform(-.48,1.78);x=random.uniform(-.62,.62)
        box((x,-1.096,z),(random.uniform(.045,.26),.008,.013),random.choice([0x6db3be,0x3097a1,0x8aafd0]))

# Triangulate in Blender and bake directional visibility + ambient occlusion
# into the palette. Store int16 positions, indexed faces and sRGB + exposure.
def bake(name):
    obj=bpy.data.meshes.new(name)
    obj.from_pydata(V,[],F);obj.update()
    bm=bmesh.new();bm.from_mesh(obj)
    for f,c in zip(bm.faces,C):f.material_index=palette.index(c)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.normal_update()
    bm.verts.index_update()
    tree=BVHTree.FromBMesh(bm)
    key=Vector((-.55,.83,.45)).normalized()
    sky=[Vector((sin(i*2.4),.4+(i%3)*.54,cos(i*2.4))).normalized() for i in range(7)]
    stream=bytearray(struct.pack('<HH',len(bm.verts),len(bm.faces)))
    for v in bm.verts:stream.extend(struct.pack('<3h',*[round(t*10000) for t in v.co]))
    for f in bm.faces:
        col=palette[f.material_index]
        pos=f.calc_center_median();n=f.normal
        if len(f.verts)!=3:raise ValueError('Triangulation failed')
        if col==light:l=2.44
        else:
            o=pos+n*.002
            ao=sum(1 for d in sky if tree.ray_cast(o,d,.41)[0] is not None)/len(sky)
            direct=max(0,n.dot(key))*(1 if tree.ray_cast(o,key,4)[0] is None else .21)
            l=(.52+.55*direct+.16*max(0,n.y))*(1-.60*ao)
            if f.calc_area()>.035 and n.y>.98 and col in (0xc8e2ef,snow,0x23516b):l=.87
            if name=="grove" and col==snow:l=max(.45,l)
            if col in (gold,ivory):l+=.13+.46*abs(n.x)**8
        stream.extend(struct.pack('<3H4B',*[v.index for v in f.verts],col>>16,(col>>8)&255,col&255,min(255,round(l*96))))
    print(name,len(bm.verts),len(bm.faces),len(stream))
    bm.free()
    return base64.b64encode(stream).decode()
random.seed(1225)
parts=[]
for make in (crystal,village,grove,tower,fjord):
    V,F,C=[],[],[]
    make()
    palette=sorted(set(C))
    parts.append(bake(make.__name__))
(out/'keepsakes.js').write_text('// Blender mesh data. Regenerate with tools/gifts.py.\nexport const keepsakes=[\n'+',\n'.join(repr(b) for b in parts)+'\n];\n')
