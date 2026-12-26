module.exports = async ({
  page,
  act,
  get,
  ev,
  tap,
  wait,
  resize,
  shot,
  touch,
  swipe,
  type,
  assert,
  report,
}) => {
  await tap("room:2");
  await wait(320);
  await shot("loft");
  assert(await ev("room===2&&lightMode===1&&!showDimensions"));
  const saved = page.waitForEvent("download", { timeout: 14000 });
  await tap("export");
  await tap("picture");
  await (await saved).saveAs(process.env.O + "/Loft.png");
  await tap("close");
  await tap("room:0");
  await wait(180);
  await shot("draft");
  assert.equal(await ev('document.querySelectorAll("#drafting text").length'), 3);
  await tap("room:1");
  await wait(200);
  const { y, height } = await get("canvas").boundingBox(),
    cy = y + height * 0.5;
  await swipe(146, cy, 181, cy + 3);
  assert.equal(await ev("focusId"), "");
  await touch("Start", [160, cy], [230, cy]);
  await touch("Move", [128, cy], [262, cy]);
  await touch("End");
  assert(await ev("view.zoom>1.35&&!focusId"));
  await tap("iso");
  await get("canvas").tap({ position: { x: 142, y: height * 0.5 } });
  assert(await ev("!!focusId"));
  await tap("select:");
  let b = await get("[data-range=w]").boundingBox();
  await swipe(b.x + 50, b.y + 22, b.x + 86, b.y + 22);
  assert.notEqual(await ev("active().w"), 1380);
  await tap("undo");
  assert.equal(await ev("active().w"), 1380);
  await tap("tab:finish");
  await tap("finish:1");
  await tap("door");
  await wait(650);
  assert(await ev("active().finish===1&&doorAngle>0"));
  await shot("finish");
  const door = await ev("work.find(r=>r.name.startsWith('Door')).id");
  await tap("tab:parts");
  await tap("select:" + door);
  await tap("inspect");
  await shot("detail");
  await tap("flipPart");
  await shot("hinges");
  await tap("close");
  assert(await ev("focusId==='" + door + "'&&doorAngle===97"));
  await tap("select:");
  await tap("door");
  await wait(650);
  await tap("explode");
  await wait(650);
  await tap("tab:parts");
  await tap("select:03");
  await shot("parts");
  await tap("tab:sheets");
  await shot("sheets");
  await tap("board:0");
  await shot("sheet");
  const target = await ev("layout.stock[0].placed[0].id");
  await get(".dialog .sheet g rect").tap();
  await wait(220);
  assert(await ev('tab==="parts"&&focusId==="' + target + '"'));
  await resize(320, 568);
  await tap("tab:design");
  const original = await ev("active().w");
  b = await get("[data-range=w]").boundingBox();
  await swipe(b.x + 42, b.y + 20, b.x + 43, b.y - 65);
  assert.equal(await ev("active().w"), original);
  await tap("exact");
  await type("d", "470");
  await tap("change");
  assert.equal(await ev("active().d"), 470);
  await resize(844, 390);
  await tap("tab:sheets");
  await shot("nest");
};
