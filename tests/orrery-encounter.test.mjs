import assert from 'node:assert/strict'
import test from 'node:test'
import {encounter,flightZoom,legOf,moonCenter,moonRadius} from '../apps/cove/orrery/versions/1.1.0/src/encounter.js'

const aspects=[320/675,1440/900]
const at=(aspect,leg,yaw=0,pitch=0)=>encounter({aspect,zoom:flightZoom(leg),yaw,pitch,time:8})
const [mx,my,mz]=moonCenter
function checkClearance(p){
  assert.ok(Object.values(p).every(Number.isFinite))
  assert.ok(Math.hypot(p.x,p.y/.912,p.z)>1,'Inside Saturn at leg '+p.leg)
  assert.ok(Math.hypot(p.x-mx,p.y-my,p.z-mz)>moonRadius,'Inside Enceladus at leg '+p.leg)
}

test('Flight zoom round-trips the approach, south pole and departure',()=>{
  assert.deepEqual([0,1,2,3,4].map(flightZoom),[1,4,16,64,256])
  assert.deepEqual([.65,512].map(legOf),[0,4])
  for(let i=0;i<=400;i++)assert.ok(Math.abs(legOf(flightZoom(i/100))-i/100)<1e-12)
})

test('Camera position, framing and orientation join continuously at every stop',()=>{
  for(const aspect of aspects)for(const leg of [1,2,3]){
    const stop=at(aspect,leg)
    for(const delta of [-1e-7,1e-7]){
      const nearby=at(aspect,leg+delta)
      for(const k in stop)assert.ok(Math.abs(nearby[k]-stop[k])<1e-5,k+' at leg '+leg)
    }
  }
})

test('Free look and the neutral flyby stay outside both bodies',()=>{
  for(const aspect of aspects){
    for(const [yaw,pitch] of [[0,0],[-Math.PI,0],[4*Math.PI,1.31],[-4*Math.PI,-1.31]]){
      for(let i=0;i<=1000;i++)checkClearance(at(aspect,i/250,yaw,pitch))
    }
  }
  checkClearance(at(aspects[0],.424,13*Math.PI/16,1.31/6))
  checkClearance(at(aspects[1],1.352,-Math.PI))
})
