import { titleScreen } from './title.js';
import { visit } from './visit.js';
import { provisionsUI } from './provisions-ui.js';
import { mountJumpMenu } from './dev-panel.js';
import {almanac} from './almanac.js';
import {elementTools} from './element-tools.js';
import { reward } from './sanctums.js';
import { slot } from './wardrobe.js';
import { vaultHud } from './vault-ui.js';
import { book } from './field-book.js';
import { toggleArm, equipArm } from './arsenal.js';
import { weapons } from './wildlife.js';
import { districtAt } from './districts.js';
import { createCamp } from './camp.js';
import { backpack, label, description } from './backpack.js';
import { relicArt } from './relic-art.js';
import { openChest, useMechanism } from './treasures.js';
import { blowHorn, hornReady, hornCooldown } from './flight.js';
import { keepsakes } from './journey.js';
import { personalMenu } from './personal.js';
import { ridingTips } from './mythic.js';
import { battleDisplay } from './battle-display.js';
import { language, setLanguage, applyLanguage, t } from './locale.js';
import { createDialog } from './conversation.js';
import { buildWorld } from './world.js';
import { createWalker, collisions, minZoom, maxZoom } from './movement.js';
import { clamp, atlasSites as sites, walkingSurface } from './valley.js';
import { guide } from './guide.js';
import { soundscape } from './ambient.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#view');
const loading = $('#loading');
const sdk = window.cove;
const title = titleScreen(loading, canvas);
function failure(message) {
  loading.hidden = false;
  $('#hud').hidden = true;
  title.error(t(message));
}

async function start() {
  // Paint the panorama before building the terrain and rigging characters.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const objects = collisions();
  const world = buildWorld(canvas, objects);
  const { camera, renderer, field } = world;
  const walker = createWalker(walkingSurface(field.height), objects);
  const { p, view } = walker;
  const seen = new Set([0]),
    ui = guide(world, walker, seen, save),
    sound = soundscape((message) => ui.say(message), p);
  const music = $('#music'),
    effects = $('#effects'),
    soundBtn = $('#soundBtn');
  function volume() {
    sound.levels(+music.value / 100, +effects.value / 100);
  }
  function updateButton() {
    soundBtn.setAttribute('aria-pressed', String(sound.active));
    soundBtn.title = t(sound.active ? 'Mute music and sound' : 'Enable music and sound');
  }
  function unlock() {
    try {
      sound.unlock();
    } catch {
      sound.setActive(false);
      updateButton();
      ui.say('Audio unavailable on this device.');
    }
  }
  music.oninput = effects.oninput = volume;
  music.onchange = effects.onchange = () => save();
  const sensitivity = $('#sensitivity'),
    follow = $('#follow'),
    quality = $('#quality');
  const camp = createCamp(
    sdk,
    p,
    view,
    seen,
    () => ({
      language: language(),
      sensitivity: sensitivity.value,
      quality: quality.checked,
      music: +music.value,
      effects: +effects.value,
      muted: !sound.active,
      follow: follow.checked,
    }),
    ui.say,
  );
  function save() {
    if (title.visible()) return false;
    return camp.write();
  }
  const saved = await camp.open();
  if (saved) {
    setLanguage(saved.language);
    camp.restore(walker, saved);
    sensitivity.value = saved.sensitivity || 100;
    follow.checked = !!saved.follow;
    quality.checked = saved.quality !== false;
    music.value = saved.music ?? 58;
    effects.value = saved.effects ?? 78;
    if (saved.muted) sound.setActive(false);
    volume();
  }
  applyLanguage();
  updateButton();
  const picker = $('#language');
  picker.onchange = () => {
    setLanguage(picker.value);
    applyLanguage();
    updatePickup();
    ui.tick();
    dialogue.prompt();
    updateButton();
    title.translate();
    save();
  };
  const keys = new Set(),
    touches = new Map();
  const hud = $('#hud'),
    shade = $('#shade'),
    atlas = $('#atlas'),
    menu = $('#guide'),
    bag = $('#bag');
  let holdingAttack = false,
    holdingBlock = false;
  const stick = { x: 0, y: 0 };
  const controls = { forward: 0, right: 0, pan: 0, pitch: 0, run: false, follow: false };
  let mode = '',
    hidden = false,
    time = 0,
    last = performance.now(),
    dirty = true,
    firstMove = 0,
    renderScale = 1;
  const updateVault = vaultHud(p);
  const battle = battleDisplay(p, camera, ui.say);
  const dialogue = createDialog(walker, save, clearInput, seen);
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = 54 + clamp((1.25 - camera.aspect) * 13, 0, 12);
    camera.updateProjectionMatrix();
    const dpr = Math.min(devicePixelRatio, Math.sqrt(2890000 / (w * h)), quality.checked ? 1.55 : 1);
    renderer.setPixelRatio(dpr * (quality.checked ? renderScale : 0.77));
    renderer.setSize(w, h, false);
    dirty = true;
  }
  let jumpMenu;
  function clearInput() {
    jumpMenu?.reset();
    touches.clear();
    holdingAttack = holdingBlock = false;
    p.wild.aim = p.combat.charge = 0;
    clearMovement();
  }
  function clearMovement() {
    keys.clear();
    stick.x = stick.y = 0;
    $('#pad div').style.transform = '';
  }
  const found = $('#found');
  let item = '',
    itemTime = -100;
  const drawBag = backpack(p, camp, (record) => {
    explain('');
    ui.clearGoal({ resetLetter: true });
    camp.restore(walker, record);
    if (p.devReturn) jumpMenu.show();
    dirty = true;
    overlay('');
    save();
    ui.say('Game loaded');
  }, ui);
  const personal = personalMenu(
    walker,
    drawBag,
    (page) => fieldBook.display(page),
    () => {
      dirty = true;
      save();
    },
  );
  const kit=elementTools(walker,save,ui.say,unlock);
  const fieldBook = book(p, walker, overlay, save, ui.say);
  const horn = $('#horn');
  horn.querySelector('i').innerHTML = relicArt('horn');
  function useHorn() {
    if (mode || !blowHorn(p)) return;
    clearMovement();
    unlock();
    explain('');
    canvas.focus();
    p.combat.events.push({ kind: 'horn' });
  }
  horn.onclick = useHorn;
  function hornButton() {
    const visible =
      !p.inVault &&
      p.canGlide &&
      p.equipped.includes('horn') &&
      !p.wild?.rider &&
      !p.combat.active &&
      !p.onLake &&
      !p.speaker &&
      p.rideState === 'foot';
    if (horn.hidden === visible) horn.hidden = !visible;
    if (!visible) return;
    const remaining = Math.ceil(hornCooldown - p.time + p.hornTime);
    const text = remaining > 0 ? String(remaining) : '';
    if (horn.lastElementChild.textContent !== text) horn.lastElementChild.textContent = text;
    horn.disabled = !hornReady(p);
  }
  function updatePickup() {
    if (item) {
      $('#inspect span').textContent = t(slot(item) ? 'Open wardrobe' : 'Open backpack');
      $('#inspect kbd').textContent = slot(item) ? 'P' : 'B';
      $('#found b').textContent = label(item);
      $('#found p').textContent = description(item);
    }
  }
  function explain(name) {
    item = name;
    found.hidden = !name;
    if (name) {
      p.combat.events.push({ kind: 'relic' });
      itemTime = p.time;
      $('#relic').innerHTML = relicArt(item);
      updatePickup();
    }
  }
  $('#found > button').onclick = () => {
    explain('');
    canvas.focus();
  };
  function overlay(name, page = 'pack') {
    if (title.visible() && !name) {
      mode = 'title';
      menu.hidden = shade.hidden = true;
      document.body.classList.remove('clean');
      title.closeGuide();
      return;
    }
    if (name === 'map' && p.room) {
      ui.say('Leave the house to open the map.');
      return;
    }
    visiting.stop();
    if (name === 'map' && p.inVault) {
      ui.say('Leave the cave to use the map.');
      return;
    }
    if (name !== 'bag') personal.close();
    if (name === 'map' && item === 'dial') explain('');
    kit.close();
    mode = name;
    clearInput();
    document.body.classList.toggle('clean', !!mode || hidden);
    shade.hidden = !mode;
    menu.hidden = mode !== 'pause';
    if (!menu.hidden) {
      const restart = $('#restartGame');
      restart.hidden = title.visible() && !camp.slots.some(Boolean);
      restart.disabled = !camp.canRestart();
      $('#restartUnavailable').hidden = restart.hidden || !restart.disabled;
    }
    atlas.hidden = mode !== 'map';
    bag.hidden = mode !== 'bag';
    clock.panel.hidden=mode!=='clock';
    goods.panel.hidden=mode!=='provisions';
    if(mode==='clock') {
      $('#message').classList.remove('show');
      clock.render();
    }
    sound.pause(!!name || document.hidden);
    if (name === 'map') ui.drawMap();
    if (mode) {
      save();
      if (mode === 'bag') {
        personal.open(page, item);
        explain('');
      }
      $(mode==='provisions'?'#provisions .close':mode==='clock'?'#almanac .close':mode === 'bag' ? '#bag .close' : mode === 'map' ? '#atlas .close' : '#guide .close').focus({
        preventScroll: true,
      });
    } else {
      canvas.focus({ preventScroll: true });
      last = performance.now();
    }
    hud.inert = !!name || hidden;
  }
  function toggleClean() {
    hidden = !hidden;
    document.body.classList.toggle('clean', hidden);
    hud.inert = hidden;
  }
  function takeChest() {
    const effect = useMechanism(p);
    if (effect) {
      clearMovement();
      canvas.focus();
      explain('');
      if (effect === 'guard') ui.say('Defeat the guards to break the seal.');
      else {
        p.combat.events.push({ kind: 'stone-' + effect });
        if (effect !== 'read') save();
      }
      return true;
    }
    const id = openChest(p);
    if (!id) return false;
    clearMovement();
    canvas.focus();
    if (p.salvage.includes(id)) {
      explain('');
      ui.say('Salvaged {n} coins', { n: p.silverFound });
    } else explain(id);
    save();
    return true;
  }
  $('#chest').onclick = () => {
    unlock();
    takeChest();
  };
  function takeFeather() {
    if (!walker.collectFeather()) return false;
    clearMovement();
    canvas.focus();
    explain('feather');
    save();
    return true;
  }
  function takeDial() {
    if (!walker.collectDial()) return false;
    clearMovement();
    canvas.focus();
    explain('dial');
    save();
    return true;
  }
  $('#dial').onclick = () => {
    unlock();
    takeDial();
  };
  $('#vaultAction').onclick = () => interact();
  function interact(board = false) {
    unlock();
    // E always uses the doorway. F retains the normal priority of an
    // outdoor pickup or conversation, including the bow at the inn.
    if ((p.room || board) && visiting.use(board ? 1 : 0)) return;
    const action = !board && walker.useVault();
    if (action) {
      clearInput();
      canvas.focus();
      explain(action === 'claim' ? reward(p.vaultId) : '');
      if (action === 'enter' || action === 'leave') {
        ui.clearGoal();
        canvas.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 460, easing: 'ease-out' });
      } else if (action === 'read') ui.say('Sound the crystals in the order carved above the gate.');
      else if (action !== 'claim') {
        p.combat.events.push({ kind: 'stone-' + action });
        if (action === 'unlock') ui.say('The gate has opened.');
      }
      dirty = true;
      save();
      return;
    }
    if (p.inVault) return;
    if (!board && walker.collectWild()) {
      clearMovement();
      canvas.focus();
      save();
      return;
    }
    if (!board && (takeChest() || takeFeather() || takeDial())) return;
    if (!board && p.neighbor && dialogue.start()) return;
    if (!board && (visiting.use() || kit.inspect())) return;
    const special = p.actionHint;
    if (walker.interact(board)) { clearMovement(); if(special)save(); }
    else if (!board && !p.onLake) return toggleMount();
    canvas.focus();
  }
  function autoRow() {
    unlock();
    if (walker.autoRow()) clearMovement();
    canvas.focus();
  }
  $('#feather').onclick = () => {
    unlock();
    takeFeather();
  };
  $('#talk').onclick = () => interact();
  $('#water').onclick = () => interact();
  $('#reboard').onclick = () => interact(true);
  $('#row').onclick = autoRow;
  function toggleMount() {
    unlock();
    if (walker.toggleMount()) {
      clearMovement();
    }
    canvas.focus();
  }
  function autoRide(direct = false) {
    unlock();
    if (p.auto && !direct) {
      walker.stopRide();
    } else if (walker.autoRide(ui.goal)) {
      clearMovement();
      ui.say(
        ui.goal < 0 ? 'Steer with the camera  ·  R to stop' : 'Riding to {name}  ·  Move to take over',
        { name: ui.goal < 0 ? '' : sites[ui.goal][0] },
      );
    }
    canvas.focus();
  }
  $('#land').onclick = () => {
    if (!p.soaring || mode || hidden || p.speaker || p.room) return;
    unlock();
    walker.queueJump();
    canvas.focus();
  };
  $('#mount').onclick = toggleMount;
  $('#cruise').onclick = () => autoRide();
  $('#warp').onclick = () => {
    if (!ui.warp()) return;
    unlock();
    explain('');
    p.combat.events.push({ kind: 'relic' });
    overlay('');
    save();
  };
  $('#rideThere').onclick = () => {
    overlay('');
    autoRide(true);
  };
  $('#inspect').onclick = () => overlay('bag', slot(item) ? 'dress' : 'pack');
  $('#pauseBag').onclick = $('#bagBtn').onclick = () => overlay('bag', 'gear');
  $('#pauseBtn').onclick = () => overlay('pause');
  $('#mapBtn').onclick = () => overlay('map');
  $('#resume').onclick = () => overlay('');
  soundBtn.onclick = () => {
    try {
      sound.setActive(!sound.active);
    } catch {
      sound.setActive(false);
      ui.say('Audio unavailable on this device.');
    }
    updateButton();
    canvas.focus();
    save();
  };
  document.querySelectorAll('.close').forEach((b) => (b.onclick = () => overlay('')));
  $('#reset').onclick = () => {
    explain('');
    walker.reset(keepsakes(p));
    ui.clearGoal();
    hidden = false;
    overlay('');
    save();
  };
  const restartDialog = $('#restartDialog');
  const confirmRestart = $('#confirmRestart');
  const cancelRestart = $('#cancelRestart');
  $('#restartGame').onclick = () => {
    $('#restartError').hidden = true;
    restartDialog.showModal();
  };
  cancelRestart.onclick = () => restartDialog.close();
  restartDialog.oncancel = (event) => {
    if (confirmRestart.disabled) event.preventDefault();
  };
  confirmRestart.onclick = async () => {
    confirmRestart.disabled = cancelRestart.disabled = true;
    const ok = await camp.restart(walker);
    confirmRestart.disabled = cancelRestart.disabled = false;
    if (!ok) {
      $('#restartError').hidden = false;
      cancelRestart.focus();
      return;
    }
    restartDialog.close();
    explain('');
    ui.clearGoal({ resetLetter: true });
    $('#message').classList.remove('show');
    $('#tips').classList.remove('gone');
    time = firstMove = nextStop = 0;
    nextSave = 3;
    lastStop = '';
    nearAnimal = wasMounted = wasFlying = false;
    dirty = true;
    overlay('');
    if (title.visible()) title.start();
    else save();
  };
  shade.onclick = (e) => {
    if (e.target === shade) overlay('');
  };
  quality.onchange = () => {
    renderScale = 1;
    resize();
  };
  const weatherButton = $('#weatherBtn');
  const clock=almanac(walker,overlay,save,unlock);
  const goods=provisionsUI(walker,overlay,save,ui.say);
  const visiting=visit(walker,goods,()=>{
    clearInput();
    kit.close();
    explain('');
    $('#message').classList.remove('show');
    canvas.focus();
    dirty=true;
    save();
    canvas.animate([{opacity:.12},{opacity:1}],{duration:390,easing:'ease-out'});
  },unlock,ui.say);
  $('#wildAct').onclick = () => interact();
  const actions = [
    'KeyC','KeyZ','Digit5','Digit6',
    'KeyL',
    'KeyN',
    'Digit1',
    'Digit2',
    'Digit3',
    'Digit4',
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'ShiftLeft',
    'ShiftRight',
    'Space',
    'KeyQ',
    'KeyF',
    'KeyE',
    'KeyR',
    'KeyT',
    'KeyH',
    'KeyX',
    'KeyJ',
    'KeyK',
    'KeyG',
    'KeyM',
    'KeyV',
    'KeyP',
    'KeyB',
    'Escape',
    'Minus',
    'Equal',
  ];
  addEventListener('keydown', (e) => {
    if (restartDialog.open) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (dialogue.key(e)) return;
    if (mode && e.key === 'Tab') {
      const el = [
        ...(mode==='provisions'?goods.panel:mode==='clock'?clock.panel:mode === 'bag' ? bag : mode === 'pause' ? menu : atlas).querySelectorAll('input,button,select'),
      ].filter((e) => !e.disabled && e.getClientRects().length);
      if (e.shiftKey && document.activeElement === el[0]) {
        e.preventDefault();
        el.at(-1).focus();
      } else if (!e.shiftKey && document.activeElement === el.at(-1)) {
        e.preventDefault();
        el[0].focus();
      }
      return;
    }
    if (mode && e.target instanceof HTMLSelectElement && e.code !== 'Escape' && e.code !== 'KeyM') return;
    if (!actions.includes(e.code)) return;
    if(mode==='clock'&&e.code==='KeyT'){e.preventDefault();if(!e.repeat)overlay('');return}
    if (mode && !['Escape', 'KeyB', 'KeyP', 'KeyM'].includes(e.code)) return;
    const swimmingDragon = p.swimming && p.horse.kind === 'wyrm';
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement && !swimmingDragon) return;
    e.preventDefault();
    if (e.repeat) return;
    if (!mode && e.code !== 'Escape' && e.code !== 'KeyM') unlock();
    if(!mode && p.room){
      if(e.code==='Escape'&&(p.room.lookout||p.room.talking!==undefined)){visiting.stop();return}
      if(['KeyC','KeyX','KeyR','KeyK','KeyL','KeyN','KeyZ','KeyJ','KeyV','KeyG','Space'].includes(e.code)||e.code.startsWith('Digit'))return;
    }
    if(!mode&&!hidden&&!p.room&&kit.key(e.code))return;
    switch (e.code) {
      case 'Escape':
        if (hidden && !mode) toggleClean();
        else overlay(mode ? '' : 'pause');
        return;
      case 'KeyP':
        overlay(mode === 'bag' ? '' : 'bag', slot(item) ? 'dress' : 'gear');
        return;
      case 'KeyB':
        overlay(mode === 'bag' && personal.page === 'pack' ? '' : 'bag');
        return;
      case 'KeyV':
        useHorn();
        return;
      case 'KeyM':
        overlay(mode === 'map' ? '' : 'map');
        return;
      case 'KeyT':
        if (p.wild.arm === 'spear' && (p.combat.active || p.wild.ready)) walker.attack(true);
        else weatherButton.click();
        return;
      case 'KeyH':
        toggleClean();
        return;
      case 'KeyE':
        interact(true);
        return;
      case 'KeyF':
        interact();
        return;
      case 'KeyR':
        if (p.onLake) autoRow();
        else autoRide();
        return;
      case 'KeyW':
      case 'KeyA':
      case 'KeyS':
      case 'KeyD':
        walker.stopRide();
        break;
      case 'KeyN':
        fieldBook.journal();
        return;
      case 'KeyL':
        toggleArm(p);
        return;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
        equipArm(p, weapons[+e.code.at(-1) - 1]);
        return;
      case 'KeyX':
        walker.technique();
        return;
      case 'KeyJ':
        if (!p.combat.active && !p.wild.ready) return;
        walker.attack();
        break;
      case 'KeyK':
        walker.dodge();
        return;
      case 'KeyG':
        walker.replay();
        return;
      case 'KeyQ':
        walker.recenter();
        return;
      case 'Space':
        keys.add('Space');
        if (swimmingDragon) return;
        if (!hidden && !e.isComposing && !p.speaker) jumpMenu.tap(e.timeStamp);
        walker.queueJump();
        return;
    }
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (!p.room && !mode && (e.code === 'KeyJ' || e.code === 'KeyT')) walker.shoot();
  });
  addEventListener('blur', () => {
    walker.stopRide();
    clearInput();
    save();
    sound.pause(true);
  });
  addEventListener('focus', () => sound.pause(!!mode));
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    clearInput();
    if (document.hidden) {
      walker.stopRide();
      save();
    }
    sound.pause(document.hidden || !!mode);
  });
  addEventListener('pagehide', save);
  addEventListener('resize', resize);
  resize();
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (mode || p.speaker) return;
    unlock();
    canvas.focus();
    if (e.pointerType === 'mouse' && p.combat.active && e.button === 2) {
      walker.dodge();
      return;
    }
    if (
      e.button === 0 &&
      e.pointerType === 'mouse' &&
      !p.elements.mode && p.wild.arm === 'bow' &&
      (p.combat.active || p.wild.ready)
    )
      walker.attack();
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, [
      e.clientX,
      e.clientY,
      0,
      e.button === 0 && (p.combat.active || p.wild.ready) && e.pointerType === 'mouse',
      !hidden&&e.button===0&&!!p.elements.mode,
    ]);
  };
  canvas.onpointermove = (e) => {
    const prev = touches.get(e.pointerId);
    if (!prev) return;
    const x = e.clientX,
      y = e.clientY;
    prev[2] += Math.hypot(x - prev[0], y - prev[1]);
    if (touches.size === 2) {
      const [a, b] = [...touches.values()].find((v) => v !== prev);
      view.distance = clamp(
        view.distance + (Math.hypot(a - prev[0], b - prev[1]) - Math.hypot(a - x, b - y)) * 0.024,
        minZoom,
        maxZoom,
      );
    } else {
      const mult = +sensitivity.value * 0.01 * (e.pointerType === 'touch' ? 0.007 : 0.0045);
      walker.look((x - prev[0]) * mult, (y - prev[1]) * mult * 0.83);
    }
    prev[0] = x;
    prev[1] = y;
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => touches.delete(e.pointerId);
  canvas.onpointerup = (e) => {
    const start = touches.get(e.pointerId);
    if(start?.[4]){if(start[2]<6&&!mode)kit.use()}
    else if (start?.[3] && p.wild.arm === 'bow') walker.shoot();
    else if (start?.[3] && start[2] < 6) walker.attack();
    touches.delete(e.pointerId);
  };
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      view.distance = clamp(view.distance + e.deltaY * (e.deltaMode ? 0.28 : 0.009), minZoom, maxZoom);
    },
    { passive: false },
  );
  const pad = $('#pad');
  pad.onpointerdown = (e) => {
    unlock();
    walker.stopRide();
    pad.setPointerCapture(e.pointerId);
    movePad(e);
  };
  function movePad(e) {
    const rect = pad.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width * 0.5) / 42,
      y = (e.clientY - rect.top - rect.height * 0.5) / 42;
    const n = Math.max(1, Math.hypot(x, y));
    stick.x = x / n;
    stick.y = y / n;
    pad.firstElementChild.style.transform = 'translate(' + stick.x * 36 + 'px,' + stick.y * 36 + 'px)';
  }
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) movePad(e);
  };
  pad.onlostpointercapture = () => {
    stick.x = stick.y = 0;
    pad.firstElementChild.style.transform = '';
  };
  for (const [id, key] of [
    ['#ascend', 'TouchJump'],
    ['#descend', 'TouchDepth'],
  ]) {
    const button = $(id);
    button.onpointerdown = (e) => {
      if (button.disabled) return;
      e.preventDefault();
      unlock();
      button.setPointerCapture(e.pointerId);
      keys.add(key);
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => keys.delete(key);
  }
  const jumpButton = $('#jump');
  jumpButton.onpointerdown = (e) => {
    unlock();
    if (e.isPrimary && !mode && !hidden && !p.speaker && !p.room) jumpMenu.tap(e.timeStamp);
    jumpButton.setPointerCapture(e.pointerId);
    keys.add('TouchJump');
    walker.queueJump();
  };
  jumpButton.onpointerup =
    jumpButton.onpointercancel =
    jumpButton.onlostpointercapture =
      () => {
        keys.delete('TouchJump');
      };
  for (const btn of [$('#block'), $('#throw')]) {
    btn.onpointerdown = (e) => {
      btn.setPointerCapture(e.pointerId);
      if (btn.id === 'block') holdingBlock = true;
      else walker.attack(true);
    };
    btn.onpointerup = btn.onpointercancel = () => {
      holdingBlock = false;
      if (btn.id === 'throw') walker.shoot();
    };
  }
  $('#technique').onclick = () => {
    unlock();
    walker.technique();
    canvas.focus();
  };
  const attack = $('#attack');
  attack.onpointerdown = (e) => {
    unlock();
    if(p.elements.mode){kit.use();return}
    attack.setPointerCapture(e.pointerId);
    holdingAttack = true;
    walker.attack();
  };
  attack.onpointercancel =
    attack.onlostpointercapture =
    attack.onpointerup =
      () => {
        holdingAttack = false;
        walker.shoot();
      };
  attack.onclick = (e) => {
    if (!e.detail) {
      walker.attack();
      walker.shoot();
    }
    canvas.focus();
  };
  $('#dodge').onpointerdown = () => {
    unlock();
    walker.dodge();
  };
  $('#dodge').onclick = (e) => {
    if (!e.detail) walker.dodge();
    canvas.focus();
  };
  $('#rematch').onclick = () => {
    unlock();
    walker.replay();
    canvas.focus();
  };
  const held = (k) => Number(keys.has(k));
  let samples = 0,
    elapsed = 0,
    nextSave = 3,
    nextStop = 0,
    lastStop = '',
    wasFlying = false,
    nearAnimal = false,
    wasMounted = p.mounted;
  function frame(now) {
    if (!document.hidden && !dirty && (mode === 'map' || mode === 'dev')) world.prepare();
    const dt = clamp((now - last) * 0.001, 0.001, 0.075);
    last = now;
    if (!document.hidden && (!mode || dirty)) {
      dirty = false;
      controls.forward = held('KeyW') - held('KeyS') - stick.y;
      controls.right = held('KeyD') - held('KeyA') + stick.x;
      controls.pan = held('ArrowRight') - held('ArrowLeft');
      controls.pitch = held('ArrowDown') - held('ArrowUp');
      controls.run = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.86;
      controls.dive = keys.has('ShiftLeft') || keys.has('ShiftRight') || stick.y < -0.92;
      controls.follow = follow.checked;
      controls.descend = keys.has('KeyC') || keys.has('TouchDepth');
      controls.rise = keys.has('Space') || keys.has('TouchJump');
      view.distance = clamp(view.distance + (held('Minus') - held('Equal')) * dt * 6, minZoom, maxZoom);
      if (!mode) {
        if (time >= nextStop) {
          camp.remember();
          nextStop = time + 0.12;
        }
        controls.block = !p.swimming && (keys.has('KeyC') || holdingBlock);
        if (!p.elements.mode && (p.combat.active || p.wild.ready) && (holdingAttack || keys.has('KeyJ'))) walker.attack();
        const n = Math.ceil(dt * 120);
        for (let i = 0; i < n; i++) walker.tick(dt / n, controls);
        time += dt;

        if (!firstMove && p.speed > 1) firstMove = time;
        if (time > (firstMove ? firstMove + 4 : 16)) $('#tips').classList.add('gone');
        if (!nearAnimal && p.grazingNear) ui.say('Dismount to approach the grazing animal.');
        nearAnimal = p.grazingNear;
        if (!wasMounted && p.mounted && !hidden && !p.auto)
          ui.say(
            ridingTips[p.horse.kind] ??
              (p.mounts.length > 1
                ? 'Switch mounts in the character menu.'
                : 'Choose a destination on the map to ride there.'),
          );
        if (
          item &&
          (p.mounted ||
            p.combat.active ||
            p.glide ||
            p.onLake ||
            p.speaker ||
            p.time - itemTime > (item === 'dial' || item === 'feather' ? 18 : 7))
        )
          explain('');
        const stop = p.boat.mode + '/' + p.deck;
        if (stop !== lastStop) {
          lastStop = stop;
          if (p.boat.mode === 'rowing' && !hidden)
            ui.say(
              matchMedia('(pointer: coarse)').matches
                ? 'Push forward to row, sideways to steer.'
                : 'W to row  ·  A / D to steer  ·  S to reverse',
            );
          save();
        }
        const landed = wasFlying && p.grounded;
        wasFlying = p.flight;
        if (time >= nextSave || landed || wasMounted !== p.mounted) {
          wasMounted = p.mounted;
          nextSave = time + 3;
          save();
        }
      }
      p.district = districtAt(p, p.district);
      kit.update();
      walker.aimElement();
      const distance = walker.placeCamera(camera, dt);
      const { weather, phase, hoof } = world.draw(p, dt, time, distance);
      clock.update();
      goods.update();
      visiting.update();
      if (!mode) sound.tick(p, weather, phase, hoof);
      const visited = seen.size;
      if(!p.room){
        ui.tick();
        if (seen.size !== visited) save();
        updateVault();
        hornButton();
        dialogue.prompt();
      }
      if (!mode) {
        if(!p.room){
          battle();
          fieldBook.update();
        }
        for (const ev of p.combat.events) {
          if (ev.kind === 'revive') {
            clearInput();
            save();
          }
          if (ev.bell) kit.awakened();
          if (ev.kind === 'chop') save();
          if (ev.roots) {
            if (ev.kind === 'stone-unlock') ui.say('The gate has opened.');
            save();
          }
          if (ev.kind === 'victory') {
            if (ev.cache === 'kiln') explain('ember');
            save();
          }
        }
        p.combat.events.length = 0;
      }
      if (time > 2 && quality.checked) {
        samples++;
        elapsed += dt;
        if (elapsed > 3) {
          const fps = samples / elapsed;
          const next = clamp(renderScale + (fps < 43 ? -0.11 : fps > 56 ? 0.04 : 0), 0.68, 1);
          if (Math.abs(next - renderScale) > 0.001) {
            renderScale = next;
            resize();
          }
          samples = elapsed = 0;
        }
      }
    }
    requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    save();
    sound.pause(true);
    failure('Graphics paused. Reopen Vik to resume.');
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  jumpMenu = mountJumpMenu({
      preview: world.preview,
    walker, objects, camp, say: ui.say, height: walkingSurface(field.height),
    pause() {
      if (p.speaker || p.room?.talking !== undefined || document.querySelector('dialog[open]')) return false;
      if (mode) overlay('');
      if (hidden) toggleClean();
      clearInput();
      kit.close();
      mode = 'dev';
      sound.pause(true);
      return true;
    },
    resume(jumped) {
      if (jumped) {
        explain('');
        ui.clearGoal();
        dirty = true;
        ui.tick();
        dialogue.prompt();
        save();
      }
      overlay('');
    },
  });
  function holdAtTitle() {
    mode = 'title';
    hud.inert = true;
    hidden = false;
    clearInput();
    menu.hidden = shade.hidden = true;
    document.body.classList.remove('clean');
    sound.pause(true);
  }
  holdAtTitle();
  hud.hidden = false;
  title.ready({
    player: p,
    guide: () => overlay('pause'),
    play() {
      overlay('');
      unlock();
      save();
    },
    returnHome() {
      save();
      holdAtTitle();
      title.show(camp.snapshot() || { place: $('#location').textContent });
    },
  }, saved);
  frame(performance.now());
}
start().catch((err) => {
  console.error(err);
  failure('Vik requires WebGL 2. Check hardware acceleration and reopen the game.');
});
