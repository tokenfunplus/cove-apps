// Create a portable preview. All rows live in memory until the page reloads.
const { readFileSync, writeFileSync, readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const source = resolve(__dirname, '../../versions/0.5.0/package');
const read = (f) => readFileSync(resolve(source, f), 'utf8');
const mime = {
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  css: 'text/css',
  js: 'text/javascript',
};
const url = (f) =>
  'data:' + mime[f.split('.').at(-1)] + ';base64,' + readFileSync(resolve(source, f)).toString('base64');
const art = Object.fromEntries(
  readdirSync(source)
    .filter((f) => /\.(webp|png)$/.test(f))
    .map((f) => [f, url(f)]),
);
function host() {
  const data = new Map();
  let seq = 0;
  function put(kind, id, doc) {
    const key = kind + '/' + id;
    data.set(key, { kind, id, rev: (data.get(key)?.rev || 0) + 1, doc, pos: ++seq });
  }
  const save = (kind, r) => put(kind, r.id, JSON.stringify(r));
  const sql = {
    async migrate() {
      const day = SB.today();
      for (let i = 0; i < 40; i++) {
        const items = ['goblet', 'db-bench', 'one-row', 'db-rdl', 'plank'].map((exerciseId, n) => ({
          exerciseId,
          rest: 90,
          sets: Array.from({ length: n < 3 ? 3 : 2 }, (_, j) => ({
            kind: 'work',
            done: true,
            kg: n === 4 ? null : [14, 12, 12, 16][n] + 2 * Math.floor(i / 8),
            reps: n === 4 ? 0 : 8 + ((j + i) % 3),
            seconds: n === 4 ? 30 + i : 0,
          })),
        }));
        const start = Date.now() - (40 - i) * 259200000;
        save('session', {
          id: 'example-' + i,
          day: SB.shift(day, -(40 - i) * 3),
          started: start,
          ended: start + (32 + (i % 8)) * 60000,
          name: 'Full body A',
          items,
          prescribed: items.map((x) => ({ exerciseId: x.exerciseId, sets: 3 })),
        });
        save('body', {
          id: 'sample-' + i,
          day: SB.shift(day, -(40 - i) * 3),
          kg: 69 + Math.sin(i) * 0.8 + i * 0.035,
        });
      }
      save('target', { id: day, v: [2200, 120, 260, 70] });
    },
    async dataVersion() {
      return String(seq);
    },
    async query(q, [pos, n]) {
      if (q.startsWith('SELECT rev')) return [data.get(pos + '/' + n)].filter(Boolean);
      return [...data.values()]
        .filter((r) => r.pos > pos)
        .sort((a, b) => a.pos - b.pos)
        .slice(0, n);
    },
    async transaction(ops) {
      for (const {
        params: [kind, id, doc, rev],
      } of ops)
        if ((data.get(kind + '/' + id)?.rev || 0) !== rev) throw Error('Reload the preview.');
      for (const {
        params: [kind, id, doc],
      } of ops)
        put(kind, id, doc);
    },
  };
  window.cove = {
    ready: Promise.resolve(),
    ui: { getContext: () => ({}), onContextChange() {} },
    supports: (k) => k === 'media.export',
    sql,
    media: {
      export: async ({ name, dataUrl }) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = name;
        a.click();
        return { downloaded: true };
      },
    },
  };
}
const css = `#preview-info{text-align:center;padding:8px 12px;background:var(--navy);color:var(--paper);font:600 12px system-ui}.in-workout #preview-info{display:none}`;
const html = read('index.html')
  .replace(
    '<title>Setbook</title>',
    `<title>Setbook · Offline preview</title><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' data:; style-src 'unsafe-inline'; img-src data:; connect-src 'none'"><style>${css}</style>`,
  )
  .replace(
    '<main id="page">',
    '<div id="preview-info">Preview · Sample workouts · Reload to reset · Voice and local AI require Cove</div><main id="page">',
  )
  .replace(
    /<link rel="stylesheet" href="([^"]+)" \/>/g,
    (_, f) =>
      '<style>' +
      read(f).replace(/url\('([^']+)'\)/g, (_, filename) => 'url(' + url(filename) + ')') +
      '</style>',
  )
  .replace(
    '<script src="/cove-sdk.js"></script>',
    `<script>const sampleArt=${JSON.stringify(art)};(${host.toString()})();</script>`,
  )
  .replace(/<script src="([^"]+\.js)"><\/script>/g, (_, f) => {
    if (f !== 'app.js') return '<script src="' + url(f) + '"></script>';
    const code = read(f).replace(/img\.src\s*=\s*([^;]+);/g, 'img.src=sampleArt[$1];');
    return '<script src="data:text/javascript;base64,' + Buffer.from(code).toString('base64') + '"></script>';
  });
writeFileSync(process.argv[2] || 'Setbook-preview.html', html);
