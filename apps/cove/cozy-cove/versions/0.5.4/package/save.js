import { freshDecor, validDecor } from './decor.js';
import { freshMemories, validMemories } from './memories.js';
import { start, items, crops, catchLimit, furnishings } from './island.js';

import { freshStreet, validStreet, upgradeStreet } from './street.js';
import { freshVoyage, freshFriends, validLife } from './almanac.js';
import { fresh, validTrip } from './journey.js';
export function loadState(value) {
  // Preserve the original bag, garden, cat bond and furnishings on upgrade.
  if (!value || typeof value !== 'object') throw Error('Invalid save');
  const data = {
    mem: freshMemories(),
    decor: freshDecor(),
    releaseDay: 0,
    trip: fresh(),
    street: freshStreet(),
    friends: freshFriends(),
    voyage: freshVoyage(),
    ...value,
  };
  data.street = upgradeStreet(data.street);
  if (!validState(data) || !validTrip(data.trip) || (data.room && data.trip.area !== 'farm'))
    throw Error('Unrecognized island');
  return data;
}

let rev = 0,
  photoRev = 0;

// A user may import a database. Only game-owned values may reach the HUD.
function validState(s) {
  const count = (v) => Number.isSafeInteger(v) && v >= 0;
  const list = (a) => Array.isArray(a) && a.length === items.length && a.every(count);
  return (
    s &&
    Object.entries(start()).every(([key, v]) =>
      typeof v === 'number' ? count(s[key]) : typeof v === 'boolean' ? typeof s[key] === 'boolean' : true,
    ) &&
    (!('lang' in s) || ['en', 'zh'].includes(s.lang)) &&
    (!('dark' in s) || typeof s.dark === 'boolean') &&
    validStreet(s.street) &&
    s.street.lastOpen <= s.day &&
    validLife(s) &&
    validDecor(s.decor) &&
    validMemories(s) &&
    s.releaseDay <= s.day &&
    s.day > 0 &&
    s.seed < crops.length &&
    s.caught <= catchLimit &&
    s.owned <= furnishings.length &&
    list(s.bag) &&
    list(s.album) &&
    Array.isArray(s.plots) &&
    s.plots.length === 6 &&
    s.plots.every(
      (p) =>
        p === null ||
        (p &&
          count(p.kind) &&
          p.kind < crops.length &&
          count(p.age) &&
          p.age <= crops[p.kind].days &&
          typeof p.wet === 'boolean'),
    )
  );
}
export async function openIsland() {
  await cove.ready;
  await cove.sql.migrate([
    [
      {
        sql: 'CREATE TABLE island (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL)',
        params: [],
      },
    ],
  ]);
  await cove.sql.execute('INSERT OR IGNORE INTO island(id,rev,body) VALUES(1,0,?)', [
    JSON.stringify(start()),
  ]);
  const [row] = await cove.sql.query('SELECT rev,body FROM island WHERE id=1');
  const data = loadState(JSON.parse(row.body));
  rev = row.rev;
  return data;
}

export async function save(s) {
  // A stale second window must never silently overwrite a newer day.
  const result = await cove.sql.execute('UPDATE island SET rev=rev+1,body=? WHERE id=1 AND rev=?', [
    JSON.stringify(s),
    rev,
  ]);
  if (result.changes !== 1) throw Error('Island changed');
  rev++;
}

// The optional charm has its own row. The original photo never enters the save.
export async function readCharm() {
  await cove.sql.execute("INSERT OR IGNORE INTO island(id,rev,body) VALUES(2,0,'')");
  const [row] = await cove.sql.query('SELECT rev,body FROM island WHERE id=2');
  photoRev = row?.rev ?? 0;
  const url = row?.body;
  return typeof url === 'string' &&
    url.length < 160000 &&
    /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(url)
    ? url
    : '';
}
export async function writeCharm(url) {
  const result = await cove.sql.execute('UPDATE island SET rev=rev+1,body=? WHERE id=2 AND rev=?', [
    url,
    photoRev,
  ]);
  if (result.changes !== 1) throw Error('Photo changed');
  photoRev++;
}
