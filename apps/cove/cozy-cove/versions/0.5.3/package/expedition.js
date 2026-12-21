import { icon } from './icons.js';
import {
  locations,
  areas,
  nodes,
  resources,
  stalls,
  tools,
  dishes,
  stages,
  echoNotes,
  distance,
  treasure,
  available,
  affordable,
  yieldCount,
} from './journey.js';

const keys = {
  forest: ['wood', 'apple', 'mushroom'],
  mine: ['ore', 'gem', 'cave'],
  pasture: ['wool', 'feed', 'mill'],
  beach: ['shell', 'pearl', 'trade'],
  village: ['smith', 'kitchen', 'trade', 'keeper'],
};
const names = {
  wood: 'Timber',
  ore: 'Iron',
  gem: 'Crystal',
  pearl: 'Dig',
  shell: 'Shells',
  wool: 'Shear',
  feed: 'Feed',
  mushroom: 'Forage',
  apple: 'Apples',
  mill: 'Mill',
  cave: 'Echo',
  smith: 'Craft',
  kitchen: 'Cook',
  trade: 'Trade',
  keeper: 'Beacon',
};
const smallIcon = {
  pearl: 'shovel',
  feed: 'apple',
  cave: 'gem',
  mill: 'wool',
  trade: 'bag',
  smith: 'hammer',
  kitchen: 'soup',
  keeper: 'lighthouse',
};
const crops = { carrot: 'Carrot', flower: 'Sunflower', berry: 'Strawberry', fish: 'Any fish' };

export function actions(area) {
  const slots = keys[area].map((k) => ['find:' + k, smallIcon[k] || k, names[k]]);
  // Visiting the market from the beach follows the north bridge.
  if (area === 'beach') slots[2] = ['go:village', 'village', 'Port'];
  if (area !== 'village') slots.push(['kit', 'bag', 'Pack']);
  return [...slots, ['go:farm', 'house', 'Home']];
}

export function describeSpot(s, key) {
  if (stalls[key]) return stalls[key].name;
  if (!nodes[key]) return '';
  if (s.trip.gathered.includes(key))
    return nodes[key] === 'wool' && !s.trip.fed.includes(key) ? 'Offer an apple' : 'Back tomorrow';
  return resources[nodes[key]].verb;
}

export function expedition({
  get,
  view,
  sheet,
  row,
  primary,
  dialog,
  notice,
  sfx,
  commit,
  reach,
  reward,
  toast,
}) {
  let echoInput = [],
    echoRun = 0;
  const marks = document.getElementById('regions');
  const status = document.getElementById('location');
  const panel = document.getElementById('game');
  const playerMap = document.getElementById('worldMap');
  const inventory = document.getElementById('kit');
  const amount = (key, n) => '<span class="supply">' + icon(key, 23) + n + '</span>';
  const caption = (text) => '<p class="explain">' + text + '</p>';
  const go = (id) =>
    '<button class="primary" data-do="go:' +
    id +
    '">' +
    icon(areas[id].icon, 26) +
    'Travel to ' +
    areas[id].name +
    '</button>';
  function refresh() {
    const { trip: t, room } = get(),
      area = areas[t.area];
    status.textContent = area.name;
    playerMap.title = 'World map (M)';
    playerMap.hidden = room;
    inventory.innerHTML =
      icon('hammer', 27) + '<span>Pack<small><span>Beacon</span> · ' + t.stage + '/3</small></span>';
    playerMap.setAttribute('aria-label', 'World map · ' + area.name);
    if (!marks.hidden) drawMap();
  }
  function drawMap() {
    marks.innerHTML = locations
      .map((key) => {
        const v = areas[key];
        return (
          '<button class="region ' +
          (get().trip.area === key ? 'here' : '') +
          '" data-do="go:' +
          key +
          '" title="' +
          v.hint +
          '">' +
          icon(v.icon, 26) +
          v.name +
          '</button>'
        );
      })
      .join('');
  }
  function showMap(open) {
    dialog.close();
    marks.hidden = !open;
    view.map(open);
    panel.classList.toggle('atlas', open);
    if (open) {
      drawMap();
      marks.querySelector('.here')?.focus({ preventScroll: true });
    } else playerMap.focus({ preventScroll: true });
    document.getElementById('toast').hidden = true;
    document.getElementById('mapExit').hidden = !open;
  }
  function position(anchor) {
    if (marks.hidden) return;
    [...marks.children].forEach((el, i) => {
      const [x, y] = anchor('go:' + locations[i]);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    });
  }
  function requirements(cost) {
    return (
      '<span class="requirements">' +
      Object.entries(cost)
        .map(([k, n]) => {
          const qty = available(get(), k);
          return (
            '<span title="' +
            (resources[k]?.name || crops[k]) +
            '" class="' +
            (qty >= n ? 'enough' : 'missing') +
            '">' +
            icon(k, 22) +
            (resources[k]?.name || crops[k]) +
            ' ' +
            qty +
            '/' +
            n +
            '</span>'
          );
        })
        .join('') +
      '</span>'
    );
  }
  function pack() {
    const t = get().trip,
      stage = stages[t.stage];
    sheet(
      'Explorer’s pack',
      'bag',
      '<div class="supplies">' +
        Object.entries(resources)
          .map(([k, r]) => '<div>' + amount(k, t.stock[k]) + '<small>' + r.name + '</small></div>')
          .join('') +
        '</div>' +
        '<h3>Beacon repairs · ' +
        t.stage +
        '/3</h3>' +
        (stage
          ? '<div class="card">' + stage.name + requirements(stage.cost) + '</div>'
          : caption('The light is on. The harbor pays you 18 coins every morning.')) +
        '<p>' +
        t.visited.length +
        '/6 islands visited · ' +
        t.tools.length +
        '/3 tools · ' +
        t.dishes.filter((n) => n > 0).length +
        '/3 recipes</p>' +
        (t.area === 'village' ? primary('keeper', 'Visit the lighthouse') : go('village')) +
        primary('map', 'Explore the map'),
    );
  }
  function villageMenu(k) {
    const s = get(),
      t = s.trip;
    if (k === 'trade') {
      sheet(
        'Harbor exchange',
        'bag',
        caption('Sell one material at a time. Keep some for tools and the lighthouse.') +
          Object.keys(resources)
            .map((r) =>
              row(
                'exchange:' + r,
                r,
                resources[r].name + ' × ' + t.stock[r],
                'Sell one',
                amount('coin', resources[r].price),
                '',
                !t.stock[r],
              ),
            )
            .join('') +
          primary('kit', 'See repair supplies'),
      );
    }
    if (k === 'smith' || k === 'kitchen') {
      const craft = k === 'smith';
      sheet(
        stalls[k].name,
        stalls[k].icon,
        caption(
          craft
            ? 'Tools stay with you and work automatically.'
            : 'Cook a meal to order. Teo sells it for you. The cheapest fish goes first.',
        ) +
          (craft ? tools : dishes)
            .map((r, i) => {
              const built = craft && t.tools.includes(r.icon);
              const label = craft
                ? r.name
                : r.name + ' · ' + (r.pay + (s.friends[1].hearts >= 2 ? 5 : 0)) + ' coins';
              return row(
                (craft ? 'build:' : 'cook:') + i,
                r.icon,
                label,
                (craft ? r.detail : 'Served ' + t.dishes[i] + ' times') +
                  (built ? '' : requirements(r.cost)),
                built ? '<b>Owned</b>' : '',
                built ? 'active' : '',
                built || !affordable(s, r.cost),
              );
            })
            .join('') +
          primary('map', 'Find ingredients'),
      );
    }
    if (k === 'keeper') {
      const stage = stages[t.stage];
      sheet(
        'Lantern Port',
        'lighthouse',
        '<div class="card">Mira, lighthouse keeper<small>' +
          (stage
            ? 'The fog rolls in every night. Can you help me bring the beacon back?'
            : 'The fleet made it home! Expect 18 coins each morning from the harbor.') +
          '</small></div>' +
          stages
            .map((r, i) =>
              row(
                'repair:' + i,
                r.icon,
                r.name,
                i < t.stage
                  ? 'Complete'
                  : i === t.stage
                    ? 'Earn ' + 25 * (i + 1) + ' coins' + requirements(r.cost)
                    : 'Finish the previous repair',
                '',
                i < t.stage ? 'active' : '',
                i !== t.stage || !affordable(s, r.cost),
              ),
            )
            .join('') +
          primary('map', 'Explore the map'),
      );
    }
    if (k === 'mill')
      sheet(
        'Clover mill',
        'wool',
        caption('Shear the flock each morning. Offer each sheep an apple for extra wool.') +
          row(
            'weave',
            'wool',
            'Weave a blanket',
            'Sold for 34 coins' + requirements({ wool: 2 }),
            '',
            '',
            t.stock.wool < 2,
          ) +
          caption('Blankets woven · ' + t.woven) +
          go('forest'),
      );
  }
  function dig(id) {
    const s = get(),
      cells = s.trip.dug[+id.at(-1) - 1],
      goal = treasure(s.day, id),
      won = cells.includes(goal);
    const clues = Array.from({ length: 16 }, (_, i) => {
      const seen = cells.includes(i),
        d = distance(i, goal);
      const word = seen ? (d === 0 ? 'Pearl' : d + ' steps') : 'Dig';
      return (
        '<button data-do="dig:' +
        id +
        ':' +
        i +
        '" aria-label="' +
        word +
        ', row ' +
        (Math.floor(i / 4) + 1) +
        ' column ' +
        ((i % 4) + 1) +
        '" class="' +
        (seen && d === 1 ? 'warm' : '') +
        '" ' +
        (seen || won ? 'disabled' : '') +
        '>' +
        (seen ? d || icon('pearl', 36) : '') +
        '</button>'
      );
    });
    sheet(
      'Buried treasure',
      'treasure',
      caption(
        won
          ? 'Pearl found! ' +
              (cells.length <= 4 ? 'You also earned 8 coins.' : 'The pearl is in your pack.')
          : 'Dig in the sand. Each number tells you how many steps to the pearl, moving across and down or up.',
      ) +
        '<div class="sand">' +
        clues.join('') +
        '</div>' +
        caption(countDigs(cells.length) + (won ? '' : ' · Find it in four digs for 8 bonus coins.')) +
        (won ? primary('close', 'Return to the beach') : ''),
    );
  }
  function countDigs(n) {
    return n + ' dig' + (n === 1 ? '' : 's');
  }
  const chimes = ['Rose', 'Sun', 'Mint', 'Blue'];
  function echo() {
    const level = get().trip.echo;
    echoInput = [];
    sheet(
      'Crystal echo',
      'gem',
      level === 3
        ? '<div class="card">All three echoes found. A new melody arrives tomorrow.</div>' +
            primary('close', 'Leave the mine')
        : caption(
            'Round ' +
              (level + 1) +
              '/3 · Earn ' +
              (level + 1) +
              ' crystal' +
              (level ? 's' : '') +
              '. Watch the stones, then tap them in the same order.',
          ) +
            '<div class="chimes">' +
            chimes
              .map(
                (name, i) =>
                  '<button disabled data-do="tone:' +
                  i +
                  '">' +
                  icon('gem', 46) +
                  '<span>' +
                  (i + 1) +
                  ' ' +
                  name +
                  '</span></button>',
              )
              .join('') +
            '</div>' +
            '<p id="sequence" aria-live="polite">Ready when you are.</p>' +
            primary('listen', 'Play sequence'),
    );
  }
  dialog.addEventListener('close', () => {
    if (!dialog.open) echoRun++;
  });
  async function listen() {
    const run = ++echoRun;
    const notes = echoNotes(get().day, get().trip.echo),
      seq = document.getElementById('sequence');
    const pads = [...dialog.querySelectorAll('.chimes button')],
      play = dialog.querySelector('[data-do="listen"]');
    echoInput = [];
    play.disabled = true;
    pads.forEach((b) => (b.disabled = true));
    for (const n of notes) {
      if (!dialog.open || run !== echoRun || !seq.isConnected) return;
      pads[n].classList.add('lit');
      seq.textContent = n + 1 + ' · ' + chimes[n];
      sfx('note' + n);
      await new Promise((r) => setTimeout(r, 555));
      pads[n].classList.remove('lit');
      seq.textContent = '·';
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!seq.isConnected) return;
    seq.textContent = 'Your turn · 0/' + notes.length;
    pads.forEach((b) => (b.disabled = false));
    play.disabled = false;
    play.textContent = 'Replay';
    if (dialog.open && run === echoRun) pads[0].focus({ preventScroll: true });
  }
  async function inputTone(n) {
    const s = get(),
      notes = echoNotes(s.day, s.trip.echo);
    sfx('note' + n);
    echoInput.push(n);
    const seq = document.getElementById('sequence');
    if (n !== notes[echoInput.length - 1]) {
      echoInput = [];
      seq.textContent = 'Try again from the first note.';
      return;
    }
    seq.textContent = 'Your turn · ' + echoInput.length + '/' + notes.length;
    if (echoInput.length === notes.length && (await commit('echo', echoInput))) {
      sfx('catch');
      echo();
      notice('A perfect echo! +' + get().trip.echo + ' crystals');
    }
  }
  async function travel(id, warp) {
    if (!areas[id]) return;
    if (!marks.hidden) showMap(false);
    if (await commit('travel', id)) {
      if (warp) view.teleport(id);
      toast(areas[id].name + ' · ' + areas[id].hint, 2600);
    }
  }
  async function visit(id, feed = false) {
    const n = view.spots.get(id),
      key = nodes[id];
    if (!n) return;
    dialog.close();
    await reach(id);
    if (n.area !== get().trip.area && !(await commit('travel', n.area))) return;
    const s = get(),
      t = s.trip;
    if (key === 'wool' && (feed || t.gathered.includes(id))) {
      if (t.fed.includes(id)) return toast('This sheep has had an apple today.');
      if (!t.stock.apple) return toast('Bring an apple from Maple Woods for extra wool.');
      if (await commit('feed', id)) {
        sfx('pet');
        view.action('pet');
        reward(id, 'wool');
        toast('A happy sheep! +1 wool');
      }
      return;
    }
    if (key === 'pearl') return dig(id);
    if (key) {
      if (t.gathered.includes(id)) return toast('Come back tomorrow for more.');
      if (await commit('gather', id)) {
        sfx('harvest');
        view.action(key === 'wood' ? 'chop' : key === 'ore' || key === 'gem' ? 'mine' : 'harvest');
        reward(id, key);
        toast(
          '+' +
            yieldCount(s, key) +
            ' ' +
            resources[key].name.toLowerCase() +
            ' · ' +
            get().trip.stock[key] +
            ' in your pack',
        );
      }
      return;
    }
    sfx('open');
    if (id === 'cave') echo();
    else villageMenu(id);
  }
  async function run(key) {
    const [action, k, v] = key.split(':'),
      s = get(),
      t = s.trip;
    if (action === 'map') {
      sfx('open');
      if (s.room && !(await commit('room'))) return;
      showMap(marks.hidden);
      return;
    }
    if (action === 'enter' || action === 'go') {
      dialog.close();
      return travel(k, action === 'go');
    }
    if (action === 'kit') {
      sfx('open');
      pack();
      return;
    }
    if (view.spots.has(key)) return visit(key);
    if (action === 'find') {
      if (stalls[k]) return visit(k);
      const feed = k === 'feed';
      const id = Object.keys(nodes).find(
        (id) => nodes[id] === (feed ? 'wool' : k) && !(feed ? t.fed : t.gathered).includes(id),
      );
      if (!id) return toast('All done here. Come back tomorrow.');
      return visit(id, feed);
    }
    if (action === 'dig') {
      if (await commit('dig', { id: k, cell: +v })) {
        sfx(get().trip.gathered.includes(k) ? 'catch' : 'plant');
        dig(k);
      }
      return;
    }
    if (action === 'listen') {
      void listen();
      return;
    }
    if (action === 'tone') return inputTone(+k);
    if (action === 'weave') {
      if (await commit('weave')) {
        sfx('shop');
        villageMenu('mill');
        notice('Blanket sold · +34 coins');
      }
      return;
    }
    if (action === 'exchange') {
      if (await commit('trade', k)) {
        sfx('shop');
        villageMenu('trade');
        notice('Sold one · +' + resources[k].price + ' coins');
      }
      return;
    }
    if (await commit(action, +k)) {
      sfx('catch');
      if (action === 'repair' && get().trip.stage === 3) {
        dialog.close();
        reward('keeper', 'lighthouse');
        toast('The beacon shines again! +18 coins each morning.', 4100);
        return;
      }
      villageMenu({ build: 'smith', cook: 'kitchen', repair: 'keeper' }[action]);
      notice(
        action === 'build'
          ? 'Tool equipped'
          : action === 'cook'
            ? 'Order served · +' + (dishes[+k].pay + (s.friends[1].hearts >= 2 ? 5 : 0)) + ' coins'
            : 'Repair complete · +' + (+k + 1) * 25 + ' coins',
      );
    }
  }
  return {
    refresh,
    position,
    run,
    active: () => !marks.hidden,
    handles: (key) =>
      view.spots.has(key) ||
      ['map', 'kit', 'weave', 'listen'].includes(key) ||
      /^(enter|go|find|dig|tone|build|cook|exchange|repair):/.test(key),
  };
}
