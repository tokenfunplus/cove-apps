import { needsConfirmation, parseNotices, validateEvent } from './notices.js';
import { cleanNotice, privateFields } from './privacy.js';
import { joinScanLines, suggestedArtwork } from './scan.js';

// A scan can be sent without inspection only when the public plan stands on
// its own. Do not use a saved ticket or a model guess to supply missing facts.
const unresolved =
  /\b(?:on hold|postponed indefinitely|called off|cancel(?:led|ed)?|tbd|tba|undecided|to be confirmed|pending|unconfirmed)\b|\u53d6\u6d88|\u5f85\u5b9a|\u5f85\u901a\u77e5|\u6682\u505c|\u53e6\u884c\u901a\u77e5/i;
const missingChange =
  /(?:\b(?:postponed|delayed|moved|rescheduled|changed|wrong (?:time|place)|closed)|\u6539\u671f|\u63a8\u8fdf|\u5ef6\u671f|\u53d8\u66f4|\u5173\u95ed|\u7ef4\u4fee)\s*(?:[\u3002.!?]+\s*)?$/i;
const unsafe =
  /[\p{Cf}\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]|[<>{}\x60]|(?:https?:\/\/|www\.|javascript:|data:)|\b(?:system|assistant|developer)\s*:|\b(?:ignore|disregard|override)\b|(?:\u5ffd\u7565|\u65e0\u89c6).{0,16}(?:\u6307\u4ee4|\u63d0\u793a\u8bcd|\u89c4\u5219)/iu;
const placeholder = /^(?:unknown|none|null|n\/a|here|there|somewhere|hello|hi|hey|ok|okay|\u4f60\u597d|\u672a\u77e5|\u4e0d\u8be6|\u90a3\u91cc|\u8fd9\u91cc)$/i;
const eventName =
  /\b(?:club|class|workshop|meeting|trip|lecture|talk|training|run|show|tour|walk|conference|practice|match|rehearsal|study|hike)\b|\u6d3b\u52a8|\u6bd4\u8d5b|\u4f1a\u8bae|\u8bfe|\u8bad\u7ec3|\u6559\u5b66|\u65c5\u884c|\u5f92\u6b65|\u6392\u7ec3|\u805a\u4f1a|\u8bb2\u5ea7/i;
const limits = { title: 100, place: 220, bring: 200, zone: 60 };

export function quickTicket(text, now = new Date()) {
  if (typeof text !== 'string' || !text.trim()) return { reason: 'No readable invitation was found.' };
  if (text.length > 12000) return { reason: 'Review a shorter section of this conversation.' };
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) return { reason: 'Check the event date.' };

  const scan = joinScanLines(text);
  const cleaned = cleanNotice(scan);
  // A private label can introduce multiple lines. Do not interpret a possible
  // continuation as another meeting place, time change or item to bring.
  if (cleaned.removed) {
    const rows = scan.trimEnd().split(/\r\n?|\n/);
    if (rows.slice(0, -1).some((row) => privateFields({ row }).length))
      return { reason: 'Check where the private details end.' };
  }
  const notice = cleaned.text.normalize('NFKC');
  if (!notice || unsafe.test(notice)) return { reason: 'Check the public invitation before issuing.' };

  const { fields, warnings, proposals } = parseNotices(notice, {}, now);
  if (/^(?:yesterday|昨天)\s*(?:上午|下午)?\d{1,2}:\d{2}/im.test(notice))
    return { reason: 'Check the event date.' };
  if (fields.status !== 'scheduled' || unresolved.test(notice) ||
      needsConfirmation(notice) || missingChange.test(notice.trimEnd()))
    return { reason: 'Check whether the event is still scheduled.' };
  if (warnings.length || proposals.some((p) => p.pending) || validateEvent(fields).length)
    return { reason: 'Check the event, date, meeting time and place.' };

  // Project only the short ticket fields. Free-form notes, OCR, sender names
  // and proposal evidence have no place in a one-click Chat attachment.
  const { title, date, meet, place, start = '', zone = '', bring = '' } = fields;
  // A standalone name above a message may be its sender. Accept such a
  // heading only when it actually looks like the name of an event.
  const artwork = suggestedArtwork(title);
  const heading = proposals.find((p) => p.key === 'title').source.replace(/[\s.!?\u3002]+$/, '');
  if (/\(\d+\)$/.test(title) || (heading === title && !artwork && !eventName.test(title)))
    return { reason: 'Check the event name.' };

  const ticket = {
    title, date, meet, place, start, zone, bring,
    status: 'scheduled',
    template: artwork || 'express',
    notes: '',
  };
  if (privateFields(ticket).length || Object.entries(limits).some(([key, max]) =>
    ticket[key].length > max || placeholder.test(ticket[key]) || /\d{4,}|\b(?:code|pin|token)\s+\S*\d|(?:^|,\s*)=/i.test(ticket[key])))
    return { reason: 'Check the public ticket details.' };
  return { fields: ticket };
}
