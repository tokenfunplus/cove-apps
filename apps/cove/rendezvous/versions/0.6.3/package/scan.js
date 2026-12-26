import { privateFields } from './privacy.js';

// OCR reports visual lines, including soft wraps inside an invitation. Preserve
// message boundaries unless the text on both sides completes a known phrase.
const speaker = /^(?:@|\[|\d{1,2}[:：]\d\d|[\p{L}·][\p{L} .·_-]{0,24}[:：])/u;
const newMessage =
  /^(?:i|i'm|i'll|we|please|maybe|meet|bring|starts?|show|how|why|what|change|instead|actually)\b/i;
const venueEnd = /(?:[东南西北前后正侧]门|入口|出口|集合|见面|碰头|汇合|碰面)$/;
const gate = /^(?:[\p{Script=Han}A-Za-z0-9]{0,10}(?:门|[出入]口|场|馆|厅|店|园|楼|站|院|前台|中心|室|广场))?(?:集合|见面|碰头|汇合|碰面)/u;
const venuePrefix = /(?:^|[,，。:：\s\d点半分]|改|换)(?:在|于|改到|改成)[\p{Script=Han}A-Za-z0-9]{1,24}$/u;
const splitAction = /(?:集\n合|碰\n头|见\n面|汇\n合|碰\n面)$/;
const englishPlace = /\bmeet(?: up)? (?:at|in|by)(?: (?:the|a|an))?$/i;
const placeFragment = /^(?:[\p{L}'-]+ ){0,5}(?:gate|entrance|station|library|lobby|hall|museum|park|exit|room|court|cafe|desk|door|square|center|centre)\b/iu;

function continuation(left, right) {
  if (!left || !right || speaker.test(right) || newMessage.test(right)) return;
  if (privateFields({ left, right }).length) return;
  if (venuePrefix.test(left)) {
    if (splitAction.test(left.at(-1) + '\n' + right[0])) return '';
    if (/[门出入]$/.test(left) && /^口(?:集合|见面|碰头|汇合|碰面)/.test(right)) return '';
    if (/^(?:集合|见面|碰头|汇合|碰面)/.test(right)) return '';
    if (!venueEnd.test(left) && gate.test(right)) return '';
  }
  // If the right line ends a named venue with an explicit clock, a
  // sentence like "Meet at North\nGate at 19:00" has one location.
  if (/\bmeet(?: up)? (?:at|in|by)(?: [\p{L}'-]+){0,5}$/iu.test(left) &&
      /^(?:[\p{L}'-]+ ){1,5}at (?:[01]?\d|2[0-3])[:：][0-5]\d\b/iu.test(right)) return ' ';
  if (/\bmeet(?: up)?$/i.test(left) && /^(?:at|in|by)\b/i.test(right)) return ' ';
  if (englishPlace.test(left) && placeFragment.test(right)) return ' ';
  if (/\bbring$/i.test(left) && /^(?:your|a|an|the|some)\s+[A-Za-z]/.test(right)) return ' ';
}

const groupHeading = /^.{1,80}[(\uff08]\s*\d{1,4}\s*[)\uff09]\s*$/u;
const timestamp = /^(?:(?:today|yesterday|\u4eca\u5929|\u6628\u5929)\s*)?(?:\u4e0a\u5348|\u4e0b\u5348)?(?:[01]?\d|2[0-3])[:\uff1a][0-5]\d(?:\s*[ap]m)?$/i;
const sender = /^[\p{L}][\p{L}\p{M}._ \u00b7-]{0,23}$/u;
const plan = /\b(?:meet|meeting|tomorrow|tonight|bring)\b|(?:活动(?:名称)?|标题|event)\s*[:：]|\u660e[\u5929\u665a\u65e9]|\u96c6\u5408|\u78b0\u5934|\u5f00\u6f14/iu;

// Only remove chrome when the layout looks like a group conversation.
// A bare clock on an ordinary invitation is often the meeting time.
function groupMessages(text) {
  const rows = text.trim().split(/\r\n?|\n/).map(s => s.trim()).filter(Boolean);
  const head = rows.findIndex((s, i) => i < 3 && groupHeading.test(s));
  const first = head + 1;
  // A cropped avatar can produce a lone digit before the sender. Ignore
  // it only after a group timestamp and directly before an explicit title.
  const artifact = head >= 0 && /^\d$/.test(rows[first + 1] || '') &&
    /^(?:活动(?:名称)?|标题|event|title)\s*[:：]/i.test(rows[first + 3] || '');
  const speakerIndex = first + (artifact ? 2 : 1);
  const name = rows[speakerIndex];
  // A relative date in a historical message has no reliable reference day.
  if (/^(?:yesterday|昨天)/i.test(rows[first] || '')) return text;
  if (!timestamp.test(rows[first] || '') || !name || !sender.test(name) || plan.test(name) ||
      !plan.test(rows.slice(speakerIndex + 1).join('\n')) ||
      (head < 0 && !rows.slice(speakerIndex + 1).includes(name))) return text;
  const body = rows.slice(speakerIndex + 1);
  // A repeated standalone sender following a clock is strong evidence for
  // another message boundary. Preserve ambiguous clocks for review.
  return body.filter((row, i) => !(timestamp.test(row) && body[i + 1] === name)).join('\n');
}

export function suggestedArtwork(title) {
  if (/\b(?:concert|festival|jazz|gig|band|live show|music)\b|\u97f3\u4e50|\u6f14\u5531|\u4e50\u961f|\u6b4c\u53cb/i.test(title)) return 'live';
  if (/\b(?:coffee|supper|dinner|lunch|brunch|picnic|party)\b|\u805a\u9910|\u5496\u5561|\u665a\u996d|\u91ce\u9910|\u805a\u4f1a/i.test(title)) return 'social';
  if (/\b(?:museum|gallery|expo|exhibition|park)\b|\u535a\u7269\u9986|\u5c55\u89c8|\u7f8e\u672f\u9986|\u516c\u56ed/i.test(title)) return 'standard';
}

export function joinScanLines(text) {
  const lines = groupMessages(text).split(/(\r\n?|\n)/);
  let output = lines[0];
  for (let i = 0; i + 2 < lines.length; i += 2) {
    const left = lines[i].trimEnd();
    const right = lines[i + 2].trimStart();
    const glue = continuation(left, right);
    if (glue === undefined) output += lines[i + 1] + lines[i + 2];
    else output = output.trimEnd() + glue + right;
  }
  return output;
}
