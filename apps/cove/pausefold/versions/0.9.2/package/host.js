(() => {
  "use strict";

  const sdk = globalThis.cove;
  const supports = method => Boolean(sdk?.supports?.(method));
  let record = null;

  async function init(onChange) {
    if (!sdk) return null;
    await sdk.ready;
    sdk.actions.register("timing.review", () => record
      ? { items: [record] }
      : { text: "Choose a recording in Pausefold to review its timing." });
    if (onChange) sdk.ui.onContextChange(onChange);
    return sdk.ui.getContext();
  }

  function canSaveWav() {
    return supports("audio.save") && typeof sdk.audio?.save === "function";
  }

  async function save(name, wav) {
    if (!canSaveWav())
      throw new Error("Open Pausefold on a Mac with WAV export support.");
    return sdk.audio.save({ name, bytes: await wav.arrayBuffer() });
  }

  async function denoise() {
    if (!supports("local.denoise"))
      throw new Error("Open Pausefold in Cove on a Mac to import a recording.");
    const result = await sdk.local.denoise();
    if (result === null) return null;
    const prefix = "data:audio/wav;base64,";
    if (!result?.dataUrl?.startsWith(prefix))
      throw new Error("Cove returned an unexpected audio format. Choose another recording.");
    const binary = atob(result.dataUrl.slice(prefix.length));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return { buffer: bytes.buffer, name: "Voice take", processed: true };
  }

  function seconds(frames, rate) {
    const ms = Math.ceil(frames * 1000 / rate);
    return (ms / 1000).toFixed(ms % 10 ? 3 : 2);
  }

  // Only lengths are included. Never attach the filename, voice, transcript or cut positions.
  function summary({ frames, sourceFrames=frames, rate, gaps, capMs, protectedSet = new Set(), targetSeconds }) {
    const edit = PauseAudio.plan(frames, rate, gaps, capMs, protectedSet);
    const pauseFrames = gaps.filter((_, i) => !protectedSet.has(i)).map(g => g.end - g.start);
    const original = seconds(sourceFrames, rate);
    const edited = seconds(edit.frames, rate);
    const limit = targetSeconds > 0 ? " Limit " + targetSeconds + " s." : "";
    const count = (sourceFrames>frames?"Speech trimmed · ":"") + edit.cuts.length + (edit.cuts.length === 1 ? " pause shortened" : " pauses shortened");
    const settings = { version: 1, frames, rate, capMs, targetSeconds, pauseFrames };
    return {
      label: "Voice edit",
      detail: original + " s → " + edited + " s\n" + count,
      content: "Edited " + original + " s to " + edited + " s. " + count + " with a " +
        capMs + " ms cap." + limit + "\n" + JSON.stringify(settings),
    };
  }

  function timing(snapshot) {
    const content = snapshot?.items?.[0]?.content;
    if (typeof content !== "string" || content.length > 16384) return null;
    try {
      const data = JSON.parse(content.slice(content.lastIndexOf("\n") + 1));
      const { version, rate, frames, pauseFrames, capMs, targetSeconds } = data;
      if (version !== 1 || !Number.isSafeInteger(rate) || rate < 1 || rate > 384000 ||
          !Number.isSafeInteger(frames) || frames < 1 || frames > rate * 3600 ||
          !Array.isArray(pauseFrames) || !Number.isInteger(capMs) || capMs < 0 || capMs > 3600000 ||
          (targetSeconds != null && (!Number.isFinite(targetSeconds) || targetSeconds < 0 || targetSeconds > 86400)))
        return null;
      // Reconstruct only the lengths needed for exact caps, including fractional sample rounding.
      let cursor = 0;
      const gaps = [];
      for (const length of pauseFrames) {
        if (!Number.isSafeInteger(length) || length < 1 || length > frames - cursor) return null;
        gaps.push({ start: cursor, end: cursor + length });
        cursor += length;
      }
      return { rate, frames, capMs, targetSeconds, gaps };
    } catch {
      return null;
    }
  }

  function handoff(context) {
    if (context?.surface !== "panel" || !context.handoff) return null;
    const { id, snapshot, text } = context.handoff;
    const data = timing(snapshot);
    if (!data || !Number.isSafeInteger(id)) return null;
    let capMs = data.capMs;
    if (text !== undefined) {
      try {
        const draft = JSON.parse(text);
        if (draft?.version !== 1 || !Number.isInteger(draft.capMs) ||
            draft.capMs < 200 || draft.capMs > 3600000) return null;
        capMs = draft.capMs;
      } catch {
        return null;
      }
    }
    return { id, capMs, targetSeconds: data.targetSeconds };
  }

  async function review() {
    if (!supports("ui.reviewContext")) throw new Error("Enable Chat sharing for Pausefold in Cove.");
    return sdk.ui.reviewContext();
  }

  const maxBytes = 32 * 1024 * 1024;
  const formats = ["video/mp4;codecs=avc1.42001f,mp4a.40.2", "video/webm;codecs=vp8,opus", "video/mp4"];
  const mimeType = () => formats.find(type => globalThis.MediaRecorder?.isTypeSupported?.(type));
  function canExportVideo() {
    return supports("media.export") && !sdk.ui.getContext().phone &&
      Boolean(globalThis.HTMLCanvasElement?.prototype.captureStream &&
        globalThis.AudioContext?.prototype.createMediaStreamDestination && mimeType());
  }

  // Export only app artwork and the envelope of the edited audio, never the UI or desktop.
  function videoFrame(art, channels) {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const g = canvas.getContext("2d", { alpha: false });
    // Probe the destination so both WebGL and 2D sources can be checked for
    // opaque-origin artwork before starting a multi-minute real-time render.
    if (art?.width && art.height) {
      try {
        g.drawImage(art, 0, 0, 1, 1);
        g.getImageData(0, 0, 1, 1);
      } catch {
        throw new Error("Could not capture the waveform. Reopen Pausefold and try again.");
      }
    }
    const peaks = new Float32Array(380);
    for (const channel of channels) {
      for (let i = 0, n = channel.length; i < n; i++) {
        const index = Math.floor(i * peaks.length / n);
        peaks[index] = Math.max(peaks[index], Math.abs(channel[i]));
      }
    }
    const maximum = Math.max(0.001, ...peaks);
    function draw(progress) {
      g.fillStyle = "#020912";
      g.fillRect(0, 0, canvas.width, canvas.height);
      if (art?.width && art.height) {
        const scale = Math.min(1280 / art.width, 575 / art.height);
        const w = art.width * scale, h = art.height * scale;
        g.drawImage(art, (1280 - w) / 2, (575 - h) / 2, w, h);
      }
      const x = 70 + progress * 1140;
      for (let i = 0; i < peaks.length; i++) {
        const h = Math.max(1, 42 * Math.sqrt(peaks[i] / maximum));
        g.fillStyle = 70 + i * 3 < x ? "#ffe0a0" : "#7aabc8";
        g.fillRect(70 + i * 3, 634 - h, 2, 2 * h);
      }
      g.fillStyle = "#ffffff";
      g.fillRect(x - 1, 582, 3, 104);
    }
    return { canvas, draw };
  }

  function dataURL(blob) {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function exportVideo({ channels, rate, canvas, onFrame, onStop, onProgress, signal }) {
    signal?.throwIfAborted();
    if (!canExportVideo()) throw new Error("Video export requires a compatible Mac browser and Save files access.");
    if (document.hidden) throw new Error("Keep Pausefold visible during export.");
    const mime = mimeType();
    const type = mime.split(";")[0];
    const name = "Pausefold." + type.split("/")[1];
    const video = videoFrame(canvas, channels);
    const audio = new AudioContext();
    const chunks = [];
    let stream, source, recorder, tick, cancel, visibility;
    try {
      await audio.resume();
      signal?.throwIfAborted();
      const buffer = audio.createBuffer(channels.length, channels[0].length, rate);
      channels.forEach((samples, i) => buffer.copyToChannel(samples, i));
      const sink = audio.createMediaStreamDestination();
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(sink);
      const manual=typeof globalThis.CanvasCaptureMediaStreamTrack?.prototype.requestFrame==="function";
      stream = video.canvas.captureStream(manual?0:20);
      const picture=stream.getVideoTracks()[0];
      function submit(progress){
        onFrame?.(progress);
        video.draw(progress);
        if(manual)picture.requestFrame();
      }
      stream.addTrack(sink.stream.getAudioTracks()[0]);
      recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: Math.max(400000, Math.min(3000000, Math.floor(maxBytes * 7 / buffer.duration) - 96000)),
        audioBitsPerSecond: 96000,
      });

      await new Promise((resolve, reject) => {
        let size = 0;
        let complete = false;
        cancel = () => reject(new DOMException("Video cancelled.", "AbortError"));
        visibility = () => {
          if (document.hidden) reject(new Error("Keep Pausefold visible during export. Please try again."));
        };
        signal?.addEventListener("abort", cancel, { once: true });
        document.addEventListener("visibilitychange", visibility);
        recorder.onerror = () => reject(new Error("Could not encode the video. Try a shorter recording."));
        recorder.ondataavailable = event => {
          size += event.data.size;
          if (size > maxBytes) reject(new Error("Video exceeds 32 MiB. Choose a shorter recording."));
          else if (event.data.size) chunks.push(event.data);
        };
        recorder.onstop = () => {
          if (complete && size) resolve();
          else reject(new Error("Video stopped before the recording ended. Try again."));
        };
        source.onended = () => {
          if (recorder.state !== "recording") return;
          complete = true;
          // Let the final encoded audio packet reach the stream before closing it.
          setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, 60);
        };
        submit(0);
        recorder.start(1000);
        if(manual)picture.requestFrame();
        const start = audio.currentTime;
        source.start(start);
        tick = setInterval(() => {
          try {
            const progress = Math.min(1, (audio.currentTime - start) / buffer.duration);
            submit(progress);
            onProgress?.(progress);
          } catch (error) {
            reject(error);
          }
        }, 50);
      });
    } finally {
      clearInterval(tick);
      if (cancel) signal?.removeEventListener("abort", cancel);
      if (visibility) document.removeEventListener("visibilitychange", visibility);
      if (recorder?.state === "recording") recorder.stop();
      source?.disconnect();
      for (const track of stream?.getTracks() ?? []) track.stop();
      onStop?.();
      await audio.close();
    }
    signal?.throwIfAborted();
    const dataUrl = await dataURL(new Blob(chunks, { type }));
    signal?.throwIfAborted();
    onProgress?.(1);
    return sdk.media.export({ name, dataUrl });
  }

  globalThis.PauseHost = Object.freeze({
    hosted: Boolean(sdk), init, supports, canSaveWav, save, denoise, canExportVideo, exportVideo, review,
    setSummary(value) { record = value; }, summary, timing, handoff, seconds,
  });
})();
