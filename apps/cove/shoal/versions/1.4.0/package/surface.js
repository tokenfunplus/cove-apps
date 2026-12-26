// Shoal • reflect just the already-drawn top strip, with no second scene render.
window.Meniscus = function (scene, camera, renderer) {
  const T = window.THREE;
  const size = new T.Vector2(),
    origin = new T.Vector2();
  const uniforms = {
    band: { value: null },
    portion: { value: 1 },
    ratio: { value: 1 },
    phase: { value: 0 },
    daylight: { value: 0 },
    pixel: { value: 0.001 },
  };
  // Skip fragment work over the open water. Coordinates are normalized from the top.
  const geo = new T.BufferGeometry(),
    verts = [];
  function rect(a, b, c, d) {
    verts.push(a, b, 0, a, d, 0, c, d, 0, a, b, 0, c, d, 0, c, b, 0);
  }
  rect(0, 0, 1, 0.137);
  rect(0, 0.137, 0.023, 1);
  rect(0.977, 0.137, 1, 1);
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    vertexShader: `
      varying vec2 p;
      void main() {
        p=position.xy;
        gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
      }`,
    fragmentShader: `
      varying vec2 p;
      uniform sampler2D band;
      uniform float phase, ratio, portion, daylight, pixel;
      vec3 imageAt(float x, float y) {
        return texture2D(band, vec2(x,1.-clamp(y/portion,.001,.999))).rgb;
      }
      float thread(float x, float width) {
        return 1.-smoothstep(.0,width+pixel*.72,abs(x));
      }
      void main(){
        float t=phase;
        float sunset=1.-abs(daylight-1.);
        float night=smoothstep(1.,2.,daylight);
        vec3 pearl=mix(vec3(.76,.965,1.),vec3(1.,.83,.66),sunset);
        pearl=mix(pearl,vec3(.43,.77,1.),night);
        float edge=min(p.x,1.-p.x)*ratio;
        float flank=.69+.18*sin(p.y*29.+p.x*7.+t*.49)+.13*cos(p.y*17.+p.x*9.-t*.6);
        float glass=flank*(.17*thread(edge,.006)+.13*thread(edge-.0065,.00085)
                       +.039*thread(edge-.007,.019));
        vec3 col=vec3(0.);
        float alpha=0.;
        if (p.y<.137) {
          float x=p.x*ratio;
          float swell=.0028*sin(9.1*x+t*.76)+.0016*sin(15.2*x-t*.64+1.3);
          float wave=.00118*sin(28.*x+t*1.23)+.00076*cos(51.*x-t*1.54)
                     +.00039*sin(93.*x+t*1.78+sin(27.*x-t*.51));
          float line=.094+swell+wave;
          float d=line-p.y;
          float u=abs(d);
          float undulate=sin(x*23.+sin(x*13.-t*.43)*2.1+u*154.+t*1.19);
          float comb=sin(u*524.+5.2*undulate+sin(47.*x-t*.85)+t*1.5);
          float lace=sin(990.*d+cos(x*62.+t*1.32)*2.8+undulate*3.8-t*.78);
          float crest=.5+.5*cos(19.*x+1.52*sin(38.*x+t*.97)-t*.49);
          float amp=smoothstep(.0,.021,u);
          float warp=(.0045*undulate+.0027*comb+.0012*lace)*amp;
          float offset=(.005*undulate+.0019*comb)*amp/ratio;
          float at=line+u*1.34+warp;
          vec3 reflected=imageAt(p.x+offset,at);
          vec3 broad=imageAt(p.x-offset*.6,at+.004*amp);
          reflected=mix(reflected,broad,.21*amp);
          // Desaturate the distant reflection and deepen the exposed glass above.
          float above=smoothstep(-pixel,pixel,d);
          float fade=smoothstep(.0,.081,d);
          vec3 tone=mix(vec3(.055,.18,.215),vec3(.19,.13,.155),sunset)*(1.-.67*night);
          col=mix(reflected,tone,.11+fade*.56);
          alpha=mix(.62-.29*amp,.93,above);
          alpha*=smoothstep(-.026,-.007,d+.002*undulate);
          float streaks=pow(max(0.,comb*.58+lace*.42),5.);
          float ripple=streaks*(.10+.18*crest)*(1.-smoothstep(.002,.047,u));
          float lip=.0037+.0016*sin(23.*x+t*.83)+wave*.62;
          float strand=thread(d,.00155)*(.56+.37*crest)
                    +thread(d-lip,.00062)*(.19+.37*crest)
                    +thread(d+.0036+wave,.00082)*(.10+.21*crest);
          float skim=thread(d,.012)*(.081+.078*crest);
          col*=1.-.31*thread(d+.0017,.0021);
          col=mix(col,pearl,clamp(strand+skim+ripple,0.,1.));
        }
        float total=alpha+glass*(1.-alpha);
        gl_FragColor=vec4((col*alpha*(1.-glass)+glass*pearl)/max(.0001,total),total);
      }`,
  });
  const surface = new T.Mesh(geo, mat);
  surface.name = "Shoal waterline";
  surface.frustumCulled = false;
  surface.renderOrder = 999;
  surface.raycast = () => {};
  surface.onBeforeRender = () => {
    renderer.getDrawingBufferSize(size);
    const width = Math.max(1, size.x),
      height = Math.max(1, size.y),
      rows = Math.ceil(height * 0.247);
    const previous = uniforms.band.value;
    if (!previous || previous.image.width !== width || previous.image.height !== rows) {
      if (previous) previous.dispose();
      const next = new T.FramebufferTexture(width, rows);
      next.minFilter = next.magFilter = T.LinearFilter;
      uniforms.band.value = next;
    }
    uniforms.pixel.value = 1 / height;
    uniforms.ratio.value = width / height;
    uniforms.portion.value = rows / height;
    origin.set(0, height - rows);
    renderer.copyFramebufferToTexture(uniforms.band.value, origin);
  };
  mat.addEventListener("dispose", () => uniforms.band.value?.dispose());
  scene.add(surface);
  return (seconds, light, inside) => {
    surface.visible = !inside;
    uniforms.phase.value = seconds;
    uniforms.daylight.value = Number(light) || 0;
  };
};
