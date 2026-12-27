"use strict";
// AVC in decoding order, one contiguous chunk. Using exposure ticks as the timebase
// keeps holds exact even at 7, 11 or 23 fps. No wall clock or background timing.
function mp4(samples, config, fps, w, h, audio) {
  const u32 = (...nums) =>
    new Uint8Array(nums.flatMap((n) => [n >>> 24, n >>> 16, n >>> 8, n]));
  const u16 = (...nums) => new Uint8Array(nums.flatMap((n) => [n >>> 8, n]));
  const str = (t) => new TextEncoder().encode(t),
    zero = (n) => new Uint8Array(n);
  function box(name, ...data) {
    const buf = new Uint8Array(data.reduce((n, a) => n + a.byteLength, 8));
    buf.set(u32(buf.length));
    buf.set(str(name), 4);
    let start = 8;
    for (const d of data) {
      buf.set(d, start);
      start += d.length;
    }
    return buf;
  }
  const full = (name, ...data) => box(name, zero(4), ...data);
  const dur = samples.reduce((n, s) => n + s.hold, 0),
    mat = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
  const ftyp = box("ftyp", str("isom"), u32(512), str("isomiso2avc1mp41"));
  const video = box(
    "avc1",
    zero(6),
    u16(1),
    zero(16),
    u16(w, h),
    u32(0x480000, 0x480000, 0),
    u16(1),
    zero(32),
    u16(24, 65535),
    box("avcC", config),
  );
  const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));
  const videoBytes = samples.reduce((n, s) => n + s.bytes.length, 0);
  function soundTrack(offset) {
    const { packets, asc, priming } = audio;
    const descriptor = (tag, ...data) => {
      const n = data.reduce((a, b) => a + b.length, 0);
      if (n >= 128) throw Error("Unsupported audio description.");
      return new Uint8Array([tag, n, ...data.flatMap((b) => Array.from(b))]);
    };
    const esds = full(
      "esds",
      descriptor(
        3,
        u16(2),
        zero(1),
        descriptor(
          4,
          new Uint8Array([0x40, 0x15, 0, 0x18, 0]),
          u32(192000, 96000),
          descriptor(5, asc),
        ),
        descriptor(6, new Uint8Array([2])),
      ),
    );
    const entry = box(
      "mp4a",
      zero(6),
      u16(1),
      zero(8),
      u16(1, 16, 0, 0, 48000, 0),
      esds,
    );
    const table = box(
      "stbl",
      full("stsd", u32(1), entry),
      full("stts", u32(1, packets.length, 1024)),
      full("stsc", u32(1, 1, packets.length, 1)),
      full("stsz", u32(0, packets.length, ...packets.map((b) => b.length))),
      full("stco", u32(1, offset)),
    );
    const mdia = box(
      "mdia",
      full("mdhd", u32(0, 0, 48000, packets.length * 1024), u16(0x55c4, 0)),
      full("hdlr", u32(0), str("soun"), zero(12), str("Flick sound\0")),
      box(
        "minf",
        full("smhd", zero(4)),
        box("dinf", full("dref", u32(1), box("url ", u32(1)))),
        table,
      ),
    );
    return box(
      "trak",
      box("tkhd", u32(7, 0, 0, 2, 0, dur), zero(12), u16(256, 0), mat, zero(8)),
      box("edts", full("elst", u32(1, dur, priming, 65536))),
      mdia,
    );
  }
  function movie(offset) {
    const table = box(
      "stbl",
      full("stsd", u32(1), video),
      full("stts", u32(samples.length, ...samples.flatMap((s) => [1, s.hold]))),
      full("stss", u32(keys.length, ...keys)),
      full("stsc", u32(1, 1, samples.length, 1)),
      full(
        "stsz",
        u32(0, samples.length, ...samples.map((s) => s.bytes.length)),
      ),
      full("stco", u32(1, offset)),
    );
    const minf = box(
      "minf",
      box("vmhd", u32(1), zero(8)),
      box("dinf", full("dref", u32(1), box("url ", u32(1)))),
      table,
    );
    const mdia = box(
      "mdia",
      full("mdhd", u32(0, 0, fps, dur), u16(0x55c4, 0)),
      full("hdlr", u32(0), str("vide"), zero(12), str("Flick\0")),
      minf,
    );
    const track = box(
      "trak",
      box(
        "tkhd",
        u32(7, 0, 0, 1, 0, dur),
        zero(16),
        mat,
        u32(w << 16, h << 16),
      ),
      mdia,
    );
    return box(
      "moov",
      full(
        "mvhd",
        u32(0, 0, fps, dur, 65536),
        u16(256),
        zero(10),
        mat,
        zero(24),
        u32(audio ? 3 : 2),
      ),
      track,
      audio ? soundTrack(offset + videoBytes) : zero(0),
    );
  }
  const meta = movie(ftyp.length + movie(0).length + 8);
  return new Blob(
    [
      ftyp,
      meta,
      box("mdat", ...samples.map((s) => s.bytes), ...(audio?.packets || [])),
    ],
    {
      type: "video/mp4",
    },
  );
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function runs(p) {
  const arr = [];
  for (const i of ticks(p)) {
    if (arr.at(-1)?.i === i) arr.at(-1).hold++;
    else arr.push({ i, hold: 1 });
  }
  return arr;
}
function exportAccessError() {
  if (!host) return "";
  const c = context();
  if (c.phone && !c.connected) return "Reconnect to Cove to export.";
  if (!can("media.export") || typeof host.media?.export !== "function")
    return "Enable Save files for Flick in Cove to export. Your reel is unchanged.";
  return "";
}
const imageExports = {
  still: "image/png",
  contact: "image/jpeg",
  archive: "application/zip",
};
function canExport(type) {
  const film = type === "video/mp4" || type === "video/webm";
  if (!film && !Object.values(imageExports).includes(type)) return false;
  if (!host) return type !== imageExports.archive;
  if (exportAccessError()) return false;
  const { mediaExportFormats, phone } = context();
  if (
    typeof host.media.supportsExport === "function" &&
    (can("media.supportsExport") || mediaExportFormats !== undefined)
  )
    return host.media.supportsExport(type);
  if (mediaExportFormats !== undefined)
    return (
      Array.isArray(mediaExportFormats) && mediaExportFormats.includes(type)
    );
  // Flick requires beta.29, which exports both film containers on Mac.
  // Older phone pages only guarantee images and frame archives.
  return !phone || !film;
}
function checkExport(type) {
  if (!canExport(type))
    throw Error(
      exportAccessError() || "This export format is no longer available.",
    );
}
const aacConfig = {
  codec: "mp4a.40.2",
  sampleRate: 48000,
  numberOfChannels: 1,
  bitrate: 96000,
  aac: { format: "aac" },
};
async function encoderSupports(encoder, config) {
  try {
    return (await encoder.isConfigSupported(config)).supported;
  } catch {
    return false;
  }
}
function recordingType(sound) {
  if (!window.HTMLCanvasElement?.prototype.captureStream) return;
  const available = sound
    ? ["video/mp4;codecs=avc1.42001f,mp4a.40.2", "video/webm;codecs=vp8,opus"]
    : ["video/mp4", "video/webm;codecs=vp8"];
  return available.find(
    (mime) =>
      canExport(mime.split(";")[0]) &&
      window.MediaRecorder?.isTypeSupported?.(mime),
  );
}
async function filmEncoder(p, sound) {
  const [width, height] = outputSize(p);
  const config = {
    codec: "avc1.42001f",
    width,
    height,
    framerate: p.fps,
    bitrate: 4100000,
    latencyMode: "realtime",
    avc: { format: "avc" },
  };
  if (
    canExport("video/mp4") &&
    window.VideoFrame &&
    window.VideoEncoder &&
    (await encoderSupports(window.VideoEncoder, config)) &&
    (!sound ||
      (window.AudioData &&
        window.AudioEncoder &&
        (await encoderSupports(window.AudioEncoder, aacConfig))))
  )
    return { config };
  const mime = recordingType(sound);
  if (mime) return { mime };
}
// Keep both streams independent of browser timer throttling when AAC is available.
async function encodeFoley(pcm, progress) {
  const packets = [];
  let asc, error, first;
  const enc = new AudioEncoder({
    error: (e) => (error = e),
    output: (packet, meta) => {
      first ??= packet.timestamp;
      if (meta.decoderConfig?.description)
        asc = new Uint8Array(meta.decoderConfig.description);
      const data = new Uint8Array(packet.byteLength);
      packet.copyTo(data);
      packets.push(data);
    },
  });
  try {
    enc.configure(aacConfig);
    const frames = pcm.length * 2;
    for (let i = 0; i < frames; i += 4096) {
      const data = new Float32Array(Math.min(4096, frames - i));
      for (let j = 0; j < data.length; j += 2) {
        const k = (i + j) / 2;
        data[j] = pcm[k];
        data[j + 1] = (pcm[k] + (pcm[k + 1] || 0)) * 0.5;
      }
      const input = new AudioData({
        format: "f32",
        numberOfFrames: data.length,
        numberOfChannels: 1,
        sampleRate: 48000,
        timestamp: Math.round((i * 1e6) / 48000),
        data,
      });
      try {
        enc.encode(input);
      } finally {
        input.close();
      }
      while (enc.encodeQueueSize > 12 && !error) {
        await sleep(6);
        progress(i / frames);
      }
      if (error) throw error;
    }
    await enc.flush();
    if (error || !asc || !packets.length || packets.length * 1024 < frames)
      return null;
    // AudioToolbox starts at timestamp zero and pads the leading 2112 samples.
    // Other encoders may expose a negative timestamp instead.
    const extra = packets.length * 1024 - frames;
    const priming = Math.min(
      extra,
      first < 0
        ? Math.round(-first * 0.048)
        : extra >= 2112
          ? 2112
          : extra >= 1024
            ? 1024
            : 0,
    );
    return { packets, asc, priming };
  } finally {
    if (enc.state !== "closed") enc.close();
  }
}
async function movie(p, progress) {
  const encoder = await filmEncoder(p, foleyAudible(p));
  if (!encoder)
    throw Error(exportAccessError() || "Film export is unavailable here.");
  const pcm = await foleyMix(p);
  if (encoder.mime) return recordMovie(p, progress, pcm, encoder.mime);
  checkExport("video/mp4");
  const c = board(...outputSize(p)),
    segments = runs(p);
  const audio = pcm ? await encodeFoley(pcm, (f) => progress(f * 0.18)) : null;
  if (pcm && !audio) return recordMovie(p, progress, pcm, recordingType(true));
  if (audio) {
    const update = progress;
    progress = (f) => update(0.18 + f * 0.82);
  }
  let error,
    config,
    total = 0;
  const samples = [];
  const enc = new VideoEncoder({
    error: (e) => (error = e),
    output: (chunk, meta) => {
      if (meta?.decoderConfig?.description)
        config = new Uint8Array(meta.decoderConfig.description);
      const bytes = new Uint8Array(chunk.byteLength);
      chunk.copyTo(bytes);
      total += bytes.length;
      samples.push({
        key: chunk.type === "key",
        bytes,
        time: chunk.timestamp,
        hold: segments[samples.length].hold,
      });
    },
  });
  try {
    enc.configure(encoder.config);
    let t = 0;
    for (const [j, { i, hold }] of segments.entries()) {
      progress(j / segments.length);
      await paintFrame(c, p, i);
      if (error) throw error;
      if (total > 31990000) throw Error("Movie too large. Shorten the reel.");
      const stamp = Math.round((t * 1e6) / p.fps);
      t += hold;
      const frame = new VideoFrame(c, {
        timestamp: stamp,
        duration: Math.round((t * 1e6) / p.fps) - stamp,
      });
      try {
        enc.encode(frame, { keyFrame: j % 24 === 0 });
      } finally {
        frame.close();
      }
      while (enc.encodeQueueSize > 4 && !error) {
        progress(j / segments.length);
        await sleep(10);
      }
      if (j % 4 === 0) await sleep(1);
    }
    await enc.flush();
    if (
      error ||
      !config ||
      samples.length !== segments.length ||
      samples.some((s, i) => i && s.time <= samples[i - 1].time)
    )
      throw Error(
        "The encoder could not finish this reel. Try a frame sequence.",
      );
    return mp4(samples, config, p.fps, c.width, c.height, audio);
  } finally {
    if (enc.state !== "closed") enc.close();
  }
}
async function recordMovie(p, progress, pcm, mime) {
  if (!mime)
    throw Error("No compatible recorder. Try muted film or a frame sequence.");
  checkExport(mime.split(";")[0]);
  const c = board(...outputSize(p)),
    pieces = [],
    seq = runs(p),
    stream = c.captureStream(30);
  let rec, voice;
  try {
    if (pcm) {
      const ac = await foleyEngine(),
        sink = ac.createMediaStreamDestination();
      voice = foleySource(ac, pcm);
      voice.connect(sink);
      stream.addTrack(sink.stream.getAudioTracks()[0]);
    }
    rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 4000000,
    });
    const done = new Promise((ok) => {
      rec.onstop = () => ok(true);
      rec.onerror = () => ok(false);
    });
    let bytes = 0;
    rec.ondataavailable = (e) => {
      pieces.push(e.data);
      bytes += e.data.size;
    };
    let clock,
      elapsed = 0;
    const next = board(c.width, c.height),
      g = c.getContext("2d");
    async function wait(i) {
      while (clock + elapsed > performance.now()) {
        if (document.hidden) throw Error("Keep Flick visible while recording.");
        if (bytes > 33000000) throw Error("Movie too large. Shorten the reel.");
        progress(i / seq.length);
        await sleep(
          Math.max(1, Math.min(90, clock + elapsed - performance.now())),
        );
      }
    }
    for (const [j, { i, hold }] of seq.entries()) {
      await paintFrame(next, p, i);
      if (!j) {
        rec.start(500);
        voice?.start();
        clock = performance.now();
      }
      await wait(j);
      if (performance.now() - clock - elapsed > 180)
        throw Error(
          "Recording fell behind. Try again or export a frame sequence.",
        );
      g.drawImage(next, 0, 0);
      elapsed += (hold * 1000) / p.fps;
    }
    await wait(seq.length);
    rec.stop();
    if (!(await done)) throw Error("Recording failed.");
    return new Blob(pieces, { type: mime.split(";")[0] });
  } finally {
    if (rec?.state === "recording") rec.stop();
    if (voice) {
      try {
        voice.stop();
      } catch {}
      voice.disconnect();
    }
    for (const track of stream.getTracks()) track.stop();
  }
}
function previewDownload(name, url) {
  const link = document.createElement("a");
  link.download = name;
  link.href = url;
  link.click();
}
function exportMenu() {
  if (!current()) return;
  const p = clone(reel()),
    name =
      p.name
        .replace(/[^a-z0-9_-]+/gi, "-")
        .slice(0, 45)
        .replace(/^-+|-+$/g, "") || "Flick";
  const sound = foleyAudible(p);
  const ticket = modal(
    "Export reel",
    `<p>${esc(p.name)} · ${seconds(p)}s at ${p.fps} fps · ${outputSize(p).join(" × ")}</p><div id="exportOptions"></div>`,
    {
      refreshExports,
      video: () => make("video"),
      silent: () => make("silent"),
      still: () => make("still"),
      contact: () => make("contact"),
      archive: (i) => make("archive", i),
    },
  );
  let refresh = 0,
    previous;
  async function refreshExports() {
    const update = ++refresh;
    const video = await filmEncoder(p, sound);
    const muted = sound && (await filmEncoder(p, false));
    // Context or the active sheet can change during a browser codec probe.
    if (session !== ticket || update !== refresh) return;
    const error = exportAccessError();
    const items = [];
    if (video)
      items.push(
        choice(
          "video",
          "Video",
          sound
            ? "Film with sound · one playback pass"
            : "Silent film · one playback pass",
        ),
      );
    if (muted) items.push(choice("silent", "Film", "Muted film"));
    if (canExport(imageExports.still))
      items.push(choice("still", "FileImage", "Current frame · PNG"));
    if (canExport(imageExports.contact))
      items.push(choice("contact", "Grid3X3", "Contact sheet · JPEG"));
    if (canExport(imageExports.archive))
      for (let i = 0; i * 36 < p.frames.length; i++)
        items.push(
          choice(
            "archive:" + i,
            "Archive",
            `JPEG frames ${i * 36 + 1}–${Math.min(i * 36 + 36, p.frames.length)} · ZIP`,
          ),
        );
    const note =
      error ||
      (!items.length
        ? "No compatible export formats are available."
        : video || muted
          ? "The film includes captions, holds and reverse motion in Bounce mode. Frame sets use the original timeline order, one image per position."
          : "Film export is unavailable here.");
    const html = items.join("") + `<p>${note}</p>`;
    if (previous !== html) $("#exportOptions").innerHTML = html;
    previous = html;
  }
  return refreshExports();

  async function make(kind, group = 0) {
    const film = kind === "video" || kind === "silent";
    let type = imageExports[kind];
    if (!film) checkExport(type);
    const ticket = modal(
      "Preparing " + (film ? "film" : "images"),
      `<p id="progress">Preparing frames…</p><div class="filling"><i></i></div>${foot("Cancel", "X", "", "close")}`,
      {},
      false,
      closeSheet,
    );
    function progress(value) {
      if (ticket !== session) throw Error("Cancelled");
      $(".filling i").style.width = 100 * value + "%";
      $("#progress").textContent = Math.floor(100 * value) + "% · " + p.name;
    }
    try {
      let output;
      const c = board(...outputSize(p));
      if (film) {
        const blob = await movie(
          kind === "silent" ? { ...p, tracks: [] } : p,
          progress,
        );
        type = blob.type;
        checkExport(type);
        if (blob.size > 32 * 1024 * 1024 || blob.size < 100)
          throw Error(
            "Check the film size. Shorten the reel or export stills.",
          );
        output = {
          name: name + "." + blob.type.split("/")[1],
          dataUrl: await fileData(blob),
        };
      } else if (kind === "still") {
        drawFrame(c, current(), await loadFrame(current()));
        output = {
          name: name + "-" + pad(at + 1) + ".png",
          dataUrl: c.toDataURL("image/png"),
        };
      } else {
        const set =
          kind === "contact"
            ? p.frames
            : p.frames.slice(group * 36, group * 36 + 36);
        const cols = Math.min(5, Math.ceil(Math.sqrt(set.length))),
          grid = board(
            cols * 418 + 18,
            Math.ceil(set.length / cols) * 264 + 18,
          ),
          g = grid.getContext("2d"),
          files = [];
        g.fillStyle = "#252625";
        g.fillRect(0, 0, grid.width, grid.height);
        for (const [i, f] of set.entries()) {
          progress(i / set.length);
          drawFrame(c, f, await loadFrame(f));
          if (kind === "archive")
            files.push({
              name:
                "Flick-" + String(group * 36 + i + 1).padStart(3, "0") + ".jpg",
              dataUrl: c.toDataURL("image/jpeg", 0.93),
            });
          else {
            const x = 18 + (i % cols) * 418,
              y = 18 + Math.floor(i / cols) * 264;
            const scale = Math.min(400 / c.width, 225 / c.height),
              w = c.width * scale,
              h = c.height * scale;
            g.drawImage(c, x + (400 - w) / 2, y + (225 - h) / 2, w, h);
            g.fillStyle = "#ffecc9";
            g.font = "16px monospace";
            g.fillText(pad(i + 1) + "   ×" + (f.h || 1), x, y + 247);
          }
          if (i % 4 === 0) await sleep(4);
        }
        output =
          kind === "archive"
            ? { name: name + "-" + (group + 1) + ".zip", files }
            : {
                name: name + "-sheet.jpg",
                dataUrl: grid.toDataURL("image/jpeg", 0.94),
              };
      }
      if (ticket !== session) return;
      checkExport(type);
      modal(
        "Ready to save",
        `<div class="sheetText">${esc(output.name)}</div><p>${host ? "Cove will ask you to review the download." : "Save a local copy of the result."}</p>${foot("Save file", "Download", btn("back", "", "Back", "flat"))}`,
        {
          back: exportMenu,
          ok: async () => {
            if (host) {
              checkExport(type);
              let result;
              try {
                result = await host.media.export(output);
              } catch {
                throw Error("Could not save. Check Save files access in Cove.");
              }
              if (!result?.downloaded) {
                say("Save cancelled. Your reel is unchanged.");
                return;
              }
            } else previewDownload(output.name, output.dataUrl);
            closeSheet();
            say("Download started.");
          },
        },
      );
    } catch (e) {
      if (session === ticket) {
        await exportMenu();
        fail(e);
      }
    }
  }
}
