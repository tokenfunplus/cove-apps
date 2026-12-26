import { validateEvent } from './notices.js';
import { privateFields } from './privacy.js';

export const reminderOptions = [
  { minutes: -1, label: 'No reminder' },
  { minutes: 0, label: 'At meeting time' },
  { minutes: 5, label: '5 min before' },
  { minutes: 10, label: '10 min before' },
  { minutes: 15, label: '15 min before' },
  { minutes: 30, label: '30 min before' },
  { minutes: 60, label: '1 hour before' },
  { minutes: 120, label: '2 hours before' },
  { minutes: 1440, label: '1 day before' },
];

export const revisionWarning = 'Already added an earlier ticket? Edit that event in Calendar to avoid a duplicate.';
const zoneError = 'Use a city time zone like Asia/Shanghai or an offset like UTC+08:00.';
const issueError = 'Issue a valid ticket before exporting to Calendar.';
const saveError = 'Allow file saving in Cove to export a calendar file.';
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

// Resolve the wall clock on the meeting date, including transitions between
// standard time and daylight saving time. Never guess between two instants.
function meetingSeconds(date, meet, zone) {
  const wall = Date.parse(date + 'T' + meet + ':00Z');
  if (/^(UTC|GMT)$/i.test(zone)) return wall / 1000;
  if (zone && !zone.includes('/')) {
    const fixed = /^(?:UTC|GMT)([+-])(\d{1,2})(?::?(\d{2}))?$/i.exec(zone);
    if (!fixed) throw new Error(zoneError);
    const [, sign, hours, minutes = '00'] = fixed;
    const offset = Number(hours) * 60 + Number(minutes);
    if (Number(minutes) >= 60 || offset > 14 * 60) throw new Error(zoneError);
    return wall / 1000 - (sign === '-' ? -offset : offset) * 60;
  }

  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en', {
      timeZone: zone || undefined,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    throw new Error(zoneError);
  }
  function wallClock(ms) {
    const parts = Object.fromEntries(formatter.formatToParts(ms).map((p) => [p.type, Number(p.value)]));
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  }
  const day = 86_400_000;
  const candidates = new Set();
  for (const probe of [wall - day, wall, wall + day]) {
    const instant = wall - (wallClock(probe) - probe);
    if (wallClock(instant) === wall) candidates.add(instant);
  }
  if (!candidates.size) throw new Error('This local time does not exist. Check the meeting time and time zone.');
  if (candidates.size > 1) throw new Error('This local time occurs twice. Specify the UTC offset on the ticket.');
  return [...candidates][0] / 1000;
}

// Never include source messages, public notes, edited outgoing text, or any
// other fields that may have been added to a saved draft.
export function calendarEvent(record, minutes, now = Date.now() / 1000) {
  const { id, version, fields } = record ?? {};
  if (
    record?.example || record?.issued === false || typeof id !== 'string' || !uuid.test(id) ||
    id === '00000000-0000-0000-0000-000000000000' || !Number.isInteger(version) ||
    version < 1 || version > 1_000_000 || !fields
  ) throw new Error(issueError);
  if (fields.status === 'cancelled') throw new Error('This ticket was cancelled. Remove any earlier event from Calendar.');
  const { title, date, meet, place, start: show = '', zone = '', bring = '' } = fields;
  if (
    fields.status !== 'scheduled' ||
    [title, date, meet, place, show, zone, bring].some((value) => typeof value !== 'string' || /\p{Cc}/u.test(value)) ||
    title.length > 100 || place.length > 220 || bring.length > 200 || zone.length > 60 ||
    validateEvent(fields).length
  ) throw new Error(issueError);
  if (privateFields({ title, place, zone, bring }).length)
    throw new Error('Remove private details from the ticket before exporting.');
  const start = meetingSeconds(date, meet, zone.trim());
  const end = start + 3600;
  if (end > Date.parse('9999-12-31T23:59:59Z') / 1000) throw new Error('Choose an earlier date on the ticket.');
  if (start <= now) throw new Error('This meeting time has passed.');
  if (!reminderOptions.some((option) => option.minutes === minutes)) throw new Error('Choose a valid reminder.');
  if (minutes > 0 && start - minutes * 60 <= now)
    throw new Error('That reminder time has passed. Choose a shorter reminder or alert at the meeting time.');
  const notes = [show && 'Starts at: ' + show, bring && 'Bring: ' + bring].filter(Boolean).join('\n');
  return { ticketId: id, version, title, place, notes, start, end, zone: zone.trim(), minutes };
}

export function suggestedReminder(record, now = Date.now() / 1000) {
  const { start } = calendarEvent(record, -1, now);
  return [30, 15, 10, 5].find((minutes) => start - minutes * 60 > now) ?? 0;
}

function escapeText(text) {
  return text.replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
}

function stamp(seconds) {
  return new Date(seconds * 1000).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
}

// RFC 5545 counts UTF-8 octets, including the space on continuation lines.
function fold(line) {
  const encoder = new TextEncoder();
  let result = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      result += '\r\n ';
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
}

export function calendarFile(event, now = Date.now() / 1000) {
  const { ticketId, version, title, place, notes, start, end, minutes } = event;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cove//Rendezvous//EN',
    'BEGIN:VEVENT',
    'UID:' + ticketId + '@rendezvous.cove.local',
    'SEQUENCE:' + version,
    'DTSTAMP:' + stamp(now),
    'DTSTART:' + stamp(start),
    'DTEND:' + stamp(end),
    'SUMMARY:' + escapeText(title),
    'LOCATION:' + escapeText(place),
    ...(notes ? ['DESCRIPTION:' + escapeText(notes)] : []),
    ...(minutes >= 0 ? [
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      minutes ? 'TRIGGER:-PT' + minutes + 'M' : 'TRIGGER:PT0S',
      'DESCRIPTION:' + escapeText(title),
      'END:VALARM',
    ] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(fold).join('\r\n');
}

export async function saveCalendar(sdk, record, minutes) {
  // Recheck the event and alarm at the actual click, even for a long-open ticket.
  const event = calendarEvent(record, minutes);
  const text = calendarFile(event);
  const filename = 'Rendezvous-' + record.fields.date + '-v' + event.version + '.ics';
  if (sdk) {
    // Cove beta.28 and beta.29 review plain-text files and restrict extensions.
    // The downloaded bytes are iCalendar text. The user controls the final name.
    if (!sdk.supports?.('files.save') || !sdk.files?.save) throw new Error(saveError);
    const name = filename + '.txt';
    let result;
    try {
      result = await sdk.files.save({ name, text });
    } catch {
      throw new Error(saveError);
    }
    const downloaded = result?.downloaded === true;
    return {
      downloaded, name, rename: true,
      message: downloaded
        ? 'Remove .txt from the downloaded file name, then open the .ics file in Calendar.'
        : 'Export cancelled. No event was added.',
    };
  }

  // Only the standalone edition controls its own browser download.
  if (!document.documentElement.hasAttribute('data-offline')) throw new Error(saveError);
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  try {
    link.href = url;
    link.download = filename;
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return { downloaded: true, name: filename, rename: false, message: 'Open the downloaded .ics file in Calendar.' };
}
