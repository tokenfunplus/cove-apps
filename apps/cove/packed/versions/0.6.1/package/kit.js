import {t,local,canonical} from "./lang.js";
export const MAX_ITEMS = 60;
export const MAX_NAME = 48;
export const MAX_TRIPS = 40;
export const labels = {
  case: "Suitcase", camera: "Camera", passport: "Passport", phones: "Headphones",
  shades: "Sunglasses", charger: "Charger", bag: "Backpack", shoe: "Sneakers",
  shirt: "T-shirt", bottle: "Water bottle", socks: "Socks", coat: "Rain jacket",
  umbrella: "Umbrella", wallet: "Wallet", laptop: "Laptop", cap: "Cap",
  pouch: "Toiletries", sun: "Sunscreen", swim: "Swimwear", book: "Book", phone:"Phone",
  battery:"Portable battery", trousers:"Trousers", underwear:"Underwear", pajamas:"Sleepwear",
  ticketpass:"Boarding pass", laundry:"Laundry bag", adapter:"Plug adapter", tent:"Tent",
  sleeping:"Sleeping bag", gloves:"Gloves", towels:"Towel", map:"Map", lamp:"Headlamp",
  cable:"USB cable", snack:"Snacks", goggles:"Goggles", snorkel:"Snorkel", clock:"Alarm clock",
  memory:"Memory card", binoculars:"Binoculars", compass:"Compass", aid:"First aid kit", mask:"Eye mask",
  tote:"Foldable tote", pillow:"Neck pillow", keys:"Keys", brush:"Toothbrush", teddy:"Favorite toy",
  scarf:"Scarf", plugs:"Earplugs", tripod:"Tripod", gift: "Other"
};

export const presets = {
  "City break": "case camera passport phones shades charger wallet shirt:2 socks:2 umbrella pouch shoe",
  "Beach": "bag swim shades sun cap bottle shirt:2 pouch charger book",
  "Hiking": "bag shoe bottle coat cap sun socks:2 shirt:2 camera shades",
  "Business": "case laptop passport charger wallet shirt:3 socks:3 phones pouch umbrella",
  "Long flight": "case passport phones book charger pouch wallet socks:2 bottle",
  "Rainy days": "bag umbrella coat shoe socks:2 pouch",
  "Kyoto classics": "case camera passport phones shades charger",
  "Empty kit": ""
};

export function preset(name) {
  return presets[name].split(" ").filter(Boolean).map(part => {
    const [art, q] = part.split(":");
    return {name: labels[art], art, qty: Number(q || 1), done: 0};
  });
}

export function clean(value) {
  return typeof value === "string" ? value.replace(/[\p{Cc}\s]+/gu, " ").trim() : "";
}
export const key = value => clean(value).normalize("NFKC").toLowerCase();
export const validName = value => !!clean(value) && value.length <= MAX_NAME;
export const validQty = n => Number.isInteger(n) && n > 0 && n <= 99;
export function validKit(kit) {
  return kit && validName(kit.name) && Array.isArray(kit.items) && kit.items.length <= MAX_ITEMS &&
    kit.items.every(i => i && validName(i.name) && Object.hasOwn(labels, i.art) &&
      validQty(i.qty) && Number.isInteger(i.done) && i.done >= 0 && i.done <= i.qty);
}
export function count(items) {
  let packed = 0, total = 0;
  for (const i of items) { packed += i.done; total += i.qty; }
  return {packed, total};
}
export function toggle(item) {
  return {...item, done: item.done === item.qty ? 0 : item.qty};
}
export function missingNote({name, items}) {
  const missing = items.filter(i => i.done < i.qty);
  if (!missing.length) return "";
  return ["Still to pack for " + name, ...missing.map(i => "- " + i.name + " × " + (i.qty - i.done))].join("\n");
}

// Catalog synonyms and activities are matched only on the device.
const catalog = {
  goggles:/\bgoggles?\b|\u6cf3\u955c/i,
  snorkel:/\bsnorkels?\b|\u547c\u5438\u7ba1/i,
  clock:/\b(alarm )?clocks?\b|\u95f9\u949f/i,
  memory:/\b(memory|sd|microsd) cards?\b|\u5b58\u50a8\u5361/i,
  binoculars:/\bbinoculars?\b|\u671b\u8fdc\u955c/i,
  compass:/\bcompass(es)?\b|\u6307\u5357\u9488/i,
  aid:/\bfirst[- ]aid\b|\u6025\u6551\u5305/i,
  mask:/\b(eye|sleep) masks?\b|\u773c\u7f69/i,
  tote:/\btotes?\b|\u624b\u63d0\u888b/i,
  pillow:/\b(neck |travel )?pillows?\b|\u9888\u6795/i,
  keys:/\bkeys?\b|\u94a5\u5319/i,
  brush:/\btoothbrush(es)?\b|\u7259\u5237/i,
  teddy:/\b(teddy|favou?rite toy|plush toy)\b|\u6cf0\u8fea\u718a/i,
  scarf:/\b(scarf|scarves|neck warmer)\b|\u56f4\u5dfe/i,
  plugs:/\bear ?plugs?\b|\u8033\u585e/i,
  tripod:/\btripods?\b|\u4e09\u811a\u67b6/i,
  battery:/\b(portable battery|power bank|spare battery|spare camera battery)s?\b|\u5145\u7535\u5b9d/i,
  adapter:/\b(plug adapters?|travel adapters?|adapters?|converters?)\b|\u8f6c\u6362\u5934/i,
  cable:/\b(cables?|cords?)\b|\u6570\u636e\u7ebf/i,
  phone:/\b(smartphones?|cellphones?)\b|^phone$|\u624b\u673a$/i,
  trousers:/\b(trousers|jeans|pants|slacks)\b|\u957f\u88e4/i,
  underwear:/\b(underwear|boxers|briefs)\b|\u5185\u88e4/i,
  pajamas:/\b(sleepwear|pajamas|pyjamas)\b|\u7761\u8863/i,
  ticketpass:/\b(tickets?|boarding pass|lift pass|booking details|rental details|transit card)\b|\u673a\u7968|\u8f66\u7968/i,
  laundry:/\b(laundry bag|dry bag|shoe bag|foldable tote)\b|\u6d17\u8863\u888b/i,
  tent:/\btents?\b|\u5e10\u7bf7/i,
  sleeping:/\b(sleeping bag|sleeping mat)s?\b|\u7761\u888b/i,
  gloves:/\b(gloves|mittens)\b|\u624b\u5957/i,
  towels:/\b(towels?|blankets?)\b|\u6bdb\u5dfe/i,
  map:/\b(maps?|guidebooks?)\b|\u5730\u56fe/i,
  lamp:/\b(headlamps?|lanterns?|flashlights?)\b|\u5934\u706f/i,
  snack:/\b(snacks?|energy bars?)\b|\u96f6\u98df/i,
  case: /\b(suitcases?|luggage|rolling case)\b|\u884c\u674e\u7bb1/i,
  camera: /\b(cameras?|dslr)\b|\u76f8\u673a/i,
  passport: /\bpassports?\b|\u62a4\u7167/i,
  phones: /\b(headphones?|earbuds?|earphones?|headsets?)\b|\u8033\u673a/i,
  shades: /\b(sunglasses|shades)\b|\u58a8\u955c|\u592a\u9633\u955c/i,
  charger: /\bchargers?\b|\u5145\u7535\u5668/i,
  bag: /\b(backpacks?|daypacks?|rucksacks?)\b|\u80cc\u5305/i,
  shoe: /\b(sneakers?|shoes?|boots?|trainers?|sandals?)\b|\u978b/i,
  shirt: /\b(t[- ]?shirts?|shirts?|tops?)\b|\u886c\u886b|T\u6064/i,
  bottle: /\b(water bottles?|flasks?|bottles?)\b|\u6c34\u58f6|\u6c34\u676f/i,
  socks: /\bsocks?\b|\u889c/i,
  coat: /\b(raincoats?|jackets?|parkas?|coats?)\b|\u96e8\u8863|\u5916\u5957/i,
  umbrella: /\bumbrellas?\b|\u4f1e/i,
  wallet: /\b(wallets?|cash|credit cards?)\b|\u94b1\u5305|\u73b0\u91d1/i,
  laptop: /\b(laptops?|computers?|notebooks?)\b|\u7535\u8111/i,
  cap: /\b(caps?|hats?)\b|\u5e3d/i,
  pouch: /\b(toiletries|toothpaste|wash bag|pouch)\b|\u6d17\u6f31/i,
  sun: /\b(sunscreen|sunblock|spf)\b|\u9632\u6652/i,
  swim: /\b(swimwear|swimsuits?|swim shorts|trunks|bikini)\b|\u6cf3\u8863/i,
  book: /\b(books?|journals?|reading)\b|\u4e66/i
};
export function artFor(value) {
  const name=canonical(value);
  return Object.keys(labels).find(id=>key(labels[id])===key(name)) ?? Object.keys(catalog).find(art => catalog[art].test(name)) ?? "gift";
}

const scenarios = [
  [/\b(beach(?:es)?|pool|swim(ming)?|snorkel\w*|surfing|island|seaside)\b|\u6d77\u8fb9|\u6d77\u6ee9|\u6e38\u6cf3|ビーチ|海水浴|プール|수영|해변|바닷가/i, "swim sun shades cap bottle"],
  [/\b(hikes?|hiking|trails?|trek\w*|camping|mountains?)\b|\u722c\u5c71|\u5f92\u6b65|\u767b\u5c71|ハイキング|キャンプ|등산|하이킹|캠핑/i, "bag shoe bottle coat socks cap"],
  [/\b(business|meetings?|conference|work trip)\b|\u51fa\u5dee|\u4f1a\u8bae|出張|会議|출장|회의/i, "laptop charger shirt wallet"],
  [/\b(fly|flying|flights?|airports?|international|abroad)\b|\u822a\u73ed|\u673a\u573a|\u51fa\u56fd|海外|空港|飛行機|해외|공항|항공/i, "passport phones charger"],
  [/\b(rain\w*|showers?|monsoon)\b|\u96e8|우천|(?:^|[\s,])비(?:[\s,가.]|$)/i, "umbrella coat"],
  [/\b(photos?|photography|sightseeing|tour|museum\w*|temples?|kyoto)\b|\u4eac\u90fd|\u6444\u5f71|\u89c2\u5149|写真|観光|교토|관광|사진/i, "camera shoe wallet"],
  [/\b(weekend|nights?|days?|hotel|overnight|vacation|holiday|trip)\b|\u65c5\u884c|\u4f4f\u5bbf|\u5929|週末|宿泊|泊|주말|여행|숙박/i, "case pouch shirt socks charger"]
];

function parseEntry(entry) {
  let name = clean(entry).replace(/\*\*|__/g,"").replace(/^[-*•\d.)\s]*\[[ xX]?\]\s*/, "").replace(/^(?:[-*•]+|\d+[.)])\s*/, "");
  const lead = name.match(/^(\d{1,2})(?:\s*[x×]\s*|\s*(?:[件双个套台本条把顶瓶副包张对盒只根支块份部卷袋枚足個着組]|켤레|벌|개|대|권|쌍)|\s+(?:pairs? of\s+)?)/i);
  const tail = name.match(/(?:\s*[×x]\s*|\s+)(\d{1,2})$/i) ??
    name.match(/\s*(?:[×x:：]\s*)?(?<!\d)(\d{1,2})\s*(?:[件双个套台本条把顶瓶副包张对盒只根支块份部卷袋枚足個着組点]|켤레|벌|개|대|권|쌍)$/i);
  const qty = Number(lead?.[1] ?? tail?.[1] ?? 1);
  if (lead) name = name.slice(lead[0].length);
  else if (tail) name = name.slice(0, -tail[0].length);
  name = clean(name.replace(/\*+/g, ""));
  if (!validName(name) || !validQty(qty)) return;
  return {name, qty, art: artFor(name), done: 0, measured: Boolean(lead || tail)};
}

export function suggest(value, existing = []) {
  const text = typeof value === "string" ? value.slice(0, 12000) : "";
  const result = [], names = new Set(existing.map(i => key(canonical(i.name))));
  const included = new Set(existing.map(i => i.art));
  const add = (item, reason) => {
    if (!item || names.has(key(canonical(item.name))) || result.length >= MAX_ITEMS) return;
    names.add(key(canonical(item.name)));
    included.add(item.art);
    result.push({...item, reason});
  };
  const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  let measuredRows = 0, segments = 0;
  for (const raw of lines) {
    const line = raw.replace(/^(?:持ち物リスト|持ち物|荷物|準備物|준비물 목록|준비물|짐 목록|짐|packing list|things to (?:bring|pack)|items?|pack|bring|take|remember to pack|i need|to pack|\u6253\u5305\u6e05\u5355|\u643a\u5e26)(?:\s*[:\uff1a]\s*|\s+)/i, "");
    const parts = line.split(/\s*(?:[,;|\u3001\uff0c\uff1b]|\s+and\s+)\s*/i);
    const listed = line !== raw || /^([-*•]|\[[ x]?\]|\d+[.)])\s*/i.test(line);
    for (const part of parts) {
      if (part.trim()) segments++;
      // Trip notes can share a line with the actual packing list.
      if(/(?:\d+\s*(?:日間?|泊|명이?|인|일|박|名|人)(?:旅|間|간)?|洗濯|세탁|빨래)/.test(part) ||
        /^(?:ハイキング|登山|雨|強風|カメラ撮影|写真撮影|등산|하이킹|비|사진 촬영|캠핑)$/.test(part))continue;
      if(/^(?:\d+\s*(?:天|晚|人|位|夜)|每\s*\d+\s*天洗(?:一次)?衣|不洗衣|徒步|有雨|下雨|摄影|露营|高温|大风)$/.test(part)) continue;
      if (/^(?:\d+|one|two|three|four|five|six)\s+(?:travell?ers?|people|persons?|adults?|children|kids?|guests?)$/i.test(part)) continue;
      if (/^(?:(?:no|without)\s+(?:laundry|washing|wash)|(?:laundry|wash)(?:\s+every)?\s+\d+\s+days?)$/i.test(part)) continue;
      const item = parseEntry(part.replace(/^and\s+/i, ""));
      if (!item || /[:!?\u3002\uff01\uff1f\uff1a]|\.$/u.test(item.name)) continue;
      if (/^(day|night|arrive|check in|visit|drive|meet|fly|flying|train|go|walk|tour|explore|shopping|leave|depart|take|we|i|my|please|packing list|lunch|dinner|breakfast|morning|evening|afternoon|sunset|sightseeing|itinerary|remember|don.t|do not)\b/i.test(item.name)) continue;
      if (scenarios.some(([re]) => re.test(item.name)) && item.art === "gift") continue;
      if (!listed && /\b(with|will|need|going|for|then)\b/i.test(item.name)) continue;
      if (item.name.split(" ").length <= 6 && (listed || parts.length > 1 || lines.length > 1 ||
        item.art !== "gift" || item.qty > 1 || !scenarios.some(([re]) => re.test(text)))) {
        const {measured,...gear}=item;
        if(measured)measuredRows++;
        add({...gear,custom:true}, "List");
      }
    }
  }
  // A measured checklist already specifies its contents. An umbrella is not a weather forecast.
  if (measuredRows && measuredRows === segments) return result;
  for (const [art, re] of Object.entries(catalog)) {
    if (!included.has(art) && re.test(text)) add({name: labels[art], art, qty: 1, done: 0}, "Mentioned");
  }
  for (const [re, arts] of scenarios) {
    if (!re.test(text)) continue;
    for (const art of arts.split(" ")) {
      if (!included.has(art)) add({name: labels[art], art, qty: 1, done: 0}, "Itinerary");
    }
  }
  return result;
}

export function snapshot(kit) {
  const party=(kit.plan?.settings?.people || kit.plan?.people)?.length || 1;
  const member=i=>party===1 ? "" : i.person===-1 ? "Shared · " : "Traveler "+((i.person??0)+1)+" · ";
  const {packed, total} = count(kit.items);
  return {
    label: kit.name,
    detail: t(packed + " of " + total + " packed")+"\n"+(total === packed ? local("All set","已齐备","準備完了","모두 챙겼어요") : t(total - packed + " left")),
    content: ["Packing list — " + kit.name,...(party>1?["Travelers — "+party]:[]), ...kit.items.map(i =>
      (i.done === i.qty ? "[x] " : "[ ] ") + i.done + "/" + i.qty + " " + member(i) + i.name)].join("\n")
  };
}
export function readSnapshot(record) {
  if (typeof record?.content !== "string" || record.content.length > 10000) return null;
  const [title, ...lines] = record.content.split("\n");
  const size=Number(lines[0]?.match(/^Travelers — ([2-4])$/)?.[1] || 1);
  if (size>1) lines.shift();
  if (!title.startsWith("Packing list — ") || !lines.length || lines.length > MAX_ITEMS) return null;
  const items = [];
  for (const line of lines) {
    const match = line.match(/^\[[ x]\] (\d{1,2})\/(\d{1,2}) (.+)$/);
    if (!match) return null;
    const member=size>1 && match[3].match(/^(?:Traveler ([1-4])|Shared) · (.+)$/);
    if(size>1 && (!member || Number(member[1])>size)) return null;
    const name = clean(member ? member[2] : match[3]);
    items.push({name, art: artFor(name), qty: Number(match[2]), done: Number(match[1]),
      ...(member ? {person:member[1] ? Number(member[1])-1 : -1} : {})});
  }
  const kit = {name: clean(title.slice("Packing list — ".length)), items};
  if(size>1) kit.plan={people:Array.from({length:size},(_,n)=>"Traveler "+(n+1))};
  return validKit(kit) ? kit : null;
}

export function readHandoff({snapshot, text}) {
  if (!Array.isArray(snapshot?.items)) return null;
  try {
    const trial = text === undefined ? {index: 0} : JSON.parse(text);
    if (!Number.isInteger(trial.index) || trial.index < 0) return null;
    const kit = readSnapshot(snapshot.items[trial.index]);
    if (!kit || text === undefined) return kit;
    if (trial.version !== 1 || !Array.isArray(trial.done) || trial.done.length !== kit.items.length) return null;
    kit.items.forEach((item, n) => { item.done = trial.done[n]; });
    return validKit(kit) ? kit : null;
  } catch { return null; }
}
