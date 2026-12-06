const surfaceVertex = `
attribute vec2 corner;
uniform vec4 box;
uniform vec2 screen;
varying vec2 unit;
void main() {
  unit = corner;
  vec2 point = (box.xy + box.zw * corner) / screen;
  gl_Position = vec4(point.x * 2.0 - 1.0, 1.0 - point.y * 2.0, 0.0, 1.0);
}`;

const surfaceFragment = `
precision mediump float;
uniform vec2 size;
uniform vec4 fill;
uniform vec4 outline;
uniform float radius;
uniform float border;
uniform float textureMode;
uniform sampler2D image;
varying vec2 unit;
void main() {
  if (textureMode > 0.5) {
    gl_FragColor = texture2D(image, unit);
    return;
  }
  vec2 centered = abs((unit - 0.5) * size) - (size * 0.5 - radius);
  float distance = length(max(centered, 0.0)) + min(max(centered.x, centered.y), 0.0) - radius;
  vec4 color = border > 0.0 ? mix(outline, fill, 1.0 - smoothstep(-border - 0.6, -border + 0.6, distance)) : fill;
  color.a *= 1.0 - smoothstep(-0.6, 0.6, distance);
  gl_FragColor = color;
}`;

function tideProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error("Tide could not start its WebGL renderer.");
  }
  return program;
}

const tideColors = {
  light: {page:"#f4f7fa", paper:"#ffffff", faint:"#edf3f7", line:"#d2e0e8", accent:"#295c75", solid:"#17475f", primary:"#f7fcff", stage:"#131d34", stageLine:"#57728f", stageInk:"#e0f3ff", muted:"#6f8392", focus:"#347fa3"},
  dark: {page:"#111823", paper:"#17202d", faint:"#202e3d", line:"#37485a", accent:"#b2d8ec", solid:"#b6def0", primary:"#142937", stage:"#141f36", stageLine:"#5e7a99", stageInk:"#e8f7ff", muted:"#a5b8c8", focus:"#9ed6f5"},
};
const transparent = [0, 0, 0, 0];
const colorCache = new Map();
function tideColor(hex) {
  if (!colorCache.has(hex)) colorCache.set(hex, [
    parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255, 1,
  ]);
  return colorCache.get(hex);
}
const tideBox = (x, y, width, height) => ({left:x, top:y, width, height, right:x + width, bottom:y + height});
const tideInset = (area, margin) => tideBox(area.left + margin, area.top + margin, area.width - margin * 2, area.height - margin * 2);
const tideVisible = (area, clip) => area.width > 0 && area.height > 0 && area.left < clip.right &&
  area.right > clip.left && area.top < clip.bottom && area.bottom > clip.top;

function tideGraphics(gl) {
  const program = tideProgram(gl, surfaceVertex, surfaceFragment);
  const coordinates = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, coordinates);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  const fields = ["box", "screen", "size", "fill", "outline", "radius", "border", "textureMode", "image"];
  const uniforms = Object.fromEntries(fields.map(name => [name, gl.getUniformLocation(program, name)]));
  const paper = document.createElement("canvas");
  const painter = paper.getContext("2d");
  const labels = new Map();
  const images = new WeakMap();
  let width = 0, height = 0, density = 1;

  function bind(w, h, dpi) {
    width = w;
    height = h;
    density = dpi;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, coordinates);
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uniforms.screen, width, height);
    gl.uniform1i(uniforms.image, 0);
  }
  function clip(area) {
    if (!area) { gl.disable(gl.SCISSOR_TEST); return; }
    gl.enable(gl.SCISSOR_TEST);
    const left = Math.max(0, Math.floor(area.left * density));
    const right = Math.min(gl.drawingBufferWidth, Math.ceil(area.right * density));
    const bottom = Math.max(0, Math.floor((height - area.bottom) * density));
    const top = Math.min(gl.drawingBufferHeight, Math.ceil((height - area.top) * density));
    gl.scissor(left, bottom, Math.max(0, right - left), Math.max(0, top - bottom));
  }
  function box(area, fill, radius = 0, outline, border = 0, texture) {
    if (!tideVisible(area, tideBox(0, 0, width, height))) return;
    gl.uniform4f(uniforms.box, area.left, area.top, area.width, area.height);
    gl.uniform2f(uniforms.size, area.width, area.height);
    gl.uniform4fv(uniforms.fill, fill ? tideColor(fill) : transparent);
    gl.uniform4fv(uniforms.outline, outline ? tideColor(outline) : transparent);
    gl.uniform1f(uniforms.radius, Math.min(radius, area.width / 2, area.height / 2));
    gl.uniform1f(uniforms.border, border);
    gl.uniform1f(uniforms.textureMode, Number(Boolean(texture)));
    if (texture) gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function textureFor(source) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return texture;
  }
  function label({area, value, font, ink, tracking = "0px", limit = Infinity}) {
    if (!value) return;
    const key = JSON.stringify([value, font, ink, tracking, limit === Infinity ? null : Math.round(limit), density]);
    let raster = labels.get(key);
    if (!raster) {
      painter.font = font;
      if ("letterSpacing" in painter) painter.letterSpacing = tracking;
      let text = value;
      if (painter.measureText(text).width > limit) {
        let chars = Array.from(text);
        while (chars.length && painter.measureText(chars.join("") + "…").width > limit) chars.pop();
        text = chars.join("") + "…";
      }
      const metrics = painter.measureText(text);
      const ascent = metrics.fontBoundingBoxAscent || metrics.actualBoundingBoxAscent + 3;
      const descent = metrics.fontBoundingBoxDescent || metrics.actualBoundingBoxDescent + 3;
      const span = Math.ceil(Math.max(metrics.width, metrics.actualBoundingBoxRight)) + 4;
      const depth = Math.ceil(ascent + descent) + 4;
      paper.width = Math.ceil(span * density);
      paper.height = Math.ceil(depth * density);
      painter.setTransform(density, 0, 0, density, 0, 0);
      painter.font = font;
      if ("letterSpacing" in painter) painter.letterSpacing = tracking;
      painter.fillStyle = ink;
      painter.fillText(text, 2, ascent + 2);
      raster = {texture:textureFor(paper), width:paper.width / density, height:paper.height / density};
      labels.set(key, raster);
      if (labels.size > 260) {
        const oldest = labels.keys().next().value;
        gl.deleteTexture(labels.get(oldest).texture);
        labels.delete(oldest);
      }
    }
    const x = Math.round((area.left - 2) * density) / density;
    const y = Math.round((area.top + (area.height - raster.height) / 2) * density) / density;
    box(tideBox(x, y, raster.width, raster.height), null, 0, null, 0, raster.texture);
  }
  function image(area, element) {
    if (!element.complete || !element.naturalWidth) return;
    let texture = images.get(element);
    if (!texture) {
      try { texture = textureFor(element); }
      catch { return; }
      images.set(element, texture);
    }
    box(area, null, 0, null, 0, texture);
  }
  return {bind, clip, box, label, image};
}

function tideTextLayout(container, viewport) {
  // Layout stays in the semantic controls. Only the WebGL surface paints the UI.
  const rows = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!element || !node.data.trim() || element.closest("select, .gpu-select, .gpu-options")) continue;
    if (!tideVisible(element.getBoundingClientRect(), viewport)) continue;
    const style = getComputedStyle(element);
    const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
    let line;
    for (const word of node.data.matchAll(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu)) {
      const start = word.index;
      const end = start + word[0].length;
      range.setStart(node, start);
      range.setEnd(node, end);
      const rect = range.getBoundingClientRect();
      if (!tideVisible(rect, viewport)) continue;
      if (!line || Math.abs(line.area.top - rect.top) > .75) {
        line = {node, start, end, area:rect, font, ink:style.color, tracking:style.letterSpacing === "normal" ? "0px" : style.letterSpacing, control:element.closest("button")};
        rows.push(line);
      } else {
        line.end = end;
        line.area = tideBox(line.area.left, line.area.top, rect.right - line.area.left, line.area.height);
      }
    }
  }
  return rows.map(({node, start, end, ...row}) => ({...row, value:node.data.slice(start, end).replace(/\s+/gu, " ")}));
}

function tideSelectMenus(main, invalidate) {
  const selects = [...main.querySelectorAll("select")];
  const menu = document.createElement("div");
  menu.id = "tide-choice-menu";
  menu.className = "gpu-options";
  menu.setAttribute("role", "listbox");
  menu.hidden = true;
  main.append(menu);
  let current, anchor;

  function close(returnFocus = false) {
    if (!current) return;
    menu.hidden = true;
    anchor.setAttribute("aria-expanded", "false");
    const target = anchor;
    current = anchor = undefined;
    if (returnFocus) target.focus();
    invalidate();
  }
  function open(select, button) {
    if (current === select) { close(true); return; }
    close();
    current = select;
    anchor = button;
    const label = select.labels[0].textContent.trim();
    menu.setAttribute("aria-label", label.split("\n")[0].trim());
    button.setAttribute("aria-expanded", "true");
    let selected;
    menu.replaceChildren(...[...select.options].map(option => {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.setAttribute("role", "option");
      choice.textContent = option.text;
      choice.disabled = option.disabled;
      choice.setAttribute("aria-selected", String(option.selected));
      if (option.selected && !option.disabled) selected = choice;
      choice.addEventListener("click", () => {
        select.value = option.value;
        select.dispatchEvent(new Event("change", {bubbles:true}));
        close(true);
      });
      return choice;
    }));
    const box = button.getBoundingClientRect();
    const height = Math.min(246, 12 + select.options.length * 38);
    const below = window.innerHeight - box.bottom - 10;
    const above = box.top - 10;
    const flip = below < height && above > below;
    const room = Math.min(height, Math.max(46, flip ? above : below));
    menu.style.left = `${box.left}px`;
    menu.style.width = `${box.width}px`;
    menu.style.top = `${flip ? box.top - room - 5 : box.bottom + 5}px`;
    menu.style.maxHeight = `${room}px`;
    menu.hidden = false;
    (selected ?? menu.querySelector("button:not(:disabled)"))?.focus({preventScroll:true});
    invalidate();
  }
  const bindings = selects.map(select => {
    select.classList.add("tide-select");
    const button = document.createElement("button");
    button.className = "gpu-select";
    button.type = "button";
    button.setAttribute("role", "combobox");
    button.setAttribute("aria-controls", menu.id);
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");
    const hint = select.getAttribute("aria-describedby");
    if (hint) button.setAttribute("aria-describedby", hint);
    const label = select.labels[0]?.querySelector("[data-copy]");
    select.after(button);
    button.addEventListener("click", () => open(select, button));
    button.addEventListener("keydown", event => {
      if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) return;
      event.preventDefault();
      open(select, button);
    });
    return {select, button, label};
  });
  menu.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); close(true); return; }
    if ((event.key === "Enter" || event.key === " ") && event.target.matches('button[role="option"]')) {
      event.preventDefault();
      event.target.click();
      return;
    }
    if (event.key === "Tab") { close(true); return; }
    const choices = [...menu.querySelectorAll("button:not(:disabled)")];
    const index = choices.indexOf(document.activeElement);
    const navigation = {ArrowDown:index + 1, ArrowUp:index - 1, Home:0, End:choices.length - 1};
    if (!Object.hasOwn(navigation, event.key)) return;
    event.preventDefault();
    choices[Math.max(0, Math.min(choices.length - 1, navigation[event.key]))]?.focus();
  });
  menu.addEventListener("scroll", invalidate, {passive:true});
  document.addEventListener("pointerdown", event => {
    if (current && !menu.contains(event.target) && event.target !== anchor) close();
  });
  document.addEventListener("focusin", event => {
    if (current && !menu.contains(event.target) && event.target !== anchor) close();
  });
  function sync() {
    for (const {select, button, label} of bindings) {
      const value = select.selectedOptions[0]?.text ?? "Choose";
      if (button.textContent !== value) button.textContent = value;
      const name = label ? `${label.textContent}, ${value}` : value;
      if (button.getAttribute("aria-label") !== name) button.setAttribute("aria-label", name);
      if (button.disabled !== select.disabled) button.disabled = select.disabled;
    }
  }
  return {menu, sync, close};
}

function createTideSurface() {
  const canvas = document.getElementById("tide-canvas");
  const main = document.querySelector("main");
  const scene = main.querySelector(".scene");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let gl, graphics, tide, layout;
  let frame = 0, dirty = true, elapsed = 0, previous = 0, breath = .88, running = false;
  let energy = 0, requestedEnergy = 0, hovered;
  let viewport, density = 1, scrollbar;
  const menu = tideSelectMenus(main, invalidate);

  function invalidate() {
    dirty = true;
    schedule();
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function initialize() {
    try {
      gl = canvas.getContext("webgl", {alpha:false, antialias:false, depth:false});
      if (gl) {
        graphics = tideGraphics(gl);
        tide = scene ? makeTideRenderer(gl) : undefined;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
    } catch {
      graphics = undefined;
    }
    document.documentElement.dataset.tideRenderer = graphics ? "webgl" : "css";
    if (scene) scene.dataset.renderer = graphics ? "webgl" : "css";
    invalidate();
  }
  function capture() {
    menu.sync();
    function collect(selector, root = main) {
      return [...root.querySelectorAll(selector)].map(element => ({element, area:element.getBoundingClientRect()}))
        .filter(({area}) => tideVisible(area, viewport));
    }
    const stage = scene?.getBoundingClientRect();
    const sections = collect(".panel, .inline-card article, .list li");
    const controls = collect("button, input, progress").filter(({element}) => !menu.menu.contains(element));
    const text = tideTextLayout(main, viewport);
    const menus = menu.menu.hidden ? [] : collect("button", menu.menu);
    const icons = collect("img");
    const popup = menu.menu.hidden ? undefined : menu.menu.getBoundingClientRect();
    const scrollHeight = document.documentElement.scrollHeight;
    scrollbar = scrollHeight > viewport.height ? tideBox(viewport.width - 5,
      viewport.height * window.scrollY / scrollHeight, 3, viewport.height * viewport.height / scrollHeight) : undefined;
    return {stage, sections, controls, text, menus, icons, popup};
  }
  function drawPiece(item, colors) {
    const {element, area} = item;
    if (element.matches(".panel")) graphics.box(area, colors.paper, 17, colors.line, 1);
    else if (element.previousElementSibling) graphics.box(tideBox(area.left, area.top, area.width, 1), colors.line);
  }
  function drawControl(item, colors) {
    const {element, area} = item;
    const stage = !!element.closest(".practice");
    const focused = element.matches(":focus-visible");
    const option = element.hasAttribute("aria-selected");
    const primary = element.classList.contains("primary");
    if (element.matches("button")) {
      const active = element === hovered || element.getAttribute("aria-selected") === "true";
      const fill = primary ? (stage ? colors.stageInk : colors.solid) :
        active ? (stage ? colors.stageLine : colors.faint) : (stage ? colors.stage : colors.paper);
      graphics.box(area, fill, 8, focused ? colors.focus : stage ? colors.stageLine : colors.line, focused ? 2 : 1);
      if (element.matches(".gpu-select, .gpu-options > button")) {
        const ink = element.disabled ? colors.muted : colors.accent;
        const label = tideInset(area, 10);
        graphics.label({area:label, value:element.textContent, font:"600 14px system-ui", ink, limit:label.width - (option ? 0 : 20)});
        if (!option) {
          graphics.box(tideBox(area.right - 21, area.top + area.height / 2 - 2, 8, 2), ink, 1);
          graphics.box(tideBox(area.right - 19, area.top + area.height / 2 + 1, 4, 2), ink, 1);
        }
      }
      return;
    }
    if (element.matches('input[type="checkbox"]')) {
      const fill = element.checked ? colors.solid : colors.paper;
      graphics.box(area, fill, 3, focused ? colors.focus : colors.line, focused ? 2 : 1);
      if (element.checked) graphics.box(tideInset(area, 4), colors.primary, 2);
      return;
    }
    const range = element.matches('input[type="range"]');
    const value = range ? (Number(element.value) - Number(element.min)) / (Number(element.max) - Number(element.min)) : element.position;
    const padding = range ? 7 : 0;
    const track = tideBox(area.left + padding, area.top + area.height / 2 - 2, area.width - padding * 2, 4);
    graphics.box(track, stage ? colors.stageLine : colors.line, 2);
    if (value > 0) graphics.box(tideBox(track.left, track.top, track.width * value, 4), colors.focus, 2);
    if (range) graphics.box(tideBox(track.left + track.width * value - 6, track.top - 4, 12, 12),
      element.disabled ? colors.muted : colors.solid, 6, focused ? colors.focus : colors.paper, focused ? 2 : 1);
  }
  function draw(now) {
    frame = 0;
    const reduced = motion.matches;
    const delta = previous ? Math.min(60, now - previous) : 16;
    previous = now;
    if (!reduced) elapsed += delta / 1000;
    const scale = reduced ? .88 : breath;
    if (!graphics) {
      scene?.style.setProperty("--breath", String(scale));
      return;
    }
    energy += (requestedEnergy - energy) * (1 - Math.exp(-delta / 85));
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    density = Math.min(devicePixelRatio || 1, 1.6);
    const pixelsWide = Math.round(width * density), pixelsHigh = Math.round(height * density);
    if (!width || !height) return;
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh || !viewport) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
      viewport = tideBox(0, 0, width, height);
      dirty = true;
    }
    if (dirty || !layout) {
      layout = capture();
      dirty = false;
    }
    const colors = tideColors[document.documentElement.dataset.coveTheme === "dark" ? "dark" : "light"];
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(...tideColor(colors.page));
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (tide && layout.stage && tideVisible(layout.stage, viewport)) {
      tide(layout.stage, density, reduced ? 0 : elapsed, scale, reduced ? 0 : energy, running);
    }
    graphics.bind(width, height, density);
    for (const item of layout.sections) drawPiece(item, colors);
    for (const item of layout.controls) drawControl(item, colors);
    for (const {element, area} of layout.icons) graphics.image(area, element);
    for (const row of layout.text) {
      if (row.control?.disabled) row.ink = colors.muted;
      else if (row.control?.classList.contains("primary")) row.ink = row.control.closest(".practice") ? "#102333" : colors.primary;
      graphics.label(row);
    }
    if (scrollbar) graphics.box(scrollbar, colors.line, 2);
    if (layout.popup) {
      graphics.box(layout.popup, colors.paper, 9, colors.focus, 1);
      graphics.clip(tideInset(layout.popup, 4));
      for (const item of layout.menus) drawControl(item, colors);
      graphics.clip();
    }
    if (!reduced && (running || Math.abs(energy - requestedEnergy) > .01)) schedule();
    else previous = 0;
  }

  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    graphics = tide = undefined;
    menu.close();
    document.documentElement.dataset.tideRenderer = "css";
    if (scene) scene.dataset.renderer = "css";
    schedule();
  });
  canvas.addEventListener("webglcontextrestored", initialize);
  const watch = new MutationObserver(invalidate);
  watch.observe(main, {subtree:true, childList:true, characterData:true, attributes:true,
    attributeFilter:["class", "hidden", "disabled", "aria-expanded", "aria-selected"]});
  watch.observe(document.documentElement, {attributes:true, attributeFilter:["data-cove-theme"]});
  const resize = new ResizeObserver(() => { menu.close(); invalidate(); });
  resize.observe(main);
  window.addEventListener("resize", () => { menu.close(); invalidate(); });
  window.addEventListener("scroll", () => { menu.close(); invalidate(); }, {passive:true});
  main.addEventListener("load", invalidate, true);
  for (const event of ["focusin", "focusout", "input", "change"]) main.addEventListener(event, invalidate);
  main.addEventListener("pointermove", event => {
    const target = event.target.closest("button");
    if (target !== hovered) { hovered = target; schedule(); }
  });
  main.addEventListener("pointerleave", () => { hovered = undefined; schedule(); });
  motion.addEventListener("change", invalidate);
  document.addEventListener("visibilitychange", invalidate);
  document.fonts.ready.then(invalidate);
  initialize();
  return {
    breath(scale, active, level = 0) {
      breath = scale;
      running = active;
      requestedEnergy = level;
      schedule();
    },
  };
}
