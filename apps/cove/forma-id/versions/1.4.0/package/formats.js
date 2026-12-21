// Print sizes are in millimetres, in width × height order. Pixel presets have no paper size.
const formats = [
  ["standard", "Standard ID", "标准证件照", 35, 45],
  ["one", "1 inch · China", "一寸照", 25, 35],
  ["two", "2 inch · China", "二寸照", 35, 49],
  ["square", "Square portrait", "方形头像", 1024, 1024, "px"],
  [
    "us",
    "US passport",
    "美国护照",
    50.8,
    50.8,
    "US Department of State",
    0.59,
    "25–35 mm",
    "United States USA 2x2",
  ],
  ["cn", "China visa", "中国签证", 33, 48, "Chinese Embassy", 0.64, "28–33 mm", "PRC 中国大陆"],
  [
    "uk",
    "UK passport",
    "英国护照",
    35,
    45,
    "HM Passport Office",
    0.7,
    "29–34 mm",
    "United Kingdom Great Britain",
  ],
  [
    "eu",
    "Schengen visa",
    "申根签证",
    35,
    45,
    "European Commission · France-Visas",
    0.75,
    "70–80%",
    "Austria Belgium Bulgaria Croatia Czechia Czech Republic Denmark Estonia Finland France Germany Greece Hungary Iceland Italy Latvia Liechtenstein Lithuania Luxembourg Malta Netherlands Norway Poland Portugal Romania Slovakia Slovenia Spain Sweden Switzerland 奥地利 比利时 保加利亚 克罗地亚 捷克 丹麦 爱沙尼亚 芬兰 法国 德国 希腊 匈牙利 冰岛 意大利 拉脱维亚 列支敦士登 立陶宛 卢森堡 马耳他 荷兰 挪威 波兰 葡萄牙 罗马尼亚 斯洛伐克 斯洛文尼亚 西班牙 瑞典 瑞士",
  ],
  ["jp", "Japan visa", "日本签证", 35, 45, "Ministry of Foreign Affairs of Japan", 0.73],
  ["ca", "Canada passport", "加拿大护照", 50, 70, "IRCC · Canada", 0.48, "31–36 mm", "Canadian"],
  [
    "au",
    "Australia passport",
    "澳大利亚护照",
    35,
    45,
    "Australian Passport Office",
    0.75,
    "32–36 mm",
    "Australian 澳洲",
  ],
  ["nz", "New Zealand passport", "新西兰护照", 35, 45, "NZ Department of Internal Affairs"],
  [
    "hk",
    "Hong Kong passport",
    "香港特区护照",
    40,
    50,
    "Immigration Department · Hong Kong",
    0.68,
    "32–36 mm",
  ],
  ["tw", "Taiwan passport", "台湾护照", 35, 45, "Bureau of Consular Affairs"],
  ["kr", "South Korea passport", "韩国护照", 35, 45, "Ministry of Foreign Affairs · Korea", 0.75, "32–36 mm"],
  ["sg", "Singapore digital ID", "新加坡电子证件照", 400, 514, "px", 0.73, null, "ICA passport 护照"],
  ["in", "India e-Visa", "印度电子签证", 600, 600, "px", 0.61, null, "Indian visa eVisa"],
  ["nl", "Netherlands passport", "荷兰护照", 35, 45, "Government of the Netherlands", 0.62, "26–30 mm (11+)"],
  ["tr", "Türkiye passport", "土耳其护照", 50, 60, "Nüfus ve Vatandaşlık İşleri", null, null, "Turkey"],
  ["br", "Brazil · 3 × 4 cm", "巴西 · 3 × 4 厘米", 30, 40, "ANAC · Brazil", 0.75, "70–80%"],
  ["za", "South Africa passport", "南非护照", 35, 45, "DIRCO · South Africa"],
  ["usv", "US visa · digital", "美国签证电子照", 600, 600, "px", 0.59, "50–69%", "United States USA DS-160"],
  ["cnp", "China passport", "中国护照", 33, 48, "Tongliao Public Security Bureau", 0.64, null, "PRC"],
  ["jpp", "Japan passport", "日本护照", 35, 45, "Ministry of Foreign Affairs of Japan", 0.75, "32–36 mm"],
  ["inp", "India passport", "印度护照", 630, 810, "px"],
  ["it", "Italy passport", "意大利护照", 35, 45, "Italian Ministry of Foreign Affairs"],
  ["es", "Spain DNI", "西班牙身份证", 26, 32, "Ministerio del Interior · Spain"],
  ["ie", "Ireland passport", "爱尔兰护照", 35, 45, "Department of Foreign Affairs · Ireland"],
  ["vn", "Vietnam e-Visa", "越南电子签证", 40, 60, "Ministry of Public Security · Vietnam"],
  ["my", "Malaysia passport", "马来西亚护照", 35, 50, "Malaysian Immigration Department", 0.55, "25–30 mm"],
  ["th", "Thailand visa", "泰国签证", 40, 60, "Royal Thai Embassy"],
  ["ph", "Philippines visa", "菲律宾签证", 50.8, 50.8, "Philippine Embassy · Bangkok", 0.6, null, "2x2"],
  ["id", "Indonesia visa", "印度尼西亚签证", 400, 600, "px", 0.66, null, "印尼"],
  ["il", "Israel passport", "以色列护照", 50, 50, "Israel Ministry of Foreign Affairs", 0.6],
  ["ru", "Russia tourist visa", "俄罗斯旅游签证", 35, 45, "Russian Embassy · Nigeria"],
  ["co", "Colombia visa", "哥伦比亚签证", 450, 600, "px"],
].map(([id, en, zh, w, h, source, target, head, alias = ""]) => ({
  id,
  en,
  zh,
  w,
  h,
  unit: source === "px" ? "px" : "mm",
  target: target || 0.68,
  head,
  alias,
  authority:
    source === "px"
      ? {
          sg: "ICA Singapore",
          in: "Indian Visa Online",
          usv: "US Department of State",
          inp: "Passport Seva · India",
          id: "Directorate General of Immigration · Indonesia",
          co: "Cancillería de Colombia",
        }[id]
      : source,
  maxKB: { usv: 240, co: 300 }[id],
}));
function sizeOf(f, dpi) {
  // Round only after scaling. Decimal inputs like 1.005 in otherwise lose a pixel.
  const px = (n) =>
    f.unit === "in"
      ? Math.round((Math.round(n * 1000) * dpi) / 1000)
      : f.unit === "mm"
        ? Math.round((Math.round(n * 100) * dpi) / 2540)
        : n;
  return { w: px(f.w), h: px(f.h) };
}
function dimensions(f) {
  return f.w + " × " + f.h + " " + f.unit;
}
function sheetPlan(f, dpi) {
  if (f.unit === "px") return null;
  const { w, h } = sizeOf(f, dpi),
    gap = Math.round(dpi * 0.08);
  const plans = [4, 6].map((inches) => {
    const width = inches * dpi,
      height = (10 - inches) * dpi;
    const cols = Math.floor((width - gap) / (w + gap)),
      rows = Math.floor((height - gap) / (h + gap));
    return {
      width,
      height,
      rows,
      cols,
      count: rows * cols,
      gap,
      x: Math.round((width - cols * w - (cols - 1) * gap) / 2),
      y: Math.round((height - rows * h - (rows - 1) * gap) / 2),
    };
  });
  return plans.sort((a, b) => b.count - a.count)[0];
}
function validateSize(w, h, unit) {
  const valid = (v) => {
    if (!Number.isFinite(v)) return false;
    if (unit === "mm") return v >= 10 && v <= 90 && v === +v.toFixed(2);
    if (unit === "in") return v >= 0.39 && v <= 3.55 && v === +v.toFixed(3);
    return unit === "px" && v >= 100 && v <= 3000 && Number.isInteger(v);
  };
  return valid(w) && valid(h) && Math.max(w / h, h / w) <= 2;
}

function customFormat({ w, h, unit }) {
  return { id: "custom", en: "Custom size", zh: "自定义尺寸", unit, w, h, target: 0.68 };
}

// Allow pasting a dimension pair directly into search or either size field.
function parseSize(text) {
  const pair = text
    .normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/毫米/g, "mm")
    .replace(/厘米/g, "cm")
    .replace(/英寸|inches|inch|["″”]/g, "in")
    .replace(/像素|pixels?/g, "px")
    .replace(/(\d),(?=\d)/g, "$1.")
    .match(/^(\d+(?:\.\d+)?)\s*(mm|cm|in|px)?\s*(?:×|x|\*|by|乘)\s*(\d+(?:\.\d+)?)\s*(mm|cm|in|px)?$/);
  if (!pair || (pair[2] && pair[4] && pair[2] !== pair[4])) return null;
  let w = +pair[1],
    h = +pair[3];
  let unit = pair[2] || pair[4] || (Math.min(w, h) >= 100 ? "px" : Math.max(w, h) <= 3.55 ? "in" : "mm");
  if (unit === "cm") {
    unit = "mm";
    w = +(w * 10).toFixed(6);
    h = +(h * 10).toFixed(6);
  }
  return validateSize(w, h, unit) ? customFormat({ w, h, unit }) : null;
}
const clampTo = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function frameHead(face) {
  // Keep the eye-spacing estimate as a fallback for busy backdrops.
  const crown = face.y - (face.crown ?? face.y - face.span * 1.96);
  const height = Math.max(3.7 * face.span, crown + 1.78 * face.span);
  return { height, eyeFraction: Math.max(0.53, crown / height) };
}
function framing(image, face, f) {
  const min = Math.max(f.w / image.width, f.h / image.height);
  const head = face && frameHead(face);
  const zoom = face ? clampTo((f.h * f.target) / (head.height * min), 1, 4) : 1;
  return {
    zoom,
    x: face?.x ?? image.width / 2,
    y: face
      ? face.y + (f.h * (0.5 - (0.085 + f.target * head.eyeFraction))) / (min * zoom)
      : image.height / 2,
  };
}
function cropArea(image, f, position) {
  const scale = Math.max(f.w / image.width, f.h / image.height) * position.zoom;
  const w = f.w / scale,
    h = f.h / scale;
  const x = clampTo(position.x, w / 2, image.width - w / 2),
    y = clampTo(position.y, h / 2, image.height - h / 2);
  return { x, y, w, h };
}
// Set JFIF density explicitly. Some browsers emit a JPEG without a JFIF segment.
function withDensity(bytes, dpi) {
  const hasJFIF =
    bytes[2] === 255 && bytes[3] === 224 && String.fromCharCode(...bytes.subarray(6, 11)) === "JFIF\0";
  let out = bytes;
  if (!hasJFIF) {
    out = new Uint8Array(bytes.length + 18);
    out.set([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0]);
    out.set(bytes.subarray(2), 20);
  }
  out.set([1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255], 13);
  return out;
}
const references = {
  us: "https://travel.state.gov/en/passports/apply/help/photos.html",
  cn: "https://ir.china-embassy.gov.cn/eng/lsfw_1/202303/P020210623776481203321.pdf#page=1",
  uk: "https://www.gov.uk/photos-for-passports/photo-requirements",
  eu: "https://france-visas.gouv.fr/documents/d/france-visas/iso_iec_normes_photos_fr#page=1",
  jp: "https://www.mofa.go.jp/mofaj/files/000124525.pdf#page=1",
  ca: "https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html",
  au: "https://www.passports.gov.au/help/passport-photos",
  nz: "https://www.passports.govt.nz/?a=54752#page=5",
  hk: "https://www.immd.gov.hk/eng/residents/immigration/traveldoc/photorequirements.html",
  tw: "https://www.boca.gov.tw/dl-4754-7d4bee7036c241c2aa10e3581e1e5dd8.html#page=1",
  kr: "https://passport.go.kr/resources/attach/%EC%82%AC%EC%A7%84%EA%B7%9C%EA%B2%A9%EC%95%88%EB%82%B4%EB%A6%AC%ED%94%8C%EB%A6%BF%28%ED%99%8D%EB%B3%B4%EC%9E%90%EB%A3%8C%2C%20%EC%82%AC%EC%A7%84%EA%B2%80%EC%A6%9D%EA%B8%B0%EB%8A%A5%20%EC%95%88%EB%82%B4%EB%8B%A4%EC%9A%B4%EB%A1%9C%EB%93%9C%EC%9A%A9%29.pdf#page=1",
  sg: "https://www.ica.gov.sg/photo-guidelines",
  in: "https://www.indianvisaonline.gov.in/evisa/images/SampleForm.pdf#page=5",
  nl: "https://www.government.nl/themes/justice-security-and-defence/identification-documents/requirements-for-photos",
  tr: "https://www.nvi.gov.tr/sss-pasaport-hizmetleri",
  br: "https://www.gov.br/anac/foto_icao#page=1",
  za: "https://www.dirco.gov.za/uk/wp-content/uploads/sites/5/2024/04/Passport_Photo_Requirements.pdf#page=2",
  usv: "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
  cnp: "https://gaj.tongliao.gov.cn/jlhd/zcwdk/crjyw/202404/t20240422_708050.html",
  jpp: "https://www.mofa.go.jp/mofaj/files/100412471.pdf#page=14",
  inp: "https://mportal.passportindia.gov.in/pdf/Guidelines_for_ICAO_Compliant_Photographs_for_Passport_Applications.pdf#page=1",
  it: "https://www.esteri.it/en/servizi-opportunita/italiani-all-estero/documenti_di_viaggio/linee-guida-foto-icao/",
  es: "https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/documentacion-necesaria-para-su-tramitacion/",
  ie: "https://api.ireland.ie/en/dfa/passports/photo-guidelines/",
  vn: "https://e-services.mps.gov.vn/bocongan/bothutuc/tthc?matt=26277",
  my: "https://www.imi.gov.my/index.php/en/main-services/passport/malaysian-international-passport/",
  th: "https://telaviv.thaiembassy.org/en/page/visa-photo-requirement?menu=6aece783cea01446f20c9ad4",
  ph: "https://bangkokpe.dfa.gov.ph/images/PDF/Non%20Immigrant%20Visa.pdf#page=1",
  id: "https://www.imigrasi.go.id/upload/file/Syarat%20Foto.pdf#page=1",
  il: "https://embassies.gov.il/sites/default/files/2025-04/guide_for_passport_photos_1.pdf#page=1",
  ru: "https://nigeria.mid.ru/upload/iblock/841/ewh0w0sis0vj08rcu28qiqic2qe44r75.pdf#page=1",
  co: "https://cancilleria.gov.co/sites/default/files/2026-07/Infografia-fotografia-para-visas-espaol-e-ingles.pdf#page=1",
};

// Search both languages together. Document type and country can appear in either order.
function findFormats(query, category = "all") {
  const fold = (value) =>
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/(\d)\s*(mm|px|in)?\s*(?:×|x|\*|by)\s*(?=\d)/g, "$1x")
      .replace(/[.·,'’\-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  const terms = fold(query)
    .split(" ")
    .filter((term) => term && !["photo", "photos", "size", "for", "a", "the", "尺寸", "照片"].includes(term));
  const entries = [];
  const list = [
    formats[0],
    formats[3],
    ...formats.filter((f) => f.authority).sort((a, b) => a.en.localeCompare(b.en, "en")),
    formats[1],
    formats[2],
  ];
  for (const f of list) {
    const type = /passport/i.test(f.en) || f.id === "sg" ? "passport" : /visa/i.test(f.en) ? "visa" : "";
    if (category === "digital" ? f.unit !== "px" : category !== "all" && category !== type) continue;
    const extras = {
      us: "2x2 in inches 2in 2inch 2英寸",
      ph: "2x2 in inches 2in 2inch",
      sg: "Singapore passport",
      eu: "EU European Union Europe",
      usv: "US visa",
      cnp: "CN",
      jpp: "JP",
      inp: "IN",
      uk: "GB Britain British",
      jp: "Japanese",
      kr: "Korean",
      cn: "Chinese",
      hk: "HK",
      br: "Brasil",
      es: "España Spain",
      it: "Italia",
      tr: "Turkiye",
      square: "avatar profile",
    };
    const fields = [
      f.en,
      f.zh,
      f.alias,
      dimensions(f),
      extras[f.id] || "",
      type,
      f.unit === "px" ? "digital 电子 在线" : "print printout 打印",
      f.id,
    ];
    const indexed = fields.map(fold);
    const text = indexed.join(" ");
    const tokens = text.split(" ");
    if (
      !terms.every((term) =>
        /^[a-z]{1,2}$/.test(term)
          ? tokens.some((word) => word.startsWith(term))
          : text.includes(term) || indexed.some((field) => field.replace(/ /g, "").includes(term)),
      )
    )
      continue;
    const score = terms.reduce(
      (n, term) =>
        n +
        (indexed[0].startsWith(term) || indexed[1].startsWith(term) ? 2 : 0) +
        (tokens.includes(term) ? 1 : 0),
      0,
    );
    entries.push({
      f,
      score: score + (terms.length ? (f.id === "standard" ? 0.2 : type === "passport" ? 0.1 : 0) : 0),
    });
  }
  return entries.sort((a, b) => b.score - a.score).map((entry) => entry.f);
}

// Match the print canvas' rounding, without converting an invalid partial entry.
function convertSize(values, unit, dpi) {
  if (values.unit === unit) return values;
  if (unit === "px") return { ...sizeOf(values, dpi), unit };
  function convert(n) {
    if (unit === "in")
      return Math.round(values.unit === "px" ? (n * 1000) / dpi : (Math.round(n * 100) * 1000) / 2540) / 1000;
    if (values.unit === "in") return Math.round((Math.round(n * 1000) * 2540) / 1000) / 100;
    // Keep common print dimensions clean when one decimal reproduces the input.
    const tenth = Math.round((n * 254) / dpi);
    return Math.round((tenth * dpi) / 254) === n ? tenth / 10 : Math.round((n * 2540) / dpi) / 100;
  }
  return { w: convert(values.w), h: convert(values.h), unit };
}

// These are editing hints. A face detector cannot establish identity or eligibility.
function photoChecks(f, dpi, crop, faces, changed) {
  const needed = sizeOf(f, dpi);
  const low = crop.w + 0.5 < needed.w || crop.h + 0.5 < needed.h;
  const face = faces.length === 1 ? faces[0] : null;
  let offCenter = false,
    clipped = false,
    tilted = false,
    oversized = false,
    outside = false;
  let estimated = null;
  if (face) {
    const head = frameHead(face);
    const crown = face.crown ?? face.y - head.height * head.eyeFraction;
    const chin = face.y + head.height * (1 - head.eyeFraction);
    const y0 = crop.y - crop.h / 2;
    clipped = crown < y0 + crop.h * 0.015 || chin > y0 + crop.h * 0.99;
    offCenter = Math.abs(face.x - crop.x) > crop.w * 0.075;
    tilted = Math.abs(face.angle || 0) > Math.PI / 36;
    const range = f.head?.match(/^(\d+)–(\d+)/);
    if (range) {
      const percent = f.head.includes("%");
      const value = (head.height / crop.h) * (percent ? 100 : f.h);
      estimated = percent ? Math.round(value) + "%" : value.toFixed(1) + " mm";
      const rounded = parseFloat(estimated);
      oversized = rounded > Number(range[2]);
      outside = rounded < Number(range[1]) || oversized;
    }
  }
  const edited = Boolean(changed && f.authority);
  const framing = clipped || offCenter || outside;
  const count = [!face || tilted, framing, low, edited].filter(Boolean).length;
  return { low, tilted, clipped, offCenter, estimated, outside, oversized, edited, framing, count };
}
