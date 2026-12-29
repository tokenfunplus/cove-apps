// Keep runtime strings reversible for local editing, including script bundles
// checked by the Cove repository's English source-text checker.
const fs = require('node:fs')
const path = require('node:path')
const mode = process.argv[2]
if (!['edit', 'pack'].includes(mode)) throw Error('Choose edit or pack.')
const letters = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
for (const name of [
  'tales-a',
  'tales-b',
  'languages',
  'camp-languages',
  'correspondence',
  'app',
  'roadside',
  'friend-lines',
  'traveler-tales',
  'errands',
  'duets',
  'notebook',
]) {
  const file = path.join(__dirname, 'package', name + '.js')
  const source = fs.readFileSync(file, 'utf8')
  const text =
    mode === 'edit'
      ? source.replace(/\\u([0-9a-fA-F]{4})/g, (token, hex) => {
          const c = String.fromCharCode(parseInt(hex, 16))
          return letters.test(c) ? c : token
        })
      : source.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu, (c) =>
          JSON.stringify(c)
            .slice(1, -1)
            .split('')
            .map((char) => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'))
            .join(''),
        )
  if (text !== source) fs.writeFileSync(file, text)
}
