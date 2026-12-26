import { browserBackend, conflict, sqlBackend } from "./journal-db.js";

const encoder = new TextEncoder();
const bytes = text => encoder.encode(text).length;
const uuid = () => crypto.randomUUID();
const check = (kind, id, row) => ({ kind, id, stamp: row?.stamp ?? null });
const remove = (kind, id) => ({ kind, id, data: null });
const value = row => row ? JSON.parse(row.data) : null;
const dropsMedia = (old, next) => !!old?.media?.some(key => !next.media.includes(key));

function fail(code, message) {
  throw Object.assign(new Error(message), { code });
}

function write(kind, id, item) {
  const data = JSON.stringify(item);
  // Include the host's HTML-sensitive escapes in the per-page byte budget.
  const wire = JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, "\\u0000");
  const weight = bytes(wire) + 1024;
  if (weight > 250 * 1024) fail("BODY_LIMIT", "This record is too large to retrieve.");
  return { kind, id, data, stamp: uuid(), weight };
}

function validId(id) {
  if (typeof id !== "string" || !id.trim() || bytes(id) > 128)
    fail("INVALID_ENTRY", "Invalid identifier.");
  return id;
}

function fields(entry) {
  const { date, title = "", body = "", art = "", weather = "", mood = "" } = entry;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date ||
      typeof title !== "string" || typeof body !== "string" ||
      [art, weather, mood].some(s => typeof s !== "string" || s.length > 128))
    fail("INVALID_ENTRY", "Invalid entry details.");
  if (title.length > 120) fail("TITLE_LIMIT", "The title exceeds 120 characters.");
  if (bytes(body) > 32 * 1024) fail("BODY_LIMIT", "Journal text exceeds 32 KiB.");
  return { date, title, body, art, weather, mood };
}

function time(ms) {
  if (!Number.isSafeInteger(ms) || ms < 0) fail("INVALID_ENTRY", "Invalid timestamp.");
  return ms;
}

function metadata(entry) {
  if (!entry) return null;
  const { media = [], ...rest } = entry;
  return {
    mood: "", weather: "", title: "", body: "", art: "", updated: 0, favorite: false, deleted: 0,
    ...rest, photo: !!media.length, photoCount: media.length
  };
}

// Favorites can merge independently. A restore and re-delete, even in the
// same millisecond, invalidates every confirmation for the earlier version.
function checkDisplayed(entry, expected) {
  if (expected && (!entry || ["id", "updated", "deleted", "trashRevision"].some(key =>
    entry[key] !== expected[key]))) conflict();
}

function revision(input, restoring) {
  // An opaque writer identifier lets crash recovery recognise a completed
  // intermediate keystroke without mistaking another window for this one.
  const writer = input._writer, seq = input._seq;
  const owned = !restoring && typeof writer === "string" && /^[0-9a-f-]{36}$/.test(writer) &&
    Number.isSafeInteger(seq) && seq > 0;
  return owned ? writer + ":" + seq + ":" + uuid() : uuid();
}

async function prepare(photos) {
  if (photos === undefined) return {};
  if (!Array.isArray(photos) || photos.length > 6) fail("PHOTO_LIMIT", "Add up to six photos.");
  const images = new Map();
  const refs = [];
  for (const image of photos) {
    if (typeof image !== "string" || !/^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))
      fail("BAD_PHOTO", "Use a JPEG, WebP or PNG photo.");
    if (image.length > 150 * 1024) fail("PHOTO_LIMIT", "The compressed photo exceeds 150 KiB.");
    // Content IDs keep a single physical copy across edits, drafts, and reordered photos.
    const hash = await crypto.subtle.digest("SHA-256", encoder.encode(image));
    const key = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    refs.push(key);
    images.set(key, image);
  }
  return { refs, images };
}

// Retry internal compare-and-swap races only after rechecking the user-visible
// content version. A favorite toggle may be merged; two text edits may not.
async function retry(action) {
  for (let n = 0; ; n++) {
    try { return await action(); }
    catch (error) {
      if (n >= 2 || error.code !== "CONFLICT") throw error;
    }
  }
}

export function createStore(sql) {
  if (!sql && globalThis.cove) fail("STORAGE_UNAVAILABLE", "Cove storage is unavailable.");
  const db = sql ? sqlBackend(sql) : browserBackend();
  const read = async (kind, id) => value(await db.read(kind, id));
  const isPurged = async id => !!await db.read("purged", id);
  const isDraftRemoved = async id => !!await db.read("retired", id);
  let lastDraft;

  // A save can strand another editor with uncommitted input. A discard or
  // purge must never grant permission to fork that editor's stale contents.
  async function draftDisposition(id) {
    const row = await db.read("retired", id);
    if (!row) return null;
    const receipt = row.data && value(row);
    if (!receipt?.entryId || await isPurged(receipt.entryId) ||
        (receipt.originalId && await isPurged(receipt.originalId))) return { discarded: true };
    return receipt;
  }

  async function guardFork(id, checks) {
    const source = await db.read("draft", id);
    if (source) {
      checks.push(check("draft", id, source));
      return;
    }
    const receipt = await draftDisposition(id);
    if (!receipt?.entryId) conflict();
    checks.push(check("retired", id, { stamp: "" }), check("purged", receipt.entryId));
    if (receipt.originalId) checks.push(check("purged", receipt.originalId));
  }

  async function upgrade(kind, id) {
    await retry(async () => {
      const row = await db.read(kind, id);
      if (!row || (kind === "entry" && !row.embedded)) return;
      const item = value(row);
      const image = row.embedded ? await db.image(id, kind) : "";
      if (row.embedded && !image) conflict();
      const { refs, images } = await prepare(image ? [image] : []);
      const next = kind === "draft" ? uuid() : id;
      if (kind === "draft") {
        item.draftId = next;
        item.revision = uuid();
        item.savedAt = Date.now();
        if (!image && item.photo && item.photoData !== "" && item.id)
          refs.push(...((await read("entry", item.id))?.media || []));
        delete item._revision;
        delete item.photoData;
      }
      item.media = refs;
      delete item.photo;
      await db.commit({
        checks: [check(kind, id, row)], writes: [write(kind, next, item)],
        images, refs, legacy: { kind, id, key: image ? refs[0] : null }
      });
    });
  }

  async function photosOf(kind, id, index) {
    const item = await read(kind, id);
    const refs = item?.media || [];
    const ids = index === undefined ? refs : refs[index] ? [refs[index]] : [];
    const result = await Promise.all(ids.map(key => db.image(key)));
    if (result.some(image => !image)) conflict();
    return result;
  }

  async function save(input, photos, consume, restoring = false) {
    const id = validId(input.id || uuid());
    const content = fields(input);
    const { refs, images } = await prepare(photos);
    return retry(async () => {
      const row = await db.read("entry", id);
      const previous = value(row);
      if (restoring && (row || await isPurged(id))) return null;
      if (!restoring && (previous?.deleted || (input.updated || 0) !== (previous?.updated || 0))) conflict();
      const checks = [check("entry", id, row), check("purged", id)];
      const writes = [];
      let draft;
      if (consume) {
        const key = validId(consume.draftId);
        const source = await db.read("draft", key);
        draft = value(source);
        if (!draft || draft.revision !== consume.revision) conflict();
        checks.push(check("draft", key, source));
        // The receipt is committed with the entry. Never retain the text or
        // photos in a retired record. Older tombstones remain discard-only.
        const receipt = JSON.stringify({ entryId: id, revision: draft.revision,
          originalId: draft.id && draft.id !== id ? draft.id : undefined });
        writes.push({ ...remove("draft", key), receipt });
      }
      const item = {
        id, ...content, favorite: previous?.favorite ?? !!input.favorite,
        deleted: restoring ? time(input.deleted || 0) : 0,
        updated: restoring && input.updated ? time(input.updated) : Math.max(Date.now(), (previous?.updated || 0) + 1),
        media: refs ?? draft?.media ?? previous?.media ?? []
      };
      writes.push(write("entry", id, item));
      const cleanup = dropsMedia(previous, item) || dropsMedia(draft, item);
      await db.commit({ checks, writes, images, refs: item.media, cleanup });
      if (consume && lastDraft?.row.id === consume.draftId) lastDraft = undefined;
      return metadata(item);
    });
  }

  async function saveDraft(input, photos, restoring = false) {
    const draftId = validId(input.draftId || uuid());
    const id = input.id ? validId(input.id) : undefined;
    const content = fields(input);
    const { refs, images } = await prepare(photos);
    return retry(async () => {
      // Reuse only our last acknowledged snapshot. The database still checks
      // its stamp atomically, so a different window can safely supersede it.
      const cached = lastDraft?.row.id === draftId && input.revision === lastDraft.revision;
      const row = cached ? lastDraft.row : await db.read("draft", draftId);
      const old = value(row);
      if (restoring && (old || await isDraftRemoved(draftId))) return null;
      if (!restoring && ((old?.revision || "") !== (input.revision || "") || (old && old.id !== id))) conflict();
      const checks = [check("draft", draftId, row), check("retired", draftId)];
      if (!restoring && !old && input._forkFrom) await guardFork(validId(input._forkFrom), checks);
      const linked = id ? old ?? await read("entry", id) : null;
      if (id) {
        if (!linked) conflict();
        checks.push(check("purged", id));
      }
      const item = {
        draftId, revision: revision(input, restoring), savedAt: restoring && input.savedAt ? time(input.savedAt) : Date.now(),
        ...(id ? { id } : {}), ...content, updated: time(input.updated ?? old?.updated ?? linked?.updated ?? 0),
        favorite: linked?.favorite ?? !!input.favorite, deleted: linked?.deleted || 0,
        media: refs ?? old?.media ?? linked?.media ?? []
      };
      const next = write("draft", draftId, item);
      try {
        await db.commit({ checks, writes: [next], images,
          refs: old && refs === undefined ? [] : item.media, cleanup: dropsMedia(old, item) });
      } catch (error) {
        if (cached && lastDraft?.row === row) lastDraft = undefined;
        throw error;
      }
      lastDraft = { row: next, revision: item.revision };
      return metadata(item);
    });
  }

  const mergePrefs = (patch, restoring) => retry(async () => {
    const row = await db.read("prefs", "");
    const prev = value(row) || {};
    const prefs = restoring ? { ...patch, ...prev } : { ...prev, ...patch };
    await db.commit({ checks: [check("prefs", "", row)], writes: [write("prefs", "", prefs)] });
    return prefs;
  });

  return {
    usage: db.usage,
    async init() {
      await db.init();
      // Upgrade only legacy rows with inline images and the former singleton
      // draft. Each record is restartable if an app window closes mid-migration.
      for (;;) {
        const ids = await db.legacyIds();
        if (!ids.length) break;
        for (const id of ids) await upgrade("entry", id);
      }
      await upgrade("draft", "");
    },
    async list() {
      const entries = (await db.list("entry")).map(row => metadata(value(row)));
      return entries.sort((a, b) => b.date.localeCompare(a.date) || b.updated - a.updated || a.id.localeCompare(b.id));
    },
    async get(id) { return metadata(await read("entry", id)); },
    async getPhoto(id, index = 0) { return (await photosOf("entry", id, index))[0] || ""; },
    getPhotos: id => photosOf("entry", id),
    save,
    restoreEntry: (entry, photos) => save(entry, photos, undefined, true),
    patch(id, changes, expected) {
      return retry(async () => {
        const row = await db.read("entry", id);
        const entry = value(row);
        if (!entry) conflict();
        checkDisplayed(entry, expected);
        if ("favorite" in changes) entry.favorite = !!changes.favorite;
        if ("deleted" in changes) {
          entry.deleted = time(changes.deleted);
          entry.trashRevision = uuid();
        }
        await db.commit({ checks: [check("entry", id, row)], writes: [write("entry", id, entry)] });
        return metadata(entry);
      });
    },
    async purge(id, expected) {
      const row = await db.read("entry", id);
      const entry = value(row);
      checkDisplayed(entry, expected);
      if (!entry?.deleted) return false;
      await db.commit({ checks: [check("entry", id, row)], writes: [remove("entry", id)], purgeId: id, cleanup: true });
      if (value(lastDraft?.row)?.id === id) lastDraft = undefined;
      return true;
    },
    isPurged,
    async getPrefs() { return (await read("prefs", "")) || {}; },
    setPrefs: patch => mergePrefs(patch, false),
    restorePrefs: patch => mergePrefs(patch, true),
    async listDrafts() {
      return (await db.list("draft")).map(row => metadata(value(row))).sort((a, b) => b.savedAt - a.savedAt);
    },
    async getDraft(id) { return metadata(await read("draft", id)); },
    getDraftPhotos: id => photosOf("draft", id),
    saveDraft,
    restoreDraft: (draft, photos) => saveDraft(draft, photos, true),
    isDraftRemoved,
    draftDisposition,
    async removeDraft(draft) {
      const id = validId(draft.draftId);
      const row = await db.read("draft", id);
      if (!row || value(row).revision !== draft.revision) conflict();
      await db.commit({ checks: [check("draft", id, row)], writes: [remove("draft", id)], cleanup: true });
      if (lastDraft?.row.id === id) lastDraft = undefined;
    }
  };
}
