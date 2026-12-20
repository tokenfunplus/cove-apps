import assert from 'node:assert/strict'
import test from 'node:test'
import {driftApproach,driftTarget} from '../apps/cove/orrery/versions/1.1.0/src/drift.js'

const blackHole=[-32,-4,-50]
function approach([x,y,z],distance){
  const r=Math.hypot(x,y,z), k=1-distance/r
  return {x:x*k,y:y*k,z:z*k,yaw:Math.atan2(-x,-z),pitch:Math.asin(y/r)-Math.PI/36,zoom:1}
}

test('Cruise, forward thrust and boost resolve the targeted scene before passing through',()=>{
  for(const [key,point] of [['abyss',blackHole],['pillars',[26,10,-51]],['saturn',[3,-28,-49]],['phantom',[-18,32,-48]]]){
    for(const aspect of [320/675,1.6])for(const speed of [4.6,10,26]){
      const start=Math.hypot(...point)
      let pose=approach(point,start),hit=null
      for(let d=start;d>5;d-=speed/10){
        assert.equal(driftTarget(pose,aspect),key)
        const next=approach(point,d-speed/10)
        const result=driftApproach(pose,next,aspect)
        if(result.key){hit=result;break}
        pose=next
      }
      assert.deepEqual(hit,{key,blocked:key})
    }
  }
})

test('Drift ignores stationary views, side and reverse movements, and off-axis targets',()=>{
  const p=approach(blackHole,13)
  for(const q of [p,approach(blackHole,14),{...p,x:p.x+1},{...p,yaw:p.yaw+.5},{...p,yaw:p.yaw+Math.PI}]){
    assert.equal(driftApproach(p,q).key,null)
  }
  const wideMiss={...p,y:p.y+7}
  assert.equal(driftApproach(wideMiss,{...approach(blackHole,12),y:wideMiss.y}).key,null)
})

test('Re-entering drift cannot immediately trigger the same scene, including in a wrapped volume',()=>{
  for(const shift of [0,158,-316]){
    const at=d=>{const p=approach(blackHole,d);return {...p,x:p.x+shift}}
    const result=driftApproach(at(16),at(14))
    assert.equal(result.key,'abyss')
    assert.deepEqual(driftApproach(at(16),at(14),1,result.blocked),{key:null,blocked:'abyss'})
    const clear=driftApproach(at(26),at(25),1,result.blocked)
    assert.deepEqual(clear,{key:null,blocked:null})
    assert.equal(driftApproach(at(16),at(14),1,clear.blocked).key,'abyss')
  }
})
