import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { parseObject, modelPrompt } from "../apps/cove/receipt-ledger/versions/0.6.0/package/kit.js";
import { reviewedReceipt } from "../apps/cove/receipt-ledger/versions/0.6.0/package/extract.js";
import { receipts, store, exportCSV, receipt } from "../apps/cove/receipt-ledger/versions/0.6.0/package/ledger.js";
import { mapColumns, mapOrder, sourcePage, reviewedOrders, saveOrders, importId } from "../apps/cove/receipt-ledger/versions/0.6.0/package/orders.js";

const pkg = new URL("../apps/cove/receipt-ledger/versions/",import.meta.url);
const resource = path => JSON.parse(readFileSync(new URL(path,pkg),"utf8"));
const latest = resource("0.6.0/package/cove-startup.json").steps;
const previous = resource("0.5.0/package/cove-startup.json").steps;
const table = {
  id:"order-list", domain:"orders.example", headers:["Merchant","Order date","Total","Charged","Type","Category"],
  rows:[
    ["Orchard Market","2026/9/2","USD 14.00","USD 9.90","Paid","Groceries"],
    ["Ferry Books","2026-09-01","USD 50","USD 8.10","Refund","Books"],
    ["Orchard Market","2026-09-02","USD 14.00","USD 9.9","Paid","Uncategorized"],
  ],
};
const mapped = (i,mapping = mapColumns(table)) => mapOrder(table.headers,table.rows[i],mapping);

test("the upgraded package accepts web selections and optional reviewed tables", () => {
  assert.deepEqual(resource("0.6.0/package/manifest.json").accepts,[{type:"cove.browser-selection/1"}]);
  assert.deepEqual(resource("0.6.0/package/cove-optional-inputs.json"),["cove.browser-table/1"]);
  assert.deepEqual(latest.slice(0,previous.length),previous);
});

test("reviewed amounts preserve printed refunds, final charges and ambiguity", () => {
  for (const text of [
    "Refund amount: USD 18.40","Amount refunded: USD 18.40","Refunded amount: USD 18.40",
    "\u9000\u6b3e\u91d1\u989d: CNY 18.40","Refund: USD -18.40",
  ]) assert.equal(reviewedReceipt(text,{amount:"-18.40"}).amount,"-18.40",text);
  const source = "Total USD 18.40\nDiscount USD 8.00\nCharged USD 10.40";
  assert.equal(reviewedReceipt(source,{amount:"10.40"}).amount,"10.40");
  assert.equal(reviewedReceipt(source,{amount:"18.40"}).amount,"10.40");
  assert.equal(reviewedReceipt("Total USD 18.40\nDiscount USD 8.00",{amount:"10.40"}).amount,"");
  assert.equal(reviewedReceipt("Refund USD 8.00\nCharged USD 10.40",{}).amount,"");
  assert.equal(reviewedReceipt("Price EUR 18.40",{amount:"-18.40"}).amount,"");
  assert.equal(reviewedReceipt("Total 12.00\nPaid 20.00\nChange 8",{}).amount,"12.00");
});

test("column mapping prioritizes final amounts and leaves ambiguous data for review", () => {
  assert.deepEqual(mapped(0),{merchant:"Orchard Market",date:"2026-09-02",amount:"9.90",currency:"USD",category:"Groceries"});
  assert.equal(mapped(1).amount,"-8.10");
  assert.equal(mapped(1,{...mapColumns(table), amount:2}).amount,"-50");
  assert.equal(mapColumns({...table,headers:["Merchant","Date","Paid","Charged","Type","Category"]}).amount,-1);
  const columns = {amount:0,currency:1};
  assert.equal(mapOrder(["Amount","Currency"],["USD 5.00","GBP"],columns).currency,"");
  assert.equal(mapOrder(["Amount","Currency"],["$5.00",null],columns).currency,"");
  assert.equal(mapOrder(["Refund amount","Currency"],["1,000.001","BHD"],columns).amount,"-1000.001");
  assert.throws(()=>mapColumns({...table,rows:[["short"]]}),/table/);
  assert.throws(()=>mapColumns({...table,rows:Array(41).fill(table.rows[0])}),/40/);
});

test("optional source URLs are same-site only and stay separate from raw proof", () => {
  const domain = "orders.example";
  assert.deepEqual(sourcePage({domain}), {label:domain});
  assert.deepEqual(sourcePage({domain,url:"https://evil.example/payment"}), {label:domain});
  assert.deepEqual(sourcePage({domain,url:"https://orders.example/order?secret=x#private"}),{label:"https://orders.example/order"});
  const ref = {url:"https://orders.example/path",proof:"test",quote:"quote",captured:1};
  assert.deepEqual(sourcePage({domain,sourceRefs:[ref]},0),{label:ref.url,ref});
});

test("order batches skip similar records, preserve old entries and keep sources private", async t => {
  const db = new DatabaseSync(":memory:");
  t.after(()=>db.close());
  const sql = {
    query:(statement,params) => db.prepare(statement).all(...params),
    execute:(statement,params) => db.prepare(statement).run(...params),
    dataVersion:()=>"one",
    transaction(statements) {
      db.exec("BEGIN");
      try {
        for (const {sql:q,params} of statements) this.execute(q,params);
        db.exec("COMMIT");
      } catch (error) { db.exec("ROLLBACK"); throw error; }
    },
  };
  for (const step of previous) for (const {sql:q} of step) db.exec(q);
  const old = receipt({...mapped(1),date:"2026-12-31"});
  db.prepare("INSERT INTO entries VALUES('old','receipt',?,'excerpt','2026-01-01',1,'proof',NULL)").run(JSON.stringify(old));
  for (const {sql:q} of latest.at(-1)) db.exec(q);
  const orders = table.rows.map((_,i) => ({number:i+1,id:importId(table.id,i),page:sourcePage(table,i),data:mapped(i)}));
  const {accepted,duplicates} = await reviewedOrders(sql,orders);
  assert.deepEqual(duplicates,[3]);
  assert.equal(await saveOrders(sql,accepted),2);
  assert.equal((await reviewedOrders(sql,orders)).accepted.length,0);
  assert.equal((await receipts(sql,{},0))[0].id,"old");
  assert.notEqual((await receipts(sql,{recent:true},0))[0].id,"old");
  assert.doesNotMatch(await exportCSV(sql,{}),/orders\.example|proof/);
  const [saved] = sql.query("SELECT * FROM entries WHERE id = ?",[accepted[0].id]);
  assert.equal(JSON.parse(saved.source_page).label,table.domain);
  assert.doesNotMatch(saved.excerpt,/orders\.example/);
  await store(sql,{...mapped(0),merchant:"Edited"},saved,false,{source_page:saved.source_page});
  await assert.rejects(saveOrders(sql,accepted), /UNIQUE/);
  assert.equal(db.prepare("SELECT count(*) AS n FROM entries").get().n,3);
});

test("invalid model forms recover only printed fields and retain conflicting totals for manual review", () => {
  const source = "Harbor Books\n2026-10-04\nRefund amount: USD 18.40\nBooks";
  for (const answer of ["plain text","", "{}", '{"merchant":','{"receipt":"Books"}']) {
    assert.equal(parseObject(answer),null);
    assert.deepEqual(reviewedReceipt(source,parseObject(answer) ?? {}),
      {merchant:"",date:"2026-10-04",currency:"USD",amount:"-18.40",category:""});
  }
  assert.equal(reviewedReceipt("Total USD 8.00\nTotal USD 18.40",{}).amount,"");
  assert.equal(parseObject('Result: {"amount":"8.00"}').amount,"8.00");
});

test("Ask Cove validates the serialized prompt in Unicode code points before generation", () => {
  const spare = 8192 - modelPrompt("Extract",{receiptText:""},true).length;
  const receiptText = "\u{1F4D6}".repeat(200) + "A".repeat(spare - 200);
  const prompt = modelPrompt("Extract",{receiptText},true);
  assert.equal([...prompt].length,8192);
  assert.throws(()=>modelPrompt("Extract",{receiptText:receiptText+"x"},true),/Ask Cove panel/);
  assert.throws(()=>modelPrompt("Extract",{receiptText:"\n".repeat(4100)},true),/Ask Cove panel/);
  assert.doesNotThrow(()=>modelPrompt("Extract",{receiptText:receiptText+"x"},false));
  assert.throws(()=>modelPrompt("Extract",{receiptText:"\u4e00".repeat(12000)},false),/too long/);
});

test("a refund notice cannot turn its original payment into a fresh charge", () => {
  for (const text of [
    "Paid USD 18.40\nStatus: Refunded", "Refund confirmation\nOriginal amount paid USD 18.40",
    "Paid USD 18.40\nRefund issued USD 8.00", "Refunded to card: USD 8.00\nPaid USD 18.40",
    "\u5df2\u9000\u6b3e\n\u5b9e\u4ed8\u91d1\u989d\uff1aCNY 18.40",
    "Refund pending\nRefund amount USD 18.40",
  ]) assert.equal(reviewedReceipt(text,{amount:"-18.40"}).amount,"",text);
  for (const text of ["Refund processed: USD 8.00", "Refund issued USD 8.00", "\u9000\u6b3e\u6210\u529f CNY 8.00"]) {
    assert.equal(reviewedReceipt(text,{}).amount,"-8.00");
  }
  assert.equal(reviewedReceipt("Paid USD 18.40\nRefund policy: 30 days",{}).amount,"18.40");
});

test("order review signs completed refunds and requires manual review for competing amounts or unclear states", () => {
  const amount = (headers,row,selected) => {
    const mapping = mapColumns({headers,rows:[row]});
    if (selected !== undefined) mapping.amount = selected;
    return mapOrder(headers,row,mapping).amount;
  };
  for (const status of ["Refund processed","Fully refunded","\u9000\u6b3e\u6210\u529f","\u5df2\u9000\u6b3e"]) {
    assert.equal(amount(["Amount","Status"],["CNY 18.40",status]),"-18.40");
  }
  for (const status of ["Cancelled","Refund pending","Partially refunded","Refund failed","\u9000\u6b3e\u4e2d"]) {
    assert.equal(amount(["Amount","Order status"],["USD 100",status]),"");
  }
  const headers = ["Paid","Refund amount","Status"];
  for (const status of ["Refunded","Partially refunded"]) {
    const row = ["USD 100","USD 8",status];
    assert.equal(amount(headers,row),"");
    assert.equal(amount(headers,row,1),"-8");
  }
  assert.equal(amount(headers,["USD 100","USD 0.00","Paid"]),"100");
  assert.equal(amount(["Amount","Type","Status"],["USD 100","Purchase","Refunded"]),"");
});
