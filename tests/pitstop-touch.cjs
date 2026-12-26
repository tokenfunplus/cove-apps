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
  let yaw = await ev("view.yaw");
  await tap("turntable");
  await wait(550);
  assert(await ev("tourRequest!==0&&view.yaw!==" + yaw));
  await tap("turntable");
  assert.equal(await ev("tourRequest"), 0);
  await tap("panorama");
  assert(await ev("panoramic&&view.canvas.clientWidth===innerWidth"));
  const dial = await get("#azimuth").boundingBox(),
    origin = await ev("view.yaw");
  await swipe(90, dial.y + 30, 183, dial.y + 30);
  assert(await ev("Math.abs(view.yaw-" + origin + ")>.45"));
  await tap("home");
  await shot("studio");
  await resize(667, 375);
  await shot("studioWide");
  await tap("panorama");
  await resize(390, 844);
  const poster = page.waitForEvent("download", { timeout: 14000 });
  await tap("image");
  await (await poster).saveAs(process.env.O + "/Garage.png");
  await tap("color:3");
  assert.equal(await ev("vehicle().paint"), 3);
  await tap("angle:rear");
  await wait(560);
  await tap("light");
  await shot("rearPhone");
  const { y, height } = await get("canvas").boundingBox(),
    cy = y + height * 0.5;
  await swipe(127, cy, 190, cy - 5);
  assert.equal(await ev("opened()"), false);
  await touch("Start", [160, cy], [230, cy]);
  await touch("Move", [128, cy], [262, cy]);
  await touch("End");
  assert(await ev("view.zoom>1.35&&!opened()"));
  await tap("home");
  await tap("log");
  await tap("kind:0");
  await type("title", "Fuel");
  await type("cost", "25.40");
  await type("qty", "8.3");
  assert.equal(await get("[data-key=cost]").getAttribute("inputmode"), "decimal");
  await tap("quickDate:-1");
  await shot("expense");
  await tap("savelog");
  assert(await ev("vehicle().logs[0].date===day(-1)&&vehicle().logs[0].qty===8.3"));
  await tap("tab:costs");
  await tap("period:30");
  await shot("costs");
  await report();
  await tap("tab:service");
  await tap("task");
  await type("title", "Wheel check");
  await type("km", "37800");
  await tap("savetask");
  assert(await ev("vehicle().tasks.some(t=>t.title==='Wheel check')"));
  await resize(320, 568);
  await tap("tab:overview");
  await tap("palette");
  await tap("finish:6");
  assert.equal(await ev("vehicle().paint"), 6);
  await tap("log");
  await shot("quick");
  await tap("close");
  await resize(844, 390);
  await tap("tab:overview");
  await tap("home");
};
