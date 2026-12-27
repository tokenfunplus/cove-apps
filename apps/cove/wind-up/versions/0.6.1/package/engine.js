import { actText, themeName, themeId, sourceTitle, catalogueAct } from './playtext.js';
import { tr } from './language.js';
import { themes } from './repertoire.js';

export { themes };
export const builtins = themes.flatMap(({ tasks }, theme) =>
  tasks.map(([title, tip, minutes]) => ({ theme, title, tip, minutes })));

export function localDay(date = new Date(), offset = 0) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset, 12);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}

export const filterName = filter => themes[filter] ? themeName(filter) : (filter === 'mine' ? tr('My pool') : tr('All themes'));
export const caption = task => [themeName(task.theme), task.minutes && task.minutes+tr(' min')].filter(Boolean).join(' · ');
export const fresh = () => ({ mode: 'daily', filter: 'all', pool: [], recent: [], serial: 0 });

export function candidates({ filter, pool }) {
  if (filter === 'mine') return pool;
  const all = [...builtins, ...pool];
  return filter === 'all' ? all : all.filter(task => task.theme === filter);
}

function byDate(day) {
  const n = Date.parse(day) / 86400000;
  return ((n * 47 + Math.floor(n / 6) * 12) % builtins.length) / builtins.length;
}

export function draw(state, day, { mode = state.mode, filter = state.filter, initial = false, task } = {}) {
  const next = { ...state, mode, filter, serial: state.serial + 1 };
  if (!task) {
    const pool = candidates(next);
    if (!pool.length) throw Error(tr('Choose a theme or add a ticket first.'));
    // Keep the most recent distinct tickets out until the available pool runs low.
    const avoid = next.recent.slice(0, Math.min(12, pool.length - 1));
    const eligible = pool.filter(item => !avoid.includes(item.title));
    const fraction = initial ? (state.serial ? byDate(day) : 0) : Math.random();
    task = eligible[Math.floor(fraction * eligible.length)];
  }
  next.recent = [task.title, ...state.recent.filter(name => name !== task.title)].slice(0, 12);
  next[mode] = { ...task, id: next.serial, day, mode, filter, done: false };
  return next;
}

export function today(state, day) {
  if (state.mode === 'daily' && state.daily?.day !== day) return draw(state, day, {initial:true});
  return state;
}

export function turn(state, day, options = {}) {
  const current = state[state.mode];
  if (options.mode === 'daily' && state.daily?.day === day) {
    const filter = state.daily.filter ?? state.filter;
    return { ...state, mode:'daily', filter: filter === 'mine' && !state.pool.length ? 'all' : filter };
  }
  const mode = options.mode || (state.mode==='show' || current.done ? 'shuffle' : state.mode);
  return draw(state, day, { ...options, mode, initial: options.mode === 'daily' });
}

export function finish(state, day) {
  const ticket = state[state.mode];
  if (ticket.done) return state;
  return { ...state, [state.mode]: { ...ticket, done: true, day } };
}

export const stopAngle = theme => -theme * 60;

export function parseList(text, fromChat = true) {
  const marker=/^(?:[-*+\u2022\u2023\u2013\u2014](?=\s)|[（(]?\p{Nd}{1,3}[.)）．、](?!\p{Nd})|\[[xX ]\])\s*/u;
  const lines=text.split(/\r?\n/).map(line => line.trim().replace(/^>\s?/, '').replace(/\*\*|__/g,''))
    .filter(line=>line && !(fromChat && /^(?:#{1,6}\s|\x60{3}|~~~)/.test(line)));
  // Ignore the model's introduction and sign-off around a marked list.
  // Keep the source editable and preserve mixed manual or browser input.
  const entries=fromChat ? lines.filter(line=>marker.test(line)) : [];
  const selected=entries.length>=2 ? entries : lines;
  return [...new Set(selected.map(line=>line.replace(marker,'').replace(/^\[[xX ]\]\s*/, '').trim()).filter(Boolean))];
}

export function addPool(state, titles, theme) {
  if (!themes[theme]) throw Error(tr('Choose a theme.'));
  const pool = [...state.pool];
  for (const title of titles) {
    if (!title.trim() || Array.from(title).length > 160) throw Error(tr('Each ticket needs 1 to 160 characters.'));
    if (![...builtins, ...pool].some(t => t.title === title)) pool.push({ title, theme });
  }
  if (pool.length === state.pool.length) throw Error(tr('Add at least one new ticket. Repeats are skipped.'));
  if (pool.length > 60) throw Error(tr('My pool holds 60 tickets. Remove a few or select fewer lines.'));
  return { ...state, pool };
}

export function itemFor(ticket, note = '') {
  ticket=actText(ticket);
  const detail = [ticket.done ? tr('Completed') : tr('Challenge'), ticket.day, caption(ticket)].join(' · ');
  return {
    label: ticket.title,
    detail,
    content: [ticket.title, detail, ticket.showName && ticket.showName+tr(' · Act ')+ticket.act+tr(' of ')+ticket.of, ticket.tip, ticket.cue?.join(' · '), ticket.choices?.join(' / '), ticket.done && ticket.why, note && tr('Reflection\n') + note].filter(Boolean).join('\n')
  };
}

// Cards carry frozen labels and details, never a live SQLite key.
export function replayTasks(handoff) {
  const items = handoff?.snapshot?.items;
  if (!Array.isArray(items)) return [];
  const valid = items.filter(i => typeof i?.label === 'string' && i.label.trim());
  const index = /^\d+$/.test(handoff.text ?? '') ? Number(handoff.text) : -1;
  return (valid[index] ? [valid[index]] : valid).flatMap(item => {
    let title = item.label.trim();
    if (Array.from(title).length > 160 || /[\r\n]/.test(title)) return [];
    const theme = themeId(item.detail?.split?.(' · ')[2]);
    if (theme>=0 && item.detail.split(' · ').length===3) return [{title,theme}];
    title=sourceTitle(title,theme,item.content);
    const original = builtins.find(t=>t.title===title);
    if (original) return [original];
    const authored=catalogueAct(title,theme);
    if (authored) return [{title,theme,tip:authored.tip,minutes:authored.minutes}];
    return theme < 0 ? [] : [{title,theme}];
  });
}
