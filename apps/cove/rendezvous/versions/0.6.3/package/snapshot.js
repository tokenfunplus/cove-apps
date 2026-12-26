// The record picker shows content verbatim. Indent continuations so a multiline
// public note cannot turn into another field when the saved card is reopened.
const columns = {
  title: 'Event',
  date: 'Date',
  meet: 'Meet at',
  start: 'Starts at',
  zone: 'Time zone',
  place: 'Meeting point',
  bring: 'Bring',
  notes: 'Public note',
};
export function snapshotText({ id, version, fields }) {
  return [
    fields.status === 'cancelled' ? 'CANCELLED' : 'Scheduled',
    ...Object.entries(columns)
      .filter(([key]) => fields[key])
      .map(([key, label]) => label + ': ' + fields[key].replace(/\n/g, '\n  ')),
    'Ticket V' + version + ' · ' + fields.template + ' · ' + id,
  ].join('\n');
}

function readText(text) {
  const lines = text.split(/\n(?!  )/);
  const status = lines.shift();
  if (!['Scheduled', 'CANCELLED'].includes(status)) return null;
  const ref = /^Ticket V([1-9]\d*) · (express|live|social|standard) · ([a-zA-Z0-9_-]{1,128})$/.exec(lines.pop());
  if (!ref) return null;
  const fields = { status: status === 'CANCELLED' ? 'cancelled' : 'scheduled', template: ref[2] };
  for (const [key, label] of Object.entries(columns)) {
    const prefix = label + ': ';
    fields[key] = lines[0]?.startsWith(prefix) ? lines.shift().slice(prefix.length).replace(/\n  /g, '\n') : '';
  }
  if (lines.length) return null;
  return { id: ref[3], version: Number(ref[1]), fields };
}

export function ticketFrom(item) {
  try {
    const text = item.content;
    if (typeof text !== 'string' || text.length > 16384) return null;
    const { id, version, fields } = text.startsWith('{') ? JSON.parse(text) : readText(text);
    if (
      typeof id !== 'string' ||
      !id.length ||
      id.length > 128 ||
      id.includes('\0') ||
      !Number.isSafeInteger(version) ||
      version < 1 ||
      !fields ||
      !['scheduled', 'cancelled'].includes(fields.status) ||
      Object.values(fields).some((v) => typeof v !== 'string')
    )
      return null;
    return { id, version, fields };
  } catch {
    return null;
  }
}

export function handoffTickets(handoff) {
  const tickets = Array.isArray(handoff?.snapshot?.items)
    ? handoff.snapshot.items.map(ticketFrom).filter(Boolean)
    : [];
  if (!handoff?.text) return tickets;
  try {
    const ref = JSON.parse(handoff.text);
    return tickets.filter((t) => t.id === ref.id && t.version === ref.version);
  } catch {
    return [];
  }
}
