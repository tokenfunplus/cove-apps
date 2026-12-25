"""Handbuilt puppet and miniature set for Flick. Render with Blender in background mode."""
import math
import random
import os
import bpy as b
from math import sin, cos, pi, radians as rad
from mathutils import Vector
random.seed(40)
b.ops.wm.read_factory_settings(use_empty = True)
s = b.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = int(os.getenv('SAMPLES', '12'))
s.cycles.max_bounces = 3
s.cycles.use_denoising = True
s.render.resolution_x = 1280
s.render.resolution_y = 720
s.render.resolution_percentage = int(os.getenv('SIZE', '100'))
s.render.image_settings.file_format = 'PNG'
s.render.image_settings.color_mode = 'RGB'
s.view_settings.view_transform = 'AgX'
s.view_settings.look = 'AgX - High Contrast'
s.view_settings.exposure = -0.16
s.world = b.data.worlds.new('Dome')
if not s.world.node_tree:
    s.world.use_nodes = True
s.world.node_tree.nodes['Background'].inputs[0].default_value = (0.68, 0.82, 1, 1)
s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.49
cache = {}


def clay(hex):
    if hex in cache: return cache[hex]
    m = b.data.materials.new(hex)
    if not m.node_tree:
        m.use_nodes = True
    ns = m.node_tree.nodes
    ls = m.node_tree.links
    shader = ns.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = [(int(hex[i: i+2], 16)/255)**2.2 for i in [0, 2, 4]]+[1]
    shader.inputs['Roughness'].default_value = 0.67 if hex != '281920' else 0.26
    if hex != '281920':
        n = ns.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 44
        n.inputs['Detail'].default_value = 2
        ls.new(ns.new('ShaderNodeTexCoord').outputs['Object'], n.inputs['Vector'])
        bump = ns.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.44
        bump.inputs['Distance'].default_value = 0.009
        ls.new(n.outputs[0], bump.inputs['Height'])
        ls.new(bump.outputs[0], shader.inputs['Normal'])
    cache[hex] = m
    return m


def setup(o, pos, rot, parent):
    o.parent = parent
    o.location = pos
    o.rotation_euler = tuple(map(rad, rot))
    return o


def empty(parent = None, pos = (0, 0, 0), rot = (0, 0, 0)):
    o = b.data.objects.new("Pivot", None)
    s.collection.objects.link(o)
    return setup(o, pos, rot, parent)
meshes = {}


def ball(color, pos, scale, rot = (0, 0, 0), p = None, taper = 0):
    key = (color, taper)
    if key not in meshes:
        b.ops.mesh.primitive_uv_sphere_add(segments = 40, ring_count = 24)
        o = b.context.object
        meshes[key] = o.data
        for v in o.data.vertices:
            v.co.x *= 1-taper*v.co.z
            v.co.y *= 1-taper*v.co.z
        for f in o.data.polygons: f.use_smooth = True
        o.data.materials.append(clay(color))
    else:
        o = b.data.objects.new("Clay", meshes[key])
        s.collection.objects.link(o)
    o.scale = scale
    return setup(o, pos, rot, p)


def aim(o, to):
    o.rotation_euler = (Vector(to)-o.location).to_track_quat('-Z', 'Y').to_euler()


def lamp(pos, to, power, size, color):
    b.ops.object.light_add(type = 'AREA', location = pos)
    o = b.context.object
    o.data.energy = power
    o.data.shape = 'DISK'
    o.data.size = size
    o.data.color = color
    aim(o, to)
cream = 'FFF2CF'
orange = 'EF5214'
red = 'BC300C'
brown = '462332'
black = '281920'
teal = '008181'
yellow = 'FFB81D'


def stitch(col, pts, diam, parent):
    data = b.data.curves.new("Stitch", type = 'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = diam
    data.bevel_resolution = 1
    data.resolution_u = 2
    seg = data.splines.new('POLY')
    seg.points.add(len(pts)-1)
    for vert, pt in zip(seg.points, pts): vert.co = (*pt, 1)
    obj = b.data.objects.new("Yarn", data)
    s.collection.objects.link(obj)
    obj.parent = parent
    data.materials.append(clay(col))
    return obj


def wool(obj):
    if obj.type != 'MESH': return
    color = obj.data.materials[0].name
    if max(obj.scale) < 0.13: return
    taper = next(t for (c, t), data in meshes.items() if data == obj.data)
    a, g, c = tuple(obj.scale)
    N = int(12400*4*pi*((a*g+g*c+a*c)/3))
    rnd = random.uniform
    points = []
    tris = []
    for n in range(N):
        h = rnd(-1, 1)
        u = rnd(0, 2*pi)
        l = math.sqrt(1-h*h)
        d = 1-h*taper
        p = Vector((a*l*d*cos(u), g*l*d*sin(u), c*h))
        norm = Vector((l*cos(u)/a, l*sin(u)/g, (h*d+taper*l*l)/c)).normalized()
        x = Vector((rnd(-1, 1), rnd(-1, 1), rnd(-1, 1))).normalized()
        start = p-norm*0.004
        end = p+norm*rnd(0.003, 0.021)+x*0.016
        v = norm.cross(x).normalized()*0.0025
        points.extend((start+v, start-v, end))
        tris.append((3*n, 3*n+1, 3*n+2))
    m = b.data.meshes.new('Wool')
    m.from_pydata(points, [], tris)
    m.materials.append(obj.data.materials[0])
    o = b.data.objects.new('Napped felt', m)
    s.collection.objects.link(o)
    setup(o, obj.location, tuple(math.degrees(a) for a in obj.rotation_euler), obj.parent)
