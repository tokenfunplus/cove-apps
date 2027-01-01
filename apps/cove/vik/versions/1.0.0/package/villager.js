import { performanceFor, stature, eyeHeight } from './acting.js';
import { hairStyle } from './villager-hair.js';
import { outfit } from './villager-clothes.js';
import { createVillagerTools } from './villager-tools.js';
import * as T from './three.js';
import { tailor } from './traveler.js';
import { addInk, face, iris, metal } from './traveler-paint.js';

const { sin, cos, PI, abs, max, min } = Math,
  tau = 2 * PI;
const sides = [-1, 1],
  clamp = (x) => max(0, min(1, x)),
  mix = (a, b, f) => a + (b - a) * f;
const brass = 0xf4b346,
  ink = 0x30202b;
const styles = [
  // Skin, hair, light, iris, wool, facing, linen, trousers
  [0xffc39a, 0xa33422, 0xf18b46, 0x227768, 0x175263, 0xdc4932, 0xffedd2, 0x204156],
  [0xe7a677, 0x94552e, 0xefb263, 0x4f8048, 0x73342c, 0xe3a446, 0xe6c895, 0x394059],
  [0xcf855a, 0xa79ea1, 0xf7eedf, 0x317892, 0x255364, 0xd8933f, 0xb1b9be, 0x263544],
  [0xf1b187, 0x422032, 0x994757, 0x946524, 0x594575, 0xe68365, 0xffeed2, 0x5b335b],
  [0xdd986a, 0x633729, 0xd29761, 0x526536, 0x255042, 0xc64b2e, 0xd39d63, 0x353038],
  [0xffc395, 0xc68b47, 0xffdc89, 0x41768f, 0x90412b, 0xe79839, 0xffdfac, 0x5c4337],
  [0xd99367, 0x2d2230, 0x665062, 0x479187, 0x243e6a, 0xe5452e, 0xe9c490, 0x273244],
];
function portrait(k, head, c) {
  const { bone, select, paint, sheet, cord, oval, loft } = k;
  const { skin, hair, id, woman, old, eye } = c;
  const width = id === 4 ? 1.071 : id === 5 ? 1.076 : id === 2 ? 1.037 : id === 3 ? 0.902 : 1;
  const jaw = old ? 1.138 : id === 5 ? 1.121 : id === 3 ? 0.961 : woman ? 0.985 : 1.064;
  // Cross sections run from the tip of the chin to the crown. They are
  // packed around the bridge, cheeks and lips, where the profile turns.
  const profile = [
    [0.001, 0.006, 0.018, -0.082],
    [0.003, 0.016, 0.03, -0.075],
    [0.006, 0.023, 0.042, -0.067],
    [0.011, 0.032, 0.051, -0.06],
    [0.017, 0.041, 0.062, -0.051],
    [0.025, 0.053, 0.074, -0.041],
    [0.034, 0.065, 0.084, -0.032],
    [0.042, 0.075, 0.092, -0.025],
    [0.049, 0.082, 0.097, -0.021],
    [0.057, 0.089, 0.102, -0.017],
    [0.066, 0.096, 0.107, -0.013],
    [0.072, 0.099, 0.11, -0.011],
    [0.076, 0.101, 0.112, -0.01],
    [0.081, 0.103, 0.114, -0.009],
    [0.085, 0.104, 0.115, -0.008],
    [0.091, 0.105, 0.115, -0.007],
    [0.101, 0.106, 0.114, -0.006],
    [0.112, 0.107, 0.114, -0.005],
    [0.123, 0.109, 0.114, -0.005],
    [0.133, 0.111, 0.115, -0.005],
    [0.144, 0.113, 0.116, -0.005],
    [0.157, 0.114, 0.117, -0.005],
    [0.172, 0.115, 0.118, -0.004],
    [0.19, 0.116, 0.118, -0.002],
    [0.212, 0.113, 0.114, 0],
    [0.232, 0.105, 0.107, 0],
    [0.252, 0.087, 0.085, 0],
    [0.27, 0.059, 0.052, 0],
    [0.28, 0.021, 0.021, 0],
  ];
  for (const row of profile) row[1] *= width * mix(jaw, 1, clamp((row[0] - 0.026) / 0.062));
  const g = (x) => Math.exp(-x * x);
  const nose = old ? 0.018 : id === 5 ? 0.0174 : woman ? 0.0129 : 0.014;
  const contour = (x, y) => {
    const tip = nose * g(x / (id === 5 ? 0.0098 : 0.0075)) * g((y - (id === 5 ? 0.079 : 0.082)) / 0.0073);
    const bridge = 0.0056 * g(x / 0.0051) * g((y - 0.094) / 0.019);
    const cheek = (id === 5 ? 0.0054 : 0.0035) * g((abs(x) - 0.055) / 0.039) * g((y - 0.083) / 0.018);
    const pout = 0.0031 * g(x / 0.018) * g((y - 0.049) / 0.009);
    return tip + bridge + cheek + pout;
  };
  const curve = (x, y) => {
    let i = 0;
    while (profile[i + 1][0] < y) i++;
    const a = profile[i],
      b = profile[i + 1],
      f = clamp((y - a[0]) / (b[0] - a[0])),
      w = mix(a[1], b[1], f);
    return mix(a[3], b[3], f) - mix(a[2], b[2], f) * clamp(1 - (abs(x) / w) ** 2.38) ** 0.42 - contour(x, y);
  };
  const jawBone = bone(head, 0, 0.102);
  paint(face, 0.41);
  // Nonlinear sampling preserves a rounded silhouette in profile while
  // leaving extra loops along the nose. Use the same surface for makeup.
  sheet(
    68,
    profile.length - 1,
    (u, v, j, i) => {
      const [y, w, d, offset] = profile[i],
        t = u * 2 - 1,
        a = PI * (0.43 * t + 0.57 * t * abs(t));
      const x = sin(a) * w,
        z = cos(a) > 0 ? curve(x, y) : offset - d * cos(a);
      const shade =
        0.98 -
        0.201 * g((y - 0.004) / 0.019) -
        0.136 * g((y - 0.186) / 0.034) -
        0.164 * g(x / 0.011) * g((y - 0.075) / 0.004) +
        0.092 * g(x / 0.008) * g((y - 0.084) / 0.004);
      const fixed = clamp((y - 0.007) / 0.041);
      return [x, y - 0.102, z, skin, shade, fixed * fixed * (3 - 2 * fixed)];
    },
    true,
  );
  select(head);
  for (const s of sides) {
    const x = s * width * 0.107;
    paint(face, 0.24);
    oval(skin, x, 0.103, 0.003, 0.021, 0.031, 0.018, 11);
    oval(0xce8068, x + s * 0.011, 0.104, -0.008, 0.01, 0.018, 0.011, 8);
    cord(
      skin,
      [
        [x + 0.006 * s, 0.121, -0.009],
        [x + 0.016 * s, 0.116, -0.017],
        [x + 0.013 * s, 0.103, -0.016],
        [x + 0.005 * s, 0.098, -0.011],
      ],
      0.0038,
      6,
      8,
    );
    if (woman) {
      paint(metal, 0.17);
      oval(brass, x + s * 0.009, 0.079, -0.014, 0.005, 0.006, 0.005, 8);
      const ring = [];
      for (let i = 0; i <= 12; i++) {
        const a = (tau * i) / 12;
        ring.push([x + s * 0.009 + 0.006 * cos(a), 0.074 + 0.01 * sin(a), -0.014 - 0.003 * cos(a)]);
      }
      cord(0xf8c664, ring, 0.0017, 5, 12);
      oval(c.accent, x + s * 0.009, 0.06, -0.014, 0.004, 0.007, 0.004, 7);
    }
  }
  paint(face, 0.09);
  loft(
    skin,
    [
      [0.074, 0.0046, 0.002, -0.123, 0, 0.65],
      [0.078, 0.0079, 0.006, -0.126, 0, 0.843],
      [0.082, 0.0065, 0.0098, -0.127, 0, 1.05],
      [0.087, 0.0039, 0.007, -0.124, 0, 1.01],
      [0.099, 0.004, 0.003, -0.121],
    ],
    12,
  );
  paint(iris, 0);
  const eyes = bone(head, 0, 0.112),
    brows = [],
    lids = [];
  const size = old ? 0.736 : id === 3 ? 0.964 : id === 5 ? 0.977 : woman ? 1.113 : id === 6 ? 0.97 : 0.907;
  for (const s of sides) {
    function line(tint, points, r, h = 0, offset = 0.002) {
      cord(
        tint,
        points.map(([x, y]) => [s * x, y - h, curve(s * x, y) - offset]),
        r,
        5,
        10,
      );
    }
    const brow = bone(head, s * 0.053, 0.148);
    brows.push(brow);
    sheet(
      21,
      2,
      (u, v) => {
        const x = s * (0.022 + 0.06 * u) * width,
          a =
            id === 3
              ? 0.139 + 0.0053 * sin(u * PI) + 0.011 * u
              : id === 5
                ? 0.148 + 0.009 * sin(u * PI) - 0.008 * u
                : 0.143 + 0.0083 * sin((u + 0.033) * PI) + 0.0023 * u;
        const y =
          a +
          (v - 0.5) *
            (old ? 0.013 : id === 3 ? 0.0043 : id === 5 ? 0.0079 : woman ? 0.0064 : 0.0081) *
            sin(PI * (0.12 + 0.87 * u)) ** 0.65;
        return [x - s * 0.053, y - 0.148, curve(x, y) - 0.0023, id === 0 ? 0x64232a : hair, 0.79 + 0.15 * v];
      },
      s > 0,
    );
    select(head);
    const corner = id === 3 ? 0.0104 : id === 5 ? -0.0032 : woman ? 0.0056 : old ? -0.006 : 0.002;
    const xy = (u, v) => {
      const x = s * (0.018 + u * 0.061) * width;
      const m = 0.1106 + corner * (u - 0.5) + (id === 5 ? 0.0037 * sin(PI * u) : 0),
        h = size * max(0, sin(PI * u)) ** 0.708;
      return [x, m + h * mix(-0.0126, 0.0169 + 0.0015 * u, v)];
    };
    line(
      old ? 0xa45645 : 0xd58069,
      [
        [0.027, 0.13],
        [0.048, 0.136],
        [0.061, 0.136],
        [0.076, 0.131],
      ],
      (u) => 0.00112 * sin(PI * u),
    );
    line(
      0xc47260,
      [
        [0.034, 0.096],
        [0.052, 0.094],
        [0.064, 0.097],
      ],
      (u) => 0.00069 * sin(PI * u),
    );
    line(
      0xba6a54,
      [
        [0.003, 0.075],
        [0.006, 0.0755],
        [0.008, 0.077],
      ],
      (u) => 0.0007 * sin(PI * u),
      0,
      0.001,
    );
    if (s === -1)
      line(
        0xe58560,
        [
          [0.005, 0.09],
          [0.004, 0.085],
          [0.008, 0.079],
          [0.009, 0.077],
        ],
        (u) => 0.00079 * sin(PI * u),
        0,
        0.0012,
      );
    if (id === 0 || id === 1 || id === 3)
      for (let i = 0; i < 6; i++) {
        const x = s * (0.035 + i * 0.008 + 0.0015 * cos(i)),
          y = 0.084 + 0.003 * sin(i * 3.6 + s);
        oval(i % 2 ? 0xd67d59 : 0xe1936b, x, y, curve(x, y) - 0.00087, 0.00124, 0.00113, 0.0007, 5);
      }
    if (old)
      for (let i = 0; i < 2; i++)
        line(
          0x995547,
          [
            [0.073, 0.108 - 0.004 * i],
            [0.083, 0.107 - 0.007 * i],
            [0.088, 0.104 - 0.01 * i],
          ],
          (u) => 0.00125 * sin(PI * u),
        );
    select(eyes);
    paint(iris + 1, 0);
    sheet(
      24,
      6,
      (u, v) => {
        const [x, y] = xy(u, v);
        return [x, y - 0.112, curve(x, y) - 0.00168, v > 0.8 ? 0xd8babc : v < 0.12 ? 0xffe9da : 0xfff9ea];
      },
      s > 0,
    );
    paint(iris, 0);
    sheet(
      26,
      3,
      (u, v) => {
        const [x, b] = xy(u, 1),
          y = b + (v - 0.39) * (0.0014 + 0.0051 * sin(u * PI) + u * (woman ? 0.0034 : 0.0019));
        return [x, y - 0.112, curve(x, y) - 0.0064, v > 0.85 ? 0x61303c : 0x211322];
      },
      s > 0,
    );
    if (woman) {
      if (id === 3)
        line(
          ink,
          [
            [0.055, 0.125],
            [0.064, 0.121],
            [0.072, 0.122],
            [0.078, 0.129],
          ],
          (u) => 0.0031 * (1 - u) + 0.00011,
          0.112,
          0.0051,
        );
      if (id === 0)
        line(
          ink,
          [
            [0.062, 0.126],
            [0.075, 0.122],
            [0.082, 0.124],
            [0.086, 0.127],
          ],
          (u) => 0.0028 * (1 - u) + 0.00022,
          0.112,
          0.0049,
        );
      if (id === 0)
        line(
          ink,
          [
            [0.072, 0.12],
            [0.078, 0.119],
            [0.084, 0.119],
          ],
          (u) => 0.0021 * (1 - u) + 0.00016,
          0.112,
          0.0041,
        );
      if (id === 3)
        line(
          ink,
          [
            [0.048, 0.101],
            [0.059, 0.103],
            [0.065, 0.108],
            [0.071, 0.116],
          ],
          (u) => 0.00137 * sin(PI * u),
          0.112,
          0.003,
        );
      if (id === 0)
        line(
          ink,
          [
            [0.054, 0.099],
            [0.067, 0.102],
            [0.075, 0.108],
            [0.08, 0.117],
          ],
          (u) => 0.00127 * sin(PI * u),
          0.112,
          0.003,
        );
    }
    // The center of the shut eyelid rises with the cheek during a smile.
    const closed = bone(head, 0, 0.111);
    const cheek = bone(closed);
    sheet(
      22,
      2,
      (u, v) => {
        const x = s * (0.018 + 0.063 * u) * width;
        const arc = sin(PI * u);
        const y = 0.111 + 0.003 * u - 0.0042 * arc + (v - 0.5) * (0.001 + 0.0046 * arc);
        return [x, y - 0.111, curve(x, y) - 0.0036, 0x361725, 1, 1 - arc];
      },
      s > 0,
    );
    lids.push({ closed, cheek });
  }
  const gaze = new T.Vector4(0, 0, 1, 0);
  const irisShape = new T.Vector4(
    (id === 3 ? 0.0463 : id === 5 ? 0.0441 : 0.0457) * width,
    id === 5 ? 0.003 : 0,
    id === 3 ? 0.0139 : 0.01535,
    0.0157 * size,
  );
  const mouth = bone(head, 0, 0.048);
  sheet(
    22,
    3,
    (u, v) => {
      const x = (u - 0.5) * (id === 5 ? 0.054 : woman ? 0.042 : 0.047),
        y =
          (id === 5 ? 0.0088 : id === 3 ? 0.004 : 0.005) * (2 * u - 1) ** 2 +
          (v - 0.5) * 0.00335 * sin(PI * u) ** 0.51;
      return [x, y, curve(x, 0.048 + y) - 0.002, v > 0.87 && woman ? 0xb35654 : 0x6c2936];
    },
    true,
  );
  const lips = bone(head, 0, 0.048);
  sheet(
    22,
    7,
    (u, v) => {
      const x = (u - 0.5) * (id === 5 ? 0.052 : 0.041),
        y = (id === 5 ? 0.0072 : 0.004) * (2 * u - 1) ** 2 - 0.014 * (1 - v) * sin(PI * u) ** 0.67;
      return [x, y, curve(x, 0.048 + y) - 0.0037, v > 0.82 ? 0xffedda : v < 0.34 ? 0xda5455 : 0x762336];
    },
    true,
  );
  const lower = bone(head, 0, 0.043);
  cord(
    woman ? 0xf89075 : 0xd88667,
    [
      [-0.008, 0.001, curve(-0.008, 0.044) - 0.002],
      [0, 0, curve(0, 0.043) - 0.002],
      [0.009, 0.001, curve(0.009, 0.044) - 0.002],
    ],
    (u) => 0.00014 + 0.00135 * sin(PI * u),
    5,
    8,
  );
  select(head);
  return { jawBone, brows, eyes, lids, gaze, irisShape, tint: new T.Color(eye), lips, mouth, lower };
}
// Solve both hinges in avatar space. In the hand the grip lies another
// 75 mm past the wrist. Twisting the wrist keeps that point on the handle.
function makePose({ pelvis, torso, arms, legs }) {
  const basis = new T.Matrix4(),
    q = new T.Quaternion(),
    parent = new T.Quaternion(),
    end = new T.Quaternion();
  const axis = new T.Vector3(),
    pole = new T.Vector3(),
    up = new T.Vector3(),
    back = new T.Vector3(),
    lateral = new T.Vector3();
  function hinge(top, mid, length, bend, weight) {
    const a = -mid.position.y,
      b = length,
      span = min(a + b - 0.00018, max(abs(a - b) + 0.021, axis.length()));
    const along = (span * span + a * a - b * b) / (2 * span);
    const out = Math.sqrt(max(0, a * a - along * along));
    axis.normalize();
    pole.addScaledVector(axis, -axis.dot(pole)).normalize();
    up.copy(axis).multiplyScalar(-along).addScaledVector(pole, -out).normalize();
    back.copy(axis).addScaledVector(up, -axis.dot(up)).normalize().multiplyScalar(-bend);
    q.setFromRotationMatrix(basis.makeBasis(lateral.crossVectors(up, back).normalize(), up, back));
    top.quaternion.slerp(q.premultiply(parent.invert()), weight);
    mid.rotation.x = mix(
      mid.rotation.x,
      bend * Math.acos((span * span - a * a - b * b) / (2 * a * b)),
      weight,
    );
  }
  function ik(i, x, y, z, weight = 1, twist = 0, elbowOut = 0.71, elbowDown = -0.75, elbowBack = 0.46) {
    if (weight <= 0) return;
    const { shoulder, elbow, hand } = arms[i];
    axis
      .copy(shoulder.position)
      .applyQuaternion(torso.quaternion)
      .add(torso.position)
      .applyQuaternion(pelvis.quaternion)
      .add(pelvis.position)
      .negate();
    axis.x += x;
    axis.y += y;
    axis.z += z;
    pole.set(sides[i] * elbowOut, elbowDown, elbowBack);
    parent.copy(pelvis.quaternion).multiply(torso.quaternion);
    hinge(shoulder, elbow, 0.328, 1, weight);
    hand.rotation.set(
      hand.rotation.x * (1 - weight),
      mix(hand.rotation.y, twist, weight),
      hand.rotation.z * (1 - weight),
    );
  }
  const angles = new T.Euler();
  function step(i, phase, walking) {
    const { thigh, knee, foot } = legs[i],
      s = sides[i];
    const u = (phase + 0.5 * i) % 1;
    const lift = clamp((u - 0.53) / 0.47),
      arch = sin(PI * lift);
    // A constant contact speed along the ground blends into a curved
    // return with matching tangents at push-off and heel strike.
    const stride = (0.265 - u + lift * lift * (3 - 2 * lift)) * 1.48 * walking;
    const pitch = -0.56 * walking * arch * (1 - lift) + 0.153 * walking * cos(tau * u);
    axis.copy(thigh.position).applyQuaternion(pelvis.quaternion).add(pelvis.position).negate();
    axis.x += s * (0.134 - 0.037 * walking);
    axis.y += 0.115 + walking * arch * (0.13 - 0.089 * lift) + max(0.059 * pitch, -0.187 * pitch);
    axis.z -= stride + s * 0.036 * (1 - walking);
    pole.set(0.088 * s, 0, -1);
    parent.copy(pelvis.quaternion);
    hinge(thigh, knee, 0.407, -1, 1);
    end.setFromEuler(angles.set(pitch, -0.124 * s, 0));
    foot.quaternion
      .copy(pelvis.quaternion)
      .multiply(thigh.quaternion)
      .multiply(knee.quaternion)
      .invert()
      .multiply(end);
  }
  return { ik, step };
}
// Preserve the graphic shadow planes on cloth while giving the cheeks a
// wider halftone. The freckles, tear line and iris use unlit pigments.
function polish(material, expression) {
  const paint = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'vik-portrait-v2';
  material.onBeforeCompile = function (shader, renderer) {
    paint.call(this, shader, renderer);
    // Paint the iris on the sclera in head space. Eyelids reveal a round
    // iris as they open, and the lashes occlude it even in a side view.
    shader.uniforms.gaze = { value: expression.gaze };
    shader.uniforms.irisShape = { value: expression.irisShape };
    shader.uniforms.irisTint = { value: expression.tint };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform vec4 gaze;
        uniform vec4 irisShape;
        uniform vec3 irisTint;
        float disc(float r, float radius, float aa) {
          return 1. - smoothstep(radius - aa, radius + aa, r);
        }
      `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        float aa=clamp(.48*length(fwidth(vBrush.xy)/irisShape.zw),.023,.28);
        if (vBrush.w > 5.5) {
          vec2 axis=vec2(vBrush.x-sign(vBrush.x)*irisShape.x,
            (vBrush.y-1.554)*gaze.z+gaze.w-irisShape.y);
          vec2 uv=(axis-gaze.xy)/irisShape.zw;
          float r=length(uv);
          vec3 rimTint=vec3(.026,.015,.041);
          vec3 ocean=irisTint*(.48+1.65*smoothstep(-.39,.78,-uv.y));
          float fibers=sin(atan(uv.y,uv.x)*26.+r*3.);
          ocean*=1.+.097*fibers*(1.-distanceMix);
          ocean=mix(ocean,vec3(.028,.025,.065),smoothstep(.04,.62,uv.y));
          float arc=disc(r,.84,aa)*(1.-disc(r,.61,aa));
          ocean+=arc*smoothstep(.26,.83,-uv.y)*vec3(.54,.34,.075);
          vec3 irisColor=mix(rimTint,ocean,disc(r,.88,aa));
          float pupil=length((uv-vec2(0.,.105))*vec2(1.18,.91));
          irisColor=mix(irisColor,vec3(.018,.009,.027),disc(pupil,.55,aa));
          irisColor+=vec3(.35,.25,.12)*disc(length(uv+vec2(.26,.56)),.076,aa);
          irisColor=mix(irisColor,vec3(1.,.93,.68),disc(length(uv+vec2(.51,.34)),.116,aa));
          float glint=disc(length(uv-vec2(.36,.39)),.205,aa);
          glint+=disc(length(uv-vec2(.65,.14)),.073,aa);
          irisColor=mix(irisColor,vec3(1.),min(1.,glint));
          outgoingLight=mix(outgoingLight,irisColor,disc(r,1.,aa));
        }
        #include <opaque_fragment>
      `,
      )
      .replace(
        'light = .22+.57*keyBand+.135*under;',
        `
      light=.383+.247*keyBand+.297*smoothstep(-.29,.68,sun);
      vec2 flush=(vec2(abs(cheek.x),cheek.y)-vec2(.06,.097))*vec2(21.,36.);
      float glow=(1.-smoothstep(.18,1.08,length(flush)))*step(cheek.z,-.05);
      pigment *= mix(vec3(1.),vec3(1.09,.865,.89),glow);
      pigment.b*=1.12;
    `,
      )
      .replace('bangs-.004,bangs+.002', 'bangs-.015,bangs+.011')
      .replace(
        'shade = vec3(.43,.49,.659);',
        'shade=vec3(.49,.473,.581); light=.15+.54*light+.27*smoothstep(.03,.66,sun);',
      );
  };
}
// The weaver and the runner use the flower-gatherer and messenger rigs.
const northernDyes = [
  [0xffc9a0, 0x98623b, 0xf4d797, 0x377380, 0x235c60, 0xf1ab45, 0xffedca, 0x383858],
  [0xd69974, 0x7e3727, 0xe78753, 0x487f67, 0x692e37, 0x38adab, 0xf9d4a2, 0x2c3541],
];
export function createVillager(person) {
  const steps = tailorVillager(person);
  let next = steps.next();
  while (!next.done) next = steps.next();
  return next.value;
}

// A single rig can have over 40,000 vertices. Give the streaming queue
// a chance to pause between the independent tailoring stages.
export function* tailorVillager(person, dyes, indoorPose) {
  const id = person === 7 ? 3 : person === 8 ? 6 : person;
  const scale = stature[person];
  const [skin, hair, light, eye, wool, accent, shirt, trouser] = styles[person] || northernDyes[person - 7];
  const c = {
    id,
    skin,
    hair: dyes?.hair ?? hair,
    light: dyes ? new T.Color(dyes.hair).lerp(new T.Color(0xfdb565), 0.28).getHex() : light,
    eye,
    wool: dyes?.wool ?? wool,
    accent,
    shirt,
    trouser,
    indoors: !!indoorPose,
    woman: [0, 3, 5].includes(id),
    old: [2, 4].includes(id),
  };
  const root = new T.Group(),
    kit = tailor();
  root.scale.setScalar(scale);
  const base = kit.bone(null),
    pelvis = kit.bone(base, 0, 0.924),
    torso = kit.bone(pelvis);
  const { arms, legs } = outfit(kit, c, pelvis, torso);
  yield;
  const head = kit.bone(torso, 0, 0.518, -0.022);
  const expression = portrait(kit, head, c);
  yield;
  const updateHair = hairStyle(kit, head, c);
  yield;
  const bones = { root, base, pelvis, torso, head, arms, legs };
  const { ik, step } = makePose(bones);
  const tools = indoorPose
    ? indoorPose(kit, bones, expression, scale, c)
    : createVillagerTools(id, kit, bones);
  yield;
  const body = kit.finish();
  polish(body.material, expression);
  body.boundingSphere.radius = id === 2 ? 2.8 : 1.61;
  root.add(body);
  addInk(root, body);
  const outline = root.children[1];
  const perform = performanceFor(person);
  let phase = 0;
  function update(dt, n) {
    const time = n.time,
      idle = sin(time * 2.16 + id),
      talk = n.talk || 0,
      speed = n.speed || 0,
      wave = n.wave || 0;
    const f = perform(dt, n);
    const track = max(-0.9, min(0.9, n.look || 0));
    const pitch = max(-0.37, min(0.37, n.lookPitch || 0));
    const walking = clamp(speed / 0.91);
    phase = (phase + (dt * speed) / (1.48 * scale)) % 1;
    const gait = tau * phase;
    if (indoorPose) {
      pelvis.position.z = 0;
      pelvis.rotation.x = 0;
    }
    pelvis.position.y = 0.924 - 0.054 * walking - 0.035 * walking * cos(2 * gait);
    pelvis.position.x = 0.028 * walking * sin(gait) + 0.01 * idle * (1 - walking) + 0.012 * f.tilt + f.shift;
    pelvis.rotation.y = 0.123 * walking * cos(gait);
    torso.rotation.set(
      -0.036 - 0.057 * walking + 0.012 * idle - 0.039 * f.lean,
      -0.19 * track - pelvis.rotation.y * 1.5 - f.turn * 0.17 + 0.051 * f.hand,
      0.015 * idle + 0.12 * f.tilt - 0.019 * f.hand,
    );
    head.rotation.set(
      0.053 + pitch + (0.024 - 0.017 * talk) * idle + f.pitch + 0.026 * f.lean,
      -0.79 * track + (0.035 - 0.03 * talk) * sin(time * 1.5 + id) - f.turn - 0.043 * f.hand,
      f.tilt + 0.017 * talk * sin(time * 1.54 + id),
      'YXZ',
    );
    const aperture = (1 - f.blink) * (0.991 + 0.015 * idle + 0.077 * f.brow - 0.145 * f.smile);
    expression.eyes.scale.y = max(0.007, aperture);
    expression.eyes.position.y = 0.112 - 0.003 * f.blink;
    expression.gaze.set(
      f.x + 0.0011 * track + 0.0051 * (n.eyeLead || 0),
      f.y + 0.0023 * pitch - 0.00038 * idle,
      aperture,
      -0.003 * f.blink,
    );
    const width = 0.86 + 0.26 * f.smile - 0.32 * f.round;
    expression.mouth.scale.set(width, 0.47 + 0.9 * f.smile - 0.17 * f.round, 1);
    expression.mouth.rotation.z = f.arch * 0.051;
    expression.lips.scale.set(width, 0.008 + 1.12 * f.open, 1);
    expression.lips.rotation.z = expression.mouth.rotation.z;
    expression.lower.position.y = 0.043 - 0.014 * f.open;
    expression.lower.scale.x = width;
    expression.jawBone.rotation.x = -0.042 * f.open;
    for (let i = 0; i < 2; i++) {
      const s = sides[i],
        { shoulder, elbow, hand } = arms[i];
      const stride = s * walking * cos(gait);
      step(i, phase, walking);
      shoulder.rotation.set(-0.186 + 0.387 * stride, 0.021, 0.18 * s);
      elbow.rotation.set(0.376 + 0.091 * walking, 0, 0);
      hand.rotation.set(0.01, 0.08 * s, 0.02 * s);
      const curl = i
        ? id === 5 || id === 6
          ? 0.3
          : 1
        : mix(mix(0.67, 0.39 - 0.32 * f.hand, talk), 0.098, wave);
      arms[i].fingers.rotation.z = -s * 0.657 * curl;
      arms[i].tips.rotation.z = -s * 1.38 * curl;
      const { closed, cheek } = expression.lids[i];
      cheek.position.y = 0.0118 * f.laugh;
      closed.scale.y = 0.01 + 0.99 * f.blink;
      closed.position.z = 0.016 * (1 - f.blink);
      expression.brows[i].position.y = 0.148 + 0.0055 * f.brow + s * 0.0029 * f.arch - 0.002 * f.blink;
      expression.brows[i].rotation.z = s * (0.021 * idle - 0.071 * f.brow + 0.021 * f.smile) + 0.068 * f.arch;
    }
    // Each free arm has a characteristic resting place. A speaking
    // accent opens the palm, then settles it back between phrases.
    const reach = talk * (1 - wave),
      beat = 0.32 * idle + 0.52 * f.palm,
      accent = f.hand;
    if (reach > 0.001)
      switch (id) {
        case 0:
          ik(
            0,
            0.018 - 0.062 * accent - 0.179 * f.palm,
            1.189 + 0.099 * accent + 0.016 * beat - 0.056 * f.rest,
            -0.192 - 0.069 * accent - 0.128 * f.palm,
            reach,
            0.147 - 0.24 * f.palm,
            1,
            -0.64,
            0.181,
          );
          break;
        case 1:
          ik(
            0,
            -0.211 - 0.156 * accent,
            0.987 + 0.29 * accent,
            -0.087 - 0.147 * accent,
            reach,
            -0.46,
            1,
            -0.32,
            0.78,
          );
          break;
        case 2:
          ik(0, -0.069 - 0.142 * accent, 1.391 - 0.147 * accent, -0.185 - 0.077 * accent, reach, 0.26);
          break;
        case 3:
          ik(
            0,
            -0.058 - 0.133 * accent,
            1.117 + 0.105 * accent + 0.044 * beat,
            -0.265 - 0.082 * accent,
            reach,
            -1.436,
            0.91,
            -0.77,
            0.346,
          );
          break;
        case 4:
          ik(0, -0.078, 1.12 + 0.177 * accent, -0.216, reach, -0.31, 1.06, -0.57, 0.37);
          break;
        case 5:
          ik(0, 0.032 - 0.187 * accent, 1.015 + 0.229 * accent, -0.34 - 0.025 * beat, reach, -1.63);
          break;
        case 6:
          ik(0, -0.116 - 0.216 * accent, 1.063 + 0.232 * accent, -0.241 - 0.086 * beat, reach, -0.41);
          break;
      }
    arms[0].hand.rotation.z -= 0.42 * reach * f.palm;
    arms[0].hand.rotation.x += 0.37 * reach * accent;
    const salute = id === 6,
      hi = sin((11.1 + id * 0.47) * time + id);
    ik(
      0,
      salute ? -0.139 : -0.355 + 0.103 * hi,
      salute ? 1.624 : 1.572 + 0.031 * cos(7.4 * time),
      salute ? -0.192 : -0.233,
      wave,
      -0.83,
      1,
      -0.61,
      0.34,
    );
    tools(dt, n, ik);
    // Shield the eyes while running between the work site and the porch.
    if (n.raining && n.homeward && !n.sheltered && walking > 0 && !n.sleeping) {
      ik(0, -0.117, 1.622, -0.188, 0.84 * walking * (1 - talk), -0.83, 1, -0.61, 0.34);
      torso.rotation.x -= 0.065 * walking;
      head.rotation.x -= 0.09 * walking;
    }
    updateHair(dt, n, gait, walking, f);
  }
  update(0, { time: 0, id, work: 0, wave: 0, talk: 0, speed: 0, look: 0 });
  return { root, update, outline, eyeHeight: eyeHeight(person) };
}
