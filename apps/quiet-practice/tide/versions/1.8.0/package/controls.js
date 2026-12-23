const paths = {
  wave:"M1 11Q4 11 7 6T14 7T23 11 M1 15Q5 15 9 10T16 11T23 15 M3 19Q7 19 11 15T18 16L21 18",
  journal:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4 M17 3v4 M3 10h18 M8 14h1 M12 14h1 M16 14h1 M8 17h1 M12 17h1",
  settings:"M4 6h6m4 0h6M4 12h2m4 0h10M4 18h10m4 0h2 M14 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  reset:"M3 8h10c4 0 4-6 0-6q-2 0-2 2 M2 12h16c5 0 5-7 0-7 M5 16h8c4 0 4 6 0 6q-2 0-2-2",
  daily:"M12 20Q3 20 2 10Q9 10 12 18Q15 10 22 10Q21 20 12 20Z M8 11Q8 6 12 3Q16 6 16 11 M5 10V7l3 1 M19 10V7l-3 1",
  sleep:"M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z M17 3v6 M14 6h6 M21 10v2 M20 11h2",
  morning:"M2 16h20 M5 20h14 M6 16a6 6 0 0 1 12 0 M12 3v3 M4 6l2 2 M20 6l-2 2 M2 11l1 .5 M22 11l-1 .5",
  free:"M12 12Q7 4 3.5 8.5C-1 14 6 21 12 12Q17 4 20.5 8.5C25 14 18 21 12 12Z",
  eyes:"M3 9q9 11 18 0 M5 12l-2 2 M9 14l-1 3 M15 14l1 3 M19 12l2 2",
  play:"M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z",
  pause:"M6 4h4v16H6zM14 4h4v16h-4z",
  end:"M5 7q0-2 2-2h10q2 0 2 2v10q0 2-2 2H7q-2 0-2-2z",
  volume:"M3 9v6h4l5 4V5L7 9Z M16 9q3 3 0 6 M19 6q6 6 0 12",
  muted:"M3 9v6h4l5 4V5L7 9Z M16 10l5 5 M21 10l-5 5",
  silent:"M3 9v6h4l5 4V5L7 9Z",
  rhythm:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2",
  sounds:"M2 10v4 M6 7v10 M10 3v18 M14 8v8 M18 5v14 M22 10v4",
  landscape:"M2 19l8-14 5 9 3-5 5 10Z M7 11l3 1 2-2 M20 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  guidance:"M12 2Q13 11 21 12Q13 13 12 22Q11 13 3 12Q11 11 12 2Z M19 2v5 M16.5 4.5h5 M5 17v4 M3 19h4",
  narration:"M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10a7 7 0 0 0 14 0 M12 17v5 M9 22h6",
  close:"M6 6l12 12 M18 6L6 18", expand:"M14 4h6v6 M20 4l-6 6 M10 20H4v-6 M4 20l6-6",
  previous:"M15 6l-6 6 6 6", next:"M9 6l6 6-6 6", down:"M6 9l6 6 6-6",
};

function glyph(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",paths[key]);
  if (["play","pause","end"].includes(key)) path.setAttribute("fill","currentColor");
  svg.append(path);
  return svg;
}

function label(element, text) {
  element.setAttribute("aria-label", text);
  element.title = text;
}

function choose(id, keys, handler, icon = false) {
  const container = $(id);
  container.replaceChildren(...keys.map(key => {
    const node = itemNode("button");
    node.dataset.key = key;
    if (icon) node.append(glyph(key));
    node.append(itemNode("span",copy(key)));
    node.onclick = () => handler(key);
    return node;
  }));
}

function selected(id, value) {
  for (const btn of $(id).children) btn.setAttribute("aria-pressed",String(btn.dataset.key === String(value)));
}

const previews = [];
let previewing = false, previewSpeech, previewTimer;
function stopPreviews() {
  if (previewing) music.stop();
  previewing = false;
  clearTimeout(previewTimer);
  previewSpeech?.abort();
  previewSpeech = null;
  $("preview-mix").textContent = copy("previewMix");
  $("preview-voice").textContent = copy("previewVoice");
  for (const preview of previews.splice(0)) preview.destroy();
}

function previewMix() {
  if (previewing) return stopPreviews();
  previewing = true;
  $("preview-mix").textContent = copy("stopPreview");
  music.start();
  music.cue("inhale", 4);
  previewTimer = setTimeout(() => {
    music.cue("exhale", 6);
    previewTimer = setTimeout(stopPreviews, 6000);
  }, 4000);
}

async function previewVoice() {
  if (previewSpeech) return stopPreviews();
  const controller = previewSpeech = new AbortController();
  $("preview-voice").textContent = copy("stopPreview");
  try {
    const ok = await readTideSentence(copy("sample"), {
      language:prefs.language, role:prefs.voices[prefs.language], rate:prefs.rate,
      autoplay:cove.ui.getContext().speechAutoplay === true, signal:controller.signal
    });
    if (!ok && !controller.signal.aborted) announce("ttsDeclined");
  } catch { if (!controller.signal.aborted) announce("ttsError"); }
  finally { if (previewSpeech === controller) stopPreviews(); }
}

function speechReady() {
  return supports("speech.read") && supports("speech.stop") && cove.ui.getContext().speechNarrationAvailable === true;
}

function roles() {
  return (cove.ui.getContext().speechRoles || []).filter(role => role.model && role.languages?.includes(prefs.language));
}

function voiceChoices() {
  const list = roles();
  const roleId = prefs.voices[prefs.language];
  const current = list.find(r => r.id === roleId);
  const missing = Boolean(roleId && !current);
  const models = $("tts-model");
  const voices = $("tts-voice");
  models.replaceChildren(new Option(copy("ttsAutomatic"),""),
    ...[...new Set(list.map(r => r.model))].map(name => new Option(name,name)));
  if (missing) models.add(new Option(copy("ttsUnavailable"),":missing"));
  models.value = current?.model || (missing ? ":missing" : "");
  if (missing) models.selectedOptions[0].disabled = true;
  voices.replaceChildren(...(current ? list.filter(r => r.model === current.model).map(r =>
    new Option(r.voice || r.id, r.id)) : [new Option(copy("ttsDefaultVoice"),"")]));
  voices.value = current?.id || "";
  voices.disabled = !current;
  $("voice-help").textContent = copy(!speechReady() ? "ttsUnsupported" : missing ? "ttsMissing" : "ttsHelp");
  $("preview-voice").disabled = prefs.muted || missing;
}

function setOption(key, value) {
  if (key === "scene" || key === "language" || (key === "ai" && !value)) $("note").value = "";
  if (Object.hasOwn(profile(),key)) profile()[key] = value;
  else prefs[key] = value;
  if (key === "scene") visual.setTheme(profile().theme);
  if (key === "theme") visual.setTheme(value);
  if (key === "power") visual.setPowerSave(value);
  if (key === "language") translate();
  if (key === "muted" && value && (previewSpeech || previewing)) stopPreviews();
  if (key === "voice" && !value && previewSpeech) stopPreviews();
  if (key === "muted" || key === "voice") guide.setVoice(voiceEnabled());
  if (key === "immersive") reveal();
  if (key === "theme" && session) session.theme = value;
  if (key === "cues" && value && !profile().cueVolume) profile().cueVolume = 55;
  syncUI();
  storeSettings(prefs);
}

function syncUI() {
  const p = profile();
  music.configure({...p,muted:prefs.muted});
  $("duration-face").textContent = clock(p.minutes * 60);
  $("pattern-face").replaceChildren(copy(p.pattern), glyph("down"));
  label($("dial"),copy("changeTime") + " · " + durationLabel(p.minutes) + " · " + describe(p.pattern));
  for (const [id,value] of Object.entries({scenes:prefs.scene,landscapes:p.theme,patterns:p.pattern,
    intentions:p.intent,frequencies:p.frequency,"quick-times":p.minutes})) selected(id,value);
  const silent = !p.cues && (!p.music || p.track === "off") && !Object.values(p.ambient).some(Boolean) && !voiceEnabled();
  for (const id of ["mute","live-mute"]) {
    $(id).replaceChildren(glyph(prefs.muted ? "muted" : silent ? "silent" : "volume"));
    label($(id),copy(prefs.muted ? "unmute" : "mute"));
    $(id).setAttribute("aria-pressed",String(prefs.muted));
  }
  $("eyes").setAttribute("aria-pressed",String(p.cues));
  for (const button of document.querySelectorAll(".switch")) {
    button.setAttribute("aria-checked",String(p[button.id] ?? prefs[button.id]));
  }
  $("language").value = prefs.language;
  $("duration").value = p.minutes;
  $("minutes").textContent = durationLabel(p.minutes);
  $("duration").setAttribute("aria-valuetext",durationLabel(p.minutes));
  $("remaining-time").hidden = !prefs.timer;
  $("track").value = p.track;
  for (const node of document.querySelectorAll(".range input")) {
    const value = p.ambient[node.id] ?? p[node.id] ?? prefs[node.id];
    node.value = value;
    const text = value + (node.id === "rate" ? "×" : "%");
    node.nextElementSibling.textContent = text;
    node.setAttribute("aria-valuetext",text);
  }
  $("music").disabled = p.track === "off";
  $("cueVolume").disabled = !p.cues;
  $("preview-mix").hidden = Boolean(session);
  $("preview-mix").disabled = prefs.muted || (!p.cues && (!p.music || p.track === "off") && !Object.values(p.ambient).some(Boolean));
  $("guide-details").hidden = p.frequency === "off";
  $("ai").disabled = !supports("ai.generateLocal");
  $("ai-help").textContent = copy($("ai").disabled ? "disabledAI" : "aiHelp");
  $("note-field").hidden = !prefs.ai || $("ai").disabled;
  $("voice").disabled = !speechReady();
  $("voice-options").hidden = !speechReady();
  $("phone-voice").hidden = !cove.ui.getContext().phone || !speechReady();
  $("live-voice").hidden = !speechReady() || p.frequency === "off";
  $("live-voice").disabled = prefs.muted;
  $("live-voice").replaceChildren(glyph("narration"));
  $("live-voice").setAttribute("aria-pressed",String(voiceEnabled()));
  label($("live-voice"),copy(prefs.voice ? "disableVoice" : "enableVoice"));
  voiceChoices();
}

function translate() {
  document.documentElement.lang = prefs.language;
  for (const el of document.querySelectorAll("[data-copy]")) el.textContent = copy(el.dataset.copy);
  for (const el of document.querySelectorAll("[data-label]")) label(el,copy(el.dataset.label));
  $("note").placeholder = copy("noteHint");
  if ($("sheet").open) $("sheet-title").textContent = copy($("sheet").dataset.panel);
  choose("scenes",Object.keys(presets),key => setOption("scene",key),true);
  choose("frequencies",frequencies,key => setOption("frequency",key));
  choose("intentions",intentions,key => setOption("intent",key));
  choose("patterns",Object.keys(patterns),key => setOption("pattern",key));
  for (const node of $("patterns").children) node.append(itemNode("small",describe(node.dataset.key)));
  $("quick-times").replaceChildren(...[1,3,5,10,15,30].map(n => {
    const option = itemNode("button",String(n));
    option.dataset.key = n;
    label(option,durationLabel(n));
    option.onclick = () => setOption("minutes",n);
    return option;
  }));
  choose("landscapes",themes,key => setOption("theme",key));
  for (const node of $("landscapes").children) node.prepend(itemNode("canvas"));
  const tracks = [copy("off"),copy("shuffle"),"Meditation 01","Meditation 02","Meditation 03","Silver Blue Light","Calmant"];
  $("track").replaceChildren(...["off","shuffle",...tideTracks].map((id,i) => new Option(tracks[i],id)));
  $("preview-mix").textContent = copy("previewMix");
}

function buildControls() {
  for (const el of document.querySelectorAll("[data-icon]")) el.replaceChildren(glyph(el.dataset.icon));
  for (const node of document.querySelectorAll("[data-switch]")) {
    const key = node.dataset.switch;
    const toggle = itemNode("button",undefined,"switch");
    toggle.id = key;
    toggle.setAttribute("role","switch");
    const title = itemNode("span");
    title.dataset.copy = node.dataset.text || key;
    toggle.append(title);
    toggle.onclick = () => setOption(key,toggle.getAttribute("aria-checked") !== "true");
    node.replaceWith(toggle);
  }
  for (const id of layers) {
    const node = itemNode("div");
    node.dataset.range = id;
    $("layers").append(node);
  }
  for (const node of document.querySelectorAll("[data-range]")) {
    const id = node.dataset.range;
    node.className = "range";
    const title = itemNode("label"), input = itemNode("input"), value = itemNode("output");
    input.id = title.htmlFor = id;
    title.dataset.copy = node.dataset.text || id;
    input.type = "range";
    if (id === "rate") { input.min = .5; input.max = 1.5; input.step = .05; }
    value.setAttribute("for",id);
    node.append(title,input,value);
    input.oninput = () => {
      if (layers.includes(id)) profile().ambient[id] = input.valueAsNumber;
      else if (id === "rate") prefs.rate = input.valueAsNumber;
      else profile()[id] = input.valueAsNumber;
      value.textContent = input.value + (id === "rate" ? "×" : "%");
      input.setAttribute("aria-valuetext",value.textContent);
      music.configure({...profile(),muted:prefs.muted});
      if (id !== "rate" && !prefs.muted) $("preview-mix").disabled = false;
    };
    input.onchange = () => { syncUI(); storeSettings(prefs); };
  }
  for (const id of ["rhythm","sounds","landscape","guidance"]) {
    const btn = itemNode("button"), title = itemNode("span");
    title.dataset.copy = id;
    btn.dataset.open = id;
    btn.append(title,glyph("next"));
    $("shortcuts").append(btn);
  }
  $("duration").oninput = () => {
    profile().minutes = $("duration").valueAsNumber;
    $("minutes").textContent = durationLabel(profile().minutes);
    $("duration").setAttribute("aria-valuetext",$("minutes").textContent);
    selected("quick-times",profile().minutes);
    $("duration-face").textContent = clock(profile().minutes * 60);
  };
  $("duration").onchange = () => setOption("minutes",$("duration").valueAsNumber);
  $("track").onchange = () => setOption("track",$("track").value);
  $("language").onchange = () => setOption("language",$("language").value);
  $("tts-model").onchange = () => {
    prefs.voices[prefs.language] = roles().find(r => r.model === $("tts-model").value)?.id || "";
    voiceChoices();
    storeSettings(prefs);
  };
  $("tts-voice").onchange = () => {
    prefs.voices[prefs.language] = $("tts-voice").value;
    storeSettings(prefs);
  };
  $("eyes").onclick = () => {
    setOption("cues",!profile().cues);
    announce(!profile().cues ? "cuesOff" : prefs.muted ? "mutedHint" : "cueHelp");
  };
  for (const id of ["mute","live-mute"]) $(id).onclick = () => setOption("muted",!prefs.muted);
  $("live-voice").onclick = () => setOption("voice",!prefs.voice);
  $("reset-scene").onclick = () => {
    prefs.scenes[prefs.scene] = resolveSettings().scenes[prefs.scene];
    setOption("scene",prefs.scene);
    $("sheet").close();
  };
  $("preview-mix").onclick = previewMix;
  $("preview-voice").onclick = previewVoice;
  for (const btn of document.querySelectorAll("[data-open]")) btn.onclick = () => openPanel(btn.dataset.open);
  $("close").onclick = $("done").onclick = () => $("sheet").close();
  $("sheet").addEventListener("click",event => {
    if ($("close").disabled || event.target !== $("sheet")) return;
    const box = $("sheet").getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) $("sheet").close();
  });
  $("sheet").addEventListener("close",() => {
    if ($("sheet").open) return;
    stopPreviews();
    $("retry-home").hidden = !unsaved.size || !editable();
    closeJournal();
    reveal();
  });
}

function openPanel(id) {
  stopPreviews();
  const sheet = $("sheet");
  sheet.dataset.panel = id;
  $("sheet-title").textContent = copy(id);
  announce();
  for (const panel of document.querySelectorAll("#body>section")) panel.hidden = panel.id !== id + "-panel";
  if (!sheet.open) sheet.showModal();
  else $("close").focus({preventScroll:true});
  sheet.scrollTop = 0;
  if (id === "landscape") {
    for (const node of $("landscapes").children) {
      const preview = createTideScene(node.querySelector("canvas"));
      preview.setPowerSave(true);
      preview.setTheme(node.dataset.key);
      previews.push(preview);
    }
  }
  if (id === "journal") openJournal();
  reveal();
}
