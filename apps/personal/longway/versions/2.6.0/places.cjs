// Render the map stamps and a four-frame proof directly from the playable world.
// The fixed trail positions and scene clock keep the framing reproducible.
const { chromium } = require('playwright')
const path = require('node:path')
const sharp = require('sharp')
const dir = path.join(__dirname, 'package')
const sites = [
  [10, 22, 'Day'],
  [11, 57, 'Night'],
  [12, 153, 'Day'],
  [13, 102, 'Night'],
]

async function render() {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1666, height: 1043 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.setContent('<body style="margin:0"><canvas style="width:100vw;height:100vh"></canvas>')
    for (const name of [
      'three',
      'journey',
      'terrain',
      'traveler',
      'horizon',
      'visitors',
      'roadside',
      'caravan',
      'world',
    ])
      await page.addScriptTag({ path: path.join(dir, name + '.js') })
    await page.evaluate(() => {
      const canvas = document.querySelector('canvas')
      const world = makeWorld(canvas)
      window.paint = ([region, at, light]) => {
        const state = Object.assign(Journey.fresh(0), {
          meters: Journey.span * region + at,
          leg: region,
          current: region,
          next: region,
          trail: [region, region],
          seed: 634,
          weather: 'Clear',
          light,
        })
        world.render(state, 0.03, 1.4, false, true)
        return canvas.toDataURL('image/png').split(',')[1]
      }
    })
    const tiles = []
    const width = 1190,
      height = 745
    for (const [i, site] of sites.entries()) {
      const frame = await page.evaluate((args) => window.paint(args), site)
      if (errors.length) throw new Error(errors.join('\n'))
      const shot = sharp(Buffer.from(frame, 'base64'))
      await shot
        .clone()
        .resize(476, 298)
        .webp({ quality: 83 })
        .toFile(path.join(dir, 'place' + site[0] + '.webp'))
      tiles.push({
        input: await shot.resize(width, height).png().toBuffer(),
        left: (i % 2) * width,
        top: Math.floor(i / 2) * height,
      })
    }
    await sharp({ create: { width: width * 2, height: height * 2, channels: 3, background: 'black' } })
      .composite(tiles)
      .jpeg({ quality: 94, chromaSubsampling: '4:4:4' })
      .toFile(path.join(__dirname, '../Scenery.jpg'))
  } finally {
    await browser.close()
  }
}

render().catch((error) => {
  console.error(error.message.slice(0, 320))
  process.exitCode = 1
})
