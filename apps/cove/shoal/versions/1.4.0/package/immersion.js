// In the tank the camera can look behind, above and below the original stage.
// All three fields are anchored to the tank, independent of the viewing angle.
function InteriorWater(scene, cam, U) {
  const water = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: U,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
        varying vec3 bearing;
        void main(){
          vec2 slope=position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          bearing=(vec4(slope,-1.,0.)*viewMatrix).xyz;
          gl_Position=vec4(position.xy,1.,1.);
        }`,
      fragmentShader: `
        uniform sampler2D land, waveMap;
        uniform float time, bright, depthMix, energy, airlight, scatter;
        uniform vec3 ray, deep, light;
        uniform vec2 sunSlope;
        varying vec3 bearing;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*.1031);
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float field(vec2 p){
          vec2 i=floor(p), f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
        }
        // Intersect the viewing ray with two concentric banks. The sampled
        // arc folds smoothly out of view at the ends of the original artwork.
        vec2 bank(vec3 d, float radius, vec2 axis){
          vec2 p=cameraPosition.xz;
          float a=max(.0001,dot(d.xz,d.xz)), b=dot(p,d.xz);
          float dist=(sqrt(max(0.,b*b+a*(radius*radius-dot(p,p))))-b)/a;
          vec2 hit=(p+d.xz*dist)/radius;
          float arc=dot(hit,axis)*.43+.038*hit.x*hit.y;
          float h=(cameraPosition.y-2.65+dist*d.y)/radius;
          return vec2(.5+arc,.47+h*.91);
        }
        void main(){
          vec3 d=normalize(bearing);
          vec3 sun=normalize(vec3(-sunSlope.x,1.,-sunSlope.y));
          float up=clamp(.40+.74*d.y+.033*(cameraPosition.y-2.5),0.,1.);
          float facing=max(0.,dot(d,sun));
          vec3 col=mix(deep,light,up*up*(.63+.24*facing));
          float density=clamp(1.-scatter*1.65,.5,1.);
          if(depthMix>.001){
            vec2 uv=bank(d,10.,vec2(.8,-.6));
            vec2 farUV=bank(d,17.,vec2(.28,.96));
            vec2 bend=.002*vec2(sin(uv.y*15.+time*.51),cos(uv.x*13.-time*.36));
            vec3 rock=texture2D(land,uv+bend).rgb;
            float haze=texture2D(land,farUV+bend*.61).r;
            float veil=(1.-smoothstep(.43,.85,uv.y))*depthMix*density*smoothstep(-.06,.11,uv.y);
            col*=1.-min(.86,.49*haze+.81*rock.g)*veil;
            col+=light*rock.b*veil*(.025+.085*up);
          }
          // Beams radiate from the lamp and remain continuous through a full
          // turn. Project angular noise onto a circle around the light shaft.
          vec2 radial=d.xz+d.y*sunSlope;
          vec2 center=cameraPosition.xz+cameraPosition.y*sunSlope;
          vec2 drift=radial+center*.045;
          vec2 arc=drift*inversesqrt(.005+dot(drift,drift));
          float wide=field(arc*12.+time*.16);
          float fine=field(arc*49.-time*.17);
          float beams=max(.0,.63*wide+.37*fine-.34);
          float shaft=beams*beams*(.18+facing*facing)*smoothstep(.03,.88,up);
          col+=mix(light,ray,.5)*airlight*(shaft*1.8+.08*facing*facing);
          // Looking up reveals a refracted window of sky. Grazing rays meet
          // the underside at total internal reflection and pick up dark ripples.
          if(d.y>.015){
            float travel=max(.18,5.48-cameraPosition.y)/max(.035,d.y);
            vec2 p=cameraPosition.xz+travel*d.xz;
            vec2 q=p*vec2(.43,.54);
            float t=time*.42;
            vec2 warp=vec2(field(q+t),field(q.yx*1.7-t))-.5;
            vec2 flow=q+warp*.34;
            float crest=texture2D(waveMap,flow*.57).r;
            float ripple=field(flow*5.4+vec2(t,-t));
            float fineWave=field(flow*12.6+warp-t*.85);
            float rough=.14+.86*min(1.,energy);
            float slope=rough*(.26*warp.y+.17*(ripple-.5)+.072*(fineWave-.5)+.17*(crest-.16));
            float normalY=clamp(d.y+slope,.0,1.);
            float windowLight=smoothstep(.626,.702,normalY);
            float glint=pow(max(0.,dot(d,normalize(sun+rough*vec3(warp.x,.0,ripple-.5)*.31))),35.);
            vec3 reflection=mix(deep,light,.10+.24*ripple+.34*crest);
            vec3 transmitted=mix(light,ray,.32+.24*warp.x)*(.65+.25*ripple)+ray*(.08+.75*glint);
            transmitted*=.62+.38*min(1.,bright);
            vec3 ceiling=mix(reflection,transmitted,windowLight);
            ceiling+=ray*(.24*crest+.22*pow(fineWave,5.))*rough*(.11+facing);
            float visible=smoothstep(.04,.42,d.y)*exp(-travel*(.043+.21*scatter));
            col=mix(col,ceiling,visible);
          }
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  water.name = "Submerged panorama";
  water.renderOrder = -101;
  water.frustumCulled = false;

  // Very near motes soften and fade before crossing the eye. A single draw
  // call keeps the particles visible from the sides of the aquarium as well.
  const random = rng(417);
  const points = new T.BufferGeometry();
  const coords = new Float32Array(1350 * 3);
  for (let i = 0; i < coords.length; i += 3) {
    coords[i] = (random() - 0.5) * 20;
    coords[i + 1] = random() * 5.4;
    coords[i + 2] = (random() - 0.5) * 14;
  }
  points.setAttribute("position", new T.BufferAttribute(coords, 3));
  const motes = new T.Points(
    points,
    new T.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        uniform float time;
        varying float opacity;
        void main(){
          vec3 p=position;
          float seed=fract(dot(p,vec3(7.92,2.2,9.31)));
          float t=time*(.27+.19*seed)+seed*35.;
          p+=vec3(.18*cos(t),.24*sin(.8*t),.11*sin(.66*t));
          vec4 eye=modelViewMatrix*vec4(p,1.);
          float z=-eye.z;
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp((3.8+7.2*seed)*projectionMatrix[1][1]/max(.3,z),1.,17.);
          opacity=(.08+.39*seed)*smoothstep(.31,1.25,z)*(1.-smoothstep(2.3,7.,z))*(.65+.35*cos(t*2.));
        }`,
      fragmentShader: `
        uniform vec3 ray, light;
        varying float opacity;
        void main(){
          vec2 q=gl_PointCoord*2.-1.;
          float r=dot(q,q);
          gl_FragColor=vec4(mix(ray,light,.46),opacity*(.27*exp(-3.*r)+.73*exp(-16.*r)));
          #include <colorspace_fragment>
        }`,
    }),
  );
  motes.frustumCulled = false;
  water.visible = motes.visible = false;
  scene.add(water, motes);
  return (enabled) => {
    water.visible = motes.visible = enabled && cam.isPerspectiveCamera;
  };
}
