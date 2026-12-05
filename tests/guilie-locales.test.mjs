import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

function script(file, version = "1.0.2") {
  return readFileSync(
    new URL(
      "../apps/cove/guilie/versions/" + version + "/package/" + file,
      import.meta.url,
    ),
    "utf8",
  );
}

function workspace() {
  const context = vm.createContext({
    document: {
      documentElement: {},
      addEventListener() {},
      querySelector: () => ({}),
    },
    window: { addEventListener() {} },
    cove: { ready: { then() {} } },
    UI: {},
  });
  for (const file of ["translations.js", "language.js", "core.js", "card.js"]) {
    vm.runInContext(script(file), context);
  }
  return vm.runInContext(
    "({ Guilie, Language, record, snapshotLanguage })",
    context,
  );
}

test("signup candidates preserve literal evidence in the three additional languages", () => {
  const { Guilie } = workspace();
  for (const [quote, name, people, session, evidence] of [
    [
      "Lucía Vega: Dos personas para el sábado por la mañana.",
      "Lucía Vega",
      "2",
      "sábado por la mañana",
      "Dos personas",
    ],
    [
      "Léa Martin : Deux personnes pour samedi matin.",
      "Léa Martin",
      "2",
      "samedi matin",
      "Deux personnes",
    ],
    [
      "Léo Petit : Une place pour dimanche après-midi.",
      "Léo Petit",
      "1",
      "dimanche après-midi",
      "Une place",
    ],
    [
      "佐藤葵：土曜の午前に２名で参加します。",
      "佐藤葵",
      "2",
      "土曜の午前",
      "２名",
    ],
    ["奈緒：２名と1名が土曜の午前に参加。", "奈緒", "", "土曜の午前", ""],
    [
      "Mia: Dos o tres personas, sábado por la tarde o domingo por la noche.",
      "Mia",
      "",
      "",
      "",
    ],
    [
      "Zoé : Environ deux places pour samedi matin ou dimanche soir.",
      "Zoé",
      "",
      "",
      "",
    ],
    ["伊藤蓮：約２名、土曜の午前か午後。", "伊藤蓮", "", "", ""],
  ]) {
    const row = Guilie.parse(quote);
    assert.deepEqual(
      [row.name, row.people, row.session, row.evidence.people, row.quote],
      [name, people, session, evidence, quote],
    );
  }
});

test("all five snapshot languages preserve user text when reopened in any display language", () => {
  const { Language, Guilie, record, snapshotLanguage } = workspace();
  const original = {
    name: "Léa",
    people: "2",
    session: "",
    source: "東京 · A",
    quote: "Léa : deux places.\nQuote: essayer dimanche.",
  };
  const headers = {
    en: "Name",
    zh: "姓名",
    es: "Nombre",
    fr: "Nom",
    ja: "氏名",
  };
  Language.set("unrecognized");
  assert.equal(Language.value, "en");
  for (const [locale, header] of Object.entries(headers)) {
    Language.set(locale);
    assert.ok(Guilie.csv([original]).startsWith('\uFEFF"' + header + '",'));
    const item = Guilie.asItem(original);
    assert.equal(snapshotLanguage(item.content), locale);
    for (const display of Object.keys(headers)) {
      Language.set(display);
      assert.deepEqual({ ...record(item) }, original);
    }
  }
});

test("the new card reads English and Chinese attachments written by Rowmark 1.0.0", () => {
  const { record, snapshotLanguage } = workspace();
  const original = {
    name: "林初",
    people: "2",
    session: "Saturday",
    source: "报名",
    quote: "周六上午有空。\nPeople: 2",
  };
  for (const locale of ["en", "zh"]) {
    const legacy = vm.runInNewContext(script("core.js", "1.0.0") + "\nGuilie", {
      L: (en, zh) => (locale === "zh" ? zh : en),
    });
    const item = legacy.asItem(original);
    assert.equal(snapshotLanguage(item.content), locale);
    assert.deepEqual({ ...record(item) }, original);
  }
});
