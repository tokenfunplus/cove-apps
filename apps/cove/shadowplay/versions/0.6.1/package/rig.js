// Attachment points are measured on the four transparent 1536 × 1024 hide sheets.
// Coordinates stay in the source frame until the last transform to the stage.
const patterns = [
  {
    neck: [407, 139],
    shoulder: [417, 218],
    waist: [434, 439],
    foot: 1014,
    boot: 870,
    leg: 475,
    outline: 'M0 0H560V475L779 895V1024H0Z',
    head: [574, 130, 645, 531],
    peg: [1017, 658],
    lip: [1137, 578],
    profile: [818, 148, 390, 522],
    arm: [1245, 1392, 197, 1332, 500, 1449, 803],
    size: 0.414,
    face: 0.86,
    reach: 0.83,
    drop: 33,
    bend: 46,
  },
  {
    neck: [316, 64],
    shoulder: [330, 124],
    waist: [331, 335],
    foot: 999,
    boot: 906,
    leg: 370,
    outline: 'M0 0H610V1024H0Z',
    head: [620, 111, 550, 592],
    peg: [907, 653],
    lip: [1065, 533],
    profile: [640, 123, 480, 534],
    arm: [1180, 1375, 146, 1327, 432, 1462, 790],
    size: 0.387,
    face: 0.773,
    reach: 0.7,
    drop: 25,
    bend: 44,
  },
  {
    neck: [333, 86],
    shoulder: [440, 136],
    waist: [362, 438],
    foot: 1006,
    boot: 843,
    leg: 398,
    outline: 'M0 0H662V1024H0Z',
    head: [664, 100, 532, 791],
    peg: [864, 642],
    lip: [1055, 575],
    profile: [687, 151, 500, 556],
    arm: [1256, 1319, 198, 1390, 447, 1389, 805],
    size: 0.405,
    face: 0.85,
    reach: 0.83,
    drop: 18,
    bend: 47,
  },
  {
    neck: [401, 83],
    shoulder: [375, 143],
    waist: [385, 449],
    foot: 1004,
    boot: 831,
    leg: 365,
    outline: 'M0 0H579V700L775 902V1024H0Z',
    head: [583, 130, 641, 567],
    peg: [930, 680],
    lip: [1045, 557],
    profile: [646, 170, 555, 522],
    arm: [1230, 1395, 141, 1342, 476, 1420, 852],
    size: 0.36,
    face: 0.81,
    reach: 0.78,
    drop: 31,
    bend: 44,
  },
]
const radians = Math.PI / 180
export function faceChip(c, img, id) {
  const [x, y, w, h] = patterns[id - 7].profile
  const r = Math.min(c.canvas.width / w, c.canvas.height / h)
  c.drawImage(img, x, y, w, h, (c.canvas.width - w * r) / 2, (c.canvas.height - h * r) / 2, w * r, h * r)
}
function path(c, d, color, stroke = '#4c1905', width = 2) {
  const p = new Path2D(d)
  c.fillStyle = color
  c.fill(p)
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
}
function implement(c, id, flutter) {
  c.save()
  const shaft = c.createLinearGradient(-6, 0, 6, 0)
  for (const [f, col] of [
    [0, '#340f02'],
    [0.22, '#98471b'],
    [0.45, '#ffc15d'],
    [0.74, '#9b3b0e'],
    [1, '#330c02'],
  ])
    shaft.addColorStop(f, col)
  if (id === 7 || id === 9) {
    const silver = c.createLinearGradient(-22, 0, 22, 0)
    ;['#222733', '#427485', '#ecefdd', '#fdf8df', '#45516b', '#181419'].forEach((v, i) =>
      silver.addColorStop(i / 5, v),
    )
    path(c, 'M-6 163 L-5 -200 L5 -200 L6 163Z', shaft)
    path(c, 'M-9 152 L-8 175 L0 190 L8 175 L9 152Z', silver)
    if (id === 7) {
      path(
        c,
        'M0 -305 C-4 -270 -33 -247 -13 -223 L-8 -213 H8 L13 -223 C33 -247 4 -270 0 -305Z',
        silver,
        '#221619',
        3,
      )
      path(c, 'M0 -282 L-5 -233 L0 -220 L5 -233Z', '#415064')
    } else {
      path(
        c,
        'M-7 -204 Q-34 -230 -7 -252 Q8 -266 -6 -292 Q31 -265 12 -243 Q-3 -228 9 -204Z',
        silver,
        '#221619',
        3,
      )
    }
    c.save()
    c.translate(0, -207)
    c.rotate(flutter * 0.04)
    path(
      c,
      'M-7 0 Q-22 17 -44 16 Q-25 23 -18 20 Q-23 31 -39 47 Q-20 45 -12 32 L-29 70 Q-5 58 1 18 Q16 40 10 60 Q31 38 7 0Z',
      '#b41908',
      '#721102',
    )
    path(c, 'M-6 4 Q-16 19 -34 18 L-14 17 L-21 43 Q-7 24 -6 4Z', '#ff6a15', null)
    c.restore()
    for (const y of [-215, -204, -182, 145, 107, 27, -30])
      path(c, 'M-9 ' + y + ' h18 v6 h-18Z', '#ffbb3e')
  } else if (id === 8) {
    path(c, 'M-4 24 L-4 -111 L4 -111 L4 24Z', shaft)
    path(
      c,
      'M-41 -111 Q-44 -165 0 -170 Q46 -165 41 -111 Q36 -75 0 -75 Q-40 -77 -41 -111Z',
      '#fff2b5e6',
      '#835421',
      5,
    )
    path(c, 'M-32 -98 C8 -88 9 -135 29 -133 M-2 -106Q0 -140 -22 -144', '#c5b16b', '#357061', 3)
    for (const [x, y] of [
      [-14, -133],
      [18, -119],
      [-2, -106],
    ]) {
      for (let j = 0; j < 5; j++) {
        c.save()
        c.translate(x, y)
        c.rotate(j * 1.257)
        c.fillStyle = '#b82d18'
        c.beginPath()
        c.ellipse(0, -6, 4.5, 6, 0, 0, 6.29)
        c.fill()
        c.restore()
      }
    }
    path(c, 'M0 22 Q-5 40 -3 46 L-11 67 L2 71 L7 48 Z', '#b8320e')
  } else {
    path(c, 'M-4 58 L-4 -162 L4 -162 L4 58 Q32 115 15 184 Q0 198 -17 184 Q-33 115 -4 58Z', shaft)
    path(c, 'M-2 78 Q-18 127 -9 180 L-2 184Z', '#f4ae53', '#5e2808')
  }
  c.restore()
}
export function figure(c, img, id, slot, alone, p, m, hits, { turn, pin, mount, stick }) {
  const s = patterns[id - 7],
    side = slot ? -1 : 1,
    key = slot ? 'r' : 'f'
  const [nx, ny] = s.neck,
    [hx, hy] = s.peg,
    [ax, ay] = s.shoulder,
    [wx, wy] = s.waist
  const [left, ox, oy, ex, ey, px, py] = s.arm
  const field = (k) => p[key + k] || 0
  const x = (alone ? 693 : slot ? 1097 : 439) + field('x') + side * m.x * 0.67
  const y = 714 + field('y') + m.y * 0.68
  c.save()
  c.translate(x, y)
  c.scale(side * s.size, s.size)
  c.translate(-nx, -s.foot)
  const hip = mount(c, wx, wy)
  const lean = side * field('Body') + m.lean * 0.78
  turn(c, wx, wy, lean)
  const shoulder = mount(c, ax, ay)
  const headRegion = new Path2D(s.outline)
  // The robe overlaps the ankle pins, so the two shoes can step independently.
  c.save()
  c.clip(headRegion)
  c.drawImage(img, 0, 0, 785, s.boot + 35, 0, 0, 785, s.boot + 35)
  for (const [i, start, end] of [
    [-1, 0, s.leg],
    [1, s.leg, 780],
  ]) {
    c.save()
    turn(c, start + (end - start) * 0.45, s.boot, i * m.leg * 0.45)
    const h = 1024 - s.boot
    c.drawImage(img, start, s.boot, end - start, h, start, s.boot, end - start, h)
    c.restore()
  }
  c.restore()
  c.save()
  c.translate(nx, ny)
  c.rotate((side * field('Head') + m.head * 0.78) * radians)
  c.scale(s.face, s.face)
  c.translate(-hx, -hy)
  const [sx, sy, sw, sh] = s.head
  // Keep the neck under the jaw while the painted beard and tassels swing.
  if (id === 9) {
    c.beginPath()
    c.moveTo(sx, sy)
    c.lineTo(sx + sw, sy)
    c.lineTo(sx + sw, 900)
    c.lineTo(909, 900)
    c.lineTo(909, 658)
    c.lineTo(sx, 658)
    c.clip()
  }
  c.drawImage(img, sx, sy, sw, sh, sx, sy, sw, sh)
  const head = mount(c, hx + 54, hy - 223)
  const [lx, ly] = s.lip
  if (m.mouth > 0.02) {
    c.save()
    c.translate(lx, ly)
    const d = Math.min(1, m.mouth) * (id === 9 ? 47 : 35)
    const w = id === 9 ? 50 : id === 10 ? 45 : 22
    path(
      c,
      'M-2 0 Q' + w * 0.6 + ' -9 ' + w + ' -5 Q' + (w + 2) + ' ' + d + ' -2 0',
      '#3f0904',
      '#811302',
      3,
    )
    path(
      c,
      'M4 3 Q' +
        w * 0.7 +
        ' ' +
        d * 0.84 +
        ' ' +
        w +
        ' ' +
        d * 0.4 +
        ' Q' +
        (w + 2) +
        ' ' +
        d * 0.95 +
        ' 4 3',
      '#c03817',
      '#690f05',
    )
    c.restore()
  }
  c.restore()
  c.save()
  const upper = -s.drop + side * field('Arm') + m.reach * 0.85
  const lower = -s.bend + side * field('Paw') + m.wrist
  c.translate(ax, ay)
  c.rotate(upper * radians)
  c.scale(s.reach, s.reach)
  c.translate(-ox, -oy)
  c.drawImage(img, left, 0, 1536 - left, ey + 42, left, 0, 1536 - left, ey + 42)
  const elbow = mount(c, ex, ey)
  turn(c, ex, ey, lower)
  const palm = mount(c, px, py)
  c.save()
  c.translate(px, py)
  c.scale(1 / (s.size * s.reach), 1 / (s.size * s.reach))
  c.rotate(
    radians *
      ((id === 8 ? 12 : id === 10 ? 27 : 15) -
        upper -
        lower -
        lean +
        side * field('Paw') +
        m.wrist * 0.7 +
        m.reach * 0.26),
  )
  implement(c, id, m.tail)
  c.restore()
  const end = ey - 35
  c.drawImage(img, left, end, 1536 - left, 1024 - end, left, end, 1536 - left, 1024 - end)
  c.restore()
  c.restore()
  const base = { x: hip.x - side * 73, y: 751 },
    grip = { x: palm.x - side * 26, y: 758 }
  stick(c, hip, base, 14)
  stick(c, palm, grip, 10)
  pin(c, hip)
  pin(c, elbow, true)
  pin(c, palm, true)
  hits.push(
    [key + 'Head', head, 90],
    [key + 'Paw', palm, 57],
    [key + 'Paw', grip, 37],
    [key + 'Arm', elbow, 58],
    [key + 'Body', shoulder, 54],
    [key + 'x', hip, 106],
    [key + 'x', base, 43],
    [key + 'x', { x, y: y - 90 }, 95],
  )
}
