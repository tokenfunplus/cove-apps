import assert from "node:assert/strict";
import test from "node:test";
import { markdownTable, markdownTables, scanGrid, scannedTable, textGrid, alignment } from "../apps/cove/rowfold/versions/0.12.0/package/intake.js";

test("extract separate Markdown tables from Chat without importing prose", () => {
  const result = markdownTables([
    "Two offers", "", "| Plan | Cost |", "|:----|----:|", "| A \\| B | 0 |", "| C | |",
    "", "Another option", "", "Name | Rate", "--- | ---", "D | -1.25",
  ].join("\r\n"));
  assert.equal(result.length, 2);
  assert.deepEqual(markdownTable(result[0], "Chat"), {
    headers: ["Plan", "Cost"], rows: [["A | B","0"], ["C",""]], sources:["Chat","Chat"],
  });
  assert.deepEqual(markdownTable(result[1], "Chat").rows, [["D","-1.25"]]);
  assert.deepEqual(markdownTables("Product | Price\nSoup | 12"), []);
  assert.throws(() => markdownTable(markdownTables("One|Two\n---|---\nA|B|C")[0], "File"), /number of cells/);
  assert.throws(() => markdownTables("A|B\n-| -\n" + "a|b\n".repeat(501)), /500/);
});

const cell = (row, column, text, rowSpan = 1, columnSpan = 1) => ({row,column,text,rowSpan,columnSpan});

test("scan order and spans cannot turn an unknown price into a winning zero", () => {
  const grid = scanGrid([cell(2, 1, " 0 "), cell(1, 0, "A", 2), cell(0, 0, "Plan"), cell(0, 1, "Price")]);
  assert.deepEqual(scannedTable(grid, true), {
    headers:["Plan","Price"], rows:[["A",null],[null,"0"]], sources:["Scan","Scan"],
  });
  assert.deepEqual(scannedTable(grid, false).rows[0], ["Plan","Price"]);
  assert.deepEqual(scannedTable(grid, false).headers, ["Column 1","Column 2"]);
  assert.deepEqual(scanGrid([cell(0, 0, "Shared", 1, 2)]), [["Shared",null]]);
});

test("empty text, overlapping and invalid OCR cells require another review", () => {
  assert.throws(() => scanGrid([cell(0, 0, " ")]), /No text/);
  assert.throws(() => scanGrid([cell(0,0,"A",1,2),cell(0,1,"B")]), /overlap/);
  for (const bad of [cell(-1,0,"A"),cell(0,11,"X",1,2),cell(501,0,"X"),cell(0,0,1),cell(1,0,"A",0)])
    assert.throws(() => scanGrid([bad]), /500/);
});

test("OCR line grouping preserves blanks and rejects incomplete rows", () => {
  assert.deepEqual(textGrid("Label\nPrice\nNorth\n\nWest\n2",2), [["Label","Price"],["North",null],["West","2"]]);
  assert.throws(() => textGrid("Label\nPrice\nNorth",2),/incomplete/);
  assert.throws(() => textGrid("x",13),/columns/);
  assert.throws(() => textGrid("x\n".repeat(502),1),/500/);
});

test("a majority can suggest a reversible reordering without guessing between like units", () => {
  const rows = [["North","$32","92"],["$19","80","West"],["South","$27","95"]];
  const result = alignment(rows);
  assert.deepEqual(result.changed,new Set([1]));
  assert.deepEqual(result.rows[1],["West","$19","80"]);
  assert.equal(rows[1][0],"$19");
  assert.equal(alignment(rows.slice(0,2)).changed.size,0);
  assert.equal(alignment([["A","1","2"],["B","3","4"],["5","6","C"]]).changed.size,0);
  assert.equal(alignment([rows[0],rows[2],["East",null,"91"]]).changed.size,0);
});

import { comparisonRules, deliveredPrices, snapshotRules, scenarioRules, rank } from "../apps/cove/rowfold/versions/0.12.0/package/metrics.js";

test("scenarios recalculate from current rows without copying values or changing the ranking", () => {
  const data = {headers:["Item","Price","Shipping"],rows:[["A","$2.20","$0.10"],["B","$1.99","$1.00"],["C","$0.99",null]]};
  const rules = comparisonRules(data);
  assert.deepEqual(deliveredPrices(rules),{unit:"$",values:[2.3,2.99,undefined]});
  const snapshot = snapshotRules(rules);
  assert.ok(!("values" in snapshot[0]));
  snapshot[0].limit = "2";
  assert.equal(rank(3,scenarioRules(rules,snapshot))[0].i,1);
  assert.equal(rules[0].limit,"");
  snapshot[1].unit="EUR";
  assert.equal(scenarioRules(rules,snapshot),undefined);
  assert.equal(deliveredPrices(snapshot.map((r,i)=>({...rules[i],...r}))),undefined);
});
