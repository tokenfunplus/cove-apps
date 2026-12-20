"use strict";
const leftCodes = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
const parityCodes = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
];
const invertBits = (s) => s.replace(/[01]/g, (c) => (c === "1" ? "0" : "1"));
const rightCodes = leftCodes.map(invertBits);
const evenCodes = rightCodes.map((s) => [...s].reverse().join(""));
function decodeEAN(bits) {
  const half = bits.length === 95 ? 6 : bits.length === 67 ? 4 : 0;
  if (
    !half ||
    !bits.startsWith("101") ||
    !bits.endsWith("101") ||
    bits.slice(3 + 7 * half, 8 + 7 * half) !== "01010"
  )
    return;
  let left = "",
    right = "",
    pattern = "";
  for (let i = 0; i < half; i++) {
    const l = bits.slice(3 + 7 * i, 10 + 7 * i),
      r = bits.slice(8 + 7 * (half + i), 15 + 7 * (half + i));
    const normal = leftCodes.indexOf(l),
      even = evenCodes.indexOf(l),
      digit = rightCodes.indexOf(r);
    if (digit < 0 || (normal < 0 && (even < 0 || half === 4))) return;
    pattern += normal >= 0 ? "L" : "G";
    left += Math.max(normal, even);
    right += digit;
  }
  const first = half === 4 ? "" : parityCodes.indexOf(pattern);
  if (first === -1) return;
  const code = first + left + right;
  if (
    [...code]
      .reverse()
      .reduce((s, c, i) => s + Number(c) * (i % 2 ? 3 : 1), 0) %
      10 ===
    0
  )
    return code;
}
function scanLine(line) {
  const min = Math.min(...line),
    max = Math.max(...line);
  if (max - min < 55) return;
  for (const ratio of [0.5, 0.35, 0.65]) {
    const starts = [0],
      threshold = min + (max - min) * ratio;
    for (let x = 1; x < line.length; x++)
      if (line[x] < threshold !== line[x - 1] < threshold) starts.push(x);
    starts.push(line.length);
    for (let i = 0; i < starts.length - 43; i++) {
      if (line[starts[i]] >= threshold) continue;
      for (const [runs, width] of [
        [59, 95],
        [43, 67],
      ]) {
        const pitch = (starts[i + runs] - starts[i]) / width;
        if (!(pitch >= 1) || (i > 0 && starts[i] - starts[i - 1] < pitch * 3))
          continue;
        let bits = "";
        for (let j = 0; j < width; j++)
          bits +=
            line[Math.floor(starts[i] + (j + 0.5) * pitch)] < threshold
              ? "1"
              : "0";
        const code = decodeEAN(bits) || decodeEAN([...bits].reverse().join(""));
        if (code) return code;
      }
    }
  }
}
async function scanImage(file) {
  if (
    !file ||
    file.size > 12 * 1024 * 1024 ||
    !/^image\/(jpeg|png|webp)$/.test(file.type)
  )
    throw Error("Choose a PNG, WebP or JPEG up to 12 MiB.");
  const img = await createImageBitmap(file);
  try {
    const c = document.createElement("canvas"),
      scale = Math.min(1, 2000 / Math.max(img.width, img.height));
    c.width = img.width * scale;
    c.height = img.height * scale;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, c.width, c.height);
    for (const horizontal of [true, false])
      for (let i = 1; i < 40; i++) {
        const pixels = horizontal
          ? ctx.getImageData(0, Math.floor((c.height * i) / 40), c.width, 1)
          : ctx.getImageData(Math.floor((c.width * i) / 40), 0, 1, c.height);
        const result = scanLine(
          Array.from(
            { length: pixels.data.length / 4 },
            (_, j) => pixels.data[j * 4 + 1],
          ),
        );
        if (result) return result;
      }
    throw Error(
      "Unable to read the barcode. Try a sharp, straight photo or type the number.",
    );
  } finally {
    img.close();
  }
}
// UPC-A and EAN-13 can be the same GTIN with different zero padding.
// Short private codes keep their exact representation.
const barcodeKey = code => /^\d{12,14}$/.test(code) ? code.padStart(14,"0") : code;
const byBarcode = new Map(packagedProducts.map(row=>[row[0],row]));
function packagedFood(id) {
  if (!id?.startsWith("gtin-")) return;
  const row=byBarcode.get(id.slice(5));
  if (!row) return;
  const [code,fdc,name,serving,...amounts]=row;
  return {id,code,fdc,name,serving,measure:{unit:"serving",each:serving},
    parts:[["1 serving",serving]],...Object.fromEntries(keys.map((k,i)=>[k,amounts[i]??null]))};
}
function productMatch(code) {
  const key=barcodeKey(code);
  return types("food").find(x=>x.code && barcodeKey(x.code)===key) || packagedFood("gtin-"+key);
}
act.quickBarcode = () => {
  choosing=false;
  act.scan();
};
foodExtras = () => btn("scan", "Barcode");
act.scan = () =>
  modal(
    "Offline barcode",
    reminder(
      "Choose a straight, close photo of EAN-13, EAN-8 or UPC-A bars. Your foods come first, then 4,096 USDA products. Check the package before saving.",
    ) +
      '<input id="bars" aria-label="Barcode photo" type="file" accept="image/png,image/jpeg,image/webp">' +
      btn("scanBars", "Read picture") +
      field("digits", "Confirm barcode"),
    btn("lookup", "Look up", "primary"),
  );
act.scanBars = async () => {
  const t = $("digits");
  t.value = await scanImage($("bars").files[0]);
  $("issue").textContent = "";
};
act.lookup = () => {
  const code = val("digits");
  if (!/^\d{6,18}$/.test(code)) throw Error("Use 6–18 digits.");
  const found = productMatch(code);
  if (found) act.portion(found.id);
  else {
    productSuggestion = { code };
    act.custom("");
    $("issue").textContent = "New barcode. Add a food name to save it.";
  }
};
