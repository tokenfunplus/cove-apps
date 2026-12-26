import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { receipt, totals, categories, displayTotal, receipts, store, exportCSV } from "../apps/cove/receipt-ledger/versions/0.5.0/package/ledger.js";

const root = new URL("../apps/cove/receipt-ledger/versions/", import.meta.url);
const source = path => readFileSync(new URL(path,root), "utf8");
function database(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const [first, next] = JSON.parse(source("0.5.0/package/cove-startup.json")).steps;
  for (const {sql} of first) {
    for (const version of ["0.3.0","0.5.0"]) assert.ok(source(version + "/package/kit.js").includes(sql));
    db.exec(sql);
  }
  for (const {sql} of next) db.exec(sql);
  return {
    execute: (query, params) => db.prepare(query).run(...params),
    query: (query, params) => db.prepare(query).all(...params).map(row => ({...row})),
    dataVersion: () => "same",
  };
}
const expense = receipt({ merchant:"Market", currency:"usd", date:"2024-02-29", amount:"0.10" });

test("manual and reviewed receipts share validation and preserve the exact decimal", () => {
  assert.equal(expense.currency, "USD");
  assert.equal(expense.amount, "0.10");
  for (const invalid of [{date:"2025-02-29"},{amount:"0.0001"},{currency:"us"},{amount:"1e2"},{merchant:" "},{amount:0}])
    assert.throws(() => receipt({...expense, ...invalid}));
});

test("currency totals preserve negative thousandths and filters treat wildcards literally", async t => {
  const sql = database(t);
  await store(sql, expense);
  for (const overrides of [
    {amount:"0.20",category:"Dining 10%"}, {amount:"-0.301",notes:"Refund"},
    {amount:"999999999.999",currency:"BHD"}, {amount:"42",date:"2024-03-01"},
  ]) await store(sql, {...expense, ...overrides});
  assert.deepEqual(await totals(sql, {month:"2024-02"}), [
    {currency:"USD",n:3,units:"-1"},{currency:"BHD",n:1,units:"999999999999"},
  ]);
  assert.equal(displayTotal("-1"), "-0.001");
  assert.equal(displayTotal("10000000000000001"), "10,000,000,000,000.001");
  assert.equal(displayTotal("0"), "0.00");
  assert.equal((await receipts(sql,{search:"%"},0)).length,1);
  assert.equal((await receipts(sql,{search:"refund"},0))[0].body.amount,"-0.301");
  assert.equal((await receipts(sql,{},0))[0].body.date,"2024-03-01");
});

test("an identical insert needs confirmation and a stale update cannot overwrite another window", async t => {
  const sql = database(t);
  const current = await store(sql, expense);
  assert.equal(await store(sql, expense), null);
  await store(sql, expense, null, true);
  await store(sql, {...expense, notes:"new"}, current);
  await assert.rejects(store(sql, expense, current), /another window/);
  assert.equal((await totals(sql, {}))[0].n, 2);
});

test("CSV pages through the full selection, guards formulas and rejects changing snapshots", async t => {
  const sql = database(t);
  for (let i = 0; i < 503; i++) await store(sql, {...expense, merchant:"Market " + i});
  await store(sql, {...expense, merchant:'=price("A")', amount:"-3.000",category:"Travel"});
  assert.equal((await exportCSV(sql,{})).trim().split("\r\n").length, 505);
  const csv = await exportCSV(sql,{search:"Travel"});
  assert.ok(csv.includes('"\'=price(""A"")"'));
  assert.ok(csv.includes('"-3.000"'));
  assert.ok(!csv.includes("Market"));
  let token = 0;
  await assert.rejects(exportCSV({...sql, dataVersion:() => ++token},{}), /changed/);
});

import { reviewedReceipt } from "../apps/cove/receipt-ledger/versions/0.5.0/package/extract.js";

test("unsupported currency, date, sign and store are not copied from the model", () => {
  const result = reviewedReceipt("Broadway Coffee\nLatte 4.50\nTOTAL 4.50\nThank you",{
    merchant:"Cafe", currency:"USD", date:"2023-04-15", amount:"-4.50",
  });
  assert.deepEqual(result,{merchant:"",date:"",currency:"",amount:"4.50",category:""});
  assert.equal(reviewedReceipt("USD 12.40", {amount:2.4}).amount,"");
  assert.equal(reviewedReceipt("Total USD 6.50\nTotal USD 2.20", {amount:2.2}).amount,"");
  assert.equal(reviewedReceipt("2026-02-29", {date:"2026-02-29"}).date,"");
});

test("prefer printed discounts, refunds and paid amounts to model estimates", () => {
  const source = "Shop\n2026-10-1710:25\n\u5408\u8ba1 20.90\n\u4f18\u60e0 2.00\n\u5b9e\u4ed8 CNY 18.90";
  assert.deepEqual(reviewedReceipt(source,{merchant:"Shop",date:"",amount:"20.90",currency:"USD"}),
    {merchant:"Shop",date:"2026-10-17",amount:"18.90",currency:"CNY",category:""});
  assert.equal(reviewedReceipt("Shop Refund USD 12.80",{category:"Discount"}).category,"");
  assert.equal(reviewedReceipt("Refund USD 12.80\nOriginal sale 48.00",{amount:"48.00"}).amount,"-12.80");
  assert.equal(reviewedReceipt("TAX 5\nTOTAL USD\n1,234.56",{}).amount,"1234.56");
  assert.equal(reviewedReceipt("SHOP\nTotal: -\u20ac0.001",{}).amount,"-0.001");
  assert.equal(reviewedReceipt("SHOP\nEUR 77.80", {amount:77.8}).amount,"77.80");
});

test("distinguish cash tender from the total and currency codes from ordinary words", () => {
  assert.equal(reviewedReceipt("Sub Total 99.50\nTAX 4.50\nTotal 104.00",{}).amount,"104.00");
  assert.equal(reviewedReceipt("TOTAL USD 12.00\nPAID USD 20.00\nCHANGE USD 8.00",{}).amount,"12.00");
  assert.equal(reviewedReceipt("Coffee\nTRY AGAIN\nTOTAL 4.50",{}).currency,"");
  assert.equal(reviewedReceipt("Coffee\nTOTAL 4.50 EUR",{}).currency,"EUR");
});

test("category counts respect filters and include refunds without combining currencies", async t => {
  const sql = database(t);
  await store(sql,{...expense,category:"Travel",merchant:"East Rail"});
  await store(sql,{...expense,category:"Travel",merchant:"East Rail",currency:"EUR",amount:"-1.00"});
  await store(sql,{...expense,merchant:"Cafe"});
  assert.deepEqual(await categories(sql,{}),[{label:"Travel",n:2},{label:"Uncategorized",n:1}]);
  assert.deepEqual(await categories(sql,{search:"Rail"}),[{label:"Travel",n:2}]);
  assert.deepEqual(await categories(sql,{month:"2025-11"}),[]);
});

import { spending, possibleDuplicate } from "../apps/cove/receipt-ledger/versions/0.5.0/package/insights.js";
import { evidence } from "../apps/cove/receipt-ledger/versions/0.5.0/package/extract.js";

test("monthly spending separates refunds and currencies at full precision", async t => {
  const sql = database(t);
  await store(sql, expense);
  await store(sql, {...expense,amount:"-0.099"});
  await store(sql, {...expense,amount:"1234",currency:"EUR"});
  await store(sql, {...expense,amount:"9.005",date:"2025-01-01",category:"Food"});
  const view = await spending(sql,{}, "USD");
  assert.deepEqual(view.summary,{paid:"9105",returned:"99"});
  assert.deepEqual(view.months,[{period:"2025-01",paid:"9005",returned:"0"},{period:"2024-02",paid:"100",returned:"99"}]);
  assert.deepEqual(view.categories,[{label:"Food",units:"9005"},{label:"Uncategorized",units:"100"}]);
  assert.deepEqual((await spending(sql,{month:"2024-02"},"USD")).summary,{paid:"100",returned:"99"});
});

test("reviewed proof stays out of duplicate keys, excerpts, list payloads and CSV", async t => {
  const sql = database(t);
  const saved = await store(sql,expense,null,false,{source_text:"Private proof",photo_id:"photo"});
  assert.equal(await store(sql,expense),null);
  assert.equal((await possibleDuplicate(sql,{...expense,merchant:"MAR-KET",amount:"0.1"})).merchant,"Market");
  assert.equal(await possibleDuplicate(sql,{...expense,currency:"EUR"}),undefined);
  assert.doesNotMatch(await exportCSV(sql,{}),/Private|photo/);
  assert.doesNotMatch(JSON.stringify(await receipts(sql,{},0)),/Private|photo/);
  const [row] = sql.query("SELECT source_text, excerpt FROM entries WHERE id = ?",[saved.id]);
  assert.equal(row.source_text,"Private proof");
  assert.doesNotMatch(row.excerpt,/Private/);
});
test("evidence locates full amounts and printed dates without a partial-digit match", () => {
  const text = "Store\n2025/1/03\nSubtotal 118.90\nPaid CNY 18.90";
  assert.deepEqual(evidence(text,"amount","18.90"),["Paid CNY 18.90"]);
  assert.deepEqual(evidence(text,"date","2025-01-03"),["2025/1/03"]);
  assert.deepEqual(evidence(text,"amount","8.90"),[]);
});

test("only model suggestions fold item names and common variants into ledger categories", () => {
  const suggestion = (category, merchant = "Harbor Market") =>
    reviewedReceipt(merchant + "\nTotal USD 1.00", {category,merchant}).category;
  for (const value of ["Fruit","grocery","Groceries","Food and Beverage","\u98df\u54c1","\u6742\u8d27"])
    assert.equal(suggestion(value),"Groceries");
  assert.equal(suggestion("Food","Campus"),"");
  assert.equal(suggestion("Subscriptions and Services"),"");
  assert.equal(reviewedReceipt("Pier Market\nMilk 5.90\nTotal USD 5.90",
    {merchant:"Pier Market",category:"Travel"}).category,"Groceries");
  assert.equal(reviewedReceipt("Pier Market\nFolding chair\nTotal USD 15.90",
    {merchant:"Pier Market",category:"Subscriptions and Services"}).category,"");
  assert.equal(suggestion("Rail Fares"),"Travel");
  assert.equal(suggestion("Lattes"),"Dining");
  assert.equal(suggestion("Refund"),"");
  assert.equal(receipt({...expense,category:"Fruit"}).category,"Fruit");
});

import { saveReviewed } from "../apps/cove/receipt-ledger/versions/0.5.0/package/proof.js";

const draftPhoto = {photo:{dataUrl:"local-draft"},source_text:null};
function photoHost(t, phone = false) {
  const writes = [], removed = [];
  return {
    sql: database(t), writes, removed, ui:{getContext:()=>({phone})},
    supports:method => method === "media.remove" && !phone,
    media:{
      put:async ({dataUrl}) => { writes.push(dataUrl); return {id:"asset"}; },
      remove:async ({id}) => { removed.push(id); },
    },
  };
}

test("duplicate consent precedes photo storage and explicit approval saves one extra receipt", async t => {
  const host = photoHost(t);
  await store(host.sql,expense);
  assert.equal(await saveReviewed(host,expense,null,draftPhoto,async title=>{
    assert.match(title,/identical/);
    return false;
  }),undefined);
  assert.equal(await saveReviewed(host,{...expense,amount:"0.1"},null,draftPhoto,async()=>false),undefined);
  assert.deepEqual(host.writes,[]);
  await saveReviewed(host,expense,null,draftPhoto,async()=>true);
  assert.deepEqual(host.writes,["local-draft"]);
  assert.equal((await totals(host.sql,{}))[0].n,2);
});

test("a competing insert cannot bypass the atomic duplicate guard or orphan a new image", async t => {
  const host = photoHost(t);
  host.media.put = async () => {
    await store(host.sql,expense);
    return {id:"asset"};
  };
  await assert.rejects(saveReviewed(host,expense,null,draftPhoto,assert.fail),/saved elsewhere/);
  assert.deepEqual(host.removed,["asset"]);
  assert.equal((await totals(host.sql,{}))[0].n,1);
});

test("failed saves preserve deduplicated and inbox photos, and recover unmatched phone uploads", async t => {
  for (const kind of ["entry","inbox","phone","unused"]) {
    const host = photoHost(t,kind==="phone");
    const original = await store(host.sql,expense,null,false,{photo_id:kind==="entry"?"asset":null});
    if (kind === "inbox") host.sql.execute("INSERT INTO inbox VALUES (?, ?)",["asset","today"]);
    const stale = {...original,revision:0};
    await assert.rejects(saveReviewed(host,expense,stale,draftPhoto,assert.fail),/another window/);
    assert.deepEqual(host.removed,kind==="unused"?["asset"]:[]);
    assert.equal(host.sql.query("SELECT count(*) AS n FROM inbox WHERE photo_id = ?",["asset"])[0].n,
      ["inbox","phone"].includes(kind)?1:0);
  }
});
