/* Wobble Club · crayon athletes and the registration desk */
(() => {
  'use strict'

  const palette = ['#222137', '#ffca0b', '#e53643', '#6481ef', '#53be9f', '#f185a0']
  const pencil = '#2b1e25', paper = '#fff8ed', berry = '#ee383b'
  const dim = [480, 320]
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
  const width = type => type === 'bean' ? 249 : 287
  const canvas = (w,h) => {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    return el
  }

  function defaults(zh = false) {
    return [
      {type: 'bean', name: zh ? '小豆' : 'Bean', leg: .16},
      {type: 'rabbit', name: zh ? '阿蓝' : 'Bun', leg: .85},
    ]
  }

  // Coordinates are quantized on a 480 x 320 sketchpad. No bitmaps in the save.
  const maxInk = 22500, maxStrokes = 160
  function safe(a) {
    if (!a || !['bean', 'rabbit', 'custom'].includes(a.type)) return null
    if (typeof a.name !== 'string' || a.name.length > 64 || !Number.isFinite(a.leg)) return null
    const result = {type:a.type, name:a.name.trim(), leg:clamp(a.leg,0,1)}
    if (a.type !== 'custom') return result
    if (a.base === 'bean' || a.base === 'rabbit') result.base = a.base
    if (!Array.isArray(a.ink) || a.ink.length > maxStrokes || (!a.ink.length && !result.base)) return null
    let total = 0
    for (const line of a.ink) {
      if (!Array.isArray(line) || line.length < 4 || line.length % 2 || !Number.isInteger(line[0]) ||
          line[0] < -1 || line[0] >= palette.length || !Number.isInteger(line[1]) || line[1] < 1 ||
          line[1] > 40 || (total += line.length) > 11000) return null
      for (let j = 2; j < line.length; j++) {
        if (!Number.isInteger(line[j]) || line[j] < 0 || line[j] > dim[j%2]) return null
      }
    }
    if (JSON.stringify(a.ink).length > maxInk) return null
    result.ink = a.ink
    const f=a.finish
    if(f && Number.isInteger(f.at) && f.at>0 && f.at<=a.ink.length &&
        Number.isInteger(f.style) && f.style>=0 && f.style<WobbleFinish.count) {
      result.finish={at:f.at, style:f.style}
      if(f.v===2)result.finish.v=2
    }
    return result
  }

  function shape(c, path, color, edge, n = 5) {
    const p = new Path2D(path)
    if (color) { c.fillStyle = color; c.fill(p) }
    if (edge) { c.lineWidth = n; c.strokeStyle = edge; c.stroke(p) }
  }

  function oval(c, x,y,rx,ry,angle,color,edge,n) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,2*Math.PI)
    if (color) { c.fillStyle=color; c.fill() }
    if (edge) { c.lineWidth=n; c.strokeStyle=edge; c.stroke() }
  }

  function bean(c) {
    shape(c, 'M182 64 C143 58 168 23 186 32 C213 47 159 68 147 46 Q131 26 162 15',null,pencil,5)
    shape(c, 'M179 64 C230 50 264 77 274 128 C285 191 269 248 222 275 C181 302 109 313 66 292 C16 269 20 208 57 183 C89 159 105 171 120 127 C130 97 147 76 179 64Z', '#ffd11c',pencil,5)
    oval(c,191,140,20,24,.38,paper,pencil,4)
    oval(c,199,138,3.4,4.9,.09,pencil)
    oval(c,248,126,9.5,15,-.22,paper,pencil,4)
    oval(c,249,126,2.8,4.1,.05,pencil)
    shape(c,'M130 188 Q161 150 142 159 Q113 181 129 182 Q166 152 159 167 Q138 195 165 175 Q180 161 173 172 L156 188 M265 153 Q248 177 261 163 L273 146',null,'#fc7051',5.7)
    shape(c,'M192 205 C191 196 207 159 231 155 C247 153 247 172 244 194 C242 209 232 186 219 196 C205 204 194 216 192 205Z','#70202b',pencil,4)
    shape(c,'M195 203 Q211 175 226 175 Q242 175 242 194 Q232 181 213 194 L195 207Z','#fa574b')
    shape(c,'M212 177 L224 161 L221 176 L235 159 L232 176 L241 166',null,pencil,2)
  }

  function rabbit(c) {
    shape(c,'M133 109 L117 76 Q75 107 46 114 C27 118 16 100 30 87 Q52 64 95 42 C128 26 147 21 155 59 L169 100 L201 96 Q214 64 232 42 C248 18 278 26 292 46 Q315 79 282 82 Q267 82 252 68 L242 105 C285 116 298 179 278 211 C274 245 244 259 216 257 C184 269 165 256 143 271 C97 293 53 265 56 226 Q35 173 73 145 Q92 119 133 109Z', '#9ca6ff',pencil,5)
    oval(c,181,151,15,12,-.23,paper,pencil,3.7)
    oval(c,186,151,3.2,3.1,0,pencil)
    oval(c,247,143,17,18,.04,paper,pencil,4)
    oval(c,249,144,3.1,3.4,0,pencil)
    shape(c,'M203 177 L228 173',null,pencil,5)
    shape(c,'M133 196 Q159 169 144 176 Q125 187 128 197 Q132 201 158 176 L143 198 Q144 201 163 180 Q171 178 159 196 M269 177 Q287 150 269 165 Q251 187 283 166 L276 180',null,'#ff8f88',4)
  }

  // Scratches form diagonal crayon streaks. Give the ink edges a little paper tooth.
  let swatch
  function wax(c) {
    const w=c.canvas.width,h=c.canvas.height
    if (!swatch) {
      swatch = new Uint8ClampedArray(512*512)
      let seed = 41253
      function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
      for (let j=0;j<21500;j++) {
        const x=~~(noise()*512), y=~~(noise()*512), n=3+noise()*12
        const value=noise()**2*112+4, slant=.64+noise()*.75
        for(let t=0;t<n;t++){
          const i=(((y-Math.floor(t*slant))&511)<<9)+((x+t)&511)
          swatch[i]+=value*(.1+.9*noise())
          swatch[(i+1)&262143]+=value*.3
        }
      }
    }
    const image=c.getImageData(0,0,w,h)
    const px=image.data, original=px.slice()
    let seed=0xf3be
    for (let y=1;y<h-1;y++) for (let x=1;x<w-1;x++) {
      const index=(y*w+x)*4
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const offset=(((seed>>12)&3)-1)+(((seed>>14)&3)-1)*w
      const source=index+4*offset
      if (!original[source+3] && !original[index+3]) continue
      const light=original[index]>96 || original[index+2]>96
      const f=swatch[((y&511)<<9)+(x&511)]*(light ? .0064 : .0024)
      const grain=(seed>>>25)*.32-19
      for (let k=0;k<4;k++) {
        const v=original[index+k]*.35 + original[source+k]*.65
        px[index+k]=k===3 ? v : v+f*(249-v)+grain
      }
    }
    c.putImageData(image,0,0)
  }

  function editorLine(c, line) {
    const color=line[0], size=line[1], len=line.length
    const erasing=color<0
    const trace = new Path2D()
    trace.moveTo(line[2],line[3])
    let x0=line[2],x1=x0,y0=line[3],y1=y0
    for(let k=4;k<len;k+=2){
      const x=line[k],y=line[k+1]
      trace.quadraticCurveTo(line[k-2],line[k-1],(line[k-2]+x)/2,(line[k-1]+y)/2)
      x0=Math.min(x0,x); x1=Math.max(x1,x)
      y0=Math.min(y0,y); y1=Math.max(y1,y)
    }
    trace.lineTo(line[len-2]+.001,line[len-1])
    const gap=Math.hypot(line[2]-line[len-2],line[3]-line[len-1])
    const span=Math.hypot(x1-x0,y1-y0)
    const closed=!erasing && len>=12 && Math.min(x1-x0,y1-y0)>14 && gap<Math.max(8,span*.16)
    c.save()
    c.globalCompositeOperation=erasing?'destination-out':'source-over'
    c.lineWidth=size
    c.lineCap='round'
    c.lineJoin='round'
    c.strokeStyle=palette[color] || pencil
    if (closed) {
      trace.closePath()
      c.fillStyle=palette[color]
      c.fill(trace)
      c.strokeStyle=pencil
      c.lineWidth=Math.min(4,size)
    }
    c.stroke(trace)
    c.restore()
    return closed
  }

  function inkCanvas(a) {
    const sheet=canvas(dim[0]*2,dim[1]*2)
    const c=sheet.getContext('2d',{willReadFrequently:true})
    c.scale(2,2)
    c.lineJoin='round'
    c.lineCap='round'
    const base=a.type==='custom' ? a.base : a.type
    c.save()
    c.translate(80,0)
    if(base==='bean') bean(c)
    if(base==='rabbit') rabbit(c)
    c.restore()
    // "at" is a layer boundary, not a baked raster. Later pen strokes and
    // erasing remain on top when the style changes or the drawing is reloaded.
    let note
    const lines=a.ink||[]
    for(let i=0;i<lines.length;i++) {
      editorLine(c,lines[i])
      if(a.finish?.at===i+1) {
        const bounds=visibleBounds(sheet)
        if(bounds) {
          const original=lines.slice(0,i+1)
          if(a.finish.v!==2)ClassicFinish.draw(c,bounds,original,a.finish.style,base)
          else if(base) {
            // The loaner isn't part of the sketch. Interpret just the marks
            // added over it, then put that layer back on the athlete.
            const overlay=canvas(sheet.width,sheet.height)
            const g=overlay.getContext('2d',{willReadFrequently:true})
            g.scale(2,2)
            g.lineJoin=g.lineCap='round'
            for(const mark of original)editorLine(g,mark)
            const inkBounds=visibleBounds(overlay)
            if(inkBounds) {
              note=WobbleFinish.draw(g,inkBounds,original,a.finish.style)
              c.drawImage(overlay,0,0,...dim)
            }
          } else note=WobbleFinish.draw(c,bounds,original,a.finish.style)
        }
      }
    }
    return {raw:sheet,note}
  }

  function visibleBounds(source) {
    const {width:w,height:h}=source
    const data=source.getContext('2d').getImageData(0,0,w,h).data
    let x0=w, y0=h, x1=-1, y1=-1
    for(let y=0;y<h;y++) for (let x=0;x<w;x++) {
      if (data[4*(y*w+x)+3]<25) continue
      if(x<x0)x0=x
      if(x>x1)x1=x
      if(y<y0)y0=y
      y1=y
    }
    if(x1<0)return null
    return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,data,stride:w}
  }

  // Attach limbs to real ink, including hollow shapes and off-centre doodles.
  function attachments(bounds,bw,bh,finished) {
    const {x,y,w,h,data,stride}=bounds
    const pins=[]
    const shoulder=finished ? [.35,.8] : [.1,.76]
    for(const side of [-1,1]){
      for(const [u,v] of [[.17,.88],[.29,.69],shoulder]){
        const tx=w*(.5+u*side),ty=h*v
        let best=Infinity,px=0,py=0
        for(let j=0;j<h;j+=2){
          const dy=(j-ty)**2
          if(dy>=best)continue
          const row=(j+y)*stride+x
          for(let i=0;i<w;i+=2){
            const d=(i-tx)**2+dy
            if(d>=best||data[(row+i)*4+3]<25)continue
            best=d
            px=i
            py=j
          }
        }
        pins.push({x:bw*(px/w-.5),y:bh*(py/h-.53)})
      }
    }
    return pins
  }

  function cutout(src, border){
    const sheet=canvas(src.width+2*border,src.height+2*border)
    const c=sheet.getContext('2d')
    for(let j=0;j<32;j++){
      const t=j*Math.PI/16
      c.drawImage(src,border*(1+Math.cos(t)),border*(1+Math.sin(t)))
    }
    c.globalCompositeOperation='source-in'
    c.fillStyle=paper
    c.fillRect(0,0,sheet.width,sheet.height)
    c.globalCompositeOperation='source-over'
    c.drawImage(src,border,border)
    return sheet
  }

  const fixed = Object.create(null), sprites = new WeakMap()
  function sprite(a) {
    const standard=a.type==='bean'||a.type==='rabbit'
    const cached=standard ? fixed[a.type] : sprites.get(a)
    if(cached)return cached
    const {raw,note}=inkCanvas(a), bounds=visibleBounds(raw)
    if(!bounds) {
      const blank={...sprite(defaults()[0]),empty:true}
      sprites.set(a,blank)
      return blank
    }
    const {x,y,w,h}=bounds
    wax(raw.getContext('2d'))
    const scale=standard ? width(a.type)/w : Math.min((a.finish?268:290)/w,285/h)
    const bw=Math.max(1,Math.round(w*scale)),bh=Math.max(1,Math.round(h*scale))
    const c=canvas(bw*2+8,bh*2+8)
    c.getContext('2d').drawImage(raw,x,y,w,h,4,4,bw*2,bh*2)
    const sticker=cutout(c,20)
    const result={sticker,raw,note,source:[x,y,w,h],w:bw,h:bh,pins:standard ? null : attachments(bounds,bw,bh,a.finish)}
    if(standard)fixed[a.type]=result
    else sprites.set(a,result)
    return result
  }

  function body(c,a,x,y,w,h){
    const {sticker}=sprite(a)
    const z=Math.min(w/sticker.width,h/sticker.height)
    c.drawImage(sticker,x+(w-sticker.width*z)/2,y+(h-sticker.height*z)/2,sticker.width*z,sticker.height*z)
  }

  // Weigh only visible ink, omitting the die-cut rim, erased pixels and legs.
  function measure(a) {
    const body=sprite(a)
    if(body.metrics)return body.metrics
    const [x,y,w,h]=body.source
    const {data}=body.raw.getContext('2d').getImageData(x,y,w,h)
    let mass=0, yMass=0, span=0, ySpan=0
    for(let j=0;j<h;j++) {
      let row=0, first=w, last=-1
      for(let i=0;i<w;i++) {
        const alpha=data[(j*w+i)*4+3]
        row+=alpha
        if(alpha>=25){
          if(first===w)first=i
          last=i
        }
      }
      // A hollow outline should roll like its filled-in counterpart.
      const extent=Math.max(0,last-first+1)
      span+=extent
      ySpan+=extent*(j+.5)
      mass+=row
      yMass+=row*(j+.5)
    }
    body.metrics={width:body.w,height:body.h,fill:mass/(255*w*h),centroidY:mass?yMass/(mass*h):.5,
      spanFill:span/(w*h),spanCentroidY:span?ySpan/(span*h):.5}
    return body.metrics
  }

  function boot(blue) {
    const key=blue?'creamBoot':'redBoot'
    if(fixed[key])return fixed[key]
    const shoe=canvas(190,116)
    const c=shoe.getContext('2d')
    c.scale(2,2)
    c.translate(37,51)
    c.lineJoin='round'
    c.lineCap='round'
    const sole='M-30 -4 Q-36 -13 -27 -37 Q-25 -43 -13 -40 L-3 -36 Q3 -34 7 -39 Q12 -45 22 -37 L24 -32 Q50 -31 52 -10 L51 -3 Q22 3 -30 -4Z'
    shape(c,sole,blue?'#ffe2b5':berry)
    shape(c,'M-30 -9 Q5 -5 52 -11 L50 -4 Q21 3 -30 -4Z',paper)
    shape(c,'M-12 -36 L-7 -12 M1 -31 L7 -13',null,blue?pencil:paper,5)
    shape(c,'M24 -31 Q29 -16 23 -10 Q13 -12 17 -24',null,blue?pencil:paper,3)
    shape(c,sole,null,blue?pencil:'#961a27',4)
    shape(c,'M-28 -11 Q5 -8 50 -13',null,blue?pencil:'#961a27',2)
    wax(c)
    fixed[key]=cutout(shoe,13)
    return fixed[key]
  }

  function pump(blue) {
    const key=blue?'goldHeel':'scarletHeel'
    if(fixed[key])return fixed[key]
    const shoe=canvas(280,216), c=shoe.getContext('2d')
    c.scale(2,2)
    c.translate(46,96)
    c.lineJoin=c.lineCap='round'
    const lacquer=blue?'#ffb324':'#f03155'
    shape(c,'M-23 -53 L2 -49 Q-11 -34 -14 -2 L-24 -2Z',lacquer,pencil,4)
    shape(c,'M-31 -76 Q-5 -61 11 -77 Q18 -28 48 -36 Q74 -42 83 -16 Q85 -1 27 -2 Q8 -2 -2 -29 Q-8 -45 -26 -46 Q-35 -52 -31 -76Z',lacquer,pencil,5)
    shape(c,'M-21 -66 Q-6 -60 11 -67 L13 -57 Q-10 -49 -20 -55Z',paper,pencil,3)
    shape(c,'M18 -10 Q53 -9 79 -19 M52 -29 Q61 -31 67 -25',null,paper,5)
    shape(c,'M29 -37 Q14 -61 33 -57 Q43 -52 38 -42 Q52 -61 58 -50 Q61 -36 42 -31Z',blue?berry:'#ffbd31',pencil,4)
    oval(c,34,-35,7,7,.14,paper,pencil,3)
    wax(c)
    fixed[key]=cutout(shoe,13)
    return fixed[key]
  }

  function drawCream(c) {
    if(!fixed.frosting){
      const cake=canvas(454,292),d=cake.getContext('2d')
      d.scale(2,2);d.translate(2,8);d.lineJoin='round'
      shape(d,'M13 79 Q17 39 53 48 L147 24 Q189 22 203 76 L169 98 L22 114Z','#ffce75','#a33a32',4)
      shape(d,'M18 73 L199 48 L204 69 L22 98Z',paper,'#f49278',3)
      shape(d,'M30 65 Q15 33 53 34 C56 2 107 27 122 17 Q145 -6 164 19 Q189 9 196 35 Q219 33 210 55 Q190 61 186 47 Q166 71 144 56 Q128 84 106 65 Q77 81 64 62 Q47 86 30 65Z',paper,'#efa588',3)
      shape(d,'M15 80 Q29 66 42 84 Q80 68 84 93 Q103 68 130 78 C154 58 196 55 209 71 Q223 93 208 101 C184 113 192 87 177 95 Q178 130 162 123 Q151 120 150 93 Q130 110 103 102 Q91 124 79 113 C76 147 50 143 51 110 Q32 123 25 102 Q-2 120 15 80Z',paper,'#efa588',3)
      oval(d,160,12,15,13,.3,berry,pencil,2)
      oval(d,56,34,17,12,-.5,berry,pencil,2)
      wax(d)
      fixed.frosting=cutout(cake,12)
    }
    c.drawImage(fixed.frosting,-119,-44,239,158)
  }

  const legLength=a=>34+156*a.leg
  const height=a=>sprite(a).h+legLength(a)
  function line(c,d,n,color){
    c.lineWidth=n
    c.strokeStyle=color
    c.stroke(d)
  }

  function paint(c,a,o){
    const {x=0,y=0,s=1,phase=0,run=0,lift=0,lean=0,crouch=0,hand=null,cream=false,flipped=false}=o
    if(!(s>0))return
    const {sticker,raw,source,w,h,pins}=sprite(a)
    const blue=(a.base||a.type)==='rabbit' || (a.type==='custom' && a.ink?.[0]?.[0]===3)
    const motion=clamp(run,0,1), squat=clamp(crouch,0,1)
    const swing=Math.sin(phase), bent=Math.abs(swing)
    const legs=legLength(a)
    const ground=y-lift
    const {roll=0,split=0,stumble=0,kind,heels,tuck=0}=o
    const heel=heels?70*heels-23:0
    const tumble=Math.sin(.5*roll)
    const flatten=kind==='wide'?.11*(squat+motion*(1-bent)):0
    const curl=kind==='noodle'?.17*motion*Math.cos(phase):0
    const rise=legs*(1-.75*split-.45*stumble-.78*tumble)*(1-.72*tuck)+heel+motion*(bent*14-5) -
      squat*Math.min(69,legs*.68)*(1-split)-h*flatten*.46
    const leanAngle=clamp(lean,-1.3,1.3)+motion*swing*.041
    const tilt=leanAngle+roll
    const shift=Math.sin(leanAngle)*h*.31
    const span=clamp(w*.17,17,55)
    function pin(side,index) {
      const mirror=flipped?-1:1
      const p=pins[(mirror*side<0 ? 0 : 3)+index]
      const px=p.x*mirror*(1+flatten)+p.y*curl, py=p.y*(1-flatten)
      return {x:shift+px*Math.cos(tilt)-py*Math.sin(tilt),
        y:-rise-h*.47+px*Math.sin(tilt)+py*Math.cos(tilt)}
    }
    c.save()
    c.translate(x,ground)
    c.scale(s,s)
    c.lineJoin='round'; c.lineCap='round'
    function torso(){
      c.translate(shift,-rise-h*.47)
      c.rotate(tilt)
      if(curl||flatten)c.transform(1+flatten,0,curl,1-flatten,0,0)
      c.scale(flipped?-1:1,1)
    }
    // Keep the paper border under the moving joints and the ink above them.
    c.save()
    torso()
    c.drawImage(sticker,-w/2-12,-h*.53-12,w+24,h+24)
    c.restore()
    // Ankles follow a stride with a low stance interval and a lifted recovery interval.
    const feet=[]
    for(const side of [-1,1]){
      const z=side*swing
      const recovery=motion*Math.max(0,side*Math.cos(phase))
      // Pivot the hips into each stride so the long legs uncross cleanly.
      const turn=clamp(-swing*3,0,1)*motion
      const hip=pins && !roll ? pin(side,0) : {x:span*side*(1-2*turn)+shift*.28,y:-rise-Math.min(h*.25,35)}
      if(pins && turn>0 && !roll){
        const far=pin(-side,0)
        hip.x+=(far.x-hip.x)*turn
        hip.y+=(far.y-hip.y)*turn
      }
      const stride = z < 0 ? 103 + 112*a.leg : 84 + 70*a.leg
      const fx=(side*(span*(1-motion*.85)+squat*10)+motion*z*stride)*(1-split)*(1-.8*tumble)+
        side*(legs+66)*split-side*48*stumble
      const angle=(motion*(.08-z*.54)-squat*side*.12)*(1-split)+side*(stumble*.46-split*.54)
      const toe=Math.sin(angle)*(angle<0 ? -26 : heels?70:44)
      const fy=-recovery*(24+22*a.leg)*(1-split)-toe+1-(side>0?stumble*62:0)
      const {x:hx,y:hy}=hip
      const ax=fx, ay=fy-19-heel
      const bend=(.3+.7*a.leg)*(17+recovery*55+squat*40)*(1-split)
      const kneeX=(hx+ax)*.5+bend, kneeY=(hy+ay)*.53+Math.abs(fx-hx)*.09-53*tuck
      const joint=new Path2D()
      joint.moveTo(hx,hy)
      if(curl)joint.bezierCurveTo(hx+190*curl,hy,kneeX-240*curl,kneeY,ax,ay)
      else {
        joint.lineTo(kneeX,kneeY)
        joint.lineTo(ax,ay)
      }
      feet.push({joint,fx,fy,angle})
    }
    for(const foot of feet)line(c,foot.joint,24,paper)
    for(const {joint,fx,fy,angle} of feet){
      line(c,joint,10,pencil)
      c.save()
      c.translate(fx,fy-23-heel)
      c.rotate(angle)
      if(heels)c.drawImage(pump(blue),-52.5,-32.5*heels,153,121*heels)
      else {
        const size=blue?1:.9
        c.scale(size,size)
        c.drawImage(boot(blue),-44,23-57.5,108,71)
      }
      c.restore()
    }
    const reach=hand ? (hand.x-x)/s : null
    const side=hand? (reach<0?-1:1) : flipped?-1:1
    const gripY=hand?(hand.y-ground)/s:null
    const tuckedArms=!!a.finish && !a.base && !hand
    function arm(back,gloveOnly=false){
      const linePath=new Path2D()
      const anchor=pins ? pin(side,back?1:2) : {
        x:shift+side*w*(back ? .29 : .1),
        y:-rise-h*(back ? .31 : .24)
      }
      const {x:anchorX,y:anchorY}=anchor
      const flail=split+stumble+tumble+.52*tuck
      const gx=hand?reach+side*(back?18:0):shift+(back?-1:1)*side*(w*.41+47*swing*motion+85*flail)
      const gy=hand?gripY-(back?10:0):anchorY+42-18*bent*motion-133*flail
      linePath.moveTo(anchorX,anchorY)
      linePath.quadraticCurveTo((anchorX+gx)/2+side*(back?10:-4),(anchorY+gy)/2+(back?-11:21),gx,gy)
      if(!gloveOnly) {
        if(back)line(c,linePath,21,paper)
        if(!back && !hand)line(c,linePath,16,paper)
        line(c,linePath,9,pencil)
      }
      oval(c,gx,gy,hand?19:14,hand?18:14,-.3,blue?'#9aaaff':a.type==='custom'?palette[a.ink?.[0]?.[0]]||'#ffcd1c':'#ffcd1c',pencil,4)
    }
    arm(true)
    // A swinging hand can cross a generated face. Tuck the arm behind the
    // cutout while running free. The tray grip stays at the outside shoulder.
    if(tuckedArms)arm(false)
    c.save()
    torso()
    c.drawImage(raw,...source,-w/2,-h*.53,w,h)
    if(cream){c.save(); c.translate(0,-h*.46); drawCream(c); c.restore()}
    if(motion>.45 && !cream && a.type==='bean'){
      shape(c,'M-46 -73 Q-76 -87 -80 -79 Q-85 -63 -46 -73Z M-34 -95 Q-50 -118 -60 -111 Q-68 -99 -34 -95Z',paper,pencil,3)
    }
    c.restore()
    arm(false,tuckedArms)
    c.restore()
  }
  function makeCrayon(el,i) {
    const c=el.getContext('2d',{willReadFrequently:true})
    c.scale(1.8,1.8)
    c.translate(4,3)
    c.lineJoin='round'
    const key=i===-1?'#f68b92':palette[i]
    if(i===-1){
      c.translate(12,41)
      c.transform(1,0,-.17,1,0,0)
      shape(c,'M4 42 V10 Q4 2 14 2 H58 Q65 2 65 11 V41 Q65 49 60 49 H12 Q4 49 4 42Z','#c65a62')
      shape(c,'M3 36 V9 Q3 0 14 0 H56 Q65 0 65 9 V35 Q65 43 56 43 H14 Q3 43 3 36Z',key)
      shape(c,'M9 29 V11 Q9 5 16 5 H44',null,'#fca9ac',3)
      shape(c,'M35 8 L55 32 M57 22 L45 7 M54 14 L52 7 M54 7 L60 15 M42 26 L56 34',null,'#86687266',1.8)
    }else{
      const edge='#573a4135'
      shape(c,'M10 83 V30 L20 6 C23 -1 31 -1 34 6 L45 30 V83 Q27 92 10 83Z',key,edge,1)
      shape(c,'M7 35 Q27 24 47 35 V91 Q28 101 7 91Z',key,edge,1)
      shape(c,'M8 34 Q24 28 46 33 M8 70 Q27 63 47 70 M8 82 Q27 75 47 82',null,'#fff3ce',6)
      shape(c,'M27 86 V78',null,pencil,3)
      const shadow=c.createLinearGradient(8,0,47,0)
      for (const [pos,col] of [[0,'#43271463'],[.25,'#fff4df22'],[.4,'#ffffff42'],[.7,'#fff8da11'],[1,'#491e1d8c']])shadow.addColorStop(pos,col)
      c.globalCompositeOperation='source-atop'
      c.fillStyle=shadow
      c.fillRect(0,0,50,100)
      c.globalCompositeOperation='source-over'
      shape(c,'M24 7 L19 24',null,'#fff8e195',3.8)
    }
    wax(c)
  }

  function stationery(el,red) {
    const c=el.getContext('2d',{willReadFrequently:true})
    const {width:w,height:h}=el
    c.lineJoin='round'
    let state=372
    function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296}
    function edge(x,y,x2,y2){
      const dist=Math.hypot(x2-x,y2),n=Math.ceil(dist/7)
      for(let i=1;i<=n;i++) {
        c.lineTo(x+(x2-x)*i/n+rand()*9,y+(y2-y)*i/n+rand()*9)
      }
    }
    c.beginPath()
    c.moveTo(31,0)
    edge(31,0,w-30,0)
    edge(w-30,0,w-10,24)
    edge(w-10,24,w-10,h-33)
    edge(w-10,h-33,w-29,h-10)
    edge(w-29,h-10,26,h-10)
    edge(26,h-10,0,h-29)
    edge(0,h-29,0,22)
    c.closePath()
    c.fillStyle='#fff0e1'
    c.fill()
    if(red){
      c.beginPath()
      c.roundRect(23,22,w-46,h-44,39)
      c.fillStyle='#ed2337'
      c.fill()
    }else{
      c.strokeStyle='#586dce'
      c.lineWidth=5
      c.beginPath()
      c.moveTo(63,23)
      c.lineTo(w-62,28); c.lineTo(w-26,65)
      c.lineTo(w-23,h-61); c.lineTo(w-65,h-27)
      c.lineTo(58,h-22); c.lineTo(27,h-58)
      c.lineTo(23,65); c.closePath()
      c.stroke()
    }
    wax(c)
  }

  const flagMark='<svg viewBox="0 0 80 90" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 85L19 7 M19 12Q29 6 46 10T74 9L68 52Q55 56 43 52T13 55"/><path stroke="none" fill="currentColor" d="M18 12L32 9L30 23L16 26 M15 40L28 38L26 52L13 54 M30 23L44 25L42 39L28 38 M46 9L60 11L58 27L44 25 M42 39L56 41L54 53L40 52 M58 27L72 23L70 39L56 41"/></svg>'
  const glyph=path=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="'+path+'"/></svg>'

  function mount(el,{team,index=0,zh=false,onSave,onCancel,reduced=false,fresh=false}) {
    const t=(en,cn)=>zh?cn:en
    const teamCopy=defaults(zh).map((a,i)=>safe(team[i]) || a)
    const initial=teamCopy.map(a=>JSON.stringify(a))
    const history=[[],[]], future=[[],[]], tools=[0,0], valid=[true,true]
    let slot=index===1?1:0, editing=null
    let color=0, stroke=null, pointer=null, raf=0, statusTimer=0, live=true
    const editor=document.createElement('section')
    editor.className='wc-desk'+(zh?' wc-desk-zh':'')+(reduced?' wc-desk-static':'')
    const crayons=t(['Navy','Yellow','Red','Blue','Mint','Pink','Eraser'],['深蓝','黄色','红色','蓝色','薄荷绿','粉色','橡皮'])
    const undo=t('Undo','撤销'), redo=t('Redo','重做'), back=t('Close','关闭')
    const newDrawing=t('Start a new drawing','新建画稿')
    const historyIcon=glyph('M9 4 L3 10 L9 16 M3 10H14C23 10 23 21 14 21H12')
    const artwork=t('Athlete drawing pad','运动员画板'), label=t('Athlete name','选手名字')
    editor.innerHTML=`
      <div class="wd-page">
        <div class="wd-heading">${flagMark}
          <div><div class="wd-badge">WOBBLE CLUB</div>
          <h1>${t('Draw your athlete','画出你的运动员')}</h1></div>
        </div>
        <div class="wd-controls">
          <div class="wd-players" role="group" aria-label="${t('Edit athlete','编辑选手')}">
            ${[0,1].map(i=>'<button type="button" data-slot="'+i+'"><canvas width="160" height="160"></canvas>P'+(i+1)+'</button>').join('')}
          </div>
          <button class="wd-close" type="button" aria-label="${back}" title="${back}">${glyph('M5 5 L19 19 M5 19 L19 5')}</button>
        </div>
        <div class="wd-sheet">
          <div class="wd-assist">
            <div class="wd-help" aria-live="polite"></div>
            <button type="button" class="wd-original" data-action="original" hidden>${t('Original','还原')}</button>
            <button type="button" class="wd-complete" data-action="complete" disabled>
              <svg viewBox="0 0 36 36" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
                <path d="M3 29L20 12L24 16L7 33Z" fill="#fff6e0"/><path d="M4 29L15 18L19 22L7 33Z"/>
                <path d="M9 2L11 8L16 9L11 11L9 17L7 11L2 9L7 7Z M28 3L29 7L33 9L29 10L28 14L26 10L23 9L26 7Z M27 20L29 25L34 27L29 28L27 34L25 28L20 27L25 25Z"/>
              </svg><span></span>
            </button>
          </div>
          <div class="wd-stage">
            <div class="wd-presets">
              <button type="button" data-action="clear" class="wd-new" title="${newDrawing}" aria-label="${newDrawing}">${glyph('M12 3V21 M3 12H21')}<span>${t('New','新建')}</span></button>
              <button type="button" data-preset="0" title="${t('Use Bean','选择小豆')}" aria-label="${t('Use Bean','选择小豆')}"><canvas width="150" height="150"></canvas></button>
              <button type="button" data-preset="1" title="${t('Use Bun','选择阿蓝')}" aria-label="${t('Use Bun','选择阿蓝')}"><canvas width="150" height="150"></canvas></button>
            </div>
            <div class="wd-ink-box">
              <canvas class="wd-ink" aria-label="${artwork}" width="960" height="640"></canvas>
              <div class="wd-ghost" hidden aria-hidden="true">
                <svg viewBox="0 0 220 88" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 63 C45 0 86 12 62 56 S65 83 97 39 S135 60 132 69 S174 24 209 34" stroke-dasharray="8 10"/>
                  <path d="M193 16 L211 34 L189 46"/>
                </svg>
                ${t('Draw here','在这里画')}
              </div>
            </div>
            <svg class="wd-arrow" viewBox="0 0 170 84" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="6" aria-hidden="true">
              <path d="M9 70 Q72 4 153 37" stroke-dasharray="14 14"/>
              <path d="M138 14 L159 39 L129 46" stroke-linejoin="round" />
            </svg>
          </div>
          <div class="wd-tools" role="group" aria-label="${t('Drawing tools','绘画工具')}">
            <button type="button" class="wd-undo" aria-label="${undo}" title="${undo}">${historyIcon}</button>
            <button type="button" class="wd-redo" aria-label="${redo}" title="${redo}">${historyIcon}</button>
            ${crayons.map((name,i)=>'<button type="button" data-tool="'+(i===6?-1:i)+'" title="'+name+'" aria-label="'+name+'"><canvas width="'+(i===6?146:112)+'" height="184"></canvas></button>').join('')}
          </div>
        </div>
        <div class="wd-tryout">
          <div class="wd-ticket">
            <canvas class="wd-paper" width="680" height="740"></canvas>
            <button type="button" class="wd-test"></button>
            <div class="wd-loop"><canvas class="wd-running" width="600" height="420"></canvas></div>
            <label class="wd-name">
              ${glyph('M4 16L15 5L19 9L8 20L3 21L4 16Z M15 5L17 3 Q18 2 19 3 L21 5 Q22 6 21 7 L19 9')}
              <input aria-label="${label}" type="text" autocomplete="off" spellcheck="false" placeholder="${t('Name me','取个名字')}" maxlength="14">
            </label>
            <label for="wd-legs">${t('Leg length','腿长')}</label>
            <input type="range" id="wd-legs" min="0" max="100" step="1" aria-label="${t('Leg length','腿长')}">
          </div>
          <button type="button" class="wd-ready"><canvas class="wd-paper" width="680" height="200"></canvas><span>${t('Ready','就绪')}</span>${glyph('M2 12H21 M13 4L21 12L13 20')}</button>
        </div>
      </div>
      <dialog class="wd-leave" aria-labelledby="wd-question" aria-describedby="wd-unsaved">
        <h2 id="wd-question">${t('Discard changes?', '要放弃修改吗？')}</h2>
        <p id="wd-unsaved">${t('Your changes won’t be saved.', '这次的改动还没保存。')}</p>
        <button type="button" autofocus data-action="keep">${t('Keep drawing', '继续画')}</button>
        <button type="button" data-action="discard">${t('Discard changes', '放弃修改')}</button>
      </dialog>`
    el.replaceChildren(editor)
    const $=q=>editor.querySelector(q)
    const $$=q=>editor.querySelectorAll(q)
    const pad=$('.wd-ink'),pen=pad.getContext('2d')
    const track=$('.wd-running').getContext('2d')
    const name=$('.wd-name input'),length=$('#wd-legs')
    const hint=$('.wd-help'), save=$('.wd-ready'),leave=$('.wd-leave')
    const undoButton=$('.wd-undo'),redoButton=$('.wd-redo'),newButton=$('.wd-new')
    const ghost=$('.wd-ghost')
    const complete=$('.wd-complete'),original=$('.wd-original')
    const slotButtons=$$('[data-slot]')
    stationery($('.wd-ticket .wd-paper'),false)
    stationery($('.wd-ready .wd-paper'),true)

    function status(text='') {
      clearTimeout(statusTimer)
      hint.classList.toggle('wd-notice',!!text)
      const note=teamCopy[slot].finish && sprite(teamCopy[slot]).note
      hint.textContent=text || (note ? t(...note) :
        !valid[slot] ? t('Draw a loop to fill it.', '画个圈就能填色。') :
        !teamCopy[slot].ink?.length ? t('Edit here or tap + New', '添几笔，或点「新建」') :
        t('We add the legs!', '腿交给我们！'))
      if(text)statusTimer=setTimeout(()=>status(),3600)
    }

    // Ink arrays are immutable. A shallow copy also keeps old canvas caches
    // collectible while there is a long edit history.
    const snapshot=()=>({athlete:{...teamCopy[slot]},color})
    function updateHistory(){
      undoButton.disabled=!history[slot].length
      redoButton.disabled=!future[slot].length
    }
    function remember(field=null) {
      const stack=history[slot]
      if(!field || editing!==field){
        if(stack.length>=maxStrokes+8)stack.shift()
        stack.push(snapshot())
      }
      editing=field
      future[slot].length=0
      updateHistory()
    }
    function endField(){
      if(!editing)return
      const stack=history[slot]
      if(stack.at(-1)?.athlete[editing]===teamCopy[slot][editing])stack.pop()
      editing=null
      updateHistory()
    }
    function apply(a,tool=color) {
      remember()
      teamCopy[slot]=a
      activeTool(tool)
      render()
    }
    function stepHistory(backwards) {
      const from=(backwards?history:future)[slot],to=(backwards?future:history)[slot]
      if(stroke||!from.length)return
      editing=null
      to.push(snapshot())
      const previous=from.pop()
      teamCopy[slot]=previous.athlete
      activeTool(previous.color)
      render()
    }

    function activeTool(key) {
      tools[slot]=color=key
      for(const btn of $$('[data-tool]'))btn.setAttribute('aria-pressed',Number(btn.dataset.tool)===color)
      pad.classList.toggle('wd-erasing',key===-1)
    }

    function display(el,a) {
      const c=el.getContext('2d')
      c.clearRect(0,0,el.width,el.height)
      if(a) body(c,a,0,0,el.width,el.height)
    }

    const trial=$('.wd-test')
    let kind,trialStart=-5000,trialTimer
    function updateTrial(){
      clearTimeout(trialTimer)
      trialStart=-5000
      trial.classList.remove('showHint')
      trial.disabled=!valid[slot]
      const a=teamCopy[slot]
      const trait=valid[slot]&&Playbook.trait(a,zh)
      kind=trait?Meet.profile(a).kind:null
      trial.textContent=trait?trait.title+'  ▸':t('Test run','试跑')
      trial.title=trait?trait.hint:''
      trial.setAttribute('aria-label',t('Test run','试跑')+(trait?' · '+trait.title:''))
    }
    trial.onclick=()=>{
      if(!kind)return
      if(trial.classList.contains('showHint'))return updateTrial()
      trialStart=performance.now()
      trial.textContent=trial.title
      trial.classList.add('showHint')
      trialTimer=setTimeout(updateTrial,3000)
    }
    function render() {
      const a=teamCopy[slot]
      const copy=sprite(a)
      pen.setTransform(1,0,0,1,0,0)
      pen.clearRect(0,0,pad.width,pad.height)
      valid[slot]=!copy.empty
      updateTrial()
      ghost.hidden=!copy.empty
      pad.classList.toggle('wd-sketch',a.type==='custom')
      if(!copy.empty)pen.drawImage(copy.raw,0,0)
      length.value=Math.round(a.leg*100)
      name.value=a.name
      updateHistory()
      newButton.disabled=copy.empty && !a.ink?.length
      $('[data-tool="-1"]').disabled=!!copy.empty
      if(copy.empty && color===-1)activeTool(slot===0?1:3)
      complete.disabled=copy.empty || !a.ink?.some(line=>line[0]>=0)
      complete.querySelector('span').textContent=a.finish?.v===2?t('Remix','换个造型'):t('Finish doodle','一键完善')
      complete.title=complete.disabled?t('Make a mark first','先画一笔'):t('Keep my lines and add details','保留笔画，补出造型')
      original.hidden=!a.finish
      for(const btn of slotButtons) {
        const i=Number(btn.dataset.slot)
        btn.setAttribute('aria-pressed',slot===i)
        display(btn.querySelector('canvas'),valid[i]?teamCopy[i]:null)
      }
      $('.wd-arrow').toggleAttribute('hidden',!valid[slot] || a.type==='custom')
      status()
      frame(performance.now())
    }

    function frame(ms){
      const a=teamCopy[slot], angle=reduced?1.45:ms*(.013-.003*a.leg)
      const c=track
      c.clearRect(0,0,600,420)
      c.save()
      c.lineCap='round'
      c.lineJoin='round'
      const speed=reduced?0:ms*.35
      for(let j=0;j<13;j++){
        c.strokeStyle=j===0?'#ff956d':'#f67851'
        c.lineWidth=4+(j%2)
        c.beginPath()
        for(let k=0;k<46;k++){
          c.lineTo(65+k*10+24*Math.cos(j*13+k*.02),362+j*4+Math.sin(k*2.31+j)*2)
        }
        c.stroke()
      }
      c.fillStyle=paper
      c.fillRect(68,384,471,6)
      for(let i=0;i<2;i++){
        const x=512-((speed+i*212)%424)
        c.fillRect(x,366,6,15)
        c.fillRect(x,393,6,14)
      }
      if(!valid[slot]){
        // Leave space for a body above the waiting pair of sneakers.
        const shoe=boot(slot===1)
        c.setLineDash([14,15])
        oval(c,300,165,127,123,0,null,'#8393ca',6)
        c.fillStyle='#6576b6'
        c.font='116px Varsity, sans-serif'
        c.textAlign='center';c.fillText('?',300,208)
        c.drawImage(shoe,180,309,108,71)
        c.drawImage(shoe,303,309,108,71)
        c.restore()
        return
      }
      for (let i=0;i<3;i++) {
        const x=110+Math.sin(i+angle)*20
        c.beginPath()
        c.moveTo(x,250+i*19)
        c.lineTo(x+(i===1?54:30),250+i*19)
        c.strokeStyle=pencil;c.lineWidth=5;c.stroke()
      }
      oval(c,314,374,138,9,0,'#60251150')
      const f=reduced?0:clamp((ms-trialStart)/790,0,1),bend=Math.sin(Math.PI*f)
      paint(c,a,{x:308,y:375,s:Math.min(1.11,340/height(a)),phase:angle,run:.94,kind,
        lean:.08+(kind==='top'?.75*bend:kind==='noodle'?.24*Math.sin(angle):0),
        roll:kind==='round'&&f<1?2*Math.PI*f:0,split:kind==='legs'?bend:0,
        stumble:kind==='top'?bend:0,crouch:kind==='wide'?bend:0,
        lift:kind==='plain'?32*bend:0})
      c.restore()
    }

    function tick(ms){
      if(!live)return
      if(!document.hidden && valid[slot] && !leave.open) frame(ms)
      raf=requestAnimationFrame(tick)
    }
    function switchSlot(i) {
      if(stroke)return
      endField()
      slot=i
      activeTool(tools[i])
      render()
    }
    complete.onclick=()=>{
      if(stroke || complete.disabled)return
      const a=teamCopy[slot]
      const at=a.finish?.at ?? a.ink.length
      const style=a.finish?.v===2 ? (a.finish.style+1)%WobbleFinish.count : 0
      apply({...a,finish:{at,style,v:2}})
      if(color===-1)activeTool(0)
    }
    original.onclick=()=>{
      if(stroke)return
      const {finish,...a}=teamCopy[slot]
      if(finish)apply(a)
    }
    function clearPad(){
      if(stroke || newButton.disabled)return
      apply({type:'custom',name:'',leg:teamCopy[slot].leg,ink:[]},slot===0?1:3)
    }
    function commit() {
      if(stroke)return
      const missing=valid.indexOf(false)
      if(missing!==-1){
        switchSlot(missing)
        status(t('Draw, pick a runner or undo.','先画几笔，或点撤销。'))
        return
      }
      const saved=teamCopy.map((a,i)=>({...a,name:a.name.trim()||'P'+(i+1)}))
      onSave(saved)
    }
    for(const btn of $$('[data-preset]')){
      const a=defaults(zh)[Number(btn.dataset.preset)]
      display(btn.querySelector('canvas'),a)
      btn.onclick=()=>{
        if(!stroke && JSON.stringify(a)!==JSON.stringify(teamCopy[slot]))apply({...a},0)
      }
    }
    for(const btn of $$('[data-tool]')){
      const key=Number(btn.dataset.tool)
      makeCrayon(btn.querySelector('canvas'),key)
      btn.onclick=()=>{ if(!stroke)activeTool(key) }
    }
    for(const btn of slotButtons)btn.onclick=()=>switchSlot(Number(btn.dataset.slot))
    let startingBlank
    function requestClose(){
      if(stroke || leave.open)return
      const changed=teamCopy.some((a,i)=>{
        const current=JSON.stringify(a)
        return current!==initial[i] && !(i===index && history[i].length===1 && current===startingBlank)
      })
      if(changed)leave.showModal()
      else onCancel()
    }
    $('[data-action="keep"]').onclick=()=>leave.close()
    $('[data-action="discard"]').onclick=()=>{leave.close();onCancel()}
    undoButton.onclick=()=>stepHistory(true)
    redoButton.onclick=()=>stepHistory(false)
    $('.wd-close').onclick=requestClose
    newButton.onclick=clearPad
    length.oninput=()=>{
      remember('leg')
      teamCopy[slot].leg=Number(length.value)/100
      updateTrial()
      if(reduced)frame(0)
    }
    name.oninput=()=>{
      remember('name')
      teamCopy[slot].name=name.value
    }
    length.onchange=name.onchange=name.onblur=length.onblur=endField
    save.onclick=commit
    const keydown=e=>{
      if(e.isComposing || !live || leave.open)return
      if(e.key==='Escape'){
        if(document.activeElement===name)name.blur()
        else requestClose()
        e.preventDefault()
      }
      const key=e.key.toLowerCase()
      if(document.activeElement!==name&&(e.ctrlKey||e.metaKey)&&(key==='z'||key==='y')){
        e.preventDefault()
        stepHistory(key==='z'&&!e.shiftKey)
      }
    }
    document.addEventListener('keydown',keydown)

    function addPoint(e) {
      const bounds=pad.getBoundingClientRect()
      const x=Math.round(clamp((e.clientX-bounds.left)/bounds.width,0,1)*dim[0])
      const y=Math.round(clamp((e.clientY-bounds.top)/bounds.height,0,1)*dim[1])
      const len=stroke.length
      if(len>2 && Math.hypot(x-stroke[len-2],y-stroke[len-1])<1.8)return
      if(len>=2050)return
      stroke.push(x,y)
      pen.setTransform(2,0,0,2,0,0)
      const sample=stroke.slice(0,2)
      editorLine(pen,sample.concat(stroke.slice(Math.max(2,len-2))))
    }
    function endStroke(e) {
      if(!stroke || e.pointerId!==pointer)return
      const a=teamCopy[slot], line=stroke
      if(e.type==='pointerup')addPoint(e)
      stroke=null
      pointer=null
      if(e.type==='pointercancel'){
        render();return
      }
      const next={type:'custom',name:a.name,leg:a.leg,ink:[...(a.ink||[]),line]}
      if(a.finish)next.finish=a.finish
      const base=a.type==='custom'?a.base:a.type
      if(base)next.base=base
      if(next.ink.length>maxStrokes || JSON.stringify(next.ink).length>maxInk){
        render()
        status(t('Sketch full. Undo a stroke to keep drawing.','画板已满，撤销一笔后可继续。'))
        return
      }
      apply(next)
      if(!base && next.ink.length===1 && color!==0 && valid[slot]){
        activeTool(0)
        status(t('Add a face or tap Finish.', '画个表情，或点「一键完善」'))
      }
    }
    pad.onpointerdown=e=>{
      if(stroke || e.button!==0 || !e.isPrimary)return
      e.preventDefault()
      if(document.activeElement===name)name.blur()
      ghost.hidden=true
      pad.setPointerCapture(e.pointerId)
      pointer=e.pointerId
      stroke=[color,color===-1?23:color===0?5:9]
      addPoint(e)
    }
    pad.onpointermove=e=>{
      if(!stroke || e.pointerId!==pointer)return
      const samples=e.getCoalescedEvents?.()
      for(const sample of (samples?.length ? samples : [e]))addPoint(sample)
    }
    pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=endStroke

    if(fresh){
      clearPad()
      startingBlank=JSON.stringify(teamCopy[slot])
    }else{
      activeTool(color)
      render()
    }
    if(!reduced)raf=requestAnimationFrame(tick)
    return ()=>{
      live=false
      clearTimeout(trialTimer)
      cancelAnimationFrame(raf)
      clearTimeout(statusTimer)
      document.removeEventListener('keydown',keydown)
      editor.remove()
    }
  }

  window.Artists={defaults,body,safe,paint,height,measure,mount}
})()
