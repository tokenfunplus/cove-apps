import { tr } from './locale.js'
import { canvas } from './loom.js'

// A short starting ritual, then two deeper variations for return visits.
export const designs = [
  [
    'robin',
    'Morning robin',
    5,
    'Send one reply you have been putting off.',
    'Write the opening lines of a letter by hand.',
    'Revise one piece of writing out loud.',
  ],
  [
    'fox',
    'Copper fox',
    15,
    'Trace a hard problem back to its first cause.',
    'Try two solutions and keep the simpler one.',
    'Explain the solution to a future beginner.',
  ],
  [
    'hare',
    'Bluebell hare',
    10,
    'Take a walk and notice five shades of blue.',
    'Map a familiar walk entirely from memory.',
    'Try a new route and keep one field sketch.',
  ],
  [
    'cottage',
    'Red cottage',
    5,
    'Clear one small surface within reach.',
    'Put ten loose things back where they belong.',
    'Set up a work space for tomorrow morning.',
  ],
  [
    'moon',
    'Winter moon',
    20,
    'Read a few pages with notifications off.',
    'Close the book and sketch the main idea.',
    'Write a question for your next chapter.',
  ],
  [
    'sail',
    'First light',
    25,
    'Build a rough first draft without editing.',
    'Test your idea from a new point of view.',
    'Finish the smallest piece you can share.',
  ],
  [
    'moth',
    'Silk moth',
    10,
    'Study a detail you would usually miss.',
    'Copy the same detail in three different ways.',
    'Use that detail in something of your own.',
  ],
  [
    'tulips',
    'May garden',
    15,
    'Practice one difficult passage slowly.',
    'Try three repetitions with a pause between.',
    'Play or present the entire piece once.',
  ],
  [
    'cap',
    'Forest floor',
    5,
    'Collect three ideas in a single note.',
    'Sort a page of notes by what surprised you.',
    'Link two unrelated ideas into one small plan.',
  ],
].map(([id, name, minutes, ...prompts], index) => ({
  id,
  get name() {
    return tr(name)
  },
  minutes,
  get prompts() {
    return prompts.map(tr)
  },
  index,
}))

export function progress(piece, collection) {
  const seconds = collection[piece.id] || 0
  const levels = [1, 3, 6].map((n) => n * piece.minutes * 60)
  const count = levels.filter((target) => seconds >= target).length
  const target = levels[Math.min(2, count)]
  return {
    seconds,
    count,
    target,
    hint: piece.prompts[Math.min(2, count)],
    ratio: Math.min(1, seconds / target),
  }
}

const atlas = new Image()
atlas.crossOrigin = 'anonymous'
atlas.src = 'art/jewels.webp'
const workroom = new Image()
workroom.crossOrigin = 'anonymous'
workroom.src = 'art/workroom.webp'
const plates = ['folio', 'workroom'].map((name) => {
  const image = new Image()
  image.src = 'art/' + name + '.webp'
  return image
})
export const ready = () => Promise.all([atlas, workroom, ...plates].map((image) => image.decode()))
const samples = new Map()
function sample(index) {
  if (samples.has(index)) return samples.get(index)
  const size = 418,
    item = canvas(size, size),
    c = item.getContext('2d')
  c.drawImage(atlas, (index % 3) * size, Math.floor(index / 3) * size, size, size, 0, 0, size, size)
  // Key out light, neutral linen. Preserve the shadows between adjacent stitches.
  const pixels = c.getImageData(0, 0, size, size),
    p = pixels.data
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      g = p[i + 1],
      b = p[i + 2]
    const chroma = Math.max(Math.abs(r - g - 11), Math.abs(g - b - 19))
    const mask = Math.max((225 - g) / 85, (chroma - 18) / 24)
    p[i + 3] = 255 * Math.min(1, Math.max(0, mask))
  }
  c.putImageData(pixels, 0, 0)
  // Boustrophedon sewing keeps the working needle on an actual coloured stitch.
  const cells = []
  for (let row = 0; row < 76; row++) {
    for (let col = 0; col < 76; col++) {
      const x = Math.round((row % 2 ? col : 75 - col) * 5.5),
        y = Math.round((75 - row) * 5.5)
      let ink = false
      for (let j = y; j < Math.min(y + 6, size) && !ink; j++)
        for (let i = x; i < Math.min(x + 6, size); i++)
          if (p[4 * (j * size + i) + 3] > 80) {
            ink = true
            break
          }
      if (ink) cells.push([x, y])
    }
  }
  const result = { item, cells }
  samples.set(index, result)
  return result
}

export function medallion(piece) {
  const tile = canvas(418, 418)
  tile.getContext('2d').drawImage(sample(piece.index).item, 0, 0)
  return tile
}
function point(c, x, y, color) {
  c.save()
  c.shadowColor = '#55240d99'
  c.shadowOffsetY = 3
  c.shadowBlur = 4
  const path = new Path2D()
  path.moveTo(x + 113, y - 54)
  path.bezierCurveTo(x + 220, y - 150, 558, 260, 640, 370)
  path.bezierCurveTo(686, 447, 706, 382, 747, 448)
  c.lineCap = 'round'
  for (const [width, ink] of [
    [5, '#3a160e'],
    [4, color],
    [1, '#ffffff88'],
  ]) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke(path)
    c.shadowColor = 'transparent'
  }
  c.translate(x, y)
  c.rotate(-0.45)
  const steel = c.createLinearGradient(0, -4, 0, 4)
  ;['#44321e', '#eeffff', '#7a7b75', '#422612'].forEach((ink, i) => steel.addColorStop(i / 3, ink))
  c.fillStyle = steel
  c.shadowColor = '#3a190fee'
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(120, -4)
  c.arc(123, 0, 4, -Math.PI / 2, Math.PI / 2)
  c.closePath()
  c.fill()
  c.fillStyle = color
  c.fillRect(117, -1, 8, 2)
  c.restore()
}
export function sew(canvasNode, piece, ratio, color, live) {
  const { item, cells } = sample(piece.index)
  const c = canvasNode.getContext('2d')
  c.clearRect(0, 0, 760, 760)
  c.save()
  c.translate(121, 121)
  c.scale(518 / 418, 518 / 418)
  const at = Math.floor(cells.length * ratio)
  if (live && ratio < 1) {
    c.globalAlpha = 0.21
    c.drawImage(item, 0, 0)
    c.globalAlpha = 1
    c.beginPath()
    for (let k = 0; k < at; k++) c.rect(...cells[k], 6, 6)
    c.clip()
  }
  c.drawImage(item, 0, 0)
  c.restore()
  if (!live) return
  c.save()
  c.translate(380, 380)
  for (let i = 0; i < 120; i++) {
    c.strokeStyle = i < ratio * 120 ? color : '#9b704b55'
    c.lineWidth = i < ratio * 120 ? 5 : 3
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(0, -309)
    c.lineTo(5, -(i % 5 ? 316 : 321))
    c.stroke()
    c.rotate(Math.PI / 60)
  }
  c.restore()
  if (at < cells.length) point(c, 121 + (cells[at][0] * 518) / 418, 121 + (cells[at][1] * 518) / 418, color)
}

export function postcard(piece, count) {
  const out = canvas(900, 996),
    c = out.getContext('2d')
  c.drawImage(workroom, 122, 0, 900, 996, 0, 0, 900, 996)
  const badge = medallion(piece)
  c.drawImage(badge, 233, 245, 434, 434)
  c.textAlign = 'center'
  c.font = 'bold 34px Georgia'
  c.fillStyle = '#222b43'
  c.fillText(piece.name, 450, 713)
  c.font = 'bold 28px Georgia'
  c.fillStyle = '#8c2613'
  c.fillText('✦ '.repeat(count).trim(), 450, 753)
  return out
}
