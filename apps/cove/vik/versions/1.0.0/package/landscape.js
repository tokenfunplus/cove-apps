import { westTowerX, lakeOffset, basinShift } from './wonders.js';
import { lake as orra, bridge, riverY, streamBed, lakeRadius } from './hinterland.js';
import { alpinePools } from './frontier.js';
import * as T from './three.js';
import { celestial, horizon } from './sundial.js';
import { cel } from './cel.js';
import { scree } from './earth.js';
import { centerZ, randomStream, trails } from './valley.js';
import { terrainTiles, terrainVertex } from './terrain.js';
import { alpinePaint, createAlps } from './alps.js';

function grainTexture() {
  const rng = randomStream(870);
  const pixels = Uint8Array.from({ length: 256 * 256 * 4 }, () => rng() * 256);
  const t = new T.DataTexture(pixels, 256, 256);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipMapLinearFilter;
  t.generateMipmaps = t.needsUpdate = true;
  return t;
}
export const noise = `
  uniform sampler2D noiseMap;
  uniform float clock;
  uniform float gust;
  float n(vec2 p){return texture2D(noiseMap,p/256.).x;}
  float fbm(vec2 p){return n(p)*.55+n(p*2.11)*.28+n(p*4.31)*.12+n(p*9.1)*.05;}
  float cloud(vec2 p) {
    vec2 q=(p-vec2(clock*.93,clock*.31))*vec2(.012,.021)+vec2(15.28,8.39);
    float mass=n(q)*.57+n(q*2.65)*.34+n(q*7.28)*.09;
    vec2 sweep=(p-vec2(clock*.63,0.))*vec2(.028,.09);
    mass+=.18*(n(sweep)-.5);
    return smoothstep(.412,.472,mass);
  }
`;
// Use the same moving cloud field on the traveler, the cattle and the
// painted buildings. Sample in world coordinates after skeletal deformation.
export function cloudLight(material, shared) {
  const compile = material.onBeforeCompile,
    key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '|weather';
  material.onBeforeCompile = function (s, renderer) {
    compile.call(this, s, renderer);
    s.uniforms.noiseMap = shared.noiseMap;
    s.uniforms.clock = shared.clock;
    s.uniforms.gust = shared.gust;
    s.uniforms.west = shared.west;
    s.fragmentShader =
      noise +
      'uniform vec4 west;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 location=cameraPosition-vViewPosition*mat3(viewMatrix);
      outgoingLight*=mix(vec3(.61,.729,.921),vec3(1.),cloud(location.xz));
      // A little reflected light keeps faces and gear legible in moonlight.
      outgoingLight+=diffuseColor.rgb*vec3(.67,.52,.36)*west.w*(1.-smoothstep(5.,16.,length(vViewPosition)));
      #include <opaque_fragment>`,
      );
  };
}

function sky(scene, shared) {
  shared.night = { value: 0 };
  shared.halo = { value: 0 };
  const ready = { value: 0 };
  const mural = new T.TextureLoader().load('./cumulus.png', () => {
    ready.value = 1;
  });
  mural.wrapS = T.MirroredRepeatWrapping;
  mural.colorSpace = T.SRGBColorSpace;
  const obj = new T.Mesh(
    new T.SphereGeometry(2800, 40, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { ...shared, mural: { value: mural }, ready },
      vertexShader: `varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      // Keep the sky behind the outer terrain tiles. Otherwise their depth
      // makes the weather pass tint a strip of sky like opaque scenery.
      gl_Position.z=gl_Position.w;
    }`,
      fragmentShader:
        noise +
        `
    varying vec3 ray;
    uniform sampler2D mural;
    uniform vec3 grade;
    uniform float eclipse;
    uniform float night,halo;
    uniform float ready;
    ${celestial}
    void main(){
      vec3 r=normalize(ray);
      float h=max(.001,r.y);
      float sun=clamp(dot(r,sunRay),0.,1.);
      float a=atan(r.x,-r.z);
      vec3 high=mix(vec3(.52,.84,1.),vec3(.014,.197,.69),smoothstep(0.,.62,h));
      // Two mirrored pairs around the horizon. Offset the banks vertically to
      // break symmetry and fade to a continuous pole above the clouds.
      vec2 uv=vec2(.436+a*.63662-clock*.0019,asin(min(h,1.))*1.72+.061*sin(a*5.+.63));
      vec3 paint=textureLod(mural,uv,0.).rgb;
      vec3 color=mix(high,paint,ready*smoothstep(.02,.155,h)*(1.-smoothstep(.765,1.,uv.y)));
      color=mix(color,vec3(.82,.91,1.),.07+.13*(1.-smoothstep(.06,.37,h)));
      color*=mix(vec3(1.),vec3(.74,.867,1.),smoothstep(.047,.271,h));
      float shafts=atan(r.x-.5*r.y,-r.z);
      float beam=smoothstep(.18,.83,n(vec2(shafts*48.,2.64)))*exp(-pow(abs((shafts-.39)*6.3),2.));
      color+=vec3(.36,.33,.27)*beam*smoothstep(.084,.35,h);
      color+=vec3(.97,.84,.60)*(.23*pow(sun,7.)+.62*pow(sun,97.)+.87*smoothstep(.9989,.99935,sun));
      // A moving band of fine rays seen only from beyond the northern crest.
      float northern=(1.-smoothstep(390.,720.,length(cameraPosition.xz-vec2(432.,-1820.))));
      northern*=smoothstep(1290.,1550.,-cameraPosition.z)*smoothstep(.04,.48,-r.z);
      if(halo>.01){
        float edge=acos(clamp(dot(r,normalize(vec3(.12,.49,-1.))),-.99999,.99999));
        float ring=exp(-105.*abs(edge-.362))*.66+exp(-35.*abs(edge-.362))*.25;
        vec3 frost=mix(vec3(1.,.54,.20),vec3(.51,.9,1.),smoothstep(.347,.364,edge));
        color+=halo*(ring*frost+vec3(1.,.93,.64)*(.28*exp(-6.*edge)+1.21*exp(-84.*edge)));
      }
      if(night>.01){
        float speck=n(floor(r.xz/(.38+h)*811.));
        color=mix(color,vec3(.005,.021,.092)+vec3(.086,.095,.19)*exp(-4.6*h)+.072*color+vec3(1.)*smoothstep(.986,1.,speck),night);
      }
      northern=max(northern,night);
      if(northern>.005){
        float arc=.36+.092*sin(a*4.2+clock*.09)+.09*sin(a*2.8-clock*.067);
        float drape=h-arc-.023*sin(a*9.+clock*.136);
        float pleat=n(vec2(a*43.+sin(h*6.),clock*.06))*.69+n(vec2(a*222.,clock*.125))*.31;
        float veil=smoothstep(-.031,-.002,drape)*(1.-smoothstep(-.01,.193,drape));
        float hem=1.-smoothstep(.001,.031,abs(drape));
        vec3 tint=mix(vec3(.075,.94,.78),vec3(.48,.46,1.),smoothstep(-.03,.13,drape));
        color*=1.-.26*northern*smoothstep(.07,.40,h);
        color+=tint*northern*(.32*hem+.56*veil*pleat)*(1.+night);
      }
      if(eclipse>.001){
        float boil=n(vec2(a*4.,r.y*6.-clock*.048))+.37*n(vec2(a*9.7+clock*.043,r.y*13.));
        float veil=smoothstep(.18,.76,boil-.31*r.y);
        color=mix(color,vec3(.085,.148,.23)+color*.43,eclipse*veil);
        color*=mix(vec3(1.),vec3(.39,.56,.81),eclipse);
        color+=vec3(.93,.45,.128)*eclipse*pow(max(0.,dot(r,normalize(vec3(.29,.58,-1.)))),19.);
      }
      ${horizon}
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      // Distant ridges are painted in display space and receive the outdoor
      // tint. Match their haze when looking down past them from the sky.
      float haze=smoothstep(95.,300.,cameraPosition.y)*(1.-smoothstep(-.067,.04,r.y));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.785,.929,1.)*grade,haze);
    }`,
    }),
  );
  obj.frustumCulled = false;
  obj.renderOrder = 10;
  scene.add(obj);
}
// Bake trail distance separately at sub-metre resolution to keep the fork crisp.
function trailMask() {
  const canvas = document.createElement('canvas');
  const s = 2048,
    k = s / 640;
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, s, s);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.scale(k, k);
  ctx.translate(320, 320 - centerZ);
  for (const path of trails) {
    ctx.beginPath();
    ctx.moveTo(...path[0]);
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[Math.max(0, i - 1)],
        b = path[i],
        c = path[i + 1],
        d = path[Math.min(i + 2, path.length - 1)];
      ctx.bezierCurveTo(
        b[0] + (c[0] - a[0]) / 6,
        b[1] + (c[1] - a[1]) / 6,
        c[0] - (d[0] - b[0]) / 6,
        c[1] - (d[1] - b[1]) / 6,
        ...c,
      );
    }
    for (let i = 14; i >= 1; i--) {
      ctx.strokeStyle = 'hsl(0,0%,' + ((15 - i) * 100) / 14 + '%)';
      ctx.lineWidth = i * 0.235;
      ctx.stroke();
    }
  }
  // Only the red channel encodes coverage. Preserve every sample and
  // its mip chain without holding a second 2048-square RGBA canvas.
  const rgba = ctx.getImageData(0, 0, s, s).data;
  const mask = new Uint8Array(s * s);
  for (let i = 0; i < mask.length; i++) mask[i] = rgba[i * 4];
  canvas.width = canvas.height = 1;
  const tex = new T.DataTexture(mask, s, s, T.RedFormat);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = tex.needsUpdate = true;
  return tex;
}

function meadow(scene, field, shared) {
  const tex = trailMask();
  const material = new T.MeshLambertMaterial();
  shared.earth = { value: scree() };
  shared.shoreFrame = { value: new T.Vector4() };
  shared.shoreType = { value: 0 };
  const ao = new T.DataTexture(new Uint8Array(1024 * 1024).fill(255), 1024, 1024, T.RedFormat);
  ao.magFilter = T.LinearFilter;
  ao.minFilter = T.LinearFilter;
  ao.needsUpdate = true;
  shared.cover = { value: ao };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, { trailMap: { value: tex } });
    s.vertexShader =
      'attribute vec3 terrain; attribute vec2 lod; uniform vec3 feet; varying vec3 vLand, vSlope, vTerrain;\n' +
      s.vertexShader.replace('#include <begin_vertex>', terrainVertex);
    s.fragmentShader =
      noise +
      alpinePaint +
      `uniform sampler2D trailMap, cover, earth, wildCover;
    uniform vec4 shoreFrame;
    uniform float shoreType;
    uniform vec2 wildOrigin;
    uniform vec3 feet;
    uniform vec4 airMass;
    uniform float mirroring;
    uniform float mirrorLevel;
    varying vec3 vLand;
    ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      if(mirroring>.5 && vLand.y<mirrorLevel)discard;
      vec2 p=vLand.xz;
      float inland=length(p-vec2(0.,-70.));
      // Beyond the blend, only the lighting term reaches the alpine paint.
      // Leave a small overlap for texture derivatives at the seam.
      if(inland < 375.) {
      float fine=n(p*5.)-.5;
      float pattern=fbm(p*.058)+.16*(n(p*.58)-.5)+.08*fine;
      float c=cloud(p);
      float range=distance(cameraPosition,vLand);
      float tint=.36*smoothstep(.22,.85,pattern)+.4*smoothstep(.36,.422,pattern)+.24*smoothstep(.574,.6,pattern);
      vec3 grass=mix(vec3(.116,.307,.11),vec3(.542,.691,.126),tint);
      float dry=smoothstep(.61,.79,fbm(p*vec2(.118,.43)));
      grass=mix(grass,vec3(.75,.735,.27),dry*.46);
      grass*=vec3(.85,.95,1.) * (.99+fine*.07+.035*(n(p*18.)-.5));
      grass*=mix(vec3(.245,.411,.835),vec3(1.19,1.04,.89),c);
      float shore=1.-smoothstep(.24,1.34,vLand.y+fine*.34);
      vec3 grit=texture2D(earth,p*.191).rgb;
      vec3 stone=mix(vec3(.21,.25,.28),grit*.83+vec3(.05,.13,.19),pattern);
      vec2 uv=(p+vec2(320.,390.))/640.;
      float road=max(texture2D(trailMap,uv).r,1.-smoothstep(.14,1.93,vTerrain.z));
      float mark=n(p*.69);
      float track=road+.15*(n(p*2.)-.5)+.20*fine+.19*(mark-.5)+.20*(n(p*16.)-.5);
      float cut=smoothstep(.285,.5,track);
      float path=cut*(1.-.71*smoothstep(.75,.93,road)*smoothstep(.28,.67,mark));
      vec3 dust=grit*mix(vec3(.73,.60,.56),vec3(1.18,1.16,1.24),smoothstep(.19,.81,pattern));
      dust*=.956+.17*(smoothstep(.39,.49,n(p*1.23))-.5)+.088*(n(p*24.)-.5);
      dust=mix(dust*vec3(.7,.72,.6),dust*1.11,smoothstep(.29,.62,track));
      float wind=sin(dot(p,vec2(.72,.47))-clock*1.82)+.58*sin(p.y*1.15-p.x*.25-clock*1.16);
      float flecks=n(vec2(p.x+p.y*.85,p.y)*vec2(5.,13.)+.14*wind);
      grass*=(.81+.19*smoothstep(12.,29.,range))+.15*(flecks-.5);
      // Carry the broken colours of the field into the middle distance.
      float summer=smoothstep(.73,.86,flecks*.66+n(p*.62)*.34);
      grass+=summer*vec3(.48,.4,.19)*(.32+.68*c);
      grass*=1.+.093*gust*sin(dot(p,vec2(.53,-.126))-clock*4.83)+.048*wind*(1.-smoothstep(22.,71.,range));
      float cliff=smoothstep(.47,1.,length(vec2(dFdx(vLand.y),dFdy(vLand.y)))/max(.01,length(fwidth(vLand.xz))));
      vec3 moss=mix(grass,vec3(.21,.24,.29)*(.6+pattern),cliff*smoothstep(38.,68.,vLand.y));
      diffuseColor.rgb=mix(mix(moss,dust*(.63+.4*c),path),stone,shore);
      diffuseColor.rgb*=.42+.58*smoothstep(.045,.6,distance(vLand,feet));
      float treeAO=texture2D(cover,(p+vec2(400.,470.))/800.).r;
      diffuseColor.rgb*=mix(vec3(.7,.86,.95),vec3(1.),treeAO)*treeAO;
      }
    `,
      );
  };
  cel(material, 'field');
  const prepare = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'vik-continuous-field';
  material.onBeforeCompile = function (s, renderer) {
    prepare.call(this, s, renderer);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <fog_fragment>',
      `
      #include <fog_fragment>
      if(inland>279.) {
        float illumination = mix(1.,smoothstep(.005,.069,key),smoothstep(.04,.15,dot(normalize(vSlope),skyKey)));
        vec3 ridges=highland(vLand,vSlope,vTerrain,illumination,clock);
        if (shoreType>.5 && distance(p,shoreFrame.xy)<38.) {
          vec2 local = p-shoreFrame.xy;
          vec2 uv = vec2(dot(local,vec2(shoreFrame.z,-shoreFrame.w)),dot(local,shoreFrame.wz));
          float grit = n(p*3.8)-.5;
          float strata = fbm(uv*vec2(.41,1.31));
          float drift = .14*grit+.32*(strata-.5);
          float beach = (1.-smoothstep(.4,2.36,vLand.y+drift)) * smoothstep(2.,9.,uv.y)
            * (1.-smoothstep(21.,31.,length(uv)));
          ridges=mix(ridges,mix(vec3(.31,.292,.26),vec3(.81,.69,.52),
            smoothstep(.06,.71,vLand.y+drift))+drift*.6,beach);
          if(shoreType>2.5) {
            float water = smoothstep(.42,.6,strata+.14*sin(uv.y*.8))*.64;
            vec3 wet = mix(vec3(.095,.126,.172),vec3(.12,.43,.51),water);
            if (shoreType>3.5) wet=mix(wet,vec3(.37,.214,.114),.58);
            wet += drift*.24 + water*vec3(.065,.14,.16)*smoothstep(.58,.68,n(p*vec2(1.6,6.)+clock*.11));
            float inner=(1.-smoothstep(2.,8.,uv.y))*(1.-smoothstep(6.,10.,abs(uv.x)))*smoothstep(-29.,-22.,uv.y);
            ridges=mix(ridges,wet,inner);
          } else {
            float apron=shoreType>1.5?max(abs(uv.x)-21.,abs(uv.y+8.)-7.):length(uv-vec2(0.,-9.))-8.5;
            float path=min(apron,abs(uv.x+.28*sin(uv.y))-.91);
            float fade=1.-smoothstep(-.5,1.21,path+drift*3.);
            fade*=smoothstep(-23.,-17.,uv.y)*(1.-smoothstep(9.,12.,uv.y));
            ridges=mix(ridges,vec3(.64,.51,.36)*(.68+.32*illumination)+drift,fade*(shoreType<.9?.2:1.));
          }
        }
        ridges*=.71+.29*smoothstep(.08,.61,distance(feet,vLand));
        ridges*=texture2D(wildCover,(vLand.xz-wildOrigin)/512.).r;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,ridges,smoothstep(279.,371.,inland));
      }
      // Damp stone remains darker until the surface has dried. Snow settles
      // mainly on horizontal patches, leaving the trail beneath perceptible.
      if(airMass.w+airMass.z>.001) {
        float range=distance(cameraPosition,vLand);
        float damp=airMass.w*(1.-smoothstep(75.,370.,range));
        float fleck=fbm(vLand.xz*.7);
        gl_FragColor.rgb*=mix(vec3(1.),vec3(.71,.813,.894),damp*(.42+.58*fleck));
        float powder=airMass.z*smoothstep(.65,.89,vSlope.y)*smoothstep(.39,.74,fleck);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.824,.896,.986),powder*.4);
      }
    `,
    );
  };
  return terrainTiles(scene, field, material);
}
function lakes(scene, shared, field) {
  // Interpolated bed depth carries the shallows out from the contour of the bank.
  function surface(x, y, z, w, d, n, m, bend = false) {
    const geo = new T.PlaneGeometry(w, d, n, m);
    geo.rotateX(-Math.PI / 2);
    geo.translate(x, y, z);
    const pts = geo.attributes.position,
      depths = [];
    for (let i = 0; i < pts.count; i++) {
      const u = pts.getX(i);
      if (bend) pts.setZ(i, pts.getZ(i) + streamBed(u) - z);
      depths.push(y === orra.y && lakeRadius(u, pts.getZ(i)) > 1.13 ? -6 : y - field.height(u, pts.getZ(i)));
    }
    geo.computeBoundingSphere();
    // A lake triangle can reflect only if one of its vertices is at least
    // at water level. Include a full cell around each such vertex.
    if (!bend) {
      const wet = new T.Box3();
      const v = new T.Vector3();
      for (let i = 0; i < depths.length; i++) {
        if (depths[i] >= 0) wet.expandByPoint(v.fromBufferAttribute(pts, i));
      }
      wet.expandByVector(new T.Vector3(w / n, 0, d / m));
      geo.userData.wet = wet;
    }
    geo.deleteAttribute('normal');
    geo.deleteAttribute('uv');
    geo.setAttribute('bed', new T.Float32BufferAttribute(depths, 1));
    const obj = new T.Mesh(geo, mat);
    obj.renderOrder = 2;
    scene.add(obj);
    return obj;
  }
  const target = new T.WebGLRenderTarget(960, 540);
  const reflection = new T.PerspectiveCamera();
  reflection.layers.set(1);
  shared.mirror = { value: target.texture };
  shared.split = { value: 0 };
  shared.mirrorProjection = { value: new T.Matrix4() };
  const mat = new T.ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform mat4 mirrorProjection; varying vec4 mirrored; attribute float bed; varying vec3 at; varying float depth;
    void main(){ at=position; mirrored=mirrorProjection*vec4(at,1.); depth=bed; gl_Position=projectionMatrix * viewMatrix * vec4(at,1.); }`,
    fragmentShader:
      noise +
      `uniform float split; uniform vec4 skim, west, airMass; uniform vec3 sunRay,moonRay; uniform float mirrorLevel; uniform vec4 boatFrame; uniform float skiffMotion; uniform sampler2D mirror; varying vec4 mirrored; varying vec3 at; varying float depth;
    void main(){
      vec2 p=at.xz; vec3 v=normalize(cameraPosition-at);
      vec2 cut=abs(p-vec2(${westTowerX}.,-134.));
      if(at.y<1. && (max(cut.x,cut.y)<13.5*split || (cut.x<3.1*split && p.y< -106. && p.y> -134.)))discard;
      vec2 dBoat=p-boatFrame.xy;
      float along=abs(dot(dBoat,vec2(-boatFrame.w,boatFrame.z)));
      float across=abs(dot(dBoat,boatFrame.zw));
      float hull=across-.605*(1.-pow(along/1.77,1.9));
      if(hull<0.) discard;
      if(at.y>80. && depth<-.45)discard;
      bool river=at.y>1.&&at.y<80.;
      if(river)p.x+=clock*2.34;
      float swell=n(p*vec2(.21,.59)-clock*.24);
      vec2 ripple=p*vec2(.61,3.81)+vec2(.39,1.0)*swell;
      float waves=n(ripple+clock*.51)*.66+n(ripple*vec2(1.57,2.49)-clock*.76)*.34;
      float streak=n(p*vec2(.14,1.83)+clock*.26);
      float d=depth+.21*(waves-.5);
      vec3 base=mix(vec3(.238,.80,.691),vec3(.018,.481,.594),.73*smoothstep(.02,3.5,d)+.27*smoothstep(.84,1.12,d));
      base=mix(base,vec3(.008,.182,.409),.79*smoothstep(2.,14.,d)+.21*smoothstep(5.8,6.34,d));
      float fresnel=pow(1.-abs(v.y),3.);
      base+=vec3(.03,.10,.13)*fresnel*(.83+.25*streak);
      vec2 uv=.5+.5*mirrored.xy/max(.001,mirrored.w);
      uv+=(1.+gust*.35)*vec2(.006*(waves-.5),.011*(streak-.5)+.026*(waves-.5));
      vec3 reflection=texture2D(mirror,clamp(uv,.001,.999)).rgb;
      float amount=abs(at.y-mirrorLevel)>.1 ? 0.: .14+.47*fresnel;
      if(at.y>80.){
        float caustic=abs(.5-fbm(p*.34+vec2(waves*.42,clock*.12)));
        base=mix(base,vec3(.018,.303,.394),.38*smoothstep(2.,12.,d));
        base+=vec3(.16,.69,.57)*((1.-smoothstep(.012,.045,caustic))*.54+.28)*(1.-smoothstep(.2,4.8,d));
        base+=vec3(.05,.24,.18)*smoothstep(.626,.73,streak+.11*swell);
      }
      if(river){
        float current=smoothstep(.53,.73,n(p*vec2(.23,.81)+.13*waves));
        base=mix(base,vec3(.078,.50,.565),.44);
        base+=vec3(.69,.9,.93)*current*(.19+smoothstep(.48,.62,streak));
      }
      base=mix(base,reflection*vec3(.55,.77,.94),amount*smoothstep(.12,2.85,d));
      base*=.72+.17*cloud(p)+waves*.26;
      float sun=pow(max(0.,dot(normalize(v.xz),-normalize(sunRay.xz))),8.);
      float wavelet=smoothstep(.74-.16*sun,.93-.13*sun,waves);
      base+=vec3(1.,1.,.98)*wavelet*(.37+1.08*sun);
      float crest=smoothstep(.79,.82,streak)*smoothstep(.52,.6,swell);
      base+=vec3(.29,.41,.495)*crest;
      float foam=abs(d-.12-.081*sin(clock*1.8+p.x+streak));
      base+=vec3(.54,.64,.67)*(1.-smoothstep(.01,.07,foam))*streak;
      base+=vec3(.16,.21,.23)*(1.-smoothstep(.015,.17,abs(d-.33-.23*swell)))*waves;
      base*=.66+.34*smoothstep(.05,.87,hull);
      base+=vec3(.53,.75,.87)*(1.-smoothstep(.035,.135,abs(hull-.2-.093*waves)))*waves*(.21+.48*skiffMotion);
      if(skim.z>0.){
        vec2 rel=at.xz-skim.xy;
        vec2 back=vec2(-sin(skim.w),cos(skim.w));
        float tail=dot(rel,back);
        float span=abs(dot(rel,vec2(back.y,-back.x)));
        float line=abs(span-tail*.32-.33+.15*(waves-.5));
        float wake=smoothstep(-.45,.55,tail)*(1.-smoothstep(1.,9.,tail));
        base+=vec3(.61,.89,1.)*(1.-smoothstep(.04,.34,line))*wake*skim.z*(.24+.9*waves);
      }
      if(at.x>1700.){
        vec2 calm=mirrored.xy/mirrored.w*.5+.5;
        calm+=vec2(streak-.5,waves-.5)*vec2(.003,.012);
        vec3 sky=texture2D(mirror,clamp(calm,.001,.999)).rgb;
        vec3 aqua=mix(vec3(.013,.481,.52),vec3(.32,.874,.799),.14+waves*.62);
        float glass=at.x<2300.?.83:.51;
        base=mix(aqua,sky*vec3(.87,.95,1.),glass*step(abs(at.y-mirrorLevel),.1));
        base+=vec3(.92,.98,1.)*smoothstep(.805,.864,streak+.085*waves);
      }
      if(west.x+west.y+west.w>.001){
        vec2 look=-normalize(v.xz);
        float daylight=exp(-8.*length(look-normalize(sunRay.xz)));
        float moon=exp(-12.*length(look-normalize(moonRay.xz)));
        float ribbon=.24+.41*smoothstep(.28,.76,streak)+.65*smoothstep(.594,.68,waves);
        float shine=pow(max(base.b,.001),1.16);
        vec3 copper=mix(vec3(.109,.066,.189),vec3(.735,.197,.076),fresnel);
        copper+=vec3(.181,.241,.28)*shine+vec3(1.,.582,.128)*ribbon*daylight;
        base=mix(base,copper,west.x*.83);
        base=mix(base,vec3(.025,.059,.102)+vec3(.06,.159,.215)*shine,west.y*.86);
        vec3 dark=vec3(.003,.009,.044)+vec3(.036,.129,.196)*shine*.27;
        dark+=reflection*vec3(.026,.094,.159)*amount;
        dark+=vec3(.012,.046,.081)*fresnel;
        dark+=vec3(.152,.402,.725)*(moon*ribbon+.169*smoothstep(.7,1.08,shine))*(1.-west.y);
        base=mix(base,dark,west.w);
        base+=vec3(.097,.179,.285)*west.z;
      }
      gl_FragColor=vec4(base,.49+.51*smoothstep(.0,1.05,depth));
      #include <colorspace_fragment>
    }`,
  });
  const west = surface(lakeOffset + 103, 0, -119, 224, 224, 168, 168);
  const vik = surface(103, 0, -119, 224, 224, 168, 168);
  const north = surface(orra.x, orra.y, orra.z, 276, 220, 154, 122);
  const stream = surface(bridge.x, riverY, bridge.z, 592, 54, 258, 34, true);
  const tarns = new Map();
  const clip = new T.Frustum(),
    proj = new T.Matrix4();
  const corner = new T.Vector4();
  const crop = new T.Matrix4();
  // Keep the full-resolution mirror coordinates in the water shader. Restrict
  // the draw to the rectangle that can be sampled, including waves and filter
  // taps. Narrowing the frustum also skips whole groves and terrain patches.
  function mirrorViewport(bounds) {
    const { width, height, viewport } = target;
    let x0 = 1,
      y0 = 1,
      x1 = -1,
      y1 = -1;
    const { min, max } = bounds;
    for (let i = 0; i < 4; i++) {
      corner.set(i & 1 ? max.x : min.x, min.y, i & 2 ? max.z : min.z, 1);
      corner.applyMatrix4(shared.mirrorProjection.value);
      // On the water or straddling the eye plane, use the whole mirror.
      if (corner.w <= 0.1) {
        viewport.set(0, 0, width, height);
        return;
      }
      const x = corner.x / corner.w,
        y = corner.y / corner.w;
      x0 = Math.min(x, x0);
      x1 = Math.max(x, x1);
      y0 = Math.min(y, y0);
      y1 = Math.max(y, y1);
    }
    const left = Math.max(0, Math.floor((width * (x0 + 1)) / 2) - 9);
    const right = Math.min(width, Math.ceil((width * (x1 + 1)) / 2) + 9);
    const bottom = Math.max(0, Math.floor((height * (y0 + 1)) / 2) - 19);
    const top = Math.min(height, Math.ceil((height * (y1 + 1)) / 2) + 19);
    const w = right - left,
      h = top - bottom;
    viewport.set(left, bottom, w, h);
    crop.makeScale(width / w, height / h, 1);
    crop.setPosition((width - left - right) / w, (height - bottom - top) / h, 0);
    reflection.projectionMatrix.premultiply(crop);
  }
  const waterline = [new T.Plane(new T.Vector3(0, 1, 0), 0)];
  return (renderer, camera) => {
    const eye = camera.position;
    north.visible = eye.distanceToSquared(north.geometry.boundingSphere.center) < 1250 ** 2;
    stream.visible = eye.z < -1420 && eye.z > -2460;
    west.visible = eye.distanceToSquared(west.geometry.boundingSphere.center) < 850 ** 2;
    // Allocate the shallow lakes only when a viewpoint can see them.
    let obj = eye.z < -915 ? north : basinShift(eye.x) ? west : vik;
    let level = obj === north ? orra.y : 0;
    for (const { x, z, level: y, width, depth } of alpinePools) {
      const near = Math.hypot(eye.x - x, eye.z - z) < 615;
      if (near && !tarns.has(x)) tarns.set(x, surface(x, y, z, width, depth, 92, 78));
      const lake = tarns.get(x);
      if (!lake) continue;
      lake.visible = near;
      if (near && Math.abs(eye.x - x) < 365) {
        obj = lake;
        level = y;
      }
    }
    shared.mirrorLevel.value = level;
    waterline[0].constant = -level;
    camera.updateMatrixWorld();
    clip.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (
      !clip.intersectsBox(obj.geometry.userData.wet) ||
      camera.position.distanceTo(obj.geometry.boundingSphere.center) > 1250
    )
      return;
    // Reflect the eye and elevation around the lake. Project the ripples in world
    // space so the bell tower stays attached at the waterline while orbiting.
    reflection.projectionMatrix.copy(camera.projectionMatrix);
    reflection.position.copy(camera.position);
    reflection.position.y = 2 * level - reflection.position.y;
    reflection.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ');
    reflection.updateMatrixWorld();
    shared.mirrorProjection.value.multiplyMatrices(
      reflection.projectionMatrix,
      reflection.matrixWorldInverse,
    );
    mirrorViewport(obj.geometry.userData.wet);
    reflection.projectionMatrixInverse.copy(reflection.projectionMatrix).invert();
    shared.mirroring.value = 1;
    renderer.shadowMap.autoUpdate = false;
    const previous = renderer.clippingPlanes;
    renderer.clippingPlanes = waterline;
    renderer.setRenderTarget(target);
    renderer.render(scene, reflection);
    renderer.clippingPlanes = previous;
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = true;
    shared.mirroring.value = 0;
  };
}
export function createLandscape(scene, field) {
  const shared = {
    west: { value: new T.Vector4() },
    airMass: { value: new T.Vector4() },
    lightning: { value: new T.Vector3(-1, 0, 0) },
    skyKey: { value: new T.Vector3(-0.68, 0.8, 0.36).normalize() },
    sunRay: { value: new T.Vector3(-0.68, 0.8, 0.36).normalize() },
    moonRay: { value: new T.Vector3(0, 0.3, -1).normalize() },
    grade: { value: new T.Vector3(1, 1, 1) },
    skim: { value: new T.Vector4(0, 0, 0, 0) },
    feet: { value: new T.Vector3() },
    noiseMap: { value: grainTexture() },
    clock: { value: 0 },
    eclipse: { value: 0 },
    gust: { value: 0 },
    rider: { value: 0 },
    skiffMotion: { value: 0 },
    boatFrame: { value: new T.Vector4() },
    tracks: { value: new T.Vector2() },
    mirroring: { value: 0 },
    mirrorLevel: { value: 0 },
  };
  sky(scene, shared);
  const mountains = createAlps(scene, shared.grade);
  shared.grain = mountains.grain;
  const stream = meadow(scene, field, shared);
  const reflect = lakes(scene, shared, field);
  return {
    shared,
    reflect,
    prepare: stream.prepare,
    cancel: stream.cancel,
    update(t) {
      shared.clock.value = t;
      const { x, z } = shared.feet.value;
      mountains.update(t, x, z);
      stream(x, z);
    },
  };
}
