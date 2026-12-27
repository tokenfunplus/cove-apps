"use strict";
function storyboard(incoming, work) {
  const stage = work || {
    idea: incoming || reel().idea,
    beats: incoming ? [] : clone(reel().beats),
  };
  const beats = stage.beats;
  const read = () => {
    stage.idea = val("idea", 540);
    beats.forEach((b, i) => {
      b.line = one("beat" + i, 160);
    });
  };
  function redraw() {
    storyboard("", stage);
  }
  function outline() {
    read();
    const parts = stage.idea
      .split(/[\n.!?。！？]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) throw Error("Enter a short idea first.");
    if (parts.length > 1)
      stage.beats = parts
        .slice(0, 8)
        .map((x) => ({ line: x.slice(0, 160), seconds: 2 }));
    else
      stage.beats = [
        {
          line:
            "Wide shot · " +
            parts[0].slice(0, 130) +
            ". Hold the opening pose.",
          seconds: 1,
        },
        {
          line: "Ease in. Make six small changes, then six larger ones.",
          seconds: 2,
        },
        {
          line: "Close-up. Show the reaction with a single moving detail.",
          seconds: 2,
        },
        { line: "Return to the opening angle, settle and hold.", seconds: 1 },
      ];
    redraw();
  }
  function model() {
    read();
    if (!stage.idea) throw Error("Write your idea before requesting shots.");
    const prompt =
      "Write a practical silent stop-motion shot list in the language of the idea. Return 3 to 8 plain lines only, one per shot, no introduction. Each line must start with integer seconds from 1 to 10 then a | then a short direction with camera framing and concrete incremental movement, at most 140 characters. Idea follows.\n" +
      stage.idea;
    async function run(local) {
      const id = modal(
        "Planning shots",
        `<p>Waiting for the model…</p>${btn("cancel", "", "Cancel", "press")}`,
        { cancel: cancelSheet },
        false,
        () => {
          host.ai.cancel().catch(() => {});
          redraw();
        },
      );
      try {
        const reply = await (local
          ? host.ai.generateLocal(prompt)
          : host.ai.generate(prompt));
        if (session !== id) return;
        const result = String(reply || "")
          .split("\n")
          .map((x) => x.trim().match(/^(\d{1,2})\s*\|\s*(.+)$/))
          .filter(Boolean)
          .slice(0, 8)
          .map((m) => ({
            line: m[2].slice(0, 160),
            seconds: clamp(+m[1], 1, 10),
          }));
        if (result.length < 2) throw Error();
        stage.beats = result;
        redraw();
        say("Check each direction before saving.");
      } catch {
        if (session === id) {
          redraw();
          say(
            "No usable plan returned. Try the local outline or edit by hand.",
          );
        }
      }
    }
    modal(
      "Review model input",
      `<p>Only this text goes to the chosen model. Your photos stay here.</p><div class="sheetText">${esc(prompt)}</div>${can("ai.generateLocal") ? choice("local", "Box", "On this Mac") : ""}${can("ai.generate") ? choice("cove", "Sparkles", "Cove model · may use cloud") : ""}`,
      { local: () => run(true), cove: () => run(false) },
      false,
      redraw,
    );
  }
  const shot = (b, i) =>
    `<div class="shot ${b.done ? "doneShot" : ""}">${btn("tick:" + i, b.done ? "Check" : "", b.done ? "" : pad(i + 1), "number press", "Toggle completed shot " + (i + 1))}${field("beat" + i, b.line, "Shot " + (i + 1), 160)}<div class="row meta">${stepper("short:" + i, "long:" + i, b.seconds, "seconds", "s")}<small>${b.seconds * reel().fps} ticks</small><div class="push"></div>${btn("up:" + i, "ArrowUp", "", "flat", "Move shot up", !i)}${btn("drop:" + i, "X", "", "flat", "Remove shot")}</div></div>`;
  const save = async () => {
    read();
    if (beats.some((b) => !b.line))
      throw Error("Fill in or remove the empty shot first.");
    if (
      await transaction((p) => {
        p.idea = stage.idea;
        p.beats = beats;
      })
    ) {
      closeSheet();
      say("Storyboard saved to this reel.");
    }
  };
  modal(
    "Storyboard",
    field("idea", stage.idea, "What happens in this film?", 540, true) +
      `<div class="row" style="margin-top:10px">${btn("outline", "Clapperboard", "Local outline", "press")}${can("ai.generateLocal") || can("ai.generate") ? btn("model", "Sparkles", "Plan with Cove", "press") : ""}</div>
 <p>Split sentences into shots or start with a four-shot template. Generating replaces the list here. Close without saving to keep the original.</p>
 ${label(`${beats.reduce((n, b) => n + b.seconds, 0)}s planned · ${seconds(reel())}s shot`)}${beats.map(shot).join("")}
 ${foot("Save plan", "Check", btn("plus", "Plus", "Shot", "press", "Add a shot", beats.length >= 12) + (can("chat.addToDraft") ? btn("draft", "MessageSquare", "To chat", "flat") : ""))}`,
    {
      outline,
      model,
      ok: save,
      plus: () => {
        read();
        beats.push({ line: "", seconds: 2 });
        redraw();
        focusField("beat" + (beats.length - 1));
      },
      short: (i) => {
        read();
        beats[i].seconds = Math.max(1, beats[i].seconds - 1);
        redraw();
      },
      long: (i) => {
        read();
        beats[i].seconds = Math.min(30, beats[i].seconds + 1);
        redraw();
      },
      drop: (i) => {
        read();
        beats.splice(i, 1);
        redraw();
      },
      up: (i) => {
        read();
        beats.splice(i - 1, 0, ...beats.splice(i, 1));
        redraw();
      },
      tick: (i) => {
        read();
        beats[i].done = !beats[i].done;
        redraw();
      },
      draft: () => {
        read();
        const text = report({ ...reel(), beats });
        modal(
          "Review chat draft",
          `<div class="sheetText">${esc(text)}</div>${foot("Add to draft", "MessageSquare")}`,
          {
            ok: async () => {
              await host.chat.addToDraft(text);
              redraw();
              say(
                "Draft ready in Cove. Save the plan to keep your changes here.",
              );
            },
          },
          false,
          redraw,
        );
      },
    },
    true,
  );
}
let lastPayload = "";
let reviewTrial = null;
function reviewIdea() {
  $("#inbox").hidden = true;
  if (!reviewTrial) return storyboard($("#inbox").dataset.text);
  const { text, fps, accent } = reviewTrial;
  const lines = text.split("\n");
  const source = (text.split("\nShot list\n")[1] || "").split(
    /\n(?:Holds in ticks|Titles)\n/,
  )[0];
  const beats = source
    .split("\n")
    .map((s) => s.match(/^\d+\. (\d+)s — (.+)$/))
    .filter(Boolean)
    .slice(0, 12)
    .map((m) => ({ seconds: clamp(+m[1], 1, 30), line: m[2].slice(0, 160) }));
  modal(
    "Try " + fps + " fps",
    `<p>Apply this speed to “${esc(reel().name)}” or use the shot list in a new, empty reel. No photos came from Chat.</p><div class="sheetText">${esc(text)}</div>${choice("ab", "Play", "Compare A / B in this reel") + choice("rate", "Gauge", "Apply speed to current reel") + choice("trial", "Clapperboard", "Create a new storyboard")}`,
    {
      ab: () => timingCompare(fps, accent, reviewIdea),
      rate: async () => {
        await frameRate(fps);
        if (!pending) closeSheet();
      },
      trial: () =>
        addReel({ ...blank((lines[0] || "Trial").slice(0, 40)), beats, fps }),
    },
  );
}
function receive(c) {
  const data = c.handoff || c.suggestedText;
  if (!data || c.surface !== "panel") return;
  const key = data.id || data.text;
  if (key === lastPayload) return;
  lastPayload = key;
  let text = data.text;
  reviewTrial = null;
  if (data.snapshot?.items) {
    let trial = {};
    try {
      trial = JSON.parse(text);
    } catch {}
    const item =
      data.snapshot.items[Number.isInteger(trial?.index) ? trial.index : 0];
    text = item?.content;
    if (Number.isInteger(trial?.fps))
      reviewTrial = {
        text,
        accent: trial.accent === true,
        fps: clamp(trial.fps, 2, 24),
      };
  }
  if (typeof text !== "string" || !text.trim()) return;
  const area = $("#inbox");
  area.hidden = false;
  area.innerHTML =
    btn(
      "incoming",
      "Clapperboard",
      reviewTrial ? "Review timing from Chat" : "Review chat idea",
      "flat",
    ) + btn("hide", "X", "", "flat", "Dismiss");
  area.dataset.text = text.trim().slice(0, 540);
}
