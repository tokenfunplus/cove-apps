"use strict";
// Assemble a run from the two hand-posed sets. The thumb strip has no generated in-between images.
function contactPrints(night = current()?.fox >= 24) {
  let first = night ? 24 : 0,
    count = night ? 16 : 24,
    pick = first,
    stack = [];
  const thumbnails = Array.from(
    { length: count },
    (_, j) =>
      `<div tabindex="0" role="button" aria-label="Pose ${j + 1}" data-act="pose:${j}" class="pose"><img alt="" draggable="false" src="${proofs[first + j]}"><small>${pad(j + 1)}</small></div>`,
  ).join("");
  function update() {
    const i = pick;
    $("#pose").src = proofs[i];
    foxPhoto(i)
      .then((url) => {
        if ($("#pose") && i === pick) $("#pose").src = url;
      })
      .catch(fail);
    $("#shotCount").textContent =
      (stack.length ? stack.length + " queued" : "Choose a pose") +
      " · " +
      pad(pick - first + 1) +
      " / " +
      count;
    all(".pose").forEach((el, j) =>
      el.classList.toggle("picked", first + j === pick),
    );
    $(".pose.picked").scrollIntoView({ block: "nearest", inline: "nearest" });
    $("#queue").textContent =
      stack.map((i) => pad(i - first + 1)).join("  ") ||
      "Tap + to build a new sequence, or insert a single pose.";
    $("#queue").scrollLeft = $("#queue").scrollWidth;
    $("#sheet [data-act=ok] span").textContent = stack.length
      ? "Insert " + stack.length
      : "Insert pose";
  }
  function step(delta) {
    pick = first + ((pick - first + count + delta) % count);
    update();
  }
  function add() {
    if (stack.length + reel().frames.length >= MAX)
      throw Error("No more room in this reel.");
    stack.push(pick);
    step(1);
  }
  function switchSet() {
    if (!stack.length) return contactPrints(!night);
    say("Insert the queued frames first, or remove them with Undo.");
  }
  modal(
    "Fox studio",
    `<div class="row"><div class="tabs">${btn("day", "Sun", "Meadow", night ? "" : "active") + btn("night", "Moon", "Moonrise", night ? "active" : "")}</div><div class="push"></div><small id="shotCount"></small></div>
 <div class="stage"><img id="pose" alt="Selected fox pose" draggable="false"></div>
 <div id="poses">${thumbnails}</div><div id="queue"></div>
 <div class="bottom">${btn("back", "ChevronLeft", "", "press", "Previous pose")}${btn("forward", "ChevronRight", "", "press", "Next pose")}${btn("undo", "Undo2", "", "flat", "Remove last queued pose")}${btn("plus", "Plus", "", "press", "Queue pose and advance")}<div class="push"></div>${btn("ok", "Film", "Insert pose", "hot")}</div>`,
    {
      pose: (i) => {
        pick = first + i;
        update();
      },
      day: () => night && switchSet(),
      night: () => !night && switchSet(),
      back: () => step(-1),
      forward: () => step(1),
      plus: add,
      undo: () => {
        pick = stack.pop() ?? pick;
        update();
      },
      ok: () =>
        insert(
          (stack.length ? stack : [pick]).map((fox) => ({ fox })),
          0,
          closeSheet,
        ),
    },
    true,
  );
  update();
}
function puppets() {
  modal(
    "Pick a stage",
    label("Puppet theatre") +
      `<div class="shelfCast">${castTitles.map((name, i) => `<div class="tile" role="button" tabindex="0" data-act="felt:${i}"><canvas width="350" height="290"></canvas><strong>${name}</strong></div>`).join("")}</div>` +
      label("Pose strips & paper sets") +
      `<div class="library cast">${["Fox · Meadow", "Fox · Moonrise", "Paper rocket", "Clockwork robot"].map((x, i) => `<div class="tile" data-act="cast:${i}" role="button" tabindex="0"><canvas width="576" height="324"></canvas><strong>${x}</strong><small>${["24 poses", "16 poses", "Drag & animate", "Drag & animate"][i]}</small></div>`).join("")}</div>`,
    {
      felt: (i) => theatre(i),
      cast: (i) =>
        i < 2 ? contactPrints(i === 1) : adjust("puppets", undefined, i - 1),
    },
    true,
  );
  all(".shelfCast canvas").forEach(async (c, i) => {
    const f = freshFelt(castNames[i]),
      rig = await prepareFelt(f.actor);
    f.x = 552;
    f.s = 0.93;
    f.propX = 908;
    const g = c.getContext("2d");
    g.scale(290 / 720, 290 / 720);
    g.translate(-203, 0);
    drawFelt(g, f, rig);
  });
  all(".cast canvas").forEach(async (c, i) => {
    const f = example([0, 3, 1, 2][i]).frames[0];
    drawFrame(c, f, await loadFrame(f));
  });
}
