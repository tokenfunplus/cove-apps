import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(
  new URL("../apps/cove/calca/versions/0.6.0/package/math.js", import.meta.url),
  "utf8",
);
const math = vm.runInNewContext(source + "\nCalcaMath");
const last = (lines) => math.run(lines).at(-1);

test("Calca keeps exact money through chains and rounds only the output", () => {
  assert.equal(last(["Share = $1 / 3", "Share × 3"]).display, "$1.00");
  assert.equal(last(["$1.005"]).display, "$1.01");
  assert.equal(
    last(["Base = $1,299.50", "BASE * (1 + 10%)"]).display,
    "$1,429.45",
  );
  assert.equal(last(["0.1 + 0.2 - 0.3"]).display, "0");
  assert.equal(last(["Gross profit = $90", "Gross profit ÷ $15"]).display, "6");
  assert.equal(
    last(["\u4eba\u6570 = 5", "$50 / \u4eba\u6570"]).display,
    "$10.00",
  );
});

test("Calca rejects invalid statements, undefined names, and incompatible units", () => {
  for (const line of [
    "1÷0",
    "NaN",
    "$9+10",
    "$7*$8",
    "1/ $0.25",
    "1,00",
    "1+",
    "(2*3",
    "2;alert(3)",
    "=5",
    "3".repeat(100),
  ]) {
    assert.ok(last([line]).error, line);
  }
  assert.ok(last(["A = 3", "a = 5"]).error);
});

test("Calca card references preserve source and readable output together", () => {
  const lines = [
    "# A  →  B",
    "People = 8",
    "Nights = 3",
    "",
    "Cabin = $480 × Nights",
    "Each = Cabin ÷ People",
  ];
  const rows = math.run(lines);
  const text = math.reference(lines, rows);
  assert.match(text, /Each = Cabin ÷ People  →  \$180.00/);
  assert.deepEqual(Array.from(math.fromReference(text)), lines);
  assert.deepEqual(
    Array.from(
      rows.filter((r) => r.adjustable),
      (r) => r.name,
    ),
    ["People", "Nights"],
  );
});

test("Calca calculates discounts, mixed-width punctuation and currency totals", () => {
  assert.equal(last(["15% off ¥299.90"]).display, "¥254.92");
  assert.equal(last(["20% of €70"]).display, "€14.00");
  assert.equal(
    last(["Price = £0.95", "Quantity = 5", "Total = Quantity * Price"]).display,
    "£4.75",
  );
  assert.equal(
    last(["\u5355\u4ef7\uff1d\uffe5\uff15\uff10", "\u5355\u4ef7\uff0a\uff13"])
      .display,
    "¥150.00",
  );
  assert.equal(last(["Rate = 7.25%", "£100 * Rate"]).display, "£7.25");
  assert.ok(last(["¥100 + $100"]).error);
  assert.ok(last(["€90 / £30"]).error);
});

test("Calca converts compatible quantities without losing units", () => {
  const cases = [
    ["2 h + 45 min to min", "165 min"],
    ["1 kg + 500 g", "1.5 kg"],
    ["1 lb to oz", "16 oz"],
    ["1 mi to km", "1.609344 km"],
    ["5 ft + 6 in to cm", "167.64 cm"],
    ["1 l - 250 ml to ml", "750 ml"],
    ["1 GiB to MB", "1,073.741824 MB"],
    ["2 h / 30 min", "4"],
    ["1 day to min", "1,440 min"],
  ];
  for (const [line, expected] of cases)
    assert.equal(last([line]).display, expected, line);
  assert.equal(
    last(["Time = 30 min", "Meetings = 4", "Time * Meetings to h"]).display,
    "2 h",
  );
  for (const line of [
    "1 oz + 1 ml",
    "1 km to kg",
    "1 kg * 1 kg",
    "5 km to bad",
    "10 h + 5",
    "$8 to GB",
  ])
    assert.ok(last([line]).error, line);
});

test("Slider ticks preserve decimals, currency and units across Chat review", () => {
  const lines = [
    "Price = ¥299.90",
    "Discount = 15%",
    "Items = 3",
    "Pay = Price * Items * (1 - Discount)",
  ];
  const rows = math.run(lines);
  assert.equal(math.literal(rows[0].control, 12009), "¥120.09");
  assert.equal(math.literal(rows[1].control, 0), "0%");
  assert.equal(math.literal(last(["Time = 2.5 h"]).control, 17), "1.7 h");
  const selection = ["Discount", "Items"];
  const ref = math.reference(lines, rows, selection);
  assert.deepEqual(Array.from(math.knobs(ref)), selection);
  assert.deepEqual(Array.from(math.fromReference(ref)), lines);
  assert.equal(rows.at(-1).display, "¥764.75");
  assert.equal(
    math.format(math.difference(last(["¥100"]).value, last(["¥120.01"]).value)),
    "−¥20.01",
  );
});

const plansSource = readFileSync(
  new URL(
    "../apps/cove/calca/versions/0.6.0/package/plans.js",
    import.meta.url,
  ),
  "utf8",
);
const plans = vm.runInNewContext(source + "\n" + plansSource + "\nPlans");

test("Draft review ignores model totals and checks calculations before accepting", () => {
  const payload = {
    title: "Budget",
    lines: ["People = 4", "Rent = $960", "Each = Rent / People"],
    result: "$8",
  };
  const draft = plans.draft("```json\n" + JSON.stringify(payload) + "\n```");
  assert.equal(draft.result, undefined);
  assert.equal(plans.inspect(draft).last.display, "$240.00");
  draft.lines[0] = "People = 0";
  assert.match(plans.inspect(draft).error, /Line 3.*zero/);
  assert.match(plans.inspect({ lines: ["# note"] }).error, /calculation/);
  assert.equal(plans.inspect(plans.sample).last.display, "¥6,040.00");
  assert.ok(plans.prompt("Four people").includes('"Four people"'));
});

test("Model responses stay bounded and cannot inject extra lines or evaluations", () => {
  for (const invalid of [
    "unstructured",
    "null",
    "[]",
    ...[
      { title: "", lines: ["4"] },
      { title: "Bad", lines: [{}] },
      { title: "Bad", lines: ["1\n2"] },
      { title: "Bad", lines: Array(61).fill("2") },
      { title: "Bad", lines: ["1".repeat(161)] },
    ].map((v) => JSON.stringify(v)),
  ])
    assert.throws(() => plans.draft(invalid));
  assert.ok(plans.inspect({ lines: ["Output = alert(1)"] }).error);
});
test("Differences respect result names, exact units, and percentage points", () => {
  const plan = (line) => plans.inspect({ lines: [line] }).last;
  const change = (a, b) => plans.delta(plan(a), plan(b));
  assert.equal(change("Each = $30", "each = $50").text, "−$20.00");
  assert.equal(change("Each = $30", "Total = $50"), null);
  assert.equal(change("Each = $30", "Each = £50"), null);
  assert.equal(change("Duration = 2 h", "Duration = 75 min").text, "+0.75 h");
  assert.equal(change("Rate = 20%", "Rate = 12%").text, "+8 pp");
  assert.equal(change("Rate = 20%", "Rate = 0.15"), null);
  assert.equal(change("Rate = 20%", "Rate = 20%").sign, 0);
});
test("Comparison aligns names, includes missing inputs and counts only visible changes", () => {
  const checks = [
    ["People = 5", "Cost = $500", "Each = Cost / People"],
    ["cost = $500", "People = 5", "Each = Cost / People"],
    [
      "People = 10",
      "Extra = $30",
      "Cost = $500",
      "Each = (Cost + Extra) / People",
    ],
  ].map((lines) => plans.inspect({ lines }));
  const changes = (column) =>
    Array.from(
      plans.table(checks, column).filter((r) => r.changed),
      (r) => r.name,
    );
  assert.deepEqual(changes(1), []);
  assert.deepEqual(changes(2), ["People", "Each", "Extra"]);
  assert.deepEqual(changes(), changes(2));
  assert.equal(plans.table(checks, 1).length, 3);
});
test("Shared plans rebuild from the selected formulas without trusting supplied totals", () => {
  const saved = plans.snapshot({
    label: "Trip",
    content:
      "What if · People\nPeople = 5  →  1\nEach = $1200 / People  →  $1.00",
  });
  assert.equal(plans.inspect(saved).last.display, "$240.00");
  assert.equal(saved.knobs[0], "People");
  assert.throws(() =>
    plans.snapshot({ label: "Trip", content: "Bad = 12 / 0" }),
  );
});

test("Formula references are normalized, unique and restricted to earlier values", () => {
  const rows = math.run([
    "Hourly rate = $45",
    "Hours = 2",
    "Fee = HOURLY  Rate * Hours + hourly rate",
    "Other = Fee",
  ]);
  assert.deepEqual(Array.from(rows[2].refs), ["hourly rate", "hours"]);
  assert.deepEqual(Array.from(rows[3].refs), ["fee"]);
  assert.equal(rows[2].display, "$135.00");
});

test("Suggestions complete multiword variables without matching headings or later names", () => {
  const editorSource = readFileSync(
    new URL(
      "../apps/cove/calca/versions/0.6.0/package/editor.js",
      import.meta.url,
    ),
    "utf8",
  );
  const editor = vm.runInNewContext(editorSource + "\nEditor", {
    window: { addEventListener() {} },
    matchMedia: () => ({ matches: true }),
  });
  const rows = math.run([
    "Hourly rate = $45",
    "Hours = 2",
    "# Heading",
    "Fee = Ho",
    "Holiday = 1",
  ]);
  const prefix = "Fee = Hours × hou";
  const candidates = editor.candidates(rows, 3, prefix);
  assert.deepEqual(
    Array.from(candidates, (c) => c.name),
    ["Hourly rate", "Hours"],
  );
  assert.equal(prefix.slice(candidates[0].start), "hou");
  assert.equal(editor.candidates(rows, 3, "# Ho").length, 0);
  assert.equal(editor.candidates(rows, 3, "Fee = Hours").length, 0);
  assert.equal(
    editor.candidates(rows, 3, "Fee = Hourly r")[0].name,
    "Hourly rate",
  );
});

test("Localized Chat snapshots preserve control names and recalculate original values", () => {
  const lines = [
    "\u4eba\u6570 = 5",
    "\u603b\u4ef7 = $30",
    "\u4eba\u5747 = \u603b\u4ef7 / \u4eba\u6570",
  ];
  const knobs = ["\u4eba\u6570"];
  const source = math.reference(lines, math.run(lines), knobs);
  for (const language of ["en", "zh-CN", "ja"]) {
    const content =
      (language === "en" ? "" : "Calca · " + language + "\n") + source;
    const item = plans.snapshot({ label: "Trip", content });
    assert.equal(item.language, language);
    assert.deepEqual(Array.from(item.lines), lines);
    assert.deepEqual(Array.from(item.knobs), knobs);
    assert.equal(plans.inspect(item).last.display, "$6.00");
  }
});

test("Chat comparison shows all plans, then filters and pages the selected pair", () => {
  const cardSource = readFileSync(
    new URL(
      "../apps/cove/calca/versions/0.6.0/package/card.js",
      import.meta.url,
    ),
    "utf8",
  );
  const makePlan = (title, units) => ({
    title,
    lines: [
      "Units = " + units,
      "Rate = $5",
      "Fee = $2",
      "Total = Units * Rate + Fee",
    ],
  });
  const comparison = {
    plans: [makePlan("Base", 2), makePlan("Same", 2), makePlan("More", 3)],
    column: 1,
  };
  const filter = { checked: true, focus() {} },
    next = {},
    ledger = {
      querySelector: (selector) => (selector.includes("next") ? next : {}),
    };
  const root = { querySelectorAll: () => [] };
  const cards = vm.runInNewContext(cardSource + "\nCards", {
    window: { addEventListener() {} },
    inline: true,
    root,
    comparison,
    Plans: plans,
    t: String,
    esc: String,
    icon: () => "",
    button: () => "",
    $: (selector) =>
      ({ "#overview": {}, "#ledger": ledger, "#changes-only": filter })[
        selector
      ],
  });
  cards.multi();
  assert.match(root.innerHTML, /Base.*Same.*More/);
  cards.action("detail");
  assert.match(ledger.innerHTML, /All calculations match/);
  filter.checked = false;
  filter.onchange();
  assert.equal(next.disabled, false);
  cards.action("next");
  assert.match(ledger.innerHTML, /Page 2 \/ 2/);
  cards.action("pair-2");
  assert.match(ledger.innerHTML, /Page 1 \/ 2/);
  filter.checked = true;
  filter.onchange();
  assert.match(ledger.innerHTML, /Total.*\$17\.00.*Units/);
  assert.doesNotMatch(ledger.innerHTML, />Rate</);
  assert.doesNotMatch(ledger.innerHTML, /class="pager"/);
});

test("Functions preserve currency precision, units and percentage points", () => {
  for (const [formula, expected] of [
    ["ceil(23 / 5)", "5"],
    ["floor(-1.25)", "−2"],
    ["round(-$1.005,2)", "−$1.01"],
    ["round(12.345%,2)", "12.35%"],
    ["sum(1 kg,250 g)", "1.25 kg"],
    ["min(1 h,30 min)", "0.5 h"],
    ["max(1 kg,500 g)", "1 kg"],
    ["avg($2,$8,$9) * 3", "$19.00"],
    ["change(120,150)", "25%"],
    ["change(2 h, 90 min)", "−25%"],
    ["if(2 kg >= 1500 g, $2, $1/0)", "$2.00"],
    ["if(5 == 4, 0, 2^3^2)", "512"],
    ["-2^2", "−4"],
    ["days(2028-02-28, 2028-03-01)", "2 day"],
  ])
    assert.equal(last([formula]).display, expected, formula);
  for (const f of [
    "round(4, -1)",
    "max(1 kg,2 h)",
    "sum($1,€9)",
    "change(0,20)",
    "2^101",
    "2^0.5",
    "avg()",
    "days(2026-02-29, 2026-03-01)",
    "round(5,)",
    "if(2,4,6)",
  ])
    assert.ok(last([f]).error, f);
});
test("Rename changes exact references, including branches, without rewriting headings or units", () => {
  const lines = [
    "Rate = $20",
    "Rate B = $30",
    "# Rate",
    "Fee = if(1 > 2, Rate, max(rate, Rate B))",
  ];
  const renamed = math.rename(lines, 0, "Day rate");
  assert.deepEqual(Array.from(renamed), [
    "Day rate = $20",
    "Rate B = $30",
    "# Rate",
    "Fee = if(1 > 2, Day rate, max(Day rate, Rate B))",
  ]);
  assert.equal(lines[0], "Rate = $20");
  assert.throws(() => math.rename(lines, 0, "RATE B"));
  assert.throws(() => math.rename(lines, 0, "A + B"));
  assert.equal(
    math.rename(["Distance = 12 km", "Miles = Distance to mi"], 0, "Route")[1],
    "Miles = Route to mi",
  );
});
test("Trial percentages exclude zero, negative and percentage baselines", () => {
  const ratio = (a, b) => plans.relative(last([a]).value, last([b]).value);
  assert.equal(ratio("$470.56", "$495"), "−4.9%");
  assert.equal(ratio("90 min", "1 h"), "+50%");
  for (const [a, b] of [
    ["1", "0"],
    ["1", "-1"],
    ["10%", "15%"],
  ])
    assert.equal(ratio(a, b), "");
});
test("Inline cards recompute saved results from the original expressions", () => {
  // The 0.3–0.5 local builds all used this reference format.
  const sheet = plans.snapshot({
    label: "Old sheet",
    content: "What if · People\nPeople = 4  →  4\nEach = $100 / People  →  $1000",
  });
  assert.equal(plans.inspect(sheet).last.display, "$25.00");
  assert.equal(sheet.knobs[0], "People");
});
test("Transfer formats preserve user formulas and restrict imported metadata", () => {
  const src = readFileSync(
    new URL(
      "../apps/cove/calca/versions/0.6.0/package/workspace.js",
      import.meta.url,
    ),
    "utf8",
  );
  const tools = vm.runInNewContext(src + "\nWorkspace", {
    Plans: plans,
    document: { addEventListener() {} },
    t: String,
  });
  const data = {
    title: "An example",
    symbol: "pen",
    color: "Jade",
    lines: ['# "Travel", meals', "+20", "-12", "Total = round(44.90,2)"],
    pinned: true,
    knobs: ["Total"],
  };
  for (const kind of ["csv", "txt", "json"]) {
    const raw = tools.encode(data, kind);
    if (kind === "csv") assert.match(raw, /"'\+20"/);
    const parsed = tools.decode("\uFEFF" + raw, "example." + kind);
    assert.deepEqual(Array.from(parsed.lines), data.lines);
    assert.equal(parsed.pinned, undefined);
    if (kind === "json") assert.equal(parsed.color, "Jade");
  }
  assert.throws(() => tools.decode("Name,Amount\nItem,42", "bad.csv"));
  assert.throws(() =>
    tools.decode(
      JSON.stringify({
        format: "calca/1",
        sheet: { title: "Bad", lines: ["One\nTwo"] },
      }),
    ),
  );
});
test("Assistant receives only the current formulas, values and instructions", () => {
  const prompt = plans.assistPrompt(
    {
      title: "Trip",
      lines: ["People = 4", "Each = $120 / People"],
      custom: ["private"],
      secret: "hidden",
    },
    "Change people to 6",
    "edit",
    "en",
  );
  assert.match(prompt, /\$30\.00/);
  assert.match(prompt, /Change people to 6/);
  assert.doesNotMatch(prompt, /private|hidden/);
});

test("Calca 0.6 limits controls to dependencies and retains exact input precision", () => {
  const rows = math.run([
    "Group = 6",
    "Weight = 4 kg",
    "Price = $45",
    "Discount = 15%",
    "Total = Price * Group",
    "Pay = Total * (1 - Discount)",
  ]);
  assert.deepEqual(
    Array.from(plans.inputs(rows), (r) => r.name),
    ["Group", "Price", "Discount"],
  );
  assert.equal(math.literal(rows[0].control, 15), "15");
  assert.equal(math.literal(rows[2].control, 42.5), "$42.5");
  assert.equal(math.literal(rows[3].control, 12.5123), "12.5123%");
  assert.equal(
    plans.relative(last(["$600.03"]).value, last(["$600"]).value),
    "<0.1%",
  );
});

test("Calca replays only valid inline adjustments against the supplied saved expressions", () => {
  const script = readFileSync(
    new URL(
      "../apps/cove/calca/versions/0.6.0/package/handoff.js",
      import.meta.url,
    ),
    "utf8",
  );
  const handoff = vm.runInNewContext(script + "\nHandoff", {
    CalcaMath: math,
    Plans: plans,
  });
  const lines = ["People = 6", "Cost = $2520", "Each = Cost / People + $180"];
  const item = {
    label: "Weekend",
    content: math.reference(lines, math.run(lines), ["People"]),
  };
  const read = (draft, items = [item]) =>
    handoff.read({ snapshot: { items }, text: JSON.stringify(draft) });
  const trial = read({ values: { 0: 8 }, lines: ["Each = 1"] });
  assert.equal(plans.inspect(trial.plans[0]).last.display, "$495.00");
  assert.equal(plans.inspect(read().plans[0]).last.display, "$600.00");
  for (const draft of [
    null,
    [],
    { knobs: ["Each"] },
    { values: { 1: 9 } },
    { values: { 0: "8" } },
    { values: { 2: 1 } },
    { values: { 0: 0 } },
    { values: { 0: 1.00001 } },
    { values: { 0: 1000001 } },
  ])
    assert.throws(() => read(draft));
  const three = [item, item, item];
  const compare = read({ base: 1, column: 2, goal: "Low" }, three);
  assert.equal(compare.base, 1);
  assert.equal(compare.column, 2);
  assert.equal(compare.goal, "Low");
  for (const draft of [
    { base: 1, column: 1 },
    { column: -1 },
    { goal: "wrong" },
  ])
    assert.throws(() => read(draft, three));
});

test("Comparison puts the last result and its total before the other linked results", () => {
  const analyses = [6, 8, 10].map((n, i) =>
    plans.inspect({
      lines: [
        "People = " + n,
        "Nights = 2",
        "Stay = $" + (i === 1 ? "1060" : "960") + " * Nights",
        "Food = $180 * People",
        "Car = $" + (i === 2 ? "900" : "600"),
        "Total = Stay + Car + Food",
        "Each = Total / People",
      ],
    }),
  );
  const sorted = plans.prioritize(plans.table(analyses, 2, 1), analyses);
  assert.deepEqual(
    Array.from(sorted.slice(0, 3), (r) => r.name),
    ["Each", "Total", "People"],
  );
  assert.deepEqual(Array.from(plans.conditions(analyses)[1]), [
    "People 8",
    "Stay $2,120",
  ]);
  assert.deepEqual(Array.from(plans.conditions(analyses)[2]), [
    "People 10",
    "Car $900",
  ]);
});
