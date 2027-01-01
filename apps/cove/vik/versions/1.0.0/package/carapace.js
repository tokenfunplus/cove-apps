import { T, surface } from './wonder-art.js';
import { weathered } from './patina.js';

const { sin, cos, PI, max, min, abs, pow } = Math;
// Elliptical cross sections remain aligned with the outer face of a plate.
// Radius samples are at the control points, not at equal arc lengths.
export function crest(
  b,
  points,
  profile,
  color,
  axis = [0, 1, 0],
  aspect = 0.57,
  ribs = 0.09,
  edges = 12,
  rings = 14,
) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const ref = new T.Vector3(...axis).normalize();
  const temp = new T.Vector3(),
    wide = new T.Vector3(),
    flat = new T.Vector3();
  let o, r, band;
  const shade = b.shade;
  b.shade = (p, n, t) => 0.56 + 0.55 * Math.min(1, t * 4) + 0.18 * t;
  surface(b, edges, rings, color, (u, v) => {
    if (u === 0) {
      const k = v * (profile.length - 1),
        i = min(profile.length - 2, Math.floor(k));
      o = path.getPoint(v);
      const tangent = path.getTangent(v);
      wide.copy(ref).addScaledVector(tangent, -ref.dot(tangent)).normalize();
      flat.crossVectors(tangent, wide);
      r = profile[i] + (profile[i + 1] - profile[i]) * (k - i);
      band = 1 + ribs * 0.56 * pow(0.5 + 0.5 * cos(49 * v + 3 * v * v), 5);
    }
    const a = u * PI * 2,
      l = sin(a),
      m = cos(a);
    const flute = 1 + ribs * (0.62 * cos(6 * a + v) + 0.27 * cos(11 * a - 2 * v));
    const d = aspect * r * band * l * (0.82 + 0.35 * (1 - abs(m)));
    return temp
      .copy(o)
      .addScaledVector(wide, r * flute * band * m)
      .addScaledVector(flat, d * flute)
      .toArray();
  });
  b.shade = shade;
}
// Wind-scoured high points pick up snow. Broken strata stay in model space
// when the limbs move. The distinct light and shadow bands come from patina.
export function armor(g, b, scale, frost = 0.5) {
  const mesh = weathered(g, b, scale);
  const mat = mesh.material,
    compile = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => 'vik:alpine-armor-v1';
  mat.onBeforeCompile = (shader) => {
    compile(shader);
    shader.uniforms.rime = { value: frost };
    shader.fragmentShader =
      'uniform float rime;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 axis=normalize(rockAxis);
    float slab=dot(q,vec3(-.62,1.73,.29))+.92*grain+1.83*broad;
    float layers=smoothstep(.35,.79,sin(13.*slab+grit*2.))*fade;
    float broken=smoothstep(.51,.65,grain*.62+broad*.38);
    float soot=smoothstep(.25,.74,chip);
    float band=smoothstep(.14,.17,light);
    vec3 tint=mix(vec3(.54,.72,.99),vec3(1.13,1.09,1.01),band);
    outgoingLight*=tint*(.91+.16*soot+.045*layers+.11*broken-.44*crack);
    float roughEdge=smoothstep(.8,.96,glint+grit*.081-.06);
    outgoingLight+=vec3(.07,.094,.118)*roughEdge*(.31+.4*layers);
    float shelf=smoothstep(.44,.88,axis.y);
    float dust=rime*shelf*smoothstep(.47,.67,.61*broad+.26*grain+.13*grit);
    outgoingLight=mix(outgoingLight,vec3(.55,.75,.91)*(.57+.42*day),dust);
    outgoingLight+=vec3(.027,.062,.085)*edge*lit*(.5+.5*broken);
    // Thin cold edge light separates the dark horns from the crown.
    float plateEdge=(1.-smoothstep(.12,.28,contour))*smoothstep(.048,.104,contour);
    float facets=smoothstep(.678,.71,light+.058*(grain-.5));
    outgoingLight+=plateEdge*vec3(.043,.079,.128)*(.19+.81*lit);
    outgoingLight+=facets*vec3(.066,.052,.033)*(.23+.77*reflectance);
    outgoingLight*=.88+.12*smoothstep(-.27,-.224,light);
    #include <opaque_fragment>`,
      );
  };
  return mesh;
}
