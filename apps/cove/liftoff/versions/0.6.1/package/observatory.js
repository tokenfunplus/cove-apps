// The moving ship, the rail in front of it and the sky sit behind the glass rim.
const windowShape = new Path2D("M59 340 Q92 160 390 139 Q756 90 769 300 Q780 534 769 711 Q765 915 533 922 Q302 939 177 911 Q44 880 50 712 Q42 422 59 340Z")
const sparkle = new Path2D("M0 -1 Q.08 -.08 .8 0 Q.08 .08 0 1 Q-.08 .08 -.8 0 Q-.08 -.08 0 -1")
const tau = Math.PI * 2
const rand = n => Math.abs(Math.sin(n*138.623 + 47.289) * 317.037) % 1

function glow(g,x,y,r,color) {
  const gradient = g.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,color)
  gradient.addColorStop(1,"transparent")
  g.fillStyle = gradient
  g.fillRect(x-r,y-r,r*2,r*2)
}
function star(g,x,y,r,color) {
  g.save()
  g.translate(x,y)
  g.scale(r,r)
  g.fillStyle = color
  g.fill(sparkle)
  g.restore()
}

async function texture(name) {
  const image = new Image()
  image.crossOrigin = "anonymous"
  image.src = "art/" + name + ".webp"
  await image.decode()
  return image
}

export async function observatory(canvas) {
  const [sky, ship, rail, bezel] = await Promise.all(["module","rocket","rail","port"].map(texture))
  const g = canvas.getContext("2d")
  const reduce = matchMedia("(prefers-reduced-motion: reduce)")
  const base = document.createElement("canvas")
  base.width = canvas.width
  base.height = canvas.height
  const ground = base.getContext("2d")
  let hue = 0, flying = false, start, frame, visible = true, then = 0
  function landscape() {
    // Extend the night sky and the lunar ridge into the ship's flight corridor.
    ground.save()
    // A continuous ridge and night sky remain when the ship clears the tower.
    const plate = document.createElement("canvas")
    plate.width = 814
    plate.height = 998
    const patch = plate.getContext("2d")
    const skyFill = patch.createLinearGradient(0,190,0,589)
    skyFill.addColorStop(0,"#0c1d26")
    skyFill.addColorStop(.5,"#10242d")
    skyFill.addColorStop(1,"#17303a")
    patch.fillStyle = skyFill
    patch.fillRect(266,181,333,529)
    for (let n = 1; n <= 9300; n++) {
      patch.fillStyle = n%2 ? "#19243144" : "#63889b0b"
      patch.fillRect(270+rand(n)*310,176+rand(n+2360)*424,1.8,1.5)
    }
    for (let n = 1; n <= 64; n++) {
      patch.fillStyle = n%2 ? "#fff6e7" : "#f9d4a9"
      patch.beginPath()
      patch.arc(324+rand(n)*199,217+rand(n+817)*332,.7+rand(n+450)*1.6,0,tau)
      patch.fill()
    }
    for(let i = 0;i<15;i++) {
      const xx = 324+14*i
      patch.fillStyle = "#f0ce9e"
      patch.beginPath()
      patch.ellipse(xx,416-4.04*i+.044*i*i,3.1,2,-.23,0,tau)
      patch.fill()
    }
    patch.save()
    patch.clip(new Path2D("M258 543L280 553L315 559L349 565L390 559L405 558L418 554L438 557L472 565L508 572L554 569L599 557L599 726H257Z"))
    patch.drawImage(sky,537,468,167,100,258,541,341,140)
    patch.drawImage(sky,86,478,154,80,258,612,341,94)
    patch.drawImage(sky,572,562,79,51,258,674,341,51)
    patch.restore()
    patch.globalCompositeOperation = "destination-in"
    const mask = document.createElement("canvas")
    mask.width = 814
    mask.height = 998
    const cover = mask.getContext("2d")
    cover.fillStyle = "#fff"
    cover.filter = "blur(9px)"
    cover.fill(new Path2D("M391 199H464L527 345L525 491L569 554L561 728H280L272 540L327 481L324 332Z"))
    patch.drawImage(mask,0,0)
    ground.drawImage(sky,42,110)
    ground.drawImage(plate,0,0)
    ground.restore()
  }

  function plume(t, lift) {
    const y = 684 - lift
    g.save()
    g.globalCompositeOperation = "lighter"
    glow(g,421,y+48,157,"#fc5d0aab")
    for (let i=0; i<86; i++) {
      const z = (t * 2.3 + rand(i)) % 1
      const length = Math.min(300,Math.max(42,lift+40))
      const x = 421+(rand(i+120)-.5)*(42+z*60)
      g.fillStyle = i%5===0 ? "#fe482b" : "#ffc555"
      g.globalAlpha = (1-z)*.82
      g.fillRect(x,y+z*length,3,rand(i+90)*36)
    }
    g.globalAlpha = .92
    g.fillStyle = "#fff2ba"
    g.beginPath()
    g.moveTo(399,y); g.lineTo(442,y)
    g.lineTo(421,y+90+Math.sin(t*80)*25); g.fill()
    g.restore()
  }

  function vapor(t) {
    for(let i=0;i<58;i++) {
      const age = t - rand(i)*.92
      if (age < 0 || age > 1.8) continue
      const drift = (i%2?-1:1) * (67 + rand(i+300)*180)
      const x = 421 + age*drift
      const y = 702 - age*age*82 + (rand(i+200)-.3)*56
      g.globalAlpha = .45*Math.sin(Math.PI*(age/1.8)**.5)
      glow(g,x,y,23+age*85,i%3 ? "#f9f2db" : "#dcc9a4")
    }
    g.globalAlpha = 1
  }

  function bursts(t) {
    g.save()
    g.globalCompositeOperation = "lighter"
    for(let i=0;i<8;i++){
      const age = t - i * .217
      if(age < 0 || age>1.27) continue
      const x = 149+rand(i+90)*530, y = 245+rand(i+86)*316
      g.globalAlpha = Math.max(0, 1 - age/1.27)
      const color = ["#ffb452","#72dfda","#ff7558","#f9d896"][i%4]
      glow(g,x,y,108*(1-age/1.28),color)
      for(let j=0;j<32;j++) {
        const theta = j/32*tau
        const speed = 185*(.5+rand(j+i))
        const px = x + speed*Math.cos(theta)*age, py = y + speed*Math.sin(theta)*age + 100*age**2
        star(g,px,py,(j%4===0 ? 11 : 5)*(1.3-age),color)
        g.strokeStyle = color
        g.lineWidth = 1.6
        g.beginPath();g.moveTo(px,py)
        g.lineTo(px-speed*Math.cos(theta)*.06,py-(speed*Math.sin(theta)+200*age)*.06);g.stroke()
      }
    }
    g.restore()
  }

  function draw(now) {
    if (!visible || document.hidden) return
    const t = (now-start)/1000
    if (flying && t>4.75) flying=false
    frame = !reduce.matches ? requestAnimationFrame(draw) : null
    if (!reduce.matches && now-then < (flying ? 15 : 100)) return
    then = now
    g.save()
    g.clip(windowShape)
    g.globalCompositeOperation = "source-over"
    g.lineWidth = 5
    g.strokeStyle = "#473027"
    g.stroke(windowShape)
    g.drawImage(base,0,0)
    const phase = reduce.matches ? 0 : now/690
    for(const [i,[x,y]] of [[151,390],[637,456],[331,228],[400,191],[270,471],[592,376],[170,267],[572,508]].entries()) {
      const k = (Math.sin(phase+i*13.1)+1)*.5
      glow(g,x,y,19,"rgba(255,186,120,"+k*.32+")")
      star(g,x,y,(i<3 ? 17 : 9)*k,"#fff7db")
    }
    g.save()
    g.globalCompositeOperation = "lighter"
    for(const x of [260,581]) glow(g,x,654,42,"rgba(255,178,83,"+(.28+.18*Math.sin(phase*1.4))+")")
    g.restore()
    const lift = flying && !reduce.matches ? 655 * Math.max(0,t-.48)**2 : 0
    const vibration = lift<300 && flying && !reduce.matches ? Math.sin(t*113)*2.5 : 0
    if(flying && !reduce.matches && lift < 940) plume(t,lift)
    if (lift < 620 || t>4.12 || !flying) {
      g.save()
      if (flying && t>4.12) g.globalAlpha = Math.min(1,(t-4.12)/.5)
      g.drawImage(ship,296+vibration,t>4.12 ? 237 : 237-lift)
      g.restore()
    }
    g.drawImage(rail,329,685)
    if(flying && !reduce.matches) {
      vapor(t)
      bursts(t-1.37)
    }
    if(flying && reduce.matches) {
      for(let i=0;i<28;i++) star(g,421+232*Math.cos(i/28*tau),445+216*Math.sin(i/28*tau),4+rand(i)*14,"#fff5b3")
    }
    g.restore()
  }
  function restart() {
    cancelAnimationFrame(frame)
    then = -Infinity
    draw(performance.now())
  }
  landscape()
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    restart()
  }).observe(canvas)
  document.addEventListener("visibilitychange",restart)
  reduce.addEventListener("change", restart)
  restart()
  return {
    paintCard(ctx, tone) {
      ctx.save()
      ctx.clip(windowShape)
      ctx.filter = tone ? "hue-rotate("+tone+"deg)" : "none"
      ctx.drawImage(base,0,0)
      ctx.drawImage(ship,296,237)
      ctx.drawImage(rail,329,685)
      ctx.restore()
      ctx.drawImage(bezel,0,0)
    },
    setTheme(theme) {
      hue = theme.hue
      canvas.style.filter = hue ? "hue-rotate("+hue+"deg)" : ""
      flying = false
      restart()
    },
    launch() {
      flying = true
      start = performance.now()
      restart()
      setTimeout(restart,4820)
    }
  }
}
