(() => {
  "use strict";

  const vertex = `
  attribute vec3 position;
  attribute vec2 uv;
  attribute vec3 surface;
  varying vec2 vUV;
  varying vec3 vSurface;
  void main() {
    vUV=uv;
    vSurface=surface;
    gl_Position=vec4(2.0*position.x-1.0,1.0-2.0*position.y,-position.z,1.0);
  }`;
  const fragment = `
  precision highp float;
  uniform sampler2D portrait;
  uniform vec2 cell;
  uniform float opening;
  uniform float rounding;
  uniform float lowerLip;
  uniform float jaw;
  uniform float turn;
  varying vec2 vUV;
  varying vec3 vSurface;
  float cavity(float x,float y){
    float d=abs(x);
    float corners=1.-smoothstep(.22,.86,d);
    // Shade the tongue behind the lower incisors. Their biting edge
    // travels with the mandible, while the lip can move independently.
    float tongue=smoothstep(.36,.94,y-.34*d*d-.06*x-.11*jaw);
    float interior=.069+.113*tongue+.016*(1.-d);
    float edge=.132+.275*jaw+.067*d*d;
    float lower=smoothstep(edge-.018,edge+.028,vUV.y)*smoothstep(.0,.24,1.-y);
    interior+=lower*(.067+.087*lowerLip)*(1.-rounding);
    // The enamel's lower edge is anchored to the upper jaw. The lips
    // only control occlusion, leaving a soft shadow near either corner.
    float t=vUV.x + .026*turn;
    float ridge=abs(fract(3.10*t+.46*t*t*t)-.5);
    float fold=smoothstep(.32,.5,ridge);
    float gum=.061-.106*t*t-.016*fold+.008*t;
    float enamel=1.-smoothstep(gum-.019,gum+.029,vUV.y);
    float light=.24+.26*smoothstep(-.094,.048,vUV.y)-.06*fold-.21*t*t;
    float reveal=smoothstep(.15,.43,opening)*(.95-.88*rounding);
    float shade=smoothstep(-.02,.22,y)*smoothstep(.09,.39,1.-y);
    return mix(.078,mix(interior,light,enamel*reveal*shade),corners);
  }
  void main() {
    if(vSurface.x>0.5 && vSurface.x<1.5){
      gl_FragColor=vec4(vec3(cavity(vSurface.y,vSurface.z)),1.0);
    } else {
      vec2 p=clamp(vUV,vec2(0.006),vec2(0.994));
      vec3 tone=texture2D(portrait,0.5*(cell+p)).rgb;
      float rolloff=1.0-0.18*dot(p-.5,p-.5);
      gl_FragColor=vec4(tone*rolloff*(1.0+(p.x-.5)*turn),1.0);
    }
  }`;

  function renderer(canvas, rig, image) {
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      powerPreference: "low-power",
      // The host can composite between paints, including a held reduced-motion frame.
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error("Graphics unavailable");
    const program = gl.createProgram();
    const buffer = gl.createBuffer(),
      elements = gl.createBuffer(),
      texture = gl.createTexture();
    const release = () => {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(elements);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    try {
      for (const [type, code] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, code);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader unavailable");
      gl.useProgram(program);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.uniform2f(gl.getUniformLocation(program, "cell"), rig.tile % 2, Math.floor(rig.tile / 2));
      const opening = gl.getUniformLocation(program, "opening"),
        rounding = gl.getUniformLocation(program, "rounding"),
        lowerLip = gl.getUniformLocation(program, "lowerLip"),
        jaw = gl.getUniformLocation(program, "jaw"),
        turn = gl.getUniformLocation(program, "turn");
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, rig.indices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, rig.pose(), gl.DYNAMIC_DRAW);
      for (const [name, size, offset] of [
        ["position", 3, 0],
        ["uv", 2, 3],
        ["surface", 3, 5],
      ]) {
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, rig.stride * 4, offset * 4);
      }
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (gl.getError() !== gl.NO_ERROR) throw new Error("Portrait unavailable");
      return {
        release,
        draw(motion) {
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, rig.pose(motion));
          gl.uniform1f(opening, motion.open);
          gl.uniform1f(rounding, motion.round);
          gl.uniform1f(lowerLip, motion.lower);
          gl.uniform1f(jaw, motion.jaw ?? motion.open);
          gl.uniform1f(turn, motion.yaw ?? 0);
          gl.drawElements(gl.TRIANGLES, rig.indices.length, gl.UNSIGNED_SHORT, 0);
        },
      };
    } catch (e) {
      release();
      throw e;
    }
  }

  // Pace, preferred head tilt, and warmth. A quiet interviewer and a friend
  // acknowledging an apology should not perform the same listening gesture.
  const direction = new Map([
    ["hotel", [1.03, 0.54, 0.91]],
    ["deadline", [1.12, -0.76, 0.29]],
    ["interview", [0.93, 0.86, 0.48]],
    ["raise", [0.84, -0.57, 0.21]],
    ["scope", [1.17, -0.64, 0.35]],
    ["presentation", [0.8, 0.71, 0.42]],
    ["teamwork", [1.13, 0.91, 0.82]],
    ["refund", [1.06, -0.48, 0.59]],
    ["repair", [0.88, 0.69, 0.24]],
    ["rebook", [1.09, 0.49, 0.77]],
    ["roommate", [1.04, -0.98, 0.38]],
    ["apology", [0.86, -0.84, 0.09]],
  ]);

  // Retarget the LAM audio-to-expression model to the portrait's 3D rig.
  // The model emits alphabetically ordered ARKit coefficients. Its natural
  // ranges differ widely (e.g. jawOpen is much smaller than lowerDown).
  function expression(f) {
    const limit = (x) => Math.max(0, Math.min(1, x));
    const pair = (i) => (f[i] + f[i + 1]) * 0.5;
    const jaw = limit((f[24] - 0.016) * 7.6);
    const lower = limit((pair(33) - 0.075) * 2.25);
    const lift = limit((pair(47) - 0.035) * 4.6);
    const round = limit((f[37] - 0.027) * 4.5 + f[31] * 4);
    const wide = limit((pair(45) - 0.021) * 10.5 + 0.21 * lift - round * 0.28);
    // Rounding and sealing share some close activation. Separate the
    // two so an /u/ retains its small aperture while /m/ seals completely.
    const press = limit((f[26] - 0.033) * 9.2 + pair(35) * 5 - 0.5 * round);
    // Lower lip depression persists through many Mandarin consonants.
    // Give the mobile jaw more weight than this sustained signal.
    const aperture = limit(0.63 * jaw + 0.23 * lower + 0.13 * lift + 0.09 * round);
    return {
      open: aperture * (1 - press),
      round: round * 0.98,
      wide: wide * 0.94,
      hinge: jaw * 0.84,
      press,
      lift,
      lower,
      rollIn: limit(f[40] * 9 + f[39] * 4),
      shrug: limit((f[42] - 0.02) * 3.7),
      cheek: limit((f[5] - 0.004) * 20),
      nose: limit((pair(49) - 0.01) * 14),
      corners: limit(pair(43) * 18 + 0.24 * wide) - limit(pair(29) * 9),
      offset: Math.max(-1, Math.min(1, (f[32] - f[38]) * 35 + (f[33] - f[34]) * 4)),
    };
  }

  function performanceTrack(id) {
    const articulation = RehearsalArticulation.create();
    const [pace, tilt, warmth] = direction.get(id) ?? [1, 0.6, 0.5];
    const between = (min, max) => min + Math.random() * (max - min);
    let phase = "",
      previous,
      blinkAt,
      lookAt = 0,
      nodAt = -Infinity,
      focusAt = -Infinity,
      listeningSince = -Infinity,
      emphasisAt = -Infinity,
      pauseAt = -Infinity,
      emphasis = 0,
      intensity = 0,
      accentAt = -Infinity,
      lookX = 0,
      lookY = 0,
      gazeX = 0,
      gazeY = 0,
      heading = 0,
      attention = 0,
      thought = 0,
      energy = 0,
      hinge = 0,
      curiosity = 0,
      question = false,
      closing = false,
      voiced = false,
      passage,
      face,
      strength = 0,
      lastSound = -Infinity;
    function update(next, level, text, language, now, timing) {
      if (next !== phase) {
        face = undefined;
        strength = 0;
        lastSound = -Infinity;
        if (next === "playing") {
          passage = timing?.index;
          articulation.start(text, language, now);
          question = /[?？]\s*$/.test(text);
          closing = false;
          voiced = false;
        } else articulation.stop();
        if (next === "speaking") {
          if (phase !== "pause") {
            focusAt = now;
            listeningSince = now;
            lookAt = now;
          } else if (now - pauseAt < 300 && nodAt > now) {
            // An unfinished phrase is not a cue to agree.
            nodAt = -Infinity;
          }
        }
        if (next === "pause" && phase === "speaking") {
          pauseAt = now;
          if (now - listeningSince > 500 && now > nodAt + 1400) nodAt = now + 300;
        }
        if (next === "muted" || next === "playing" || next === "stopping") {
          focusAt = emphasisAt = nodAt = -Infinity;
        }
        // Shift fixation at changes of speaker, not at each brief pause.
        if (next === "playing" || next === "transcribing" || next === "waiting") lookAt = now;
        phase = next;
      }
      // React once to a rising phrase, never mirror microphone motion on the lips.
      const input = phase === "speaking" && Number.isFinite(level) ? Math.max(0,Math.min(1,level)) : 0;
      if (input >= 0.6 && input - intensity >= 0.25 && now > emphasisAt + 1550 && now > focusAt + 380) {
        emphasisAt = now + 90;
      }
      intensity = input;
      if (phase !== "playing") return;
      // A streamed suffix can arrive after the first phrase has started.
      // Its duration must never move the phonetic cursor in the first one.
      if (Number.isFinite(timing?.passageProgress)) {
        if (passage !== timing.index) {
          passage = timing.index;
          articulation.start(text, language, now);
          question = /[?？]\s*$/.test(text);
        }
        timing = { ...timing, progress: timing.passageProgress };
      }
      articulation.sample(level, now, timing);
      if (level > 0) lastSound = now;
      if (face && timing?.index !== face.index) {
        face = undefined;
        strength = 0;
      }
      if (timing?.face) face = { pose: expression(timing.face), at: now, index: timing.index };
      if (level > 0 && (!voiced || (level >= 0.32 && now - accentAt > 1700 / pace))) {
        voiced = true;
        accentAt = now;
      }
      if (timing) {
        const { progress, positionMs, durationMs } = timing;
        closing = Number.isFinite(progress)
          ? progress > 0.81
          : Number.isFinite(positionMs) && Number.isFinite(durationMs) && durationMs - positionMs < 480;
      }
    }

    const gesture = { open: 0, round: 0, wide: 0 };
    const details = {
      hinge: 0,
      press: 0,
      lift: 0,
      lower: 0,
      rollIn: 0,
      shrug: 0,
      cheek: 0,
      nose: 0,
      corners: 0,
      offset: 0,
    };
    let previousMouth,
      lastSpeech = 0;
    function frame(now, reduced) {
      const target = articulation.frame(now);
      const gap = previousMouth === undefined ? 100 : Math.max(0, Math.min(100, now - previousMouth));
      previousMouth = now;
      // Lock to the current playback position when motion arrives mid-line.
      // Cross-fade a dropped track; do not play missed frames on a delay.
      const active = face && now - face.at <= 90 && now - lastSound < 95;
      strength += ((active ? 1 : 0) - strength) * (1 - Math.exp(-gap / (active ? 32 : 42)));
      const gate = Math.max(0, Math.min(1, (110 - (now - lastSound)) / 65));
      const blend = face ? strength * gate : 0;
      if (blend) {
        const model = face.pose;
        const base = target.open;
        // A modest pressure peak is enough for b/p/m when the syllable
        // agrees. Keep an open rounded vowel even at similar pressure.
        const seal =
          model.press > 0.78 ||
          (base < 0.03 && model.press > 0.15 && model.round < 0.45 && model.hinge < 0.46);
        // Preserve lip contact. Lift modest vowels slightly when the
        // measured speech and the expression track both show an opening.
        const lift = Math.min(base, model.open) * (1 - model.open) * 0.32;
        const contact = seal ? 0 : model.open + lift;
        const share = seal || !base ? 1 : 0.8;
        target.open += (contact - target.open) * blend * share;
        for (const k of ["round", "wide"]) target[k] += (model[k] - target[k]) * blend * 0.92;
      }
      for (const key of Object.keys(details)) {
        const goal = blend ? face.pose[key] * blend : 0;
        const ms = key === "hinge" ? 44 : key === "press" ? 18 : 38;
        details[key] = !face || !gate ? 0 : details[key] + (goal - details[key]) * (1 - Math.exp(-gap / ms));
      }
      // A single low meter reading can be an unvoiced consonant. Tissue
      // cannot jump from a vowel to the resting pose in one video frame.
      if (target.open > 0) lastSpeech = now;
      for (const key of ["open", "round", "wide"]) {
        const ms = key === "open" ? (target.open > 0 ? 24 : 40 - 25 * details.press) : 26;
        const next = gesture[key] + (target[key] - gesture[key]) * (1 - Math.exp(-gap / ms));
        gesture[key] =
          phase !== "playing" ||
          (target[key] === 0 && (next < 0.009 || now - (face ? lastSound : lastSpeech) >= 120))
            ? 0
            : next;
      }
      // Expand normal voiced motion, tapering at the anatomical limit.
      // Keep small contacts and complete closures intact.
      const opening = gesture.open;
      // Anticipatory rounding and lip spreading compete for the same tissue.
      // Keep the corners mobile but avoid pulling in both directions at once.
      const round = gesture.round * (1 - 0.26 * gesture.wide);
      const wide = gesture.wide * (1 - 0.42 * gesture.round);
      const mouth = { ...details, open: opening * (1.39 - 0.42 * opening), round, wide };
      if (reduced) return mouth;
      if (previous === undefined) {
        previous = now;
        blinkAt = now + between(1100, 2300) / pace;
      }
      const delta = Math.max(0, Math.min(100, now - previous));
      previous = now;
      const ease = (x, target, ms) => x + (target - x) * (1 - Math.exp((-delta * pace) / ms));
      const listening = phase === "speaking" || phase === "pause";
      const thinking = phase === "thinking" || phase === "transcribing" || phase === "preparing";
      const talking = phase === "playing";
      thought = ease(thought, thinking ? 1 : 0, 265);
      attention = ease(attention, listening ? 1 : 0, 320);
      energy = ease(energy, mouth.open, 145);
      // The mandible has more inertia than the lips. A brief lip seal should
      // not jerk the chin up and down between two nearby vowels.
      hinge = talking ? ease(hinge, mouth.open, mouth.open > hinge ? 54 : 67) : 0;
      curiosity = ease(curiosity, talking && closing && question ? 1 : 0, 165);
      // A saccade leads each larger turn. Hold on the other speaker, glance
      // down during a search for words and return to the lens before speaking.
      if (now >= lookAt) {
        const away = thinking || (!listening && !talking && Math.random() < 0.22);
        lookX = away ? tilt * between(0.004, 0.008) : between(-0.002, 0.002);
        lookY = away ? between(0.0015, 0.004) : between(-0.001, 0.001);
        lookAt = now + between(680, 1770) / pace;
      }
      gazeX = ease(gazeX, lookX, 42);
      gazeY = ease(gazeY, lookY, 50);
      heading = ease(heading, gazeX * 8, 285);
      const blinkAtTime = (ms) => {
        if (ms < 0 || ms > 234) return 0;
        if (ms < 75) return Math.sin((ms * Math.PI) / 150) ** 2;
        if (ms < 103) return 1;
        return Math.cos(((ms - 103) * Math.PI) / 262) ** 2;
      };
      const elapsed = (now - blinkAt) * pace;
      const blink = blinkAtTime(elapsed),
        blinkRight = blinkAtTime(elapsed - 10);
      if (elapsed > 250) blinkAt = now + between(2100, 5400) / pace;
      if (phase === "speaking" && now > Math.max(listeningSince, nodAt) + 4100 / pace) {
        nodAt = now + between(120, 620);
      }
      const pulse = (start, length) =>
        Math.sin(Math.max(0, Math.min(1, ((now - start) * pace) / length)) * Math.PI) ** 2;
      const nod = pulse(nodAt, 570) * (0.78 + warmth * 0.38) * (1 - 0.45 * energy);
      const focus = pulse(focusAt, 820);
      emphasis = ease(emphasis, listening ? pulse(emphasisAt, 720) : 0, 85);
      const accent = pulse(accentAt, 500);
      const s = now * 0.001 * pace + tilt * 4;
      const breath = Math.sin(1.52 * s + 0.14 * Math.sin(s * 0.59));
      const yaw =
        heading +
        0.017 * Math.sin(s * 0.9) +
        0.012 * Math.sin(s * 1.57) +
        tilt * (0.03 * thought - 0.025 * energy);
      return {
        ...mouth,
        jaw: (0.26 * mouth.open + 0.74 * hinge) * (1 - 0.59 * blend) + 0.59 * details.hinge,
        blink,
        blinkRight,
        breath,
        yaw,
        pitch:
          0.011 * breath +
          0.055 * nod -
          0.021 * focus -
          0.018 * emphasis +
          0.043 * thought +
          0.024 * accent -
          0.03 * energy -
          0.022 * curiosity,
        roll: 0.012 * Math.sin(s * 0.87) + tilt * (0.044 * attention - 0.022 * thought + 0.031 * curiosity),
        lean:
          0.56 * attention +
          0.25 * focus +
          0.19 * emphasis +
          0.29 * curiosity +
          0.22 * energy -
          0.26 * thought +
          0.09 * breath,
        nod: nod * 0.007 - 0.005 * attention + 0.002 * Math.sin(s * 0.9),
        sway: 0.005 * Math.sin(s * 0.67) + tilt * 0.005 * attention + 0.002 * Math.sin(s * 1.61),
        gazeX: gazeX - 0.029 * yaw,
        gazeY: gazeY - 0.001 * nod,
        brow:
          0.58 * accent +
          0.26 * attention +
          0.32 * focus +
          0.45 * emphasis +
          0.25 * energy +
          0.43 * curiosity +
          0.095 * Math.cos(s * 1.55) -
          0.32 * thought,
        arch: tilt * (0.18 * attention + 0.35 * emphasis + 0.46 * curiosity + 0.18 * accent),
        smile:
          warmth * (0.34 + 0.33 * attention + 0.32 * nod + 0.16 * Math.sin(s * 1.3)) -
          0.19 * thought -
          0.12 * energy,
        squint: 0.105 * thought + 0.08 * warmth * attention + 0.078 * nod + 0.042 * details.nose,
      };
    }
    return { update, frame };
  }

  function mount(canvas, id, onFailure) {
    const track = performanceTrack(id);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let view,
      raf,
      disposed = false,
      lastDraw = -Infinity,
      dirty = true,
      phaseActive = false;
    const image = new Image();
    function destroy() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      image.onload = image.onerror = null;
      canvas.removeEventListener("webglcontextlost", fail);
      view?.release();
      view = null;
    }
    function fail() {
      if (!disposed) {
        destroy();
        onFailure();
      }
    }
    function paint(now) {
      if (disposed) return;
      if (now - lastDraw >= (phaseActive ? 15 : 30) && (!reduced.matches || dirty || phaseActive)) {
        try {
          view.draw(track.frame(now, reduced.matches));
        } catch {
          fail();
          return;
        }
        lastDraw = now;
        dirty = false;
      }
      raf = requestAnimationFrame(paint);
    }
    try {
      const rig = RehearsalRig.create(id);
      canvas.width = canvas.height = 768;
      canvas.addEventListener("webglcontextlost", fail);
      image.crossOrigin = "anonymous";
      image.onload = () => {
        if (disposed) return;
        try {
          view = renderer(canvas, rig, image);
          paint(performance.now());
        } catch {
          fail();
        }
      };
      image.onerror = fail;
      image.src = rig.file;
    } catch {
      queueMicrotask(fail);
    }
    return {
      destroy,
      update(phase, level, text, language, timing) {
        if (disposed) return;
        phaseActive = phase === "playing";
        track.update(phase, level, text, language, performance.now(), timing);
        dirty = true;
      },
    };
  }
  globalThis.RehearsalAvatar = { mount, performanceTrack };
})();
