import { tr } from "./i18n.js";
import { credits } from "./photo-credits.js";

function card(id, title, look, reverse, position = "center") {
  return { id, title, look, reverse, position };
}

export const landmarkSeries = {
  kyoto: [
    [
      card(
        "nio-gate",
        ["The vermilion gate", "朱红山门"],
        [
          "The tiled roof flares out beyond the red pillars. Look under the eaves for the bands of white between the beams.",
          "屋顶向两边舒展，比朱红立柱宽出许多。看看檐下，白色的间隔怎样衬出一层层横梁。",
        ],
        [
          "At the foot of the steps, let the dark roof fill the sky. Climb a few steps and the passage between the pillars opens into view.",
          "在台阶下，让深色屋顶映在天空里。再走上几步，柱间的通道就会一点点展开。",
        ],
      ),
    ],
    [
      card(
        "sannenzaka",
        ["Down the stone steps", "拾级而下"],
        [
          "Look downhill. The stone steps disappear between two long rows of eaves, and the tree at the bend closes the view.",
          "向坡下望，石阶没入两排长檐之间，转弯处的一树绿荫收住了视线。",
        ],
        [
          "From the side of the lane, compare the slope of the roofs with the fall of the steps. They form two staircases in the same view.",
          "从巷子一侧看过去，屋顶和石阶一起逐级降低，同一幅景里像有两道楼梯。",
        ],
      ),
    ],
    [
      card(
        "ninenzaka",
        ["A lane of tiled roofs", "瓦檐之间"],
        [
          "Follow the overlapping grey roof tiles down the quieter lane. The wooden shopfronts almost touch the paving.",
          "顺着层层灰瓦看向巷尾。木铺面贴着石板路，檐下就是街道。",
        ],
        [
          "Look along one side of the lane first, then compare the other. The different eave heights give each shop its own outline.",
          "先沿街看一侧的檐线，再与另一侧对照。不同的檐高勾出了每间小铺的轮廓。",
        ],
      ),
      card(
        "lattice",
        ["Lattice at street level", "格子窗前"],
        [
          "The dark wooden lattice sits beneath a pale plaster wall. Small hanging ornaments cast their own shadows across it.",
          "浅色灰墙下面是一排深木格栅，悬挂的小饰物把影子投在木格上。",
        ],
        [
          "The upright lattice strips and the horizontal sill draw a fine grid at eye level. Compare its scale with the broad roof tiles above.",
          "竖直木条和横向窗台在眼前排成小格。再抬头，比一比它们和大块屋瓦的尺度。",
        ],
      ),
    ],
    [
      card(
        "yasaka",
        ["A tower framed by the lane", "街巷框住的塔"],
        [
          "The wooden houses frame Yasaka Pagoda. From this angle its spire rises above an almost unbroken line of tiled roofs.",
          "两排木屋把八坂塔框在巷子尽头。从这里看，塔刹越过一条几乎连成线的瓦屋顶。",
        ],
        [
          "Use the two rooflines as a frame, then shift one step sideways. Watch how much of the lower storeys the houses reveal.",
          "把两侧屋脊当作取景框，再横挪一步，看低处的塔层从屋顶后露出多少。",
        ],
        "45% 42%",
      ),
      card(
        "eaves",
        ["Five roofs from below", "仰看五重檐"],
        [
          "Each overhanging roof is wider than the one above. Close up, the turned corners stand out against the pale sky.",
          "自上而下，每层屋顶都比上一层宽。站近些，翘起的檐角在浅色天空前尤其清楚。",
        ],
        [
          "Count from the broadest roof up to the finial. Notice the dark band of timber beneath each roof edge.",
          "从最宽的屋檐向上数到塔刹，留意每层檐口下面那一道深色木构。",
        ],
        "50% 36%",
      ),
    ],
  ],
  shanghai: [
    [
      card(
        "post-office",
        ["A colonnade on the creek", "河岸长柱廊"],
        [
          "Across Suzhou Creek, a row of tall columns leads the eye along the postal building to its corner clock tower.",
          "隔着苏州河，一排高柱沿邮政大楼展开，把视线一直引向转角的钟楼。",
        ],
        [
          "Compare the horizontal cornice with the tower that breaks through it. The corner reads like the punctuation at the end of the façade.",
          "先沿着水平檐线看，再看钟楼怎样从转角拔起。整面长立面就在这里收了笔。",
        ],
      ),
      card(
        "clock",
        ["The clock above the corner", "转角上的钟面"],
        [
          "A round dial sits below the open lantern of the tower. The curved corner of the building leads straight up to it.",
          "圆形钟面上方是一座镂空小塔楼。视线沿着弧形转角向上，正好落在钟面上。",
        ],
        [
          "Find the clock face, then follow the narrowing tiers up to the flagpole. Look back at the wider view to spot the same outline from across the water.",
          "从钟面沿层层收窄的塔身看到旗杆。回到主图，再从对岸认出这个轮廓。",
        ],
      ),
    ],
    [
      card(
        "zhapu",
        ["A skyline between two banks", "两岸之间的天际线"],
        [
          "Look downstream from Zhapu Road Bridge. Garden Bridge crosses the foreground while the Oriental Pearl Tower rises beyond it.",
          "从乍浦路桥顺流望去，外白渡桥横在近处，东方明珠从它后面升起。",
        ],
        [
          "Use the green banks to find the edges of the creek, then pick out the low horizontal bridge before looking up at the towers.",
          "沿两岸树线辨认苏州河的边界，先找贴近水面的横桥，再抬眼看高楼。",
        ],
        "50% 45%",
      ),
    ],
    [
      card(
        "garden-bridge",
        ["Steel across the creek", "横跨河口的钢桥"],
        [
          "The pale steel trusses repeat from bank to bank. Seen from the water's edge, their low triangles cut across the tall Pudong skyline.",
          "浅色钢桁架从一岸连向另一岸。在水边看，低低的三角形从浦东的高楼前横过。",
        ],
        [
          "Follow one triangular bay at a time. Compare the silhouette from the bank with the enclosed view on the footway.",
          "顺着桥身逐格辨认三角形，再对照人行道上的近景，看开阔的桥影怎样变成立体框架。",
        ],
      ),
      card(
        "truss",
        ["Inside the ironwork", "走进钢桁架"],
        [
          "From the footway, the diagonal members make a tunnel of repeating frames. Look at the rivets along the nearest upright.",
          "从人行道上看，斜向构件排成一连串框景。近处立柱边缘还能看见成排的铆钉。",
        ],
        [
          "Let your eye follow the handrail into the distance. The spaces between the steel frames appear to tighten as they recede.",
          "沿扶手向远处看，一格格钢架之间的间距在视野里逐渐收紧。",
        ],
      ),
    ],
    [
      card(
        "huangpu",
        ["Between the stone pylons", "三束石柱之间"],
        [
          "At the north end of the Bund, the pale monument rises out of the riverside plaza. The open gaps split its outline against the sky.",
          "在外滩北端，浅色纪念塔从临江广场拔起。石柱之间的空隙，让天空穿过轮廓。",
        ],
        [
          "Face the monument from the broad plaza, then turn toward the railings. The built-up backdrop gives way to the water at the meeting of the two rivers.",
          "从广场望向纪念塔，再转身走到栏杆边，建筑围合的背景就换成了两江交汇的水面。",
        ],
        "52% 40%",
      ),
    ],
  ],
};

export function photosForStop(edition, name) {
  const series = landmarkSeries[edition?.id];
  return series?.[edition.stops.findIndex((s) => s.name.includes(name))];
}
export const photoURL = (photo) => "assets/landmarks/" + photo.id + ".webp";

function element(type, cls, text) {
  const el = document.createElement(type);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
export function landmarkThumb(photo) {
  const img = element("img", "landmark-thumb");
  img.src = photoURL(photo);
  img.alt = "";
  img.loading = "lazy";
  img.style.objectPosition = photo.position;
  return img;
}

// One place's cards. All controls are local, including when mounted in a saved Chat card.
export function landmarkPostcard(photos, edition, stopName) {
  const root = element("section", "landmark-postcard");
  root.setAttribute(
    "aria-label",
    tr("Postcard of ", "地标明信片 · ") + stopName,
  );
  const surface = element("div", "postcard-surface");
  const tabs = element("div", "postcard-views");
  const face = element("div", "postcard-face");
  const flip = element("button", "postcard-turn");
  flip.type = "button";
  let index = 0,
    back = false;
  const buttons =
    photos.length > 1
      ? photos.map((photo, i) => {
          const b = element(
            "button",
            "",
            i === 0 ? tr("Main view", "主图") : tr("Close-up", "细部"),
          );
          b.type = "button";
          b.onclick = () => {
            index = i;
            back = false;
            draw();
          };
          return b;
        })
      : [];
  tabs.append(...buttons);
  function draw() {
    const photo = photos[index];
    const credit = credits[photo.id];
    root.dataset.photo = photo.id;
    root.classList.toggle("is-back", back);
    face.replaceChildren();
    if (back) {
      const source = element("a", "", credit.title);
      source.href = credit.source;
      const terms = element("a", "", credit.license);
      terms.href = credit.terms;
      for (const link of [source, terms]) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      const rights = element("div", "postcard-credit");
      rights.append(
        element("small", "", tr("Photograph", "摄影")),
        element("span", "", credit.author),
        source,
        terms,
        element(
          "small",
          "",
          tr("Resized and cropped for this edition.", "本版图片经缩放及裁切。"),
        ),
      );
      face.append(element("p", "postcard-extra", tr(...photo.reverse)), rights);
    } else {
      const img = landmarkThumb(photo);
      img.alt = tr(...photo.title);
      img.loading = "eager";
      const caption = element("div", "postcard-caption");
      caption.append(
        element("h3", "", tr(...photo.title)),
        element("p", "", tr(...photo.look)),
      );
      face.append(img, caption);
    }
    const turnText = back
      ? tr("View photo", "看照片")
      : tr("Turn over", "翻到背面");
    flip.textContent = turnText + (back ? " ↶" : " ↷");
    flip.setAttribute("aria-pressed", String(back));
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === index)),
    );
    if (
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      face.isConnected
    ) {
      face.animate(
        [
          { transform: "perspective(650px) rotateY(-9deg)", opacity: 0.68 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 220, easing: "ease-out" },
      );
    }
  }
  flip.onclick = () => {
    back = !back;
    draw();
  };
  const imprint = element("div", "postcard-imprint");
  imprint.append(
    element("span", "", tr(...edition.name) + "  /  " + edition.code),
    tabs,
    flip,
  );
  surface.append(face, imprint);
  root.append(surface);
  draw();
  return root;
}
