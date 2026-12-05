import {
  t,
  language,
  setLanguage,
  applyLanguage,
  count,
  caption,
  gloss,
  displayName,
  translatedReason,
} from './locale.js';
import {
  catalogue,
  groups,
  byId,
  defaultColor,
  artFor,
  ink,
  descriptor,
  nearest,
  search,
  recommend,
  usage,
  snapItem,
  familyItem,
  modelSelection,
} from './palette.js';
import { el, button, drawRows, copyHex } from './view.js';
import { changePaper } from './wash.js';
const $ = (id) => document.getElementById(id);
const action = (id) => document.querySelector('[data-act="' + id + '"]');
const SIZE = 7,
  LIMIT = 3;
let current = defaultColor,
  group = current.group,
  page = 0,
  mode = 'folio',
  surface = '',
  drawer = '',
  opener;
let board = [],
  favorites = new Set(),
  ready = false,
  busy = false,
  aiJob = 0,
  aiPending = false;
let flashTimer,
  lastArt = '',
  loadTicket = 0,
  preferences = Promise.resolve();
let lastSuggestions;
const idOf = (c) => catalogue.indexOf(c) + 1;
function say(text, sticky = false) {
  clearTimeout(flashTimer);
  const target = mode === 'studio' ? $('studio-note') : $('notice');
  $('studio-note').textContent = '';
  $('notice').textContent = '';
  target.textContent = text;
  if (!sticky)
    flashTimer = setTimeout(() => {
      target.textContent = '';
    }, 3100);
}
function failed(e) {
  say(t('failed') + (e?.message ? ' ' + String(e.message).slice(0, 130) : ''), true);
}
function pref(key, value) {
  if (!ready) return;
  preferences = preferences
    .then(() => cove.sql.execute('INSERT OR REPLACE INTO prefs(k,v) VALUES (?,?)', [key, value]))
    .catch(failed);
}
function paintArt(c) {
  const art = artFor(c);
  $('art-name').textContent = t(art.label);
  if (lastArt === art.file) return;
  lastArt = art.file;
  const img = new Image();
  img.alt = '';
  img.onload = () => {
    if (lastArt !== art.file) return;
    const old = $('art').lastElementChild;
    $('art').replaceChildren(...(old ? [old] : []), img);
    if (old && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const fade = old.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        fill: 'forwards',
      });
      img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 330 });
      fade.finished.then(
        () => old.remove(),
        () => old.remove(),
      );
    } else old?.remove();
  };
  img.src = 'assets/' + art.file + '.webp';
}
function renderColor(animate = false) {
  const list = catalogue.filter((c) => c.group === group),
    pages = Math.ceil(list.length / SIZE);
  page = Math.max(0, Math.min(page, pages - 1));
  $('color-name').textContent = displayName(current.name);
  $('color-name').classList.toggle('long', current.name.length > 2);
  $('gloss').textContent = gloss(current.name);
  $('color-name').lang = language === 'zh-Hant' ? 'zh-Hant' : 'zh-Hans';
  $('pinyin').textContent = current.pinyin;
  $('leaf').textContent =
    t(current.group) + '　/　' + String(idOf(current)).padStart(3, '0') + ' · 161';
  $('hex').textContent = current.hex;
  $('rgb').textContent = current.rgb.join(' · ');
  $('pagination').textContent = page + 1 + ' / ' + pages;
  action('prev').disabled = page === 0;
  action('next').disabled = page === pages - 1;
  $('families').replaceChildren(
    ...groups.map((name) => {
      const b = button(t(name), () => {
        const first = catalogue.find((c) => c.group === name);
        if (group !== name) choose(first);
      });
      b.setAttribute('aria-label', t(name));
      b.setAttribute('aria-pressed', name === group);
      return b;
    }),
  );
  const swatches = list.slice(page * SIZE, (page + 1) * SIZE);
  $('swatches').style.setProperty('--cols', Math.min(SIZE, list.length));
  $('swatches').replaceChildren(
    ...swatches.map((c, i) => {
      const b = button('', () => choose(c), 'swatch');
      b.dataset.color = c.id;
      b.setAttribute('aria-pressed', current.id === c.id);
      b.setAttribute('aria-label', caption(c.name) + ' ' + c.hex);
      const mark = el('span', 'brush');
      mark.style.setProperty('--sample', c.hex);
      mark.style.setProperty('--mask', 'url("assets/brush-' + (i % 6) + '.png")');
      if (c.L > 0.82) mark.style.aspectRatio = '2.12';
      b.append(mark, el('span', 'n', displayName(c.name)), el('code', '', c.hex));
      return b;
    }),
  );
  paintArt(current);
  changePaper(current.hex, animate);
  updateControls();
}
function choose(c) {
  const changed = current.id !== c.id;
  current = c;
  group = c.group;
  page = Math.floor(catalogue.filter((x) => x.group === group).indexOf(c) / SIZE);
  renderColor(changed);
  pref('color', c.id);
  if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('swatches')
      .querySelector('[aria-pressed=true] .brush')
      ?.animate([{ clipPath: 'inset(0 0 0 70%)' }, { clipPath: 'inset(0)' }], {
        duration: 260,
        easing: 'ease-out',
      });
  }
}
function updateControls() {
  const kept = favorites.has(current.id),
    pinned = board.some((x) => x.color.id === current.id);
  $('favorite').textContent = kept ? t('kept') : t('save');
  $('favorite').setAttribute('aria-pressed', kept);
  $('pin').textContent = pinned ? t('viewBoard') : t('pin');
  $('board-count').textContent = String(board.length);
  $('pin').disabled = !ready || busy;
  $('favorite').disabled = !ready || busy;
  action('draft').disabled = busy || !board.length;
  action('draft').hidden = !ready || !cove.supports('chat.addToDraft');
  action('ai').hidden = !ready || !cove.supports('ai.generate') || aiPending;
  action('cancel-ai').hidden = !aiPending;
}
function setMode(next) {
  mode = next;
  $('app').dataset.mode = mode;
  $('studio').hidden = mode !== 'studio';
  $('folio').hidden = mode !== 'folio';
  if (mode === 'studio') renderBoard();
  else renderColor();
}
function context(ctx) {
  if (surface === ctx.surface) return;
  surface = ctx.surface;
  $('app').dataset.surface = surface;
  setMode(surface === 'panel' ? 'studio' : 'folio');
}
function renderBoard() {
  const first = board[0]?.color;
  const cover = $('palette-cover');
  cover.style.setProperty('--field', first?.hex || 'var(--paper2)');
  cover.style.setProperty('--field-ink', first ? ink(first) : 'var(--text)');
  const ornament = $('cover-art');
  const file = first ? artFor(first).file : 'folding-fan';
  if (ornament.dataset.file !== file) {
    ornament.dataset.file = file;
    ornament.src = 'assets/' + file + '.webp';
  }
  ornament.hidden = false;
  $('palette-count').textContent = count(board.length);
  $('board-bands').replaceChildren(
    ...board.map(({ color }) => {
      const strip = el('span');
      strip.style.background = color.hex;
      return strip;
    }),
  );
  drawRows($('board-rows'), board, {
    empty: t('emptyBoard'),
    copy,
    remove: (c) =>
      mutate(
        async () => {
          await cove.sql.execute('DELETE FROM board WHERE id=?', [c.id]);
        },
        t('removeDone', { name: caption(c.name) }),
      ),
  });
  updateControls();
}
async function readBoard() {
  return (await cove.sql.query('SELECT id,reason FROM board ORDER BY seq LIMIT 3'))
    .filter((x) => byId.has(x.id))
    .map((x) => ({ color: byId.get(x.id), reason: x.reason }));
}
async function refresh() {
  const ticket = ++loadTicket;
  const [rows, stars] = await Promise.all([
    readBoard(),
    cove.sql.query('SELECT id FROM favorites'),
  ]);
  if (ticket !== loadTicket) return;
  board = rows;
  favorites = new Set(stars.map((x) => x.id));
  renderBoard();
}
async function mutate(task, message) {
  if (!ready || busy) return;
  busy = true;
  updateControls();
  try {
    await task();
    await refresh();
    if (message) say(message);
    return true;
  } catch (e) {
    failed(e);
  } finally {
    busy = false;
    updateControls();
  }
}
async function add(c) {
  if (board.some((x) => x.color.id === c.id)) {
    setMode('studio');
    return;
  }
  if (board.length >= LIMIT) {
    say(t('full'));
    return;
  }
  await mutate(
    async () => {
      await cove.sql.execute(
        'INSERT OR IGNORE INTO board(id,reason) SELECT ?,? WHERE (SELECT COUNT(*) FROM board)<3',
        [c.id, usage(c)],
      );
      if (!(await readBoard()).some((x) => x.color.id === c.id)) throw Error(t('full'));
    },
    t('added', { name: caption(c.name) }),
  );
}
async function copy(hex) {
  if (
    await copyHex(hex, (value) => {
      $('copybox').hidden = false;
      $('copyvalue').value = value;
      $('copyvalue').focus();
      $('copyvalue').select();
    })
  )
    say(t('copied', { hex }));
}
function closeDrawer() {
  drawer = '';
  $('drawer').hidden = true;
  opener?.focus();
}
function openDrawer(kind, trigger) {
  opener = trigger;
  drawer = kind;
  $('drawer').hidden = false;
  $('search').value = '';
  $('drawer-title').textContent = {
    library: t('browse'),
    saved: t('saved'),
    near: t('nearTitle', { name: caption(current.name) }),
  }[kind];
  $('search').hidden = kind === 'near';
  listResults();
  (kind === 'near' ? action('close') : $('search')).focus();
}
function listResults() {
  const q = $('search').value;
  let rows = drawer === 'near' ? nearest(current) : search(q);
  if (drawer === 'saved') rows = rows.filter((c) => favorites.has(c.id));
  $('result-count').textContent =
    drawer === 'near'
      ? t('nearCount', { name: caption(current.name), n: rows.length })
      : count(rows.length) + (mode === 'studio' ? ' · ' + t('tap') : '');
  $('results').replaceChildren(
    ...rows.map((c) => {
      const b = button(
        '',
        () => {
          closeDrawer();
          if (mode === 'studio') add(c);
          else choose(c);
        },
        'result',
      );
      const dot = el('span', 'spot');
      dot.style.setProperty('--sample', c.hex);
      if (drawer === 'near') {
        b.classList.add('near-result');
        dot.classList.add('duo');
        dot.style.setProperty('--original', current.hex);
      }
      const title = el('div');
      title.append(
        el('strong', '', displayName(c.name)),
        el('small', '', [gloss(c.name), c.pinyin].filter(Boolean).join(' · ')),
      );
      b.append(dot, title, el('span', 'labelcode', c.hex));
      return b;
    }),
  );
  if (!rows.length)
    $('results').append(
      el('p', 'blank', drawer === 'saved' && !q ? t('emptySaved') : t('emptySearch')),
    );
}
function showSuggestions(items, source) {
  lastSuggestions = { items, source: source === t('ai') ? 'ai' : 'local' };
  $('suggestions').replaceChildren();
  if (!items.length) {
    $('suggestions').append(el('p', 'blank', t('emptyMatch')));
    return;
  }
  $('suggestions').append(el('p', 'subtle', source + ' · ' + count(items.length)));
  for (const { color, reason } of items) {
    const row = el('div', 'suggestion'),
      spot = el('span', 'spot');
    spot.style.setProperty('--sample', color.hex);
    const text = el('div');
    text.append(
      el('strong', '', caption(color.name) + ' '),
      el('span', 'labelcode', color.hex),
      el('p', '', translatedReason(reason)),
    );
    row.append(spot, text);
    $('suggestions').append(row);
  }
  $('suggestions').append(
    button(
      board.length ? t('replace') : t('use'),
      async () => {
        const picked = items.slice();
        const ok = await mutate(
          () =>
            cove.sql.transaction([
              { sql: 'DELETE FROM board' },
              ...picked.map(({ color, reason }) => ({
                sql: 'INSERT INTO board(id,reason) VALUES (?,?)',
                params: [color.id, reason],
              })),
            ]),
          t('updated'),
        );
        if (ok) {
          lastSuggestions = undefined;
          $('suggestions').replaceChildren();
        }
      },
      'line-btn',
    ),
  );
}
function getBrief() {
  const q = $('brief').value.trim();
  if (!q) {
    $('brief').focus();
    say(t('needBrief'));
  }
  return q;
}
async function aiRecommend() {
  const q = getBrief();
  if (!q || aiPending) return;
  const job = ++aiJob;
  aiPending = true;
  updateControls();
  say(t('waiting'), true);
  const local = recommend(q, 12).map((item) => item.color);
  const candidates = local.length ? local : catalogue;
  const list = candidates.map((c, i) => i + 1 + '. ' + caption(c.name) + ' ' + c.hex).join('\n');
  try {
    const answer = await cove.ai.generate(
      'Select up to 3 different swatches for the design brief. Respect its exclusions. Rank the best match first. Reply with a JSON array of integer indices only, for example [2,1]. No descriptions, names, objects or other text.\nSwatches:\n' +
        list +
        '\nDesign brief:\n' +
        JSON.stringify(q),
    );
    if (job !== aiJob) return;
    if ($('brief').value.trim() !== q) {
      say(t('changed'));
      return;
    }
    showSuggestions(modelSelection(answer, candidates), t('ai'));
    say(t('review'));
  } catch (e) {
    if (job === aiJob && $('brief').value.trim() === q) {
      const backup = recommend(q);
      if (backup.length) showSuggestions(backup, t('local'));
      say(backup.length ? t('fallback') : t('aiFail'), true);
    }
  } finally {
    if (job === aiJob) {
      aiPending = false;
      updateControls();
    }
  }
}
function capture(color, reason) {
  const item = snapItem(color, translatedReason(reason || usage(color)));
  item.detail = t(color.group) + ' · ' + color.hex + ' · ' + language;
  return item;
}
function localizedFamily(group) {
  const item = familyItem(group);
  item.label = t('familyTitle', { group: t(group) });
  item.detail = count(catalogue.filter((c) => c.group === group).length) + ' · ' + language;
  return item;
}
function switchLanguage(value) {
  setLanguage(value);
  applyLanguage();
  renderColor();
  renderBoard();
  if (lastSuggestions) showSuggestions(lastSuggestions.items, t(lastSuggestions.source));
  if (drawer) listResults();
  say('');
}
$('language').addEventListener('change', () => {
  switchLanguage($('language').value);
  pref('language', language);
});
applyLanguage();
async function reviewed() {
  const rows = await readBoard();
  const items = rows.map(({ color, reason }) => capture(color, reason));
  if (!items.length) items.push(capture(current));
  items.push(...groups.map((g) => localizedFamily(g)));
  return { items };
}
let briefTimer;
$('brief').addEventListener('input', () => {
  clearTimeout(briefTimer);
  const v = $('brief').value;
  briefTimer = setTimeout(() => pref('brief', v), 220);
  lastSuggestions = undefined;
  $('suggestions').replaceChildren();
});
$('brief').addEventListener('change', () => {
  clearTimeout(briefTimer);
  pref('brief', $('brief').value);
});
$('search').addEventListener('input', listResults);
$('app').addEventListener('click', async (event) => {
  const b = event.target.closest('[data-act]');
  if (!b || b.disabled) return;
  try {
    switch (b.dataset.act) {
      case 'library':
      case 'saved':
      case 'near':
        openDrawer(b.dataset.act, b);
        break;
      case 'close':
        closeDrawer();
        break;
      case 'copy':
        await copy(current.hex);
        break;
      case 'close-copy':
        $('copybox').hidden = true;
        break;
      case 'favorite': {
        const id = current.id;
        const kept = favorites.has(id);
        await mutate(
          () =>
            cove.sql.execute(
              kept
                ? 'DELETE FROM favorites WHERE id=?'
                : 'INSERT OR IGNORE INTO favorites(id) VALUES (?)',
              [id],
            ),
          kept ? t('unsaved') : t('saveDone', { name: caption(current.name) }),
        );
        break;
      }
      case 'pin':
        await add(current);
        break;
      case 'prev':
        page--;
        renderColor();
        break;
      case 'next':
        page++;
        renderColor();
        break;
      case 'studio':
        setMode('studio');
        break;
      case 'return':
        setMode('folio');
        break;
      case 'example':
        $('brief').value = t('tea');
        pref('brief', $('brief').value);
        showSuggestions(recommend($('brief').value), t('local'));
        break;
      case 'match': {
        const q = getBrief();
        if (q) showSuggestions(recommend(q), t('local'));
        break;
      }
      case 'ai':
        await aiRecommend();
        break;
      case 'cancel-ai':
        ++aiJob;
        aiPending = false;
        updateControls();
        await cove.ai.cancel();
        say(t('cancelled'));
        break;
      case 'draft': {
        const result = await cove.chat.addToDraft(
          t('paletteDraft') +
            '\n' +
            board
              .map(
                ({ color, reason }) =>
                  caption(color.name) + ' ' + color.hex + '　' + translatedReason(reason),
              )
              .join('\n'),
        );
        if (!result.ok) throw Error(t('draftFail'));
        say(t('draftDone'));
        break;
      }
    }
  } catch (e) {
    failed(e);
  }
});
document.addEventListener('keydown', (e) => {
  if (drawer) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer();
      return;
    }
    const focusable = [
      ...$('drawer').querySelectorAll('input:not([hidden]),button:not(:disabled)'),
    ];
    if (
      e.key === 'Tab' &&
      ((e.shiftKey && document.activeElement === focusable[0]) ||
        (!e.shiftKey && document.activeElement === focusable.at(-1)))
    ) {
      e.preventDefault();
      focusable[e.shiftKey ? focusable.length - 1 : 0].focus();
    }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const links = [...$('results').children].filter((n) => n.tagName === 'BUTTON');
      if (links.length) {
        const n = links.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? n + 1 : n < 0 ? -1 : n - 1;
        links[(next + links.length) % links.length].focus();
      }
    }
  } else if (e.target.closest('.swatch') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    const list = catalogue.filter((x) => x.group === group),
      i = list.indexOf(byId.get(e.target.closest('.swatch').dataset.color));
    choose(list[(i + (e.key === 'ArrowLeft' ? -1 : 1) + list.length) % list.length]);
    $('swatches').querySelector('[aria-pressed=true]').focus();
  }
});
$('drawer').addEventListener('click', (e) => {
  if (e.target === $('drawer')) closeDrawer();
});
try {
  await cove.ready;
  const ctx = cove.ui.getContext();
  context(ctx);
  cove.ui.onContextChange(context);
  await cove.sql.migrate([
    [
      { sql: 'CREATE TABLE favorites(id TEXT PRIMARY KEY)' },
      {
        sql: 'CREATE TABLE board(seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT NOT NULL UNIQUE,reason TEXT NOT NULL)',
      },
      { sql: 'CREATE TABLE prefs(k TEXT PRIMARY KEY,v TEXT NOT NULL)' },
    ],
  ]);
  const prefs = Object.fromEntries(
    (await cove.sql.query('SELECT k,v FROM prefs')).map((r) => [r.k, r.v]),
  );
  setLanguage(prefs.language);
  applyLanguage();
  current = byId.get(prefs.color) || defaultColor;
  group = current.group;
  page = Math.floor(catalogue.filter((c) => c.group === group).indexOf(current) / SIZE);
  $('brief').value = prefs.brief || '';
  ready = true;
  await refresh();
  renderColor();
  cove.actions.register('palette.review', reviewed);
  cove.actions.register('palette.recommend', async ({ brief }) => ({
    items: recommend(String(brief || '').slice(0, 500)).map(({ color, reason }) =>
      capture(color, reason),
    ),
  }));
  say('');
  window.addEventListener('focus', async () => {
    try {
      await preferences;
      const [setting] = await cove.sql.query("SELECT v FROM prefs WHERE k='language'");
      if (setting?.v && setting.v !== language) switchLanguage(setting.v);
      await refresh();
    } catch (e) {
      failed(e);
    }
  });
} catch (e) {
  renderColor();
  failed(e);
}
