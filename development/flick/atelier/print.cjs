// Transcode transparent Blender print sheets and retain the stage-space joint pivots.
const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");
const stage = 1280;
const encode = (buf) => "data:image/webp;base64," + buf.toString("base64");
async function print(kind) {
  const atlas = JSON.parse(fs.readFileSync("prints/" + kind + ".json", "utf8"));
  const output = { background: "", parts: {} };
  const bg = "prints/" + kind + "-set.png";
  const preview = [];
  if (fs.existsSync(bg)) {
    const back = await sharp(bg)
      .webp({ quality: 91, smartSubsample: true })
      .toBuffer();
    output.background = encode(back);
    preview.push({ input: back });
  }
  const order = [
    "tail",
    "legL",
    "legR",
    "body",
    "armL",
    "armR",
    "earL",
    "earR",
    "head",
    "eyeL",
    "eyeR",
    "prop",
  ];
  const full = await sharp("prints/" + kind + ".png")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (const [name, slot] of Object.entries(atlas)) {
    let [left, top, width, height] = slot.rect;
    let x0 = width,
      x1 = 0,
      y0 = height,
      y1 = 0;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const pixel =
          full.data[((y + top) * full.info.width + x + left) * 4 + 3];
        if (pixel === 0) continue;
        x0 = Math.min(x, x0);
        x1 = Math.max(x, x1);
        y0 = Math.min(y, y0);
        y1 = Math.max(y, y1);
      }
    if (
      x1 === 0 ||
      [x0, y0, width - 1 - x1, height - 1 - y1].some((n) => n < 2)
    )
      throw Error("Check atlas bounds for " + kind + "/" + name);
    const crop = {
      left: left + x0 - 1,
      top: top + y0 - 1,
      width: x1 - x0 + 3,
      height: y1 - y0 + 3,
    };
    const layers = await sharp(full.data, {
      raw: { width: full.info.width, height: full.info.height, channels: 4 },
    })
      .extract(crop)
      .webp({ quality: 93, alphaQuality: 93, smartSubsample: true })
      .toBuffer();
    const snap = (x) => Math.round(x * 100) / 100;
    const part = {
      src: encode(layers),
      x: snap(slot.x + ((x0 - 1) * slot.w) / width),
      y: snap(slot.y + ((y0 - 1) * slot.h) / height),
      w: snap((crop.width * slot.w) / width),
      h: snap((crop.height * slot.h) / height),
      px: snap(slot.px),
      py: snap(slot.py),
    };
    output.parts[name] = part;
  }
  for (const k of order) {
    const p = output.parts[k];
    if (!p) continue;
    const converted = await sharp(Buffer.from(p.src.split(",")[1], "base64"))
      .resize(Math.round(p.w), Math.round(p.h))
      .png()
      .toBuffer();
    preview.push({
      input: converted,
      left: Math.round(p.x),
      top: Math.round(p.y),
    });
  }
  await sharp({
    create: { width: stage, height: 720, channels: 4, background: "#decaa9" },
  })
    .composite(preview)
    .png()
    .toFile("prints/" + kind + "-test.png");
  if (output.background) {
    const filename = path.join(process.env.F, "cast-" + kind + ".js");
    const script =
      "(window.feltCast ||= {})[" +
      JSON.stringify(kind) +
      "] = " +
      JSON.stringify(output) +
      ";\n";
    fs.writeFileSync(filename, script);
    console.log(kind, script.length, Object.keys(output.parts).length);
  }
}
(async () => {
  for (const name of process.argv.slice(2)) await print(name);
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
