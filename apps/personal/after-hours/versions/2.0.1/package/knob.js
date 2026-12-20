// After Hours • spun aluminium tuning wheel. Zero points straight up.
(() => {
  'use strict'
  const { PI, min, max, sin, cos, sqrt, atan2 } = Math
  const tau = PI * 2
  const smooth = v => v*v*(3-2*v)
  const clamp = v => max(0,min(1,v))
  const surface = n => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = n
    return canvas.getContext('2d')
  }

  // Circumferential reflections on the turned face and on the steeper bevel.
  // Warm walnut and the cooler light from the window alternate in the metal.
  const face = [
    [0,159,159,154], [.045,134,134,129], [.105,92,92,89],
    [.15,120,119,116], [.25,181,180,175], [.318,210,210,209],
    [.366,253,251,243], [.397,234,232,224], [.431,198,197,194],
    [.484,155,158,159], [.55,133,137,140], [.613,96,98,102],
    [.664,133,138,145], [.725,187,194,203], [.781,218,222,225],
    [.85,255,255,249], [.887,249,244,228], [.935,208,200,185],
    [1,159,159,154]
  ]
  const chrome = [
    [0,76,72,66], [.028,39,38,36], [.047,89,87,75],
    [.091,221,200,165], [.123,164,140,113], [.154,213,196,172],
    [.19,252,240,214], [.247,168,159,147], [.279,68,65,61],
    [.318,37,35,32], [.35,93,94,93], [.393,224,225,222],
    [.418,118,120,120], [.48,207,207,204], [.524,255,255,250],
    [.548,252,248,233], [.588,131,125,112], [.632,31,29,28],
    [.668,54,58,60], [.715,160,163,165], [.739,253,251,236],
    [.813,255,255,251], [.834,153,152,143], [.863,211,217,225],
    [.901,111,113,114], [.944,235,235,226], [1,76,72,66]
  ]
  function reflect(stops) {
    const table = new Float32Array(2048*3)
    for(let j=0,k=0;j<2048;j++) {
      const t=j/2048
      while(t>stops[k+1][0])k++
      const a=stops[k], b=stops[k+1], w=smooth((t-a[0])/(b[0]-a[0]))
      for(let i=1;i<4;i++)table[j*3+i-1]=a[i]*(1-w)+b[i]*w
    }
    return table
  }
  const brushed = reflect(face),mirror = reflect(chrome)

  function turn(size) {
    const base=surface(size), grip=surface(size), shine=surface(size)
    const image=base.createImageData(size,size), spec=shine.createImageData(size,size)
    const pixel=image.data,glint=spec.data
    let seed=326
    const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
    const rings=Float32Array.from({length:632},()=>random()-.5)
    const rays=Float32Array.from({length:2048},()=>random()-.5)
    const radius=(size-4)/2
    // Keep the lighting stationary. Only the machined teeth and the inlay turn.
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const a=x+.5-size*.5,b=y+.5-size*.5,d=sqrt(a*a+b*b),r=d/radius
      if(r>1.002)continue
      const theta=atan2(b,a)/tau+1
      const j=Math.floor(theta*2048)&2047
      const ring=r*603,idx=Math.floor(ring)
      const brush=rings[idx]+(rings[idx+1]-rings[idx])*smooth(ring-idx)
      const grain=(random()+random()-1)*7
      const light=-(a*.39+b*.86)/radius
      const ripple=sin(943*r+sin(21*r)*1.5)
      const cut=brush*14+ripple*2.5+sin(1647*r)*2+grain
      const n=4*(y*size+x)
      pixel[n+3]=255*clamp(radius-d+.5)
      if(r<.783){
        const spin=theta+.0024*(1-r)+.0012*brush
        const ray=3*(Math.floor(spin*2048)&2047)
        const reflection=.53+.47*clamp(r*4.3)
        const luminance=192+light*14-5*r-6*r*r
        const hairline=rays[j]*(3+4*r)
        for(let k=0;k<3;k++)pixel[n+k]=luminance+(brushed[ray+k]-180)*reflection+cut+hairline
        continue
      }
      // Two bright break edges around the chamfer, a darker relief cut,
      // and the narrow lip at the foot of the knurled skirt.
      let shift=0,gain=1,ambient=0
      if(r<.792) {shift=.16;gain=.56;ambient=79}
      else if(r<.798){shift=.46;gain=.51;ambient=93}
      else if(r<.806){gain=.25;ambient=10}
      else if(r<.817){shift=.08;gain=.76;ambient=34}
      else if(r<.844){shift=.19+(r-.817)*1.6;gain=.88;ambient=27}
      else if(r<.851){shift=.27;gain=.66;ambient=104}
      else if(r<.857){gain=.22;ambient=18}
      else if(r<.873){shift=.145;gain=.61;ambient=75}
      else if(r<.969){shift=.129;gain=.53;ambient=43}
      else if(r<.979){shift=.143;gain=.46;ambient=48}
      else if(r<.987){shift=.38;gain=.68;ambient=42}
      else if(r<.994){shift=.134;gain=.7;ambient=11}
      else {gain=.13;ambient=21}
      const q=3*(Math.floor((theta+shift)*2048)&2047)
      for(let k=0;k<3;k++){
        pixel[n+k]=mirror[q+k]*gain+ambient+cut*.47+light*16
      }
      if(r>.855&&r<.99) {
        const f=smooth(clamp((mirror[q]-125)/130))
        glint[n]=255;glint[n+1]=252;glint[n+2]=237
        glint[n+3]=f*51+min(22,max(0,light*26))
      }
    }
    base.putImageData(image,0,0)
    shine.putImageData(spec,0,0)
    grip.translate(size/2,size/2)
    grip.scale(radius,radius)
    const count=108,step=tau/count
    const flute=new Path2D()
    flute.moveTo(-.019,.859)
    flute.quadraticCurveTo(-.027,.865,-.026,.89)
    flute.lineTo(-.028,.968)
    flute.quadraticCurveTo(-.024,.989,-.013,.993)
    flute.lineTo(.013,.993)
    flute.quadraticCurveTo(.024,.989,.028,.968)
    flute.lineTo(.026,.89)
    flute.quadraticCurveTo(.027,.865,.019,.859)
    flute.closePath()
    for(let i=0;i<count;i++){
      grip.rotate(step)
      const edges=grip.createLinearGradient(-.028,0,.028,0)
      for(const [pos,col] of [[0,'#030301dd'],[.08,'#0b0906bf'],[.22,'#37291933'],[.41,'#ffffff44'],[.54,'#fffef6cc'],[.68,'#eeefef36'],[.9,'#0c0b0882'],[1,'#080703cf']]){
        edges.addColorStop(pos,col)
      }
      grip.fillStyle=edges;grip.fill(flute)
      const relief=grip.createLinearGradient(0,.86,0,.994)
      for(const [pos,col] of [[0,'#06050386'],[.125,'#fffcde6f'],[.22,'#f1e2cb17'],[.74,'#09070828'],[.93,'#130e09ad'],[1,'#100f0ff0']])relief.addColorStop(pos,col)
      grip.fillStyle=relief;grip.fill(flute)
    }
    return [base.canvas,grip.canvas,shine.canvas]
  }

  function inlay(c) {
    const groove=c.createLinearGradient(-.054,0,.054,0)
    groove.addColorStop(0,'#fffeed')
    groove.addColorStop(.11,'#575046')
    groove.addColorStop(.19,'#27241f')
    groove.addColorStop(.84,'#514d42')
    groove.addColorStop(1,'#fff9d9')
    c.fillStyle=groove
    c.beginPath();c.roundRect(-.054,-.962,.108,.393,.026);c.fill()
    c.fillStyle='#332e26'
    c.beginPath();c.roundRect(-.045,-.959,.09,.381,.022);c.fill()
    const ivory=c.createLinearGradient(0,-.945,0,-.594)
    ivory.addColorStop(0,'#fff6c7')
    ivory.addColorStop(.2,'#fffdee')
    ivory.addColorStop(.82,'#fff3c4')
    ivory.addColorStop(1,'#debd7e')
    c.fillStyle=ivory
    c.beginPath();c.roundRect(-.032,-.945,.064,.35,.015);c.fill()
    c.fillStyle='#fffff6'
    c.beginPath();c.roundRect(-.026,-.933,.009,.331,.004);c.fill()
  }

  let metal
  window.drawKnob=function drawKnob(canvas,angleRadians=0){
    const w=canvas.width,h=canvas.height,side=min(w,h)
    if(!side)return
    if(!metal)metal=turn(960)
    const c=canvas.getContext('2d')
    c.save()
    c.setTransform(1,0,0,1,0,0)
    c.clearRect(0,0,w,h)
    c.translate(w/2,h/2)
    c.imageSmoothingEnabled=true
    c.imageSmoothingQuality='high'
    const layer=img=>c.drawImage(img,-side*.5,-side*.5,side,side)
    layer(metal[0])
    c.save();c.rotate(angleRadians);layer(metal[1]);c.restore()
    layer(metal[2])
    c.rotate(angleRadians)
    c.scale(side*.5,side*.5)
    inlay(c)
    c.restore()
  }
})()
