import * as T from './three.js';

// The outer, inner and white-hot parts of a flame share a moving contour.
// Individual flames, light halos and curls of ash all use one instanced quad.
export function plumes(scene) {
  const quad = new T.PlaneGeometry(2, 1).translate(0, 0.5, 0);
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', quad.attributes.position);
  g.setIndex(quad.index);
  const pin = new T.InstancedBufferAttribute(new Float32Array(896 * 4), 4).setUsage(T.DynamicDrawUsage);
  const size = new T.InstancedBufferAttribute(new Float32Array(896 * 4), 4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('pin', pin);
  g.setAttribute('shape', size);
  const material = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    uniforms: { clock: { value: 0 } },
    vertexShader: `
    attribute vec4 pin,shape;
    varying vec2 uv0;
    varying vec3 info;
    void main(){
      vec4 centre=modelViewMatrix*vec4(pin.xyz,1.);
      uv0=position.xy;
      info=vec3(pin.w,shape.zw);
      vec3 up=vec3(0.,shape.y*uv0.y,0.);
      if(shape.w<.5){
        // Keep the foot of the flame grounded when looking down a slope.
        centre.xyz+=mix(up,mat3(viewMatrix)*up,.66);
      }else centre.xyz+=up;
      centre.x+=uv0.x*shape.x;
      gl_Position=projectionMatrix*centre;
    }`,
    fragmentShader: `
    varying vec2 uv0;
    varying vec3 info;
    uniform float clock;
    void main(){
      float life=info.x,t=clock+info.y,k=info.z;
      float x=uv0.x,y=uv0.y;
      vec3 ink;
      float alpha;
      if(k<.5){
        float wave=sin(t*9.-6.*y);
        float warp=x-.26*y*wave-.125*y*sin(15.*y-12.*t);
        float edge=abs(warp)+.18*sin(warp*8.+y*5.-7.*t)*y;
        float tip=1.-.7*y-.42*y*y+.09*wave;
        float v=tip-.93*edge;
        alpha=smoothstep(-.035,.035,v)*smoothstep(0.,.08,y)*(1.-smoothstep(.92,1.,y));
        ink=mix(vec3(.99,.038,.009),vec3(1.,.24,.007),smoothstep(.07,.29,v));
        ink=mix(ink,vec3(1.,.62,.04),smoothstep(.34,.39,v));
        ink=mix(ink,vec3(1.,.98,.56),smoothstep(.57,.62,v));
      }else{
        vec2 q=vec2(x,y*2.-1.);
        float d=dot(q,q);
        if(k<1.5){
          ink=vec3(1.,.41,.023);
          alpha=pow(max(0.,1.-d),2.3);
        }else{
          float a=atan(q.y,q.x+.0001);
          float scallop=.09*sin(a*5.+t*1.8)+.1*sin(3.*a-t);
          alpha=1.-smoothstep(.48,.9,d+scallop);
          ink=k<2.5?vec3(.19,.12,.125):vec3(.86,.99,1.);
          if(q.y<-.08+scallop)ink*=vec3(.75,.84,.93);
        }
      }
      gl_FragColor=vec4(ink,alpha*life);
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  mesh.visible = false;
  scene.add(mesh);
  let n = 0;
  function add(kind, x, y, z, w, h, alpha, phase) {
    if (n >= pin.count || alpha <= 0) return;
    pin.setXYZW(n, x, y, z, alpha);
    size.setXYZW(n++, w, h, phase, kind);
  }
  function finish(t) {
    mesh.visible = !!n;
    if (!n) return;
    g.instanceCount = n;
    material.uniforms.clock.value = t;
    for (const attr of [pin, size]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, n * 4);
      attr.needsUpdate = true;
    }
    n = 0;
  }
  return { add, finish };
}
