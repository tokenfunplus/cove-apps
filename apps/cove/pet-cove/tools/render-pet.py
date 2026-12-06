"""Render the original Quaternius Idle and Walking clips to transparent frames."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


output = Path(sys.argv[sys.argv.index("--") + 1])
output.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
mesh = next(obj for obj in scene.objects if obj.type == "MESH")
rig = next(obj for obj in scene.objects if obj.type == "ARMATURE")
rig.animation_data.use_nla = False

# The Blender 2.78 sources used Blender Internal material colors. Name-based
# overrides keep the shapes legible at the small display size.
palette = {
    "Grey": (0.23, 0.30, 0.39, 1.0),
    "White": (0.83, 0.83, 0.76, 1.0),
    "Pink": (0.80, 0.31, 0.38, 1.0),
    "Dog": (0.74, 0.35, 0.12, 1.0),
}
for material in mesh.data.materials:
    material.diffuse_color = palette[material.name]

rig.animation_data.action = bpy.data.actions["Idle"]
scene.frame_set(1)
evaluated = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
corners = [mesh.matrix_world @ Vector(point) for point in evaluated.bound_box]
minimum = Vector(tuple(min(point[axis] for point in corners) for axis in range(3)))
maximum = Vector(tuple(max(point[axis] for point in corners) for axis in range(3)))
size = max(maximum - minimum)
center = (minimum + maximum) / 2

camera = bpy.data.objects.new("Pet camera", bpy.data.cameras.new("Pet camera"))
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.type = "ORTHO"
camera.data.ortho_scale = size * 1.5
camera.location = center + Vector((1.6, -2.5, 1.35)) * size
camera.rotation_euler = (center - camera.location).to_track_quat("-Z", "Y").to_euler()

scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = 272
scene.render.resolution_y = 272
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.display.render_aa = "8"
scene.display.shading.light = "STUDIO"
scene.display.shading.studiolight_rotate_z = math.radians(15)
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = "WORLD"
scene.view_settings.view_transform = "Standard"

for name, count in (("Idle", 8), ("Walking", 12)):
    action = bpy.data.actions[name]
    rig.animation_data.action = action
    start, end = action.frame_range
    count_range = end - start
    for index in range(count):
        scene.frame_set(round(start + index * count_range / count))
        scene.render.filepath = str(output / f"{name.lower()}-{index:02}.png")
        bpy.ops.render.render(write_still=True)
