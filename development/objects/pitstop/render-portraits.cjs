const { chromium } = require("playwright-core"),
  sharp = require("sharp"),
  { pathToFileURL } = require("node:url");
const out = process.env.O;
(async () => {
  let b = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1360, height: 860 } });
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto(pathToFileURL(out + "/Pitstop.html").href);
    await p.waitForTimeout(500);
    for (let [i, spec] of [
      ["gt", 0, "GT-08"],
      ["estate", 1, "AL-71"],
      ["pickup", 7, "R-12"],
      ["electric", 3, "EV-05"],
      ["moto", 4, "NM-02"],
      ["road", 5, "IC-39"],
    ].entries()) {
      const data = await p.evaluate(
        ([i, [body, paint, plate]]) => {
          let v = vehicle();
          Object.assign(v, {
            body: i < 4 ? body : undefined,
            paint,
            plate,
            type: i < 4 ? "Car" : i === 4 ? "Motorcycle" : "Bicycle",
          });
          render();
          view.yaw = 0.782;
          view.pitch = 0.275;
          view.zoom = 1.06;
          view.canvas.style.width = "1360px";
          view.canvas.style.height = "780px";
          view.renderer.setSize(1360, 780, false);
          view.paint();
          return view.canvas.toDataURL("image/webp", 0.92).split(",")[1];
        },
        [i, spec],
      );
      let image = Buffer.from(data, "base64");
      await sharp(image)
        .resize(820)
        .webp({ quality: 90 })
        .toFile(__dirname + "/bay" + i + ".webp");
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
