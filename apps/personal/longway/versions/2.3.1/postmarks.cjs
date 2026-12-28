// Render the postcard fronts with the same world, lighting and companions
// as the game. These different camera poses run only in the asset builder.
const { chromium } = require('playwright'),
  fs = require('node:fs'),
  path = require('node:path'),
  sharp = require('sharp')
const dir = path.join(__dirname, 'package')
;(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const p = await browser.newPage({ viewport: { width: 1320, height: 660 } })
    p.on('pageerror', (e) => console.error(e.message.slice(0, 160)))
    await p.setContent('<body style="margin:0"><canvas style="width:100vw;height:100vh"></canvas></body>')
    for (const f of [
      'three',
      'journey',
      'terrain',
      'traveler',
      'horizon',
      'visitors',
      'roadside',
      'caravan',
      'world',
    ]) {
      let source = fs.readFileSync(path.join(dir, f + '.js'), 'utf8')
      if (f === 'caravan')
        source = source
          .replace('const glance = max(wave, 0.86 * curious)', 'const glance = .05')
          .replace('const greet = j ? wave * move : 0', 'const greet = j ? wave : 0')
          .replace(
            'companion.travel(time, station, speed, wave, travelCoverage.value, night)',
            [
              'companion.root.position.set(x(m)-1.03,y(m)+.018,-m)',
              'companion.root.rotation.y=.22-atan(slope(m))',
              'companion.travel(1.3+id*.6+m/900,m,0,1,1,night)',
            ].join('\n'),
          )
      if (f === 'world')
        source = source
          .replace(
            'const phase = (m / 1160)',
            [
              'camera.position.set(px+sin(turn)*3.02, py+1.22,pz+cos(turn)*3.02)',
              'camera.lookAt(px,py+.98,pz)',
              'const phase = (m / 1160)',
            ].join('\n'),
          )
          .replace(
            'renderer.render(scene, camera)',
            [
              'for(const o of [traveler.root,traveler.fox,personShadow,foxShadow,glow,...prints])o.visible=false',
              'const fill=new T.PointLight(0xffe1bb,night?5.4:3.5,4);fill.position.set(px-.1,py+2,pz+1.45);scene.add(fill);renderer.render(scene,camera);scene.remove(fill)',
            ].join('\n'),
          )
      await p.addScriptTag({ content: source })
    }
    await p.evaluate(() => {
      const canvas = document.querySelector('canvas'),
        w = makeWorld(canvas),
        s = Journey.fresh(0)
      window.paint = (r, id, at, light, seed) => {
        const m = r * 300 + at
        Object.assign(s, {
          meters: m,
          current: r,
          leg: r,
          trail: [r, r, r],
          light,
          seed,
          weather: 'Clear',
          lastBloom: Journey.bloom({ meters: m }).index,
          company: { id, start: m - 12, end: m + 50, reunion: null },
        })
        w.render(s, 1.87, 0, false, true, true)
        return canvas.toDataURL('image/png').split(',')[1]
      }
    })
    const tiles = []
    const sites = [
      [3, 12, 9, 7],
      [39, 74, 121, 193],
      [41, 38, 40, 16],
      [42, 45, 85, 99],
      [69, 63, 55, 117],
      [40, 33, 70, 85],
      [39, 41, 82, 124],
      [44, 47, 97, 127],
      [38, 41, 82, 46],
      [47, 56, 112, 72],
    ]
    const light = ['Day', 'Day', 'Sunset', 'Day', 'Day', 'Day', 'Day', 'Sunset', 'Night', 'Day']
    for (let r = 0; r < 10; r++)
      for (let id = 0; id < 4; id++) {
        const at = sites[r][id]
        const sky = (r + id) % 5 === 0 && r !== 8 ? 'Sunset' : light[r]
        const data = await p.evaluate((a) => window.paint(...a), [r, id, at, sky, 634])
        const pic = await sharp(Buffer.from(data, 'base64')).resize(860, 430).webp({ quality: 84 }).toBuffer()
        fs.writeFileSync(path.join(dir, 'view-' + id + '-' + r + '.webp'), pic)
        if (process.argv.includes('--proof'))
          tiles.push({
            input: await sharp(pic).resize(272, 136).png().toBuffer(),
            left: id * 272,
            top: r * 136,
          })
      }
    if (tiles.length)
      await sharp({ create: { width: 1088, height: 1360, channels: 3, background: 'white' } })
        .composite(tiles)
        .png()
        .toFile(path.join(__dirname, '../qa/postmarks.png'))
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e.message.slice(0, 220))
  process.exitCode = 1
})
