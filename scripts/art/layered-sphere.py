"""The pictures behind the interactive sphere on the homepage.

The sphere itself is live 3D (src/components/sphere-art/scene.ts). These are
the picture shown until it is ready, and the empty studio it sits in.
Needs Blender as a Python module: pip install bpy==5.2.6 numpy (Python 3.13)
  python layered-sphere.py globedark 1152 1000 64 /absolute/path/still.png
  python layered-sphere.py globedarkplate 1152 1000 64 /absolute/path/plate.png
"""
import bpy,sys,math,numpy as np
a=sys.argv; which,W,H,SPP,out=a[1],int(a[2]),int(a[3]),int(a[4]),a[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def ramp(stops,t):
    xs=[s[0] for s in stops];cs=np.array([lin(s[1]) for s in stops]);return [float(np.interp(t,xs,cs[:,k])) for k in range(3)]
def mat(col,rough=.45,**k):
    m=bpy.data.materials.new('m');m.use_nodes=True;p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough
    for n,v in k.items():
        p.inputs[n.replace('_',' ')].default_value=v
    return m
def mesh(v,f,m,smooth=True):
    d=bpy.data.meshes.new('d');d.from_pydata(np.asarray(v).reshape(-1,3).tolist(),[],f);d.update()
    if smooth:d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    o=bpy.data.objects.new('o',d);sc.collection.objects.link(o);d.materials.append(m);return o
def grid(n,m,wrapu=False,wrapv=False):
    F=[]
    for i in range(n if wrapu else n-1):
        for j in range(m if wrapv else m-1):
            F.append((i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m))
    return F
def area(loc,target,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=power;l.color=col;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);o.location=loc;aim(o,target);sc.collection.objects.link(o);return o
from mathutils import Vector
def aim(o,t):o.rotation_euler=(Vector(t)-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
def camera(loc,t,lens,fstop=None,focus=None):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_fit='VERTICAL';c.sensor_height=30;o=bpy.data.objects.new('c',c);o.location=loc;aim(o,t);sc.collection.objects.link(o);sc.camera=o
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=focus
def world(col,s):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');b.inputs[0].default_value=(*col,1);b.inputs[1].default_value=s
def room(col,floor=0,back=3.2):
    # seamless studio sweep
    prof=[(-9,floor)]+[(back-1.6+1.6*math.sin(t),floor+1.6-1.6*math.cos(t)) for t in np.linspace(0,math.pi/2,24)]+[(back,12)]
    v=[(x,y,z) for x in(-14,14) for y,z in prof];n=len(prof);mesh(v,[(j,j+1,n+j+1,n+j) for j in range(n-1)],mat(lin(col),.9))
if which.startswith('globe'):
    dark='dark' in which;plate='plate' in which
    room('#101a33' if dark else '#ffffff',floor=-1.56,back=5);N=64;na,nr=300,30
    P2=[(0,'#0b1a44'),(.24,'#1238a0'),(.46,'#2f6df0'),(.62,'#9dc0fa'),(.76,'#f4f7fc'),(1,'#ffffff')]
    A=np.linspace(0,2*np.pi,na,endpoint=False)
    for i in range(N):
        t=(i+.5)/N;z0=-1+2*t;R=math.sqrt(1-z0*z0)*1.5;fade=(1-z0*z0)**.62
        def pt(rr,dz):
            x=rr*np.cos(A);y=rr*np.sin(A)
            w=fade*(.17*np.sin(x*2.2+z0*1.8+.5)*np.cos(y*1.2-.3)+.085*np.sin(x*3.4-y*1.5+z0*2.6+1))
            # keep the outline a true circle: narrow each layer where the wave lifts it
            k=np.sqrt(np.clip(1-np.clip(z0+w/1.5,-.999,.999)**2,1e-4,1))/math.sqrt(1-z0*z0)
            return np.stack([x*k,y*k,z0*1.5+w+dz],-1)
        h=1.5*2/N*.6;b=.009;rad=list(np.linspace(.001,max(R-b,.002),nr))
        prof=[(r,0) for r in rad]+[(R,b),(R,h-b)]+[(r,h) for r in rad[::-1]]
        v=np.stack([pt(np.full(na,r),d) for r,d in prof],1)
        o=mesh(v,[f[::-1] for f in grid(na,len(prof),wrapu=True)],mat(ramp(P2,t),.34,Coat_Weight=.3,Coat_Roughness=.18))
        o.visible_camera=not plate  # the plate keeps only the shadow
    area((-3.8,-4.2,4.8),(0,0,0),1.3,760 if not dark else 900,(1,.97,.93));area((5,-3,1.5),(0,0,0),4,130,(.82,.89,1));world((.95,.97,1) if not dark else (.35,.45,.75),.95 if not dark else .5)
    camera((0,-11,1.75),(0,0,-.04),79)
sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SPP;c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6
sc.render.resolution_x,sc.render.resolution_y=W,H;sc.view_settings.view_transform='AgX'
try:sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print(e)
if which.startswith('globe') and 'dark' not in which:sc.view_settings.exposure=.35
sc.render.image_settings.file_format='PNG';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
