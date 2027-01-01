import * as T from './three.js';
const { sin, cos, PI, max, min } = Math;
export const v = (x, y, z) => new T.Vector3(x, y, z);
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function surface() {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.78,
    metalness: 0.14,
  });
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 strata;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nstrata=position;');
    s.fragmentShader =
      `varying vec3 strata;
 float hashS(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);}
 float nS(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hashS(i),hashS(i+vec3(1,0,0)),f.x),mix(hashS(i+vec3(0,1,0)),hashS(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hashS(i+vec3(0,0,1)),hashS(i+vec3(1,0,1)),f.x),mix(hashS(i+vec3(0,1,1)),hashS(i+vec3(1,1,1)),f.x),f.y),f.z);}
 ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
 #include <color_fragment>
 float f=nS(strata*vec3(3.3,7.,3.9))+.55*nS(strata*22.)+.35*nS(strata*57.);
 diffuseColor.rgb*=.62+.39*f;
 `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 outgoingLight+=rim*(vec3(.105,.146,.185)+.16*diffuseColor.rgb);
 #include <opaque_fragment>`,
        );
  };
  return m;
}
const material = surface();
const hot = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
export function clay(parent, glow = false) {
  const xyz = [],
    rgb = [],
    ix = [];
  function point(pos, c, t = 1) {
    const color = typeof c === 'number' ? new T.Color(c) : c;
    xyz.push(pos.x, pos.y, pos.z);
    rgb.push(color.r * t, color.g * t, color.b * t);
    return xyz.length / 3 - 1;
  }
  function tri(a, b, c, color, light = 1) {
    ix.push(point(v(...a), color, light), point(v(...b), color, light), point(v(...c), color, light));
  }
  function quad(i, j, k, l) {
    ix.push(i, j, k, j, l, k);
  }
  // Cubic sweeps run along an anatomical centre line. Radius, underside,
  // and the height of each ridge vary independently around each section.
  function tube(rows, top, bottom = top, n = 10, steps = 3, opts = {}) {
    const spline = new T.CatmullRomCurve3(rows.map((r) => v(...r)));
    const a = new T.Color(top),
      b = new T.Color(bottom);
    const count = (rows.length - 1) * steps;
    let prev, side;
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        j = min(rows.length - 2, Math.floor(i / steps)),
        f = i / steps - j;
      const pos = spline.getPoint(t),
        d = spline.getTangent(t);
      if (!side) side = opts.side ? v(...opts.side) : Math.abs(d.x) < 0.91 ? v(1, 0, 0) : v(0, 0, 1);
      side.addScaledVector(d, -d.dot(side)).normalize();
      const up = d.clone().cross(side).normalize();
      const radius = (k) => (rows[j][k] ?? rows[j][3]) * (1 - f) + (rows[j + 1][k] ?? rows[j + 1][3]) * f;
      const rx = radius(3),
        ry = radius(4),
        ring = [];
      for (let k = 0; k < n; k++) {
        const theta = (2 * PI * k) / n,
          cs = cos(theta),
          sn = sin(theta);
        const contour = 1 + (opts.ridges || 0) * cos(6 * theta) + (opts.ripple || 0) * sin(t * 127);
        const c = opts.color
          ? opts.color(t, cs, sn)
          : a.clone().lerp(b, max(0, min(1, (-cs - 0.08) * 1.9)));
        const pt = pos
          .clone()
          .addScaledVector(side, sn * rx * contour)
          .addScaledVector(up, cs * ry * contour);
        ring.push(point(pt, c, (0.84 + 0.16 * cs) * (opts.light ? opts.light(t, cs, sn) : 1)));
      }
      if (prev)
        for (let k = 0; k < n; k++) {
          const j = (k + 1) % n;
          quad(prev[k], ring[k], prev[j], ring[j]);
        }
      prev = ring;
    }
  }
  function oval(x, y, z, w, h, l, color, n = 10) {
    const rows = [];
    for (let i = 0; i <= 8; i++) {
      const t = (i * PI) / 8;
      rows.push([x, y, z - l * cos(t), 0.0001 + w * sin(t), 0.0001 + h * sin(t)]);
    }
    tube(rows, color, color, n, 1);
  }
  function end() {
    if (!ix.length) return;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    const o = new T.Mesh(geo, glow ? hot : material);
    o.castShadow = !glow;
    o.receiveShadow = !glow;
    parent.add(o);
    return o;
  }
  return { point, tri, quad, tube, oval, end };
}
export function shadow(parent, w, d, opacity = 0.5) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { alpha: { value: opacity } },
    vertexShader:
      'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 st;uniform float alpha;void main(){gl_FragColor=vec4(.035,.024,.046,alpha*pow(max(0.,1.-dot(st,st)),2.));}',
  });
  const g = new T.Mesh(new T.PlaneGeometry(w, d), m);
  g.rotation.x = -PI / 2;
  parent.add(g);
  return g;
}
