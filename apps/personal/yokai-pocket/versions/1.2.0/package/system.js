"use strict"
const words=(a,b,c)=>tr(a,b,c).split('|')
const pairs=[[0,2],[1,8],[6,5],[12,7],[17,35],[1,2],[0,1],[3,4],[13,25],[14,24],[30,31],[19,34]]
const comboName=i=>words('雨中茶会|月下追影|雷鸣水阵|冰火双生|百鬼天翔|猫伞回旋|暖爪抹茶|迷灯幻梦|潮汐鸣铃|天狗乱舞|时镜倒流|满天星愿','雨の茶会|月影|雷水陣|氷と炎|天翔|猫傘|抹茶の爪|夢灯り|潮騒|天狗舞|逆時計|星の願い','Rain Tea|Moon Chase|Thunder Pool|Icefire|Sky Parade|Paw Spin|Matcha Paw|Dreamlight|Sea Song|Wind Dance|Rewind|Star Wish')[i]
const comboEffect=i=>words('全队回复 3|追击 5|群攻并打断|冰火群攻|全体伤害 +4|格挡 +4|回复 2 灵力|打断并回复 2|群攻回复 2|追击 4|打断并回灵|全队回复 5','全員回復 3|追撃 5|全体と中断|全体攻撃|全体 +4|防御 +4|霊力 +2|中断と回復 2|全体と回復 2|追撃 4|中断と霊力|全員回復 5','Heal all 3|Hit +5|Sweep and stun|Icefire sweep|Sweep +4|Guard +4|Spirit +2|Stun and heal 2|Sweep and heal 2|Hit +4|Stun and spirit|Heal all 5')[i]
const elm=[1,3,1,4,0,2,1,0,4,0,2,1,1,1,3,4,4,0,0,4,3,2,0,1,3,3,3,4,4,0,2,4,4,3,2,0]
const elName=id=>words('火|水|雷|风|灵','火|水|雷|風|霊','Fire|Water|Bolt|Wind|Soul')[elm[id]]
const nature=id=>S.home.temper[id]
const temper=id=>words('贪吃 · 食物 +2|胆小 · 濒危闪避|好胜 · 击倒后 +1|慵懒 · 每三手回复|好奇 · 探索额外金币','食いしん坊 · 食事 +2|臆病 · ピンチで回避|負けず嫌い · 撃破後 +1|のんびり · 3 手で回復|好奇心 · 探索報酬','Hungry · food +2|Timid · low HP dodge|Proud · +1 after KO|Sleepy · heal every 3|Curious · extra loot')[nature(id)]
function systems(){
 S.home??={temper:shuffle(Array.from({length:36},(_,i)=>i%5)),placed:{0:[27,55],1:[65,68],2:[89,49]},season:0,food:5,friends:[0,1,2],fond:{},touch:{},styles:{},look:{},evo:{},evolved:{},progress:{},shots:[],stories:[],found:[],laps:0}
 S.timing??=false
 const r=S.run;r.visits??={};r.counters??=0;r.drum??=0;r.nine??=9
}
const evolved=i=>!!S.home.evolved[i]
const evoIds=[0,1,2,3,6,12]
const evoTitle=id=>words('茶仙翁|月影猫又|千雨伞灵|梦境面灵|碧波河神|月雪姬','茶仙人|月の猫又|千雨傘|夢面|河の神|雪姫','Sage|Mooncat|Monsoon|Dream Mask|River King|Snow Queen')[evoIds.indexOf(id)]
const evoNeed=id=>[100,30,20,15,5,1][evoIds.indexOf(id)]
const evoDesc=id=>words('累计治疗|连携或参战追击|反弹攻击|打断敌人|收集水系御守|雪见汤自身无伤获胜','回復|連携と追撃|反撃|中断|水のお守り|雪見湯で無傷','HP restored|Chains or follow-ups|Counters|Interrupts|Water charms|Unhurt at Snow Baths')[evoIds.indexOf(id)]
function grow(id,n=1){const z=S.home.progress;z[id]=(z[id]||0)+n}
const linkIndex=(r=S.run)=>pairs.findIndex(pair=>pair.includes(r.p[r.active].id)&&pair.every(id=>r.p.some(a=>a.id===id&&a.hp)))
function enhance(k,m){
 let r=S.run,a=r.p[r.active],t=r.e[r.target],e=elm[a.id]
 if(k!==1&&a.proud)m.hit++
 if(k!==2)return m
 m.pair=m.duet?linkIndex():-1
 if(m.pair>=0){
 let i=m.pair;m.mate=r.p.findIndex(h=>h.id!==a.id&&pairs[i].includes(h.id))
 m.hit+=[0,5,0,2,4,0,0,0,0,4,0,0][i]
 m.heal+=[3,0,0,0,0,0,0,2,2,0,0,5][i]
 if([2,3,4,8].includes(i))m.aoe=true
 if([2,7,10].includes(i))m.stun=true
 if(i===5)m.block+=4
 if(i===6||i===10)m.refund+=2
 }
 if(evolved(a.id))m.hit+=2
 if(e===2&&(t.wet||r.n===6)){m.aoe=true;m.hit+=2;m.shock=true}
 if(e===3&&r.n===7)m.hit+=2
 if(e===4&&r.n===3)m.stun=true
 if(e===1&&r.n===4)m.heal+=2
 return m
}
function enchant(k,m,r,to,h,strike,mend){
 for(let [i,a] of r.e.entries()){
 if(a.burn>0){strike('e',i,1);a.burn--}
 if(a.wet>0)a.wet--
 if(!a.hp||k!==2||!m.aoe&&to!==i)continue
 switch(elm[h.id]){
 case 0:a.burn=2;break
 case 1:a.wet=3;a.burn=0;break
 case 2:if(m.shock)a.wet=0;break
 case 3:strike('e',i,1);break
 case 4:if(a.hp<=3)m.stun=true
 }
 }
 if(k===2&&elm[h.id]===1)mend('p',r.active,1)
 if(k!==1)h.proud=false
 if(nature(h.id)===2&&r.kills>r.before)h.proud=true
 if(r.turn%3===2)r.p.forEach((v,i)=>{if(nature(v.id)===3)mend('p',i,1)})
}
function afterHand(r,h,m,k,events){
 const block=events.some(e=>e.kind==='counter')
 if(block){r.counters++;if(h.id===2)grow(2)}
 if(h.id===0)grow(0,events.reduce((s,e)=>s+(e.side==='p'&&e.kind==='heal'?-e.d:0),0))
 if(h.id===3&&events.some(e=>e.kind==='stop'))grow(3)
 if((m.boost||m.duet||k===2&&h.id===1)&&r.p.some(h=>h.id===1&&h.hp))grow(1)
 if(r.n===3&&r.e[1].hp)r.anger=Math.min(3,(r.anger||0)+1)
 if(r.n===8)r.nine=r.awake?Math.ceil(3*r.e[0].hp/r.e[0].max):3+Math.ceil(6*r.e[0].hp/r.e[0].max)
 r.echo=k
}
function rewardStyle(id,type){
 if(id==null||id<0)return
 let set=S.home.styles[id]??=[]
 if(!set.includes(type))set.push(type)
}
function fieldWin(r){
 const g=S.home
 g.laps++;g.food+=2
 if(r.n===4&&r.p.some(a=>a.id===12&&!a.wounded))grow(12)
 if(r.seal&&r.guest>=0)rewardStyle(r.guest,1)
 if(r.risk)rewardStyle(r.p[g.laps%3].id,2)
 if(r.n===8)r.p.forEach(a=>rewardStyle(a.id,3))
 if(r.n===6||r.n===4)grow(6)
}
const costume=(id)=>S.home.look[id]||0
function face(id,cls='',pose='s'){
 const evo=evolved(id),index=evoIds.indexOf(id)
 return '<img class="'+cls+' dye'+costume(id)+'" alt="" draggable="false" src="'+artURL((evo?'ev'+index:pose+id)+'.webp')+'">'
}
function appearance(id){
 let z=S.home,unlocked=[0,...(z.styles[id]||[])]
 const skins=words('原色|异色|夜光|祭典','通常|色違い|夜光|祭り','Original|Rare|Glow|Festival')
 let html='<div class="frame center"><b>'+elName(id)+' · '+temper(id)+'</b><div class="actions">'+skins.map((s,i)=>btn('skinset:'+i,s,costume(id)===i?'primary':'',!unlocked.includes(i))).join('')+'</div><small>'+tr('集印招募得异色，险路得夜光，通关得祭典。','御朱印で色違い、険路で夜光、踏破で祭り。','Stamp recruits, wild paths and clears unlock styles.')+'</small>'
 if(evoIds.includes(id))html+='<div class="actions">'+btn('rise',evoTitle(id)+' · '+(z.evo[id]?(evolved(id)?tr('还原','戻す','Revert'):tr('进化','進化','Evolve')):evoDesc(id)+' '+Math.min(z.progress[id]||0,evoNeed(id))+'/'+evoNeed(id)),'primary',!z.evo[id]&&!(z.progress[id]>=evoNeed(id)))+'</div>'
 return html+'</div>'
}
function harmony(){
 panel('duos',tr('双人合奏','二人合奏','Duets'),'<p>'+tr('反击、打断或三连携积攒星星。满三颗后，点选组合中的伙伴施放灵术。若匹配多组，按下表优先。','反撃、中断、三連携で星を集め、星三つでペアの一人が霊術を使う。表の順で優先。','Counter, interrupt or chain to fill three stars. Cast with a paired ally. First matching pair wins.')+'</p><div class="duoGrid">'+pairs.map(([a,b],i)=>'<button class="frame" data-a="duopreview:'+i+'"><div>'+face(a)+face(b)+'</div><b>'+comboName(i)+'</b><br>'+nm(a)+' × '+nm(b)+'<br><small>'+comboEffect(i)+'</small></button>').join('')+'</div>')
}
function bossHint(r){
 if(r.secret)return tr('百目鬼模仿上一手。疾风触发追击，守护使它回血，灵术招来群攻。','百目が前の手を模倣する。疾風で追撃、守りで回復、霊術で全体。','The Watcher echoes Gust with a hit, Guard with a heal and spells with a sweep.')
 if(r.n===3&&r.e[1].hp)return tr('赤鬼怒气 ','怒り ','Rage ')+(r.anger||0)+'/3 · '+tr('先破赤鬼，稻荷的真身有金印。','赤鬼を先に倒す。稲荷の本体は金印。','Defeat Oni first. Gold marks the real fox.')
 if(r.n===8&&r.e[0].hp)return '✦ '+r.nine+'/9 '+tr('尾 · 六尾群攻，三尾复生，末尾狂暴','尾 · 六で全体、三で復活、最後に激怒','tails · sweep at six, revive at three, rage at one')
 return ''
}
function timedGuard(){
 return new Promise(done=>{
 let n=document.createElement('button'),t=performance.now(),answered=false
 n.className='timing';n.innerHTML='<span>'+tr('金环重合时点按','輪が重なる時にタップ','Tap when rings meet')+'</span><i></i>'
 if(intent().thunder){for(let j=0;j<4;j++)note(j===3?66:48,.2,.27,j*.32)}document.body.append(n)
 let finish=grade=>{if(answered)return;answered=true;n.remove();document.removeEventListener('keydown',press);done(grade)}
 let hit=()=>{let d=Math.abs(performance.now()-t-960);finish(d<105?2:d<250?1:0)}
 function press(e){if(e.code==='Space'||e.key==='2'){e.preventDefault();hit()}}
 document.addEventListener('keydown',press);n.onpointerdown=e=>{e.preventDefault();hit()};setTimeout(()=>finish(0),1410)
 })
}
