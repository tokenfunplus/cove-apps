"use strict";
const host=window.cove,head=$('#head'),deck=$('#deck'),veil=$('#veil'),party=$('#party')
const schema=[[{sql:'CREATE TABLE pocket(id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL)'}]]
let rev=0,saveChain=Promise.resolve(),stale=false,offline=false,opened='',viewId=0,timer=0,proposal=null,requesting=false,inspectTab='log',focusReturn=null,booted=false
const cap=k=>!!host?.supports?.(k)
const esc=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const img=(id,cls='')=>'<img class="'+cls+'" draggable="false" alt="" src="s'+id+'.webp">'
const heart='<svg viewBox="0 0 26 23"><path d="M13 21Q-3 10 2 4Q7-2 13 4Q19-2 24 4Q29 10 13 21Z" fill="currentColor" stroke="#301a1d" stroke-width="2"/><circle cx="7" cy="6" r="2" fill="#fff7d9"/></svg>'
const lantern='<svg viewBox="0 0 36 39" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.2"><path d="M4 7q14-6 28 0v3H4zM8 14h20l-2 11H10zM9 30h18M12 35h12M12 13V9m12 4V9m-9 5v10m6-10v10"/></svg>'
const btn=(a,t,cls='',off=false)=>'<button type="button" class="btn '+cls+'" data-a="'+a+'" '+(off?'disabled':'')+'>'+t+'</button>'
const coins=n=>'<span class="money"></span> '+n
const line=(k,v)=>'<div class="line"><b>'+k+'</b><span class="grow">'+v+'</span></div>'
const opts=()=>tr('旅途设置','旅の設定','Travel settings')
function tip(msg,duration=2500){
 clearTimeout(timer);let n=$('#notice');n.textContent=msg;n.classList.add('visible');timer=setTimeout(()=>n.classList.remove('visible'),duration)
}
function save(){
 if(stale||offline||!booted)return
 const data=JSON.stringify(S)
 if(!host){try{localStorage.setItem('yokaiPocket1',data)}catch{tip(tr('仅本次游玩','今回のみ保存','Session only'))}return}
 saveChain=saveChain.then(async()=>{
  if(stale||offline)return
  const ans=rev?await host.sql.execute('UPDATE pocket SET state=?,rev=rev+1 WHERE id=1 AND rev=?',[data,rev]):await host.sql.execute('INSERT OR IGNORE INTO pocket(id,rev,state) VALUES(1,1,?)',[data])
  if(ans.changes!==1)throw Error('Revision changed')
  rev++
 }).catch(()=>{stale=true;syncNotice()})
}
function syncNotice(){
 if(stale||offline){
  locked=true
  panel('sync',tr('夜行暂停','一時停止','Night paused'),'<p>'+ (offline?tr('等待 Mac 重新连接','Mac に再接続してください','Waiting for the Mac to reconnect.'):tr('存档有变动或暂时无法写入。重新读取后继续。','セーブを再読み込みしてください。','The save changed or could not be written. Reload to continue.'))+'</p>'+btn('reload',tr('重新读取','再読込','Reload'),'primary',offline),true,false)
 }
}
async function init(){
 const lang=navigator.language.startsWith('zh')?0:navigator.language.startsWith('ja')?1:2
 seedGame(lang);S.motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 try{
 if(host){
  await host.ready
  host.ui.onContextChange(ctx=>{let was=offline;offline=!!ctx.phone&&ctx.connected===false;if(was!==offline){if(!offline)stale=true;syncNotice()}})
  if(host.ui.getContext?.().connected===false&&host.ui.getContext().phone){offline=true;return syncNotice()}
  await host.sql.migrate(schema)
  const rows=await host.sql.query('SELECT rev,state FROM pocket WHERE id=1')
  if(rows?.[0]){rev=rows[0].rev;S=JSON.parse(rows[0].state)}
 }else{try{let raw=localStorage.getItem('yokaiPocket1');if(raw)S=JSON.parse(raw)}catch{}}
 upgrade();systems();booted=true;fit();render()
 }catch(error){stale=true;syncNotice()}
}
function skill(id){return spellNames[S.lang][id]}
function skills(id){
 return tr(['伤害 2，全队回复 4','伤害 7，普攻额外 +1','伤害 4，格挡 5，防御额外 +2','伤害 4，取消敌人行动','全体伤害 4','伤害 9，消耗 1 生命，至少保留 1'],['2 ダメージ、全員を 4 回復','7 ダメージ、通常攻撃 +1','4 ダメージと防御 5、守り +2','4 ダメージ、敵の行動を阻止','敵全体に 4 ダメージ','9 ダメージ、HP を 1 消費、最低 1'],['Hit 2, heal the party 4','Hit 7. Normal attacks gain 1','Hit 4 and block 5. Guard gains 2','Hit 4 and cancel the enemy action','Hit every foe for 4','Hit 9, lose 1 HP. Never fatal'])[schools[id]]
}
const guide=()=>tr('战斗指南','戦い方','How to play')
function moveTitle(k,id=S.run.p[S.run.active]?.id){return [tr('疾风','疾風','Gust'),tr('守护','守り','Guard'),skill(id)][k]}
function hint(k){
 let r=S.run,a=r.p[r.active],m=moveInfo(k)
 const brief=k===0?tr('对目标造成 '+m.hit+' 伤害，灵力 +1。','敵に '+m.hit+' ダメージ、霊力 +1。','Deal '+m.hit+' to the target. Gain 1 spirit.'):k===1?r.lastGuard?tr('不能连续防御。试试灵术。','連続防御は不可。','Cannot guard twice in a row.'):tr('全队格挡 '+m.block+'，反伤并回复 2 灵力。','全員を '+m.block+' 守り反撃。霊力 +2。','Block '+m.block+' for allies, counter and gain 2 spirit.'):(m.duet?tr('合奏 ','合奏 ','Duet '):'')+tr('伤害 ','威力 ','Hit ')+m.hit+(m.heal?'　♥ +'+m.heal:'')+(m.block?'　⬡ '+m.block:'')+(m.aoe?tr(' · 全体',' · 全体',' · All'):'')+(m.stun?tr(' · 打断',' · 中断',' · Break'):'')+(m.refund?' · ◆ +1':'')
 const n=$('#hint');if(n)n.dataset.a='guide';if(n)n.innerHTML='<b>'+moveTitle(k)+'　'+(chain()?tr('连携 +2','連携 +2','Chain +2'):'')+'</b>'+brief
}
function goal(r){
 return tr(['反弹一次攻击','四手内获胜','先击倒赤鬼','完成三连携','反弹寒气','反弹天雷','施放两次灵术','全员存活通关'],['一度反撃','四手以内に勝利','赤鬼を先に倒す','三連携する','冷気に反撃','雷鳴に反撃','霊術を二度使う','全員生存で勝利'],['Counter once','Win in 4 moves','Defeat Oni first','Land a chain','Counter Chill','Counter thunder','Cast twice','All three survive'])[r.n-1]+(r.n===7?' '+Math.min(r.spells,2)+'/2':'')
}
function quest(r){
 return '<div class="questline">'+(r.seal?'✓ ':'◇ ')+tr('集印','御朱印','Stamps')+' '+S.stamps.length+'/8　<b>'+goal(r)+'</b>　'+(r.phase==='fight'?tr('胜利时达成额外得 6 金币，首次再得 1 星砂。','達成して勝利で 6 銭、初回は星砂 +1。','Win with this goal for 6 extra coins and 1 stardust on the first clear.'):r.seal?'+'+coins(6)+(r.fresh?'　✦ +1':''):tr('下次再试','また挑戦','Try next time'))+'</div>'
}
function omen(r){
 if(r.n===3&&r.e[1].hp)return tr('赤鬼存活时，稻荷每次只受 1 点直伤。先攻赤鬼或用反弹。','赤鬼がいると稲荷への直撃は 1。反撃は有効。','While Oni lives, Inari only takes 1 per direct hit. Attack Oni or counter.')
 if(r.n===5)return tr('寒气命中会夺走 2 点灵力。守护可以阻挡。','冷気で霊力を 2 失う。守りで防げる。','Chill steals 2 spirit on hit. Guard to prevent it.')
 if(r.n===6&&r.e[0].hp)return tr('雷太鼓每 4 手发动一次全队雷击。为它留好守护。','雷太鼓は 4 手ごとに全体攻撃。守りを残そう。','Raiden strikes everyone every four turns. Save Guard for thunder.')
 if(r.n===8)return r.awake?tr('九尾觉醒，攻击变为群攻！','九尾覚醒。全体攻撃！','Awakened! Kyūbi now attacks everyone.'):tr('九尾初次倒下会觉醒。为第二阶段留好灵力。','九尾は一度復活する。霊力を残そう。','Kyūbi will rise once. Save spirit for its second form.')
 return ''
}
function render(){
 if(stale||offline)return syncNotice()
 const r=S.run
 document.body.classList.toggle('still',!S.motion)
 document.documentElement.lang=['zh-Hans','ja','en'][S.lang]
 if(r.phase==='trainwon'||r.phase==='trainlost')return trainReturn(r.phase==='trainwon');const src=(r.secret?'track':area(r.n))+'.webp'
 if(!$('#bg').style.backgroundImage.includes(src))$('#bg').style.backgroundImage='url('+src+')'
 const battle=r.phase==='fight',it=battle?intent():null
 const warningText=battle?(bossHint(r)||omen(r)):''
 const foeInfo=battle?'<button class="pill forecast" data-a="guide">'+img(it.foe)+'<span class="foetext">'+(it.chill?tr('寒气','冷気','Chill'):it.thunder?tr('天雷','雷鳴','Thunder'):it.heal?tr('回复','回復','Heal'):it.all?tr('群攻','全体','Sweep'):it.heavy?tr('重击','強打','Smash'):tr('攻击','攻撃','Hit'))+' '+it.power+'</span> <i>→</i> '+ (it.heal||it.all?tr('全体','全員','All'):img(r.p[it.slot].id))+'<span>?</span></button>':''
 head.innerHTML=(battle?'<button class="quest '+(r.seal?'sealed':'')+'" data-a="map">'+(r.seal?'✓ ':'◇ ')+goal(r)+'</button>':'')+(warningText?'<button class="omen" data-a="guide">'+warningText+'</button>':'')+'<button data-a="map" class="title"><img alt="" src="sign.webp"><span class="brand">'+lantern+'<strong>Yōkai Pocket<small>'+place(r.n)+'　'+r.n+'/8'+(r.hard?' ★':'')+'</small></strong></span></button>'+foeInfo+'<div class="top"><button data-a="wallet" class="coin">'+coins(S.gold)+'</button><button data-a="pause" aria-label="'+opts()+'"><img src="pause.webp" alt=""></button></div><button aria-label="'+tr('图鉴','図鑑','Journal')+'" class="journal" data-a="log"><img src="book.webp" alt=""></button>'
 if(battle)head.innerHTML+='<button class="duet '+(r.spark===3?'lit':'')+'" data-a="pairs">'+tr('合奏','合奏','Duet')+' '+('✦'.repeat(r.spark)+'✧'.repeat(3-r.spark))+'</button>'
 if(battle)head.innerHTML+='<div class="launchers"><button data-a="map">'+titleMap()+'</button><button data-a="yard">'+courtyard()+'</button></div>'
 world.classList.toggle('awakened',!!r.awake);if(!battle){party.innerHTML=deck.innerHTML='';actors=[];return endPanel()}
 let markup=''
 for(const [s,side] of [['p',r.p],['e',r.e]])side.forEach((a,i)=>{
  const ally=s==='p',j=ally?i:i+3,x=spots[j],active=ally&&r.active===i,dead=!a.hp
  const size=[12.5,14,16.45,14.45,16.2][j]+(a.big?3.6:0)
  const count=Math.min(7,a.max),selected=ally?active:r.target===i
  const hp='<span class="bar">'+heart+'<span class="meter">'+Array.from({length:count},(_,p)=>'<i class="pip '+(p>=Math.ceil(a.hp*count/a.max)?'empty':'')+'"></i>').join('')+'</span>'+a.hp+'</span>'
  const warning=ally&&!it.heal&&(it.all||it.slot===i)
  const used=ally&&r.used.includes(a.id)
  let above=warning?'<span class="mark warn">−'+it.power+'</span>':!ally&&it.idx===i?'<span class="mark">'+(it.heal?'✚':it.all?'✴':'⚔')+' '+it.power+'</span>':used?'<span class="mark">✓</span>':''
  markup+='<button data-a="'+s+i+'" id="'+s+i+'" title="'+nm(a.id)+' '+a.hp+'/'+a.max+'" aria-pressed="'+selected+'" class="fighter '+(ally?'':'enemy ')+(selected?(ally?'active':'target'):'')+(used?' used':'')+(dead?' dead':'')+'" style="--x:'+x[0]+'%;--foot:'+(100-x[1])+'%;--w:'+size+'cqw;--h:'+size+'cqw" '+(dead?'tabindex="-1" aria-hidden="true"':'aria-label="'+nm(a.id)+' '+a.hp+'/'+a.max+'"')+'>'+spriteSet(a.id,!ally)+''+above+hp+'</button>'
 })
 party.innerHTML=markup;decorate();actors=[...party.querySelectorAll('.fighter:not(.illusion) .body')]
 const h=r.p[r.active],gems='<span class="gems">'+Array.from({length:5},(_,i)=>'<i class="'+(i<r.energy?'lit':'')+'"></i>').join('')+'</span>'
 showArc=r.spark===3&&r.energy>=cost()?2:(it.heavy||it.chill||it.all)&&!r.lastGuard&&!it.heal?1:0
 deck.innerHTML='<div class="skill"><button class="status" data-a="guide"><div>'+nm(h.id)+' '+gems+'</div><small>'+(chain()?tr('三连携 +2','三連携 +2','Chain +2'):tr('灵力 ','霊力 ','Spirit ')+r.energy+'/5')+' · '+tr('第','第','Turn ')+(r.turn+1)+tr('手','手','')+'</small></button><button class="pill rotate" aria-label="Rotate" title="'+tr('轮换站位','交代','Rotate positions')+'" data-a="rotate" '+(r.rotated||living(r.p).length<2?'disabled':'')+'>⟳</button></div><div class="moves">'+['wind','guard','flame'].map((icon,k)=>{
 const m=moveInfo(k)
 return '<button class="card '+(k===2&&r.spark===3?'duetReady ':'')+(k===showArc?'focus':'')+'" data-a="m'+k+'" aria-label="'+moveTitle(k)+'" '+(k===1&&r.lastGuard||k===2&&r.energy<cost()?'disabled':'')+'><img src="'+icon+'.webp" alt=""><span class="label">'+moveTitle(k)+'</span><span class="num">'+(k===2?'◆ '+cost():k===0?'✧ '+m.hit:'⬡ '+m.block)+'</span></button>'
 }).join('')+'</div><button id="hint" data-a="guide"></button>'
 for(let el of document.querySelectorAll('.card'))el.onmouseenter=el.onfocus=()=>{if(!locked){let k=+el.dataset.a[1];showArc=k;hint(k);for(let x of document.querySelectorAll('.card'))x.classList.toggle('focus',x===el)}}
 if(r.spark===3&&linkIndex()>=0)$('#hint').innerHTML='<b>'+comboName(linkIndex())+'</b>'+comboEffect(linkIndex());else if(S.learn&&!r.turn&&r.n===1)$('#hint').innerHTML='<b>'+tr('第一手','最初の一手','First move')+'</b>'+tr('点「守护」反弹重击。点伙伴换人，点敌人锁定。','守りで反撃。仲間と標的をタップ。','Guard the smash. Tap an ally or foe to switch.')
 else if(!r.turn&&!warningText){
 $('#hint').innerHTML='<b>'+nm(chapters[r.n-1][0])+'</b>'+chapters[r.n-1][S.lang+1]
 $('#hint').dataset.a='tales'
 }else hint(showArc)
}
function panel(name,title,html,narrow=false,close=true){
 if(veil.hidden)focusReturn=document.activeElement
 opened=name;veil.hidden=false;$('#stage').inert=true
 veil.innerHTML='<section class="panel '+(narrow?'narrow':'')+'" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1"><div class="heading"><h2 id="dialog-title">'+title+'</h2>'+(close?'<button data-a="close" aria-label="Close">×</button>':'')+'</div>'+html+'</section>'
 veil.firstElementChild.focus({preventScroll:true})
}
function dismiss(){
 if(stale||offline)return syncNotice()
 opened='';veil.innerHTML='';veil.hidden=true;$('#stage').inert=false
 focusReturn?.focus?.({preventScroll:true})
}
function back(){
 if(opened==='sync'||requesting)return
 if(['store','guests','album'].includes(opened))return yard();if(opened==='profile')return journal(inspectTab)
 if(opened!=='end'){proposal=null;dismiss();render()}
}
function relicData(){
 const fix=tr(['风切','铜镜','蓝灯','花结','赤绳','先手','月石','纸鹤'],['風切','銅鏡','青灯','花結び','赤い紐','先手','月石','折り鶴'],['Gale','Mirror','Beacon','Blossom','Cord','Ambush','Moonstone','Crane'])
 return fix.map((name,i)=>[name,tr(['疾风伤害 +1','守护格挡 +2，可多反弹 1','开战灵力 +2','三连携全队回复 2','全员生命上限 +3','首手疾风额外 +2','灵术只需 2 灵力','每战全灭后前排复活一次'],['疾風 +1','防御 +2、反撃 +1','開幕霊力 +2','三連携で全員を 2 回復','最大 HP +3','初手の疾風 +2','霊術の消費が 2','全滅時に一度だけ復活'],['Gust deals 1 more','Guard +2, counter +1','Start with 2 more spirit','Chain heals everyone 2','Max HP +3','Opening Gust +2','Spells cost 2 spirit','Revive front ally once per fight'])[i]])
}
function guidePanel(){
 panel('guide',guide(),'<div class="frame">'+elementsText()+'</div>'+quest(S.run)+'<div class="frame"><b>'+tr('合奏','合奏','Duet')+' '+S.run.spark+'/3</b><p>'+tr('反击、打断或三连携每手最多点亮一颗星。满星时下一次灵术自动合奏。','反撃、中断、三連携で一手につき星が一つ点灯。満タンで次の霊術は合奏になる。','A counter, interrupt or chain lights one star per turn. With three stars your next spell becomes a Duet.')+'　✧ +'+(2+S.run.fire)+'　♥ +'+(1+S.run.song)+'</p></div>'+(omen(S.run)?'<div class="frame"><b>'+omen(S.run)+'</b></div>':'')+[
 tr('上方显示敌人的下一招和目标。点亮着的伙伴选择行动者，点敌人锁定。先击倒准备出手的敌人，就能打断这一击。','上に敵の予告と標的。仲間と敵を選び、行動する敵を先に倒せば攻撃を中断できます。','The top shows who acts next and their target. Tap a ready ally and a foe. Defeat the acting foe to interrupt its move.'),
 tr('每出一招，敌人回应一次。队友每轮各出手一次，第三名行动者获得 +2。⟳ 每轮可免费轮换站位一次，替同伴承受攻击。','一手ごとに敵も行動。各仲間は一巡に一度、三人目は +2。⟳ で一巡に一度だけ位置を交換。','A foe responds after each move. Allies act once per round. The third gets +2. Rotate once per round for free to change who takes the hit.'),
 tr('疾风积攒 1 灵力。守护为全队抵挡这一次伤害，反弹最多 4 点并积攒 2 灵力，不能连用。敌人从第 14 手起逐渐增强。','疾風で霊力 +1。守りで全員を守り、最大 4 反撃、霊力 +2。連続使用不可。','Gust earns 1 spirit. Guard protects all, reflects up to 4 and earns 2. No consecutive guards. Foes grow stronger from turn 14.'),
 tr('蓝火消耗灵力发动专属技能。每站胜利后全队回复 1 并结缘。每四场胜利升阶，最多三阶。','青い炎で霊術。勝つと全員 HP +1、絆 +1。4 勝で昇級、最大三段。','Blue fire spends spirit on a signature spell. Each win heals 1 and adds a bond. Four bonds add a rank, up to three.')
 ].map(s=>'<p>'+s+'</p>').join('')+'<div class="frame">'+S.run.p.map(h=>line(nm(h.id),skill(h.id)+' · '+skills(h.id))).join('')+'</div><div class="actions">'+btn('close',tr('继续','戻る','Back'),'primary')+'</div>')
}
function charm(i){
 const color=['#145b83','#356f74','#904b2c','#114776','#ac3652','#9a292f','#b7502c','#584486','#5b7888'][i+1]
 const design=[
 'M15 39 Q30 49 45 39 Q40 53 30 52 Q20 53 15 39 M21 36 C15 30 27 28 21 23 M30 36 C24 30 36 27 30 22 M39 36 C33 30 45 28 39 23',
 'M15 33H35C47 33 41 20 35 25L33 28 M17 38H41C49 38 45 30 43 32 M21 43H33C44 43 37 55 31 48',
 'M30 22L44 35 30 50 16 35Z M30 28L38 35 30 43 22 35Z M16 26V20M13 23H19 M42 48V44 M40 46H44',
 'M23 23H37 M21 27H39Q48 37 39 45H21Q12 37 21 27 M25 28Q20 37 25 44 M35 28Q40 37 35 44 M24 48H36 M30 48V53',
 'M30 40C11 61 10 35 22 35C5 27 27 16 27 29C27 11 45 28 36 32C55 25 45 49 36 40C48 52 22 58 30 40Z M30 33A3 3 0 1 1 29.9 33',
 'M17 47 C47 24 14 17 20 34C24 42 43 45 43 33C43 22 33 26 30 36L43 48 M15 43L20 50 M40 51L45 44',
 'M21 36A9 9 0 1 0 39 36A9 9 0 1 0 21 36 M30 20V23 M30 49V52 M14 36H17 M43 36H46 M18 24L21 27 M39 45L42 48 M42 24L39 27 M21 45L18 48',
 'M31 23 A14 14 0 1 0 44 40 A13 13 0 0 1 31 23 M39 23L41 28 45 30 41 31 39 36 37 31 33 30 37 28Z',
 'M14 29L27 36 36 23 34 35 46 30 34 43 28 48 23 39 19 36 16 37 19 33 24 36 31 42 34 35'
 ][i+1]
 return '<svg aria-hidden="true" class="charm" viewBox="0 0 60 66" stroke="#ffda8c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M7 18L18 8H42L53 18V60H7Z" stroke="#281525" stroke-width="5" fill="'+color+'"/><path d="M8 18L18 8H42L52 18V60H8Z"/><path d="M11 19L20 11H40L49 19V57H11Z" stroke-width="1" stroke-dasharray="2 2"/><path d="M30 14Q15 15 18 6T30 14Q45 15 42 6T30 14L23 19M30 14L37 19" stroke="#ff8d62" stroke-width="3"/><circle cx="30" cy="13" r="3" fill="#f65237"/><path d="'+design+'"/></svg>'
}
