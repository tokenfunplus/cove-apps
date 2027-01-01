import * as T from './three.js';
import { migrants } from './nursery.js';
import { bed } from './ribcage.js';
import { remains } from './fossil.js';
import { city } from './drowned.js';
import { effigy, town } from './deep-stone.js';
import { baskingFish, passage } from './leviathan.js';

const vertex = `
  varying vec3 pigment,P,N,local;
  #ifdef ANCIENT
    uniform vec3 track[33];
    uniform float travel,stature;
  #elif defined(MIGRATING)
    uniform vec3 spine[24];
    uniform float clock;
  #endif
  void main(){
    pigment=color;
    local=position;
    #ifdef ANCIENT
      // Catmull-Rom interpolation between the points on the route. The
      // tail bends with the current, keeping the horns on a rigid skull.
      float station=min(position.z,24.);
      float segment=clamp(station/6.+17.,1.,29.99);
      int i=int(floor(segment));
      float f=fract(segment);
      vec3 a=track[i-1],b=track[i],c=track[i+1],d=track[i+2];
      vec3 r=(c-a)*.5,k=a-2.5*b+2.*c-.5*d,l=1.5*(b-c)+.5*(d-a);
      vec3 center=b+f*(r+f*(k+f*l));
      vec3 along=normalize(r+f*(2.*k+3.*f*l));
      center+=along*(position.z-station)*stature;
      vec3 across=normalize(cross(vec3(0.,1.,0.),along));
      vec3 up=normalize(cross(along,across));
      float t=travel;
      float wave=t*.81+station*.066;
      float tail=smoothstep(9.,94.,-position.z);
      float bend=(.49+12.6*tail*tail)*sin(wave);
      float wing=smoothstep(22.,43.,abs(position.x));
      float flap=sin(.59*t+.029*position.z);
      float heave=1.67*sin(t*.26-.49)+.98*cos(t*.27+.018*station);
      // Slow rolls expose each side of the double crest in turn.
      float bank=.31*sin(t*.27-.93)+.038*sin(.61*t);
      mat2 roll=mat2(cos(bank),sin(bank),-sin(bank),cos(bank));
      vec2 ring=roll*position.xy;
      vec2 radial=roll*normal.xy;
      P=center+stature*(across*(ring.x+bend)+up*(ring.y+heave+wing*flap*6.1));
      N=normalize(across*radial.x+up*radial.y+along*(normal.z-.59*tail*cos(wave)*radial.x));
    #elif defined(MIGRATING)
      float segment=position.x*.25+1.;
      int i=int(floor(segment));
      float s=fract(segment);
      vec3 a=spine[i],b=spine[i+1];
      vec3 along=normalize(mix(b-spine[i-1],spine[i+2]-a,s));
      vec3 across=normalize(cross(along,vec3(0,1,0)));
      vec3 up=normalize(cross(across,along));
      float wave=sin(clock*1.41-position.x*.104);
      float sway=wave*(.16+5.3*pow(smoothstep(16.,89.,position.x),2.));
      float lift=sin(clock*.79-position.x*.065)*smoothstep(7.,21.,abs(position.z))*1.31;
      P=mix(a,b,s)+across*(position.z+sway)+up*(position.y+lift);
      N=along*normal.x+up*normal.y+across*normal.z;
    #else
      P=(modelMatrix*vec4(position,1.)).xyz;
      N=normal;
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`;

const fragment = `
  varying vec3 pigment,P,N,local;
  #ifdef ANCIENT
    uniform float resident;
  #endif
  void main(){
    vec3 sight=P-cameraPosition;
    float d=length(sight);
    vec3 ray=normalize(sight);
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 mist=veil(ray);
    vec3 lightDir=normalize(vec3(.41,.82,-.51));
    float skylight=max(0.,dot(n,lightDir));
    float diffuse=max(0.,dot(n,-ray));
    float rim=pow(1.-clamp(diffuse,0.,1.),2.);
    vec3 c;
    #ifdef ANCIENT
      // The skin recedes into one dark mass at range. Only reflected
      // light along the crest and on the flanks travels through the water.
      vec2 uv=local.zy+local.x*vec2(.33,.42);
      float grain=noise(uv*4.8);
      float broad=noise(uv*.31);
      float plates=noise(uv*.84+vec2(.044,1.3)*broad);
      float stripes=cos(.6347*(local.z-24.75)-.078*local.y+.49*broad);
      float saddle=smoothstep(.0,.85,stripes)*smoothstep(1.,17.,abs(local.x));
      float fleck=smoothstep(.69,.84,grain*.24+plates*.76);
      float top=smoothstep(-12.,5.,local.y+3.*broad+saddle*2.);
      vec3 tint=mix(vec3(.091,.139,.153),vec3(.012,.032,.053),top);
      tint+=vec3(.034,.051,.055)*saddle+vec3(.058,.096,.092)*fleck;
      if(pigment.r>1.5)tint=vec3(.117,.152,.15)*(.83+.16*cos(3.15*local.y));
      if(pigment.r<0.)tint=pigment.r<-.8?vec3(.0008):vec3(.164,.122,.063);
      vec3 color=tint*(.45+.29*plates+.36*broad+.18*grain)*(.185+.57*skylight+.084*diffuse);
      color+=vec3(.039,.106,.156)*rim*max(.0,n.y+.14);
      float detail=exp(-.000121*d*d);
      float inner=smoothstep(2345.,2520.,-cameraPosition.x);
      float arrival=mix(1.,smoothstep(2365.,2475.,-cameraPosition.x),resident);
      float shape=1.-smoothstep(115.+75.*inner,237.+222.*inner,d);
      shape*=smoothstep(159.,240.,-cameraPosition.y)*arrival;
      if(shape<.001)discard;
      vec3 shade=mix(mist*.108+vec3(.00042,.0011,.0028),color,detail);
      shade+=vec3(.006,.018,.031)*pow(max(0.,n.y),3.)*(1.-detail);
      shade+=vec3(.019,.052,.064)*rim*skylight;
      shade+=vec3(.012,.056,.061)*inner*max(n.y,.0)*(.28+rim);
      c=mix(mist,shade,shape);
    #elif defined(MIGRATING)
      // Broken pale flecks lie beneath the skin. Nothing emits light.
      vec2 uv=local.xy+vec2(.21,.39)*local.z;
      vec2 cell=uv*.67;
      vec2 spot=fract(cell)-.5;
      vec2 offset=vec2(noise(floor(cell)*1.48),noise(floor(cell).yx+37.))-.5;
      float fleck=1.-smoothstep(.052,.116,length(spot+offset*.53));
      float back=smoothstep(-3.,.8,local.y+.36*sin(local.x*.3));
      float strip=pow(.5+.5*sin(1.39*local.x+.5*local.y+4.*noise(uv*.34)),6.);
      float grain=noise(uv*8.)*.28+noise(uv*.71)*.33+.64;
      vec3 skin=mix(vec3(.14,.21,.22),vec3(.014,.04,.063),back);
      skin+=vec3(.075,.115,.115)*(fleck+.36*strip)*back;
      skin*=grain*pigment*(.24+.89*skylight+.21*diffuse);
      skin+=vec3(.06,.127,.16)*rim*skylight;
      float haze=exp(-.00031*d*d);
      c=mist*(1.-.88*haze)+skin*exp(-.00112*d*d);
    #elif defined(FOSSIL)
      // The dark seabed and denser water soften the shape from afar.
      // At arm's length the same surfaces look pitted and mineralised.
      vec2 uv=vec2(P.x*.75+P.z,P.y+.46*P.x);
      float silt=noise(uv*.3);
      float chip=noise(uv*2.7);
      float grain=noise(uv*13.);
      float fade=1.-smoothstep(113.,183.,d);
      // Near the bottom, fine sediment scatters the available light.
      // From the clearer water above the bed the silhouette carries further.
      float murk=smoothstep(142.,174.,-cameraPosition.y);
      float haze=smoothstep(15.,140.,d);
      float veilDepth=exp(-murk*.00074*d*d);
      float layer=abs(sin(.92*uv.y+.2*uv.x+2.71*silt+chip*.69+grain*.22));
      float fracture=(1.-smoothstep(.013,.073,layer))*smoothstep(.25,.72,silt);
      float salt=noise(uv*vec2(.42,1.57)+vec2(.27,1.62)*chip);
      float moss=smoothstep(.48,.82,silt*.63+chip*.29+grain*.08);
      float mineral=.42+.36*silt+.28*salt+.12*chip+.2*grain-.42*fracture;
      mineral*=1.-.58*moss;
      mineral*=1.-.27*smoothstep(.65,.77,grain);
      float base=.25+.75*smoothstep(.47,14.,local.y+4.*chip);
      float bounce=.166+.13*diffuse+.75*skylight+.11*rim;
      vec3 lime=mix(vec3(.18,.255,.254),vec3(.075,.179,.218),haze);
      vec3 bone=lime*mineral*bounce*base*pigment.r;
      bone+=vec3(.015,.036,.051)*rim;
      bone=mix(bone,bone*vec3(.39,.64,.61),moss);
      bone=mix(mist,bone,veilDepth);
      c=mix(mist,bone,fade*(1.-.38*haze));
    #elif defined(STONE)
      // Diffuse light reaches the face through the water column. The
      // apparent value depends only on the surface and the water between
      // that surface and the eye, never a scripted reveal or a timer.
      vec2 uv=vec2(P.z+.71*P.x,P.y-.24*P.x);
      float broad=noise(uv*.31);
      float scale=noise(uv*1.4+.27*broad);
      float pits=noise(uv*8.);
      float marks=noise(uv*vec2(3.7,.16))*.53+noise(uv*vec2(1.28,.093))*.47;
      float stone=.46+.26*broad+.24*scale+.15*pits+.18*marks;
      float vein=abs(sin(.41*uv.y+.26*uv.x+3.2*broad+.72*scale+.16*pits));
      stone*=1.-.24*(1.-smoothstep(.012,.073,vein))*(1.-smoothstep(.48,.75,marks));
      float bounce=.115+.095*diffuse+.076*max(0.,-n.y);
      float form=stone*pigment.r*(bounce+.81*skylight+.15*rim);
      vec3 rock=vec3(.22,.266,.29)*form;
      float relief=exp(-.00094*d*d);
      float outline=1.-smoothstep(39.,111.,d);
      c=mist*(1.-outline*.94)+rock*relief;
    #else
      // Empty streets, with just the remaining colour of submerged rock.
      float age=.52+.41*noise(P.xz*.64+P.y*.34)+.22*noise(P.xy*3.);
      float level=.053+dot(pigment,vec3(.26,.52,.22))*.63;
      vec3 masonry=vec3(.27,.44,.53)*age*level*(.33+skylight+.24*diffuse);
      c=mix(mist,masonry,exp(-.00076*d*d));
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;

export function abyss(parent, water, light) {
  const spine = Array.from({ length: 24 }, () => new T.Vector3());
  function mesh(geometry, defines, extra = {}) {
    const material = new T.ShaderMaterial({
      uniforms: { ...water, spine: { value: spine }, ...extra },
      defines,
      vertexColors: true,
      side: T.DoubleSide,
      vertexShader: vertex,
      fragmentShader: light + fragment,
    });
    const model = new T.Mesh(geometry, material);
    parent.add(model);
    return model;
  }
  const figure = mesh(effigy(), { STONE: 1 });
  figure.position.set(city.king, city.y, city.z);
  const bones = mesh(remains(), { FOSSIL: 1 });
  bones.position.set(bed.x, bed.y, bed.z);
  const streets = mesh(town(), {});
  const giant = mesh(baskingFish(), { MIGRATING: 1 });
  giant.frustumCulled = false;
  const school = migrants(mesh);
  return (p) => {
    school(p);
    const range = Math.hypot(p.x - city.king, p.z - city.z);
    bones.visible = p.depth > 11 && Math.abs(p.x - bed.x) < 260 && Math.abs(p.z - bed.z) < 290;
    figure.visible = range < 160;
    streets.visible = range < 225 && p.depth > 42;
    // Only skip drawing when the entire circuit is hidden by water.
    giant.visible = p.x > -1460 && p.x < -1090 && p.z > -316 && p.z < 18 && p.depth < 176;
    if (giant.visible) for (let i = 0; i < spine.length; i++) passage(p.time, (1 - i) * 4, spine[i]);
  };
}
