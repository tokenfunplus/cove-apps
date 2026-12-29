// The cabinet shares one indexed brass mesh. A cross-section controls each
// turned part's silhouette and the variation between patina and polished cuts.
const T = window.THREE;
const pi = Math.PI;

function forge() {
  const vertices = [],
    tones = [],
    indices = [],
    finish = [],
    normals = [];
  function point(x, y, z, tone, brushed = 0) {
    vertices.push(x, y, z);
    tones.push(tone);
    finish.push(brushed);
  }
  function strip(rows, count, emit, reverse = false) {
    const start = tones.length;
    rows.forEach((row, j) => {
      const tangent = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
      const up = tangent(rows[j - 1] || row, row);
      const down = tangent(row, rows[j + 1] || row);
      const slope = !j ? down : j === rows.length - 1 ? up : (up + down) / 2;
      for (let i = 0; i <= count; i++) {
        emit(row, i, Math.cos(slope), -Math.sin(slope));
        if (!j || !i) continue;
        const v = start + j * (count + 1) + i;
        const a = v - count - 2,
          b = v - 1,
          c = a + 1;
        if (reverse) indices.push(a, c, b, b, c, v);
        else indices.push(a, b, c, b, v, c);
      }
    });
  }
  // A round-over continues along the entire perimeter, including its corners.
  function molding(rows) {
    strip(rows, 44, ([y, w, d, r, tone], i, out, vertical) => {
      const q = Math.floor((i % 44) / 11);
      const angle = ((q + (i % 11) / 10) * pi) / 2;
      normals.push(out * Math.cos(angle), vertical, out * Math.sin(angle));
      point(
        (q === 0 || q === 3 ? 1 : -1) * (w - r) + r * Math.cos(angle),
        y,
        (q < 2 ? 1 : -1) * (d - r) + r * Math.sin(angle),
        tone,
      );
    });
  }
  function turn(x, y, rows, half = false, count = 48) {
    strip(
      rows,
      count,
      ([z, radius, tone, grain = 0], i, out, axial) => {
        const a = ((half ? pi : 2 * pi) * i) / count;
        if (grain === -1 && i % 2 === 0) {
          radius -= 0.012;
          tone *= 0.45;
        }
        normals.push(out * Math.cos(a), out * Math.sin(a), axial);
        point(
          x + radius * Math.cos(a),
          y + radius * Math.sin(a),
          z,
          tone,
          grain > 0 ? 0.44 + 0.36 * Math.cos(2 * a + 1.2) + 0.18 * Math.cos(6 * a) : 0,
        );
      },
      true,
    );
  }
  function sideFastener(side, z) {
    const rows = [
      [5.12, 0.115, 0.16],
      [5.15, 0.115, 0.5],
      [5.164, 0.094, 1.24],
      [5.169, 0.078, 0.37],
      [5.18, 0.073, 0.92],
      [5.195, 0.001, 0.7],
    ];
    strip(
      rows,
      20,
      ([x, radius, tone], i, out, axial) => {
        const a = (pi * i) / 10;
        normals.push(side * axial, out * Math.sin(a), -side * out * Math.cos(a));
        point(side * x, -0.778 + radius * Math.sin(a), z - side * radius * Math.cos(a), tone);
      },
      true,
    );
  }
  function mesh(parent, material) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('polish', new T.Float32BufferAttribute(tones, 1));
    geometry.setAttribute('radial', new T.Float32BufferAttribute(finish, 1));
    geometry.setIndex(indices);
    geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    const object = new T.Mesh(geometry, material);
    parent.add(object);
    return object;
  }
  return { molding, turn, sideFastener, mesh };
}

function brass() {
  // Tileable brushed grain. Mip filtering prevents sparkles at panel scale.
  const bytes = new Uint8Array(256 * 256);
  let seed = 123;
  for (let i = 0; i < bytes.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    bytes[i] = seed >>> 24;
  }
  const noise = new T.DataTexture(bytes, 256, 256, T.RedFormat);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.minFilter = T.LinearMipmapLinearFilter;
  noise.magFilter = T.LinearFilter;
  noise.generateMipmaps = noise.needsUpdate = true;
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { grain: { value: noise } },
    vertexShader: `attribute float polish,radial;
      varying vec3 v,n; varying float p,k;
      void main(){
        v=(modelMatrix*vec4(position,1.)).xyz;
        n=normal; p=polish; k=radial;
        gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
      }`,
    fragmentShader: `uniform sampler2D grain;
      varying vec3 v,n; varying float p,k;
      float lobe(float d,float w){
        float aa=min(1.,fwidth(d));
        return inversesqrt(1.+aa*aa*w*.02)/(1.+d*d*w);
      }
      void main(){
        vec3 N=normalize(n), eye=normalize(cameraPosition-v);
        vec3 r=reflect(-eye,N);
        vec2 surface=vec2(v.x+v.z,v.y+v.z*.042);
        float patina=texture2D(grain,surface*.073).r;
        float flecks=texture2D(grain,surface*.25).r;
        float brush=texture2D(grain,surface*vec2(.023,.54)).r;
        float wear=.11*(patina-.5)+.16*(flecks-.5)+.12*(brush-.5);
        // A warm strip light, a skylight and two window reflections.
        float t=r.x+.36*r.z+.042*v.x-.033*v.y;
        float s=.25+.31*max(0.,r.y)+.075*max(0.,-r.x);
        s+=1.05*lobe(r.y-.54,74.)+.57*lobe(r.y+.68,164.);
        s+=.48*lobe(t-.59,72.)+.53*lobe(t+.17,160.);
        s+=.31*lobe(r.z-.42,110.)+.34*lobe(r.x+.79,50.);
        s+=.10*sin(3.8*t+1.)+.06*cos(7.*t-1.);
        float edge=pow(max(0.,1.-abs(dot(eye,N))),3.);
        float shade=smoothstep(-1.10,-.86,v.y)*(1.-smoothstep(-.62,-.46,v.y));
        float value=p*(s+.07+wear+.24*edge+shade*.022);
        if(v.z>3.74 && v.z<3.81){
          float radial=distance(vec2(abs(v.x),v.y),vec2(2.98,-.785));
          value*=.4+.6*smoothstep(.375,.56,radial);
          value*=.36+.64*smoothstep(1.54,1.81,length(v.xy+vec2(0.,1.135)));
        }
        value+=k*p*(.18+.84*max(0.,eye.z));
        value+=smoothstep(.72,.97,patina)*max(0.,flecks-.47)*.55;
        vec3 c=mix(vec3(.061,.036,.031), vec3(.82,.49,.17),smoothstep(.03,1.1,value));
        c+=vec3(.165,.355,.426)*smoothstep(.87,1.67,value);
        c+=vec3(.0,.15,.34)*smoothstep(1.44,2.32,value);
        c+=vec3(.025,.042,.078)*max(0.,r.y);
        gl_FragColor=vec4(c,1.);
      }`,
  });
}

function cabinetBase(scene) {
  const b = forge();
  b.molding([
    [-1.48, 5.08, 3.73, 0.28, 0.12],
    [-1.44, 5.15, 3.79, 0.3, 0.21],
    [-1.4, 5.16, 3.8, 0.3, 0.35],
    [-1.38, 5.23, 3.86, 0.32, 0.7],
    [-1.35, 5.27, 3.9, 0.34, 1.1],
    [-1.32, 5.28, 3.91, 0.35, 0.95],
    [-1.2, 5.28, 3.91, 0.35, 0.82],
    [-1.16, 5.27, 3.9, 0.34, 1.2],
    [-1.13, 5.23, 3.86, 0.33, 1.58],
    [-1.12, 5.17, 3.8, 0.31, 0.72],
    [-1.09, 5.16, 3.79, 0.3, 1.16],
    [-1.07, 5.14, 3.77, 0.28, 1.13],
    [-1.06, 5.13, 3.76, 0.27, 0.33],
    [-1.02, 5.13, 3.76, 0.27, 0.59],
    [-0.55, 5.13, 3.76, 0.27, 0.74],
    [-0.52, 5.13, 3.76, 0.27, 0.38],
    [-0.5, 5.15, 3.78, 0.29, 1.06],
    [-0.48, 5.16, 3.79, 0.3, 1.42],
    [-0.45, 5.16, 3.79, 0.3, 0.73],
    [-0.435, 5.13, 3.76, 0.27, 0.46],
    [-0.39, 5.13, 3.76, 0.27, 0.88],
    [-0.34, 5.13, 3.76, 0.27, 1.05],
    [-0.3, 5.11, 3.74, 0.25, 1.52],
    [-0.28, 5.075, 3.705, 0.21, 0.88],
    [-0.28, 4.95, 3.58, 0.19, 0.45],
  ]);
  // Stepped bronze case and inner bevel for the recessed porcelain scale.
  b.turn(
    0,
    -1.135,
    [
      [3.57, 1.61, 0.2],
      [3.78, 1.65, 0.32],
      [3.91, 1.65, 0.65],
      [3.97, 1.64, 1.12],
      [4.01, 1.61, 1.56],
      [4.03, 1.575, 1.14],
      [4.03, 1.54, 0.57],
      [4.05, 1.52, 0.87],
      [4.075, 1.49, 1.44],
      [4.075, 1.46, 1.1],
      [4.064, 1.445, 0.35],
      [4.02, 1.427, 0.17],
      [4.009, 1.408, 1.28],
      [4.002, 1.388, 0.42],
      [3.94, 1.388, 0.19],
    ],
    true,
    84,
  );
  for (const side of [-1, 1]) {
    const x = side * 2.98;
    b.sideFastener(side, 3.2);
    b.sideFastener(side, -3.2);
    b.turn(
      x,
      -0.785,
      [
        [3.747, 0.407, 0.3],
        [3.796, 0.408, 0.26],
        [3.83, 0.397, 0.55],
        [3.85, 0.375, 1.1],
        [3.86, 0.36, 1.38],
        [3.88, 0.337, 0.48],
        [3.895, 0.325, 0.19],
        [3.904, 0.303, 0.46],
        [3.93, 0.31, 1.36],
        [3.96, 0.318, 1.02, -1],
        [4.044, 0.318, 0.89, -1],
        [4.069, 0.31, 1.1],
        [4.09, 0.292, 1.6],
        [4.09, 0.275, 0.62],
        [4.104, 0.262, 0.8, 1],
        [4.113, 0.24, 0.86, 1],
        [4.116, 0.04, 0.77, 1],
        [4.118, 0.002, 0.93],
      ],
      false,
      96,
    );
    for (const bolt of [1.94, 4.7]) {
      b.turn(
        side * bolt,
        -0.78,
        [
          [3.75, 0.07, 0.16],
          [3.78, 0.07, 0.7],
          [3.796, 0.05, 1.04],
          [3.8, 0.001, 0.95],
        ],
        false,
        16,
      );
    }
  }
  b.turn(0, -1.01, [
    [4.014, 0.174, 0.2],
    [4.078, 0.171, 0.64],
    [4.108, 0.151, 1.12],
    [4.12, 0.13, 0.76],
    [4.123, 0.118, 0.39],
    [4.13, 0.09, 1.46],
    [4.15, 0.075, 0.81],
    [4.155, 0.001, 0.57],
  ]);
  return b.mesh(scene, brass());
}

function gauge(scene, faceTexture) {
  const face = new T.CircleGeometry(1.395, 84, 0, pi);
  const uv = face.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 2 - 1);
  const porcelain = new T.Mesh(face, new T.MeshBasicMaterial({ map: faceTexture }));
  porcelain.position.set(0, -1.135, 3.963);
  scene.add(porcelain);
  const hand = new T.Group();
  hand.position.set(0, -1.01, 4.01);
  scene.add(hand);
  const needle = new T.Shape();
  needle.moveTo(-0.057, 0);
  needle.lineTo(-0.025, 1.05);
  needle.lineTo(0, 1.18);
  needle.lineTo(0.025, 1.05);
  needle.lineTo(0.057, 0);
  needle.closePath();
  const pointer = new T.Mesh(
    new T.ExtrudeGeometry(needle, {
      depth: 0.02,
      bevelSegments: 1,
      bevelSize: 0.008,
      bevelThickness: 0.01,
    }),
    [new T.MeshBasicMaterial({ color: 0x301a10 }), new T.MeshBasicMaterial({ color: 0xdc9036 })],
  );
  hand.add(pointer);
  const shade = new T.Mesh(
    new T.ShapeGeometry(needle),
    new T.MeshBasicMaterial({ color: 0x3f1e15, transparent: true, opacity: 0.27, depthWrite: false }),
  );
  shade.position.set(0.037, -0.035, -0.042);
  hand.add(shade);
  const lip = new T.Mesh(
    new T.CylinderGeometry(0.046, 0.046, 3.24, 16),
    new T.MeshPhongMaterial({ color: 0xa86a2c, specular: 0xffe4ac, shininess: 12 }),
  );
  lip.rotation.z = pi / 2;
  lip.position.set(0, -1.132, 4.005);
  scene.add(lip);
  return hand;
}

function crystal(scene, glow) {
  // Sweep a true circular bevel around the glass. Subdivisions concentrate
  // along the edges, leaving the flat regions as large uninterrupted quads.
  const size = new T.Vector3(5.102, 3.362, 3.706);
  const radius = 0.207;
  const box = new T.BoxGeometry(2, 2, 2, 15, 15, 15);
  const { position, normal } = box.attributes;
  const u = new T.Vector3(),
    center = new T.Vector3(),
    inner = size.clone().addScalar(-radius);
  for (let i = 0; i < position.count; i++) {
    u.fromBufferAttribute(position, i);
    center.set(Math.sign(u.x), Math.sign(u.y), Math.sign(u.z)).multiply(inner);
    for (const axis of ['x', 'y', 'z']) {
      const v = u[axis];
      u[axis] = Math.sign(v) * Math.max(0, (Math.abs(v) * 15 - 1) / 14);
    }
    u.normalize();
    normal.setXYZ(i, u.x, u.y, u.z);
    u.multiplyScalar(radius).add(center);
    position.setXYZ(i, u.x, u.y, u.z);
  }
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { size: { value: size } },
    vertexShader: `varying vec3 p,v,n;
      void main(){
        p=position; v=(modelMatrix*vec4(position,1.)).xyz; n=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
      }`,
    fragmentShader: `varying vec3 p,v,n;
      uniform vec3 size;
      float strip(float t,float w){return 1./(1.+t*t*w);}
      void main(){
        vec3 eye=normalize(cameraPosition-v),N=normalize(n);
        vec3 r=reflect(-eye,N);
        vec3 d=max(size-abs(p),vec3(0.));
        float edge=max(min(d.x,d.z),min(max(d.x,d.z),d.y));
        float facing=clamp(dot(N,eye),0.,1.);
        float fr=pow(1.-facing,3.);
        float corner=1.-smoothstep(.1,.89,max(max(d.x,d.y),d.z));
        float rim=1.-smoothstep(.074,.254,edge);
        float bevel=1.-smoothstep(.035,.117,edge);
        float band=strip(edge-.183,2200.);
        float sky=strip(r.y-.46,80.)+.78*strip(r.x+.73,140.);
        float warm=.5+.5*sin(v.x*1.24+v.y*1.64+v.z*.8+2.*r.x);
        float streak=strip(r.y*.7+r.x-.15,65.);
        float gleam=sky*.59+.49*streak+.36*strip(r.z-.36,80.);
        float window=strip(sin(v.x*.61+v.z*.46-.22*v.y+.17*r.x),85.);
        float alpha=.013+.16*fr+.038*window+.023*sky;
        alpha+=rim*(.18+.37*gleam)+bevel*.44+.34*band+.27*corner;
        vec3 tint=mix(vec3(.41,.72,1.),vec3(1.,.62,.19),smoothstep(.26,.93,warm));
        tint=mix(tint,vec3(.08,.21,.37),.68*strip(edge-.125,1900.));
        tint+=vec3(.51,.57,.64)*(bevel*.58+band*.45+gleam*.75+corner*.5);
        float flash=strip(min(abs(v.y-1.58),abs(v.y-5.78)),11.);
        tint+=vec3(.96,.48,.12)*rim*flash;
        alpha+=rim*flash*.29;
        gl_FragColor=vec4(tint,min(.97,alpha)*(gl_FrontFacing ? 1. : .77));
      }`,
  });
  const crystal = new T.Mesh(box, glass);
  crystal.position.y = 3.055;
  crystal.renderOrder = 20;
  scene.add(crystal);
  const glints = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      for (const y of [6.33, -0.192]) {
        const glint = new T.Sprite(
          new T.SpriteMaterial({
            map: glow,
            color: 0xffc783,
            blending: T.AdditiveBlending,
            depthWrite: false,
          }),
        );
        glint.position.set(side * 5.028, y, end * 3.635);
        glint.renderOrder = 22;
        glints.push(glint);
        scene.add(glint);
      }
    }
  }
  return glints;
}

export function enclosure(scene, texture, glow) {
  cabinetBase(scene);
  return { hand: gauge(scene, texture), glints: crystal(scene, glow) };
}
