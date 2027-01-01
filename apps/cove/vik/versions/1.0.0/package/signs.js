import * as T from './three.js';
import { smooth } from './valley.js';
import { featherStone } from './flight.js';

const { hypot, sin, cos, PI } = Math;
const route = (points) => new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));

// A small arc of colour in the plume faces down the valley. It shares
// the same depth buffer as the rock, so it vanishes behind the ridge.
function sprayBow(scene) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { weight: { value: 0 }, clock: { value: 0 } },
    vertexShader: `
      varying vec2 point;
      void main(){
        point=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 point;
      uniform float weight,clock;
      void main(){
        vec2 v=point+vec2(0.,.49);
        float r=length(v), d=(r-.405)*32.;
        vec3 c=.55+.45*cos(vec3(0.,2.2,4.4)+2.8*(1.-d));
        float mist=.81+.11*sin(v.x*43.+clock*.51)+.08*sin(v.y*68.-clock*.69);
        float a=exp(-d*d*1.44)*smoothstep(.03,.24,v.y)*weight*mist;
        gl_FragColor=vec4(mix(c,vec3(1.),.13),a);
        #include <colorspace_fragment>
      }`,
  });
  const bow = new T.Mesh(new T.PlaneGeometry(1, 1), mat);
  bow.name = 'Spray at the middle fall';
  bow.rotation.y = 0.53;
  bow.position.set(featherStone.x + 1, 64, featherStone.z + 2);
  bow.scale.setScalar(78);
  bow.renderOrder = 2;
  scene.add(bow);
  return (p, time) => {
    const d = hypot(p.x - bow.position.x, p.z - bow.position.z);
    const weight = smooth(8, 45, d) * (1 - smooth(395, 645, d));
    bow.visible = weight > 0;
    mat.uniforms.weight.value = 0.67 * weight;
    mat.uniforms.clock.value = time;
  };
}

// Wings beat about the shoulder and flex a moment later at the wrist.
// All the birds share a single small dynamic mesh.
function terns(scene) {
  const silver = 0xf9f8ef,
    slate = 0x263850,
    pearl = 0xb9d8df;
  const pattern = [];
  function face(tint, ...points) {
    for (const point of points) pattern.push({ point, tint: new T.Color(tint) });
  }
  for (const s of [-1, 1]) {
    const shoulder = [s * 0.095, 0, -0.17],
      tail = [s * 0.072, 0, 0.16],
      wrist = [s * 0.48, 0.125, -0.146],
      back = [s * 0.426, 0.105, 0.099];
    face(pearl, shoulder, tail, wrist);
    face(silver, wrist, tail, back);
    const outer = [s * 0.77, 0.07, 0.024];
    face(silver, wrist, back, outer);
    face(slate, back, outer, [s * 0.98, -0.02, 0.224]);
    face(silver, tail, [0, -0.025, 0.07], [s * 0.128, 0.009, 0.462]);
    face(silver, [0, -0.105, -0.081], shoulder, tail);
    face(silver, tail, [0, 0.083, -0.12], shoulder);
    face(slate, shoulder, [0, 0.083, -0.12], [0, 0.012, -0.298]);
    face(0xe8763b, [0, 0.012, -0.394], [0, 0.012, -0.269], [s * 0.045, -0.026, -0.248]);
  }
  // Each outbound flock leaves the sightline before it circles back.
  // Use absolute altitudes over the gorge and the water.
  const paths = [
    [
      [-107, 26, -347],
      [-153, 21, -369],
      [-185, 23, -386],
      [-210, 29, -407],
      [-222, 42, -432],
      [-232, 59, -425],
      [-250, 71, -413],
    ],
    [
      [419, 117, -1581],
      [448, 115, -1602],
      [484, 112, -1615],
      [523, 119, -1648],
      [544, 117, -1700],
      [570, 127, -1735],
      [609, 132, -1743],
    ],
    [
      [294, 125, -1747],
      [326, 123, -1780],
      [382, 139, -1781],
      [411, 151, -1818],
      [439, 146, -1862],
      [433, 130, -1892],
      [427, 107, -1922],
    ],
    [
      [428, 99, -1907],
      [442, 128, -1943],
      [436, 131, -1976],
      [418, 135, -2019],
      [399, 144, -2055],
      [390, 154, -2095],
      [373, 146, -2123],
    ],
    // A bird crossing the pasture turns towards the pass. A second flock
    // takes the bend beyond the mill, where the falls are in full view.
    [
      [40, 32, -45],
      [18, 33, -24],
      [3, 34, -15],
      [-8, 34, -21],
      [-11, 32, -37],
      [-12, 27, -63],
      [-21, 26, -93],
      [-30, 32, -126],
      [-39, 29, -163],
      [-45, 20, -202],
    ],
    [
      [-40, 28, -145],
      [-42, 23, -184],
      [-53, 20, -218],
      [-80, 18, -240],
      [-112, 16, -268],
      [-125, 24, -315],
      [-115, 27, -347],
      [-138, 26, -367],
    ],
  ].map((points, i) => {
    const curve = route(points);
    return {
      curve,
      length: curve.getLength(),
      bounds: new T.Box3().setFromPoints(curve.points),
      speed: i === 0 || i >= 4 ? 10 : 14,
      phase: [0.42, 0.21, 0.42, 0.42, 0.23, 0.52][i],
    };
  });
  const birds = 6,
    capacity = birds * pattern.length * paths.length;
  const geometry = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(3 * capacity), 3),
    tint = new T.BufferAttribute(new Float32Array(3 * capacity), 3);
  for (let j = 0; j < capacity; j++) {
    const c = pattern[j % pattern.length].tint;
    tint.setXYZ(j, c.r, c.g, c.b);
  }
  geometry.setAttribute('position', pos.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('color', tint);
  const cloud = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  cloud.frustumCulled = false;
  cloud.name = 'Terns over the water';
  scene.add(cloud);
  const origin = new T.Vector3(),
    direction = new T.Vector3(),
    eye = new T.Vector3(),
    v = new T.Vector3();
  const pose = new T.Quaternion(),
    angles = new T.Euler();
  return (p, time) => {
    eye.set(p.x, p.y, p.z);
    let count = 0;
    for (const { curve, length, speed, bounds, phase } of paths) {
      if (bounds.distanceToPoint(eye) > 300) continue;
      for (let i = 0; i < birds; i++) {
        const u = ((time * speed + length * phase - i * 3.4) / length + 1) % 1;
        curve.getPointAt(u, origin);
        const d = origin.distanceTo(eye);
        if (d > 300) continue;
        curve.getTangentAt(u, direction);
        const side = (i % 2 ? -1 : 1) * (1 + i * 0.98);
        origin.x -= direction.z * side;
        origin.z += direction.x * side;
        origin.y += 0.55 * i + sin(time * 1.8 + i * 2.6);
        const a = time * 1.2 + i * 2.4;
        pose.setFromEuler(
          angles.set(
            Math.asin(direction.y),
            Math.atan2(-direction.x, -direction.z),
            0.35 * sin(a * 0.65),
            'YXZ',
          ),
        );
        const size = 1.24 * smooth(0, 0.12, u) * (1 - smooth(0.84, 1, u)) * (1 - smooth(214, 300, d));
        const power = 0.11 + 0.57 * smooth(-0.54, 0.32, sin(a));
        const flap = time * 8.6 + i * 1.6;
        const lift = power * sin(flap),
          flex = power * (sin(flap - 0.86) - sin(flap));
        for (const {
          point: [x, y, z],
        } of pattern) {
          const span = Math.abs(x);
          v.set(x * (1 - 0.21 * lift * lift), y + span * lift + Math.max(0, span - 0.43) * flex, z)
            .multiplyScalar(size)
            .applyQuaternion(pose)
            .add(origin);
          pos.setXYZ(count++, v.x, v.y, v.z);
        }
      }
    }
    cloud.visible = count > 0;
    if (count) {
      geometry.setDrawRange(0, count);
      pos.clearUpdateRanges();
      pos.addUpdateRange(0, count * 3);
      pos.needsUpdate = true;
    }
  };
}

// A reflected sun fades when seen too close. There is no overlay, depth
// override, label or knowledge of what the traveler has discovered.
function reflection(scene, x, y, z, period, near, far, regions) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { strength: { value: 0 } },
    vertexShader: `
    varying vec2 v;
    void main(){
      v=2.*position.xy;
      vec4 anchor=modelViewMatrix*vec4(0.,0.,0.,1.);
      anchor.xy+=v*max(1.,-anchor.z*.056);
      gl_Position=projectionMatrix*anchor;
    }`,
    fragmentShader: `
    uniform float strength;
    varying vec2 v;
    void main(){
      float light=exp(-12.*length(v))+.42*exp(-3.*abs(v.x)-100.*abs(v.y))
        +.25*exp(-63.*abs(v.x)-10.*abs(v.y));
      gl_FragColor=vec4(1.,.83,.43,light*strength);
    }`,
  });
  const glint = new T.Mesh(new T.PlaneGeometry(1, 1), material);
  glint.name = 'Sun on burnished metal';
  glint.position.set(x, y, z);
  glint.frustumCulled = false;
  scene.add(glint);
  regions?.prepare(glint, x, z, far);
  return (p, time) => {
    const d = hypot(x - p.x, y - p.y, z - p.z);
    glint.visible = d > near && d < far;
    if (!glint.visible) return;
    const q = (time * 2 * PI) / period;
    material.uniforms.strength.value =
      (0.19 + 1.7 * Math.pow(0.5 + 0.5 * cos(q), 14)) *
      smooth(near, near * 1.8, d) *
      (1 - smooth(far * 0.75, far, d));
  };
}

export function signs(scene, regions) {
  const updates = [
    sprayBow(scene),
    terns(scene),
    reflection(scene, 391, 142.2, -2091.6, 4.3, 25, 350, regions),
    reflection(scene, 447, 386.6, -1823.4, 5.2, 85, 760, regions),
  ];
  return (p, time) => {
    for (const update of updates) update(p, time);
  };
}
