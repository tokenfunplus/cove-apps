// A rippling water sheet refracts a grid of parallel rays. The ratio between
// source and footprint area controls the light collected by each fragment.
function Optics(renderer, scene, camera, sun, U) {
  const camera2 = new T.Camera(),
    basin = new T.Scene(),
    finish = new T.Scene();
  const waterline = Meniscus(finish, camera2, renderer);
  const field = new T.WebGLRenderTarget(384, 384, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    wrapS: T.RepeatWrapping,
    wrapT: T.RepeatWrapping,
  });
  const rays = new T.Mesh(
    new T.PlaneGeometry(2, 2, 124, 124),
    new T.ShaderMaterial({
      uniforms: { t: U.time },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader: `
    uniform float t;
    varying vec2 pos;
    vec2 wave(vec2 p,vec2 k,float a,float s){
     return normalize(k)*a*sin(6.2831853*dot(p,k)+s*t);
    }
    void main(){
     vec2 p=position.xy*.61+.5;
     vec2 bend=wave(p,vec2(3.,1.),.033,1.22)+wave(p,vec2(-2.,4.),.028,-.92)+wave(p,vec2(1.,-6.),.013,.57)
      +wave(p,vec2(7.,3.),.009,-1.12)+wave(p,vec2(-5.,-5.),.008,1.63)+wave(p,vec2(4.,-9.),.004,1.15);
     pos=p;
     gl_Position=vec4((p+bend)*2.-1.,0.,1.);
    }`,
      fragmentShader: `varying vec2 pos;
    void main(){vec2 a=dFdx(pos)*384.,b=dFdy(pos)*384.;float irradiance=abs(a.x*b.y-a.y*b.x);
     gl_FragColor=vec4(vec3(.128*min(7.,irradiance)),1.);}
   `,
    }),
  );
  rays.frustumCulled = false;
  basin.add(rays);
  basin.background = new T.Color(0);
  U.sunSlope = { value: new T.Vector2(0.5, -0.4) };
  U.waveMap = { value: field.texture };
  U.energy = { value: 1 };
  U.airlight = { value: 0.8 };
  U.scatter = { value: 0.12 };
  U.inside = { value: 0 };
  // Share a single projection between the floor, animals, and plants.
  const helpers = `
  uniform sampler2D waveMap; uniform vec3 tankTint;uniform float inside;
  uniform float causticStrength;uniform vec2 sunSlope;
  float focusLight(vec3 wp) {
    vec2 q=(wp.xz+wp.y*sunSlope)*.215;
    float mainBeam=texture2D(waveMap,q,-.15).r;
    float second=texture2D(waveMap,vec2(.32,-.18)+q.yx*.66,1.).r;
    return clamp(mainBeam*.83+second*.36,0.,.96)*causticStrength;
  }
 `;
  function lightSurface(obj, ground = false) {
    const mat = obj.material;
    const parent = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh, rdr) {
      parent.call(mat, sh, rdr);
      sh.uniforms.waveMap = U.waveMap;
      sh.uniforms.inside = U.inside;
      sh.uniforms.sunSlope = U.sunSlope;
      sh.uniforms.causticStrength = U.energy;
      sh.uniforms.tankTint = U.deep;
      sh.vertexShader =
        "varying vec3 glassPosition;\n" +
        sh.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nglassPosition = (modelMatrix * vec4(transformed,1.)).xyz;",
        );
      sh.fragmentShader =
        "varying vec3 glassPosition;\n" +
        helpers +
        sh.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
     vec3 wp=glassPosition;
     if(inside>.5){
       float proximity=length(glassPosition-cameraPosition);
       if(proximity<.5){
         float stipple=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
         if(smoothstep(.21,.50,proximity)<stipple+.00001)discard;
       }
     }
     float glow=focusLight(wp);
     float upward=clamp(dot(normal,normalize(vec3(-.4,1.,.26)))*.86+.29,.0,1.);
     float poolAO=smoothstep(-.1,1.06,wp.y);
     float surfaceLight=` +
            (ground ? "1.0" : "mix(.51,1.02,poolAO)") +
            `;
     float shaft=exp(-.138*abs(wp.x+(wp.y+1.)*sunSlope.x*.6));
     float rimEdge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
     float surfaceLoss=clamp((5.5-wp.y)*.034,0.,.2);
     outgoingLight*=vec3(1.-surfaceLoss,1.-surfaceLoss*.15,1.+.16*surfaceLoss);
     outgoingLight+=rimEdge*(.011+.16*glow)*mix(tankTint,vec3(.46,.92,.94),.65)*poolAO;
     vec3 colorWash=mix(vec3(.78,.91,.99),vec3(1.04,1.,.97),poolAO);
     outgoingLight*=colorWash*surfaceLight*(.65+.24*shaft+glow*upward*1.54);
     outgoingLight+=vec3(.62,.91,.96)*pow(glow,1.8)*upward*.046;
     #include <opaque_fragment>
    `,
        );
    };
    obj.receiveShadow = true;
  }
  // Moving particles use this same water column. Plant shadows are cached and
  // updated only on layout changes so a phone does not redraw them every frame.
  Object.assign(sun.shadow.camera, { left: -7.7, right: 7.7, top: 5.8, bottom: -5.8, near: 0.2, far: 24 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00032;
  sun.shadow.normalBias = 0.017;
  sun.shadow.intensity = 0.72;
  sun.shadow.radius = 2.1;
  sun.castShadow = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  sun.shadow.autoUpdate = false;
  const dirty = () => (sun.shadow.needsUpdate = true);
  dirty();
  const depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
  const image = new T.WebGLRenderTarget(1, 1, {
    depthTexture,
    samples: Math.min(2, renderer.capabilities.maxSamples),
  });
  const finalU = {
    inside: U.inside,
    buffer: { value: image.texture },
    zBuffer: { value: depthTexture },
    pixel: { value: new T.Vector2(1, 1) },
    fieldDepth: { value: 9.8 },
    targetDepth: { value: 9.8 },
    scatter: U.scatter,
    waterColor: U.light,
    depths: U.deep,
    dim: U.bright,
  };
  const lens = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: finalU,
      vertexShader: `varying vec2 v;
    void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
    varying vec2 v;
    uniform sampler2D buffer, zBuffer;
    uniform float fieldDepth,targetDepth,scatter,dim,inside;
    uniform vec2 pixel;
    uniform vec3 waterColor,depths;
    float depth(vec2 p){return 5./(50.-49.9*texture2D(zBuffer,p).x);}
    float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      float d=depth(v);
      vec3 base=texture2D(buffer,v).rgb;
      float farWater=smoothstep(.75,6.,d-fieldDepth);
      float blur=clamp(.64+abs(d-targetDepth)*.26+farWater*1.08,.62,2.7);
      float occlusion=0.;
      vec3 soft=vec3(0.);float sum=0.;
      const mat2 turn=mat2(.62349,.78183,-.78183,.62349);
      vec2 unit=vec2(.897,.442);
      for(int i=0;i<7;i++){
        vec2 delta=unit*pixel;
        float z=depth(v+delta*5.8);
        float diff=d-z;
        occlusion+=smoothstep(.01,.12,diff)*(1.-smoothstep(.2,.84,diff));
        float k=1.-.9*smoothstep(.28,1.3,abs(diff));
        soft+=texture2D(buffer,v+delta*blur).rgb*k;
        sum+=k;unit=turn*unit;
      }
      soft/=max(.01,sum);
      float dof=smoothstep(.2,3.55,abs(d-targetDepth));
      float core=smoothstep(.19,.58,max(base.g,base.b));
      vec3 col=mix(base,soft,.065+.73*dof*(1.-.84*core));
      col*=max(.56,1.-occlusion*.078*(inside>.5 ? 1.-smoothstep(4.,6.3,d) : 1.));
      float mist=clamp(scatter*max(0.,d-fieldDepth+1.)*.53,0.,.66);
      // Match the fog to the transparent edge of the bed at any viewing height.
      vec3 haze=waterColor*(.18+.22*v.y);
      float density=inside>.5 ? 1.-smoothstep(3.0,6.4,d) : 1.-smoothstep(3.8,8.2,d-fieldDepth);
      float glimmer=smoothstep(.09,.43,max(col.r,max(col.g,col.b))-max(depths.r,max(depths.g,depths.b))*.86);
      col=mix(col,haze,mist*density*(1.-glimmer));
      col+=max(soft-.54,0.)*.14;
      if(dim<.58){
        vec2 delta=pixel*5.4;
        vec3 halo=texture2D(buffer,v+delta).rgb+texture2D(buffer,v-delta).rgb+texture2D(buffer,v+vec2(delta.x,-delta.y)).rgb+texture2D(buffer,v+vec2(-delta.x,delta.y)).rgb;
        col+=max(vec3(0.),halo*.25-.18)*.145;
      }
      vec2 q=v-.5;
      col*=1.-.66*dot(q,q);
      col=max(col,vec3(0.));
      // A soft film shoulder retains highlights on the translucent fins.
      col=col*(1.24+.035*dim)/(1.+col*.34);
      col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.075);
      col+=.0018*(grain(gl_FragCoord.xy)-.5);
      gl_FragColor=vec4(max(col,vec3(0.)),1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  lens.frustumCulled = false;
  lens.renderOrder = -10;
  finish.add(lens);
  let tick = -1,
    size = new T.Vector2();
  function draw(time, glassLight, d, focus, inside = false) {
    renderer.getDrawingBufferSize(size);
    if (image.width !== size.x || image.height !== size.y) {
      image.setSize(size.x, size.y);
      finalU.pixel.value.set(1 / size.x, 1 / size.y);
    }
    if (time - tick > 0.042 || tick < 0) {
      renderer.setRenderTarget(field);
      renderer.render(basin, camera2);
      tick = time;
    }
    U.sunSlope.value.set(-sun.position.x / sun.position.y, -sun.position.z / sun.position.y);
    U.inside.value = Number(inside);
    finalU.fieldDepth.value = inside ? 1.85 : d;
    finalU.targetDepth.value = inside ? 2.25 : d - 0.32 - focus * 0.58;
    renderer.setRenderTarget(image);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    waterline(time, glassLight, inside);
    renderer.render(finish, camera2);
  }
  return { lightSurface, dirty, draw };
}
