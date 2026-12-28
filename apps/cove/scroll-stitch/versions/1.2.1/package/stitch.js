// All image coordinates refer to the row/column grid after width normalization.
(() => {
  'use strict'
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(n)))
  const samples = 52
  const noMatch = () => ({tail: 0, head: 0, found: false})

  function scan(rgba, h) {
    const rows = new Uint8Array(h * samples)
    const energy = new Float32Array(h)
    for (let y = 0; y < h; y++) {
      let min = 255, max = 0
      for (let i = y * samples; i < (y + 1) * samples; i++) {
        const px = i * 4
        const alpha = rgba[px + 3] / 255
        const l = (rgba[px] * 0.299 + rgba[px + 1] * 0.587 + rgba[px + 2] * 0.114) * alpha + 255 * (1 - alpha)
        rows[i] = l
        max = Math.max(max, l)
        min = Math.min(min, l)
      }
      energy[y] = Math.min(1, (max - min) / 34)
    }
    return {rows, energy, h}
  }

  // Retain only matches with a unique displacement and sufficient texture.
  // A fixed toolbar repeated across shots must fall outside the accepted run.
  function detect(a, b) {
    const limit = Math.min(a.h, b.h)
    if (limit < 30) return noMatch()
    const step = Math.max(1, Math.floor(limit / 360))
    const floor = Math.max(22, Math.floor(limit / 40))
    const options = []
    for (let length = floor; length <= limit; length++) {
      const shift = a.h - length
      let sum = 0, best = 0, start = 0, first = 0, end = 0, count = 0, peak = 0
      for (let y = 0; y < length; y += step) {
        const k = y + shift
        const texture = Math.max(a.energy[k], b.energy[y])
        if (texture < 0.16 && Math.abs(a.rows[k * samples] - b.rows[y * samples]) < 5) continue
        let distance = 0
        for (let x = 0; x < samples; x++) {
          distance += Math.abs(a.rows[k * samples + x] - b.rows[y * samples + x])
          if (distance > 9 * samples) break
        }
        const error = distance / samples
        const match = error < 1.8 && Math.min(a.energy[k], b.energy[y]) > 0.15
        const gain = match ? texture * (1 - error / 3) : -Math.max(.35, texture * 2.6)
        if (sum + gain <= 0) {
          sum = 0
          start = y + step
          count = 0
        } else {
          if (!sum) start = y
          sum += gain
          if (match) count++
          if (sum > best) {
            best = sum
            peak = count
            first = start
            end = y + 1
          }
        }
      }
      if (peak >= 4 && best * step >= 7 && end - first >= floor / 2)
        options.push({score: best, length, first, end})
    }
    options.sort((a, b) => b.score - a.score)
    const top = options[0]
    if (!top) return noMatch()
    const second = options.find(o => Math.abs(o.length - top.length) > 2)
    if (second && second.score >= .86 * top.score) return noMatch()
    // Reject isolated repeated text surrounded by dissimilar content.
    if (top.first > Math.max(.28 * b.h, 90) || top.length - top.end > Math.max(.28 * a.h, 90)) return noMatch()
    const middle = Math.floor((top.first + top.end) / 2)
    let best = Infinity, cut = -1
    const window = Math.max(2, Math.min(10, Math.floor((top.end - top.first) / 7)))
    for (let y = top.first + window; y <= top.end - window; y++) {
      const k = a.h - top.length + y
      let error = 0
      for (let j = -window; j < window; j++) {
        for (let x = 0; x < samples; x++)
          error += Math.abs(a.rows[(k + j) * samples + x] - b.rows[(y + j) * samples + x])
      }
      const score = error / (2 * window * samples) + .1 * Math.abs(y - middle) / (top.end - top.first)
      if (score < best) { best = score; cut = y }
    }
    return cut > 0 && best < 2 ? {tail: top.length - cut, head: cut, found: true} : noMatch()
  }

  function segments(shots, joins, top = 0, bottom = 0) {
    let y = 0
    return shots.map((shot, i) => {
      const from = top + (joins[i - 1]?.head || 0)
      const height = shot.height - from - bottom - (joins[i]?.tail || 0)
      if (height < 1) throw new Error('Empty source range')
      const part = {shot, from, height, y}
      y += height
      return part
    })
  }
  // Keep cells in output coordinates. The layout is metadata only, so a large
  // contact sheet can share the same clipped preview and export path as a scroll.
  function compose(shots, options) {
    const {layout, columns, cell, gap, border, ratio, color, labels} = options
    const cols = Math.min(shots.length, {grid:columns,compare:2,row:shots.length,column:1}[layout])
    const width = cols * cell + gap * (cols - 1) + 2 * border
    const band = layout === 'compare' ? Math.max(20, Math.round(cell * .105)) : 0
    const parts = []
    let y = border
    for (let i = 0; i < shots.length; i += cols) {
      const row = shots.slice(i, i + cols)
      const heights = row.map(s => Math.max(1, Math.round(cell * (ratio || s.h / s.w))))
      const rowHeight = Math.max(...heights)
      row.forEach((shot, j) => {
        const h = heights[j], crop = ratio > 0
        const scale = crop ? Math.max(cell / shot.w, h / shot.h) : cell / shot.w
        const wImage = Math.max(cell, Math.round(shot.w * scale))
        const hImage = Math.max(h, Math.round(shot.h * scale))
        const x = border + j * (cell + gap)
        const upper = y + Math.floor((rowHeight - h) / 2)
        parts.push({
          shot, color, x, y:upper, width:cell, height:h, band, caption:labels[j],
          bandTop:y + rowHeight,
          picture:{x:x + Math.floor((cell - wImage)/2), y:upper + Math.floor((h - hImage)/2), w:wImage, h:hImage}
        })
      })
      y += rowHeight + band + gap
    }
    const height = y - gap + border
    return {width,height,parts,valid:width <= 8192 && height <= 192000 && width * height <= 40000000}
  }

  // Distribute remainder rows across slices. Every pixel belongs to exactly
  // one file, with at most a one-row height difference when splitting by count.
  function cutPlan(width, height, {by, count, rows}) {
    const limit = Math.min(16000, Math.floor(7400000 / width))
    const minCount = Math.min(height, Math.max(2, Math.ceil(height / limit)))
    const maxCount = Math.min(height, 36)
    const minRows = Math.ceil(height / maxCount), maxRows = Math.max(1, Math.min(limit, height - 1))
    const n = clamp(count, minCount, maxCount)
    const step = clamp(rows, minRows, maxRows)
    const list = by === 'height' ? slices(width, height, step) : Array.from({length:n}, (_, i) => {
      const y = Math.floor(i * height / n)
      return {y, height:Math.floor((i + 1) * height / n) - y}
    })
    return {minCount,maxCount,minRows,maxRows,count:n,rows:step,list}
  }

  // Paint only rows intersecting the requested strip. Even a very long scroll
  // never requires one giant canvas. Solid masks are baked into every output.
  function paint(canvas, parts, width, masks, left, top, w, h, scale = 1) {
    canvas.width = Math.max(1, Math.round(w * scale))
    canvas.height = Math.max(1, Math.round(h * scale))
    const ctx = canvas.getContext('2d')
    const sx = canvas.width / w, sy = canvas.height / h
    // Flatten covers before scaling so a preview cannot hide extra source pixels
    // or sample a private detail into its neighbors. Bound the scratch canvas.
    if (scale < 1 && masks.length) {
      const strip = document.createElement('canvas')
      const rows = Math.max(1, Math.floor(Math.min(16000, Math.floor(7400000 / w)) * sy))
      for (let y = 0; y < canvas.height; y += rows) {
        const end = Math.min(canvas.height, y + rows)
        const start = Math.round(y / sy)
        paint(strip, parts, width, masks, left, top + start, w, Math.round(end / sy) - start)
        ctx.drawImage(strip, 0, y, canvas.width, end - y)
      }
      strip.width = 1
      return canvas
    }
    ctx.fillStyle = parts[0]?.color || '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    for (const p of parts) {
      const x = Math.round(((p.x || 0) - left) * sx)
      const right = Math.round(((p.x || 0) + (p.width || width) - left) * sx)
      if (p.band && p.bandTop < top + h && p.bandTop + p.band > top) {
        ctx.save()
        ctx.translate(x, (p.bandTop - top) * sy)
        ctx.scale(sx, sy)
        ctx.fillStyle = '#163b39'
        ctx.fillRect(0, 0, p.width, p.band)
        ctx.fillStyle = '#fff6da'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = '600 ' + Math.round(p.band * .56) + 'px system-ui'
        ctx.fillText(p.caption, p.width / 2, p.band / 2, p.width * .92)
        ctx.restore()
      }
      const start = Math.max(top, p.y)
      const end = Math.min(top + h, p.y + p.height)
      if (start >= end) continue
      const a = Math.round((start - top) * sy), b = Math.round((end - top) * sy)
      // Draw a clipped full source so canvas sampling stays consistent at slice boundaries.
      ctx.save()
      ctx.beginPath()
      ctx.rect(x, a, right - x, b - a)
      ctx.clip()
      const pic = p.picture
      if (pic) ctx.drawImage(p.shot.image, (pic.x - left) * sx, (pic.y - top) * sy, pic.w * sx, pic.h * sy)
      else ctx.drawImage(p.shot.image, -left * sx, (p.y - p.from - top) * sy, width * sx, p.shot.height * sy)
      ctx.restore()
    }
    ctx.fillStyle = '#171719'
    for (const r of masks) {
      const x = Math.floor((r.x - left) * sx), y = Math.floor((r.y - top) * sy)
      const right = Math.ceil((r.x + r.w - left) * sx), bottom = Math.ceil((r.y + r.h - top) * sy)
      ctx.fillRect(x, y, right - x, bottom - y)
    }
    return canvas
  }

  function slices(width, height, maxHeight) {
    const step = Math.max(1, Math.min(maxHeight, Math.floor(7400000 / width)))
    const result = []
    for (let y = 0; y < height; y += step)
      result.push({y, height: Math.min(step, height - y)})
    return result
  }

  // Match complete rows in a vertical strip. Streaming the scan keeps memory
  // bounded, even across slice boundaries and over very long conversations.
  function repeatScanner(pattern, width) {
    const height=pattern.length/width
    if(!Number.isInteger(height)||height<2||width<2)return null
    const same=(a,row,b,other)=>{
      const offset=row*width, target=other*width
      for(let x=0;x<width;x++)if(a[offset+x]!==b[target+x])return false
      return true
    }
    let flat=true
    for(let i=0;i<pattern.length;i++)if(pattern[i]!==pattern[0]){flat=false;break}
    if(flat)return null
    const prefix=new Uint32Array(height)
    let n=0
    for(let y=1;y<height;y++){
      while(n&&!same(pattern,y,pattern,n))n=prefix[n-1]
      if(same(pattern,y,pattern,n))n++
      prefix[y]=n
    }
    let read=0, count=0
    return pixels=>{
      const found=[]
      for(let y=0;y<pixels.length/width;y++,read++){
        while(count&&!same(pixels,y,pattern,count))count=prefix[count-1]
        if(same(pixels,y,pattern,count))count++
        if(count===height){
          found.push(read+1-height)
          count=prefix[count-1]
        }
      }
      return found
    }
  }

  // History contains only rectangles and selection. Unchanged rectangles are
  // shared across snapshots, and selecting a cover never consumes an undo.
  function coverHistory() {
    const past = [], future = []
    let boxes = [], selected = -1
    function restore(snapshot) {
      boxes = snapshot.boxes
      selected = snapshot.selected
      return true
    }
    function commit(next, index) {
      past.push({boxes, selected})
      if (past.length > 200) past.shift()
      future.length = 0
      return restore({boxes: next, selected: index})
    }
    function travel(from, to) {
      if (!from.length) return false
      to.push({boxes, selected})
      return restore(from.pop())
    }
    return {
      get boxes() { return boxes },
      get selected() { return selected },
      get current() { return boxes[selected] },
      get canUndo() { return past.length > 0 },
      get canRedo() { return future.length > 0 },
      reset() {
        past.length = future.length = 0
        boxes = []
        selected = -1
      },
      select(index) { if (boxes[index]) selected = index },
      add(box) { return commit([...boxes, {...box}], boxes.length) },
      addMatches(matches) {
        if(!matches.length)return false
        return commit([...boxes,...matches.map(box=>({...box}))],boxes.length)
      },
      update(box) {
        const prev = boxes[selected]
        if (!prev || ['x','y','w','h'].every(key => prev[key] === box[key])) return false
        const next = boxes.slice()
        next[selected] = {...box}
        return commit(next, selected)
      },
      remove() {
        if (!boxes[selected]) return false
        const next = boxes.slice()
        next.splice(selected, 1)
        return commit(next, Math.min(selected, next.length - 1))
      },
      undo() { return travel(past, future) },
      redo() { return travel(future, past) }
    }
  }

  globalThis.ScrollTools = Object.freeze({clamp, samples, scan, detect, segments, compose, paint, slices, cutPlan, coverHistory, repeatScanner})
})()
