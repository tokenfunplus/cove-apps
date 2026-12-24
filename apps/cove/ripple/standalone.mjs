import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const source = resolve(root, 'versions/1.1.0/package');
const out = resolve(root, '../../../.artifacts/Ripple.html');
const read = (filename) => readFile(resolve(source, filename), 'utf8');
const style = await read('style.css');
let html = (await read('index.html')).replace(
  /<link rel="stylesheet" href="style\.css"\s*\/?>/,
  () => '<style>' + style + '</style>',
);
for (const [tag, file] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  const code =
    file === '/cove-sdk.js' ? await readFile(resolve(root, 'encoder.js'), 'utf8') : await read(file);
  html = html.replace(tag, () => '<script>\n' + code + '\n</script>');
}
if (/<(?:script src|link rel="stylesheet")/.test(html) || !html.includes('<style>')) {
  throw new Error('Ripple still has external references.');
}
await mkdir(dirname(out), { recursive: true });
await writeFile(out, html);
