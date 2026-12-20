// Angles are in camera space. Choose close but distinct target directions, giving
// priority to figures the explorer has not logged in any earlier round.
const turn=angle=>Math.atan2(Math.sin(angle),Math.cos(angle))
export function trail(pose,signs,seen,taken=[]){
  const origin=pose.pitch+5*Math.PI/180
  const pool=signs.filter(s=>!taken.includes(s.key)).map(s=>{
    const lat=s.pitch+5*Math.PI/180,delta=turn(s.yaw-pose.yaw)
    const angle=Math.acos(Math.min(1,Math.sin(origin)*Math.sin(lat)+Math.cos(origin)*Math.cos(lat)*Math.cos(delta)))
    const score=Number(seen.has(s.key))*1.68+Math.abs(angle-.64)+Math.abs(delta)*.18+Math.random()*.83
    return {s,angle,score}
  }).filter(p=>p.angle>.3)
  return pool.sort((a,b)=>a.score-b.score)[0]?.s
}
export function course(pose,target){
  const yaw=turn(target.yaw-pose.yaw),pitch=target.pitch-pose.pitch
  const lat=target.pitch+5*Math.PI/180,here=pose.pitch+5*Math.PI/180
  const diff=Math.cos(here)*Math.cos(lat)*Math.cos(yaw)+Math.sin(here)*Math.sin(lat)
  const angle=Math.acos(Math.max(-1,Math.min(1,diff)))
  return {
    distance:Math.round(angle*180/Math.PI),
    heading:Math.atan2(-yaw*Math.max(.12,Math.cos(here)),pitch),
    close:angle<.102
  }
}
// Local east and north projections let the guide show the actual line pattern
// regardless of the explorer's current heading or the longitude seam.
export function chart(s){
  const c=document.createElement('canvas')
  c.width=200;c.height=140
  c.setAttribute('aria-hidden','true')
  const ctx=c.getContext('2d')
  const lat=s.pitch+5*Math.PI/180
  const lines=s.lines.map(line=>line.map(([a,d])=>{
    const ra=(a-83)*Math.PI/180-s.yaw,dec=d*Math.PI/180
    return [-Math.cos(dec)*Math.sin(ra),Math.sin(lat)*Math.cos(dec)*Math.cos(ra)-Math.cos(lat)*Math.sin(dec)]
  }))
  const all=lines.flat()
  const bounds=axis=>[Math.min(...all.map(p=>p[axis])),Math.max(...all.map(p=>p[axis]))]
  const [x1,x2]=bounds(0),[y1,y2]=bounds(1)
  const fit=Math.min(164/(x2-x1),111/(y2-y1))
  ctx.translate(100,70)
  ctx.scale(fit,fit);ctx.translate(-(x1+x2)/2,-(y1+y2)/2)
  ctx.lineWidth=2/fit
  ctx.strokeStyle='#ecce9e';ctx.fillStyle='#ffffed'
  for(const line of lines){
    ctx.beginPath()
    for(const [x,y] of line)ctx.lineTo(x,y)
    ctx.stroke()
    for(const [x,y] of line){
      ctx.beginPath();ctx.arc(x,y,3.7/fit,0,2*Math.PI);ctx.fill()
    }
  }
  return c
}
