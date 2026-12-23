const standalone = window === window.parent && !window.cove;
const storageKey = 'fluff-factory.settings.v1';
let revision;
let writes = Promise.resolve();
let localEpoch = 0;

function conflict() {
  return Object.assign(new Error('Settings changed in another view. Reopen to load them.'), {
    code: 'conflict',
  });
}

export function isReadOnly() {
  if (standalone) return false;
  const context = window.cove?.ui.getContext();
  return (
    !context || !!context.readOnly || !!(context.phone && (!context.connected || !context.phoneCanEdit))
  );
}

async function connect() {
  if (!window.cove) {
    // Cove frames are opaque. Only a standalone page uses browser storage.
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = document.getElementById('cove-sdk')?.src || '/cove-sdk.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Reopen Fluff Factory to connect to Cove.'));
      document.head.append(script);
    });
  }
  await window.cove.ready;
  return window.cove;
}

function unpack(body) {
  if (body === null) return null;
  const value = JSON.parse(body);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid toy box.');
  return value;
}

export async function loadSettings() {
  // Never let a failed read unlock a write of the fallback toy box.
  revision = undefined;
  if (standalone) {
    localEpoch++;
    const raw = window.localStorage.getItem(storageKey);
    const settings = unpack(raw);
    revision = raw;
    return settings;
  }
  const { sql } = await connect();
  await sql.migrate([
    [
      {
        sql: 'CREATE TABLE settings (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, body TEXT)',
        params: [],
      },
      { sql: 'INSERT INTO settings(id, rev) VALUES(1, 0)', params: [] },
    ],
  ]);
  const [row] = await sql.query('SELECT rev, body FROM settings WHERE id = 1');
  if (!Number.isSafeInteger(row?.rev) || row.rev < 0) throw new Error('Missing toy box revision.');
  const settings = unpack(row.body);
  revision = row.rev;
  return settings;
}

function saveLocal(body) {
  if (window.localStorage.getItem(storageKey) !== revision) throw conflict();
  window.localStorage.setItem(storageKey, body);
  revision = body;
}

export async function saveSettings(settings, flush = false) {
  if (revision === undefined) throw new Error('Reopen Fluff Factory before saving.');
  const body = JSON.stringify(settings);
  if (standalone) {
    // A page being hidden may never run another async callback. Commit now,
    // invalidating older lock requests if the page later becomes visible again.
    if (flush || window.document?.hidden || window.location?.protocol === 'file:') {
      localEpoch++;
      return saveLocal(body);
    }
    const locks = window.navigator?.locks;
    if (!locks) return saveLocal(body);
    const epoch = localEpoch;
    return locks.request(storageKey, () => {
      if (epoch === localEpoch) saveLocal(body);
    });
  }

  // Serialize this view's changes and reject stale writes from a second view.
  const pending = writes.then(async () => {
    if (revision === undefined) throw new Error('Reopen Fluff Factory before saving.');
    if (isReadOnly()) {
      throw Object.assign(new Error('This view cannot save changes.'), { code: 'readonly' });
    }
    // Cove limits a query result to 256 KiB, including JSON escaping by the host.
    const row = JSON.stringify({ rev: revision + 1, body }).replace(/[<>&\u2028\u2029]/g, '000000');
    if (new TextEncoder().encode(row).length > 256 * 1024)
      throw new Error('Toy box is too large to reload.');
    const result = await window.cove.sql.execute(
      'UPDATE settings SET body = ?, rev = rev + 1 WHERE id = 1 AND rev = ?',
      [body, revision]
    );
    if (result.changes !== 1) throw conflict();
    revision++;
  });
  writes = pending.catch(() => {});
  return pending;
}

export function canExportPng() {
  return standalone || Boolean(window.cove?.supports('media.export'));
}

export async function exportPng(canvas, filename) {
  if (!canExportPng()) throw new Error('Open this toy in Cove beta 28 or later to save a PNG.');
  if (!standalone) {
    const dataUrl = canvas.toDataURL('image/png');
    const { downloaded } = await window.cove.media.export({ name: filename, dataUrl });
    return downloaded;
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not create the PNG.');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  return true;
}
