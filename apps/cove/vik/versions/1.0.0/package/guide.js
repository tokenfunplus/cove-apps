import { inLagoon, offshore } from './frontier.js';
import {sanctums} from './sanctums.js';
import { vaultPlace } from './vault.js';
import { aligned, sealed, nextStone } from './seals.js';
import {shrines} from './trials.js';
import {showTrial} from './trial-words.js';
import { chestAction, mechanisms, claimed } from './treasures.js';
import { districts } from './districts.js';
import { names as wildlifeNames } from './field-words.js';
import { basinShift, wonderIndex } from './wonders.js';
import { atDial, canStop, plantFlag, travelAllowed } from './journey.js';
import { grazing } from './riding.js';
import { seaShore } from './strand.js';
import { belowName } from './diving.js';
import { language, t } from './locale.js';
import { nearbyLift, canTakeFeather } from './flight.js';
import {
  firstWonder,atlasSites as sites,
  skySite,
  lakeSite,
  walkingSurface,
  siteAt,
  waymarked,
  knownCount,
  charted,
  clamp,
} from './valley.js';
import { region } from './highlands.js';
import { createAtlas } from './atlas.js';
import { letterName, postTarget } from './wander.js';

const $ = (s) => document.querySelector(s);
export function guide(world, walker, seen, persist) {
  const height = walkingSurface(world.field.height);
  const { view, p } = walker;
  const tape = $('#tape');
  const districtLabel = $('#district');
  const compass = [];
  const labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = -9; i < 82; i++) {
    const tick = document.createElement('b');
    tick.style.left = (i / 9) * 50 + '%';
    if (i % 9 === 0) {
      tick.className = 'major';
      const label = document.createElement('span');
      compass.push([label, labels[(i / 9 + 8) % 8], i / 9]);
      label.style.left = tick.style.left;
      tape.append(label);
    }
    tape.append(tick);
  }
  let goal = -1,
    pin = -1,
    shop = null,
    letter = -1,
    place = null,
    lastEdge = null,
    timeout,
    showingDepth,
    elevation;
  const map = createAtlas(
    world,
    walker,
    seen,
    (index, fromList) => {
      if (!charted(index, seen)) return;
      const next = !fromList && goal === index ? -1 : index;
      clearGoal();
      goal = next;
      updateSelection();
      map.select(goal);
    },
    choosePin,
    (house) => {
      const next = shop === house ? null : house;
      clearGoal();
      shop = next;
      updateSelection();
      map.select(-1, -1, shop);
    },
  );
  function choosePin(i) {
    clearGoal();
    pin = i;
    updateSelection();
    map.select(-1, pin);
  }
  $('#flagHere').onclick = () => {
    const i = plantFlag(p);
    if (i < 0) {
      sayMap('Remove a flag to place another.');
      return;
    }
    choosePin(i);
    persist();
  };
  $('#removePin').onclick = () => {
    if (pin < 0) return;
    p.pins.splice(pin, 1);
    choosePin(-1);
    persist();
  };
  function sayMap(message) {
    $('#mapHelp').textContent = t(message);
  }
  function drawMap() {
    localize();
    updateSelection();
    map.open(goal, pin, shop);
  }
  function updateSelection() {
    const remaining = knownCount(seen) - seen.size;
    $('#count').textContent = t(
      remaining > 0 ? '{count} visited · {remaining} unvisited on map' : '{count} visited',
      { count: seen.size, remaining },
    );
    $('#clear').hidden = goal < 0 && pin < 0 && !shop;
    $('#removePin').hidden = pin < 0;
    $('#flagHere').disabled = !!p.shelf || !!p.onGiant || !canStop(p);
    $('#warp').hidden = !travelAllowed(p, seen, goal, pin);
    const target = pin >= 0 ? p.pins[pin] : goal >= 0 ? { x: sites[goal][1], z: sites[goal][2] } : null;
    world.preview($('#warp').hidden ? null : target);
    $('#rideThere').classList.toggle('primary', $('#warp').hidden);
    $('#rideThere').hidden =
      p.onLake ||
      p.treading ||
      !p.metHorse ||
      p.island ||
      !!p.shelf ||
      !!p.onGiant ||
      !p.grounded ||
      goal>=firstWonder || goal === skySite || goal===lakeSite || offshore(sites[goal])||
      goal < 0 ||
      distance() <= sites[goal][3] ||
      !['foot', 'riding'].includes(p.rideState);
    $('#mapHelp').classList.toggle('marked', goal >= 0 || pin >= 0 || !!shop);
    if (shop) {
      const { x, z } = shop.doors[0];
      const hours = shop.kind === 'inn' ? t('Inn') + ' · 24/7' : t('Village shop') + ' · 06:00–21:00';
      $('#mapHelp').textContent = destination(shop.title, Math.round(Math.hypot(x - p.x, z - p.z))) + ' · ' + hours;
      return;
    }
    if (pin >= 0) {
      const spot = p.pins[pin];
      $('#mapHelp').textContent = destination(
        t('Flag {number}', { number: pin + 1 }),
        Math.round(Math.hypot(spot.x - p.x, spot.z - p.z)),
      );
      return;
    }
    if (p.hasDial && goal < 0) {
      sayMap('Choose a visited place or flag to travel.');
      return;
    }
    $('#mapHelp').textContent =
      goal < 0
        ? t(
            p.metHorse && !p.onGiant && !p.onLake && p.grounded && !p.island
              ? 'Select a place to mark it or ride there.'
              : 'Select a place to set a bearing.',
          )
        : destination(sites[goal][0], distance());
  }
  function clearGoal({ resetLetter = false } = {}) {
    walker.stopRide();
    goal = pin = -1;
    shop = null;
    if (resetLetter) letter = -1;
  }
  // The letter stays tracked while a map or boat destination takes the compass.
  function toggleLetter() {
    letter = letter === p.post.to ? -1 : p.post.to;
  }
  $('#clear').onclick = () => {
    if (document.activeElement === $('#clear')) $('#recenter').focus({ preventScroll: true });
    clearGoal();
    updateSelection();
    map.select(goal);
  };
  function destination(name, distance) {
    return t('{name}  ·  {distance} m', { name: t(name), distance });
  }
  let lastLanguage, notice;
  function localize() {
    if (lastLanguage === language()) return;
    lastLanguage = language();
    lastRide = '';
    place = null;
    elevation = null;
    for (const [label, direction] of compass) label.textContent = t(direction);
    if (notice) showNotice();
  }
  function showNotice() {
    // A notice may still be on screen when the player switches languages.
    const { text, params } = notice;
    $('#message').textContent = t(text, params.name ? { ...params, name: t(params.name) } : params);
  }
  function say(text, params = {}) {
    const el = $('#message');
    notice = { text, params };
    showNotice();
    el.classList.add('show');
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      notice = null;
      el.classList.remove('show');
    }, 3100);
  }
  function distance() {
    return Math.round(Math.hypot(sites[goal][1] - p.x, sites[goal][2] - p.z));
  }
  let lastRide = '';
  function riding() {
    if (p.notice) {
      say(p.notice);
      p.notice = '';
    }
    const feather = canTakeFeather(p),
      dial = atDial(p),
      chestInfo = chestAction(p),
      chest = chestInfo?.label;
    const state = [
      feather,
      chest,
      dial,
      p.nearKind,
      p.horse.kind,
      p.mounts.includes('wyrm'),
      p.hasDial,
      p.canGlide,
      p.rideState,
      p.auto,
      goal,
      p.nearHorse,
      p.metHorse,
      p.actionHint,
      p.shelf,
      p.lakeAction,
      p.canBoard,
      p.boat.mode,
      p.boat.auto,
      p.deck,
      p.flight,
      p.glide,
      p.soaring,
      p.swimming,
      p.canDive,
      p.depth > 0,
      p.landing,
      p.island,
      p.onGiant,
      p.wild?.rider,
    ].join('/');
    if (state === lastRide) return;
    lastRide = state;
    const busy = !['foot', 'riding'].includes(p.rideState);
    const panel = $('#riding');
    const water = $('#water'),
      row = $('#row'),
      aboard = p.boat.mode === 'rowing';
    const action = p.actionHint || p.lakeAction;
    const atWater = !!action || p.onLake;
    document.body.classList.toggle('lake', p.onLake);
    document.body.classList.toggle('afloat', aboard);
    const specialRide = !!p.wild?.rider || (p.mounted && p.horse.kind === 'wyrm');
    $('#jump').hidden = specialRide || p.onLake || p.swimming;
    $('#tips').hidden = specialRide || atWater || feather || dial || chest;
    $('#chest').hidden = !chest;
    if (chest) {
      $('#chest span').textContent = t(chest);
      $('#chest').dataset.action =
        chest === 'Open chest' ? 'open' : chestInfo.i < 0 ? 'seal' : chestInfo.box.mode||chestInfo.box.puzzle;
      $('#chest path').setAttribute(
        'd',
        chest === 'Open chest'
          ? 'M2 11V9q0-5 5-5h10q5 0 5 5v11H2ZM2 11h8m4 0h8M10 10h4v4h-4ZM6 4v16M18 4v16'
          : chestInfo.i < 0
            ? 'M7 10V7a5 5 0 0 1 10 0v3M4 10h16v11H4Zm8 4v3'
            : chestInfo.box.puzzle === 'turn'
              ? 'M20 6v5h-5M20 11a8 8 0 1 0-.8 4.5M12 8l3 6-3-1-3 1Z'
              : 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z',
      );
    }
    $('#dial').hidden = !dial;
    $('#feather').hidden = !feather;
    for (const row of document.querySelectorAll('.wingKeys')) row.hidden = !p.canGlide;
    for (const row of document.querySelectorAll('.depthKeys')) row.hidden = !p.mounts.includes('wyrm');
    const swimmingDragon = p.swimming && p.horse.kind === 'wyrm';
    panel.hidden =
      !swimmingDragon &&
      ((p.shelf && p.shelf !== 'road' && !action) ||
        (!!p.onGiant && !action) ||
        p.flight ||
        p.island ||
        (!chest && !dial && !feather && (atWater ? !(action || aboard) : !p.metHorse && !p.nearHorse)));
    panel.classList.toggle(
      'encounter',
      chest ||
        dial ||
        feather ||
        (atWater ? p.lakeAction === 'Board' && !p.deck : !p.metHorse && p.nearHorse),
    );
    water.hidden = !action;
    water.querySelector('span').textContent = t(action);
    const icon = p.actionHint
      ? 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'
      : p.lakeAction.startsWith('Climb')
        ? 'M6 3v18M18 3v18M6 6h12M6 12h12M6 18h12'
        : p.lakeAction === 'Ring bell'
          ? 'M12 2v2M4 17h16q-2-3-2-7a6 6 0 0 0-12 0q0 4-2 7M10 20q2 3 4 0'
          : 'M2 11h20l-4 6H6ZM2 21q2-2 5 0t5 0 5 0 5 0M7 14l9-11m-5 6 3 2';
    water.querySelector('path').setAttribute('d', icon);
    $('#reboard').hidden = !p.canBoard || p.lakeAction === 'Board';
    row.hidden = !aboard;
    row.setAttribute('aria-pressed', String(p.boat.auto));
    row.querySelector('span').textContent = t(p.boat.auto ? 'Stop' : 'Auto-row');
    document.body.classList.toggle('horseKnown', p.metHorse);
    const mount = $('#mount'),
      cruise = $('#cruise');
    const text = {
      foot: p.nearHorse ? 'Mount' : 'Call horse',
      approaching: 'Mounting…',
      calling: 'Calling…',
      mounting: 'Mounting…',
      riding: 'Dismount',
      dismounting: 'Dismounting…',
    }[p.rideState];
    const down = $('#descend'),
      up = $('#ascend');
    down.hidden = !swimmingDragon;
    up.hidden = !swimmingDragon || (!p.canDive && !p.depth);
    if (swimmingDragon) {
      down.disabled = !p.canDive;
      up.disabled = !p.depth;
      down.querySelector('span').textContent = t(p.canDive ? 'Descend' : 'Too shallow');
      up.querySelector('span').textContent = t('Rise');
    }
    const land = $('#land');
    land.hidden = !p.soaring;
    if (p.soaring) land.querySelector('span').textContent = t(p.landing ? 'Take off' : 'Land');
    mount.hidden = p.soaring || swimmingDragon || atWater || feather || dial || chest;
    const kind = p.nearKind || p.horse.kind;
    mount.querySelector('span').textContent =
      p.rideState === 'foot' && (kind !== 'bay' || p.mounts.length > 1)
        ? t(p.nearKind ? 'Ride {animal}' : 'Call {animal}', { animal: t(grazing[kind].name) })
        : t(text);
    mount.disabled = busy;
    const wingAction =
      p.mounted && kind === 'pegasus' ? (p.soaring && !p.landing ? 'Land' : 'Take off') : '';
    $('#pace').textContent = t(
      p.glide
        ? 'Dive'
        : p.swimming
          ? 'Swim faster'
          : p.soaring
            ? 'Fly faster'
            : p.mounted
              ? 'Gallop'
              : 'Run',
    );
    $('#motionKeys').textContent = p.glide ? 'A D' : 'W A S D';
    $('#motion').textContent = t(p.glide ? 'Bank' : 'Move');
    $('#leap').textContent = t(
      wingAction ||
        (!p.canGlide || p.mounted
          ? 'Jump'
          : p.glide
            ? 'Fold wings'
            : p.flight
              ? 'Open wings'
              : 'Jump · Glide'),
    );
    const jump = $('#jump');
    jump.setAttribute(
      'aria-label',
      t(wingAction || (p.glide ? 'Fold wings' : p.flight ? 'Open wings' : 'Jump')),
    );
    jump
      .querySelector('path')
      .setAttribute(
        'd',
        p.glide || p.soaring
          ? 'M12 17 2 7l6 1 4 4 4-4 6-1ZM7 19l5 3 5-3'
          : 'M5 11 7 7 12 4 19 11M12 4v14M4 21h16',
      );
    document.body.classList.toggle('flying', p.flight);
    mount.setAttribute('aria-pressed', String(p.mounted));
    mount.title = t(p.mounted ? 'Dismount (F)' : p.nearHorse ? 'Mount (F)' : 'Call and mount your horse (F)');
    if (kind !== 'bay' && p.rideState === 'foot')
      mount.title = mount.querySelector('span').textContent + ' (F)';
    cruise.hidden =
      kind === 'wyrm' ||
      p.swimming ||
      p.soaring ||
      atWater ||
      ((p.shelf || goal >=firstWonder || goal === skySite||goal===lakeSite || offshore(sites[goal])) && !p.auto) ||
      (!p.mounted && !p.auto);
    cruise.setAttribute('aria-pressed', String(!!p.auto));
    cruise.querySelector('span').textContent = t(p.auto ? 'Stop' : goal >= 0 ? 'Ride there' : 'Auto-ride');
    cruise.title = p.auto
      ? t('Stop automatic riding (R)')
      : goal >= 0
        ? t('Ride to {name} (R)', { name: t(sites[goal][0]) })
        : t('Ride ahead and steer with the camera (R)');
  }
  const sealPanel = $('#sealTip');
  let lastTrial,lastPulse,lastSealLanguage;
  function showSeal() {
    const pulse=p.runePulse;
    const site=!p.inVault&&!p.speaker&&!p.combat.active&&p.rideState==='foot'&&!p.flight&&p.grounded&&shrines.find(b=>Math.abs(p.x-b.x)<11&&Math.hypot(p.x-b.x,p.z-b.z)<10.6&&!p.defeated.includes(b.id));
    if(site){
      if(lastTrial!==site||lastPulse!==pulse||lastSealLanguage!==language()||sealPanel.hidden)showTrial(sealPanel,p,site,t);
      lastTrial=site;lastSealLanguage=language();lastPulse=pulse;return;
    }
    if(lastTrial){lastPulse=lastTrial=null}
    const box = pulse && mechanisms.find((b) => b.id === pulse.id);
    if (
      !box ||
      claimed(p, box) ||
      p.combat.active ||
      p.speaker ||
      p.rideState !== 'foot' ||
      p.flight ||
      Math.hypot(p.x - box.x, p.z - box.z) > 14 ||
      p.time - pulse.time > (pulse.effect === 'unlock' ? 4 : 16)
    ) {
      if (!sealPanel.hidden) sealPanel.hidden = true;
      return;
    }
    sealPanel.hidden = false;
    if (lastPulse === pulse && lastSealLanguage === language()) return;
    lastSealLanguage = language();
    lastPulse = pulse;
    const turn = box.puzzle === 'turn',
      solved = !sealed(p, box);
    const suggest =
      turn && p.runeTurns >= 8 && pulse.effect === 'read' && nextStone(p.puzzles[box.id]) >= 0;
    sealPanel.classList.toggle('unsealed', solved);
    sealPanel.classList.toggle('miss', pulse.effect === 'miss');
    sealPanel.querySelector('strong').textContent = t(
      solved ? 'Seal broken' : turn ? 'The three dials' : 'The star stones',
    );
    sealPanel.querySelectorAll('i').forEach((el, i) => el.classList.toggle('lit', aligned(p, box, i)));
    sealPanel.querySelector('span').textContent = t(
      solved
        ? 'The chest can now be opened.'
        : suggest
          ? 'Turn the dial beneath the golden spark.'
          : turn
            ? 'Aim all three arrows at the chest. Each dial also turns the next one clockwise.'
            : pulse.effect === 'miss'
              ? 'The stones went dark. Start with one star, then two, then three.'
              : 'Light the stones in order, from the fewest stars to the most.',
    );
  }
  let taughtGlide = false,
    taughtLift = false,
    taughtWind = false,
    taughtPeak = false,
    noticedLagoon = false,
    noticedSprings = false;
  const touch = matchMedia('(pointer: coarse)').matches;
  function tick() {
    if (letter >= 0 && letter !== p.post.to) letter = -1;
    localize();
    const rider = p.wild?.rider;
    const district = t(
      p.inVault
        ? (sanctums[p.vaultId]?.site ?? 'Rime Cave')
        : districts[rider === 'whale' ? 'sky' : p.district || 'valley'].name,
    );
    if (districtLabel.textContent !== district) districtLabel.textContent = district;
    if (!p.inVault) riding();
    else lastRide = '';
    showSeal();
    const deg = ((((view.yaw * 180) / Math.PI) % 360) + 360) % 360;
    // Fade each whole word before the rim can clip half of a direction.
    const bearing = deg / 45;
    tape.style.transform = 'translateX(' + -bearing * 50 + '%)';
    for (const [label, , mark] of compass) {
      const opacity = String(clamp((0.7 - Math.abs(mark - bearing)) * 5));
      if (label.style.opacity !== opacity) label.style.opacity = opacity;
    }
    if (p.inVault) {
      document.body.classList.remove('lake', 'afloat', 'flying');
      $('#jump').hidden = false;
      if (place !== vaultPlace(p)) {
        place = vaultPlace(p);
        $('#location').textContent = t(place);
        $('#altitude').textContent = '';
        elevation = null;
      }
      $('#bearing').hidden = true;
      return;
    }
    const ground = height(p.x, p.z);
    const special = wonderIndex(p);
    const idx =
      p.flight || (!p.grounded && !p.onLake)
        ? -1
        : special >= 0
          ? firstWonder + special
          : siteAt(p.x, p.z, p.island||p.onLake||p.treading ? p.y : ground);
    if (
      p.canGlide &&
      !taughtGlide &&
      !rider &&
      !p.mounted &&
      !p.speaker &&
      !p.onLake &&
      !p.island &&
      (p.featherTime >= 0 || nearbyLift(p.x, p.z, p.combat, p.peak) || ground > 300)
    ) {
      taughtGlide = true;
      if (p.featherTime < 0 && !p.glide)
        say(
          touch
            ? 'Tap jump again in midair to glide. Push all the way forward to dive.'
            : 'Press Space again in midair to glide.',
        );
    }
    if (p.glide) {
      taughtGlide = true;
      if (p.shoulderWind && !taughtPeak) {
        taughtLift = taughtPeak = true;
        say('The wind will carry you to the shoulder. Steer to break away.');
      }
      if (p.windTrail && !taughtWind) {
        taughtWind = taughtLift = true;
        say(
          touch
            ? 'Hands off the stick to tour the valley. Steer to leave.'
            : 'The wind will carry you around the valley. Steer to leave.',
        );
      }
      if (!taughtLift && p.lift > 0.1) {
        taughtLift = true;
        say('Release the controls to ride the updraft.');
      }
    }
    const location = rider ? wildlifeNames[rider] : p.onGiant ? 'On the Giant’s Shoulder' :
      p.depth >= 3.5
        ? belowName(p)
        : p.soaring
          ? 'Flying'
          : p.swimming && p.x > -730
            ? 'Swimming'
            : p.flight
              ? !p.glide
                ? 'Falling'
                : p.lift > 0.5
                  ? 'Updraft'
                  : p.skim > 0.2
                    ? 'Skimming'
                    : p.dive > 0.52
                      ? 'Diving'
                      : 'Gliding'
              : p.deck === 2
                ? 'Bell Gallery'
                : p.deck
                  ? 'The Belfry'
                  : p.onLake
                    ? (basinShift(p.x)?'East Mere':'Lake Vik')
                    : idx < 0
                      ? region(p.x, p.z, ground)
                      : sites[idx][0];
    // The enclosed lagoon has a walkable floor. Keep its readout separate
    // from p.depth, which controls the sea dragon's dive and swimming camera.
    const lagoon = inLagoon(p.x, p.z);
    const metres = Math.round(
      p.swimming
        ? Math.ceil(p.y)
        : rider || lagoon || p.shelf || p.onGiant || p.soaring || p.treading || p.onLake || p.island || p.flight
          ? p.y
          : ground,
    );
    const submerged = metres < 0 && (lagoon || p.depth > 0);
    if (metres !== elevation || submerged !== showingDepth) {
      elevation = metres;
      showingDepth = submerged;
      $('#altitude').textContent =
        submerged
          ? t('Depth {height} m', { height: -metres })
          : t('Elevation {height} m', { height: metres });
    }
    if (location !== place || (idx >= 0 && !seen.has(idx))) {
      place = location;
      $('#location').textContent = t(location);
      if (idx >= 0 && !seen.has(idx)) {
        seen.add(idx);
        if (idx >= waymarked) say('Discovered {name}', { name: sites[idx][0] });
        else if (idx !== 0)
          say('{name}  ·  {count} visited', { name: sites[idx][0], count: seen.size });
      }
    }
    // An island can be discovered at its summit while the bearing still leads to its landing.
    if (idx >= 0 && goal === idx && p.auto !== 'route' &&
        (!offshore(sites[idx]) || distance() <= sites[idx][3])) {
      say('Arrived at {name}', { name: sites[idx][0] });
      goal = -1;
    }
    if (
      !noticedLagoon && lagoon && p.y < -1 && p.grounded &&
      !notice && !p.speaker && !p.combat.active && !$('#hud').inert
    ) {
      noticedLagoon = true;
      say('In this lagoon you can walk on the sea floor.');
    }
    if (
      !noticedSprings && sites[idx]?.[0] === 'Hverdal' && !p.treasures.includes('soles') &&
      !notice && !p.speaker && !p.combat.active && !p.auto && !$('#hud').inert
    ) {
      noticedSprings = true;
      say('Blue flames flicker along the spring’s edge and into a cleft in the rock.');
    }
    if (
      pin >= 0 &&
      Math.hypot(p.x - p.pins[pin].x, p.z - p.pins[pin].z) < 4 &&
      p.island === p.pins[pin].island &&
      p.grounded
    )
      pin = -1;
    const target = $('#bearing');
    const sailing = p.boat.mode === 'rowing';
    if (shop) {
      const { x, z } = shop.doors[0];
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < 2 || d > 95 || p.room || p.onLake) shop = null;
    }
    target.hidden = !sailing && goal < 0 && pin < 0 && !shop && letter < 0;
    if (!target.hidden) {
      const { name, x, z } = sailing
        ? p.boat.destination
        : shop
          ? { ...shop.doors[0], name: shop.title }
          : pin >= 0
            ? { ...p.pins[pin], name: t('Flag {number}', { number: pin + 1 }) }
            : goal >= 0
              ? { name: sites[goal][0], x: sites[goal][1], z: sites[goal][2] }
              : { ...postTarget(p, letter), name: letterName(p.post) };
      const a = Math.atan2(x - p.x, p.z - z) - view.yaw;
      const side = Math.atan2(Math.sin(a), Math.cos(a));
      target.textContent =
        (side < -0.16 ? '←  ' : side > 0.16 ? '→  ' : '↑  ') +
        destination(name, Math.round(Math.hypot(x - p.x, z - p.z)));
    }
    if (p.edge === 'water' && p.edge !== lastEdge && !p.lakeAction) {
      if (p.rideState === 'foot' && p.grounded && (p.nearKind || p.horse.kind) === 'wyrm' &&
          p.mounts.includes('wyrm') && seaShore(p.x, p.z, p.y))
        say(touch ? 'Tap the mount button to ride your sea dragon.' : 'Press F to ride your sea dragon.');
      else say(p.mounted ? 'Deep water ahead. Follow the shore.' : 'Deep water. Try freezing the edge.');
    }
    lastEdge = p.edge;
  }
  return {
    drawMap,
    tick,
    say,
    clearGoal,
    toggleLetter,
    get trackingLetter() {
      return letter >= 0 && letter === p.post.to;
    },
    warp() {
      if (!walker.travelTo(seen, goal, pin)) {
        sayMap('No safe landing here.');
        return false;
      }
      clearGoal();
      return true;
    },
    get goal() {
      return goal;
    },
  };
}
