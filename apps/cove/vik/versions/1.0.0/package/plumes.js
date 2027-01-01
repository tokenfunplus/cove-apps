import * as T from './three.js';

const { PI, sin, abs, hypot } = Math;

// Each quill has a ridged spine and two cambered vanes. Their roots overlap
// under a section of woven scarf. Everything moves in the traveler's frame.
function plumage() {
  const positions = [],
    ink = [],
    indices = [];
  function strip(s, kind, number, point, count = 20) {
    const start = positions.length / 3;
    for (let i = 0; i <= count; i++) {
      for (let j = 0; j <= 6; j++) {
        const u = i / count,
          v = j / 3 - 1;
        const [x, y, z] = point(u, v);
        positions.push(x * s, y, z);
        ink.push(u, v, kind, number);
        const k = start + i * 7 + j;
        if (i && j) indices.push(k - 8, k - 1, k, k - 8, k, k - 7);
      }
    }
  }
  for (const s of [-1, 1]) {
    function feather(layer, i, x, y, z, X, Y, Z, width, curve) {
      const dx = X - x,
        dy = Y - y,
        length = hypot(dx, dy);
      strip(s, layer, i, (u, v) => {
        const sweep = sin(PI * u);
        const taper = (1 - u) ** 0.57 * (0.4 + 2.06 * u);
        const half = width * taper;
        const f = half * v + curve * sweep;
        return [
          x + dx * u - (dy * f) / length,
          y + dy * u + (dx * f) / length,
          z + (Z - z) * u + (0.033 - 0.042 * v) * sweep - abs(v) * half * 0.37,
        ];
      });
    }
    // The primaries turn skyward near the wingtips. Shorter secondaries
    // curve down and back, leaving air between the hand and the last quill.
    const tips = [
      [2.96, 0.94, 0.43, 0.13, -0.123],
      [2.95, 0.58, 0.62, 0.167, -0.122],
      [2.85, 0.29, 0.84, 0.173, -0.087],
      [2.68, 0.043, 1.03, 0.179, -0.053],
      [2.44, -0.139, 1.15, 0.17, -0.024],
      [2.18, -0.248, 1.22, 0.168, 0.001],
      [1.91, -0.304, 1.24, 0.166, 0.023],
      [1.65, -0.35, 1.23, 0.165, 0.036],
      [1.394, -0.372, 1.15, 0.16, 0.058],
      [1.15, -0.369, 1.044, 0.157, 0.061],
      [0.92, -0.323, 0.93, 0.15, 0.047],
      [0.71, -0.289, 0.8, 0.13, 0.051],
    ];
    function spine(u) {
      return [
        0.06 + 2.39 * u,
        0.053 + 0.713 * u + 0.202 * sin(u * PI) - 0.023 * sin(u * 2 * PI),
        0.115 + 0.315 * Math.sqrt(u) + 0.066 * sin(PI * u),
      ];
    }
    tips.forEach(([x, y, z, width, curve], i) => {
      const u = i / 11;
      const [a, b, c] = spine(0.644 - 0.563 * u);
      feather(0, i, a, b - 0.042, c - 0.081, x, y + 0.125, z - 0.13, width, curve);
    });
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const [x, y, z] = spine(0.559 - 0.485 * u);
      feather(
        1,
        i,
        x,
        y - 0.037,
        z - 0.012,
        2.31 - 1.76 * u,
        0.61 - 0.66 * sin(u * PI * 0.49) ** 0.81,
        0.683 + 0.19 * sin(2.3 * u),
        0.153 - 0.034 * u,
        -0.065 + 0.116 * u,
      );
    }
    // A wide bias-cut strip of wool, widening at the elbow.
    for (const face of [-1, 1]) {
      strip(
        s,
        2,
        0,
        (u, v) => {
          const f = sin(PI * u),
            w = (0.047 + 0.142 * f) * (1 - u ** 5);
          const [x, y, z] = spine(u);
          const back = face < 0 ? -0.105 - 0.085 * f : 0.084 * f - 0.15 * w * abs(v);
          return [x - 0.06 * v * f, y + v * w, z + back - w * 0.34 * v];
        },
        44,
      );
    }
    // Enamel cabochon with a kite-shaped bezel.
    strip(
      s,
      3,
      0,
      (u, v) => {
        const a = 2 * u - 1,
          b = v * (1 - abs(a));
        return [
          1.25 + 0.212 * a - 0.045 * b,
          0.615 + 0.064 * a + 0.153 * b,
          0.532 + 0.081 * (1 - abs(b) - abs(a)),
        ];
      },
      10,
    );
    // A filament follows each outermost quill, sharing its root motion.
    for (let j = 0; j < 2; j++) {
      const [x, y, z] = tips[j];
      strip(s, 5, j, () => [x, y + 0.125, z - 0.13], 26);
    }
    // A bifurcated selvedge streams behind the figure.
    for (let i = 0; i < 2; i++) {
      strip(
        s,
        4,
        i,
        (u, v) => {
          const width = (0.048 - 0.019 * i) * (0.37 + sin(PI * u) ** 0.4) * (1 - u ** 5);
          return [
            0.205 + 0.45 * u + 0.185 * sin(5 * u) + 0.17 * i * u + width * v,
            0.1 - 0.464 * u + 0.09 * sin(4.7 * u) + 0.123 * u * i + v * width * 0.72,
            0.195 + (2.08 - 0.44 * i) * u,
          ];
        },
        36,
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('weave', new T.Float32BufferAttribute(ink, 4));
  g.setIndex(indices);
  return g;
}

function silk() {
  const uniforms = {
    clock: { value: 0 },
    spread: { value: 0 },
    lift: { value: 0 },
    dive: { value: 0 },
    bank: { value: 0 },
    speed: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    side: T.DoubleSide,
    vertexShader: `
  attribute vec4 weave;
  uniform float clock, spread, lift, dive, bank, speed;
  varying vec4 design;
  varying float span;
  void main(){
    float side=sign(position.x);
    vec3 p=position;
    float f=abs(p.x)/3.;
    float t=clock*3.+.26*side;
    float edge=smoothstep(.04,.87,p.z);
    if(weave.z>3.5&&weave.z<4.5){
      float u=weave.x;
      p.y+=u*(.178*sin(t*1.71-7.*u+weave.w*.45)+lift*.41-dive*.49);
      p.x+=u*(.117*cos(t*1.31-6.*u)+.279*bank);
    } else {
      p.y+=f*(.106*sin(t-2.6*f)+.24*lift+.15*side*bank)+edge*(.066*sin(t*2.7-4.*f-p.z*5.)+.13*lift);
      p.z+=.08*f*sin(t*.88+f*5.);
    }
    // Fold from the wrist first, then bring the entire sail aft.
    float fold=mix(1.46,dive*(1.09+.19*f),spread);
    float c=cos(fold),s=sin(fold);
    p.x=p.x*c;
    p.z=p.z*(1.-.51*abs(s))+s*f*2.24;
    p.y=p.y*(1.-.25*dive)+f*(1.-spread)*1.22;
    if(weave.z>4.5){
      float u=weave.x;
      float tail=u*(.55+.45*speed)*(1.-.34*weave.w);
      float w=weave.y*(.067-.023*weave.w)*(1.-u);
      p.x+=side*w+tail*(.064*side*sin(t*1.3-u*6.)-.27*u*bank);
      p.y+=w*.71-tail*(.26+.75*lift-1.09*dive+.066*sin(2.*t-u*5.));
      p.z+=tail*(1.81+.82*speed);
    }
    p*=.09+.91*spread;
    design=weave;
    span=f;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
    fragmentShader: `
  uniform float clock,spread,lift,speed;
  varying vec4 design;
  varying float span;
  float below(float p,float edge){
    float w=clamp(fwidth(p)*.56,.003,.14);
    return 1.-smoothstep(edge-w,edge+w,p);
  }
  void main(){
    float u=design.x,v=design.y,b=abs(v),layer=design.z,i=design.w;
    vec3 wine=vec3(.248,.018,.043), scarlet=vec3(.87,.052,.018);
    vec3 ink=vec3(.044,.015,.045), teal=vec3(.018,.16,.208);
    vec3 gold=vec3(1.,.493,.061), ivory=vec3(1.25,.92,.495);
    float glint=pow(max(0.,cos(6.283*(span*1.42-clock*.32+u*.081))),20.);
    vec3 burn=mix(gold,ivory,.32+glint*.61+lift*.24);
    float alpha=1.;
    vec3 col;
    if(layer<1.5){
      float longFeather=1.-step(.5,layer);
      float slash=u-.094*b;
      float fleck=.044*sin(i*1.71);
      float fire=smoothstep(.36,.91,slash+fleck)*longFeather;
      col=mix(wine,scarlet,smoothstep(.14,.74,slash+fleck));
      col=mix(col,mix(gold,ivory,smoothstep(.76,1.,u)),fire);
      col*=.94+.16*step(v,0.)-.13*b+.078*sin(21.*slash);
      col=mix(col,wine,(1.-below(b,.887))*(1.-fire));
      float quill=below(b,.043)*smoothstep(.24,.81,u);
      float chevron=below(abs(slash-.68),.025)+below(abs(slash-.756),.011);
      col=mix(col,burn,clamp(.81*quill+chevron*(1.-.65*longFeather),0.,1.));
      col=mix(col,ivory,.87*below(u,.85)*below(b,.057)*below(abs(u-.602)+.58*b,.094));
      col+=.37*glint*fire+ivory*lift*.25*u;
      float dots=below(abs(v+.39)+abs(u-.768)*4.,.13)+below(abs(v+.39)+abs(u-.845)*5.,.09);
      col=mix(col,ivory*1.32,dots*longFeather);
      alpha=.964-.136*fire-.099*longFeather;
      if(b>.947&&longFeather>.5){col=burn;alpha=.95;}
    }else if(layer<2.5){
      // Gilt warp, ink piping and an interlocking diamond border.
      col=mix(ink,scarlet,below(b,.977));
      col=mix(col,burn,below(b,.862));
      col=mix(col,wine,below(b,.718));
      col=mix(col,teal,below(b,.58));
      float k=abs(fract(u*7.5+.16)-.5)*2.;
      float braid=abs(k+b*1.79-.89);
      float knots=below(braid,.089)+below(abs(braid-.29),.053);
      col=mix(col,burn,below(b,.642)*clamp(knots,0.,1.));
      col=mix(col,ivory,below(k+2.4*b,.34));
    }else if(layer<3.5){
      float d=abs(2.*u-1.)+b*(1.-abs(2.*u-1.));
      col=mix(ink,burn,below(d,.923));
      col=mix(col,teal,below(d,.672));
      col=mix(col,vec3(.08,.89,.98),below(d,.445));
      col=mix(col,ivory,below(d,.294));
    }else if(layer>4.5){
      float spark=pow(max(0.,cos(6.283*(u*1.89-clock*2.+i*.47))),14.);
      col=mix(gold,ivory,.66+spark*.34);
      alpha=(.54+.41*speed+.25*lift)*(1.-u)*(1.-u)*(.33+.62*below(b,.19)+.5*spark)*(1.-b);
      if(alpha<.025)discard;
    }else{
      col=mix(mix(scarlet,gold,i),ivory,smoothstep(.52,1.,u));
      col=mix(col,burn,1.-below(b,.737));
      alpha=.96-.67*smoothstep(.6,1.,u);
    }
    gl_FragColor=vec4(col,alpha*smoothstep(.02,.37,spread));
    #include <colorspace_fragment>
  }`,
  });
  material.forceSinglePass = true;
  return material;
}

export function makePlumes(torso) {
  const fan = new T.Mesh(plumage(), silk());
  fan.position.set(0, 0.47, 0.11);
  fan.visible = false;
  fan.frustumCulled = false;
  fan.name = 'Scarf wings';
  torso.add(fan);
  const u = fan.material.uniforms;
  return (state, t, lean) => {
    const open = state.wings ?? 0;
    fan.visible = open > 0.025;
    if (!fan.visible) return;
    u.clock.value = t;
    u.speed.value = Math.min(1, (state.speed ?? 0) / 29);
    u.spread.value = open;
    u.lift.value = state.lift ?? 0;
    u.bank.value = state.bank ?? 0;
    u.dive.value = state.dive ?? 0;
    fan.rotation.x = lean - 0.084 * u.dive.value;
  };
}
