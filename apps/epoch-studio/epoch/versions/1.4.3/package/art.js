function layer(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function painter(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function shape(color, points) {
    // Rasterize each row on the sprite grid to keep even the edges crisp.
    for (let y = 0; y < canvas.height; y++) {
      const crosses = [];
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i];
        const [x2, y2] = points[(i + 1) % points.length];
        if ((y1 > y + 0.5) !== (y2 > y + 0.5)) {
          crosses.push(x1 + (x2 - x1) * (y + 0.5 - y1) / (y2 - y1));
        }
      }
      crosses.sort((a, b) => a - b);
      for (let i = 0; i < crosses.length; i += 2) {
        const start = Math.round(crosses[i]);
        rect(color, start, y, Math.round(crosses[i + 1]) - start, 1);
      }
    }
  }

  return {ctx, rect, shape};
}

function shade(color, black) {
  const channels = color.match(/[a-f\d]{2}/gi);
  return "#" + channels.map(channel => {
    const value = parseInt(channel, 16);
    const mixed = black >= 0 ? value * (1 - black) : value + (255 - value) * -black;
    return Math.round(mixed).toString(16).padStart(2, "0");
  }).join("");
}

export function logo() {
  const canvas = layer(16, 16);
  const {rect} = painter(canvas);
  const pixels = [
    "  xxxxxxxxxxxx  ", " xxxxxxxxxxxxxx ", "xxx          xxx", "xxx xxxxxxxx xxx",
    "xxx  xxxxxx  xxx", "xxx   xxxx   xxx", "xxx    xx    xxx", "xxx   xxxx   xxx",
    "xxx   xxxx   xxx", "xxx    xx    xxx", "xxx   xxxx   xxx", "xxx  xxxxxx  xxx",
    "xxx xxxxxxxx xxx", "xxx          xxx", " xxxxxxxxxxxxxx ", "  xxxxxxxxxxxx  "
  ];
  pixels.forEach((line, y) => [...line].forEach((pixel, x) => {
    if (pixel === "x") rect("#d5ed9b", x, y, 1, 1);
  }));
  return canvas;
}

export function portrait(guest) {
  const canvas = layer(32, 32);
  const {rect, shape} = painter(canvas);
  const [, , skin, hair, cloth, style] = guest.art;
  const ink = "#24202a";
  const skinShadow = shade(skin, 0.24);
  const skinLight = shade(skin, -0.12);
  const hairLight = shade(hair, -0.22);
  const clothLight = shade(cloth, -0.22);
  const linen = "#e8d4aa";
  const gold = "#e4b96c";

  shape(ink, [[3,32],[4,27],[9,23],[11,22],[7,19],[6,10],[8,5],[12,3],[20,3],[24,6],[26,12],[24,21],[21,23],[27,25],[30,29],[30,32]]);
  shape(cloth, [[4,32],[5,27],[12,23],[20,22],[27,26],[29,29],[29,32]]);
  shape(clothLight, [[5,30],[6,27],[12,24],[15,25],[12,32],[7,32],[8,29]]);
  rect(shade(cloth, 0.32), 24, 28, 2, 4);
  rect(skinShadow, 13, 19, 7, 6);
  shape(linen, [[11,23],[15,24],[19,24],[22,23],[20,26],[17,29],[14,27]]);
  shape(hair, [[7,11],[9,6],[13,4],[20,4],[23,7],[25,11],[24,20],[21,22],[9,22],[7,17]]);
  shape(skinShadow, [[10,11],[13,8],[19,8],[22,11],[23,16],[21,20],[19,23],[14,23],[10,20],[9,15]]);
  shape(skin, [[11,11],[14,8],[19,9],[21,12],[21,18],[19,21],[15,22],[12,20],[11,17]]);
  rect(skinLight, 12, 12, 6, 2);
  rect(skinLight, 15, 15, 2, 3);
  rect(skin, 9, 15, 2, 3);
  rect(skinShadow, 22, 15, 2, 3);
  rect(hair, 11, 13, 3, 1);
  rect(hair, 18, 13, 3, 1);
  rect(ink, 13, 15, 1, 1);
  rect(ink, 19, 15, 1, 1);
  rect(skinShadow, 16, 17, 2, 1);
  rect(shade(skin, 0.44), 15, 20, 4, 1);

  switch (style) {
    case "rolls":
      shape(hair, [[7,10],[10,5],[14,4],[17,6],[19,4],[23,6],[25,10],[25,19],[22,21],[21,15],[21,10],[17,8],[13,10],[11,15],[10,20],[7,18]]);
      shape(hairLight, [[8,11],[11,7],[14,6],[13,8],[10,11],[9,16],[8,17]]);
      shape(hairLight, [[19,6],[23,8],[24,10],[24,16],[23,17],[22,10]]);
      rect("#b08bc7", 7, 17, 3, 2);
      rect("#b08bc7", 23, 17, 2, 2);
      rect(linen, 13, 24, 8, 2);
      rect(gold, 16, 27, 2, 3);
      break;
    case "diadem":
      rect(hair, 7, 10, 4, 13);
      rect(hair, 22, 10, 4, 13);
      rect(hairLight, 8, 12, 1, 9);
      rect(gold, 9, 9, 15, 2);
      rect("#fff1ab", 15, 7, 3, 3);
      rect("#4e8c87", 16, 8, 1, 2);
      rect(gold, 10, 18, 2, 3);
      rect(gold, 22, 18, 2, 3);
      rect(gold, 11, 25, 12, 2);
      rect("#afd4a4", 15, 27, 5, 2);
      break;
    case "sage":
    case "silver":
    case "bald":
    case "beard": {
      const beard = {sage:"#5a453a", silver:"#b9aba2", bald:"#b39e94", beard:"#d2c6b7"}[style];
      if (style === "bald" || style === "beard") {
        shape(skin, [[9,11],[10,7],[14,5],[20,5],[22,8],[22,12]]);
        rect(skinLight, 12, 7, 7, 2);
        rect(hair, 8, 10, 2, 6);
        rect(hair, 22, 10, 2, 6);
      } else {
        const cap = style === "sage" ? "#3a3937" : "#713e45";
        shape(cap, [[6,11],[7,7],[11,5],[13,2],[19,2],[22,5],[25,8],[25,11]]);
        rect(shade(cap, -0.2), 9, 6, 11, 2);
        rect(ink, 8, 10, 16, 1);
      }
      shape(beard, [[10,17],[13,18],[16,17],[20,17],[22,16],[22,22],[20,26],[17,style === "bald" ? 27 : 31],[13,28],[11,24]]);
      rect(shade(beard, 0.27), 15, 20, 5, 1);
      shape(shade(beard, 0.2), [[19,21],[21,20],[20,25],[17,29],[18,24]]);
      rect(shade(beard, -0.1), 13, 22, 1, 4);
      break;
    }
    case "long":
      shape(hair, [[6,26],[7,9],[10,5],[16,4],[17,7],[21,5],[24,8],[26,27],[22,27],[21,18],[21,12],[17,8],[12,10],[11,17],[10,26]]);
      rect(hairLight, 8, 11, 1, 13);
      rect(hairLight, 23, 10, 2, 12);
      shape("#dda5a1", [[10,24],[16,26],[20,25],[17,30],[13,29]]);
      rect("#deb27f", 17, 29, 9, 2);
      break;
    case "turban":
      shape("#ddc59c", [[6,12],[6,8],[10,4],[17,3],[23,5],[26,9],[25,12],[20,10],[15,10],[10,13]]);
      rect("#faf0d1", 9, 7, 13, 2);
      rect("#ad916c", 7, 10, 8, 1);
      shape(hair, [[11,17],[13,19],[16,18],[20,18],[22,16],[22,21],[19,25],[15,25],[12,23]]);
      rect(skinShadow, 16, 20, 3, 1);
      break;
    case "official":
      shape(hair, [[2,12],[2,9],[8,10],[9,5],[12,3],[20,3],[23,6],[24,10],[30,9],[30,12]]);
      rect(hairLight, 11, 5, 9, 2);
      rect(gold, 15, 27, 4, 4);
      break;
    case "ruff":
      shape(skin, [[10,12],[11,7],[15,5],[20,6],[22,11]]);
      rect(hair, 8, 10, 2, 10);
      rect(hair, 22, 11, 2, 9);
      rect(hair, 14, 18, 6, 1);
      shape(hair, [[14,21],[20,21],[18,24],[16,24]]);
      rect(linen, 9, 24, 15, 3);
      for (let x = 10; x < 24; x += 3) rect("#b4a698", x, 25, 1, 2);
      break;
    case "bonnet":
      shape("#e8d8b9", [[6,18],[6,10],[10,6],[10,4],[19,4],[24,8],[26,13],[23,18],[22,11],[19,8],[13,8],[10,12],[9,19]]);
      rect("#fff0cc", 8, 9, 5, 2);
      rect("#d99a83", 9, 8, 2, 3);
      rect(hair, 10, 11, 3, 2);
      rect(linen, 10, 19, 2, 5);
      rect(linen, 21, 19, 2, 4);
      break;
    case "wrap":
      shape("#536f87", [[7,12],[7,7],[10,4],[21,4],[25,8],[25,12],[19,10],[14,10],[9,13]]);
      rect("#889bae", 9, 7, 14, 2);
      rect("#31495e", 8, 10, 12, 1);
      rect("#8ba7a5", 7, 27, 3, 1);
      rect("#8ba7a5", 21, 28, 5, 1);
      rect("#8ba7a5", 9, 30, 6, 1);
      break;
    case "swept":
      shape(hair, [[6,12],[7,7],[11,4],[15,2],[20,3],[25,6],[26,12],[24,18],[22,18],[22,10],[19,7],[16,10],[11,11],[10,18],[7,17]]);
      shape("#a29aa0", [[8,9],[13,5],[17,3],[20,4],[16,6],[12,9],[9,13]]);
      rect("#88838f", 9, 16, 2, 4);
      rect("#88838f", 22, 15, 2, 5);
      rect(ink, 15, 26, 5, 1);
      break;
    case "bun":
      shape(hair, [[8,12],[8,7],[11,4],[13,2],[18,2],[21,5],[24,7],[23,12],[20,10],[17,8],[13,10],[10,14]]);
      rect(hairLight, 11, 5, 6, 2);
      rect(linen, 13, 24, 8, 2);
      rect(clothLight, 16, 27, 2, 5);
      break;
    case "wild":
      shape(hair, [[5,15],[6,12],[4,10],[7,8],[6,6],[10,6],[9,4],[13,5],[15,3],[18,5],[21,4],[24,6],[26,6],[25,9],[28,10],[25,13],[26,16],[23,18],[22,12],[19,9],[14,9],[10,11],[9,17]]);
      rect("#eee3c9", 7, 9, 6, 1);
      rect("#eee3c9", 20, 7, 5, 1);
      shape(hair, [[11,20],[13,18],[16,18],[17,19],[19,18],[21,18],[22,20],[19,21],[16,20]]);
      break;
    case "flowers":
      shape(hair, [[7,15],[7,8],[11,5],[13,2],[20,2],[23,5],[26,9],[25,16],[22,17],[21,11],[17,8],[13,10],[10,16]]);
      rect("#7c3c45", 10, 5, 12, 3);
      rect("#e87672", 11, 4, 4, 3);
      rect("#e87672", 19, 4, 4, 3);
      rect("#f2a17e", 13, 4, 1, 1);
      rect("#f2a17e", 20, 5, 1, 1);
      rect(ink, 12, 13, 9, 1);
      rect(gold, 10, 18, 2, 3);
      rect(gold, 22, 18, 2, 3);
      rect("#ec9e77", 14, 20, 6, 1);
      rect(gold, 8, 26, 2, 4);
      rect(gold, 24, 28, 3, 2);
      break;
  }

  return canvas;
}

function arch(rect, x, y, color, opening) {
  rect(color, x + 18, y, 46, 3);
  rect(color, x + 11, y + 3, 60, 4);
  rect(color, x + 6, y + 7, 70, 5);
  rect(color, x + 3, y + 12, 76, 9);
  rect(color, x, y + 21, 82, 72);
  if (!opening) return;
  rect(opening, x + 19, y + 3, 44, 4);
  rect(opening, x + 13, y + 7, 56, 5);
  rect(opening, x + 8, y + 12, 66, 9);
  rect(opening, x + 4, y + 21, 74, 69);
}

export function room(guest) {
  const canvas = layer(400, 148);
  const {rect, shape} = painter(canvas);
  const [back, accent] = guest.art;
  const wall = shade(back, 0.48);
  const dark = shade(back, 0.75);
  const trim = shade(accent, 0.61);
  const lit = shade(accent, 0.43);

  rect(wall, 0, 0, 400, 148);
  rect(trim, 0, 12, 400, 1);
  rect(dark, 0, 14, 400, 4);
  rect(dark, 0, 115, 400, 10);
  rect(lit, 0, 121, 400, 2);
  rect(trim, 0, 125, 400, 23);
  for (let y = 130; y < 148; y += 6) rect(wall, 0, y, 400, 1);
  for (let x = 11; x < 400; x += 32) {
    rect(dark, x, 125, 1, 5);
    rect(dark, x + 12, 131, 1, 5);
    rect(dark, x + 4, 137, 1, 5);
  }

  for (const x of [10, 129, 325]) {
    rect(dark, x, 26, 63, 91);
    rect(trim, x + 2, 27, 1, 87);
    rect(trim, x + 60, 27, 1, 87);
    rect(lit, x, 25, 63, 2);
    for (const y of [44, 64, 84, 104]) {
      rect(lit, x + 2, y, 59, 2);
      rect(wall, x + 3, y + 2, 57, 2);
      for (let n = 0; n < 11; n++) {
        const height = 5 + ((x + y + n * 19) % 11);
        const spine = [trim, "#66513f", "#77524e", "#536467", shade(back, -0.15)][(y + n * 3) % 5];
        rect(spine, x + 5 + 5 * n, y - height, 3 + n % 2, height);
        if (n % 2 === 0) rect(shade(spine, -0.17), x + 5 + 5 * n, y - height + 2, 3, 1);
      }
    }
  }

  arch(rect, 231, 16, dark, trim);
  arch(rect, 233, 19, lit, "#333747");
  arch(rect, 235, 22, "#2e2838", "#555369");
  const sky = ["#59566d","#615671","#735b70","#8b6677","#a17a82","#ae8382"];
  sky.forEach((color, i) => rect(color, 239, 46 + i * 7, 74, 7));
  rect("#f4cc95", 287, 42, 8, 8);
  rect("#f4cc95", 288, 41, 6, 10);
  rect("#615671", 291, 41, 5, 5);
  for (const [x,y] of [[245,50],[263,39],[270,53],[280,35],[303,59],[255,62],[299,53]]) rect("#d7b99f",x,y,1,1);
  shape("#454356", [[239,94],[239,78],[248,72],[264,84],[276,75],[286,81],[300,72],[313,78],[313,94]]);
  shape("#363949", [[239,106],[239,90],[251,82],[261,92],[269,88],[280,96],[293,85],[301,89],[313,84],[313,112],[239,112]]);
  rect(dark, 275, 24, 3, 89);
  rect(dark, 239, 69, 74, 2);
  rect(lit, 231, 112, 89, 3);
  rect(dark, 229, 115, 93, 3);

  // Lamp, sidetable, chair, and scattered books.
  shape("#60483e", [[206,101],[208,87],[214,78],[228,76],[239,81],[240,100],[247,116],[220,124],[197,113]]);
  shape("#986c52", [[210,98],[212,85],[222,80],[233,82],[235,94],[227,99]]);
  rect("#583c38", 335, 106, 32, 3);
  rect("#865c48", 337, 109, 28, 3);
  rect(dark, 340, 112, 3, 12);
  rect(dark, 359, 112, 3, 12);
  rect("#b49167", 352, 91, 2, 14);
  rect("#c8a46a", 348, 104, 10, 2);
  shape("#d59e67", [[342,92],[346,81],[360,81],[364,92]]);
  shape("#f2c288", [[344,91],[348,82],[356,82],[359,91]]);
  rect("#fbe0a2", 345, 91, 18, 1);
  rect("#ae886d", 175, 119, 30, 3);
  rect("#6c4d54", 177, 115, 24, 3);
  rect("#d3b089", 179, 116, 19, 1);
  rect("#5f7373", 173, 111, 23, 4);
  rect("#d2ae86", 175, 112, 19, 2);
  return canvas;
}
