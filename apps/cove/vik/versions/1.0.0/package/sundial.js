import * as T from './three.js';

// Angular cells stay fixed as the player walks. Use two different star
// densities, sampling the same tiny seeded texture as the cloud bands.
export const celestial = `
uniform vec4 west;
uniform vec4 airMass;
uniform vec3 sunRay,moonRay,lightning;
float constellations(vec2 uv,float cells) {
  vec2 u=uv*cells;
  vec2 id=floor(u);
  id.x=mod(id.x,cells);
  vec4 dice = textureLod(noiseMap,(id+vec2(.5, .5))/256.,0.);
  vec2 point=fract(u)-(.14+.72*dice.xy);
  float d=length(point);
  float star=1.-smoothstep(.004,.042+.052*dice.z,d);
  float rays=max(0.,1.-abs(point.x)*41.)*max(0.,1.-abs(point.y)*6.)
            +max(0.,1.-abs(point.y)*41.)*max(0.,1.-abs(point.x)*6.);
  float pulse=.71+.29*sin(clock*(1.+1.3*dice.z)+48.*dice.x);
  return (star+.64*rays*step(.79,dice.z))*smoothstep(.73,1.,dice.w)*pulse;
}

vec3 aurora(float a, float h, float phase){
  float turn=a+phase;
  float arc=.23+.06*sin(turn*4.+clock*.061)+.043*sin(turn*7.-clock*.053)+.015*sin(turn*14.+clock*.113);
  float drape=h-arc;
  float pleat=turn+.095*drape+.019*sin(12.*turn+clock*.11);
  float broad=n(vec2(pleat*18.,.066*clock+phase));
  float fine=n(vec2(pleat*134.,.15*clock+phase));
  float silk=.58*broad+.42*fine;
  float curtain=smoothstep(-.025,.008,drape)*(1.-smoothstep(.02,.19+.13*broad,drape));
  float hem=exp(-abs(drape)*72.);
  float fold=.43+.41*sin(8.*turn+sin(clock*.12));
  vec3 dye=mix(vec3(.012,.83,.57),vec3(.22,.169,.72),smoothstep(.022,.17,drape));
  return dye*(hem*.29+curtain*(.18+.5*silk*silk))*(.25+fold*.75);
}`;

export const horizon = `
float twilight=west.x;
float overcast=west.y;
float night=west.w;
if(twilight+night+overcast>.0005) {
  float gap=length(r-sunRay);
  float glow=exp(-gap*3.38);
  // At altitude the view extends below the cloud plane. Lose contrast
  // before the projection flattens, or one row stretches down the sky.
  float cloudContrast=smoothstep(0.,.135,r.y);
  float cirrus=mix(.5,fbm(r.xz*3./(.21+h)+clock*.022),cloudContrast);
  float cotton=smoothstep(.22,.74,paint.r)*(1.-smoothstep(.65,.93,uv.y))*ready;
  float banks=smoothstep(.34,.84,paint.r*.66+cirrus*.46)*smoothstep(.0,.21,h);
  if(twilight>0.) {
    vec3 daybreak=mix(vec3(1.,.33,.155),vec3(1.,.511,.393),airMass.x);
    vec3 sunset=mix(daybreak,vec3(.183,.086,.302),smoothstep(.025,.46,h));
    sunset=mix(sunset,vec3(.029,.026,.162),smoothstep(.4,.96,h));
    vec3 shade=mix(vec3(.237,.077,.184),vec3(.896,.25,.153),paint.r);
    shade+=vec3(.52,.293,.154)*(glow+.24*cirrus);
    sunset=mix(sunset,shade,banks*.85);
    sunset+=vec3(.385,.177,.079)*exp(-abs(h-.137)*12.)*(1.-.73*cotton);
    sunset+=vec3(.17,.061,.021)*(cirrus-.5);
    sunset+=vec3(1.49,.599,.166)*glow+vec3(.51,.136,.041)*exp(-h*15.);
    sunset+=vec3(1.8,1.5,.815)*(1.-smoothstep(.036,.038,gap));
    color=mix(color,sunset,twilight);
  }
  if(night>0.) {
    vec3 midnight=mix(vec3(.056,.158,.274),vec3(.009,.022,.095),smoothstep(.0,.39,h));
    midnight=mix(midnight,vec3(.003,.004,.019),smoothstep(.38,.92,h));
    vec2 field=vec2(a,asin(min(h,1.)))*.15915494;
    float stars=constellations(field,138.)+.45*constellations(field,272.);
    float moon=length(r-moonRay);
    float face=1.-smoothstep(.035,.0368,moon);
    float irregular=fbm((r.xy+r.zy)*75.);
    midnight+=vec3(.71,.88,1.)*stars*smoothstep(.068,.21,h)*(1.-smoothstep(.9,1.,h));
    float north=smoothstep(.01,.58,-r.z);
    if(north>.001) midnight+=north*(aurora(a,h,0.)+.37*aurora(a,h-.098,1.46));
    midnight+=vec3(.32,.61,1.)*(.173*exp(-moon*7.)+.23*exp(-moon*32.));
    midnight=mix(midnight,vec3(.891,.959,1.)*(.86+.14*smoothstep(.31,.44,irregular)),face);
    vec3 cloudHue=mix(vec3(.019,.033,.108),vec3(.055,.137,.229),paint.r);
    cloudHue+=vec3(.115,.23,.35)*exp(-moon*7.);
    midnight=mix(midnight,cloudHue,banks*.85);
    color=mix(color,midnight,night);
  }
  if(overcast>0.) {
    float curtain=fbm(r.xz*6./(.175+h)+vec2(clock*.058,clock*.027));
    float shade=mix(.68,1.21,smoothstep(.38,.64,curtain+.058*(cirrus-.5)));
    vec3 squall=mix(vec3(.237,.334,.443),vec3(.031,.057,.104),smoothstep(.01,.48,h));
    squall+=vec3(.28,.33,.384)*airMass.z*.57;
    squall*=mix(1.,shade*(.855+.26*banks),cloudContrast);
    squall+=vec3(.158,.088,.078)*twilight*exp(-3.*h);
    squall*=mix(vec3(1.),vec3(.12,.155,.27),night);
    color=mix(color,squall,overcast);
    if(west.z>.001){
      // Branches share the main stem until their split. A second pulse
      // illuminates the same channel during a single strike.
      float reach=dot(r.xz,lightning.xy);
      float x=dot(r.xz,vec2(lightning.y,-lightning.x));
      float stem=x+.184*(h-.31)+.113*(n(vec2(h*24.,lightning.z))-.5)
                +.044*(n(vec2(h*83.,lightning.z+1.))-.5);
      float kink=.55+.39*n(vec2(h*38.,lightning.z+5.));
      float fork=min(abs(stem+max(.276-h,0.)*kink),abs(stem-max(.341-h,0.)*kink));
      float bolt=(1.-smoothstep(.0005,.0037,abs(stem)));
      bolt+=.45*(1.-smoothstep(.0002,.0029,fork))*smoothstep(.118,.265,h);
      float halo=exp(-abs(stem)*28.);
      float charge=(.29*halo+3.8*bolt)*smoothstep(.5,.82,reach)*(1.-smoothstep(.34,.58,h));
      color+=west.z*vec3(.47,.57,.86)*(.19+cotton*.32+charge);
    }
  }
}`;

// Opaque scenery includes painted, unlit details as well as cel materials.
// Multiply just the pixels that have geometry in front of the sky. Transparent
// fire, lamps, the sky and the HUD retain their own emission. No scene copy.
function outdoorTint(scene, grade) {
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { grade },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: 'uniform vec3 grade;void main(){gl_FragColor=vec4(grade,1.);}',
      depthWrite: false,
      depthFunc: T.GreaterDepth,
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.DstColorFactor,
      blendDst: T.ZeroFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
    }),
  );
  quad.frustumCulled = false;
  quad.renderOrder = -1000;
  scene.add(quad);
  return quad;
}

export function sundial(scene, shared, sun) {
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  const sky = hemi.color.clone(),
    ground = hemi.groundColor.clone();
  const fog = scene.fog.color.clone(),
    noon = sun.color.clone();
  const rose = new T.Color(0xffbead),
    amber = new T.Color(0xff935a),
    silver = new T.Color(0xafd7ff),
    air = new T.Color(0x96b5cd),
    snowHaze = new T.Color(0xc9deed),
    moon = new T.Color(0xabc3ff),
    indigo = new T.Color(0x718acc),
    blue = new T.Color(0x8299cc);
  const twilightTint = new T.Vector3(1, 0.766, 0.744),
    dawnTint = new T.Vector3(1, 0.849, 0.867),
    blueHour = new T.Vector3(0.344, 0.486, 0.756),
    gray = new T.Vector3(0.673, 0.782, 0.874);
  const quad = outdoorTint(scene, shared.grade);
  const light = shared.skyKey.value;
  return (c = {}) => {
    const {
      hour = 12,
      dawn = 0,
      dusk = 0,
      night = 0,
      cloud = 0,
      rain = 0,
      snow = 0,
      storm = 0,
      flash = 0,
      wet = 0,
    } = c;
    const twilight = Math.max(dawn, dusk);
    const overcast = Math.min(1, Math.max((cloud - 0.05) * 0.64, rain * 0.928, snow * 0.933, storm));
    shared.west.value.set(twilight, overcast, flash, night);
    shared.airMass.value.set(dawn, rain, snow, wet);
    const angle = ((hour - 6.275) * Math.PI) / 12;
    const east = Math.cos(angle),
      arc = Math.sin(angle);
    const sunRay = shared.sunRay.value.set(east, 0.214 + 0.89 * arc, 0.665 * arc - 0.235).normalize();
    const moonRay = shared.moonRay.value.set(-east, 0.071 - 0.19 * arc, -0.947).normalize();

    // Keep the key light above ridgelines even when the disk itself has set.
    light.copy(sunRay).lerp(moonRay, night);
    light.y = Math.max(0.31, light.y);
    sun.position.copy(sun.target.position).addScaledVector(light.normalize(), 62);
    if (flash > 0) {
      const strike = c.strike ?? 0;
      const direction = strike * 2.4;
      shared.lightning.value.set(-Math.cos(direction), -Math.sin(direction), strike % 249);
    }
    const warm = dawn > dusk ? rose : amber;
    scene.fog.color
      .copy(fog)
      .lerp(warm, 0.78 * twilight)
      .lerp(snowHaze, snow)
      .lerp(air, overcast * (1 - snow))
      .lerp(blue, night);
    scene.fog.density *= 1 + 0.14 * twilight + 0.98 * overcast + 0.22 * snow;
    sun.color
      .copy(noon)
      .lerp(warm, twilight * 0.91)
      .lerp(silver, overcast)
      .lerp(moon, night);
    sun.intensity = Math.max(0.66, 2.54 - 0.42 * twilight - 1.341 * overcast - 0.91 * night) + 1.7 * flash;
    hemi.color
      .copy(sky)
      .lerp(rose, twilight * 0.27)
      .lerp(silver, overcast * 0.71)
      .lerp(moon, night);
    hemi.groundColor
      .copy(ground)
      .lerp(amber, twilight * 0.33)
      .lerp(indigo, night);
    hemi.intensity = 1.68 - 0.19 * twilight - 0.066 * night - 0.28 * overcast + flash * 0.64;
    const grade = shared.grade.value.set(1, 1, 1);
    grade
      .lerp(dawn > dusk ? dawnTint : twilightTint, twilight)
      .lerp(gray, overcast * 0.86)
      .lerp(blueHour, night);
    grade.multiplyScalar(1 - 0.069 * overcast + 0.27 * flash);
    quad.visible = twilight + overcast + night + flash > 0.001;
  };
}
