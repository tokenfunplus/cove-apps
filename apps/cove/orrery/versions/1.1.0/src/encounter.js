import {smooth,clamp01,ringPath} from './ring-path.js'

// One reversible path for the live camera, the range input and frozen postcards.
// 0 = Saturn, 1 = A ring, 2 = Enceladus, 3 = south polar flyby, 4 = departure.
export const legOf=zoom=>Math.min(4,Math.max(0,Math.log2(zoom)*.5))
export const flightZoom=leg=>4**Math.max(-.31,Math.min(4,leg))
export function moonSite(zoom){
  const d=legOf(zoom)
  if(d<1.53||d>=3.2)return 'saturn'
  return d<2.85?'enceladus':'pole'
}
export const moonCenter=[2.65,.54,-1.62]
export const moonRadius=.154
const mix=(a,b,t)=>a+(b-a)*t
const limit=(x,min,max)=>Math.max(min,Math.min(max,x))
const [mx,my,mz]=moonCenter
const bearing=Math.atan2(mx,mz)

export function encounter(pose){
  const leg=legOf(pose.zoom)
  const base=ringPath(pose)
  const {radius,angle,elevation,portrait,bank}=base
  const x=radius*Math.sin(angle),y=radius*Math.tan(elevation),z=radius*Math.cos(angle)
  const shift=.092*(1-portrait)*(1-bank),rise=(.052*portrait+.011)*(1-bank)
  const initial={x,y,z,heading:angle-base.pan,look:base.look,roll:base.roll,fov:base.fov,shift,rise,leg,bank}
  if(leg<=1){
    // At narrow aspect ratios the orbit starts outside the moon. Keep a
    // camera that was dragged directly through its position above the ice.
    const dx=x-mx,dy=y-my,dz=z-mz
    const distance=Math.hypot(dx,dy,dz)
    const clearance=1.34*moonRadius
    if(distance<clearance){
      const scale=clearance/Math.max(distance,1e-8)
      initial.x=mx+scale*dx
      initial.y=my+(distance<1e-8?clearance:scale*dy)
      initial.z=mz+scale*dz
    }
    return initial
  }
  const {pitch,yaw}=pose
  const u=clamp01(leg-1),v=clamp01(leg-2)
  const orbit=smooth(.12,1,u)
  const pass=smooth(0,1,v)
  const capture=smooth(0,.46,u)
  const away=smooth(.44,.99,v)
  // Ease through the first few metres of debris before accelerating into open sky.
  const start=Math.hypot(x-mx,z-mz)
  const startAngle=Math.atan2(x-mx,z-mz)
  const face=(1-portrait*.04)*(-.335)
  const distance=moonRadius*(3.48+portrait*1.18)
  const horizontal=start*(distance*Math.cos(face)/start)**(.045*u+.955*orbit)
  const lift=mix(y-my,distance*Math.sin(face),smooth(.17,.94,u))
  const near=moonRadius*(1.34+.12*portrait)
  const altitude=mix(Math.hypot(horizontal,lift),near,smooth(.02,.87,v))
  const incline=mix(Math.atan2(lift,horizontal),-1.06,pass)
  const sweep=mix(startAngle+.33*orbit,bearing+.64-.31*portrait,pass)
  // Begin orbital steering only once even a full turn clears Saturn.
  const steer=smooth(.53,1,u)*(1-away)
  const e=limit(incline+pitch*.68*steer,-1.48,1.45)
  const a=sweep+yaw*steer
  const cx=mx+altitude*Math.cos(e)*Math.sin(a)
  const cy=my+altitude*Math.sin(e)
  const cz=mz+altitude*Math.cos(e)*Math.cos(a)
  const heading=mix(initial.heading-yaw,sweep,capture)+yaw-(.50-.18*portrait)*away
  const tilt=mix(initial.look-pitch*.47,incline+.052,capture)+pitch*mix(.47,.68,orbit)
  const look=mix(tilt,.02+.47*pitch,away)
  const roll=mix(mix(base.roll,.123,orbit)-.186*Math.sin(Math.PI*v),.22,pass)
  const fov=mix(mix(base.fov,52+portrait*13,orbit),59+portrait*23,pass)
  const side=.082*(1-portrait)*smooth(.54,.98,u)*(1-away)
  if(leg<=3)return {x:cx,y:cy,z:cz,heading,look,roll,fov,shift:side,rise:portrait*.04*orbit*(1-away),leg,bank}
  // Clear the limb before banking toward the plane of the Solar System.
  const t=leg-3,k=smooth(0,1,t),s=smooth(.09,1,t)
  const end=ringPath({...pose,yaw:0,pitch:0,zoom:.65})
  const current=Math.hypot(cx,cz)
  const turn=mix(Math.atan2(cx,cz),end.angle,s)
  const r=mix(current,end.radius,k)+.22*Math.sin(Math.PI*t)
  const h=mix(cy,Math.tan(end.elevation)*end.radius,k)-.39*Math.sin(Math.PI*t)
  return {x:r*Math.sin(turn),y:h,z:r*Math.cos(turn),heading:turn+(heading-Math.atan2(cx,cz))*(1-s),look:mix(look,Math.atan2(h,r),smooth(0,.55,t)),roll:mix(roll,end.roll,k),fov:mix(fov,end.fov,k),shift:k*.092*(1-portrait),rise:k*(.052*portrait+.011),leg,bank:1-s}
}
