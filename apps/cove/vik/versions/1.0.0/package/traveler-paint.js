import * as T from './three.js';

// The paint attribute selects a palette treatment per garment. Retain
// Three's normal, skinning, directional light and shadow passes.
export const cloth = 0,
  face = 1,
  locks = 2,
  hide = 3,
  metal = 4,
  iris = 5;

// The tailor binds every sample to at most two joints. Keep Three's four
// weights for native depth and CPU skinning, but skip the other two matrix
// texture reads in both the paint and the outline pass.
const joints = `
  mat4 boneMatX = getBoneMatrix(skinIndex.x);
  mat4 boneMatY = getBoneMatrix(skinIndex.y);
  mat4 boneMatZ = mat4(0.);
  mat4 boneMatW = mat4(0.);
`;

export function paintMaterial() {
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <skinbase_vertex>', joints)
      .replace(
        '#include <common>',
        `
        #include <common>
        attribute vec2 paint;
        varying vec4 vBrush;
      `,
      )
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vBrush = vec4(position, paint.x);
      `,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        varying vec4 vBrush;

        // Restrict grain to bind space so it moves with the skinned fabric.
        float grain(vec3 p) {
          p=fract(p*vec3(.1031,.1030,.0973));
          p+=dot(p,p.yxz+33.33);
          return fract((p.x+p.y)*p.z);
        }
      `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        vec3 eye = normalize(vViewPosition);
        vec3 pigment = diffuseColor.rgb;
        float facing = clamp(dot(normal,eye),0.,1.);
        vec3 key = vec3(.3,.72,.55);
        #if NUM_DIR_LIGHTS > 0
          key = directionalLights[0].direction;
        #endif
        // Quantize the key into three broad painted planes. The transition
        // widens on sub-pixel folds so silhouettes don't crawl at a distance.
        float sun = dot(normal,key);
        float exposure = dot(reflectedLight.directDiffuse / max(pigment,vec3(.003)),vec3(.333));
        float distanceMix = smoothstep(2.8,8.,length(vViewPosition));
        float penumbra = clamp(fwidth(sun)*.53,.014,.082);
        float keyBand = smoothstep(.115-penumbra,.115+penumbra,exposure);
        float direct = smoothstep(.54-penumbra,.54+penumbra,exposure);
        float pale = smoothstep(.718-penumbra,.718+penumbra,exposure);
        float light = .76*keyBand+.24*direct;
        float under = smoothstep(-.44,-.367,sun);
        float facingEdge = 1.-smoothstep(.04,.205,facing);
        float rim = (1.-smoothstep(.22,.38,facing))*smoothstep(.1,.58,sun);
        float highlight = dot(normal, normalize(eye+key));
        float paper = grain(floor(vBrush.xyz*vec3(436.,690.,437.)))-.5;
        vec3 lit = vec3(1.24,1.138,.946);
        vec3 shade = vec3(.568,.366,.43);
        vec3 sparkle = vec3(0.);
        vec3 edgeColor=vec3(.022,.012,.034);
        if(vBrush.w < .5){
          // Yellow oilskin turns tangerine in the shade. The trousers take
          // on cool reflected sky and stay separate from the dark leather.
          float colored=smoothstep(.14,.33,pigment.r);
          pigment *= 1.+paper*.042;
          shade = mix(vec3(.474,.48,.726),shade,colored);
          lit += (1.-colored)*vec3(.036,.17,.52);
          shade *= .76+.24*under;
          sparkle += rim * mix(vec3(.051,.068,.116),vec3(.26,.19,.054),colored);
          sparkle += pale * (vec3(.135,.106,.045)*colored+vec3(.027,.029,.045));
          sparkle += smoothstep(.903,.915,highlight)*keyBand*
            mix(vec3(.012,.014,.022),vec3(.088,.061,.026),colored);
        } else if(vBrush.w < 1.5){
          // A warm, restrained shadow on cheeks; leave features unshaded.
          // Blush and the slight shadow beneath the fringe are painted on
          // the rest pose so they follow both expression and head turns.
          vec3 cheek = vBrush.xyz - vec3(0.,1.456,-.022);
          vec2 spot = (vec2(abs(cheek.x),cheek.y)-vec2(.064,.084))*vec2(25.,47.);
          float blush = (1.-smoothstep(.15,1.12,length(spot)))*step(cheek.z,-.045);
          pigment *= mix(vec3(1.),vec3(1.062,.696,.744),blush);
          float bangs = .155+.019*sin(cheek.x*78.+.61);
          float temple = smoothstep(bangs-.004,bangs+.002,cheek.y);
          pigment *= mix(vec3(1.),vec3(.86,.58,.58),temple);
          shade = vec3(.946,.68,.65);
          lit = vec3(1.15,1.045,1.058);
          light = .22+.57*keyBand+.135*under;
          sparkle += rim * vec3(.191,.103,.056);
          facingEdge *= .18;
          edgeColor=vec3(.23,.044,.026);
        } else if(vBrush.w < 2.5){
          shade = vec3(.43,.49,.659);
          lit = vec3(1.63,1.53,1.74);
          // A broken ribbon of skylight across the crown, in bind space.
          float strand = vBrush.y + .047*vBrush.x +
            .005*sin(vBrush.x*95.+vBrush.z*31.)+.006*sin(vBrush.x*64.);
          float streak = smoothstep(1.672,1.676,strand)*(1.-smoothstep(1.692,1.696,strand));
          sparkle += streak * smoothstep(.28,.41,sun) * vec3(.061,.053,.058);
          sparkle += direct*vec3(.024,.023,.034);
          sparkle += smoothstep(.889,.911,highlight)*vec3(.032,.031,.034);
          sparkle += rim*vec3(.112,.094,.119);
        } else if(vBrush.w < 3.5){
          pigment *= 1.+paper*.075;
          shade = vec3(.46,.35,.456) * (.74+.26*under);
          lit = vec3(1.33,1.148,1.14);
          sparkle += smoothstep(.913,.926,highlight)*keyBand*vec3(.119,.079,.046);
          sparkle += rim * vec3(.173,.105,.061);
        } else if(vBrush.w < 4.5){
          lit = vec3(1.42,1.367,1.25);
          sparkle = vec3(1.,.913,.72) * (.25*smoothstep(.78,.793,highlight)
            + .69*smoothstep(.945,.957,highlight)) + .34*rim;
        } else {
          lit=shade=vec3(1.);
          facingEdge=0.;
        }
        vec3 tone = pigment * mix(shade,lit,light)+sparkle;
        outgoingLight = mix(tone,edgeColor,facingEdge*mix(.26,.12,distanceMix));
        #include <opaque_fragment>
      `,
      );
  };
  return m;
}

// Draw a restrained silhouette with an inside-out, depth-tested skin. Tiny
// details (eyes, seams, buckles) have a zero or reduced ink weight.
export function addInk(root, body) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec2 paint;
      varying vec3 vInk;
      void main() {
        #include <beginnormal_vertex>
        ${joints}
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 mv = modelViewMatrix * vec4(transformed,1.);
        float weight = 1.0-.22*dot(normalize(normalMatrix*objectNormal),vec3(.0,.88,.0));
        float width = min(.011, .0021 + .00121 * max(0.,-mv.z))*weight;
        mv.xyz += normalize(normalMatrix*objectNormal)*width*paint.y;
        mv.z -= .0015;
        gl_Position = projectionMatrix*mv;
        vInk = mix(vec3(.014,.013,.037),vec3(.084,.026,.027),color.r);
      }
    `,
    fragmentShader: `
      varying vec3 vInk;
      void main() {
        gl_FragColor = vec4(vInk,1.);
        #include <colorspace_fragment>
      }
    `,
    vertexColors: true,
  });
  const ink = new T.SkinnedMesh(body.geometry, material);
  ink.bind(body.skeleton, body.bindMatrix);
  ink.boundingSphere = body.boundingSphere;
  ink.renderOrder = 1;
  root.add(ink);
  return ink;
}
