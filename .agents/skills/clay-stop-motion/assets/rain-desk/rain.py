# Original tabletop performance for testing the clay-stop-motion toolkit.
# Run with Blender --background --factory-startup -t 4 -P rain.py -- test
import bpy, math, random, sys
from pathlib import Path
from mathutils import Vector, Euler
from math import pi, sin, cos, sqrt
R=random.Random(137)
D=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['test']
if not bpy.app.background:
    raise RuntimeError('Use a separate Blender background job, outside an open scene.')
small = args == ['test']
if small:
    targets = [11, 3, 0]
elif args == ['all'] or not args:
    targets = list(range(21))
else:
    targets = [int(value) for value in args]
    if any(value < 0 or value > 20 for value in targets):
        raise ValueError('Use test, all or pose indices from 0 to 20')
def destination(index):
    return D / ('test-%02d.png' % index if small else 'frames/pose-%02d.png' % index)
for index in targets:
    path = destination(index)
    if path.exists() or path.is_symlink():
        raise FileExistsError(f'Choose a clean copy of the example. File already exists — {path}')
if not small:
    (D / 'frames').mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=4 if small else 9
sc.cycles.use_denoising=True
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=2
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=0.055
sc.render.use_persistent_data=True
sc.cycles.seed=17
sc.render.resolution_x=800 if small else 960
sc.render.resolution_y=450 if small else 540
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.render.fps=12
sc.render.film_transparent=False
sc.render.use_motion_blur=False
sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except: pass
sc.world=bpy.data.worlds.new('Grey skylight')
sc.world.color=(.225,.27,.36)
def rgb(h):
 return tuple((int(h[i:i+2],16)/255.)**2.18 for i in (0,2,4))+(1,)
def clay(name,h,rough=.64,grain=.42,metal=0,emit=0,wood=False):
 m=bpy.data.materials.new(name)
 if m.node_tree is None: m.use_nodes=True
 nodes=m.node_tree.nodes
 link=m.node_tree.links.new
 bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 bs.inputs['Specular IOR Level'].default_value=.32
 c=rgb(h);bs.inputs['Base Color'].default_value=c
 if emit:
  bs.inputs['Emission Color'].default_value=c;bs.inputs['Emission Strength'].default_value=emit
 if not grain:return m
 coords=nodes.new('ShaderNodeTexCoord').outputs['Object']
 if wood:
  mapn=nodes.new('ShaderNodeVectorMath');mapn.operation='MULTIPLY';mapn.inputs[1].default_value=(.45,5,5);link(coords,mapn.inputs[0]);coords=mapn.outputs[0]
 def noise(scale,detail):
  n=nodes.new('ShaderNodeTexNoise');link(coords,n.inputs['Vector']);n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;n.inputs['Roughness'].default_value=.69;return n.outputs['Fac']
 grain1=noise(7,4);grain2=noise(60,2)
 ramp=nodes.new('ShaderNodeValToRGB');link(grain1,ramp.inputs[0])
 for point,pos,gain in zip(ramp.color_ramp.elements,[.24,.76],[.67,1.18]):
  point.position=pos;point.color=tuple(x*gain for x in c[:3])+(1,)
 link(ramp.outputs[0],bs.inputs['Base Color'])
 # Soft whorls beneath the roughness. Keep axes in the puppet's local space.
 wav=nodes.new('ShaderNodeTexWave');wav.wave_type='RINGS';wav.rings_direction='Y';link(coords,wav.inputs['Vector'])
 wav.inputs['Scale'].default_value=10;wav.inputs['Distortion'].default_value=4;wav.inputs['Detail Scale'].default_value=2
 last=None
 for val,dist,strength in [(grain1,.065,grain),(wav.outputs[0],.013,.29*grain),(grain2,.022,.78*grain)]:
  b=nodes.new('ShaderNodeBump');link(val,b.inputs['Height']);b.inputs['Distance'].default_value=dist;b.inputs['Strength'].default_value=strength
  if last:link(last,b.inputs['Normal'])
  last=b.outputs['Normal']
 link(last,bs.inputs['Normal'])
 return m
green=clay('Pea green','849454');sage=clay('Soft green','a5af63');dark=clay('Olive','55693c');moss=clay('Glaze','667740')
butter=clay('Butter','e7c782');cream=clay('Linen','f6deaf');white=clay('Eyes','fff2cd',.48,.21)
terra=clay('Cheek','ca7552');red=clay('Sealing wax','a43d2c');lightred=clay('Plunger','c94c32',.52);wine=clay('Burgundy','652c25')
navy=clay('Ink','253647');ink=clay('Dark brown','38221c');black=clay('Glass','231915',.2,0)
glare=clay('Eye light','fffce3',.4,0,emit=.42)
gold=clay('Honey','e9aa3d');ochre=clay('Deep ochre','bd6928');brass=clay('Brushed brass','c68b42',.48,.29,.48)
blue=clay('Aged blue','487574');pine=clay('Deep teal','2b4b49');drop=clay('Glazed blue','7198a9',.33,.17)
wood=clay('Chestnut','8c4930',.62,.48,wood=True);grain=clay('Honey oak','aa6841',.65,.49,wood=True)
plaster=clay('Plaster','a58058');wall=clay('Putty','c4ad83')
haze=clay('Hills','668789',.8,.33,emit=.38);sky=clay('Rainy light','a4c1d0',.8,.2,emit=.78);cloud=clay('Misty cloud','d9d3bd',.75,.26,emit=.70)
def join(o,mat,par=None):
 if mat:o.data.materials.append(mat)
 if par:o.parent=par
 return o
def root(name,pos=(0,0,0),par=None):
 o=bpy.data.objects.new(name,None);sc.collection.objects.link(o);o.location=pos
 if par:o.parent=par
 return o
def smooth(o):
 for p in o.data.polygons:p.use_smooth=True
 return o
def ball(mat,loc,rad,par=None,rot=(0,0,0),warp=.009):
 if type(rad) in (float,int):rad=(rad,)*3
 big=max(rad)>.25
 bpy.ops.mesh.primitive_uv_sphere_add(segments=56 if big else 22,ring_count=32 if big else 13,location=loc)
 o=bpy.context.object;o.name=mat.name;o.rotation_euler=rot
 phase=R.random()*6
 for v in o.data.vertices:
  x,y,z=v.co;w=1+warp*(sin(x*6+y*3+phase)*cos(z*7-2*y)+.58*sin(3*y+5*z+phase)+.33*sin(12*x+z*7))
  v.co=(rad[0]*x*w,rad[1]*y*w,rad[2]*z*w)
 return join(smooth(o),mat,par)
def box(mat,pos,sz,r=.06,par=None,rot=(0,0,0)):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.name=mat.name;o.dimensions=sz;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=rot
 b=o.modifiers.new('Finger rolled','BEVEL');b.width=r;b.segments=4;b.harden_normals=True
 o.modifiers.new('Surface','WEIGHTED_NORMAL')
 return join(o,mat,par)
def wheel(mat,pos,r,d,par=None,up=False,bevel=.04):
 bpy.ops.mesh.primitive_cylinder_add(vertices=80 if r>.32 else 28,radius=r,depth=d,location=pos)
 o=bpy.context.object;o.name=mat.name
 if not up:o.rotation_euler.x=pi/2
 b=o.modifiers.new('Rounded edge','BEVEL');b.width=min(bevel,d*.43,r*.38);b.segments=4;b.harden_normals=True
 o.modifiers.new('Surface','WEIGHTED_NORMAL')
 return join(o,mat,par)
def tube(mat,pts,r,par=None,loop=False):
 c=bpy.data.curves.new('Hand rolled coil','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.resolution_u=6;c.use_fill_caps=True
 spline=c.splines.new('BEZIER');spline.bezier_points.add(len(pts)-1)
 for p,v in zip(spline.bezier_points,pts):
  p.co=v[:3];p.handle_left_type=p.handle_right_type='AUTO'
  if len(v)>3:p.radius=v[3]
 spline.use_cyclic_u=loop
 o=bpy.data.objects.new(mat.name,c);sc.collection.objects.link(o)
 return join(o,mat,par)
def rim(mat,x,y,z,rx,ry,r,par=None,wobble=.006,vert=False):
 pts=[]
 for k in range(26):
  t=2*pi*k/26;h=wobble*(cos(4*t)+.7*sin(t*3))
  pts.append((x+rx*cos(t),y+h,z+ry*sin(t)) if vert else (x+rx*cos(t),y+ry*sin(t),z+h))
 return tube(mat,pts,r,par,True)
def bolt(parent,x,y,z,r=.071):
 ball(brass,(x,y,z),(r,r*.57,r),parent)
 box(ink,(x,y-r*.55,z),(r*1.38,.012,r*.19),.005,parent,(0,R.uniform(-1.4,1.4),0))
# Painted wooden set with an opening onto miniature landscape.
for i in range(7):box(grain if i%3 else wood,(0,-3.6+i*1.04,-.18),(14,1.036,.37),.055,rot=(0,R.uniform(-.002,.002),0))
for i in range(10):
 for j in range(8):
  x=-5+j*1.48+.26*(i%2);z=-.1+i*.69
  if x<1.24 and z>.3 and z<5.29:continue
  box(R.choice([plaster,wall,wall]),(x,2.74,z),(1.46,.47,.69),.09,rot=(0,R.uniform(-.018,.018),0))
box(sky,(-2.3,5.1,2.1),(10,.4,8),.1)
for x,z in [(-3.8,.44),(-1.3,.16),(1,.02)]:ball(haze,(x,4.35,z),(2.25,.41,1.78))
for x,z in [(-3.35,3.53),(-1.7,2.8),(.6,3.36)]:
 for k in range(3):ball(cloud,(x+.46*k,4.56,z+[0,.18,0][k]),(.67,.25,.31+.11*(k==1)))
for x in [-4.31,-2.4,-.55,1.08]:box(blue,(x,2.28,2.74),(.19,.46,5.3),.056)
for z in [.32,2.74,5.12]:box(blue,(-1.83,2.28,z),(6.07,.48,.18),.05)
box(grain,(-1.98,2.19,.36),(6.54,.85,.23),.079)
for j in range(48):
 x=R.uniform(-4.24,1);z=R.uniform(.55,4.9);dy=R.uniform(.024,.063)
 ball(drop,(x,2.67,z),(dy,.045,dy*R.uniform(1.3,2.1)))
# Timber framing and a coiled barometer hose.
box(wood,(4.11,2.23,2.5),(.46,.58,5.21),.067)
box(wood,(2.83,2.31,.35),(3.84,.28,.32),.045)
for h in [1.3,3.34,3.93]:bolt(None,4.06,1.92,h,.105)
tube(pine,[(2.5,1.28,1.17),(3.48,.87,1.95),(3.84,1.31,2.4),(3.43,1.57,3.08),(2.71,1.51,3.03),(2.41,1.51,3.96),(3.08,1.54,4.54),(4.19,1.4,4.82)],.11)
for z in [3.54,3.68]:wheel(brass,(2.4,1.52,z),.154,.12,up=True)
# Desk gauge, from sunny to rainy.
meter=root('Barometer',(2.07,.25,1.49));meter.rotation_euler=(.075,0,-.098)
box(blue,(0,.02,-1.23),(2.12,.91,.52),.15,meter);box(pine,(0,.026,-1.395),(2.24,.98,.186),.067,meter)
box(brass,(0,-.439,-1.20),(1.04,.063,.232),.057,meter)
for x in [-.41,.41]:bolt(meter,x,-.48,-1.2,.045)
for j in range(5):box(ink,(-.21+.105*j,-.48,-1.2),(.053,.017,.102),.012,meter)
wheel(pine,(0,.1,0),1.205,.64,meter,bevel=.135);wheel(blue,(0,-.15,0),1.212,.40,meter,bevel=.12)
wheel(brass,(0,-.34,0),1.089,.18,meter,bevel=.067);wheel(ink,(0,-.4,0),1.003,.179,meter)
wheel(cream,(0,-.47,0),.956,.134,meter,bevel=.038)
rim(ochre,0,-.539,0,.858,.858,.015,meter,vert=True)
for k in range(8):
 a=2*pi*k/8+.08;bolt(meter,1.139*cos(a),-.321,1.139*sin(a),.047)
for k in range(23):
 a=-1.64+k*.15;d=.11 if k%3==0 else .069
 box(wine if k>=17 else ink,(.788*sin(a),-.547,.788*cos(a)),(.033,.029,d),.012,meter,(0,a,0))
# Clay sun and rain motifs embossed in the dial.
ball(gold,(-.484,-.558,.202),(.109,.032,.109),meter)
for k in range(8):
 a=k*pi/4;box(ochre,(-.484+.16*sin(a),-.561,.202+.16*cos(a)),(.029,.03,.071),.013,meter,(0,a,0))
for x,z,r in [(.38,.24,.085),(.487,.29,.114),(.596,.24,.087)]:ball(blue,(x,-.561,z),(r,.039,r),meter)
for x in [.4,.49,.58]:ball(drop,(x,-.565,.084),(.025,.027,.051),meter,(0,.34,0))
for i in range(3):
 tube(blue,[(-.326+.082*k,-.554,-.44-.074*i+.029*sin(k*1.57)) for k in range(9)],.018,meter)
needle=root('Needle',(0,-.613,0),meter)
tube(red,[(0,0,-.23,1.23),(0,0,.27,.83),(0,0,.862,.18)],.054,needle)
ball(wine,(0,0,-.197),(.085,.038,.092),needle)
wheel(brass,(0,-.678,0),.144,.126,meter);bolt(meter,0,-.755,0,.079)
# Plunger with a metal stem, rubber boot and tactile base.
switch=root('Rain key',(.485,-.97,0))
box(pine,(0,0,.12),(1.33,1.07,.226),.085,switch)
box(blue,(0,0,.241),(1.28,1.013,.228),.087,switch)
for x in [-.49,.49]:ball(brass,(x,-.337,.343),(.064,.064,.03),switch)
wheel(brass,(0,0,.372),.472,.118,switch,True)
wheel(wine,(0,0,.428),.366,.098,switch,True)
press=root('Red button',(0,0,.735),switch)
wheel(ochre,(0,0,-.147),.272,.318,press,True)
wheel(red,(0,0,0),.403,.145,press,True)
ball(lightred,(0,0,.050),(.402,.404,.118),press)
# A little enamel mug of long-cold tea for scale.
cup=root('Tea',(-3.29,-.74,.012))
tube(cream,[(-.25,0,.65),(-.59,0,.709),(-.662,0,.36),(-.288,0,.247)],.076,cup)
wheel(cream,(0,0,.427),.405,.84,cup,True,bevel=.092)
rim(red,0,0,.821,.379,.379,.046,cup)
wheel(ink,(0,0,.843),.353,.014,cup,True)
for h in [.17,.228]:rim(red,0,0,h,.402,.403,.015,cup)
for x in [-.184,0,.184]:ball(blue,(x,-sqrt(.402**2-x*x),.509),(.042,.021,.069),cup,(0,.22,x))

# The watchkeeper. All face, hat and joint geometry lives in local coordinates.
body=root('Pip',(-1.028,.06,0))
ball(green,(0,0,1.065),(1.218,.921,1.178),body)
ball(butter,(-.046,-.387,.96),(.979,.62,.98),body)
for side in [-1,1]:
 ball(moss,(side*.929,.043,.54),(.419,.602,.577),body,(.22,side*-.38,.05))
head=root('Head',(0,0,2.18),body)
ball(green,(0,0,.015),(1.371,.971,.913),head)
ball(sage,(0,-.633,-.287),(.958,.396,.386),head)
# One continuous arc pressed into a padded muzzle.
def lip(t):
 x=.885*t;z=-.281+.092*t*t+.026*sin(t*pi)-.034*(t**4)
 y=-.633-.396*sqrt(max(.02,1-(x/.958)**2-((z+.287)/.386)**2))
 return (x,y-.004,z,1-.54*t**6)
tube(ink,[lip(i/12) for i in range(-12,13)],.031,head)
for side in [-1,1]:
 x,y,z,_=lip(side);ball(ink,(x,y,z),(.035,.012,.035),head)
 for j in range(3):
  x=side*(.875+.09*j);z=.057+.057*(j%2)
  y=-.971*sqrt(1-(x/1.37)**2-(z/.913)**2)
  ball(moss,(x,y-.008,z),(.04,.026,.042),head,(0,0,side*.6))
 ball(terra,(side*1.034,-.627,-.203),(.186,.052,.087),head,(0,.12*side,side*.77))
 ball(dark,(side*.141,-.972,.014),(.039,.03,.043),head)
# Two soft ivory eyeballs. A rotating half shell hides the iris as it descends.
eyes=[]
def cap(mat,par,rx,ry,rz,lower=False):
 verts=[];faces=[];n=44
 for i in range(14):
  a=pi*.5*i/13
  for j in range(n):
   t=j*2*pi/n
   verts.append((rx*cos(t)*sin(a),ry*sin(t)*sin(a),rz*cos(a)))
   if i:faces.append(((i-1)*n+j,i*n+j,i*n+(j+1)%n,(i-1)*n+(j+1)%n))
 mesh=bpy.data.meshes.new('Clay eyelid');mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new('Lid',mesh);sc.collection.objects.link(o)
 join(smooth(o),mat,par)
 mod=o.modifiers.new('Soft edge','SOLIDIFY');mod.thickness=.014
 rim(dark if not lower else moss,0,0,0,rx,ry,.019,o,.001)
 return o
for side in [-1,1]:
 e=root('Eye',(side*.599,-.73,.418),head)
 ball(moss,(0,.055,.022),(.468,.382,.477),e)
 ball(white,(0,-.01,.001),(.401,.384,.423),e,warp=.003)
 iris=root('Gaze',(0,0,0),e)
 ball(black,(0,-.387,0),(.142,.049,.145),iris)
 ball(glare,(-.046,-.418,.062),.032,iris)
 ball(cream,(.058,-.431,.015),.011,iris)
 lid=cap(green,e,.426,.455,.445)
 lower=cap(sage,e,.42,.447,.441,True);lower.rotation_euler.x=pi+.877
 eyes.append((lid,iris,lower))
# Rain hat with an uneven squashed brim and a loop on top.
hat=root('Oilskin',(0,.07,.902),head)
ball(gold,(0,.104,.043),(1.091,.834,.62),hat)
ball(ochre,(0,.07,-.076),(1.468,1.093,.129),hat)
ball(gold,(0,.065,-.029),(1.485,1.091,.131),hat)
rim(gold,0,.065,-.04,1.43,1.031,.071,hat,.041)
rim(ochre,0,.092,.153,1.044,.804,.071,hat,.008)
rim(butter,0,.092,.185,1.045,.814,.018,hat)
for i in range(3):bolt(hat,-.697+.131*i,-.547-.076*i,.29+.024*i,.041)
tube(ochre,[(-.108,.125,.607),(-.08,.123,.759),(.045,.138,.782),(.097,.143,.624)],.052,hat)
# A raspberry scarf sits partly under the cheeks.
rim(wine,0,0,1.492,1.028,.788,.186,body,.05)
rim(red,0,0,1.52,1.039,.805,.179,body,.053)
rim(lightred,0,0,1.566,1.15,.948,.042,body,.053)
ball(red,(-.754,-.759,1.423),(.25,.212,.202),body,(.1,-.21,0))
tube(red,[(-.729,-.784,1.393,.83),(-.65,-.948,1.171,1),(-.465,-1.02,.83,.985)],.152,body)
for k in range(2):
 tube(butter,[(-.654+.04*k,-1.057,.82+.09*k,.37),(-.533+.04*k,-1.16,.89+.09*k,1),(-.413+.04*k,-1.068,.964+.09*k,.35)],.024,body)
# Finger pads rest on the counter. Bend the forearm to reach the key.
tube(moss,[(-.89,-.093,1.234,1),(-1.177,-.382,.89,1.12),(-1.148,-.935,.399,.82),(-1.121,-1.169,.208,.7)],.191,body)
ball(green,(-1.103,-1.192,.166),(.288,.26,.145),body)
for i in (-1,0,1):
 x=-1.103+.209*i
 tube(green,[(x*.98,-1.261,.173),(x,-1.466+.064*abs(i),.104)],.081,body)
 ball(sage,(x,-1.505+.07*abs(i),.099),(.114,.167,.089),body,(0,0,i*.14))
hand=root('Right palm')
palm=ball(green,(0,0,.055),(.291,.255,.155),hand)
for i in [-1,0,1]:
 x=.213*i
 tube(green,[(x*.68,-.093,.049),(x,-.23+.047*abs(i),-.012)],.085,hand)
 ball(sage,(x,-.283+.049*abs(i),-.044),(.117,.144,.096),hand,(0,0,i*.26))
arm=tube(moss,[(0,0,0,1),(.4,0,0,1.16),(.72,-.21,0,.9),(1.08,-.48,0,.69)],.187)
# Pinched paint along the contact edges.
for x,y in [(-.52,-.5),(-.49,-.47),(.315,-.506),(.334,-.506),(.37,-.505)]:
 ball(ochre,(x,y,.25+R.uniform(-.021,.006)),(.028,.014,.017),switch)
for x,z in [(1.033,.55),(.968,.63),(-1.08,-.35),(-.87,-.799),(-.84,-.811),(.59,-1.006)]:
 ball(ochre,(x,-.33,z),(.042,.019,.017),meter,(0,.35+x*.12,.07))
for i in range(10):
 x=R.uniform(-3.2,3.55);y=R.uniform(-2.03,-1.56)
 tube(wood,[(x-.14,y,.007,.2),(x,y+.01,.01),(x+R.uniform(.1,.35),y-.008,.005,.2)],.006)
# Camera, soft key and the reflected light of a warm table lamp.
def aim(o,to):o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def light(loc,target,color,size,power):
 d=bpy.data.lights.new('Diffusion','AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color
 o=bpy.data.objects.new('Lamp',d);sc.collection.objects.link(o);o.location=loc;aim(o,target)
light((-4.4,-4.16,6.85),(0,0,1.5),(1,.81,.59),3.87,642)
light((4.1,-4.48,3.83),(0,0,1.22),(1,.87,.73),3.4,165)
light((-1.64,1.8,5.19),(-1.3,-.1,2),(.67,.83,1),2.84,518)
light((4,.3,5.19),(2,.37,1.8),(1,.56,.28),1.9,116)
cam=bpy.data.cameras.new('Tabletop');ca=bpy.data.objects.new('Camera',cam);sc.collection.objects.link(ca)
ca.location=(.04,-14.45,4.973);aim(ca,(-.09,0,1.829));sc.camera=ca;cam.lens=59.4
cam.dof.use_dof=True;cam.dof.focus_distance=(ca.location-Vector((-.43,-.713,1.91))).length;cam.dof.aperture_fstop=.89
# rest, gaze, blink, head tilt, dip, wrist, key travel, hat lag, needle
poses=[
 (0,0,.11,-.055,0,0,0,.00,-1.0), # 0
 (1,1,.08,-.051,0,0,0,.00,-1.0),
 (2,1,.006,.014,.054,0,0,.043,-1.0),
 (3,1,.94,.083,.073,0,0,.017,-1.0),
 (4,1,.01,.089,.055,.12,0,-.012,-1.0),
 (5,.83,-.13,.092,.02,.299,0,-.042,-1.0),
 (6,.81,-.21,.071,-.033,.431,0,-.066,-1.0),
 (7,.82,-.12,.073,-.033,.343,0,-.049,-1.0),
 (8,1,.17,.106,.003,.182,0,.014,-1.0),
 (9,1,.94,.149,.105,0,0,.157,-.697),
 (10,1,.94,.178,.232,0,.174,.071,.16),
 (11,1,.94,.193,.302,0,.174,-.115,1.056),
 (12,1,.94,.191,.30,0,.174,-.136,1.473),
 (13,.73,.18,.18,.221,0,.174,.043,.79),
 (14,.55,-.034,.139,.132,0,.094,.077,1.21),
 (15,.42,-.064,.086,.061,.05,0,.001,.937),
 (16,.416,.05,.051,.033,0,0,-.03,1.08),
 (17,.42,.08,.038,.021,0,0,0,1.04),
 (18,.42,.98,.022,.024,0,0,.009,1.04),
 (19,0,.04,-.027,.011,0,0,.006,1.04),
 (20,0,.135,-.062,0,0,0,0,1.04),
]
def pose(k):
 _,look,blink,tilt,dip,rise,travel,drag,point=poses[k]
 body.scale=(1+.135*dip,1+.081*dip,1-.235*dip)
 head.location=(.59*dip,-.32*dip,2.18-.59*dip)
 head.rotation_euler=(.048+dip*.46,tilt,.056+look*.124)
 hat.location=(.079*drag,-.12,1.077+drag*.375+.298*dip)
 hat.rotation_euler=(.044+.11*dip,-.085+drag*.313,-.12)
 for j,(lid,iris,lower) in enumerate(eyes):
  lower.rotation_euler.x=pi+(.306 if blink>.75 else .877)
  lid.rotation_euler=((.329 if blink>.75 else blink-.25)+(.029 if j else 0),.029 if j else -.029,0)
  iris.scale=(.6,)*3 if blink>.75 else (1,)*3
  iris.rotation_euler=(.16+.206*look,.008,.032+.335*look-.047*j if k<13 or k>18 else .548-.025*j)
 press.location.z=.735-travel
 hand.location=(.485+.073*rise,-.878,1.005+rise-travel*.955)
 hand.rotation_euler=(.055+.472*rise,.08-.31*rise,.008+.074*rise)
 hand.scale=(1+travel*.42,1+travel*.3,1-travel*.65)
 end=hand.location
 for i,pos in enumerate([(-.26,.079,1.236-.275*dip),(-.078,-.198,.784-.424*dip+.59*rise),(.12,-.584,.862-.876*travel+rise*.97),tuple(end)]):
  arm.data.splines[0].bezier_points[i].co=pos
 needle.rotation_euler.y=point
for k in targets:
    pose(k)
    sc.render.filepath = str(destination(k))
    bpy.ops.render.render(write_still=True)
