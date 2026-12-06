const vertexShader = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const fragmentShader = `
precision mediump float;
uniform vec2 resolution;
uniform vec2 origin;
uniform float density;
uniform float time;
uniform float breath;
uniform float energy;
uniform float full;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 4375.16);
}
float lineBand(float distance, float thickness) {
  return exp(-abs(distance) / thickness);
}

void main() {
  vec2 pixel = gl_FragCoord.xy - origin;
  float curve = mix(18.0 * density, 0.0, full);
  vec2 corner = max(abs(pixel - resolution * 0.5) - (resolution * 0.5 - curve), 0.0);
  if (length(corner) > curve) discard;
  vec2 view = (2.0 * pixel - resolution) / min(resolution.x, resolution.y);
  vec2 p = view - vec2(0.0, 0.18);
  float r = length(p);
  float a = atan(p.y, p.x);
  float radius = mix(0.53, 0.68, full) * breath;
  float fold = sin(3.0 * a + time * 0.42) * 0.021 + sin(7.0 * a - time * 0.57) * 0.011;
  float ripple = energy * (0.055 * sin(8.0 * a + time * 3.1) + 0.022 * sin(19.0 * a - time * 1.9));
  float edge = r - radius - fold - ripple;
  float inside = 1.0 - smoothstep(-0.08, 0.0, edge);
  float shadow = length(p * vec2(0.74, 1.08));
  vec3 color = mix(vec3(0.029, 0.042, 0.088), vec3(0.084, 0.126, 0.231), exp(-shadow * 2.2));
  vec2 star = view * 80.0;
  float speck = pow(max(0.0, 1.0 - length(fract(star) - 0.5) * 3.0), 3.0);
  color += vec3(0.35, 0.53, 0.71) * speck * step(0.988, hash(floor(star))) * 0.18;

  float drift = sin(6.1 * p.x - 4.0 * p.y + 1.4 * sin(p.y * 5.5 + time * 0.32));
  float bands = 0.5 + 0.5 * sin(p.y * 22.0 - p.x * 5.0 + 2.3 * drift + time * 0.54);
  float sheen = 0.5 + 0.5 * sin(a + r * 5.0 - time * 0.25);
  vec3 blue = vec3(0.29, 0.67, 0.88);
  vec3 lilac = vec3(0.43, 0.40, 0.83);
  vec3 mint = vec3(0.57, 0.90, 0.89);
  vec3 rim = mix(blue, lilac, sheen);
  color += inside * mix(vec3(0.025, 0.049, 0.11), rim * 0.37, bands * bands);
  color += rim * lineBand(edge, 0.044) * (0.23 + 0.25 * full);
  color += mix(rim, mint, sheen) * lineBand(edge, 0.008) * (0.53 + energy * 0.32);
  float outer = r - radius - 0.095 - fold - ripple * 1.37;
  color += rim * lineBand(outer, 0.013) * (0.12 + energy * 0.61);
  color += rim * lineBand(outer - 0.085 - ripple * 0.2, 0.019) * (0.06 + energy * 0.12);
  color += rim * exp(-abs(edge) * 6.5) * (0.06 + full * 0.08);
  vec2 field = (2.0 * pixel - resolution) / resolution;
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    float wave = sin(5.5 * field.x + time * 0.53 + layer * 1.15) * (0.064 + energy * 0.11)
               + cos(10.0 * field.x - time * 0.37 + layer * 0.9) * 0.035;
    float line = field.y - wave + 0.08 + (layer - 1.0) * 0.15;
    color += mix(blue, lilac, layer * 0.5) * lineBand(line, 0.009) * (0.12 + energy * 0.29) * full;
  }
  color *= mix(0.38, 1.0, smoothstep(0.0, 0.52, pixel.y / resolution.y));
  gl_FragColor = vec4(color, 1.0);
}`;

function makeTideRenderer(gl) {
  const program = tideProgram(gl, vertexShader, fragmentShader);
  const position = gl.getAttribLocation(program, "position");
  const coordinates = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, coordinates);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const uniforms = Object.fromEntries(["resolution", "origin", "density", "time", "breath", "energy", "full"]
    .map(name => [name, gl.getUniformLocation(program, name)]));
  return (area, density, time, breath, energy, full) => {
    const x = Math.round(area.left * density);
    const y = gl.drawingBufferHeight - Math.round(area.bottom * density);
    const width = Math.round(area.width * density);
    const height = Math.round(area.height * density);
    gl.viewport(x, y, width, height);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, coordinates);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uniforms.resolution, width, height);
    gl.uniform2f(uniforms.origin, x, y);
    gl.uniform1f(uniforms.density, density);
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.breath, breath);
    gl.uniform1f(uniforms.energy, energy);
    gl.uniform1f(uniforms.full, full ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
