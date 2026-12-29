import { prepare } from "./model.js";

// The map owns node identity. This index is private to the installed library.
// One canonical row represents both directions, even after a reorder or rename.
export const shelfMigration5 = [
  { sql: "ALTER TABLE maps ADD COLUMN trashed INTEGER" },
  { sql: "CREATE INDEX maps_by_trash ON maps(trashed,updated)" },
  {
    sql: "CREATE TABLE node_links (left_id TEXT NOT NULL REFERENCES maps(id) ON DELETE CASCADE, left_node TEXT NOT NULL, right_id TEXT NOT NULL REFERENCES maps(id) ON DELETE CASCADE, right_node TEXT NOT NULL, PRIMARY KEY(left_id,left_node,right_id,right_node), CHECK(left_id < right_id))",
  },
  { sql: "CREATE INDEX node_links_right ON node_links(right_id,right_node)" },
];

export function ideaList(map) {
  if (!map) return [];
  return map.routes.flatMap((branch, route) =>
    branch.stops.map(({ uid, label }, stop) => ({ uid, label, branch: branch.name, route, stop })),
  );
}

export function linkedLibrary(sql) {
  async function listMaps() {
    const result = [];
    for (;;) {
      const rows = await sql.query(
        "SELECT id,title,revision,updated FROM maps WHERE trashed IS NULL ORDER BY updated DESC,id LIMIT 100 OFFSET ?",
        [result.length],
      );
      result.push(...rows);
      if (rows.length < 100) return result;
    }
  }

  async function readEntry(id) {
    const [row] = await sql.query(
      "SELECT title,body,revision FROM maps WHERE id=? AND trashed IS NULL",
      [id],
    );
    if (!row) return null;
    return { id, title: row.title, revision: row.revision, map: prepare(JSON.parse(row.body)) };
  }

  function ordered(first, second) {
    if (!first?.id || !second?.id || first.id === second.id || !first.uid || !second.uid)
      throw Error("endpoint");
    return first.id < second.id ? [first, second] : [second, first];
  }

  async function connect(first, second) {
    const [a, b] = ordered(first, second);
    const [left, right] = await Promise.all([readEntry(a.id), readEntry(b.id)]);
    if (
      !left ||
      !right ||
      !ideaList(left.map).some((i) => i.uid === a.uid) ||
      !ideaList(right.map).some((i) => i.uid === b.uid)
    )
      return false;
    // Only commit if the exact maps we checked are still live.
    const result = await sql.execute(
      "INSERT OR IGNORE INTO node_links(left_id,left_node,right_id,right_node) " +
        "SELECT a.id,?,b.id,? FROM maps a JOIN maps b ON b.id=? " +
        "WHERE a.id=? AND a.trashed IS NULL AND b.trashed IS NULL AND a.revision=? AND b.revision=?",
      [a.uid, b.uid, b.id, a.id, left.revision, right.revision],
    );
    return result.changes === 1;
  }

  async function disconnect(first, second) {
    const [a, b] = ordered(first, second);
    const result = await sql.execute(
      "DELETE FROM node_links WHERE left_id=? AND left_node=? AND right_id=? AND right_node=?",
      [a.id, a.uid, b.id, b.uid],
    );
    return result.changes === 1;
  }

  async function backlinks({ id, uid }) {
    const found = [];
    if (!id || !uid) return found;
    for (let offset = 0; ; offset += 100) {
      const rows = await sql.query(
        "SELECT n.right_id AS id,n.right_node AS uid FROM node_links n JOIN maps a ON a.id=n.left_id JOIN maps b ON b.id=n.right_id " +
          "WHERE a.trashed IS NULL AND b.trashed IS NULL AND n.left_id=? AND n.left_node=? " +
          "UNION ALL SELECT n.left_id AS id,n.left_node AS uid FROM node_links n JOIN maps a ON a.id=n.left_id JOIN maps b ON b.id=n.right_id " +
          "WHERE a.trashed IS NULL AND b.trashed IS NULL AND n.right_id=? AND n.right_node=? ORDER BY id,uid LIMIT 100 OFFSET ?",
        [id, uid, id, uid, offset],
      );
      found.push(...rows);
      if (rows.length < 100) break;
    }
    let previous, entry, nodes;
    const results = [];
    // Read one map at a time so even a library of large maps fits the SDK.
    for (const edge of found) {
      if (previous !== edge.id) {
        previous = edge.id;
        entry = await readEntry(previous);
        nodes = new Map(ideaList(entry?.map).map((i) => [i.uid, i]));
      }
      if (entry) results.push({ ...edge, title: entry.title, idea: nodes.get(edge.uid) });
    }
    return results;
  }
  return {
    listMaps,
    readMap: async (id) => (await readEntry(id))?.map || null,
    connect,
    disconnect,
    backlinks,
  };
}

// Use the approved source identity, never a weak substring or just a title.
export function sourceIndex(map) {
  const result = new Map();
  const ideas = new Map();
  for (const [route, b] of map.routes.entries()) {
    for (const [stop, s] of b.stops.entries()) {
      if (s.sourceId && !ideas.has(s.sourceId)) ideas.set(s.sourceId, { route, stop });
    }
  }
  for (const src of map.sources || [map]) {
    const url = src.url?.trim();
    const content = src.text?.trim();
    if (!url && !content) continue;
    const keys = [];
    if (url) keys.push("url/" + url);
    if (content) keys.push("text/" + content);
    for (const key of keys) {
      if (result.has(key)) continue;
      result.set(key, { value: src.byline || src.title || url || map.title, ...ideas.get(src.id) });
    }
  }
  return result;
}

export async function indexLinks(sql, index, cache, active) {
  const nodes = new Map();
  function point(id, uid) {
    if (!nodes.has(id))
      nodes.set(id, new Map(ideaList(prepare(cache.get(id).map)).map((item) => [item.uid, item])));
    return nodes.get(id).get(uid);
  }
  for (let offset = 0; active(); offset += 150) {
    const rows = await sql.query(
      "SELECT left_id,left_node,right_id,right_node FROM node_links ORDER BY left_id,left_node,right_id,right_node LIMIT 150 OFFSET ?",
      [offset],
    );
    for (const { left_id: a, left_node: u, right_id: b, right_node: v } of rows) {
      if (!index.has(a) || !index.has(b)) continue;
      const left = point(a, u),
        right = point(b, v);
      if (!left || !right) continue;
      index.get(a).nodes.set(b, { ...right, value: right.label });
      index.get(b).nodes.set(a, { ...left, value: left.label });
    }
    if (rows.length < 150) break;
  }
}
