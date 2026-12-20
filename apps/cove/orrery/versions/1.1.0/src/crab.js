import * as T from './three.js'
import { dust, veil, plasma, rays } from './crab-data.js'

const vertex = `
uniform float clock, pixels, layer, inside;
attribute float weight;
varying vec3 light;
varying float kind;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  gl_Position = projectionMatrix * mv;
  float px = pixels * projectionMatrix[1][1] / max(.02, -mv.z);
  float b = weight;
  kind = 0.;
  float diameter;
  float fade = smoothstep(.02, .24, -mv.z);
  if (layer == 0.) {
    // Hubble filaments. Let the near shell recede as the camera passes it.
    light = mix(vec3(1.17,.133,.044),vec3(1.57,1.08,.46),b*b)*b;
    light *= (.74-.52*inside)*fade;
    diameter = .017 * px;
  } else if (layer == 1.) {
    kind = 1.;
    light = mix(vec3(.051,.002,.009),vec3(.002,.018,.05),b*b) * b;
    light *= (1.03-.71*inside)*fade;
    diameter = .092 * px;
  } else if (layer < 4.) {
    // Outward travelling pulses, slowed dramatically for the flight.
    float r = length(position);
    float crest = .5+.5*cos(126.*r-3.25*clock+12.*position.x);
    float wave = .8 + .2*crest + .48*crest*crest*crest*inside;
    if(layer == 2.) {
      light = mix(vec3(.123,.034,.31),vec3(.041,.235,.45),b*b);
      light *= (.375+.07*inside)*wave*b;
      diameter = .0153 * px;
    } else {
      light = mix(vec3(.152,.016,.39),vec3(.014,.32,.67),b);
      light *= (.376+.08*inside)*wave*b;
      diameter = .0133 * px;
    }
    light *= smoothstep(.008,.048,-mv.z);
  } else if (layer == 4.) {
    kind = 1.;
    diameter = max(1.75, 3.45 * b * pixels/380.);
    light = mix(vec3(.52,.73,1.21),vec3(1.1,.77,.49),step(.7,fract(position.x*16.))) * b;
    if(b>1.16) {
      diameter = mix(23.,104.,fract(b*3.16))*clamp(pixels/420.,.55,1.5);
      kind = 2.;
    }
    light *= (1.-.6*inside)*(.92 + .08*sin(1.15*clock+position.y*44.));
  } else if (layer==6.) {
    float r=length(position);
    float k=.5+.5*sin(95.*r-4.7*clock);
    light=vec3(.2,.72,.98)*b*(.45+.88*inside)*(.36+.91*k*k);
    diameter = .008 * px;
  } else {
    kind = 3.;
    diameter = min(480.,pixels*(.48 + .39*inside));
    light = vec3(.76,.87,1.) * (1.47+.15*sin(clock*4.1));
  }
  gl_PointSize = clamp(diameter,1.45,kind>1.?480.:88.);
  light *= min(1.,diameter*diameter/(gl_PointSize*gl_PointSize));
}
`
const fragment = `
varying vec3 light;
varying float kind;
void main() {
  vec2 p = gl_PointCoord*2.-1.;
  float q = dot(p,p);
  if(q>1.)discard;
  vec3 col=light*exp(-5.75*q);
  if (kind<.5) col=light*(.75*exp(-23.*q)+.25*exp(-5.3*q));
  if(kind>1.5) {
    float r=sqrt(q), dx=min(abs(p.x),abs(p.y));
    float crosshair=exp(-dx*181.-r*4.);
    float core=exp(-q*1120.);
    float halo=exp(-r*9.);
    float glint=1.84*core+.47*halo+.62*crosshair;
    if(kind>2.5) {
      glint=2.45*core+.96*halo+1.52*crosshair+.18*exp(-r*3.4);
      glint+=.57*exp(-abs(abs(p.x)-abs(p.y))*168.-r*7.);
    }
    col=light*glint*(1.-smoothstep(.74,1.,r));
  }
  gl_FragColor=vec4(col,1.);
}
`

// Screen blending integrates the point samples regardless of traversal order.
// One packed record stores x/y (11 bits each), z (10 bits) and emission.
function decode(encoded, radius) {
  const data = atob(encoded)
  const n = data.length/5
  const xyz = new Float32Array(3*n), energy = new Float32Array(n)
  for (let i=0,k=0; i<n; i++,k+=5) {
    const code = data.charCodeAt(k) | data.charCodeAt(k+1)<<8 |
      data.charCodeAt(k+2)<<16 | data.charCodeAt(k+3)<<24
    xyz[i*3] = radius*((code&2047)/1023.5-1)
    xyz[i*3+1] = radius*((code>>>11&2047)/1023.5-1)
    xyz[i*3+2] = radius*((code>>>22)/511.5-1)
    energy[i] = data.charCodeAt(k+4)/255
  }
  return [xyz, energy]
}

// Illustrative light traces. The two jet paths follow cross-sectional centroids
// of the NASA mesh. The arcs use the plane of its inner ring.
function streams() {
  const paths = [
    [[0,0,0],[-.0317,-.0417,-.0269],[-.0802,-.0685,-.0425],[-.1182,-.0846,-.0684],[-.1544,-.0811,-.11],[-.1779,-.0833,-.1589],[-.1982,-.1082,-.1996],[-.2144,-.1427,-.233],[-.2394,-.1851,-.2534],[-.274,-.2196,-.2646],[-.30,-.2356,-.2821]],
    [[0,0,0],[.0355,.0499,.0217],[.0439,.0826,.0607],[.0523,.1124,.101],[.076,.1449,.1248],[.105,.1756,.1476],[.12,.2026,.1852],[.1198,.2345,.2253],[.1242,.2689,.2594],[.1466,.3063,.2834],[.1664,.3335,.3084],[.1693,.3567,.3289]]
  ]
  const xyz=[],light=[]
  const pos=new T.Vector3()
  for(const path of paths) {
    const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
    for(let i=0;i<1280;i++) {
      const t=i/1280
      line.getPoint(t,pos)
      for(let j=0;j<5;j++) {
        const a=j*2.4+t*(7+j*2),k=(.004+t*.023)*Math.sin(j*5.19+t*3)
        const b=Math.cos(a)*k, c=Math.sin(a)*k
        xyz.push(pos.x+b*.75,pos.y+c*.63-b*.46,pos.z-c*.73-b*.46)
        light.push((.46-.35*t)*(.71+.28*Math.sin(i*.006+j*7)))
      }
    }
  }
  for(const [ring,brightness] of [[.066,.12],[.086,.45],[.098,.17],[.159,.089],[.205,.11]]) {
    for(let i=0;i<2304;i++) {
      const a=i*Math.PI/1152
      const r=ring*(1+.02*Math.sin(a*3+ring*51)+.01*Math.sin(a*8))
      const b=r*Math.cos(a),c=r*Math.sin(a)
      xyz.push(.0544*b+.759*c-.022,-.6706*b-.4536*c+.004,.7398*b-.467*c)
      light.push(brightness*(.59+.39*Math.sin(3*a+ring*123)))
    }
  }
  return [new Float32Array(xyz),new Float32Array(light)]
}

function sky() {
  let seed=1794
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const count=62000
  const xyz=new Float32Array(count*3), light=new Float32Array(count)
  for(let i=0;i<count;i++) {
    const a=random()*Math.PI*2, z=random()*2-1, d=11+random()*9, r=d*Math.sqrt(1-z*z)
    xyz[i*3]=Math.cos(a)*r
    xyz[i*3+1]=Math.sin(a)*r
    xyz[i*3+2]=z*d
    light[i]=.2+.98*random()**9
  }
  return [xyz,light]
}

export function crab(scene, camera) {
  const group = new T.Group()
  group.name = 'M1'
  scene.add(group)
  scene.background=new T.Color(0x020408)
  const clock={value:0}, pixels={value:480}, inside={value:0}
  function layer(index, [xyz, weight]) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
    geometry.setAttribute('weight',new T.BufferAttribute(weight,1))
    const material = new T.ShaderMaterial({
      vertexShader:vertex, fragmentShader:fragment,
      uniforms:{layer:{value:index},clock,pixels,inside},
      transparent:true,depthWrite:false,depthTest:false,
      blending:T.CustomBlending,blendSrc:T.OneMinusDstColorFactor,blendDst:T.OneFactor
    })
    const cloud = new T.Points(geometry,material)
    cloud.frustumCulled=false
    cloud.onBeforeRender=renderer=>{pixels.value=renderer.domElement.height*.5}
    group.add(cloud)
  }
  layer(0,decode(dust,1.23))
  layer(1,decode(veil,1.23))
  layer(2,decode(plasma,.45))
  layer(3,decode(rays,.45))
  layer(4,sky())
  layer(6,streams())
  layer(5,[new Float32Array(3),new Float32Array([1])])
  return {
    update({ time = 0, yaw = 0, pitch = 0, zoom = 1, aspect = 1, passage = 0 }) {
      const s=T.MathUtils.smoothstep(passage,0,1)
      const t=T.MathUtils.smoothstep(passage,.45,1)
      const d=5*Math.exp(-3.05*s+.87*t)
      const height=1.96*Math.exp(-1.53*s+.87*t)*Math.max(1,.98/aspect)/zoom
      const a=yaw+.27*Math.sin(s*5.)+2.62*t, p=pitch-.19*Math.sin(s*6.)
      const x=-.035*(1-s),y=.066*(1-s)
      camera.position.set(x+d*Math.sin(a)*Math.cos(p),y+d*Math.sin(p),d*Math.cos(a)*Math.cos(p))
      camera.lookAt(x,y,0)
      camera.near=.01
      camera.far=42
      camera.fov=360/Math.PI*Math.atan(height/(2*d))
      camera.aspect=aspect
      camera.updateProjectionMatrix()
      clock.value=time
      inside.value=T.MathUtils.smoothstep(passage,.26,.75)
    },
    dispose() {
      scene.remove(group)
      for (const child of group.children) {
        child.geometry.dispose()
        child.material.dispose()
      }
      group.clear()
    }
  }
}
