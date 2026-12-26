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
  await tap("album");
  await shot("plates");
  await tap("album");
  await tap("open:s0");
  await shot("detail");
  const { x, y, width } = await get(".zoom").boundingBox();
  const pt = [x + width * 0.33, y + width * 0.48];
  await touch("Start", pt);
  await touch("Move", [pt[0] + 35, pt[1]]);
  await shot("loupe");
  await touch("Move", pt);
  await touch("End");
  await wait(100);
  assert.equal(await get(".zoom").count(), 1);
  await get(".zoom").tap();
  await type("mark", "Iridescent scales");
  await tap("pin");
  assert.equal(await ev("current().marks.length"), 1);
  await tap("art:plate");
  assert.equal(await page.locator(".zoom b").count(), 0);
  await tap("art:habitat");
  assert.equal(await page.locator(".zoom b").count(), 1);
  await tap("close");
  await tap("study:0");
  await shot("wings");
  await tap("focusWing:1");
  await tap("studyLight");
  await shot("scales");
  assert(await ev("study.zoom>2&&study.target.x>0.8"));
  await tap("study:4");
  await tap("focusWing:2");
  await shot("antennae");
  assert(await ev("study.moth&&study.target.y>0.6"));
  await get('#study [data-act="study:0"]').tap();
  await tap("focusWing:0");
  let rect = await get("canvas").boundingBox(),
    cy = rect.y + rect.height * 0.5;
  await touch("Start", [160, cy], [230, cy]);
  await touch("Move", [128, cy], [262, cy]);
  await touch("End");
  assert(await ev("study.zoom>1.35"));
  await tap("close");
  await tap("compare");
  await tap("open:s0");
  await tap("open:s4");
  await shot("pair");
  await tap("close");
  await resize(320, 568);
  await tap("new");
  await shot("entry");
  await type("name", "Dusk flight");
  await type("place", "test meadow");
  await tap("kind:1");
  await tap("hue:3");
  await tap("saveitem");
  assert(await ev('current().color===3&&current().kind===1&&current().name==="Dusk flight"'));
  await tap("close");
  await tap("tab:journal");
  await tap("personal");
  assert.equal(await ev("visible().length"), 1);
  await tap("filters");
  await shot("find");
  await type("term", "Dusk");
  await tap("find");
  assert.equal(await ev("visible().length"), 1);
  await tap("stats");
  await shot("stats");
  await tap("close");
};
