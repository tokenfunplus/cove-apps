// The only words going to the print are the sender's note and the captions.
// Both the installed copy and the single-file preview already carry this art.
async function printCard({
  id,
  region,
  place,
  name,
  day,
  meters,
  body,
  lang,
  noteLang = lang,
  drawing = null,
}) {
  if (
    !Number.isInteger(id) ||
    id < 0 ||
    id > 3 ||
    !Number.isInteger(region) ||
    region < 0 ||
    region >= Journey.regions.length
  )
    throw Error('Unknown postcard.')
  if (!body?.trim()) throw Error('Missing postcard text.')
  const sample = document.createElement('i')
  sample.hidden = true
  sample.className = 'view' + id + '-' + region + ' friend' + id
  document.body.append(sample)
  const css = getComputedStyle(sample)
  const urls = [css.backgroundImage, css.getPropertyValue('--picture')]
  sample.remove()
  async function image(url) {
    const src = url.trim().match(/^url\(["']?([^"']+)["']?\)$/)
    if (!src) throw Error('Postcard art unavailable.')
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src[1]
    await img.decode()
    return img
  }
  const [view, portrait] = await Promise.all([
    ...urls.map(image),
    document.fonts.load('italic 80px Instrument'),
    document.fonts.load('600 24px Geist'),
  ])

  // A 6-by-4 inch card at 300 pixels per inch.
  const card = document.createElement('canvas')
  card.width = 1800
  card.height = 1200
  card.lang = lang
  const c = card.getContext('2d', { alpha: false })
  c.imageSmoothingQuality = 'high'
  c.lineCap = c.lineJoin = 'round'
  const ink = '#263f38'
  const seal = ['#285f57', '#af4c2a', '#275976', '#704861'][id]
  const wash = ['#aaccc1', '#f3ba81', '#b6d4da', '#d7adab'][id]
  const paper = '#fff6df'
  const serif = (locale) =>
    locale === 'ja'
      ? '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif'
      : '"Songti SC", "Noto Serif CJK SC", serif'
  function line(d, color, width = 3) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(new Path2D(d))
  }
  function dot(x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  }
  function text(label, font, x, y, max, color = ink, align = 'center') {
    c.font = font
    c.textAlign = align
    c.fillStyle = color
    c.fillText(label, x, y, max)
  }
  function paperStock() {
    const g = c.createLinearGradient(0, 0, 1460, 1200)
    g.addColorStop(0, '#f2debb')
    g.addColorStop(0.55, '#fff7e3')
    g.addColorStop(1, '#faeacb')
    c.fillStyle = g
    c.fillRect(0, 0, 1800, 1200)
    c.save()
    const border = new Path2D()
    border.rect(12, 12, 1776, 1176)
    border.rect(28, 28, 1744, 1144)
    c.clip(border, 'evenodd')
    for (let i = 0; i <= 45; i++) line('M' + 60 * i + ' 0 l-880 1200', i % 2 ? '#b9553c' : '#49746f', 22)
    c.restore()
    // Reuse a small square of deterministic fibres for the paper grain.
    const tile = document.createElement('canvas')
    tile.width = tile.height = 192
    const t = tile.getContext('2d')
    let seed = 43
    function rand() {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    t.fillStyle = '#93551b15'
    for (let i = 0; i < 5500; i++) t.fillRect(rand() * 192, rand() * 192, rand() * 2, rand() * 1.5)
    c.fillStyle = c.createPattern(tile, 'repeat')
    c.fillRect(0, 0, 1800, 1200)
  }
  function picture() {
    // Keep the full figure and the trail's vanishing point in the square crop.
    if (drawing) c.drawImage(drawing, 62, 62, 900, 900)
    else c.drawImage(view, 146, 0, 430, 430, 62, 62, 900, 900)
    c.strokeStyle = '#4d3e223b'
    c.lineWidth = 2
    c.strokeRect(55, 55, 914, 914)
    c.save()
    c.translate(512, 1062)
    text(
      place,
      lang === 'en' ? 'italic 108px Instrument, serif' : 'bold 76px ' + serif(lang),
      0,
      32,
      596,
      seal,
    )
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.translate(334, 0)
      line('M0 7 Q62 20 116 -28', seal, 4)
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(24 + i * 22, 10 - i * i * 2.1)
        c.rotate(-i * 0.19)
        c.fillStyle = seal
        c.fill(new Path2D('M0 0 Q-8 -20 -30 -27 Q-26 -5 0 0 M8 0 Q14 18 35 22 Q28 3 8 0'))
        c.restore()
      }
      dot(117, -26, 9, '#c86339')
      c.restore()
    }
    c.restore()
  }
  function stamp() {
    c.save()
    c.translate(1637, 171)
    c.rotate(0.096)
    const edge = new Path2D()
    edge.rect(-90, -108, 180, 216)
    for (let side of [-1, 1]) {
      for (let x = -81; x <= 81; x += 18) {
        edge.moveTo(x + 5, side * 108)
        edge.arc(x, side * 108, 5, 0, 2 * Math.PI)
      }
      for (let y = -99; y <= 99; y += 18) {
        edge.moveTo(side * 90 + 5, y)
        edge.arc(side * 90, y, 5, 0, 2 * Math.PI)
      }
    }
    c.save()
    c.beginPath()
    c.rect(-90, -108, 180, 216)
    c.clip()
    c.fillStyle = paper
    c.fill(edge, 'evenodd')
    c.strokeStyle = '#b79b6e'
    c.lineWidth = 2
    c.stroke(edge)
    c.restore()
    c.fillStyle = seal
    c.fillRect(-77, -95, 154, 190)
    c.fillStyle = wash
    c.fillRect(-69, -87, 138, 138)
    dot(0, -15, 62, paper)
    c.drawImage(portrait, -69, -87, 138, 138)
    text(
      'LW   \u2726   ' + String(region + 1).padStart(2, '0'),
      '600 24px Geist, sans-serif',
      0,
      82,
      135,
      paper,
    )
    c.restore()
    c.save()
    c.translate(1479, 209)
    c.rotate(-0.23)
    c.globalAlpha = 0.81
    const brown = '#65371e'
    for (const radius of [87, 79]) {
      c.beginPath()
      c.arc(0, 0, radius, 0, 2 * Math.PI)
      c.strokeStyle = brown
      c.lineWidth = radius === 87 ? 4 : 2
      c.stroke()
    }
    for (let n = -1; n <= 1; n++) line('M97 ' + (33 + n * 13) + ' q17 -10 34 0 t34 0 t34 0', brown, 3)
    line('M-76 -22 H76 M-76 22 H76', brown, 3)
    text('LONGWAY', '600 19px Geist, sans-serif', 0, -35, 108, brown)
    const d =
      lang === 'zh' ? '\u7b2c ' + day + ' \u5929' : lang === 'ja' ? day + '\u65e5\u76ee' : 'DAY ' + day
    text(d, '600 27px Geist, sans-serif', 0, 10, 132, brown)
    if (Number.isFinite(meters))
      text(Journey.distance(meters), '600 19px Geist, sans-serif', 0, 49, 107, brown)
    c.restore()
  }
  function masthead() {
    c.save()
    c.translate(1160, 145)
    dot(10, -31, 26, '#db8243')
    c.fillStyle = paper
    const hills = new Path2D('M-101 0 L-36 -48 L1 -11 L38 -37 L94 0Z')
    c.fill(hills)
    c.lineWidth = 4
    c.strokeStyle = seal
    c.stroke(hills)
    line('M-132 0 H125 M-70 14 H14 M33 14 H56 M-30 -15 L-11 0', seal, 4)
    text('Longway', 'italic 82px Instrument, serif', 0, 90, 276, seal)
    c.restore()
  }

  // Wrap at word boundaries in Latin scripts, and allow breaks between CJK
  // characters. A saved note can be in a different language from the UI.
  function letter() {
    const splitter = new Intl.Segmenter(['zh', 'ja', 'en'].includes(noteLang) ? noteLang : lang)
    const paragraphs = body
      .trim()
      .split(/\n+/)
      .map((p) => Array.from(splitter.segment(p.trim()), (part) => part.segment))
    const width = 710
    const asian = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(body)

    const word = /[\p{Script=Latin}0-9\u2019-]/u
    const close = /^[.!?,;:\u3001\u3002\uff01\uff1f\uff0c\uff1b\uff1a\u300d\u300f\u201d\u2019)]/
    const open = /^[(\u300c\u300e\u201c]$/
    function breakAt(chars, k) {
      if (k === chars.length) return true
      return (
        !close.test(chars[k]) && !open.test(chars[k - 1]) && !(word.test(chars[k - 1]) && word.test(chars[k]))
      )
    }
    function layout(size) {
      c.font = size + 'px Georgia, ' + serif(noteLang)
      const rows = []
      let y = 0
      for (const chars of paragraphs) {
        let start = 0
        while (start < chars.length) {
          let end = start + 1
          let hi = chars.length
          while (end < hi) {
            const k = Math.ceil((end + hi) / 2)
            if (c.measureText(chars.slice(start, k).join('')).width > width) hi = k - 1
            else end = k
          }
          const max = end

          while (end > start && !breakAt(chars, end)) end--
          if (end === start) end = max
          // Balance a short last line without creating another line.
          if (chars.length > end && chars.length - end < end - start) {
            const tailWidth = (k) => c.measureText(chars.slice(k).join('').trim()).width
            if (tailWidth(end) < width * 0.38) {
              let k = end
              while (k > start && (tailWidth(k) < width * 0.44 || !breakAt(chars, k))) k--
              if (k > start && tailWidth(k) <= width) end = k
            }
          }
          rows.push({ line: chars.slice(start, end).join('').trimEnd(), y })
          y += size * (asian ? 1.56 : 1.4)
          start = end
          while (chars[start] === ' ') start++
        }
        y += size * 0.42
      }
      return { rows, height: rows.at(-1).y + size }
    }
    let lo = 14,
      hi = asian ? 53 : 54
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      if (layout(mid).height <= 634) lo = mid
      else hi = mid - 1
    }
    const { rows, height } = layout(lo)
    const top = 323 + (634 - height) * 0.42 + lo * 0.81
    c.fillStyle = ink
    c.textAlign = 'left'
    for (const { line, y } of rows) c.fillText(line, 1020, top + y)
    const baseline = Math.min(1068, 645 + (rows.at(-1).y + top) * 0.46)
    c.save()
    c.translate(1710, baseline)
    c.rotate(-0.05)
    text(
      name,
      lang === 'en' ? 'italic 90px Instrument, serif' : 'bold 61px ' + serif(lang),
      0,
      0,
      305,
      seal,
      'right',
    )
    line('M-146 20 Q-40 11 29 20 Q-32 23 -44 32', seal, 3)
    c.restore()
  }
  paperStock()
  picture()
  masthead()
  stamp()
  letter()
  return card.toDataURL('image/jpeg', 0.93)
}
