import { finish, surface, T, tau } from './wonder-art.js';
import { section } from './relief-sculpt.js';
const { cos, sin, max, pow, abs } = Math;
// Object-space grain stays anchored to moving armor and deforms with the breath.
export function weathered(g, b, scale = 1, lichen = 0) {
  const out = finish(g, b);
  const m = out.material;
  m.customProgramCacheKey = () => 'vik:painted-relief';
  m.onBeforeCompile = (shader) => {
    shader.uniforms.grainScale = { value: scale };
    shader.uniforms.lichen = { value: lichen };
    shader.vertexShader =
      'varying vec3 rockPoint,rockAxis;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  rockPoint=position;rockAxis=normal;`,
      );
    shader.fragmentShader =
      `varying vec3 rockPoint,rockAxis;
  uniform float grainScale,lichen;
  float hStone(vec3 p){
    p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
  }
  float nStone(vec3 p){
   vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec2 u=vec2(0.,1.);
   return mix(mix(mix(hStone(a),hStone(a+u.yxx),f.x),mix(hStone(a+u.xyx),hStone(a+u.yyx),f.x),f.y),
    mix(mix(hStone(a+u.xxy),hStone(a+u.yxy),f.x),mix(hStone(a+u.xyy),hStone(a+1.),f.x),f.y),f.z);
  }\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
   vec3 q=rockPoint*grainScale;
   float broad=nStone(q*.42);
   float grain=nStone(q*vec3(1.7,3.1,1.9)+broad*2.2);
   float grit=nStone(q*9.8+grain);
   float chip=.5*broad+.33*grain+.17*grit;
   float seam=abs(nStone(q*.67+chip*.91)-.51);
   float fade=1.-smoothstep(.14,.8,length(fwidth(q)));
   float crack=(1.-smoothstep(.002,.018+fwidth(seam),seam))*smoothstep(.3,.62,broad)*fade;
   float moss=lichen*smoothstep(.50,.67,chip+.18*rockAxis.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.34,.122)*(.42+grit),moss);
   // Keep mineral veins in masonry. Chitin catches the sky in narrow stripes.
   float warm=smoothstep(.07,.29,diffuseColor.r-diffuseColor.g);
   float mineral=smoothstep(.06,.15,lichen)*(1.-warm);
   float wash=smoothstep(.43,.48,chip)+smoothstep(.58,.61,chip);
   diffuseColor.rgb*=.76+.24*chip+.126*wash-(.15+.34*mineral)*crack;
   diffuseColor.rgb*=vec3(1.02,1.,1.06);
   diffuseColor.rgb+=vec3(.19,.24,.28)*smoothstep(.76,.83,grit)*fade*.34;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
   // Broad cel shadows, a sunlit rim and shorter reflected light on ice.
   vec3 sight=normalize(vViewPosition);
   vec3 key=normalize(mat3(viewMatrix)*vec3(-.59,.72,.31));
   float contour=clamp(abs(dot(normal,sight)),0.,1.);
   float light=dot(normal,key)+.116*(grain-.51);
   float halfLight=smoothstep(-.22,-.16,light);
   float day=smoothstep(.32,.375,light);
   vec3 bounce=mix(vec3(.55,.75,1.09),vec3(.99,1.06,1.12),halfLight);
   outgoingLight*=mix(bounce,vec3(1.19,1.13,1.),day);
   float glint=max(0.,dot(normal,normalize(key+sight)));
   float edge=1.-smoothstep(.075,.36,contour);
   float lit=smoothstep(-.53,.6,light);
   float reflectance=clamp(.1+.8*length(diffuseColor.rgb),0.,1.);
   outgoingLight+=reflectance*(
     vec3(.082,.17,.21)*edge*(.42+1.37*lit)+
     vec3(1.,.86,.57)*(.06*smoothstep(.88,.91,glint)+.28*smoothstep(.978,.99,glint))*(1.-.73*mineral)+
     vec3(.048,.078,.137)*smoothstep(.65,.94,-light));
   outgoingLight*=.34+.66*smoothstep(.031,.125,contour);
   #include <opaque_fragment>`,
        );
  };
  return out;
}
// Horizontal sections run from the back of the skull to the nose.
// Each row gives depth, half-width, underside, crown.
export function visage(b, table, color, ridges = 0) {
  surface(b, 60, 48, color, (u, v) => {
    const z = table[0][0] + (table.at(-1)[0] - table[0][0]) * v;
    const [w, lo, hi] = section(table, z);
    const a = tau * u,
      side = cos(a),
      rise = sin(a);
    const bevel = (f) => Math.sign(f) * pow(abs(f), 0.78);
    return [
      w * bevel(side) * (1 - 0.075 * rise),
      lo + (hi - lo) * (0.5 + 0.5 * bevel(rise)) + ridges * max(0, rise) * cos(a * 10),
      z,
    ];
  });
}
// Keratin ridges follow a parallel-transport frame, including around curled tips.
export function tusk(b, points, radius, color, flutes = 9) {
  const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  const n = 40,
    frames = path.computeFrenetFrames(n, false);
  surface(b, 24, n, color, (u, v) => {
    const i = Math.round(v * n),
      a = tau * u;
    const r =
      radius *
      pow(1 - v, 0.83) *
      (1 + 0.046 * cos(8 * a + 3 * v) + 0.059 * pow(0.5 + 0.5 * cos(v * flutes * tau), 6));
    return path
      .getPointAt(v)
      .addScaledVector(frames.normals[i], r * cos(a))
      .addScaledVector(frames.binormals[i], r * sin(a))
      .toArray();
  });
}
