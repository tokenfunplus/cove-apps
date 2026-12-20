import {saturn} from './saturn.js'
import {flightZoom} from './encounter.js'
import * as T from './three.js'
import {solar} from './solar.js'
import {galaxy} from './galaxy.js'
import {pillars} from './pillars.js'
import {helix} from './helix.js'
import {crab} from './crab.js'
import {figureSpace} from './figures.js'
import {objects,bodies,isFigure,relief,hasPassage,worlds,stellar} from './catalog.js'
import {stars} from './stars.js'
import {deep} from './deep.js'
import {abyss} from './abyss.js'
import {drift} from './drift.js'
import {world} from './worlds.js'
function factory(id){
  if(id==='saturn')return saturn
  if(isFigure(id))return figureSpace
  if(id==='drift')return drift
  if(id==='galaxy')return galaxy
  if(id==='pillars')return pillars
  if(id==='helix')return helix
  if(id==='crab')return crab
  if(id==='abyss')return abyss
  if(relief(id))return deep
  if(stellar[id])return stars
  if(worlds[id])return world
  return solar
}
const clamp=T.MathUtils.clamp
const still=matchMedia('(prefers-reduced-motion: reduce)')
export const rest={yaw:0,pitch:0,zoom:1,infrared:1,days:0,time:0,x:0,y:0,z:0,passage:0}
export function view(canvas,{project,choose,manual,frame,dive,depart,card=false}={}){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
  let camera,scene,content,id,width=0,height=0,last=0,transition=0
  let approach=0,auto=0,paused=false,active=false,visible=true,changed=true,needs=0
  const goal={...rest}, pose={...rest}
  const fade=document.createElement('canvas')
  fade.className='fade'
  canvas.after(fade)
  const pointers=new Map()
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt((hasPassage(id)?1650000:id==='galaxy'||id==='abyss'||worlds[id]?2100000:3400000)/(width*height))))
    renderer.setSize(width,height,false)
    changed=true
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;changed=true}).observe(canvas)
  function jump(next,state={},animate=true){
    if(!Object.hasOwn(objects,next))return
    if(id&&width&&height&&animate&&!still.matches){
      fade.width=canvas.width;fade.height=canvas.height
      fade.getContext('2d').drawImage(canvas,0,0)
      for(const a of fade.getAnimations())a.cancel()
      const anim=fade.animate([{opacity:1},{opacity:1,offset:.16},{opacity:0}],{duration:760,easing:'ease-in-out'})
      anim.onfinish=()=>{fade.width=1;fade.height=1}
    }
    content?.dispose()
    canvas.classList.remove('overRing')
    id=next
    camera=new T.PerspectiveCamera()
    approach=Number.isFinite(state.approach)?clamp(state.approach,0,1):0
    scene=new T.Scene()
    content=factory(id)(scene,camera,id)
    resize()
    for(const k in rest)goal[k]=Number.isFinite(state[k])?state[k]:rest[k]
    constrain()
    Object.assign(pose,goal)
    if(!still.matches&&animate&&id!=='saturn')pose.zoom*=.88
    changed=true;needs=performance.now()+1800
    pointers.clear()
    canvas.dataset.object=id
  }
  function constrain(){
    const lim=relief(id)?1.1:id==='galaxy'?1.12:1.31
    goal.pitch=id==='drift'?clamp(goal.pitch,-1.658,1.483):clamp(goal.pitch,id==='galaxy'?-.4:-lim,lim)
    if(relief(id))goal.yaw=clamp(goal.yaw,-1.4,1.4)
    goal.zoom=clamp(goal.zoom,.65,id==='system'?4.5:id==='saturn'?flightZoom(4):id==='galaxy'||relief(id)?4:bodies[id]||id==='moon'?1.82:3)
    goal.days=clamp(goal.days,-1e6,1e6)
    goal.infrared=clamp(goal.infrared,0,1)
    goal.passage=hasPassage(id)?clamp(goal.passage,0,1):0
    changed=true
  }
  function adjust(diff,immediateZoom=false){
    if(id==='drift')needs=performance.now()+1600
    for(const k of Object.keys(diff))if(k in goal)goal[k]=diff[k]
    constrain()
    if(immediateZoom)pose.zoom=goal.zoom
  }
  function snapshot(){
    const state=Object.fromEntries(Object.keys(rest).map(k=>[k,+pose[k].toFixed(5)]))
    if(!state.passage)delete state.passage
    if(approach>0)state.approach=approach
    return state
  }
  const pt=new T.Vector3()
  function paint(ms){
    requestAnimationFrame(paint)
    if(!id||!width||!height||!visible||document.hidden)return
    const dt=Math.min(.1,(ms-last)/1000)
    const moving=id==='saturn'&&!card&&!paused&&!still.matches||active||auto||pointers.size
    if(dt<(moving||changed?.014:.031))return
    if(!changed&&(!moving||paused)&&ms>needs&&(paused||still.matches||id==='galaxy'||card))return
    last=ms
    if(!paused&&!card){
      if(!still.matches||active&&id!=='drift')pose.time+=dt
      if(auto&&id==='system')pose.days=goal.days=pose.days+auto*dt
    }
    frame?.(dt,goal)
    changed=false
    if(!paused||id!=='saturn')for(const k of ['yaw','pitch','zoom','infrared']){
      const diff=goal[k]-pose[k]
      if(Math.abs(diff)>.00004){
        pose[k]+=diff*(still.matches?1:1-Math.exp(-dt*(pointers.size?23:isFigure(id)?3.6:8)))
        changed=true
      }else pose[k]=goal[k]
    }
    pose.days=goal.days
    for(const k of ['x','y','z','passage'])pose[k]=goal[k]
    // Whole turns are equivalent once orbit or free look has full control.
    if(id==='saturn'&&(pose.zoom<=1||pose.zoom>=3.6&&pose.zoom<=4.65||pose.zoom===16||pose.zoom===64)&&Math.abs(pose.yaw)>Math.PI){
      const turns=Math.round(pose.yaw/(2*Math.PI))*2*Math.PI
      pose.yaw-=turns;goal.yaw-=turns
    }
    if(pose.zoom>1)canvas.classList.remove('overRing')
    content.update({...pose,approach,aspect:width/height})
    renderer.render(scene,camera)
    if(project){
      const items=[]
      function mark(key,point){
        pt.copy(point).project(camera)
        const x=(1+pt.x)*width/2,y=(1-pt.y)*height/2
        if(Math.abs(pt.z)>1)return
        const radius=id==='system'?bodies[key][3]*height/(2*Math.tan(camera.fov*Math.PI/360)*camera.position.distanceTo(point)):0
        items.push({x,y,key,radius})
      }
      if(content.sun)mark('sun',content.sun)
      for(const p of content.labels||[])mark(p.key,p.point)
      project(items,pose,ms,content.discovery,approach)
    }
  }
  requestAnimationFrame(paint)
  let firstX=0,firstY=0,tap=false
  function scale(f){
    manual?.('scale')
    const next=goal.zoom*f
    if(!isFigure(id)&&next<.645&&goal.zoom<=.65&&f<1&&!card&&performance.now()>transition+1000&&id!=='galaxy'&&id!=='drift'){
      transition=performance.now()
      if((id==='saturn'||id==='system')&&depart)depart(id==='saturn'?'system':'galaxy')
      else choose?.(id==='system'||relief(id)?'galaxy':worlds[id]||stellar[id]?'drift':'system')
      return
    }
    adjust({zoom:id==='saturn'?Math.min(flightZoom(3),next):next})
  }
  const dist=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  function overRing(e){
    if(id!=='saturn'||!dive||pose.zoom>1||!width||!height)return false
    const rect=canvas.getBoundingClientRect()
    return content.onRing((e.clientX-rect.left)*2/width-1,1-(e.clientY-rect.top)*2/height)
  }
  canvas.onpointerleave=()=>canvas.classList.remove('overRing')
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    manual?.()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    tap=pointers.size===1;firstX=e.clientX;firstY=e.clientY
  }
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev){
      if(id==='saturn'&&!card)canvas.classList.toggle('overRing',overRing(e))
      return
    }
    const before=pointers.size===2?dist():0
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(Math.hypot(firstX-e.clientX,firstY-e.clientY)>5)tap=false
    if(before>0)scale(dist()/before)
    else if(!tap){
      const speed=(relief(id)?1.36:id==='drift'?1.65:id==='saturn'?2.25:3.55)/Math.max(310,Math.min(width,height))/Math.sqrt(id==='saturn'?Math.min(4,goal.zoom):goal.zoom)
      adjust({yaw:goal.yaw+(e.clientX-prev.x)*speed*(id==='drift'?1:-1),pitch:goal.pitch+(e.clientY-prev.y)*speed*(relief(id)||id==='drift'?1:-1)})
    }
  }
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId)
    if(!tap||!choose)return
    if(overRing(e)){dive();return}
    const b=canvas.getBoundingClientRect()
    if(id==='drift'){
      for(const t of content.labels){
        pt.copy(t.point).project(camera)
        const d=Math.hypot(e.clientX-b.left-width*(1+pt.x)/2,e.clientY-b.top-height*(1-pt.y)/2)
        if(Math.abs(pt.z)<1&&d<41){choose(t.key);break}
      }
    }else if(id==='system'){
      const targets=content.labels.map(({key,point})=>{
        pt.copy(point).project(camera)
        const r=bodies[key][3]*height/(2*Math.tan(camera.fov*Math.PI/360)*camera.position.distanceTo(point))
        const distance=Math.hypot(e.clientX-b.left-width*(1+pt.x)/2,e.clientY-b.top-height*(1-pt.y)/2)
        return {key,distance,r}
      }).sort((a,b)=>a.distance-b.distance)
      const best=targets[0]
      if(best.distance<Math.max(18,best.r))choose(best.key)
    }
  }
  canvas.onpointercancel=e=>{pointers.delete(e.pointerId);tap=false}
  canvas.onwheel=e=>{if(card&&!e.ctrlKey)return;e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-115,115)*(e.ctrlKey?.016:.0027)))}
  canvas.ondblclick=()=>{if(id==='saturn'&&dive)return;manual?.('scale');adjust({zoom:goal.zoom>1.45?1:1.7})}
  canvas.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){
      e.preventDefault();manual?.()
      adjust({yaw:goal.yaw+(e.key==='ArrowRight'?.14:e.key==='ArrowLeft'?-.14:0)*(id==='drift'?-1:1),
      pitch:goal.pitch+(e.key==='ArrowUp'?.11:e.key==='ArrowDown'?-.11:0)})
    }
    if(e.key==='+'||e.key==='=')scale(1.23)
    if(e.key==='-')scale(.81)
    if(e.key==='0'){manual?.(hasPassage(id)?'reset':'scale');adjust({yaw:0,pitch:0,zoom:1,x:0,y:0,z:0,passage:0})}
  }
  T.DefaultLoadingManager.onLoad=()=>{changed=true;needs=performance.now()+300}
  return {jump,snapshot,scale,adjust,approach:value=>{approach=value;changed=true},advance:speed=>{auto=speed;changed=true},pause:v=>{paused=v;changed=true},animate:v=>{active=v;changed=true}}
}
