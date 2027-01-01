import * as T from './three.js';
import { origin, mouth, cap, vault } from './sea-cave.js';
import { sections } from './sections.js';

// Closed by the rising sand on the sides and back. Both faces join
// the ledge at the same wavy contour that stops rider and camera.
function overhang() {
  const { surface, finish } = sections();
  function rock(side, steps) {
    surface(
      312,
      steps,
      (s, t) => {
        const x = -2500 + 910 * s;
        const entrance = mouth(x);
        const z = entrance + (1100 - entrance) * t;
        return [origin.x - z, side(x, z), origin.z + x];
      },
      false,
    );
  }
  rock(vault, 245);
  rock(cap, 116);
  surface(
    312,
    28,
    (s, t) => {
      const x = -2500 + 910 * s;
      const z = mouth(x);
      return [origin.x - z, T.MathUtils.lerp(vault(x, z), cap(x, z), t), origin.z + x];
    },
    false,
  );
  return finish();
}
export function grotto(parent, uniforms, light) {
  let roof;
  return (p) => {
    const inRange = p.x < -1880 && p.x > -3410 && p.z > -640 && p.z < 960 && p.depth > 3;
    if (inRange && !roof) {
      const mat = new T.ShaderMaterial({
        uniforms,
        side: T.DoubleSide,
        vertexShader: `varying vec3 P,N;void main(){
          P=position;N=normal;
          gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
        }`,
        fragmentShader:
          light +
          `    varying vec3 P,N;
    void main(){
      vec3 sight=P-cameraPosition;
      float d=length(sight);
      vec3 ray=normalize(sight);
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      vec2 uv=vec2(P.z+.38*P.x,P.y+.55*P.x);
      float fold=noise(uv*.055);
      float grain=noise(uv*3.58);
      float seam=noise(uv*.43+fold*1.1);
      float band=.11*P.y+.017*P.x-.024*P.z+.49*fold+.15*seam;
      float cracks=smoothstep(.04,.17,abs(fract(band)-.5));
      float edge=pow(1.-abs(dot(n,ray)),2.);
      float stratum=.34+.63*fold+.41*grain+.35*seam;
      stratum*=.51+.49*cracks;
      float rim=max(0.,dot(n,normalize(vec3(-.57,-.63,-.52))));
      float ledge=max(.0,dot(n,vec3(.33,.84,.37)));
      vec3 c=vec3(.018,.042,.061)*stratum*(.22+.26*rim+.57*ledge+.08*edge);
      float dark=smoothstep(20.,175.,d);
      c*=.85-.73*dark;
      float inside=smoothstep(2190.,2490.,-P.x);
      float lightwell=exp(-pow(length((P.xz-vec2(-2682.,173.))/vec2(158.,64.)),2.));
      float seamLight=lightwell*(1.-smoothstep(166.,320.,-P.y));
      c+=vec3(.032,.245,.24)*seamLight*(.52+.62*fold+.36*seam);
      float spots=noise(uv*1.1+4.*fold);
      float colony=smoothstep(.51,.78,fold*.63+seam*.37);
      c+=vec3(.023,.31,.34)*colony*(.09+smoothstep(.70,.91,spots))*(.17+.83*inside);
      float haze=.13*smoothstep(18.,175.,d)+.87*smoothstep(182.,mix(353.,474.,inside),d);
      float grooves=sin(.52*P.z+3.8*fold+seam*.63+.12*P.y);
      c*=.89+.21*grooves;
      float point=smoothstep(.61,.85,noise(uv*.053+.1*seam));
      c+=vec3(.008,.04,.052)*point*colony;
      c+=vec3(.003,.009,.018)*stratum*max(0.,n.y+.39);
      vec3 mist=veil(ray);
      c=mix(c,mist,haze*(1.-.63*seamLight));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
`,
      });
      roof = new T.Mesh(overhang(), mat);
      parent.add(roof);
      roof.layers.set(3);
    }
    if (roof) roof.visible = inRange;
  };
}
