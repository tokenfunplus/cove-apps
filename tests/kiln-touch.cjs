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
  const orig = await ev("summary()");
  const { y, height } = await get("canvas").boundingBox(),
    cy = y + height * 0.5;
  await swipe(217, cy, 248, cy);
  assert.notEqual(await ev("summary()"), orig);
  await tap("undo");
  assert.equal(await ev("summary()"), orig);
  await tap("mode:glaze");
  await tap("glaze:3");
  let b = await get("[data-range=dip]").boundingBox();
  await swipe(b.x + b.width * 0.9, b.y + 22, b.x + b.width * 0.62, b.y + 22);
  assert.equal(await ev("state.p.dip"), 62);
  await shot("glaze");
  await tap("mode:brush");
  await tap("motif:1");
  await shot("motif");
  await tap("studyView");
  await shot("viewing");
  const exportImage = page.waitForEvent("download", { timeout: 14000 });
  await tap("export");
  await tap("png");
  await (await exportImage).saveAs(process.env.O + "/Vessel.png");
  await tap("close");
  await tap("studyView");
  assert.equal(await ev("state.p.motif"), 1);
  await touch("Start", [167, cy], [223, cy]);
  await touch("Move", [138, cy], [252, cy]);
  await touch("End");
  await wait(90);
  assert(await ev("view.zoom>1.5&&state.p.strokes.length===0"));
  await tap("home");
  await swipe(183, cy, 214, cy + 8);
  assert(await ev("state.p.strokes.length>1"));
  await tap("fire");
  await act("load:0").waitFor({ timeout: 13000 });
  await tap("load:0");
  await tap("mode:shape");
  await tap("profile");
  assert.equal(await get("[data-key=r9]").getAttribute("inputmode"), "numeric");
  await type("r9", "44");
  await tap("adjust");
  assert.equal(await ev("state.p.r[9]"), 44);
  await resize(320, 568);
  await tap("shape:1");
  await tap("undo");
  await resize(844, 390);
  await tap("mode:glaze");
  await tap("glaze:2");
  await shot("wide");
  assert.equal(await ev("state.p.glaze"), 2);
};
