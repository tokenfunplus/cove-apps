// Encore • storefronts in miniature. One painted atlas and two opaque batches per address.
window.Shop = (() => {
  "use strict";
  const T = THREE,
    { PI, cos, sin } = Math;
  // Masonry, millwork, canopy, piping, roof, lettering, roofline, door bay.
  const styles = {
    gelato: ["#ffd3b7", "#316663", "#e3919b", "#fef4cf", "#62a8a0", "#fff4ca", 3.29, 0],
    seafood: ["#accfda", "#17384b", "#264d72", "#f5ecce", "#33546c", "#baf3fc", 3.18, 1.12],
    taco: ["#f39859", "#164a42", "#d14a35", "#f2ac36", "#af5131", "#ffe271", 3.16, -1.12],
    tea: ["#93b19a", "#224639", "#4f7862", "#eed3aa", "#3f6358", "#fff1bd", 3.41, 0],
    pizza: ["#b2563b", "#7f231d", "#c73725", "#ffebbc", "#7b342b", "#ffe693", 3.25, 1.12],
    chocolatier: ["#ca936c", "#4d2533", "#713548", "#edc780", "#663533", "#fddd9d", 3.37, -1.12],
    bistro: ["#d9bda1", "#19463e", "#883340", "#ffe9c3", "#414352", "#ffe3a6", 3.69, 1.12],
    bakery: ["#ddb387", "#8e502c", "#e49c3f", "#fff3d9", "#954330", "#fff7cd", 3.62, -1.12],
    cafe: ["#bf8266", "#274747", "#326d66", "#e0dcbd", "#324241", "#bdfff0", 3.54, 0],
    grill: ["#8a5141", "#292536", "#9b3034", "#e08c62", "#473239", "#ffb372", 3.77, -1.12],
    pasta: ["#eac58e", "#41583c", "#48643b", "#f8e6b6", "#ad4826", "#ffe2a7", 3.58, 0],
    noodle: ["#b1634e", "#632821", "#ba4135", "#f5c583", "#2e3345", "#ffde94", 3.73, 1.12],
  };
  const wall = [0, 0, 512, 512],
    roof = [512, 0, 512, 256],
    windowPane = [512, 256, 512, 256],
    sign = [0, 512, 1024, 192],
    plain = [832, 715, 156, 44];
  const ring = new T.TorusGeometry(0.435, 0.065, 6, 24),
    coin = new T.CylinderGeometry(0.5, 0.5, 1, 32),
    port = new T.CircleGeometry(0.5, 32),
    cone = new T.CylinderGeometry(0.5, 0.025, 1, 16),
    dome = new T.SphereGeometry(0.5, 16, 8, 0, PI * 2, 0, PI / 2),
    cube = new T.BoxGeometry(),
    ball = new T.SphereGeometry(0.5, 10, 7),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    pot = new T.CylinderGeometry(0.5, 0.36, 1, 12),
    leaf = new T.IcosahedronGeometry(0.5, 0);
  function make(type, name, seed = 1, night = false) {
    if (!Object.hasOwn(styles, type)) type = "bistro";
    const group = new T.Group(),
      [stone, wood, fabric, piping, slate, neon, H, door] = styles[type];
    const warm = "#f0d4a7",
      gold = "#c49353",
      iron = "#292831",
      dark = "#201c25";
    const bakery = type === "bakery",
      bistro = type === "bistro",
      noodle = type === "noodle",
      pasta = type === "pasta",
      grill = type === "grill",
      cafe = type === "cafe";
    const gelato = type === "gelato",
      seafood = type === "seafood",
      taco = type === "taco",
      tea = type === "tea",
      pizza = type === "pizza",
      chocolate = type === "chocolatier";
    const market = gelato || seafood || taco || tea || pizza || chocolate;
    const sorbet = ["#d1db8c", "#fed7a7", "#fc8796", "#fff4e1", "#9ccbbe", "#ad7256"];
    const candies = ["#632918", "#76362b", "#fff2c8", "#442524", "#b96640"];
    const garland = ["#dd4b58", "#f5bc2b", "#318f81", "#fc7d40", "#805baf"];
    const lattice = [0, 707, 454, 59],
      loft = [462, 707, 109, 60],
      entrance = [575, 707, 57, 60];
    let s = String(seed)
      .split("")
      .reduce((n, v) => (Math.imul(31, n) + v.charCodeAt(0)) | 0, 942);
    const random = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 768;
    const c = canvas.getContext("2d");
    function rect(x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function dot(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
    }
    function glow(x, y, r, color) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, "rgba(255,153,47,0)");
      rect(x - r, y - r, r * 2, r * 2, g);
    }
    function tile(region, fn) {
      const [x, y, w, h] = region;
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      fn();
      c.restore();
    }
    rect(0, 0, 1024, 768, "#fff");
    tile(wall, () => {
      const stucco = bistro || pasta || gelato || taco || tea;
      rect(0, 0, 512, 512, stone);
      const rise = stucco ? 50 : 15;
      for (let j = 0; j < 512 / rise; j++)
        for (let x = -rise * (j % 2); x < 512; x += rise * 2) {
          const y = j * rise;
          rect(x, y, rise * 2, rise, random() > 0.5 ? "#381b1922" : "#fff1d319");
          rect(x, y, rise * 2, 1, "#412e2b5e");
          rect(x, y, 1, rise, "#150d0d40");
          rect(x, y + 1, rise * 2, 1.3, "#fff3d851");
        }
      if (seafood) {
        rect(0, 0, 512, 512, stone);
        for (let y = 0; y < 512; y += 22) {
          rect(0, y, 512, 3, "#13384a62");
          rect(0, y + 3, 512, 2, "#fdf8dcd9");
          rect(0, y + 5, 512, 15, random() > 0.5 ? "#efffff33" : "#15456b25");
        }
      }
      if (chocolate || tea) {
        for (let x = 0; x < 512; x += 16) {
          rect(x, 0, 1, 512, "#eac3997a");
          rect(x + 2, 0, 3, 512, "#34171f3b");
        }
      }
      for (let i = 0; i < 16500; i++)
        rect(random() * 512, random() * 512, random() * 3, 0.6 + random(), i % 2 ? "#fffcd13f" : "#431d1835");
      const shadow = c.createLinearGradient(0, 0, 0, 512);
      for (const [v, col] of [
        [0, "#21191daf"],
        [0.115, "#18131704"],
        [0.58, "#17141b15"],
        [1, "#21162686"],
      ])
        shadow.addColorStop(v, col);
      rect(0, 0, 512, 512, shadow);
      if (night) for (let i = 0; i < 3; i++) glow(99 + i * 157, 233, 153, "#ffb957b3");
    });
    tile(roof, () => {
      rect(0, 0, 512, 256, slate);
      for (let j = 0; j < 12; j++)
        for (let i = -1; i < 17; i++) {
          const x = i * 32 + (j % 2) * 16,
            y = j * 22;
          rect(x, y, 31, 22, random() > 0.5 ? "#00000020" : "#ffe2d220");
          rect(x, y + 19, 32, 3, "#100b1673");
          rect(x, y + 1, 31, 2, "#ffe1c83d");
          rect(x, y, 1.3, 22, "#110b152f");
        }
    });
    // A narrow band of decorative tile occupies the free strip of the shared atlas.
    tile(lattice, () => {
      rect(0, 0, 780, 58, wood);
      for (let i = 0; i < 14; i++) {
        const x = 28 + i * 56;
        rect(x - 27, 1, 54, 56, taco ? "#fbdc91" : warm);
        c.save();
        c.translate(x, 29);
        c.rotate(PI / 4);
        rect(-18, -18, 36, 36, taco ? "#218277" : fabric);
        for (const d of [-1, 1]) for (const k of [-1, 1]) dot(17 * d, 17 * k, 4, gold);
        rect(-9, -9, 18, 18, piping);
        dot(0, 0, 5, taco ? "#a63126" : wood);
        c.restore();
      }
    });
    // Small upstairs rooms and a separate glazed doorway keep the displays at street level.
    tile(loft, () => {
      const sunset = c.createLinearGradient(0, 0, 0, 60);
      sunset.addColorStop(0, night ? "#64291a" : "#375667");
      sunset.addColorStop(0.61, night ? "#e09a4b" : "#71909b");
      sunset.addColorStop(1, "#362122");
      rect(0, 0, 109, 60, sunset);
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 8; i++) rect(53 + dir * (29 + i * 3), 3, 3, 54, i % 2 ? "#65251d" : "#974431");
        rect(53 + dir * 37, 6, 6, 49, "#ffe9b239");
      }
      rect(15, 48, 82, 4, "#42261c");
      for (let j = 0; j < 6; j++) rect(29 + j * 4, 47 - (j % 3) * 2, 3, 7, j % 2 ? "#a1693a" : "#4b3029");
      rect(61, 0, 1, 22, "#301b13");
      if (night) glow(61, 27, 32, "#ffde76e7");
      dot(61, 26, 4, night ? "#fff6ce" : "#c9bfa0");
      dot(61, 21, 6, "#49352e");
      rect(53, 22, 16, 3, "#bd7c4a");
    });
    tile(entrance, () => {
      const d = c.createLinearGradient(0, 0, 0, 60);
      d.addColorStop(0, "#251d29");
      d.addColorStop(0.52, night ? "#c5783b" : "#5e717c");
      d.addColorStop(1, "#41242a");
      rect(0, 0, 57, 60, d);
      for (let j = 0; j < 4; j++) rect(8 + j * 12, 6, 1.2, 52, "#f8f7ed35");
      if (night) glow(26, 18, 24, "#fddd8ccf");
      rect(0, 50, 57, 10, "#281d22");
      rect(0, 49, 57, 1, "#fff4c1a3");
      c.beginPath();
      c.moveTo(18, 39);
      c.lineTo(28, 31);
      c.lineTo(38, 39);
      c.strokeStyle = "#27201c";
      c.stroke();
      rect(16, 38, 24, 10, warm);
      rect(18, 39, 20, 8, wood);
      rect(20, 42, 16, 1.3, piping);
      rect(23, 44, 10, 1, piping);
    });
    function marketShelf(y, j) {
      for (let n = 0; n < 9; n++) {
        const x = 27 + 56 * n;
        rect(x - 22, y - 2, 44, 2, "#22151b7c");
        if (gelato) {
          const col = sorbet[(n + j) % sorbet.length];
          dot(x, y - 10, 16, col);
          dot(x + 9, y - 12, 12, col);
          dot(x - 9, y - 12, 11, col);
          dot(x - 3, y - 20, 4, "#fff8d49c");
          rect(x - 23, y - 9, 46, 10, "#aabfc5");
          rect(x - 24, y - 10, 48, 2, "#ffeab5");
          rect(x - 7, y - 15, 14, 9, "#fff5d8");
          rect(x - 5, y - 12, 10, 2, "#7e533c");
        } else if (seafood) {
          const scale = n % 2 ? "#8ebacf" : "#f39a77";
          c.fillStyle = scale;
          c.beginPath();
          c.moveTo(x + 10, y - 13);
          c.lineTo(x + 25, y - 24);
          c.lineTo(x + 25, y - 6);
          c.fill();
          c.beginPath();
          c.ellipse(x - 3, y - 14, 18, 10, 0, 0, PI * 2);
          c.fill();
          dot(x - 14, y - 16, 2.6, "#131819");
          for (let i = 0; i < 4; i++) rect(x - 4 + i * 4, y - 20, 1, 12, "#fcf0d0ad");
          rect(x - 20, y - 5, 39, 3, "#fdfde6");
        } else if (tea) {
          rect(x - 17, y - 29, 34, 28, n % 2 ? "#186158" : "#965033");
          rect(x - 18, y - 32, 36, 5, gold);
          rect(x - 10, y - 19, 20, 10, warm);
          rect(x - 6, y - 15, 12, 2, wood);
        } else if (taco) {
          c.fillStyle = "#ffce36";
          c.beginPath();
          c.arc(x, y - 4, 20, PI, 2 * PI);
          c.fill();
          for (let i = 0; i < 6; i++)
            dot(x - 16 + i * 6, y - 6 - random() * 5, 4, i % 2 ? "#d8311b" : "#458133");
          rect(x - 22, y - 4, 44, 3, warm);
        } else if (pizza) {
          dot(x, y - 19, 18, "#c66929");
          dot(x, y - 19, 15, "#ffc44e");
          for (let i = 0; i < 6; i++) dot(x + 10 * cos(i), y - 19 + 10 * sin(i), 3.8, "#b83521");
          dot(x, y - 19, 3, "#276e3c");
        } else {
          rect(x - 21, y - 22, 42, 22, "#5c281f");
          rect(x - 22, y - 24, 44, 5, "#ab6752");
          rect(x - 4, y - 24, 8, 24, gold);
          for (const d of [-1, 1]) dot(x + 5 * d, y - 27, 5, piping);
        }
      }
    }
    tile(windowPane, () => {
      // A pendant-lit bar seen through the glazing. Highlights layer over the shelves.
      const amber = c.createLinearGradient(0, 0, 0, 256);
      amber.addColorStop(0, "#482c30");
      amber.addColorStop(0.52, seafood ? "#49829a" : tea ? "#76805b" : night ? "#e99048" : "#b17f5c");
      amber.addColorStop(1, "#3b2022");
      rect(0, 0, 512, 256, amber);
      for (let j = 0; j < 3; j++) {
        const y = 94 + j * 44;
        rect(0, y, 512, 7, "#4a261ed9");
        rect(0, y, 512, 1, "#ffebc6b8");
        if (market) {
          marketShelf(y, j);
          continue;
        }
        const pastry = bakery || cafe || noodle;
        for (let i = 0; i < (pastry ? 9 : 25); i++) {
          const x = i * 21 + 6,
            w = 7 + random() * 9,
            h = random() * 16 + 8;
          if (pastry) {
            const px = i * 56 + 27;
            if (noodle || (cafe && j !== 2)) {
              c.fillStyle = noodle ? "#304152" : "#53211e";
              c.beginPath();
              c.ellipse(px, y - 18, 19, 18, 0, 0, PI);
              c.fill();
              c.fillStyle = noodle ? "#ffe6bd" : "#fff4d4";
              c.beginPath();
              c.ellipse(px, y - 20, 18, 17, 0, 0, PI);
              c.fill();
              rect(px - 16, y - 16, 32, 3, noodle ? "#394663" : "#9c6743");
              if (cafe) {
                c.beginPath();
                c.arc(px + 17, y - 14, 6, 0, PI * 2);
                c.strokeStyle = "#fff9eb";
                c.lineWidth = 3;
                c.stroke();
                rect(px - 23, y - 4, 46, 3, "#fef5dc");
              }
            } else if (j === 2 && i % 3 !== 0) {
              rect(px - 17, y - 19, 34, 18, "#752f1f");
              rect(px - 17, y - 15, 34, 5, "#f1b965");
              rect(px - 17, y - 22, 34, 6, "#ffefd7");
              dot(px, y - 25, 6, "#b42d25");
            } else {
              c.beginPath();
              c.ellipse(px, y - 11, 22, 12, 0, 0, PI * 2);
              c.fillStyle = "#843a17";
              c.fill();
              c.beginPath();
              c.ellipse(px, y - 13, 21, 10, 0, 0, PI * 2);
              c.fillStyle = "#dc7924";
              c.fill();
              for (const dx of [-9, 0, 9]) {
                c.beginPath();
                c.ellipse(px + dx, y - 16, 2.1, 6.8, 0.42, 0, PI * 2);
                c.fillStyle = "#fff0bc";
                c.fill();
              }
            }
          } else {
            const shade = ["#311b18b0", "#2a4036ab", "#754431c3", "#5821279c"][Math.floor(random() * 4)];
            rect(x, y - h, w, h, shade);
            rect(x + w * 0.31, y - h - 9, w * 0.38, 9, shade);
            rect(x + 2, y - h + 2, 1, h * 0.6, "#ffdc9090");
            rect(x + 2, y - 10, w - 4, 6, "#ffd2a299");
          }
        }
      }
      for (let i = 0; i < 3; i++) {
        const x = i * 169 + 59,
          y = i === 1 ? 93 : 81;
        glow(x, y + 12, 113, night ? "#ffd465ee" : "#ffce77ad");
        rect(x, 0, 2, y, "#1d1117");
        dot(x, y, 16, "#592f2c");
        rect(x - 21, y - 1, 42, 4, "#281924");
        c.shadowColor = "#fffebf";
        c.shadowBlur = 17;
        dot(x, y + 8, 9, "#ffffcc");
        c.shadowBlur = 0;
      }
      rect(0, 186, 512, 70, "#3d2122");
      rect(0, 186, 512, 6, "#e59b58");
      for (let i = 0; i < 5; i++) {
        const x = 34 + 103 * i;
        rect(x, 211, 6, 46, "#1c1218");
        rect(x - 21, 211, 48, 6, "#24151a");
      }
      for (const [x, w] of [
        [55, 48],
        [117, 14],
        [400, 27],
      ]) {
        c.fillStyle = night ? "#fff7d415" : "#c8eaff2b";
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + w, 0);
        c.lineTo(x + w - 110, 256);
        c.lineTo(x - 110, 256);
        c.fill();
      }
    });
    tile(sign, () => {
      rect(0, 0, 1024, 192, wood);
      rect(0, 0, 1024, 192, night ? "#07051aa0" : "#07051420");
      c.strokeStyle = gold;
      c.lineWidth = 3;
      c.strokeRect(14, 14, 996, 164);
      c.lineWidth = 1;
      c.strokeRect(21, 21, 982, 150);
      const text =
        String(name || type)
          .trim()
          .slice(0, 80) || type;
      const font =
        grill || noodle || cafe || taco || pizza || seafood
          ? "bold 108px sans-serif"
          : bakery || gelato || chocolate
            ? "italic bold 121px Georgia,serif"
            : "bold 115px Georgia,serif";
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = neon;
      c.shadowColor = neon;
      c.shadowBlur = night ? 19 : 3;
      c.fillText(text, 512, 100, 820);
      c.shadowBlur = night ? 2 : 0;
      c.fillStyle = night ? "#fff6dc" : neon;
      c.fillText(text, 512, 100, 820);
      for (const x of [63, 961]) {
        dot(x, 95, 6, neon);
        rect(x - 1, 61, 2, 68, neon);
        rect(x - 19, 94, 38, 2, neon);
      }
    });
    const menuTile = [644, 706, 49, 60];
    tile(menuTile, () => {
      rect(0, 0, 49, 60, tea ? "#224637" : grill ? "#2c2325" : "#252a2a");
      rect(2, 2, 45, 56, "#e5c484");
      rect(3, 3, 43, 54, "#262e29");
      c.font = "italic bold 11px Georgia";
      c.fillStyle = "#fff0bd";
      c.textAlign = "center";
      c.fillText(bistro ? "Menu" : grill ? "Grill" : tea ? "Tea" : "Cocoa", 24, 18, 36);
      for (let j = 0; j < 4; j++) {
        rect(9, 25 + j * 6, 9 + random() * 11, 1.6, "#f0e2c0");
        rect(34, 25 + j * 6, 5, 1.6, "#e9b370");
      }
      dot(24, 50, 2, "#ebc776");
    });
    tile(entrance, () => {
      if (bakery || pasta || seafood || grill || gelato) {
        rect(15, 33, 26, 15, "#392020");
        rect(16, 34, 24, 13, fabric);
        rect(18, 35, 20, 11, piping);
        c.textAlign = "center";
        c.font = "bold 7px sans-serif";
        c.fillStyle = wood;
        c.fillRect(21, 39, 14, 2);
      }
    });
    tile(plain, () => {
      rect(0, 0, 156, 44, "#faf6ef");
      for (let j = 0; j < 42; j++) {
        c.beginPath();
        c.moveTo(0, j);
        c.bezierCurveTo(49, j + 4 * random(), 89, j - 2, 156, j);
        c.strokeStyle = j % 4 ? "#824b2920" : "#6a432420";
        c.lineWidth = 0.46;
        c.stroke();
      }
    });
    // Profiles and shelves reflected in the top panes.
    tile(windowPane, () => {
      for (let j = 0; j < 3; j++) {
        const x = 170 * j;
        const edge = c.createLinearGradient(x, 0, x + 170, 0);
        for (const [t, col] of [
          [0, "#140b23be"],
          [0.14, "#20172b29"],
          [0.69, "#ffd28a07"],
          [1, "#2b16288f"],
        ])
          edge.addColorStop(t, col);
        rect(x, 0, 170, 256, edge);
        const upper = c.createLinearGradient(0, 0, 0, 256);
        upper.addColorStop(0, night ? "#290e2ad4" : "#283358af");
        upper.addColorStop(0.22, "#35283f60");
        upper.addColorStop(0.55, "#f5c59001");
        upper.addColorStop(1, "#210f1d62");
        rect(x, 0, 170, 256, upper);
        glow(x + 74, 138, 79, night ? "#ffca6c77" : "#f8d9a421");
      }
      for (let j = 0; j < 82; j++)
        rect(512 * random(), 186 + 17 * random(), 11 + random() * 40, 0.8, "#f5d1b249");
    });
    // Dark joints and light-catching bevels across plaster and slate.
    tile(roof, () => {
      for (let j = 0; j < 12; j++) {
        const row = c.createLinearGradient(0, j * 22, 0, j * 22 + 21);
        row.addColorStop(0, "#f3d1a935");
        row.addColorStop(0.19, "#1a10250b");
        row.addColorStop(1, "#160e20a1");
        rect(0, j * 22, 512, 21, row);
        for (let k = 0; k < 100; k++)
          rect(random() * 512, j * 22 + random() * 20, random() * 8, 0.7, "#efdab730");
      }
    });
    const map = new T.CanvasTexture(canvas);
    map.anisotropy = 3;
    map.colorSpace = T.SRGBColorSpace;
    const batches = [0, 1].map(() => ({ p: [], n: [], uv: [], color: [], ix: [] }));
    const v = new T.Vector3(),
      q = new T.Quaternion(),
      tint = new T.Color();
    function part(geo, x, y, z, w, h, d, color, uv = plain, lit = false, rx = 0, ry = 0, rz = 0) {
      const data = batches[+lit],
        start = data.p.length / 3,
        attr = geo.attributes;
      q.setFromEuler(new T.Euler(rx, ry, rz));
      tint.set(color);
      for (let i = 0; i < attr.position.count; i++) {
        v.fromBufferAttribute(attr.position, i);
        v.set(v.x * w, v.y * h, v.z * d).applyQuaternion(q);
        data.p.push(x + v.x, y + v.y, z + v.z);
        v.fromBufferAttribute(attr.normal, i);
        v.set(v.x / w, v.y / h, v.z / d)
          .normalize()
          .applyQuaternion(q);
        data.n.push(v.x, v.y, v.z);
        data.color.push(tint.r, tint.g, tint.b);
        data.uv.push(
          (uv[0] + 3 + attr.uv.getX(i) * (uv[2] - 6)) / 1024,
          1 - (uv[1] + 3 + (1 - attr.uv.getY(i)) * (uv[3] - 6)) / 768,
        );
      }
      if (geo.index) {
        for (const i of geo.index.array) data.ix.push(i + start);
      } else for (let i = 0; i < attr.position.count; i++) data.ix.push(start + i);
    }
    const box = (...args) => part(cube, ...args);
    function disc(x, y, z, w, h, d, color, lit = false, uv = plain) {
      part(coin, x, y, z, w, d, h, uv === plain ? color : wood, plain, lit, PI / 2);
      if (uv !== plain) part(port, x, y, z + d * 0.5 + 0.001, w, h, 0.01, color, uv, lit);
    }
    function hoop(x, y, z, w, h, d, color, lit = false) {
      part(ring, x, y, z, w, h, d, color, plain, lit);
    }
    // The small treats are solid models in front of the illustrated interior.
    function display(x) {
      box(x, 0.638, 0.197, 1.018, 0.169, 0.264, wood);
      box(x, 0.69, 0.209, 1.044, 0.052, 0.287, gold);
      box(x, 0.606, 0.333, 0.944, 0.078, 0.018, warm, lattice);
      if (gelato) {
        for (let i = 0; i < 4; i++) {
          const xx = x - 0.344 + 0.229 * i;
          box(xx, 0.773, 0.222, 0.211, 0.104, 0.17, "#aabcbc");
          for (let j = 0; j < 3; j++)
            part(
              ball,
              xx - 0.05 + j * 0.05,
              0.831 + 0.02 * sin(i + j),
              0.225,
              0.126,
              0.097,
              0.149,
              sorbet[(i + j + 2) % 6],
            );
          box(xx, 0.795, 0.315, 0.121, 0.065, 0.019, "#fff7de");
        }
      } else if (seafood) {
        for (let i = 0; i < 3; i++) {
          const xx = x - 0.294 + 0.294 * i;
          part(ball, xx, 0.732, 0.24, 0.303, 0.043, 0.16, warm);
          part(ball, xx, 0.801, 0.242, 0.212, 0.097, 0.103, i === 1 ? "#dd704e" : "#7498ab");
          part(leaf, xx + 0.099, 0.799, 0.242, 0.1, 0.121, 0.051, "#648097");
          part(leaf, xx - 0.063, 0.817, 0.29, 0.021, 0.021, 0.015, iron);
          part(leaf, xx - 0.111, 0.764, 0.29, 0.052, 0.038, 0.056, "#eace38");
        }
      } else if (tea) {
        for (let i = 0; i < 3; i++) {
          const xx = x - 0.286 + 0.286 * i;
          part(round, xx, 0.743, 0.215, 0.251, 0.023, 0.166, warm);
          part(pot, xx, 0.826, 0.212, 0.183, 0.152, 0.155, i % 2 ? stone : "#fff0d1");
          part(round, xx, 0.904, 0.212, 0.192, 0.013, 0.154, gold);
          hoop(xx + 0.089, 0.835, 0.214, 0.113, 0.094, 0.1, warm);
        }
      } else if (chocolate) {
        for (let j = 0; j < 2; j++) {
          const y = 0.739 + j * 0.191;
          box(x, y, 0.192, 0.92, 0.034, 0.173, gold);
          for (let i = 0; i < 5; i++) {
            const xx = x - 0.349 + i * 0.175;
            part(pot, xx, y + 0.042, 0.196, 0.126, 0.056, 0.105, "#683223");
            part(dome, xx, y + 0.071, 0.196, 0.131, 0.132, 0.126, candies[(i + j) % 5]);
            part(leaf, xx, y + 0.138, 0.196, 0.031, 0.028, 0.037, piping);
          }
        }
      } else if (taco) {
        for (let i = 0; i < 3; i++) {
          const xx = x - 0.295 + 0.295 * i;
          part(ball, xx, 0.747, 0.238, 0.291, 0.044, 0.201, warm);
          for (let j = 0; j < 6; j++)
            part(
              leaf,
              xx - 0.096 + 0.039 * j,
              0.829 + random() * 0.052,
              0.229,
              0.081,
              0.083,
              0.085,
              j % 2 ? "#b63522" : "#73973f",
            );
          part(dome, xx, 0.764, 0.272, 0.245, 0.191, 0.049, "#f8b537");
        }
      } else {
        part(round, x, 0.737, 0.218, 0.782, 0.044, 0.234, "#c89056");
        part(ball, x, 0.779, 0.213, 0.686, 0.074, 0.248, "#f0b44c");
        for (let i = 0; i < 5; i++)
          part(leaf, x - 0.253 + i * 0.126, 0.815, 0.226, 0.105, 0.023, 0.054, "#bb341b");
        box(x, 0.929, 0.127, 0.924, 0.022, 0.043, gold);
      }
    }
    function signature() {
      const cream = "#fff4d8",
        teal = "#2a787c",
        glow = night ? "#ffe9a2" : warm;
      const pane = loft;
      function molding(y, w, h, z, color) {
        box(0, y, z, w, h, 0.109, color);
      }
      function frame(x, y, w, h, grid = false) {
        box(x, y, 0.048, w + 0.093, h + 0.103, 0.087, wood);
        box(x, y, 0.097, w, h, 0.028, night ? "#ffe1b8" : "#f3ecdc", pane, true);
        for (let i = 1; i < (grid ? 4 : 2); i++)
          box(x - w / 2 + (i * w) / (grid ? 4 : 2), y, 0.126, 0.026, h, 0.04, wood);
        box(x, y + h * 0.111, 0.127, w, 0.034, 0.04, wood);
        box(x, y - h * 0.5 - 0.06, 0.091, w + 0.151, 0.071, 0.19, piping);
      }
      function arch(x, y, r) {
        disc(x, y, 0.045, r * 2, r * 2, 0.094, wood);
        disc(x, y, 0.104, r * 1.73, r * 1.73, 0.03, night ? "#ffe9c6" : "#dcd8c8", true, pane);
        hoop(x, y, 0.115, r * 2, r * 2, 0.387, gold);
        box(x, y - r * 0.41, 0.148, r * 1.75, r * 0.901, 0.055, wood);
        box(x, y - r * 0.435, 0.186, r * 1.592, r * 0.85, 0.026, night ? "#ffe2cd" : "#e2e0db", pane, true);
        box(x, y, 0.207, 0.034, r * 1.69, 0.038, wood);
        box(x, y, 0.206, r * 1.7, 0.034, 0.043, wood);
      }
      function pipe(x, y, z, d, h, col) {
        part(round, x, y, z, d, h, d, col);
      }
      function gable(x, w, h, z, color) {
        // Solid timber pediment with two cut rafters and a tiled ridge.
        const theta = Math.atan2(2 * h, w);
        for (let i = 0; i < 22; i++)
          box(x, H + ((i + 0.5) * h) / 22, z, w * (1 - (i + 0.5) / 22), h / 22, 2.44, color);
        for (const d of [-1, 1]) {
          const len = Math.hypot(w / 2, h) + 0.08;
          part(
            cube,
            x + w * 0.25 * d,
            H + h / 2 + 0.046,
            z,
            len,
            0.094,
            2.54,
            "#ffffff",
            roof,
            false,
            0,
            0,
            -d * theta,
          );
          part(
            cube,
            x + w * 0.25 * d,
            H + h / 2 + 0.041,
            z + 1.269,
            len,
            0.083,
            0.103,
            piping,
            plain,
            false,
            0,
            0,
            -d * theta,
          );
        }
      }
      function cornice() {
        box(0, H - 0.012, -1.174, 3.774, 0.13, 2.508, wood);
        box(0, H + 0.061, -1.168, 3.826, 0.052, 2.55, piping);
      }
      for (const d of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const z = -0.685 - i * 1.013;
          box(d * 1.853, H - 0.456, z, 0.052, 0.621, 0.712, wood);
          box(d * 1.882, H - 0.456, z, 0.016, 0.529, 0.626, night ? "#fad8b7" : "#e5dfd8", pane, true);
          box(d * 1.898, H - 0.456, z, 0.038, 0.545, 0.029, piping);
          box(d * 1.898, H - 0.408, z, 0.037, 0.028, 0.641, piping);
        }
      }
      for (const p of [-1.12, 0, 1.12])
        if (p !== door) {
          box(p, 0.312, 0.108, 0.87, 0.107, 0.016, "#fff", lattice);
          if (night) box(p, 1.437, 0.177, 0.904, 0.015, 0.024, "#ffe1a3", plain, true);
        }
      if (gelato) {
        // Streamline Moderne. A ribbed pastel crown and three-scoop finial.
        cornice();
        for (const d of [-1, 1]) {
          frame(d * 1.04, 2.799, 1.029, 0.502, true);
          for (let i = 0; i < 3; i++)
            box(d * 1.031, 3.166 + i * 0.094, 0.114, 1.566 - i * 0.205, 0.055, 0.123, i % 2 ? cream : fabric);
        }
        for (let i = -2; i <= 2; i++) {
          const h = 1.42 - 0.18 * Math.abs(i);
          box(0.171 * i, 2.376 + h / 2, 0.106, 0.176, h, 0.241, i % 2 ? fabric : piping);
          box(0.171 * i, 2.404 + h / 2, 0.24, 0.054, h - 0.082, 0.024, night ? neon : cream, plain, night);
        }
        disc(0, 3.476, 0.233, 1.058, 1.058, 0.13, teal);
        hoop(0, 3.476, 0.319, 0.999, 0.999, 0.32, cream, true);
        part(cone, 0, 3.335, 0.352, 0.385, 0.51, 0.224, "#d59345");
        for (let i = 0; i < 4; i++)
          box(0, 3.213 + i * 0.098, 0.462, 0.105 + i * 0.056, 0.018, 0.016, "#ffe093");
        for (const [x, y, col] of [
          [-0.14, 3.654, sorbet[4]],
          [0.136, 3.659, cream],
          [0, 3.866, sorbet[2]],
        ])
          part(ball, x, y, 0.367, 0.347, 0.347, 0.27, col, plain, night);
        part(ball, 0.063, 4.048, 0.383, 0.117, 0.123, 0.116, "#cf304c");
        molding(2.363, 3.755, 0.048, 0.162, cream);
      }
      if (seafood) {
        cornice();
        gable(-0.574, 2.418, 0.828, -1.164, stone);
        // The beacon has a railed gallery, glazed lantern and conical cap.
        for (let i = 0; i < 3; i++)
          pipe(1.222, H + 0.135 + i * 0.24, -0.73, 0.847 - i * 0.059, 0.254, i % 2 ? "#be3831" : cream);
        pipe(1.222, H + 0.752, -0.73, 0.916, 0.087, wood);
        part(round, 1.222, H + 0.926, -0.73, 0.559, 0.312, 0.559, glow, plain, night);
        for (let j = 0; j < 9; j++)
          pipe(
            1.222 + 0.319 * sin((j * 2 * PI) / 9),
            H + 0.919,
            -0.73 + 0.319 * cos((j * 2 * PI) / 9),
            0.037,
            0.299,
            iron,
          );
        part(cone, 1.222, H + 1.171, -0.73, 0.824, 0.258, 0.824, "#ba443b", plain, false, PI);
        part(ball, 1.222, H + 1.309, -0.73, 0.092, 0.137, 0.092, gold);
        for (const x of [-1.19, -0.045, 1.146]) {
          disc(x, 2.758, 0.069, 0.66, 0.66, 0.15, wood);
          disc(x, 2.758, 0.148, 0.49, 0.49, 0.031, night ? "#ffda9b" : "#b2dce6", true, pane);
          hoop(x, 2.758, 0.163, 0.614, 0.614, 0.366, gold);
          for (let i = 0; i < 8; i++)
            part(
              leaf,
              x + 0.271 * cos((PI * i) / 4),
              2.758 + 0.271 * sin((PI * i) / 4),
              0.192,
              0.039,
              0.039,
              0.04,
              cream,
            );
        }
        hoop(-0.574, 3.527, 0.184, 0.58, 0.58, 0.66, cream);
        for (let i = 0; i < 4; i++)
          part(
            cube,
            -0.574 + 0.249 * cos((PI * i) / 2),
            3.527 + 0.249 * sin((PI * i) / 2),
            0.188,
            0.087,
            0.124,
            0.101,
            "#d54736",
            plain,
            false,
            0,
            0,
            (PI * i) / 2,
          );
        box(0, 1.624, 0.53, 3.47, 0.033, 0.011, cream);
      }
      if (taco) {
        // Sculpted stucco roof with Spanish tile frieze, bell and festoon lighting.
        cornice();
        for (let i = -8; i <= 8; i++) {
          const h =
            0.092 + 0.75 * Math.exp(-i * i * 0.095) + 0.235 * Math.exp(-Math.pow(Math.abs(i) - 8, 2) * 1.4);
          box(i * 0.214, H + h * 0.5, 0.025, 0.217, h, 0.266, stone);
          box(i * 0.214, H + h, 0.048, 0.224, 0.076, 0.351, slate);
        }
        disc(0, 3.686, 0.177, 0.424, 0.482, 0.099, wood);
        part(pot, 0, 3.699, 0.263, 0.185, 0.171, 0.179, gold, plain, false, PI);
        part(ball, 0, 3.586, 0.262, 0.069, 0.069, 0.068, glow);
        for (const x of [-1.144, 0, 1.144]) arch(x, 2.778, 0.412);
        box(0, 3.154, 0.176, 3.72, 0.139, 0.094, "#fff", lattice);
        for (let i = 0; i < 17; i++) {
          const x = (i - 8) * 0.206,
            y = 2.863 + 0.133 * (x * x - 1.1);
          part(cube, x, y, 0.322, 0.166, 0.191, 0.019, garland[i % 5], plain, false, 0, 0, 0.24 * x);
          part(leaf, x, y - 0.069, 0.316, 0.188, 0.184, 0.025, garland[i % 5]);
          part(leaf, x, y + 0.126, 0.32, 0.057, 0.061, 0.058, glow, plain, true);
          box(x, y + 0.119, 0.295, 0.212, 0.012, 0.014, wood, plain, false, 0, 0, 0.24 * x);
        }
      }
      if (tea) {
        // Winter garden with a projecting bay, glazed pitched roof and finials.
        cornice();
        for (const d of [-1, 1]) {
          const angle = 0.398 * d;
          for (let i = 0; i < 8; i++) {
            const x = -1.571 + i * 0.449;
            part(
              cube,
              x,
              H + 0.333,
              -1.171 + 0.596 * d,
              0.428,
              0.031,
              1.29,
              night ? "#babc8b" : "#86b8b6",
              plain,
              false,
              angle,
            );
            part(cube, x - 0.22, H + 0.344, -1.171 + 0.596 * d, 0.041, 0.067, 1.3, wood, plain, false, angle);
          }
          frame(1.186 * d, 2.889, 0.725, 0.741, true);
        }
        for (const d of [-1, 1]) {
          for (let i = 0; i < 12; i++)
            box(1.774 * d, H + 0.09 + i * 0.039, -1.17, 0.073, 0.041, 2.286 - i * 0.178, wood);
          box(1.768 * d, 2.962, 0.117, 0.05, 1.086, 0.055, gold);
          for (let i = 0; i < 16; i++) {
            const x = 1.72 * d + sin(i * 0.53) * 0.055,
              y = 3.39 - i * 0.058;
            part(
              leaf,
              x,
              y,
              0.173,
              0.089,
              0.169,
              0.083,
              i % 2 ? "#547043" : "#719155",
              plain,
              false,
              0.15,
              0,
              i % 2 ? 0.66 : -0.47,
            );
            if (i % 4 === 1) part(leaf, x + 0.067 * d, y, 0.206, 0.076, 0.094, 0.065, "#eab6af");
          }
        }
        box(0, H + 0.62, -1.172, 3.729, 0.078, 0.093, gold);
        for (let i = 0; i < 13; i++) {
          const x = (i - 6) * 0.293;
          part(cone, x, H + 0.743, -1.172, 0.081, 0.202, 0.081, wood, plain, false, PI);
          part(leaf, x, H + 0.854, -1.172, 0.067, 0.106, 0.067, gold);
        }
        box(0, 2.94, 0.158, 1.363, 1.005, 0.317, wood);
        box(0, 2.94, 0.329, 1.246, 0.872, 0.038, night ? "#f6d497" : "#92b5a5", pane, true);
        for (let i = -2; i <= 2; i++) box(0.237 * i, 2.94, 0.367, 0.032, 0.889, 0.034, wood);
        part(ball, 0, 3.437, 0.171, 1.47, 0.468, 0.631, wood);
        part(ball, 0, 2.974, 0.408, 0.582, 0.393, 0.188, glow);
        hoop(0.285, 2.99, 0.421, 0.29, 0.247, 0.317, gold);
        part(cube, -0.305, 3.045, 0.41, 0.327, 0.076, 0.083, glow, plain, false, 0, 0, -0.635);
        part(ball, 0, 3.145, 0.417, 0.317, 0.068, 0.101, gold);
        part(ball, 0, 3.198, 0.419, 0.084, 0.084, 0.087, glow);
      }
      if (pizza) {
        // A sawtooth roof with a brick flue above the wood-fired counter.
        cornice();
        for (const x of [-0.935, 0.935]) gable(x, 1.823, 0.531, -1.172, stone);
        box(1.393, H + 0.499, -1.641, 0.409, 1.007, 0.378, "#fff", [118, 86, 102, 201]);
        for (const h of [0.912, 1.029]) box(1.393, H + h, -1.641, 0.517, 0.075, 0.482, wood);
        for (const d of [-1, 1]) arch(1.14 * d, 2.795, 0.388);
        const y = 3.011;
        disc(0, y, 0.124, 1.212, 1.212, 0.196, wood);
        disc(0, y, 0.234, 1.089, 1.089, 0.069, "#f4a543");
        disc(0, y, 0.274, 0.935, 0.935, 0.042, "#ffda64");
        hoop(0, y, 0.249, 1.18, 1.18, 0.21, night ? "#ffd493" : warm, true);
        for (let i = 0; i < 9; i++) {
          const a = (i * PI * 2) / 9;
          disc(0.355 * cos(a), y + 0.355 * sin(a), 0.301, 0.141, 0.141, 0.025, "#b62a19");
          part(
            leaf,
            0.212 * cos(a),
            y + 0.212 * sin(a),
            0.303,
            0.065,
            0.117,
            0.036,
            "#517843",
            plain,
            false,
            0,
            0,
            a,
          );
        }
        disc(0, y, 0.305, 0.148, 0.148, 0.04, "#b42721");
        for (const d of [-1, 1])
          for (let i = 0; i < 6; i++)
            box(
              d * (0.644 + i * 0.156),
              3.288,
              0.177,
              0.126,
              0.145,
              0.051,
              ["#307554", cream, "#bd2f2c"][i % 3],
            );
      }
      if (chocolate) {
        // Stepped confectioner's gable with a parcel ribbon and a cocoa ganache drip.
        cornice();
        for (let i = 0; i < 4; i++) {
          const w = 3.53 - i * 0.768,
            y = H + 0.151 + i * 0.191;
          box(0, y, -1.169, w, 0.192, 2.392, wood);
          box(0, y + 0.088, -1.171, w + 0.108, 0.053, 2.563, gold);
        }
        for (const d of [-1, 1]) {
          frame(d * 1.105, 2.903, 0.78, 0.79, true);
          box(d * 1.104, 3.296, 0.151, 0.876, 0.094, 0.094, "#4d251c");
          for (let j = 0; j < 5; j++) {
            const x = d * 1.104 + (j - 2) * 0.163;
            const tall = 0.059 + 0.115 * random();
            box(x, 3.298 - tall / 2, 0.165, 0.114, tall, 0.096, "#4d251c");
            part(ball, x, 3.298 - tall, 0.165, 0.114, 0.111, 0.096, "#4d251c");
            part(leaf, x, 3.311, 0.212, 0.043, 0.053, 0.042, gold, plain, night);
          }
        }
        box(0, 3.004, 0.087, 0.927, 1.134, 0.19, wood);
        box(0, 3.009, 0.195, 0.82, 1.041, 0.053, "#8b4338");
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            box(0.263 * i, 3.006 + 0.328 * j, 0.24, 0.239, 0.306, 0.095, "#4b2118");
            box(0.263 * i, 3.007 + 0.328 * j, 0.291, 0.181, 0.23, 0.028, "#733c2e");
          }
        box(0, 3.006, 0.324, 0.108, 1.057, 0.038, gold, plain, night);
        box(0, 2.993, 0.326, 0.917, 0.093, 0.041, gold, plain, night);
        for (let i = 0; i < 3; i++) {
          const y = 3.701 + i * 0.179;
          box(0, y, 0.143, 0.118, 0.188, 0.039, gold);
        }
        for (const d of [-1, 1])
          part(ring, d * 0.183, 3.733, 0.24, 0.496, 0.255, 0.427, gold, plain, night, 0, 0, d * 0.413);
        part(ball, 0, 3.706, 0.251, 0.187, 0.166, 0.198, warm);
      }
    }
    box(0, H / 2, -1.19, 3.68, H, 2.38, "#fff", wall);
    box(0, 0.135, -1.18, 3.73, 0.27, 2.42, dark);
    box(0, 2.29, 0.014, 3.74, 0.14, 0.21, wood);
    box(0, 2.36, 0.08, 3.8, 0.042, 0.2, gold);
    for (const dir of [-1, 1]) {
      const x = 1.755 * dir;
      box(x, 1.12, 0.026, 0.155, 2.23, 0.2, wood);
      for (const y of [0.2, 2.14]) box(x, y, 0.06, 0.211, 0.18, 0.18, gold);
      box(x, 1.2, 0.137, 0.033, 1.75, 0.026, gold);
      for (let j = 0; j < (market ? 3 : 5); j++)
        box(x, 2.51 + j * 0.236, 0.012, 0.17, 0.19, 0.081, j % 2 ? stone : warm);
    }
    // Transoms, deeply set frames and paneled door with a brass pull.
    for (const x of [-1.12, 0, 1.12]) {
      const entry = x === door;
      box(x, 1.06, 0.023, 1.119, 2.11, 0.068, wood);
      box(x, 1.25, 0.064, 1.01, 1.35, 0.031, dark);
      const pane = entry ? entrance : [512 + Math.round(x / 1.12 + 1) * 170, 256, 170, 256];
      box(x, 1.25, 0.082, 0.94, 1.284, 0.022, night ? "#fff" : "#d6d2cf", pane, true);
      for (const edge of [-1, 1]) box(x + edge * 0.5, 1.24, 0.096, 0.048, 1.44, 0.064, wood);
      for (const y of [0.566, 1.642, 1.912]) box(x, y, 0.111, 1.037, 0.042, 0.071, wood);
      for (const dx of [-0.233, 0, 0.233]) box(x + dx, 1.771, 0.11, 0.022, 0.259, 0.039, gold);
      if (!entry) {
        if (!market) box(x, 1.1, 0.122, 0.042, 1.06, 0.062, wood);
        else display(x);
        box(x, 0.53, 0.104, 1.08, 0.073, 0.14, warm);
        box(x, 0.311, 0.062, 0.98, 0.295, 0.028, dark);
        box(x, 0.311, 0.084, 0.933, 0.245, 0.024, wood);
        box(x, 0.135, 0.067, 1.041, 0.047, 0.052, gold);
      } else {
        box(x, 0.333, 0.074, 0.765, 0.286, 0.05, gold);
        box(x, 0.333, 0.109, 0.735, 0.251, 0.046, wood);
        box(x, 0.055, 0.217, 1.103, 0.11, 0.408, stone);
        box(x, 0.121, 0.175, 0.958, 0.053, 0.301, iron);
        for (const y of [0.87, 1.074]) part(ball, x + 0.407, y, 0.151, 0.071, 0.071, 0.075, gold);
        part(round, x + 0.407, 0.976, 0.18, 0.041, 0.227, 0.041, gold);
      }
    }
    box(0, 2.035, 0.094, 3.44, 0.57, 0.139, iron);
    box(0, 2.035, 0.167, 3.39, 0.52, 0.035, "#fff", sign, true);
    // Different rhythms: a small porch, a pair of shades, or a glazed arcade.
    const bays = [-1.12, 0, 1.12].filter((x) => x !== door);
    function shade(center, width, stripes, plainCloth = false) {
      const depth = bistro ? 0.44 : 0.33;
      for (let j = 0; j < stripes; j++) {
        const w = width / stripes,
          x = center - width / 2 + (j + 0.5) * w;
        const col = plainCloth || j % 2 === 0 ? fabric : piping;
        part(cube, x, 1.688, 0.113 + depth / 2, w, 0.028, depth + 0.021, col, plain, false, 0.298);
        box(x, 1.599, 0.104 + depth, w, 0.081, 0.027, col);
        box(x, 1.577, 0.122 + depth, w, 0.011, 0.008, plainCloth ? piping : gold);
        if (bakery || gelato || pasta)
          part(round, x, 1.558, 0.107 + depth, w * 0.994, 0.021, 0.091, col, plain, false, PI / 2);
        if (j % 2 === 0) part(leaf, x, 1.607, 0.126 + depth, 0.019, 0.021, 0.019, gold);
      }
      for (const d of [-1, 1])
        part(
          cube,
          center + d * (width / 2 - 0.054),
          1.515,
          0.12 + depth * 0.45,
          0.021,
          0.022,
          depth * 1.24,
          iron,
          plain,
          false,
          -0.549,
        );
    }
    if (bistro) shade(-0.56, 2.22, 13);
    else if (pasta || bakery || gelato || seafood) for (const x of bays) shade(x, 1.043, gelato ? 7 : 5);
    else if (noodle) {
      box(door, 1.716, 0.193, 1.045, 0.041, 0.116, gold);
      for (let j = -2; j < 3; j++) {
        const x = door + 0.187 * j;
        box(x, 1.564, 0.188, 0.178, 0.296, 0.029, fabric);
        box(x, 1.449, 0.208, 0.178, 0.017, 0.014, piping);
        disc(x, 1.572, 0.204, 0.086, 0.091, 0.015, neon, true);
      }
    } else if (cafe || taco) shade(door, 1.148, 7, cafe);
    else {
      const glass = chocolate || tea;
      box(0, 1.714, 0.241, 3.33, 0.041, 0.292, glass ? "#578580" : wood);
      box(0, 1.696, 0.39, 3.41, 0.05, 0.042, gold);
      for (let j = -8; j <= 8; j++) {
        const x = j * 0.198;
        box(x, 1.741, 0.237, 0.026, 0.023, 0.345, iron);
        if ((j + 8) % 2 === 0)
          part(ball, x, 1.637, 0.347, 0.061, 0.075, 0.061, night ? neon : warm, plain, true);
      }
    }
    // Forged fanlights and muntins identify the entrance even at street scale.
    if (tea || bistro || pizza || chocolate) {
      const radius = 0.337;
      for (let j = 0; j < 12; j++) {
        const angle = ((j + 0.5) * PI) / 12;
        part(
          cube,
          door + radius * cos(angle),
          1.231 + radius * sin(angle),
          0.163,
          0.093,
          0.031,
          0.031,
          gold,
          plain,
          false,
          0,
          0,
          angle + PI / 2,
        );
      }
      for (let j = 1; j < 6; j++) {
        const angle = (j * PI) / 6;
        part(
          cube,
          door + 0.165 * cos(angle),
          1.231 + 0.165 * sin(angle),
          0.157,
          0.33,
          0.015,
          0.025,
          wood,
          plain,
          false,
          0,
          0,
          angle,
        );
      }
      box(door, 1.231, 0.162, 0.699, 0.025, 0.04, gold);
      for (const d of [-1, 1]) box(door + d * radius, 0.945, 0.159, 0.031, 0.57, 0.027, wood);
    } else if (seafood || gelato) {
      disc(door, 1.28, 0.159, 0.548, 0.548, 0.043, wood);
      disc(door, 1.28, 0.19, 0.446, 0.446, 0.016, "#fff", true, loft);
      hoop(door, 1.28, 0.197, 0.528, 0.528, 0.378, gold);
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4;
        part(leaf, door + 0.236 * cos(a), 1.28 + 0.236 * sin(a), 0.228, 0.031, 0.031, 0.026, warm);
      }
    } else if (bakery || cafe || pasta || grill) {
      for (const d of [-1, 1]) {
        box(door + d * 0.234, 1.349, 0.162, 0.023, 0.537, 0.021, wood);
        box(door, 1.349 + d * 0.242, 0.162, 0.956, 0.027, 0.024, wood);
      }
      box(door, 1.36, 0.162, 0.934, 0.02, 0.023, gold);
    }
    // Heavy threshold and cast metal kick plate. The menu is part of the
    // painted atlas, so each address can have its own without a text draw.
    box(door, 0.193, 0.15, 0.708, 0.048, 0.015, gold);
    box(door, 0.159, 0.313, 0.781, 0.017, 0.139, wood);
    box(door, 0.169, 0.315, 0.631, 0.008, 0.085, piping);
    for (const dx of [-0.452, 0.452]) {
      box(door + dx, 1.003, 0.134, 0.016, 1.052, 0.025, gold);
      box(door + dx, 0.502, 0.138, 0.041, 0.051, 0.045, warm);
    }
    if (!market) {
      // Three-dimensional displays break up the painted interior.
      for (const x of bays) {
        box(x, 0.608, 0.183, 1.018, 0.074, 0.257, wood);
        box(x, 0.642, 0.196, 1.04, 0.016, 0.267, gold);
        if (bakery) {
          for (let j = 0; j < 5; j++) {
            const u = x - 0.37 + j * 0.18,
              h = 0.72 + random() * 0.02;
            part(ball, u, h, 0.212, 0.192, 0.137, 0.154, j % 2 ? "#e99a43" : "#af6437");
            for (let k = -1; k <= 1; k++)
              part(
                leaf,
                u + 0.035 * k,
                h + 0.043,
                0.267,
                0.016,
                0.053,
                0.015,
                "#f6d693",
                plain,
                false,
                0,
                0,
                -0.37,
              );
          }
        } else if (cafe || noodle) {
          for (let j = -1; j <= 1; j++) {
            const u = x + 0.29 * j,
              glaze = noodle ? "#387695" : warm;
            part(pot, u, 0.717, 0.216, 0.175, 0.127, 0.168, glaze);
            part(round, u, 0.781, 0.216, 0.142, 0.007, 0.141, noodle ? "#ea8134" : dark);
            part(round, u, 0.664, 0.228, 0.201, 0.014, 0.184, piping);
            if (cafe) hoop(u + 0.088, 0.723, 0.217, 0.078, 0.076, 0.056, warm);
            if (noodle)
              for (const d of [-1, 1])
                box(
                  u + 0.049 + d * 0.014,
                  0.871,
                  0.224,
                  0.01,
                  0.227,
                  0.01,
                  gold,
                  plain,
                  false,
                  0,
                  0,
                  -0.4 + d * 0.07,
                );
          }
        } else {
          for (let j = 0; j < 7; j++) {
            const u = x - 0.394 + 0.13 * j,
              h = 0.157 + 0.089 * random();
            const col = pasta ? (j % 2 ? "#a15429" : "#dd983f") : j % 3 ? "#243735" : "#62312a";
            part(round, u, 0.649 + h / 2, 0.209, 0.096, h, 0.097, col);
            part(dome, u, 0.649 + h, 0.209, 0.096, 0.074, 0.097, col);
            part(round, u, 0.695 + h, 0.209, 0.038, 0.094, 0.038, col);
            part(round, u, 0.745 + h, 0.209, 0.042, 0.022, 0.042, gold);
            part(round, u, 0.733, 0.209, 0.099, 0.073, 0.101, j % 2 ? warm : piping);
            box(u, 0.739, 0.262, 0.052, 0.008, 0.006, dark);
          }
        }
      }
    }
    // Objects at the sill stay clear of the path pedestrians use.
    const sideX = door > 0 ? -1.138 : 1.086;
    if (bistro || grill || tea || chocolate) {
      const x = bistro ? -0.602 : sideX;
      for (const d of [-1, 1]) {
        for (const side of [-1, 1])
          part(
            cube,
            x + d * 0.211,
            0.368,
            0.287 + side * 0.088,
            0.043,
            0.735,
            0.042,
            wood,
            plain,
            false,
            -side * 0.236,
          );
        box(x, 0.361 + d * 0.279, 0.417, 0.486, 0.047, 0.056, gold);
      }
      part(cube, x, 0.365, 0.435, 0.411, 0.526, 0.028, "#fff", menuTile, true, -0.068);
    } else if (bakery || pasta || pizza || taco) {
      for (let m = 0; m < 2; m++) {
        const x = sideX + (m === 0 ? -0.218 : 0.218),
          h = m === 0 ? 0.253 : 0.334;
        box(x, h / 2, 0.261, 0.394, h, 0.223, wood);
        for (let j = 0; j < 4; j++)
          box(x, 0.042 + ((h - 0.054) * j) / 3, 0.385, 0.386, 0.051, 0.02, "#ae713e");
        for (let k = 0; k < 9; k++) {
          const xx = x + ((k % 3) - 1) * 0.113,
            zz = 0.262 + (Math.floor(k / 3) - 1) * 0.087;
          if (bakery)
            part(
              ball,
              xx,
              h + 0.093 + random() * 0.055,
              zz,
              0.102,
              0.373,
              0.083,
              k % 2 ? "#d89339" : "#ecbb73",
              plain,
              false,
              0,
              0,
              (x - xx) * 1.67,
            );
          else {
            part(
              leaf,
              xx,
              h + 0.028 + 0.037 * random(),
              zz,
              0.131,
              0.123,
              0.127,
              m === 0 ? "#c13c28" : "#f3b734",
            );
            part(leaf, xx + 0.014, h + 0.094, zz, 0.064, 0.038, 0.035, "#5b8845");
          }
        }
      }
    } else if (seafood) {
      for (const x of [-1.138, 0]) {
        hoop(x, 0.371, 0.261, 0.371, 0.363, 0.46, warm);
        for (let j = 0; j < 4; j++) {
          const a = j * PI * 0.5;
          box(
            x + 0.159 * cos(a),
            0.371 + 0.159 * sin(a),
            0.274,
            0.061,
            0.088,
            0.076,
            "#c53c27",
            plain,
            false,
            0,
            0,
            a,
          );
        }
      }
    } else if (cafe || gelato) {
      const x = -1.11;
      part(round, x, 0.235, 0.254, 0.057, 0.441, 0.056, iron);
      for (const y of [0.035, 0.475])
        part(round, x, y, 0.254, y < 0.1 ? 0.216 : 0.431, 0.041, y < 0.1 ? 0.183 : 0.305, wood);
      part(pot, x, 0.554, 0.227, 0.086, 0.127, 0.081, gold);
      for (let j = 0; j < 5; j++)
        part(
          leaf,
          x + 0.074 * cos(j * 2.4),
          0.656 + 0.027 * sin(j * 3),
          0.235 + 0.054 * sin(j * 2.4),
          0.069,
          0.058,
          0.07,
          j % 2 ? neon : "#e77866",
        );
    }
    if (market) signature();
    else {
      // Upper rooms with contrasting shutters and projecting ledges.
      const bays = cafe || grill ? 4 : 3;
      for (let j = 0; j < bays; j++) {
        const x = ((j - (bays - 1) * 0.5) * 3.2) / bays,
          y = (H + 2.36) / 2,
          h = H - 2.75,
          w = bays === 4 ? 0.57 : 0.64;
        box(x, y, 0.031, w + 0.096, h + 0.058, 0.084, wood);
        box(x, y, 0.081, w, h, 0.041, night && random() > 0.28 ? "#ffd7ad" : "#736f7f", loft, true);
        box(x, y, 0.109, 0.034, h, 0.034, wood);
        box(x, y + 0.086, 0.109, w, 0.041, 0.046, wood);
        for (const dir of [-1, 1]) {
          box(x, y + dir * (h / 2 + 0.044), 0.09, w + 0.205, 0.071, 0.176, warm);
          if (pasta || bakery || noodle)
            for (let i = 0; i < 10; i++)
              box(x + dir * 0.408, y - 0.35 + i * 0.08, 0.068, 0.115, 0.071, 0.082, wood);
        }
        if (bakery || pasta) {
          box(x, y - h / 2 - 0.025, 0.19, 0.72, 0.108, 0.143, bakery ? wood : "#a74b32");
          for (let i = 0; i < 9; i++) {
            const u = x - 0.3 + i * 0.075;
            part(
              leaf,
              u,
              y - h / 2 + 0.066,
              0.183,
              0.126,
              0.11 + random() * 0.12,
              0.145,
              i % 2 ? "#73873e" : "#3b672e",
            );
            part(
              leaf,
              u,
              y - h / 2 + 0.139 + random() * 0.05,
              0.213,
              0.065,
              0.069,
              0.073,
              i % 2 ? "#f3d8c4" : pasta ? "#eb504f" : "#fcbd42",
            );
          }
        }
        if (noodle) {
          part(cube, x, y + h / 2 + 0.09, 0.147, 0.85, 0.036, 0.324, slate, plain, false, 0.22);
          for (let i = 0; i < 5; i++) box(x - 0.206 + i * 0.103, y, 0.145, 0.025, 0.814, 0.032, wood);
        }
        if (bistro || grill)
          for (let i = 0; i < 8; i++)
            box(x - 0.345 + i * 0.098, y - h / 2 + 0.129, 0.192, 0.023, 0.288, 0.025, iron);
        if (bistro || grill) box(x, y - h / 2 + 0.27, 0.194, 0.772, 0.033, 0.038, iron);
      }
      if (bistro) {
        for (const x of [-1.07, 1.07]) {
          box(x, 2.649, 0.234, 0.721, 0.074, 0.119, wood);
          for (let j = 0; j < 17; j++) {
            const px = x - 0.31 + j * 0.038;
            part(
              leaf,
              px,
              2.704 + 0.031 * sin(j * 3),
              0.263,
              0.088,
              0.101,
              0.093,
              j % 3 ? "#487443" : "#699342",
            );
            if (j % 3 === 0)
              part(
                leaf,
                px + 0.013,
                2.744 + 0.03 * sin(j),
                0.279,
                0.062,
                0.061,
                0.062,
                j % 2 ? "#ffd5b8" : "#e4564f",
              );
          }
        }
      }
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          const z = -0.69 - 1.1 * i;
          box(dir * 1.844, H - 0.63, z, 0.055, 0.763, 0.722, wood);
          box(
            dir * 1.873,
            H - 0.63,
            z,
            0.021,
            0.663,
            0.608,
            night ? "#a8835a" : "#6e6e72",
            [512 + i * 160, 256, 188, 176],
            true,
          );
          box(dir * 1.895, H - 0.63, z, 0.041, 0.663, 0.028, wood);
          box(dir * 1.895, H - 0.63, z, 0.041, 0.038, 0.648, wood);
        }
      }
      // Distinct roof silhouettes and chimney caps.
      if (bistro || noodle) {
        const dx = bistro ? 0.95 : 0;
        for (const center of bistro ? [-dx, dx] : [0]) {
          const y = H + 0.288;
          for (let j = 0; j < 6; j++)
            box(center, y + 0.228 + j * 0.03, -0.078, 0.63 - j * 0.105, 0.04, 0.442, wood);
          box(center, y, -0.092, 0.61, 0.467, 0.463, wood);
          box(center, y, 0.144, 0.49, 0.355, 0.016, gold);
          box(center, y, 0.162, 0.443, 0.313, 0.018, night ? neon : "#aec3d4", plain, true);
          for (let j = -1; j < 2; j++) box(center + j * 0.124, y, 0.183, 0.021, 0.342, 0.024, wood);
          box(center, y, 0.183, 0.469, 0.021, 0.024, wood);
          for (const dir of [-1, 1])
            part(
              cube,
              center + 0.188 * dir,
              y + 0.322,
              -0.056,
              0.457,
              0.065,
              0.59,
              slate,
              plain,
              false,
              0,
              0,
              -dir * 0.454,
            );
        }
      }
      box(0, H - 0.035, -1.163, 3.81, 0.12, 2.56, wood);
      box(0, H + 0.024, -1.163, 3.84, 0.046, 2.61, stone);
      if (grill || cafe) {
        box(0, H + 0.072, -1.16, 3.78, 0.07, 2.54, slate);
        for (const dir of [-1, 1]) {
          box(0, H + 0.179, -1.165 + dir * 1.21, 3.79, 0.154, 0.147, stone);
          box(dir * 1.814, H + 0.179, -1.165, 0.125, 0.154, 2.38, stone);
        }
      } else {
        const rise = bistro ? 0.674 : noodle ? 0.374 : bakery ? 0.692 : 0.485;
        const pitch = Math.atan2(rise, 1.314);
        for (const dir of [-1, 1])
          part(
            cube,
            0,
            H + rise / 2 + 0.045,
            -1.165 + dir * 0.65,
            3.835,
            0.12,
            Math.hypot(1.31, rise),
            "#fff",
            roof,
            false,
            pitch * dir,
          );
        part(round, 0, H + rise + 0.088, -1.165, 0.131, 3.84, 0.133, slate, plain, false, 0, 0, PI / 2);
        for (let i = 0; i < 24; i++)
          box(0, H + (i * rise) / 24 + 0.052, -1.165, 3.662, rise / 24, 2.52 * (1 - i / 24), stone);
      }
      const cx = door > 0 ? -1.27 : 1.27;
      box(cx, H + 0.336, -1.58, 0.373, 0.696, 0.38, "#eee", [0, 0, 94, 113]);
      box(cx, H + 0.689, -1.58, 0.463, 0.14, 0.45, slate);
      box(cx, H + 0.771, -1.58, 0.416, 0.046, 0.412, stone);
      if (bakery) {
        // A hanging brass-edged loaf medallion above the bakery.
        box(0, H + 0.044, 0.106, 1.02, 0.252, 0.146, wood);
        part(round, 0, H + 0.063, 0.154, 0.574, 0.121, 0.574, gold, plain, false, PI / 2);
        part(round, 0, H + 0.063, 0.223, 0.495, 0.04, 0.495, wood, plain, false, PI / 2);
        part(ball, 0, H + 0.063, 0.252, 0.396, 0.197, 0.075, "#edac53", plain, false, 0, 0, 0.32);
        for (const dx of [-0.087, 0, 0.087])
          part(ball, dx, H + 0.075 + dx * 0.36, 0.284, 0.027, 0.111, 0.023, warm, plain, false, 0, 0, -0.23);
      }
      if (cafe) {
        // Rooftop shade pergola.
        for (const x of [-1.58, 0.58])
          for (const z of [-0.22, -1.61]) box(x, H + 0.387, z, 0.078, 0.65, 0.079, wood);
        for (let i = 0; i < 10; i++) box(-1.63 + i * 0.254, H + 0.728, -0.92, 0.149, 0.072, 1.65, wood);
        for (const z of [-0.22, -1.61]) box(-0.492, H + 0.639, z, 2.397, 0.094, 0.109, gold);
        for (let i = 0; i < 4; i++)
          part(leaf, -1.2 + i * 0.5, H + 0.309, -0.438, 0.53, 0.404, 0.481, i % 2 ? "#768643" : "#45654a");
      }
      if (grill) {
        for (let i = 0; i < 2; i++) {
          part(round, 0.74 + i * 0.52, H + 0.424, -1.35, 0.31, 0.688, 0.31, iron);
          part(round, 0.74 + i * 0.52, H + 0.752, -1.35, 0.412, 0.069, 0.412, gold);
        }
      }
      if (pasta)
        for (let i = 0; i < 29; i++)
          part(
            round,
            -1.85 + i * 0.132,
            H + 0.32,
            -0.513,
            0.109,
            1.391,
            0.107,
            i % 2 ? "#b65433" : "#cb6340",
            plain,
            false,
            1.925,
          );
      if (noodle)
        for (const x of [-0.566, 0.566]) {
          box(x, 1.491, 0.352, 0.023, 0.216, 0.023, gold);
          part(ball, x, 1.284, 0.35, 0.223, 0.318, 0.223, night ? "#ff6932" : "#d82e1c", plain, true);
          for (const y of [1.124, 1.437]) part(round, x, y, 0.35, 0.116, 0.041, 0.116, iron);
          for (let i = -2; i <= 2; i++)
            part(
              round,
              x,
              1.284 + i * 0.042,
              0.35,
              0.226 - 0.008 * i * i,
              0.008,
              0.226 - 0.008 * i * i,
              "#8f3425",
            );
        }
    }
    // Hanging lights and clipped herbs in ceramic planters.
    for (const dir of [-1, 1]) {
      const x = 1.731 * dir;
      box(x, 1.455, 0.202, 0.047, 0.053, 0.233, iron);
      const size = noodle ? 0.238 : cafe || tea ? 0.194 : 0.146;
      part(ball, x, 1.314, 0.304, size, 0.265, size, night ? "#ffe29b" : warm, plain, true);
      for (const y of [1.178, 1.457]) part(round, x, y, 0.305, 0.154, 0.047, 0.154, iron);
      part(pot, x, 0.152, 0.308, 0.319, 0.304, 0.311, bakery ? wood : "#a3553c");
      part(round, x, 0.291, 0.308, 0.353, 0.061, 0.344, bakery ? gold : "#c27455");
      part(round, x, 0.325, 0.308, 0.291, 0.021, 0.291, dark);
      if (bistro || bakery || pizza || chocolate || tea)
        for (let j = 0; j < 9; j++) {
          const angle = j * 2.4,
            h = 0.502 + random() * 0.17;
          part(
            leaf,
            x + 0.12 * cos(angle),
            h,
            0.307 + 0.11 * sin(angle),
            0.058,
            0.062,
            0.058,
            j % 3 === 0 ? "#fff4c6" : bakery || tea ? "#faca60" : "#e54b5d",
          );
        }
      if (taco) {
        for (let j = -1; j <= 1; j++) {
          part(
            ball,
            x + 0.071 * j,
            0.499,
            0.311,
            0.093,
            0.35 + (j === 0 ? 0.21 : 0),
            0.089,
            "#277757",
            plain,
            false,
            0,
            0,
            -0.13 * j,
          );
          part(leaf, x + 0.087 * j, j === 0 ? 0.788 : 0.676, 0.311, 0.059, 0.067, 0.064, "#ff5251");
        }
        continue;
      }
      for (let i = 0; i < 18; i++) {
        const a = i * 2.39,
          r = 0.08 * random(),
          h = 0.15 + 0.31 * random();
        part(
          leaf,
          x + cos(a) * r,
          0.338 + h * 0.41,
          0.307 + sin(a) * r,
          0.112,
          h,
          0.099,
          ["#3e683c", "#75833f", "#496c50", "#28483a"][i % 4],
          plain,
          false,
          sin(a) * 0.49,
          a,
          cos(a) * 0.37,
        );
      }
    }
    batches.forEach(({ p, n, uv, color, ix }, lit) => {
      const geo = new T.BufferGeometry();
      for (const [key, arr, size] of [
        ["position", p, 3],
        ["normal", n, 3],
        ["uv", uv, 2],
        ["color", color, 3],
      ])
        geo.setAttribute(key, new T.Float32BufferAttribute(arr, size));
      geo.setIndex(ix);
      const options = { map, vertexColors: true };
      const mat = lit
        ? new T.MeshBasicMaterial(options)
        : new T.MeshPhongMaterial({
            ...options,
            specular: 0x493932,
            shininess: 24,
            bumpMap: map,
            bumpScale: 0.006,
          });
      // Shared shader variants. No live point lights, extra render targets
      // or per-pane transparent surfaces.
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.afterDark = { value: night ? 1 : 0 };
        shader.vertexShader =
          "varying vec3 frontPos;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n frontPos=position;",
          );
        const fx = lit
          ? `
          float windowMask=step(.499,vMapUv.x)*step(.33,vMapUv.y)*step(vMapUv.y,.667);
          float viewShift=viewMatrix[0][2];
          float beam=fract(frontPos.x*.81-frontPos.y*.27+.27*viewShift);
          float glazing=smoothstep(.48,.53,beam)*(1.-smoothstep(.69,.74,beam))+
             .63*smoothstep(.748,.764,beam)*(1.-smoothstep(.78,.81,beam));
          float coolMask=windowMask*(.04+.24*glazing)*(.52+.48*abs(viewShift));
          outgoingLight+=mix(vec3(.37,.62,.92),vec3(.29,.41,.76),afterDark)*coolMask;
          outgoingLight*=1.+afterDark*windowMask*.26;
        `
          : `
          float x=abs(frontPos.x);
          float y=frontPos.y;
          float z=frontPos.z;
          float front=smoothstep(-.08,.14,z);
          float lamps=1./(1.+dot(pow(abs(vec2(x-1.731,y-1.316))*vec2(4.4,3.6),vec2(2.)),vec2(1.)));
          float sill=exp(-3.35*abs(y-.59));
          float trim=exp(-5.4*abs(y-2.06));
          float graze=1.-abs(dot(normal,normalize(vViewPosition)));
          float bounced=front*(lamps*1.72+.54*sill+.97*trim);
          outgoingLight*=.77+.22*front+.085*smoothstep(.13,.78,y);
          outgoingLight+=diffuseColor.rgb*vec3(1.,.51,.18)*bounced*(.14+afterDark*.67);
          outgoingLight+=vec3(.16,.073,.024)*bounced*afterDark*(.14+graze*.43);
          outgoingLight+=vec3(.035,.047,.082)*graze*graze*smoothstep(1.8,4.,y);
        `;
        shader.fragmentShader =
          "uniform float afterDark; varying vec3 frontPos;\n" +
          shader.fragmentShader.replace("#include <opaque_fragment>", fx + "\n#include <opaque_fragment>");
      };
      mat.customProgramCacheKey = () => (lit ? "pane" : "plaster");
      const mesh = new T.Mesh(geo, mat);
      mesh.castShadow = !lit;
      mesh.receiveShadow = !lit;
      group.add(mesh);
    });
    return group;
  }
  return { make };
})();
