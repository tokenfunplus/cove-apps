'use strict'
const shades=()=>T(['Balanced','Tonal','Warm','Cool','Colour pop'],['均衡','同色系','暖色调','冷色调','亮色点缀'],['バランス','ワントーン','暖色','寒色','差し色'])
const statusOf=id=>S.meta[id]?.status||0
const star=id=>!!S.meta[id]?.star
const allIds=()=>[...Object.keys(S.own).map(Number).reverse(),...options.flat()]
const attrs=id=>{
 const base=catalog[id]||{modes:[0,1,2,3,4],weather:[0,1,2,3],water:false,...S.own[id]}
 return {...base,...S.meta[id]}
}
function pigment(id){
 const rgb=color(id).slice(1).match(/../g).map(v=>parseInt(v,16))
 const [r,g,b]=rgb,hi=Math.max(...rgb),lo=Math.min(...rgb),d=hi-lo
 const h=(!d?0:60*(hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)+360)%360
 return {h,neutral:d<28||hi<48||lo>201,warm:h<72||h>=305,light:(hi+lo)/510,d}
}
const gap=(a,b)=>Math.min(Math.abs(a.h-b.h),360-Math.abs(a.h-b.h))
function harmony(a,b){
 if(a.neutral||b.neutral)return 1.5
 const d=gap(a,b)
 if(d<21)return 3.2
 if(d<53)return 1.4
 if(d>150)return .8
 return -1.8
}
function describe(f){
 const ids=f.outfit.filter(present)
 let pair
 for(let i=ids.length-1;i>0;i--)for(let j=0;j<i;j++){
  const a=pigment(ids[i]),b=pigment(ids[j])
  if(!pair&&(!a.neutral&&!b.neutral&&gap(a,b)<18||a.neutral&&b.neutral&&Math.abs(a.light-b.light)<.12))pair=[ids[j],ids[i]]
 }
 if(pair){
  const [x,y]=pair.map(itemName)
  return T(x+' and '+y+' echo each other. Let the rest of the palette stay quiet.',x+'和'+y+'色调呼应，其他单品保持简洁。',x+'と'+y+'を同系色でつないだスタイル。')
 }
 const pop=itemName(ids.sort((a,b)=>pigment(b).d-pigment(a).d)[0])
 return T('Give the '+pop+' room to stand out. Repeat a colour in the accessories.', '把'+pop+'留作视觉重点，配饰可以从主色里选。',pop+'を主役に。小物を服の一色と合わせて。')
}
// Generate full outfits locally. Availability is a constraint, preferences are weights.
function candidates(cfg,n=3,exclude=[],counts={}){
 const pools=options.map((_,i)=>{
  if(S.pins[i])return statusOf(S.outfit[i])?[]:[{id:S.outfit[i],score:0,pig:S.outfit[i]===null?null:pigment(S.outfit[i])}]
  if(!i&&cfg.temp===0)return [{id:null,score:0,pig:null}]
  let pool=allIds().filter(id=>itemSlot(id)===i&&!statusOf(id)).map(id=>{
   const v=attrs(id),p=pigment(id)
   let score=(v.modes.includes(cfg.mode)?9:0)+(v.weather.includes(cfg.temp)?10:-4)+(star(id)?2:0)+(cfg.personal&&S.own[id]?13:0)
   if(cfg.rain&&[0,3,4].includes(i))score+=v.water?11:-5
   if(cfg.tone===2||cfg.tone===3)score+=p.neutral?1:p.warm===(cfg.tone===2)?5:-4
   if(cfg.tone===4&&i>=3)score+=p.d>95?4:0
   if(S.outfit[i]===id)score-=2
   score-=Math.min(10,3.5*(counts[id]||0))
   return {id,score,pig:p}
  })
  if(!pool.length&&[0,3,5].includes(i))return [{id:null,score:0,pig:null}]
  return pool.sort((a,b)=>b.score-a.score).slice(0,8)
 })
 if(pools.some(p=>!p.length))return []
 const ranked=[],seen=new Set([S.outfit,...exclude].map(a=>a.join('/')))
 for(let t=0;t<440;t++){
  const row=pools.map(pool=>pool[Math.floor(Math.random()**2.1*pool.length)])
  const outfit=row.map(v=>v.id),key=outfit.join('/')
  if(seen.has(key))continue
  seen.add(key)
  let score=row.reduce((s,r)=>s+r.score,0)+Math.random()*4
  const pigments=row.map(v=>v.pig).filter(Boolean)
  for(let i=0;i<pigments.length;i++)for(let j=0;j<i;j++)score+=.48*harmony(pigments[i],pigments[j])
  if(row[3].pig)score+=harmony(row[3].pig,row[4].pig)
  if(cfg.tone===4)score-=Math.abs(1-pigments.filter(p=>p.d>95).length)*6
  if(cfg.tone===1){
   const accent=pigments.filter(p=>!p.neutral)
   score-=accent.slice(1).reduce((s,p)=>s+Math.min(8,gap(accent[0],p)/6),0)
  }
  ranked.push({outfit,score})
 }
 const result=[]
 while(result.length<n&&ranked.length){
  ranked.sort((a,b)=>b.score-a.score)
  const best=ranked.shift();result.push({...best,mode:cfg.mode,background:S.background,ref:S.ref,layout:null})
  for(const r of ranked)r.score-=r.outfit.filter((id,j)=>!S.pins[j]&&best.outfit[j]===id).length*5
 }
 return result
}
const noMatch=()=>T('No new look. Unpin an item or check laundry and storage.','没有可换的搭配，请检查锁定、待洗和收纳状态。','候補がありません。固定や洗濯・収納中の服を確認してください。')
let proposals=[],prefs
function recommend(){
 prefs={mode:S.mode,temp:S.temp,tone:S.tone,rain:S.rain,personal:S.personal}
 popup(T('Personal styling','为我搭配','コーデ提案'),`<div class="filters recs">
 ${bindSelect('occasion',modes(),prefs.mode,T('Occasion','场合','シーン'))}
 ${bindSelect('climate',climates(),S.temp,T('Weather','体感','気温'))}
 ${bindSelect('tonality',shades(),S.tone,T('Palette','配色','配色'))}
 <label><input type="checkbox" id="rain" ${S.rain?'checked':''}>${T('Rain','下雨','雨')}</label>
 <label><input type="checkbox" id="own" ${S.personal?'checked':''}>${T('Prefer mine','优先我的单品','私物優先')}</label></div>
 <div class="pickrow">${S.outfit.map((id,i)=>B('lock'+i,(id===null?categories()[i]:img(id))+I('pin',15,S.pins[i]),S.pins[i]?'pinned':'',categories()[i])).join('')}<p>${T('Pin what you want to keep.','点选要保留的单品。','残したいものを固定。')}</p></div>
 <div class="suggestions"></div><div class="row between"><span class="muted">${T('Based on your selections.','按你选择的条件搭配。','選択した条件から提案。')}</span>${B('again',I('mix')+T('More ideas','换一批','別の提案'),'outline')}</div>`,'wide')
 $('.recs').onchange=()=>suggest()
 suggest()
}
function suggest(){
 prefs={mode:+$('#occasion').value,temp:+$('#climate').value,tone:+$('#tonality').value,rain:$('#rain').checked,personal:$('#own').checked}
 const before=proposals;proposals=candidates(prefs,3,before.map(f=>f.outfit))
 if(!proposals.length)proposals=candidates(prefs)
 $('.suggestions').innerHTML=proposals.length?proposals.map((f,i)=>B('take'+i,`<canvas data-view></canvas><b>0${i+1} &nbsp; ${modes()[f.mode]} · ${climates()[prefs.temp]} ${I('arrow',15)}</b><span>${esc(why(f,i))}</span>`,'proposal')).join(''):'<p>'+noMatch()+'</p>'
 fillViews(proposals)
}


function briefs(){
 const id=(s,j)=>options[s][j]
 const rows=[
 [0,T('Red thread','一抹酒红','深紅の糸'),[id(0,2),4,8,13,15,19],[[3,0],[4,0],[5,2]]],
 [1,T('First meeting','九点晨会','朝の会議'),looks[0],[[0,1],[1,1],[2,2],[5,3]]],
 [3,T('At the marina','海港午后','港の午後'),looks[6],[[1,5],[2,9],[3,10],[5,5]]],
 [2,T('Two pastels','粉绿花园','春の庭'),looks[2],[[0,7],[2,7],[3,4],[4,8]]],
 [4,T('Curtain call','谢幕银光','カーテンコール'),looks[4],[[0,3],[1,11],[4,6],[5,7]]],
 [1,T('First frost','初冬漫步','初冬の散歩'),looks[1],[[0,11],[1,2],[2,10],[4,4],[5,8]]]
 ]
 return rows.map(([mode,title,start,tasks])=>({mode,title,start,tasks:tasks.map(([i,j])=>[i,id(i,j)])}))
}
const briefTitle=()=>briefs()[S.challenge]?.title
const progress=()=>{const a=briefs()[S.challenge].tasks;return a.filter(([i,id])=>S.outfit[i]===id).length+'/'+a.length}
function challenges(){
 popup(T('Styling challenges','造型挑战','スタイリング課題')+' · '+Object.keys(S.completed).length+'/6',
 '<p>'+T('Follow each brief to collect six cover stamps.','根据题卡找出指定单品，收集六枚封面印章。','指定アイテムを見つけて表紙スタンプを集めよう。')+'</p><div class="missions">'+briefs().map((b,i)=>B('start'+i,`<img src="look${[0,1,3,9,10,8][i]}.webp" alt=""><span><small>BRIEF &nbsp; 0${i+1}</small><br>${b.title}</span>${S.completed[i]?'<strong>✓</strong>':I('arrow')}`)).join('')+'</div>'+B('capsule',I('hanger',19)+'<span class="fill">'+T('Ten pieces, three days','十件行李，三日穿搭','10点で3日間')+'</span>'+S.trip.length+'/3 '+I('arrow'),'tripEntry'),'medium')
}
function mission(){
 const b=briefs()[S.challenge],done=b.tasks.every(([i,id])=>S.outfit[i]===id)
 popup(b.title+' · '+progress(),'<p>'+T('Find these pieces in your wardrobe.','去衣橱里找出这些单品，加入你的造型。','クローゼットから次のアイテムを選びましょう。')+'</p>'+
 b.tasks.map(([i,id])=>B('slot'+i,img(id)+'<span class="fill">'+esc(itemName(id))+'</span>'+I(S.outfit[i]===id?'check':'arrow'),'credit')).join('')+'<div class="row between">'+B('leave',T('End brief','退出挑战','終了'))+B(done?'stamp':'close',done?T('Claim stamp','领取印章','スタンプを獲得'):T('Keep styling','继续搭配','続ける'),'primary')+'</div>')
}
function handleStyle(cmd,arg){
 const n=+arg
 if(cmd==='stylist')recommend()
 else if(cmd==='again')suggest()
 else if(cmd==='mix'){
  const f=candidates(S,1)[0]
  if(f)apply(f.outfit)
  else toast(noMatch())
 }
 else if(cmd==='take'){
  const {mode,...config}=prefs;Object.assign(S,config);apply(proposals[n].outfit,mode)
 }
 else if(cmd==='lock'){
  S.pins[n]=!S.pins[n];save();mount()
  const b=$('[data-a=lock'+n+']');b.classList.toggle('pinned',S.pins[n]);b.querySelector('svg').setAttribute('fill',S.pins[n]?'currentColor':'none');suggest()
 }
 else if(cmd==='capsule')tripMenu()
 else if(cmd==='packlook'){
  const ifBad=tripError()
  if(ifBad)toast(ifBad)
  else{S.trip.push(current());save();mount();tripMenu()}
 }
 else if(cmd==='unpack'){S.trip.splice(n,1);save();mount();tripMenu()}
 else if(cmd==='tripday'){remember();loadFrame(S.trip[n])}
 else if(cmd==='tripnext')tripRemix()
 else if(cmd==='tripweek')tripSchedule()
 else if(cmd==='briefs')challenges()
 else if(cmd==='start'){const b=briefs()[n];S.challenge=n;apply(b.start,b.mode,[0,1,3,9,10,8][n],true,Array(6).fill(false));mission()}
 else if(cmd==='progress')mission()
 else if(cmd==='leave'){S.challenge=null;save();mount();closeBox()}
 else if(cmd==='stamp'){
  S.completed[S.challenge]=true;S.challenge=null;save();mount()
  popup(T('Cover stamp earned','获得封面印章','スタンプ獲得'),'<div class="stamp">The Edit<br>'+Object.keys(S.completed).length+' / 6</div><div class="row between">'+B('briefs',T('All briefs','全部挑战','すべての課題'),'outline')+B('close',T('Keep this look','保留造型','このまま戻る'),'primary')+'</div>')
 }
 else return false
 return true
}


function why(f,i){
 const mine=f.outfit.find(id=>S.own[id]),shoe=f.outfit[4]
 const pins=f.outfit.find((id,j)=>present(id)&&S.pins[j])
 if(i===0&&present(mine)&&prefs.personal)return T('Built around your '+itemName(mine)+'. '+describe(f),'围绕你的「'+itemName(mine)+'」搭配。'+describe(f),'私物の'+itemName(mine)+'を中心に。'+describe(f))
 if(i===0&&prefs.rain&&attrs(shoe).water)return T('For rain, start with '+itemName(shoe)+'. Let the bag pick up a darker tone.','下雨天从'+itemName(shoe)+'开始，手袋可以取衣服里较深的一色。','雨の日には'+itemName(shoe)+'。バッグは服の濃い色に合わせて。')
 if(i===0&&f.outfit[0]===null)return T('Leave off the jacket in the heat. Frame the neckline with one detail.','炎热时省去外套，让领口和配饰成为重点。','暑い日はアウターを省いて、小物を主役に。')
 if(i===1&&present(pins))return T('Keep '+itemName(pins)+' and try it with '+itemName(f.outfit.find((id,j)=>!S.pins[j]&&id!==null)??shoe)+'.','保留'+itemName(pins)+'，试试与'+itemName(f.outfit.find((id,j)=>!S.pins[j]&&id!==null)??shoe)+'组合。',itemName(pins)+'を残して、ほかのアイテムに変化を。')
 if(i===1)return [
 T('Try a half tuck to soften the waistline.','把上衣一角塞进腰头，留一点自然的松量。','前だけ軽くインして、腰まわりに余白を。'),
 T('Keep the hem crisp for the office, with accessories in a single finish.','通勤时整理好衣摆，配饰尽量统一金属色。','裾をすっきり整え、金具の色をひとつに。'),
 T('Choose a single accent near the face and let the rest recede.','把亮色留在靠近脸的位置，让其他单品低调一点。','顔まわりに差し色を一つ。ほかは控えめに。'),
 T('Start with comfortable shoes. Fold the top into the bag as a spare.','长途旅行优先考虑脚感，上衣也适合卷起收进行李。','長旅は足元から。トップスは丸めて荷物を軽く。'),
 T('Let a little light catch on the details. Keep the neckline clean.','晚宴留出干净的领口，让细节接住一点灯光。','首元をすっきりさせて、小物に光を集めて。')][f.mode]
 return describe(f)
}
function tripItems(rows=S.trip){return [...new Set(rows.flatMap(f=>f.outfit.filter(present)))]}
function tripError(){
 if(S.trip.some(f=>f.outfit[1]===S.outfit[1]))return T('Choose a different top for each day.','每天换一件上衣试试。','トップスは毎日替えましょう。')
 if(S.outfit.some(statusOf))return T('Pick only ready pieces.','这套里有待洗或已收纳的单品。','使用可能な服で揃えてください。')
 const extra=tripItems([...S.trip,current()]).length-10
 return extra>0?T('Reuse '+extra+' more pieces.','超出 '+extra+' 件，试着复用已装箱的单品。','あと'+extra+'点は着回しましょう。'):''
}
function tripMenu(){
 const ids=tripItems(),full=S.trip.length===3
 const day=i=>B('tripday'+i,'<canvas data-view></canvas><b>DAY &nbsp; 0'+(i+1)+'</b>','tripCard')+icon('unpack'+i,'x',T('Unpack','移出行李箱','取り出す'))
 popup(T('Three days away','十件行李，三日穿搭','10点で3日間'),'<p>'+T('Pack three looks with up to ten pieces. Wear a different top each day.','用不超过十件单品搭出三套造型，每天换一件上衣。','トップスは毎日替えて、10点以内で3日分のコーデを組みましょう。')+'</p>'+
 '<div class="trio">'+[0,1,2].map((i)=>'<div>'+(i<S.trip.length?day(i):i===S.trip.length?B('packlook','<canvas data-view></canvas><b>＋ '+T('Pack this look','装入当前搭配','このコーデを追加')+'</b>','tripCard candidate'):'DAY　0'+(i+1))+'</div>').join('')+'</div>'+
 '<div class="travelKit"><b>'+ids.length+' / 10</b>'+ids.map(id=>B('detail'+id,img(id),'',itemName(id))).join('')+'</div>'+
 '<div class="row between">'+B('close',T('Back to studio','回到编辑台','編集に戻る'),'outline')+
 (full?B('tripweek',I('date')+T('Plan three open days','排入三个空日','空き日に追加'),'primary'):B('tripnext',I('mix')+T('Try a variation','试试换搭','着回し提案'),'primary'))+'</div>','wide')
 fillViews([...S.trip,current()])
 if(full)animate($('.travelKit'),[{opacity:0,transform:'scale(.94)'},{}])
}
function tripRemix(){
 if(!S.trip.length){const f=candidates(S,1)[0];if(f)apply(f.outfit);else toast(noMatch());return}
 const ids=tripItems()
 const last=S.trip.at(-1),set=last.outfit.map((id,j)=>S.pins[j]?S.outfit[j]:id)
 const left=10-ids.length
 const available=candidates(S,3,S.trip.map(f=>f.outfit))
 const tops=allIds().filter(id=>itemSlot(id)===1&&!statusOf(id)&&!ids.includes(id))
 if(S.pins[1]&&(!tops.includes(S.outfit[1]))){toast(T('Unpin the top first.','请先解锁上衣。','トップスの固定を解除してください。'));return}
 if(!tops.length){toast(noMatch());return}
 set[1]=S.pins[1]?S.outfit[1]:available.find(f=>tops.includes(f.outfit[1]))?.outfit[1]??pick(tops)
 let remaining=left-set.filter(id=>present(id)&&!ids.includes(id)).length-(2-S.trip.length)
 for(const j of [5,3,4,0,2]){
  if(!S.pins[j]&&remaining>0&&available[0]&&available[0].outfit[j]!==set[j]){
   set[j]=available[0].outfit[j];remaining--
  }
 }
 if(remaining<0||set.some(statusOf))return toast(T('Free a slot or unpin a piece.','请先腾出一件行李空间或解锁单品。','枠を空けるか、固定を解除してください。'))
 apply(set)
}
function tripSchedule(){
 const dates=[]
 for(let i=0;i<7;i++){
  const d=new Date();d.setDate(d.getDate()+i)
  const k=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
  if(!S.week[k])dates.push(k)
 }
 if(dates.length<3)return toast(T('Leave three open days in the planner.','请先在一周计划里留出三个空日。','予定を3日分空けてください。'))
 S.trip.forEach((f,i)=>S.week[dates[i]]=clone(f))
 save();journalActions.week()
}

