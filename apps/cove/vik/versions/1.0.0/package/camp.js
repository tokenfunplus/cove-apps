import {roomSave} from './indoors.js';
import {houses} from './cabin-layout.js';
import { exposed } from './magma.js';
import { vaultPlace } from './vault.js';
import { keepsakes } from './journey.js';
import {wonderIndex} from './wonders.js';
import { firstWonder, atlasSites as sites, siteAt } from './valley.js';
import { region } from './highlands.js';

export function safeStop(p) {
  return (
    p.grounded &&
    (!exposed(p) || p.equipped?.includes('soles')) &&
    !p.combat.active &&
    !p.ringing &&
    !p.climbing &&
    ['tied', 'rowing'].includes(p.boat.mode) &&
    ['foot', 'riding'].includes(p.rideState)
  );
}

function stop(p, view) {
  const special = wonderIndex(p);
  const index = p.inVault ? -1 : special>=0 ? firstWonder+special : siteAt(p.x, p.z, p.y);
  return {
    room: roomSave(p),
    inVault: p.inVault,
    vaultId: p.vaultId,
    x: p.x,
    z: p.z,
    yaw: p.yaw,
    mounted: p.mounted,
    island: p.island,
    shelf:p.shelf, tide:p.tide, onGiant:p.onGiant, peakAge:p.peak?.age,
    stepOffset:p.giant?p.stepOffset+p.time:0,
    afloat: p.boat.mode === 'rowing',
    fromTower: p.boat.side < 0,
    deck: p.deck,
    bearing: view.bearing,
    tilt: view.tilt,
    distance: view.distance,
    place: p.onGiant?'On the Giant’s Shoulder':p.room ? houses[p.room.id].title : p.inVault
      ? vaultPlace(p)
      : p.deck
        ? 'The Belfry'
        : p.onLake
          ? 'Lake Vik'
          : index >= 0
            ? sites[index][0]
            : region(p.x, p.z, p.y),
  };
}

const keys = ['vik.camp', 'vik.checkpoint'];
const legacyProgress = ['vik.journey', 'vik.visited', 'vik.glide'];
function parse(raw) {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    // A return point is a regular save, never another nested return point.
    if (data.devReturn) {
      const original = data.devReturn;
      if (typeof original !== 'object' || Array.isArray(original) || original.devReturn) return null;
    }
    return data;
  } catch {
    return null;
  }
}
function legacy(storage) {
  if (
    ![...legacyProgress, 'vik.language'].some((key) => storage.getItem(key) != null)
  )
    return null;
  const journey = parse(storage.getItem('vik.journey')) || {};
  let seen = [];
  try {
    seen = JSON.parse(storage.getItem('vik.visited') || '[]');
  } catch {
    /* Older discoveries are optional. */
  }
  return {
    ...journey,
    canGlide: storage.getItem('vik.glide') === '1' || journey.canGlide === true,
    language: storage.getItem('vik.language'),
    seen,
  };
}

// The checkpoint is independent of the rolling stop. In a standalone file the
// write itself must finish before pagehide returns, including on a quick reload.
export function createCamp(sdk, p, view, seen, settings, report) {
  let storage,
    ground,
    serial = '',
    available = false,
    restarting = false,
    failed = false,
    tail = Promise.resolve();
  const slots = [null, null];
  // Preserve the selected save's extra fields across versions. Current
  // gameplay and settings always win, and loading a checkpoint replaces
  // the entire source record, including any older edition's journal.
  let source = {};
  async function open() {
    try {
      if (sdk) {
        await sdk.ready;
        await sdk.sql.migrate([
          [{ sql: 'CREATE TABLE camp (id INTEGER PRIMARY KEY, data TEXT NOT NULL)' }],
        ]);
        const rows = await sdk.sql.query('SELECT id, data FROM camp ORDER BY id');
        for (const row of rows) {
          const index = (row.id ?? 1) - 1;
          if (index === 0 || index === 1) slots[index] = parse(row.data);
        }
      } else {
        storage = window.localStorage;
        slots[1] = parse(storage.getItem(keys[1]));
        slots[0] = parse(storage.getItem(keys[0])) || slots[1] || legacy(storage);
      }
      available = true;
    } catch {
      failed = true;
      report('Save unavailable. Exploring in guest mode.');
    }
    return slots[0] || slots[1];
  }
  function remember() {
    if (safeStop(p)) ground = stop(p, view);
  }
  function snapshot() {
    remember();
    if (!ground) return;
    return { ...source, ...ground, ...keepsakes(p), ...settings(), seen: [...seen] };
  }
  function write(slot = 0) {
    if (!available || restarting) return false;
    const data = snapshot();
    if (!data) return false;
    const body = JSON.stringify(data);
    if (slot === 0 && serial === body && !failed) return true;
    if (slot === 0) serial = body;
    const raw = JSON.stringify({ ...data, savedAt: Date.now() });
    const success = () => {
      slots[slot] = parse(raw);
      failed = false;
      return true;
    };
    const failure = () => {
      if (!failed) report('Could not save this stop.');
      failed = true;
      return false;
    };
    if (!sdk) {
      try {
        storage.setItem(keys[slot], raw);
        return success();
      } catch {
        return failure();
      }
    }
    // Save a snapshot now. Queue only the database operation so an autosave
    // already in progress cannot replace a newer return point.
    tail = tail
      .then(() => sdk.sql.execute('INSERT OR REPLACE INTO camp (id, data) VALUES (?, ?)', [slot + 1, raw]))
      .then(success, failure);
    return tail;
  }
  function restore(walker, record) {
    seen.clear();
    seen.add(0);
    if (Array.isArray(record.seen))
      for (const i of record.seen) if (Number.isInteger(i) && sites[i]) seen.add(i);
    walker.reset(record);
    source = record;
    ground = stop(p, view);
  }
  // A failed autosave does not prevent a separate restart transaction.
  function canRestart() {
    return available && !restarting;
  }
  async function restart(walker) {
    if (!canRestart()) return false;
    const fresh = settings();
    const raw = JSON.stringify(fresh);
    // Drain older writes and block blur/pagehide saves until the new player is ready.
    restarting = true;
    try {
      if (sdk) {
        await tail;
        await sdk.sql.transaction([
          { sql: 'INSERT OR REPLACE INTO camp (id, data) VALUES (?, ?)', params: [1, raw] },
          { sql: 'DELETE FROM camp WHERE id = ?', params: [2] },
        ]);
      } else {
        // Replace the rolling save first so old checkpoints cannot be auto-loaded.
        storage.setItem(keys[0], raw);
        storage.removeItem(keys[1]);
        for (const key of legacyProgress) storage.removeItem(key);
      }
    } catch {
      return false;
    } finally {
      restarting = false;
    }
    slots[0] = fresh;
    slots[1] = null;
    serial = '';
    failed = false;
    restore(walker, fresh);
    return true;
  }
  return {
    slots,
    open,
    remember,
    snapshot,
    write,
    canRestart,
    restart,
    restore,
    get ready() {
      return available && !failed && !restarting;
    },
  };
}
