"use strict";
// Move within a single verified viewpoint. Cut between rooms so a camera
// never interpolates through a partition or through a piece of furniture.
function bayShotAt(views, route, t) {
  const shot = Math.min(views.length - 1, Math.floor(t * views.length));
  const u = range(t * views.length - shot, 0, 1);
  const k = (1 - Math.cos(Math.PI * u)) / 2;
  const v = bayCamera(views[shot]);
  if (v.orbit) {
    v.spin += (k - 0.5) * (views.length === 1 ? 1.65 : 0.86);
    v.distance = range(v.distance * (1.06 - 0.1 * k), 0.52, 1.85);
  } else {
    const shift = 18 * k;
    route.move(v.pos, Math.sin(v.yaw) * shift, -Math.cos(v.yaw) * shift);
    v.yaw +=
      (k - 0.5) * (shot % 2 ? -1 : 1) * (views.length === 1 ? 0.6 : 0.36);
    v.pitch = range(v.pitch + 0.052 * (k - 0.5), -1.38, 1.38);
    v.fov = range(v.fov + 2 - 4 * k, 42, 88);
  }
  return { v, fade: range(Math.min(u, 1 - u) / 0.075, 0, 1) };
}
function bayFilm(api) {
  const {
    layout,
    engine,
    modal,
    at,
    viewState,
    route,
    drawSoon,
    lightingPanel,
    endMove,
    message,
  } = api;
  const canvas = at("baySpace");
  const canRecord =
    typeof MediaRecorder !== "undefined" &&
    typeof canvas.captureStream === "function";
  const formats = [
    "video/mp4;codecs=avc1.42001E",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
  ];
  const format =
    canRecord && formats.find((s) => MediaRecorder.isTypeSupported(s));
  let path = "rooms",
    duration = 12,
    job = null,
    result = null;
  function routeFor(type) {
    const orbit = {
      ...bayCamera(viewState),
      orbit: true,
      tilt: layout.partitions?.length ? 1.04 : 0.73,
      distance: 0.96,
    };
    if (type === "orbit") return [orbit];
    if (type === "here") return [bayCamera(viewState)];
    if (type === "saved")
      return layout.views.filter(
        (v) => v.orbit || route.clear(v.pos.x, v.pos.z),
      );
    const rooms = bayRooms(layout).map(bayStanding);
    const win = route.windowView();
    if (win && rooms.length <= 2)
      rooms.push({ ...bayCamera(viewState), ...win });
    // Leave enough time to read a room, then pull back to the full plan.
    return [
      ...rooms.slice(0, Math.min(7, Math.floor(duration / 2) - 1)),
      orbit,
    ];
  }
  function panel(el) {
    const types = {
      rooms: "Room tour",
      here: "Current view",
      orbit: "Orbit",
      saved: "Saved views",
    };
    if (!routeFor("saved").length) {
      delete types.saved;
      if (path === "saved") path = "rooms";
    }
    el.innerHTML = `<label class="studioLabel" for="filmPath">${tr("Camera path")}</label>
      <select id="filmPath">${Object.entries(types)
        .map(
          ([k, label]) =>
            `<option value="${k}" ${path === k ? "selected" : ""}>${tr(label)}</option>`,
        )
        .join("")}</select>
      <div class="roomChips">${[6, 12, 18].map((d) => `<button data-duration="${d}" aria-pressed="${d === duration}">${d} s</button>`).join("")}</div>
      <small>${tr("Silent 720p film with the current lighting. Keep this view open until the film is ready.")}</small>
      ${format || can("media.export") ? `<button id="recordFilm">${tr(format ? "Record tour" : "Capture stills")}</button>` : `<small>${tr("Video recording is unavailable in this browser.")}</small>`}
      ${
        result
          ? `<hr><div id="filmStrip"></div><div id="filmSize"></div>
      ${result.blob && (!host || can("media.export")) ? `<button id="saveFilm">${tr("Save video")}</button>` : ""}
      ${can("media.export") ? `<button id="sequence">${tr("Save stills · ZIP")}</button><small>${tr("If your version of Cove cannot export video, save the stills instead.")}</small>` : ""}`
          : ""
      }`;
    at("filmPath").onchange = (e) => (path = e.target.value);
    for (const button of el.querySelectorAll("[data-duration]"))
      button.onclick = () => {
        duration = +button.dataset.duration;
        panel(el);
      };
    if (at("recordFilm")) at("recordFilm").onclick = guard(start);
    if (!result) return;
    for (const [i, file] of result.files.entries()) {
      if (i % 3 !== 1) continue;
      const image = new Image();
      image.alt = "";
      image.src = file.dataUrl;
      at("filmStrip").append(image);
    }
    const { blob, files } = result;
    const ext = blob?.type.split("/")[1];
    at("filmSize").textContent = blob
      ? ext.toUpperCase() +
        " · " +
        (blob.size / 1048576).toFixed(1) +
        " MB · " +
        result.seconds +
        " s"
      : tr("Stills only");
    if (at("saveFilm"))
      at("saveFilm").onclick = async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        const name = "Bay-tour." + ext;
        try {
          if (host) {
            const dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onerror = () => reject(reader.error);
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            });
            if (!modal.open || !b.isConnected) return;
            await host.media.export({ name, dataUrl });
          } else {
            const a = document.createElement("a");
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 30000);
          }
        } catch (error) {
          const reason = String(error?.message || error);
          message(
            /permission|unavailable|grant|allow |denied|access disabled|not authorized/i.test(
              reason,
            )
              ? guidance(error)
              : "Video export failed. Try saving the stills or update Cove.",
          );
        } finally {
          b.disabled = false;
        }
      };
    if (at("sequence"))
      at("sequence").onclick = async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        try {
          await host.media.export({ name: "Bay-frames.zip", files });
        } catch (error) {
          message(guidance(error));
        } finally {
          b.disabled = false;
        }
      };
  }
  function finish(active, save) {
    if (job !== active) return;
    job = null;
    cancelAnimationFrame(active.frame);
    if (active.recorder?.state === "recording") active.recorder.stop();
    active.stream?.getTracks().forEach((t) => t.stop());
    active.progress.remove();
    modal.classList.remove("recording");
    canvas.inert = false;
    if (!modal.open) return;
    if (save) {
      const blob = active.chunks.length
        ? new Blob(active.chunks, { type: format.split(";")[0] })
        : null;
      result = {
        files: active.files,
        blob: blob?.size <= 32 * 1048576 ? blob : null,
        seconds: active.seconds,
      };
      if (format && !result.blob)
        message("Video recording failed. Try a shorter film.");
    }
    lightingPanel(true, "film");
    drawSoon();
  }
  function start() {
    if (job) return;
    endMove();
    const views = routeFor(path);
    if (!views.length) return;
    const progress = document.createElement("div");
    progress.id = "recordingBar";
    progress.innerHTML = `<progress max="1" value="0"></progress><button>${tr("Cancel")}</button>`;
    progress.querySelector("button").onclick = cancel;
    const output = document.createElement("canvas");
    output.width = 1280;
    output.height = 720;
    const g = output.getContext("2d", { alpha: false });
    const active = (job = {
      seconds: duration,
      files: [],
      chunks: [],
      progress,
    });
    lightingPanel(false);
    canvas.inert = true;
    modal.classList.add("recording");
    modal.append(progress);
    progress.querySelector("button").focus({ preventScroll: true });
    function render(t) {
      const { v, fade } = bayShotAt(views, route, t);
      engine.frame(v, 1, { w: 1280, h: 720 });
      g.drawImage(canvas, 0, 0);
      if (active.files.length < 12 && t >= (active.files.length + 0.5) / 12) {
        active.files.push({
          name:
            "Bay-" + String(active.files.length + 1).padStart(2, "0") + ".jpg",
          dataUrl: output.toDataURL("image/jpeg", 0.91),
        });
      }
      if (fade < 1) {
        g.fillStyle = "rgba(13,18,18," + (1 - fade) + ")";
        g.fillRect(0, 0, 1280, 720);
      }
      progress.firstChild.value = t;
    }
    function failed() {
      if (job !== active) return;
      finish(active, false);
      message("Video recording failed. Try a shorter film.");
    }
    try {
      render(0);
      if (format) {
        active.stream = output.captureStream(30);
        const recorder = (active.recorder = new MediaRecorder(active.stream, {
          mimeType: format,
          videoBitsPerSecond: 5200000,
        }));
        recorder.ondataavailable = (e) => {
          if (e.data.size && job === active) active.chunks.push(e.data);
        };
        recorder.onerror = failed;
        recorder.onstop = () => finish(active, true);
        recorder.start();
      }
      const startTime = performance.now();
      function draw(now) {
        if (job !== active) return;
        try {
          const t = format
            ? range((now - startTime) / (duration * 1000), 0, 1)
            : (active.files.length + 0.5) / 12;
          render(t);
          if (format && t >= 1) active.recorder.stop();
          else if (!format && active.files.length === 12) finish(active, true);
          else active.frame = requestAnimationFrame(draw);
        } catch {
          failed();
        }
      }
      active.frame = requestAnimationFrame(draw);
    } catch {
      failed();
    }
  }
  function cancel() {
    if (job) finish(job, false);
  }
  return {
    panel,
    get active() {
      return !!job;
    },
    cancel,
    dispose() {
      cancel();
      result = null;
    },
  };
}
