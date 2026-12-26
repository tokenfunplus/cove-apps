import test from "node:test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { selectionTable, storedTable, extensionRows, revisits, mapColumns, repeatedPrices, suggestColumn, priceHistory, readRecord, distinctHeaders, renameColumns, parse, merge, validate, csv, reference, snapshot, sharedState, browserTable, planAppend, planUpdate } from "../apps/cove/rowfold/versions/0.9.3/package/table.js";
import { comparisonRules, mixedRatings, metrics, rank, contributions } from "../apps/cove/rowfold/versions/0.9.3/package/metrics.js";

test("the latest release keeps reviewed tables and supports local scans", async () => {
  const root = new URL("../apps/cove/rowfold/",import.meta.url);
  const json = async path => JSON.parse(await readFile(new URL(path,root),"utf8"));
  const {version} = await json("package.json");
  const pkg = "versions/"+version+"/package/";
  const manifest = await json(pkg+"manifest.json");
  assert.equal(manifest.version,version);
  assert.equal(manifest.min_host_version,"0.1.0-beta.28");
  assert.deepEqual(manifest.accepts,[{type:"cove.browser-selection/1"}]);
  assert.deepEqual(await json(pkg+"cove-optional-inputs.json"),["cove.browser-table/1"]);
  assert.deepEqual(manifest.capabilities,["files.open","files.save","chat.attach","local.table","images.extractText"]);
});

const file = {
  format: "rowfold.table/1", domain: "one.example", headers: ["Title", "Price"],
  rows: [["Unknown", null], ["Zero", "$0"], ["Paid", "$10"]],
};
const base = parse(JSON.stringify(file));

test("missing prices survive a review without becoming zero or winning a comparison", () => {
  assert.deepEqual(rank(3, metrics(base.headers, base.rows)).map(r => r.i), [1, 2]);
  const review = reference(base, [2, 0]);
  assert.doesNotMatch(JSON.stringify(review), /Zero/);
  assert.deepEqual(snapshot(review.items), {
    rows: [["Paid", "$10"], ["Unknown", null]], headers: file.headers, sources: Array(2).fill(file.domain),
  });
  assert.throws(() => snapshot([review.items[0], { content: '{"headers":[]}' }]), /different columns/);
});

test("append aligns columns, retains another source and removes exact duplicates", () => {
  const text = "price\t Title \r\n$10\tPaid\r\n$10\tPaid\r\n";
  assert.deepEqual(merge(base, parse(text, file.domain)), base);
  const merged = merge(base, parse(text, "two.example"));
  assert.equal(merged.rows.length, 4);
  assert.deepEqual(merged.rows.at(-1), ["Paid", "$10"]);
  assert.equal(merged.sources.at(-1), "two.example");
  assert.throws(() => merge(base, parse("Title\ttitle\nA\tB")), /unique/);
  assert.equal(base.rows.length, 3);
});

test("quoted commas, tabs and newlines parse intact and CSV shields formula-like values", () => {
  const t = parse('\uFEFFName,Value\r\n"One, ""two""\nthree"," =1+2"\r\nx,-2\r\n', "@source", ",");
  assert.equal(t.rows[0][0], 'One, "two"\nthree');
  assert.equal(parse('Name\tValue\n"""A"""\t$7').rows[0][0], '"A"');
  assert.equal(csv(t, [1, 0]), '"Source","Name","Value"\r\n"\'@source","x","-2"\r\n"\'@source","One, ""two""\nthree","\' =1+2"');
  assert.throws(() => parse('a,b\n"open,1', "x", ","), /quoted field/);
});

test("reject malformed, oversized or mixed-schema imports before storage", () => {
  assert.throws(() => parse(JSON.stringify({ ...file, format: "other" })), /Rowfold/);
  assert.throws(() => validate({ ...base, rows: [[[], null], ...base.rows.slice(1)] }), /cell sizes/);
  assert.throws(() => parse("x\n".repeat(501)), /500/);
  assert.throws(() => parse("<".repeat(47000)), /too large/);
  assert.throws(() => parse("a\tb\ncell"), /row lengths/);
  assert.throws(() => reference(base, []), /smaller/);
});


test("a full width export reads back with the original provenance", () => {
  const headers = Array.from({length:12},(_,i)=>"Field " + i);
  const table = {headers, rows:[headers.map(h=>h+", value")], sources:["one.example"]};
  assert.deepEqual(parse(csv(table,[0]),"File",","),table);
});

test("shortlists retain their scores and rules without carrying excluded values or anchors", () => {
  const rule = {c:1,lower:true,unit:"$",weight:10,limit:"15"};
  const state = {rules:[{...rule,values:["private ranking data"]}],enabled:true,stars:[2]};
  const input = browserTable({...file,comparison:state,anchors:["private anchor"]});
  assert.deepEqual(input.comparison,{rules:[rule],enabled:true});
  const {items} = reference(input,[2],state,[{i:2,place:2,score:19}]);
  assert.doesNotMatch(JSON.stringify(items),/private|Zero|Unknown/);
  assert.deepEqual(sharedState(items),{rules:[rule],enabled:true,stars:[0],baseline:[{place:2,score:19}]});
  assert.throws(()=>reference(input,[-1],state),/existing row/);
  assert.throws(()=>browserTable({...file,comparison:{rules:[{...rule,c:2}]}}),/settings/);
  assert.throws(()=>browserTable({...file,comparison:{rules:[rule,rule]}}),/Duplicate/);
});

test("deduplicated imports map live anchors to the retained source rows", () => {
  const added = parse("Title\tPrice\nPaid\t$10\nNew\t$9\nNew\t$9\nNext\t$8",file.domain);
  const {table,unique} = planAppend(base,added);
  assert.deepEqual(unique,[1,3]);
  assert.deepEqual(table.rows.slice(3),[["New","$9"],["Next","$8"]]);
});

test("refresh matches only unique keys in the same source and keeps rows outside this batch", () => {
  const original = parse("Name\tPrice\nA\t$20\nB\t$40\nC\t$30","first.test");
  const prior = merge(original,parse("Name\tPrice\nA\t$30","second.test"));
  const fresh = parse("price\tname\n$12\tC\n$1\tD\n$20\tA","first.test");
  const result = planUpdate(prior,fresh,0);
  assert.deepEqual(result.positions,[2,4,0]);
  assert.deepEqual(result.changed,[{name:"C",source:"first.test",index:0,fields:[{column:1,old:"$30",value:"$12"}]}]);
  assert.deepEqual(result.missing,[{name:"B",source:"first.test"}]);
  assert.equal(result.unchanged,1);
  assert.equal(result.added[0].name,"D");
  assert.deepEqual(result.table.rows,[["A","$20"],["B","$40"],["C","$12"],["A","$30"],["D","$1"]]);
  assert.equal(prior.rows[2][1],"$30");
  const repeated = planUpdate(result.table,fresh,0);
  assert.equal(repeated.changed.length + repeated.added.length,0);
});

test("missing values never clear saved data, and ambiguous keys stop an update", () => {
  const partial = {...base,rows:[["Paid",null],["Zero",""],["Unknown","$1"]]};
  const result = planUpdate(base,partial,0);
  assert.equal(result.unknown,1);
  assert.deepEqual(result.table.rows,[["Unknown","$1"],["Zero",""],["Paid","$10"]]);
  const duplicate = {...base,rows:[["Paid","$100"],["Paid ","$99"],["Rare","$2"]]};
  assert.throws(()=>planUpdate(base,duplicate,0),/Duplicate/);
  assert.throws(()=>planUpdate(duplicate,base,0),/Duplicate/);
  assert.throws(()=>planUpdate(base,base,1),/no key/);
  assert.throws(()=>planUpdate(base,base,2),/matching column/);
});


test("deltas preserve normalized measurements, cutoff populations and directions",()=>{
  const data = parse("Stay,Price,Walk\nLake,$86,690 m\nTown,$98,0.28 km\nMeadow,$107,520 m");
  const rules = metrics(data.headers,data.rows);
  rules[0].weight = 10;
  rules[1].weight = 2;
  const result = rank(3,rules);
  const breakdown = contributions(result,rules,1);
  assert.deepEqual(breakdown.map(x=>[x.delta,x.better]),[[-12,true],[410,false]]);
  assert.equal(Math.round(breakdown.reduce((sum,x)=>sum+x.points,0)),result[0].score);
  rules[0].limit = "99";
  assert.deepEqual(contributions(rank(3,rules),rules,2),[]);
});

test("extending an already linked list rebinds retained rows and never adds duplicates",()=>{
  const result = planAppend(base,parse("Title\tPrice\nPaid\t$10\nA\t$9\nA\t$9",file.domain));
  assert.deepEqual(result.positions,[2,3,3]);
  assert.deepEqual(result.unique,[1]);
});

test("season labels and original prices do not distort the default order", () => {
  const stats = metrics(["Year","Wins","Losses"],[["1990","9","12"],["1991","8","10"]]);
  assert.deepEqual(stats.map(r=>[r.c,r.lower]),[[1,false],[2,true]]);
  const price = metrics(["Sale price","List price"],[["$20","$25"],["$18","$60"]]);
  assert.deepEqual(price.map(r=>r.weight),[5,0]);
  assert.deepEqual(rank(2,price).map(x=>x.i),[1,0]);
});

test("restoring a price comparison cannot activate a single sparse rating", () => {
  const data = parse("Name\tPrice\tRating\nCheap\t$10\t\nMid\t$20\t\nCostly\t$30\t5");
  const original = comparisonRules(data);
  const stored = original.map(({values,name,...settings})=>settings);
  const restored = comparisonRules(data,stored);
  assert.deepEqual(restored.map(r=>r.c),[1]);
  assert.deepEqual(rank(3,restored),rank(3,original));
  data.rows[0][2] = "4";
  const populated = comparisonRules(data,stored);
  assert.deepEqual(populated.map(r=>r.weight),[5,0]);
  assert.equal(rank(3,populated).length,3);
  assert.equal(comparisonRules({...data,rows:data.rows.slice(0,1)},stored)[0].weight,5);
});

test("an earlier rule cannot reintroduce mixed rating scales on reload or recalculate",()=>{
  const data = parse("Name\tRating\nA\t4.8\u5206\nB\t4.6\u5206");
  const previous = comparisonRules(data);
  assert.equal(previous.length,1);
  data.rows.push(["C","8.0\u5206 "]);
  assert.ok(mixedRatings(data.rows,1));
  assert.deepEqual(comparisonRules(data,previous),[]);
  const explicit = parse("Name\tRating\nA\t4.8/5\nB\t4.6/5");
  assert.equal(comparisonRules(explicit)[0].unit,"/5");
});

test("reopening does not widen a budget when a batch includes foreign prices",()=>{
  const data = parse("Name\tPrice\nA\t$10\nB\t$20");
  const rules = comparisonRules(data);
  rules[0].limit = "15";
  data.rows.push(["C","\u20ac8"]);
  assert.deepEqual(rank(3,comparisonRules(data,rules)),[{i:0}]);
});

test("grouped amounts stay intact and a forced list never consumes its first line",()=>{
  const prices = "$1,200\n$1,300\n$1,400";
  assert.deepEqual(parse(prices).rows,prices.split("\n").map(s=>[s]));
  assert.equal(parse("1,200\n1,300").rows.length,2);
  assert.deepEqual(parse("Smith, John\nChen, Eve","Pasted","list").rows,[["Smith, John"],["Chen, Eve"]]);
  assert.deepEqual(parse("Name,Price\nA,\"$1,200\"").rows,[["A","$1,200"]]);
  assert.deepEqual(parse("Source,Price\nShop,2").headers,["Source","Price"]);
});

test("repeated headers get stable collision-free names and remain editable",()=>{
  const names = distinctHeaders(["Name","Price","Price","Price 2","PRICE "]);
  assert.deepEqual(names,["Name","Price","Price 3","Price 2","PRICE 4"]);
  const data = parse("Name\tPrice\tPrice\nA\t10\t12");
  const named = renameColumns(data,distinctHeaders(data.headers));
  assert.throws(()=>renameColumns(named,["Name","Price"," PRICE "]),/different name/);
  assert.throws(()=>renameColumns(named,["Name","","Price"]),/different name/);
  const incoming = {...named,rows:[["A","9","11"],["B","7","9"]],sources:["Pasted","Pasted"]};
  assert.equal(planAppend(named,incoming).unique.length,2);
  assert.deepEqual(planUpdate(named,incoming,0).table.rows,incoming.rows);
  const long = "\u7532".repeat(85);
  const unique = distinctHeaders([long,long]);
  assert.notEqual(...unique);
  assert.ok(unique.every(h=>new TextEncoder().encode(h).length<=256));
});

test("readable Chat records preserve quoted source text, precise limits, rank and language",()=>{
  const table = {headers:["Source","Compare on","Score","Price"],sources:["Pasted"],
    rows:[['A\n"B"\tC',null,"", "$1,200"]]};
  for (const language of ["en","zh-CN"]) {
    const state = {language,stars:[0],enabled:true,rules:[
      {c:2,weight:0,lower:false,unit:"",limit:"0"},
      {c:3,weight:10,lower:true,unit:"$",limit:"1234.00"}]};
    const {items} = reference(table,[0],state,[{i:0,place:7,score:0}]);
    assert.deepEqual(snapshot(items),table);
    assert.deepEqual(sharedState(items),{rules:state.rules,stars:[0],enabled:true,baseline:[{place:7,score:0}]});
    assert.equal(readRecord(items[0]).language ?? "en",language);
    assert.ok(items[0].content.includes('"Price"\t"$1,200"'));
  }
  const old = {content:JSON.stringify({headers:table.headers,values:table.rows[0],source:"Pasted"})};
  assert.deepEqual(snapshot([old]),table);
  assert.deepEqual(sharedState([old]),{});
});

test("saved sources follow rows across pages, column mapping and refresh without leaking into Chat or exports",()=>{
  const ref = {url:"https://books.test/list?page=1",captured:1,quote:"Novel",proof:"X".repeat(43)+"="};
  const second = {...ref,url:"https://books.test/list?page=2"};
  const batch = {headers:["Title","Price"],domain:"books.test",rows:[["Novel","$18"]],sourceRefs:[ref]};
  const original = browserTable(batch);
  const page = browserTable({...batch,headers:["Price","Title"],rows:[["$18","Novel"]],sourceRefs:[second]});
  const merged = merge(original,page);
  assert.deepEqual(merged.sourceRefs,[ref,second]);
  const legacy = browserTable({...batch,sourceRefs:undefined});
  // Domain-only captures cannot establish which page a row came from.
  assert.deepEqual(merge(legacy,original).sourceRefs,[null,ref]);
  assert.deepEqual(merge(original,legacy).sourceRefs,[ref,null]);
  assert.deepEqual(merge(merged,page),merged);
  const mixed = merge(merged,parse("Title\tPrice\nNovel\t$16","other.test"));
  assert.deepEqual(mixed.sourceRefs,[ref,second,null]);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(mixed))),mixed);
  const fresh = browserTable({...batch,rows:[["Novel","$10"]],sourceRefs:[{...ref,captured:5}]});
  assert.equal(planUpdate(original,fresh,0).table.sourceRefs[0].captured,5);
  assert.equal(parse(JSON.stringify({...batch,format:"rowfold.table/1"}),"File","json").sourceRefs,undefined);
  assert.throws(()=>validate({...original,sourceRefs:[{...ref,url:"https://wrong.test/"}]}),/sources/);
  assert.throws(()=>validate({...original,sourceRefs:[]}),/sources/);
  assert.doesNotMatch(csv(merged,[0,1]),/page=|XXXX/);
  const {items} = reference(merged,[0,1],{stars:[],rules:[]},[]);
  assert.doesNotMatch(JSON.stringify(items),/page=|XXXX/);
});

test("refresh respects query scope, linked product, explicit page and domain-only provenance",()=>{
  const key = ch=>ch.repeat(43)+"=";
  const offer=(scope,item,price,path="list")=>browserTable({
    headers:["Book","Price"],domain:"books.test",rows:[["A novel",price]],
    sourceRefs:[{url:"https://books.test/"+path,captured:1,proof:key("P"),quote:"A novel",scope:key(scope),item:key(item)}]
  });
  const paper = offer("a","x","$11");
  for(const other of [offer("b","x","$90"),offer("a","y","$90"),offer("a","x","$90","hardback"),
    parse("Book\tPrice\nA novel\t$90","books.test")]) {
    const preview=planUpdate(paper,other,0);
    assert.equal(preview.changed.length,0);
    if (other.sourceRefs?.[0]?.item === paper.sourceRefs[0].item) {
      assert.equal(preview.conflicts[0].choice,"skip");
      assert.equal(preview.skipped,1);
      assert.equal(preview.added.length,0);
    } else assert.equal(preview.conflicts.length,0);
    const plan=planUpdate(paper,other,0,new Map([[0,"add"]]));
    assert.equal(plan.changed.length,0);
    assert.equal(plan.added.length,1);
    assert.equal(plan.missing.length,1);
    assert.equal(plan.table.rows[0][1],"$11");
  }
  const both=merge(paper,offer("a","y","$11"));
  assert.equal(both.rows.length,2);
  const refreshed=planUpdate(both,offer("a","y","$9"),0);
  assert.deepEqual(refreshed.positions,[1]);
  assert.deepEqual(refreshed.table.rows.map(r=>r[1]),["$11","$9"]);
  assert.equal(refreshed.table.history.length,1);
  assert.equal(refreshed.table.history[0].i,1);
  assert.equal(refreshed.table.history[0].manual,false);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(refreshed.table))),refreshed.table);
  assert.doesNotMatch(JSON.stringify(reference(refreshed.table,[1],{stars:[],rules:[]},[])),/history|\$11|proof|scope/);
  assert.equal(planUpdate(refreshed.table,offer("a","y","$9"),0).table.history.length,1);
});

test("a maximum budget is independent of descending order and survives Chat round trips",()=>{
  const table=parse("Title\tPrice\nA\t$2\nB\t$11\nC\t$13","books.test");
  const state={stars:[],enabled:true,rules:[{c:1,weight:5,lower:false,unit:"$",limit:"12",limitLower:true}]};
  const ranked=rank(3,comparisonRules(table,state.rules));
  assert.deepEqual(ranked.map(r=>r.i),[1,0]);
  const shared=reference(table,[1,0],state,ranked);
  assert.deepEqual(sharedState(shared.items).rules,state.rules);
});

test("manual price history stays local, bounded and comparable",()=>{
  const base = parse("Book\tPrice\nNovel\t$11","books.test");
  const history=priceHistory(base,[["Novel","$9"]],[0],true,5);
  assert.deepEqual(history,[{i:0,c:1,before:"$11",after:"$9",at:5,manual:true}]);
  assert.deepEqual(priceHistory(base,[["Novel","EUR 8"]],[0]),[]);
  assert.equal(priceHistory({...base,history:Array(120).fill(history[0])},[["Novel","$8"]],[0]).length,120);
});

test("match familiar column names only when unambiguous",()=>{
  assert.equal(suggestColumn("Title",["\u4ef7\u683c","\u4e66\u540d"]),1);
  assert.equal(suggestColumn("Price",["Original price","\u552e\u4ef7"]),1);
  assert.equal(suggestColumn("Price",["Sale price","Current price"]),-1);
  assert.equal(suggestColumn("Cost",["Name","Price"]),-1);
});

function linkedOffer(price,captured,item = "b",title = "A novel") {
  return browserTable({headers:["Title","Price"],domain:"books.test",rows:[[title,price]],
    sourceRefs:[{url:"https://books.test/",captured,quote:title,scope:"a".repeat(43)+"=",
      item:item.repeat(43)+"=",proof:"x".repeat(43)+"="}]});
}

test("recapturing a source keeps a single current price, repairs old duplicates and remaps stars",()=>{
  const first = linkedOffer("$8",1);
  const next = linkedOffer("$22",2);
  const later = linkedOffer("$25",3);
  const other = linkedOffer("$22",2,"c");
  assert.ok(revisits(first,next));
  const unstable = planUpdate(first,next,1);
  assert.equal(unstable.skipped,1);
  assert.deepEqual(unstable.table.rows,first.rows);
  const legacy = merge(merge(first,next),other);
  const repair = repeatedPrices(legacy);
  assert.deepEqual(repair.mapping,[0,0,1]);
  assert.deepEqual([...repair.older],[0]);
  assert.deepEqual(repair.base.rows,[["A novel","$22"],["A novel","$22"]]);
  const updated = planUpdate(legacy,later,0);
  assert.deepEqual(updated.rowMap,[0,0,1]);
  assert.deepEqual(updated.table.rows,[["A novel","$25"],["A novel","$22"]]);
  assert.deepEqual(updated.table.history.map(e=>[e.i,e.before,e.after]),[[0,"$8","$22"],[0,"$22","$25"]]);
  assert.equal(legacy.rows.length,3);
  assert.equal(repeatedPrices(merge(first,linkedOffer("$14",1))).mapping,undefined);
  assert.equal(repeatedPrices(merge(first,linkedOffer("$14",2,"c"))).mapping,undefined);
  assert.equal(repeatedPrices(merge(first,linkedOffer("$14",2,"b","New edition"))).mapping,undefined);
  assert.equal(repeatedPrices(merge(first,linkedOffer("EUR 9",2))).mapping,undefined);
});

test("web imports preserve distinct offers with equal visible values even without item identities",()=>{
  const base = linkedOffer("$20",1,"d","Poems");
  const a = linkedOffer("$11",2), b = linkedOffer("$11",2,"c");
  const pair = merge(a,b);
  assert.deepEqual(planAppend(base,pair,true).positions,[1,2]);
  const unlinked = browserTable({domain:"books.test",headers:pair.headers,rows:pair.rows});
  assert.deepEqual(planAppend(base,unlinked,true).positions,[1,2]);
  assert.equal(planAppend(base,unlinked).unique.length,1);
  assert.equal(revisits(base,unlinked),false);
  const result = planUpdate(pair,linkedOffer("$15",3,"c"),0);
  assert.deepEqual(result.table.rows,[["A novel","$11"],["A novel","$15"]]);
});

test("partial mappings add unknown cells and never overwrite an existing field with a missing one",()=>{
  const book = linkedOffer("$9",1);
  const headers = ["Title","Edition","Price"];
  const base = validate({...book,headers,rows:[["A novel","Pocket","$9"]]});
  const partial = mapColumns(headers,linkedOffer("$12",2),[0,null,1]);
  assert.deepEqual(partial.rows,[["A novel",null,"$12"]]);
  assert.ok(revisits(base,partial));
  const review = planUpdate(base,partial,0);
  assert.equal(review.unknown,1);
  assert.deepEqual(review.table.rows,[["A novel","Pocket","$12"]]);
  assert.throws(()=>mapColumns(headers,book,[0,0,1]),/different field/);
  assert.throws(()=>mapColumns(headers,book,[null,null,null]),/different field/);
  assert.throws(()=>mapColumns(headers,book,[0,1,2]),/different field/);
});

test("a full replacement batch only adds its tail, including a duplicate with no source link",()=>{
  const previous = {domain:"list.test",headers:["Title"],id:"first",
    rows:Array.from({length:100},(_,i)=>["Book "+i])};
  const pick = {...previous,id:"second",rows:[...previous.rows,["Book 100"],["Book 101"],["Book 0"]],
    capture:{kind:"extend",retainedRows:100,previousId:"first"}};
  for (const capture of [pick.capture,undefined]) {
    const tail = extensionRows(previous,{...pick,capture});
    const plan = planAppend(browserTable(previous),tail,true);
    assert.equal(plan.table.rows.length,103);
    assert.deepEqual(plan.positions,[100,101,102]);
  }
  for (const change of [{rows:pick.rows.slice(1)}, {headers:["Price"]}, {domain:"other.test"},
    {capture:{...pick.capture,previousId:"wrong"}}, {capture:{...pick.capture,retainedRows:0}},
    {capture:{kind:"nextPage"}}])
    assert.throws(()=>extensionRows(previous,{...pick,...change}),/list changed/);
});

test("a linked product can move between pages without competing against its old price",()=>{
  const before = linkedOffer("$8",1);
  const other = linkedOffer("$19",1,"c");
  const base = merge(before,other);
  const incoming = linkedOffer("$22",2);
  Object.assign(incoming.sourceRefs[0],{url:"https://books.test/?page=2",scope:"d".repeat(43)+"="});
  assert.ok(revisits(base,incoming));
  const review = planUpdate(base,incoming,0);
  assert.equal(review.conflicts[0].choice,0);
  assert.equal(review.moved,1);
  assert.deepEqual(review.positions,[0]);
  assert.deepEqual(review.table.rows.map(r=>r[1]),["$22","$19"]);
  assert.deepEqual(review.table.sourceRefs,[incoming.sourceRefs[0],other.sourceRefs[0]]);
  assert.equal(review.table.history[0].before,"$8");
  assert.equal(rank(2,comparisonRules(review.table))[0].i,1);
  assert.equal(planUpdate(base,incoming,0,new Map([[0,"add"]])).table.rows.length,3);
  assert.deepEqual(planUpdate(base,incoming,0,new Map([[0,"skip"]])).table.rows,base.rows);
  incoming.sourceRefs[0].captured=0;
  assert.equal(planUpdate(base,incoming,0).skipped,1);
});

test("renaming and repricing one product does not block the other price updates",()=>{
  const base = merge(linkedOffer("$8",1),linkedOffer("$19",1,"c","Other"));
  const incoming = merge(linkedOffer("$22",2,"b","Revised"),linkedOffer("$18",2,"c","Other"));
  const preview = planUpdate(base,incoming,0);
  assert.deepEqual(preview.positions,[null,1]);
  assert.equal(preview.conflicts.length,1);
  assert.equal(preview.changed[0].index,1);
  assert.deepEqual(preview.table.rows,[["A novel","$8"],["Other","$18"]]);
  const update = planUpdate(base,incoming,0,new Map([[0,0]]));
  assert.deepEqual(update.table.rows,incoming.rows);
  assert.deepEqual(update.table.history.map(entry=>entry.i),[0,1]);
  assert.equal(update.changed[0].fields.length,2);
  const separate = planUpdate(base,incoming,0,new Map([[0,"add"]]));
  assert.deepEqual(separate.positions,[2,1]);
  assert.deepEqual(separate.table.rows,[["A novel","$8"],["Other","$18"],["Revised","$22"]]);
  assert.equal(planUpdate(base,incoming,0,new Map([[0,1]])).skipped,1);
});

test("Budget choices use actual prices, skip missing values and include all ties", async () => {
  const {budgetChoices} = await import("../apps/cove/rowfold/versions/0.9.3/package/metrics.js");
  assert.deepEqual(budgetChoices([10,20,undefined,10,0,NaN]), [
    {cap:0,count:1,total:4},{cap:10,count:3,total:4},{cap:20,count:4,total:4},
  ]);
  assert.deepEqual(budgetChoices([undefined,0]),[]);
});

test("only selected text with an included page address keeps its origin and path locally",()=>{
  const input = {text:"Title\tPrice\nNovel\t$18\nPoems\t$9",domain:"books.test"};
  const address = "https://books.test/catalogue/page-2.html";
  const table = selectionTable({...input,url:address+"?term=novel#item"});
  assert.deepEqual(table.sourceRefs,table.rows.map(()=>({kind:"page",url:address})));
  assert.deepEqual(validate(JSON.parse(JSON.stringify(storedTable(table)))),table);
  assert.equal(selectionTable(input).sourceRefs,undefined);
  for (const url of ["file:///tmp/local","https://books.test@other.test/","https://user@books.test/",
    "https://other.test/", "https://books.test/\nwrong","https://books.test/\\bad", "not a URL", "https://books.test/"+"a".repeat(8192)]) {
    assert.deepEqual(selectionTable({...input,url}),selectionTable(input));
  }
  const {items} = reference(table,[0,1],{stars:[],rules:[]},[]);
  assert.doesNotMatch(JSON.stringify(items),/catalogue|term=|#item/);
  assert.doesNotMatch(csv(table,[0,1]),/catalogue|term=|#item/);
  assert.equal(snapshot(items).sourceRefs,undefined);
  const batch = {...table,domain:input.domain,format:"rowfold.table/1"};
  assert.equal(parse(JSON.stringify(batch),"File","json").sourceRefs,undefined);
  assert.throws(()=>browserTable(batch),/sources/);
  assert.throws(()=>validate({...storedTable(table),pageUrls:["https://other.test/"]}),/sources/);
});

test("addresses remain distinct from row anchors and follow their rows across merges",()=>{
  const input = {text:"Title\tPrice\nNovel\t$18",domain:"books.test",url:"https://books.test/first"};
  const first = selectionTable(input);
  const second = selectionTable({...input,url:"https://books.test/second",text:"Price\tTitle\n$18\tNovel"});
  const proof = {url:input.url,captured:1,quote:"Novel",proof:"X".repeat(43)+"="};
  const signed = browserTable({...first,domain:input.domain,sourceRefs:[proof]});
  const mixed = merge(merge(merge(first,second),signed),selectionTable({...input,url:undefined}));
  assert.deepEqual(mixed.sourceRefs,[first.sourceRefs[0],second.sourceRefs[0],proof,null]);
  assert.deepEqual(merge(mixed,first),mixed);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(storedTable(mixed)))),mixed);
  assert.equal(revisits(first,second),false);
});

test("a shared long page address fits a full 500 row selection",()=>{
  const url = "https://books.test/"+"a".repeat(2048);
  const table = selectionTable({domain:"books.test",url,text:Array.from({length:500},(_,i)=>String(i)).join("\n")});
  const record = storedTable(table);
  assert.equal(record.rows.length,500);
  assert.deepEqual(record.pageUrls,[url]);
  assert.ok(JSON.stringify(record).length<50000);
  assert.deepEqual(validate(record),table);
});
