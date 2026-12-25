"use strict";
// Audio is private to the installed copy. Only clip references travel with a reel.
// Each transport payload stays below the SQL request/result limit.
const FOLEY_RATE = 24000,
  FOLEY_CHUNK = 160000,
  FOLEY_LIMIT = 4800000;
const foleyMemory = new Map(),
  foleySamples = new Map();
const foleyCues = [
  ["step", "Footstep", 0.28],
  ["leaves", "Rustle", 0.88],
  ["breeze", "Breeze", 4],
  ["click", "Shutter", 0.19],
];
const foleyEnd = (p) => ticks(p).length / p.fps;
const foleyAudible = (p) =>
  (p.tracks || []).some((t) => !t.muted && t.gain > 0 && t.start < foleyEnd(p));
function validateTracks(p) {
  const tracks = p.tracks ?? [];
  if (!Array.isArray(tracks) || tracks.length > 8)
    throw Error("Keep up to eight sound layers.");
  for (const t of tracks) {
    if (
      !t ||
      typeof t.name !== "string" ||
      t.name.length > 100 ||
      ![t.in, t.out, t.start, t.gain].every(Number.isFinite) ||
      typeof t.muted !== "boolean" ||
      typeof t.repeat !== "boolean" ||
      t.start < 0 ||
      t.start > 7200 ||
      t.in < 0 ||
      t.out <= t.in ||
      t.out > 30.001 ||
      t.gain < 0 ||
      t.gain > 150 ||
      !(t.asset
        ? typeof t.asset === "string" &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            t.asset,
          ) &&
          !t.cue
        : foleyCues.some(([k, , len]) => t.cue === k && t.out <= len + 0.001))
    )
      throw Error("Invalid sound layer.");
  }
  return true;
}
const foleyIds = (p) =>
  new Set((p.tracks || []).map((t) => t.asset).filter(Boolean));
async function foleyUsage() {
  if (!host) return [...foleyMemory.values()].reduce((n, b) => n + b.length, 0);
  const [row] = await host.sql.query(
    "SELECT COALESCE(SUM(length(data)),0) AS bytes FROM foley",
    [],
  );
  return Number(row.bytes);
}
async function forgetSound(id) {
  if (host) await host.sql.execute("DELETE FROM foley WHERE id=?", [id]);
  foleyMemory.delete(id);
  foleySamples.delete(id);
}
async function storeSound(data) {
  requireWrite();
  if (!data || typeof data !== "string" || data.length > 1920000)
    throw Error("Choose a clip up to 30 seconds.");
  const key = uid();
  if ((await foleyUsage()) + data.length > FOLEY_LIMIT)
    throw Error(
      "Sound storage full. Clear unused sounds or import a shorter clip.",
    );
  if (!host) foleyMemory.set(key, data);
  else
    try {
      for (let i = 0; i < data.length; i += FOLEY_CHUNK) {
        const piece = data.slice(i, i + FOLEY_CHUNK);
        const saved = await host.sql.execute(
          "INSERT INTO foley (id,part,data) SELECT ?,?,? WHERE (SELECT COALESCE(SUM(length(data)),0) FROM foley) <= ?",
          [key, i / FOLEY_CHUNK, piece, FOLEY_LIMIT - piece.length],
        );
        if (!saved.changes) throw Error("Sound storage full.");
      }
    } catch (error) {
      await forgetSound(key).catch(() => {});
      throw error;
    }
  return key;
}
async function readSound(id) {
  let raw = foleyMemory.get(id);
  if (host) {
    raw = "";
    for (let part = 0; part < 12; part++) {
      const [row] = await host.sql.query(
        "SELECT data FROM foley WHERE id=? AND part=?",
        [id, part],
      );
      if (!row) break;
      raw += row.data;
      if (row.data.length < FOLEY_CHUNK) break;
    }
  }
  if (!raw)
    throw Error("Sound unavailable. Remove the layer or restore its project.");
  return raw;
}
async function foleyDump(p) {
  validateTracks(p);
  const files = {};
  for (const id of foleyIds(p)) files[id] = await readSound(id);
  return files;
}
async function foleyRestore(p, files) {
  validateTracks(p);
  const map = new Map();
  try {
    for (const id of foleyIds(p)) {
      const raw = files?.[id];
      if (typeof raw !== "string" || !raw || raw.length > 1920000)
        throw Error("Missing or oversized sound.");
      const samples = unpackSound(raw);
      if (
        p.tracks.some(
          (t) => t.asset === id && t.out > samples.length / FOLEY_RATE + 0.001,
        )
      )
        throw Error("Incomplete sound clip.");
      map.set(id, await storeSound(raw));
    }
  } catch (e) {
    for (const id of map.values()) await forgetSound(id).catch(() => {});
    throw e;
  }
  for (const t of p.tracks || []) if (t.asset) t.asset = map.get(t.asset);
}
function packSound(samples) {
  const raw = new Uint8Array(samples.length * 2),
    v = new DataView(raw.buffer);
  for (let i = 0; i < samples.length; i++)
    v.setInt16(i * 2, Math.round(clamp(samples[i], -1, 1) * 32767), true);
  let s = "";
  for (let i = 0; i < raw.length; i += 8192)
    s += String.fromCharCode(...raw.subarray(i, i + 8192));
  return btoa(s);
}
function unpackSound(body) {
  const data = atob(body);
  if (data.length % 2 || data.length < 480 || data.length > 1440000)
    throw Error("Invalid clip length.");
  const dest = new Float32Array(data.length / 2);
  for (let i = 0; i < dest.length; i++) {
    const n = data.charCodeAt(i * 2) | (data.charCodeAt(i * 2 + 1) << 8);
    dest[i] = (n >= 32768 ? n - 65536 : n) / 32768;
  }
  return dest;
}
// Seeded, aperiodic noise. The sound heard on the desk matches the export.
function foleyNoise(kind) {
  const len = foleyCues.find(([k]) => k === kind)[2];
  const pcm = new Float32Array(Math.round(len * FOLEY_RATE));
  let seed = 37041,
    slow = 0,
    fast = 0,
    last = 0;
  for (let i = 0; i < pcm.length; i++) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1,
      t = i / FOLEY_RATE,
      u = t / len;
    slow += (n - slow) * 0.035;
    fast += (n - fast) * 0.39;
    const high = n - last;
    last = n;
    const impact = (x, rate) =>
      x < 0 ? 0 : Math.min(x * 1100, 1) * Math.exp(-rate * x);
    if (kind === "step")
      pcm[i] =
        2.6 * slow * impact(t, 21) +
        0.5 * fast * impact(t - 0.09, 24) +
        0.05 * high * impact(t - 0.05, 9);
    else if (kind === "click")
      pcm[i] =
        (0.21 * high + 0.65 * fast) *
        (impact(t, 68) +
          0.43 * impact(t - 0.029, 90) +
          0.72 * impact(t - 0.085, 53));
    else if (kind === "leaves")
      pcm[i] =
        (0.22 * high + 0.3 * fast) *
        Math.sin(u * Math.PI) *
        (0.44 +
          0.19 * Math.cos(t * 29) +
          0.2 * Math.sin(t * 51) +
          0.16 * Math.cos(t * 103));
    else
      pcm[i] =
        (slow * 0.83 + fast * 0.045) *
        (0.73 +
          0.18 * Math.sin(t * Math.PI) +
          0.09 * Math.cos((t * Math.PI) / 2));
  }
  return pcm;
}
async function foleyPCM(t) {
  const key = t.asset || t.cue;
  if (!foleySamples.has(key))
    foleySamples.set(
      key,
      t.asset ? unpackSound(await readSound(key)) : foleyNoise(key),
    );
  return foleySamples.get(key);
}
async function foleyMix(p) {
  validateTracks(p);
  const duration = foleyEnd(p);
  if (!duration || !foleyAudible(p)) return null;
  if (duration > 180)
    throw Error(
      "Shorten the soundtrack reel to three minutes or mute the layers.",
    );
  const out = new Float32Array(Math.ceil(duration * FOLEY_RATE));
  for (const t of p.tracks) {
    if (t.muted || !t.gain || t.start >= duration) continue;
    const pcm = await foleyPCM(t),
      from = Math.round(t.in * FOLEY_RATE),
      to = Math.min(pcm.length, Math.round(t.out * FOLEY_RATE)),
      length = to - from;
    if (length < 1) throw Error("Sound layer is incomplete.");
    const start = Math.round(t.start * FOLEY_RATE),
      end = Math.min(out.length, t.repeat ? out.length : start + length);
    const vol = t.gain / 100;
    for (let i = start; i < end; i++) {
      const j = (i - start) % length;
      // Short, sample-accurate ramps avoid clicks at edits and loop points.
      const edge = Math.min(
        1,
        j / 96,
        (length - 1 - j) / 96,
        (end - i - 1) / 96,
      );
      out[i] += pcm[j + from] * vol * edge;
    }
  }
  let peak = 1;
  for (const x of out) peak = Math.max(peak, Math.abs(x));
  if (peak > 1) for (let i = 0; i < out.length; i++) out[i] /= peak;
  return out;
}
let foleyContext,
  foleyVoice,
  foleyToken = 0;
function stopSound() {
  foleyToken++;
  if (foleyVoice) {
    foleyVoice.onended = null;
    try {
      foleyVoice.stop();
    } catch {}
    foleyVoice.disconnect();
    foleyVoice = null;
  }
}
async function foleyEngine() {
  const ctx = (foleyContext ??= new AudioContext());
  if (ctx.state === "suspended")
    await Promise.race([
      ctx.resume(),
      new Promise((resolve) => setTimeout(resolve, 550)),
    ]);
  if (ctx.state !== "running")
    throw Error(
      "Audio playback is blocked. Start preview from the sound desk.",
    );
  return ctx;
}
function foleySource(ctx, pcm) {
  const buffer = ctx.createBuffer(1, pcm.length, FOLEY_RATE);
  buffer.copyToChannel(pcm, 0);
  const voice = ctx.createBufferSource();
  voice.buffer = buffer;
  return voice;
}
async function startSound(
  p,
  offsetSeconds = 0,
  loop = p.mode !== "once",
  clipStart = 0,
  clipEnd = foleyEnd(p),
) {
  stopSound();
  if (!foleyAudible(p)) return;
  const ticket = foleyToken;
  try {
    const [ctx, pcm] = await Promise.all([foleyEngine(), foleyMix(p)]);
    if (ticket !== foleyToken || !pcm) return;
    const src = (foleyVoice = foleySource(ctx, pcm));
    src.connect(ctx.destination);
    src.loop = loop;
    src.loopStart = clipStart;
    src.loopEnd = clipEnd;
    if (loop) src.start(0, offsetSeconds);
    else src.start(0, offsetSeconds, Math.max(0.001, clipEnd - offsetSeconds));
  } catch (e) {
    if (ticket === foleyToken) say(e.message);
  }
}

async function foleyDecode(file) {
  if (
    !file ||
    file.size > 16 * 1024 * 1024 ||
    !file.size ||
    (!file.type.startsWith("audio/") &&
      !/\.(wav|m4a|aac|mp3|ogg|opus|flac|aiff?|webm)$/i.test(file.name))
  )
    throw Error("Drop one audio file up to 16 MB.");
  let decoded;
  try {
    const decoder = new OfflineAudioContext(1, 1, FOLEY_RATE);
    decoded = await decoder.decodeAudioData(await file.arrayBuffer());
  } catch {
    throw Error("Could not read this sound. Try a WAV file.");
  }
  if (decoded.length < 240 || decoded.duration > 30)
    throw Error("Use a sound between 0.01 and 30 seconds.");
  const pcm = new Float32Array(decoded.length);
  for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
    const channel = decoded.getChannelData(ch);
    for (let i = 0; i < pcm.length; i++)
      pcm[i] += channel[i] / decoded.numberOfChannels;
  }
  return pcm;
}
async function foleyClean() {
  requireWrite();
  if (typeof protectedSoundIds !== "function")
    throw Error("Sound cleanup unavailable.");
  const refs = await protectedSoundIds(),
    take = (p) => {
      for (const key of foleyIds(p)) refs.add(key);
    };
  shelf.reels.forEach(take);
  for (const [p] of [...undo, ...redo]) take(p);
  let keys = [...foleyMemory.keys()];
  if (host) {
    keys = (
      await host.sql.query("SELECT DISTINCT id FROM foley LIMIT 500", [])
    ).map((x) => x.id);
    if (((await readShelf())?.rev || 0) !== revision)
      throw Error("Shelf changed. Reopen before clearing audio.");
  }
  let count = 0;
  for (const id of keys)
    if (!refs.has(id)) {
      await forgetSound(id);
      count++;
    }
  say(
    count
      ? "Unused sounds cleared."
      : "All sounds are in use or kept for undo.",
  );
}
function soundDesk() {
  const p = reel(),
    duration = foleyEnd(p);
  if (!duration) throw Error("Add a frame before mixing sound.");
  const tracks = clone(p.tracks || []),
    local = new Map(),
    waves = new Map();
  const atTime =
    p.frames.slice(0, at).reduce((n, f) => n + (f.h || 1), 0) / p.fps;
  let index = 0,
    dirty = false,
    preview = 0,
    ticket = 0,
    discard = false,
    clear = false;
  const maxTracks = 8,
    sec = (n) => n.toFixed(2) + "s",
    stamp = (n) => Math.round(n * 1000);
  const key = (t) => t.asset || t.cue;
  const chosen = () => tracks[index];
  const finish = () => {
    for (const id of local.keys()) foleySamples.delete(id);
    closeSheet();
  };
  function hush() {
    cancelAnimationFrame(preview);
    preview = 0;
    stopSound();
    const needle = $("#foleyNeedle");
    if (needle) needle.style.left = "0%";
    const btnEl = $("#mixer [data-act=listen]");
    if (btnEl) btnEl.innerHTML = ic("Play");
  }
  function paint() {
    const row = $("#soundLanes");
    if (!row) return;
    row.querySelectorAll("canvas").forEach((c, i) => {
      const t = tracks[i];
      const g = c.getContext("2d"),
        w = c.width,
        h = c.height;
      g.clearRect(0, 0, w, h);
      const pcm = waves.get(key(t));
      if (pcm === null) {
        g.fillStyle = "#fda580";
        g.font = "25px sans-serif";
        g.fillText("Unavailable", 16, 46);
        return;
      }
      if (!pcm) return;
      const x0 = (t.start / duration) * w,
        width = ((t.out - t.in) / duration) * w;
      const end = t.repeat ? w : Math.min(w, x0 + width);
      g.fillStyle = t.muted
        ? "#d6d1c318"
        : i === index
          ? "#fe64252e"
          : "#57bdb328";
      g.fillRect(x0, 0, end - x0, h);
      g.fillStyle = t.muted ? "#746d60" : i === index ? "#ff8753" : "#83d5bd";
      g.fillRect(x0, 0, 3, h);
      if (!t.repeat) g.fillRect(end - 2, 0, 2, h);
      for (let x = x0; x < end; x += 4) {
        const u = ((x - x0) / width) % 1;
        const n = Math.floor((t.in + u * (t.out - t.in)) * FOLEY_RATE);
        let peak = 0;
        for (let j = 0; j < 16; j++)
          peak = Math.max(
            peak,
            Math.abs(
              pcm[n + Math.floor(((j * duration) / w) * FOLEY_RATE * 0.25)] ||
                0,
            ),
          );
        const a = Math.max(
          1.6,
          Math.min(0.47 * h, Math.sqrt(peak) * t.gain * 0.007 * h),
        );
        g.fillRect(x, h / 2 - a, 2.9, 2 * a);
      }
    });
  }
  function addTrack(t) {
    if (tracks.length >= maxTracks) throw Error("Use up to eight layers.");
    tracks.push({
      start: atTime,
      in: 0,
      gain: 80,
      repeat: false,
      muted: false,
      ...t,
    });
    index = tracks.length - 1;
    dirty = true;
    show();
  }
  async function ingest(file) {
    requireWrite();
    if (tracks.length >= maxTracks) throw Error("Use up to eight layers.");
    const id = uid(),
      serial = ticket;
    const pcm = await foleyDecode(file);
    if (session !== serial) return;
    local.set(id, pcm);
    foleySamples.set(id, pcm);
    addTrack({
      asset: id,
      name: file.name.replace(/\.[^.]+$/, "").slice(0, 45) || "Recording",
      out: pcm.length / FOLEY_RATE,
    });
  }
  async function pick() {
    if (!window.showOpenFilePicker)
      throw Error("Drop an audio file onto the mixer.");
    let file;
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [
          {
            description: "Audio",
            accept: {
              "audio/*": [
                ".wav",
                ".m4a",
                ".mp3",
                ".aac",
                ".ogg",
                ".flac",
                ".opus",
                ".aiff",
                ".webm",
              ],
            },
          },
        ],
      });
      file = await handle.getFile();
    } catch (e) {
      if (e.name === "AbortError") return;
      throw Error(
        "File browser unavailable. Drag an audio file onto the mixer.",
      );
    }
    return ingest(file);
  }
  async function save() {
    hush();
    if (!dirty) return finish();
    requireWrite();
    const data = clone(tracks);
    validateTracks({ tracks: data });
    const staged = [];
    try {
      for (const t of data)
        if (local.has(t.asset)) {
          const id = await storeSound(packSound(local.get(t.asset)));
          staged.push(id);
          t.asset = id;
        }
      if (
        await transaction((r) => {
          r.tracks = data;
        })
      ) {
        finish();
        say("Sound layers saved.");
      }
    } catch (e) {
      for (const id of staged) await forgetSound(id).catch(() => {});
      throw e;
    }
  }
  async function listen() {
    if (preview) {
      hush();
      return;
    }
    if (!foleyAudible({ ...p, tracks }))
      throw Error("Turn up a layer or unmute it to listen.");
    await startSound({ ...p, tracks }, 0, false);
    if (session !== ticket || !foleyVoice) {
      hush();
      return;
    }
    $("#mixer [data-act=listen]").innerHTML = ic("Pause");
    const begin = foleyContext.currentTime;
    const animate = () => {
      if (session !== ticket || !foleyVoice) return;
      const fraction = (foleyContext.currentTime - begin) / duration;
      if (fraction >= 1) {
        hush();
        return;
      }
      $("#foleyNeedle").style.left = fraction * 100 + "%";
      preview = requestAnimationFrame(animate);
    };
    animate();
  }
  function adjustTrack(k, v) {
    const t = chosen();
    if (!t) return;
    hush();
    if (k === "in") v = Math.min(v, stamp(t.out) - 10);
    if (k === "out") v = Math.max(v, stamp(t.in) + 10);
    const control = $("#mixer [data-slider=" + k + "]");
    const n = clamp(v, +control.ariaValueMin, +control.ariaValueMax);
    t[k] = k === "gain" ? n : n / 1000;
    control.ariaValueNow = n;
    control.style.setProperty(
      "--fraction",
      ((n - control.ariaValueMin) /
        (control.ariaValueMax - control.ariaValueMin)) *
        100 +
        "%",
    );
    control.nextElementSibling.textContent = k === "gain" ? n + "%" : sec(t[k]);
    paint();
    dirty = true;
  }
  function show() {
    hush();
    const t = chosen();
    const labelCue = foleyCues
      .map(([, label], i) =>
        btn(
          "cue:" + i,
          "Plus",
          label,
          "press",
          label,
          tracks.length >= maxTracks,
        ),
      )
      .join("");
    const lane = tracks
      .map(
        (
          t,
          i,
        ) => `<div class="foleyLane ${i === index ? "active" : ""}" role="button" aria-pressed="${i === index}" tabindex="0" data-act="layer:${i}">
      <span>${pad(i + 1)}<b data-verbatim>${esc(t.name)}</b></span><canvas width="1000" height="72" aria-label="${esc(t.name)}"></canvas></div>`,
      )
      .join("");
    const controls = t
      ? `<div id="foleyStrip"><div class="row"><strong data-verbatim>${esc(t.name)}</strong><div class="push"></div>${btn("mute", "", t.muted ? "Unmute" : "Mute", t.muted ? "hot" : "press")}${btn("repeat", "Repeat", "", t.repeat ? "hot" : "press", "Repeat to end")}${btn("trash", "Trash2", "", "flat danger", "Remove layer")}</div><div id="foleyFaders"></div></div>`
      : "";
    const html = `<div id="mixer">
      <div class="foleySources">${labelCue}</div>
      <div id="soundLanes" class="${lane ? "" : "foleyBlank"}">
        ${lane || '<div class="foleyMessage">Drop narration, ambience or effects</div>'}
        <div id="foleyScan"><i id="foleyNeedle"></i></div>
      </div>
      <div class="row foleyTiming">${btn("listen", "Play", "", "press", "Preview mix", !t)}<span>${sec(atTime)}</span><small>Insert at playhead</small><div class="push"></div><span>${sec(duration)}</span></div>
      ${controls}
      <div class="foleyImport">${!host && window.showOpenFilePicker ? btn("loadSound", "FolderOpen", "Import", "press") : ""}<div><strong>Drop audio here · 30s max</strong><small>WAV, MP3 or M4A · 16 MB · mono</small></div><div class="push"></div><small id="foleyUsage"></small>${typeof protectedSoundIds === "function" && !context().phone ? btn("cleanup", "Trash2", "", "flat", "Clear unused sounds") : ""}</div>
      ${context().phone ? "<p>Saving adds these sounds to the Mac.</p>" : ""}
      ${discard ? '<p>Discard unsaved changes?</p><div class="bottom">' + btn("keep", "", "Keep editing", "press") + btn("discard", "", "Discard", "hot") + "</div>" : clear ? '<p>Close other editing views. Clear sounds outside reels, undo history and restore points?</p><div class="bottom">' + btn("keep", "", "Cancel", "press") + btn("purge", "", "Clear sounds", "hot") + "</div>" : foot("Save mix", "Check", btn("cancel", "", "Cancel", "flat"))}
    </div>`;
    const cancel = () => {
      if (busy) return;
      if (!dirty) return hush(), finish();
      discard = true;
      clear = false;
      show();
      $("#mixer .bottom").scrollIntoView({ block: "nearest" });
    };
    ticket = modal(
      "Sound desk",
      html,
      {
        cue: (i) => {
          const [cue, name, out] = foleyCues[i];
          addTrack({ cue, name, out, repeat: cue === "breeze" });
        },
        loadSound: pick,
        layer: (i) => {
          index = i;
          show();
        },
        listen,
        mute: () => {
          t.muted = !t.muted;
          dirty = true;
          show();
        },
        repeat: () => {
          t.repeat = !t.repeat;
          dirty = true;
          show();
        },
        trash: () => {
          if (local.delete(t.asset)) {
            waves.delete(t.asset);
            foleySamples.delete(t.asset);
          }
          tracks.splice(index, 1);
          index = Math.max(0, index - 1);
          dirty = true;
          show();
        },
        cleanup: () => {
          clear = true;
          discard = false;
          show();
          $("#mixer .bottom").scrollIntoView({ block: "nearest" });
        },
        keep: () => {
          clear = discard = false;
          show();
        },
        purge: async () => {
          clear = false;
          show();
          await foleyClean();
        },
        cancel,
        discard: () => {
          hush();
          finish();
        },
        ok: save,
      },
      true,
      cancel,
    );
    const pane = $("#mixer");
    const lanes = $("#soundLanes"),
      active = lanes.querySelector(".active");
    if (active) {
      $("#foleyScan").style.height = lanes.scrollHeight - 14 + "px";
      lanes.scrollTop = Math.max(
        0,
        active.offsetTop + active.offsetHeight + 8 - lanes.clientHeight,
      );
    }

    pane.ondragover = (e) => {
      e.preventDefault();
      e.stopPropagation();
      pane.classList.add("acceptSound");
    };
    pane.ondragleave = () => pane.classList.remove("acceptSound");
    pane.ondrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      pane.classList.remove("acceptSound");
      if (e.dataTransfer.files.length !== 1)
        return say("Drop one audio file at a time.");
      run(() => ingest(e.dataTransfer.files[0]));
    };
    pane.onpaste = (e) => {
      if (e.clipboardData.files.length) {
        e.preventDefault();
        e.stopPropagation();
        run(() => ingest(e.clipboardData.files[0]));
      }
    };
    const update = () => {
      if (!pane.isConnected) return;
      paint();
      if (!t || !waves.get(key(t)) || $("#foleyFaders").childElementCount)
        return;
      const length = Math.round((waves.get(key(t)).length * 1000) / FOLEY_RATE);
      const control = (k, title, min, max) =>
        `<div><span>${title}</span>${slider(k, k === "gain" ? t[k] : stamp(t[k]), min, max, title)}<b>${k === "gain" ? t[k] + "%" : sec(t[k])}</b></div>`;
      $("#foleyFaders").innerHTML =
        control(
          "start",
          "Start",
          0,
          Math.max(1, Math.ceil(duration * 1000) - 1, stamp(t.start)),
        ) +
        control("gain", "Level", 0, 150) +
        control("in", "Trim in", 0, Math.max(1, length - 10)) +
        control("out", "Trim out", 10, Math.max(length, 11));
      slide = adjustTrack;
    };
    update();
    for (const track of tracks)
      if (!waves.has(key(track)))
        foleyPCM(track)
          .then(
            (pcm) => waves.set(key(track), pcm),
            () => waves.set(key(track), null),
          )
          .then(update);
    foleyUsage()
      .then((n) => {
        if (pane.isConnected)
          $("#foleyUsage").textContent =
            Math.round((FOLEY_LIMIT - n) / 64000) + "s free";
      })
      .catch(() => {});
  }
  show();
}
