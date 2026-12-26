// The ride and its controls belong to this view only. No pose is written to SQLite.
Object.assign(ICONS, {
  Mask: '<path d="M4 6.5q8-2 16 0 1.5.5 1.5 2v5q0 3-3 3h-2q-1.5 0-2.5-1.5l-1.3-2a.8.8 0 0 0-1.4 0L10 15q-1 1.5-2.5 1.5h-2q-3 0-3-3v-5q0-1.5 1.5-2Z"/><path d="M6 10h2m8 0h2M7 20h2q3-2 6 0h2"/>',
  Bearing: '<circle cx="12" cy="12" r="9"/><path d="m12 6 4 11-4-2-4 2Z"/>',
});
function DiveRig(cam, glass, objects, school, followed, reset) {
  const { sin, cos, atan2, PI } = Math;
  let before = null,
    fish = null,
    index = 0,
    anchor = null,
    quiet = false,
    resting = false,
    pointers = null;
  let yaw = 0,
    pitch = 0,
    lookX = 0,
    lookY = 0,
    heading = 0,
    tilt = 0,
    initialized = false,
    elapsed = 0;
  const at = new T.Vector3(),
    eye = new T.Vector3(),
    aim = new T.Vector3();
  const gap = (a, b) => atan2(sin(a - b), cos(a - b));
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
  const counter = (n) => String(n).padStart(2, "0");
  const info = () => tr(labels[fish.kind]);
  function launch() {
    if (!school().length) {
      notify("Add a swimmer in Fish to start a dive.");
      return;
    }
    const hit = followed();
    before = { zen, paused, focus: document.activeElement };
    zen = true;
    resting = paused;
    anchor = reset();
    notify("");
    if (hit && school().includes(hit)) ride(school().indexOf(hit));
    else pick();
  }
  function uncover() {
    if (fish) fish.m.visible = true;
    fish = null;
    glass.style.cursor = "";
    pointers = null;
    quiet = false;
    $("#hud").inert = false;
    document.body.classList.remove("quietDive", "headTurned");
  }
  function exit() {
    if (!before) return;
    uncover();
    const last = before;
    before = null;
    zen = last.zen;
    paused = last.paused;
    reset(anchor);
    document.body.classList.remove("diving", "onBoard", "selectFish");
    hud();
    if (last.focus?.matches?.("[data-act]"))
      $('[data-act="' + last.focus.dataset.act + '"]')?.focus({ preventScroll: true });
  }
  // Link similar-looking members of a school to an individual in the rail.
  // Only one marker is drawn so a densely planted tank stays readable.
  let highlighted = 0;
  function mark(i = highlighted) {
    const tag = $(".diveTag"),
      rail = $(".diveRail"),
      f = school()[i];
    if (!tag || !rail || !f || fish || !before) return;
    if (highlighted !== i) rail.children[highlighted]?.removeAttribute("data-shown");
    highlighted = i;
    rail.children[i]?.setAttribute("data-shown", "");
    const pos = at.copy(f.m.position).project(cam);
    const h = glass.clientHeight,
      w = glass.clientWidth;
    const tall = f.kind === "seahorse" || f.kind === "jelly";
    const radius =
      (f.len * h * 0.5 * cam.projectionMatrix.elements[5]) / Math.max(1, cam.position.z - f.m.position.z);
    tag.textContent = counter(i + 1);
    tag.style.left = clamp((pos.x + 1) * 0.5 * w, 21, w - 21) + "px";
    tag.style.top =
      clamp((1 - pos.y) * 0.5 * h - Math.max(22, radius * (tall ? 0.54 : 0.31)), 51, h - 104) + "px";
  }
  function pick() {
    uncover();
    if (!school().length) return exit();
    if (!school()[index]) index = 0;
    paused = true;
    document.body.classList.add("diving", "selectFish");
    document.body.classList.remove("onBoard");
    hud();
    const rail = $(".diveRail"),
      item = rail?.children[index];
    if (item) {
      highlighted = index;
      $(".diveTag").onclick = () => ride(highlighted);
      let autoScroll = null;
      for (const [i, el] of Array.from(rail.children).entries()) {
        el.onfocus = () => {
          mark(i);
          autoScroll = i;
        };
        el.onpointerenter = (e) => {
          if (e.pointerType === "mouse") mark(i);
        };
      }
      rail.scrollLeft = item.offsetLeft - (rail.clientWidth - item.clientWidth) * 0.5;
      item.focus({ preventScroll: true });
      const release = () => {
        autoScroll = null;
      };
      rail.addEventListener("pointerdown", release, { passive: true });
      rail.addEventListener("wheel", release, { passive: true });
      let last = rail.scrollLeft;
      rail.onscroll = () => {
        if (!before || fish || Math.abs(rail.scrollLeft - last) < 1) return;
        last = rail.scrollLeft;
        if (autoScroll !== null && rail.children[autoScroll] === document.activeElement) {
          mark(autoScroll);
          autoScroll = null;
          return;
        }
        const center = last + rail.clientWidth * 0.5;
        let best = Infinity,
          n = 0;
        Array.from(rail.children).forEach((el, i) => {
          const dist = Math.abs(center - (el.offsetLeft + el.clientWidth * 0.5));
          if (dist < best) {
            n = i;
            best = dist;
          }
        });
        mark(n);
      };
    }
  }
  // Pick an open route past a neighbor. Allow space for the head and snout,
  // so large animals and tall planting do not block the whole first frame.
  let route = 0;
  function course(f) {
    const p = f.m.position;
    let best = Infinity,
      bearing = f.angle;
    function rate(dx, dz, dy, base) {
      const d = Math.hypot(dx, dz);
      if (d < 0.01) return;
      const a = atan2(-dz, dx),
        u = dx / d,
        v = dz / d;
      let cost =
        base + 0.46 * Math.abs(d - 2.75) + Math.abs(dy + 0.18 * d) * 0.86 + 0.22 * Math.abs(gap(a, f.angle));
      cost += Math.max(0, Math.abs(p.z + v * 1.55) - 1.64) * 1.2;
      cost += Math.max(0, Math.abs(p.x + u * 1.6) - 2.6) * 0.8;
      for (const plant of objects.values()) {
        const x = plant.position.x - p.x,
          z = plant.position.z - p.z;
        const along = x * u + z * v;
        if (along < 0.05 || along > Math.min(d, 2.45)) continue;
        const scale = plant.scale.x;
        const h = plant.position.y + scale * 1.24 - p.y + along * 0.24;
        const overlap = scale * 0.48 + 0.1 - Math.abs(x * v - z * u);
        if (h > 0 && overlap > 0) cost += Math.min(1, h * 2) * overlap * 4;
      }
      for (const b of school()) {
        if (b === f) continue;
        const q = b.m.position,
          x = q.x - p.x,
          z = q.z - p.z,
          t = x * u + z * v;
        if (t < 0.01 || t >= 1.35 + f.len * 0.4) continue;
        const near = Math.hypot(x * v - z * u, q.y - p.y + 0.16 * t);
        cost += Math.max(0, b.len * 0.47 + 0.3 - near) * 2.8;
      }
      if (cost < best) {
        best = cost;
        bearing = a;
      }
    }
    for (const b of school()) {
      if (b === f) continue;
      const q = b.m.position,
        x = q.x - p.x,
        z = q.z - p.z;
      if (Math.hypot(x, z) < 1.08 + f.len * 0.38) continue;
      rate(x + b.v.x * 0.34, z + b.v.z * 0.34, q.y - p.y, -0.25 * b.len);
    }
    for (let j = 0; j < 12; j++) rate(2.7 * cos((j * PI) / 6), 2.7 * sin((j * PI) / 6), -0.44, 1.95);
    return bearing;
  }
  function ride(next) {
    const current = school()[next];
    if (!current) return;
    uncover();
    index = next;
    fish = current;
    current.m.visible = false;
    paused = resting;
    elapsed = 0;
    route = course(fish);
    if (!paused && fish.kind !== "jelly" && fish.kind !== "seahorse") {
      fish.angle = route;
      fish.m.rotation.y = route;
      fish.sign = cos(route) < 0 ? -1 : 1;
    }
    yaw = pitch = lookX = lookY = 0;
    initialized = false;
    document.body.classList.add("diving", "onBoard");
    document.body.classList.remove("selectFish");
    hud();
    if (!reduced)
      glass.animate(
        [
          { opacity: 0.12, filter: "blur(7px)" },
          { opacity: 1, filter: "blur(0px)" },
        ],
        { duration: 480, easing: "ease-out" },
      );
  }
  function step(n) {
    const total = school().length;
    if (total > 1) ride((index + n + total) % total);
  }
  function center() {
    lookX = lookY = 0;
    document.body.classList.remove("headTurned");
  }
  function look(x, y) {
    lookX = x;
    lookY = clamp(y, -1, 1.27);
    document.body.classList.toggle("headTurned", Math.abs(gap(lookX, 0)) + Math.abs(lookY) > 0.035);
  }
  function quietMode(on) {
    quiet = on;
    document.body.classList.toggle("quietDive", on);
    $("#hud").inert = on;
  }
  function action(a, k) {
    if (a === "dive") return launch();
    if (!before) return;
    if (a === "diveExit") return exit();
    if (a === "ride") return ride(+k);
    if (!fish) return;
    if (a === "divePick") return pick();
    if (a === "diveNext") return step(1);
    if (a === "divePrev") return step(-1);
    if (a === "diveCenter") return center();
    if (a === "divePause") {
      resting = paused = !paused;
      const old = $('[data-act="divePause"]'),
        active = document.activeElement === old;
      old.outerHTML = pauseButton();
      if (active) $('[data-act="divePause"]').focus({ preventScroll: true });
    }
  }
  const pauseButton = () => tool("divePause", paused ? "Play" : "Pause", paused ? "Resume" : "Pause");
  function overlay() {
    $("#hud").inert = quiet;
    const count = school().length;
    const back = tool("diveExit", "ArrowLeft", "Leave the water");
    if (!fish) {
      const rail = school()
        .map((f, i) => {
          const name = tr(labels[f.kind]);
          return btn(
            "ride:" + i,
            thumb(f.kind) + "<em>" + counter(i + 1) + "</em><b>" + esc(name) + "</b>",
            "",
            "diveCard",
            counter(i + 1) + " · " + name,
          );
        })
        .join("");
      return (
        '<span class="diveTag" aria-hidden="true"></span><div class="diveTop">' +
        back +
        "<b>" +
        esc(tr(habitats[state.theme])) +
        "</b></div>" +
        '<div class="divePicker"><h2>' +
        esc(tr("Whose eyes?")) +
        "</h2><p>" +
        esc(tr("Tap a swimmer in the water or choose below.")) +
        '</p><div class="diveRail">' +
        rail +
        "</div></div>"
      );
    }
    const switcher = btn(
      "divePick",
      thumb(fish.kind) +
        "<span><small>" +
        esc(tr("Fish view")) +
        " &nbsp; " +
        counter(index + 1) +
        " / " +
        counter(count) +
        "</small><strong>" +
        esc(info()) +
        "</strong></span>" +
        icon("ChevronUp", 14),
      "",
      "myFish",
      "Choose another swimmer",
    );
    return (
      '<div class="diveTop">' +
      back +
      '<div class="diveTools">' +
      tool("diveCenter", "Bearing", "Look ahead") +
      tool("photo", "Camera", "Save picture") +
      pauseButton() +
      "</div></div>" +
      '<div class="diveBottom"><div class="diveHelp">' +
      esc(tr("Drag to look around · Tap to hide controls")) +
      '</div><div class="diveSwitch" aria-live="polite">' +
      (count > 1 ? tool("divePrev", "ChevronLeft", "Previous swimmer") : "") +
      switcher +
      (count > 1 ? tool("diveNext", "ChevronRight", "Next swimmer") : "") +
      "</div></div>"
    );
  }
  function start(e) {
    if (pointers || !e.isPrimary) return;
    pointers = { x: e.clientX, y: e.clientY, id: e.pointerId, yaw: lookX, pitch: lookY, moved: false };
    glass.setPointerCapture(e.pointerId);
  }
  function move(e) {
    const p = pointers;
    if (!p && !fish && e.pointerType === "mouse") {
      const i = hitAt(e);
      glass.style.cursor = i === -1 ? "" : "pointer";
      if (i !== -1) mark(i);
    }
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < 5) return;
    p.moved = true;
    if (fish) {
      const sensitivity = 2.22 / Math.max(280, Math.min(glass.clientHeight, glass.clientWidth));
      look(p.yaw + dx * sensitivity, p.pitch + dy * sensitivity);
    }
  }
  function end(e) {
    const p = pointers;
    if (!p || p.id !== e.pointerId) return;
    pointers = null;
    if (p.moved || e.type !== "pointerup") return;
    if (fish) return quietMode(!quiet);
    const hit = hitAt(e);
    if (hit !== -1) ride(hit);
  }
  function hitAt(e) {
    const spot = point(e, glass);
    let hit = -1,
      nearest = Infinity;
    const h = glass.clientHeight,
      w = glass.clientWidth;
    school().forEach(({ m, len, kind }, i) => {
      const here = at.copy(m.position).project(cam);
      const height =
        (len * h * 0.5 * cam.projectionMatrix.elements[5]) / Math.max(1, cam.position.z - m.position.z);
      const tall = kind === "seahorse" || kind === "jelly";
      const dist = Math.hypot(
        ((here.x - spot.x) * w * 0.5) / Math.max(22, height * (tall ? 0.31 : 0.51)),
        ((here.y - spot.y) * h * 0.5) / Math.max(22, height * (tall ? 0.53 : 0.29)),
      );
      if (dist < 1.12 && dist < nearest) {
        nearest = dist;
        hit = i;
      }
    });
    return hit;
  }
  function keys(e) {
    if (!before || busy || opened() || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      exit();
      return;
    }
    if (!fish) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const n = school().length;
        const i = (highlighted + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
        const tile = $(".diveRail").children[i];
        tile.focus({ preventScroll: true });
        tile.scrollIntoView({ block: "nearest", inline: "nearest" });
        mark(i);
      }
      return;
    }
    if (e.key === "Tab" && quiet) quietMode(false);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
    if (e.key.toLowerCase() === "h") quietMode(!quiet);
    if (e.key.toLowerCase() === "r") center();
    if (e.key === " " && !e.target.closest?.("[data-act]")) {
      e.preventDefault();
      action("divePause");
    }
  }
  document.addEventListener("keydown", keys);
  // Keep a gentle turning radius on the selected animal, even when the school
  // changes direction. Other inhabitants keep their own flocking behavior.
  function steer(f, goal, dt, bound) {
    elapsed += dt;
    if (f.kind === "seahorse" || f.kind === "jelly") return;
    const p = f.m.position,
      speed = clamp(goal.length(), 0.32, 0.88),
      turnX = Math.min(2.68, bound * 0.76);
    const across = Math.abs(p.x) / turnX;
    const towardBank = Math.sign(p.x) === f.sign;
    if (towardBank && across > 0.85) f.sign *= -1;
    const lane = f.sign * (0.69 + 0.18 * sin(0.5 * elapsed + f.phase));
    const x = f.sign * Math.max(0.25, turnX - p.x * f.sign);
    const z = lane - p.z;
    const desired = atan2(-z, x);
    const error = gap(desired, f.angle);
    const turn = 0.53 * clamp((elapsed - 0.55) * 0.68, 0.07, 1) * dt;
    const dir = f.angle + clamp(error, -turn, turn);
    const rate = speed * (0.36 + 0.64 * Math.max(0, cos(error)));
    goal.x = rate * cos(dir);
    goal.z = -rate * sin(dir);
    goal.y = clamp(goal.y, -0.32, 0.32);
    f.angle = dir;
    f.v.copy(goal);
  }
  function camera(dt) {
    const f = fish,
      m = f.m;
    const drifting = f.kind === "jelly";
    const facing = drifting ? route + 0.23 * sin(elapsed * 0.39) : m.rotation.y;
    const angle = drifting ? -0.11 : clamp(m.rotation.z * 0.59 - 0.14, -0.38, 0.13);
    eye.copy(m.userData.eye).multiply(m.scale).applyQuaternion(m.quaternion).add(m.position);
    if (!initialized) {
      heading = facing;
      tilt = angle;
      cam.position.copy(eye);
      initialized = true;
    }
    heading += clamp(gap(facing, heading) * ease(4.2, dt), -0.72 * dt, 0.72 * dt);
    tilt += (angle - tilt) * ease(3.1, dt);
    cam.position.lerp(eye, ease(18, dt));
    const response = reduced ? 1 : ease(15, dt);
    yaw += gap(lookX, yaw) * response;
    pitch += (lookY - pitch) * response;
    const y = clamp(tilt + pitch, -1.4, 1.4),
      x = heading + yaw;
    aim.set(cos(y) * cos(x), sin(y), -cos(y) * sin(x)).add(cam.position);
    cam.lookAt(aim);
  }
  return {
    get active() {
      return !!before;
    },
    get picking() {
      return !!before && !fish;
    },
    get fish() {
      return fish;
    },
    get quiet() {
      return quiet;
    },
    get index() {
      return index;
    },
    get direction() {
      return { yaw, pitch };
    },
    get still() {
      return (
        !fish ||
        (initialized &&
          Math.abs(gap(lookX, yaw)) + Math.abs(lookY - pitch) < 0.0002 &&
          cam.position.distanceToSquared(eye) < 1e-7 &&
          Math.abs(
            gap(fish.kind === "jelly" ? route + 0.23 * sin(elapsed * 0.39) : fish.m.rotation.y, heading),
          ) < 0.0002)
      );
    },
    overlay,
    action,
    start,
    move,
    end,
    camera,
    steer,
    exit,
    mark,
  };
}

// The back reef already has mature growth. Continue it around the unobserved
// three sides, reusing geometry and material without changing the saved layout.
function DiveBanks(scene, height) {
  const group = new T.Group();
  group.visible = false;
  scene.add(group);
  function show(visible, width, theme, items, reef) {
    group.visible = visible;
    if (!visible || group.children.length || !reef.children.length) return;
    const random = rng(700 + theme);
    const samples = [...items.values()].filter(
      (m) =>
        /^(fern|stone|grass|red|lava|fan|tube|kelp|bamboo|sword|whip|table|brain|moss)$/.test(
          m.userData.piece,
        ) && m.children[0].geometry.attributes.position.count < 47000,
    );
    const radius = width * 0.5 + 0.42;
    function place(source, a, depth, s) {
      const base = source.children[0];
      const m = new T.Mesh(base.geometry, base.material);
      const x = Math.cos(a) * (radius + depth),
        z = Math.sin(a) * (3.66 + depth);
      m.position.set(x, height(x, z) - s * 0.075, z);
      m.rotation.y = random() * 6.28;
      m.scale.set(s * (0.86 + random() * 0.38), s, s);
      m.receiveShadow = true;
      m.updateMatrix();
      m.matrixAutoUpdate = false;
      group.add(m);
    }
    for (let i = 0; i < 28; i++) {
      const a = -0.59 + (i + random() * 0.55) * 0.16;
      const b = reef.children[(i * 7 + 3) % reef.children.length];
      const wave = 0.68 + 0.23 * Math.sin(a * 6.3) + 0.2 * random();
      place(b, a, 0.85 + random() * 1.08, (theme === 13 ? 1.44 : 3.35) * wave);
      if (!samples.length) continue;
      const o = samples[Math.floor(random() * samples.length)];
      place(o, a - 0.08, random() * 0.49, clamp(o.scale.x, 0.78, 2.2) * (0.68 + 0.52 * random()) * wave);
    }
  }
  return { show, clear: () => group.clear() };
}
