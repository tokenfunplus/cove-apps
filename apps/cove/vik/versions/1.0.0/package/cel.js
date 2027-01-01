import * as T from './three.js';

// Quantize irradiance, not the displayed colour. A painted surface keeps
// its marks as it crosses a shadow. Reflections see the same light steps.
export function cel(material, kind = 'object') {
  const previous = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '|cel:' + kind;
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 pigment=diffuseColor.rgb;
      vec3 exposure=reflectedLight.directDiffuse/max(vec3(.004),pigment);
      float key=dot(exposure,vec3(.34,.46,.20));
      float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      float viewDepth=max(0.,vViewPosition.z);
      // Keep the terminator crisp without shimmer on distant, sub-pixel detail.
      float edgeWidth=clamp(fwidth(key)*.64,.014,.103);
      float light=smoothstep(.113-edgeWidth,.113+edgeWidth,key);
      float peak=smoothstep(.485-edgeWidth,.485+edgeWidth,key);
      float daylight=.74*light+.26*peak;
      vec3 shadow=vec3(.408,.428,.595);
      vec3 bright=vec3(1.199,1.103,.925);
      float rim=0.;
      float ink=0.;
      ${
        kind === 'field'
          ? `
        // The near field shares its lit palette with the moving blades.
        shadow=vec3(.34,.473,.727);
        daylight=.62*light+.38*smoothstep(.379,.429,key);
        bright=vec3(1.124,1.033,.912);
      `
          : kind === 'leaf'
            ? `
        shadow=vec3(.365,.543,.751);
        bright=vec3(1.28,1.12,.876);
        rim=.036*peak;
      `
            : kind === 'coat'
              ? `
        shadow=vec3(.548,.423,.504);
        bright=vec3(1.19,1.084,.975);
        daylight=.81*light+.19*peak;
        rim=(1.-smoothstep(.145,.325,facing))*.23*light;
        ink=(1.-smoothstep(.018,.187,facing))*.42;
      `
              : `
        shadow=vec3(.415,.457,.622);
        rim=(1.-smoothstep(.07,.27,facing))*.075*light;
        ink=(1.-smoothstep(.034,.15,facing))*.31;
      `
      }
      vec3 painted = pigment*mix(shadow,bright,daylight);
      painted+=vec3(.009,.013,.025)*(1.-light);
      painted+=vec3(1.,.82,.49)*rim;
      painted=mix(painted,vec3(.031,.025,.057),ink*(1.-smoothstep(16.,61.,viewDepth)));
      outgoingLight=mix(painted,outgoingLight,.094+.27*smoothstep(50.,215.,viewDepth));
      #include <opaque_fragment>
    `,
    );
  };
  return material;
}

// Extrude the reverse faces only on small subjects in the player's vicinity.
// Shadow casters, transparent effects and the distant landscape stay untouched.
export function accentInk() {
  return new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float width=min(.0094,.0019-.00097*p.z)*(1.-smoothstep(10.,31.,-p.z));
        p.xyz+=normalize(normalMatrix*normal)*width;
        p.z-=.0024;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      void main(){
        gl_FragColor=vec4(.079,.043,.065,1.);
        #include <colorspace_fragment>
      }`,
  });
}
