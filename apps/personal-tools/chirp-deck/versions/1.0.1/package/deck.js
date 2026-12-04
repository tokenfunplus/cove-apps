"use strict";

const byId = id => document.getElementById(id);
const line = byId("line"), tempo = byId("tempo"), caption = byId("caption");
const play = byId("play"), save = byId("save"), share = byId("share"), rewrite = byId("rewrite");
const status = byId("status"), suggestion = byId("suggestion"), cancel = byId("cancel");
const more = byId("more"), voiceInputs = Array.from(document.querySelectorAll('[name="voice"]'));
const sprites = {
  moss: ["......33........",".....333...33...","......133.331...",".......11311....",".....111111.....","....12222221....","...1222222221...","..122122221221..","..122222222221..","...1222222221...","....11111111....",".....11..11....."],
  relay: [".........3......","........31......",".......11.......","...1111111111...","..122222222221..",".11211111111211.",".12214444441221.",".12214144141221.",".11211111111211.","..122222232221..","...1111111111...","....111..111...."],
  ember: ["........3.......",".......33.......","....3.3323......","....333223.3....","...332222333....","...3222222233...","..32212221223...","..32222222223...","...322222223....","....3322233.....",".....13331......","....11...11....."]
};
const palette = {1:"#193d34",2:"#83a67a",3:"#cc763f",4:"#d4e6ba"};
let audio, current, frame, hostReady = false, saving = false, sharing = false, rewriteJob;
let draftRevision = 0;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let nextPage, loadingMore = false;
const selectedVoice = () => voiceInputs.find(input => input.checked).value;
const speed = () => Number(tempo.value) / 10;
const describe = take => Chirp.voices[take.voice].name + " / " + Number(take.tempo).toFixed(1) + "x";

function draw(id, talking = false) {
  const ctx = byId("sprite").getContext("2d");
  ctx.clearRect(0, 0, 32, 32);
  const y = talking ? 8 : 9;
  sprites[id].forEach((row, r) => [...row].forEach((color, c) => {
    if (!palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(2 * c, y + 2 * r - 4, 2, 2);
  }));
  if (talking) {
    ctx.fillStyle = palette[1];
    ctx.fillRect(15, y + 13, 3, 2);
  }
}

function refresh() {
  const empty = !line.value.trim();
  const voice = current?.voice ?? selectedVoice();
  byId("speaker").textContent = Chirp.voices[voice].name;
  byId("speed").textContent = speed().toFixed(1) + "\u00d7";
  if (!current) caption.textContent = line.value || "Enter a line to play.";
  play.disabled = empty && !current;
  play.textContent = current ? "Stop" : "Play voice";
  play.dataset.playing = String(Boolean(current));
  save.disabled = empty || !hostReady || saving || loadingMore;
  share.disabled = empty || sharing;
  rewrite.disabled = empty || Boolean(rewriteJob);
  more.disabled = saving || loadingMore;
  draw(voice, current?.talking);
}

function finishPlayback(session, interrupted) {
  if (current !== session) return;
  current = null;
  cancelAnimationFrame(frame);
  if (session.node) {
    session.node.onended = null;
    if (interrupted) session.node.stop();
    session.node.disconnect();
  }
  if (session.button) session.button.textContent = "Play";
  refresh();
}

function stop() {
  if (current) finishPlayback(current, true);
  else refresh();
}

async function start(text, voice, rate, takeId, button) {
  if (!text.trim()) return;
  if (current) finishPlayback(current, true);
  const session = {voice, takeId, button, talking: false};
  current = session;
  if (button) button.textContent = "Stop";
  caption.textContent = reducedMotion.matches ? text : "";
  refresh();
  try {
    audio ??= new AudioContext();
    await audio.resume();
    if (current !== session) return;
    const {samples, sampleRate, cues} = Chirp.render(text, voice, rate);
    const buffer = audio.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(samples, 0);
    const node = audio.createBufferSource();
    node.buffer = buffer;
    node.onended = () => finishPlayback(session, false);
    const origin = audio.currentTime;
    let index = -1;
    let captionText = caption.textContent;
    function advance() {
      if (session !== current) return;
      const elapsed = audio.currentTime - origin;
      while (index + 1 < cues.length && cues[index + 1].offset <= elapsed) index++;
      if (index >= 0) {
        const cue = cues[index];
        const nextCaption = reducedMotion.matches ? text : text.slice(0, cue.end);
        if (nextCaption !== captionText) {
          captionText = nextCaption;
          caption.textContent = captionText;
        }
        const nextPose = !reducedMotion.matches && cue.voiced && elapsed - cue.offset < cue.length * 0.6;
        if (nextPose !== session.talking) {
          session.talking = nextPose;
          draw(voice, nextPose);
        }
      }
      frame = requestAnimationFrame(advance);
    }
    node.connect(audio.destination);
    try {
      node.start(origin);
    } catch (error) {
      node.disconnect();
      throw error;
    }
    session.node = node;
    advance();
  } catch (error) {
    if (session === current) { stop(); status.textContent = "Playback failed. " + error.message; }
  }
}

function toggleDraftPlayback() {
  if (current) stop();
  else start(line.value, selectedVoice(), speed());
}

function draftChanged() {
  draftRevision++;
  if (!suggestion.hidden) {
    suggestion.hidden = true;
    status.textContent = "";
  }
  stop();
}

function setTake(take) {
  line.value = take.line;
  voiceInputs.find(input => input.value === take.voice).checked = true;
  tempo.value = String(Math.round(take.tempo * 10));
  draftChanged();
  line.focus();
}

function renderTakes(rows, append) {
  const list = byId("takes");
  if (!append) list.replaceChildren();
  for (const take of rows.slice(0, 12)) {
    const item = document.createElement("li"), button = document.createElement("button");
    const replay = document.createElement("button");
    const text = document.createElement("span"), settings = document.createElement("small");
    button.className = "take"; button.type = "button";
    text.dir = "auto"; text.textContent = take.line; settings.textContent = describe(take);
    button.title = "Load this take"; button.onclick = () => setTake(take);
    replay.className = "replay";
    replay.type = "button";
    replay.textContent = "Play";
    replay.setAttribute("aria-label", "Play or stop saved take: " + take.line);
    if (current?.takeId === take.id) {
      current.button = replay;
      replay.textContent = "Stop";
    }
    replay.onclick = () => {
      if (current?.takeId === take.id) stop();
      else start(take.line, take.voice, Number(take.tempo), take.id, replay);
    };
    button.append(text, settings);
    item.append(button, replay);
    list.append(item);
  }
  byId("empty").hidden = list.childElementCount > 0;
  nextPage = rows.length > 12 ? rows[11].id : undefined;
  more.hidden = !nextPage;
}

async function loadTakes(before) {
  const sql = "SELECT id,line,voice,tempo FROM takes ";
  const rows = await cove.sql.query(sql + (before ? "WHERE id < ? " : "") + "ORDER BY id DESC LIMIT 13", before ? [before] : []);
  renderTakes(rows, Boolean(before));
}

async function saveTake() {
  if (!hostReady || saving || loadingMore || !line.value.trim()) return;
  saving = true;
  refresh();
  try {
    await cove.sql.execute("INSERT INTO takes(line,voice,tempo) VALUES(?,?,?)", [line.value, selectedVoice(), speed()]);
    await loadTakes();
    status.textContent = "Take saved on this Mac.";
  } catch (error) { status.textContent = error.message; }
  finally { saving = false; refresh(); }
}

async function suggest() {
  if (rewriteJob || !line.value.trim()) return;
  const job = {revision: draftRevision};
  rewriteJob = job;
  suggestion.hidden = true;
  cancel.hidden = false;
  refresh();
  status.textContent = "Waiting for Cove's selected model...";
  try {
    const prompt = "Rewrite the following dialogue as a playful line for a " + Chirp.voices[selectedVoice()].name +
      " character. Keep the original language and meaning. Return one line of up to 280 UTF-16 units, without commentary.\n\n" + line.value;
    const result = (await cove.ai.generate(prompt)).trim();
    if (job.cancellation) return;
    if (job.revision !== draftRevision) {
      status.textContent = "The draft changed. Request a new rewrite for this line.";
      return;
    }
    if (!result || result.length > 280) throw new Error("The suggestion did not fit the editor. Try a shorter line.");
    byId("candidate").textContent = result;
    suggestion.hidden = false;
    status.textContent = "Review the suggestion before using it.";
  } catch (error) {
    if (!job.cancellation) status.textContent = error.message;
  } finally {
    await job.cancellation;
    rewriteJob = undefined;
    cancel.hidden = true;
    cancel.disabled = false;
    refresh();
  }
}

cancel.onclick = () => {
  const job = rewriteJob;
  if (!job || job.cancellation) return;
  cancel.disabled = true;
  job.cancellation = Promise.resolve().then(async () => {
    try {
      await cove.ai.cancel();
      status.textContent = "Rewrite cancelled.";
    } catch (error) {
      status.textContent = error.message;
    }
  });
};
byId("use").onclick = () => {
  line.value = byId("candidate").textContent;
  draftChanged();
  status.textContent = "Suggestion loaded.";
  line.focus();
};
byId("discard").onclick = () => { suggestion.hidden = true; status.textContent = ""; };
play.onclick = toggleDraftPlayback;
line.oninput = draftChanged;
line.onkeydown = event => {
  if (event.isComposing || event.key !== "Enter" || (!event.metaKey && !event.ctrlKey)) return;
  event.preventDefault();
  if (!event.repeat) toggleDraftPlayback();
};
tempo.oninput = stop;
voiceInputs.forEach(input => { input.onchange = draftChanged; });
save.onclick = saveTake;
share.onclick = async () => {
  sharing = true; refresh();
  try { await cove.chat.addToDraft(line.value); status.textContent = "Line added to the chat draft."; }
  catch (error) { status.textContent = error.message; }
  finally { sharing = false; refresh(); }
};
rewrite.onclick = suggest;
more.onclick = async () => {
  if (!nextPage || loadingMore || saving) return;
  loadingMore = true;
  refresh();
  try { await loadTakes(nextPage); }
  catch (error) { status.textContent = error.message; }
  finally { loadingMore = false; refresh(); }
};
addEventListener("pagehide", () => { stop(); audio?.close().catch(() => {}); audio = undefined; });
refresh();
(async () => {
  await cove.ready;
  await cove.sql.migrate([[{sql:"CREATE TABLE takes(id INTEGER PRIMARY KEY,line TEXT NOT NULL,voice TEXT NOT NULL,tempo REAL NOT NULL)"}]]);
  await loadTakes();
  cove.actions.register("takes.list", async () => {
    const rows = await cove.sql.query("SELECT line,voice,tempo FROM takes ORDER BY id DESC LIMIT 12");
    return {items:rows.map(take => ({
      label:take.line.slice(0, 70), detail:describe(take), content:describe(take) + "\n" + take.line
    }))};
  });
  share.hidden = !cove.supports?.("chat.addToDraft");
  rewrite.hidden = !cove.supports?.("ai.generate");
  hostReady = true; refresh(); status.textContent = "";
})().catch(error => { status.textContent = "Open the deck in Cove for saved takes and chat tools. " + error.message; });
