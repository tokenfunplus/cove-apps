import { names } from './field-words.js';
import { outfits, weapons, worn, slot, changeBlade } from './wardrobe.js';
import * as T from './three.js';
import { createTraveler } from './traveler.js';
import { createHorse } from './horse.js';
import { t } from './locale.js';
import { label, description } from './backpack.js';
import { equip, inventory } from './treasures.js';
import { ridingTips } from './mythic.js';
import { grazing, paces } from './riding.js';
import { relicArt } from './relic-art.js';

const $ = (selector) => document.querySelector(selector);
function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}

// Use independent rigs on level ground, so inspecting an animal cannot move
// a grazing mount, disturb a jump or change the camera in the world.
function portrait(canvas, p) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 25);
  const sun = new T.DirectionalLight(0xffefdb, 2.44);
  sun.position.set(-4, 7, 4);
  const rim = new T.DirectionalLight(0xffdfa3, 1.85);
  rim.position.set(3, 3, -5);
  scene.add(new T.HemisphereLight(0xd1eaff, 0xf5dad0, 1.84), sun, rim);
  const rigs = new Map(),
    pivot = new T.Group();
  scene.add(pivot);
  let renderer,
    rig,
    active,
    turn = 0,
    request = 0,
    startX,
    startAngle,
    previous = 0,
    shadowLevel;
  const idle = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, grounded: true, graze: 0, rideState: 'foot' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const flat = () => 0;
  function frame(now) {
    request = 0;
    if (!rig || document.hidden) return;
    if (now - previous < 32) {
      schedule();
      return;
    }
    const dt = Math.min(0.05, (now - previous) * 0.001);
    previous = now;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const aspect = w / h,
      riding = active !== 'hero';
    const bodyHeight = active === 'wyrm' ? 4.65 : riding ? (active === 'hart' ? 3.28 : 2.98) : 2.14;
    const span = Math.max(bodyHeight, (active === 'wyrm' ? 7.67 : riding ? 3.35 : 1.34) / aspect);
    if (
      renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) ||
      renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false);
    cam.left = -(cam.right = span * aspect * 0.5);
    cam.bottom = -(cam.top = span * 0.5);
    cam.updateProjectionMatrix();
    const y = active === 'wyrm' ? 1.72 : riding ? (active === 'hart' ? 1.36 : 1.14) : 0.91;
    const base = 0.5 - y / span;
    if (shadowLevel !== base) {
      shadowLevel = base;
      $('.footing').style.bottom = 100 * base - 3 + '%';
    }
    cam.position.set(0, y + (riding ? 0.72 : 0.49), 6);
    cam.lookAt(0, y, 0);
    pivot.rotation.y = turn;
    idle.equipped = p.equipped;
    rig.update(dt, idle, 0.19);
    renderer.render(scene, cam);
    if (!reduce.matches) schedule();
  }
  function schedule() {
    if (rig && !request && !document.hidden) request = requestAnimationFrame(frame);
  }
  function hide() {
    cancelAnimationFrame(request);
    request = 0;
    if (rig) pivot.remove(rig.root);
    rig = null;
    active = null;
  }
  function display(kind) {
    if (kind === active) return;
    hide();
    if (!renderer) {
      try {
        renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      } catch {
        $('#portraitStage').hidden = true;
        return;
      }
    }
    if (!rigs.has(kind)) rigs.set(kind, kind === 'hero' ? createTraveler(flat) : createHorse(flat, kind));
    active = kind;
    rig = rigs.get(kind);
    pivot.add(rig.root);
    turn = Math.PI + (kind === 'hero' ? -0.2 : -1.02);
    schedule();
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startAngle = turn;
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      turn = startAngle + (e.clientX - startX) * 0.017;
      schedule();
    }
  };
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    turn += e.key === 'ArrowLeft' ? -0.25 : 0.25;
    schedule();
  };
  new ResizeObserver(schedule).observe(canvas);
  document.addEventListener('visibilitychange', schedule);
  function inspect(group) {
    display('hero');
    turn = group === weapons ? 0.25 : Math.PI - 0.24;
    schedule();
  }
  return { display, hide, inspect };
}

export function personalMenu(walker, drawBag, display, changed) {
  const { p } = walker;
  const preview = portrait($('#modelView'), p),
    pages = [...document.querySelectorAll('#pages button')];
  const choices = $('#choices'),
    heading = $('#profileHeading h2'),
    total = $('#profileHeading span'),
    stats = $('#mountStats'),
    tip = $('#gearTip');
  let page = 'gear';
  function gear() {
    heading.textContent = t('My gear');
    total.textContent = t('{n} equipped', { n: p.equipped.filter((id) => !slot(id)).length });
    choices.replaceChildren();
    stats.hidden = true;
    tip.hidden = !p.combat.active;
    tip.textContent = t('Finish the battle to change gear.');
    const relics = inventory(p).filter((id) => !slot(id));
    if (!relics.length) {
      choices.append(element('p', 'nothing', t('Find gear in chests as you explore.')));
      const jump = element('button', 'more', t('Open backpack'));
      jump.onclick = () => show('pack', true);
      choices.append(jump);
    }
    for (const id of relics) {
      const row = element('button', 'gearRow'),
        image = element('span', 'relic'),
        text = element('span', 'gearCopy'),
        action = element('span', 'gearAction');
      image.innerHTML = relicArt(id);
      row.dataset.gear = id;
      row.disabled = p.combat.active || (p.treading && id === 'pearl');
      text.append(element('strong', '', label(id)), element('span', '', description(id)));
      row.append(image, text, action);
      function state() {
        const on = p.equipped.includes(id);
        action.textContent = t(on ? 'Unequip' : 'Equip');
        row.setAttribute('aria-pressed', on);
        row.setAttribute('aria-label', label(id) + ' · ' + action.textContent);
      }
      state();
      row.onclick = () => {
        if (!equip(p, id)) return;
        state();
        total.textContent = t('{n} equipped', { n: p.equipped.filter((id) => !slot(id)).length });
        changed();
      };
      choices.append(row);
    }
    preview.inspect(outfits);
  }
  function wardrobe(recent) {
    choices.replaceChildren();
    stats.hidden = tip.hidden = true;
    const group = slot(recent) ?? outfits;
    preview.inspect(group);
    if (p.combat.active) {
      tip.hidden = false;
      tip.textContent = t('Finish the battle to change gear.');
    }
    heading.textContent = t('Wardrobe');
    total.textContent = p.combat.active ? '' : t('Choose a piece to wear it.');
    for (const items of [outfits, weapons]) {
      const garment = items === outfits;
      const title = element('div', 'closetTitle');
      const current = element('strong');
      title.append(element('span', '', t(garment ? 'Outfit' : 'Weapon')), current);
      const effect = element('div', 'lookEffect');
      effect.setAttribute('aria-live', 'polite');
      const rack = element('div', 'rack');
      const original = garment ? 'coat' : 'starblade';
      const available = [original, ...items.filter((id) => inventory(p).includes(id))];
      const name = (id) => (id === original ? t(garment ? 'Raincoat' : 'Star sword') : label(id));
      const active = () => worn(p, items) || (!garment && p.wild.arm !== 'sword' ? p.wild.arm : original);
      function sync() {
        const selected = active();
        effect.hidden = !slot(selected);
        effect.textContent = slot(selected) ? description(selected) : '';
        current.textContent = available.includes(active()) ? name(active()) : t(names[active()]);
        for (const btn of rack.querySelectorAll('button')) {
          btn.setAttribute('aria-pressed', btn.dataset.look === active());
        }
      }
      for (const id of available) {
        const btn = element('button', 'piece');
        btn.dataset.look = id;
        btn.title = name(id) + (slot(id) ? ' · ' + description(id) : '');
        btn.setAttribute('aria-label', name(id));
        if (id === recent) btn.classList.add('fresh');
        btn.disabled = p.combat.active;
        btn.innerHTML = relicArt(id);
        btn.append(element('span', '', name(id)));
        btn.onclick = () => {
          if (active() !== id) {
            if (id === original && !garment && !worn(p, weapons)) changeBlade(p);
            else if (!equip(p, id === original ? active() : id)) return;
            sync();
            changed();
          }
          btn.classList.remove('fresh');
          preview.inspect(items);
        };
        rack.append(btn);
      }
      if (available.length === 1) rack.append(element('div', 'unfound', t('Find more in hidden chests.')));
      choices.append(title, rack, effect);
      sync();
    }
    if (slot(recent)) choices.querySelector('.fresh')?.scrollIntoView({ block: 'nearest' });
  }
  function showMount(kind) {
    const current = kind === p.horse.kind;
    const blocked =
      p.inVault ||
      p.treading ||
      p.combat.active ||
      !p.grounded ||
      p.onLake ||
      !['foot', 'riding'].includes(p.rideState);
    for (const row of choices.children) {
      row.setAttribute('aria-pressed', row.dataset.mount === kind);
      row.querySelector('.picked').hidden = row.dataset.mount !== p.horse.kind;
    }
    stats.replaceChildren();
    const meters = element('div', 'meters');
    for (const [caption, prop] of [
      ['Sprint speed', 'sprint'],
      ['Jump', 'jump'],
      ['Agility', 'turn'],
    ]) {
      const line = element('div', 'stat'),
        bar = element('span', 'rail'),
        fill = element('i');
      const max = Math.max(...Object.values(paces).map((s) => s[prop]));
      fill.style.width = Math.round((100 * paces[kind][prop]) / max) + '%';
      bar.append(fill);
      line.append(element('span', '', t(caption)), bar);
      meters.append(line);
    }
    const action = element('button', 'more', t(current ? 'Active' : 'Choose mount'));
    action.id = 'pickMount';
    action.disabled = current || blocked;
    action.onclick = () => {
      if (!walker.chooseMount(kind)) return;
      changed();
      showMount(kind);
      choices.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    };
    stats.append(meters, action);
    stats.hidden = false;
    const showRestriction = blocked && !(current && kind === 'wyrm' && p.mounted);
    tip.hidden = !showRestriction && !ridingTips[kind];
    tip.textContent = t(
      showRestriction ? 'Return to solid ground outside battle to switch mounts.' : (ridingTips[kind] ?? ''),
    );
    preview.display(kind);
  }
  function mounts() {
    heading.textContent = t('My mounts');
    total.textContent = t('{n} total', { n: p.mounts.length });
    choices.replaceChildren();
    stats.hidden = tip.hidden = true;
    if (!p.mounts.length) {
      choices.append(element('p', 'nothing', t('Meet a mount in the wild and ride it to bring it here.')));
      preview.display('hero');
      return;
    }
    for (const id of p.mounts) {
      const row = element('button', 'rideRow');
      row.dataset.mount = id;
      row.append(
        element('span', 'diamond'),
        element('strong', '', t(grazing[id].name)),
        element('span', 'picked', t('Active')),
      );
      row.onclick = () => showMount(id);
      choices.append(row);
    }
    showMount(p.mounts.includes(p.horse.kind) ? p.horse.kind : p.mounts[0]);
    const active = choices.querySelector('[aria-pressed=true]');
    choices.scrollTop = active.offsetTop - (choices.clientHeight - active.clientHeight) / 2;
  }
  function show(next, focus = false, item) {
    page = next;
    $('#bag').dataset.page = page;
    $('#currentPlace').textContent = $('#location').textContent;
    for (const button of pages) {
      const on = button.dataset.page === page;
      button.setAttribute('aria-pressed', on);
      if (on && focus) button.focus({ preventScroll: true });
    }
    $('#shelves').hidden = page !== 'pack';
    const reading = page === 'journal' || page === 'weapons';
    $('#profile').hidden = page === 'pack' || reading;
    $('#leaf').hidden = !reading;
    if (reading) display(page);
    $('#bag').scrollTop = 0;
    choices.scrollTop = 0;
    drawBag(item);
    if (page === 'pack' || reading) preview.hide();
    else if (page === 'dress') wardrobe(item);
    else if (page === 'rides') mounts();
    else gear();
  }
  pages.forEach((b, i) => {
    b.onclick = () => show(b.dataset.page, true);
    b.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      pages[(i + (e.key === 'ArrowRight' ? 1 : -1) + pages.length) % pages.length].click();
    };
  });
  return {
    get page() {
      return page;
    },
    open: (which, item) => show(which, false, item),
    close: preview.hide,
  };
}
