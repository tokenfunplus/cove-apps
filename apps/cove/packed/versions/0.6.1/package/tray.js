import {t,currentLanguage,raw,guest,caption,display} from "./lang.js";
import {labels, count} from "./kit.js";
import {itemLabel,peopleFor,owner} from "./travel.js";

// Each design uses a 100-unit die line. Empty pockets retain the shape of the missing item.
const outlines = {
  goggles:"M7 47Q38 9 93 47M8 46C48 35 40 54 50 48S79 36 92 46C105 80 57 82 55 59H45C42 82 -5 80 8 46Z",
  snorkel:"M8 34H71L77 62Q70 73 52 64L42 51L30 64Q4 76 8 34ZM87 9V72Q87 96 63 86",
  clock:"M85 57A35 35 0 1 1 15 57A35 35 0 1 1 85 57ZM8 33Q13 6 40 12M92 33Q87 6 60 12M30 46L50 57L69 40",
  memory:"M19 8H66L81 23V92H19ZM29 12V26M39 12V26M49 12V26M59 12V26M25 34H75V85H25Z",
  binoculars:"M5 82L11 21H42L46 82ZM54 82L58 21H89L95 82ZM48 40H52M9 66H45M55 66H94",
  compass:"M87 57A37 37 0 1 1 13 57A37 37 0 1 1 87 57ZM33 77L43 52L67 36L56 62ZM58 13A8 8 0 1 1 42 13A8 8 0 1 1 58 13Z",
  aid:"M36 25V12H64V25M8 25H92V88H8ZM42 37H58V49H70V65H58V77H42V65H30V49H42Z",
  mask:"M7 49Q7 26 50 26Q93 26 93 49C93 92 66 77 50 60C32 78 7 92 7 49Z",
  tote:"M10 36H90V90H10ZM30 36Q30 4 50 4Q70 4 70 36",
  pillow:"M6 51C6 -5 94 -5 94 51Q94 91 68 91Q50 91 62 63C78 22 22 22 38 63Q50 91 32 91Q6 91 6 51Z",
  keys:"M46 33A19 19 0 1 1 8 33A19 19 0 1 1 46 33ZM22 54V91H33V81H39V72H33V54M47 21L73 15L94 79L63 88Z",
  brush:"M43 38V9H57V38L61 47V93H39V47ZM43 19H57M43 28H57",
  teddy:"M26 36C9 24 26 5 37 15Q50 10 63 15C74 5 91 24 74 36L70 44Q100 65 82 68Q94 101 58 88H42Q6 101 18 68Q0 65 30 44ZM40 32H42M58 32H60",
  scarf:"M12 76L35 8H65L88 76L63 89L50 42L37 89ZM18 67L41 78M59 78L82 67",
  plugs:"M7 77Q6 20 28 20Q48 20 47 77ZM53 77Q52 20 73 20Q94 20 93 77Z",
  tripod:"M39 11H61V36H39ZM44 36L10 87M56 36L90 87M50 36V93M61 20H76V32",
  case:"M34 25V9Q34 4 39 4H61Q66 4 66 9V25M26 25H74Q82 25 82 33V85Q82 92 74 92H26Q18 92 18 85V33Q18 25 26 25ZM32 92V97M68 92V97M35 38V78M50 38V78M65 38V78",
  camera:"M12 26H32L38 16H62L68 26H90Q96 26 96 34V77Q96 84 88 84H12Q4 84 4 76V34Q4 26 12 26ZM74 54A22 22 0 1 1 30 54A22 22 0 1 1 74 54ZM80 36H86",
  passport:"M22 5H75Q84 5 84 13V87Q84 95 75 95H22Q15 95 15 87V13Q15 5 22 5ZM28 5V95M72 48A18 18 0 1 1 36 48A18 18 0 1 1 72 48ZM38 48H70M45 78H63",
  phones:"M10 62V42A40 37 0 0 1 90 42V62M9 61Q6 49 20 47L27 45L42 85L31 90Q20 94 15 80ZM91 61Q94 49 80 47L73 45L58 85L69 90Q80 94 85 80Z",
  shades:"M5 34Q28 26 44 34Q50 38 56 34Q72 26 95 34Q94 73 71 68Q58 66 54 45H46Q42 66 29 68Q6 73 5 34Z",
  charger:"M31 32V9Q31 4 37 4Q42 4 42 9V32M60 32V9Q60 4 66 4Q71 4 71 9V32M26 32H76Q85 32 85 41V84Q85 95 75 95H26Q15 95 15 84V41Q15 32 26 32Z",
  bag:"M37 19V11Q50 0 63 11V19M16 46Q16 17 50 17Q84 17 84 46V82Q84 94 72 94H28Q16 94 16 82ZM28 81V57H72V81Z",
  shoe:"M12 61L40 49L51 29L73 40L85 32Q94 38 94 74Q91 83 78 83H21Q5 82 5 71Q5 64 12 61ZM7 70H92",
  shirt:"M32 11Q50 30 68 11L95 31L82 50L72 44V91H28V44L18 50L5 31Z",
  bottle:"M36 24V6H64V24L74 34V83Q74 94 63 94H37Q26 94 26 83V34ZM36 24H64",
  socks:"M38 9H74V61L40 91Q24 100 15 83Q9 69 26 59L38 49ZM38 25H74",
  coat:"M29 22Q50 -7 71 22L94 66L80 74L70 53V92H30V53L20 74L6 66ZM50 35V92M29 22L50 35L71 22",
  umbrella:"M5 49A45 39 0 0 1 95 49Q84 39 73 49Q62 39 50 49Q38 39 27 49Q14 39 5 49ZM50 49V81Q50 99 66 90",
  wallet:"M10 22H81Q92 22 92 33V78H10ZM92 42H66V60H92",
  laptop:"M14 66V18H86V66L96 82H4ZM14 66H86",
  cap:"M11 57Q10 16 50 16Q90 16 89 57L96 76Q50 65 4 76ZM11 57H89",
  pouch:"M8 47Q10 27 31 27H69Q90 27 92 47V78H8ZM10 40H90",
  sun:"M22 8H78L68 78H32ZM32 78V93H68V78M60 42A10 10 0 1 1 40 42A10 10 0 1 1 60 42",
  swim:"M16 18H84L94 80H56L50 58L44 80H6ZM14 32H86",
  book:"M20 12Q20 6 26 6H82V84H26Q14 88 26 94H82M20 12V89M34 9V82",
  phone:"M32 5H68Q77 5 77 14V86Q77 95 68 95H32Q23 95 23 86V14Q23 5 32 5ZM42 14H58M47 84H53",
  battery:"M26 8H74Q82 8 82 19V82Q82 92 74 92H26Q18 92 18 82V18Q18 8 26 8ZM34 23H66M47 83H64",
  trousers:"M22 12H78L85 90H56L50 48L44 90H15ZM21 25H79M38 25Q38 40 19 41",
  underwear:"M16 21H84L94 78H52L50 66L48 78H6ZM14 34H86",
  pajamas:"M16 22L39 9L50 30L61 9L84 22V90H16ZM50 30V90M60 43H74V56H60Z",
  ticketpass:"M5 24H95V76H5ZM69 24V76M17 52L52 40M27 35L40 45L36 62",
  laundry:"M24 9H76L66 25Q88 46 87 84Q85 94 50 92Q15 94 13 84Q12 46 34 25ZM23 25H76",
  adapter:"M17 29H83V90H17ZM32 29V10M68 29V10M40 51V63M60 51V63M45 77H55",
  tent:"M5 82L32 23L50 14L74 20L95 82ZM23 82L50 22L77 82M50 22V82",
  sleeping:"M17 23H83Q96 23 96 50Q96 77 83 77H17Q4 77 4 50Q4 23 17 23ZM35 23V77M73 23V77",
  gloves:"M17 80V64Q2 35 17 41V20Q28 1 40 21V80ZM61 80V21Q72 1 84 21V42Q99 35 84 64V80ZM17 69H40M61 69H84",
  towels:"M16 21H84Q97 21 89 50Q97 79 85 79H16Q3 79 11 50Q3 21 16 21ZM11 50H89M69 21V79",
  map:"M7 21L35 12L64 21L93 12V79L64 88L35 79L7 88ZM35 12V79M64 21V88",
  lamp:"M22 48Q0 48 10 22Q50 8 90 22Q100 48 78 48M75 57A25 25 0 1 1 25 57A25 25 0 1 1 75 57ZM40 54H60",
  cable:"M14 73Q-3 10 50 10Q104 10 86 73L73 70Q90 24 50 24Q10 24 28 70ZM11 74L31 68L35 86L16 91ZM68 69L90 75L83 91L65 86Z",
  snack:"M6 27H94L90 50L94 73H6L10 50ZM20 27V73M80 27V73",
  gift:"M12 48H88V90H12ZM6 28H94V48H6ZM50 28C12 26 20 -11 50 28C81 -11 90 26 50 28V90"
};

export function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = t(text);
  if (className) node.className = className;
  return node;
}
export function toy(art) {
  const img = element("img");
  img.alt = "";
  img.src = "art/" + art + ".png";
  img.draggable = false;
  img.dataset.art = art;
  return img;
}
// Reflections on the raised clear cover follow the items in the Kyoto tray.
const highlights = {
  case:"M13 32 Q15 23 26 22 H31 Q36 22 37 19 M70 20 Q72 22 76 22 Q85 22 87 30 M12 93 Q14 96 22 96 M78 96 Q85 96 87 93",
  camera:"M7 15 Q10 10 17 10 H37 M42 10 H78 M79 10 Q91 10 92 17 M7 85 Q9 89 15 89 M85 89 Q91 89 93 84",
  passport:"M10 14 Q13 10 21 10 H53 M75 10 Q88 10 90 17 M9 84 Q11 90 20 90 M79 91 Q89 91 91 86",
  phones:"M10 16 Q12 10 20 10 L30 10 M68 10 L78 10 Q86 10 89 15 M12 86 Q15 91 23 91 H32 M68 91 H78 Q87 91 88 87",
  shades:"M8 35 Q24 27 39 34 Q50 39 59 34 Q72 27 91 35 M13 82 Q14 84 23 84 H76 Q83 84 85 82 M17 12 Q22 11 33 11 H76 Q80 11 83 12"
};
function reflection(art) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 100 100");
  svg.setAttribute("preserveAspectRatio","none");
  svg.classList.add("reflection");
  svg.setAttribute("aria-hidden","true");
  const line = document.createElementNS(svg.namespaceURI,"path");
  line.setAttribute("d",highlights[art]);
  svg.append(line);
  return svg;
}
function pocket(item, onTap) {
  const button = element("button", undefined, "slot");
  button.onclick = onTap;
  button.dataset.mold = item.art;
  const shape = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  shape.setAttribute("viewBox", "0 0 100 100");
  shape.setAttribute("aria-hidden", "true");
  shape.classList.add("outline");
  const path = document.createElementNS(shape.namespaceURI,"path");
  path.setAttribute("d", outlines[item.art]);
  shape.append(path);
  const img = toy(item.art);
  img.className = "toy";
  const missing = element("span", undefined, "missing");
  const length = [...display(item)].reduce((n,c) => n + (c.codePointAt(0)>255 ? 1.9 : 1), 0);
  if (length > 9) missing.classList.add(length > 15 ? "long" : "medium");
  missing.append(element("span",raw(display(item))));
  const tag = element("span", raw(display(item)), "name-tag");
  if (item.name !== labels[item.art] || item.art === "gift") tag.classList.add("named");
  button.append(shape, missing, img, element("span", "", "glint"), tag, element("span","","flag"));
  if (highlights[item.art]) button.append(reflection(item.art));
  return button;
}
const $ = selector => document.querySelector(selector);
export function renderKit(kit, page, writable, onToggle, onAdd, animate = false) {
  const {packed,total} = count(kit.items);
  const meter = $("#meter"), text = packed + " / " + total;
  if (animate && meter.textContent !== text) {
    meter.classList.remove("punch");
    void meter.offsetWidth;
    meter.classList.add("punch");
  }
  meter.textContent = text;
  meter.classList.toggle("complete", total > 0 && packed === total);
  meter.dataset.size = text.length < 6 ? "" : text.length < 8 ? "m" : text.length < 10 ? "l" : "xl";
  meter.setAttribute("aria-label", t(packed + " of " + total + " packed. Quick pack"));
  $("#trips span").textContent = kit.name;
  $("#trips").title = t("Trips · " + kit.name);
  $("#trips").classList.toggle("long",kit.name.length > 7);
  $("#add").disabled = !writable;
  $("#edit b").textContent = t(writable ? "Edit kit" : "View kit");
  const pages = Math.max(1, Math.ceil(kit.items.length / 6));
  $(".board").classList.toggle("paged", pages > 1);
  $("#pages").hidden = pages === 1;
  $("#pages span").textContent = t(page + 1 + " / " + pages);
  const tray = $("#tray");
  const items = kit.items.slice(page * 6, page * 6 + 6);
  const people=peopleFor(kit);
  const key = JSON.stringify([currentLanguage(),kit.id, page, people, items.map(i=>[i.name,i.art,i.person])]);
  if (tray.dataset.layout !== key) {
    tray.replaceChildren();
    tray.dataset.layout = key;
    for (let n = 0; n < 6; n++) {
      const i = page * 6 + n;
      if (items[n]) {
        const slot=pocket(items[n], () => onToggle(i));
        if (people.length>1) slot.append(element("span",raw(items[n].person===-1?t("Shared"):guest(owner(items[n],people))),"owner-tag"));
        tray.append(slot);
      }
      else {
        const spare = element("button",undefined,"slot spare");
        spare.append(element("span","+"));
        spare.setAttribute("aria-label",t("Add to empty pocket"));
        spare.onclick = onAdd;
        tray.append(spare);
      }
    }
  }
  [...tray.children].forEach((slot,n) => {
    slot.disabled = !writable;
    const item = items[n];
    if (!item) return;
    const complete = item.done === item.qty;
    const action = (complete ? "Unpack " : "Pack ") + caption(item,people);
    slot.title = t(action + (item.qty > 1 ? " · " + item.done + "/" + item.qty : ""));
    slot.setAttribute("aria-label", slot.title);
    slot.setAttribute("aria-pressed", complete ? "true" : item.done ? "mixed" : "false");
    slot.classList.toggle("empty", item.done === 0);
    const flag = slot.querySelector(".flag");
    flag.hidden = item.qty === 1;
    flag.textContent = t(item.done && !complete ? item.done + "/" + item.qty : "×" + item.qty);
    slot.classList.remove("landing");
    if (animate && slot.dataset.done !== String(item.done)) {
      void slot.offsetWidth;
      slot.classList.add("landing");
    }
    slot.dataset.done = item.done;
  });
}
