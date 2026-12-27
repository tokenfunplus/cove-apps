import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { selectionType, tableType, practice, validateCapture, details, combineFacts, sourceLabel }
  from "../apps/cove/product-image-studio/versions/0.5.3/package/web-facts.js";
import { listingDraft, reviewCopy } from "../apps/cove/product-image-studio/versions/0.5.3/package/listing.js";

const root = new URL("../apps/cove/product-image-studio/versions/0.5.3/package/", import.meta.url);

test("Product Image Studio accepts text and optional tables while preserving its existing storage schema", async () => {
  const get = path => readFile(new URL(path,root), "utf8");
  const manifest = JSON.parse(await get("manifest.json"));
  assert.deepEqual(manifest.accepts, [{type:selectionType}]);
  assert.deepEqual(JSON.parse(await get("cove-optional-inputs.json")), [tableType]);
  assert.ok(manifest.views.accepts.includes("text/plain"));
  assert.equal(await get("cove-startup.json"), await get("../../0.4.0/package/cove-startup.json"));
});

test("SKU review defaults to one variant and can explicitly combine a specifications table", () => {
  validateCapture(practice);
  const first = details(practice, "0");
  assert.equal(first.name, "CALA Cedar Bath Oil");
  assert.match(first.text, /CDR-S\n/);
  assert.doesNotMatch(first.text, /200 ml/);
  assert.match(details(practice, "1").text, /200 ml/);
  assert.match(details(practice, "all").text, /100 ml.*\n.*200 ml/);
  const missing = {...practice, headers:["Lamp", "Finish"], rows:[["North",null]]};
  validateCapture(missing);
  assert.equal(details(missing,"0").text, "Lamp: North");
  for (const rows of [[],new Array(501).fill(practice.rows[0]),[[{}]],[[1,2,3,4]]]) {
    assert.throws(() => validateCapture({...practice, rows}), /500 rows/);
  }
});

test("Only an opted-in origin and path from the source domain can become a local reference", () => {
  const domain = "example.org";
  const page = "https://example.org/products/clock";
  const input = {format:selectionType, domain, text:"Desk clock\n36 mm"};
  validateCapture(input);
  assert.deepEqual(details(input), {text:input.text,name:"Desk clock",source:domain});
  assert.equal(details({...input,url:page+"?private#offer"}).source, page);
  assert.equal(details({...practice,domain,sourceRefs:[{url:page, proof:"never stored"}]},"0").source, page);
  assert.equal(details({...practice,domain,sourceRefs:[{url:page}]},"all").source, domain);
  for (const url of ["https://example.org.user.test/", "https://usr@example.org/", "file:///example.org", null])
    assert.equal(sourceLabel(domain,url), domain);
  for (const text of ["", " ", "x".repeat(12001)]) assert.throws(() => validateCapture({...input,text}));
});

test("Append preserves verified details and rejects duplicates and silent truncation", () => {
  assert.equal(combineFacts("Original","New",true),"Original\nNew");
  assert.equal(combineFacts("Original","New",false),"New");
  assert.throws(() => combineFacts("Original","Original",true), /already/);
  assert.throws(() => combineFacts("Original","x".repeat(3600),true), /9 characters/);
  assert.throws(() => combineFacts("Original","",false), /Enter/);
});

test("A grounded title suggestion retains the full product name without invented details", () => {
  const product = {title:"Clock",facts:"Desk clock, 36 mm"};
  const draft = {listingTitle:"Desk clock",alt:"Desk clock",description:"Desk clock, 36 mm"};
  assert.equal(reviewCopy(product,draft).listingTitle,"Desk clock");
  for (const listingTitle of ["Organic clock", "Desk clock 36 ml", "Desk clock 36%", "Desk", "Clock 36 mm 36 mm"])
    assert.equal(reviewCopy(product,{...draft,listingTitle}).listingTitle,"Clock");
  assert.equal(product.title,"Clock");
});

test("A model echo can use the exact fuller name from the first verified line", () => {
  const title = "CALA Cedar";
  const facts = "CALA Cedar Bath Oil\n100 ml\nAmber glass bottle with a black cap.\nCedar and citrus scent.";
  const draft = { listingTitle:title, alt:"Amber glass bottle", description:"CALA Cedar Bath Oil, 100 ml" };
  const copy = reviewCopy({title,facts},draft);
  assert.equal(copy.listingTitle,"CALA Cedar Bath Oil");
  assert.equal(copy.usedVerifiedName,true);
  assert.equal(copy.description,draft.description);
  assert.equal(reviewCopy({title,facts},{...draft,listingTitle:"CALA Cedar 100 ml"}).listingTitle,"CALA Cedar 100 ml");
  for (const other of ["CALA Cedar 100 ml", "CALA Cedar is on sale", "CALA Cedarwood", "100 ml\nCALA Cedar Bath Oil", "CALA Cedar: Bath Oil"]) {
    assert.equal(reviewCopy({title,facts:other,reviewedImageNotes:facts},draft).listingTitle,title);
  }
});

test("Model formatting can include prose, fences and a trailing comma but never merged drafts", async () => {
  const { parseObject } = await import(new URL("kit.js",root));
  const draft = {listingTitle:"Clock",alt:"Clock",description:"Clock, 36 mm"};
  const wrap = String.fromCharCode(96).repeat(3);
  assert.deepEqual(parseObject("Draft\n"+wrap+"json\n"+JSON.stringify(draft).slice(0,-1)+",\n}\n"+wrap),draft);
  for (const text of ["not JSON","null",JSON.stringify([draft]),JSON.stringify(draft)+JSON.stringify(draft)]) {
    assert.throws(() => parseObject(text), /valid form/);
  }
});

test("Panel prompt budget counts Unicode code points and JSON escapes before model submission", async () => {
  const { listingPrompt } = await import(new URL("kit.js",root));
  const remaining = 8192 - [...listingPrompt("",{facts:""},true)].length;
  const full = {facts:"\u{1f4f7}".repeat(remaining)};
  assert.equal([...listingPrompt("", full, true)].length,8192);
  assert.throws(() => listingPrompt("x", full, true), /panel limit/);
  assert.ok(listingPrompt("x", full, false));
  assert.throws(() => listingPrompt("x", {facts:'"'.repeat(4400)}, true), /panel limit/);
});

test("a missing final brace is recoverable only after all three quoted values", async () => {
  const { parseObject } = await import(new URL("kit.js",root));
  const draft = {listingTitle:"CALA Cedar Bath Oil 100ml", alt:'Amber "Cedar" bottle', description:"CALA Cedar Bath Oil 100ml"};
  const complete = JSON.stringify(draft, null, 2);
  assert.deepEqual(parseObject(complete.slice(0,-1)), draft);
  for (const text of [
    complete.slice(0,-3), complete.slice(0,-1) + ",", complete + complete.slice(0,-1),
    '{"listingTitle":"CALA","alt":"Bottle"', '{"description":"Oil","listingTitle":"CALA","alt":""',
    '{"description":42,"listingTitle":"CALA","alt":"Bottle"', "[" + complete.slice(0,-1),
  ]) assert.throws(() => parseObject(text), /valid form/);
});

test("a fallback description keeps the source name once and preserves the original SKU", () => {
  const title = "\u6d77\u76d0\u6d17\u624b\u6db2";
  const facts = title + "\r\n150 ml\r\nSKU: PF-150";
  const draft = {listingTitle:title, alt:title, description:title + " 150 ml"};
  const result = reviewCopy({title, facts}, draft);
  assert.deepEqual(result.replaced, ["description"]);
  assert.equal(result.description, facts);
  const variant = title + " Plus\n150 ml\nSKU: PF-150";
  assert.equal(reviewCopy({title, facts:variant}, draft).description, title + "\n" + variant);
  const valid = { ...draft, description:title + " 150 ml, SKU: PF-150" };
  assert.equal(reviewCopy({title, facts}, valid).description, valid.description);
  assert.equal(reviewCopy({title, facts:"", reviewedImageNotes:facts},
    {...draft, description:"Unknown"}).description, facts);
});

test("an echoed final product name can be dropped without dropping a variant", () => {
  const product = {title:"CALA Cedar", facts:"CALA Cedar Bath Oil\n100 ml\nAmber bottle"};
  const copy = "CALA Cedar Bath Oil 100 ml, Amber bottle";
  const draft = {listingTitle:"CALA Cedar", alt:"Amber bottle"};
  const result = text => reviewCopy(product,{...draft, description:text}).description;
  assert.equal(result(copy + ", CALA Cedar Bath Oil"),copy);
  assert.equal(result(copy + ", CALA Cedar"),copy);
  assert.equal(result(copy),copy);
  assert.equal(result("CALA Cedar Bath Oil, CALA Cedar 100 ml"),"CALA Cedar Bath Oil, CALA Cedar 100 ml");
});

test("incomplete output only seeds an empty editor from reviewed details", () => {
  const source = { title:"CALA", facts:"CALA\n100 ml", reviewedImageNotes:"Amber bottle" };
  for (const answer of ['{"listingTitle":"Invented product"', '{"listingTitle":"Invented product","alt":"New"}', '[]']) {
    assert.deepEqual(listingDraft(source,answer,false), {
      listingTitle:"CALA", alt:"Amber bottle", description:"CALA\n100 ml", fromSource:true,
    });
    assert.throws(() => listingDraft(source,answer,true), /unchanged/);
    assert.equal(listingDraft({ title:"CALA", facts:"100 ml" },answer,false).alt,"CALA");
  }
  const draft = { listingTitle:"CALA", alt:"Amber bottle", description:"CALA 100 ml" };
  assert.deepEqual(listingDraft(source,JSON.stringify(draft),true), reviewCopy(source,draft));
});
