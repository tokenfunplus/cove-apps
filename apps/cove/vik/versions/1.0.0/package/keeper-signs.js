import * as T from './three.js';
import { waveRadius } from './keeper-patterns.js';

const { PI, sin, cos } = Math;
const water = 0x65ebff,
  foam = 0xf5ffff,
  gold = 0xffc455;
const turn = PI * 2;

// The plane is scaled to the same world-space limits as dangerAt(). Edges
// stay fixed during windup; only the highlighted front can deal damage.
function sign() {
  const geometry = new T.PlaneGeometry(2, 2).rotateX(-PI / 2);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { style: { value: 0 }, clock: { value: 0 }, inner: { value: 0 }, front: { value: 0 } },
    vertexShader: `
      varying vec2 v;
      void main(){
        v=vec2(position.x,-position.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 v;
      uniform int style;
      uniform float clock,inner,front;
      const float tau=6.2831853;
      const vec3 mist=vec3(.66,1.,1.), honey=vec3(1.,.76,.2);
      float line(float x,float w) {
        float aa=clamp(fwidth(x)*.63,.002,.045);
        return 1.-smoothstep(w-aa,w+aa,abs(x));
      }
      void main(){
        float t=min(clock,1.), release=max(0.,clock-1.);
        float r=length(v);
        float angle=atan(v.y,v.x+.00001);
        float flash=.5+.5*cos(tau*t*(1.+t));
        float alpha=.5;
        vec3 color=honey;
        if(style==0){
          // Mill race. Embossed chevrons point along the locked rush.
          float x=abs(v.x), y=v.y*.5+.5;
          float f=abs(fract(y*5.+.7*x-1.3*t)-.5);
          float marks=line(f,.085)*step(x,.56);
          float stitches=line(x-.76,.017)*step(.5,fract(y*19.));
          float edge=max(line(x-.955,.034),line(y-.987,.012));
          float run=1.-smoothstep(.0,.15,abs(y-t));
          float trim=max(marks,max(stitches,edge));
          color=mix(vec3(.043,.035,.18),vec3(.0,.57,.71),.25+.47*flash+run*.28);
          color=mix(color,mix(honey,mist,step(y,t)),trim);
          alpha=max(.43+.16*t+.18*run,trim);
          if(clock>1.){
            color=mix(vec3(.0,.58,1.),mist,max(marks,line(y-front,.044)));
            alpha*=smoothstep(front-.32,front,y);
          }
        }else if(style==1){
          // The unshaded hollow under the crab is a safe pocket.
          float curl=.021*sin(13.*angle+tau*t)+.012*sin(29.*angle-tau*t);
          float edge=max(line(r-inner,.009),line(r-.984,.012));
          float band=line(r-.93+curl,.008)*.88;
          float pearl=line(r-.88,.013)*line(sin(14.*angle),.16);
          float ripple=line(fract((r+curl)*6.-t)-.5,.058);
          vec3 deep=mix(vec3(.045,.028,.23),vec3(.035,.32,1.),.34+.37*flash+.17*ripple);
          color=mix(deep,mist,max(pearl,max(edge,band)));
          color=mix(color,honey,edge*step(angle/tau+.5,t));
          alpha=max(.42+.15*flash,max(pearl,max(edge,band)));
          if(clock>1.){
            float wall=line(r-front+curl*.54,.04);
            float surf=line(r-front+curl,.011);
            color=mix(vec3(.05,.54,.87),mist,max(wall*.77,surf));
            alpha=max(wall,max(.09,edge*.51))*(1.-smoothstep(.0,.18,abs(r-front)));
          }
          alpha*=smoothstep(inner-.012,inner,r)*(1.-smoothstep(.988,1.,r));
        }else{
          // The petal tips grow to the edge of each spore bed.
          float a=mod(angle+tau/16.,tau/8.)-tau/16.;
          vec2 p=vec2(r*cos(a),r*sin(a));
          float leaf=abs(p.x-.56*t)*.53+abs(p.y)-.162*t;
          float ink=max(line(leaf,.016),line(r-.95,.026));
          float vein=line(p.y,.014)*step(leaf,.0);
          float bud=max(line(r-.18,.024),line(r-.27,.011));
          float trace=line(r-.95*t,.032);
          color=mix(vec3(.22,.017,.19),vec3(.76,.036,.29),step(leaf,0.)+.12*flash);
          color=mix(color,vec3(.44,1.,.31),max(ink,vein*.67));
          color=mix(color,honey,max(trace,bud));
          alpha=max(.46+.16*t,max(ink,max(trace,bud)));
          if(clock>1.){
            color=mix(vec3(.55,.92,.11),honey,ink);
            alpha*=(1.-release)*(1.-release);
          }
          alpha*=1.-smoothstep(.965,1.,r);
        }
        gl_FragColor=vec4(color,alpha*smoothstep(0.,.08,clock));
        #include <colorspace_fragment>
      }`,
  });
  const plane = new T.Mesh(geometry, material);
  plane.renderOrder = 5;
  return plane;
}

export function keeperSigns(root, shard, shine) {
  const pool = [];
  let count = 0;
  function stamp(style, x, z, clock, width, length = width, yaw = 0, inner = 0, front = 0) {
    if (!pool[count]) {
      const m = sign();
      pool.push(m);
      root.add(m);
    }
    const m = pool[count++];
    m.visible = true;
    m.position.set(x, 0.139, z);
    m.rotation.y = -yaw;
    m.scale.set(width, 1, length);
    const u = m.material.uniforms;
    u.style.value = style;
    u.clock.value = clock;
    u.inner.value = inner;
    u.front.value = front;
  }
  function rush(mark, clock, t, releasing) {
    const length = mark.length + 1.2;
    const mid = length * 0.5;
    stamp(
      0,
      mark.x + mark.dx * mid,
      mark.z + mark.dz * mid,
      clock,
      mark.width,
      mid,
      mark.yaw,
      0,
      (mark.length * t + 1.2) / length,
    );
    const n = releasing ? 56 : 28;
    for (let i = 0; i < n; i++) {
      const k = (i * 0.618 + t * 1.7) % 1;
      const side = (i % 2 ? 1 : -1) * mark.width * (releasing ? 0.57 + 0.37 * k : 0.93);
      const d = releasing ? mark.length * t + 1.31 - 1.4 * k : k * length;
      const x = mark.x + mark.dx * d - mark.dz * side,
        z = mark.z + mark.dz * d + mark.dx * side;
      const h = sin(PI * k) * (releasing ? 1.3 : 0.52);
      shard(x, 0.18 + h, z, 0.046 * h, h * 0.34, mark.yaw, 0.7 + 0.62 * k, i % 3 ? water : foam);
      if (i % 4 === 0) shine(x, 0.23 + h, z, h * 0.31, foam);
    }
  }
  function tide(mark, clock, t, releasing) {
    const r = waveRadius(mark, t);
    stamp(1, mark.x, mark.z, clock, mark.outer, mark.outer, 0, mark.inner / mark.outer, r / mark.outer);
    const n = releasing ? 144 : 44;
    for (let i = 0; i < n; i++) {
      const a = (turn * i) / n + t * 0.42;
      const u = (i * 0.723 + t * 2) % 1;
      const h = sin(PI * u) * (releasing ? 0.65 + 0.31 * cos(a * 11) : 0.27);
      const d = releasing ? r - 0.41 * u : i % 2 ? mark.inner : mark.outer;
      const x = mark.x + sin(a) * d,
        z = mark.z + cos(a) * d;
      shard(x, h * 0.45 + 0.11, z, h * 0.28, h * 0.83, a, 0.45 + u * 0.51, i % 4 ? water : foam);
      shine(x, 0.16 + h, z, h * 0.51, i % 5 ? foam : gold);
    }
  }
  function spores(mark, clock, t, releasing) {
    for (const o of mark.flowers) {
      stamp(2, o.x, o.z, clock, mark.radius);
      for (let i = 0; i < 24; i++) {
        const a = (turn * i) / 24 + 0.37 * t;
        const r = mark.radius * (releasing ? 0.22 + t * 0.69 : 0.92);
        const x = o.x + sin(a) * r,
          z = o.z + cos(a) * r;
        const k = (0.51 + 0.42 * cos(i * 59)) * (releasing ? sin(PI * t) : 0.73 * t);
        const y = 0.12 + k * (releasing ? 1.9 : 0.67);
        const tint = i % 3 ? 0xb6ff72 : gold;
        shard(x, y, z, 0.11 * k, 0.39 * k, a, 0.44 + t * 0.7, tint);
        if (i % 2) shine(x, y + 0.32 * k, z, k * 0.43, tint);
      }
    }
  }
  return (e) => {
    count = 0;
    if (e?.pattern) {
      const releasing = e.state !== 'cast',
        t = e.progress;
      const clock = t + (releasing ? 1 : 0);
      const draw = e.keeper === 'wood' ? spores : e.keeper === 'falls' ? rush : tide;
      draw(e.pattern, clock, t, releasing);
    }
    for (let i = count; i < pool.length; i++) pool[i].visible = false;
    return count;
  };
}
