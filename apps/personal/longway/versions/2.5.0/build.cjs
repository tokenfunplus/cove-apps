// Run in the source directory. The author CLI packages only the package folder.
const fs = require('node:fs')
const sharp = require('sharp')
const p = 'package/'
const read = (a) => fs.readFileSync(p + a, 'utf8')
const data = (name, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(p + name).toString('base64')
const icon = `<svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
<defs><clipPath id="shape"><rect x="4" y="4" width="248" height="248" rx="56"/></clipPath></defs>
<g clip-path="url(#shape)">
<path fill="#6cc3cd" d="M0 0h256v256H0z"/><circle cx="172" cy="77" r="42" fill="#ffde83"/>
<path d="M-8 171 100 38l51 69 26-25 98 90v53H0" fill="#3a7474"/>
<path d="M100 38 124 147 151 107" fill="#24555e"/>
<path d="M54 95l46-57 43 58-29-16-15 15-11-19z" fill="#fff5d3"/>
<path d="M0 151Q127 168 259 114V256H0Z" fill="#9ab557"/>
<path d="M0 140Q160 136 262 217V258H0Z" fill="#527e44"/>
<path d="M164 143Q64 155 142 168S217 201 120 262H27Q59 217 135 197T115 171T164 143" fill="#ffce78"/>
<path d="M27 94 1 156H12L-8 186H14L-24 219H79L51 185H64L42 154H52Z M217 80l-22 64h11l-30 34h85l-30-36h10z" fill="#203f36"/>
</g></svg>`
sharp(Buffer.from(icon))
  .png({ palette: true })
  .toFile(p + 'icon.png')
const page = read('index.html')
  .replace('<link rel="stylesheet" href="cove-controls.css" />', () => '<style>' + read('cove-controls.css') + '</style>')
  .replace('<script src="/cove-sdk.js"></script>', '')
  .replace(
    '<link rel="stylesheet" href="style.css" />',
    () =>
      '<style>' +
      read('style.css').replace(
        /url\(\s*['"]?([\w-]+\.(?:webp|woff2))['"]?\s*\)/g,
        (_, name) => 'url("' + data(name, name.endsWith('.webp') ? 'image/webp' : 'font/woff2') + '")',
      ) +
      '</style>',
  )
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, name) =>
      '<script>' +
      read(name)
        .replace(/['"]([\w-]+\.mp3)['"]/g, (_, file) => "'" + data(file, 'audio/mpeg') + "'")
        .replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
// Fail rather than distribute a preview with missing art, font or sound.
for (const file of fs.readdirSync(p).filter(f=>/\.(webp|woff2|mp3)$/.test(f))) {
  if (page.includes(file) || !page.includes(fs.readFileSync(p+file).toString('base64')))
    throw Error('Standalone preview asset missing: '+file)
}
fs.writeFileSync('../Longway.html', page)
