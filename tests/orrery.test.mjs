import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {objects,route,routes,bodies,hasPassage} from '../apps/cove/orrery/versions/1.1.0/src/catalog.js'
import {starsData} from '../apps/cove/orrery/versions/1.1.0/src/constellation-data.js'
import {skyIndex,aim} from '../apps/cove/orrery/versions/1.1.0/src/drift.js'
import {course,trail} from '../apps/cove/orrery/versions/1.1.0/src/hunt.js'
import {members} from '../apps/cove/orrery/versions/1.1.0/src/figures.js'
import {depthOf,zoomAt,ringPath} from '../apps/cove/orrery/versions/1.1.0/src/ring-path.js'

test('Saturn bookmarks preserve flight depth and clamp zoom outside the dive',()=>{
  assert.deepEqual([.65,1,2,4,5].map(depthOf),[0,0,.5,1,1])
  assert.deepEqual([-.1,0,.5,1,1.1].map(zoomAt),[1,1,2,4,4])
  for(let i=0;i<=100;i++)assert.ok(Math.abs(depthOf(zoomAt(i/100))-i/100)<1e-12)
})

test('Saturn approaches the A ring smoothly even when turning past half a revolution',()=>{
  for(const aspect of [320/675,1440/900]){
    for(const pitch of [0,1.3,-1.3]){
      let prev
      for(let i=0;i<=128;i++){
        const yaw=pitch===0?0:Math.PI+(i-64)*.001
        const p=ringPath({aspect,pitch,yaw,time:i/20,zoom:zoomAt(i/128)})
        assert.ok(Object.values(p).every(Number.isFinite))
        assert.ok(p.radius/Math.cos(p.elevation)>2 && p.fov>20 && p.fov<90)
        if(prev){
          for(const k of ['angle','pan','look','roll','elevation'])assert.ok(Math.abs(p[k]-prev[k])<.1,k)
          assert.ok(Math.abs(p.radius-prev.radius)<.3)
        }
        prev=p
      }
      assert.ok(Math.abs(prev.radius-2.155)<1e-6 && Math.abs(prev.elevation)<.01)
    }
  }
})

test('Orrery tour visits each scene once and all presentations have bilingual notes',()=>{
  assert.equal(routes.length,5)
  assert.equal(route.length,32)
  assert.equal(new Set(route).size,route.length)
  assert.equal(Object.keys(bodies).length,9)
  for(const key of [...route,'drift',...skyIndex.map(s=>'shape-'+s.key)]){
    const entry=objects[key]
    assert.equal(entry.length,6,key)
    assert.ok(entry.every(t=>typeof t==='string'&&t.trim().length),key)
  }
})

test('Each constellation is individually reachable in portrait and landscape across the RA seam',()=>{
  assert.equal(starsData.length,5044)
  assert.equal(new Set(skyIndex.map(s=>s.key)).size,88)
  for(const star of starsData)assert.ok(star.every(Number.isFinite))
  for(const s of skyIndex){
    assert.ok(s.pitch>=-1.658&&s.pitch<=1.483)
    for(const aspect of [.4,1,1.8]){
      const pose=aim(s,aspect)
      assert.ok(pose.zoom>=.65&&pose.zoom<=3)
      const match=skyIndex.filter(t=>course(pose,t).distance===0)
      assert.deepEqual(match.map(t=>t.key),[s.key])
      assert.equal(course({...pose,yaw:pose.yaw+2*Math.PI},s).close,true)
    }
    const points=members('shape-'+s.key)
    assert.ok(points.filter(p=>p.ly>0).length>=2,s.key)
    assert.ok(points.every(p=>p.ly>=0&&Number.isFinite(p.mag)&&Number.isFinite(p.bv)))
  }
})

test('Star hunt does not repeat targets even after completing the entire log',()=>{
  const seen=new Set(skyIndex.map(t=>t.key))
  let pose={pitch:0,yaw:0}
  const taken=[]
  for(let k=0;k<3;k++){
    const next=trail(pose,skyIndex,seen,taken)
    assert.ok(!taken.includes(next.key))
    assert.ok(!course(pose,next).close)
    taken.push(next.key)
    pose=aim(next,1.6)
  }
})

test('Orrery ships three entry points using one offline bundle',async()=>{
  const pkg=new URL('../apps/cove/orrery/versions/1.1.0/package/',import.meta.url)
  const data=JSON.parse(await readFile(new URL('manifest.json',pkg),'utf8'))
  assert.deepEqual(Object.keys(data.views).sort(),['inline','page','panel'])
  for(const view of Object.values(data.views)){
    const html=await readFile(new URL(view,pkg),'utf8')
    assert.match(html,/src="main\.js"/)
    assert.doesNotMatch(html,/src="https?:/)
  }
  const js=await readFile(new URL('main.js',pkg),'utf8')
  assert.ok(js.includes('Star hunt')&&js.includes('Stellar distances'))
})

test('Nebula flights lead the same atlas route and include source credits',async()=>{
  const passage=route.filter(hasPassage)
  assert.deepEqual(passage,['pillars','helix','crab'])
  const [, , nebulae]=routes.find(([name])=>name==='Nebulae')
  assert.deepEqual(nebulae.slice(0,3),passage)
  for(const id of passage){
    const file=new URL('../apps/cove/orrery/versions/1.1.0/package/'+id+'-credits.txt',import.meta.url)
    const credit=await readFile(file,'utf8')
    assert.ok(credit.includes('science.nasa.gov')&&credit.includes('illustrative'),id)
  }
})
