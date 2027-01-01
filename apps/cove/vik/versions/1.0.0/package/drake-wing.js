import * as T from './three.js';
const { sin, cos, min, max, PI } = Math;
const clamp = (t) => max(0, min(1, t));

// A thin panel transmits a warm, diffuse light. Keep depth writes for
// overlapping folds. Use rest coordinates so veins stay attached to the skin.
const membrane = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.76,
  metalness: 0.055,
  side: T.DoubleSide,
});
membrane.onBeforeCompile = (s) => {
  s.vertexShader =
    'attribute vec3 web; varying vec3 fan;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfan=web;');
  s.fragmentShader =
    `varying vec3 fan;
    float tissue(vec2 p){
      vec2 i=floor(p),w=fract(p);
      w=w*w*(3.-2.*w);
      vec4 a=dot(mod(i,256.),vec2(29.11,43.73))+vec4(0.,29.11,43.73,72.84);
      vec4 r=fract(sin(a)*684.57);
      return mix(mix(r.x,r.y,w.x),mix(r.z,r.w,w.x),w.y);
    }
    float branch(float v,float thickness,float aa){
      return (1.-smoothstep(0.,thickness+aa,abs(fract(v)-.5)))*min(1.,thickness/aa);
    }
    ` +
    s.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float u=fan.x,t=fan.y,id=fan.z;
      float pore=tissue(fan.xy*vec2(15.,33.)+id);
      float stain=tissue(fan.xy*vec2(3.,7.)-id);
      float ripple=.024*(pore-.5)+.065*(stain-.5);
      float d=abs(u-.5)*2.;
      float fork=5.1*t+id*.36+1.41*d+.38*d*d+ripple;
      float twig=2.16*fork+2.91*d+.61*sin(4.*fork)+ripple;
      float line=branch(fork,.012+.029*d,max(.001,fwidth(fork)))*smoothstep(.06,.83,d);
      line+=.75*branch(twig,.032,max(.001,fwidth(twig)))*smoothstep(.17,.58,d)*smoothstep(.12,.83,pore);
      float strand=sin(93.*u+11.*t+9.*ripple)*sin(56.*u+7.*stain);
      float lightPath=0.;
      if(id>.5){
         float margin=t+ripple*.53+.012*sin(u*28.+id);
         float tendon=smoothstep(.55,1.,d);
         float blush=smoothstep(.54,.84,margin)*(1.-smoothstep(.82,.94,margin));
         float hem=smoothstep(.88,.994,margin);
         float tissueLight=.54+.56*stain+.28*pore+.092*strand-.52*line;
         diffuseColor.rgb*=tissueLight;
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.068,.013,.017),hem*.8);
         lightPath=(1.-.84*tendon)*smoothstep(.02,.45,t)*(1.-hem)*
           (.46+blush*.32+.375*stain-.49*line+.066*strand+.127*pore);
      } else {
         diffuseColor.rgb*=.51+.67*stain+.31*pore;
      }
    `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      vec3 viewRay=normalize(vViewPosition);
      float through=clamp(dot((viewMatrix*vec4(0.,-1.,0.,0.)).xyz,viewRay),0.,1.);
      outgoingLight+=lightPath*(.077+.79*through)*vec3(.56,.147,.041);
      outgoingLight+=pow(1.-clamp(dot(normal,viewRay),0.,1.),3.)*vec3(.081,.092,.108);
      #include <opaque_fragment>
    `,
      );
};

// Rest vertices share the skeleton and move in the same pass. Only the
// soft web between the fingers balloons, then ripples as tension releases.
export function articulate(mesh, g, s, panels) {
  mesh.name = 'Drake wing';
  mesh.material = membrane;
  const geo = mesh.geometry,
    pos = geo.attributes.position;
  const rest = pos.array.slice(),
    uv = new Float32Array(rest.length);
  const weights = new Float32Array(pos.count * 5);
  // Fold the elbow behind the shoulder and draw the long fingers
  // together along the flank. The web gathers between the digits.
  const folded = new Float32Array(rest.length);
  let tip = 0;
  for (let j = 0; j < pos.count; j++) {
    const k = j * 3,
      w = j * 5;
    const x = rest[k] * s,
      z = rest[k + 2];
    if (x > s * rest[tip]) tip = k;
    const y = rest[k + 1];
    const arm = clamp(x / 6.6),
      distal = max(0, x - 6.6),
      reach = clamp(distal / 9.2);
    const joint = clamp(x / 2.9),
      wrist = clamp((x - 3.1) / 3.5);
    const pleat = panels[j] ? sin(PI * panels[j][0]) * panels[j][1] : 0;
    // Fold the hand behind the shoulder. The outside digit describes
    // a high arch before returning to the hip. Gather the inner fingers
    // lower so the folded sail reads as a broad scalloped silhouette.
    const front = clamp(1 - (z + 2.69) * 0.109);
    const arch = sin(PI * reach ** 1.57);
    const bow = arm * front * (1 - reach);
    const rear = clamp((z - 1.2) / 7.6);
    // The thumb claw points up and out when the wrist rolls inward.
    const claw = wrist * max(0, -z - 2.78);
    folded[k] =
      s *
      (x * (1 - joint) +
        joint * (2.088 + 0.092 * z + 0.399 * arm - 0.144 * distal + 1.25 * rear) +
        3.787 * bow +
        5.238 * arch * (1 - 0.39 * rear) +
        0.343 * pleat +
        0.523 * claw);
    folded[k + 1] =
      y * 0.923 -
      0.264 * distal -
      0.5 * rear +
      0.233 * pleat +
      (1.718 + 0.173 * s) * bow -
      0.044 * arch -
      0.119 * reach +
      1.512 * joint * (1 - wrist) * (1 - rear) +
      1.19 * sin(PI * arm) * front +
      0.468 * claw;
    folded[k + 2] =
      (z + arm * 2.69) * (0.823 - 0.378 * wrist) +
      wrist * 0.389 +
      distal * 0.57 -
      1.64 * bow -
      0.633 * arch;
    if (panels[j]) {
      const [u, t] = panels[j];
      uv.set(panels[j], k);
      weights[w] = sin(PI * u) * sin(2.54 * t);
      weights[w + 1] = sin(PI * u) * t * t * t;
    } else {
      uv[k] = x * 0.41 + z * 0.18;
      uv[k + 1] = y * 0.52 + z * 0.27;
    }
    weights[w + 2] = clamp((x - 5.61) / 2.05);
    weights[w + 3] = clamp((x - 2.6) / 1.54);
    weights[w + 4] = clamp((2.64 - x) / 1.9) * clamp((z - 0.43) / 2.61);
  }
  geo.setAttribute('web', new T.BufferAttribute(uv, 3));
  pos.setUsage(T.DynamicDrawUsage);
  geo.attributes.normal.setUsage(T.DynamicDrawUsage);
  geo.computeBoundingSphere();
  geo.boundingSphere.radius += 10;
  const inverse = new T.Matrix4(),
    p = new T.Vector3();
  function bend(fore, wrist, pressure, time, tuck) {
    const c = cos(fore),
      d = sin(fore),
      e = cos(wrist),
      f = sin(wrist);
    g.updateMatrix();
    inverse.copy(g.matrix).invert();
    const wake = pressure * 0.66;
    for (let k = 0, w = 0; k < rest.length; k += 3, w += 5) {
      let x = s * rest[k],
        y = rest[k + 1],
        z = rest[k + 2];
      const u = weights[w + 2],
        v = weights[w + 3],
        root = weights[w + 4];
      const flow = time * 7.2 - 0.53 * z - 0.74 * x;
      y += max(0, z + 1.8) * min(1, x * 0.28) * (pressure * 0.064 + 0.009 * sin(flow));
      if (weights[w] > 0) {
        y += weights[w] * (wake + 0.087 * sin(flow - uv[k + 1] * 8.7));
        y += weights[w + 1] * (0.079 + 0.126 * max(-pressure, 0)) * sin(2.11 * flow + uv[k] * 5.74);
      }
      // Roll the wrist first in local space. Flexion at the elbow
      // carries both the wrist and the distal fingers with it.
      if (u > 0) {
        const dx = x - 6.6,
          dy = y - 2.71,
          m = (e - 1) * u,
          n = f * u;
        x += dx * m - dy * n;
        y += dx * n + dy * m;
        z += max(0, rest[k] * s - 5.9) * (0.125 * pressure + 0.115 * min(0, pressure) ** 2);
      }
      if (v > 0) {
        const dx = x - 3.38,
          dy = y - 1.46,
          m = (c - 1) * v,
          n = d * v;
        x += dx * m - dy * n;
        y += dx * n + dy * m;
      }
      // The rear corner attaches to the flank rather than the arm.
      if (root > 0) {
        p.set(rest[k] + s * 1.5, rest[k + 1] + 1.07, rest[k + 2] - 1.72).applyMatrix4(inverse);
        x += root * (p.x * s - x);
        y += root * (p.y - y);
        z += root * (p.z - z);
      }
      pos.array[k] = s * x * (1 - tuck) + folded[k] * tuck;
      pos.array[k + 1] = y * (1 - tuck) + folded[k + 1] * tuck;
      pos.array[k + 2] = z * (1 - tuck) + folded[k + 2] * tuck;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return {
    g,
    bend,
    location(out) {
      out.fromArray(pos.array, tip);
      g.localToWorld(out);
    },
  };
}
