import { massif } from './tor.js';
import { hart } from './hart.js';
import { createSleeper } from './fjell.js';
import { createGardens } from './shoulders.js';
import { ridgeline, buttress, root } from './fell-spirit.js';
import * as T from './three.js';
import { Batch } from './village.js';
import { cel } from './cel.js';
import { canopyView } from './canopy-view.js';

import { span, deck, worldPoint } from './longwalk.js';

const { sin, PI } = Math;
const sides = [-1, 1];
function groundShadow(scene, height) {
  const geo = new T.PlaneGeometry(430, 430, 108, 108).rotateX(-PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 460,
      z = pos.getZ(i) - 2708;
    pos.setXYZ(i, x, height(x, z) + 0.32, z);
  }
  const uniforms = {
    core: { value: new T.Vector2() },
    left: { value: new T.Vector2() },
    right: { value: new T.Vector2() },
    rearA: { value: new T.Vector2() },
    rearB: { value: new T.Vector2() },
  };
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform vec2 core,left,right,rearA,rearB;void main(){
 vec2 p=v-core;
 float body=1.-smoothstep(20.,70.,length(p+vec2(28.,22.)));
 float feet=1.-smoothstep(7.,28.,min(min(length(v-left),length(v-right)),min(length(v-rearA),length(v-rearB))));
 gl_FragColor=vec4(.08,.13,.22,.34*body+.38*feet);
 }`,
  });
  const mesh = new T.Mesh(geo, m);
  scene.add(mesh);
  return (g, a, b) => {
    mesh.visible = !!g;
    if (g) {
      uniforms.core.value.set(g.x, g.z);
      uniforms.left.value.set(a.x, a.z);
      uniforms.right.value.set(b.x, b.z);
      uniforms.rearA.value.set(g.feet[2].x, g.feet[2].z);
      uniforms.rearB.value.set(g.feet[3].x, g.feet[3].z);
    }
  };
}

const down = new T.Vector3(0, -1, 0);
function join(o, a, b) {
  o.position.lerpVectors(a, b, 0.5);
  const d = new T.Vector3().subVectors(b, a);
  o.scale.y = d.length() / 36;
  o.quaternion.setFromUnitVectors(down, d.normalize());
}
export function colossi(scene, height, shared) {
  let update;
  function make() {
    const group = new T.Group(),
      body = new T.Group();
    const standing = { value: 0 };
    const stone = new Set();
    // Run once when each model is assembled. The pine instances already
    // handle their own visibility. Leave water, glow and shadow passes alone.
    function clearView(root) {
      root.traverse(({ material, isInstancedMesh }) => {
        if (!material?.isMeshLambertMaterial || isInstancedMesh || stone.has(material)) return;
        stone.add(material);
        canopyView(material, shared, standing);
      });
    }
    group.add(body);
    scene.add(group);
    const material = cel(new T.MeshLambertMaterial({ vertexColors: true }));
    const shadeRock = material.onBeforeCompile;
    material.customProgramCacheKey = () => 'vik-weathered-stone';
    material.onBeforeCompile = function (shader, renderer) {
      shadeRock.call(this, shader, renderer);
      shader.vertexShader =
        'varying vec3 quarry;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nquarry=position;');
      shader.vertexShader = shader.vertexShader.replace(
        '#include <fog_vertex>',
        '#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth*=.68;\n#endif',
      );
      shader.fragmentShader =
        `
 varying vec3 quarry;
 float variation(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec4 a=vec4(0.,13.6,73.3,86.9)+dot(i,vec2(13.6,73.3));
 vec4 v=fract(sin(a)*2327.19);
 return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
 }
 ` +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
 vec2 q=quarry.xz+quarry.y*vec2(.42,.87);
 float fleck=variation(q*.61)+.45*variation(q*2.7)+.3*variation(q*.16);
 vec2 q2=quarry.xy+quarry.z*vec2(.54,.25);
 float warp=variation(q2*.125)+.48*variation(q2*.42)+.177*fleck;
 float lichen=variation(q2*vec2(.18,.064)+warp*.73);
 float strata=variation((q2+vec2(0.,1.57*warp))*vec2(.031,.23));
 float layer=smoothstep(.42,.49,strata+.09*warp);
 float fracture=(1.-smoothstep(.002,.024,abs(lichen-.402)))*smoothstep(.24,.34,strata);
 float drip=variation(q2*vec2(.41,.037)+strata*.24);
 float moss=smoothstep(.66,.79,.51*lichen+.31*drip+.18*fleck);
 vec3 stone=diffuseColor.rgb;
 float neutral=1.-smoothstep(.016,.103,abs(stone.g-stone.r)+abs(stone.b-stone.r));
 stone=mix(stone,vec3(.117,.177,.071),moss*.62*neutral*smoothstep(.022,.103,stone.g));
 stone*=.54+.24*fleck+.10*drip+.16*layer+.19*strata+.11*smoothstep(.88,.94,fleck)-.25*fracture;
 diffuseColor.rgb=stone;
 `,
        );
    };
    function part(parent, build) {
      const b = new Batch();
      b.shade = (p, n) => 0.93 + 0.045 * sin(p.y * 2.71 + p.x * 0.31) + 0.022 * sin(p.z * 3.62) + 0.069 * n.y;
      build(b);
      const obj = b.mesh(material);
      parent.add(obj);
      return obj;
    }
    const gardens = createGardens(shared);
    for (const s of sides) gardens.attach(body, s, span, deck, 1);
    let sleeper;
    hart(group, shared);
    const shoulders = new T.Group();
    shoulders.position.y = deck;
    body.add(shoulders);
    ridgeline(shoulders, part, shared, false);
    const crown = massif(shoulders, false);
    const legs = [-1, 1, -1, 1].map((s, i) => {
      const rear = i > 1;
      const piece = (parent, build, w, h, d) => {
        const base = part(parent, (b) => {
          b.origin.scale(new T.Vector3(w, h, d));
          build(b);
        });
        return base;
      };
      const lower = piece(group, (b) => buttress(b, s, rear ? 0 : 1), 0.352, 0.207, 0.36);
      const foot = piece(group, (b) => root(b, s), 0.322, 0.35, 0.34);
      const hip = new T.Vector3(),
        ankle = new T.Vector3();
      return (g, f) => {
        foot.position.set(f.x, f.y, f.z);
        foot.rotation.y = f.yaw;
        const h = worldPoint(g, s * (rear ? 25 : 39), rear ? -45 : 21);
        hip.set(h.x, g.y + 80, h.z);
        ankle.set(f.x, f.y + 9, f.z);
        join(lower, hip, ankle);
      };
    });
    clearView(group);
    const shade = groundShadow(scene, height);
    return (g, t, p) => {
      standing.value = p.onGiant ? 1 : 0;
      if (p.peak && !sleeper) sleeper = createSleeper(scene, part, gardens, shared, clearView);
      if (sleeper) sleeper(p.peak, p);
      group.visible = !!g;
      if (!g) {
        shade(null);
        gardens.update(p);
        return;
      }
      crown(p.time);
      body.position.set(g.x, g.y, g.z);
      body.rotation.y = g.yaw;
      const feet = g.feet;
      for (let i = 0; i < 4; i++) legs[i](g, feet[i]);
      shade(g, feet[0], feet[1]);
      gardens.update(p);
    };
  }
  return (p, t) => {
    if (!p.giant && !p.peak && !update) return;
    if (!update) update = make();
    update(p.giant, t, p);
  };
}
