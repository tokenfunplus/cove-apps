"use strict";
// Coordinates are expressed on a 1280 by 720 rostrum. Pivot data comes from
// the Blender models and allows a held silhouette to be re-posed at any time.
const castNames = ["fox", "bunny", "penguin", "bear", "cat"];
const castTitles = ["Fox", "Bunny", "Penguin", "Bear", "Cat"];
const specialties = ["Sneeze", "Hop", "Slide", "Yawn", "Pounce"];
const weather = ["Clear", "Snow", "Rain", "Fireflies", "Leaves"];
const clocks = ["Dawn", "Noon", "Sunset", "Night"];
const tempos = ["Steady", "Ease", "Bounce", "Gravity"];
const armatures = new Map(),
  wardrobe = new Map();
function preparedFelt(actor) {
  return wardrobe.get(actor);
}
async function prepareFelt(actor) {
  if (!castNames.includes(actor)) throw Error("Unknown cast member.");
  if (!armatures.has(actor))
    armatures.set(
      actor,
      (async () => {
        if (!window.feltCast?.[actor]) await artScript("cast-" + actor);
        const tpl = window.feltCast[actor],
          parts = {};
        await Promise.all(
          Object.entries(tpl.parts).map(async ([name, part]) => {
            parts[name] = { ...part, img: await decode(part.src) };
          }),
        );
        const rig = { bg: await decode(tpl.background), parts };
        wardrobe.set(actor, rig);
        return rig;
      })().catch((e) => {
        armatures.delete(actor);
        throw e;
      }),
    );
  return armatures.get(actor);
}
function freshFelt(actor) {
  return {
    actor,
    x: 600,
    y: 609,
    s: 0.86,
    head: 0,
    earL: 0,
    earR: 0,
    tail: 0,
    armL: 0,
    armR: 0,
    legL: 0,
    legR: 0,
    propX: 956,
    propY: 259,
    face: 0,
    lampX: 285,
    lampY: 140,
    lightSet: 1,
    warmth: 50,
    power: 50,
    soft: 57,
    depth: 0,
    tilt: 0,
    grain: 0,
    weather: 0,
    phase: 0,
  };
}
const turn = (g, x, y, degrees) => {
  g.translate(x, y);
  g.rotate(((degrees || 0) * Math.PI) / 180);
  g.translate(-x, -y);
};
function lightWash(g, f) {
  const [base, lit] = [
    ["#faad7d48", "#ffc595"],
    ["#fff3c900", "#fff9dd"],
    ["#e75a391c", "#ffbb67"],
    ["#0e1c56a0", "#9cdffa"],
  ][f.lightSet] || ["transparent", "#fff6df"];
  if (f.lightSet === 3) {
    g.save();
    g.globalCompositeOperation = "multiply";
    g.fillStyle = "#b0bcf9";
    g.fillRect(0, 0, 1280, 720);
    g.restore();
  } else {
    g.fillStyle = base;
    g.fillRect(0, 0, 1280, 720);
  }
  const spot = g.createRadialGradient(
    f.lampX,
    f.lampY,
    0,
    f.lampX,
    f.lampY,
    430 + f.soft * 5,
  );
  spot.addColorStop(0, lit);
  spot.addColorStop(1, lit + "00");
  g.globalCompositeOperation = "screen";
  g.globalAlpha = Math.max(0.035, f.power / 330);
  g.fillStyle = spot;
  g.fillRect(0, 0, 1280, 720);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = Math.abs(f.warmth - 50) / 235;
  g.fillStyle = f.warmth > 50 ? "#ffac4c" : "#559fff";
  g.fillRect(0, 0, 1280, 720);
  if (f.power !== 50) {
    g.globalAlpha = Math.abs(f.power - 50) / 120;
    g.fillStyle = f.power > 50 ? "#fff8de" : "#121329";
    g.fillRect(0, 0, 1280, 720);
  }
  g.globalAlpha = 1;
}
let dust;
function atmosphere(g, f) {
  const t = f.phase || 0;
  if (f.weather) {
    g.save();
    for (let j = 0; j < (f.weather === 4 ? 20 : 66); j++) {
      const wind = 31 * Math.sin(j + t / 8),
        x =
          ((((j * 353 + wind + 1300 + (f.weather === 2 ? -t * 4 : 0)) % 1340) +
            1340) %
            1340) -
          30,
        y =
          f.weather === 3
            ? 180 + (430 * ((j * 19) % 43)) / 43 + 32 * Math.sin(t / 3 + j)
            : ((j * 97 + t * [0, 6, 39, 1, 8][f.weather]) % 790) - 30;
      const z = 1 + (j % 4);
      g.save();
      g.translate(x, y);
      g.globalAlpha = 0.47 + (j % 3) * 0.13;
      g.beginPath();
      if (f.weather === 2) {
        g.strokeStyle = "#eaffff";
        g.lineWidth = z * 0.54;
        g.moveTo(0, 0);
        g.lineTo(-4, 14 + z * 2);
        g.stroke();
      } else if (f.weather === 4) {
        g.rotate(j + t * 0.18);
        g.fillStyle = ["#ba4815", "#efc656", "#d87919"][j % 3];
        g.ellipse(0, 0, z * 1.9, 6 + z * 2, 0, 0, 7);
        g.fill();
      } else {
        g.fillStyle = "#fff";
        if (f.weather === 3) {
          g.fillStyle = "#ffff9d";
          g.shadowColor = "#fff171";
          g.shadowBlur = 10;
          g.globalAlpha = 0.5 + Math.sin(j + t * 0.5) * 0.48;
        }
        g.arc(0, 0, z, 0, 7);
        g.fill();
      }
      g.restore();
    }
    g.restore();
  }
  if (f.grain) {
    if (!dust) {
      dust = board(720, 410);
      const q = dust.getContext("2d"),
        data = q.createImageData(720, 410);
      let n = 37;
      for (let j = 0; j < data.data.length; j += 4) {
        n = Math.imul(n, 16807) >>> 0;
        data.data[j] = data.data[j + 1] = data.data[j + 2] = n & 255;
        data.data[j + 3] = 255;
      }
      q.putImageData(data, 0, 0);
    }
    g.save();
    g.globalCompositeOperation = "soft-light";
    g.globalAlpha = f.grain / 130;
    g.drawImage(dust, -((t * 17) % 120), -((t * 31) % 80), 1410, 810);
    g.restore();
  }
}
function drawFelt(g, f, rig, hits) {
  if (!rig) return;
  const { bg, parts } = rig;
  g.save();
  if (f.depth) g.filter = "blur(" + f.depth / 10 + "px)";
  g.drawImage(
    bg,
    -f.depth * 0.2,
    -f.depth * 0.2,
    1280 + f.depth * 0.4,
    720 + f.depth * 0.4,
  );
  g.restore();
  if (f.tilt) {
    g.save();
    g.beginPath();
    g.rect(0, 0, 1280, 110 + f.tilt);
    g.rect(0, 684 - f.tilt, 1280, 42 + f.tilt);
    g.clip();
    g.filter = "blur(" + f.tilt / 12 + "px)";
    g.drawImage(bg, -5, -5, 1290, 730);
    g.restore();
  }
  if (f.lightSet === 3) {
    g.save();
    g.globalCompositeOperation = "multiply";
    g.fillStyle = "#4761a5";
    g.fillRect(0, 0, 1280, 720);
    g.restore();
  }
  // The contact patch and soft cast shadow move with the light.
  g.save();
  g.translate(f.x, 617);
  g.scale(f.s, f.s);
  const drift = clamp((f.x - f.lampX) * 0.31, -210, 210);
  g.scale(1, 0.22);
  const shadow = g.createRadialGradient(
    drift * 0.4,
    0,
    3,
    drift * 0.4,
    0,
    180 + f.soft,
  );
  shadow.addColorStop(
    0,
    "rgba(28,13,4," + clamp(0.52 - (620 - f.y) / 560, 0.14, 0.54) + ")",
  );
  shadow.addColorStop(1, "rgba(28,13,4,0)");
  g.fillStyle = shadow;
  g.fillRect(-460, -290, 920, 580);
  g.restore();
  const part = (name, angle, dx = 0, dy = 0, sy = 1, key = name) => {
    const p = parts[name];
    if (!p) return;
    g.save();
    g.translate(dx, dy);
    turn(g, p.px, p.py, angle);
    if (sy !== 1) {
      g.translate(0, p.py);
      g.scale(1, sy);
      g.translate(0, -p.py);
    }
    if (hits) hits.push({ key, p, inv: g.getTransform().inverse() });
    g.drawImage(p.img, p.x, p.y, p.w, p.h);
    g.restore();
  };
  g.save();
  g.translate(f.x, f.y);
  g.scale(f.s, f.s);
  g.translate(-640, -620);
  part("tail", f.tail);
  part("legL", f.legL);
  part("legR", f.legR);
  part("body");
  part("armL", f.armL);
  part("armR", f.armR);
  const head = parts.head;
  turn(g, head.px, head.py, f.head);
  part("earL", f.earL);
  part("earR", f.earR);
  part("head");
  if (f.face === 1 && f.actor === "bear") part("yawn");
  const a =
    Math.atan2(f.propY - f.y + 330 * f.s, f.propX - f.x) -
    (f.head * Math.PI) / 180;
  for (const k of ["L", "R"]) {
    const shut = f.face === 1 || (f.face === 2 && k === "L");
    if (shut && parts["shut" + k]) part("shut" + k, 0, 0, 0, 1, "eye");
    else
      part(
        "eye" + k,
        0,
        Math.cos(a) * 5,
        Math.sin(a) * 4,
        shut ? 0.14 : f.face === 3 ? 1.17 : 1,
        "eye",
      );
  }
  g.restore();
  if (parts.prop)
    part(
      "prop",
      Math.sin(f.phase * 0.42) * 13,
      f.propX - parts.prop.px,
      f.propY - parts.prop.py,
    );
  lightWash(g, f);
  atmosphere(g, f);
}
function pathPoint(path, t) {
  if (path.length === 1) return path[0];
  const distances = [0];
  for (let i = 1; i < path.length; i++)
    distances[i] =
      distances[i - 1] +
      Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  const d = t * distances.at(-1);
  let j = 1;
  while (j < path.length - 1 && d > distances[j]) j++;
  const a = path[j - 1],
    b = path[j],
    v = (d - distances[j - 1]) / (distances[j] - distances[j - 1] || 1);
  return { x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v };
}
function animateFelt(
  f,
  n,
  style,
  path = [],
  object = false,
  signature = false,
  prior,
) {
  const result = [];
  for (let j = 0; j < n; j++) {
    const u = n === 1 ? 1 : (j + (prior ? 1 : 0)) / (n - (prior ? 0 : 1)),
      t = style === 1 ? u * u * (3 - 2 * u) : style === 3 ? u * u : u;
    const a = clone(f),
      sin = Math.sin(Math.PI * u),
      swing = Math.sin(Math.PI * 2 * u);
    a.phase = (prior?.phase ?? f.phase ?? 0) + j + 1;
    if (prior)
      for (const key of [
        "x",
        "y",
        "s",
        "head",
        "earL",
        "earR",
        "tail",
        "armL",
        "armR",
        "legL",
        "legR",
        "propX",
        "propY",
      ])
        a[key] = prior[key] + (f[key] - prior[key]) * t;
    if (path.length > 1) {
      const point = pathPoint(path, t);
      if (object) {
        a.propX = point.x;
        a.propY = point.y;
        a.head += clamp((point.x - a.x) / 30, -14, 14);
      } else {
        a.x = point.x;
        a.y = point.y;
        a.legL += Math.sin(t * 18) * 16;
        a.legR -= Math.sin(t * 18) * 16;
      }
    }
    if (style === 2)
      a[object ? "propY" : "y"] -=
        Math.abs(Math.sin(u * Math.PI * 3)) * 108 * (1 - u);
    if (signature) {
      a.tail += 15 * Math.sin(2 * Math.PI * u - 0.32);
      a.earL += 8 * swing;
      a.earR -= 7 * swing;
      switch (f.actor) {
        case "fox":
          a.head +=
            u < 0.48 ? -14 * sin : 22 * Math.sin((u - 0.48) * Math.PI * 1.92);
          a.y += u < 0.48 ? -24 * sin : 18 * sin;
          a.armR -= sin * 93;
          a.face = u > 0.42 && u < 0.68 ? 1 : 0;
          a.propY -= sin * 60;
          break;
        case "bunny":
          a.s -= 0.06 * sin;
          a.y -= Math.max(0, -Math.cos(Math.PI * 2 * u)) * 97;
          a.earR += 18 * swing;
          a.earL -= 20 * swing;
          a.legL += 23 * sin;
          a.legR -= 23 * sin;
          break;
        case "penguin":
          a.x += swing * 191;
          a.legR -= 36 * sin;
          a.armL += 56 * sin;
          a.armR -= 56 * sin;
          a.head += swing * 14;
          break;
        case "bear":
          a.face = sin > 0.56 ? 1 : 0;
          a.head -= 12 * sin;
          a.armR -= 118 * sin;
          a.armL += 109 * sin;
          a.s += sin * 0.05;
          break;
        case "cat":
          a.y -= 78 * sin;
          a.x += sin * 162;
          a.s -= 0.07 * sin;
          a.propX += 65 * sin;
          a.armR -= 90 * sin;
          a.tail += 14 * swing;
          break;
      }
    }
    for (const k of Object.keys(a))
      if (typeof a[k] === "number") a[k] = Math.round(a[k] * 100) / 100;
    result.push(a);
  }
  return result;
}

async function theatre(index = 0, editing = false) {
  const actor = castNames[index],
    prev = current()?.actor === actor ? current() : null;
  const f = prev ? clone(prev) : freshFelt(actor);
  if (!editing) {
    delete f.h;
    delete f.title;
    delete f.transition;
  }
  const rig = await prepareFelt(actor);
  let tab = 0,
    frames = 12,
    tempo = 1,
    path = [],
    object = false,
    signature = false,
    hits = [],
    play = 0,
    drag = null;
  const ticket = modal(
    castTitles[index] + "  /  Puppet theatre",
    `<div class="playhouse"><div class="picture"><canvas id="marionette" width="1280" height="720" aria-label="Puppet stage"></canvas><div id="actionBar"></div><p id="prompt"></p></div><div class="switchboard"><div class="tabs" id="ways"></div><div id="knots"></div></div></div><div class="bottom">${btn("reset", "RotateCcw", "Reset", "flat")}<div class="push"></div>${editing ? "" : btn("again", "Camera", "Shoot again", "press")}<div id="poseOK"></div></div>`,
    {
      reset: () => {
        Object.assign(f, freshFelt(actor));
        path = [];
        signature = false;
        refresh();
      },
      way: (i) => {
        tab = i;
        refresh();
      },
      eyes: () => {
        f.face = (f.face + 1) % 4;
        refresh();
      },
      castMove: () => {
        signature = !signature;
        path = [];
        tab = 1;
        refresh();
      },
      target: () => {
        object = !object;
        path = [];
        refresh();
      },
      tempo: (i) => {
        tempo = i;
        refresh();
      },
      undoLine: () => {
        path = [];
        signature = false;
        refresh();
      },
      weather: (i) => {
        f.weather = i;
        refresh();
      },
      time: (i) => {
        f.lightSet = i;
        refresh();
      },
      preview: () => {
        if (play) {
          stopPreview();
          paint();
          return;
        }
        let seq = sequence();
        if (seq.length === 1 && f.weather)
          seq = Array.from({ length: 24 }, (_, i) => ({
            ...f,
            phase: (f.phase || 0) + i,
          }));
        let i = 0;
        paint(seq[0]);
        play = setInterval(() => {
          if (ticket !== session) return stopPreview();
          paint(seq[++i % seq.length]);
        }, 1000 / reel().fps);
        updateAction();
      },
      again: () => save(true),
      ok: () => save(false),
    },
    true,
    () => {
      stopPreview();
      closeSheet();
    },
  );
  $("#sheet").classList.add("proscenium");
  const canvas = $("#marionette"),
    g = canvas.getContext("2d");
  function sequence() {
    if (editing || !(tab === 1 || signature || path.length))
      return [{ ...f, phase: (f.phase || 0) + Number(!editing) }];
    return animateFelt(
      f,
      frames,
      tempo,
      path,
      object,
      signature,
      signature ? null : prev,
    );
  }
  function stopPreview() {
    const running = play;
    clearInterval(play);
    play = 0;
    if (session === ticket && running) updateAction();
  }
  async function save(again) {
    stopPreview();
    const shots = sequence();
    if (editing) {
      if (await transaction((p) => (p.frames[at] = shots[0]))) closeSheet();
      return;
    }
    if (again) f.phase = (f.phase || 0) + 1;
    if (await insert(again ? [clone(f)] : shots)) {
      closeSheet();
      if (again) return theatre(index);
      say(shots.length + " frames added");
    }
  }
  function paint(sample) {
    g.clearRect(0, 0, 1280, 720);
    hits = [];
    drawFelt(g, sample || f, rig, hits);
    if (sample) return;
    if (tab === 1 && path.length) {
      g.save();
      g.strokeStyle = "#fff";
      g.lineWidth = 6;
      g.shadowBlur = 6;
      g.shadowColor = "#452a1d";
      g.setLineDash([9, 11]);
      g.beginPath();
      path.forEach((q) => g.lineTo(q.x, q.y));
      g.stroke();
      g.restore();
    }
    if (tab === 2) {
      g.save();
      g.translate(f.lampX, f.lampY);
      g.lineWidth = 4;
      g.strokeStyle = "white";
      g.fillStyle = "#ffad30";
      g.shadowBlur = 10;
      g.shadowColor = "#88400a";
      g.beginPath();
      g.arc(0, 0, 16, 0, 7);
      g.fill();
      g.stroke();
      for (let i = 0; i < 8; i++) {
        g.rotate(Math.PI / 4);
        g.beginPath();
        g.moveTo(22, 0);
        g.lineTo(31, 0);
        g.stroke();
      }
      g.restore();
    }
  }
  function updateAction() {
    const n = sequence().length;
    $("#actionBar").innerHTML =
      btn(
        "preview",
        play ? "Pause" : "Play",
        play ? "Pause" : "Preview",
        "press",
      ) + `<b>${pad(n)} / ${(n / reel().fps).toFixed(2)}s</b>`;
    $("#poseOK").innerHTML = btn(
      "ok",
      "Check",
      editing ? "Apply" : n === 1 ? "Insert pose" : "Insert " + n,
      "hot",
    );
  }
  function refresh() {
    stopPreview();
    $("#ways").innerHTML = ["Pose", "Motion", "Lighting"]
      .map((s, i) =>
        editing && i === 1
          ? ""
          : btn("way:" + i, "", s, i === tab ? "active" : ""),
      )
      .join("");
    const knob = (key, name, min, max, val = Math.round(f[key])) =>
      `<div class="setting"><span>${name}</span>${slider(key, val, min, max, name)}<b id="m-${key}">${val}</b></div>`;
    const choices = (key, list, v) =>
      `<div class="actChoices">${list.map((s, i) => btn(key + ":" + i, "", s, i === v ? "hot" : "press")).join("")}</div>`;
    $("#knots").innerHTML =
      tab === 0
        ? label("Expression") +
          btn(
            "eyes",
            "Eye",
            ["Look", "Blink", "Wink", "Surprise"][f.face],
            "press",
          ) +
          knob("s", "Size", 40, 119, Math.round(100 * f.s)) +
          knob("head", "Head", -27, 27) +
          knob("armL", "Left", -35, 121) +
          knob("armR", "Right", -121, 35) +
          (rig.parts.tail ? knob("tail", "Tail", -29, 29) : "") +
          (editing
            ? ""
            : label("Signature move") +
              btn("castMove", "Play", specialties[index], "press"))
        : tab === 1
          ? label("Trace a path") +
            `<div class="actChoices">${btn("target", "Crosshair", object ? "Prop" : castTitles[index], "press") + btn("undoLine", "RotateCcw", "Clear", "flat")}</div>` +
            knob("count", "Frames", 2, 36, frames) +
            label("Timing") +
            choices("tempo", tempos, tempo) +
            label("Signature move") +
            btn(
              "castMove",
              "Play",
              specialties[index],
              signature ? "hot" : "press",
            )
          : label("Light box") +
            choices("time", clocks, f.lightSet) +
            knob("power", "Power", 0, 100) +
            knob("warmth", "Warmth", 0, 100) +
            knob("soft", "Softness", 0, 100) +
            knob("depth", "Focus", 0, 100) +
            knob("tilt", "Tilt shift", 0, 100) +
            knob("grain", "Grain", 0, 100) +
            choices("weather", weather, f.weather);
    $("#prompt").textContent =
      tab === 0
        ? "Drag a paw, head, ear or prop. Tap the eyes to blink."
        : tab === 1
          ? "Draw a line on stage. Preview the path or animate between poses."
          : "Drag the sun to move the light. Motion brings the weather to life.";
    paint();
    updateAction();
  }
  slide = (key, val) => {
    stopPreview();
    if (key === "count") frames = val;
    else f[key] = key === "s" ? val / 100 : val;
    $("#m-" + key).textContent = val;
    paint();
    updateAction();
  };
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: clamp(Math.round(((e.clientX - r.left) * 1280) / r.width), 0, 1280),
      y: clamp(Math.round(((e.clientY - r.top) * 720) / r.height), 0, 720),
    };
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    stopPreview();
    paint();
    const q = point(e);
    canvas.setPointerCapture(e.pointerId);
    if (tab === 1) {
      signature = false;
      path = [q];
      drag = { key: "path" };
      paint();
      return;
    }
    if (tab === 2) {
      drag = { key: "lamp" };
      f.lampX = q.x;
      f.lampY = q.y;
      paint();
      return;
    }
    const hit = hits.reverse().find(({ p, inv }) => {
      const v = inv.transformPoint(q),
        a = (v.x - p.x) / p.w,
        b = (v.y - p.y) / p.h;
      return (
        a >= 0 &&
        a <= 1 &&
        b >= 0 &&
        b <= 1 &&
        (a - 0.5) ** 2 + (b - 0.5) ** 2 < 0.31
      );
    });
    const key = hit?.key || "body";
    drag = { q, key, orig: clone(f), hit };
    if (key === "eye") {
      drag = null;
      f.face = (f.face + 1) % 4;
      refresh();
    }
  };
  canvas.onpointermove = (e) => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    const { x, y } = point(e),
      { key, q, orig, hit } = drag;
    if (key === "path") {
      if (Math.hypot(path.at(-1).x - x, path.at(-1).y - y) > 5)
        path.push({ x, y });
      paint();
      return;
    }
    if (key === "lamp") {
      f.lampX = x;
      f.lampY = y;
    } else if (key === "prop") {
      f.propX = clamp(orig.propX + x - q.x, 35, 1245);
      f.propY = clamp(orig.propY + y - q.y, 35, 685);
    } else if (key === "body") {
      f.x = clamp(orig.x + x - q.x, 74, 1206);
      f.y = clamp(orig.y + y - q.y, 170, 704);
    } else {
      const { px, py } = hit.p;
      const angle = (v) => {
        const o = hit.inv.transformPoint(v);
        return Math.atan2(o.y - py, o.x - px);
      };
      const delta =
        ((((angle({ x, y }) - angle(q)) * 180) / Math.PI + 540) % 360) - 180;
      const [lo, hi] =
        key === "armL" ? [-35, 121] : key === "armR" ? [-121, 35] : [-27, 27];
      f[key] = clamp(Math.round(orig[key] + delta), lo, hi);
    }
    paint();
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = null;
    refresh();
  };
  refresh();
}

// An editable example. Every movement is stored as the same joint data as a hand pose.
function parade() {
  const p = blank("Five little visitors");
  const shots = [
    ["fox", "A butterfly catches the fox by surprise.", 0, 4],
    ["bunny", "The rabbit leaps after a carrot.", 1, 0],
    ["penguin", "Slide across the snow to catch a fish.", 1, 1],
    ["bear", "The bear winds down by the fire.", 2, 0],
    ["cat", "The kitten pounces on a ball of yarn.", 1, 4],
  ];
  p.fps = 10;
  p.frames = [];
  for (const [actor, line, time, sky] of shots) {
    const pose = freshFelt(actor);
    Object.assign(pose, {
      lightSet: time,
      weather: sky,
      s: 0.87,
      depth: 15,
      grain: 9,
      y: 624,
      x: actor === "cat" ? 520 : 610,
    });
    if (actor === "bear") {
      pose.warmth = 67;
      pose.power = 54;
    }
    const seq = animateFelt(pose, 20, 1, [], false, true);
    for (const [i, f] of seq.entries()) {
      const a = (Math.PI * i) / 19;
      f.propX = Math.round(985 - 121 * Math.sin(a));
      f.propY = Math.round(264 + 59 * Math.cos(a * 2));
      if (actor === "cat") {
        f.propY = 538;
        f.propX = Math.round(1010 - 180 * Math.sin(a));
      }
      if (actor === "penguin") {
        f.propX = Math.round(1034 + 50 * Math.cos(a));
        f.propY = Math.round(242 + 45 * Math.sin(a * 2));
      }
      if (actor === "cat" && i >= 16) f.face = 0;
      if ((actor === "bunny" || actor === "cat") && i === 14) f.face = 2;
    }
    p.frames.push(...seq);
    p.beats.push({ line, seconds: 2 });
  }
  const cue = (i, start, gain, repeat = false) => {
    const [cue, name, out] = foleyCues[i];
    return { cue, name, out, start, in: 0, gain, repeat, muted: false };
  };
  p.tracks = [
    cue(2, 0, 42, true),
    cue(1, 0.82, 68),
    cue(0, 3.46, 73),
    cue(1, 4.14, 64),
    cue(1, 5.09, 57),
    cue(0, 6.18, 32),
    cue(1, 8.53, 43),
    cue(0, 9.19, 57),
  ];
  return p;
}
