# Second lighting setup. Run with theatre.py in the working directory.
exec(open("theatre.py").read().split("for frame in map(int,sys.argv")[0])
s.world.node_tree.nodes['Background'].inputs[1].default_value=.091
for o in b.data.objects:
 if o.type=='LIGHT':
  o.data.color=(.25,.39,1.)
  o.data.energy*=.22
 if o.type=='MESH' and o.data.materials[0].name=='FFEDD3':o.hide_render=True
for obj in fly.children_recursive:obj.hide_render=True
clay("62B8C8").node_tree.nodes["Principled BSDF"].inputs['Base Color'].default_value=(.007,.023,.13,1.)
def glow(color,strength,rgb):
 node=clay(color).node_tree.nodes["Principled BSDF"]
 node.inputs['Emission Color'].default_value=(*rgb,1.)
 node.inputs['Emission Strength'].default_value=strength
glow("FFED7B",3,(1,.55,.07))
glow("FFFCC7",1.35,(1,.69,.32))
glow("FFFDEE",1,(.69,.92,1))
random.seed(130)
for j in range(86):
 x=random.uniform(-5,5);z=random.uniform(1.3,4.76);r=random.uniform(.009,.032)
 ball('FFFDEE',(x,4.6,z),(r,r,r))
 if j%7==0:
  ball('FFFDEE',(x,4.6,z),(.012,.018,.09))
  ball('FFFDEE',(x,4.6,z),(.066,.018,.012))
moon=ball('FFFCC7',(-3.02,4.3,3.24),(.596,.19,.596))
lamp((-2,1.5,4.6),(0,0,2.7),687,2,(.26,.57,1))
lamp((0,-4,4),(0,0,2),153,4,(1,.58,.28))
lantern=empty()
ball("FFED7B",(0,0,0),(.271,.26,.27),p=lantern)
for i in range(5):
 ang=2*pi*i/5
 ball("FFED7B",(.258*sin(ang),0,.258*cos(ang)),(.142,.156,.242),(0,72*i,0),lantern,taper=.48)
for sign in [-1,1]:ball("281920",(.113*sign,-.249,0),(.024,.017,.046),p=lantern)
b.ops.object.light_add(type='POINT',location=(1,-.75,2.42))
point=b.context.object;point.data.energy=114;point.data.color=(1,.46,.06);point.data.shadow_soft_size=.43
fireflies=[]
for i in range(25):
 x=random.uniform(-3.25,3.25)
 if -1.74<x<1.15:continue
 z=random.uniform(.2,2)
 fireflies.append((x,z,ball("FFED7B",(x,random.uniform(-1.91,.6),z),(.018,.018,.018))))
for frame in map(int,sys.argv[sys.argv.index('--')+1:]):
 j=frame-24
 t=j*pi/8
 pose(j*1.5)
 head.rotation_euler=(rad(-10-12*sin(t)),rad(8*cos(t)),rad(8+12*cos(t)))
 fox.location.x=-.59
 arms[1].rotation_euler.y=rad(-81-34*sin(t-.4))
 lantern.location=(1.47+.57*cos(t+.54),-.64,2.28+.71*sin(t))
 lantern.rotation_euler=(0,rad(23*sin(t)),rad(-18))
 point.location=lantern.location+Vector((-.17,-.28,0))
 point.data.energy=99+27*sin(t*3)
 for i,(x,z,o) in enumerate(fireflies):
  o.location.x=x+.19*cos(t+i)
  o.location.z=z+.14*sin(t+i)
  r=.017+.012*cos(t*2+i)
  o.scale=(r,r,r)
 s.render.filepath=os.path.abspath('felt/fox%02d.png'%frame)
 b.ops.render.render(write_still=True)
