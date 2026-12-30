import {
  carried,
  quantity,
  items,
  stock,
  sellPrice,
  nearShop,
  recipes,
  forgeError,
  equipped as hasGear,
} from './items.js';
import { shops } from './map.js';
import { icon, badge } from './art.js';
import { heroes, command, visible } from './engine.js';
import { tr } from './locale.js';

const tiles = [
  'blade',
  'boots',
  'ring',
  'armor',
  'crown',
  'bow',
  'amulet',
  'axe',
  'health',
  'mana',
  'barrier',
  'haste',
];
const rarity = ['', 'Basic', 'Rare', 'Epic'];
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const playerHero = (g) =>
  g.entities.find((e) => !e.companion && e.team === 0 && e.kind === 'hero' && e.hp > 0);
const coin = (n) => '<span class="price">' + icon('gold') + n + '</span>';
export const gearIcon = (k) => {
  if (['bastion', 'windstep', 'emberfang'].includes(k))
    return '<i class="goods forged-' + k + '" aria-hidden="true"></i>';
  const i = tiles.indexOf(k);
  return (
    '<i class="goods" aria-hidden="true" style="background-position:' +
    ((i % 4) * 100) / 3 +
    '% ' +
    Math.floor(i / 4) * 50 +
    '%"></i>'
  );
};
const slots = (side, selected = -1, reserve = false) =>
  (reserve ? side.reserve : side.inventory)
    .map((k, j) => {
      const a = items[k],
        i = reserve ? j + 6 : j;
      const n = quantity(side, k),
        count = n > 1 ? ' ×' + n : '';
      const label =
        (reserve ? tr('Reserve') : tr('Active slots')) +
        ' ' +
        (j + 1) +
        ' · ' +
        (a ? tr(a.name) + count : tr('Empty slot'));
      return `<button data-pocket="${i}" class="pocket rank${a?.tier || 0}" aria-label="${label}" ${selected === i ? 'aria-pressed="true"' : ''}>
  ${a ? gearIcon(k) : '<span class="pocket-mark" aria-hidden="true">◇</span>'}${reserve ? '' : '<kbd>' + (j + 1) + '</kbd>'}${count ? '<b class="item-count">' + count + '</b>' : ''}</button>`;
    })
    .join('');
const bagHint = 'Potions stack. Only gear in active slots grants bonuses.';

const forgeCount = (s) => recipes.filter((r) => !forgeError(s, r)).length;
export function packBar(side, h) {
  const count = h ? forgeCount(side) : 0;
  const stored = side.reserve?.filter(Boolean).length;
  return `<div class="pack-head">
    <button id="inventoryKey" class="${count ? 'forge-ready' : ''}" title="Hero inventory · I${count ? ' · Equipment forge' : ''}" aria-label="Hero inventory${count ? ' · Equipment forge' : ''}">${icon('pack')}<span>Inventory</span><kbd>I</kbd>${stored ? '<b class="stored-count" title="' + tr('Reserve') + ' · ' + stored + '/6">' + stored + '</b>' : ''}</button>
    <button id="shopKey" class="${h && nearShop(h) ? 'inRange' : ''}" title="Neutral shop · J" aria-label="Neutral shop">${icon('merchant')}<kbd>J</kbd></button></div>
    <div class="pack-slots">${slots(side)}</div>`;
}

export function itemTip(side, i) {
  const a = items[side.inventory[i]];
  if (!a) return '<strong>Empty slot</strong>Clear a camp to find equipment.<small>Inventory · I</small>';
  const use = a.active
    ? 'Click to use · Alt + ' + (i + 1) + ' · Right-click to manage'
    : 'Equipped · Click to manage';
  const n = quantity(side, side.inventory[i]);
  return (
    '<strong>' + tr(a.name) + (n > 1 ? ' ×' + n : '') + '</strong>' + a.desc + '<small>' + use + '</small>'
  );
}

const storeCards = (s, canTrade) => {
  const pack = carried(s);
  return stock
    .map((k) => {
      const a = items[k];
      const equipped = !a.active && hasGear(pack, k);
      return `<button class="stock-card rank${a.tier}" data-buy="${k}" aria-label="${tr('Buy')} · ${tr(a.name)} · ${a.price}" ${!canTrade || equipped ? 'disabled' : ''}>
  ${gearIcon(k)}
  <span class="stock-copy"><strong>${tr(a.name)}</strong><span>${tr(a.desc)}</span>
  <span class="${s.gold < a.price ? 'poor' : ''}">${equipped ? tr(hasGear(s.inventory, k) ? 'Equipped' : 'Reserve') : coin(a.price)}</span></span></button>`;
    })
    .join('');
};

const anvil =
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="M2 11h20v3l-6 2v3l2 2H6l2-2v-3q-5 0-6-5ZM5 8l4-5 6 4-3 3M12 5l6-3"/></svg>';
function modes(side, forge, trading, h) {
  const n = h ? forgeCount(side) : 0;
  return `<div class="shop-heading">
    <button data-wares="shop" aria-pressed="${!forge}">${icon('merchant')}${tr('Neutral shop')}</button>
    <button data-wares="forge" aria-pressed="${forge}">${anvil}${tr('Equipment forge')}${n ? `<b>${n}</b>` : ''}</button>
    ${forge ? '' : `<span class="${trading ? 'inRange' : ''}">${tr(trading ? 'In range' : 'Browse only')}</span>`}
  </div>`;
}

function component(pack, k) {
  const have = pack.includes(k);
  const source = stock.includes(k) ? 'At shop' : 'Camp drop';
  const name = tr(items[k].name);
  const hint = name + ' · ' + tr(have ? 'In bag' : source);
  return `<span class="material ${have ? 'held' : ''}" title="${hint}" aria-label="${hint}">
    ${gearIcon(k)}${name}${have ? '<b>✓</b>' : icon(source === 'At shop' ? 'merchant' : 'wolf')}
    </span>`;
}
function forgeCards(side, h) {
  const pack = carried(side);
  return `<p>${tr(h ? 'Craft anywhere using either row and one dose of the listed potion.' : 'Your hero is reviving.')}</p>
    <div class="formulae">${recipes
      .map((recipe) => {
        const { key, needs, cost } = recipe,
          a = items[key];
        const err = h ? forgeError(side, recipe) : 'Your hero is reviving.';
        const owned = pack.includes(key);
        const ready = !err;
        return `<div class="formula rank${a.tier} ${ready ? 'available' : ''}">
         ${gearIcon(key)}
         <div class="stock-copy">
           <strong>${tr(a.name)}</strong>
           <span>${tr(a.desc)}</span>
           <div class="ingredient-row">${needs.map((k) => component(pack, k)).join('<b>+</b>')}</div>
         </div>
         <button data-forge="${key}" title="${tr(err || 'Combine')}" aria-label="${tr('Combine')} · ${tr(a.name)} · ${cost}" ${ready ? '' : 'disabled'} class="${side.gold < cost ? 'poor' : ''}">
         ${owned ? tr(side.inventory.includes(key) ? 'Equipped' : 'Reserve') : `${coin(cost)}<span>${tr('Combine')}</span>`}</button>
      </div>`;
      })
      .join('')}</div>`;
}

// The paused store shows a preview while away. The simulation rechecks every
// transaction, including the live hero, amount of gold and distance to a shop.
export function openInventory(g, { dialog, close, travel, play, update }, { slot, shop, showShop } = {}) {
  const side = g.sides[0],
    h = playerHero(g);
  const destination = shop || [...shops].sort((a, b) => (h ? distance(a, h) - distance(b, h) : 0))[0];
  const trading = !!h && nearShop(h) && distance(h, destination) <= 5;
  let selected = slot ?? Math.max(0, carried(side).findIndex(Boolean)),
    swapping = false,
    forging = !shop && !showShop && slot == null && !!h && forgeCount(side) > 0;
  dialog('<section id="outfitter"></section>');
  const root = document.getElementById('outfitter');
  function render(note = '', failed = false) {
    const pack = carried(side),
      key = pack[selected],
      n = quantity(side, key),
      stored = selected >= 6,
      a = items[key],
      hero = side.hero;
    const ground = h ? g.loot.filter((d) => distance(d, h) < 10 && visible(g, d.x, d.z)) : [];
    const title = shop || showShop ? 'Neutral shop' : 'Hero inventory';
    const swapHint =
      swapping === 'active'
        ? 'Choose an active item to swap.'
        : swapping === 'reserve'
          ? 'Choose a reserve item to swap.'
          : 'Choose another slot.';
    root.innerHTML = `
    <header class="outfit-heading">
      <div><div class="eyebrow">${tr('Battle paused')}</div><h3>${tr(title)}</h3></div>
      ${coin(side.gold)}
      <button class="trim" id="closePack" aria-label="${tr('Back')}">×</button>
    </header>
    <div class="trading-floor">
      <section class="hero-bag" data-swapping="${swapping || ''}">
        <div class="bag-owner">${badge('hero', hero, side.race)}
        <div><h4>${tr(heroes[hero].name)}</h4>${tr('Inventory')} · ${pack.filter(Boolean).length} / 12</div></div>
        <div class="slot-label">${tr('Active slots')}<span>Alt + 1–6</span></div>
        <div class="pack-slots">${slots(side, selected)}</div>
        <div class="slot-label">${tr('Reserve')}<span>${tr('No gear bonuses')}</span></div>
        <div class="pack-slots reserve">${slots(side, selected, true)}</div>
        <div class="item-preview rank${a?.tier || 0}">
        ${
          a
            ? `<div class="item-name"><h4>${tr(a.name)}${n > 1 ? ' ×' + n : ''}</h4>
        ${h ? '<button class="trim" data-transfer>' + tr(stored ? (a.active ? 'To belt' : 'Equip') : 'Stow') + '</button>' : ''}</div>
        <small>${tr(a.active ? 'Consumable' : stored ? 'In reserve' : 'Equipped')} · ${tr(rarity[a.tier])}</small>
        <p>${tr(swapping ? swapHint : a.desc)}</p>`
            : `<h4>${tr('Empty slot')}</h4><p>${tr('Choose an item to use it or switch rows.')}</p>`
        }
        </div>
        <div class="bag-actions">
        ${
          a && h
            ? `
          ${a.active ? '<button class="trim" data-task="useItem">' + tr('Use') + '</button>' : ''}
          <button class="trim" data-task="swapItems">${tr(swapping ? 'Back' : 'Move item')}</button>
          <button class="trim" data-task="dropItem">${tr(n > 1 ? 'Drop one' : 'Drop')}</button>
          ${trading ? '<button class="trim" data-task="sellItem">' + tr(n > 1 ? 'Sell one' : 'Sell') + ' ' + coin(sellPrice(key)) + '</button>' : ''}`
            : ''
        }
        </div>
      </section>
      <section class="wares">
       ${modes(side, forging, trading, h)}
       ${
         forging
           ? forgeCards(side, h)
           : `
       <p>${tr(!h ? 'Your hero is reviving.' : trading ? 'Click to buy. Sell carried items for half their value.' : 'Travel here to buy or sell.')}</p>
       <div class="stock-grid">${storeCards(side, trading)}
       ${!trading && h ? '<button class="primary" id="travelShop">' + icon('map') + tr('Visit shop') + '</button>' : ''}</div>`
       }
      </section>
    </div>
    ${ground.length ? `<div class="loot-nearby"><b>${tr('On the ground')}</b>${ground.map((d) => `<button data-grab="${d.id}">${gearIcon(d.item)}${tr(items[d.item].name)} · ${tr('Pick up')}</button>`).join('')}</div>` : ''}
    <div class="pack-status ${failed ? 'miss' : ''}" role="status">${tr(note || (swapping ? swapHint : bagHint))}</div>`;
  }
  function act(action, arg) {
    if (!h) return;
    const incoming = action === 'pickup' ? g.loot.find((d) => d.id === arg)?.item : arg;
    const err = command(g, [h.id], action, arg);
    play(err ? 'error' : 'pick');
    if (err) return render(err, true);
    if (action === 'pickup' && h.order === 'pickup') {
      close();
      update();
      return;
    }
    if (['buyItem', 'pickup', 'forgeItem'].includes(action)) selected = carried(side).indexOf(incoming);
    if (action === 'swapItems') selected = arg.to;
    const msg = g.messages.at(-1);
    render(action === 'swapItems' || msg?.time !== g.time ? '' : msg?.text);
    update();
  }
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { pocket, buy, task, grab, wares, forge } = b.dataset;
    if (b.id === 'closePack') return close();
    if (b.id === 'travelShop') return travel(destination);
    if (pocket != null) {
      if (swapping) {
        if ((swapping === 'active' && +pocket >= 6) || (swapping === 'reserve' && +pocket < 6)) return;
        swapping = false;
        return act('swapItems', { from: selected, to: +pocket });
      }
      selected = +pocket;
      return render();
    }
    if (b.hasAttribute('data-transfer')) {
      const reserve = selected < 6;
      const free = (reserve ? side.reserve : side.inventory).indexOf(null);
      if (free < 0) {
        swapping = reserve ? 'reserve' : 'active';
        return render();
      }
      swapping = false;
      return act('swapItems', { from: selected, to: free + (reserve ? 6 : 0) });
    }
    if (task === 'swapItems') {
      swapping = swapping ? false : 'either';
      return render();
    }
    swapping = false;
    if (wares) {
      forging = wares === 'forge';
      render();
      root.querySelector('[data-wares="' + wares + '"]').focus({ preventScroll: true });
      return;
    }
    if (forge) return act('forgeItem', forge);
    if (grab != null) return act('pickup', +grab);
    if (buy) return act('buyItem', buy);
    if (task) return act(task, selected);
  };
  render();
  document.getElementById('closePack').focus({ preventScroll: true });
}
