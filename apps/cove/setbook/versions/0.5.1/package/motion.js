// The rig uses centimetres. X points forward, Y up, Z across the shoulders.
(() => {
  'use strict';
  const { t, h, icon, on, $ } = SB;
  const families = {
    squat: 'squat front-squat goblet kb-squat air-squat db-squat',
    split: 'lunge reverse-lunge db-lunge db-reverse split bar-split',
    hinge: 'rdl db-rdl kb-rdl deadlift db-deadlift kb-deadlift sumo good-morning',
    row: 'db-row one-row row reverse-row kbell-row',
    press: 'db-press overhead seated-press',
    bench: 'bench db-bench floor-press close-bench',
    raise: 'lateral front-raise seated-lateral',
    curl: 'curl hammer bb-curl ez-curl',
    shrug: 'shrug bb-shrug',
    calf: 'db-calf body-calf',
    bridge: 'bridge one-bridge band-bridge',
    push: 'pushup wide-pushup knee-pushup diamond high-plank plank kneeling-plank',
    core: 'dead-bug leg-raise',
    jack: 'jumping-jack',
  };
  const motion = new Map(
    Object.entries(families).flatMap(([group, keys]) => keys.split(' ').map((k) => [k, group])),
  );
  SB.motion = motion;
  const rad = Math.PI / 180;
  const sin = (a) => Math.sin(rad * a),
    cos = (a) => Math.cos(rad * a);
  const add = ([x, y, z], dx, dy, dz = 0) => [x + dx, y + dy, z + dz];
  const mix = (a, b, p) => a.map((n, i) => n + (b[i] - n) * p);
  const limb = (a, length, angle, side = 0) =>
    add(a, length * sin(angle) * cos(side), length * cos(angle), length * sin(angle) * sin(side));
  // Two equal segments and a bend preference. The point stays on the bend plane.
  function joint(a, b, length, bend = 1) {
    const [x, y, z] = b.map((v, i) => v - a[i]),
      mid = mix(a, b, 0.5);
    const r =
      (Math.sqrt(Math.max(0, length ** 2 - (x * x + y * y + z * z) / 4)) * bend) / (Math.hypot(x, y) || 1);
    return add(mid, -y * r, x * r);
  }
  function pose(id, p, s) {
    const group = motion.get(id),
      seated = id.startsWith('seated-'),
      wide = id === 'sumo';
    const lunge = group === 'split',
      squat = group === 'squat',
      hinge = group === 'hinge',
      row = group === 'row';
    const rack = ['squat', 'bar-split', 'good-morning'].includes(id);
    const jack = group === 'jack',
      calf = group === 'calf';
    const depth = (hinge && id.includes('deadlift')) || wide ? 1 : 0;
    const step = lunge ? (id.includes('split') ? 1 : Math.min(1, p * 2.4)) : 0;
    const offset = id.includes('reverse') ? -36 : 36;
    const lift = calf ? 8 * p : jack ? 8 * Math.sin(Math.PI * p) : 0;
    let ankle = [lunge ? (offset + s * 36) * step : 0, 7 + lift, s * (wide ? 29 : jack ? 12 + 32 * p : 13)];
    let hip = [0, 92 + lift, s * 10],
      lean = 0;
    if (seated) {
      hip = [-20, 50, s * 10];
      ankle = [24, 7, s * 12];
    }
    if (squat) {
      hip = [-23 * p, 92 - 44 * p, s * 10];
      lean = 32 * p;
    }
    if (lunge) {
      hip = [offset * step, 92 - 43 * p, s * 10];
      lean = 9 * p;
      if (s < 0) ankle = add(ankle, -6 * step, 10 * step);
    }
    if (hinge || row) {
      const u = row ? 1 : p;
      hip = [-27 * u, 92 - (14 + 19 * depth) * u, s * 10];
      lean = (row ? 62 : 66 - depth * 11) * u;
    }
    if (jack) hip[1] -= 9 * p * p;
    let knee = joint(hip, ankle, 43);
    let shoulder = add(limb(hip, 51, lean), 0, group === 'shrug' ? 6 * p : 0, s * 9);
    let elbow = limb(shoulder, 29, 174, s * 24),
      hand = limb(elbow, 26, 174, s * 14);
    if (rack || id === 'front-squat') {
      hand = add(shoulder, rack ? -7 : 6, 4, s * 12);
      elbow = add(shoulder, rack ? -14 : 23, -17, s * 8);
    } else if (['goblet', 'kb-squat'].includes(id)) {
      hand = add(shoulder, 18, -3, -s * 12);
      elbow = add(shoulder, 11, -25, -s * 4);
    } else if (id === 'air-squat') {
      elbow = limb(shoulder, 29, 170 - p * 78);
      hand = limb(elbow, 26, 165 - p * 79);
    } else if (hinge) {
      hand = add(shoulder, -5 * p, -54, s * 3);
      if (id.startsWith('kb-')) hand[2] = s * 6;
      elbow = mix(shoulder, hand, 0.54);
    } else if (row) {
      elbow = limb(shoulder, 29, 180 + 75 * p);
      hand = add(elbow, 4, -26);
      if (s < 0 && ['one-row', 'kbell-row'].includes(id)) {
        hand = add(knee, 0, 6);
        elbow = joint(shoulder, hand, 29, -1);
      }
    } else if (group === 'curl') {
      elbow = limb(shoulder, 29, 176 - 9 * p);
      hand = limb(elbow, 26, 173 - 138 * p);
    } else if (group === 'press') {
      elbow = limb(shoulder, 29, 117 - 109 * p, s * 75);
      hand = limb(elbow, 26, 9 - 22 * p, s * 68);
      if (id === 'overhead') {
        hand[2] = s * 29;
        hand[0] = shoulder[0] + 14 - 13 * p;
        elbow = joint(shoulder, hand, 28, 1);
      }
    } else if (group === 'raise' || jack) {
      const a = 172 - p * (jack ? 153 : 80),
        side = id === 'front-raise' ? 0 : s * 83;
      elbow = limb(shoulder, 29, a, side);
      hand = limb(elbow, 26, a - 9, side);
    }
    if (group === 'bench') {
      const y = id === 'floor-press' ? 11 : 50;
      hip = [24, y, s * 10];
      shoulder = [-27, y, s * 18];
      lean = -90;
      ankle = [id === 'floor-press' ? 84 : 70, 7, s * 21];
      knee = joint(hip, ankle, 43);
      const spread = id === 'close-bench' ? 6 : 20;
      hand = add(shoulder, 13 - 12 * p, 14 + (40 - spread * 0.16) * p, s * spread);
      const mid = mix(shoulder, hand, 0.5),
        r = Math.sqrt(Math.max(0, 28 ** 2 - ((hand[1] - y) ** 2 + spread ** 2 + (hand[0] + 27) ** 2) / 4));
      const tilt = Math.atan2(spread, hand[1] - y);
      elbow = add(mid, 0, -r * Math.sin(tilt), s * r * Math.cos(tilt));
    }
    if (group === 'push') {
      const kneel = id.includes('knee'),
        low = id === 'plank' || id === 'kneeling-plank';
      const elevation = low ? 31 : 55 - (id.includes('plank') ? 0 : 36 * p);
      // Static holds get a time marker below, without moving the planted joints.
      const base = kneel ? -51 : -78;
      const a = Math.acos((elevation - 7) / (kneel ? 94 : 137)) / rad;
      if (kneel) {
        knee = [base, 7, s * 11];
        ankle = add(knee, -42, 3);
        hip = limb(knee, 43, a);
      } else {
        ankle = [base, 7, s * 11];
        knee = limb(ankle, 43, a);
        hip = limb(knee, 43, a);
      }
      shoulder = add(limb(hip, 51, a), 0, 0, s * 8);
      lean = a + 11;
      hand = [kneel ? 30 : 48, 5, s * (id === 'diamond' ? 5 : id === 'wide-pushup' ? 39 : 23)];
      elbow = joint(shoulder, hand, 27, -1);
      if (low) {
        elbow = add(shoulder, 0, -26);
        hand = add(elbow, 26, 0);
      }
    }
    if (group === 'bridge' || group === 'core') {
      shoulder = [-38, 10, s * 18];
      lean = -90;
      if (group === 'bridge') {
        const a = 30 * p;
        hip = add(shoulder, 51 * cos(a), 51 * sin(a), -8 * s);
        lean = -90 - a;
        ankle = [73, 7, s * 12];
        knee = joint(hip, ankle, 43);
        if (id === 'one-bridge' && s === 1) {
          knee = limb(hip, 43, 50);
          ankle = limb(knee, 43, 50);
        }
        elbow = add(shoulder, 28, -4, s * 6);
        hand = add(elbow, 26, -1, s * 5);
      } else {
        hip = [13, 10, s * 10];
        if (id === 'dead-bug') {
          knee = limb(hip, 43, s === 1 ? p * 82 : 0);
          ankle = limb(knee, 43, 90);
          elbow = limb(shoulder, 29, s === -1 ? -85 * p : 0);
          hand = limb(elbow, 26, s === -1 ? -85 * p : 0);
        } else {
          knee = limb(hip, 43, 84 - 78 * p);
          ankle = limb(knee, 43, 84 - 78 * p);
          elbow = add(shoulder, 28, -4, s * 6);
          hand = add(elbow, 26, -1, s * 5);
        }
      }
    }
    return { ankle, knee, hip, shoulder, elbow, hand, lean };
  }
  const ink = '#14243c',
    cream = '#fff8df',
    gold = '#ffcb36',
    blue = '#1a52b6',
    red = '#dc3825';
  function paint(canvas, id, p, front) {
    const ctx = canvas.getContext('2d'),
      group = motion.get(id),
      eq = SB.exercise(id).equipment;
    const near = pose(id, p, 1),
      far = pose(id, p, -1);
    const floor = ['push', 'bench', 'bridge', 'core'].includes(group);
    const tall = ['jack', 'press'].includes(group);
    const scale = floor ? 1.55 : tall ? 1.03 : 1.31;
    const angle = front ? 86 : 17;
    const project = ([x, y, z]) => [
      210 + scale * (x * cos(angle) + z * sin(angle)),
      245 - scale * (y + 0.09 * x * sin(angle) - 0.09 * z * cos(angle)),
    ];
    ctx.setTransform(canvas.width / 420, 0, 0, canvas.height / 270, 0, 0);
    ctx.clearRect(0, 0, 420, 270);
    const disk = (a, r, color, outline = ink) => {
      const [x, y] = project(a);
      ctx.beginPath();
      ctx.arc(x, y, r * scale, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      if (outline) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };
    const stroke = (a, b, w, color) => {
      ctx.beginPath();
      ctx.moveTo(...project(a));
      ctx.lineTo(...project(b));
      ctx.lineWidth = w * scale;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    function shape(a, b, r, v, color) {
      const [x, y] = project(a),
        [X, Y] = project(b),
        d = Math.atan2(Y - y, X - x);
      ctx.beginPath();
      ctx.arc(x, y, r * scale, d + Math.PI / 2, d + Math.PI * 1.5);
      ctx.arc(X, Y, v * scale, d - Math.PI / 2, d + Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    function stripe(a, b, ratio, width, color, thickness = 3) {
      const [x, y] = project(mix(a, b, ratio));
      const [u, v] = project(a),
        [X, Y] = project(b);
      const theta = Math.atan2(Y - v, X - u);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(theta);
      ctx.fillStyle = color;
      ctx.fillRect((-thickness * scale) / 2, (-width * scale) / 2, thickness * scale, width * scale);
      ctx.restore();
    }
    function weight(c, w, r) {
      const a = add(c, 0, 0, -w),
        b = add(c, 0, 0, w);
      stroke(a, b, 4, ink);
      stroke(a, b, 1.5, cream);
      for (const pt of [a, b]) {
        disk(pt, r, ink);
        disk(pt, r * 0.76, blue);
        disk(pt, r * 0.35, cream);
        disk(pt, r * 0.15, ink);
      }
    }
    ctx.fillStyle = '#10294e29';
    ctx.beginPath();
    ctx.ellipse(210, 246, floor ? 145 : 101, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (['bench', 'db-bench', 'close-bench', 'seated-press', 'seated-lateral'].includes(id)) {
      const l = group === 'bench' ? -56 : -35,
        r = group === 'bench' ? 34 : -4;
      for (const x of [l + 6, r - 6]) stroke([x, 39, 0], [x, 3, 0], 6, ink);
      stroke([l, 37, 0], [r, 37, 0], 9, ink);
      stroke([l, 38, 0], [r, 38, 0], 4, red);
    }

    function leg(b, side) {
      const { hip, knee, ankle } = b;
      shape(hip, knee, 10, 6, side ? blue : '#173568');
      shape(knee, ankle, 6.5, 3.7, side ? '#ffa469' : '#bc5632');
      shape(hip, mix(hip, knee, 0.55), 11, 9, side ? ink : '#233660');
      stripe(hip, knee, 0.4, 16, gold);
      stripe(hip, knee, 0.47, 16, cream, 1.8);
      const toe = add(ankle, group === 'push' ? 7 : 14, group === 'calf' ? -3 - 8 * p : -3);
      shape(ankle, toe, 5, 4, cream);
      stroke(add(ankle, 0, -4), add(toe, 0, -3), 2, ink);
    }
    function arm(b, s) {
      const { shoulder, elbow, hand } = b;
      const color = s ? '#ff9e58' : '#c26234';
      shape(shoulder, elbow, 6.8, 4.3, color);
      shape(elbow, hand, 5.2, 3.3, color);
      stripe(elbow, hand, 0.76, 7, red, 4.2);
      disk(hand, 4.4, color);
      if (eq === 'dumbbell' && id !== 'goblet' && !(id === 'one-row' && !s)) weight(hand, 9, 6.8);
      if (eq === 'kettlebell' && id === 'kbell-row' && s) disk(add(hand, 0, -8), 8, ink);
    }
    leg(far, false);
    if (!front) arm(far, false);
    const hip = mix(near.hip, far.hip, 0.5),
      shoulder = mix(near.shoulder, far.shoulder, 0.5);
    const head = limb(shoulder, 18, near.lean);
    stroke(shoulder, head, 9, ink);
    shape(hip, shoulder, 11 + 4 * sin(angle), 11 + 8 * sin(angle), blue);
    stripe(hip, shoulder, 0.17, 20 + 8 * sin(angle), red, 6);
    stripe(hip, shoulder, 0.6, 20 + 12 * sin(angle), cream, 4);
    stripe(hip, shoulder, 0.7, 20 + 12 * sin(angle), cream, 2);
    const [hx, hy] = project(head);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(scale, scale);
    ctx.rotate(near.lean * rad * cos(angle));
    ctx.fillStyle = '#ffa062';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.8, 11.7, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, -3, 10.5, Math.PI, 2 * Math.PI);
    ctx.fill();
    if (!front) ctx.fillRect(-10, -5, 5, 8);
    ctx.fillStyle = red;
    ctx.fillRect(-10.7, -5.5, 21.4, 3.4);
    ctx.fillStyle = ink;
    for (const x of front ? [-4, 4] : [6]) {
      ctx.beginPath();
      ctx.arc(x, 1, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(front ? 0 : 6, 4, 3, 0.26, 2.7);
    ctx.stroke();
    ctx.restore();
    leg(near, true);
    if (front) arm(far, false);
    arm(near, true);
    const center = mix(near.hand, far.hand, 0.5);
    if (id === 'band-bridge') stroke(far.knee, near.knee, 4, red);
    if (eq === 'barbell') weight(center, 65, 14);
    if (id === 'goblet') {
      stroke(add(center, 0, -10), add(center, 0, 6), 5, ink);
      disk(add(center, 0, -10), 7, ink);
      disk(add(center, 0, 5), 7, blue);
    }
    if (['kb-squat', 'kb-deadlift', 'kb-rdl'].includes(id)) {
      disk(add(center, 0, -4), 7, ink);
      disk(add(center, 0, -4), 4, cream);
      disk(add(center, 0, -12), 9, blue);
    }
  }

  SB.drawThumbnails = (list) => {
    for (const canvas of list.querySelectorAll('.motion-thumb')) {
      const id = canvas.dataset.motion;
      paint(canvas, id, 0.88, ['raise', 'jack', 'press', 'curl', 'shrug'].includes(motion.get(id)));
    }
  };
  SB.motionPanel = (id) =>
    !motion.has(id)
      ? ''
      : `<div class="demo">
  <div class="demo-screen"><canvas width="840" height="540" id="demo-canvas" role="img" aria-label="${h(SB.exName(id))}"></canvas>
  <b>SETBOOK <i> / FORM</i></b><span>${t('Illustration', '动作示意')}</span></div>
  <div class="demo-controls">
    <button class="icon-btn" id="demo-play"></button>
    <button class="chip" id="demo-start">${t('Start', '起始')}</button>
    <input type="range" min="0" max="100" value="0" id="demo-range" aria-label="${t('Motion phase', '动作进度')}">
    <button class="chip" id="demo-end">${t('Peak', '顶点')}</button>
    <button class="chip" id="demo-side"></button>
  </div></div>`;
  SB.startDemo = (id) => {
    const c = $('demo-canvas');
    if (!c || !motion.has(id)) return;
    const hold = id.includes('plank');
    const play = $('demo-play'),
      side = $('demo-side'),
      range = $('demo-range');
    let running = false,
      front = ['raise', 'jack', 'press', 'curl', 'shrug'].includes(motion.get(id)) && id !== 'front-raise',
      phase = 0,
      frame,
      prev;
    if (hold) {
      $('demo-end').textContent = t('Hold', '保持');
      c.parentElement.querySelector('span').textContent = t('Static hold', '静态保持');
    }
    const draw = () => {
      const p = hold ? phase / (2 * Math.PI) : 0.5 - 0.5 * Math.cos(phase);
      range.value = Math.round(100 * p);
      paint(c, id, p, front);
    };
    const step = (now) => {
      if (!running || !c.isConnected || !$('modal').open) return;
      phase = (phase + (Math.min(60, now - (prev || now)) * Math.PI) / 1900) % (2 * Math.PI);
      prev = now;
      draw();
      frame = requestAnimationFrame(step);
    };
    function run(flag) {
      running = flag;
      play.ariaLabel = t(flag ? 'Pause' : 'Play', flag ? '暂停' : '播放');
      play.innerHTML = icon(flag ? 'pause' : 'play', 19);
      cancelAnimationFrame(frame);
      prev = 0;
      if (flag) frame = requestAnimationFrame(step);
    }
    function jump(p) {
      run(false);
      phase = hold ? p * 2 * Math.PI : Math.acos(1 - 2 * p);
      draw();
    }
    function view() {
      side.textContent = front ? t('Side view', '看侧面') : t('Front view', '看正面');
      draw();
    }
    play.onclick = () => run(!running);
    side.onclick = () => {
      front = !front;
      view();
    };
    range.oninput = () => jump(+range.value / 100);
    $('demo-start').onclick = () => jump(0);
    $('demo-end').onclick = () => jump(1);
    view();
    run(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  // Require a shared movement family for the first suggestions. Fallbacks are visibly labelled.
  SB.alternatives = (id, equipment) => {
    const e = SB.exercise(id);
    if (!e) return [];
    const eligible = SB.exercises().filter(
      (x) =>
        x.id !== id &&
        x.muscle === e.muscle &&
        x.mode === e.mode &&
        (!equipment || x.equipment === equipment),
    );
    const score = (x) =>
      (motion.has(id) && motion.get(id) === motion.get(x.id) ? 20 : 0) +
      (e.cue && e.cue === x.cue ? 12 : 0) +
      (x.equipment !== e.equipment ? 4 : 0) +
      (SB.get('exerciseMeta', x.id)?.favorite ? 2 : 0);
    return eligible.sort((a, b) => score(b) - score(a));
  };
  SB.alternativeLinks = (id, library) => {
    const options = SB.alternatives(id).slice(0, 3);
    return !options.length
      ? ''
      : `<div><h3>${t('Same muscle group', '同肌群动作')}</h3><div class="sb-choices">
  ${options.map((e) => `<button class="chip" data-action="demo-related" data-ex="${h(e.id)}" data-library="${library ? 1 : 0}">${h(SB.exName(e.id))} · ${h(SB.equipmentName(e.equipment))}</button>`).join('')}</div></div>`;
  };
  on('demo-related', (el) => SB.showExercise(el.dataset.ex, el.dataset.library === '1'));
})();
