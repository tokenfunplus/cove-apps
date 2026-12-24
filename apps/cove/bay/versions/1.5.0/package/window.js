"use strict";

// The day and evening views share a horizon. Keep decoded pixels and all
// GPU resources local to a tour. No textures are needed for a solid wall.
async function bayExteriorImages(environment = "bay") {
  try {
    // Only the selected pair is decoded, including in an opaque Cove frame.
    const source =
      environment === "city"
        ? bayCity
        : environment === "forest"
          ? bayForest
          : environment === "court"
            ? bayCourt
            : environment === "snow"
              ? baySnow
              : bayCoast;
    return await Promise.all(
      source.map(async (uri) => {
        const photo = new Image();
        photo.src = uri;
        await photo.decode();
        return photo;
      }),
    );
  } catch {
    // The editor and the rest of the tour still work without a WebP decoder.
    return null;
  }
}

function bayWindow(T, room, images, sill, head, group) {
  const { win, window: span } = room;
  const height = head - sill,
    center = win + span / 2,
    plane = -3.9;
  let photos = [];
  const uniforms = {
    dayPlate: { value: null },
    nightPlate: { value: null },
    hasImages: { value: false },
    rain: { value: false },
    snow: { value: false },
    seconds: { value: 0 },
    depths: { value: new T.Vector2() },
    horizon: { value: 0.515 },
    interior: { value: null },
    reflecting: { value: false },
    windowCenter: { value: new T.Vector3(plane, 145, center) },
    daylight: { value: 1 },
    evening: { value: 0 },
    bearing: { value: 0 },
  };
  function setExterior(environment, pair) {
    photos.forEach((texture) => texture.dispose());
    photos = (pair || []).map((image) => {
      const map = new T.Texture(image);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      map.needsUpdate = true;
      return map;
    });
    uniforms.dayPlate.value = photos[0] || null;
    uniforms.nightPlate.value = photos[1] || null;
    uniforms.hasImages.value = photos.length === 2;
    uniforms.rain.value = environment === "rain";
    uniforms.snow.value = environment === "snow";
    uniforms.horizon.value = environment === "city" ? 0.56 : 0.515;
    // Approximate distances in cm to the backdrop and lower foreground.
    // The garden is deliberately close enough for parallax at eye level.
    switch (environment) {
      case "court":
        uniforms.depths.value.set(1360, Math.max(420, span * 0.72));
        break;
      case "forest":
      case "snow":
        uniforms.depths.value.set(7200, 910);
        break;
      default:
        uniforms.depths.value.set(38000, 1850);
    }
  }
  setExterior(room.environment, images);
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 pointOnPane;
      varying vec2 paneUV;
      void main(){
        paneUV=uv;
        vec4 p=modelMatrix*vec4(position,1.);
        pointOnPane=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `varying vec3 pointOnPane;
      varying vec2 paneUV;
      uniform vec3 windowCenter;
      uniform sampler2D dayPlate,nightPlate,interior;
      uniform bool reflecting,hasImages,rain,snow;
      uniform float daylight,evening,bearing,seconds,horizon;
      uniform vec2 depths;

      vec3 randomCell(vec2 c){
        vec3 v=fract(c.xyx*vec3(.1031,.1030,.0973));
        v+=dot(v,v.yxz+33.33);
        return fract((v.xxy+v.yzz)*v.zyx);
      }
      // Project flakes on several planes behind the glass. Each has its
      // own scale, drift and speed. Positions are independent of gaze.
      float flurry(vec3 ray,float depth,float spacing,float speed){
        vec2 p=(pointOnPane.zy+ray.zy*depth/max(.08,-ray.x))/spacing;
        p.x+=.24*sin(seconds*.65+depth)+.28*seconds;
        p.y+=seconds*speed+depth;
        vec3 seed=randomCell(floor(p));
        vec2 f=fract(p)-.15-.7*seed.xy;
        f.x+=.1*sin(seconds*1.35+seed.z*17.);
        float radius=.029+seed.z*.025;
        float softness=clamp(fwidth(p.y)*.55,.015,.14);
        return (1.-smoothstep(radius-softness,radius+softness,length(f)))
               *min(1.,radius/softness)*(.35+seed.x*.58);
      }
      // Water beads stick to the actual glass. Each bead refracts the
      // landscape independently of the snow and of the room reflection.
      vec4 bead(vec2 p, float falling){
        vec2 cell=floor(p);
        vec3 seed=randomCell(cell);
        vec2 f=fract(p)-.18-.64*seed.xy;
        float radius=.047+.081*seed.z;
        f.y*=1.-.38*falling;
        float rim=length(f)/radius;
        float mask=(1.-smoothstep(.72,1.1,rim))*smoothstep(.18,.61,seed.z);
        float shine=1.-smoothstep(.12,.42,length(f/radius-vec2(-.23,.35)));
        return vec4(f/radius,mask,shine)*mask;
      }
      vec3 scenery(vec3 ray){
        // Project through the opening in world coordinates. Moving
        // parallel to the pane changes the nearby sight line more.
        vec3 pos=pointOnPane-windowCenter;
        float down=max(0.,-ray.y);
        float reach=mix(depths.x,depths.y,smoothstep(.02,.62,down));
        float t=dot(pos,ray);
        vec3 p=pos+ray*(sqrt(max(.01,reach*reach-dot(pos,pos)+t*t))-t);
        float yaw=atan(-p.z,max(.01,-p.x));
        // Hold masonry and roof lines level across the center. Blend
        // to cylindrical projection at oblique angles to avoid poles.
        float rectilinear=1.-smoothstep(.58,1.48,abs(yaw));
        float pitch=atan(p.y,mix(length(p.xz),-p.x,rectilinear));
        float latitude=abs(pitch)*.672;
        float cap=(pitch>0. ? 1.-horizon : horizon)-.315;
        if(latitude>.31) latitude=.31+cap*(1.-exp(-((latitude-.31)/cap)));
        vec2 st=vec2(.5+yaw/3.24,horizon+sign(pitch)*latitude);
        vec3 day,night;
        vec4 water=vec4(0.);
        if(rain){
          vec2 glass=pointOnPane.zy;
          float row=floor(glass.x/9.);
          float speed=.33+randomCell(vec2(row,0.)).x*.48;
          water=bead(glass/3.7,0.)+bead(glass/9.+vec2(0.,seconds*speed),1.);
          st+=water.xy*vec2(.011,-.028);
        }
        if(hasImages){
          day=texture2D(dayPlate,st).rgb;
          night=texture2D(nightPlate,st).rgb;
        }else{
          day=mix(vec3(.41,.55,.50),vec3(.41,.69,.93),smoothstep(-.35,.45,ray.y));
          night=vec3(.02,.037,.078);
        }
        // Plate textures are decoded to linear light. Match the camera's
        // exposure and preserve luminous windows after dusk.
        float sun=evening*((rain||snow) ? .21 : 1.);
        day=(day*1.37+.021)*mix(vec3(1.),vec3(1.07,.67,.41),sun);
        float glow=exp(-3.4*abs(ray.y)-2.3*abs(yaw-bearing));
        day+=sun*vec3(1.,.43,.12)*glow;
        night=night*vec3(1.65,1.52,1.38)+.003;
        vec3 color=mix(night,day,daylight);
        if(rain){
          float gray=dot(color,vec3(.21,.72,.07));
          vec3 haze=mix(vec3(.036,.053,.083),vec3(.46,.57,.69),daylight);
          color=mix(color,vec3(gray),.46)*vec3(.52,.60,.67)+.28*haze;
          color*=1.-water.z*.18;
          color+=water.w*(.1+.75*daylight);
        }
        if(snow){
          float flakes=.47*flurry(ray,410.,23.,1.34)+.6*flurry(ray,188.,16.,1.8)
                      +.75*flurry(ray,72.,19.,1.56);
          color=mix(color,vec3(.25+.94*daylight),min(1.,flakes));
        }
        return color;
      }
      void main(){
        vec3 ray=normalize(pointOnPane-cameraPosition);
        vec3 color=scenery(ray);
        if(reflecting){
          vec2 uv=vec2(1.-paneUV.x,paneUV.y);
          // Frost the reflected highlights very slightly at the glass surface.
          vec2 d=1.22/vec2(textureSize(interior,0));
          vec3 roomLight=.32*texture2D(interior,uv).rgb;
          roomLight+=.17*(texture2D(interior,uv+d).rgb+texture2D(interior,uv-d).rgb
                         +texture2D(interior,uv+vec2(d.x,-d.y)).rgb
                         +texture2D(interior,uv+vec2(-d.x,d.y)).rgb);
          roomLight=roomLight/(1.+.24*roomLight);
          float angle=1.-clamp(-ray.x,0.,1.);
          float fresnel=.054+.72*pow(angle,5.);
          color=mix(color,roomLight*vec3(.93,.993,1.),fresnel);
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pane = new T.Mesh(new T.PlaneGeometry(span, height), material);
  pane.rotation.y = Math.PI / 2;
  pane.position.set(plane, (head + sill) / 2, center);
  group.add(pane);
  const mirror = new T.PerspectiveCamera();
  mirror.rotation.y = -Math.PI / 2;
  const bounds = new T.Box3().setFromObject(pane),
    clip = new T.Frustum(),
    vp = new T.Matrix4(),
    last = new T.Vector3();
  let target,
    animated = false,
    dirty = true;
  function light(day, sunset, bearing) {
    uniforms.daylight.value = day * day;
    uniforms.evening.value = sunset;
    uniforms.bearing.value = bearing;
    dirty = true;
  }
  // Off-axis projection through the rectangular pane from the reflected
  // eye. The frustum and image depend on position but not the gaze or FOV.
  function frame(renderer, scene, camera, enabled) {
    animated = false;
    uniforms.reflecting.value = false;
    if (!group.visible) return;
    camera.updateMatrixWorld();
    clip.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    // A sphere enclosing wide glass can surround the eye even when
    // walking away. Test its fixed rectangular bounds before redrawing.
    if (!clip.intersectsBox(bounds)) return;
    if (uniforms.rain.value || uniforms.snow.value) {
      // Still comparisons can pin both shots to the same weather instant.
      animated = !Number.isFinite(room.weatherTime);
      uniforms.seconds.value = animated ? performance.now() / 1000 : room.weatherTime;
    }
    if (!enabled) return;
    const eye = camera.position;
    if (!target) {
      const scale = Math.min(2.3, 640 / Math.max(height, span));
      target = new T.WebGLRenderTarget(
        Math.max(1, Math.round(span * scale)),
        Math.round(height * scale),
        {
          type: renderer.getContext().getExtension("EXT_color_buffer_float")
            ? T.HalfFloatType
            : T.UnsignedByteType,
          minFilter: T.LinearFilter,
          magFilter: T.LinearFilter,
        },
      );
      uniforms.interior.value = target.texture;
    }
    if (dirty || !last.equals(eye)) {
      mirror.position.set(2 * plane - eye.x, eye.y, eye.z);
      mirror.near = eye.x - plane;
      mirror.far = 4600;
      mirror.projectionMatrix.makePerspective(
        win - eye.z,
        win + span - eye.z,
        head - eye.y,
        sill - eye.y,
        mirror.near,
        mirror.far,
      );
      mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
      const prior = renderer.getRenderTarget();
      pane.visible = false;
      try {
        renderer.setRenderTarget(target);
        renderer.render(scene, mirror);
        last.copy(eye);
        dirty = false;
      } finally {
        renderer.setRenderTarget(prior);
        pane.visible = true;
      }
    }
    uniforms.reflecting.value = true;
  }
  function dispose() {
    target?.dispose();
    photos.forEach((t) => t.dispose());
  }
  return {
    light,
    frame,
    dispose,
    setExterior,
    invalidate() {
      dirty = true;
    },
    get animated() {
      return animated;
    },
  };
}
