import { grotto } from './grotto.js';
import * as T from './three.js';
import { bed } from './ribcage.js';
import { abyss } from './abyss.js';
import { randomStream } from './valley.js';
import { wreck, quay } from './diving.js';
import { longship, gateway, gardens, shoals } from './reef.js';

// Radiance is evaluated in world coordinates on the sand, timber, animals
// and limestone alike. The wave fronts separate at different depths.
const light = `
  uniform float clock;
  uniform vec4 west;
  uniform sampler2D noiseMap;
  float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
  float lace(vec2 p){
    float t=clock*.69;
    p+=vec2(.52*sin(p.y*1.3+t)+.45*sin(.91*p.x-t),.59*cos(1.6*p.x+t)+.29*sin(p.y+t));
    float m=sin(2.2*p.x+t)+.63*sin(2.42*p.y-t)+.54*cos(2.*(p.x+p.y)+t);
    return .12/(.14+abs(m));
  }
  vec3 veil(vec3 ray) {
    float h=smoothstep(-.58,.66,ray.y);
    vec3 result=mix(vec3(.004,.039,.134),vec3(.023,.576,.64),h*h);
    result+=vec3(.008,.069,.093)*clamp(1.+cameraPosition.y/22.,0.,1.);
    float depth=-cameraPosition.y;
    float twilight=smoothstep(12.,85.,depth);
    float midnight=smoothstep(67.,190.,depth);
    vec3 blue=mix(vec3(.001,.005,.038),vec3(.006,.132,.246),h*h);
    vec3 navy=mix(vec3(.0007,.002,.012),vec3(.003,.037,.11),h*h);
    result=mix(result,mix(blue,navy,midnight),twilight);
    // A low, cold band of scattered light above the offshore drop.
    float outer=smoothstep(188.,280.,depth)*smoothstep(1660.,1780.,-cameraPosition.x);
    outer*=(1.-smoothstep(2140.,2250.,-cameraPosition.x))*(1.-smoothstep(265.,385.,abs(cameraPosition.z+10.)));
    result=mix(result, mix(vec3(.0005,.0021,.009),vec3(.003,.081,.139),
      pow(smoothstep(-.29,.64,ray.y),1.49)),outer);
    // The water in the passage is dark. Through its far opening,
    // the scatter from the high fissure picks out the moving silhouettes.
    float depthBand=smoothstep(164.,291.,depth);
    float channel=smoothstep(2030.,2260.,-cameraPosition.x)*(1.-smoothstep(3010.,3150.,-cameraPosition.x))
      *(1.-smoothstep(346.,482.,abs(cameraPosition.z-175.)))*depthBand;
    if(channel>0.){
      float inner=smoothstep(2350.,2505.,-cameraPosition.x);
      float mouth=smoothstep(.47,.96,-ray.x)*(1.-smoothstep(2230.,2470.,-cameraPosition.x));
      float h=smoothstep(-.48,.76,ray.y);
      float glow=inner+.285*mouth;
      vec3 pool=mix(vec3(.0003,.002,.007),vec3(.002,.051,.088),h*h);
      pool+=mix(vec3(.0004,.012,.035),vec3(.008,.229,.27),h*h)*glow;
      vec2 proj=cameraPosition.xz+ray.xz*(118./max(.24,ray.y+.48));
      float grain=noise(proj*.018+clock*.006);
      float silk=noise(proj*vec2(.026,.074)+.32*grain+clock*.009);
      // Bands of scattered light beneath the fissure.
      vec2 high=cameraPosition.xz+ray.xz*clamp((-160.-cameraPosition.y)/max(ray.y,.02),0.,540.);
      float beam=exp(-dot((high-vec2(-2670.,185.))/vec2(186.,75.),(high-vec2(-2670.,185.))/vec2(186.,75.)));
      float shafts=noise(high*vec2(.019,.046)+.27*grain+.003*clock);
      pool+=vec3(.04,.15,.14)*beam*inner*(.2+shafts*shafts)*smoothstep(.12,.7,ray.y);
      pool+=vec3(.002,.065,.072)*glow*(.1+.9*h)*(.24+.76*silk)*grain;
      float exitLight=smoothstep(.71,.995,ray.x)*smoothstep(2190.,2330.,-cameraPosition.x);
      pool+=vec3(.008,.086,.115)*exitLight*(1.-.81*inner)*(.3+h);
      result=mix(result,pool,channel);
    }
    result*=1.-.34*west.y;
    return result;
  }
  vec3 water(vec3 obj,vec3 p,vec3 N) {
    vec3 d=p-cameraPosition;
    float dist=length(d);
    vec3 ray=d/max(.001,dist);
    vec2 uv=p.xz-vec2(.41,.22)*p.y;
    float a=lace(uv*.72);
    float b=lace(uv*.96+vec2(13.5,-8.));
    float topLight=.24+.76*max(0.,dot(N,normalize(vec3(-.46,.79,-.36))));
    float sunspot=noise(uv*.27+vec2(clock*.19,.0));
    float wash=1.-smoothstep(6.,72.,-p.y);
    float dusk=smoothstep(18.,102.,-p.y);
    float deep=smoothstep(50.,148.,-p.y);
    vec3 lit=obj*(vec3(.382,.63,.83)+vec3(.92,.85,.65)*topLight*(.41+sunspot*.64));
    lit*=.82+.56*wash;
    lit+=obj*vec3(.15,.034,.02);
    lit*=.9+.17*noise(p.xz*6.2+vec2(1.86,.23)*p.y);
    lit+=vec3(.79,1.,.85)*topLight*pow(a*.58+b*.48,2.)*wash*(.56+obj*.61);
    // Light scattered by the water turns blue. Warm colors survive only
    // within a few body lengths of the luminous markings on the dragon.
    float nearLight=1.-smoothstep(6.,24.,dist);
    lit*=mix(vec3(1.),vec3(.14,.35,.64),dusk);
    lit*=1.-deep*.58;
    lit+=dusk*nearLight*obj*vec3(.42,.57,.66);
    lit*=1.-.28*west.y;
    vec3 absorb=exp(-vec3(.035,.014,.009)*max(dist-5.,0.));
    float trans=exp(-mix(.00084,.00063,dusk)*dist*dist);
    vec3 mist=veil(ray);
    vec3 c=mix(mist,lit*absorb,trans);
    // The sediment shelf remains faintly visible beneath the skeleton
    // even when seen through the clear water above the channel.
    vec2 basin=(p.xz-vec2(${bed.x.toFixed(1)},${bed.z.toFixed(1)}))/vec2(115.,98.);
    float weight=(1.-smoothstep(.46,1.,length(basin)))*deep*smoothstep(24.,68.,dist);
    float reach=(1.-smoothstep(97.,172.,dist))*(1.-.91*smoothstep(141.,172.,-cameraPosition.y));
    vec3 bedrock=vec3(.006,.016,.028)*(.47+.32*topLight+.36*noise(uv*.51));
    return mix(c,mix(mist,bedrock,reach),weight);
  }`;
const end = `
  #include <colorspace_fragment>
`;

function reefMaterial(uniforms, moving = false, habitat = false) {
  return new T.ShaderMaterial({
    uniforms,
    defines: habitat ? { HABITAT: 1 } : moving ? { SHOAL: 1 } : {},
    side: T.DoubleSide,
    vertexColors: true,
    vertexShader: `
    varying vec3 vC,P,N;
    uniform vec3 feet;
    uniform float clock;
    void main(){
      vec3 pos=position;
      mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
      m*=instanceMatrix;
      // Fold back nearby fronds only within the camera boom. The same
      // clearance works in portrait view, even when looking down a slope.
      vec3 sight=feet+vec3(0.,1.15,0.)-cameraPosition;
      vec3 toRoot=m[3].xyz-cameraPosition;
      float u=clamp(dot(toRoot,sight)/max(.1,dot(sight,sight)),0.,1.);
      float radius=length(toRoot-u*sight);
      float s=length(m[0].xyz);
      float fade=smoothstep(1.85,3.65,length(toRoot));
      float clear=smoothstep(.88*s+.93,1.61*s+1.55,radius);
      #ifdef HABITAT
      pos*=fade*mix(clear,1.,smoothstep(.89,1.,u));
      #else
      pos*=fade;
      #endif
      #endif
      ${moving ? 'pos.x+=smoothstep(.04,.53,pos.z)*sin(clock*10.+pos.z*5.+m[3].x*.62)*.125;' : ''}
      P=(m*vec4(pos,1.)).xyz;
      N=normalize(mat3(m)*normal);
      vC=color;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:
      light +
      `
    varying vec3 vC,P,N;
    uniform vec3 feet;
    void main(){
      #ifdef HABITAT
      vec3 sight=feet+vec3(0.,1.22,0.)-cameraPosition;
      vec3 view=P-cameraPosition;
      float u=dot(view,sight)/max(.1,dot(sight,sight));
      if(length(view)<1.56 || (u>0. && u<.96 && length(view-u*sight)<1.06))discard;
      #endif
      vec3 n=normalize(N);
      vec3 c=water(vC,P,n);
      float d=length(P-cameraPosition);
      float glow=smoothstep(44.,112.,-P.y)*exp(-.0011*d*d);
      float pulse=.82+.18*sin(clock*1.69+P.x*.83+P.z*.4);
      #ifdef HABITAT
        // At depth the warm tips of the fans give way to luminous polyps.
        float tip=smoothstep(.49,.97,vC.r)*(.29+.71*smoothstep(.11,.46,vC.g));
        vec3 color=mix(vec3(.014,.67,.85),vec3(.33,.078,.9),smoothstep(-.4,.57,sin(P.x*.48+P.z*.31)));
        c+=glow*tip*color*pulse;
      #elif defined(SHOAL)
        float stripe=smoothstep(.36,.95,vC.g)*(.16+.84*max(vC.b,vC.r));
        vec3 flash=mix(vec3(.045,.95,.96),vec3(.49,.33,1.),smoothstep(.03,.6,vC.r));
        c+=glow*pulse*flash*stripe;
        // At trench depth, even the nearby shoals lose their warm hues.
        float grey = dot(c,vec3(.24,.61,.15));
        c=mix(c,grey*vec3(.31,.66,.83),smoothstep(42.,79.,-P.y)*.9);
        if(P.x < -1950. && P.x > -3070. && abs(P.z-175.) < 420.)
          c=mix(c,c*vec3(.17,.24,.30),smoothstep(242.,315.,-P.y));
      #else
        c+=exp(-.00093*d*d)*vec3(.04,.82,1.)*smoothstep(.81,1.,vC.g)*smoothstep(.42,.81,vC.b);
      #endif
      gl_FragColor=vec4(c,1.);
      ${end}
    }`,
  });
}

function seaFloor(parent, uniforms, height) {
  const size = 112,
    step = 1.5;
  const ground = new T.PlaneGeometry(size * step, size * step, size, size);
  ground.rotateX(-Math.PI / 2);
  const material = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `varying vec3 P,N;void main(){
      N=normal;P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:
      light +
      `
    varying vec3 P,N;
    void main(){
      vec2 uv=P.xz;
      float mottled=noise(uv*.42)*.41+.32*noise(uv*.11)+.21*noise(uv*1.28)+.06*noise(uv*20.);
      float ripple=sin(uv.x*7.+uv.y*1.5+5.*sin(uv.y*.49)+3.7*noise(uv*.92));
      vec3 sand=mix(vec3(.052,.25,.254),vec3(.92,.792,.476),smoothstep(.22,.69,mottled));
      sand*=.81+.087*ripple+.064*noise(uv*76.);
      float trench=smoothstep(46.,114.,-P.y);
      float strata=.5+.5*sin(1.26*P.y+uv.x*.47+noise(uv*.26)*7.6);
      vec3 slate=mix(vec3(.048,.058,.126),vec3(.46,.51,.58),mottled*strata);
      sand=mix(sand,slate,trench*(.95-.45*smoothstep(.69,.98,N.y)));
      sand*=.42+.58*max(0.,N.y);
      vec3 floorLight=water(sand,P,normalize(N));
      if(P.x < -1980. && P.x > -3050. && P.y < -194. && abs(P.z-175.)<424.){
        vec3 delta=P-cameraPosition;
        float wall=smoothstep(2020.,2220.,-P.x)*smoothstep(194.,305.,-P.y);
        float d=length(delta);
        vec3 basalt=vec3(.003,.011,.022)*(.32+.61*mottled+.47*strata);
        float patches=smoothstep(.53,.81,noise(uv*.064)*.7+mottled*.3);
        basalt+=vec3(.02,.28,.29)*patches*(.08+smoothstep(.64,.92,noise(uv*1.21)));
        vec3 local=mix(veil(normalize(delta)),basalt,1.-smoothstep(131.,309.,d));
        floorLight=mix(floorLight,local,wall*smoothstep(9.,38.,d));
      }
      gl_FragColor=vec4(floorLight,1.);
      ${end}
    }`,
  });
  const mesh = new T.Mesh(ground, material);
  mesh.frustumCulled = false;
  parent.add(mesh);
  const attr = ground.attributes.position;
  let a, b;
  return (x, z) => {
    const i = Math.round(x / 12) * 12,
      j = Math.round((z + 70) / 12) * 12 - 70;
    if (a === i && b === j) return;
    a = i;
    b = j;
    // Keep the same near-field density. Spread the outer rows where
    // sight lines across the basin extend beyond the normal sand patch.
    const wide = Math.abs(a - bed.x) < 320 && Math.abs(b - bed.z) < 310;
    const underArch = a < -1910 && a > -3200 && Math.abs(b - 180) < 585;
    function offset(index) {
      const d = (index - size / 2) * step;
      if (underArch) return d + Math.sign(d) * Math.max(0, Math.abs(d) - 43) ** 2 * 0.16;
      return wide ? d + Math.sign(d) * Math.max(0, Math.abs(d) - 64) ** 2 * 0.29 : d;
    }
    for (let k = 0; k < attr.count; k++) {
      const u = a + offset(k % (size + 1)),
        v = b + offset(Math.floor(k / (size + 1)));
      attr.setXYZ(k, u, height(u, v), v);
    }
    attr.needsUpdate = true;
    ground.computeVertexNormals();
  };
}

function ceiling(parent, uniforms) {
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec3 dir;void main(){
      dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
    }`,
    fragmentShader:
      light +
      `
    varying vec3 dir;
    void main(){
      vec3 ray=normalize(dir);
      float t=clock*.68;
      float up=max(ray.y,.012);
      vec2 p=cameraPosition.xz-cameraPosition.y*ray.xz/up;
      float ripple=noise(p*vec2(.46,1.59)+t*.74);
      float f=noise(p*.28-t*.43);
      float w=noise(p*vec2(.9,3.)+ripple*1.38-t*1.2);
      float sun=length(ray-vec3(-.51,.81,-.28))+.12*(w-.5);
      vec3 top=mix(vec3(.02,.29,.45),vec3(.36,.98,.91),smoothstep(.23,.88,.32*ripple+.24*f+.44*w));
      top+=vec3(.74,1.,.94)*(smoothstep(.62,.93,w*.48+f*.38+ripple*.14)*.69+exp(-sun*6.)*1.8);
      top*=1.-west.y*.5;
      float visible=exp(-max(0.,-cameraPosition.y-12.)*.032);
      float sky=visible*smoothstep(.045,.64,up);
      gl_FragColor=vec4(mix(veil(ray),top,sky),1.);
      ${end}
    }`,
  });
  const mesh = new T.Mesh(new T.SphereGeometry(158, 44, 18), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  parent.add(mesh);
}

function rays(parent, uniforms) {
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `
    varying vec2 U;varying float dist;uniform float clock;
    void main(){
      U=uv;
      vec4 p=instanceMatrix*vec4(position,1.);
      p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+45.,90.)-45.;
      p.x+=(-p.y)*.45+sin(clock*.26+p.z*.45)*.83;
      p.z+=(-p.y)*.23;
      dist=distance(cameraPosition,p.xyz);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader: `
    varying vec2 U; varying float dist;uniform float clock;
    void main(){
      float a=pow(max(0.,sin(U.x*3.14159)),1.9)*smoothstep(0.,.82,U.y);
      a*=smoothstep(1.,9.,dist)*(1.-smoothstep(14.,48.,dist));
      a*=.08+.016*sin(U.x*31.+clock*.24)+.008*sin(U.x*148.+clock*.74);
      gl_FragColor=vec4(.4,.92,.94,a);
    }`,
  });
  const inst = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, 84);
  inst.frustumCulled = false;
  const dummy = new T.Object3D(),
    rng = randomStream(9812);
  for (let i = 0; i < inst.count; i++) {
    const a = rng() * Math.PI * 2;
    dummy.position.set(90 * rng(), -16, 90 * rng());
    dummy.rotation.y = a;
    dummy.scale.set(0.71 + 4 * rng() ** 2, 34, 1);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  parent.add(inst);
}

function bubbles(parent, uniforms) {
  const shape = new T.BufferGeometry(),
    rng = randomStream(9293);
  const seed = new T.Float32BufferAttribute(
    Float32Array.from({ length: 3300 }, () => rng()),
    3,
  );
  shape.setAttribute('position', seed);
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float clock;uniform vec3 feet;uniform vec2 back;
    varying float opacity,ring;
    void main(){
      float t=clock;
      vec3 p;
      ring=step(.951,position.x);
      if(ring>.5){
        float a=fract(position.z+t*.33);
        p=feet+vec3(sin(position.y*136.)*(.69+.25*sin(a*5.)),a*6.+.33,.67*cos(position.y*233.));
        p.xz+=back*(a*3.4+.66);
        opacity=.74*(1.-a);
      }else{
        p=cameraPosition+mod(position*vec3(43.,38.,38.)+vec3(t*.17+sin(position.y*57.+t*.62),t*.36,t*.094)-cameraPosition,38.)-19.;
        opacity=.59*(1.-smoothstep(3.,19.,distance(p,cameraPosition)));
      }
      vec4 v=viewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((ring>.5?46.:9.)*(.86+.94*position.y)/max(1.,-v.z),1.,18.);
    }`,
    fragmentShader: `varying float opacity,ring;
    void main(){
      vec2 uv=gl_PointCoord*2.-1.;
      float r=length(uv);
      float a=ring>.5 ? (.18+.74*smoothstep(.66,.82,r)+.77*(1.-smoothstep(.04,.29,distance(uv,vec2(-.32,-.41))))) : 1.-r;
      gl_FragColor=vec4(.74,1.,1.,a*(1.-smoothstep(.84,1.,r))*opacity);
    }`,
  });
  const mesh = new T.Points(shape, mat);
  mesh.frustumCulled = false;
  parent.add(mesh);
}

// In the dark water the bells give the rider a reference for vertical
// travel. Each floats at a world position, independent of the camera.
function jellyfish(parent, uniforms, height) {
  const pos = [],
    uv = [],
    indices = [],
    rng = randomStream(3731);
  const tau = 2 * Math.PI;
  function strip(cols, rows, vertex) {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const n = pos.length / 3,
          b = n - cols - 1;
        const [x, y, z, u, v] = vertex(i / cols, j / rows);
        pos.push(x, y, z);
        uv.push(u, v);
        if (i && j) indices.push(b - 1, b, n - 1, n - 1, b, n);
      }
  }
  strip(40, 12, (u, v) => {
    const a = u * tau,
      b = v * 1.94;
    const fluted = Math.sin(a * 10) * v ** 4;
    const r = Math.sin(b) * (0.83 + 0.044 * fluted);
    return [r * Math.sin(a), 0.678 * Math.cos(b) + 0.063 * fluted, r * Math.cos(a), u, v];
  });
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14,
      r = i % 2 ? 0.39 : 0.59,
      len = i % 2 ? 2 + rng() : 1.25 + rng() * 0.71;
    strip(4, 12, (u, v) => {
      const radius = r * (1 - 0.35 * v) + 0.046 * Math.sin(v * 9 + a);
      const w = (i % 2 ? 0.062 : 0.026) * (1 - 0.86 * v);
      return [
        radius * Math.sin(a) + w * Math.sin(tau * u),
        -0.096 - len * v,
        radius * Math.cos(a) + w * Math.cos(tau * u),
        u,
        -0.01 - v,
      ];
    });
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  shape.setIndex(indices);
  const mat = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 st;
      varying float phase,opacity,hue;
      uniform float clock;
      void main(){
        st=uv;
        vec3 anchor=instanceMatrix[3].xyz;
        float seed=dot(anchor,vec3(.18,.563,.864));
        phase=clock*1.86+seed;
        hue=.5+.5*sin(seed*24.);
        vec3 q=position;
        float fin=max(-st.y,0.);
        q.xz*=1.+.128*sin(phase-1.7*fin);
        q.xz+=fin*vec2(.29*sin(phase-fin*4.),.18*cos(phase*.86-fin*4.));
        q.y*=1.-.14*sin(phase);
        vec3 p=(instanceMatrix*vec4(q,1.)).xyz;
        p+=vec3(.76*sin(.37*phase),.87*sin(.53*phase)+.19*sin(phase),.42*cos(.32*phase));
        float d=distance(p,cameraPosition);
        opacity=(1.-smoothstep(18.,52.,d))*smoothstep(2.4,6.4,d)*smoothstep(57.,91.,-cameraPosition.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      varying float phase,opacity,hue;
      void main(){
        vec3 tint=mix(vec3(.14,.97,1.),vec3(.76,.32,1.),hue);
        float strength;
        if(st.y<0.){
          strength=.31*(1.+st.y)*(.81+.19*sin(phase+st.y*9.));
        }else{
          float ribs=pow(abs(cos(st.x*31.416)),14.);
          float edge=smoothstep(.86,.99,st.y);
          strength=.057+.135*ribs+.29*edge+.26*(1.-smoothstep(.02,.33,st.y));
          tint+=vec3(.17,.07,.0)*edge;
        }
        gl_FragColor=vec4(tint,opacity*strength*(.84+.16*cos(phase)));
      }`,
  });
  const mesh = new T.InstancedMesh(shape, mat, 256);
  mesh.frustumCulled = false;
  parent.add(mesh);
  const obj = new T.Object3D();
  let previous;
  return (p) => {
    mesh.visible = p.depth > 54;
    if (!mesh.visible) return;
    const i = Math.floor(p.x / 32),
      j = Math.floor(p.y / 32),
      k = Math.floor(p.z / 32);
    const cell = [i, j, k].join('/');
    if (previous === cell) return;
    previous = cell;
    mesh.count = 0;
    for (let x = i - 2; x <= i + 2; x++)
      for (let y = j - 2; y <= j + 2; y++)
        for (let z = k - 2; z <= k + 2; z++) {
          const pick = randomStream(
            (Math.imul(x, 142877) ^ Math.imul(y, 39031) ^ Math.imul(z, 71693)) >>> 0,
          );
          const a = (x + pick()) * 32,
            b = (y + pick()) * 32,
            c = (z + pick()) * 32;
          if (b > -65 || pick() < (b < -230 && a < -1680 ? 0.82 : 0.29)) continue;
          for (let n = 0; n < 4; n++) {
            const u = a + pick() * 15 - 7.5,
              v = b + pick() * 12 - 6,
              w = c + pick() * 15 - 7.5;
            const size = n === 0 ? 1.12 + pick() * 0.84 : 0.45 + pick() * 0.66;
            if (v - height(u, w) < size * 3.6 + 1.1 || mesh.count >= 256) continue;
            obj.position.set(u, v, w);
            obj.scale.setScalar(size);
            obj.rotation.set(pick() * 0.27, pick() * tau, pick() * 0.32);
            obj.updateMatrix();
            mesh.setMatrixAt(mesh.count++, obj.matrix);
          }
        }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

export function undersea(scene, shared, height) {
  const parent = new T.Group();
  const uniforms = {
    clock: shared.clock,
    noiseMap: shared.noiseMap,
    west: shared.west,
    feet: shared.feet,
    back: { value: new T.Vector2() },
  };
  const mat = reefMaterial(uniforms);
  const sand = seaFloor(parent, uniforms, height),
    reef = gardens(parent, reefMaterial(uniforms, false, true), height),
    fish = shoals(parent, reefMaterial(uniforms, true), height);
  ceiling(parent, uniforms);
  rays(parent, uniforms);
  bubbles(parent, uniforms);
  const drift = jellyfish(parent, uniforms, height);
  const hull = new T.Mesh(longship(), mat);
  hull.position.set(wreck.x, height(wreck.x, wreck.z) - 0.63, wreck.z);
  hull.rotation.y = wreck.angle;
  parent.add(hull);
  const gate = gateway();
  for (const i of [-1, 0, 1]) {
    const arch = new T.Mesh(gate, mat),
      x = quay.x + i * quay.spacing;
    arch.position.set(x, height(x, quay.z) + 2.45, quay.z);
    parent.add(arch);
  }
  const cave = grotto(parent, uniforms, light);
  const deep = abyss(parent, uniforms, light);
  parent.traverse((o) => o.layers.set(3));
  scene.add(parent);
  return (p, time) => {
    cave(p);
    deep(p);
    uniforms.back.value.set(-Math.sin(p.yaw), Math.cos(p.yaw));
    sand(p.x, p.z);
    reef(p.x, p.z, p.y);
    drift(p);
    fish(p, time);
  };
}
