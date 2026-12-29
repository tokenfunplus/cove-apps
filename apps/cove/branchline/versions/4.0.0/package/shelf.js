import { $, button, element, words } from "./words.js";
import { normalizeMap, sourceRows } from "./maps.js";
import { isCover, layoutMap } from "./canvas-layout.js";
import { versionDiff, restoreSelection } from "./shelf-history.js";
import { sourceArt } from "./art.js";
import { linkedLibrary, ideaList, indexLinks, sourceIndex } from "./shelf-links.js";
export { shelfMigration5 } from "./shelf-links.js";

// Keep the original map and draft tables readable without rewriting their bodies.
export const shelfMigration = [
  { sql: "ALTER TABLE maps ADD COLUMN favorite INTEGER NOT NULL DEFAULT 0" },
  { sql: "ALTER TABLE maps ADD COLUMN tags TEXT NOT NULL DEFAULT ''" },
  {
    sql: "CREATE TABLE map_versions (map_id TEXT NOT NULL REFERENCES maps(id) ON DELETE CASCADE, revision INTEGER NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(map_id,revision))",
  },
  {
    sql: "CREATE TABLE map_links (left_id TEXT REFERENCES maps(id) ON DELETE CASCADE, right_id TEXT REFERENCES maps(id) ON DELETE CASCADE, PRIMARY KEY(left_id,right_id), CHECK(left_id < right_id))",
  },
  { sql: "CREATE INDEX linked_to ON map_links(right_id)" },
];

export const shelfMigration4 = [
  {
    sql: "CREATE TABLE map_folders (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, folded TEXT NOT NULL UNIQUE)",
  },
  { sql: "ALTER TABLE maps ADD COLUMN folder_id INTEGER REFERENCES map_folders(id) ON DELETE SET NULL" },
  { sql: "CREATE INDEX maps_by_folder ON maps(folder_id)" },
];

// Cove measures JSON-encoded SQL rows. Go also escapes HTML and line separators.
// Reserve space for the surrounding draft and host metadata.
export function fitsShelf(map) {
  const row = JSON.stringify({ body: JSON.stringify(map) });
  return new TextEncoder().encode(row.replace(/[<>&\u2028\u2029]/gu, "xxxxxx")).length <= 208 * 1024;
}

const fold = (value) =>
  String(value || "")
    .normalize("NFKC")
    .toLowerCase();
const clip = (value, length) => Array.from(value).slice(0, length).join("");
export function cleanTags(input) {
  const seen = new Set(),
    tags = [];
  for (const item of input.split(/[,\uFF0C]/u)) {
    const tag = item.trim().replace(/^#+/u, "").trim();
    if (!tag || seen.has(fold(tag))) continue;
    if (Array.from(tag).length > 32 || tags.length >= 8) throw Error("tags");
    tags.push(tag);
    seen.add(fold(tag));
  }
  return tags.join(", ");
}

export function shelfStore(sql) {
  async function save(id, map, revision, metadata) {
    if (!fitsShelf(map)) throw Error("mapTooLarge");
    const body = JSON.stringify(map),
      now = Date.now();
    if (!revision) {
      const result = await sql.execute(
        "INSERT INTO maps(id,title,body,updated,revision) VALUES(?,?,?,?,1) ON CONFLICT(id) DO NOTHING",
        [id, map.title, body, now],
      );
      return result.changes === 1;
    }
    // The left join deliberately produces a NULL map_id for stale edits. The
    // NOT NULL constraint then rolls back the entire batch, including pruning.
    const checkTags = " AND m.trashed IS NULL" + (metadata ? " AND m.tags=? AND m.folder_id IS ?" : "");
    const expected = metadata ? [id, revision, metadata.before, metadata.folderBefore] : [id, revision];
    try {
      await sql.transaction([
        {
          sql:
            "INSERT INTO map_versions(map_id,revision,title,body,updated) " +
            "SELECT m.id,m.revision,m.title,m.body,m.updated FROM (SELECT 1) " +
            "LEFT JOIN maps m ON m.id=? AND m.revision=?" +
            checkTags,
          params: expected,
        },
        {
          sql:
            "UPDATE maps SET title=?,body=?,updated=?,revision=revision+1" +
            (metadata ? ",tags=?,folder_id=?" : "") +
            " WHERE id=? AND revision=? AND trashed IS NULL",
          params: [
            map.title,
            body,
            now,
            ...(metadata ? [metadata.after, metadata.folderAfter] : []),
            id,
            revision,
          ],
        },
        {
          sql: "DELETE FROM map_versions WHERE map_id=? AND revision<=?",
          params: [id, revision - 8],
        },
        {
          sql: "DELETE FROM map_versions WHERE rowid IN (SELECT rowid FROM map_versions ORDER BY rowid DESC LIMIT -1 OFFSET 48)",
        },
      ]);
      return true;
    } catch (error) {
      const [same] = await sql.query(
        "SELECT id FROM maps m WHERE m.id=? AND m.revision=?" + checkTags,
        expected,
      );
      if (!same) return false;
      throw error;
    }
  }
  async function edit(row, title, tags, folder = row.folder_id ?? null) {
    if (title === row.title) {
      const changed = await sql.execute(
        "UPDATE maps SET tags=?,folder_id=? WHERE id=? AND revision=? AND trashed IS NULL AND tags=? AND folder_id IS ?",
        [tags, folder, row.id, row.revision, row.tags, row.folder_id ?? null],
      );
      return changed.changes === 1;
    }
    const [old] = await sql.query(
      "SELECT body FROM maps WHERE id=? AND revision=? AND trashed IS NULL",
      [row.id, row.revision],
    );
    return (
      !!old &&
      save(row.id, { ...JSON.parse(old.body), title }, row.revision, {
        before: row.tags,
        after: tags,
        folderBefore: row.folder_id ?? null,
        folderAfter: folder,
      })
    );
  }
  async function folders() {
    const items = [];
    for (;;) {
      const rows = await sql.query(
        "SELECT f.id,f.name,count(m.id) AS total FROM map_folders f LEFT JOIN maps m ON m.folder_id=f.id AND m.trashed IS NULL GROUP BY f.id ORDER BY f.folded LIMIT 200 OFFSET ?",
        [items.length],
      );
      items.push(...rows);
      if (rows.length < 200) return items;
    }
  }
  async function nameFolder(input, folder) {
    const name = input.trim();
    if (!name || Array.from(name).length > 48) throw Error("folderName");
    const result = await sql.execute(
      folder
        ? "UPDATE OR IGNORE map_folders SET name=?,folded=? WHERE id=? AND name=?"
        : "INSERT OR IGNORE INTO map_folders(name,folded) VALUES(?,?)",
      [name, fold(name), ...(folder ? [folder.id, folder.name] : [])],
    );
    return result.changes === 1;
  }
  async function deleteFolder(folder) {
    const result = await sql.execute("DELETE FROM map_folders WHERE id=? AND name=?", [
      folder.id,
      folder.name,
    ]);
    return result.changes === 1;
  }
  async function trash({ id, revision }) {
    const stamp = Date.now();
    await sql.transaction([
      {
        sql: "DELETE FROM prefs WHERE key='last' AND value=? AND EXISTS (SELECT 1 FROM maps WHERE id=? AND revision=? AND trashed IS NULL)",
        params: [id, id, revision],
      },
      {
        sql: "UPDATE maps SET trashed=? WHERE id=? AND revision=? AND trashed IS NULL",
        params: [stamp, id, revision],
      },
    ]);
    return !!(
      await sql.query("SELECT id FROM maps WHERE id=? AND revision=? AND trashed=?", [
        id,
        revision,
        stamp,
      ])
    ).length;
  }
  async function restore({ id, revision, trashed }) {
    const result = await sql.execute(
      "UPDATE maps SET trashed=NULL WHERE id=? AND revision=? AND trashed=?",
      [id, revision, trashed],
    );
    return result.changes === 1;
  }
  async function remove({ id, revision, trashed }) {
    if (trashed == null) return false;
    await sql.transaction([
      {
        sql: "DELETE FROM prefs WHERE key=? AND EXISTS (SELECT 1 FROM maps WHERE id=? AND revision=? AND trashed=?)",
        params: ["view:" + id, id, revision, trashed],
      },
      {
        sql: "DELETE FROM maps WHERE id=? AND revision=? AND trashed=?",
        params: [id, revision, trashed],
      },
    ]);
    return !(await sql.query("SELECT id FROM maps WHERE id=?", [id])).length;
  }
  async function link(id, other, add) {
    if (!id || !other || id === other) throw Error("link");
    await sql.execute(
      add
        ? "INSERT OR IGNORE INTO map_links(left_id,right_id) SELECT a.id,b.id FROM maps a JOIN maps b ON 1=1 WHERE a.id=? AND b.id=? AND a.trashed IS NULL AND b.trashed IS NULL"
        : "DELETE FROM map_links WHERE left_id=? AND right_id=?",
      [id, other].sort(),
    );
  }
  return {
    save,
    edit,
    trash,
    restore,
    remove,
    link,
    folders,
    nameFolder,
    deleteFolder,
    ...linkedLibrary(sql),
  };
}

// Content matches never depend on JSON field names, SQL wildcards or row IDs.
// Preserve the location of the first matching idea for deep links.
export function* searchHits(map, value) {
  const query = fold(value.trim());
  const matches = (text) => text && fold(text).includes(query);
  if (!query) {
    yield {};
    return;
  }
  if (matches(map.title)) yield {};
  const mapped = new Map();
  const targets = new Map();
  const base = map.sources || !map.routes?.length ? map : normalizeMap(map);
  for (const [route, branch] of (base.routes || []).entries()) {
    if (matches(branch.name)) yield { route, stop: 0, excerpt: branch.name };
    for (const note of branch.notes || []) {
      const excerpt = [note.name, note.text].find(matches);
      if (excerpt) yield { route, stop: 0, excerpt };
    }
    for (const [stop, idea] of branch.stops.entries()) {
      if (idea.excerptId) mapped.set(idea.excerptId, { route, stop });
      if (idea.uid) targets.set(idea.uid, { route, stop });
      const excerpt = [
        idea.label,
        idea.subtopic,
        idea.quote,
        idea.note,
        idea.due,
        idea.status,
        ...(idea.tags || []),
      ].find(matches);
      if (excerpt) yield { route, stop, excerpt };
    }
  }
  for (const edge of base.relations || []) {
    if (matches(edge.label) && targets.has(edge.from))
      yield { ...targets.get(edge.from), excerpt: edge.label };
  }
  const sources = base.sources || [base];
  for (const source of sources) {
    if (matches(source.text)) {
      let located = false;
      if (source.id) {
        for (const row of sourceRows(source)) {
          if (!matches(row.quote) && !matches(row.group)) continue;
          located = true;
          if (mapped.has(row.id)) {
            if (!matches(row.quote) && matches(row.group))
              yield { ...mapped.get(row.id), excerpt: row.group };
            continue;
          }
          yield { excerpt: row.quote, sourceHit: { sourceId: row.sourceId, excerptId: row.id } };
        }
      }
      if (!located) yield { excerpt: source.text };
    }
    const excerpt = [source.title !== map.title && source.title, source.byline, source.url].find(
      matches,
    );
    if (excerpt) yield { excerpt };
  }
}

export function matchMap(map, value) {
  return searchHits(map, value).next().value || null;
}

const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
const ignored = new Set([
  "and",
  "the",
  "for",
  "with",
  "from",
  "that",
  "this",
  "are",
  "was",
  "how",
  "what",
  "when",
  "our",
  "will",
  "have",
  "has",
  "into",
  "your",
  "not",
  "you",
  "can",
  "new",
  "map",
  "idea",
  "branch",
  "\u5bfc\u56fe",
  "\u8282\u70b9",
  "\u5206\u652f",
  "\u4e00\u4e2a",
  "\u8fd9\u4e2a",
  "\u4ec0\u4e48",
  "\u5982\u4f55",
  "\u53ef\u4ee5",
]);
function tokens(value) {
  const terms = new Set();
  for (const { segment, isWordLike } of segmenter.segment(fold(value))) {
    if (
      isWordLike &&
      !ignored.has(segment) &&
      /\p{L}/u.test(segment) &&
      segment.length >= (/\p{Script=Han}/u.test(segment) ? 2 : 3)
    )
      terms.add(segment);
  }
  return terms;
}

// A local, explainable match to the selected idea. Shared labels are stronger
// than isolated words. Explicit links always remain available independently.
export function relatedIdea(current, target) {
  const branch = current.map.routes[current.route],
    idea = branch.stops[current.stop];
  const fields = [idea.label, idea.subtopic, branch.name].filter(Boolean);
  const exact = new Set(fields.map(fold)),
    terms = tokens(fields.join(" "));
  let best = null;
  target.routes.forEach((b, route) =>
    b.stops.forEach((s, stop) => {
      const names = [s.label, s.subtopic, b.name].filter(Boolean);
      const same = names.find((name) => exact.has(fold(name)));
      const overlap = [...tokens(names.join(" "))].filter((token) => terms.has(token));
      const score = (same ? 8 : 0) + Math.min(6, overlap.length);
      if (score > (best?.score || 0))
        best = { score, route, stop, excerpt: s.label, reason: same || overlap[0] };
    }),
  );
  return best;
}

const labels = {
  nodeLinks: ["Linked ideas", "\u53cc\u5411\u94fe\u63a5"],
  nodeLink: ["Idea link", "\u8282\u70b9\u94fe\u63a5"],
  selectMap: ["Choose a map", "\u9009\u62e9\u5bfc\u56fe"],
  selectNode: ["Choose an idea", "\u9009\u62e9\u8282\u70b9"],
  addConnection: ["Link both ways", "\u5efa\u7acb\u53cc\u5411\u94fe\u63a5"],
  linkHelp: [
    "Choose an idea from another saved map. You can follow the link from either side.",
    "\u9009\u62e9\u5176\u4ed6\u5df2\u4fdd\u5b58\u5bfc\u56fe\u4e2d\u7684\u8282\u70b9\uff0c\u53ef\u4ece\u4e24\u7aef\u8df3\u8f6c\u3002",
  ],
  missingIdea: ["This idea was removed.", "\u8be5\u8282\u70b9\u5df2\u88ab\u79fb\u9664\u3002"],
  missingCurrent: [
    "Save the selected idea before linking it.",
    "\u8bf7\u5148\u4fdd\u5b58\u5f53\u524d\u8282\u70b9\u518d\u5efa\u7acb\u94fe\u63a5\u3002",
  ],
  needsMap: [
    "Save a second map to link its ideas.",
    "\u518d\u4fdd\u5b58\u4e00\u5f20\u5bfc\u56fe\u5373\u53ef\u5efa\u7acb\u53cc\u5411\u94fe\u63a5\u3002",
  ],
  noLinks: ["This idea has no links yet.", "\u8be5\u8282\u70b9\u8fd8\u6ca1\u6709\u94fe\u63a5\u3002"],
  duplicates: [
    "All ideas in this map are already linked.",
    "\u8be5\u5bfc\u56fe\u7684\u6240\u6709\u8282\u70b9\u5747\u5df2\u94fe\u63a5\u3002",
  ],
  recent: ["Recently edited", "\u6700\u8fd1\u7f16\u8f91"],
  trash: ["Trash", "\u56de\u6536\u7ad9"],
  recover: ["Restore", "\u8fd8\u539f"],
  recovered: ["Map restored to the library.", "\u5bfc\u56fe\u5df2\u8fd8\u539f\u81f3\u56fe\u5e93\u3002"],
  erase: ["Delete permanently", "\u6c38\u4e45\u5220\u9664"],
  eraseHelp: [
    "This permanently removes the map, versions and links. This cannot be undone.",
    "\u6b64\u64cd\u4f5c\u4f1a\u6c38\u4e45\u5220\u9664\u5bfc\u56fe\u3001\u5386\u53f2\u7248\u672c\u548c\u94fe\u63a5\uff0c\u65e0\u6cd5\u64a4\u9500\u3002",
  ],
  trashHint: [
    "Restore a map with its saved links or permanently delete it to free space.",
    "\u53ef\u8fd8\u539f\u5bfc\u56fe\u53ca\u5df2\u4fdd\u5b58\u7684\u94fe\u63a5\uff0c\u6216\u6c38\u4e45\u5220\u9664\u4ee5\u91ca\u653e\u7a7a\u95f4\u3002",
  ],
  noTrash: ["Trash is empty.", "\u56de\u6536\u7ad9\u4e3a\u7a7a\u3002"],
  trashedTime: ["Moved to trash", "\u79fb\u81f3\u56de\u6536\u7ad9"],
  newMap: ["New map", "\u65b0\u5efa\u5bfc\u56fe"],
  templates: ["Templates", "\u6a21\u677f\u4e2d\u5fc3"],
  whiteboard: ["Whiteboard", "\u65e0\u9650\u753b\u5e03"],
  workspace: ["Workspace", "\u5de5\u4f5c\u533a"],
  explore: ["Explore", "\u63a2\u7d22"],
  gridView: ["Gallery view", "\u7f29\u7565\u56fe\u89c6\u56fe"],
  listView: ["List view", "\u5217\u8868\u89c6\u56fe"],
  topics: ["Topics", "\u4e3b\u9898"],
  connections: ["Direct links", "\u76f4\u63a5\u94fe\u63a5"],
  sharedSource: ["Shared source", "\u5171\u540c\u6765\u6e90"],
  project: ["Same folder", "\u540c\u4e00\u6587\u4ef6\u5939"],
  time: ["Nearest edits", "\u76f8\u8fd1\u65f6\u95f4"],
  noProject: [
    "Put two maps in the same folder to see them together.",
    "\u5c06\u4e24\u5f20\u5bfc\u56fe\u653e\u5165\u540c\u4e00\u6587\u4ef6\u5939\u5373\u53ef\u67e5\u770b\u3002",
  ],
  noSource: [
    "No other map uses the same source URL or identical source text.",
    "\u6682\u65e0\u5176\u4ed6\u5bfc\u56fe\u4f7f\u7528\u76f8\u540c\u7f51\u5740\u6216\u76f8\u540c\u539f\u6587\u3002",
  ],
  noTime: [
    "Save another map to compare edit times.",
    "\u518d\u4fdd\u5b58\u4e00\u5f20\u5bfc\u56fe\u5373\u53ef\u6bd4\u8f83\u7f16\u8f91\u65f6\u95f4\u3002",
  ],
  goWorkspace: ["Back to map", "\u8fd4\u56de\u5bfc\u56fe"],

  folder: ["Folder", "\u6587\u4ef6\u5939"],
  folders: ["Folders", "\u6587\u4ef6\u5939"],
  newFolder: ["New folder", "\u65b0\u5efa\u6587\u4ef6\u5939"],
  renameFolder: ["Rename folder", "\u91cd\u547d\u540d\u6587\u4ef6\u5939"],
  folderName: ["Folder name", "\u6587\u4ef6\u5939\u540d\u79f0"],
  deleteFolder: ["Delete folder", "\u5220\u9664\u6587\u4ef6\u5939"],
  deleteFolderHelp: [
    "Maps in this folder will return to Unfiled.",
    "\u6b64\u6587\u4ef6\u5939\u5185\u7684\u5bfc\u56fe\u5c06\u79fb\u5230\u300c\u672a\u5f52\u6863\u300d\u3002",
  ],
  folderError: [
    "Use a unique name of 1 to 48 characters.",
    "\u8bf7\u4f7f\u7528 1 \u5230 48 \u4e2a\u5b57\u7b26\u7684\u552f\u4e00\u540d\u79f0\u3002",
  ],
  folderHint: [
    "Drag maps into folders, or choose a folder in Details.",
    "\u62d6\u52a8\u5bfc\u56fe\u5230\u6587\u4ef6\u5939\uff0c\u6216\u5728\u8be6\u60c5\u4e2d\u9009\u62e9\u6587\u4ef6\u5939\u3002",
  ],
  folderEmpty: [
    "No maps here. Drag a map into this folder from All maps.",
    "\u8fd9\u91cc\u8fd8\u6ca1\u6709\u5bfc\u56fe\u3002\u53ef\u4ece\u5168\u90e8\u5bfc\u56fe\u62d6\u5165\u3002",
  ],
  unfiled: ["Unfiled", "\u672a\u5f52\u6863"],
  movedTo: ["Moved to", "\u5df2\u79fb\u52a8\u5230"],
  cancel: ["Cancel", "\u53d6\u6d88"],
  graph: ["Knowledge graph", "\u77e5\u8bc6\u56fe\u8c31"],
  focusMap: ["Explore from", "\u4ee5\u6b64\u4e3a\u4e2d\u5fc3"],
  named: ["Shared name", "\u540c\u540d\u8282\u70b9"],
  openGraph: ["Open map", "\u6253\u5f00\u5bfc\u56fe"],
  noGraph: [
    "No connections yet. Link maps in Related or choose another map above.",
    "\u6682\u65e0\u5173\u8054\u3002\u53ef\u5728\u5173\u8054\u5bfc\u56fe\u4e2d\u624b\u52a8\u6dfb\u52a0\uff0c\u6216\u5207\u6362\u4e2d\u5fc3\u5bfc\u56fe\u3002",
  ],
  graphHint: [
    "Open a title to visit that map. Use the target to explore its connections.",
    "\u70b9\u51fb\u6807\u9898\u6253\u5f00\u5bfc\u56fe\uff0c\u70b9\u51fb\u5b9a\u4f4d\u56fe\u6807\u67e5\u770b\u5b83\u7684\u5173\u8054\u3002",
  ],
  moreHits: ["More matches", "\u5176\u4ed6\u5339\u914d"],
  showNext: ["Show more", "\u663e\u793a\u66f4\u591a"],
  unmappedHit: ["Unmapped passage", "\u672a\u5f52\u5165\u5bfc\u56fe\u7684\u6bb5\u843d"],
  compare: ["Compare", "\u5bf9\u6bd4"],
  compareTitle: ["Compare versions", "\u7248\u672c\u5bf9\u6bd4"],
  compareHint: [
    "Choose changes to undo in a new copy. Both saved versions stay intact.",
    "\u9009\u62e9\u8981\u5728\u65b0\u526f\u672c\u4e2d\u64a4\u9500\u7684\u66f4\u6539\u3002\u5df2\u4fdd\u5b58\u7684\u7248\u672c\u5c06\u539f\u6837\u4fdd\u7559\u3002",
  ],
  restore: ["Restore in a copy", "\u6062\u590d\u5230\u526f\u672c"],
  chooseAll: ["Select all", "\u5168\u9009"],
  noDiff: [
    "No changes to titles, branches, ideas or links. Open a copy to inspect the sources.",
    "\u6807\u9898\u3001\u5206\u652f\u3001\u8282\u70b9\u548c\u8fde\u7ebf\u6ca1\u6709\u53d8\u5316\u3002\u6253\u5f00\u526f\u672c\u53ef\u68c0\u67e5\u539f\u6587\u3002",
  ],
  added: ["Added", "\u65b0\u589e"],
  removedIdea: ["Deleted", "\u5220\u9664"],
  moved: ["Moved", "\u79fb\u52a8"],
  edited: ["Edited", "\u4fee\u6539"],
  editedMoved: ["Edited and moved", "\u4fee\u6539\u5e76\u79fb\u52a8"],
  ideaType: ["Idea", "\u8282\u70b9"],
  titleType: ["Title", "\u6807\u9898"],
  branchType: ["Branch", "\u5206\u652f"],
  relationType: ["Connection", "\u8fde\u7ebf"],
  emptyRestore: [
    "Keep at least one idea. Select another change as well.",
    "\u5bfc\u56fe\u81f3\u5c11\u4fdd\u7559\u4e00\u4e2a\u8282\u70b9\uff0c\u8bf7\u8c03\u6574\u9009\u62e9\u3002",
  ],
  missingSource: [
    "This quotation could not be verified in the saved source.",
    "\u5728\u65e7\u7248\u539f\u6587\u4e2d\u65e0\u6cd5\u6838\u5b9e\u8fd9\u6761\u5f15\u7528\u3002",
  ],
  duplicateRestore: [
    "A passage would appear twice. Include the newer idea that uses it.",
    "\u540c\u4e00\u6bb5\u539f\u6587\u4f1a\u88ab\u91cd\u590d\u5f15\u7528\uff0c\u8bf7\u540c\u65f6\u9009\u4e2d\u4f7f\u7528\u8be5\u6bb5\u843d\u7684\u65b0\u8282\u70b9\u3002",
  ],
  needEndpoint: [
    "Also select the missing parent or linked idea.",
    "\u8bf7\u540c\u65f6\u52fe\u9009\u7f3a\u5931\u7684\u4e0a\u7ea7\u6216\u5173\u8054\u8282\u70b9\u3002",
  ],
  restoredLarge: [
    "This copy would be too large. Select fewer changes.",
    "\u6062\u590d\u540e\u7684\u526f\u672c\u8fc7\u5927\uff0c\u8bf7\u51cf\u5c11\u6240\u9009\u66f4\u6539\u3002",
  ],
  note: ["Note", "\u7b14\u8bb0"],
  ai: ["AI suggestion", "AI \u5efa\u8bae"],
  task: ["Task", "\u4efb\u52a1"],
  cause: ["Causes", "\u5bfc\u81f4"],
  depends: ["Depends on", "\u4f9d\u8d56"],
  opposes: ["Opposes", "\u5bf9\u7acb"],
  relates: ["Related", "\u76f8\u5173"],
  origin: ["Source", "\u539f\u6587"],
  path: ["Location", "\u4f4d\u7f6e"],
  nextPage: ["Next", "\u4e0b\u4e00\u9875"],
  prevPage: ["Previous", "\u4e0a\u4e00\u9875"],
  sourceMatch: ["Source", "\u539f\u6587"],
  all: ["All maps", "\u5168\u90e8\u5bfc\u56fe"],
  favorites: ["Favorites", "\u6536\u85cf"],
  favorite: ["Add to favorites", "\u6dfb\u52a0\u6536\u85cf"],
  unfavorite: ["Remove from favorites", "\u53d6\u6d88\u6536\u85cf"],
  related: ["Related maps", "\u5173\u8054\u5bfc\u56fe"],
  linked: ["Linked", "\u5df2\u5173\u8054"],
  matched: ["Shared term", "\u5171\u540c\u8bcd\u8bed"],
  link: ["Link", "\u5173\u8054"],
  unlink: ["Unlink", "\u53d6\u6d88\u5173\u8054"],
  picker: ["Link a map", "\u6dfb\u52a0\u5173\u8054"],
  unlinked: [
    "No related maps yet. Link a map or select another idea.",
    "\u6682\u65e0\u5173\u8054\u5bfc\u56fe\u3002\u53ef\u6dfb\u52a0\u5173\u8054\u6216\u9009\u62e9\u5176\u4ed6\u89c2\u70b9\u3002",
  ],
  unsaved: [
    "Save this map to link it to others.",
    "\u5148\u4fdd\u5b58\u5f53\u524d\u5bfc\u56fe\uff0c\u5373\u53ef\u4e0e\u5176\u4ed6\u5bfc\u56fe\u5efa\u7acb\u5173\u8054\u3002",
  ],
  search: [
    "Search titles, tags, ideas and source text",
    "\u641c\u7d22\u6807\u9898\u3001\u6807\u7b7e\u3001\u89c2\u70b9\u548c\u539f\u6587",
  ],
  noMatches: [
    "No matches. Try a different search.",
    "\u6ca1\u6709\u5339\u914d\u9879\uff0c\u8bf7\u66f4\u6362\u641c\u7d22\u5185\u5bb9\u3002",
  ],
  noDrafts: ["No drafts to resume.", "\u6ca1\u6709\u53ef\u6062\u590d\u7684\u8349\u7a3f\u3002"],
  noFavorites: [
    "Star a saved map to keep it here.",
    "\u6536\u85cf\u5df2\u4fdd\u5b58\u7684\u5bfc\u56fe\u540e\uff0c\u53ef\u5728\u8fd9\u91cc\u67e5\u770b\u3002",
  ],
  details: ["Details", "\u8be6\u60c5"],
  settings: ["Map details", "\u5bfc\u56fe\u8be6\u60c5"],
  tags: ["Tags", "\u6807\u7b7e"],
  tagsHint: [
    "Separate up to 8 tags with commas.",
    "\u7528\u9017\u53f7\u5206\u9694\uff0c\u6700\u591a 8 \u4e2a\u6807\u7b7e\u3002",
  ],
  tagError: [
    "Use up to 8 tags of 32 characters each.",
    "\u6700\u591a 8 \u4e2a\u6807\u7b7e\uff0c\u6bcf\u4e2a\u6700\u591a 32 \u4e2a\u5b57\u7b26\u3002",
  ],
  save: ["Save changes", "\u4fdd\u5b58\u66f4\u6539"],
  back: ["Back", "\u8fd4\u56de"],
  working: ["Loading\u2026", "\u52a0\u8f7d\u4e2d\u2026"],
  remove: ["Move to trash", "\u79fb\u81f3\u56de\u6536\u7ad9"],
  removeHelp: [
    "Restore later from Trash. Drafts and other maps stay in place.",
    "\u53ef\u4ece\u56de\u6536\u7ad9\u8fd8\u539f\uff0c\u8349\u7a3f\u548c\u5176\u4ed6\u5bfc\u56fe\u4e0d\u4f1a\u53d8\u52a8\u3002",
  ],
  current: ["Current", "\u5f53\u524d"],
  previous: ["Version history", "\u5386\u53f2\u7248\u672c"],
  version: ["Version", "\u7248\u672c"],
  historyHelp: [
    "Keep up to 8 previous saves per map and 48 across the library. Open a copy to keep the original intact.",
    "\u6bcf\u5f20\u5bfc\u56fe\u4fdd\u7559\u6700\u8fd1 8 \u4e2a\u65e7\u7248\u672c\uff0c\u6574\u4e2a\u56fe\u5e93\u6700\u591a\u4fdd\u7559 48 \u4e2a\u3002\u6253\u5f00\u526f\u672c\u4e0d\u4f1a\u8986\u76d6\u539f\u56fe\u3002",
  ],
  noVersions: [
    "Earlier saves will appear here.",
    "\u4fdd\u5b58\u65b0\u7248\u672c\u540e\uff0c\u53ef\u5728\u8fd9\u91cc\u67e5\u770b\u65e7\u7248\u672c\u3002",
  ],
  copy: ["Open a copy", "\u6253\u5f00\u526f\u672c"],
  stale: [
    "This record changed in another window. Return to the library and try again.",
    "\u6b64\u8bb0\u5f55\u5df2\u5728\u53e6\u4e00\u7a97\u53e3\u66f4\u6539\uff0c\u8bf7\u8fd4\u56de\u56fe\u5e93\u540e\u91cd\u8bd5\u3002",
  ],
  currentPreview: [
    "Save or finish editing the open map before deleting it.",
    "\u8bf7\u5148\u4fdd\u5b58\u6216\u7ed3\u675f\u5f53\u524d\u5bfc\u56fe\u7684\u7f16\u8f91\uff0c\u518d\u5c06\u5176\u5220\u9664\u3002",
  ],
  tooBig: [
    "This map is too large to save. Try a shorter title.",
    "\u5bfc\u56fe\u8fc7\u5927\uff0c\u8bf7\u5c1d\u8bd5\u66f4\u77ed\u7684\u6807\u9898\u3002",
  ],
  removed: ["Moved to Trash.", "\u5df2\u79fb\u81f3\u56de\u6536\u7ad9\u3002"],
  branch: ["branches", "\u4e2a\u5206\u652f"],
  idea: ["ideas", "\u4e2a\u89c2\u70b9"],
};

const drawings = {
  newMap: "M12 4v16M4 12h16",
  templates: "M3 4h18v16H3ZM3 10h18M10 10v10",
  whiteboard: "M3 3h18v18H3ZM7 7h6v6H7zM13 11h4v6h-6v-4",
  listView: "M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11",
  recover: "M3 3v7h7M3 10a9 9 0 1 1 2 8",
  project: "M3 6h8l3 3h7v11H3ZM3 6v14",
  sharedSource: "M3 4h5c3 0 4 2 4 2s1-2 4-2h5v15h-5c-3 0-4 2-4 2s-1-2-4-2H3zM12 6v15",

  folder: "M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM4 10h16",
  newFolder: "M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM9 13h6M12 10v6",
  graph:
    "M13 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM7 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM21 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM19 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM6 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM6 6l4 4M13 11l4-4M12 14l4 5M9 14l-4 4",
  target:
    "M12 1v5m0 12v5M1 12h5m12 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
  compare: "M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M12 2v20",
  library: "M4 4v16M8 4v16M12 8v12M15 5l4-1 3 15-4 1z",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  all: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  favorites: "M12 2.7l3 6.1 6.8 1-4.9 4.7 1.2 6.7-6.1-3.1-6.1 3.1 1.2-6.7-4.9-4.7 6.8-1z",
  drafts: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8M8 16h5",
  related:
    "M7 7a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM22 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM17 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM7 6.5l9-1M6 9l6 8",
  link: "M9.5 14.5l5-5M7 10l-2 2a5 5 0 0 0 7 7l2-2M17 14l2-2a5 5 0 0 0-7-7l-2 2",
  unlink:
    "M7 10l-2 2a5 5 0 0 0 7 7l2-2M17 14l2-2a5 5 0 0 0-7-7l-2 2M4 4l3 3M17 17l3 3M9 2v2M2 9h2M15 20v2M20 15h2",
  pencil: "M4 16L16.5 3.5a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4",
  back: "M20 12H4M10 6l-6 6 6 6",
  next: "M4 12h16M14 6l6 6-6 6",
  close: "M6 6l12 12M18 6 6 18",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  history: "M3 5v5h5M3.5 10a9 9 0 1 1 1.7 8M12 7v5l3 2",
  copy: "M8 8h13v13H8zM16 4V3H3v13h1",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
  check: "M4 12l5 5L20 6",
  tags: "M3 3h9l9 9-9 9-9-9zM9 8a1 1 0 1 0-2 0 1 1 0 0 0 2 0Z",
};
const svgNS = "http://www.w3.org/2000/svg";
function icon(name) {
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("lib-icon");
  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("d", drawings[name]);
  svg.append(path);
  return svg;
}

function shape(tag, attrs) {
  const svg = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attrs)) svg.setAttribute(name, value);
  return svg;
}

// Render the same scene as the canvas, including nested groups, node colors,
// side links and every terminal. Labels become bars at this scale.
function preview(map) {
  const sheet = element("span", "lib-sheet", "");
  if (!map) {
    sheet.append(icon("drafts"));
    return sheet;
  }
  const measure = (text) =>
    Array.from(text).reduce((sum, c) => sum + (c.charCodeAt(0) > 255 ? 14 : 7), 0);
  const scene = layoutMap(map, {
    layout: map.routes.length > 5 ? "split" : "tree",
    collapsed: new Set(),
    width: 860,
    measure,
  });
  const svg = shape("svg", {
    viewBox: "-10 -10 " + (scene.w + 20) + " " + ((scene.legendTop || scene.h) + 20),
    "aria-hidden": "true",
    class: "lib-preview",
  });
  const margin = scene.margin || { left: 0, top: 0 };
  const tint = (element, node) => {
    element.dataset.tone = node.i % 6;
    const color = node.part === "idea" && map.routes[node.i].stops[node.j].style?.color;
    if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) element.style.setProperty("--tone", color);
    svg.append(element);
  };
  for (const { node, d } of scene.paths)
    tint(
      shape("path", {
        d,
        fill: "none",
        stroke: "var(--tone)",
        "stroke-width": 10,
        transform: "translate(" + ((scene.offset || 0) + margin.left) + " " + margin.top + ")",
      }),
      node,
    );
  for (const edge of scene.edges || [])
    svg.append(
      shape("path", {
        d: edge.d,
        fill: "none",
        stroke: "var(--muted)",
        "stroke-width": 6,
        "stroke-dasharray": "15 8",
        transform: "translate(" + margin.left + " " + margin.top + ")",
      }),
    );
  for (const node of scene.nodes) {
    const { x, y, w, part } = node;
    if (part === "source") {
      const mark = sourceArt(map);
      const width = Math.min(w + 18, 126);
      for (const [key, val] of Object.entries({
        x: x + (w - width) / 2,
        y: y - width / 2,
        width,
        height: width,
      }))
        mark.setAttribute(key, val);
      svg.append(mark);
      continue;
    }
    const h = part === "branch" ? 42 : part === "group" ? 28 : 22;
    tint(
      shape("rect", {
        x,
        y: y - h / 2,
        width: w,
        height: h,
        rx: h / 2,
        fill: "var(--tone)",
        opacity: part === "idea" ? 0.72 : 1,
      }),
      node,
    );
  }
  sheet.append(svg);
  return sheet;
}

function snippet(text, value) {
  const start = value ? Math.max(0, fold(text).indexOf(fold(value)) - 25) : 0;
  return (
    (start ? "\u2026" : "") +
    clip(text.slice(start).replace(/\s+/gu, " "), 95) +
    (text.length > start + 95 ? "\u2026" : "")
  );
}

// A short map needs just one request per result page. Large maps can each use
// most of a 256 KiB response. Even if every byte turns into a six-byte JSON
// escape, small batches still fit. Select by revision to keep the bound valid
// when another window replaces a map between these two queries.
async function loadMaps(sql, rows, cache, active) {
  const pending = rows.filter((row) => row.revision !== cache.get(row.id)?.revision);
  while (pending.length && active()) {
    const batch = [pending.shift()];
    let size = batch[0].bytes;
    while (pending.length && size + pending[0].bytes <= 38 * 1024) {
      size += pending[0].bytes;
      batch.push(pending.shift());
    }
    const pairs = batch.map(() => "(?,?)").join(",");
    const data = await sql.query(
      "SELECT id,revision,body FROM maps WHERE (id,revision) IN (VALUES " + pairs + ")",
      batch.flatMap((row) => [row.id, row.revision]),
    );
    if (!active()) return;
    for (const row of data) cache.set(row.id, { revision: row.revision, map: JSON.parse(row.body) });
  }
}

export async function readShelf(sql, { mode, current, search, page, cache, active, folder }) {
  const related = mode === "related" || mode === "picker";
  const size = 6,
    found = [],
    drafts = mode === "drafts";
  const needle = fold(search.trim());
  const subject = related && current.map.routes[current.route].stops[current.stop];
  const query = drafts
    ? "SELECT id,title,updated FROM drafts WHERE instr(lower(title),lower(?)) OR instr(lower(body),lower(?)) ORDER BY updated DESC,id LIMIT 48 OFFSET ?"
    : "SELECT id,title,updated,revision,tags,favorite,folder_id,trashed,length(CAST(body AS BLOB)) AS bytes,EXISTS (SELECT 1 FROM map_links " +
      "WHERE (left_id=? AND right_id=m.id) OR (left_id=m.id AND right_id=?)) AS linked FROM maps m " +
      "WHERE trashed IS " +
      (mode === "trash" ? "NOT NULL " : "NULL ") +
      "AND (?=0 OR favorite=1) AND id<>? " +
      (folder !== undefined ? "AND folder_id IS ? " : "") +
      (mode === "trash"
        ? "ORDER BY trashed DESC,id LIMIT 48 OFFSET ?"
        : "ORDER BY updated DESC,id LIMIT 48 OFFSET ?");
  const params = drafts
    ? [search, search]
    : [
        current.id || "",
        current.id || "",
        mode === "favorites" ? 1 : 0,
        related ? current.id || "" : "",
        ...(folder !== undefined ? [folder] : []),
      ];
  pages: for (let offset = 0; active(); offset += 48) {
    const rows = await sql.query(query, [...params, offset]);
    if (!drafts) {
      const batch = related || needle ? rows : rows.slice(0, size * (page + 1) + 1 - found.length);
      await loadMaps(sql, batch, cache, active);
    }
    for (const row of rows) {
      if (!active()) return;
      if (!drafts) {
        const item = cache.get(row.id);
        if (item?.revision !== row.revision) continue;
        const map = item.map;
        const hits = searchHits(map, search);
        const match = hits.next().value;
        if (!match && !fold(row.tags).includes(needle)) continue;
        if (related) {
          if (item.subject !== subject) {
            item.subject = subject;
            item.suggestion = relatedIdea(current, map);
          }
          row.suggestion = item.suggestion;
          if (mode === "related" && !row.linked && !row.suggestion) continue;
        }
        row.hit = needle ? match : row.suggestion;
        if (needle && match) row.moreHits = hits;
        row.branches = map.routes.map((branch) => branch.stops.length);
        row.source = map.byline || map.sources?.[0]?.byline || "";
        if (map.url) row.source = new URL(map.url).hostname;
      }
      found.push(row);
      if (!related && found.length > size * (page + 1)) break pages;
    }
    if (rows.length < 48) break;
  }
  if (related)
    found.sort((a, b) => b.linked - a.linked || (b.suggestion?.score || 0) - (a.suggestion?.score || 0));
  return { rows: found.slice(page * size, (page + 1) * size), more: found.length > (page + 1) * size };
}

// Build a compact index of subjects, with a concrete destination for each
// term. A graph visit only compares the focus map with its neighbors.
export function indexSubjects(map, tags = "") {
  const names = new Map(),
    terms = new Map();
  function add(value, location) {
    if (!value) return;
    const key = fold(value.trim());
    if (key && !ignored.has(key) && !names.has(key)) names.set(key, { value, ...location });
    for (const word of tokens(value))
      if (!terms.has(word)) terms.set(word, { value: word, ...location });
  }
  map.routes.forEach((branch, route) => {
    branch.stops.forEach((idea, stop) => {
      add(idea.label, { route, stop });
      for (const name of idea.tags || []) add(name, { route, stop });
      add(idea.subtopic, { route, stop });
    });
    add(branch.name, { route, stop: 0 });
  });
  add(map.title);
  for (const tag of tags.split(", ")) add(tag);
  return { names, terms };
}

export function graphNeighbors(index, focus, lens = "topics") {
  const origin = index.get(focus);
  if (!origin) return [];
  const neighbors = [];
  for (const node of index.values()) {
    if (node === origin) continue;
    if (lens === "time") {
      neighbors.push({ node, kind: "time", score: -Math.abs(origin.updated - node.updated) });
      continue;
    }
    if (lens === "project") {
      if (origin.folder != null && origin.folder === node.folder)
        neighbors.push({ node, kind: "project", hit: { value: node.project }, score: node.updated });
      continue;
    }
    if (lens === "sharedSource") {
      for (const [key, hit] of node.sources) {
        if (!origin.sources.has(key)) continue;
        neighbors.push({ node, hit, kind: "sharedSource", score: node.updated });
        break;
      }
      continue;
    }
    const linked = origin.links.has(node.id);
    const nodeLink = origin.nodes?.get(node.id);
    if (nodeLink) {
      neighbors.push({ node, hit: nodeLink, kind: "nodeLink", score: 2000 });
      continue;
    }
    if (lens === "connections" && !linked) continue;
    const shared = (field) =>
      Array.from(node[field])
        .filter(([value]) => origin[field].has(value))
        .map(([, hit]) => hit);
    const names = shared("names"),
      terms = shared("terms");
    const hit = names[0] || terms[0];
    if (!linked && !hit) continue;
    neighbors.push({
      node,
      hit,
      kind: linked ? "linked" : names.length ? "named" : "matched",
      score: (linked ? 1000 : 0) + Math.min(900, 20 * names.length) + Math.min(19, terms.length),
    });
  }
  return neighbors.sort((a, b) => b.score - a.score);
}

export async function readGraph(sql, cache, active) {
  const index = new Map();
  for (let offset = 0; active(); offset += 48) {
    const rows = await sql.query(
      "SELECT m.id,m.title,m.tags,m.revision,m.updated,m.folder_id,f.name AS project,length(CAST(m.body AS BLOB)) AS bytes FROM maps m LEFT JOIN map_folders f ON m.folder_id=f.id WHERE m.trashed IS NULL ORDER BY m.updated DESC,m.id LIMIT 48 OFFSET ?",
      [offset],
    );
    await loadMaps(sql, rows, cache, active);
    for (const row of rows) {
      if (!active()) return;
      const saved = cache.get(row.id);
      if (saved?.revision !== row.revision) continue;
      index.set(row.id, {
        id: row.id,
        title: row.title,
        links: new Set(),
        nodes: new Map(),
        updated: row.updated,
        folder: row.folder_id,
        project: row.project,
        sources: sourceIndex(saved.map),
        ...indexSubjects(saved.map, row.tags),
      });
    }
    if (rows.length < 48) break;
  }
  for (let offset = 0; active(); offset += 250) {
    const links = await sql.query(
      "SELECT left_id,right_id FROM map_links ORDER BY left_id,right_id LIMIT 250 OFFSET ?",
      [offset],
    );
    for (const { left_id, right_id } of links) {
      if (!index.has(left_id) || !index.has(right_id)) continue;
      index.get(left_id)?.links.add(right_id);
      index.get(right_id)?.links.add(left_id);
    }
    if (links.length < 250) break;
  }
  await indexLinks(sql, index, cache, active);
  return index;
}

export function createShelf({
  sql,
  getLang,
  openMap,
  openCopy,
  restoreDraft,
  discardDraft,
  getCurrent,
  notify,
  onDelete,
  templates,
  board,
  createMap,
}) {
  const dialog = $("shelf"),
    store = shelfStore(sql),
    cache = new Map();
  const t = (key) => labels[key]?.[getLang() === "zh" ? 1 : 0] || words(getLang(), key);
  const date = (value) =>
    new Intl.DateTimeFormat(getLang(), { dateStyle: "medium", timeStyle: "short" }).format(value);
  const status = element("p", "lib-status", "");
  status.setAttribute("role", "status");
  const search = document.createElement("input");
  search.id = "shelfSearch";
  search.type = "search";
  search.autocomplete = "off";
  search.maxLength = 160;
  const filter = element("div", "lib-search", "");
  filter.append(icon("search"), search);
  const records = element("div", "lib-results", "");
  records.id = "records";
  const nav = element("div", "lib-nav", "");
  let mode,
    page,
    request = 0,
    timer,
    layout = "gallery",
    saving = false,
    folder,
    folders = [],
    dragging;
  const error = (key) => {
    if (dialog.open) {
      status.classList.remove("lib-empty");
      status.textContent = t(key);
    } else notify(t(key));
  };
  function action(title, run, cls = "", symbol) {
    const btn = button(
      symbol ? "" : title,
      async (event) => {
        if (saving) return;
        try {
          await run(event.currentTarget);
        } catch (err) {
          error(err.message === "mapTooLarge" ? "tooBig" : "error");
        }
      },
      cls,
    );
    if (symbol) {
      btn.append(icon(symbol));
      if (title) btn.append(element("span", "lib-button-text", title));
    }
    return btn;
  }
  async function write(fn) {
    saving = true;
    dialog.setAttribute("aria-busy", "true");
    try {
      await fn();
    } finally {
      saving = false;
      dialog.removeAttribute("aria-busy");
    }
  }
  function header(title, symbol = "library") {
    const head = element("div", "dialoghead", ""),
      label = element("h2", "", title);
    label.id = "shelfTitle";
    const mark = element("span", "lib-mark", "");
    mark.append(icon(symbol));
    const close = action("", () => dialog.close(), "close", "close");
    close.setAttribute("aria-label", t("close"));
    head.append(mark, label, close);
    status.classList.remove("lib-empty");
    status.textContent = "";
    return head;
  }
  function iconButton(title, run, symbol, cls = "") {
    const btn = action("", run, "lib-icon-button " + cls, symbol);
    btn.title = title;
    btn.setAttribute("aria-label", title);
    return btn;
  }

  function folderEditor(item) {
    ++request;
    clearTimeout(timer);
    const title = item ? "renameFolder" : "newFolder";
    const form = element("div", "lib-details", "");
    const label = element("label", "", t("folderName"));
    const field = document.createElement("input");
    label.htmlFor = field.id = "folderName";
    field.value = item?.name || "";
    field.maxLength = 48;
    field.autocomplete = "off";
    const buttons = element("div", "lib-nav", "");
    const submit = action(
      t("save"),
      () =>
        write(async () => {
          if (!field.value.trim() || !(await store.nameFolder(field.value, item))) {
            error("folderError");
            field.select();
            return;
          }
          await list();
        }),
      "primary",
      "check",
    );
    submit.id = "saveFolder";
    buttons.append(
      action(t("cancel"), () => list(), "", "back"),
      submit,
    );
    field.onkeydown = (event) => {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        submit.click();
      }
    };
    form.append(label, field, buttons);
    dialog.replaceChildren(header(t(title), "folder"), form, status);
    if (item)
      dialog.append(
        action(
          t("deleteFolder"),
          () =>
            write(async () => {
              if (
                !(
                  await cove.ui.confirm({
                    title: t("deleteFolder"),
                    message: item.name + "\\n" + t("deleteFolderHelp"),
                  })
                ).confirmed
              )
                return;
              if (!(await store.deleteFolder(item))) return error("stale");
              folder = undefined;
              page = 0;
              await list();
            }),
          "lib-delete",
          "trash",
        ),
      );
    field.select();
  }
  function folderBar() {
    const bar = element("div", "lib-folders", "");
    bar.setAttribute("aria-label", t("folders"));
    const tray = element("div", "lib-folder-tray", "");
    const selected = folders.find((f) => f.id === folder);
    const targets = folders.length ? [{ name: t("unfiled"), id: null }, ...folders] : [];
    for (const entry of targets) {
      const btn = action(
        entry.name,
        () => {
          folder = folder === entry.id ? undefined : entry.id;
          page = 0;
          return list();
        },
        "lib-folder",
        "folder",
      );
      btn.title = entry.name + " \xb7 " + t("folderHint");
      btn.setAttribute("aria-pressed", String(folder === entry.id));
      if (entry.id !== null) btn.append(element("small", "", String(entry.total)));
      btn.ondragover = (event) => {
        if (!dragging || saving) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        btn.classList.add("lib-drop");
      };
      btn.ondragleave = (event) => {
        if (!btn.contains(event.relatedTarget)) btn.classList.remove("lib-drop");
      };
      btn.ondrop = (event) => {
        event.preventDefault();
        btn.classList.remove("lib-drop");
        const row = dragging;
        if (!row || saving || row.folder_id === entry.id) return;
        dragging = undefined;
        write(async () => {
          if (!(await store.edit(row, row.title, row.tags, entry.id))) return error("stale");
          await list();
          status.classList.remove("lib-empty");
          status.textContent = t("movedTo") + " \xb7 " + entry.name;
        }).catch(() => error("error"));
      };
      tray.append(btn);
    }
    const add = action(t("newFolder"), () => folderEditor(), "lib-folder-add", "newFolder");
    add.id = "newFolder";
    bar.append(tray, add);
    if (selected)
      bar.append(
        iconButton(t("renameFolder"), () => folderEditor(selected), "pencil", "lib-folder-rename"),
      );
    return bar;
  }

  function detail(row) {
    ++request;
    clearTimeout(timer);
    const form = element("div", "lib-details", "");
    const info = element("div", "lib-card", "");
    const current = element("div", "lib-text", "");
    const stamp = element("small", "lib-meta", date(row.updated));
    stamp.prepend(icon("clock"));
    current.append(
      element("span", "lib-kicker", t("version") + " " + row.revision),
      element("strong", "", row.title),
      stamp,
    );
    info.append(preview(cache.get(row.id).map), current);
    form.append(info);
    const field = (key, id, value, limit) => {
      const label = element("label", "", t(key)),
        input = document.createElement("input");
      label.htmlFor = input.id = id;
      input.value = value;
      input.maxLength = limit;
      input.autocomplete = "off";
      form.append(label, input);
      return input;
    };
    const title = field("renameLabel", "renameInput", row.title, 90);
    title.required = true;
    const tags = field("tags", "shelfTags", row.tags, 540);
    const hint = element("small", "lib-meta", t("tagsHint"));
    hint.id = "shelfTagsHelp";
    tags.setAttribute("aria-describedby", hint.id);
    form.append(hint);
    const destination = document.createElement("select");
    if (folders.length) {
      const label = element("label", "", t("folder"));
      label.htmlFor = destination.id = "shelfFolder";
      for (const item of [{ name: t("unfiled"), id: "" }, ...folders]) {
        const option = element("option", "", item.name);
        option.value = item.id;
        destination.append(option);
      }
      destination.value = row.folder_id ?? "";
      form.append(label, destination);
    }
    const controls = element("div", "lib-nav", "");
    const save = action(t("save"), saveDetails, "primary", "check");
    save.id = "confirmRename";
    controls.append(
      action(t("back"), () => list(), "", "back"),
      save,
    );
    form.append(controls);
    // Installed frames disallow native form submissions, including requestSubmit.
    form.onkeydown = (event) => {
      if (event.key === "Enter" && !event.isComposing && event.target.matches("input")) {
        event.preventDefault();
        save.click();
      }
    };
    async function saveDetails() {
      if (saving) return;
      const name = title.value.trim();
      if (!name) {
        title.focus();
        return;
      }
      try {
        const cleaned = cleanTags(tags.value);
        await write(async () => {
          if (!(await store.edit(row, name, cleaned, Number(destination.value) || null)))
            return error("stale");
          const current = getCurrent();
          if (current.id === row.id && current.kind === "stored" && name !== row.title)
            await openMap(row.id, current.route, current.stop);
          await list();
        });
      } catch (err) {
        error(err.message === "tags" ? "tagError" : err.message === "mapTooLarge" ? "tooBig" : "error");
      }
    }
    const history = element("div", "lib-history", "");
    const heading = element("h3", "", t("previous"));
    heading.prepend(icon("history"));
    history.append(heading, element("p", "lib-meta", t("historyHelp")));
    const remove = action(
      t("remove"),
      () =>
        write(async () => {
          const current = getCurrent();
          if (current.id === row.id && current.kind !== "stored") return error("currentPreview");
          if (
            !(await cove.ui.confirm({ title: t("remove"), message: row.title + "\n" + t("removeHelp") }))
              .confirmed
          )
            return;
          if (!(await store.trash(row))) return error("stale");
          cache.delete(row.id);
          await onDelete?.(row.id);
          if (current.id === row.id) mode = "all";
          await list();
          status.textContent = t("removed");
        }),
      "lib-delete",
      "trash",
    );
    dialog.replaceChildren(header(t("settings"), "pencil"), form, status, history, remove);
    dialog.scrollTop = 0;
    title.select();
    return sql
      .query(
        "SELECT revision,title,updated FROM map_versions WHERE map_id=? ORDER BY revision DESC LIMIT 8",
        [row.id],
      )
      .then((versions) => {
        if (!versions.length) history.append(element("p", "lib-meta", t("noVersions")));
        for (const v of versions) {
          const wrap = element("div", "lib-version", "");
          const name = element("span", "lib-text", "");
          name.append(
            element("strong", "", v.title),
            element("small", "lib-meta", t("version") + " " + v.revision + " \xb7 " + date(v.updated)),
          );
          wrap.append(
            name,
            action(
              t("copy"),
              () =>
                write(async () => {
                  const [record] = await sql.query(
                    "SELECT body FROM map_versions WHERE map_id=? AND revision=?",
                    [row.id, v.revision],
                  );
                  if (!record) return error("stale");
                  const copy = JSON.parse(record.body);
                  copy.title = clip(copy.title, 80) + " \xb7 v" + v.revision;
                  await openCopy(copy);
                  dialog.close();
                }),
              "",
              "copy",
            ),
          );
          const entry = element("div", "lib-version-entry", "");
          const compare = action(t("compare"), () => compareVersion(row, v), "lib-compare", "compare");
          entry.append(wrap, compare);
          history.append(entry);
        }
      });
  }
  function versionSide(kind, entry, version) {
    const box = element("span", "lib-side", "");
    box.append(element("small", "lib-kicker", "v" + version));
    if (!entry) {
      box.append(element("span", "lib-meta", "\u2014"));
      return box;
    }
    if (kind === "title") box.append(element("strong", "", entry));
    else if (kind === "relation") {
      box.append(
        element("strong", "", entry.from + " \u2192 " + entry.to),
        element(
          "small",
          "lib-meta",
          [t(entry.edge.type), entry.edge.label].filter(Boolean).join(" \xb7 "),
        ),
      );
    } else if (kind === "branch") {
      box.append(element("strong", "", entry.route + 1 + ". " + entry.branch.name));
      for (const note of entry.branch.notes || [])
        box.append(element("span", "", note.text || note.label || ""));
    } else {
      const { branch, idea, stop, source } = entry;
      const path = [
        branch.name,
        idea.subtopic,
        branch.stops.find((s) => s.uid === idea.parentId)?.label,
      ].filter(Boolean);
      box.append(element("small", "lib-location", path.join(" / ") + " \xb7 " + (stop + 1)));
      const name = element("strong", "", [idea.style?.icon, idea.label].filter(Boolean).join(" "));
      if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(idea.style?.color)) {
        const chip = element("span", "lib-swatch", "");
        chip.style.background = idea.style.color;
        name.prepend(chip);
      }
      box.append(name);
      if (idea.kind)
        box.append(
          element(
            "small",
            "lib-meta",
            [t(idea.kind), idea.status, idea.due].filter(Boolean).join(" \xb7 "),
          ),
        );
      if (idea.tags?.length || Number.isFinite(idea.progress) || idea.format) {
        const fields = [
          ...(idea.tags || []).map((tag) => "#" + tag),
          Number.isFinite(idea.progress) ? idea.progress + "%" : "",
          idea.format,
        ];
        box.append(element("small", "lib-meta", fields.filter(Boolean).join(" \xb7 ")));
      }
      if (isCover(idea.cover)) {
        const cover = document.createElement("img");
        cover.className = "lib-history-cover";
        cover.loading = "lazy";
        cover.src = idea.cover;
        cover.alt = idea.label;
        box.append(cover);
      }
      if (idea.note) box.append(element("span", "", idea.note));
      if (idea.quote) {
        box.append(element("q", "", idea.quote));
        const attribution = [source?.title, source?.byline, source?.url].filter(Boolean).join(" \xb7 ");
        box.append(element("small", "lib-location", attribution || t("origin")));
      }
    }
    return box;
  }

  async function compareVersion(row, version) {
    const serial = ++request;
    const [saved] = await sql.query("SELECT body FROM map_versions WHERE map_id=? AND revision=?", [
      row.id,
      version.revision,
    ]);
    if (serial !== request || !dialog.open) return;
    if (!saved) return error("stale");
    const plan = versionDiff(JSON.parse(saved.body), cache.get(row.id).map);
    const details = Array.from(dialog.children);
    const scroll = dialog.scrollTop;
    const back = action(
      t("back"),
      () => {
        dialog.replaceChildren(...details);
        dialog.scrollTop = scroll;
        status.textContent = "";
      },
      "",
      "back",
    );
    const head = element("div", "lib-comparison", "");
    head.append(
      element("strong", "", row.title),
      element("span", "lib-kicker", "v" + version.revision + " \u2192 v" + row.revision),
    );
    const list = element("div", "lib-change-list", "");
    const controls = element("div", "lib-nav", "");
    const all = element("label", "lib-check-all", t("chooseAll"));
    const check = document.createElement("input");
    check.type = "checkbox";
    all.prepend(check);
    const inputs = [];
    const restore = action(
      t("restore"),
      () =>
        write(async () => {
          try {
            const copy = restoreSelection(
              plan,
              plan.changes.filter((_, i) => inputs[i].checked),
            );
            copy.title = clip(copy.title, 80) + " \xb7 v" + version.revision;
            if (!fitsShelf(copy)) return error("restoredLarge");
            await openCopy(copy);
            dialog.close();
          } catch (err) {
            error(labels[err.message] ? err.message : "error");
          }
        }),
      "primary",
      "history",
    );
    restore.id = "restoreSelection";
    const update = () => {
      const count = inputs.filter((input) => input.checked).length;
      check.indeterminate = count > 0 && count < inputs.length;
      check.checked = count === inputs.length;
      restore.disabled = !count;
      restore.querySelector("span").textContent = t("restore") + (count ? " (" + count + ")" : "");
      status.textContent = "";
    };
    check.onchange = () => {
      for (const input of inputs) input.checked = check.checked;
      update();
    };
    for (const change of plan.changes) {
      const choice = element("label", "lib-change", "");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.onchange = update;
      inputs.push(input);
      const kind = t(change.kind + "Type");
      const state = t(change.state === "removed" ? "removedIdea" : change.state);
      const name = element("span", "lib-change-label", kind + " \xb7 " + state);
      name.dataset.state = change.state;
      name.prepend(input);
      const sides = element("span", "lib-sides", "");
      sides.append(
        versionSide(change.kind, change.old, version.revision),
        versionSide(change.kind, change.now, row.revision),
      );
      choice.append(name, sides);
      list.append(choice);
    }
    controls.append(back);
    if (inputs.length) {
      controls.append(restore);
      head.append(all);
    }
    update();
    dialog.replaceChildren(
      header(t("compareTitle"), "compare"),
      head,
      element("p", "lib-meta", t(inputs.length ? "compareHint" : "noDiff")),
      list,
      status,
      controls,
    );
    dialog.scrollTop = 0;
    (inputs[0] || back).focus({ preventScroll: true });
  }
  function hitCard(row, hit, cls) {
    const map = cache.get(row.id).map;
    const part = element("span", cls, "");
    const branch = map.routes[hit.route];
    const source = hit.sourceHit && (map.sources?.find((s) => s.id === hit.sourceHit.sourceId) || map);
    const location = source
      ? [t("unmappedHit"), source.title]
      : branch
        ? [branch.name, branch.stops[hit.stop]?.subtopic, branch.stops[hit.stop]?.label]
        : [t("sourceMatch")];
    part.append(element("small", "lib-location", location.filter(Boolean).join(" / ")));
    const value = search.value.trim();
    const text = snippet(hit.excerpt, value);
    const pos = value ? text.toLowerCase().indexOf(value.toLowerCase()) : -1;
    if (pos === -1) part.append(text);
    else
      part.append(
        text.slice(0, pos),
        element("mark", "", text.slice(pos, pos + value.length)),
        text.slice(pos + value.length),
      );
    return part;
  }
  function additionalHits(row, wrap) {
    let hit = row.moreHits.next().value;
    if (!hit) return;
    const section = element("details", "lib-extra", "");
    section.append(element("summary", "", t("moreHits")));
    const next = action(t("showNext"), more, "lib-hit-more", "next");
    function more() {
      next.remove();
      for (let i = 0; i < 5 && hit; i++) {
        const target = hit;
        const focus = action(
          "",
          () =>
            write(async () => {
              await openMap(row.id, target.route, target.stop, target.sourceHit);
              dialog.close();
            }),
          "lib-hit",
        );
        focus.append(hitCard(row, hit, "lib-hit-card"));
        section.append(focus);
        hit = row.moreHits.next().value;
      }
      if (hit) section.append(next);
    }
    section.ontoggle = () => {
      if (section.open && section.childElementCount === 1) more();
    };
    wrap.append(section);
  }
  function result(row, current) {
    const wrap = element("article", "lib-row", ""),
      draft = mode === "drafts",
      inTrash = mode === "trash";
    const title = row.title || t("draftUntitled");
    const open = action(
      "",
      () =>
        write(async () => {
          if (draft) await restoreDraft(row.id);
          else if ((await openMap(row.id, row.hit?.route, row.hit?.stop, row.hit?.sourceHit)) === false)
            return error("stale");
          dialog.close();
        }),
      "lib-open record",
    );
    if (inTrash) open.disabled = true;
    const body = element("span", "lib-text", "");
    const name = element("span", "lib-name", "");
    name.append(element("strong", "", title));
    open.append(preview(!draft && cache.get(row.id).map));
    body.append(name);
    if (!draft) {
      if (row.id === current.id) {
        name.append(element("span", "lib-current", t("current")));
        open.setAttribute("aria-current", "true");
      }
      if (row.linked) {
        const link = element("span", "lib-linked", t("linked"));
        link.prepend(icon("link"));
        name.append(link);
      }
      if (row.hit?.excerpt) body.append(hitCard(row, row.hit, "lib-snippet"));
      const count = row.branches.reduce((a, b) => a + b, 0);
      const detail = [
        row.branches.length + " " + t(row.branches.length === 1 ? "oneRoute" : "branch"),
        count + " " + t(count === 1 ? "oneIdea" : "idea"),
        row.source,
      ].filter(Boolean);
      body.append(element("span", "lib-stats", detail.join(" \xb7 ")));
      if (row.suggestion)
        body.append(element("span", "lib-match", t("matched") + " \xb7 " + row.suggestion.reason));
      if (row.tags) {
        const tags = element("span", "lib-chips", "");
        for (const tag of row.tags.split(", ")) tags.append(element("span", "", tag));
        body.append(tags);
      }
    }
    const time = element(
      "small",
      "lib-meta",
      inTrash ? t("trashedTime") + " · " + date(row.trashed) : date(row.updated),
    );
    time.prepend(icon("clock"));
    body.append(time);
    open.append(body);
    const tools = element("div", "lib-actions", "");
    if (draft) {
      tools.append(
        action(
          t("discardDraft"),
          () =>
            write(async () => {
              if (!(await cove.ui.confirm({ title: t("discardDraft"), message: title })).confirmed)
                return;
              await discardDraft(row.id);
              await refresh();
            }),
          "lib-discard",
          "trash",
        ),
      );
    } else if (inTrash) {
      tools.append(
        action(
          t("recover"),
          () =>
            write(async () => {
              if (!(await store.restore(row))) return error("stale");
              await list();
              status.classList.remove("lib-empty");
              status.textContent = t("recovered");
            }),
          "lib-restore",
          "recover",
        ),
        action(
          t("erase"),
          () =>
            write(async () => {
              if (
                !(await cove.ui.confirm({ title: t("erase"), message: title + "\n" + t("eraseHelp") }))
                  .confirmed
              )
                return;
              if (!(await store.remove(row))) return error("stale");
              cache.delete(row.id);
              await list();
            }),
          "lib-discard",
          "trash",
        ),
      );
    } else {
      const favorite = action(
        "",
        () =>
          write(async () => {
            const change = await sql.execute(
              "UPDATE maps SET favorite=? WHERE id=? AND favorite=? AND trashed IS NULL",
              [1 - row.favorite, row.id, row.favorite],
            );
            if (change.changes !== 1) return error("stale");
            await refresh();
          }),
        "lib-star",
        "favorites",
      );
      favorite.setAttribute(
        "aria-label",
        t(row.favorite ? "unfavorite" : "favorite") + " \xb7 " + title,
      );
      favorite.setAttribute("aria-pressed", String(!!row.favorite));
      favorite.title = t(row.favorite ? "unfavorite" : "favorite");
      tools.append(favorite);
      if (mode === "related" || mode === "picker") {
        if (current.id)
          tools.append(
            action(
              t(row.linked ? "unlink" : "link"),
              () =>
                write(async () => {
                  await store.link(current.id, row.id, !row.linked);
                  await refresh();
                }),
              "lib-link",
              row.linked ? "unlink" : "link",
            ),
          );
      } else {
        tools.append(action(t("details"), () => detail(row), "lib-edit", "pencil"));
      }
    }
    wrap.append(open, tools);
    if (!inTrash && row.moreHits) additionalHits(row, wrap);
    if (!draft && ["all", "favorites"].includes(mode)) {
      const filed = folders.find((f) => f.id === row.folder_id);
      if (filed) {
        const badge = element("span", "lib-filed", filed.name);
        badge.prepend(icon("folder"));
        body.append(badge);
      }
      if (folders.length) {
        wrap.draggable = true;
        wrap.title = t("folderHint");
        wrap.ondragstart = (event) => {
          if (saving) {
            event.preventDefault();
            return;
          }
          dragging = row;
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", row.title);
          wrap.classList.add("lib-dragging");
        };
        wrap.ondragend = () => {
          dragging = undefined;
          wrap.classList.remove("lib-dragging");
          dialog.querySelectorAll(".lib-drop").forEach((btn) => btn.classList.remove("lib-drop"));
        };
      }
    }
    return wrap;
  }
  async function refresh() {
    const serial = ++request;
    const active = () => serial === request && dialog.open;
    const current = getCurrent();
    status.classList.remove("lib-empty");
    status.textContent = t("working");
    nav.replaceChildren();
    records.replaceChildren();
    try {
      const data = await readShelf(sql, {
        mode,
        folder,
        current,
        search: search.value.trim(),
        page,
        cache,
        active,
      });
      if (!active()) return;
      if (!data.rows.length && page > 0) {
        page--;
        return refresh();
      }
      status.textContent = data.rows.length
        ? ""
        : t(
            search.value.trim()
              ? "noMatches"
              : mode === "trash"
                ? "noTrash"
                : mode === "favorites"
                  ? "noFavorites"
                  : mode === "drafts"
                    ? "noDrafts"
                    : folder !== undefined
                      ? "folderEmpty"
                      : mode === "related"
                        ? "unlinked"
                        : "empty",
          );
      if (!data.rows.length) {
        status.classList.add("lib-empty");
        const illustration = element("span", "lib-blank", "");
        illustration.append(
          icon(
            search.value.trim()
              ? "search"
              : mode === "all"
                ? "library"
                : mode === "picker"
                  ? "link"
                  : mode,
          ),
        );
        status.prepend(illustration);
      }
      records.replaceChildren(...data.rows.map((row) => result(row, current)));
      for (const [key, step] of [
        ["newer", -1],
        ["older", 1],
      ]) {
        if (step < 0 ? !page : !data.more) continue;
        const btn = action(
          t(key),
          async () => {
            page += step;
            await refresh();
            records.querySelector("button")?.focus();
          },
          "",
          step < 0 ? "back" : "next",
        );
        btn.id = key;
        nav.append(btn);
      }
    } catch {
      if (active()) error("error");
    }
  }
  async function list(next) {
    clearTimeout(timer);
    if (next) {
      mode = next;
      folder = undefined;
      page = 0;
      search.value = "";
    }
    if (!dialog.open) return;
    const current = getCurrent();
    const shell = element("section", "lib-home", "");
    const top = header(t("shelfTitle"));
    const exit = top.lastChild;
    top.classList.add("lib-top");
    exit.title = t("goWorkspace");
    const quick = element("div", "lib-start", "");
    function launch(key, run, cls) {
      if (!run) return;
      const btn = action(
        t(key),
        async () => {
          dialog.close();
          await run();
        },
        cls,
        key,
      );
      btn.id = "library-" + key;
      quick.append(btn);
    }
    launch("templates", templates, "lib-templates");
    launch("newMap", createMap, "primary");
    top.insertBefore(quick, exit);
    const aside = element("nav", "lib-aside", ""),
      tabs = element("div", "lib-tabs", "");
    aside.setAttribute("aria-label", t("workspace"));
    for (const key of ["all", "favorites", "drafts", "related", "trash"]) {
      const tab = action(t(key), () => list(key), "", key);
      if (key === "related" && getLang() !== "zh")
        tab.append(element("span", "lib-short-label", "Related"));
      tab.setAttribute("aria-pressed", String(mode === key || (mode === "picker" && key === "related")));
      tab.id = "library-" + key;
      tab.title = t(key);
      tab.setAttribute("aria-label", t(key));
      tabs.append(tab);
    }
    search.disabled = false;
    search.placeholder = t("search");
    search.setAttribute("aria-label", t("search"));
    const links = element("div", "lib-shortcuts", "");
    const graphButton = action(t("graph"), graph, "lib-graph-entry", "graph");
    graphButton.id = "shelfGraph";
    graphButton.title = t("graph");
    const nodeButton = action(t("nodeLinks"), nodeLinks, "lib-node-entry", "link");
    nodeButton.id = "shelfNodeLinks";
    links.append(graphButton, nodeButton);
    if (board) {
      const canvas = action(
        t("whiteboard"),
        async () => {
          dialog.close();
          await board();
        },
        "lib-board-entry",
        "whiteboard",
      );
      canvas.id = "library-whiteboard";
      links.append(canvas);
    }
    aside.append(
      element("h3", "lib-caption", t("workspace")),
      tabs,
      element("h3", "lib-caption", t("explore")),
      links,
    );
    const main = element("section", "lib-main", "");
    const lead = element("div", "lib-lead", "");
    const selected = folders.find((f) => f.id === folder);
    const caption = element(
      "h3",
      "lib-collection",
      folder !== undefined
        ? selected?.name || t("unfiled")
        : t(mode === "all" ? "recent" : mode === "picker" ? "picker" : mode),
    );
    const views = element("div", "lib-style", "");
    const choices = [];
    function setView(next) {
      layout = next;
      main.dataset.layout = next;
      for (const control of choices)
        control.setAttribute("aria-pressed", String(control.value === next));
    }
    for (const [value, key, symbol] of [
      ["gallery", "gridView", "all"],
      ["list", "listView", "listView"],
    ]) {
      const control = iconButton(t(key), () => setView(value), symbol);
      control.value = value;
      control.id = "library-" + value;
      choices.push(control);
      views.append(control);
    }
    setView(layout);
    lead.append(caption, views);
    main.append(filter, lead);
    if (mode === "trash") main.append(element("p", "lib-tip", t("trashHint")));
    shell.append(top, aside, main);
    dialog.replaceChildren(shell);
    if (mode === "all" || mode === "favorites") {
      const serial = ++request;
      search.disabled = true;
      try {
        folders = await store.folders();
      } catch {
        if (serial === request) {
          main.append(status);
          error("error");
        }
        return;
      } finally {
        if (serial === request) search.disabled = false;
      }
      if (serial !== request || !dialog.open) return;
      if (folder != null && !folders.some((f) => f.id === folder)) folder = undefined;
      caption.textContent =
        folder !== undefined
          ? folders.find((f) => f.id === folder)?.name || t("unfiled")
          : t(mode === "all" ? "recent" : mode);
      aside.append(element("h3", "lib-caption", t("folders")), folderBar());
      const chosen = dialog.querySelector('.lib-folder[aria-pressed="true"]');
      if (chosen) chosen.parentElement.scrollLeft = chosen.offsetLeft - chosen.parentElement.offsetLeft;
    }
    if (mode === "related" || mode === "picker") {
      const context = element("div", "lib-context", "");
      context.append(
        icon("related"),
        element(
          "span",
          "",
          current.map.title + " / " + current.map.routes[current.route].stops[current.stop].label,
        ),
      );
      if (current.id)
        context.append(
          action(
            t(mode === "related" ? "picker" : "back"),
            () => list(mode === "related" ? "picker" : "related"),
            "",
            mode === "related" ? "link" : "back",
          ),
        );
      else context.append(element("small", "lib-meta", t("unsaved")));
      main.append(context);
    }
    main.append(status, records, nav);
    dialog.scrollTop = 0;
    if (matchMedia("(pointer:fine)").matches) search.focus({ preventScroll: true });
    await refresh();
  }
  search.oninput = () => {
    ++request;
    page = 0;
    clearTimeout(timer);
    timer = setTimeout(refresh, 120);
  };
  search.onkeydown = (event) => {
    if (event.key !== "ArrowDown" && event.key !== "Enter") return;
    const next = records.querySelector(".lib-open:enabled");
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
  records.onkeydown = (event) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const buttons = [...records.querySelectorAll(".lib-open:enabled")];
    const i = buttons.indexOf(event.target);
    if (i < 0) return;
    event.preventDefault();
    const vertical = event.key === "ArrowDown" || event.key === "ArrowUp";
    const columns =
      vertical && layout === "gallery"
        ? getComputedStyle(records).gridTemplateColumns.split(" ").length
        : 1;
    const step = event.key === "ArrowUp" || event.key === "ArrowLeft" ? -columns : columns;
    let index = (i + step + buttons.length) % buttons.length;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = buttons.length - 1;
    buttons[index].focus();
  };
  dialog.onclose = () => {
    if (!dialog.open) {
      ++request;
      clearTimeout(timer);
      cache.clear();
    }
  };
  dialog.oncancel = (event) => {
    if (saving) event.preventDefault();
  };
  async function nodeLinks() {
    clearTimeout(timer);
    const serial = ++request;
    const active = () => serial === request && dialog.open;
    const state = getCurrent();
    const selected = state.map.routes[state.route].stops[state.stop];
    const from = { id: state.id, uid: selected.uid };
    const panel = element("section", "lib-connections", "");
    panel.append(
      action(t("shelfTitle"), () => list(), "", "back"),
      element("div", "lib-context", state.map.title + " / " + selected.label),
    );
    dialog.replaceChildren(header(t("nodeLinks"), "link"), panel, status);
    dialog.scrollTop = 0;
    if (!from.id || !from.uid || state.frozen) return error("missingCurrent");
    status.textContent = t("working");
    try {
      const [saved, maps, links] = await Promise.all([
        store.readMap(from.id),
        store.listMaps(),
        store.backlinks(from),
      ]);
      if (!active()) return;
      if (!ideaList(saved).some((i) => i.uid === from.uid)) return error("missingCurrent");
      status.textContent = "";
      const connections = element("div", "lib-endpoints", "");
      for (const edge of links) {
        const row = element("div", "lib-endpoint", "");
        const visit = action(
          edge.title,
          async () => {
            const map = await store.readMap(edge.id);
            if (!active()) return;
            const idea = ideaList(map).find((i) => i.uid === edge.uid);
            if (!idea) return error("missingIdea");
            if ((await openMap(edge.id, idea.route, idea.stop, undefined, edge.uid)) === false)
              return error("stale");
            if (active()) dialog.close();
          },
          "lib-visit",
          "link",
        );
        visit.disabled = !edge.idea;
        visit.append(
          element(
            "small",
            "lib-meta",
            edge.idea ? edge.idea.branch + " / " + edge.idea.label : t("missingIdea"),
          ),
        );
        const remove = iconButton(
          t("unlink"),
          () =>
            write(async () => {
              await store.disconnect(from, edge);
              if (active()) await nodeLinks();
            }),
          "unlink",
          "lib-unlink",
        );
        row.append(visit, remove);
        connections.append(row);
      }
      if (!links.length) connections.append(element("p", "lib-tip", t("noLinks")));
      panel.append(connections);
      const others = maps.filter((m) => m.id !== from.id);
      if (!others.length) return error("needsMap");
      const form = element("div", "lib-link-form", "");
      const field = (id, key) => {
        const input = document.createElement("select");
        const label = element("label", "", t(key));
        label.htmlFor = input.id = id;
        input.setAttribute("aria-label", t(key));
        form.append(label, input);
        return input;
      };
      const map = field("linkMap", "selectMap");
      const ideas = field("linkIdea", "selectNode");
      const submit = action(
        t("addConnection"),
        () =>
          write(async () => {
            if (!map.value || !ideas.value) return;
            const ok = await store.connect(from, { id: map.value, uid: ideas.value });
            if (!active()) return;
            if (!ok) return error("stale");
            await nodeLinks();
          }),
        "primary",
        "link",
      );
      submit.id = "saveNodeLink";
      form.append(submit);
      for (const other of others) map.add(new Option(other.title, other.id));
      let choice = 0;
      const loadIdeas = async () => {
        const version = ++choice;
        const id = map.value;
        ideas.replaceChildren();
        ideas.disabled = submit.disabled = true;
        status.textContent = t("working");
        try {
          const target = await store.readMap(id);
          if (!active() || version !== choice) return;
          if (!target) return error("stale");
          const used = new Set(links.filter((e) => e.id === id).map((e) => e.uid));
          for (const idea of ideaList(target)) {
            const option = new Option(idea.branch + " / " + idea.label, idea.uid);
            option.disabled = used.has(idea.uid);
            ideas.add(option);
          }
          const available = [...ideas.options].find((o) => !o.disabled);
          if (available) ideas.value = available.value;
          ideas.disabled = submit.disabled = !available;
          status.textContent = available ? "" : t("duplicates");
        } catch {
          if (active() && version === choice) error("error");
        }
      };
      map.onchange = loadIdeas;
      panel.append(element("p", "lib-tip", t("linkHelp")), form);
      await loadIdeas();
    } catch {
      if (active()) error("error");
    }
  }
  async function graph() {
    clearTimeout(timer);
    const serial = ++request;
    const active = () => dialog.open && serial === request;
    const headerBar = header(t("graph"), "graph");
    const controls = element("div", "lib-graph-controls", "");
    controls.append(action(t("shelfTitle"), () => list(), "", "back"));
    dialog.replaceChildren(headerBar, controls, status);
    dialog.scrollTop = 0;
    status.textContent = t("working");
    let index;
    try {
      index = await readGraph(sql, cache, active);
    } catch {
      if (active()) error("error");
      return;
    }
    if (!active()) return;
    if (!index.size) {
      status.textContent = t("empty");
      return;
    }
    status.textContent = "";
    const picker = document.createElement("select");
    picker.id = "graphFocus";
    picker.setAttribute("aria-label", t("focusMap"));
    for (const item of index.values()) {
      const option = element("option", "", item.title);
      option.value = item.id;
      picker.append(option);
    }
    controls.append(picker);
    const lenses = element("div", "lib-lenses", "");
    let lens = "topics";
    for (const key of ["topics", "connections", "sharedSource", "project", "time"]) {
      const btn = action(
        t(key),
        () => {
          lens = key;
          draw(picker.value);
          btn.focus({ preventScroll: true });
        },
        "",
        { topics: "tags", connections: "link", time: "clock" }[key] || key,
      );
      btn.id = "lens-" + key;
      btn.value = key;
      lenses.append(btn);
    }
    dialog.append(lenses);
    const display = element("div", "lib-graph-panel", "");
    dialog.append(display);
    const draw = (center, offset = 0) => {
      const neighbors = graphNeighbors(index, center, lens);
      for (const b of lenses.children) b.setAttribute("aria-pressed", String(b.value === lens));
      const rows = neighbors.slice(offset, offset + 6);
      const selected = index.get(center);
      picker.value = center;
      const field = element("div", "lib-graph", "");
      const edges = shape("svg", {
        viewBox: "0 0 100 100",
        preserveAspectRatio: "none",
        "aria-hidden": true,
      });
      field.append(edges);
      const openNode = (node, hit, cls) => {
        const btn = action(
          "",
          () =>
            write(async () => {
              if ((await openMap(node.id, hit?.route, hit?.stop, undefined, hit?.uid)) === false)
                return error("stale");
              dialog.close();
            }),
          cls,
        );
        btn.title = t("openGraph") + " \xb7 " + node.title;
        btn.append(element("strong", "", node.title));
        return btn;
      };
      const root = openNode(selected, null, "lib-hub");
      root.prepend(preview(cache.get(center).map));
      field.append(root);
      if (!rows.length) field.classList.add("lib-isolated");
      rows.forEach(({ node, hit, kind }, i) => {
        const side = i % 2;
        const count = Math.ceil((rows.length - side) / 2);
        const x = side ? 84 : 16;
        const y = ((Math.floor(i / 2) + 0.5) * 100) / count;
        edges.append(
          shape("path", {
            class: "lib-edge " + kind,
            d: "M50 50 C" + x + " 50 50 " + y + " " + x + " " + y,
            "vector-effect": "non-scaling-stroke",
          }),
        );
        const card = element("div", "lib-satellite " + kind, "");
        card.style.left = x + "%";
        card.style.top = y + "%";
        const visit = openNode(node, hit, "lib-node");
        const reason =
          kind === "time"
            ? date(node.updated)
            : kind === "linked" || (kind === "sharedSource" && hit.value === node.title)
              ? t(kind)
              : hit.value;
        visit.append(element("span", "", reason));
        visit.title += " \xb7 " + t(kind) + (hit ? " / " + hit.value : "");
        card.append(
          visit,
          iconButton(t("focusMap") + " \xb7 " + node.title, () => draw(node.id), "target", "lib-pivot"),
        );
        field.append(card);
      });
      const legend = element("div", "lib-graph-legend", "");
      for (const kind of ["linked", "named", "matched", "nodeLink", "project", "sharedSource", "time"]) {
        if (rows.some((r) => r.kind === kind)) legend.append(element("span", kind, t(kind)));
      }
      display.replaceChildren(
        field,
        legend,
        element(
          "p",
          "lib-meta",
          t(
            rows.length
              ? "graphHint"
              : { time: "noTime", sharedSource: "noSource", project: "noProject" }[lens] || "noGraph",
          ),
        ),
      );
      if (neighbors.length > 6) {
        const pages = element("div", "lib-nav", "");
        if (offset) pages.append(action(t("prevPage"), () => draw(center, offset - 6), "", "back"));
        pages.append(
          element(
            "small",
            "lib-meta",
            offset + 1 + "\u2013" + (offset + rows.length) + " / " + neighbors.length,
          ),
        );
        if (offset + 6 < neighbors.length)
          pages.append(action(t("nextPage"), () => draw(center, offset + 6), "", "next"));
        display.append(pages);
      }
      picker.focus({ preventScroll: true });
    };
    picker.onchange = () => draw(picker.value);
    const id = getCurrent().id;
    draw(index.has(id) ? id : index.keys().next().value);
  }
  function show(view) {
    cache.clear();
    if (!dialog.open) dialog.showModal();
    if (view === "graph" || view === "links") {
      mode = "all";
      folder = undefined;
      search.value = "";
      page = 0;
      return view === "graph" ? graph() : nodeLinks();
    }
    return list(view);
  }
  return {
    open: () => show("all"),
    related: () => show("related"),
    graph: () => show("graph"),
    links: () => show("links"),
    listMaps: store.listMaps,
    readMap: store.readMap,
    save: store.save,
  };
}
