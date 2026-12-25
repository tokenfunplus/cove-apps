"""Miniature stages. Keep the central acting lane clear of foreground props."""
import math
import os
from pathlib import Path
import random
import sys
from math import sin, cos, pi

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kiln import aim, b, ball, clay, cream, empty, lamp, s, setup, stitch, yellow

kind = sys.argv[-1]
if kind not in ("fox", "bunny", "cat", "bear", "penguin"):
    raise ValueError("Choose a known Flick puppet as the final argument.")
Path("prints").mkdir(exist_ok = True)
garden = kind == "bunny"
home = kind == "bear"


def block(col, pos, dimensions, edge = 0.025, rot = (0, 0, 0), p = None):
    b.ops.mesh.primitive_cube_add()
    block = b.context.object
    for point in block.data.vertices:
        for i in range(3): point.co[i] *= dimensions[i]*0.5
    block.data.materials.append(clay(col))
    mod = block.modifiers.new('Rounded bevel', 'BEVEL')
    mod.width = edge
    mod.segments = 4
    return setup(block, pos, rot, p)


def lit(col, energy, rgb):
    node = clay(col).node_tree.nodes['Principled BSDF']
    node.inputs['Emission Color'].default_value = (*rgb, 1)
    node.inputs['Emission Strength'].default_value = energy


def point(pos, power, size, color):
    b.ops.object.light_add(type = "POINT", location = pos)
    l = b.context.object
    l.data.energy = power
    l.data.shadow_soft_size = size
    l.data.color = color


def stem(x, y, z, h, petals, c, rad):
    pivot = empty(None, (x, y, z+h), (-16, random.uniform(-28, 28), 0))
    ball('487440', (x, y, z+h*0.472), (0.022, 0.023, h*0.545))
    ball('6C9D48', (x-0.092, y, z+h*0.519), (0.07, 0.039, 0.16), (0, -48, 0))
    for i in range(petals):
        a = 2*pi*i/petals
        ball(c, (sin(a)*rad*0.72, 0, cos(a)*rad*0.72), (rad*0.39, rad*0.29, rad*0.62), (0, i*360/petals, 0), pivot)
    ball(yellow, (0, -0.049, 0), (rad*0.51, rad*0.31, rad*0.51), p = pivot)


def pine(x, y, z, h, snow = False):
    ball('874728', (x, y, z+h*0.3), (0.105, 0.104, h*0.355))
    for i, c in enumerate(['165657', '246A61', '328568']):
        r = h*(0.205-i*0.026)
        ball(c, (x, y, z+h*(0.4+i*0.2)), (r, r, h*0.27), (0, 5, 0), taper = 0.63)
        if snow: ball('F5FCFF', (x, y, z+h*(0.475+i*0.2)), (r*0.9, r*0.9, h*0.209), (0, 5, 0), taper = 0.53)


def cloud(x, y, z, w):
    for i, (u, v, r) in enumerate([(-0.6, 0, 0.33), (-0.12, 0.23, 0.49), (0.42, 0.07, 0.38), (0.85, -0.02, 0.23), (0, -0.08, 0.6)]):
        ball('FFEDD3', (x+u*w, y+i*0.025, z+v*w), (r*w, 0.34, r*w*0.83))


def pot(x, y, z, col, scale = 1):
    base = empty(None, (x, y, z))
    base.scale = (scale,)*3
    ball(col, (0, 0, 0.24), (0.314, 0.31, 0.342), p = base, taper = -0.14)
    for i in range(3):
        ball(cream if i == 1 else col, (0, 0, 0.444+i*0.028), (0.357, 0.349, 0.033), p = base)
    ball('62331D', (0, 0, 0.522), (0.321, 0.318, 0.032), p = base)
    for i in range(13):
        root = empty(base, (0, 0, 0.492), (0, random.uniform(9, 65), i*137))
        ball(random.choice(['368E78', '628644', '296251', '749B74']), (0, 0, 0.266), (0.111, 0.062, 0.436), p = root, taper = 0.26)


def books(x, y, z, n):
    for i in range(n):
        book = empty(None, (x, y, z+0.094+i*0.19), (0, 0, random.uniform(-9, 9)))
        col = random.choice(['CC4B29', '116976', 'EC9239', '637952'])
        block(cream, (0, 0, 0), (0.97, 0.6, 0.17), 0.035, p = book)
        for d in [-1, 1]: block(col, (0, 0, 0.079*d), (1.07, 0.68, 0.036), 0.015, p = book)
        block(col, (0, -0.32, 0), (1.07, 0.08, 0.171), 0.027, p = book)
        for dx in [-0.41, -0.35, 0.35, 0.41]: block(yellow, (dx, -0.36, 0), (0.017, 0.015, 0.158), 0.004, p = book)


def skies():
    ball('7FCAC9' if garden else '62B8C8', (0, 7, 3), (17, 0.35, 11))
    for x, z, w in [(-3.7, 3.9, 1.05), (2.6, 4.2, 0.7), (0.6, 3.36, 0.42), (4.8, 2.9, 0.4)]:
        cloud(x, 5.6, z, w)
    for x, y, z, col in [(-4.85, 5, -0.9, '429D9B'), (-1.9, 4.7, -1.28, '4699A1'), (4, 5, -0.85, '529F92'), (1.7, 4, -1.45, '5DB092'), (-3.3, 3, -1.6, '3D8977'), (5.1, 3, -1.5, '81A85E')]:
        ball(col, (x, y, z), (2.9, 1.1, 3.4))


def park():
    skies()
    ball('9FB652' if garden else '85A53F', (0, 0, -2.3), (10, 6, 2.33))
    if garden:
        for i in range(26):
            x = 0.387*i-4.84
            z = 0.476+0.133*cos(x*3)
            block('F7DDC8', (x, 1.74, z-0.163), (0.327, 0.14, 2*z+0.081), 0.065)
            for h in [0.26, 0.63]: ball('BB9666', (x, 1.631, h), (0.031, 0.017, 0.031))
        for z in [0.165, 0.597]: block('E8BF92', (0, 1.689, z), (10, 0.12, 0.147))
        for x, y, h in [(-3.071, 2.654, 2.644), (3.4, 2.51, 2.777)]:
            ball('7B4B1B', (x, y, h*0.39), (0.145, 0.135, h*0.55))
            for j in range(28):
                a = j*pi*0.373
                r = 0.79*sin(j*2.718)
                u = x+r*sin(a)
                v = y+random.uniform(-0.52, 0.52)
                w = h+r*cos(a)
                ball(random.choice(['E1768F', 'F99892', 'FF9BB4', 'FFCDC5']), (u, v, w), (0.476, 0.423, 0.511))
            for j in range(17):
                a = j*pi*0.371
                r = 0.857*sin(j*2.718)
                # Stitch florets directly onto the forward-facing felt canopy.
                bloom = empty(None, (x+r*sin(a), y-1.148, h+r*cos(a)), (-18, random.uniform(-30, 30), 0))
                for petal in range(5):
                    phi = petal*pi*2/5
                    ball('FFEFE9', (0.08*sin(phi), 0, 0.08*cos(phi)), (0.053, 0.033, 0.071), (0, petal*72, 0), bloom)
                ball('F9BA36', (0, -0.03, 0), (0.061, 0.03, 0.061), p = bloom)
                ball('9CBA62', (-0.09, 0.027, -0.04), (0.061, 0.03, 0.125), (0, -59, 0), bloom)

        for d in [-1, 1]:
            for i in range(20):
                x = d*random.uniform(1.662, 4.16)
                y = random.uniform(-0.49, 1.42)
                h = random.uniform(0.21, 0.87)
                stem(x, y, 0, h, 5, random.choice(['FFECDA', 'B581D6', 'EB5182', 'F78A4A']), 0.178)
        for x in [-3.1, 2.972]:
            ball("477947", (x, -0.995, -0.09), (0.821, 0.41, 0.38))
            for dx in [-0.38, -0.14, 0.19, 0.44]:
                stem(x+dx, -0.945, 0.157, random.uniform(0.282, 0.704), 6, cream, 0.18)
    else:
        for x, y, z, h in [(-3, 2, 0.05, 2.45), (-4, 1, -0.15, 3.43), (-2.45, 3, 0.1, 1.56), (3.6, 1.7, 0, 2.8), (2.91, 2.9, 0.05, 1.65), (4.2, 3, 0, 2.2)]:
            pine(x, y, z, h)
        for x, y, h in [(-3.11, 0.152, 0.631), (-2.768, 0.041, 0.421), (3.02, 0.09, 0.392)]:
            ball('EEE1B5', (x, y, h*0.39), (h*0.215, h*0.215, h*0.48))
            ball('DC3621', (x, y, h*0.879), (h*0.544, h*0.544, h*0.398), taper = 0.342)
            for i in range(6):
                ball("FFF0D3", (x+h*0.416*sin(i), y-h*0.416*cos(i), h*(0.952+0.079*sin(i*5))), (h*0.093,)*3)
        for i, (x, y, h) in enumerate([(-2.3, -0.62, 0.8), (-2.66, -0.4, 0.55), (-1.9, -1.3, 0.38), (1.46, -0.22, 0.46), (2.25, -1.3, 0.92), (2.63, -0.81, 0.58), (3.1, -1.7, 1.24), (-3.3, -1.3, 1.1), (-0.9, -1.65, 0.22)]):
            z = 0.03-0.012*x*x-0.035*y*y
            stem(x, y, z, h, 7, cream if i%3 != 1 else 'FF9023', 0.125 if i%2 else 0.16)
    for i in range(52):
        x = random.uniform(-4.3, 4.3)
        y = random.uniform(-2, 2.3)
        if abs(x) < 1.65: continue
        z = 0.03-0.012*x*x-0.035*y*y
        h = random.uniform(0.06, 0.32)
        for r in [-32, 0, 28]:
            ball(random.choice(['708938', '41663B', 'A5BE52']), (x+y*0.02, y, z+h*0.5), (0.055, 0.037, h*0.77), (11, r, 0))
    for i in range(18):
        x = random.choice([-1, 1])*random.uniform(1.98, 3.54)
        ball(random.choice(['275740', '4B813D', '95AE49']), (x, -2.718, -0.021), (0.33, 0.14, 0.71), (0, random.uniform(-60, 60), 0))


def floe():
    lit('FFAC7E', 0.71, (1, 0.321, 0.181))
    lit('FFE3A8', 2.1, (1, 0.651, 0.214))
    ball('FFAC7E', (0, 11, 3), (19, 0.331, 11))
    ball('FFE3A8', (-2.28, 7.014, 3.582), (0.804, 0.254, 0.804))
    for x, z, w in [(-4.794, 3.432, 1.15), (2.6, 3.172, 0.95), (-0.781, 2.997, 0.592), (5.191, 3.561, 0.754)]:
        cloud(x, 7.933, z, w)
    lake = clay('337990').node_tree.nodes['Principled BSDF']
    lake.inputs['Roughness'].default_value = 0.321
    block('337990', (0, 3.51, -0.597), (24, 14, 0.632))
    for i in range(21):
        x = i*0.672-6.716
        h = random.uniform(1.038, 2.344)-0.532*cos(x*0.617)
        col = random.choice(['506A95', '3D6085', '6598AF'])
        ball(col, (x, 6.17, h*0.379), (1.176, 0.933, h*0.601), taper = 0.633)
        ball('EAF5FF', (x, 6.171, h*0.835), (0.612, 0.584, h*0.156), taper = 0.54)
    for i in range(15):
        x = random.choice([-1, 1])*random.uniform(1.61, 5.472)
        y = random.uniform(1.392, 4.643)
        r = random.uniform(0.416, 1.191)
        z = random.uniform(-0.778, -0.236)
        ball("90CEE1", (x, y, z), (r, 0.877*r, 0.771*r))
        ball("F1FAFF", (x, y, z+0.24*r), (r, 0.877*r, 0.651*r))
    for x, y, z, h in [(-3.414, 3.012, 0.124, 2.369), (-4.264, 2.556, 0.171, 1.8), (3.836, 2.471, 0, 1.959), (3.241, 2.776, 0.042, 1.181)]:
        ball('8CBACD', (x, y, -0.332), (0.981, 0.974, 0.598))
        ball('EAF5FF', (x, y, -0.271), (0.942, 0.957, 0.611))
        pine(x, y, z, h, True)
    for i in range(31):
        x = random.uniform(-4.33, 4.33)
        y = random.uniform(0.572, 4.218)
        ball('AADBBC', (x, y, -0.273), (0.23, 0.023, 0.006))
    for x, z in [(-1.34, 3.29), (-0.944, 3.388), (-1.812, 3.201)]:
        stitch("50698A", [(x+i*0.018, 4, z+0.077*sin(abs(i)*0.233)) for i in range(-9, 10)], 0.013, None)
    ball('75CED6', (0, 0, -0.901), (3.771, 2.612, 0.823))
    ball('DFF5FD', (0, 0, -0.646), (3.589, 2.492, 0.671))
    for i in range(14):
        x = random.choice([-1, 1])*random.uniform(2.22, 3.662)
        y = random.uniform(-1.18, -0.055)
        height = random.uniform(0.106, 0.573)
        for t in [-42, 0, 24]:
            block(random.choice(['A8DEE7', 'E5F8FD', '64BECF']), (x, y, -0.191), (0.103, 0.08, height*1.62), 0.031, (0, t, 0))
        ball('EDF9FF', (x, y, -0.271), (0.31, 0.26, 0.154))
    for i in range(19):
        x = random.uniform(-3.332, 3.332)
        h = random.uniform(0.71, 3.796)
        r = random.uniform(0.013, 0.042)
        ball('FAFAFF', (x, 2.16, h), (r,)*3)


def indoors():
    # Individual pine floorboards and a braided rug.
    for i in range(14):
        block(random.choice(['B3653F', 'B46748', 'BE7348', 'CC8457']) if home else random.choice(['E4965B', 'E3A16F', 'EAAC74']),
              (0, i*0.482-3.237, -0.127), (12, 0.479, 0.24), 0.016)
    ball("19484C" if home else "36667C", (0, 0.213, -0.018), (2.551, 1.681, 0.051))
    for i, r in enumerate([2.343, 2.411, 2.481]):
        stitch("C88A48" if i != 1 else "F9D89C", [(r*cos(j*pi*0.0125), 0.213+r*0.657*sin(j*pi*0.0125), 0.011) for j in range(161)], 0.018, None)
    for i in range(95):
        angle = i*0.066178
        v, u = cos(angle), sin(angle)
        stitch('E5B77B', [(v*2.495, 0.213+1.654*u, 0.009), (v*2.601, 0.213+1.733*u, -0.002)], 0.025, None)
    if home:
        for i in range(12):
            block(['81343A', '873E32', '8D4439'][i%3], (-1.667, 2.706, i*0.461-0.051), (6.312, 0.54, 0.465), 0.055)
            block(['81343A', '873E32', '8D4439'][i%3], (4.111, 2.706, i*0.461-0.051), (1.152, 0.54, 0.465), 0.055)
        block("8C4D35", (2.414, 2.666, 0.711), (3.774, 0.638, 1.422))
        for x in [1.389, 2.519, 3.627]: block('58322F', (x, 2.312, 2.672), (0.124, 0.294, 3.46), 0.023)
        for z in [1.35, 2.646, 3.946]: block('C57A51', (2.509, 2.258, z), (2.547, 0.333, 0.184), 0.043)
        lit('22385D', 0.372, (0.033, 0.111, 0.403))
        block('22385D', (2.6, 5.006, 2.682), (6.33, 0.144, 5.38))
        lit('FAECBA', 2, (0.85, 0.92, 1))
        ball('FAECBA', (3.313, 4.822, 3.453), (0.313, 0.094, 0.313))
        for i in range(34):
            ball('FAECBA', (random.uniform(1.361, 4.653), 4.621, random.uniform(1.301, 4.182)), (0.018,)*3)
        for j in range(2): pine(1.755+0.691*j, 3.691, 0.713, 0.996+0.654*j, True)
        # A slim wainscot rail and three embroidered stockings above the fire.
        block('944334', (2.503, 2.132, 1.32), (2.61, 0.355, 0.137))
        for j in range(3):
            x = -3.062+j*0.607
            shade = ['19574D', 'D7392C', '418579'][j]
            block(shade, (x, 0.883, 1.783), (0.149, 0.108, 0.376), 0.064)
            ball(shade, (x-0.063, 0.877, 1.633), (0.131, 0.072, 0.093))
            block(cream, (x, 0.871, 1.941), (0.197, 0.128, 0.103), 0.036)
            ball('FFBF3B', (x, 0.815, 1.794), (0.031, 0.015, 0.031))
        books(2.792, 0.869, 0.021, 4)
        pot(2.935, 0.86, 0.812, 'E17735', 0.768)
        # Tiled fireplace, glowing embers and hearth.
        steel = '392327'
        block('752C26', (-2.551, 2.109, 2.133), (2.044, 0.76, 4.561), 0.044)
        block(steel, (-2.497, 1.617, 1.004), (2.271, 0.379, 1.99))
        for i in range(9):
            for d in [-1, 1]:
                block(random.choice(['B34826', 'AC412A', 'C85B38']), (-2.513+1.19*d, 1.37, 0.111+0.214*i), (0.421+0.051*(i%2), 0.701, 0.216), 0.032)
        block('50262C', (-2.513, 1.433, 2.09), (3.291, 1.13, 0.226), 0.052)
        block('CA7643', (-2.513, 1.433, 2.171), (3.43, 1.21, 0.112), 0.04)
        block('684037', (-2.513, 1.191, 0.132), (3.13, 1.691, 0.257), 0.052)
        lit('FF8325', 3.1, (1, 0.193, 0.006))
        lit('FFCF48', 5.3, (1, 0.553, 0.037))
        for i in range(12):
            x = -2.497+random.uniform(-0.63, 0.611)
            h = random.uniform(0.31, 0.622)
            ball('FF8325', (x, 1.121, h+0.105), (0.203, 0.194, h), taper = 0.531)
            ball('FFCF48', (x, 0.976, h*0.804), (0.151, 0.14, h*0.682), taper = 0.532)
        for i in range(3):
            block('52342F', (-2.531, 0.771, 0.34+0.149*i), (1.376, 0.254, 0.177), 0.064, (0, (-1)**i*9, 0))
        lit('FECC66', 1.2, (1, 0.523, 0.179))
        for x in [-3.36, -3.174, -1.361]:
            block("F7D8A3", (x, 1.255, 2.448), (0.132, 0.132, 0.452), 0.041)
            ball("FECC66", (x, 1.254, 2.739), (0.041, 0.041, 0.097), taper = 0.421)
        pot(-2.301, 1.213, 2.228, '174E57', 0.89)
        point((-2.423, 0.451, 1.056), 207, 0.639, (1, 0.212, 0.017))
        point((2.883, 1.492, 2.718), 123, 1.13, (0.277, 0.585, 1))
    else:
        lit('FFCBAF', 0.864, (1, 0.648, 0.476))
        block("FFCBAF", (0, 8.441, 3), (23, 0.27, 14))
        for i in range(27):
            x = random.uniform(-6.859, 6.859)
            y = random.uniform(4, 6.844)
            h = random.uniform(1.953, 3.163)
            block(random.choice(['C07666', 'BB7660', '8EA3B1', '6F899B', 'BD885E']), (x, y, h/2), (0.752, 0.486, h))
            for j in range(4):
                block('FFEBD8', (x+0.188*(j%2)-0.094, y-0.26, h-0.211-0.321*(j//2)), (0.106, 0.025, 0.168))
        ball("FFF1C7", (-1.461, 6.433, 3.599), (0.474, 0.094, 0.474))
        for x in [-3.818, 1.93, 4.031, -0.955]: cloud(x, 6.061, 3.544, 0.669)
        for i in range(21):
            block(["5E97A0", "579299"][i%2], (i*0.48-4.81, 2.21, 0.671), (0.491, 0.429, 1.496), 0.021)
        for x in [-3.36, -1.571, 0, 1.571, 3.36]: block('94533C', (x, 2.152, 2.97), (0.117, 0.253, 3.09), 0.032)
        for z in [1.423, 2.938, 4.106]: block("C37444", (0, 2.118, z), (7.97, 0.341, 0.136), 0.016)
        block("C67444", (0, 1.834, 1.466), (9.54, 0.946, 0.156), 0.043)
        for d in [-1, 1]:
            for j in range(9):
                x = (j*0.187+2.81)*d
                block(['EDA14C', 'F7C783', 'FFEBBA'][j%3], (x, 1.811-0.14*cos(2.51*j), 3.255), (0.226, 0.284, 3.246-0.138*sin(j*2)), 0.071)
            pot(2.421*d, 1.867, 1.546, "257C76" if d < 0 else "CE5B44", 0.763 if d > 0 else 0.937)
        books(-2.771, 0.843, 0.022, 6)
        books(-2.477, 0.348, 0.022, 2)
        pot(-2.741, 0.854, 1.199, 'D2A353', 0.897)
        pot(3.132, 0.652, 0.055, "EF8154", 1.642)
        for i in range(9):
            stem(3.155+random.uniform(-0.387, 0.3), 0.641, 1.146, random.uniform(0.531, 1.027), 7, cream, 0.152)
        for d in [-1, 1]:
            ball('DD4B4C' if d < 0 else 'F1AF68', (d*2.662, -0.122, 0.261), (0.249, 0.28, 0.26))
            for axis in [-1, 1]:
                for j in range(-4, 5):
                    a = 0.031*j
                    r = math.sqrt(0.259**2-a*a)
                    stitch('ED6057' if d < 0 else 'FFC795', [(d*2.662+a*axis*0.669+r*0.745*sin(u), -0.122+r*cos(u), 0.268+a*0.745-axis*0.669*r*sin(u)) for u in [i*0.111 for i in range(-29, 30)]], 0.019, None)

            stitch(cream, [(2.663*d+u*0.83, -0.26+0.37*sin(u*7), 0.037) for u in [i*0.033 for i in range(36)]], 0.022, None)

b.ops.object.camera_add(location = (0, -11, 2.62))
cam = b.context.object
s.camera = cam
cam.data.lens = 53
aim(cam, (0, 0, 1.64))
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 10.82
cam.data.dof.aperture_fstop = 0.84
lamp((-4, -4, 8), (0, 0, 1.3), 409 if home else 914, 4.7, (1, 0.78, 0.51))
lamp((3, 2, 6), (0, 0, 1.8), 331 if home else 1090, 3.5, (1, 0.87, 0.62))
lamp((4, -6, 3), (0, 0, 2), 182 if home else 339, 4, (0.78, 0.92, 1))
if kind in ("fox", "bunny"): park()
elif kind == "penguin": floe()
else: indoors()
s.render.filepath = os.path.abspath("prints/"+kind+"-set.png")
b.ops.render.render(write_still = True)
