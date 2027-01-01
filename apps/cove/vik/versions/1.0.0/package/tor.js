// A continuous fault links the temple seen from the shoulder to the sheer
// front of the mountain. All measurements use the elder's landing as datum.
import { T, Batch, group, surface, egg, finish, randomStream, sides, tau } from './wonder-art.js';
import { armor, crest } from './carapace.js';
import { diffusion } from './alpine-art.js';
import { smooth } from './valley.js';
const { abs, sin, cos, pow, PI } = Math;
const power = (x) => Math.sign(x) * pow(abs(x), 0.71);
const ice = [0x162633, 0x2d3d4a, 0x50636e, 0x657e8d, 0x879fac, 0xd1e3e6];
const moss = [0x132d2c, 0x233c3c, 0x335149, 0x536855, 0x838f62, 0xb4b87a];

// Split the cross section at the bedding planes. Small chips keep the
// outline of each layer even at grazing angles from the other shoulder.
function shale(b, seed, x, y, z, w, h, d, lean, pitch, color) {
  const profile = [
    [0.04, -1],
    [0.52, -0.9],
    [0.87, -0.6],
    [0.96, -0.5],
    [0.925, -0.44],
    [0.98, -0.39],
    [1, 0.11],
    [0.94, 0.29],
    [0.89, 0.36],
    [0.91, 0.41],
    [0.75, 0.71],
    [0.48, 0.89],
    [0.02, 1],
  ];
  surface(b, 28, profile.length - 1, color, (u, v) => {
    const a = u * tau;
    const [r, t] = profile[Math.round(v * (profile.length - 1))];
    const flake =
      0.091 * sin(a * 4 + seed) + 0.045 * sin(a * 9 + seed * 0.47) + 0.031 * sin(13 * a + 0.4 * t + seed);
    const xx = r * power(sin(a)) * (1 + flake),
      zz = r * power(cos(a)) * (1 + flake);
    return [
      x + w * (xx + lean * t),
      y + h * (t + 0.071 * sin(a * 6 + seed) * r + pitch * zz),
      z + d * (zz - 0.1 * t),
    ];
  });
}
function seam(parent, side, large) {
  const stone = large ? ice : moss,
    s = side;
  const a = group(parent, 79 * s, 22, 39);
  a.rotation.y = s * 1.37;
  const b = new Batch();
  const ridge = (points, r, c, k = 0.81) =>
    crest(
      b,
      points.map(([x, y, z]) => [s * x, y, z]),
      r,
      c,
      [0, 1, 0],
      k,
      0.14,
      13,
      19,
    );
  // A recessed opening, chamfered on either side.
  b.add(egg, 0, 0, 0, 24, 10, 6, 0x0b1624, 0, 0.15 * s);
  for (let i = 0; i < 4; i++) {
    const n = i * 3.9;
    ridge(
      [
        [-34, -4 + n, -8],
        [-18, 2.9 + n, -0.4],
        [-4, 6 + n, 3],
        [12, 9 + n, 4],
        [31 + i * 8, 13 + n, -1],
        [61 + i * 7, 28 + n, -18],
      ],
      [1, 3 + i, 3.1 + i, 4 + i, 4.1 + i, 0.13],
      stone[[1, 3, 2, 4][i]],
      1.54,
    );
  }
  ridge(
    [
      [-31, -4, -8],
      [-16, -6, 0.4],
      [-5, -6.3, 4],
      [8, -4.9, 4],
      [27, 3, -1],
      [49, 13, -10],
    ],
    [1.1, 3, 2.61, 2.96, 3.9, 0.09],
    stone[4],
  );
  for (let i = 0; i < 5; i++) {
    const n = i * 5;
    ridge(
      [
        [-31, -9 - n, -13],
        [-16, -12 - n, -1],
        [-3, -11 - n, 2],
        [14, -8 - n, 2],
        [39, -1 - n, -2],
        [64, 11 - n, -16],
      ],
      [0.4, 4.4, 4.7, 5.2, 6.8, 0.23],
      stone[[2, 3, 1, 2, 3][i]],
    );
  }
  // Broken beds taper to the corners of the orbit. The two lips meet
  // behind the outermost splinters, so the socket has depth in profile.
  for (const sign of sides) {
    ridge(
      [
        [-25, -4, 1],
        [-14, -2 + sign * 2.1, 6.55],
        [0, sign * 3.55, 7.14],
        [13, 3 + sign * 2.47, 6.66],
        [27, 6, 1],
      ],
      [2, 1, 0.72, 1.4, 2],
      stone[sign === 1 ? 1 : 4],
      1.38,
    );
    ridge(
      [
        [-26, -5, 1],
        [-12, -2.5 + sign * 5.4, 7],
        [1, sign * 7.6, 7.8],
        [17, 4 + sign * 6.4, 6.3],
        [43, 14 + sign * 6, -4],
      ],
      [1.1, 3, 4, 3.7, 0.3],
      stone[3],
      1,
    );
  }
  for (let i = 0; i < 29; i++) {
    const x = i * 1.26 - 17,
      y = 9 + x * 0.23;
    const l = 1 + abs(sin(3.93 * i)) * (i % 6 === 1 ? 6 : 3);
    crest(
      b,
      [
        [s * x, y + 2, 8],
        [s * (x - 0.41), y, 9.42],
        [s * (x - 0.58), y - l, 9.54],
      ],
      [1.01, 0.47, 0.023],
      large ? (i % 3 ? 0x91b5c9 : 0xe6fbff) : 0x849042,
      [0, 0, 1],
      0.83,
      0.18,
      7,
      5,
    );
  }
  // Raking faults and chips on the temple seen from the meadow.
  const rng = randomStream(118);
  for (let j = 0; j < 9; j++) {
    const y = 12 + 4.52 * j;
    const a = j % 3;
    ridge(
      [
        [-25, y - 7, -2],
        [-9, y - 1, 7.42],
        [8, y + 1, 9],
        [23, y + 7, 7],
        [41, y + 13, 2],
        [61, y + 33, -11],
      ],
      [1.1, 1.4 + a, 2.7 + a, 3.6 + a, 3.8, 0.04],
      stone[2 + ((j * 7) % 3)],
      1.33,
    );
    if (j % 2 === 0)
      ridge(
        [
          [-9, y + 1, 8.4],
          [8, y + 5, 10],
          [22, y + 10, 8.3],
          [48, y + 19, -0.2],
        ],
        [0.12, 0.46, 0.87, 0.12],
        stone[5],
        1.4,
      );
  }
  for (let j = 0; j < 10; j++) {
    const x = j * 4.5 - 4,
      y = -13 + 0.29 * x + 2.7 * sin(4 * j);
    const len = 15 + rng() * 21;
    ridge(
      [
        [x - 6, y + 4, 1],
        [x, y, 6.6],
        [x + 4, y - len * 0.46, 9],
        [x + 12, y - len * 0.73, 9 + 3 * sin(j * 2.7)],
        [x + 16, y - len, 9],
      ],
      [2, 3.7, 3 + rng() * 2.4, 3.1, 0.1],
      stone[2 + (j % 3)],
      0.86,
    );
  }
  armor(a, b, 0.57, large ? 0.69 : 0.05);
  const light = group(a, 0, 0, 6.03);
  const color = large ? 0x58f6ff : 0xffbf52;
  // Two sharp edges, with a seamed mineral iris deep in the middle.
  const grid = [];
  surface(b, 40, 8, color, (u, v) => {
    grid.push(u, v);
    const x = 2 * u - 1,
      f = pow(sin(u * PI), 0.86);
    return [s * x * 19, x * 3.9 + f * (v - 0.51) * (5.6 + 0.52 * sin(u * 16)), f * 1.3 - 0.85 * x * x];
  });
  const pulse = { value: 1 };
  // A cut mineral with a darker central fracture and radial inclusions.
  const crystal = new T.ShaderMaterial({
    uniforms: { pulse, cold: { value: large ? 1 : 0 } },
    side: T.DoubleSide,
    vertexShader: `varying vec2 ore;
   void main(){ore=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 ore; uniform float pulse,cold;
   void main(){
    float x=ore.x*2.-1.,y=(ore.y-.5)*2.;
    vec2 q=vec2(x*4.52,y);
    float ang=atan(q.y,q.x+.00001);
    float ray=.53+.13*cos(47.*ang+sin(9.*ang))+.14*sin(133.*ang)+.2*sin(73.*ang);
    float r=length(q)+.14*ray;
    float white=1.-smoothstep(.045,.13,abs(r-.93));
    float sun=(1.-smoothstep(.26,1.39,r))*(.45+ray);
    float core=1.-smoothstep(.16,.27,abs(q.x)+.15*abs(y));
    float band=.1+.17*(1.-abs(x))+.14*smoothstep(.2,.32,-y);
    vec3 metal=mix(vec3(1.,.31,.05),vec3(.027,.63,.84),cold);
    vec3 lit=metal*(band+white*.8+sun*2.9)+vec3(.57,.76,.85)*(.71*white+sun*.33);
    lit*=1.-.96*core;
    lit+=vec3(1.,.93,.84)*(1.-smoothstep(.04,.16,length(q-vec2(.26,.29))));
    lit*=1.-.87*smoothstep(.45,1.,abs(y));
    gl_FragColor=vec4(lit*pulse,1.);
    #include <colorspace_fragment>
   }`,
  });
  const lens = b.mesh(crystal);
  // Batch packs atlas coordinates. This shader uses the physical aperture.
  lens.geometry.setAttribute('uv', new T.Float32BufferAttribute(grid, 2));
  lens.castShadow = false;
  light.add(lens);
  const halo = diffusion(light, color, 0, 0, 2.9, 39, 21, 0.43);
  const glare = diffusion(light, color, 0, 0, 3.1, 63, 5, 0.48);
  return (t, wake) => {
    const breathe = 0.8 + 0.18 * cos(0.73 * t);
    const open = wake * (1 - 0.946 * pow(Math.max(0, cos(0.37 * t + 1.92)), 230));
    light.scale.y = 0.022 + 0.978 * open;
    light.visible = open > 0.02;
    pulse.value = 0.6 + 0.83 * breathe;
    halo.material.uniforms.density.value = open * breathe * 0.23;
    glare.material.uniforms.density.value = open * breathe * 0.28;
  };
}

export function massif(parent, large) {
  const head = group(parent);
  head.name = large ? 'Glacier crown' : 'Forest crown';
  // Preserve the smaller walker's full landing ellipse, including the low cheek spurs.
  if (!large) head.scale.set(0.228, 0.336, 0.282);
  const b = new Batch(),
    rand = randomStream(large ? 1763 : 9229);
  const palette = large ? ice : moss;
  const ridge = (points, width, tone, aspect = 0.85, axis = [0, 1, 0]) =>
    crest(b, points, width, palette[tone], axis, aspect, 0.153, 13, 18);
  shale(b, 7, 0, 28, 23, 77, 67, 86, 0, -0.28, palette[1]);
  shale(b, 14, 0, 22, 84, 70, 46, 61, 0, -0.31, palette[1]);
  // A ridge of broken pinnacles separates the silhouette from the upper glacier.
  for (let i = -4; i <= 4; i++) {
    const n = abs(i),
      x = i * 15;
    const h = 54 + rand() * 24 - 6 * n;
    shale(
      b,
      39 + i,
      x,
      61 - 4 * n,
      -3 + 14 * cos(i * 2),
      24 - n * 1.7,
      h,
      58,
      0.12 * i,
      -0.65,
      palette[2 + (n % 3)],
    );
  }
  for (const s of sides) {
    const sweep = (p, r, c, k, axis) =>
      ridge(
        p.map(([x, y, z]) => [s * x, y, z]),
        r,
        c,
        k,
        axis,
      );
    // The keystone pitches forward over the vertical cliff.
    for (let i = 0; i < 5; i++) {
      const y = i * 8;
      sweep(
        [
          [2, 13 + y, 167 - i * 6],
          [23, 21 + y, 146 - i * 5],
          [50, 29 + y, 117 - i * 4],
          [68, 32 + y, 73 - i * 4],
          [73, 38 + y, 28 - i * 3],
          [65 + i, 53 + y, -41 - i * 10],
        ],
        [8.7, 12, 13, 12, 10, 0.8],
        [2, 3, 4, 2, 3][i],
        1.44,
      );
    }
    // The side of the head is close to the player. Leave the whole
    // landing and the trailing camera volume outside the rock.
    for (let j = 0; j < 8; j++) {
      const x = 66 + rand() * 6,
        y = rand() * 9 - 3,
        z = 13 - j * 10.4;
      shale(b, 22 + j, x * s, y, z, 13, 22 + rand() * 16, 22, 0.21 * s, -0.31, palette[2 + (j % 3)]);
      for (let k = 0; k < 3; k++) {
        const v = j * 1.4 + k;
        sweep(
          [
            [58, 8 + 7 * k, z + 18],
            [74, 13 + 8 * k, z + 4],
            [80, 23 + 9 * k, z - 9],
            [83, 37 + 9 * k, z - 32],
            [78, 49 + 10 * k + 7 * sin(v), z - 56],
          ],
          [1, 5, 5 + 3 * rand(), 5.9, 0.031],
          2 + ((k + j) % 3),
          0.87,
        );
      }
    }
    for (let j = 0; j < 7; j++) {
      const y = j * 8;
      sweep(
        [
          [68, 17 - y, 48],
          [74, 11 - y, 81],
          [72, 4 - y, 123],
          [58, -5 - y, 153],
          [42, -19 - y, 181],
          [39, -31 - y, 186],
        ],
        [1.9, 8, 9.5, 10, 6.4, 0.12],
        j === 0 ? 0 : 2 + (j % 2),
        1.43,
      );
    }
    for (let j = 0; j < 5; j++) {
      const w = j * 14;
      sweep(
        [
          [36 + w * 0.59, 4, 129 - w * 0.67],
          [28 + w * 0.79, -21, 161 - w * 0.48],
          [22 + w * 0.88, -41, 173 - w * 0.5],
          [17 + w, -83 + rand() * 12, 181 - w * 0.47],
          [13 + w, -115 + rand() * 21, 174 - w * 0.39],
        ],
        [8, 12, 14, 10, 0.27],
        2 + (j % 3),
        1.14,
        [1, 0, 0],
      );
    }
    for (let j = 0; j < 4; j++) {
      const k = j * 5;
      sweep(
        [
          [6, 21 + k, 156 - k],
          [28, 29 + k, 143 - k],
          [47, 35 + k, 121 - k],
          [63, 40 + k, 86 - k],
          [67, 36 + k, 57 - k],
        ],
        [0.14, 3.9, 4.1, 3, 0.01],
        j === 1 ? 5 : 2 + (j % 2),
      );
    }
  }
  ridge(
    [
      [0, 83, 59],
      [0, 63, 117],
      [0, 42, 146],
      [0, 15, 158],
      [0, -17, 184],
      [0, -36, 192],
    ],
    [1, 22, 24, 20, 16, 0.2],
    3,
    0.92,
    [1, 0, 0],
  );
  // Broad overlapping cheek planes replace separate, parallel columns.
  for (const s of sides) {
    const blade = (points, r, t, k) =>
      ridge(
        points.map(([x, y, z]) => [x * s, y, z]),
        r,
        t,
        k,
      );
    for (let j = 0; j < 5; j++) {
      const v = j * 13;
      blade(
        [
          [105, -v, 100],
          [89, -18 - v, 139],
          [70, -19 - v * 0.73, 173],
          [58 - v * 0.45, -38 - v * 0.95, 187],
          [45 - v * 0.53, -73 - v * 0.79, 188],
        ],
        [2, 12, 13 + rand() * 3, 14 + rand() * 3, 0.43],
        2 + ((j + 1) % 3),
        1.12,
      );
    }
    // Split, wind-bent crest. Both fins rise behind the cut brow.
    for (let j = 0; j < 4; j++) {
      const k = j * 15;
      blade(
        [
          [52, -26 - k * 0.52, 115],
          [86, 8 - k * 0.45, 126],
          [102, 40 - k * 0.8, 113],
          [112, 91 - k, 114],
          [126 + k * 0.17, 138 - k * 1.7, 82],
        ],
        [9, 24, 18, 12, 0.11],
        2 + ((j + 1) % 3),
        1.54,
      );
      blade(
        [
          [71, 23 - k * 0.52, 124],
          [100, 49 - k * 0.78, 128],
          [109, 90 - k, 122],
          [126 + k * 0.17, 138 - k * 1.7, 82],
        ],
        [3, 6, 4, 0.1],
        5,
        1.1,
      );
    }
    blade(
      [
        [1, -6, 179],
        [21, 3, 184],
        [39, 12, 179],
        [61, 22, 165],
        [94, 40, 140],
        [118, 61, 95],
      ],
      [9, 14, 15, 14, 9, 0.2],
      3,
      1.3,
    );
    blade(
      [
        [1, 10, 167],
        [21, 16, 172],
        [52, 33, 161],
        [83, 51, 129],
        [103, 82, 56],
      ],
      [9, 14, 12, 12, 0.2],
      4,
      1.37,
    );
    blade(
      [
        [7, -18, 180],
        [31, -15, 181],
        [59, -8, 176],
        [77, 7, 161],
        [98, 29, 113],
      ],
      [2, 13, 17, 13, 0.09],
      0,
      1.01,
    );
    blade(
      [
        [9, -28, 184],
        [26, -33, 190],
        [48, -29, 187],
        [69, -14, 173],
        [108, 3, 116],
      ],
      [1, 8, 11, 10, 0.15],
      3,
      1.03,
    );
    for (let i = 0; i < 8; i++) {
      const k = rand() * 5 + 2;
      blade(
        [
          [9 + i * 8, -28, 185 - 1.9 * i],
          [8 + i * 8, -40, 190 - i * 1.4],
          [6 + i * 8, -41 - k * 4, 193 - 1.5 * i],
        ],
        [k, k * 0.65, 0.09],
        (i % 3) + 2,
        0.82,
      );
    }
  }
  ridge(
    [
      [0, 56, 121],
      [0, -11, 184],
      [0, -49, 190],
      [0, -102, 198],
      [0, -153, 172],
    ],
    [7, 17, 29, 18, 0.21],
    2,
    0.8,
    [1, 0, 0],
  );
  for (let i = -2; i <= 2; i++) {
    const x = i * 13.8;
    ridge(
      [
        [x, -40, 181],
        [x, -61 + abs(i) * 10, 197],
        [x * 0.94, -93 + rand() * 29, 204],
        [x * 0.56, -156 + abs(i) * 18 + rand() * 33, 186],
      ],
      [5, 13, 11, 0.16],
      2 + (abs(i) % 3),
      0.97,
      [1, 0, 0],
    );
  }
  // Stream-cut buttresses slope away from the landing. The same ribs
  // tie the massive upper jaw into the wall under the player's feet.
  for (const s of sides) {
    for (let i = 0; i < 15; i++) {
      const k = rand() * 11,
        z = i * 6 - 17;
      shale(
        b,
        i * 4 + 1,
        s * (77 + sin(0.61 * i) * 4),
        -12 - k,
        z,
        11,
        21 + k,
        14,
        -s * 0.59,
        -0.21,
        palette[1 + (i % 4)],
      );
      if (i % 2) shale(b, i + 6, s * 83, -16, z, 9, 22, 15, -s * 0.63, -0.47, palette[2 + (i % 3)]);
    }
    for (let i = 0; i < 10; i++) {
      const z = 79 + i * 7,
        h = rand() * 13;
      shale(
        b,
        i + 1,
        s * (102 + sin(2.11 * i) * 10),
        -21 + h,
        z,
        21,
        18 + h,
        18,
        -0.79 * s,
        -0.51,
        palette[2 + (i % 3)],
      );
    }
  }
  const face = armor(head, b, 0.178, large ? 0.87 : 0.032);
  // Keep enough contrast on the face when it towers above the valley floor.
  const shader = face.material.onBeforeCompile;
  face.material.customProgramCacheKey = () => 'vik:mountain-face';
  face.material.onBeforeCompile = (s) => {
    shader(s);
    s.vertexShader = s.vertexShader.replace(
      '#include <fog_vertex>',
      '#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth*=.62;\n#endif',
    );
  };
  // The same fault is visible lower down from the floor of the pass.
  for (const s of sides) {
    const line = (path, r) =>
      crest(
        b,
        path.map(([x, y, z]) => [s * x, y, z]),
        r,
        large ? 0x8df9ff : 0xffd99a,
        [0, 1, 0],
        0.92,
        0.13,
        9,
        18,
      );
    line(
      [
        [11, -15, 201],
        [23, -12, 199],
        [43, -7, 193],
        [68, 3, 180],
        [82, 13, 157],
      ],
      [0.1, 2.9, 4, 2, 0.09],
    );
    line(
      [
        [43, -7, 193],
        [45, -14, 194],
        [44, -25, 193],
        [48, -40, 192],
      ],
      [1.4, 0.61, 0.77, 0.03],
    );
    line(
      [
        [63, 2, 183],
        [71, -5, 176],
        [81, -9, 159],
      ],
      [1, 0.68, 0.03],
    );
    diffusion(head, large ? 0x25ecff : 0xffba36, 41 * s, -9, 193, 83, 41, 0.42);
  }
  finish(head, b, null, { emissive: large ? 0x47cfea : 0xff822f });
  const eyes = sides.map((s) => seam(head, s, large));
  return (t, rise = 1) => {
    const fade = smooth(0.08, 0.94, rise);
    head.visible = fade > 0.006;
    head.position.y = -151 * (1 - fade) + 0.83 * sin(0.73 * t);
    head.position.z = large ? -80 * (1 - fade) : -4;
    head.rotation.y = 0.019 * sin(t * 0.26);
    head.rotation.x = 0.011 * cos(0.73 * t) + 0.29 * (1 - fade);
    for (const animate of eyes) animate(t, smooth(0.37, 0.99, fade));
  };
}
