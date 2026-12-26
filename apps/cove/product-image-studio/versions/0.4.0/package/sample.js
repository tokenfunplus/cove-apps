// A transparent illustration to try the controls without importing a personal photo.
export function sampleBottle() {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");

  function bands(...colors) {
    const gradient = ctx.createLinearGradient(28, 0, 772, 0);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function shape(path, fill) {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  }
  function box(x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function type(text, size, y, family = "Arial") {
    ctx.fillStyle = "#392517";
    ctx.font = size + "px " + family;
    ctx.textAlign = "center";
    ctx.fillText(text, 400, y);
  }
  const glass = bands("#3c1b0b", "#b65d22", "#f6a552", "#d97122", "#cd580c", "#883605", "#371303", "#572207");
  const shoulder = "M272 194 H528 V250 C528 329 770 310 770 500 V1180 Q770 1256 706 1263 Q400 1282 94 1263 Q30 1256 30 1180 V500 C30 310 272 329 272 250 Z";
  shape(shoulder, glass);
  ctx.save();
  ctx.clip(new Path2D(shoulder));
  const shade = ctx.createLinearGradient(0, 245, 0, 1268);
  for (const [y, color] of [[0,"#230b00ee"], [.06,"#5817006b"], [.16,"#e5914b33"], [.28,"#310e0055"], [.84,"#42130244"], [.94,"#270e00ab"], [.972,"#e66c3233"], [1,"#1b0600ef"]]) shade.addColorStop(y, color);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 200, 800, 1080);
  shape("M72 541 Q65 350 318 330 Q133 385 158 522 Z", "#ffe6ae55");
  shape("M85 484 Q97 370 225 360 Q138 400 144 474 Z", "#fff4d5b0");
  shape("M665 384 Q732 391 735 482 H693 Z", "#ffdbac4a");
  box(80, 473, 75, 699, 18, "#ffe6cf55");
  box(105, 468, 10, 745, 5, "#ffdf9850");
  box(705, 458, 15, 730, 8, "#ffefcb70");
  shape("M38 1170 Q65 1235 399 1225 Q700 1230 765 1170 Q727 1250 400 1255 Q60 1248 38 1170", "#ffa52e80");
  const paper = bands("#b4a590", "#e1d6be", "#fbf1d9", "#fcf3dc", "#f9efd5", "#ebdfc9", "#d6c4ac", "#9b8d78");
  shape("M29 531 Q400 543 771 531 V1084 Q400 1109 29 1084 Z", paper);
  ctx.restore();
  const cap = ctx.createLinearGradient(245, 0, 560, 0);
  ["#100f0f","#4e4740","#29241d","#1b1917","#151412","#181719","#080604","#242320"].forEach((color, i) => cap.addColorStop(i / 7, color));
  box(251, 151, 298, 100, 15, cap);
  box(235, 204, 330, 37, 14, cap);
  box(231, 13, 338, 188, 27, cap);
  for (let x = 241; x < 561; x += 6) box(x, 33, 3, 148, 1.5, "#00000055");
  box(240, 187, 320, 5, 2, "#10090099");
  box(251, 211, 298, 4, 2, "#ffffee33");
  type("B O T A N I C A L   S T U D I O", 18, 623);
  type("CALA", 117, 763, "Georgia");
  ctx.fillStyle = "#bb511e";
  ctx.beginPath();
  ctx.arc(400, 885, 73, Math.PI, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) box(328 + 8*i, 890 + 11*i, 144 - 16*i, 6, 3, "#bb511e");
  type("C E D A R   /   0 3", 23, 1006);
  type("Bath oil    •    100 ml", 22, 1045, "Georgia");
  return canvas;
}
