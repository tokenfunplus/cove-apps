import assert from "node:assert/strict";
import test from "node:test";
import { fitScale, layoutMap } from "../package/network.js";

import { center, place, descendants, magnet } from "../package/free-layout.js";
import { moveNode } from "../package/sources.js";
const map = {
  title: "Twelve teams",
  routes: Array.from({ length: 12 }, (_, i) => ({
    name: "Team " + i,
    stops: Array.from({ length: 8 }, (_, j) => ({
      label: j ? "A short idea" : "Long entry ".repeat(9),
      subtopic: j > 3 ? "Group " + (j % 2) : "",
    })),
  })),
};

function layout(layout, overrides = {}) {
  return layoutMap(map, {
    layout,
    collapsed: new Set(),
    focused: false,
    route: 3,
    overview: false,
    width: 296,
    measure: (s) => s.length * 8,
    ...overrides,
  });
}

for (const mode of ["tree", "split", "outline"]) {
  test(mode + " fits all nodes without overlap at narrow and wide sizes", () => {
    const scene = layout(mode);
    assert.equal(scene.nodes.filter((n) => n.part === "idea").length, 96);
    assert.equal(scene.nodes.filter((n) => n.part === "group").length, 24);
    for (const [width, height] of [
      [296, 240],
      [960, 500],
      [1620, 710],
    ]) {
      const z = fitScale(scene, width, height);
      assert.ok(z > 0 && z * scene.w <= width && z * scene.h <= height);
    }
    for (const [i, a] of scene.nodes.entries()) {
      assert.ok(a.x >= 0 && a.x + a.w <= scene.w && a.y >= 18 && a.y <= scene.h - 18);
      for (const b of scene.nodes.slice(i + 1)) {
        assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || Math.abs(a.y - b.y) >= 38);
      }
    }
  });
}

test("visibility changes preserve source indices and leave input intact", () => {
  const original = structuredClone(map);
  const collapsed = layout("split", { collapsed: new Set([3, 8]) });
  assert.equal(collapsed.nodes.filter((n) => n.part === "idea").length, 80);
  const focused = layout("tree", { focused: true });
  assert.equal(focused.nodes.filter((n) => n.i === 3 && n.part === "idea").length, 8);
  const all = layout("tree", { overview: true });
  assert.deepEqual(
    all.nodes.filter((n) => n.i >= 0).map((n) => n.i),
    map.routes.map((_, i) => i),
  );
  assert.deepEqual(map, original);
});

const nested = {
  title: "Review the project",
  routes: [
    {
      name: "Build",
      stops: [
        { uid: "sub", parentId: "parent", label: "Child", kind: "note" },
        { uid: "parent", label: "Scope", subtopic: "Plan" },
        { uid: "detail", label: "Constraint", parentId: "sub", kind: "ai" },
        { uid: "next", label: "Follow up", parentId: "parent", kind: "task", status: "done" },
        { uid: "orphan", label: "Local idea", parentId: "missing" },
      ],
    },
    { name: "Review", stops: [{ uid: "end", label: "Sign off" }] },
  ],
  relations: [
    { from: "next", to: "end", type: "depends" },
    { from: "detail", to: "sub", type: "opposes" },
    { from: "sub", to: "next", type: "cause" },
    { from: "orphan", to: "parent", type: "relates" },
    { from: "orphan", to: "missing", type: "relates" },
    { from: "end", to: "end", type: "cause" },
  ],
};

const arrange = (layout, map = nested, collapsed = []) =>
  layoutMap(map, {
    layout,
    collapsed: new Set(collapsed),
    width: 300,
    measure: (s) => s.length * 8,
  });

for (const mode of ["tree", "split", "outline"]) {
  test(mode + " renders nested ideas and keeps all visible relationships in bounds", () => {
    const original = structuredClone(nested);
    const scene = arrange(mode);
    const ideas = scene.nodes.filter((n) => n.uid);
    assert.equal(ideas.length, 6);
    const [parent, sub, detail, next, orphan] = ["parent", "sub", "detail", "next", "orphan"].map(
      (uid) => ideas.find((n) => n.uid === uid),
    );
    assert.deepEqual([parent.j, sub.j, detail.j, next.j, orphan.j], [1, 0, 2, 3, 4]);
    assert.deepEqual([parent.depth, sub.depth, detail.depth, next.depth, orphan.depth], [0, 1, 2, 1, 0]);
    assert.ok(sub.y < next.y && next.y < orphan.y);
    if (mode === "outline") assert.ok(parent.y < sub.y && sub.y < detail.y);
    else {
      assert.equal(sub.y, detail.y);
      assert.equal(parent.y, (sub.y + next.y) / 2);
      assert.ok(
        parent.left ? detail.x < sub.x && sub.x < parent.x : parent.x < sub.x && sub.x < detail.x,
      );
    }
    assert.deepEqual(scene.legend, ["depends", "opposes", "cause", "relates"]);
    for (const edge of scene.edges) {
      assert.ok(edge.d.startsWith("M") && edge.arrow.startsWith("M"));
      for (const [, x, y] of edge.d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
        assert.ok(+x + scene.margin.left >= 0 && +x + scene.margin.left <= scene.w);
        assert.ok(+y + scene.margin.top >= 0 && +y + scene.margin.top <= scene.h);
      }
    }
    assert.equal(arrange(mode, nested, [1]).edges.length, 3);
    assert.equal(arrange(mode, nested, [0]).edges.length, 0);
    assert.deepEqual(nested, original);
  });
}

test("a cyclic import cannot duplicate or hide a node", () => {
  const map = structuredClone(nested);
  map.routes[0].stops[1].parentId = "detail";
  const scene = arrange("tree", map);
  const ids = scene.nodes.filter((n) => n.uid).map((n) => n.uid);
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids).size, 6);
});

test("source artwork prioritizes the title over branch hints", async () => {
  const { subjectOf } = await import("../package/art.js");
  assert.equal(subjectOf(nested), "project");
  assert.equal(subjectOf({ title: "\u6d77\u5c9b\u884c\u7a0b" }), "travel");
  assert.equal(subjectOf({ title: "Weekend book fair", routes: [{ name: "Project" }] }), "reading");
  assert.equal(subjectOf({ title: "Agenda" }), "meeting");
  assert.equal(subjectOf({ title: "Notes", routes: [{ name: "Research" }] }), "research");
  assert.equal(subjectOf({ title: "New map" }), "ideas");
});

const find = (scene, uid) => scene.nodes.find((n) => n.uid === uid);

test("free placement follows subtrees, keeps pinned children and restores negative positions", () => {
  const base = structuredClone(nested);
  base.routes[0].stops[2].pinned = true;
  const scene = arrange("free", base);
  const family = descendants(scene, find(scene, "sub"));
  assert.deepEqual(
    [...family].map((n) => n.uid),
    ["sub", "detail"],
  );
  const moved = place(base, scene, family, -1400, -800);
  assert.equal(base.routes[0].stops[0].position, undefined);
  const next = arrange("free", moved);
  for (const uid of ["sub", "detail", "next", "parent", "end"]) {
    const before = center(scene, find(scene, uid));
    const expected = uid === "sub" ? { x: before.x - 1400, y: before.y - 800 } : before;
    assert.deepEqual(center(next, find(next, uid)), expected);
  }
  assert.ok(next.paths.every((p) => !p.d.includes("NaN")));
  assert.deepEqual(arrange("tree", moved).nodes, arrange("tree", base).nodes);
});

test("moving a folded branch carries its stored child offsets", () => {
  const scene = arrange("free");
  const base = place(nested, scene, new Set(), 0, 0);
  const folded = arrange("free", base, [0]);
  const branch = folded.nodes.find((n) => n.part === "branch" && n.i === 0);
  const next = arrange("free", place(base, folded, new Set([branch]), 42, -51));
  for (const uid of ["parent", "sub", "detail", "orphan"]) {
    const p = center(scene, find(scene, uid));
    assert.deepEqual(center(next, find(next, uid)), { x: p.x + 42, y: p.y - 51 });
  }
});

test("alignment guides respect moving descendants", () => {
  const scene = arrange("free");
  const n = find(scene, "sub");
  const other = find(scene, "end");
  const dx = other.x + other.w / 2 - n.x - n.w / 2,
    dy = other.y - n.y;
  const snap = magnet(scene, n, descendants(scene, n), { x: dx + 1, y: dy - 1 }, 4);
  assert.equal(snap.dx, dx);
  assert.equal(snap.dy, dy);
  assert.equal(snap.sy, other.y);
  assert.equal(snap.sx, other.x + other.w / 2);
});

test("subtree reparenting rejects cycles and keeps descendants with their source node", () => {
  const map = { ...structuredClone(nested), sources: [], customized: true };
  for (const idea of map.routes.flatMap((r) => r.stops)) idea.kind ||= "note";
  const request = { part: "idea", route: 0, stop: 0, destination: 0, before: 4 };
  assert.throws(() => moveNode(map, { ...request, parentId: "detail" }), /invalidDestination/);
  const { map: moved, stop } = moveNode(map, { ...request, parentId: "next" });
  const stops = moved.routes[0].stops;
  assert.equal(stops[stop].uid, "sub");
  assert.equal(stops[stop].parentId, "next");
  assert.equal(stops[stop + 1].uid, "detail");
  assert.equal(stops[stop + 1].parentId, "sub");
  assert.equal(map.routes[0].stops[0].parentId, "parent");
});

test("tags, progress, cover and code previews get dedicated space in every layout", () => {
  const rich = structuredClone(nested);
  Object.assign(rich.routes[0].stops[0], {
    tags: ["test"],
    progress: 0,
    cover: "data:image/png;base64,AAAA",
    format: "code",
    note: "example",
  });
  for (const mode of ["tree", "free", "outline", "split"]) {
    const scene = arrange(mode, rich);
    const n = find(scene, "sub"),
      next = find(scene, "next");
    assert.ok(n.h >= 210);
    assert.ok(n.y + n.h / 2 <= next.y - next.h / 2);
  }
});

test("new free-layout children avoid already positioned cards", () => {
  const inserted = structuredClone(nested);
  const seed = arrange("free", inserted);
  const point = center(seed, find(seed, "sub"));
  const item = inserted.routes[0].stops[3];
  item.position = { ...point };
  const scene = arrange("free", inserted);
  const sub = find(scene, "sub"),
    prior = find(scene, "next");
  assert.deepEqual(center(scene, prior), point);
  assert.ok(Math.abs(sub.y - prior.y) >= (sub.h + prior.h) / 2);
});
