import assert from "node:assert/strict";
import { runLocal } from "./workflow-local.mjs";

const examples = [
  ["Harbor Market","2026-10-16 12:45","Apples      7.20","Pear juice     12.30","Subtotal   19.50","Tax    1.56","TOTAL   USD   21.06","VISA   **** 0123"],
  ["Green Bookshop","2026/11/03","Receipt #1125","Refund USD  12.80","Original sale  48.00"],
  ["\u6625\u98ce\u8d85\u5e02","2026-10-17 10:25","\u82f9\u679c  12.00","\u9e21\u86cb  8.90","\u5408\u8ba1  20.90","\u4f18\u60e0  2.00","\u5b9e\u4ed8 CNY 18.90"],
  ["Ocean Rail","2026-11-08","Single fare   17.00","Total EUR 17.00"],
  ["Broadway Coffee","Latte   4.50","TOTAL   4.50","Thank you"],
];
await runLocal("receipt-ledger", async ({ page, frame, browser, shot, download }) => {
  const paper = await browser.newPage({viewport:{width:640,height:700}});
  for (const [index, lines] of examples.entries()) {
    if (index) await frame.click("#new");
    const app = frame;
    await app.locator("#ocr:enabled").waitFor();
    await paper.setContent('<body style="margin:40px;font:32px/1.8 Arial;white-space:pre"></body>');
    await paper.evaluate(lines => {document.body.textContent=lines.join("\n")},lines);
    const file = index === 3 ? {
      name:"fare.pdf", mimeType:"application/pdf", buffer:await paper.pdf({width:"640px",height:"700px"}),
    } : {name:"receipt.png", mimeType:"image/png",buffer:await paper.screenshot()};
    const start = Date.now();
    await app.click("#ocr");
    const dialog = page.getByRole("dialog");
    await dialog.locator("input[type=file]").setInputFiles(file);
    await dialog.getByRole("button",{name:"Extract text",exact:true}).click();
    await dialog.getByRole("button",{name:"Share with Receipt Ledger"}).click({timeout:60000});
    await app.locator("#source:visible").waitFor();
    const ocr = Date.now();
    console.log("OCR",ocr-start,JSON.stringify(await app.inputValue("#source")));
    assert.ok(await app.isChecked("#local"));
    await app.click("#extract");
    await app.locator("#extract:enabled").waitFor({timeout:120000});
    const draft = await app.evaluate(()=>Object.fromEntries(["merchant","date","amount","currency","category"].map(k => [k,document.getElementById(k).value])));
    console.log("Qwen",Date.now()-ocr,JSON.stringify(draft),await app.innerText("#status"));
    const [date,amount,currency] = [
      ["2026-10-16","21.06","USD"], ["2026-11-03","-12.80","USD"],
      ["2026-10-17","18.90","CNY"], ["2026-11-08","17.00","EUR"], ["","4.50",""],
    ][index];
    assert.doesNotMatch(draft.category,/^(refund|discount)$/i);
    if (index !== 1) assert.equal(draft.category,["Groceries",null,"Groceries","Travel","Dining"][index]);
    assert.equal(draft.amount,amount);
    assert.equal(draft.currency,currency);
    assert.equal(draft.date,date);
    assert.equal(draft.merchant,lines[0]);
    if (index === 2) {
      await app.check("#keep");
      assert.match(await app.innerText("#matches"), /18\.90/);
      await shot("local-receipt");
    }
    if (date) {
      await app.click("#save");
      await app.locator("#status").filter({hasText:"Receipt saved"}).waitFor();
      assert.equal(Boolean(await app.inputValue("#source")), index === 2);
    } else {
      await app.click("#save");
      await app.locator("#status").filter({hasText:"valid receipt date"}).waitFor();
    }
  }
  await paper.close();
  assert.match(await frame.innerText("#totals"),/8\.26/);
  const csv = await download(page, "#export");
  assert.ok(csv.includes("-12.80") && !csv.includes("Broadway"));
  assert.equal(csv.toString().trim().split("\n").length,5);
});
