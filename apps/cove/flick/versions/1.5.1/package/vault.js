"use strict";
// Each art strip is requested only when its first full-sized exposure is needed.
const artLoads = new Map(),
  proofCache = new Map();
function artScript(name) {
  if (!artLoads.has(name))
    artLoads.set(
      name,
      new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.onload = () => {
          script.remove();
          resolve();
        };
        script.onerror = () => {
          artLoads.delete(name);
          script.remove();
          reject(Error("Reopen Flick to reload the stage."));
        };
        script.src = name + ".js";
        document.head.append(script);
      }),
    );
  return artLoads.get(name);
}
async function foxPhoto(i) {
  if (!embeddedFox[i]) await artScript("strip-" + (i - (i % 4)));
  return embeddedFox[i];
}
async function proof(f) {
  if (f.photo) {
    const key = "still:" + f.photo;
    if (!proofCache.has(key)) {
      const image = await loadFrame(f),
        r = Math.min(1, 316 / Math.max(image.width, image.height)),
        little = board(
          Math.max(1, Math.round(image.width * r)),
          Math.max(1, Math.round(image.height * r)),
        );
      little
        .getContext("2d")
        .drawImage(image, 0, 0, little.width, little.height);
      proofCache.set(key, little);
      if (proofCache.size > 212)
        proofCache.delete(proofCache.keys().next().value);
    }
    return proofCache.get(key);
  }
  if (f.fox === undefined) return loadFrame(f);
  if (!proofCache.has(f.fox)) proofCache.set(f.fox, decode(proofs[f.fox]));
  return proofCache.get(f.fox);
}
// Before a commit, preserve the prior cut. Rotating slots bound local storage.
const sessionCuts = new Map(),
  waitingPhotos = new Set();
async function checkpoint(p) {
  const stamp = Date.now(),
    slot = revision % 10,
    data = JSON.stringify(p);
  if (host)
    await host.sql.execute(
      "INSERT INTO cuts(slot,stamp,data) VALUES(?,?,?) ON CONFLICT(slot) DO UPDATE SET stamp=excluded.stamp,data=excluded.data",
      [slot, stamp, data],
    );
  else {
    sessionCuts.delete(slot);
    sessionCuts.set(slot, { stamp, data });
  }
}
async function getCuts() {
  if (!host)
    return Array.from(sessionCuts.values())
      .reverse()
      .map((r) => ({ ...r, p: JSON.parse(r.data) }));
  const rows = await host.sql.query(
    "SELECT slot,stamp FROM cuts ORDER BY stamp DESC",
    [],
  );
  const out = [];
  for (const row of rows) {
    const [entry] = await host.sql.query(
      "SELECT data FROM cuts WHERE slot=? AND stamp=?",
      [row.slot, row.stamp],
    );
    if (entry?.data) out.push({ ...row, p: JSON.parse(entry.data) });
  }
  return out;
}
async function protectedSoundIds() {
  const cuts = await getCuts(),
    list = cuts.map((v) => v.p);
  for (const h of histories.values())
    list.push(...[...h.redo, ...h.undo].map((v) => v[0]));
  return new Set(
    list.flatMap((p) => (p.tracks || []).map((t) => t.asset).filter(Boolean)),
  );
}
// A completed upload can outlive a failed SQL commit. Never remove shared
// photo bytes on rollback, even when a second view was editing the same file.
async function trackPhoto(k) {
  waitingPhotos.add(k);
  if (host)
    await host.sql.execute(
      "INSERT INTO pickups(photo,stamp) VALUES(?,?) ON CONFLICT(photo) DO UPDATE SET stamp=excluded.stamp",
      [k, Date.now()],
    );
}
async function settlePhotos() {
  const refs = photoSet(shelf);
  for (const key of waitingPhotos)
    if (refs.has(key)) {
      if (host) {
        await host.sql.execute(
          context().phone
            ? "UPDATE pickups SET stamp=0 WHERE photo=?"
            : "DELETE FROM pickups WHERE photo=?",
          [key],
        );
      }
      waitingPhotos.delete(key);
    }
}
async function vault() {
  const cuts = await getCuts(),
    refs = photoSet(shelf);
  const rows = host
    ? await host.sql.query(
        "SELECT photo FROM pickups WHERE stamp>0 ORDER BY stamp DESC,rowid DESC LIMIT 512",
        [],
      )
    : Array.from(waitingPhotos, (photo) => ({ photo }));
  const available = rows
    .map((r) => r.photo)
    .filter((k) => !refs.has(k) && !shelf.bin.includes(k))
    .reverse();
  const spare = available.slice(-MAX);
  const archive = (p) =>
    addReel({
      ...clone(p),
      id: uid(),
      name: p.name.slice(0, 29) + " · Restored",
    });
  modal(
    "Project vault",
    `<div class="vaultKeys">${btn("backup", "Download", "Back up reel", "hot")}${btn("load", "FolderOpen", "Restore project", "press")}</div>
 <p>Backups include editable frames, photos and sounds. Restore by dropping all project JSON files together, or open them one at a time. Restoring creates a new reel.</p>
 ${spare.length ? choice("recover", "ImagePlus", "Recover unsaved photos · " + spare.length) : ""}
 ${label("Recent cuts")}<p>Ten automatic snapshots on this device. Open a copy to keep editing.</p>${cuts.map(({ p, stamp }, i) => choice("cut:" + i, "Film", p.name + " · " + p.frames.length + " · " + new Date(stamp).toLocaleString())).join("")}`,
    {
      backup: saveProject,
      load: openProject,
      recover: () => {
        for (const key of spare) waitingPhotos.add(key);
        return archive({
          ...blank("Recovered photos"),
          frames: spare.map((photo) => ({ photo })),
        });
      },
      cut: (i) => archive(cuts[i].p),
    },
  );
}
// Host-authorized JSON downloads allow one MiB each. Keep metadata outside
// the 1,000,000-character payload and use the same limits in both directions.
const projectBlock = 750000,
  projectParts = 200,
  projectLimit = projectBlock * projectParts;
const largeProject = () =>
  Error(
    "This reel is too large for one project. Duplicate it and back up shorter sections.",
  );
async function saveProject() {
  const p = clone(reel()),
    pictures = [];
  const sel = modal(
    "Preparing backup",
    "<p>Collecting photographs and sound clips…</p>",
    {},
  );
  const map = new Map();
  let size = 0;
  try {
    for (const f of p.frames)
      if (f.photo) {
        if (!map.has(f.photo)) {
          const url = await source(f);
          if (sel !== session) return;
          if (!url) throw Error("A photo is missing.");
          size += url.length;
          if (size > projectLimit) throw largeProject();
          map.set(f.photo, pictures.length);
          pictures.push(url);
        }
        f.photo = map.get(f.photo);
      }
    const sounds = await foleyDump(p);
    if (sel !== session) return;
    const bytes = new TextEncoder().encode(
      JSON.stringify({ p, pictures, sounds }),
    );
    if (bytes.length > projectLimit) throw largeProject();
    // Encode only the part the user chooses, not a second copy of the entire reel.
    const key = uid(),
      length = Math.ceil(bytes.length / projectBlock),
      initiated = new Set();
    function show() {
      modal(
        "Save project",
        `<p><span data-verbatim>${esc(p.name)}</span> · ${length} file(s). Save every part together. Each check mark means the download was requested.</p>${Array.from({ length }, (_, i) => choice("part:" + i, initiated.has(i) ? "Check" : "Download", "Flick · " + pad(i + 1) + " / " + length)).join("")}`,
        {
          part: async (i) => {
            const ticket = session;
            const part = bytes.subarray(
              i * projectBlock,
              (i + 1) * projectBlock,
            );
            let block = "";
            for (let a = 0; a < part.length; a += 16384)
              block += String.fromCharCode(...part.subarray(a, a + 16384));
            const name =
                "Flick-" + key.slice(0, 8) + "-" + pad(i + 1) + ".json",
              text = JSON.stringify({
                format: "flick/1",
                key,
                part: i,
                length,
                chunk: btoa(block),
              });
            if (host) {
              if (!(await host.files.save({ name, text }))?.downloaded) return;
            } else
              previewDownload(
                name,
                "data:application/json;charset=utf-8," +
                  encodeURIComponent(text),
              );
            initiated.add(i);
            if (ticket === session) show();
          },
        },
      );
    }
    show();
  } catch (e) {
    if (session === sel) closeSheet();
    throw e;
  }
}
let restore = null;
async function openProject() {
  if (host && can("files.open")) {
    const input = await host.files.open();
    if (input) await receiveProject([input.text]);
    return;
  }
  if (!host && window.showOpenFilePicker) {
    const files = await window.showOpenFilePicker({ multiple: true });
    return readProjects(await Promise.all(files.map((h) => h.getFile())));
  }
  say("Drop the project files on Flick.");
}
async function readProjects(files) {
  if (
    !files.length ||
    files.length > projectParts ||
    files.some((f) => f.size > 1048576)
  )
    throw Error("Choose only Flick project parts.");
  return receiveProject(await Promise.all(files.map((f) => f.text())));
}

function invalidProject() {
  throw Error("Invalid Flick project. Check the backup and try again.");
}
function knownFields(obj, fields) {
  if (
    !obj ||
    typeof obj !== "object" ||
    Array.isArray(obj) ||
    Object.keys(obj).some((k) => !fields.includes(k))
  )
    invalidProject();
}
function verifyReel(p, pictures) {
  knownFields(p, [
    "id",
    "name",
    "cursor",
    "idea",
    "fps",
    "frames",
    "mode",
    "beats",
    "format",
    "tracks",
  ]);
  if (
    typeof p.name !== "string" ||
    p.name.length > 160 ||
    typeof p.idea !== "string" ||
    p.idea.length > 2160 ||
    !Array.isArray(p.frames) ||
    p.frames.length > MAX ||
    !Number.isInteger(p.fps) ||
    p.fps < 2 ||
    p.fps > 24 ||
    !["once", "loop", "bounce"].includes(p.mode) ||
    !Array.isArray(p.beats) ||
    p.beats.length > 12 ||
    !Array.isArray(pictures) ||
    pictures.length > MAX
  )
    invalidProject();
  if (
    p.format !== undefined &&
    !["wide", "square", "tall", "classic"].includes(p.format)
  )
    invalidProject();
  if (p.tracks !== undefined) {
    if (!Array.isArray(p.tracks)) invalidProject();
    validateTracks(p);
    for (const t of p.tracks)
      knownFields(t, [
        "name",
        "asset",
        "cue",
        "start",
        "in",
        "out",
        "gain",
        "muted",
        "repeat",
      ]);
  }
  for (const beat of p.beats) {
    knownFields(beat, ["line", "seconds", "done"]);
    if (
      typeof beat.line !== "string" ||
      beat.line.length > 640 ||
      !Number.isInteger(beat.seconds) ||
      beat.seconds < 1 ||
      beat.seconds > 30 ||
      (beat.done !== undefined && typeof beat.done !== "boolean")
    )
      invalidProject();
  }
  const refs = new Set(),
    flags = ["top", "light", "outline", "typewriter"];
  const base = [
    "title",
    "font",
    "tx",
    "ty",
    "h",
    "transition",
    "x",
    "y",
    "r",
    "s",
    ...flags,
  ];
  for (const f of p.frames) {
    const keys = ["photo", "actor", "puppet", "fox"].filter((k) =>
      Object.hasOwn(f || {}, k),
    );
    if (keys.length !== 1) invalidProject();
    const kind = keys[0];
    if (kind === "actor") {
      if (!castNames.includes(f.actor)) invalidProject();
      const rig = Object.keys(freshFelt(f.actor));
      knownFields(f, [...base, ...rig]);
      for (const k of rig)
        if (k !== "actor" && !Number.isFinite(f[k])) invalidProject();
      if (
        ![0, 1, 2, 3].includes(f.face) ||
        ![0, 1, 2, 3].includes(f.lightSet) ||
        ![0, 1, 2, 3, 4].includes(f.weather)
      )
        invalidProject();
      for (const k of ["power", "warmth", "soft", "depth", "tilt", "grain"])
        if (f[k] < 0 || f[k] > 100) invalidProject();
    } else if (kind === "puppet") {
      knownFields(f, [...base, "puppet", "pose"]);
      if (
        ![1, 2].includes(f.puppet) ||
        ![0, 1, 2].includes(f.pose) ||
        !Number.isFinite(f.x) ||
        !Number.isFinite(f.y)
      )
        invalidProject();
    } else {
      knownFields(f, [...base, kind]);
      if (
        !Number.isInteger(f[kind]) ||
        f[kind] < 0 ||
        f[kind] >= (kind === "fox" ? 40 : pictures.length)
      )
        invalidProject();
      if (kind === "photo") refs.add(f.photo);
    }
    if (f.h !== undefined && (!Number.isInteger(f.h) || f.h < 1 || f.h > 96))
      invalidProject();
    if (
      f.title !== undefined &&
      (typeof f.title !== "string" || f.title.length > 360)
    )
      invalidProject();
    if (f.font !== undefined && !["Sans", "Serif", "Mono"].includes(f.font))
      invalidProject();
    if (
      f.transition !== undefined &&
      !["", "fade", "wipe"].includes(f.transition)
    )
      invalidProject();
    for (const k of flags)
      if (f[k] !== undefined && typeof f[k] !== "boolean") invalidProject();
    if (f.s !== undefined && (f.s <= 0 || f.s > 8)) invalidProject();
    for (const [k, v] of Object.entries(f)) {
      if (["title", "actor", "font", "transition", ...flags].includes(k))
        continue;
      if (!Number.isFinite(v) || Math.abs(v) > 1000000) invalidProject();
    }
  }
  if (refs.size !== pictures.length) invalidProject();
  for (const uri of pictures)
    if (
      typeof uri !== "string" ||
      uri.length > 33554500 ||
      !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(uri)
    )
      invalidProject();
  check({ reels: [p], bin: [] });
}
function validateClips(p, sounds) {
  const ids = foleyIds(p);
  knownFields(sounds, [...ids]);
  let total = 0;
  for (const id of ids) {
    const raw = sounds[id];
    if (typeof raw !== "string" || !raw.length || raw.length > 1920000)
      invalidProject();
    total += raw.length;
    const duration = unpackSound(raw).length / FOLEY_RATE;
    if (p.tracks.some((t) => t.asset === id && t.out > duration + 0.001))
      invalidProject();
  }
  return total;
}
function collectParts(texts) {
  if (!texts.length || texts.length > projectParts) invalidProject();
  // A rejected selection must not evict previously accepted parts.
  let staged = restore && { key: restore.key, items: restore.items.slice() };
  for (const input of texts) {
    if (typeof input !== "string" || input.length > 1048576) invalidProject();
    const part = JSON.parse(input.replace(/^\uFEFF/, ""));
    if (
      part?.format !== "flick/1" ||
      typeof part.key !== "string" ||
      !part.key.length ||
      part.key.length > 128 ||
      !Number.isInteger(part.length) ||
      part.length < 1 ||
      part.length > projectParts ||
      !Number.isInteger(part.part) ||
      part.part < 0 ||
      part.part >= part.length ||
      typeof part.chunk !== "string" ||
      !part.chunk ||
      part.chunk.length > 1000000
    )
      throw Error("Invalid project part.");
    if (!staged)
      staged = { key: part.key, items: Array(part.length).fill(null) };
    if (part.key !== staged.key || part.length !== staged.items.length)
      throw Error("These parts belong to different projects.");
    const existing = staged.items[part.part];
    if (existing !== null && existing !== part.chunk)
      throw Error("Conflicting copies of the same project part.");
    staged.items[part.part] = part.chunk;
  }
  return staged;
}
async function receiveProject(texts) {
  restore = collectParts(texts);
  if (restore.items.includes(null))
    return modal(
      "Restore project",
      label("Missing parts") +
        "<p>" +
        restore.items
          .map((item, i) => (item ? "" : pad(i + 1)))
          .filter(Boolean)
          .join(" · ") +
        "</p>" +
        foot("Open next part"),
      { ok: openProject, load: openProject },
      false,
      () => {
        restore = null;
        closeSheet();
      },
    );
  const decoder = new TextDecoder("utf-8", { fatal: true }),
    items = restore.items;
  restore = null;
  const parts = items.map((str, i) => {
    const binary = atob(str);
    const bytes = new Uint8Array(binary.length);
    for (let n = 0; n < binary.length; n++) bytes[n] = binary.charCodeAt(n);
    return decoder.decode(bytes, { stream: i < items.length - 1 });
  });
  const { p, pictures, sounds = {} } = JSON.parse(parts.join(""));
  verifyReel(p, pictures);
  const clipBytes = validateClips(p, sounds);
  modal(
    "Restore project",
    `<p><span data-verbatim>${esc(p.name)}</span> · ${p.frames.length} frames · ${pictures.length} photos</p><p>${host ? "Save a separate editable copy on your Mac, including this project's pictures and sounds?" : "Open a separate editable copy for this session?"}</p>${foot("Restore copy")}`,
    {
      ok: async () => {
        requireWrite();
        const restored = clone(p),
          ids = new Map();
        restored.id = uid();
        restored.cursor = 0;
        // Preflight copy limits before the first transfer. Mac photo IDs are 64 hex characters.
        const capacity = clone(restored);
        for (const f of capacity.frames)
          if (f.photo !== undefined) f.photo = "p".repeat(64);
        check({
          ...shelf,
          reels: [capacity, ...shelf.reels],
          last: capacity.id,
        });
        if (clipBytes && (await foleyUsage()) + clipBytes > FOLEY_LIMIT)
          throw Error(
            "Sound storage full. Clear unused sounds or import a shorter clip.",
          );
        for (const uri of pictures) {
          const image = await decode(uri);
          if (image.width * image.height > 50000000) invalidProject();
        }
        for (const f of restored.frames)
          if (f.photo != null) {
            if (!ids.has(f.photo))
              ids.set(f.photo, await keep(pictures[f.photo]));
            f.photo = ids.get(f.photo);
          }
        await foleyRestore(restored, sounds);
        try {
          await addReel(restored);
        } catch (error) {
          // No SQL write was attempted for an edit rejected before transaction start.
          if (!pending && !shelf.reels.some((r) => r.id === restored.id)) {
            for (const key of foleyIds(restored))
              await forgetSound(key).catch(() => {});
          }
          throw error;
        }
      },
    },
  );
}
