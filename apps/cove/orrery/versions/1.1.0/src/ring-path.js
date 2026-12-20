// The zoom coordinate is also the flight coordinate, so a bookmark, a card
// and a manual scroll all replay the same path without a second camera rig.
export const clamp01=t=>Math.min(1,Math.max(0,t))
export const depthOf=zoom=>clamp01(Math.log2(zoom)*.5)
export const zoomAt=depth=>Math.pow(4,clamp01(depth))
export function smooth(a,b,x){
  const v=clamp01((x-a)/(b-a))
  return v*v*(3-2*v)
}
const mix=(a,b,k)=>a+(b-a)*k
export function ringPath({yaw,pitch,zoom,aspect,time}){
  const d=depthOf(zoom)
  const portrait=1-smooth(.55,1.37,aspect)
  const lead=1-Math.exp(-time*.25)
  const bank=smooth(.04,.94,d)
  const end=smooth(.68,1,d)
  const remaining=1-d
  const turn=smooth(.24,.91,d)
  const angle=yaw*(1-turn)-.114+.047*lead+.466*bank-(.097+.031*lead)*portrait*(1-bank)
  const start=(4.42-.14*lead)*Math.max(1,1.03/aspect)/Math.min(1,zoom)
  const radial=2.155+(start-2.155)*Math.pow(remaining,2.18+portrait*1.4)
  const lift=.006+.034*(1-smooth(.84,1,d))+.814*Math.pow(remaining,3.25)
  const tilt=Math.atan(lift/radial)+((.027-.019*portrait)*lead-.022+.054*portrait+Math.sin(time*.126)*.009)*remaining
  const elevation=Math.max(-1.52,Math.min(1.52,tilt+pitch*(1-smooth(.08,.77,d))))
  const radius=radial*Math.cos(elevation)/Math.cos(tilt)
  const look=mix(elevation,.096+pitch*.47,smooth(.39,.97,d))+.132*Math.sin(d*Math.PI)**2
  const pan=-yaw*turn+(.606-.073*portrait)*bank+.139*portrait*end+Math.sin(time*.138)*.017*end
  const roll=mix(.289-.053*lead+.115*portrait,-.045,bank)+.103*Math.sin(d*6.283)
  const fov=mix(32.2,56+portrait*9,bank)
  return {angle,elevation,radius,pan,look,roll,fov,d,portrait,bank}
}
