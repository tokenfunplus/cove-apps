import * as T from './three.js';
import { noise } from './landscape.js';
import { isle } from './isle.js';
import { randomStream, smooth } from './valley.js';

// The wind scours a channel above the lake. Keep it open between the
// nearer wisps, with a few higher cumulus towers behind the landing.
const banks = [
  [-430, 291, -338, 174, 41],
  [321, 268, -359, 203, 49],
  [-89, 282, -303, 152, 24],
  [91, 266, -212, 92, 21],
  [-238, 311, -111, 117, 37],
  [204, 287, -79, 132, 31],
  [-128, 266, 3, 69, 13],
  [119, 311, 19, 55, 15],
  [-177, 300, 106, 80, 20],
  [201, 255, 106, 98, 19],
  [-274, 270, 246, 112, 25],
  [111, 286, 295, 87, 11],
  [-72, 309, 321, 95, 17],
  [-74, 288, -43, 47, 12],
];

// Project soft ellipsoids. Foreshortening keeps the banks broad when
// seen from the air and narrow along the horizon from below.
const vertexShader = `
  attribute vec4 puff;
  varying vec2 coord;
  varying float alpha, seed;
  varying vec3 right, up, eye;
  uniform float clock, amount;
  void main(){
    seed=puff.z;
    vec3 center=position+vec3(7.*sin(.052*clock+position.z*.009),1.6*sin(seed+clock*.11),3.*cos(.07*clock));
    vec3 delta=cameraPosition-center;
    float d=max(.001,length(delta));
    eye=delta/d;
    right=normalize(vec3(eye.z+.00001,0.,-eye.x));
    up=cross(eye,right);
    float height=length(vec2(puff.y*up.y,puff.x*eye.y*.75));
    coord=uv*2.46-1.23;
    alpha=amount*puff.w*smoothstep(puff.x*1.07+8.,puff.x*1.97+26.,d)
          *(1.-smoothstep(476.,901.,d));
    vec3 world=center+right*(coord.x*puff.x)+up*(coord.y*height);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`;

const fragmentShader =
  noise +
  `
  varying vec2 coord;
  varying float alpha, seed;
  varying vec3 right, up, eye;
  uniform vec3 grade;
  void main(){
    float d=dot(coord,coord);
    if(alpha<.001 || d>1.47)discard;
    vec2 pos=coord*vec2(4.4,3.2)+vec2(seed-clock*.041,seed*8.);
    float shape=fbm(pos);
    float paint=n(pos*5.5);
    float curl=(shape-.5)*.91+(paint-.5)*.094;
    float depth=1.-d+curl;
    float vapor=smoothstep(-.19,.28,depth);
    vec3 normal=normalize(coord.x*right+coord.y*up+eye*sqrt(max(0.,depth)));
    float sun=dot(normal,vec3(-.52,.83,.15))+.69*curl+.17*(shape-.5);
    vec3 color=mix(vec3(.27,.53,.85),vec3(.49,.72,.98),smoothstep(-.23,-.16,sun));
    color=mix(color,vec3(.75,.89,1.),smoothstep(.24,.31,sun));
    color=mix(color,vec3(.987,.994,.97),smoothstep(.61,.66,sun));
    float rim=1.-smoothstep(.02,.28,depth);
    color+=vec3(.13,.087,.042)*rim*smoothstep(-.43,.14,sun);
    gl_FragColor=vec4(color,alpha*vapor);
    #include <colorspace_fragment>
    gl_FragColor.rgb*=grade;
  }`;

export function cloudbanks(scene, shared) {
  const rand = randomStream(8716);
  const positions = [],
    uv = [],
    puffs = [],
    indices = [];
  const amount = { value: 0 };
  function lobe(x, y, z, w, h, a) {
    const i = positions.length / 3,
      seed = rand() * 40;
    for (let j = 0; j < 4; j++) {
      positions.push(isle.x + x, y, isle.z + z);
      puffs.push(w, h, seed, a);
      uv.push(j % 2, Math.floor(j / 2));
    }
    indices.push(i, i + 1, i + 3, i, i + 3, i + 2);
  }
  for (const [x, y, z, w, h] of banks) {
    lobe(x, y - 4, z, w, h * 0.54, 0.68);
    for (let i = 0; i < 14; i++) {
      const u = rand() * 1.88 - 0.94;
      const size = (1 - 0.66 * Math.abs(u)) * (0.56 + 0.59 * rand());
      lobe(
        x + w * u,
        y + h * size * (rand() - 0.17),
        z + w * 0.38 * (rand() - 0.5),
        w * 0.43 * size,
        h * size * (0.62 + rand() * 0.38),
        0.57 + 0.19 * rand(),
      );
    }
    for (let i = 0; i < 5; i++) {
      lobe(
        x + w * (rand() * 2 - 1),
        y - 4 - rand() * h * 0.45,
        z + w * 0.27,
        w * (0.22 + rand() * 0.55),
        h * (0.05 + rand() * 0.13),
        0.31,
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('puff', new T.Float32BufferAttribute(puffs, 4));
  g.setIndex(indices);
  const clouds = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: {
        grade: shared.grade,
        clock: shared.clock,
        gust: shared.gust,
        noiseMap: shared.noiseMap,
        amount,
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    }),
  );
  clouds.frustumCulled = false;
  clouds.renderOrder = -3;
  scene.add(clouds);
  return (p) => {
    amount.value = smooth(208, 290, p.y) * (1 - smooth(368, 709, Math.hypot(p.x - isle.x, p.z - isle.z)));
    clouds.visible = amount.value > 0.001;
  };
}
