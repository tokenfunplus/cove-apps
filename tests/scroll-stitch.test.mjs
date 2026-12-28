import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'

const source = new URL('../apps/cove/scroll-stitch/versions/1.2.1/package/stitch.js', import.meta.url)
const { scan, detect, segments, compose, cutPlan, slices, samples, coverHistory, repeatScanner } = runInNewContext((await readFile(source,'utf8')) + '\nScrollTools', {})

test('matching uses all pixels, spans strip boundaries and rejects uniform crops',()=>{
  const scan=repeatScanner(new Uint32Array([1,2,3,4,1,2]),2)
  assert.deepEqual([...scan([1,2,3,4])],[])
  assert.deepEqual([...scan([1,2,3,4,1,2])],[0,2])
  assert.deepEqual([...scan([1,2,3,5,1,2])],[])
  assert.equal(repeatScanner([9,9,9,9],2),null)
  const h=coverHistory()
  h.add({x:31,y:0,w:9,h:7})
  h.addMatches([20,70].map(y=>({x:31,y,w:9,h:7})))
  assert.equal(h.current.y,20)
  h.undo()
  assert.equal(h.boxes.length,1)
  h.redo()
  assert.equal(h.boxes.length,3)
})

test('cover history tracks edits and selection without undoing navigation',()=>{
  const h=coverHistory()
  const a={x:24,y:200,w:31,h:19},b={x:10,y:20,w:70,h:4}
  assert.equal(h.undo(),false)
  h.add(a)
  h.add(b)
  h.select(0)
  h.update({...a,y:500})
  h.remove()
  assert.deepEqual({...h.current},b)
  h.undo()
  assert.equal(h.selected,0)
  assert.equal(h.current.y,500)
  h.undo()
  assert.deepEqual({...h.current},a)
  h.select(1)
  assert.equal(h.update(b),false)
  assert.equal(h.redo(),true)
  assert.equal(h.current.y,500)
  h.redo()
  assert.equal(h.boxes.length,1)
  h.undo()
  h.update({...a,w:50})
  assert.equal(h.redo(),false)
  assert.equal(h.current.w,50)
  h.undo()
  h.reset()
  assert.equal(h.selected,-1)
  assert.equal(h.boxes.length,0)
  assert.equal(h.canUndo||h.canRedo,false)
})

function screenshot(y, height, {header=0,footer=0,period=0,rounded=false} = {}) {
  const rgba = new Uint8ClampedArray(samples * height * 4)
  for(let j=0;j<height;j++){
    const line = j + y
    const row = period ? line % period : line
    for(let i=0;i<samples;i++) {
      const pixel=(j*samples+i)*4
      const val = j<header ? 10+i : j>=height-footer ? 150+i :
        Math.round(124+77*Math.sin(row*4.371+i*.3299)+40*Math.sin(row*.3577+i*8.1))
      rgba[pixel]=rgba[pixel+1]=rgba[pixel+2]=rounded ? Math.round(val/4)*4 : val
      rgba[pixel+3]=255
    }
  }
  return scan(rgba,height)
}

test('two overlapped pairs retain every row once and skip sticky bars',()=>{
  const opts={header:40,footer:55}
  const a=screenshot(0,1000,opts)
  const b=screenshot(600,1000,opts)
  const c=screenshot(1223,1000,opts)
  const joins=[detect(a,b),detect(b,c)]
  assert(joins.every(x=>x.found && x.tail>=55 && x.head>=40))
  const rows=segments([{height:1000},{height:1000},{height:1000}],joins)
  assert.equal(rows.at(-1).y+rows.at(-1).height,2223)
  const absolute=[]
  rows.forEach((p,i)=>{for(let j=0;j<p.height;j++)absolute.push([0,600,1223][i]+p.from+j)})
  assert.deepEqual(absolute,Array.from({length:2223},(_,i)=>i))
})

test('finds the exact displacement at different heights after small quantization changes',()=>{
  for(const n of [105,501,1145,1587]){
    const a=screenshot(0,1900)
    const b=screenshot(1900-n,1670,{rounded:true})
    const joined=detect(a,b)
    assert.equal(joined.head+joined.tail,n)
  }
})

test('blank images, a repeating pattern and unrelated bodies are not trimmed automatically',()=>{
  const blank=scan(new Uint8ClampedArray(samples*800*4),800)
  assert.equal(detect(blank,blank).found,false)
  const periodic=screenshot(0,920,{period:37})
  assert.equal(detect(periodic,periodic).found,false)
  const a=screenshot(0,870,{header:66,footer:55})
  const b=screenshot(2200,870,{header:66,footer:55})
  assert.equal(detect(a,b).found,false)
})

test('manual cuts, shared bars and invalid empty shots',()=>{
  const p=segments([{height:300},{height:500}],[{tail:40,head:12}],10,20)
  assert.equal(p[0].height,230)
  assert.equal(p[1].from,22)
  assert.equal(p[1].height,458)
  assert.throws(()=>segments([{height:11}],[],6,5))
})

test('slices are contiguous with exact output height and bounded allocation',()=>{
  const list=slices(1872,36781,16000)
  let y=0
  for(const p of list){
    assert.equal(p.y,y)
    assert.ok(p.height*1872<=7400000)
    y+=p.height
  }
  assert.equal(y,36781)
})

test('custom slice plans obey media and canvas bounds without dropping or duplicating rows',()=>{
  for(const [w,h]of [[1,1],[40,8],[640,2700],[8192,4789],[8,192000]]){
    for(const by of ['height','count'])for(const n of [1,3,12,36,99999]){
      const {list}=cutPlan(w,h,{by,count:n,rows:n})
      assert.ok(list.length<=36&&list.length>=Math.min(2,h))
      let end=0
      for(const part of list){
        assert.equal(part.y,end)
        assert.ok(part.height>0&&part.height<=16000&&part.height*w<=7400000)
        end+=part.height
      }
      assert.equal(end,h)
      if(by==='count'){
        const sizes=list.map(p=>p.height)
        assert.ok(Math.max(...sizes)-Math.min(...sizes)<=1)
      }
    }
  }
})

test('collage preserves aspect ratio, centers mixed shapes and bounds crop and output',()=>{
  const images=[{w:20,h:40},{w:400,h:200},{w:40,h:40}]
  const opts={layout:'grid',cell:100,gap:10,border:5,columns:2,ratio:0,labels:['Before','After']}
  const plan=compose(images,opts)
  assert.equal(plan.width,220)
  assert.equal(plan.height,320)
  assert.deepEqual([...plan.parts.map(p=>[p.x,p.y,p.width,p.height])],[[5,5,100,200],[115,80,100,50],[5,215,100,100]])
  const squares=compose(images,{...opts,ratio:1})
  assert.deepEqual({...squares.parts[1].picture},{x:65,y:5,w:200,h:100})
  assert.equal(compose(images,{...opts,layout:'row',cell:4096}).valid,false)
  assert.equal(compose([{w:8,h:16000}],{...opts,cell:4000}).valid,false)
})
