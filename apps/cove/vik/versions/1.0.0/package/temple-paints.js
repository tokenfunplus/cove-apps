import * as T from './three.js';

const { sin, cos, PI } = Math;

// Pigment and grout are painted once. The projected lighting is anchored
// in world space, so it continues across all three chambers and the gates.
function groundColor(id, r) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext('2d');
  const lake = id === 'lake',
    wood = id === 'wood';
  const swatch = lake
    ? ['#2d4761', '#375477', '#284966', '#365270', '#365f7c']
    : wood
      ? ['#596940', '#5e6e46', '#67734a', '#5e7447', '#687f50']
      : ['#967053', '#90634c', '#84614b', '#936850', '#805742'];
  g.fillStyle = wood ? '#566e3b' : lake ? '#162e54' : '#492e26';
  g.fillRect(0, 0, 1024, 1024);
  const w = wood ? 128 : lake ? 128 : 512,
    h = lake || wood ? 128 : 32;
  for (let y = 0; y < 1024; y += h) {
    for (let x = (y / h) % 2 ? -w / 2 : 0; x < 1024; x += w) {
      g.fillStyle = swatch[Math.floor(r() * swatch.length)];
      g.fillRect(x + 1, y + 1, w - 1, h - 1);
      g.fillStyle = wood ? '#3e612e' : '#fff2d13b';
      g.fillRect(x + 1, y + 1, w - 2, 1.6);
      if (lake) {
        g.fillStyle = '#acded919';
        g.fillRect(x + 1, y, 2, h);
        g.strokeStyle = '#759abe33';
        g.lineWidth = 1;
        g.strokeRect(x + 9, y + 9, w - 18, h - 18);
      }
      if (!wood && !lake) {
        for (let i = 0; i < 29; i++) {
          const a = x + r() * w,
            b = y + r() * h;
          g.fillStyle = r() < 0.4 ? '#ffecb91a' : '#3f20192c';
          g.fillRect(a, b, Math.min(w - a + x, r() ** 3 * 154 + 2), r() * 1.7 + 0.49);
        }
        for (const a of [x + 7, x + w - 6]) {
          g.fillStyle = '#403338';
          g.fillRect(a, y + 6, 3, 3);
          g.fillRect(a, y + h - 8, 3, 3);
        }
      }
    }
  }
  for (let i = 0; i < (wood ? 4200 : 1100); i++) {
    const x = r() * 1024,
      y = r() * 1024,
      b = r() ** 4 * (wood ? 66 : 104) + 2;
    g.fillStyle = wood
      ? ['#b9c44621', '#192f2750', '#44743366', '#ab7b454d', '#66763199'][i % 5]
      : i % 2
        ? '#b1efef14'
        : '#2313321a';
    g.beginPath();
    g.moveTo(x - b, y);
    g.lineTo(x + b * 0.62, y - b * 0.31);
    g.lineTo(x + b, y + b * 0.17);
    g.lineTo(x - b * 0.33, y + b * (wood ? 0.51 : 0.22));
    g.fill();
  }
  for (let i = 0; i < 14500; i++) {
    g.fillStyle = i % 2 ? '#fffac22c' : '#0d14362c';
    g.fillRect(r() * 1024, r() * 1024, r() * 3, 1 + r());
  }
  if (wood)
    for (let i = 0; i < 1300; i++) {
      const x = 1024 * r(),
        y = 1024 * r(),
        a = PI * r(),
        s = 4 + r() * 9;
      g.fillStyle = ['#cad26088', '#fbad49ba', '#4c5f24cc', '#889732ab', '#cd7a398f'][i % 5];
      g.beginPath();
      g.ellipse(x, y, s, s * 0.36, a, 0, 2 * PI);
      g.fill();
      g.strokeStyle = '#61442080';
      g.beginPath();
      g.moveTo(x - cos(a) * s, y - sin(a) * s);
      g.lineTo(x + cos(a) * s, y + sin(a) * s);
      g.stroke();
    }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
  map.repeat.set(4, 10);
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

const light = {
  falls: `
    float rush=smoothstep(-.45,.25,sin(2.*p.y+.52*sin(p.y*5.1)+.85*sin(p.x*4.))+sin(p.x*1.8+uTime*.7));
    outgoingLight*=.92+day*.32+(.08+.12*rush)*grazing;
    outgoingLight+=vec3(.09,.67,.79)*bank*(.32+.5*rush);
    outgoingLight+=vec3(.26,.38,.42)*grazing*(.15+.36*day+.42*rush);
  `,
  lake: `
    float s=sin(p.x*2.09+cos(p.y*2.+uTime*.4)+uTime*.32);
    float h=sin(p.y*3.25-p.x*.51+uTime*.45+sin(p.x*3.8+uTime*.24));
    float lace=smoothstep(0.72,1.,cos(4.*s+3.1*h));
    float tint=.5+.5*sin(p.y*2.3+p.x*1.5+sin(p.y*3.2));
    outgoingLight*=.85+.23*day;
    outgoingLight+=vec3(.05,.53,.84)*(.18+day*.33)*(.09+.23*lace+.53*grazing);
    outgoingLight+=mix(vec3(.96,.14,.5),vec3(.09,.79,1.),tint)*bank*day*.52;
  `,
  wood: `
    float patches=smoothstep(.45,1.05,
      .83*sin(p.x*2.32+sin(3.43*p.y)+.21*sin(uTime*.84+p.x))+
      .51*sin(4.74*p.y-p.x*1.29)+.23*sin(12.21*p.y+sin(p.x*6.7)));
    vec3 amber=vec3(1.,.72,.22);
    outgoingLight*=mix(vec3(.48,.66,.74),vec3(1.49,1.33,.97),.57*day+.76*patches*day);
    outgoingLight+=amber*(patches*day*.25+.19*bank*(.42+.5*cos(p.y*1.55)));
  `,
};

function ground(scene, id, r, time) {
  const mat = new T.MeshLambertMaterial({ map: groundColor(id, r) });
  mat.customProgramCacheKey = () => id + '-floor';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader =
      'varying vec2 floorPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      floorPoint=(modelMatrix*vec4(position,1.)).xz;
    `,
      );
    shader.fragmentShader =
      'varying vec2 floorPoint; uniform float uTime;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 p=floorPoint;
      float w=p.y>-21.?9.:(p.y>-48.?11.:15.);
      float dx=w-abs(p.x);
      float bank=1.-smoothstep(0.,5.,dx+.29*sin(p.y*2.));
      float day=.55+.45*sin(p.y*.92+p.x*.57+.63*sin(p.x*.98+p.y*.27)+sin(.34*uTime)*.1);
      float grazing=pow(clamp(1.-dot(normalize(vViewPosition),normal),0.,1.),3.);
      ${light[id]}
      float nearDoor=min(abs(p.y+19.),abs(p.y+45.));
      float under=(1.-smoothstep(.85,2.5,abs(nearDoor-1.9)))*.44;
      outgoingLight*=1.-under;
      #include <opaque_fragment>
    `,
      );
  };
  const floor = new T.Mesh(new T.PlaneGeometry(36, 96).rotateX(-PI / 2), mat);
  floor.position.z = -39;
  floor.receiveShadow = true;
  scene.add(floor);
}

function luminous(time, source, options = {}) {
  return new T.ShaderMaterial({
    uniforms: { clock: time },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 v;
      varying float depth;
      void main(){
        v=uv;
        vec4 point=modelViewMatrix*vec4(position,1.);
        depth=-point.z;
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader: `uniform float clock; varying vec2 v; varying float depth;
      void main(){
        ${source}
        gl_FragColor.a*=smoothstep(.4,2.,depth)*(1.-smoothstep(30.,63.,depth));
        #include <colorspace_fragment>
      }`,
    ...options,
  });
}

function particles(scene, id, time, r) {
  const n = 800,
    positions = [];
  for (let i = 0; i < n; i++) {
    const z = 3 - 87 * r(),
      w = z > -21 ? 9 : z > -48 ? 11 : 15;
    positions.push((r() - 0.5) * w * 2, r() * 11, z);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const mat = new T.ShaderMaterial({
    uniforms: { clock: time },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock;
      varying float fade;
      void main(){
        vec3 p=position;
        p.x+=.36*sin(clock+p.z);
        p.z+=.32*cos(clock*.53+p.x*1.33);
        p.y=${id === 'lake' ? 'mod(p.y+clock*.51,11.)' : id === 'wood' ? 'p.y+.36*cos(clock*.71+p.x*2.)' : 'mod(p.y-clock*.23,11.)'};
        vec4 point=modelViewMatrix*vec4(p,1.);
        float d=-point.z;
        fade=(.5+.5*sin(clock*2.3+p.z*3.7))*smoothstep(1.1,3.,d)*(1.-smoothstep(13.,31.,d));
        gl_Position=projectionMatrix*point;
        gl_PointSize=clamp(${id === 'wood' ? '118.' : '79.'}/max(.5,d),2.,24.);
      }`,
    fragmentShader: `
      varying float fade;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        ${
          id === 'lake'
            ? `
          float a=1.-smoothstep(.05,.25,abs(r-.64));
          gl_FragColor=vec4(.49,.93,1.,fade*a*.58);
        `
            : `
          float a=pow(max(0.,1.-r),3.)+.42*(1.-smoothstep(.08,.21,r));
          gl_FragColor=vec4(${id === 'wood' ? '1.,.84,.11' : '.61,.94,1.'},a*fade);
        `
        }
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Points(geo, mat));
}

export function templePaints(scene, id, r, time) {
  ground(scene, id, r, time);
  particles(scene, id, time, r);
  const halo = luminous(
    time,
    `
    float f=1.-smoothstep(0.,.49,length(v-.5));
    gl_FragColor=vec4(${id === 'lake' ? '.11,.7,1.' : '1.,.33,.04'},f*f*f*(.51+.05*sin(5.*clock)));
  `,
  );
  const shaft = luminous(
    time,
    `
    float s=v.x+.19*v.y-.11;
    float haze=pow(max(0.,1.-abs(s-.5)*2.6),2.2)*smoothstep(0.,.38,v.y)*(1.-smoothstep(.68,1.,v.y));
    float streak=.72+.08*sin(s*81.+.72*clock)+.09*cos(s*39.-.29*clock)+.14*sin(s*22.+.41*clock);
    gl_FragColor=vec4(${id === 'lake' ? '.16,.8,1.' : id === 'wood' ? '1.,.9,.36' : '.78,1.,.96'},haze*streak*.17);
  `,
  );
  const stream =
    id !== 'falls'
      ? null
      : luminous(
          time,
          `
    float h=v.y+clock*.34+.042*sin(v.x*7.);
    float lane=sin(v.x*62.+.18*cos(h*15.))+sin(v.x*28.+.22*cos(h*9.));
    float split=smoothstep(-.85,1.42,lane+cos(h*26.+sin(v.x*8.)*4.));
    float spindrift=sin(v.x*43.+clock*.93)+sin(v.x*31.-clock*4.8);
    float foam=1.-smoothstep(.03,.16,v.y+.02*spindrift);
    float white=smoothstep(.44,.98,v.y)+foam+.24*split;
    vec3 col=mix(vec3(.025,.48,.55),vec3(.84,1.,1.),clamp(white,0.,1.));
    float edge=smoothstep(.02,.07,min(v.x,1.-v.x)+.008*spindrift);
    gl_FragColor=vec4(col,edge*(.64+.09*lane+.17*split+.24*foam));
  `,
          { blending: T.NormalBlending },
        );
  return { halo, shaft, stream };
}
