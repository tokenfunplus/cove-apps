import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  cleanTags,
  fitsShelf,
  graphNeighbors,
  readGraph,
  searchHits,
  matchMap,
  readShelf,
  relatedIdea,
  shelfMigration,
  shelfMigration4,
  shelfMigration5,
  shelfStore,
} from "../package/shelf.js";
import { migration } from "../package/recovery.js";
import { sample, sourceRows, normalizeMap, linkFor, capturedSource } from "../package/maps.js";
import { prepare, fresh, replaceSource, revisionPlan } from "../package/model.js";
import { versionDiff, restoreSelection } from "../package/shelf-history.js";

function setup(t, before) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec("PRAGMA foreign_keys=ON");
  db.exec(
    "CREATE TABLE maps (id TEXT PRIMARY KEY,title TEXT NOT NULL, body TEXT NOT NULL,updated INTEGER NOT NULL,revision INTEGER NOT NULL)",
  );
  db.exec("CREATE TABLE prefs (key TEXT PRIMARY KEY,value TEXT NOT NULL)");
  for (const step of migration) db.exec(step.sql);
  before?.(db);
  for (const step of shelfMigration) db.exec(step.sql);
  for (const step of shelfMigration4) db.exec(step.sql);
  for (const step of shelfMigration5) db.exec(step.sql);
  const sql = {
    async execute(statement, params = []) {
      return db.prepare(statement).run(...params);
    },
    async query(statement, params = []) {
      const rows = db.prepare(statement).all(...params);
      const encoded = JSON.stringify(rows).replace(/[<>&\u2028\u2029]/gu, "xxxxxx");
      assert.ok(
        Buffer.byteLength(encoded) < 256 * 1024,
        "Host SQL response must fit in a single request",
      );
      assert.ok(rows.length <= 500);
      return rows;
    },
    async transaction(entries) {
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const { sql, params = [] } of entries) db.prepare(sql).run(...params);
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
      return { ok: true };
    },
  };
  const page = (options) =>
    readShelf(sql, {
      mode: "all",
      page: 0,
      search: "",
      cache: new Map(),
      active: () => true,
      current: { id: "a", map: sample("en"), route: 0, stop: 0 },
      ...options,
    });
  return { db, sql, page, ...shelfStore(sql) };
}

test("1.9.0 migration preserves maps and drafts, archives the exact original, rejects stale overwrites", async (t) => {
  const old = sample("en");
  const { db, save, edit, page } = setup(t, (db) => {
    db.prepare("INSERT INTO maps VALUES(?,?,?,?,?)").run("a", old.title, JSON.stringify(old), 10, 4);
    db.prepare("INSERT INTO drafts VALUES(?,?,?,?)").run("draft", "Review", '{"text":"mango"}', 9);
  });
  const [row] = (await page()).rows;
  assert.equal(row.revision, 4);
  assert.equal(row.tags, "");
  assert.equal((await page({ mode: "drafts", search: "MANGO" })).rows[0].id, "draft");
  assert.equal(await edit(row, "Renamed", "Paper, Wind"), true);
  assert.equal(await edit(row, "Wrong", "Stale"), false);
  assert.equal(await save("a", { ...old, title: "Wrong" }, 4), false);
  assert.equal(await save("a", old, 0), false);
  assert.equal(await save("gone", old, 4), false);
  const versions = db.prepare("SELECT * FROM map_versions").all();
  assert.equal(versions.length, 1);
  assert.equal(versions[0].revision, 4);
  assert.deepEqual(JSON.parse(versions[0].body), old);
  const [renamed] = (await page({ search: "paper" })).rows;
  assert.equal(renamed.title, "Renamed");
  assert.equal(await save("a", old, 5), true);
  assert.equal((await page()).rows[0].tags, "Paper, Wind");
});

test("local tags normalize duplicates, preserve Unicode, and update independently of map history", async (t) => {
  const { db, save, edit, page } = setup(t);
  await save("a", sample("en"), 0);
  const [row] = (await page()).rows;
  const tags = cleanTags(" #Plan,  plan\uFF0C \u4E66\u5C55, #Notes, , ");
  assert.equal(tags, "Plan, \u4E66\u5C55, Notes");
  assert.throws(() => cleanTags("x".repeat(33)), /tags/);
  assert.throws(() => cleanTags("a,b,c,d,e,f,g,h,i"), /tags/);
  assert.equal(await edit(row, row.title, tags), true);
  assert.equal(await edit(row, row.title, "Wrong"), false);
  assert.equal(await edit(row, "Wrong", "Wrong"), false);
  assert.equal((await page({ search: "\u4E66\u5C55" })).rows[0].tags, tags);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM map_versions").get().n, 0);
});

test("map history stays bounded per map and across the instance, with atomic rollback", async (t) => {
  const { db, save } = setup(t);
  const map = sample("en");
  for (const id of ["a", "b", "c", "d", "e", "f", "g"]) {
    for (let rev = 0; rev < 12; rev++)
      assert.equal(await save(id, { ...map, title: id + rev }, rev), true);
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM map_versions").get().n, 48);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM map_versions WHERE map_id='g'").get().n, 8);
  const next = { ...map, title: null };
  await assert.rejects(() => save("g", next, 12));
  assert.equal(db.prepare("SELECT revision FROM maps WHERE id='g'").get().revision, 12);
  assert.equal(db.prepare("SELECT MAX(revision) AS n FROM map_versions WHERE map_id='g'").get().n, 11);
});

test("full text matches point to the right idea and include untouched source text without matching JSON keys", async (t) => {
  const original = sample("en");
  const quote = original.routes[2].stops[1].quote;
  assert.deepEqual(matchMap(original, "squirrel"), { route: 2, stop: 1, excerpt: quote });
  assert.equal(matchMap(original, "routes"), null);
  assert.equal(matchMap(original, "quote"), null);
  assert.deepEqual(matchMap({ ...original, sources: [{ text: "Unmapped only." }] }, "unmapped"), {
    excerpt: "Unmapped only.",
  });
  const { save, page } = setup(t);
  const big = { ...original, text: "\u6d4b".repeat(58000) };
  assert.equal(fitsShelf(big), true);
  assert.equal(fitsShelf({ ...original, text: "<".repeat(45000) }), false);
  await assert.rejects(() => save("x", { ...original, text: "<".repeat(45000) }, 0), /mapTooLarge/);
  for (let i = 0; i < 9; i++) await save("m" + i, big, 0);
  const first = await page({ search: "SQUIRREL" });
  assert.equal(first.rows.length, 6);
  assert.equal(first.more, true);
  const last = await page({ search: "SQUIRREL", page: 1 });
  assert.equal(last.rows.length, 3);
  assert.equal(last.more, false);
  assert.equal(last.rows[2].hit.route, 2);
});

test("small maps share bounded read batches and a changed revision invalidates the cached body", async (t) => {
  const { sql, save, page } = setup(t),
    cache = new Map();
  const original = sample("en");
  for (let i = 0; i < 9; i++) await save("m" + i, original, 0);
  const query = sql.query;
  let reads = 0;
  sql.query = (...args) => {
    reads++;
    return query(...args);
  };
  assert.equal((await page({ cache })).rows.length, 6);
  assert.equal(reads, 2);
  assert.equal((await page({ cache, search: "Squirrel" })).rows.length, 6);
  assert.equal(reads, 4);
  assert.equal((await page({ cache, search: "Wilderness" })).rows.length, 0);
  assert.equal(reads, 5);
  await save("m0", { ...original, title: "Wilderness" }, 1);
  assert.equal((await page({ cache, search: "Wilderness" })).rows[0].id, "m0");
  assert.equal(reads, 7);
});

test("related ideas identify a matching branch and manual map links work in both directions", async (t) => {
  const { db, save, link, page, remove, trash } = setup(t);
  const original = sample("en"),
    other = sample("zh");
  const current = { id: "a", map: original, route: 1, stop: 1 };
  assert.equal(relatedIdea(current, original).stop, 1);
  assert.equal(relatedIdea(current, other), null);
  await save("a", original, 0);
  await save("b", other, 0);
  await save("b", other, 1);
  await save("c", original, 0);
  db.prepare("UPDATE maps SET favorite=1 WHERE id='c'").run();
  assert.deepEqual(
    (await page({ mode: "favorites" })).rows.map((r) => r.id),
    ["c"],
  );
  assert.deepEqual(
    (await page({ mode: "related" })).rows.map((r) => r.id),
    ["c"],
  );
  await link("b", "a", true);
  await link("a", "b", true);
  assert.deepEqual(
    (await page({ mode: "related" })).rows.map((r) => r.id),
    ["b", "c"],
  );
  assert.equal(
    (await page({ mode: "related", current: { ...current, id: "b", map: other } })).rows[0].id,
    "a",
  );
  await link("a", "b", false);
  assert.deepEqual(
    (await page({ mode: "related" })).rows.map((r) => r.id),
    ["c"],
  );
  assert.equal((await page({ mode: "picker" })).rows.length, 2);
  await link("a", "b", true);
  db.exec("INSERT INTO prefs VALUES('last','b'), ('view:b','{}'), ('view:c','{}')");
  assert.equal(await remove({ id: "b", revision: 1 }), false);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM prefs").get().n, 3);
  assert.equal(await remove({ id: "b", revision: 2 }), false);
  assert.equal(await trash({ id: "b", revision: 2 }), true);
  const [trashed] = (await page({ mode: "trash" })).rows;
  assert.equal(trashed.id, "b");
  assert.equal(await remove(trashed), true);
  assert.deepEqual(
    db
      .prepare("SELECT key FROM prefs")
      .all()
      .map((r) => r.key),
    ["view:c"],
  );
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM map_links").get().n, 0);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM map_versions").get().n, 0);
});

test("folders organize maps independently of content history, guard concurrent moves and preserve deleted folder contents", async (t) => {
  const { db, save, edit, page, folders, nameFolder, deleteFolder } = setup(t);
  await save("a", sample("en"), 0);
  await save("b", sample("zh"), 0);
  assert.equal(await nameFolder("Travel"), true);
  assert.equal(await nameFolder(" travel "), false);
  assert.equal(await nameFolder("\u5b66\u4e60"), true);
  await assert.rejects(() => nameFolder(" "), /folderName/);
  await assert.rejects(() => nameFolder("a".repeat(49)), /folderName/);
  const [travel, study] = await folders();
  const map = (await page()).rows.find((r) => r.id === "a");
  assert.equal(await edit(map, map.title, map.tags, travel.id), true);
  assert.equal(await edit(map, "Stale", map.tags, study.id), false);
  assert.equal(await edit(map, map.title, map.tags, study.id), false);
  assert.deepEqual(
    (await page({ folder: null })).rows.map((m) => m.id),
    ["b"],
  );
  const [filed] = (await page({ folder: travel.id })).rows;
  assert.equal(filed.id, "a");
  assert.equal(filed.revision, 1);
  assert.equal((await folders())[0].total, 1);
  assert.equal(await edit(filed, "Title", "History", study.id), true);
  assert.equal((await page({ folder: study.id })).rows[0].title, "Title");
  assert.equal(await nameFolder("Reading", study), true);
  assert.equal(await deleteFolder(study), false);
  assert.equal(await deleteFolder((await folders())[0]), true);
  assert.equal((await page({ folder: null })).rows.length, 2);
  assert.equal(db.prepare("SELECT count(*) n FROM map_versions").get().n, 1);
});

test("library search locates mapped ideas, notes and each exact unused occurrence across sources", async (t) => {
  const a = capturedSource("s1", "Paper", ["Review wind.", "Review wind."]);
  const b = capturedSource("s2", "Film", ["Review wind."]);
  const idea = { label: "Wind", ...linkFor(sourceRows(a)[0]) };
  const task = { ...fresh("Watch", "task"), note: "Follow up", due: "2026-12-31" };
  const map = prepare({
    title: "Sources",
    sources: [a, b],
    routes: [{ name: "Tasks", stops: [idea, task] }],
  });
  const hits = [...searchHits(map, "review")];
  assert.deepEqual(hits, [
    { route: 0, stop: 0, excerpt: idea.quote },
    { excerpt: "Review wind.", sourceHit: { sourceId: "s1", excerptId: sourceRows(a)[1].id } },
    { excerpt: "Review wind.", sourceHit: { sourceId: "s2", excerptId: sourceRows(b)[0].id } },
  ]);
  assert.equal(matchMap(map, "UP").stop, 1);
  assert.equal(matchMap(map, "2026-12").stop, 1);
  const { save, page } = setup(t);
  await save("map", map, 0);
  const [row] = (await page({ search: "review" })).rows;
  assert.deepEqual(row.hit, hits[0]);
  assert.deepEqual([...row.moreHits], hits.slice(1));
  const legacy = sample("en");
  legacy.text += "\n\nOne unseen paragraph.";
  const unused = normalizeMap(legacy).sources[0];
  assert.deepEqual(matchMap(legacy, "unseen").sourceHit, {
    sourceId: "s1",
    excerptId: sourceRows(unused).at(-1).id,
  });
});

test("graph neighborhoods distinguish explicit links, identical names and terms with navigable matches", async (t) => {
  const { save, link, sql } = setup(t);
  const origin = sample("en");
  const make = (label) => ({
    title: label + " map",
    sources: [],
    routes: [{ name: label, stops: [fresh(label)] }],
  });
  await save("a", origin, 0);
  await save("b", make("Winged seeds"), 0);
  await save("c", make("The wind station"), 0);
  await save("d", make("Museum"), 0);
  await save("e", make("Notebook"), 0);
  await link("a", "d", true);
  const index = await readGraph(sql, new Map(), () => true);
  const near = graphNeighbors(index, "a");
  assert.deepEqual(
    near.map(({ node, kind }) => [node.id, kind]),
    [
      ["d", "linked"],
      ["b", "named"],
      ["c", "matched"],
    ],
  );
  assert.equal(near[1].hit.route, 0);
  assert.equal(near[2].hit.value, "wind");
  assert.equal(graphNeighbors(index, "d")[0].node.id, "a");
});

test("version history distinguishes insertions from real moves and restores only checked ideas", () => {
  const older = prepare(sample("en"));
  const current = structuredClone(older);
  current.title = "New title";
  const [first, second] = current.routes;
  first.stops.unshift(fresh("Brand new"));
  first.stops[1].label = "Keep this label";
  const [moved] = first.stops.splice(2, 1);
  moved.label = "Changed and moved";
  second.stops.push(moved);
  current.relations.push({ from: moved.uid, to: first.stops[1].uid, type: "cause" });
  const plan = versionDiff(older, current);
  assert.deepEqual(
    plan.changes.map((c) => [c.kind, c.state]),
    [
      ["title", "edited"],
      ["idea", "edited"],
      ["idea", "editedMoved"],
      ["idea", "added"],
      ["relation", "added"],
    ],
  );
  const next = restoreSelection(plan, [plan.changes[2]]);
  assert.equal(next.title, "New title");
  assert.deepEqual(
    next.routes[0].stops.map((s) => s.label),
    ["Brand new", "Keep this label", older.routes[0].stops[1].label],
  );
  assert.equal(next.routes[1].stops.length, 2);
  assert.deepEqual(next.relations, current.relations);
  assert.equal(current.routes[1].stops.length, 3);
  assert.deepEqual(restoreSelection(plan, plan.changes).routes, older.routes);
});

test("selective history restore preserves historical attribution when source IDs are reused", () => {
  const source = capturedSource(
    "s1",
    "Original",
    ["First statement.", "Second statement."],
    "https://example.org/one",
    "Author",
  );
  const older = prepare({
    title: "Review",
    sources: [source],
    routes: [
      {
        name: "Review",
        stops: sourceRows(source).map((row) => ({ label: row.quote, ...linkFor(row) })),
      },
    ],
  });
  const edition = capturedSource(
    "s1",
    "Revision",
    ["Later statement.", "Second statement."],
    "https://example.org/two",
    "Editor",
  );
  const latest = replaceSource(older, source, edition, revisionPlan(source, edition));
  const plan = versionDiff(older, latest);
  const next = restoreSelection(plan, [plan.changes[0]]);
  const [first, second] = next.routes[0].stops;
  assert.equal(first.quote, "First statement.");
  assert.equal(second.sourceId, "s1");
  assert.notEqual(first.sourceId, second.sourceId);
  assert.equal(next.sources.length, 2);
  assert.equal(next.sources[1].url, source.url);
  assert.equal(next.sources[1].byline, source.byline);
  assert.equal(sourceRows(next.sources[1])[0].id, first.excerptId);
  assert.equal(next.sources[0].text, edition.text);
  assert.equal(latest.sources.length, 1);
});

test("legacy diff tracks renamed branches without reporting new identities as changes", () => {
  const a = sample("en");
  const b = prepare(a);
  b.routes[0].name = "Air";
  const plan = versionDiff(a, b);
  assert.deepEqual(
    plan.changes.map((c) => c.kind),
    ["branch"],
  );
  assert.equal(restoreSelection(plan, plan.changes).routes[0].name, a.routes[0].name);
  b.routes[2].stops.reverse();
  b.routes.reverse();
  const reordered = versionDiff(a, b);
  const original = restoreSelection(reordered, reordered.changes);
  assert.deepEqual(
    original.routes.map((r) => [r.name, r.stops.map((s) => s.label)]),
    a.routes.map((r) => [r.name, r.stops.map((s) => s.label)]),
  );
});

test("selective restores leave adjacent new ideas in place and reverse several simultaneous branch moves", () => {
  const a = prepare(sample("en"));
  a.routes.push({ name: "Extra", uid: "extra", stops: [fresh("Extra idea")] });
  a.routes.push({ name: "End", uid: "end", stops: [fresh("End idea")] });
  const b = structuredClone(a);
  b.routes = [0, 4, 1, 3, 2].map((i) => b.routes[i]);
  b.routes[0].stops[0].label = "Updated";
  b.routes[0].stops.splice(1, 0, fresh("Keep here"));
  const plan = versionDiff(a, b);
  const edited = plan.changes.filter((c) => c.kind === "idea" && c.state === "edited");
  const copy = restoreSelection(plan, edited);
  assert.equal(copy.routes[0].stops[1].label, "Keep here");
  assert.deepEqual(restoreSelection(plan, plan.changes).routes, a.routes);
});

test("restores require complete parent and edge destinations and never orphan a restored child", () => {
  const a = prepare(sample("en"));
  const [parent, child] = a.routes[0].stops;
  child.parentId = parent.uid;
  a.relations = [{ from: parent.uid, to: a.routes[1].stops[0].uid, type: "relates" }];
  const b = structuredClone(a);
  b.routes.shift();
  b.relations = [];
  const plan = versionDiff(a, b);
  assert.throws(
    () =>
      restoreSelection(
        plan,
        plan.changes.filter((c) => c.kind === "relation"),
      ),
    /needEndpoint/,
  );
  assert.throws(
    () =>
      restoreSelection(
        plan,
        plan.changes.filter((c) => c.old?.idea?.uid === child.uid),
      ),
    /needEndpoint/,
  );
  const copy = restoreSelection(plan, plan.changes);
  assert.deepEqual(copy.routes, a.routes);
  assert.deepEqual(copy.relations, a.relations);
});

test("idea links follow stable identities in both directions, including after reordering", async (t) => {
  const { save, connect, disconnect, backlinks, readMap } = setup(t);
  const left = prepare(sample("en")),
    right = prepare(sample("zh"));
  await save("a", left, 0);
  await save("b", right, 0);
  const a = { id: "a", uid: left.routes[0].stops[0].uid };
  const b = { id: "b", uid: right.routes[0].stops[0].uid };
  await assert.rejects(() => connect(a, a), /endpoint/);
  assert.equal(await connect(a, { ...b, uid: "missing" }), false);
  assert.equal(await connect(b, a), true);
  assert.equal(await connect(a, b), false);
  assert.equal((await backlinks(b))[0].idea.label, left.routes[0].stops[0].label);
  const moved = await readMap("b");
  const idea = moved.routes[0].stops.shift();
  idea.label = "Updated idea";
  moved.routes[1].stops.unshift(idea);
  assert.equal(await save("b", moved, 1), true);
  const [link] = await backlinks(a);
  assert.equal(link.idea.label, "Updated idea");
  assert.equal(link.idea.route, 1);
  moved.routes[1].stops.shift();
  assert.equal(await save("b", moved, 2), true);
  assert.equal((await backlinks(a))[0].idea, undefined);
  assert.equal(await disconnect(b, a), true);
  assert.deepEqual(await backlinks(a), []);
});

test("trash hides all library endpoints and rejects stale saves, then restores links and folder membership", async (t) => {
  const {
    db,
    save,
    edit,
    connect,
    backlinks,
    readMap,
    listMaps,
    page,
    folders,
    nameFolder,
    trash,
    restore,
    remove,
    sql,
  } = setup(t);
  const article = prepare(sample("en")),
    a = { id: "a", uid: article.routes[0].stops[0].uid },
    b = { id: "b", uid: a.uid };
  await save("a", article, 0);
  await save("b", article, 0);
  await nameFolder("Botany");
  const [folder] = await folders();
  const row = (await page()).rows.find((r) => r.id === "b");
  assert.equal(await edit(row, row.title, "Seeds", folder.id), true);
  db.exec("UPDATE maps SET favorite=1 WHERE id='b'");
  assert.equal(await connect(a, b), true);
  assert.equal(await trash(row), true);
  assert.equal(await save("b", article, 1), false);
  assert.equal(await readMap("b"), null);
  assert.deepEqual(
    (await listMaps()).map((m) => m.id),
    ["a"],
  );
  assert.equal((await folders())[0].total, 0);
  assert.equal((await page({ mode: "favorites" })).rows.length, 0);
  assert.equal((await readGraph(sql, new Map(), () => true)).size, 1);
  assert.deepEqual(await backlinks(a), []);
  const [trashed] = (await page({ mode: "trash", search: "Seeds" })).rows;
  assert.equal(trashed.id, "b");
  assert.equal(await restore(trashed), true);
  assert.equal(await remove(trashed), false);
  assert.equal((await folders())[0].total, 1);
  assert.equal((await page({ mode: "favorites" })).rows[0].id, "b");
  assert.equal((await backlinks(a))[0].id, "b");
  assert.equal(await trash(row), true);
  const [again] = (await page({ mode: "trash" })).rows;
  assert.equal(await remove(again), true);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM node_links").get().n, 0);
});

test("knowledge graph separates source, direct link, folder and time lenses", async (t) => {
  const { db, save, connect, nameFolder, sql } = setup(t);
  const base = prepare(sample("en"));
  await save("a", base, 0);
  await save("b", { ...base, title: "Shared original" }, 0);
  await save("c", prepare(sample("zh")), 0);
  const uid = base.routes[0].stops[0].uid;
  await connect({ id: "a", uid }, { id: "b", uid });
  await nameFolder("Project");
  db.exec("UPDATE maps SET folder_id=(SELECT id FROM map_folders) WHERE id IN ('a','c')");
  db.exec("UPDATE maps SET updated=CASE id WHEN 'a' THEN 8 WHEN 'b' THEN 30 ELSE 7 END");
  const index = await readGraph(sql, new Map(), () => true);
  assert.deepEqual(
    graphNeighbors(index, "a", "sharedSource").map((r) => r.node.id),
    ["b"],
  );
  assert.deepEqual(
    graphNeighbors(index, "a", "time").map((r) => r.node.id),
    ["c", "b"],
  );
  assert.deepEqual(
    graphNeighbors(index, "a", "project").map((r) => r.node.id),
    ["c"],
  );
  assert.deepEqual(graphNeighbors(index, "b", "project"), []);
  assert.deepEqual(
    graphNeighbors(index, "a", "connections").map((r) => [r.node.id, r.hit.uid]),
    [["b", uid]],
  );
});

test("edited edge labels and rich idea fields restore independently without duplicating the connection", () => {
  const prior = prepare(sample("en"));
  const [left, right] = prior.routes[0].stops;
  prior.relations = [{ from: left.uid, to: right.uid, type: "cause", label: "Produces" }];
  const current = structuredClone(prior);
  current.relations[0].label = "Changes";
  assert.deepEqual(matchMap(current, "Changes"), { route: 0, stop: 0, excerpt: "Changes" });
  current.routes[0].stops[1].tags = ["Forest"];
  current.routes[0].stops[1].progress = 75;
  const plan = versionDiff(prior, current);
  assert.deepEqual(
    plan.changes.map((c) => [c.kind, c.state]),
    [
      ["idea", "edited"],
      ["relation", "edited"],
    ],
  );
  const edgeOnly = restoreSelection(plan, [plan.changes[1]]);
  assert.deepEqual(edgeOnly.relations, prior.relations);
  assert.equal(edgeOnly.routes[0].stops[1].progress, 75);
  assert.equal(restoreSelection(plan, plan.changes).routes[0].stops[1].progress, undefined);
});

test("whiteboard map enumeration pages metadata without loading images or source bodies", async (t) => {
  const { sql, save, listMaps, readMap } = setup(t);
  const article = prepare(sample("en"));
  article.routes[0].stops[0].cover = "data:image/webp;base64," + "A".repeat(120000);
  await save("image", article, 0);
  for (let i = 0; i < 105; i++) await save("plain" + i, prepare(sample("en")), 0);
  const query = sql.query;
  let requests = 0;
  sql.query = (statement, params) => {
    assert.doesNotMatch(statement, /body|cover/i);
    requests++;
    return query(statement, params);
  };
  const list = await listMaps();
  assert.equal(list.length, 106);
  assert.equal(requests, 2);
  assert.deepEqual(Object.keys(list.find((row) => row.id === "image")).sort(), [
    "id",
    "revision",
    "title",
    "updated",
  ]);
  sql.query = query;
  assert.equal((await readMap("image")).routes[0].stops[0].cover, article.routes[0].stops[0].cover);
});
