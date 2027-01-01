import { frontierPaint } from './frontier-paint.js';
import { lavaPaint } from './lava-paint.js';
import { cascades as northernFalls, cascadeAt } from './hinterland.js';
import * as T from './three.js';
import { makeNoise, spillways, fallAt } from './highlands.js';
const { sin, cos } = Math;
const clamp = (t) => Math.max(0, Math.min(1, t));
function ramp(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Seamless brush grain for exposed slate, bands of snow, moss and distant firs.
function grainMap(noise) {
  const size = 512;
  const rgba = new Uint8Array(size * size * 4);
  function layer(x, y, step, p, q) {
    // Sample translated coordinates only in the edge band.
    const a = x / step,
      b = y / step,
      span = size / step;
    const n = noise(a, b) * (1 - p) + (p ? noise(a - span, b) * p : 0);
    if (!q) return n;
    const m = noise(a, b - span) * (1 - p) + (p ? noise(a - span, b - span) * p : 0);
    return n * (1 - q) + m * q;
  }
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = ramp(448, size, x),
        q = ramp(448, size, y);
      const coarse = layer(x, y, 32, p, q),
        mid = layer(x, y, 16, p, q);
      const fine = layer(x, y, 8, p, q),
        grain = layer(x, y, 4, p, q);
      rgba[i++] = 128 + 125 * (0.46 * coarse + 0.28 * mid + 0.16 * fine + 0.1 * grain);
      rgba[i++] = 128 + 125 * (0.5 * mid + 0.32 * fine + 0.18 * grain);
      rgba[i++] = 128 + 125 * (0.5 * fine + 0.5 * grain);
      rgba[i++] = 128 + 125 * noise(x * 0.5, y * 0.5);
    }
  }
  const map = new T.DataTexture(rgba, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// Haze collects in the mountain passes. Paler hues separate the distant
// peaks from the greener, crisper, foot-hills below the glacier.
const air = `
vec3 atmosphere(vec3 rgb, float distanceToEye, float altitude) {
  float elevation=smoothstep(90.,330.,altitude);
  float depth=1.-exp(-distanceToEye*.00080);
  vec3 haze=mix(vec3(.432,.659,.829),vec3(.566,.721,.864),elevation);
  float saturation=mix(.92,.465,elevation);
  // The grassland uses exponential ground fog. Continue its teal air
  // through the low pine belt, tapering it above the valley inversion.
  float ground=1.-smoothstep(18.,123.,altitude);
  float valley=min(.625,1.-exp(-distanceToEye*distanceToEye*.00000595));
  float above=smoothstep(75.,320.,cameraPosition.y);
  float extinction=mix(depth*saturation,valley,ground)*(1.-.34*above);
  vec3 radiance=mix(haze,vec3(.596,.774,.902),ground);
  return mix(rgb,radiance,extinction);
}
`;

export const alpinePaint = `
uniform sampler2D grain;
uniform vec3 skyKey;
uniform vec4 west;
varying vec3 vSlope, vTerrain;
${air}
${lavaPaint}
${frontierPaint}
vec3 highland(vec3 pos,vec3 nrm,vec3 terrainMask,float sun,float t) {
  float dist=distance(cameraPosition,pos);
  float y=pos.y;
  vec3 smoothN=normalize(nrm);
  vec3 face=normalize(cross(dFdx(pos),dFdy(pos)));
  vec3 n=normalize(mix(smoothN,face,.19));
  // Tilt bands of schist in the local rock plane. A second brush
  // projection avoids stretching across the slopes and shelves.
  vec2 rockUV=vec2(pos.x+pos.z*.43+.21*y,y-.23*pos.z);
  vec4 broad=texture2D(grain,pos.xz*.00109);
  vec4 joint=texture2D(grain,rockUV*vec2(.004,.00125)+broad.gr*.054);
  vec4 fine=texture2D(grain,rockUV*vec2(.017,.0030)+joint.gr*.084);
  // Knifed mineral highlights trace the grain of the rock walls.
  vec2 strike=vec2(pos.x+pos.z*.73+pos.y*.47,pos.y-.316*pos.x);
  vec4 seam=texture2D(grain,strike*vec2(.009,.004)+joint.rb*.057);
  float flake=smoothstep(.433,.56,seam.r+fine.b*.071-.035)-.5;
  float vein=smoothstep(.48,.66,seam.g+joint.g*.18-.09)-.5;
  vec4 turf=texture2D(grain,pos.xz*.009+vec2(y*.0017));
  float flecks=mix(fine.b,turf.b,smoothstep(.52,.88,n.y))-.5;
  float stone=(joint.r-.5)*.52+(joint.g-.5)*.26+(fine.r-.5)*.22;
  float chop=smoothstep(.43,.65,joint.g+fine.r*.23-.115)-.5;
  float grainY=stone*.54+flecks*.085+chop*.12+.07*vein+.061*flake;
  float diffuse=dot(n,normalize(skyKey+vec3(0.,.22,-.09)))+grainY*.15;
  vec2 cloudPosition=pos.xz+vec2(-.73,.38)*y - vec2(1.38,.45)*t;
  vec4 cloud=texture2D(grain,cloudPosition*.00058+.03*broad.rg);
  float overcast=(1.-smoothstep(.405,.575,cloud.r+.15*(cloud.g-.5)))
    *(1.-smoothstep(120.,304.,y));
  // Three inked values per material. Wide facets are grouped by the
  // smooth ridge normal. A narrow fourth value catches the sunlit lip.
  float value=diffuse-.32*(1.-sun)+.048*flake;
  float lit=smoothstep(.455,.505,value);
  float halfTone=smoothstep(.185,.245,value);
  float glint=smoothstep(.825,.874,value+.045*chop);
  float key=.36*halfTone+.64*lit;
  float edge=dot(n,vec3(.78,.25,.43))+.205*grainY;
  float rim=smoothstep(.703,.753,value+.14*chop+.22*(1.-n.y)+.04*vein);
  float bounce=smoothstep(.654,.724,edge)*(.55+.45*sun);
  vec3 slate=mix(vec3(.113,.204,.344),vec3(.238,.352,.484),halfTone);
  slate=mix(slate,vec3(.572,.611,.643),lit);
  slate=mix(slate,vec3(.792,.725,.633),rim);
  slate=mix(slate,vec3(.975,.867,.685),glint);
  slate+=bounce*vec3(.33,.215,.101);
  slate+=grainY*.137 + (broad.r-.5)*.078;
  float strata=smoothstep(.571,.628,joint.g+.14*joint.r-.07+.15*vein);
  slate+=vec3(.057,.053,.049)*(strata-.43);
  vec3 verdure=mix(vec3(.106,.278,.293),vec3(.313,.488,.305),halfTone);
  verdure=mix(verdure,vec3(.642,.746,.301),lit);
  verdure+=glint*vec3(.093,.073,.04)+vec3(.06,.07,.024)*(turf.r-.5);
  float heath=smoothstep(.73,.826,n.y+.134*grainY)
    *(1.-smoothstep(124.,163.,y+22.*stone));
  float treeline=(1.-smoothstep(15.,74.,y+(broad.r-.5)*50.));
  vec3 pine=mix(vec3(.052,.176,.19),vec3(.146,.306,.208),key)+flecks*.085;
  float forest=smoothstep(.20,.58,treeline*mix(broad.g,turf.r,.28)+flecks*.15);

  // Windward heather and warm understory follow the tree populations.
  float wood=smoothstep(.14,.5,-terrainMask.x+.32*stone);
  float moor=smoothstep(.13,.47,terrainMask.x+.43*stone);
  vec3 gold=mix(vec3(.44,.37,.20),vec3(.85,.72,.31),key);
  vec3 violet=mix(vec3(.37,.23,.36),vec3(.72,.47,.54),key);
  verdure=mix(verdure,gold,wood*(.71+.23*flecks));
  verdure=mix(verdure,violet,moor*smoothstep(.32,.54,turf.r+stone*.23));
  vec3 col=mix(slate,mix(verdure,pine,forest*.66),heath);

  // Wind-scoured spurs alternate with deep, sheltered snowfields.
  float cover=y+(n.y-.855)*341.+(broad.r-.5)*45.+grainY*63.+vein*3.;
  float snow=smoothstep(177.,190.,cover)*smoothstep(137.,171.,y);
  snow=max(snow,smoothstep(156.,192.,y+stone*52.)*smoothstep(.46,.77,n.y));
  vec3 powder=mix(vec3(.396,.573,.795),vec3(.661,.804,.942),halfTone);
  powder=mix(powder,vec3(.917,.933,.947),smoothstep(.572,.644,value));
  powder=mix(powder,vec3(1.,.975,.903),glint);
  // Blue hollows and exposed ribs break the glare on close snow slopes.
  float driftShade=smoothstep(.37,.57,turf.g+stone*.41+grainY*.32);
  powder*=vec3(.909,.952,.985)+driftShade*vec3(.077,.048,.015);
  powder+=grainY*.058;
  col=mix(col,powder,snow);
  float ice=smoothstep(.1,.65,terrainMask.y+stone*.32);
  vec4 clefts=texture2D(grain,rockUV*vec2(.0048,.015)+broad.gr*.073);
  vec3 glacier=mix(vec3(.428,.623,.742),vec3(.789,.89,.93),
    smoothstep(.425,.566,clefts.r+stone*.33+vein*.09));
  col=mix(col,glacier,ice);
  float path=(1.-smoothstep(.74,1.86,terrainMask.z+stone*.64))*(1.-smoothstep(100.,195.,dist));
  vec4 grit=texture2D(grain,pos.xz*.059);
  vec4 flakes=texture2D(grain,pos.xz*.307);
  float trailDust=smoothstep(.37,.68,grit.r+flakes.g*.21);
  vec3 dry=mix(vec3(.51,.40,.305),vec3(.897,.785,.53),key);
  vec3 troddenSnow=mix(vec3(.38,.57,.77),vec3(.77,.87,.945),key);
  col=mix(col,mix(dry,troddenSnow,max(snow,ice)),(.4+.36*trailDust)*path);
  // Thin lines of drifting powder, slate flecks and scattered ice facets.
  float close=1.-smoothstep(24.,112.,dist);
  vec2 drift=pos.xz*vec2(.011,.066)+vec2(.3,-.69)*stone;
  float curl=texture2D(grain,drift).g;
  float frozen=max(snow,ice);
  col+=close*(grit.b-.5)*.075;
  col+=close*(flakes.a-.5)*mix(.074,.042,frozen);
  col+=close*frozen*(smoothstep(.43,.61,curl)-.5)*vec3(.073,.058,.038);
  float sparkle=smoothstep(.84,.948,flakes.a)*smoothstep(.63,.87,grit.a);
  col+=close*frozen*sparkle*vec3(.38,.45,.54);
  col*=mix(vec3(.55,.68,.86),vec3(1.),sun);
  col=mix(col,col*vec3(.68,.79,.92)+vec3(.018,.024,.041),overcast);
  // Low light picks out the last ridgelines above the valley mist.
  float glow=west.x*(1.-west.y)*(1.-west.w)*smoothstep(86.,210.,y);
  col+=glow*vec3(.34,.075,.015)*(.16+.84*lit)*snow;
  col=atmosphere(col,dist,y);
  col=mix(col,vec3(.488,.623,.754),west.y*.69*smoothstep(120.,790.,dist));

  col+=vec3(.016,.012,.009)*snow*key;
  float lip=smoothstep(.55,.68,seam.g+.31*stone+.1*chop);
  float exposed=(1.-smoothstep(.52,.75,n.y))*lip*(1.-path);
  col=mix(col,slate*vec3(.71,.81,.925),exposed*snow*close*.78);
  col=mix(col,vec3(.785,.929,1.),smoothstep(1700.,2530.,dist));
  if ((pos.x>885. && pos.x<3805. && pos.z> -255. && pos.z<1205.) || (pos.x< -1650. && pos.x> -2590. && pos.z<10. && pos.z> -800.))
    col=farCountry(pos,n,col,sun,t,dist);
  if(terrainMask.y < -.015)col=earthFire(pos,n,col,-terrainMask.y,sun,flecks,grainY,path,t,dist);
  return col;
}
`;

// Retain the ribbon waterfalls and high clouds. Their watershed is now
// rendered by the same adaptive mesh as the meadow below the player.
export function createAlps(scene, grade) {
  const uniforms = { grade, grain: { value: grainMap(makeNoise()) }, t: { value: 0 } };
  const group = new T.Group();
  scene.add(group);
  cascades(group, uniforms);
  cloudBands(group, uniforms);
  const north = new T.Group();
  scene.add(north);
  cascades(north, uniforms, northernFalls);
  return {
    grain: uniforms.grain,
    update(time, x, z) {
      north.visible = Math.hypot(x - 438, z + 1860) < 790;
      group.visible = Math.hypot(x, z + 70) < 2650;
      uniforms.t.value = time;
    },
  };
}

function cloudBands(scene, uniforms) {
  const spans = [
    [-318, 91, -404, 162, 28],
    [-214, 67, -403, 137, 22],
    [-168, 79, -673, 206, 29],
    [-42, 61, -770, 106, 18],
    [221, 117, -707, 208, 41],
    [339, 93, -614, 141, 28],
    [528, 103, -494, 167, 25],
    [780, 80, -90, 152, 31],
    [527, 139, 362, 183, 35],
    [82, 81, 643, 151, 33],
    [-348, 132, 649, 283, 37],
    [-651, 90, 103, 201, 30],
  ];
  const g = new T.InstancedBufferGeometry();
  const quad = new T.PlaneGeometry(1, 1);
  g.setIndex(quad.index);
  g.setAttribute('position', quad.attributes.position);
  g.setAttribute('uv', quad.attributes.uv);
  g.setAttribute(
    'origin',
    new T.InstancedBufferAttribute(new Float32Array(spans.flatMap((a) => a.slice(0, 3))), 3),
  );
  g.setAttribute(
    'extent',
    new T.InstancedBufferAttribute(new Float32Array(spans.flatMap((a) => a.slice(3))), 2),
  );
  g.instanceCount = spans.length;
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      attribute vec3 origin;
      attribute vec2 extent;
      varying float depth;
      varying vec2 local;
      varying vec2 coord;
      void main(){
        depth=distance(cameraPosition,origin);
        local=uv*2.-1.;
        coord=position.xy*extent*.003+origin.xz*.012;
        vec4 pos=viewMatrix*vec4(origin,1.);
        pos.xy+=position.xy*extent;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader: `
      uniform float t;
      uniform sampler2D grain; uniform vec3 grade;
      varying float depth;
      varying vec2 local,coord;
      void main(){
        vec4 n=texture2D(grain,coord-vec2(t*.006,0.));
        vec4 m=texture2D(grain,coord*2.3-vec2(t*.011,0.));
        vec2 p=local;
        p.y+=.15*p.x;
        float distanceToEdge=1.-dot(p,p);
        float f=.97*n.r+.45*m.g+.17*n.b;
        float density=distanceToEdge*.87+f-.65;
        float veil=smoothstep(.29,1.14,density);
        float body=smoothstep(.73,1.04,density);
        float crest=smoothstep(-.16,.108,local.y+.98*(n.r-.47));
        vec3 tint=mix(vec3(.65,.779,.888),vec3(.979,.967,.925),crest);
        gl_FragColor=vec4(tint*grade,(.32*veil+.33*body)*smoothstep(.02,.24,distanceToEdge)*smoothstep(65.,172.,depth));
      }`,
  });
  const mesh = new T.Mesh(g, mat);
  mesh.name = 'Cloud banks';
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  scene.add(mesh);
}

// The ribbons are tall, curved pieces of world-space geometry. Their UVs
// encode flight time from the lip, so spray accelerates down the rock.
function cascades(scene, uniforms, spills = spillways) {
  const vertices = [],
    coords = [],
    faces = [];
  for (const [phase, spill] of spills.entries()) {
    const along = 68,
      across = 6;
    for (let row = 0; row <= along; row++) {
      const t = (row - 8) / (along - 10);
      const [r, angle, y] = spill.x ? cascadeAt(spill, t) : fallAt(spill, t);
      const u = clamp(t);
      const spread = (0.94 + 0.15 * Math.sin(6.9 * u + phase) + 0.8 * u * u) * spill.width;
      for (let j = 0; j <= across; j++) {
        const side = 1.9 * (j / across - 0.5);
        const a = angle + (side * spread) / r;
        const radius = r + 0.64 * side * side + 0.12 * sin(side * 8 + t);
        const k = vertices.length / 3;
        if (spill.x) vertices.push(r + side * spread, angle + 0.35 - side * side * 0.38, y);
        else {
          // Carry the last few metres of falling water down to the rock shelf.
          const plunge = 3.8 * ramp(0.96, 1.034, t);
          vertices.push(sin(a) * radius, y + 0.31 - 0.54 * side * side - plunge, -70 - cos(a) * radius);
        }
        coords.push(side, t, phase * 0.37);
        if (row && j) faces.push(k - across - 2, k - 1, k, k - across - 2, k, k - across - 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('trail', new T.Float32BufferAttribute(coords, 3));
  geo.setIndex(faces);
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `
      attribute vec3 trail;
      varying vec3 vTrail;
      varying float viewer;
      void main(){
        viewer=distance(cameraPosition,position);
        vTrail=trail;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float t;
      uniform sampler2D grain; uniform vec3 grade;
      varying vec3 vTrail;
      varying float viewer;
      void main(){
        float flight=vTrail.y;
        float spread=clamp(flight,0.,1.);
        float phase=vTrail.z;
        float row=flight-t*(.245+phase*.079);
        float p=vTrail.x;
        // The waterfalls are narrow on screen. Use an explicit LOD so
        // horizontal minification retains the vertical motion of the spray.
        float lod=clamp(viewer*.004,.8,2.5);
        vec4 jets=textureLod(grain,vec2(p*.162+phase,row*.41),lod);
        float x=p+(jets.r-.5)*(.13+.28*spread);
        vec4 rivulet=textureLod(grain,vec2(.313*x, row*.67),lod+.48);
        vec4 spray=textureLod(grain,vec2(.44*x, row*1.55),lod+.26);
        float split=.1*sin(phase*32.)+.18*sin(6.*flight)+.16*jets.r;
        float stream=abs(x) + .31*(rivulet.r-.52)+.15*(spray.b-.5);
        float soft=.05+.133*spread;
        float curtain=1.-smoothstep(.39-soft,.43+soft,stream);
        float plume=(1.-smoothstep(.35,.93,stream))*.56*spread;
        float glint=.55*rivulet.g+.28*jets.r+.17*spray.b;
        // The secondary jet breaks into droplets as it approaches the pool.
        float lace=1.-smoothstep(.046,.111,abs(x-.575-split*.3));
        float alpha=curtain*(.78+.64*(jets.r-.52))+plume+.57*lace*smoothstep(.29,.60,glint);
        float impact = ${spills === spillways ? '1.' : '0.'};
        alpha*=smoothstep(-.13,-.037,flight)*(1.-smoothstep(.89+.09*impact,1.008+.026*impact,flight));
        float ripple=sin(15.*x+3.8*jets.r+phase*9.+rivulet.r);
        float flecks=smoothstep(.406,.609,glint+.061*ripple+.071*jets.g);
        vec3 water=mix(vec3(.405,.684,.79),vec3(.936,.982,.995),flecks);
        water+=.089*(1.-smoothstep(.0,.26,abs(x+.27+jets.g*.15)));
        float froth=smoothstep(.58,1.,flight)+.68*(1.-smoothstep(.06,.28,flight));
        water=mix(water,vec3(.959,.992,.987),froth*.76);
        water=mix(water,vec3(.67,.84,.913),.25*smoothstep(190.,720.,viewer));
        gl_FragColor=vec4(water*grade,clamp(alpha,0.,.965));
      }`,
  });
  material.forceSinglePass = true;
  const ribbons = new T.Mesh(geo, material);
  ribbons.name = 'Bridal veil falls';
  ribbons.renderOrder = -3;
  scene.add(ribbons);
  plungeMist(scene, uniforms, spills);
}

// Mist plumes advect away from each plunge pool. Each starts dense and
// compact, then disperses in the wind. The changing size is in metres.
function plungeMist(scene, uniforms, spills) {
  const centers = [],
    seeds = [];
  for (let i = 0; i < spills.length; ++i) {
    const spill = spills[i];
    const [r, angle, y] = spill.x ? cascadeAt(spill, 1) : fallAt(spill, 1);
    for (let j = 0; j < 15; j++) {
      const shift = Math.sin(58.73 * j + 20.2 * i);
      const scale = 5.57 + spill.width * 0.61;
      if (spill.x) centers.push(r + shift * scale * 0.65, angle - 0.82, y + Math.sign(spill.reach) * 1.2);
      else {
        const reach = j % 3 === 0 ? 12 : 2.2;
        centers.push(
          (r - reach) * sin(angle) + shift * scale * 0.67,
          y - 2.55,
          -70 - (r - reach) * cos(angle),
        );
      }
      seeds.push(j / 15, scale, 0.5 + 0.5 * Math.sin(j * 17.81 + i * 486));
    }
  }
  const g = new T.InstancedBufferGeometry();
  const quad = new T.PlaneGeometry(1, 1);
  g.setIndex(quad.index);
  g.setAttribute('position', quad.attributes.position);
  g.setAttribute('origin', new T.InstancedBufferAttribute(new Float32Array(centers), 3));
  g.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(seeds), 3));
  g.instanceCount = seeds.length / 3;
  const shader = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      attribute vec3 origin;
      attribute vec3 seed;
      uniform float t;
      varying vec2 coord;
      varying float weight,scroll;
      void main(){
        float age=fract(t*.208+seed.x);
        vec3 pos=origin;
        float spread=seed.y*(.53+1.84*age);
        pos.x+=seed.y*age*(seed.z*4.-1.6);
        pos.y+=seed.y*age*(2.37+seed.z*.94);
        pos.z+=seed.y*age*1.8;
        vec4 viewPos=viewMatrix*vec4(pos,1.);
        viewPos.xy+=position.xy*spread*vec2(2.5,1.8);
        coord=2.*position.xy;
        weight=smoothstep(.0,.123,age)*(1.-smoothstep(.18,1.,age));
        // Let the viewer see through the nearest spray when crossing the curtain.
        weight*=mix(.095,1.,smoothstep(6.,24.,length(cameraPosition-origin)));
        scroll=seed.z+age*.1;
        gl_Position=projectionMatrix*viewPos;
      }`,
    fragmentShader: `
      varying vec2 coord;
      varying float weight,scroll;
      uniform sampler2D grain; uniform vec3 grade;
      void main(){
        vec4 foam=texture2D(grain,coord*.184+vec2(scroll, .36));
        float f=dot(coord,coord)+.62*(foam.r-.5)+.08*(foam.b-.5);
        float mask=1.-smoothstep(-.18,.68,f);
        float spray=1.-smoothstep(.18,.248,f);
        vec3 c=mix(vec3(.631,.828,.916),vec3(.971,.993,1.),smoothstep(.29,.58,foam.g));
        gl_FragColor=vec4(c*grade,(.335*mask+.145*spray)*weight);
      }`,
  });
  const mesh = new T.Mesh(g, shader);
  mesh.name = 'Falls spray';
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  scene.add(mesh);
}
