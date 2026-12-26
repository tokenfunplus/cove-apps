// Run on the standalone preview to refresh form thumbnails after a material change.
const { chromium } = require("playwright-core"),
  { pathToFileURL } = require("node:url"),
  sharp = require("sharp");
async function main() {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
  });
  try {
    let page = await b.newPage({ viewport: { width: 520, height: 830 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(process.env.O + "/Kiln.html").href);
    await page.waitForSelector("canvas");
    let src = await page.evaluate(async () => {
      view.root.children.forEach((o) => (o.visible = false));
      view.canvas.style.cssText = "width:320px;height:320px";
      view.observer.disconnect();
      view.renderer.setSize(320, 320, false);
      view.pitch = 0.29;
      view.yaw = -0.2;
      const strip = drawCanvas(320 * 6, 320 * 2),
        g = strip.getContext("2d");
      for (let i = 0; i < 6; i++) {
        await oxide(i);
        for (let j = 0; j < 2; j++) {
          const pot = vessel(j ? 0 : i);
          pot.glaze = i;
          const material = glaze(pot);
          const piece = makePot(pot, material);
          const m = Math.max(pot.h + 10, Math.max(...pot.r) * 2 + (pot.handle ? 42 : 0));
          if (!j) {
            view.target.set(pot.handle ? 19 : 0, pot.h * 0.51, 0);
            view.h = view.w = m * 1.12;
          } else {
            view.target.set(0, pot.h * 0.54, 0);
            view.h = view.w = 88;
          }
          view.root.add(piece);
          view.paint();
          g.drawImage(view.canvas, i * 320, j * 320);
          view.root.remove(piece);
          clearGroup(piece);
        }
      }
      return strip.toDataURL();
    });
    await sharp(Buffer.from(src.split(",")[1], "base64"))
      .resize(960, 320)
      .webp({ quality: 96 })
      .toFile(__dirname + "/forms.webp");
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
