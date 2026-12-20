import * as T from './three.js';
import { random } from './shore.js';

export function sea(scene) {
  // Reef shallows, a moving lace of foam and sunlit facets in world coordinates.
  const ocean = new T.Mesh(
    new T.PlaneGeometry(220, 220),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, light: { value: new T.Vector3(1, 1, 1) }, indoor: { value: 0 } },
      vertexShader: `
      varying vec2 p;
      void main() {
        vec4 w=modelMatrix*vec4(position,1.);
        p=w.xz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
      fragmentShader: `
      varying vec2 p;
      uniform float time,indoor;
      uniform vec3 light;
      float hash(vec2 v){
        vec3 a=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 p) {
        vec2 k=floor(p), b=fract(p);
        b=b*b*(3.-2.*b);
        return mix(mix(hash(k),hash(k+vec2(1,0)),b.x),mix(hash(k+vec2(0,1)),hash(k+1.),b.x),b.y);
      }
      void main(){
        vec2 q=vec2(p.x*.948-p.y*.316,p.x*.316+p.y*.948);
        float t=time*.55;
        float swell=noise(p*1.7+t*.22);
        float wave=noise(vec2(q.x*2.5-t*.27,q.y*10.2+t*.85)+.94*swell);
        float d=length(p*vec2(.72,1.))-.35*swell+.09*wave;
        float r=length((p-vec2(5.1,-5.5))*vec2(.84,1.))-.31*swell;
        vec2 field=vec2(abs(p.x)-17.,p.y-2.);
        vec2 hills=vec2(min(abs(p.x),abs(abs(p.x)-17.)),p.y+12.);
        float islands=min(length(field*vec2(.753,1.)),length(hills*vec2(.753,1.)))-.35*swell+.09*wave-5.35;
        float shore=mix(min(min(d-4.63,r-.79),islands),length(p)-.95,indoor);
        float shallow=1.-smoothstep(-.45,3.6,shore);
        float ripple=noise(q*vec2(.65,1.4)+t*.22)+.28*wave;
        vec3 a=mix(vec3(.04,.48,.66),vec3(.07,.74,.77),.66*ripple+.30*smoothstep(-6.,8.,q.y));
        a=mix(a,vec3(.27,.85,.77),shallow*.84);
        a+=vec3(.026,.045,.042)*(wave-.35);
        float crest=sin(shore*8.8-t*2.2+swell*3.+wave);
        float froth=(smoothstep(.88,.99,crest)*.61+smoothstep(.60,.87,wave)*.72)*(1.-smoothstep(.03,.87,shore));
        a=mix(a,vec3(.85,1.,.95),clamp(froth,0.,.76));
        float arc=abs(ripple-.61);
        a+=vec3(.13,.09,.056)*(1.-smoothstep(.0,.035,arc))*shallow;
        float glitter=smoothstep(.82,.97,wave)*(.44+.32*sin(8.*q.x));
        a=mix(a,vec3(.94,1.,.97),glitter);
        a=mix(a,vec3(.62,.86,.94),smoothstep(20.,40.,-q.y)*.70);
        a*=1.-.24*(1.-smoothstep(0.,.27,shore));
        float dock=length(max(abs(p-vec2(.29,4.83))-vec2(.79,1.4),0.));
        a*=1.-.22*(1.-smoothstep(.0,.41,dock))*(1.-indoor);
        gl_FragColor=vec4(light*a,1.);
      }`,
    }),
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.76;
  scene.add(ocean);
  const rng = random(56);
  const stars = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ color: 0xfffee4 }),
    180,
  );
  const dummy = new T.Object3D();
  const glints = Array.from({ length: stars.count }, () => [
    (rng() - 0.5) * 54,
    (rng() - 0.5) * 38 - 5,
    rng() * 60,
    0.03 + rng() * 0.073,
  ]);
  scene.add(stars);
  return (time, light, room) => {
    const u = ocean.material.uniforms;
    u.time.value = time;
    u.light.value.set(...light);
    u.indoor.value = Number(room);
    glints.forEach(([x, z, phase, r], i) => {
      const s = Math.pow(Math.max(0, Math.sin(time * 2 + phase)), 4) * r;
      dummy.position.set(x, -0.73, z + 0.06 * Math.sin(time + phase));
      dummy.scale.set(1.42 * s, 0.32 * s, 0.32 * s);
      dummy.rotation.y = 0.32;
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    });
    stars.instanceMatrix.needsUpdate = true;
    stars.material.color.setRGB(...light);
  };
}
