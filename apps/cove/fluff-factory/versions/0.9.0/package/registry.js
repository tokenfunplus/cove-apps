export const personalities = [
  'Nap Expert',
  'Snack Scout',
  'Hug Magnet',
  'Daydreamer',
  'Little Rebel',
  'Lucky Charm',
  'Night Owl',
  'Shy Bean',
];

export function validBirth(data) {
  return (
    typeof data?.serial === 'string' &&
    /^FF-\d{6}$/.test(data.serial) &&
    typeof data.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.day) &&
    Number.isInteger(data.persona) &&
    data.persona >= 0 &&
    data.persona < personalities.length
  );
}

// Preserve the original local calendar day even after a time-zone change.
export function register(toys, persona, reissued = false, date = new Date()) {
  const pad = (v) => String(v).padStart(2, '0');
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  const taken = new Set(toys.map((t) => t.birth?.serial));
  let ticket = Math.floor(Math.random() * 1000000);
  let serial;
  do {
    serial = 'FF-' + String(ticket).padStart(6, '0');
    ticket = (ticket + 1) % 1000000;
  } while (taken.has(serial));
  return { serial, day, persona: persona ?? Math.floor(Math.random() * personalities.length), reissued };
}
