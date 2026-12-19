"use strict";
const names=[
 '茶丸 灯尾 小伞 雾面 灯吉 雷太鼓 河童 蓝焰 稻荷 赤鬼 耳音 狸壶 雪兔 潮鲤 鸦天狗 樱饼 铁兜 九尾 茶釜 福铃 仙人掌 键次郎 达摩 饭团 团扇 风铃 豆狸 夜枭 邮太 鲷鱼烧 时丸 镜姬 蘑菇精 竹叶 星灯 金龙',
 '茶丸 鈴猫 からかさ 霧面 灯吉 雷太鼓 河童 青火 稲荷 赤鬼 音丸 狸釜 雪うさぎ 潮鯉 烏天狗 桜餅 鉄兜 九尾 茶釜 福鈴 仙人掌 鍵坊 達磨 おむすび 団扇 風鈴 豆狸 夜ふくろう ポスト 鯛焼き 時計丸 鏡姫 きのこ 竹姫 星灯り 金竜',
 'Matcha Tama Kasa Mist Wick Raiden Kappa Wisp Inari Oni Echo Tanuki Yuki Koi Tengu Mochi Kabuto Kyūbi Kettle Suzu Prickle Keys Daruma Musubi Fan Fūrin Mame Owl Post Taiyaki Toki Kagami Kinoko Bamboo Stella Ryu'
].map(s=>s.split(' '))
const schools=[0,1,2,3,4,5, 2,3,1,5,3,0,0,4,5,0,2,4, 0,3,2,1,2,0,4,3,1,3,4,1,5,2,4,0,5,1]
const stageNames=[
 '夜祭参道 朱桥 狐火社 雪见汤 冻月街 雷鸣坂 红叶庭 千灯门',
 '祭の参道 朱の橋 狐火の社 雪見の湯 月の小径 雷鳴坂 紅葉の庭 千灯門',
 'Shrine·Lane Red·Bridge Foxfire·Hall Snow·Baths Moon·Alley Storm·Hill Maple·Court Lantern·Gate'
].map(s=>s.split(' ').map(x=>x.replace('·',' ')))
const waves=[[3,4],[6,7],[8,9],[12,13],[10,11],[5,16],[14,15],[17,5]]
const boss=n=>[3,6,8].includes(n), area=n=>['street','bridge','fox','snow','moon','storm','maple','gate'][n-1]
let S
const tr=(a,b,c)=>[a,b,c][S.lang],nm=id=>names[S.lang][id],place=n=>stageNames[S.lang][n-1]
function shuffle(a){let v=[...a];for(let i=v.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v}
function seedGame(lang=2){
 S={ends:[],lang,stamps:[],owned:[0,1,2],bond:{},stars:0,gold:36,won:0,top:0,skins:{},stories:{},sound:true,motion:true,rounds:0,learn:true}
 newRun([0,1,2])
}
const relic=i=>S.run.relics.includes(i), rnk=id=>Math.min(3,Math.floor((S.bond[id]||0)/4))
function maxLife(id){return [8,8,10,8,9,9][schools[id]]+rnk(id)+(relic(4)?3:0)}
function hero(id){return {id,hp:maxLife(id),max:maxLife(id)}}
function newRun(ids,hard=false){
 S.run={fire:0,song:0,decisions:{},spark:0,n:0,relics:[],hard,phase:'fight',p:[],route:[],kills:0}
 systems();S.run.p=ids.map(hero);begin(false)
}
function begin(risk){
 const r=S.run,n=++r.n
 r.risk=risk;r.route.push(risk);r.phase='fight';r.used=[];r.target=0;r.active=2;r.turn=0;r.lastGuard=false;r.rotated=false
 r.energy=Math.min(5,(r.energy??1)+(relic(2)?2:0))
 r.anger=0;r.nine=9;r.echo=null;r.p.forEach(h=>{h.wounded=false;h.proud=false});r.revive=false;r.awake=false;r.seal=false;r.fresh=false;r.spells=0
 let wave=waves[n-1].slice()
 if(n>1&&!boss(n)&&risk)wave[1]=18+((n*3+S.rounds)%18)
 if(n===8&&S.won)wave[1]=[5,16,9][S.won%3]
 r.e=wave.map((id,i)=>{
  const big=boss(n)&&!i
  const max=(i?4:3)+Math.max(0,n-2)+(r.hard?2:0)+n+Math.floor(n*.63)+(big?Math.ceil(n*1.15):0)+(risk?2:0)+(r.hard?5:0)+Math.max(0,n-3)+(big?2:0)
  return {id,hp:max,max,big}
 })
}
function intent(r=S.run){
 const t=r.turn,idx=r.e[t%2].hp>0?t%2:1-t%2,a=r.e[idx]
 const thunder=r.n===6&&t%4===2&&a.big
 const chill=r.n===5&&t%4===1
 const all=(r.secret&&r.echo===2)||(r.n===8&&a.big&&r.nine<=6)||thunder||(r.awake&&a.big)||(t%5===3&&r.n>=3)||(a.big&&t%4===2)
 const heal=(r.secret&&r.echo===1)||!all&&!chill&&t%6===1&&r.n>2&&r.e.some(v=>v.hp<v.max&&v.hp>0)
 const heavy=t%3===0||a.big&&t%4===0
 const power=heal?2:thunder?5:(r.n===3&&idx===1?r.anger:0)+(r.n===8&&r.nine<=1?2:0)+(r.secret&&r.echo===0?2:0)+(all?1+Number(r.n>=5)+Number(r.awake):heavy?3+Math.floor(r.n/3):1+Math.floor(r.n/3))+(r.hard?1:0)+(r.risk&&heavy?1:0)+Math.max(0,Math.floor((t-10)/3))
 const pos=[2,1,2,0,2,1,0][t%7]
 const slot=[pos,2,1,0].find(i=>r.p[i].hp>0)
 return {idx,all,heal,power,slot,heavy,foe:a.id,thunder,chill}
}
const living=p=>p.filter(a=>a.hp>0)
function ready(){const r=S.run;return r.p.filter(a=>a.hp>0&&!r.used.includes(a.id))}
function chain(){return ready().length===1&&S.run.used.length>=2}
const cost=()=>relic(6)?2:3
function moveInfo(k){
 const r=S.run,h=r.p[r.active],role=schools[h.id],boost=chain()?2:0
 let hit=0,block=0,heal=0,aoe=false,stun=false
 if(k===0)hit=2+boost+(relic(0)?1:0)+(role===1?1:0)+(r.turn===0&&relic(5)?2:0)
 if(k===1)block=3+(role===2?2:0)+(relic(1)?2:0)+boost
 if(k===2){
 hit=[2,7,4,4,4,9][role]+boost
 heal=role===0?4:0;block=role===2?5:0;stun=role===3;aoe=role===4
 }
 let refund=0,duet=false
 if(k===2){
 const bonus=perk[h.id],t=r.e[r.target],a=intent()
 if(bonus===0&&boost)refund=1
 if(bonus===1&&a.idx===r.target)hit++
 if(bonus===2)block++
 if(bonus===3&&a.heavy&&!a.heal)hit+=2
 if(bonus===4&&!r.used.length)heal++
 if(bonus===5&&t.hp*2<=t.max)hit+=2
 duet=r.spark===3
 if(duet){hit+=2+r.fire;heal+=1+r.song}
 }
 if(k===1&&r.water)block++
 if(k!==1&&r.first&&r.turn===0)hit+=4
 return enhance(k,{hit,block,heal,stun,aoe,role,boost,refund,duet})
}
function rotate(){
 let r=S.run
 if(r.rotated||r.phase!=='fight'||living(r.p).length<2)return false
 let a=r.p[r.active],alive=living(r.p);alive.unshift(alive.pop());r.p=r.p.map(p=>p.hp>0?alive.shift():p)
 r.active=r.p.indexOf(a);r.rotated=true;return true
}
function resolve(k,grade=0){
 const r=S.run,h=r.p[r.active],to=r.target
 if(r.phase!=='fight'||!ready().includes(h)||!r.e[to].hp||![0,1,2].includes(k)||(k===1&&r.lastGuard)||(k===2&&r.energy<cost()))return
 const foe=intent(),m=moveInfo(k),events=[],veil=!r.secret&&r.n===3&&r.e[1].hp>0
 r.before=r.kills;if(grade)m.block=99
 function strike(side,i,d,kind='hit'){
  const unit=r[side][i];if(!unit.hp||!d)return
  let dealt=Math.min(unit.hp,d)
  if(side==='p'&&nature(unit.id)===1&&unit.hp<=3&&!unit.dodged&&kind==='hit'){unit.dodged=true;events.push({side,i,d:0,kind:'guard'});return}
  if(side==='p')unit.wounded=true;unit.hp-=dealt;events.push({side,i,d:dealt,kind})
  if(!unit.hp&&side==='e')r.kills++
 }
 function mend(side,i,d){
  const a=r[side][i];if(!a.hp)return
  let inc=Math.min(d,a.max-a.hp)
  if(inc>0){a.hp+=inc;events.push({side,i,d:-inc,kind:'heal'})}
 }
 r.used.push(h.id);r.lastGuard=k===1
 r.energy=Math.min(5,r.energy+(k===2?m.refund-cost():k===1?2+Number(grade===2):1))
 if(m.hit)for(let i=0;i<2;i++)if(m.aoe||i===to)strike('e',i,i===0&&veil?Math.min(1,m.hit):m.hit)
 if(m.heal)r.p.forEach((p,i)=>mend('p',i,m.heal))
 if(m.role===5&&k===2&&h.hp>1)strike('p',r.active,1)
 if(relic(3)&&m.boost)r.p.forEach((p,i)=>mend('p',i,2))
 enchant(k,m,r,to,h,strike,mend);const cut=events.length
 if(!r.e[foe.idx].hp||m.stun){events.push({side:'e',i:foe.idx,d:0,kind:'stop'})}
 else if(foe.heal){r.e.forEach((v,i)=>mend('e',i,foe.power))}
 else{
  let absorbed=0
  for(let i=0;i<3;i++)if(r.p[i].hp&&(foe.all||i===foe.slot)){
    const d=Math.min(m.block,foe.power);absorbed+=d
    if(d)events.push({side:'p',i,d,kind:'guard'})
    strike('p',i,foe.power-d)
  }
  if(absorbed)strike('e',foe.idx,(grade===2?6:Math.min(4,absorbed))+(relic(1)?1:0),'counter')
  if(foe.chill&&!absorbed)r.energy=Math.max(0,r.energy-2)
 }
 if(r.n===8&&!r.awake&&r.e[0].hp<=0){
  r.e[0].hp=r.e[0].max=r.hard?15:10;r.awake=true;r.kills--
  events.push({side:'e',i:0,d:-r.e[0].hp,kind:'awaken'})
 }
 if(!living(r.p).length&&relic(7)&&!r.revive){r.revive=true;r.p[2].hp=4;events.push({side:'p',i:2,d:-4,kind:'heal'})}
 if(k===2)r.spells++
 if(m.duet)r.spark=0
 else if(m.boost||events.some(e=>e.kind==='stop'||e.kind==='counter'))r.spark=Math.min(3,r.spark+1)
 const counter=events.some(e=>e.kind==='counter')
 if([counter,false,!r.e[1].hp&&r.e[0].hp>0,m.boost>0,foe.chill&&counter,foe.thunder&&counter,r.spells>=2,false][r.n-1])r.seal=true
 afterHand(r,h,m,k,events);const src=r.active;r.turn++
 if(r.secret&&(!living(r.e).length||!living(r.p).length)){r.phase=living(r.p).length?'trainwon':'trainlost'}
 else if(!living(r.e).length)win()
 else if(!living(r.p).length){r.phase='loss';S.rounds++}
 else{
  if(!r.e[r.target].hp)r.target=1-r.target
  if(!ready().length){r.used=[];r.rotated=false}
  r.active=[2,1,0].find(i=>ready().includes(r.p[i]))
 }
 return {k,src,to,foe,m,events,cut}
}
function gain(id){if(!S.owned.includes(id))S.owned.push(id)}
function recover(amount){
 S.run.p.forEach(a=>{a.max=maxLife(a.id);a.hp=Math.min(a.max,a.hp+amount)})
}
function win(){
 const r=S.run
 S.top=Math.max(S.top,r.n)
 if(r.n===2)r.seal=r.turn<=4
 if(r.n===8)r.seal=living(r.p).length===3
 if(r.seal&&!S.stamps.includes(r.n)){r.fresh=true;S.stamps.push(r.n);S.stars++}
 const reward=(r.seal?6:0)+9+r.n+(r.risk?16:0)+(boss(r.n)?9:0)
 r.reward=reward;S.gold+=reward;S.stars+=r.risk?2:1
 r.p.forEach(a=>S.bond[a.id]=(S.bond[a.id]||0)+1)
 r.guest=r.e.map(a=>a.id).find(id=>!S.owned.includes(id))??shuffle([...Array(36).keys()].filter(id=>!S.owned.includes(id)))[0]??-1
 if(r.guest>=0)gain(r.guest)
 recover(1);r.phase=r.n===8?'victory':'rest'
 if(r.n===8){let end=Number(r.song>=r.fire);if(!S.ends.includes(end))S.ends.push(end);S.won++;S.rounds++}
 r.choices=shuffle([...Array(8).keys()].filter(i=>!relic(i))).slice(0,2);r.picked=false;r.shop=false;fieldWin(r);r.first=false
}
function claim(i){
 const r=S.run;if(r.phase!=='rest'||r.picked||!(r.choices.includes(i)||i===-1))return false
 r.picked=true;if(i===-1)recover(5);else{if([1,2].includes(i))grow(6);r.relics.push(i);if(i===4)recover(3)}
 return true
}
function buy(n){
 const r=S.run;if(r.phase!=='rest'||r.shop||S.gold<20||![0,1].includes(n))return false
 S.gold-=20;r.shop=true
 if(n)r.energy=5;else{recover(4);r.p.forEach(h=>{if(nature(h.id)===0)h.hp=Math.min(h.max,h.hp+2)})};return true
}
function trade(id,index){
 const r=S.run;if(!S.owned.includes(id)||r.p.some(a=>a.id===id)||!r.p[index]||!(r.phase==='rest'||r.phase==='fight'&&!r.turn))return false
 let item=hero(id);item.hp=Math.min(r.p[index].hp,item.max);r.p[index]=item;return true
}
