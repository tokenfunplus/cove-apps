"""Build layered puppet print sheets from hand-modelled Blender assets."""
import math
import os
from pathlib import Path
import random
import sys
from math import sin, cos, pi
import json
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kiln import b, ball, black, brown, cream, empty, lamp, orange, red, s, stitch, wool, yellow

kind = sys.argv[-1]
if kind not in ("fox", "bunny", "cat", "bear", "penguin"):
    raise ValueError("Choose a known Flick puppet as the final argument.")
Path("prints").mkdir(exist_ok = True)
fox, rabbit, cat, bear, penguin = [kind == k for k in ("fox", "bunny", "cat", "bear", "penguin")]
fur, shade, scarf, dark, trim = {
 "fox": (orange, red, "008781", "006775", "FFC13D"),
 "bunny": ("FFF0DD", "EAAE94", "DA486C", "A52C52", "FFF4D7"),
 "cat": ("CC6A28", "994118", "1466A9", "174A85", "FFCF60"),
 "bear": ("AD552E", "632C25", "FFAA19", "B64B0B", "FFE9AE"),
 "penguin": ("1F335B", "243257", "DA2945", "8B1F38", "FFF2CF")}[kind]
unit = 148 if rabbit else (174 if penguin else 158)
parts = {}


def piece(name, x, z, tilt = 0, pivot = (0, 0)):
    root = empty(None, (x, 0, z), (0, tilt, 0))
    parts[name] = (root, (x+pivot[0], z+pivot[1]))
    return root
# The top and edge lights are far enough away for consistent exposure across the sheet.
lamp((-10, -9, 17), (0, 0, 0), 4580, 10.7, (1, 0.81, 0.63))
lamp((8, 8, 15), (0, 0, 0), 6900, 9.4, (1, 0.87, 0.65))
lamp((4, -10, 4), (0, 0, 0), 1050, 8, (0.82, 0.92, 1))
s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.66
b.ops.object.camera_add(location = (0, -12, 0))
camera = b.context.object
camera.rotation_euler = (pi/2, 0, 0)
camera.data.type = "ORTHO"
s.camera = camera
s.render.film_transparent = True
s.render.image_settings.color_mode = "RGBA"


def sew(parent, cy, size = 1):
    # Two banks of cable knit stitches wind all the way around the scarf.
    ring = empty(parent, (0, 0, cy), (1, -5, 0))
    ring.scale = (size,)*3
    ball(dark, (0, -0.015, 0), (0.678, 0.573, 0.186), p = ring)
    for j in range(74):
        a = j*pi/37
        for l in [-1, 1]:
            def curve(q):
                u = a+l*0.023*cos(q*2.4)
                return (0.678*cos(q)*sin(u), -0.577*cos(q)*cos(u)-0.015, 0.191*sin(q))
            stitch(scarf, [curve(i*0.156) for i in range(-8, 9)], 0.022, ring)
    for i in range(2):
        knot = empty(parent, (-0.403+i*0.147, -0.552, cy-0.318+i*0.04), (0, 23-i*12, 0))
        ball(dark, (0, 0, 0), (0.112, 0.078, 0.39), p = knot)
        for j in range(6):
            dx = (j-2.5)*0.032
            for k in range(18):
                z = 0.358-k*0.042
                dep = -0.077*max(0.14, 1-(dx/0.115)**2-(z/0.40)**2)**0.5
                color = trim if k in [14, 16] else scarf
                stitch(color, [(dx-0.014, dep, z+0.029), (dx, dep-0.006, z), (dx+0.014, dep, z+0.029)], 0.011, knot)
            stitch(dark, [(dx, 0, -0.32), (dx, -0.025, -0.386), (dx*1.3, -0.029, -0.446+0.034*random.random())], 0.014, knot)
    ball(scarf, (-0.355, -0.528, cy), (0.165, 0.15, 0.14), p = parent)
body = piece('body', 0, 0)
bw = 0.665 if bear or penguin else 0.575
ball(fur, (0, 0, 0.982), (bw, 0.46, 0.714), p = body, taper = 0.19)
ball(cream, (0, -0.288, 0.995), (0.458 if bear or penguin else 0.397, 0.239, 0.579), p = body, taper = 0.17)
sew(body, 1.469, 1.05 if bear or penguin else 1)
if bear:
    # Removable open-mouth patch for yawning poses.
    yawn = piece('yawn', 0, 1.87)
    ball(cream, (0, 0, 0), (0.178, 0.046, 0.133), p = yawn)
    ball('5C2136', (0, -0.046, -0.003), (0.103, 0.033, 0.138), p = yawn)
    ball('F06C70', (0, -0.076, -0.077), (0.066, 0.013, 0.042), p = yawn)
    for i in range(2):
        ball(shade, (0, -0.538, 1.09-0.26*i), (0.075, 0.034, 0.075), p = body)
        for d in [-1, 1]: ball(trim, (0.014*d, -0.573, 1.091-0.26*i), (0.008, 0.012, 0.008), p = body)
if fox:
    tail = piece('tail', -0.371, 0.56, -65)
    ball(orange, (0, 0, 0.66), (0.397, 0.349, 0.73), p = tail, taper = -0.17)
    ball(cream, (0, 0, 1.235), (0.36, 0.317, 0.52), p = tail, taper = 0.49)
if rabbit:
    tail = piece('tail', -0.432, 0.529, -65)
    ball('FFF5E3', (0, 0, 0.453), (0.268, 0.252, 0.286), p = tail)
if cat:
    tail = piece('tail', -0.387, 0.62)
    stitch(fur, [(-1.104*sin(u), 0, 0.521*(1-cos(u))) for u in [k*0.095 for k in range(28)]], 0.158, tail)
    for i in range(15):
        t = 2.565*i/14
        ball(shade if i%5 > 2 else fur, (-1.104*sin(t), 0, 0.521*(1-cos(t))), (0.161, 0.163, 0.164), p = tail)
    ball(cream, (-0.604, 0, 0.968), (0.18, 0.158, 0.171), p = tail)
for d, side in [(-1, 'L'), (1, 'R')]:
    arm = piece('arm'+side, (bw-0.104)*d, 1.28, -32*d)
    if penguin:
        ball(fur, (0, 0, -0.326), (0.194, 0.143, 0.485), p = arm, taper = -0.26)
        for j in range(3): ball('4B6C96', ((j-1)*0.069, -0.115, -0.394-abs(j-1)*0.011), (0.014, 0.026, 0.062), p = arm)
    else:
        paw = brown if fox else (cream if cat or rabbit else shade)
        ball(fur, (0, 0, -0.238), (0.174, 0.18, 0.36), p = arm)
        ball(paw, (0, -0.01, -0.511), (0.171, 0.176, 0.199), p = arm)
        for dx in [-0.075, 0, 0.075]:
            ball('79403C' if fox or bear else 'F79C92', (dx, -0.14, -0.582+abs(dx)*0.2), (0.035, 0.031, 0.042), p = arm)
        ball('683244' if fox or bear else 'F79C92', (0, -0.175, -0.477), (0.074, 0.025, 0.061), p = arm)
    leg = piece('leg'+side, d*0.281, 0.584)
    if penguin:
        ball(fur, (0, 0, -0.17), (0.18, 0.2, 0.29), p = leg)
        for i in [-1, 0, 1]: ball('FB8514', (i*0.141, -0.1, -0.437), (0.137, 0.302, 0.132+0.019*(1-abs(i))), p = leg)
    else:
        ball(shade if fox else fur, (0, 0, -0.174), (0.192, 0.215, 0.292), p = leg)
        ball(paw, (0, -0.08, -0.39), (0.224, 0.31, 0.191), p = leg)
        for dx in [-0.063, 0.063]:
            ball('301923' if fox or bear else shade, (dx, -0.396, -0.39), (0.01, 0.02, 0.062), (-22, 0, 0), leg)
lift = 0.093
head = piece('head', 0, 2.17+lift, pivot = (0, -0.655))
ball(fur, (0, 0, 0.024), (0.98, 0.744, 0.812), p = head, taper = 0.18)
if not bear and not rabbit:
    for j in range(3):
        ball(fur, (-0.114+j*0.109, 0.018, 0.752), (0.084, 0.117, 0.216-0.036*j), (0, -52, 0), head)
if cat:
    for j in [-1, 0, 1]:
        ball(shade, (0.207*j, -0.402, 0.564), (0.061, 0.167, 0.238), (0, 15*j, 0), head, taper = -0.49)
for d, side in [(-1, 'L'), (1, 'R')]:
    if not penguin:
        ear = piece('ear'+side, d*(0.391 if rabbit else 0.628), 2.653+lift, d*(12 if rabbit else 21))
    if fox or cat:
        ball(fur, (0, 0, 0.199), (0.306, 0.19, 0.53), p = ear, taper = 0.56)
        ball('712C2A', (0, -0.067, 0.29), (0.205, 0.15, 0.388), p = ear, taper = 0.45)
        ball('FF9981', (0, -0.172, 0.195), (0.128, 0.068, 0.237), p = ear, taper = 0.5)
    elif rabbit:
        ball(fur, (0, 0, 0.571), (0.258, 0.184, 0.709), p = ear, taper = 0.06)
        ball('FC9591', (0, -0.114, 0.581), (0.155, 0.119, 0.552), p = ear, taper = 0.05)
    elif bear:
        ball(fur, (0, 0, 0.075), (0.371, 0.216, 0.36), p = ear)
        ball(shade, (0, -0.175, 0.091), (0.242, 0.098, 0.242), p = ear)
        ball('E88863', (0, -0.213, 0.101), (0.136, 0.087, 0.148), p = ear)
    if fox or cat:
        ball(cream, (d*0.452, -0.435, -0.268), (0.556, 0.291, 0.306), (0, -d*16, 0), head)
        for j in range(2):
            ball(cream, (d*(0.82-j*0.036), -0.462, -0.169-j*0.127), (0.108, 0.127, 0.28), (0, d*(62+17*j), 0), head, taper = 0.52)
    if penguin: ball(cream, (d*0.273, -0.391, -0.105), (0.461, 0.33, 0.55), (0, d*10, 0), head)
    if rabbit and d < 0:
        for j in range(5):
            a = j*1.25664
            ball('DC4058', (-0.09+0.08*sin(a), -0.213, 0.415+0.08*cos(a)), (0.066, 0.032, 0.071), p = ear)
        ball('FFC737', (-0.09, -0.254, 0.415), (0.063, 0.021, 0.063), p = ear)
    if not rabbit and not cat:
        for j in range(3):
            ball('FCECD0', (d*(0.342+0.076*j), -0.626+0.029*j, 0.309-0.013*j+(0.225 if penguin else 0)), (0.023, 0.03, 0.051+0.011*(j == 1)), (0, d*(8+j*6), 0), head)
    eye = piece('eye'+side, d*0.392, 2.213+lift)
    ball('642719', (0, 0, -0.006), (0.111, 0.082, 0.14), p = eye)
    ball(black, (0.003, -0.014, 0.009), (0.105, 0.083, 0.122), p = eye)
    ball('FFFFFF', (0.031, -0.092, 0.057), (0.031, 0.018, 0.03), p = eye)
    ball('FFDCBF', (-0.036, -0.092, -0.014), (0.012, 0.009, 0.012), p = eye)
    shut = piece('shut'+side, d*0.392, 2.213+lift)
    stitch(black, [(j*0.013, 0, 0.036*cos(0.194*j)) for j in range(-8, 9)], 0.019, shut)
    ball('FE7C6D', (d*0.626, -0.716, -0.131), (0.11, 0.026, 0.046), p = head)
    for j in range(3):
        ball('FFADA2', (d*(0.59+0.035*j), -0.742, -0.128), (0.006, 0.008, 0.022), (0, 25, 0), head)
    if cat:
        for i in range(3):
            stitch('794135', [(d*(0.59+0.441*k), -0.832, -0.278-0.047*i+0.115*(1-i)*k) for k in [0, 0.32, 0.67, 1]], 0.01, head)
if penguin:
    ball('F78017', (0, -0.776, -0.244), (0.181, 0.171, 0.121), p = head)
    ball('FFB82E', (0, -0.821, -0.186), (0.213, 0.193, 0.109), p = head)
else:
    ball(cream, (0, -0.677, -0.288), (0.412, 0.33, 0.283), p = head)
    ball('DC5F6A' if rabbit or cat else black, (0, -0.98, -0.161), (0.096 if rabbit or cat else 0.145, 0.113, 0.069 if rabbit or cat else 0.093), p = head, taper = -0.3)
    def muzzle(x, z):
        return (x, -0.683-0.33*max(0, 1-(x/0.412)**2-((z+0.288)/0.283)**2)**0.5, z)
    stitch(brown, [muzzle(0, -0.21-0.012*k) for k in range(12)], 0.011, head)
    for d in [-1, 1]:
        stitch(brown, [muzzle(d*i*0.012, -0.339-0.042*sin(i*0.315)) for i in range(11)], 0.012, head)
        if fox or bear:
            for x, z in [(0.208, -0.265), (0.26, -0.287), (0.217, -0.333)]:
                ball('AE6145', muzzle(d*x, z), (0.011, 0.013, 0.012), p = head)
prop = piece('prop', 2.07, 2.38, -26)
if fox:
    ball(brown, (0, 0, 0), (0.05, 0.075, 0.21), p = prop)
    for d in [-1, 1]:
        for i in [0, 1]:
            ball('FFBD14' if i == 0 else 'FF8016', (d*(0.177-0.046*i), 0, 0.13-0.244*i), (0.146-0.033*i, 0.058, 0.232-0.086*i), (0, d*(32-92*i), 0), prop)
            ball(cream, (d*(0.24-0.087*i), -0.052, 0.161-0.278*i), (0.04, 0.014, 0.041), p = prop)
        ball(brown, (d*0.057, 0, 0.199), (0.012, 0.013, 0.105), (0, d*30, 0), prop)
        ball(brown, (d*0.113, 0, 0.282), (0.028, 0.031, 0.027), p = prop)
elif rabbit:
    ball('FF7209', (0, 0, -0.09), (0.18, 0.15, 0.368), p = prop, taper = -0.39)
    for i in [-1, 0, 1]:
        ball('62A834' if i else '2F7B59', (0.076*i, 0, 0.354), (0.069, 0.039, 0.183), (0, i*32, 0), prop)
        ball('CA4A13', (0.068*i, -0.143, 0.057+0.09*i), (0.072, 0.015, 0.009), p = prop)
elif penguin:
    ball('26BABB', (0, 0, 0), (0.379, 0.118, 0.213), p = prop, taper = 0.11)
    ball('FB7340', (0.03, 0, 0.171), (0.16, 0.058, 0.116), (0, 33, 0), prop)
    for i in [-1, 1]:
        ball('FF8357', (0.36, 0, 0.062*i), (0.145, 0.041, 0.07), (0, -34*i, 0), prop)
    for i in range(3):
        ball('A1E5DA', (0.055+i*0.076, -0.1, 0.016), (0.018, 0.02, 0.158-0.021*i), (0, 13, 0), prop)
    ball(black, (-0.222, -0.115, 0.025), (0.039, 0.02, 0.044), p = prop)
    ball('FFF9DD', (-0.232, -0.13, 0.036), (0.014, 0.012, 0.014), p = prop)
elif bear:
    ball('A63A19', (0, 0, -0.018), (0.324, 0.28, 0.347), p = prop)
    for i in [0, 1]:
        ball('FFBC3D' if i else shade, (0, 0, 0.231+i*0.072), (0.32, 0.284, 0.081), p = prop)
    ball(yellow, (-0.085, -0.227, 0.131), (0.077, 0.06, 0.155), p = prop)
    ball(cream, (0.097, -0.275, -0.045), (0.119, 0.059, 0.118), p = prop)
    ball(orange, (0.098, -0.326, -0.056), (0.065, 0.023, 0.074), p = prop, taper = -0.53)
else:
    ball('B62A4D', (0, 0, 0), (0.303,)*3, p = prop)
    for d in [-1, 1]:
        for j in range(-5, 6):
            x = 0.034*j
            r = math.sqrt(0.3**2-x*x)
            stitch('F66361' if j%3 else 'D8315A', [(x*d*0.669+r*0.745*sin(u), r*cos(u), x*0.745-d*0.669*r*sin(u)) for u in [i*0.111 for i in range(-29, 30)]], 0.022, prop)
    stitch('E73B5B', [(i*0.023-0.543, 0, -0.29+0.053*sin(i*0.23)) for i in range(32)], 0.023, prop)

# Print each hinge in one transparent atlas. Bounds account for wool flyaways.
for name, (o, pivot) in parts.items():
    if name.startswith(("eye", "shut", "yawn")): continue
    for item in list(o.children_recursive):
        if item.type == "MESH" and item.data.materials[0].name not in [black, dark] and item.data.materials[0].name != scarf:
            wool(item)
b.context.view_layer.update()
ppu = 236
width = 1896
boxes = []
for name, (o, pivot) in parts.items():
    bounds = [obj.matrix_world@Vector(corner) for obj in o.children_recursive for corner in obj.bound_box]
    xmin, zmin, xmax, zmax = [fn([p[i] for p in bounds]) for fn in [min, max] for i in [0, 2]]
    boxes.append((math.ceil((zmax-zmin)*ppu)+24, math.ceil((xmax-xmin)*ppu)+24, xmin, zmax, name))
x = y = row = 0
atlas = {}
for h, w, xmin, zmax, name in sorted(boxes, reverse = True):
    o, (px, pz) = parts[name]
    if x+w > width:
        y += row
        x = row = 0
    row = max(row, h)
    dx = (x+12)/ppu-xmin
    dz = -(y+12)/ppu-zmax
    o.location.x += dx
    o.location.z += dz
    atlas[name] = dict(rect = [x, y, w, h], x = 640+unit*(xmin-12/ppu), y = 620-unit*(zmax+12/ppu), w = w*unit/ppu, h = h*unit/ppu, px = 640+unit*px, py = 620-unit*pz)
    x += w
height = y+row
s.render.resolution_x = width
s.render.resolution_y = height
camera.location = (width/ppu/2, -12, -height/ppu/2)
camera.data.ortho_scale = max(width, height)/ppu
for light in b.data.objects:
    if light.type == "LIGHT":
        light.location.x += width/ppu/2
        light.location.z -= height/ppu/2
s.render.filepath = os.path.abspath("prints/"+kind+".png")
with open("prints/"+kind+".json", "w") as f:
    json.dump(atlas, f)
b.ops.render.render(write_still = True)
