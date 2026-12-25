"""Handbuilt puppet and miniature set for Flick. Render with Blender in background mode."""
import bpy as b, math, random, os, sys
from math import sin,cos,pi,radians as rad
from mathutils import Vector
random.seed(40)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(os.getenv('SAMPLES','21'))
s.cycles.max_bounces=3
s.cycles.use_denoising=True
s.render.resolution_x=1280
s.render.resolution_y=720
s.render.resolution_percentage=int(os.getenv('SIZE','100'))
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - High Contrast'
s.view_settings.exposure=-.16
s.world=b.data.worlds.new('Dome')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.68,.82,1,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.49
cache={}
def clay(hex):
 if hex in cache:return cache[hex]
 m=b.data.materials.new(hex)
 m.use_nodes=True
 ns=m.node_tree.nodes
 ls=m.node_tree.links
 shader=ns.get('Principled BSDF')
 shader.inputs['Base Color'].default_value=[(int(hex[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
 shader.inputs['Roughness'].default_value=.67 if hex!='281920' else .26
 if hex!='281920':
  n=ns.new('ShaderNodeTexNoise')
  n.inputs['Scale'].default_value=44
  n.inputs['Detail'].default_value=2
  ls.new(ns.new('ShaderNodeTexCoord').outputs['Object'],n.inputs['Vector'])
  bump=ns.new('ShaderNodeBump')
  bump.inputs['Strength'].default_value=.44
  bump.inputs['Distance'].default_value=.009
  ls.new(n.outputs[0],bump.inputs['Height'])
  ls.new(bump.outputs[0],shader.inputs['Normal'])
 cache[hex]=m
 return m
def setup(o,pos,rot,parent):
 o.parent=parent;o.location=pos;o.rotation_euler=tuple(map(rad,rot))
 return o
def empty(parent=None,pos=(0,0,0),rot=(0,0,0)):
 o=b.data.objects.new("Pivot",None);s.collection.objects.link(o)
 return setup(o,pos,rot,parent)
meshes={}
def ball(color,pos,scale,rot=(0,0,0),p=None,taper=0):
 key=(color,taper)
 if key not in meshes:
  b.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24)
  o=b.context.object
  meshes[key]=o.data
  for v in o.data.vertices:
   v.co.x*=1-taper*v.co.z
   v.co.y*=1-taper*v.co.z
  for f in o.data.polygons:f.use_smooth=True
  o.data.materials.append(clay(color))
 else:
  o=b.data.objects.new("Clay",meshes[key]);s.collection.objects.link(o)
 o.scale=scale
 return setup(o,pos,rot,p)
def aim(o,to):
 o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(pos,to,power,size,color):
 b.ops.object.light_add(type='AREA',location=pos)
 o=b.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color
 aim(o,to)
lamp((-4,-4,8),(0,0,1.3),950,4.7,(1,.81,.60))
lamp((3,2,6),(0,0,1.8),1290,3.5,(1,.87,.62))
lamp((4,-6,3),(0,0,2),355,4,(.78,.92,1))
b.ops.object.camera_add(location=(0,-11,2.62))
cam=b.context.object
s.camera=cam;cam.data.lens=53;aim(cam,(0,0,1.74))
cam.data.dof.use_dof=True;cam.data.dof.focus_distance=10.82;cam.data.dof.aperture_fstop=.82
cream='FFF2CF';orange='EF5214';red='BC300C';brown='462332';black='281920';teal='008181';yellow='FFB81D'
ball('62B8C8',(0,7,3),(17,.35,11))
for x,z,scale in [(-3.7,3.9,1.05),(2.6,4.2,.7),(.6,3.36,.42),(4.8,2.9,.4)]:
 for i,(u,v,r) in enumerate([(-.6,0,.33),(-.12,.23,.49),(.42,.07,.38),(.85,-.02,.23),(0,-.08,.6)]):
  ball('FFEDD3',(x+u*scale,5.6+i*.025,z+v*scale),(r*scale,.34,r*scale*.83))
for x,y,z,col in [(-4.85,5,-.9,'429D9B'),(-1.9,4.7,-1.28,'4699A1'),(4,5,-.85,'529F92'),(1.7,4,-1.45,'5DB092'),(-3.3,3,-1.6,'3D8977'),(5.1,3,-1.5,'81A85E')]:
 ball(col,(x,y,z),(2.9,1.1,3.4))
ball('85A53F',(0,0,-2.3),(10,6,2.33))
for x,y,z,h in [(-3,2,.05,2.45),(-4,1,-.15,3.43),(-2.45,3,.1,1.56),(3.6,1.7,0,2.8),(2.91,2.9,.05,1.65),(4.2,3,0,2.2)]:
 ball('874728',(x,y,.35),(.125,.12,.7))
 for j,c in enumerate(['125756','206C63','2E876A']):
  ball(c,(x,y,z+h*(.4+j*.2)),(h*(.205-j*.026),.38,h*.27),(0,5,0),taper=.63)
for i in range(52):
 x=random.uniform(-4.3,4.3);y=random.uniform(-2,2.3)
 if abs(x)<1.65:continue
 z=.03-.012*x*x-.035*y*y
 h=random.uniform(.06,.32)
 for r in [-32,0,28]:
  ball(random.choice(['708938','41663B','A5BE52','36714A']),(x+y*.02,y,z+h*.5),(.055,.037,h*.77),(11,r,0))
for i,(x,y,h) in enumerate([(-2.3,-.62,.8),(-2.66,-.4,.55),(-1.9,-1.3,.38),(1.46,-.22,.46),(2.25,-1.3,.92),(2.63,-.81,.58),(3.1,-1.7,1.24),(-3.3,-1.3,1.1),(-.9,-1.65,.22)]):
 z=.03-.012*x*x-.035*y*y
 ball('487440',(x,y,z+h*.46),(.023,.022,h*.55))
 flower=empty(None,(x,y,z+h),(-16,random.uniform(0,90),random.uniform(-36,36)))
 r=.125 if i%2 else .16
 for j in range(7):
  a=2*pi*j/7
  ball(cream if i%3!=1 else 'FF9023',(sin(a)*r*.75,0,cos(a)*r*.75),(r*.37,r*.25,r*.6),(0,j*360/7,0),flower)
 ball(yellow,(0,-.045,0),(r*.54,r*.3,r*.54),p=flower)
for i in range(15):
 x=random.choice([-1,1])*random.uniform(1.65,3)
 ball(random.choice(['275740','4B813D','95AE49']),(x,-2.7,-.02),(.33,.14,.81),(0,random.uniform(-60,60),0))
# Hinged puppet, separate paws, ears, cheeks, muzzle, eyes and tail.
fox=empty(None,(-.42,0,.01),(0,0,16))
tail=empty(fox,(-.38,.22,.55))
ball(orange,(0,0,.66),(.397,.348,.724),p=tail,taper=-.17)
ball(cream,(0,0,1.24),(.36,.317,.53),p=tail,taper=.49)
legs=[];arms=[];eyes=[];ears=[]
for sign in [-1,1]:
 leg=empty(fox,(.275*sign,0,.62));legs.append(leg)
 ball(red,(0,0,-.18),(.196,.2,.31),p=leg)
 ball(brown,(0,-.08,-.43),(.228,.302,.198),p=leg)
 for dx in [-.071,.071]:ball('301923',(dx,-.353,-.406),(.011,.019,.066),(-22,0,0),leg)
ball(orange,(0,0,1.02),(.575,.48,.721),p=fox,taper=.22)
ball(cream,(0,-.3,1.02),(.403,.243,.576),p=fox,taper=.18)
for sign in [-1,1]:
 arm=empty(fox,(.475*sign,0,1.3));arms.append(arm)
 ball(orange,(0,0,-.248),(.161,.165,.37),p=arm)
 ball(brown,(0,-.013,-.516),(.161,.176,.189),p=arm)
 for dx in [-.078,0,.078]:ball('723339',(dx,-.135,-.607),(.046,.046,.052),p=arm)
# Cable collar and hand-tied fringe
def stitch(col,pts,diam,parent):
 data=b.data.curves.new("Stitch",type='CURVE')
 data.dimensions='3D'
 data.bevel_depth=diam
 data.bevel_resolution=1
 data.resolution_u=2
 seg=data.splines.new('POLY')
 seg.points.add(len(pts)-1)
 for vert,pt in zip(seg.points,pts):vert.co=(*pt,1)
 obj=b.data.objects.new("Yarn",data);s.collection.objects.link(obj)
 obj.parent=parent;data.materials.append(clay(col))
 return obj
ring=empty(fox,(0,0,1.51),(1,-5,1))
ball('005B62',(0,-.015,0),(.678,.573,.206),p=ring)
for j in range(86):
 a=j*pi/43
 for l in [-1,1]:
  def curve(q):
   u=a+l*.023*cos(q*2.26)
   return (.678*cos(q)*sin(u),-.577*cos(q)*cos(u)-.015,.199*sin(q))
  stitch(['007878','008886','008C8A','008082'][random.randrange(4)],[curve(i*.156) for i in range(-8,9)],.021,ring)
for i in range(2):
 knot=empty(fox,(-.455+i*.147,-.525,1.192+i*.04),(0,21-i*15,0))
 ball('006775',(0,0,0),(.112,.078,.39),p=knot)
 for j in range(6):
  dx=(j-2.5)*.032
  for k in range(18):
   z=.358-k*.042
   dep=-.077*max(.14,1-(dx/.115)**2-(z/.40)**2)**.5
   color='FFC13D' if k in [14,16] else ('008181' if j%2 else '008A88')
   stitch(color,[(dx-.014,dep,z+.029),(dx,dep-.006,z),(dx+.014,dep,z+.029)],.011,knot)
  stitch('005B62',[(dx,0,-.32),(dx,-.025,-.386),(dx*1.3,-.029,-.446+.034*random.random())],.014,knot)
ball(teal,(-.378,-.474,1.51),(.172,.151,.164),p=fox)
head=empty(fox,(0,-.03,2.185))
for sign in [-1,1]:
 ear=empty(head,(sign*.628,0,.49));ears.append(ear)
 ball(orange,(0,0,.199),(.306,.19,.53),p=ear,taper=.56)
 ball('6E302C',(0,-.067,.29),(.205,.15,.388),p=ear,taper=.45)
 ball('FF9981',(0,-.172,.195),(.128,.068,.237),p=ear,taper=.5)
ball(orange,(0,0,.024),(.986,.744,.816),p=head,taper=.18)
for sign in [-1,1]:
 ball(cream,(sign*.451,-.435,-.268),(.556,.291,.306),(0,-sign*16,0),head)
 for j in range(2):
  ball(cream,(sign*(.82-j*.036),-.462,-.169-j*.127),(.108,.127,.28),(0,sign*(62+17*j),0),head,taper=.52)
 for j in range(3):
  ball('FCECD0',(sign*(.342+.076*j),-.626+.029*j,.309-.013*j),(.023,.03,.051+.011*(j==1)),(0,sign*(8+j*6),0),head)
 eye=empty(head,(sign*.392,-.669,.047),(0,0,sign*19));eyes.append(eye)
 ball('5B261D',(0,0,0),(.108,.069,.137),p=eye)
 ball(black,(.003,-.014,.009),(.103,.083,.127),p=eye)
 ball('FFFFFF',(.031,-.092,.057),(.029,.018,.028),p=eye)
 ball('FFDCBF',(-.036,-.092,-.014),(.011,.009,.012),p=eye)
 ball('F97A56',(sign*.628,-.711,-.133),(.112,.026,.048),(0,0,sign*14),head)
 for j in range(3):
  ball('FFA486',(sign*(.59+.035*j),-.737,-.128),(.006,.008,.022),(0,25,0),head)
ball(cream,(0,-.677,-.288),(.412,.33,.283),p=head)
ball(black,(0,-.98,-.15),(.145,.113,.093),p=head,taper=-.3)
def muzzle(x,z):return (x,-.683-.33*max(0,1-(x/.412)**2-((z+.288)/.283)**2)**.5,z)
stitch(brown,[muzzle(0,-.211-.012*k) for k in range(12)],.011,head)
for sign in [-1,1]:
 stitch(brown,[muzzle(sign*i*.012,-.339-.042*sin(i*.315)) for i in range(11)],.012,head)
 for x,z in [(.208,-.265),(.26,-.287),(.217,-.333)]:ball('AE6145',muzzle(sign*x,z),(.011,.013,.012),p=head)

for j in range(3):
 ball(orange,(-.115+j*.109,.02,.763),(.084,.117,.221-.036*j),(0,-52,0),head)
# Tangled fibres on the sculpted wool. Build a single mesh per local joint.
def wool(obj):
 if obj.type!='MESH' or obj is fox:return
 color=obj.data.materials[0].name
 if color not in (orange,cream,red,'FF9981',brown,'6E302C',teal) or max(obj.scale)<.13:return
 taper=next(t for (c,t),data in meshes.items() if data==obj.data)
 a,g,c=tuple(obj.scale)
 N=int(16000*4*pi*((a*g+g*c+a*c)/3))
 rnd=random.uniform
 points=[];tris=[]
 for n in range(N):
  h=rnd(-1,1);u=rnd(0,2*pi)
  l=math.sqrt(1-h*h);d=1-h*taper
  p=Vector((a*l*d*cos(u),g*l*d*sin(u),c*h))
  norm=Vector((l*cos(u)/a,l*sin(u)/g,(h*d+taper*l*l)/c)).normalized()
  x=Vector((rnd(-1,1),rnd(-1,1),rnd(-1,1))).normalized()
  start=p-norm*.004
  end=p+norm*rnd(.003,.021)+x*.016
  v=norm.cross(x).normalized()*.0025
  points.extend((start+v,start-v,end));tris.append((3*n,3*n+1,3*n+2))
 m=b.data.meshes.new('Wool')
 m.from_pydata(points,[],tris)
 m.materials.append(obj.data.materials[0])
 o=b.data.objects.new('Napped felt',m);s.collection.objects.link(o)
 setup(o,obj.location,tuple(math.degrees(a) for a in obj.rotation_euler),obj.parent)
for obj in list(fox.children_recursive):wool(obj)
fly=empty()
ball(brown,(0,0,0),(.05,.075,.21),p=fly)
wings=[]
for sign in [-1,1]:
 wing=empty(fly);wings.append(wing)
 for i in [0,1]:
  ball('FFBD14' if i==0 else 'FF8016',(sign*(.177-.046*i),0,.13-.244*i),(.146-.033*i,.058,.232-.086*i),(0,sign*(32-92*i),0),wing)
  ball(cream,(sign*(.24-.087*i),-.052,.161-.278*i),(.04,.014,.041),p=wing)
 ball(brown,(sign*.057,0,.199),(.012,.013,.105),(0,sign*30,0),fly)
 ball(brown,(sign*.113,0,.282),(.028,.031,.027),p=fly)
def pose(f):
 t=2*pi*f/24;w=(1-cos(t))/2
 fly.location=(1.44+.71*cos(t+.29),-.34+.24*sin(t),2.48+.56*sin(t*2+.2)+.3*w)
 fly.rotation_euler=(rad(-12),rad(-25-23*cos(t*2)),rad(-18))
 for i,sign in enumerate([-1,1]):
  wings[i].rotation_euler.z=rad(sign*(23+32*sin(0.18+5*t)))
  eyes[i].scale.z=.072 if f in [6,19] else (.73 if f in [5,7,18,20] else 1)
  eyes[i].rotation_euler.x=rad(-11-9*sin(2*t))
  eyes[i].rotation_euler.z=rad(sign*19+10+3*cos(t))
  ears[i].rotation_euler.y=rad(sign*(22+8*sin(t*3+sign)))
  arms[i].rotation_euler.y=rad(23+12*sin(t) if i==0 else -61-66*w-24*sin(3*t-.61))
  arms[i].rotation_euler.x=rad(-23)
  legs[i].rotation_euler.x=rad(-7-25*w if i else 0)
 head.rotation_euler=(rad(-10*sin(t*2)-5),rad(9*cos(t)-6),rad(9*cos(t)-2))
 fox.location.x=-.44+.134*sin(t)
 tail.rotation_euler.y=rad(-62+14*cos(t*2-.2));tail.rotation_euler.x=rad(-19)
for frame in map(int,sys.argv[sys.argv.index('--')+1:]):
 pose(frame)
 s.render.filepath=os.path.abspath('felt/fox%02d.png'%frame)
 b.ops.render.render(write_still=True)
