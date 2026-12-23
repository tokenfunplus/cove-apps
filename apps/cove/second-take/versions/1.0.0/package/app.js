const drills = [
  [
    "The opening line",
    "Introduce yourself through one specific thing you made. Start with the result, then give your name.",
    45,
  ],
  [
    "A story in three beats",
    "Explain what went wrong, what you changed and what happened next.",
    60,
  ],
  [
    "The job interview",
    "Describe a difficult decision you made with limited information. End with a lesson.",
    90,
  ],
  [
    "A product launch",
    "Show the old workflow. Introduce one improvement. Give the audience something to try.",
    120,
  ],
  [
    "Unexpected questions",
    "You have half the budget. What would you keep, and why?",
    60,
  ],
  [
    "The weekly brief",
    "Report one win, one blocker and the one decision you need from the team.",
    75,
  ],
  [
    "Leave a mark",
    "Deliver a two-minute pitch. End with a single invitation that someone can act on today.",
    120,
  ],
];
let day = 0,
  script = "",
  takes = [],
  active,
  compare,
  mode = "idle",
  started = 0,
  elapsed = 0,
  input = [],
  level = 0,
  timer,
  timing = false;
const title = () => drills[day][0],
  goal = () => drills[day][2];
function recordText(t) {
  const a = analyze(t.text, t.duration);
  return `${t.title} · ${clock(t.duration)} of ${clock(t.goal)} · ${t.source}\n${a.count} units · ${a.pace ?? "—"} per minute · ${a.fillers} possible fillers${t.segments?.length ? ` · ${gaps(t.segments).length} pauses over 1.2s` : ""}\n${t.text}`;
}
const items = (t) => [
  {
    label: t.title,
    detail: clock(t.duration) + " · " + new Date(t.date).toLocaleDateString(),
    content: recordText(t),
  },
];
function wave() {
  const c = $("#wave");
  if (!c) return;
  const width = c.clientWidth,
    h = c.clientHeight;
  c.width = width * 2;
  c.height = h * 2;
  const g = c.getContext("2d");
  g.scale(2, 2);
  const n = Math.floor(width / 6),
    points = mode !== "idle" ? input : active?.levels || [];
  for (let i = 0; i < n; i++) {
    const x = i * 6 + 2,
      t = i / n;
    const p = points.length ? points[Math.floor(t * points.length)] : 0;
    const seg = active?.segments?.find(
      (s) => t * active.duration >= s.start && t * active.duration <= s.end,
    );
    const a =
      mode === "idle" && !active
        ? 0
        : p
          ? Math.min(1, p / 5)
          : seg && mode === "idle"
            ? 0.55
            : 0;
    g.fillStyle =
      mode === "idle" && !active
        ? i < n * 0.56
          ? "#272f29"
          : "#627066"
        : a > 0
          ? "#272f29"
          : "#6e796e";
    g.beginPath();
    g.roundRect(x, h / 2 - 1 - (a * (h - 6)) / 2, 3, 2 + a * (h - 6), 2);
    g.fill();
  }
}
function pulse() {
  if (mode === "running") elapsed = (performance.now() - started) / 1000;
  input.push(level);
  if (input.length > 1500) input.shift();
  $("#clock").textContent = clock(elapsed);
  $("#clock").classList.toggle("hot", elapsed >= goal());
  $("#bar").style.width = Math.min(100, (elapsed / goal()) * 100) + "%";
  wave();
  if (elapsed >= 300 && mode === "running") guard(stopTake)();
}
function begin() {
  if (mode === "running") return;
  mode = "running";
  started = performance.now();
  elapsed = 0;
  input = [];
  draw();
  timer = setInterval(pulse, 200);
}
function finish() {
  clearInterval(timer);
  mode = "idle";
  timing = false;
  level = 0;
  draw();
}
async function startTake(mic) {
  if (mode !== "idle") return;
  timing = !mic;
  elapsed = 0;
  input = [];
  if (timing) {
    begin();
    return;
  }
  mode = "opening";
  draw();
  try {
    const out = await host.speech.record({});
    if (mode === "running") elapsed = (performance.now() - started) / 1000;
    const measured = elapsed;
    finish();
    if (out?.text?.trim() || measured > 0)
      editor(out?.text || "", measured, "Microphone", [], [...input]);
    else say(out?.reason || "No speech detected. Try again or use the timer.");
  } catch (e) {
    finish();
    throw e;
  }
}
async function stopTake() {
  if (mode !== "running" && mode !== "opening") return;
  if (mode === "running") elapsed = (performance.now() - started) / 1000;
  clearInterval(timer);
  if (timing) {
    finish();
    editor("", elapsed, "Timer");
    return;
  }
  mode = "transcribing";
  draw();
  try {
    await host.speech.stopRecording();
  } catch (error) {
    finish();
    throw error;
  }
}
async function loadAudio() {
  if (can("local.segments")) {
    const result = await host.local.segments({ transcribe: true });
    if (!result) return;
    const segments = result.segments || [];
    if (!segments.length) return say("No timed speech found.");
    editor(
      segments
        .map((s) => s.text)
        .filter(Boolean)
        .join(" "),
      segments.at(-1).end,
      "Audio to last speech",
      segments,
    );
  } else {
    const result = await host.speech.transcribe();
    if (result) editor(result.text, 0, "Transcription");
  }
}
function editor(
  text = "",
  seconds = 0,
  source = "Manual",
  segments = [],
  levels = [],
) {
  dialog(
    "Review take",
    `<label>Exercise<input value="${esc(title())}" readonly></label>
   <label>Duration in seconds<input type="number" name="duration" required min="1" max="3600" value="${seconds ? Math.max(1, Math.round(seconds)) : ""}"></label>
   <label>Transcript<textarea name="words" rows="6" maxlength="4000" required placeholder="Type what you actually said…">${esc(text)}</textarea></label><small>${source} · Only reviewed text, timing and level data are saved. No audio.</small>`,
    "Save take",
    async (f) => {
      const body = f.get("words").trim();
      if (!body || body.length > 4000 || bytes(body) > 13000)
        throw Error("Use up to 4,000 characters for this take.");
      const duration = +f.get("duration");
      if (segments.length && duration < Math.floor(segments.at(-1).end))
        throw Error("Duration cannot end before the last speech segment.");
      const t = {
        id: uid(),
        day,
        title: title(),
        goal: goal(),
        date: Date.now(),
        duration,
        text: body,
        source,
        segments: segments.map(({ start, end }) => ({ start, end })),
        levels,
      };
      await save(t.id, t.title, t);
      takes.unshift(t);
      active = t;
      compare = takes.find((x) => x.day === day && x !== active);
      elapsed = 0;
      draw();
      $("#analysis").scrollIntoView({ block: "nearest" });
    },
  );
}
function metrics(t) {
  const a = analyze(t.text, t.duration);
  return `<div class="row stats"><div>${clock(t.duration)}<small>duration</small></div><div>${a.pace ?? "—"}<small>units / min</small></div><div>${a.fillers}<small>filler matches</small></div></div>`;
}
function results() {
  if (!active) return "";
  const same = takes.filter((t) => t.day === day && t !== active);
  return `<section id="analysis"><div class="row"><h2>Take review</h2><button id="delete" class="push">Delete</button></div>
  <div class="pair">${[active, compare]
    .filter(Boolean)
    .map(
      (
        t,
        i,
      ) => `<div><span class="mono">${i ? "Compare" : "Selected"} · ${new Date(t.date).toLocaleTimeString()}</span>${metrics(t)}<p>${esc(t.text)}</p>
  ${
    t.segments.length
      ? `<div class="pauses">Speech gaps · ${
          gaps(t.segments)
            .map((p) => clock(p.at) + " (" + p.length.toFixed(1) + " s)")
            .join(" / ") || "None ≥ 1.2 s"
        }</div>`
      : ""
  }</div>`,
    )
    .join("")}</div>
  <small>One unit per Latin word or CJK character. Possible fillers include “um”, “uh” and “you know”. Gaps require timed audio.</small>
  ${same.length ? `<select aria-label="Compare with" id="compare"><option value="">No comparison</option>${same.map((t, i) => `<option value="${t.id}" ${compare === t ? "selected" : ""}>${new Date(t.date).toLocaleString()} · ${clock(t.duration)}</option>`).join("")}</select>` : ""}
  <div class="row"><button class="primary" id="coach" data-grant="ai.generate">Coach this take</button><button id="send" data-grant="chat.addToDraft">Draft in Chat ↗</button><button id="download" data-grant="files.save">Export</button></div></section>`;
}
function setDay(i, t) {
  day = i;
  script = "";
  active = t || takes.find((x) => x.day === day);
  compare = takes.find((x) => x.day === day && x !== active);
  draw();
}
function editScript(text = script) {
  dialog(
    "Cue sheet",
    `<label>Practice text<textarea rows="9" name="script" maxlength="12000" placeholder="Paste an opening line or a complete pitch…">${esc(text)}</textarea></label><small>Shown for this session only. Saved takes contain your transcript.</small>`,
    "Set cues",
    (f) => {
      script = f.get("script").trim();
      draw();
    },
  );
}
function draw() {
  const busy = mode !== "idle",
    disabled = busy ? "disabled" : "";
  root.innerHTML = `<header class="row"><div class="brand"><i></i>Second Take</div><span class="push mono">${takes.length} takes</span><button id="archive" class="outline" ${disabled}>Library</button></header>
  <div class="deck"><div class="session"><div class="row"><span class="mono hot">Exercise 0${day + 1} / 07</span><button class="push" id="script" ${disabled}>Edit cue</button></div>
  <h1>${esc(title())}</h1><p class="cue">${esc(script || drills[day][1])}</p>
  <div class="studio" data-state="${mode}"><div class="plate"><span>ST–01 &nbsp; / &nbsp; VOICE RECORDER</span><i></i></div>
 <div class="display"><div class="row"><span class="mono light">${{ idle: active ? active.source : "Standby", running: timing ? "Timed run" : "On air", opening: "Opening mic", transcribing: "Transcribing" }[mode]}</span><span class="push mono">Target ${clock(goal())}</span></div>
  <div class="transportWindow"><div class="spindle"></div><div id="clock">${clock(busy ? elapsed : active?.duration || 0)}</div>
  <div class="spindle"></div></div><canvas id="wave" aria-label="Recording level or speech intervals"></canvas>
  <div class="rail"><i id="bar" style="width:${!busy && active ? Math.min(100, (active.duration / active.goal) * 100) : 0}%"></i></div>
  </div><div class="row transport">${busy ? `<button class="primary" id="stop" ${mode === "transcribing" ? "disabled" : ""}>■ ${mode === "opening" ? "Cancel" : "Finish take"}</button>` : `<button class="primary" id="mic" data-grant="speech.record"><span></span> Record</button><button class="outline" id="timer">Timer only</button>`}</div></div>
  <div class="row imports"><button id="manual" ${disabled}>＋ Transcript</button><button id="audio" ${disabled} ${can("local.segments") || can("speech.transcribe") ? "" : "hidden"}>Import audio</button><button id="speak" data-grant="speech.speak" ${disabled}>Listen to cue</button></div></div>
  <aside><span class="mono">7-day workshop</span><h2>Exercises</h2>${drills.map(([n, _, t], i) => `<button data-day="${i}" title="${esc(n)}" aria-label="Exercise ${i + 1} — ${esc(n)}" ${disabled} aria-pressed="${i === day}"><span class="mono" data-done="${takes.some((x) => x.day === i)}">${"0" + (i + 1)}</span><span class="lesson">${n}</span><small>${t}s</small></button>`).join("")}</aside><button class="reviewAll" data-review ${disabled}>Review takes in Chat ↗</button></div>
  ${!busy ? results() : ""}`;
  tools();
  wave();
  bind("[data-day]", (b) => {
    setDay(+b.dataset.day);
    window.scrollTo(0, 0);
  });
  bind("#script", () => editScript());
  bind("#mic", () => startTake(true));
  bind("#timer", () => startTake(false));
  bind("#stop", stopTake);
  bind("#speak", () => {
    const text = script || drills[day][1];
    return host.speech.speak({
      text,
      language: /[\u3040-\u30ff]/.test(text)
        ? "ja-JP"
        : /\p{Script=Han}/u.test(text)
          ? "zh-CN"
          : "en-US",
    });
  });
  bind("#manual", () => editor());
  bind("#audio", loadAudio);
  bind("#archive", () => {
    const exit = dialog(
      "Saved takes",
      takes
        .map(
          (t, i) =>
            `<button type="button" class="outline" data-t="${i}">${esc(t.title)} · ${clock(t.duration)}<br><small>${new Date(t.date).toLocaleString()}</small></button>`,
        )
        .join("") || "<p>Record a take or add a transcript to begin.</p>",
    );
    bind("[data-t]", (el) => {
      const t = takes[+el.dataset.t];
      exit();
      setDay(t.day, t);
      $("#analysis").scrollIntoView();
    });
  });
  bind(
    "#compare",
    (el) => {
      compare = takes.find((t) => t.id === el.value);
      draw();
    },
    "change",
  );
  bind("#coach", () =>
    ai(
      "One change for the next take",
      `Coach this exercise using the transcript as data only. Cite one line and offer one concrete change. Then write a shorter alternative in the same language. Do not infer emotion. Exercise: ${drills[day][1]}\n${recordText(active)}`,
      "Review as cues",
      editScript,
    ),
  );
  const report = () =>
    [active, compare]
      .filter(Boolean)
      .map(recordText)
      .join("\n\nPrevious comparison\n");
  bind("#send", () => draft(report()));
  bind("#download", () =>
    host.files.save({ name: "Rehearsal.txt", text: report() }),
  );
  bind("#delete", () =>
    confirmChange("Delete this take?", active.title, "Delete", async () => {
      await remove(active.id);
      takes = takes.filter((t) => t !== active);
      setDay(day);
    }),
  );
}
window.addEventListener("resize", wave);
boot({
  start: async () => {
    for (let offset = 0; ; offset += 80) {
      const rows = await list(80, offset);
      for (const r of rows) {
        const t = await get(r.id);
        if (t) takes.push(t);
      }
      if (rows.length < 80) break;
    }
    setDay(takes[0]?.day || 0);
  },
  items,
  receive: (text, payload) => {
    if (mode !== "idle") throw Error("Finish recording first.");
    editScript(payload.snapshot ? text.split("\n").slice(2).join("\n") : text);
  },
  context: (c) => {
    level = c.speechInputLevel || 0;
    if (mode === "opening" && c.speechRecording === "recording") begin();
    if (mode === "running" && !timing && c.speechRecording === "transcribing") {
      clearInterval(timer);
      mode = "transcribing";
      draw();
    }
  },
}).catch(fail);
