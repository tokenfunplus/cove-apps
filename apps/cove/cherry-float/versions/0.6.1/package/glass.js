import {attr} from './locale.js'
import {syrup,flavor} from './menu.js'

const art={}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const blend=(x,y,t)=>x+(y-x)*t
const cache=new Map()
export const loaded=Promise.all(['crystal','vanilla','straw','wafer','cherry','reflection','whip'].map(async id=>{
  const image=new Image()
  image.crossOrigin='anonymous'
  image.src='art/'+id+'.png'
  await image.decode()
  art[id]=image
}))

function texture(key,image,map) {
  if(cache.has(key))return cache.get(key)
  const canvas=document.createElement('canvas')
  canvas.width=image.width
  canvas.height=image.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0)
  const pixels=ctx.getImageData(0,0,image.width,image.height)
  const d=pixels.data
  for(let j=0;j<d.length;j+=4){
    if(!d[j+3])continue
    const x=(j/4)%image.width,y=Math.floor((j/4)/image.width)
    const result=map(d[j],d[j+1],d[j+2],x,y)
    if(result)d.set(result,j)
  }
  ctx.putImageData(pixels,0,0)
  if(cache.size>=13)cache.delete(cache.keys().next().value)
  cache.set(key,canvas)
  return canvas
}

// Map the crystal's transmitted light separately from neutral glass highlights.
function drink(m,empty=false){
  const {base,syrup:id,ml}=m
  if(!empty && id==='melon' && base==='soda' && ml===20)return art.crystal
  const dye={melon:[.15,1,.01],blue:[.015,.67,1],orange:[1,.41,.018]}[id]
  const roast={tea:[.89,.49,.12],coffee:[.34,.133,.06],milk:[1,.94,.82]}[base]
  return texture(empty?'empty':id+base+ml,art.crystal,(r,g,b,x,y)=>{
    const white=Math.min(r,b,g)
    const green=g-white
    if(green<3 || g<b || (g<r && (y>20||r-g>28)))return
    const wave=4*Math.sin(x*.03)+2*Math.sin(.047*x+.08*y)
    const depth=1-smooth((y+wave-(390-ml*3.8))/62)
    const strength=(ml-20)/10
    const edge=smooth((Math.min(x,297-x)-(.056*y+.00038*y*y))/34)
    const highlight=smooth((white-130)/125)
    const body=edge*smooth((y-8)/19)*smooth((431-y)/44)
    if(empty){
      const light=63+g*.53
      return [light+20,light+11,light,255*(.27+.54*highlight+.45*(1-body))]
    }
    const milk=base==='milk'
    const tint=base==='soda'?(ml===20?.035:ml===10?.31:.05):.97
    const t=tint*depth*body*(1-highlight*.72)
    return dye.map((channel,k)=>{
      const color=white+green*channel
      let under
      if(roast){
        const diffused=milk?198+g*.19:62+g*.69
        under=(roast[k]*.88+.12*channel)*diffused+highlight*white*(milk?.19:.67)
      } else {
        under=ml===30?color*.76:color*.83+96
      }
      const pool=color*(1-.1*strength*(1-depth)*body)+Math.max(0,-strength)*20*body
      return blend(pool,under,t)
    })
  })
}

function iceCream(id){
  if(id==='vanilla')return art.vanilla
  const tones={matcha:[.65,.78,.27],strawberry:[1,.49,.58],chocolate:[.5,.232,.117]}[id]
  return texture(id,art.vanilla,(r,g,b)=>{
    const shine=smooth((b-163)/90)*.48
    return tones.map(v=>blend((g*.44+b*.56+10)*v,255,shine))
  })
}

function landing(t) {
  if(t>=1)return 0
  if(t<.72)return -117*(1-(t/.72)**2)
  return -8*Math.sin((t-.72)*Math.PI/.28)
}

function layer(c,img,x,y,t=1,angle=0,scale=1){
  if(t<=0)return
  c.save()
  c.globalAlpha=smooth(t*2)
  c.translate(x+img.width*scale/2,y+img.height*scale/2+landing(t))
  c.rotate(angle)
  c.scale(scale,scale)
  c.drawImage(img,-img.width/2,-img.height/2)
  c.restore()
}

function stream(c,level,color,progress){
  if(progress>=1)return
  c.save()
  c.globalAlpha=Math.sin(Math.PI*progress)*.8
  const x=485+18*Math.sin(progress*5)
  const g=c.createLinearGradient(x-8,0,x+9,0)
  g.addColorStop(0,color);g.addColorStop(.34,'#fff9db');g.addColorStop(1,color)
  c.strokeStyle=g
  c.lineWidth=15
  c.beginPath();c.moveTo(590,-5);c.bezierCurveTo(x,68,x,201,x,level);c.stroke()
  c.fillStyle='#fff9d9'
  for(let j=0;j<14;j++){
    const a=(progress*6+j*.078)%1
    c.beginPath();c.arc(x+Math.cos(j*23)*a*38,level-33*Math.sin(a*Math.PI),1+2*a,0,Math.PI*2);c.fill()
  }
  c.restore()
}

function fillGlass(c,m,progress,previous) {
  if(progress>=1){
    c.drawImage(drink(m),323,260)
    return
  }
  c.drawImage(previous?drink(previous):drink(m,true),323,260)
  const y=685-426*Math.pow(progress,.72)
  const radius=146-104*((y-255)/437)**1.85
  c.save()
  c.beginPath()
  c.moveTo(304,y)
  for(let x=304;x<640;x+=5)c.lineTo(x,y+4*Math.sin(x/28+progress*19))
  c.lineTo(640,850);c.lineTo(304,850);c.closePath()
  c.clip()
  c.drawImage(drink(m),323,260)
  c.restore()
  c.fillStyle='#fffed296'
  c.beginPath();c.ellipse(472,y,radius-7,7,0,0,Math.PI*2);c.fill()
  if(!previous)stream(c,y,progress<.24?syrup[m.syrup].color:({soda:'#b5ebff',tea:'#dea437',milk:'#fff6da',coffee:'#713e24'})[m.base],progress)
}

function render(canvas,m,kind='',time=2500,previous=null){
  const c=canvas.getContext('2d')
  const scale=canvas.width/350
  c.setTransform(scale,0,0,scale,-300*scale,0)
  c.clearRect(300,0,350,850)
  const serve=kind==='serve'
  const change=kind==='base'||kind==='syrup'||kind==='menu'
  const progress=serve?smooth(time/940):change?smooth(time/440):1
  const drop=(id,delay)=>serve?clamp((time-delay)/360):
    kind===id || kind==='menu'?clamp(time/330):1
  const ball=drop('scoop',730)
  const fruit=drop('cherry',1070)
  layer(c,art.straw,559,51,serve?drop('',635):1)
  if(m.toppings.includes('wafer')) layer(c,art.wafer,464,132,drop('wafer',900),-.19,1.01)

  layer(c,iceCream(m.scoop),338,154,ball)
  if(m.toppings.includes('cream')){
    const left=m.toppings.includes('cherry')
    layer(c,art.whip,left?431:342,left?173:157,drop('cream',960),left?.05:-.09,left?.93:1.07)
  }
  if(m.toppings.includes('cherry'))layer(c,art.cherry,339,119,fruit)
  fillGlass(c,m,progress,serve?null:previous)
  if(m.toppings.includes('cherry')&&fruit>.74)layer(c,art.reflection,343,268)
  if(serve&&time>1310){
    c.save()
    c.globalAlpha=Math.sin(Math.PI*clamp((time-1310)/560))
    c.fillStyle='#fffed8'
    for(const [x,y,r] of [[337,193,16],[609,247,20],[590,382,10],[370,472,12],[519,685,10]]){
      c.beginPath()
      c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.66,y)
      c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.66,y)
      c.quadraticCurveTo(x,y,x,y-r);c.fill()
    }
    c.restore()
  }
}

export function miniature(m,stage=3) {
  const canvas=document.createElement('canvas')
  canvas.width=140;canvas.height=340
  canvas.className='mini'
  canvas.setAttribute('aria-hidden','true')
  loaded.then(()=>render(canvas,m,stage<3?'serve':'',[260,635,1970,2500][stage])).catch(()=>canvas.hidden=true)
  return canvas
}

export function counter(canvas){
  let last,frame
  return async function make(m,kind='',done) {
    await loaded
    cancelAnimationFrame(frame)
    const previous=last
    last=m
    attr(canvas,'aria-label',flavor(m))
    canvas.parentElement.classList.toggle('sparkling',m.base==='soda')
    const start=performance.now()
    const duration=kind==='serve'?1870:kind?450:0
    function tick(now){
      const elapsed=motion.matches?duration:Math.min(duration,Math.max(0,now-start))
      render(canvas,m,kind,elapsed,previous)
      if(elapsed<duration)frame=requestAnimationFrame(tick)
      else done?.()
    }
    tick(start)
  }
}

// Cove advertises a shared URL budget in addition to its per-image byte limit.
export async function thumbnails(entries,limits){
  if(!limits || limits.maxSide<136 || limits.maxBytes<4096)return
  await loaded
  let remaining=limits.totalURLBytes
  const canvas=document.createElement('canvas')
  canvas.width=56
  canvas.height=136
  for(const {mix,item} of entries){
    if(remaining<1024)break
    render(canvas,mix)
    const url=canvas.toDataURL('image/webp',.8)
    if(url.length>remaining || url.length*.75>limits.maxBytes)continue
    item.thumbnail=url
    remaining-=url.length
  }
}

// Full-resolution glass for the customer counter and the blossom window.
export function setGlass(m){
  const canvas=document.createElement('canvas')
  canvas.width=350
  canvas.height=850
  canvas.className='full-glass'
  canvas.setAttribute('aria-hidden','true')
  loaded.then(()=>render(canvas,m)).catch(()=>canvas.hidden=true)
  return canvas
}
