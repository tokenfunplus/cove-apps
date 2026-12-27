"use strict";
function nextCue(p) {
  const tick = p.frames.reduce((n, f) => n + (f.h || 1), 0);
  let start = 0;
  for (const [i, beat] of p.beats.entries()) {
    const target = beat.seconds * p.fps;
    if (!beat.done && tick < start + target)
      return { beat, index: i, taken: Math.max(0, tick - start), target };
    start += target;
  }
  return { index: p.beats.length };
}
function cueButton() {
  const s = nextCue(reel());
  return btn(
    "cue",
    "Clapperboard",
    s.beat ? pad(s.index + 1) + " · " + s.taken + "/" + s.target : "Shot list",
    "flat compact shotKey",
    s.beat?.line || "Shot list",
  );
}
function shotGuide() {
  const p = reel(),
    s = nextCue(p);
  if (!p.beats.length) return storyboard();
  let t = 0;
  const slots = p.frames.map((f, i) => {
    const start = t;
    t += f.h || 1;
    return { start, end: t, i };
  });
  let cursor = 0;
  const bands = p.beats.map((b, i) => {
    const shots = b.seconds * p.fps,
      end = cursor + shots,
      taken = clamp(t - cursor, 0, shots),
      lo = cursor;
    const cells = slots.filter((x) => x.end > lo && x.start < end);
    cursor = end;
    return {
      cells,
      html: `<div class="band ${s.index === i ? "current" : ""}"><div class="row"><small>${pad(i + 1)} &nbsp; ${taken} / ${shots}</small><div class="push"></div>${btn("range:" + i, "Repeat", "Loop", "flat", "Loop this shot", !cells.length)}</div><div data-verbatim>${esc(b.line)}</div><div class="meter"><i style="width:${(taken / shots) * 100}%"></i></div></div>`,
    };
  });
  modal(
    "Shot guide",
    bands.map((row) => row.html).join("") +
      foot("Continue", "Camera", btn("edit", "Pencil", "Edit plan", "flat")),
    {
      edit: () => storyboard(),
      range: (i) => {
        const seq = bands[i].cells;
        closeSheet();
        mark = seq[0].i;
        choose(seq.at(-1).i);
        return play();
      },
      ok: () => {
        closeSheet();
        mark = null;
        choose(p.frames.length - 1);
        doAction("shoot");
        if (s.beat) say(s.beat.line);
      },
    },
  );
}
function studioMenu() {
  modal(
    "Studio",
    `<div class="studioGrid">${[
      ["learn", "Clapperboard", "My first film"],
      ["cast", "Shapes", "Puppet theatre"],
      ["guide", "Film", "Shot guide"],
      ["frames", "Frame", "Framing & cuts"],
      ["sound", "AudioLines", "Sound desk"],
      ["inspect", "ScanLine", "Check frames"],
      ["projects", "Archive", "Project vault"],
      ["language", "Languages", "Language"],
      ["keys", "CircleHelp", "Shortcuts"],
      ["projector", "MonitorPlay", "Screening room"],
    ]
      .map(([a, i, t]) => choice(a, i, t))
      .join("")}</div>`,
    {
      learn: () => lesson(),
      cast: puppets,
      guide: shotGuide,
      frames: framing,
      sound: soundDesk,
      inspect: inspectFrames,
      projects: vault,
      language: () => showLanguage(),
      keys: help,
      projector: () => {
        closeSheet();
        return doAction("focus");
      },
    },
  );
}
async function lesson(page = 0) {
  const steps = [
    "Choose the opening pose. The butterfly is just coming into view.",
    "Lift a paw. Add a little anticipation before the wave.",
    "Finish the wave. Play your twelve frames, then try changing the speed.",
  ];
  const p = blank("First wave");
  p.frames = Array.from({ length: (page + 1) * 4 }, (_, i) => ({ fox: i }));
  const ticket = modal(
    "My first film",
    label(pad(page + 1) + " / 03") +
      `<div class="stage"><canvas id="lesson" width="768" height="432"></canvas></div><p>${steps[page]}</p>` +
      foot(
        ["Add four frames", "Add four more", "Create & play"][page],
        "Play",
        page ? btn("back", "ChevronLeft", "Back", "flat") : "",
      ),
    {
      back: () => lesson(page - 1),
      ok: async () => {
        if (page < 2) return lesson(page + 1);
        if (await addReel(p)) return play();
      },
    },
  );
  const c = $("#lesson");
  async function show() {
    let frame = 0;
    while (ticket === session) {
      await paintFrame(c, p, frame++ % p.frames.length);
      await sleep(125);
    }
  }
  show().catch(fail);
}
async function inspectFrames() {
  const p = reel();
  if (p.frames.length < 2) return say("Add two or more frames to compare.");
  const ticket = modal(
    "Check frames",
    '<p id="scan">Checking the reel on this device…</p>',
    {},
    false,
    closeSheet,
  );
  const results = [],
    c = board(128, 72);
  let prior = null,
    prev;
  for (const [i, f] of p.frames.entries()) {
    if (ticket !== session) return;
    $("#scan").textContent = i + 1 + " / " + p.frames.length;
    try {
      const img = await loadFrame(f);
      drawFrame(c, { ...f, title: "" }, img);
      const a = lumaMap(c);
      if (prior) {
        const delta =
          a.gray.reduce((s, v, j) => s + Math.abs(v - prior.gray[j]), 0) /
          a.gray.length;
        const flags = [];
        if (delta < 0.95) flags.push("Still pair");
        if (Math.abs(a.avg - prior.avg) > 21) flags.push("Light jump");
        if (delta > 48) flags.push("Scene jump");
        else if (f.photo && prev.photo) {
          const shift = shiftEstimate(prior, a);
          if (shift && Math.hypot(shift.dx, shift.dy) >= 2)
            flags.push("Camera shift");
        }
        if ((f.h || 1) > Math.max(5, (prev.h || 1) * 4))
          flags.push("Long hold");
        if (flags.length) results.push({ i, label: flags.join(" · ") });
      }
      prior = a;
      prev = f;
    } catch {
      results.push({ i, label: "Photo unavailable" });
      prior = null;
    }
    if (i % 5 === 0) await sleep(5);
  }
  if (ticket !== session) return;
  modal(
    "Check frames",
    `<p>${results.length ? "Review these changes. Cuts and holds can be intentional." : "No obvious jumps or repeated pictures."}</p>` +
      results
        .map((r) =>
          choice("locate:" + r.i, "ScanLine", pad(r.i + 1) + "   " + r.label),
        )
        .join("") +
      foot("Done"),
    {
      locate: (i) => {
        closeSheet();
        mark = null;
        choose(i);
        doAction("edit");
      },
      ok: closeSheet,
    },
  );
}
function timingCompare(fps, proposed, back) {
  const p = clone(reel()),
    a = p.fps;
  let version = 1,
    turn = 0;
  const [lo, hi] = range(),
    partial = mark !== null && lo !== hi;
  if (partial) p.frames = p.frames.slice(lo, hi + 1);
  if (!p.frames.length) return say("Choose a reel with frames first.");
  const old = p.frames.map((f) => f.h || 1),
    values = old.map((h, i) =>
      proposed
        ? clamp(
            Math.round(
              h * (i === 0 || i === old.length - 1 ? 2 : i % 5 === 0 ? 1.4 : 1),
            ),
            1,
            96,
          )
        : h,
    );
  const ticket = modal(
    "Timing preview",
    `<div class="stage"><canvas id="compare"></canvas></div><div id="versions" class="tabs"></div><p>Preview the selection here. Speed applies to the whole reel. Only the selected holds change.</p>` +
      foot("Apply B", "Check", btn("back", "ChevronLeft", "Back", "flat")),
    {
      test: (i) => {
        version = i;
        preview();
      },
      back,
      ok: async () => {
        if (
          await transaction((r) => {
            r.fps = fps;
            values.forEach((h, i) => (r.frames[i + (partial ? lo : 0)].h = h));
          })
        )
          closeSheet();
      },
    },
  );
  const c = $("#compare");
  [c.width, c.height] = outputSize(p);
  c.style.aspectRatio = c.width + "/" + c.height;
  async function preview() {
    const currentTurn = ++turn;
    const sample = clone(p);
    sample.fps = version ? fps : a;
    if (version) sample.frames.forEach((f, i) => (f.h = values[i]));
    const seq = ticks(sample);
    $("#versions").innerHTML =
      btn("test:0", "", "A   " + a + " fps", version ? "" : "active") +
      btn("test:1", "", "B   " + fps + " fps", version ? "active" : "");
    let t = 0;
    while (ticket === session && currentTurn === turn) {
      await paintFrame(c, sample, seq[t++ % seq.length]);
      await sleep(1000 / sample.fps);
    }
  }
  preview().catch(fail);
}
