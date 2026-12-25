const fs = require("node:fs"),
  path = require("node:path"),
  sharp = require("sharp");
async function printProofs(shots, dir) {
  const thumbs = [];
  for (const shot of shots) {
    const img = await sharp(Buffer.from(shot.split(",")[1], "base64"))
      .resize(288)
      .jpeg({ quality: 79 })
      .toBuffer();
    thumbs.push("data:image/jpeg;base64," + img.toString("base64"));
  }
  fs.writeFileSync(
    path.join(dir, "proofs.js"),
    "window.proofs=" + JSON.stringify(thumbs) + ";window.embeddedFox=[];\n",
  );
  for (let i = 0; i < shots.length; i += 4)
    fs.writeFileSync(
      path.join(dir, "strip-" + i + ".js"),
      "Object.assign(window.embeddedFox," +
        JSON.stringify(
          Object.fromEntries(
            shots.slice(i, i + 4).map((url, k) => [i + k, url]),
          ),
        ) +
        ");\n",
    );
}
module.exports = printProofs;
