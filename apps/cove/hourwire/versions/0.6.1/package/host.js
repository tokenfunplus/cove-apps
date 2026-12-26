(() => {
  'use strict';

  const sdk = globalThis.cove;
  const context = () => sdk?.ui.getContext() ?? { surface: 'page' };
  const supports = method => sdk?.supports?.(method) === true;
  const localKey = 'cove.hourwire.v1';
  const migrations = [[
    { sql: 'CREATE TABLE workspace (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, state TEXT)' },
    { sql: 'INSERT INTO workspace (id, revision) VALUES (1, 0)' }
  ]];
  let revision;
  let previous;
  let pending = Promise.resolve();

  async function load() {
    let raw;
    if (sdk) {
      await sdk.ready;
      await sdk.sql.migrate(migrations);
      const [row] = await sdk.sql.query('SELECT state, revision FROM workspace WHERE id = 1');
      raw = row.state;
      revision = row.revision;
    } else {
      // Only standalone previews have browser storage. Installed copies always use SQL.
      raw = globalThis.localStorage?.getItem(localKey) ?? null;
    }
    const state = raw === null ? null : JSON.parse(raw);
    if (raw !== null && (!state || typeof state !== 'object' || Array.isArray(state))) {
      throw Error('Invalid workspace.');
    }
    previous = raw;
    return state;
  }

  async function write(json) {
    if (previous === undefined) throw Error('Reopen Hourwire before saving.');
    if (previous === json) return;
    if (sdk) {
      const ctx = context();
      if (ctx.readOnly || (ctx.phone && !(ctx.connected && ctx.phoneCanEdit))) {
        throw Error('This view cannot save changes.');
      }
      const result = await sdk.sql.execute(
        'UPDATE workspace SET revision = revision + 1, state = ? WHERE id = 1 AND revision = ?',
        [json, revision]
      );
      if (result.changes !== 1) {
        throw Object.assign(Error('Changes in another view. Reopen Hourwire before saving.'), { code: 'stale' });
      }
      revision++;
    } else {
      globalThis.localStorage.setItem(localKey, json);
    }
    previous = json;
  }

  async function save(state) {
    const json = JSON.stringify(state);
    const operation = pending.then(() => write(json));
    pending = operation.catch(() => {});
    return operation;
  }

  const pad = n => String(n).padStart(2, '0');
  function stamp(ms, zone) {
    const { date, minute, offset } = HourTime.parts(ms, zone);
    const hours = n => pad(Math.floor(n / 60)) + ':' + pad(n % 60);
    return date + 'T' + hours(minute) + (offset < 0 ? '-' : '+') + hours(Math.abs(offset));
  }

  function withTimes(city, ms, duration) {
    return {
      id: city.id, zone: city.zone, en: city.en, zh: city.zh,
      start: stamp(ms, city.zone), end: stamp(ms + duration * 60000, city.zone)
    };
  }

  function proposal({ ms, duration, anchor, cities, lang, h12 }) {
    const start = Math.floor(ms / 60000) * 60000;
    // Explicit field selection keeps private names, hours and unsent prose local.
    const rows = cities.map(city => withTimes(city, start, duration));
    const label = 'Hourwire · ' + rows[anchor].start.slice(0, 10) + ' · ' + duration +
      (lang === 'zh' ? ' 分钟' : ' min');
    const detail = rows.map(row => {
      const date = row.start.slice(0, 10);
      const day = date === rows[anchor].start.slice(0, 10) ? '' : date + ' ';
      const next = date === row.end.slice(0, 10) ? '' : row.end.slice(0, 10) + ' ';
      return row[lang] + ' ' + day + row.start.slice(11, 16) + '–' + next + row.end.slice(11, 16);
    }).join('\n');
    const content = JSON.stringify({ format: 'hourwire/1', duration, anchor, cities: rows, lang, h12 });
    return { items: [{ label, detail, content }] };
  }

  function requireValid(condition) {
    if (!condition) throw Error('This saved call could not be opened.');
  }

  // Check both endpoints against the same instant without recomputing old offsets.
  function readProposal(snapshot) {
    requireValid(snapshot?.items?.length === 1);
    const { format, duration, anchor, cities, lang, h12 } = JSON.parse(snapshot.items[0].content);
    requireValid(format === 'hourwire/1' && Array.isArray(cities) && cities.length >= 1 && cities.length <= 4);
    requireValid(Number.isInteger(anchor) && anchor >= 0 && anchor < cities.length);
    requireValid(Number.isInteger(duration) && duration >= 1 && duration <= 180);
    requireValid((lang === 'zh' || lang === 'en') && typeof h12 === 'boolean');
    const ms = Date.parse(cities[0].start);
    const iso = /^\d{4}-\d\d-\d\dT\d\d:\d\d[+-]\d\d:\d\d$/;
    const rows = cities.map(({ id, zone, en, zh, start, end }) => {
      requireValid([id, zone, en, zh, start, end].every(s => typeof s === 'string' && s.length && s.length <= 120));
      requireValid(iso.test(start) && iso.test(end) && Date.parse(start) === ms && Date.parse(end) === ms + duration * 60000);
      return { id, zone, en, zh, start, end };
    });
    return { ms, duration, anchor, cities: rows, lang, h12 };
  }

  function readHandoff(handoff) {
    const plan = readProposal(handoff.snapshot);
    if (handoff.text !== undefined) {
      const { version, shift } = JSON.parse(handoff.text);
      requireValid(version === 1 && Number.isInteger(shift) && Math.abs(shift) <= 1440 && shift % 15 === 0);
      plan.ms += shift * 60000;
    }
    plan.cities = plan.cities.map(({ id, zone }) => {
      const city = HourCities.get(id);
      requireValid(city && city.zone === zone);
      return { id, zone, en: city.en, zh: city.zh };
    });
    return plan;
  }

  async function init({ getSnapshot, onHandoff, onContext, onError }) {
    const state = await load();
    if (!sdk) return state;
    sdk.actions.register('call.preview', () => proposal(getSnapshot()));
    const handled = new Set();
    sdk.ui.onContextChange(ctx => {
      // The SDK immediately emits current context. Let the caller restore its state first.
      setTimeout(() => {
        onContext?.(ctx);
        const item = ctx.handoff;
        if (ctx.surface !== 'panel' || !item || handled.has(item.id)) return;
        handled.add(item.id);
        let plan;
        try { plan = readHandoff(item); }
        catch { onError?.('This saved call could not be opened.'); return; }
        onHandoff?.(plan);
      }, 0);
    });
    return state;
  }

  async function draft(text) {
    if (!supports('chat.addToDraft')) throw Error('Chat drafts are unavailable.');
    if (!text.trim() || new TextEncoder().encode(text).length > 16384) throw Error('Check the invitation length.');
    const result = await sdk.chat.addToDraft(text);
    if (!result?.ok) throw Error('Could not add the invitation to the draft.');
    return result;
  }

  async function review() {
    if (!supports('ui.reviewContext')) throw Error('Chat review is unavailable.');
    const result = await sdk.ui.reviewContext();
    if (!result?.ok) throw Error('Could not open Chat review.');
    return result;
  }

  const canGenerate = () => typeof sdk?.ai?.generate === 'function' && context().surface !== 'inline';
  const generate = prompt => sdk.ai.generate(prompt);
  async function cancel() {
    try { await sdk?.ai?.cancel?.(); }
    catch { /* A completed generation may already have left the host queue. */ }
  }
  globalThis.HourHost = { init, save, context, supports, draft, review, readProposal, withTimes,
    canGenerate, generate, cancel };
})();
