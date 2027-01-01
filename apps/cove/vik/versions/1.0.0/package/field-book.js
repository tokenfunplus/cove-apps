import { hunts } from './hunts.js';
import { moves, equippedBlade, techniqueText } from './arts.js';
import { weaponName, worn, weapons as skins } from './wardrobe.js';
import { t } from './locale.js';
import { lore, notes, names, techniques } from './field-words.js';
import { wildPrompt, range, weapons } from './wildlife.js';
import { equipArm, canDraw, toggleArm, fixtures, aiming } from './arsenal.js';
const $ = (s) => document.querySelector(s);
const icon = {
  briar: 'M3 22 23 3l-4 8L3 22Zm5 3 16-12-6 9Zm-5-9 12-13-3 7Z',
  rime: 'M14 2v24M4 8l20 12M4 20 24 8M10 5l4 4 4-4M10 23l4-4 4 4M5 12l5 2-1 5m14-7-5 2 1 5',
  cinder: 'M5 23 19 3m-6 2q6 1 9 0l3 8q-8 5-14-1Zm-11 12 3 2M13 20l5 4M3 26h21',
};
const shapes = {
  boar: 'M23 54 34 31 50 17 47 30 65 26 83 14 86 26 Q121 19 150 44 L146 68 137 71 138 92 125 92 118 72 79 75 73 94 60 94 59 73 39 84 18 76 14 61 Z M16 63 Q36 52 45 69L34 79M64 34 79 42 57 57 45 45 M39 69Q55 77 65 57Q65 83 44 81 M148 45 Q170 57 165 38T156 45 M87 33l-4 20 13-15 2 17 10-17 2 18 8-19',
  lynx: 'M42 58 45 26 40 9 63 31 90 31 111 10 104 32 107 50 119 68 106 66 116 82 96 76 73 91 53 76 36 82 42 69 28 70Z M53 46Q66 47 71 60Q56 61 53 46M94 45Q80 46 77 60Q91 60 94 45M68 66 79 66 73 72Z M59 67 19 56M56 71 14 74M88 66 127 55M90 71 149 80M103 36Q154 23 158 67L147 90 132 90 137 68 M157 61Q171 50 169 39',
  beetle:
    'M59 51 47 25 34 25M124 51 138 25 154 24 M55 59 28 54 19 76 M128 59 158 54 169 76 M63 76 49 79 36 98 M117 76 139 81 148 98 M90 19Q62 19 57 52Q51 93 92 96Q131 93 126 52Q119 19 90 19 M92 96 92 36 79 26 81 14 92 21 103 14 105 26 92 36 M60 54 123 54 M75 62 82 74 75 86 67 74Z M109 62 117 74 109 86 101 74Z',
  jelly:
    'M58 50 Q56 10 91 12Q125 11 127 50L137 56Q91 74 49 56Z M61 35 40 20 56 46 M123 34 143 18 129 44M91 22 80 35 92 49 103 35Z M62 64Q85 81 54 96M78 68Q85 86 76 100 M93 67Q83 84 94 90L99 102 M111 65Q94 90 120 97 M124 62Q131 83 143 85 M71 52a4 3 0 1 0 1 0 M108 52a4 3 0 1 0 1 0',
  dovre:
    'M79 21 89 10 98 22 112 17 129 29 Q152 42 168 13 Q167 59 126 53 L133 65 118 64 123 81 114 77 103 92 92 100 75 87 64 76 58 82 61 64 49 66 56 52 Q15 63 13 14 Q33 41 55 31 L68 18Z M59 32 72 40 84 36 76 52 63 47Z M120 32 108 39 97 36 105 52 117 47Z M90 22 81 33 90 42 99 33Z M67 65Q90 53 113 65L109 77Q90 85 71 77Z M77 70h5 M99 70h5 M91 54V43M25 36Q38 47 49 44M133 43 150 40',
  runa: 'M62 29 58 11 81 23 93 17 106 23 127 12 123 32 Q144 15 177 23 L153 38 169 39 146 50 160 51 123 66 130 70 111 76 110 91 102 86 93 101 84 86 75 92 74 75 55 70 64 66 27 52 42 50 15 39 33 38 8 22 Q41 16 62 29Z M65 30Q93 40 91 46L93 54 96 46Q94 40 120 30 M91 41a12 12 0 1 1-21-7M96 41a12 12 0 1 0 21-7M81 41a2 3 0 1 0 1 0M105 41a2 3 0 1 0 1 0 M72 60 78 66 84 60 93 68 102 60 109 66 115 59 M62 33 74 56M121 33 113 56',
  skar: 'M69 62Q87 43 111 57L122 78 99 92 77 88 60 73Z M84 56C125 39 102 9 75 21L87 24 64 44 60 18Q80 -2 111 14Q144 36 117 65 M106 46 118 53 M108 32 123 32 M101 21 112 13 M87 21 89 10 M66 59 42 52 14 29 19 60 38 72 31 59 54 75Z M115 60 140 49 171 26 162 59 141 72 154 52 126 77Z M68 72 48 77 37 98 M76 80 61 88 59 101M117 70 139 75 149 99 M109 83 125 88 128 103 M79 70l6 3 M97 73l7-4 M85 83l4 12 5-11',
  vesper:
    'M93 7 103 23 127 18 132 42 151 54 130 65 124 88 100 85 92 104 82 85 61 89 52 66 33 54 55 41 60 21 81 23Z M123 54a31 31 0 1 0 0 1Z M68 55Q92 23 117 54 Q93 84 68 55Z M100 55a8 13 0 1 1 0-1 M13 82Q-5 55 133 22Q220 2 122 57Q17 97 13 82 M20 14l6 8 7 2-8 4-4 7-3-8-8-4 8-3ZM161 72l5 9 9 5-10 4-5 9-4-11-8-3 9-4Z',
  dragon:
    'M14 64 Q9 45 42 43 L51 32 44 20 67 32 Q104 22 120 41 L137 26 129 39 170 19 150 46 173 42 146 61 167 62 143 75 Q162 83 171 104 L111 104 Q124 81 94 69 L72 77 37 73 Z M63 45 91 44 71 52Z M105 46 Q135 54 136 92 M24 55 31 52 M32 63 80 63 95 56 M90 34 116 27 144 14 122 39 M62 73 65 66 70 74',
  whale:
    'M13 50Q21 22 82 40Q130 64 150 55L147 36 161 46 180 42 170 59Q165 75 99 72L61 94 67 74 Q13 75 13 50Z M14 54Q34 66 76 60 M54 47a4 4 0 1 0 1 0 M86 56 67 74M18 21Q34 10 41 22 M36 29Q59 16 68 27',
  giant:
    'M41 96 38 77 23 82 26 55 41 46 29 38 42 36 48 15 59 34 67 29 76 39 94 31 101 5 115 32 136 21 139 40 160 63 158 87 139 88 131 71 129 102 102 99 98 79 78 81 71 101Z M48 49 95 54 123 43 M48 53 68 61 50 60 M91 60 107 55 110 61Z M72 60 62 73 79 72 M57 78 65 93 73 77',
  stag: 'M91 102 74 77 61 42 40 34 65 33 87 51 105 32 129 34 111 48 103 79Z M71 68 81 72 75 61 M88 95 97 92M70 39Q29 26 32 3M58 32 60 11 51 6M49 27 21 17 M97 36Q147 24 152 6 M119 30 119 10 M139 20 167 19',
  wolf: 'M89 98 70 84 38 93 48 73 23 80 46 54 43 13 75 32 105 32 139 13 130 56 155 79 129 74 138 92 111 83Z M50 26 65 41 54 47 M63 54 81 63 73 66Z M119 53 99 63 107 66Z M79 79 101 79 90 88Z',
  eagle:
    'M16 70Q7 50 38 43Q49 22 94 16L143 31 125 34 166 57 139 58 161 77 122 67 135 91 96 77 83 96 59 67 41 60 34 77 30 56Z M42 40 83 33 51 51Z M55 42 61 45 M87 40 117 50M84 58 128 74',
  guardian:
    'M68 95 41 54 59 29 89 23 119 30 138 59 106 98Z M84 24 62 36 60 60 88 83 118 58 113 36 92 24 M61 51 81 58 76 64 M109 51 93 58 101 64 M53 39 20 19 13 6M31 26 37 7 M124 37 156 21 170 5M147 25 144 7 M89 31 99 43 88 50 79 43Z',
  serpent:
    'M17 58 42 36 67 31 94 13 83 38Q116 48 111 82L135 63 158 83 169 70 M17 58 36 65Q85 48 79 87 M31 52 44 53M53 43a3 3 0 1 0 1 0 M82 42 115 33 97 49 127 48 108 60 M11 86 Q39 77 74 89T172 89 M31 99 68 101',
  sword: 'M44 84 120 16 137 10 132 27 58 94Z M43 66 76 99 M33 101 54 82 M68 70 125 21',
  bow: 'M42 14 Q102 21 101 44L114 54Q111 78 139 91 M42 14 139 91 M66 80 135 17 132 31 M123 19 135 17',
  spear: 'M29 99 123 30 127 17 164 3 135 35 124 34 33 102ZM117 30 126 41 M104 47 117 74 114 39',
  axe: 'M34 101 126 12 131 20 41 105 Z M85 22 Q91 36 106 31 L127 55 Q102 77 123 87 Q153 72 154 44 L126 37 105 12Z',
};
function sketch(id) {
  const lines = shapes[id];
  return (
    '<svg viewBox="0 0 185 111" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="none"><path stroke="#c5a16f" stroke-width=".7" d="M10 91H174M13 34H171M86 6V104"/><path stroke="#bb8153" transform="translate(-1.7,1.5)" stroke-width="1.6" d="' +
    lines +
    '"/><path stroke="#583b2e" stroke-width="2.4" fill="#d79d5240" d="' +
    lines +
    '"/></svg>'
  );
}
function text(el, value) {
  if (el.textContent !== value) el.textContent = value;
}
export function book(p, walker, open, save, say) {
  const page = $('#leaf'),
    read = $('#study'),
    act = $('#wildAct'),
    draw = $('#unsheathe');
  let chosen='';
  function display(which, id=''){
    const w=p.wild, isNotes=which==='journal';
    const all = isNotes ? [...Object.keys(w.records), ...p.defeated.filter(key=>Object.hasOwn(hunts,key))] : w.gear;
    chosen = all.includes(id) ? id : isNotes ? (all.includes(w.last) ? w.last : all.at(-1)) : w.arm;
    page.replaceChildren();
    if (!all.length) {
      const copy = document.createElement('p');
      copy.textContent = t('Look for movement. Hold your gaze to sketch an animal.');
      page.append(copy);
      return;
    }
    const index = document.createElement('div');
    index.className = 'contents';
    for (const key of all) {
      const btn = document.createElement('button');
      btn.dataset.name = key;
      btn.setAttribute('aria-pressed', key === chosen);
      btn.textContent =
        (isNotes ? '' : weapons.indexOf(key) + 1 + '   ') +
        t(isNotes ? (hunts[key]?.name ?? names[key]) : weaponName(p, key, names[key])) +
        (!isNotes && w.arm === key ? '  ◈' : '');
      btn.onclick = () => {
        display(which, key);
        page.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      };
      index.append(btn);
    }
    const article = document.createElement('article');
    article.innerHTML =
      '<div class="specimen">' +
      sketch(chosen) +
      '</div><section><small></small><h2></h2><p></p><div></div></section>';
    const s = article.querySelector('section'),
      foot = s.lastElementChild;
    s.querySelector('h2').textContent = t(
      isNotes ? (hunts[chosen]?.name ?? names[chosen]) : weaponName(p, chosen, names[chosen]),
    );
    if (isNotes && Object.hasOwn(hunts, chosen)) {
      const den = hunts[chosen];
      s.querySelector('small').textContent = t(den.place);
      s.querySelector('p').textContent = t(den.lore);
      for (const value of [den.animal, 'Defeated']) {
        const tag = document.createElement('span');
        tag.textContent = t(value);
        foot.append(tag);
      }
    } else if (isNotes) {
      const r = w.records[chosen];
      s.querySelector('small').textContent = t('First seen') + (r.place?' · ' + t(r.place):'');
      s.querySelector('p').textContent = t(lore[chosen]);
      for (const a of r.notes) {
        const tag = document.createElement('span');
        tag.textContent = t(notes[a]);
        foot.append(tag);
      }
    } else {
      s.querySelector('small').textContent = t('Weapons') + '  /  0' + (weapons.indexOf(chosen) + 1);
      const blade = equippedBlade(p);
      const extra =
        blade && chosen === w.arm ? techniqueText(blade, t, matchMedia('(pointer:coarse)').matches) : '';
      s.querySelector('p').textContent = t(techniques[chosen]) + (extra ? '  ' + extra : '');
      const btn = document.createElement('button'),
        stow = w.arm === chosen && w.ready && !p.combat.active;
      btn.id = 'wearArm';
      btn.textContent = t(!canDraw(p) ? 'Draw on foot' : stow ? 'Stow' : 'Equip');
      btn.disabled = !canDraw(p) || p.combat.action !== 'idle';
      btn.onclick = () => {
        if (stow) toggleArm(p);
        else equipArm(p, chosen);
        save();
        display(which, chosen);
      };
      foot.append(btn);
    }
    page.append(index, article);
    const extras = [
      ['scale', 'Ember scale · One breath shield per encounter'],
      ['fish', 'Lake trout · An extra heart'],
      ['wood', 'Pine torch · Draw your axe to deter wolves'],
      ['rope', 'A climbing rope · Jump higher'],
    ];
    for (const [key, msg] of extras)
      if (!isNotes && w[key]) {
        const q = document.createElement('small');
        q.textContent = t(msg);
        page.append(q);
      }
  }
  function journal(){
    open('bag','journal');
  }
  read.onclick = () => {
    if (p.wild.watch) p.wild.last = p.wild.watch.beast ?? p.wild.watch.id;
    journal();
  };
  draw.onclick = () => {
    if (p.combat.active) {
      open('bag','weapons');
    } else toggleArm(p);
  };
  function update() {
    const w = p.wild,
      c = p.combat,
      arm = w.arm,
      ready = w.ready || c.active;
    const id = wildPrompt(p);
    w.prompt = id;
    act.hidden = !id;
    if (id)
      text(
        act.firstElementChild,
        id === 'whale' || id === 'giant'
          ? t('Ride along')
          : id === 'leave'
            ? t('Jump off')
            : t('Pick up {name}', { name: t(names[id]) }),
      );
    document.body.classList.toggle('occupied', !!id || !!w.rider);
    act.classList.toggle('onWhale', w.rider === 'whale');
    draw.hidden = !!id || !canDraw(p) || (!ready && w.gear.length === 1 && !w.watch && !worn(p,skins));
    if (!draw.hidden)
      text(
        draw.firstElementChild,
        c.active ? t(weaponName(p,arm,names[arm])) : ready ? t('Stow') : t('Draw') + ' · ' + t(weaponName(p,arm,names[arm])),
      );
    draw.lastElementChild.textContent = c.active ? 'B' : 'L';
    const animal = w.watch;
    const observed = animal?.beast ?? animal?.id;
    const seen = animal && w.records[observed]?.notes.includes(w.note);
    read.hidden = !!id || !animal || c.active || !!p.speaker;
    if (!read.hidden) {
      text(
        read.firstElementChild,
        seen ? t(names[observed]) + ' · ' + t(notes[w.note]) : t('Watch quietly'),
      );
      read.style.setProperty('--study', (seen ? 100 : Math.min(100, (w.studied / 1.45) * 100)) + '%');
      read.disabled = !seen;
    }
    const hurt = p.heat?.recovery > 0;
    $('#battle').hidden = !ready && !hurt;
    $('#vitality').hidden = !c.active && !hurt;
    $('#marks').hidden = !c.active;
    $('#wound').hidden = !c.active && !hurt;
    $('#block').hidden = !c.active || arm === 'bow';
    $('#block').classList.toggle('cutting', !!c.block);
    $('#dodge').hidden = !c.active;
    $('#throw').hidden = arm !== 'spear';
    const tech = $('#technique'),
      blade = equippedBlade(p);
    tech.hidden = !ready || !blade;
    if (!tech.hidden) {
      const art = moves[blade],
        remaining = c.recast[blade];

      if (tech.dataset.blade !== blade) {
        tech.dataset.blade = blade;
        tech.querySelector('path').setAttribute('d', icon[blade]);
      }
      const name = t(art.name);
      text(tech.querySelector('span'), name);
      text(tech.querySelector('b'), remaining > 0 ? String(Math.ceil(remaining)) : '');
      if (tech.title !== name + ' · X') tech.title = name + ' · X';
      const label = name + (remaining > 0 ? ' · ' + t('{n} s', { n: Math.ceil(remaining) }) : '');
      if (tech.getAttribute('aria-label') !== label) tech.setAttribute('aria-label', label);
      tech.disabled = remaining > 0 || c.action !== 'idle' || !canDraw(p) || p.treading || c.block;
      tech.classList.toggle('cooling', remaining > 0);
      if (remaining) tech.style.setProperty('--charge', 360 * (1 - remaining / art.cooldown) + 'deg');
    }
    $('#attack').disabled = w.shotWait > 0 && arm === 'bow';
    text($('#attack span'), t(arm === 'bow' ? 'Shoot' : 'Attack'));
    const focus = w.enemy?.id === 'wolf' ? c.focus : w.enemy;
    $('#threat').hidden = !c.field || !focus;
    if (c.field && focus) {
      text(
        $('#threat b'),
        t(names[focus.id]) +
          '  ·  ' +
          t(focus.casting > 0 || focus.flame ? 'Breathe fire' : notes[focus.mode]),
      );
      $('#threat i').style.transform = 'scaleX(' + focus.hp / focus.maxHp + ')';
    }
    const ret = $('#reticle');
    ret.hidden = !w.aim;
    if (w.aim) {
      ret.style.setProperty('--power', w.aim * 360 + 'deg');
      ret.classList.toggle('locked', !!aiming(p, walker.view.yaw, walker.view.pitch));
    }
    const hint = fixtures.find(
      (f) =>
        !w[f.id] &&
        range(p, f) < (f.id === 'bell' ? 21 : 5) &&
        (f.id !== 'bell' || (!c.cleared && !w.seals.includes(f.n))),
    );
    if (hint && !c.active && !id && w.lastHint !== hint) {
      w.lastHint = hint;
      say(
        { bell: 'Ring both bells', rope: 'Cut the rope', wood: 'Split pine', fish: 'Spear a trout' }[
          hint.id
        ],
      );
    }
    if (w.notice) {
      say(w.notice);
      w.notice = '';
    }
    if (w.dirty) {
      w.dirty = false;
      save();
    }
  }
  return { display, update, journal };
}
