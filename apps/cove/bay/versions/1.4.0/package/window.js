"use strict";

// The day and evening views share a horizon. Keep decoded pixels and all
// GPU resources local to a tour. No textures are needed for a solid wall.
async function bayExteriorImages() {
  try {
    return await Promise.all(
      bayCoast.map(async (uri) => {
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
  const photos = (images || []).map((image) => {
    const map = new T.Texture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  });
  const uniforms = {
    dayPlate: { value: photos[0] || null },
    nightPlate: { value: photos[1] || null },
    interior: { value: null },
    reflecting: { value: false },
    windowCenter: { value: new T.Vector3(plane, 145, center) },
    daylight: { value: 1 },
    evening: { value: 0 },
    bearing: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    defines: photos.length ? { COAST: 1 } : {},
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
      uniform bool reflecting;
      uniform float daylight,evening,bearing;
      vec3 scenery(vec3 ray){
        // Project through the opening in world coordinates. The bay is
        // distant, the lower slope comes closer. Moving parallel to the
        // pane changes the foreground sight line more than the horizon.
        vec3 pos=pointOnPane-windowCenter;
        float down=max(0.,-ray.y);
        float reach=mix(38000.,1850.,smoothstep(.02,.62,down));
        float t=dot(pos,ray);
        vec3 p=pos+ray*(sqrt(max(.01,reach*reach-dot(pos,pos)+t*t))-t);
        float yaw=atan(-p.z,max(.01,-p.x));
        float pitch=atan(p.y,length(p.xz));
        float latitude=abs(pitch)*.672;
        float cap=pitch>0. ? .171 : .200;
        if(latitude>.31) latitude=.31+cap*(1.-exp(-((latitude-.31)/cap)));
        vec2 st=vec2(.5+yaw/3.24,.515+sign(pitch)*latitude);
        #ifdef COAST
          vec3 day=texture2D(dayPlate,st).rgb;
          vec3 night=texture2D(nightPlate,st).rgb;
        #else
          vec3 day=mix(vec3(.41,.55,.50),vec3(.41,.69,.93),smoothstep(-.35,.45,ray.y));
          vec3 night=vec3(.02,.037,.078);
        #endif
        // Plate textures are decoded to linear light. Match the camera's
        // exposure and preserve luminous windows after dusk.
        day=(day*1.37+.021)*mix(vec3(1.),vec3(1.07,.67,.41),evening);
        float glow=exp(-3.4*abs(ray.y)-2.3*abs(yaw-bearing));
        day+=evening*vec3(1.,.43,.12)*glow;
        night=night*vec3(1.65,1.52,1.38)+.003;
        return mix(night,day,daylight);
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
  const clip = new T.Frustum(),
    vp = new T.Matrix4(),
    last = new T.Vector3();
  let target,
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
    uniforms.reflecting.value = false;
    if (!enabled || !group.visible) return;
    camera.updateMatrixWorld();
    pane.updateWorldMatrix(true, false);
    clip.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    if (!clip.intersectsObject(pane)) return;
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
  return { light, frame, dispose };
}
