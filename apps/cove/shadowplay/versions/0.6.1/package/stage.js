import { figure, faceChip } from './rig.js'
import { company } from './play.js'
import { tr, words } from './language.js'
import { parts } from './art/parts.js'
import { clamp, limits, guestOf } from './play.js'

const rad = Math.PI / 180
const screen = new Path2D(
  'M148 182 L191 158 Q224 188 270 168 C347 123 378 127 433 136 Q483 137 507 108 Q531 85 566 90 Q588 91 624 70 L716 70 L716 60 L773 60 L773 39 L822 39 L822 62 L878 62 L879 50 L1085 50 L1086 71 L1175 71 L1176 50 L1493 49 L1466 98 L1325 98 L1380 162 L1398 221 L1484 444 L1425 709 L108 709 L47 443 Z',
)
const assets = []
export const loaded = Promise.all(
  [
    'theater.png',
    'leather.png',
    'worlds.webp',
    'guests.webp',
    'sets.webp',
    'zhao.webp',
    'bai.webp',
    'zhang.webp',
    'qiao.webp',
  ].map(async (name, index) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.src = 'art/' + name
    try {
      await image.decode()
    } catch {
      // Older hosts may allow display but not canvas export.
      image.removeAttribute('crossorigin')
      image.src = 'art/' + name
      await image.decode()
    }
    assets[index] = image
  }),
)
export function portrait(canvas, role) {
  faceChip(canvas.getContext('2d'), assets[role - 2], role)
}
const backgrounds = []
function disc(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
function glow(c, x, y, r, color) {
  const halo = c.createRadialGradient(x, y, 0, x, y, r)
  halo.addColorStop(0, color)
  halo.addColorStop(1, 'transparent')
  c.fillStyle = halo
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function lantern(c, x, y, size) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.fillStyle = '#4e2414'
  c.fillRect(-2, -270, 4, 215)
  c.fillRect(-22, -63, 44, 11)
  c.fillRect(-21, 51, 42, 11)
  c.fillStyle = '#9c2610'
  c.fillRect(-4, 61, 8, 50)
  glow(c, 0, 0, 119, '#ffda5999')
  const g = c.createRadialGradient(0, 0, 8, 0, 0, 66)
  g.addColorStop(0, '#ffba41')
  g.addColorStop(0.5, '#ef3a07')
  g.addColorStop(1, '#6b0e05')
  c.fillStyle = g
  c.strokeStyle = '#6c0c07a1'
  c.lineWidth = 2
  for (const width of [63, 50, 32, 13]) {
    c.beginPath()
    c.ellipse(0, 0, width, 55, 0, 0, Math.PI * 2)
    if (width === 63) c.fill()
    c.stroke()
  }
  c.restore()
}
function painted(scene) {
  if (backgrounds[scene]) return backgrounds[scene]
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 800
  const c = canvas.getContext('2d')
  c.drawImage(assets[0], 0, 0)
  if (scene >= 4) {
    c.clip(screen)
    c.drawImage(
      assets[scene >= 8 ? 4 : 2],
      (scene % 2) * 887 + 2,
      Math.floor(((scene - 4) % 4) / 2) * 444 + 2,
      882,
      437,
      46,
      34,
      1439,
      678,
    )
    const shade = c.createRadialGradient(774, 433, 311, 774, 433, 790)
    shade.addColorStop(0, 'transparent')
    shade.addColorStop(1, '#310d009b')
    c.fillStyle = shade
    c.fillRect(0, 0, 1536, 722)
  } else if (scene) {
    c.clip(screen)
    c.globalCompositeOperation = 'color'
    c.fillStyle = ['', '#194489', '#ff7938', '#89b0bb'][scene]
    c.fillRect(0, 0, 1536, 740)
    c.globalCompositeOperation = 'multiply'
    const grad = c.createLinearGradient(0, 40, 0, 710)
    grad.addColorStop(0, ['', '#302053', '#7a1631', '#4a627d'][scene])
    grad.addColorStop(1, ['', '#e69e83', '#ffc368', '#fff5e1'][scene])
    c.fillStyle = grad
    c.fillRect(0, 0, 1536, 740)
    c.globalCompositeOperation = 'source-over'
    if (scene === 1) {
      glow(c, 800, 215, 204, '#fffacd77')
      disc(c, 800, 215, 86, '#fff3cce8')
      c.fillStyle = '#251b2b95'
      c.fill(new Path2D('M110 703 Q787 348 1408 703L1408 720L1102 720Q759 433 459 720H110Z'))
      c.strokeStyle = '#341b238a'
      c.lineWidth = 7
      c.stroke(new Path2D('M160 614 Q787 305 1400 617'))
      for (let i = 0; i < 16; i++) {
        const x = 174 + 79 * i,
          y = 459 + (x - 782) ** 2 * 0.00039
        c.fillRect(x - 5, y - 8, 10, 82)
        disc(c, x, y - 9, 8, '#291423b0')
      }
    } else if (scene === 2) {
      for (const [x, y, r] of [
        [219, 225, 0.85],
        [410, 194, 0.46],
        [769, 144, 0.64],
        [919, 240, 0.72],
        [1188, 176, 0.9],
        [1330, 339, 1.25],
      ])
        lantern(c, x, y, r)
    } else {
      for (let i = 0; i < 8; i++) {
        const x = 180 + i * 173,
          h = 324 + Math.sin(i * 2.8) * 82
        c.fillStyle = i % 2 ? '#48536875' : '#5b74886c'
        c.fill(new Path2D('M' + (x - 346) + ' 710L' + x + ' ' + h + ' L' + (x + 335) + ' 710Z'))
        c.fillStyle = '#fdf6ebe6'
        c.fill(
          new Path2D('M' + x + ' ' + h + 'l-72 ' + (710 - h) * 0.207 + ' 48 -14 21 19 15 -22 42 18Z'),
        )
      }
      c.fillStyle = '#fffaf4c0'
      c.fill(new Path2D('M40 649Q195 593 407 661T891 665Q1312 590 1495 658V710H40Z'))
    }
  }
  backgrounds[scene] = canvas
  return canvas
}

function gesture(line, p, t, voice, reduced) {
  const active = Math.sin(Math.PI * p)
  const impulse = Math.sin(Math.PI * Math.min(1, p * 1.6))
  const beat = Math.sin(t * 7)
  const breath = reduced ? 0 : Math.sin(t * 1.63)
  const move = (n) => (line.motion === n && !reduced ? 1 : 0)
  const nod = active * beat
  const jump = Math.sin(Math.PI * clamp((p - 0.18) / 0.45, 0, 1))
  return {
    x: move(10) * 12 * impulse + move(6) * 83 * active,
    y: -move(10) * 25 * impulse - move(3) * 96 * jump + move(5) * 4 * Math.sin(t * 42) * active,
    head:
      move(8) * -14 * active +
      move(9) * 8 * nod +
      move(1) * impulse * 16 -
      move(4) * 13 * active +
      move(7) * 7 * active +
      2 * nod +
      breath * 1.2,
    lean:
      move(8) * -5 * impulse +
      move(9) * 4 * nod +
      move(1) * impulse * 12 +
      move(7) * 8 * active +
      move(6) * 5 * active +
      breath * 0.7,
    reach:
      move(8) * -28 * impulse +
      move(9) * (-13 * active + 6 * nod) +
      move(10) * 23 * impulse +
      move(2) * (-18 + Math.sin(t * 10) * 13) * active +
      move(4) * 13 * active +
      3 * nod,
    wrist:
      move(8) * 23 * nod +
      move(9) * 12 * active -
      move(2) * 17 * nod +
      move(5) * 8 * Math.sin(t * 32) * active,
    leg: move(10) * -32 * impulse + move(3) * 23 * jump + move(6) * 14 * nod,
    ear: move(4) * -21 * active + move(3) * 17 * jump + move(2) * nod * 12 + breath * 3,
    tail: -move(3) * 13 * jump + 6 * nod + breath * 1.4,
    mouth: voice,
  }
}
function turn(c, x, y, a) {
  c.translate(x, y)
  c.rotate(a * rad)
  c.translate(-x, -y)
}
// Palette variants are cached once, preserving the silhouette and the metal joints.
const palettes = []
let leather
function tinted(key) {
  if (!key) return assets[1]
  if (!palettes[key]) {
    const canvas = document.createElement('canvas')
    canvas.width = assets[1].width
    canvas.height = assets[1].height
    const ctx = canvas.getContext('2d')
    ctx.filter = [
      'none',
      'hue-rotate(157deg) saturate(.85)',
      'hue-rotate(272deg) saturate(.64) sepia(.16)',
      'hue-rotate(33deg)',
      'grayscale(1) sepia(.28) brightness(.68)',
    ][key]
    ctx.drawImage(assets[1], 0, 0)
    palettes[key] = canvas
  }
  return palettes[key]
}
export function specimen(c, num, x, y, size) {
  const width = assets[3].width / 4,
    height = assets[3].height / 2
  c.drawImage(
    assets[3],
    (num % 4) * width + 1,
    Math.floor(num / 4) * height + 1,
    width - 2,
    height - 2,
    x - size / 2,
    y - size / 2,
    size,
    size,
  )
}
function companion(c, kind, p, m, hits, active, clock) {
  const size = [0, 366, 322, 345, 310][kind]
  const buoyant = kind === 4 || kind === 3
  const x = 848 + (p.gx || 0) - m.x * 0.45 + (kind === 4 ? Math.sin(clock * 2) * 23 : 0)
  const y =
    (kind === 4 ? 517 : kind === 3 ? 564 : 705 - size / 2) +
    (p.gy || 0) +
    m.y +
    (buoyant ? Math.sin(clock * 2.7) * 12 : 0) -
    m.mouth * 10
  const base = { x, y: y + size * 0.15 }
  const tip = { x: x + 33, y: 750 }
  stick(c, base, tip, 11)
  c.save()
  c.translate(x, y)
  c.rotate(((p.gHead || 0) - m.head * 0.81 - m.reach * 0.68 + m.tail * 0.22 - m.mouth * 4) * rad)
  if (active) {
    c.shadowColor = '#fff3c1'
    c.shadowBlur = 14
  }
  specimen(c, kind - 1, 0, 0, size)
  c.restore()
  pin(c, base, true)
  hits.unshift(['gx', tip, 42], ['gx', { x, y }, size * 0.42])
}
function part(c, id) {
  const [sx, sy, w, h, x, y] = parts[id]
  c.drawImage(leather, sx, sy, w, h, x, y, w, h)
}
function pivot(c, id, x, y, a) {
  c.save()
  turn(c, x, y, a)
  part(c, id)
  c.restore()
}
function stick(c, from, to, width = 14) {
  c.save()
  c.translate(from.x, from.y)
  const dx = to.x - from.x,
    dy = to.y - from.y
  c.rotate(-Math.atan2(dx, dy))
  const g = c.createLinearGradient(-width / 2, 0, width / 2, 0)
  for (const [a, color] of [
    [0, '#290e04'],
    [0.15, '#662708'],
    [0.35, '#a44b13'],
    [0.54, '#642706'],
    [0.9, '#421600'],
    [1, '#290b02'],
  ])
    g.addColorStop(a, color)
  c.fillStyle = g
  c.shadowOffsetX = 3
  c.shadowOffsetY = 3
  c.shadowBlur = 5
  c.shadowColor = '#31130597'
  c.fillRect(-width / 2, 0, width, Math.hypot(dx, dy))
  c.restore()
}
function pin(c, pt, small = false) {
  const [sx, sy, w, h] = parts.pin
  c.save()
  c.translate(pt.x, pt.y)
  if (small) c.scale(0.53, 0.53)
  c.shadowColor = '#371200'
  c.shadowBlur = 5
  c.shadowOffsetY = 2
  c.drawImage(assets[1], sx, sy, w, h, -17, -17, w, h)
  c.restore()
}
// Remove the canvas backing-store scale before using a world-space joint again.
function mount(c, x, y) {
  const point = c.getTransform().transformPoint({ x, y })
  return { x: (point.x * 1536) / c.canvas.width, y: (point.y * 800) / c.canvas.height }
}

function fox(c, p, m, hits, prop) {
  c.save()
  c.translate((p.fx || 0) + m.x, (p.fy || 0) + m.y)
  const hip = mount(c, 548, 522)
  pivot(c, 'tail', 439, 559, (p.fTail || 0) + m.tail)
  pivot(c, 'fBackLeg', 536, 616, -m.leg)
  pivot(c, 'fLeg', 581, 622, m.leg)
  c.save()
  turn(c, 548, 522, (p.fBody || 0) + m.lean)
  part(c, 'fBody')
  const shoulder = mount(c, 621, 381)
  const back = mount(c, 483, 510)
  c.save()
  turn(c, 632, 333, (p.fHead || 0) + m.head)
  const head = mount(c, 685, 265)
  pivot(c, 'fEar', 664, 217, m.ear)
  if (m.mouth > 0) {
    c.fillStyle = '#5a1307'
    c.fill(new Path2D('M704 299L760 307L749 ' + (317 + m.mouth * 15) + 'L705 319Z'))
  }
  pivot(c, 'fJaw', 698, 314, m.mouth * 19)
  part(c, 'fHead')
  c.restore()
  turn(c, 621, 381, (p.fArm || 0) + m.reach)
  const elbow = mount(c, 691, 472)
  c.save()
  turn(c, 691, 469, (p.fPaw || 0) + m.wrist)
  const paw = mount(c, 776, 384)
  if (prop) {
    c.save()
    c.translate(805, 375)
    c.rotate((m.wrist * 0.48 + m.head * 0.33) * rad)
    const [x, y, size] = [
      [0, 0, 0],
      [2, 87, 185],
      [0, -58, 177],
      [-48, -57, 194],
      [14, -27, 178],
    ][prop]
    specimen(c, prop + 3, x, y, size)
    c.restore()
  }
  part(c, 'fPaw')
  c.restore()
  part(c, 'fSleeve')
  c.restore()
  part(c, 'fHip')
  const tail = mount(c, 326, 391)
  c.restore()
  stick(c, back, { x: back.x - 141, y: 744 }, 11)
  stick(c, elbow, { x: elbow.x - 45, y: 745 }, 11)
  pin(c, elbow, true)
  for (const [pt, dx] of [
    [hip, -52],
    [shoulder, 0],
  ]) {
    const bottom = pt === shoulder ? hip : { x: pt.x + dx, y: 752 }
    stick(c, pt, bottom)
    if (pt === shoulder) {
      // The upper stick rides against the torso and meets the hip rod.
      hits.push(['fBody', shoulder, 42])
    } else hits.push(['fx', hip, 64], ['fx', bottom, 34])
  }
  pin(c, shoulder)
  pin(c, hip)
  hits.unshift(['fHead', head, 102], ['fPaw', paw, 62], ['fArm', elbow, 51], ['fTail', tail, 143])
  hits.push(
    ['fx', { x: back.x - 105, y: 684 }, 55],
    ['fx', back, 86],
    ['fx', { x: hip.x, y: hip.y + 82 }, 97],
    ['fArm', { x: elbow.x - 45, y: 727 }, 34],
  )
}

function rabbit(c, p, m, hits) {
  c.save()
  c.translate((p.rx || 0) - m.x, (p.ry || 0) + m.y)
  const hip = mount(c, 1084, 558)
  pivot(c, 'rLeg', 1099, 663, m.leg)
  pivot(c, 'rFoot', 1060, 657, -m.leg)
  pivot(c, 'rTail', 1151, 581, m.tail * 2)
  c.save()
  turn(c, 1084, 558, (p.rBody || 0) - m.lean)
  const shoulder = mount(c, 1013, 470)
  part(c, 'rBody')
  c.save()
  turn(c, 1013, 470, (p.rArm || 0) - m.reach)
  const paw = mount(c, 974, 529)
  part(c, 'rArm')
  c.restore()
  turn(c, 1004, 432, (p.rHead || 0) - m.head)
  const head = mount(c, 990, 390)
  const ear = mount(c, 1129, 352)
  pivot(c, 'rEar', 1032, 377, (p.rEar || 0) + m.ear)
  pivot(c, 'rNearEar', 1040, 386, (p.rEar || 0) * 0.76 - m.ear * 0.32)
  part(c, 'rHead')
  if (m.mouth > 0) {
    c.fillStyle = '#42200b'
    c.fill(new Path2D('M924 375 L947 387 L931 ' + (391 + m.mouth * 10) + ' Z'))
    pivot(c, 'rJaw', 957, 408, -m.mouth * 19)
  }
  c.restore()
  part(c, 'rHip')
  c.restore()
  for (const [pt, dx, key] of [
    [hip, -27, 'rx'],
    [shoulder, -90, 'rBody'],
  ]) {
    const bottom = { x: pt.x + dx, y: 752 }
    stick(c, pt, bottom)
    pin(c, pt)
    hits.push([key, pt, 40], [key, bottom, 38])
  }
  hits.push(
    ['rBody', { x: shoulder.x - 61, y: 654 }, 47],
    ['rHead', head, 74],
    ['rEar', ear, 91],
    ['rArm', paw, 51],
    ['rx', { x: hip.x, y: hip.y + 46 }, 117],
  )
}

export function paint(
  canvas,
  line,
  { t = 0, progress = 0, level = null, reduced = false, highlight = '', bare = false } = {},
) {
  const c = canvas.getContext('2d')
  c.setTransform(canvas.width / 1536, 0, 0, canvas.height / 800, 0, 0)
  if (!bare) c.drawImage(painted(line.scene), 0, 0)
  else c.clearRect(0, 0, 1536, 800)
  leather = tinted(line.dye)
  const cast = company(line)
  const guest = cast ? 0 : guestOf(line)
  const hits = []
  const clock = reduced ? 0 : t
  const energy = reduced
    ? 0
    : (level ??
      (progress > 0 && progress < 1
        ? Math.max(0, Math.sin(clock * 24) * 0.6 + Math.sin(clock * 13) * 0.35 + 0.28)
        : 0))
  if (!bare) {
    c.save()
    c.clip(screen)
    if (line.light < 100) {
      c.fillStyle = 'rgba(56,13,4,' + (100 - line.light) / 80 + ')'
      c.fillRect(0, 0, 1536, 710)
    }
    c.globalCompositeOperation = 'screen'
    c.globalAlpha = clamp(0.29 + (line.light - 100) * 0.014 + Math.sin(clock * 3) * 0.04, 0, 1)
    glow(
      c,
      cast
        ? cast.length === 1 || line.who === 2
          ? 768
          : cast.indexOf(line.who) === 0
            ? 461
            : 1086
        : line.who === 0
          ? 577
          : line.who === 1
            ? 1040
            : 790,
      420,
      483,
      '#ffcc70',
    )
    c.restore()
    for (let i = 0; i < (line.scene === 3 ? 95 : 20); i++) {
      const x = 174 + ((i * 831.71) % 1190) + Math.sin(i + clock * 0.92) * 16
      const y = 176 + ((i * 177 + ((clock * (line.scene === 3 ? 55 : -14)) % 493) + 493) % 493)
      disc(c, x, y, 1.1 + (i % 4) * 0.66, line.scene === 3 ? '#fff9efd0' : '#fffacc77')
    }
  }
  const pose = guest
    ? {
        ...line.pose,
        fx: clamp(-85 + (line.pose.fx || 0), -120, 70),
        rx: clamp(135 + (line.pose.rx || 0), -10, 180),
      }
    : line.pose
  for (const [slot, draw] of [fox, rabbit].entries()) {
    if (cast && !cast[slot]) continue
    const who = cast ? cast[slot] : slot
    const speaking = who === line.who
    const motion = speaking ? line : { motion: 4 }
    const m = gesture(
      motion,
      speaking || line.who === 2 ? progress : Math.sin(Math.PI * progress) * 0.28,
      clock,
      speaking ? energy : 0,
      reduced,
    )
    if (cast)
      figure(c, assets[who - 2], who, slot, cast.length === 1, pose, m, hits, {
        pin,
        turn,
        stick,
        mount,
      })
    else draw(c, pose, m, hits, line.prop)
  }
  if (guest) {
    const active = line.who >= 3
    const motion = gesture(
      active ? line : { motion: 4 },
      active ? progress : progress * 0.28,
      clock,
      active ? energy : 0,
      reduced,
    )
    companion(c, guest, pose, motion, hits, active, clock)
  }
  if (highlight) {
    c.strokeStyle = '#ffe3a2'
    c.lineWidth = 3
    for (const [key, pt] of hits)
      if (key === highlight) {
        c.beginPath()
        c.arc(pt.x, pt.y, 24, 0, Math.PI * 2)
        c.stroke()
        break
      }
  }
  return hits
}

export function bindStage(canvas, handlers) {
  const pos = (e) => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) * 1536) / rect.width,
      y: ((e.clientY - rect.top) * 800) / rect.height,
    }
  }
  const pick = ({ x, y }) => handlers.hits().find(([, pt, r]) => Math.hypot(x - pt.x, y - pt.y) < r)
  let drag
  canvas.onpointerdown = (e) => {
    const at = pos(e),
      hit = pick(at)
    if (!hit || e.button !== 0 || drag) return
    const key = hit[0]
    drag = { id: e.pointerId, key, ...at, pose: { ...handlers.begin(key) } }
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = 'grabbing'
  }
  canvas.onpointermove = (e) => {
    const pt = pos(e)
    if (!drag) {
      const target = pick(pt)
      canvas.style.cursor = target ? 'grab' : 'default'
      const hints = {
        gx: tr('Move guest'),
        fx: tr('Move Fox'),
        rx: tr('Move Rabbit'),
        fPaw: tr('Turn wrist'),
        rPaw: tr('Turn wrist'),
        fArm: tr('Raise arm'),
        rArm: tr('Move paw'),
        rEar: tr('Turn ears'),
        fTail: tr('Sway tail'),
        fBody: tr('Lean Fox'),
        rBody: tr('Lean Rabbit'),
        fHead: tr('Tilt head'),
        rHead: tr('Tilt head'),
      }
      if (handlers.human?.()) {
        hints.fx = hints.rx = words('Move actor', '移动人物', '役者を動かす', '인물 이동')
        hints.rBody = hints.fBody = words('Lean', '俯仰身段', '上体を傾ける', '몸 기울이기')
        hints.rArm = hints.fArm = tr('Raise arm')
      }
      canvas.title = target
        ? tr('Drag · ') + hints[target[0]]
        : tr('Focus the stage for keyboard controls · ? for help')
      return
    }
    if (drag.id !== e.pointerId) return
    const dx = pt.x - drag.x,
      dy = pt.y - drag.y,
      key = drag.key
    const change = (k, v) => clamp(Math.round((drag.pose[k] || 0) + v), ...limits[k])
    if (key.endsWith('x')) {
      const y = key[0] + 'y'
      handlers.pose({ [key]: change(key, dx), [y]: change(y, dy) })
    } else {
      const delta = {
        fArm: dy - dx,
        fPaw: dy + dx,
        rPaw: -dy + dx,
        fTail: dx - dy,
        rEar: dy,
        rArm: -dx - dy,
        fHead: dx + dy,
        rHead: dx - dy,
        fBody: dx,
        rBody: dx,
      }
      handlers.pose({ [key]: change(key, delta[key] / 4) })
    }
  }
  canvas.onlostpointercapture = () => {
    drag = null
    canvas.style.cursor = 'grab'
    handlers.end()
  }
}
