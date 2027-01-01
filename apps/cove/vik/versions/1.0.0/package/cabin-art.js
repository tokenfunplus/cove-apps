import * as T from './three.js';
import { hasLoft, layout } from './cabin-layout.js';
import { craft } from './cabin-craft.js';
import { kilim } from './cabin-cloth.js';
import { buildLoft } from './cabin-loft.js';
import { casements } from './cabin-views.js';
import { stairs } from './cabin-stairs.js';
import { paintAtlas } from './village-surfaces.js';
import { randomStream } from './valley.js';

const { PI, cos, sin, max } = Math;
const pale = new T.Color(0xffeccf),
  dusk = new T.Color(0xffae6d),
  night = new T.Color(0x8f9ada);
const blue = new T.Color(0xfff1e2),
  cold = new T.Color(0x90b3e5);
const weather = `
 uniform vec4 outside;
 uniform float seconds;
`;

// Soft indirect light and sharp painted light bands coexist. The beams on the
// floor and furniture are calculated by projecting the same pane divisions.
function wood(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader =
      'varying vec3 roomPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nroomPoint=(modelMatrix*vec4(position,1.)).xyz;',
      );
    shader.fragmentShader =
      weather +
      `
     varying vec3 roomPoint;
     uniform vec3 fire;
     uniform float hand;
     uniform bool watching;
     uniform vec3 focus;
     float pane(vec2 point){
       vec2 windowEdge=vec2(1.15,.804)-abs(point);
       float light=smoothstep(-.042,.042,min(windowEdge.x,windowEdge.y));
       float vertical=abs(fract(.5+point.x/.61)-.5)*.61;
       return light*(.32+.68*smoothstep(.006,.063,min(vertical,abs(point.y-.126))));
     }
     float falloff(vec3 v){return 1./(1.+dot(v,v));}
   ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec3 q=roomPoint;
     // Trim any foreground timber, posts or cupboard between the lens
     // and the traveller. The plaster shell behind stays intact.
     if(!watching&&abs(q.x)<5.31&&abs(q.z)<4.126&&((q.y>.19&&q.y<3.51)||(q.y>3.8&&q.y<7.04))){
       float arm=distance(cameraPosition,focus);
       vec3 axis=normalize(focus-cameraPosition);
       float along=dot(q-cameraPosition,axis);
       float radius=length((q-cameraPosition)-axis*along);
       float show=smoothstep(.324,.673,vViewPosition.z);
       if(along<arm-.26&&arm>1.18) show*=smoothstep(.152,.41,radius);
       if(show<1.&&show<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;
     }
     vec3 color=diffuseColor.rgb;
     float reach=(1.-outside.y)*(1.-.85*outside.x);
     vec2 leftPane=vec2(q.z-(5.36+q.x*hand)*.314,q.y+(5.36+q.x*hand)*.445-1.914);
     vec2 rearPane=vec2(q.x-(4.17+q.z)*hand*.357,q.y+(4.17+q.z)*.684-1.914);
     float direct=max(pane(leftPane),pane(rearPane)*.6)*smoothstep(.06,.43,3.58-q.y);
     vec2 upperPane = vec2(q.x+1.8-(4.05-q.z)*.243,q.y+(4.05-q.z)*.55-5.36);
     direct=max(direct,pane(upperPane*vec2(.56,.91))*smoothstep(3.61,3.74,q.y));
     float line=dot(outgoingLight/max(color,vec3(.021)),vec3(.34,.46,.2));
     float faceting=.74+.17*smoothstep(.36,.41,line)+.09*smoothstep(.633,.68,line);
     vec3 pigment=color*(vec3(.47,.344,.32)-outside.x*vec3(.338,.222,.11));
     vec3 light=mix(outgoingLight,pigment,.32)*faceting;
     float fireLight=falloff((q-fire)*vec3(.765,.671,.888));
     float lampLight=falloff((q-vec3(0.,2.281,-1.55))*1.27)
                    +.69*falloff((q-vec3(-3.65*hand,2.559,1.84))*1.43)
                    +.79*falloff((q-vec3(3.927*hand,2.547,1.84))*1.34);
     light+=color*vec3(1.16,.527,.195)*(lampLight*(.35+outside.x*1.26)+fireLight*(.541+.429*outside.x));
     light+=mix(color,color*vec3(1.27,.821,.536),.6)*direct*reach*(.991+.3*outside.z);
     float corners=smoothstep(.08,1.23,min(5.49-abs(q.x),4.29-abs(q.z)));
     float base= smoothstep(-.109,.64,q.y);
     float grain=fract(sin(dot(floor(q.xz*671.),vec2(3.39,3.11)))*97.6);
     light*=.704+.17*corners+.137*base-.018*grain;
     float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     light*=.836+.16*smoothstep(.023,.233,facing);
     light+=color*.2*outside.w;
     light*=mix(vec3(1.),vec3(.68,.77,.96),outside.x);
     light*=1.-.105*outside.y;
     outgoingLight=light;
     #include <opaque_fragment>
   `,
      );
  };
  return material;
}

function windows(group, house, uniforms, exterior) {
  const mat = new T.ShaderMaterial({
    uniforms: { ...uniforms, exterior: { value: exterior } },
    vertexShader: `
      varying vec2 at;
      varying vec4 screen;
      void main(){
        at=uv;
        screen=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=screen;
      }
    `,
    fragmentShader: weather + `
      varying vec2 at;
      varying vec4 screen;
      uniform sampler2D exterior;
      uniform float snowfall;
      float hash(vec2 c){return fract(43.317*sin(dot(c,vec2(12.981,74.139))));}
      void main(){
        vec3 view=texture2D(exterior,.5+.5*screen.xy/screen.w).rgb;
        // Fine rivulets stay on the pane. Falling snow, rain, clouds and
        // the light of day are already part of the village render.
        vec2 streak=vec2(at.x-at.y*.024,at.y+seconds*.246)*vec2(41.,3.2);
        float droplet=1.-smoothstep(.025,.12,abs(fract(streak.x)-.5));
        view+=vec3(.24,.34,.35)*droplet*step(.8,hash(floor(streak)))*(outside.y-snowfall)*.38;
        float edge=min(min(at.x,at.y),min(1.-at.x,1.-at.y));
        view=mix(view,vec3(.67,.8,.84),.025+.14*(1.-smoothstep(.0,.085,edge)));
        gl_FragColor=vec4(view,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const glass = new T.PlaneGeometry();
  for (const { x, y, z, yaw, w, h } of casements(house)) {
    const m = new T.Mesh(glass, mat);
    m.position.set(x, y, z);
    m.rotation.y = yaw;
    m.scale.set(w,h,1);
    group.add(m);
  }
}

function flames(group, { x, z }, uniforms) {
  const m = new T.Mesh(
    new T.PlaneGeometry(0.961, 0.459),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
      fragmentShader: `
      varying vec2 st;
      uniform float seconds;
      void main(){
        float a=st.x*34.+.802*sin(st.y*8.-seconds*4.);
        float ridge=.65+.129*sin(a+seconds*2.14)+.121*cos(a*.588-seconds*3.1)+.074*sin(seconds*7.5+a*.294);
        float mask=st.y/max(.02,ridge*(.612+.51*sin(3.14159*st.x)));
        vec3 col=mix(vec3(1.,.152,.012),vec3(1.,.566,.022),1.-smoothstep(.70,.74,mask));
        col=mix(col,vec3(1.,.951,.47),1.-smoothstep(.41,.473,mask));
        gl_FragColor=vec4(col,1.-smoothstep(.941,1.,mask));
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  m.position.set(x, 0.429, z + 0.699);
  group.add(m);
}
function flecks(group, lamps, stove, uniforms) {
  const verts = [],
    spec = [],
    rng = randomStream(1200);
  // One point cloud for lantern glow, sparks, cooking steam and floating dust.
  function add(x, y, z, size, i) {
    verts.push(x, y, z);
    spec.push(size, i, 6.283 * rng());
  }
  for (const [x, y, z, size] of lamps) add(x, y, z, size * 1.7, 0);
  add(stove.x, 0.382, stove.z + 0.826, 1.769, 0);
  for (let i = 0; i < 16; i++)
    add(stove.x + (rng() - 0.5) * 0.838, 0.389, stove.z + 0.798, 0.024 + rng() * 0.024, 1);
  for (let i = 0; i < 11; i++) add(stove.x + (rng() - 0.5) * 0.194, 1.057, -3.22, 0.297 + rng() * 0.177, 2);
  for (let i = 0; i < 157; i++)
    add(rng() * 9.54 - 4.77, 0.24 + rng() * 2.94, 7.2 * rng() - 3.6, 0.014 + rng() * 0.018, 3);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  g.setAttribute('spec', new T.Float32BufferAttribute(spec, 3));
  const m = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader:
        weather +
        `
     attribute vec3 spec;
     varying vec4 light;
     varying float type;
     void main(){
       vec3 p=position;
       type=spec.y;
       float t=seconds+spec.z;
       float size=spec.x;
       if(type<.5){
         light=vec4(1.,.576,.216,.491+.136*outside.x+.035*sin(t*4.1));
       }else if(type<1.5){
         float k=fract(seconds*.618+spec.z);
         p.x+=.056*cos(t*4.)*k;
         p.y+=k*.617;
         light=vec4(1.,.62,.21,1.-k*k);
       }else if(type<2.5){
         float k=fract(seconds*.452+spec.z);
         p.x+=.091*cos(t*1.85)*k;
         p.y+=k*.768;
         size*=.54+k;
         light=vec4(.91,.863,.873,.209*(1.-k));
       }else{
         p+=vec3(.18*sin(t*.7),.171*sin(t*.653),.081*cos(t));
         light=vec4(1.,.876,.602,(.29+.183*sin(t*1.511))*(1.-.69*outside.x));
       }
       vec4 v=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*v;
       gl_PointSize=clamp(705.*size/max(.91,-v.z),1.3,383.);
       light.a*=smoothstep(.15,.735,-v.z);
     }
   `,
      fragmentShader: `
     varying vec4 light;
     varying float type;
     void main(){
       vec2 disk=gl_PointCoord*2.-1.;
       float r=dot(disk,disk);
       float a=exp(-4.93*r)*max(0.,1.-r);
       if(type<.5) a=.59*a+.41*exp(-24.*r);
       gl_FragColor=vec4(light.rgb,light.a*a);
     }
   `,
    }),
  );
  group.add(m);
}

function ground(group, theme, plan, uniforms, house, loft) {
  const cloth = kilim(theme, house.id);
  const carpet = new T.Mesh(
    new T.PlaneGeometry(4.48, 2.97),
    wood(new T.MeshLambertMaterial({ map: cloth }), uniforms),
  );
  carpet.rotation.set(-PI / 2, plan.table.angle || 0, 0, 'YXZ');
  carpet.position.set(plan.table.x, 0.006, plan.table.z);
  carpet.scale.set(.85,.87,1);
  carpet.receiveShadow = true;
  group.add(carpet);
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    vertexShader: `
    varying vec2 v;
    void main(){
      v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
   `,
    fragmentShader: `
     varying vec2 v;
     void main(){gl_FragColor=vec4(.071,.038,.039,.532*max(0.,1.-dot(v,v)));}
   `,
  });
  const plane = new T.PlaneGeometry(1, 1);
  function shade(item, y) {
    const shadow = new T.Mesh(plane, mat);
    shadow.rotation.x = -PI / 2;
    shadow.position.set(item.x, y, item.z);
    shadow.scale.set(item.w + 0.589, item.d + 0.519, 1);
    group.add(shadow);
  }
  for (const item of [plan.table, ...plan.seats, ...plan.beds, plan.stove, plan.counter, ...plan.obstacles]) {
    if (item) shade(item, .009);
  }
  if (loft) for (const item of loft.obstacles) shade(item, stairs.height + .026);
  return cloth;
}

export function furnish(scene, house, atlas, exterior) {
  const group = new T.Group();
  scene.add(group);
  scene.background = new T.Color(0x39293a);
  const plan = layout(house);
  const theme = craft(house, plan);
  const loft = hasLoft(house) && buildLoft(house, theme, plan);
  const { stove } = plan;
  const map = atlas ?? paintAtlas();
  const uniforms = {
    outside: { value: new T.Vector4() },
    snowfall: { value: 0 },
    hand: { value: plan.sign },
    watching: { value: false },
    focus: { value: new T.Vector3() },
    fire: { value: new T.Vector3(stove.x, 0.542, stove.z + 0.726) },
    seconds: { value: 0 },
  };
  const paint = wood(new T.MeshLambertMaterial({ map, vertexColors: true }), uniforms);
  const walls = theme.shell.mesh(paint);
  walls.castShadow = false;
  group.add(walls, theme.b.mesh(paint));
  const lit = theme.embers.mesh(new T.MeshBasicMaterial({ vertexColors: true }));
  lit.castShadow = lit.receiveShadow = false;
  group.add(lit);
  windows(group, house, uniforms, exterior);
  const textures = [ground(group, theme, plan, uniforms, house, loft)];
  if (!atlas) textures.push(map);
  flames(group, stove, uniforms);
  flecks(group, theme.lamps, stove, uniforms);
  const ambient = new T.HemisphereLight(0xffdfc7, 0xf1bc99, 1.669);
  const sun = new T.DirectionalLight(0xffebc0, 2.59);
  sun.position.set(-6 * plan.sign, 7.523, -4.841);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -7.54,
    right: 7.54,
    top: 7.28,
    bottom: -7.28,
    near: 0.29,
    far: 21,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00045;
  const light = new T.PointLight(0xff8432, 4.3, 5.7, 1.676);
  light.position.set(stove.x, 0.913, -2.377);
  const warm = new T.PointLight(0xffb457, 4.1, 6.084, 1.867);
  warm.position.set(0.194, 2.465, -1.039);
  group.add(sun, sun.target, light, warm, ambient);
  const pendant = loft && new T.PointLight(0xffcd8e, 6, 7, 1.62);
  if (pendant) {
    pendant.position.set(0, 6.25, -.68);
    group.add(pendant);
  }
  return {
    update(p, time) {
      const { night: dark = 0, rain = 0, snow = 0, dawn = 0, dusk: evening = 0, flash = 0 } = p.climate || {};
      const overcast = rain + snow;
      const twilight = max(evening, dawn);
      uniforms.outside.value.set(dark, overcast, twilight, flash);
      uniforms.seconds.value = time;
      uniforms.watching.value = !!p.room.lookout;
      uniforms.snowfall.value = snow;
      uniforms.focus.value.set(p.room.x, p.room.y + 1.29, p.room.z);
      if (pendant) pendant.intensity = 5.6 + dark * 4.5;
      sun.target.position.y = (p.room.y / stairs.height) * 2;
      sun.position.y = 7.523 + sun.target.position.y;
      ambient.color.copy(blue).lerp(cold, dark);
      ambient.intensity = 1.824 - 0.789 * dark - 0.165 * overcast;
      sun.color
        .copy(pale)
        .lerp(dusk, twilight * 0.81)
        .lerp(night, dark);
      sun.intensity = 2.152 - 1.39 * dark - 0.61 * overcast + 1.31 * flash;
      light.intensity = 4.591 + dark * 2.03 + 0.354 * cos(time * 6) + 0.271 * sin(time * 14.53);
      warm.intensity = 3.741 + dark * 4.801 + 0.117 * cos(time * 2.67);
    },
    dispose() {
      group.removeFromParent();
      const dispose = new Set(textures);
      group.traverse((object) => {
        if (object.geometry) dispose.add(object.geometry);
        if (object.material) dispose.add(object.material);
      });
      dispose.forEach((o) => o.dispose());
      sun.shadow.dispose();
    },
  };
}
