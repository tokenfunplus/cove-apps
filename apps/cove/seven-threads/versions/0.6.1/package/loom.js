import { tr, code, weekdays, fontFace } from './locale.js'
const tiles = {
  berry: [0, 0, 121, 53],
  buds: [128, 0, 121, 75],
  grove: [256, 0, 121, 65],
  daisies: [384, 0, 121, 50],
  honey: [512, 0, 121, 55],
  spruce: [0, 84, 124, 58],
  doves: [128, 84, 124, 73],
  braid: [256, 84, 124, 37],
  star: [384, 84, 124, 70],
  peony: [512, 84, 124, 78],
  ruby: [0, 168, 124, 54],
  snow: [128, 168, 105, 37],
  robin: [256, 168, 105, 70],
  check: [384, 168, 105, 48],
  amber: [512, 168, 125, 39],
  pines: [0, 252, 125, 67],
  flake: [128, 252, 125, 65],
  stars: [256, 252, 125, 80],
  tulips: [384, 252, 125, 82],
  nordic: [512, 252, 125, 69],
  mates: [0, 336, 115, 67],
  twins: [128, 336, 115, 60],
  rose: [256, 336, 115, 60],
  lake: [384, 336, 115, 45],
  corn: [512, 336, 117, 39],
  bloom: [0, 420, 117, 73],
}

import { shades, digits, duration, range } from './core.js'

const art = {}
const pigments = new Map()
const cotton = ['#223f67', '#a42616', '#c7861b', '#2e4535', '#e8ceb1', '#7a385f', '#106662', '#984673']
export const palettes = [
  { name: 'Hearth', colors: cotton },
  {
    name: 'Estuary',
    colors: ['#235271', '#167b80', '#cc8434', '#3d5862', '#efdac2', '#7d5a87', '#32745f', '#945552'],
  },
  {
    name: 'Orchard',
    colors: ['#484061', '#963558', '#bc6441', '#62642f', '#e7c8ac', '#594473', '#2b6150', '#ac3947'],
  },
]
export function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export async function loadArt() {
  await Promise.all(
    'crown rail post fringe linen sprig scissors left right oak indigo madder saffron pin clock start motifs'
      .split(' ')
      .map(async (key) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = 'art/' + key + '.png'
        await img.decode()
        art[key] = img
      }),
  )
}
function round(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}
function patch(ctx, x, y, w, h, cloth = art.linen) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = ctx.createPattern(cloth, 'repeat')
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}
function shade(ctx, x, y, w, h, a, b, horizontal = true) {
  const g = ctx.createLinearGradient(x, y, x + (horizontal ? w : 0), y + (horizontal ? 0 : h))
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
}
let frame
export function drawFrame(ctx) {
  if (!frame) {
    frame = canvas(1068, 1024)
    const c = frame.getContext('2d')
    patch(c, 0, 0, 1068, 1024)
    c.drawImage(art.crown, 0, 0)
    c.drawImage(art.rail, 0, 286)
    c.drawImage(art.post, 988, 286)
    c.drawImage(art.fringe, 0, 789)
    shade(c, 94, 286, 18, 503, '#91552325', '#91552300')
    shade(c, 964, 286, 24, 503, '#91552300', '#91552325')
  }
  ctx.drawImage(frame, 0, 0)
  if (code !== 'en') {
    for (let i = 0; i < 7; i++) {
      const center = (xGrid[i] + xGrid[i + 1]) / 2
      patch(ctx, center - 51, 790, 102, 41)
      text(ctx, weekdays[i], center, 810, 94, 'bold 32px ' + fontFace() + ', serif')
    }
  }
}
// Change the dye while retaining the separate luminance of each fiber.
function dyed(source, key, box, color) {
  const id = key + color
  if (pigments.has(id)) return pigments.get(id)
  const [x, y, w, h] = box,
    out = canvas(w, h)
  const ctx = out.getContext('2d')
  ctx.drawImage(source, x, y, w, h, 0, 0, w, h)
  const pixels = ctx.getImageData(0, 0, w, h)
  const p = pixels.data,
    rgb = [1, 3, 5].map((n) => parseInt(color.slice(n, n + 2), 16))
  const lum = (r, g, b) => 0.29 * r + 0.56 * g + 0.15 * b
  let avg = 0,
    num = 0
  for (let i = 0; i < p.length; i += 4) {
    const l = lum(p[i], p[i + 1], p[i + 2])
    if (l < 164) {
      avg += l
      num++
    }
  }
  avg /= num || 1
  for (let i = 0; i < p.length; i += 4) {
    const l = lum(p[i], p[i + 1], p[i + 2])
    const f = Math.min(1, Math.max(0, (202 - l) / 53))
    for (let j = 0; j < 3; j++) {
      const v = l > avg ? rgb[j] + (l - avg) * 1.05 : rgb[j] * (l / Math.max(1, avg)) ** 1.12
      p[i + j] = v * f + p[i + j] * (1 - f)
    }
  }
  ctx.putImageData(pixels, 0, 0)
  pigments.set(id, out)
  return out
}
function embroidery(ctx, name, shadeIndex, pal, x, y, w, h) {
  const box = tiles[name]
  ctx.save()
  round(ctx, x, y, w, h, Math.min(5, h / 3))
  ctx.clip()
  if ((pal || shadeIndex > 4) && shadeIndex !== 4) {
    ctx.drawImage(dyed(art.motifs, name, box, palettes[pal].colors[shadeIndex]), x, y, w, h)
  } else {
    ctx.drawImage(art.motifs, ...box, x, y, w, h)
  }
  shade(ctx, x, y, w, Math.min(3, h), '#ffedd244', '#ffedd200', false)
  shade(ctx, x, y + h - Math.min(5, h), w, Math.min(5, h), '#3a140600', '#3a14063d', false)
  ctx.restore()
}
export const xGrid = [102, 230, 362, 474, 604, 727, 851, 975]
export function heights(days) {
  const max = Math.max(...days.map((day) => day.seconds))
  // Keep short sessions visible on a new blanket, using one scale across all seven days.
  const step = max <= 300 ? 60 : max <= 1800 ? 300 : 1800
  const scale = Math.max(step, Math.ceil(max / step) * step)
  return days.map((day) => (day.seconds ? Math.max(2, Math.round((480 * day.seconds) / scale)) : 0))
}
export function drawDay(ctx, day, index, h, threads, pal) {
  const x = xGrid[index] + 2,
    w = xGrid[index + 1] - x - 5
  const base = 776
  if (!day.seconds) {
    ctx.save()
    ctx.strokeStyle = '#80563280'
    ctx.lineWidth = 3
    ctx.setLineDash([5, 6])
    round(ctx, x + 3, base - 60, w - 6, 60, 7)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.strokeStyle = '#173856bb'
    ctx.beginPath()
    ctx.moveTo(x + w / 2, base - 44)
    ctx.lineTo(x + w / 2, base - 16)
    ctx.moveTo(x + w / 2 - 14, base - 30)
    ctx.lineTo(x + w / 2 + 14, base - 30)
    ctx.stroke()
    ctx.restore()
    return
  }
  ctx.save()
  ctx.shadowColor = 'rgba(59,27,5,.78)'
  ctx.shadowOffsetX = -1.5
  ctx.shadowOffsetY = 5
  ctx.shadowBlur = 7
  round(ctx, x + 1, base - h + 2, w - 1, Math.max(1, h - 2), 5)
  ctx.fillStyle = '#ae7241'
  ctx.fill()
  ctx.restore()
  let total = 0,
    bottom = base
  day.entries.forEach((r, i) => {
    const shadeIndex = threads.find((a) => a.id === r.activity)?.shade ?? 0
    const patterns = shades[shadeIndex].patterns
    const tile = patterns.includes(r.motif) ? r.motif : patterns[(index * 3 + i) % patterns.length]
    total += r.seconds
    const y = base - Math.round((total * h) / day.seconds)
    const tall = bottom - y
    const repeats = Math.max(1, Math.round(tall / tiles[tile][3]))
    for (let k = 0; k < repeats; k++) {
      const a = Math.round((k * tall) / repeats),
        b = Math.round(((k + 1) * tall) / repeats)
      const gap = k === repeats - 1 && i === 0 ? 0 : Math.min(5, Math.floor((b - a) * 0.09))
      if (b <= a) continue
      embroidery(ctx, tile, shadeIndex, pal, x, y + a, w, b - a - gap)
      if (gap) {
        patch(ctx, x, y + b - gap, w, gap)
        ctx.fillStyle = '#97532738'
        ctx.fillRect(x, y + b - gap, w, 1)
      }
    }
    bottom = y
  })
}
function strand(ctx, path, width = 7) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.shadowColor = '#391800b0'
  ctx.shadowOffsetX = -2
  ctx.shadowOffsetY = 4
  ctx.shadowBlur = 4
  ctx.lineWidth = width
  ctx.strokeStyle = '#142645'
  ctx.stroke(path)
  ctx.shadowColor = 'transparent'
  ctx.lineWidth = width * 0.65
  ctx.translate(0, -0.9)
  ctx.strokeStyle = '#314e76'
  ctx.stroke(path)
  ctx.lineWidth = width * 0.38
  ctx.translate(0, -0.8)
  ctx.setLineDash([2.5, 4.5])
  ctx.strokeStyle = '#6584a3'
  ctx.stroke(path)
  ctx.restore()
}
export function needle(ctx, index, h, lift = 0) {
  const x = xGrid[index] + 38,
    y = Math.max(284, 776 - h - 36) - lift
  const t = new Path2D()
  t.moveTo(991, 599)
  if (index === 6) {
    t.bezierCurveTo(980, 564, 971, y - 51, x + 68, y - 49)
  } else {
    t.bezierCurveTo(979, 553, 967, 560, 957, 561)
    t.bezierCurveTo(879, 580, 909, Math.max(237, y - 120), x + 68, y - 49)
  }
  strand(ctx, t)
  const crosses = new Path2D()
  for (let i = 0; i < 3; i++) {
    const px = x - 36 + 16 * i
    crosses.moveTo(px, y - 6)
    crosses.lineTo(px + 12, y + 5)
    crosses.moveTo(px + 12, y - 6)
    crosses.lineTo(px, y + 5)
  }
  strand(ctx, crosses, 4)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.62)
  const steel = ctx.createLinearGradient(0, -4, 0, 4)
  const stops = ['#3a210e', '#b4906c', '#fff4dc', '#765134', '#301c0c']
  stops.forEach((s, i) => steel.addColorStop(i / 4, s))
  ctx.fillStyle = steel
  ctx.shadowColor = '#281002b3'
  ctx.shadowOffsetY = 4
  ctx.shadowOffsetX = -2
  ctx.shadowBlur = 4
  ctx.beginPath()
  ctx.moveTo(-4, 0)
  ctx.quadraticCurveTo(21, -4, 107, -4)
  ctx.bezierCurveTo(117, -4, 117, 4, 107, 4)
  ctx.quadraticCurveTo(37, 3, -4, 0)
  ctx.fill()
  ctx.fillStyle = '#382410'
  ctx.beginPath()
  ctx.ellipse(101, 0, 9, 1.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
export function printWeek(week, days, threads, pal, isSample = false, patchChoice) {
  const out = canvas(1602, 1536)
  const c = out.getContext('2d')
  c.scale(1.5, 1.5)
  drawFrame(c)
  const hs = heights(days)
  days.forEach((d, i) => {
    if (d.seconds) drawDay(c, d, i, hs[i], threads, pal)
  })
  const index = days.findLastIndex((d) => d.seconds)
  if (index >= 0) needle(c, index, hs[index])
  // A stitched label clears the berries and the needle thread at the hem.
  const caption =
    (isSample ? tr('Sample · ') : '') +
    range(week, true) +
    '  ·  ' +
    duration(days.reduce((a, d) => a + d.seconds, 0))
  c.save()
  c.font = 'bold 23px Georgia, serif'
  const w = Math.min(430, c.measureText(caption).width + 44),
    x = 477 - w / 2
  round(c, x, 956, w, 56, 13)
  c.shadowColor = '#3a1a0cb0'
  c.shadowOffsetY = 4
  c.shadowBlur = 6
  c.fillStyle = '#f1cf97'
  c.fill()
  c.clip()
  c.shadowBlur = 0
  c.shadowColor = 'transparent'
  patch(c, x, 956, w, 56)
  c.fillStyle = '#fff1d67a'
  c.fillRect(x, 956, w, 56)
  round(c, x + 6, 962, w - 12, 44, 9)
  c.setLineDash([7, 5])
  c.strokeStyle = '#992d1e'
  c.lineWidth = 2.2
  c.stroke()
  text(c, caption, 477, 985, w - 36, 'bold 23px Georgia, serif')
  c.restore()
  if (patchChoice && !isSample) {
    c.save()
    c.shadowColor = '#42230899'
    c.shadowOffsetX = -2
    c.shadowOffsetY = 4
    c.shadowBlur = 7
    round(c, 829, 953, 128, 62, 7)
    c.fillStyle = '#f6d3ac'
    c.fill()
    c.shadowColor = 'transparent'
    embroidery(c, patchChoice.tile, patchChoice.shade, pal, 832, 956, 122, 56)
    c.restore()
  }
  return out
}
export function tray(ctx) {
  patch(ctx, 0, 0, 468, 1024, art.oak)
  ctx.drawImage(art.sprig, 0, 0)
  ctx.drawImage(art.left, 0, 135)
  ctx.drawImage(art.right, 443, 135)
  ctx.drawImage(art.scissors, 0, 859)
}
function text(ctx, string, x, y, max, font, color = '#182b48') {
  ctx.save()
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.shadowColor = '#4519056b'
  ctx.shadowOffsetX = -1
  ctx.shadowOffsetY = 2
  ctx.shadowBlur = 1.5
  ctx.fillText(string, x, y, max)
  ctx.restore()
}
function goldPin(ctx, x, y) {
  ctx.save()
  ctx.shadowColor = '#331300df'
  ctx.shadowOffsetX = -4
  ctx.shadowOffsetY = 6
  ctx.shadowBlur = 5
  ctx.fillStyle = '#613c12'
  ctx.beginPath()
  ctx.arc(x, y, 16.8, 0, 2 * Math.PI)
  ctx.fill()
  ctx.clip()
  ctx.drawImage(art.pin, x - 19, y - 20)
  ctx.restore()
}
export function spool(ctx, a, pal, selected, small = false) {
  const color = a.shade
  const src = [art.indigo, art.madder, art.saffron][color] || art.indigo
  const height = ctx.canvas.height
  ctx.clearRect(0, 0, ctx.canvas.width, height)
  ctx.save()
  if (small) {
    ctx.translate(8, 1)
    round(ctx, 0, 4, 233, 111, 31)
    ctx.clip()
  } else ctx.scale(1, height / src.height)
  ctx.drawImage(src, 0, 0)
  if (color >= 3 || pal) {
    ctx.save()
    round(ctx, 65, 13, 145, 93, 8)
    ctx.clip()
    ctx.drawImage(dyed(src, 'spool' + color, [65, 13, 145, 93], palettes[pal].colors[color]), 65, 13)
    ctx.restore()
  }
  if (!small) {
    if ((color === 0 && !selected) || color > 2) {
      ctx.save()
      round(ctx, 353, 4, 55, 38, 10)
      ctx.clip()
      ctx.translate(0, 118)
      ctx.scale(1, -1)
      ctx.drawImage(art.indigo, 350, 76, 59, 42, 350, 76, 59, 42)
      ctx.restore()
    }
    if (a.name !== ['Work', 'Walk', 'Read'][color] || color > 2) {
      ctx.save()
      round(ctx, 249, 32, 132, 53, 9)
      ctx.clip()
      patch(ctx, 248, 31, 135, 55)
      ctx.font = 'bold 25px Georgia, serif'
      const width = ctx.measureText(a.name).width
      if (width <= 166) {
        const size = Math.min(39, Math.max(26, Math.round((25 * 133) / width)))
        text(ctx, a.name, 315, 61, 129, 'bold ' + size + 'px Georgia, serif')
      } else {
        const parts =
          typeof Intl.Segmenter === 'function'
            ? [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(a.name)].map((s) => s.segment)
            : Array.from(a.name)
        const middle = Math.ceil(parts.length / 2)
        const gap = parts
          .map((c, i) => (/\s/.test(c) ? i : -1))
          .filter((i) => i > 0)
          .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0]
        const lines = gap ? [parts.slice(0, gap).join(''), parts.slice(gap + 1).join('')] : [a.name]
        if (lines.length === 1 && width > 230) {
          let cut = parts.length - 1
          while (cut > 1 && ctx.measureText(parts.slice(0, cut).join('') + '…').width > 155) cut--
          lines[0] = parts.slice(0, cut).join('') + '…'
        }
        lines.forEach((line, i) =>
          text(ctx, line, 315, lines.length === 1 ? 61 : 46 + 24 * i, 129, 'bold 23px Georgia, serif'),
        )
      }
      ctx.restore()
    }
    if (selected && color !== 0) goldPin(ctx, 381, 26)
  }
  ctx.restore()
  if (small && selected) goldPin(ctx, 192, 28)
}
// Seven rows of paired, shaded crossing stitches per character.
const alphabet = [
  [14, 17, 17, 17, 17, 17, 14],
  [4, 12, 20, 4, 4, 4, 31],
  [14, 17, 1, 2, 4, 8, 31],
  [30, 1, 1, 14, 1, 1, 30],
  [2, 6, 10, 18, 31, 2, 2],
  [31, 16, 16, 30, 1, 1, 30],
  [14, 16, 16, 30, 17, 17, 14],
  [31, 1, 2, 4, 8, 8, 8],
  [14, 17, 17, 14, 17, 17, 14],
  [14, 17, 17, 15, 1, 1, 14],
]
let stamp
function knot(ctx, x, y) {
  if (!stamp) {
    stamp = canvas(20, 20)
    const c = stamp.getContext('2d')
    c.lineCap = 'round'
    for (const s of [1, -1]) {
      for (const [w, ink, dy] of [
        [5, '#50322489', 1.8],
        [4.7, '#14253d', 0],
        [3, '#243858', -0.5],
        [1, '#5c7496', -1.3],
      ]) {
        c.strokeStyle = ink
        c.lineWidth = w
        c.beginPath()
        c.moveTo(10 - 4 * s, 6 + dy)
        c.lineTo(10 + 4 * s, 14 + dy)
        c.stroke()
      }
    }
  }
  ctx.drawImage(stamp, x - 10, y - 10)
}
export function clock(ctx, seconds) {
  ctx.drawImage(art.clock, 0, 0)
  patch(ctx, 89, 49, 239, 89)
  stitchedDigits(ctx, seconds, 208, 93)
}
export function stitchedDigits(ctx, seconds, cx, cy) {
  const label = digits(seconds)
  ctx.save()
  ctx.translate(cx, cy)
  const width = [...label].reduce((w, ch) => w + (ch === ':' ? 2 : 6), -1)
  const scale = Math.min(1, 22.8 / width)
  ctx.scale(scale, scale)
  let x = -(width - 1) * 5
  for (const ch of label) {
    if (ch === ':') {
      knot(ctx, x, -15)
      knot(ctx, x, 15)
      x += 20
    } else {
      alphabet[ch].forEach((bits, r) => {
        for (let j = 0; j < 5; j++) if (bits & (16 >> j)) knot(ctx, x + j * 10, (r - 3) * 10.9)
      })
      x += 60
    }
  }
  ctx.restore()
}
export function stitch(ctx, label) {
  ctx.drawImage(art.start, 0, 0)
  if (label === 'Stitch time') return
  ctx.save()
  round(ctx, 46, 32, 312, 70, 13)
  ctx.clip()
  for (let x = 46; x < 360; x += 20) ctx.drawImage(art.start, 42, 35, 20, 69, x, 32, 20, 70)
  text(
    ctx,
    label,
    204,
    70,
    290,
    code !== 'en'
      ? 'bold 48px ' + fontFace() + ', serif'
      : 'bold italic 56px "Snell Roundhand", Georgia, serif',
    '#ffe6c6',
  )
  ctx.restore()
}
export function swatch(ctx, a, pal, tile) {
  const name = tile || shades[a.shade].patterns[0]
  embroidery(ctx, name, a.shade, pal, 0, 0, ctx.canvas.width, ctx.canvas.height)
}
