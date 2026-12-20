'use strict'

const Film = (() => {
  const names = [
    ['Original', '原片', 'オリジナル'],
    ['Peach', '柔桃', 'ピーチ'],
    ['Honey Cream', '奶油蜂蜜', 'ハニークリーム'],
    ['Blue Hour', '蓝调', 'ブルーアワー'],
    ['Silver', '黑白胶片', '銀塩モノクロ'],
    ['Mint', '薄荷', 'ミント'],
    ['Sakura', '樱雾', '桜霞'],
    ['Oat', '燕麦', 'オーツ'],
    ['Amber 35', '琥珀 35', 'アンバー35'],
    ['Coast', '海岸', '海辺'],
    ['Candy', '糖果', 'キャンディ'],
    ['Lilac', '暮紫', 'ライラック'],
    ['Tea print', '茶褐', 'セピア'],
    ['Ink', '墨影', '墨色'],
    ['Neon', '霓虹', 'ネオン'],
    ['Instant', '拍立得', 'インスタント']
  ]

  // Tone anchors at 0, 64, 128, 192 and 255. Split tones in the shadows,
  // midtones and lights, then chroma, hue rotation, skin protection and texture.
  // Texture columns are grain, diffusion, falloff and edge exposure.
  const grades = [
    [[0,64,128,192,255], [0,0,0], [0,0,0], [0,0,0], 1,0,0],
    [[8,67,140,205,254], [3,0,3], [9,1,-1], [4,1,-3], .97,-.035,.36],
    [[18,75,143,202,249], [5,1,-2], [14,4,-10], [6,2,-12], .92,.03,.35],
    [[5,54,125,198,251], [-5,2,12], [-12,2,16], [-6,0,6], .97,.065,.66],
    [[5,46,129,211,251], [0,0,0], [0,0,0], [0,0,0], 0,0,0,13,0,18],
    [[13,72,143,209,252], [-7,5,5], [-12,7,0], [-4,4,-3], 1.02,.18,.77,0,8],
    [[26,85,148,210,252], [6,-3,7], [12,-4,10], [5,-3,0], .85,-.06,.35,0,14],
    [[22,76,132,190,242], [4,3,1], [7,3,-3], [6,4,-2], .62,.01,.25],
    [[8,49,124,200,248], [4,-1,-5], [16,3,-13], [9,2,-15], 1.17,.06,.53,17,0,22,13],
    [[7,55,119,196,249], [-6,11,16], [-12,8,9], [7,5,-7], 1.14,.23,.68,7,0,16],
    [[2,54,139,212,253], [3,-4,4], [6,-3,6], [3,0,-1], 1.45,-.08,.64],
    [[15,65,130,193,250], [7,0,20], [7,-6,17], [7,0,3], .91,-.13,.49,5,9],
    [[20,64,130,194,240], [9,0,-4], [22,2,-19], [12,6,-11], .14,0,0,18,0,22],
    [[2,35,107,193,244], [0,2,6], [-4,1,9], [-4,0,4], .35,.03,.15,11,0,34],
    [[5,39,111,188,250], [10,-6,26], [18,-11,14], [-5,5,10], 1.3,-.23,.66,9,14,26,20],
    [[27,68,128,199,241], [-4,6,8], [5,3,-6], [12,3,-9], .91,.09,.22,20,9,31,17]
  ]
  const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x))
  const smooth = x => (x = clamp(x), x * x * (3 - 2 * x))
  const value = (x, min = 0) => Number.isFinite(x) ? clamp(x, min, 100) / 100 : 0
  const lerp = (a, b, t) => a + (b - a) * t

  // Hermite interpolation with harmonic slopes keeps the toe and shoulder monotone.
  function curve(points, y) {
    const i = Math.min(3, y >> 6), d = points[i+1] - points[i]
    const a = i ? points[i] - points[i-1] : d
    const b = i < 3 ? points[i+2] - points[i+1] : d
    const t = (y - 64*i) / (i === 3 ? 63 : 64)
    const m = 2*a*d/(a+d), n = 2*b*d/(b+d)
    return points[i] + t * (m + t * (3*d - 2*m - n + t * (m + n - 2*d)))
  }

  // The luma index is 2R + 5G + B. Eight substeps per code avoid posterization.
  function palette(grade, mix, light, contrast, warmth, saturation) {
    const [points, dark, mid, bright, chroma, rotate, protect] = grade
    const colors = new Float32Array(2041 * 6)
    const sat = (1 + saturation) * lerp(1, chroma, mix)
    const hue = rotate * mix * (1 + saturation)
    const amount = mix * (1 + saturation)
    for (let i = 0; i <= 2040; i++) {
      const y = i / 8, x = y / 255
      let level = lerp(y, curve(points, y), mix) / 255
      level += .87 * light * level * (1 - level)
      const slope = contrast > 0 ? 1.85 * level * (1 - level) : .51
      level += slope * contrast * (level - .5)
      const k = smooth((x - .04) / .48), h = smooth((x - .52) / .47)
      const temp = warmth * (9 + 82 * x * (1 - x))
      for (let c = 0; c < 3; c++) {
        const cast = lerp(lerp(dark[c], mid[c], k), bright[c], h) * amount
        const tempShift = c === 0 ? temp : c === 1 ? temp*.08 : -temp
        colors[i*6+c] = 255*level + cast + tempShift
        colors[i*6+c+3] = protect * cast + .22 * tempShift
      }
    }
    return {colors, sat, hue, protect: protect * (1 + saturation) * (chroma - 1) * mix}
  }

  // A soft shoulder and toe compress saturated highlights without hard clipping.
  const print = new Uint8ClampedArray(8193)
  for (let i = 0; i < print.length; i++) {
    const v = i / 8 - 384
    print[i] = v > 246 ? 255 - 81/(v-237) : v < 5 ? 25/(10-v) : v
  }

  function colorPass(data, p) {
    const {colors, sat, hue, protect} = p
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i+1], b = data[i+2]
      const index = (2*r + 5*g + b) * 6
      const u = r - g, v = b - g
      // Gently limit split toning and saturation on warm red-to-gold hues.
      const skin = Math.min(1, Math.max(0, Math.min(u+6, u-v+2) * .04))
      const s = sat - skin * protect
      const a = hue * (1 - skin * .8)
      const du = s*u - a*v, dv = s*v + a*u
      const base = -.25*du - .125*dv
      const R = colors[index] + base + du - skin * colors[index+3]
      const G = colors[index+1] + base - skin * colors[index+4]
      const B = colors[index+2] + base + dv - skin * colors[index+5]
      data[i] = print[clamp((3072 + R*8) | 0,0,8192)]
      data[i+1] = print[clamp((3072 + G*8) | 0,0,8192)]
      data[i+2] = print[clamp((3072 + B*8) | 0,0,8192)]
    }
  }

  function diffuse(src, w, h) {
    const tmp = new Float32Array(src.length)
    // Three separable passes approximate a Gaussian on the low-resolution plate.
    for (let n = 0; n < 3; n++) {
      for (let y = 0; y < h; y++) {
        const start = y*w
        for (let x = 0; x < w; x++) {
          let sum = 0
          for (let d = -3; d <= 3; d++) sum += src[start+clamp(x+d,0,w-1)]
          tmp[start+x] = sum / 7
        }
      }
      for (let x = 0; x < w; x++) {
        for (let y = 0; y < h; y++) {
          let sum = 0
          for (let d = -3; d <= 3; d++) sum += tmp[x+clamp(y+d,0,h-1)*w]
          src[y*w+x] = sum / 7
        }
      }
    }
  }

  function opticalPass(data, w, h, glow, vignette, leak, seed) {
    // A coarse light field avoids per-pixel transcendental functions. Interpolate
    // gain and exposure across each span so the printed size is independent of DPI.
    const step = Math.max(2, Math.ceil(Math.max(w,h) / 144))
    const nx = Math.ceil(w/step) + 1, ny = Math.ceil(h/step) + 1
    const map = new Float32Array(nx * ny * 4)
    const light = new Float32Array(nx * ny)
    if (glow) {
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const i = (Math.min(h-1, y*step)*w + Math.min(w-1, x*step)) * 4
        const l = (2*data[i] + 5*data[i+1] + data[i+2]) / 2040
        light[y*nx+x] = smooth((l-.38)/.6) * data[i+3] / 255
      }
      diffuse(light, nx, ny)
    }
    const phase = (Math.imul(seed, 1597334677) >>> 0) / 4294967296
    const center = .22 + .56*phase
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const j = y*nx+x, i = j*4
      const u = Math.min(1,(x*step+.5)/w), v = Math.min(1,(y*step+.5)/h)
      const radial = (u-.5)*(u-.5) + (v-.5)*(v-.5)
      const falloff = vignette * .56 * smooth((radial-.065)/.49)
      const haze = glow * .54 * light[j]
      let red = 0, green = 0, blue = 0
      if (leak) {
        const side = seed & 1 ? 1-u : u
        const drift = .038*Math.sin(5.7*v+8*phase) + .018*Math.sin(11*v+phase)
        const dx = side + drift, dy = v - center
        const edge = Math.exp(-15*dx*dx - 4*dy*dy)
        const flare = Math.exp(-75*dx*dx - 7*dy*dy)
        const line = Math.exp(-2900*(dx-.076)*(dx-.076) - 13*dy*dy)
        red = leak * (.75*edge + .14*flare + .07*line)
        green = leak * (.12*edge + .39*flare + .16*line)
        blue = leak * (.045*edge + .10*flare + .13*line)
      }
      map[i] = (1 - falloff) / 255
      map[i+1] = 255 * (haze + (1-haze)*red)
      map[i+2] = 255 * (haze + (1-haze)*green)
      map[i+3] = 255 * (haze*.96 + (1-haze)*blue)
    }
    const row = new Float32Array(nx * 4)
    for (let y = 0; y < h; y++) {
      const top = Math.floor(y/step)*nx*4, f = (y%step)/step
      for (let k = 0; k < row.length; k++) row[k] = lerp(map[top+k],map[top+k+row.length],f)
      for (let x = 0, k = 0; x < w; x += step, k += 4) {
        let gain = row[k], r = row[k+1], g = row[k+2], b = row[k+3]
        const dg = (row[k+4]-gain)/step, dr = (row[k+5]-r)/step
        const dv = (row[k+6]-g)/step, db = (row[k+7]-b)/step
        const end = (y*w+Math.min(w,x+step))*4
        for (let i = (y*w+x)*4; i < end; i += 4) {
          data[i] = print[(3072 + 8*(data[i]*gain*(255-r)+r)) | 0]
          data[i+1] = print[(3072 + 8*(data[i+1]*gain*(255-g)+g)) | 0]
          data[i+2] = print[(3072 + 8*(data[i+2]*gain*(255-b)+b)) | 0]
          gain += dg; r += dr; g += dv; b += db
        }
      }
    }
  }

  function grainPass(data, grain, seed) {
    // Three independent bytes approximate fine, nearly Gaussian silver grain.
    let bits = (seed ^ 0x3c6ef372) || 1
    const amp = grain * .173
    for (let i = 0; i < data.length; i += 4) {
      bits ^= bits << 13; bits ^= bits >>> 17; bits ^= bits << 5
      const noise = (bits & 255) + ((bits >>> 8) & 255) + ((bits >>> 16) & 255) - 382.5
      const t = (data[i] + 2*data[i+1] + data[i+2]) / 510 - 1
      const delta = noise * amp * (1 - .83*t*t)
      data[i] += delta; data[i+1] += delta; data[i+2] += delta
    }
  }

  function render(canvas, settings = {}, seed = 0) {
    const s = settings || {}
    const grade = grades[s.filter | 0] || grades[0]
    const mix = grade === grades[0] ? 0 : value(s.mix ?? 100)
    const light = value(s.light,-100), contrast = value(s.contrast,-100)
    const warmth = value(s.warmth,-100), saturation = value(s.saturation,-100)
    const texture = (n, x) => lerp(mix*(grade[n] || 0)*.01, 1, value(x))
    const grain = texture(7,s.grain), glow = texture(8,s.glow)
    const vignette = texture(9,s.vignette), leak = texture(10,s.leak)
    const color = mix || light || contrast || warmth || saturation
    const w = canvas.width, h = canvas.height
    if (!w || !h || !(color || grain || glow || vignette || leak)) return canvas
    const ctx = canvas.getContext('2d')
    const image = ctx.getImageData(0,0,w,h)
    if (color) colorPass(image.data, palette(grade,mix,light,contrast,warmth,saturation))
    if (glow || vignette || leak) opticalPass(image.data,w,h,glow,vignette,leak,seed | 0)
    if (grain) grainPass(image.data,grain,seed | 0)
    ctx.putImageData(image,0,0)
    return canvas
  }

  return {names, render}
})()
