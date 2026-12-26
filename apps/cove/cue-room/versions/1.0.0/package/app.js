(async () => {
  const C = CueRoom;
  const $ = id => document.getElementById(id);
  const note = text => { $("notice").textContent = text; };
  const context = () => cove.ui.getContext();
  const writable = () => !context().readOnly && (!context().phone || context().connected && context().phoneCanEdit);
  const width = text => new TextEncoder().encode(text).length;
  let sheet = C.example(), i = 0, id, revision = 0, dirty = false, operation = false, audio;
  const line = () => sheet.cues[i];
  const seconds = value => Number.isSafeInteger(value) ? (value / 1000).toFixed(3) : "";
  const ms = input => Number.isFinite(input.valueAsNumber) ? Math.round(input.valueAsNumber * 1000) : NaN;
  function invalidate() {
    dirty = true;
    $("output").hidden = true;
    note("Unsaved changes · Audio stays in this window.");
  }
  function clearAudio() {
    audio = undefined;
    $("wave").pause();
    $("wave").removeAttribute("src");
    $("playback").hidden = true;
    $("segments").textContent = "Find speech";
  }
  function load(data, index = 0, savedId, rev = 0) {
    clearAudio();
    sheet = data;
    id = savedId;
    revision = rev;
    dirty = !savedId;
    i = index;
    $("clips").value = savedId || "";
    $("title").value = sheet.title;
    $("threshold").value = sheet.speed;
    $("output").hidden = true;
    edit(i);
  }
  const availability = () => {
    $("save").disabled = !writable() || !dirty;
    $("segments").hidden = !cove.supports("local.segments");
    $("clean").hidden = !cove.supports("local.denoise");
    $("csv").hidden = $("vtt").hidden = !cove.supports("files.save");
    $("chat").hidden = !cove.supports("ui.reviewContext");
    $("chat").disabled = !id || dirty || !!C.check(sheet.cues, i);
  };
  function edit(index) {
    i = index;
    const t = line();
    $("start").value = seconds(t.start);
    $("end").value = seconds(t.end);
    $("text").value = t.text;
    $("original").textContent = t.original || "Manual cue";
    refresh();
  }
  function refresh() {
    const cues = sheet.cues;
    const t = line();
    const problem = C.check(cues, i);
    const invalid = C.verify(sheet);
    const speed = C.speed(t);
    const fast = speed > sheet.speed;
    $("cueIndex").textContent = "CUE " + (i+1) + " / " + cues.length;
    $("elapsed").textContent = Number.isFinite(t.start) && t.start >= 0 ? C.format(t.start) : "—";
    $("caption").textContent = t.text || "Enter a subtitle";
    $("speed").textContent = (speed === null ? "—" : Number(speed.toFixed(1))) + " characters/s";
    $("speed").classList.toggle("fast", fast);
    $("duration").textContent = (seconds(t.end - t.start) || "—") + " s";
    $("review").checked = t.reviewed;
    $("review").disabled = !!problem;
    $("progress").textContent = cues.filter(c => c.reviewed).length + " reviewed";
    $("warning").textContent = problem || (fast ? "Above " + sheet.speed + " characters/s. Shorten, extend or split this cue." : "");
    $("fit").disabled = !!problem || !fast || !(C.fit(sheet, i) > t.end);
    $("play").disabled = !!problem;
    $("back").disabled = !i;
    $("next").disabled = i === cues.length - 1;
    $("remove").disabled = cues.length === 1;
    $("add").disabled = cues.length === C.maxCues || cues.at(-1).end >= C.maxTime || !Number.isFinite(cues.at(-1).end);
    $("preview").disabled = $("csv").disabled = $("vtt").disabled = !!invalid;
    $("exportHelp").textContent = invalid || "Save a timing CSV or copy WebVTT text into your editor. Review in Chat shares one saved cue.";
    const span = Math.max(1, ...cues.map(c => Math.min(C.maxTime, c.end) || 0));
    $("range").textContent = "0:00 — " + C.format(span).slice(3);
    $("stats").textContent = cues.filter(c => C.speed(c) > sheet.speed).length + " above limit";
    const timeline = $("timeline");
    if (timeline.childElementCount !== cues.length) {
      timeline.replaceChildren(...cues.map((_, n) => {
        const button = document.createElement("button");
        button.onclick = () => edit(n);
        button.setAttribute("aria-label", "Edit cue " + (n + 1));
        return button;
      }));
    }
    cues.forEach((c, n) => {
      const btn = timeline.children[n];
      const left = Math.min(99.5, Math.max(0, c.start / span * 100 || 0));
      const w = Math.min(100 - left, Math.max(.5, (c.end-c.start) / span * 100 || 0));
      btn.style.left = left + "%";
      btn.style.width = w + "%";
      btn.title = c.text;
      btn.textContent = w > 5 ? String(n+1) : "";
      btn.classList.toggle("overlap", !!C.check(cues, n));
      btn.setAttribute("aria-pressed", String(i === n));
    });
    availability();
  }
  const update = () => {
    const t = line();
    Object.assign(t, { start: ms($("start")), end: ms($("end")), text: $("text").value, reviewed: false });
    invalidate();
    refresh();
  };
  function step(amount) {
    const value = line().end + amount;
    if (value >= 0 && value <= C.maxTime) {
      $("end").value = seconds(value);
      update();
    }
  }
  function run(fn) {
    return async () => {
      if (operation) return;
      operation = true;
      $("studio").disabled = $("new").disabled = $("save").disabled = $("clips").disabled = true;
      try { await fn(); }
      catch { note("Could not complete this step. Check the connection, available models and permissions. Review saved clips before retrying."); }
      finally {
        operation = false;
        $("studio").disabled = $("new").disabled = $("clips").disabled = false;
        availability();
      }
    };
  }
  const confirm = async message => cove.supports("ui.confirm") && (await cove.ui.confirm({ title: "Cue Room", message })).confirmed;
  const replace = () => !dirty && !audio || confirm("Replace unsaved edits and any temporary audio? Saved clips stay on this Mac.");
  const saved = async clipId => (await cove.sql.query("SELECT sheet,revision FROM clips WHERE id=?", [clipId]))[0];
  async function list() {
    const rows = await cove.sql.query("SELECT id,title FROM clips ORDER BY changed DESC LIMIT 100");
    $("clips").replaceChildren(new Option("Saved clips", ""), ...rows.map(r => new Option(r.title, r.id)));
    $("clips").value = id || "";
    return rows[0];
  }
  async function open(clipId) {
    const record = await saved(clipId);
    if (!record) return note("Clip unavailable. Reopen Cue Room to refresh.");
    load(JSON.parse(record.sheet), 0, clipId, record.revision);
    note("Opened saved captions. Audio is never saved with a clip.");
  }
  async function initialize() {
    await cove.ready;
    if (!context().phone) await cove.sql.migrate(C.migration);
    const latest = await list();
    cove.actions.register("library.resume", async () => {
      const [row] = await cove.sql.query("SELECT sheet FROM clips ORDER BY changed DESC LIMIT 1");
      if (!row) return {text:"No saved clips yet. Start with the ferry example."};
      const { cues } = JSON.parse(row.sheet);
      return {text: cues.filter(c => c.reviewed).length + " of " + cues.length + " cues reviewed in your latest saved clip."};
    });
    cove.actions.register("cue.review", async () => {
      if (!id || dirty || C.check(sheet.cues, i)) return {text:"Save the clip and select a valid cue to review."};
      const current = await saved(id);
      if (!current || current.revision !== revision || dirty) return {text:"Reopen the changed clip to review its cue."};
      return {items:[{ label: "Cue " + (i+1), content: C.excerpt(line()) }]};
    });
    const suggested = context().suggestedText?.text;
    if (suggested) {
      const cues = [];
      let part = "";
      for (const ch of suggested) {
        if (part.length + ch.length > 4000) { cues.push(C.cue(cues.length*2000, cues.length*2000+2000, part)); part = ""; }
        part += ch;
      }
      if (part) cues.push(C.cue(cues.length*2000, cues.length*2000+2000, part));
      load({ title:"Shared excerpt", speed:20, cues });
      note("Shared text · Unsaved. Adjust the example timing to match your recording.");
    } else if (latest) await open(latest.id);
    else {
      load(C.example());
      dirty = false;
      note("Example · Extend the first cue to 2.0 seconds to meet the speed warning.");
    }
    $("studio").disabled = false;
    $("clips").disabled = $("new").disabled = false;
    cove.ui.onContextChange(() => { if (!operation) availability(); });
    availability();
  }
  $("new").disabled = $("save").disabled = $("clips").disabled = true;
  $("text").oninput = $("start").oninput = $("end").oninput = update;
  $("threshold").oninput = () => { sheet.speed = $("threshold").valueAsNumber; invalidate(); refresh(); };
  $("title").oninput = () => { sheet.title = $("title").value; invalidate(); refresh(); };
  $("review").onchange = () => { line().reviewed = $("review").checked; invalidate(); refresh(); };
  $("minus").onclick = () => step(-100);
  $("plus").onclick = () => step(100);
  $("fit").onclick = () => step(C.fit(sheet,i) - line().end);
  $("back").onclick = () => edit(i-1);
  $("next").onclick = () => edit(i+1);
  $("add").onclick = () => {
    const start = sheet.cues.at(-1).end;
    sheet.cues.push(C.cue(start, Math.min(start + 2000, C.maxTime)));
    invalidate(); edit(sheet.cues.length-1); $("text").focus();
  };
  $("remove").onclick = run(async () => {
    if (!await confirm("Remove the current cue from this draft?")) return;
    sheet.cues.splice(i, 1); invalidate(); edit(Math.min(i, sheet.cues.length-1));
  });
  $("split").onclick = () => {
    if (!C.split(sheet, i, $("text").selectionStart)) return note("Put the cursor between words in a cue at least 200 ms long.");
    invalidate(); edit(i+1); $("text").focus();
  };
  $("new").onclick = run(async () => {
    if (await replace()) { load({title:"Untitled clip", speed:20, cues:[C.cue(0,2000)]}); dirty = false; note("Enter your first subtitle or choose Find speech."); }
  });
  $("demo").onclick = run(async () => {
    if (await replace()) { load(C.example()); dirty = false; note("Example · Try Extend to fit."); }
  });
  $("clips").onchange = run(async () => {
    const chosen = $("clips").value;
    $("clips").value = id || "";
    if (chosen && await replace()) await open(chosen);
  });
  $("save").onclick = run(async () => {
    if (!writable()) return;
    if (!sheet.title.trim() || !(sheet.speed >= 1 && sheet.speed <= 100) ||
      sheet.cues.some(c => ![c.start, c.end].every(v => Number.isSafeInteger(v) && v >= 0 && v <= C.maxTime)))
      return note("Enter a name, valid times and a speed warning before saving.");
    const data = JSON.stringify(sheet);
    if (width(data) > 60000) return note("This clip is too long for one saved sheet. Export the text and split it into shorter clips.");
    const key = id || crypto.randomUUID();
    const result = id ? await cove.sql.execute(
      "UPDATE clips SET title=?,sheet=?,revision=revision+1,changed=? WHERE id=? AND revision=?",
      [sheet.title, data, Date.now(), key, revision]) : await cove.sql.execute(
      "INSERT INTO clips(id,title,sheet,revision,changed) SELECT ?,?,?,1,? WHERE (SELECT count(*) FROM clips)<100",
      [key,sheet.title,data,Date.now()]);
    if (result.changes !== 1) return note(id ? "Another window changed this clip. Export your text before reopening." : "100 clips saved. Export the text instead.");
    id = key; revision++; dirty = false;
    await list();
    note("Saved on Mac · Text and timing only.");
  });
  $("clean").onclick = run(async () => {
    const result = await cove.local.denoise();
    if (!result) return note("Audio review canceled. Your captions are unchanged.");
    if (!result.dataUrl.startsWith("data:audio/wav;base64,") || result.dataUrl.length > 22369650)
      return note("Choose a WAV up to five minutes and 16 MiB.");
    audio = result.dataUrl;
    $("wave").src = audio;
    $("playback").hidden = false;
    $("segments").textContent = "Transcribe cleaned WAV";
    note("Reviewed WAV · Playback is temporary. Find speech to review approximate cue times.");
  });
  $("segments").onclick = run(async () => {
    const result = await cove.local.segments({ ...(audio ? {audio} : {}), transcribe:true });
    if (!result) return note("Transcription canceled. Edits kept.");
    const cues = C.fromSegments(result.segments);
    if (!cues) return note("No usable intervals. Choose a shorter clip or enter captions manually.");
    if (dirty && !await confirm("Replace your edits with a new unsaved transcript?")) return;
    const keep = audio;
    load({title:"Transcribed clip", speed:20, cues});
    if (keep) {
      audio = keep;
      $("wave").src = keep;
      $("playback").hidden = false;
      $("segments").textContent = "Transcribe cleaned WAV";
    }
    note("Approximate speech intervals · Review names, timing and sound descriptions.");
  });
  $("clear").onclick = () => { clearAudio(); note("Temporary audio cleared."); };
  $("play").onclick = () => {
    const player = $("wave");
    const end = line().end / 1000;
    player.currentTime = line().start / 1000;
    player.ontimeupdate = () => { if (player.currentTime >= end) { player.pause(); player.ontimeupdate = null; } };
    player.play().catch(() => note("Could not play this cue. Check your shared WAV."));
  };
  $("preview").onclick = () => {
    $("output").value = C.exportText(sheet);
    $("output").hidden = false;
    $("output").select();
  };
  for (const type of ["vtt","csv"]) $(type).onclick = run(async () => {
    const text = C.exportText(sheet, type === "csv");
    if (width(text) > 1048576) return note("Export exceeds 1 MiB. Split this clip first.");
    const result = await cove.files.save({name:type === "csv" ? "timing.csv" : "captions.txt", text});
    note(result.downloaded ? "Download started. Check the file before closing." : "Export canceled.");
  });
  $("chat").onclick = run(() => cove.ui.reviewContext());
  try { await initialize(); } catch { note("Could not open local captions. Check your connection and reopen Cue Room on the Mac."); }
})();
