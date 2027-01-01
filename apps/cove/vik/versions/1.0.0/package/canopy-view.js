// Pine tufts, blossom clusters and individual petals share batches with
// opaque scenery. Soften only tree fragments in front of the traveller.
// For a whole moving rock formation the mask is unnecessary. A shared
// landing flag keeps the ledge beneath the player's feet solid.
export function canopyView(material, shared, standing = null) {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + (standing ? '|ledge-view' : '|canopy-view');
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.feet = shared.feet;
    shader.uniforms.rider = shared.rider;
    shader.uniforms.mirroring = shared.mirroring;
    if (standing) shader.uniforms.onLedge = standing;
    shader.vertexShader =
      (standing ? '' : 'attribute float treePart; ') +
      'varying vec4 canopyView;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        canopyView = vec4(-mvPosition.xyz, ${standing ? '1.' : 'treePart'});`,
      );
    shader.fragmentShader =
      (standing ? 'uniform float onLedge;\n' : '') +
      'uniform vec3 feet; uniform float rider, mirroring; varying vec4 canopyView;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (canopyView.w > .5 && mirroring < .5 && canopyView.z < 24.) {
          vec3 focus = -(viewMatrix * vec4(feet + vec3(0., 1.16 + .65 * rider, 0.), 1.)).xyz;
          float depth = max(.12, focus.z);
          float t = clamp(canopyView.z / depth, 0., 1.);
          vec2 gap = canopyView.xy - focus.xy * t;
          gap.y = max(abs(gap.y) - t * (.55 + .42 * rider), 0.);
          float radius = max(.34 * depth, .59 + .78 * rider) * t;
          radius += 1.37 * (1. - smoothstep(1.1, 3.8, canopyView.z));
          float fringe = .22 * clamp(canopyView.z, .85, 4.);
          float fade = (1. - smoothstep(radius, radius + fringe, length(gap)))
                     * (1. - smoothstep(-.1, .35 + .56 * rider, canopyView.z - depth));
          ${standing ? `if (onLedge > .5) {
            float h = cameraPosition.y - dot(viewMatrix[1].xyz, canopyView.xyz) - feet.y;
            fade *= smoothstep(.04, .35, h);
          }` : ''}
          float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005838))));
          if (grain < fade) discard;
        }`,
      );
  };
  return material;
}
