'use strict'
const init=()=>({pos:0,started:false,part:0,fragments:[],clues:[],talk:[],proof:[],code:false,ends:[],hints:0,asked:[],order:false,solved:false,solved2:false})
let S,zoom=false,conceal=false,pins=[],choosing=0,questions=[],timeStack=[],prior=-1,morseReturn=false
const add=(a,n)=>{if(!a.includes(n))a.push(n)},found=i=>S.clues.includes(i),save=()=>db.save(S),b=(a,s,c='soft')=>button(a,s,c),p=s=>'<p class="note">'+s+'</p>',tag=s=>'<div class="flag">'+s+'</div>',row=s=>'<div class="row">'+s+'</div>',stack=s=>'<div class="stack">'+s+'</div>'
const seq=(k,n)=>Array.from({length:n},(_,i)=>i+k),carOf=k=>Math.floor(k/4),clueList=()=>seq(S.part*12,12).filter(found),linksHere=()=>seq(S.part*3,3),heard=i=>S.talk.includes(S.part*6+i),asked=i=>S.asked.includes(S.part*6+i)
const solved=()=>S.part?S.solved2:S.solved
const icons={
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3 M12 17h.1',
 menu:'M3 6h18M3 12h18M3 18h18',people:'M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1.5 20c0-9 13-9 13 0zM15 4a4 4 0 0 1 0 7m2 3q5 1 5 6h-4',
 notes:'M5 3h15v18H5zM9 3v18M13 8h4m-4 4h3M3 7h3m-3 5h3m-3 5h3',
 board:'M12 2l4 4-4 4-4-4zM5 14l4 4-4 4-4-4zM19 14l4 4-4 4-4-4zM8 7l-3 7m11-7 3 7m-10 0h6',
 zoom:'M16 16l6 6M2 10a8 8 0 1 1 16 0 8 8 0 1 1-16 0M6 10h8M10 6v8',minus:'M16 16l6 6M2 10a8 8 0 1 1 16 0 8 8 0 1 1-16 0M6 10h8',
 eye:'M1 12q11-16 22 0-11 16-22 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',next:'M2 12h19m-6-6 6 6-6 6',
 gem:'M12 1c0 7 4 11 11 11-7 0-11 4-11 11 0-7-4-11-11-11 7 0 11-4 11-11Z',
 check:'M4 12l5 5L20 6',map:'M3 4h18v14H3zM6 18v3m12-3v3M3 12h18M9 4v8m6-8v8'
}
const ico=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="'+(k==='gem'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const tool=(a,i,alt,on=false)=>button(a,ico(i),'tool'+(on?' on':''),alt)
const soundButton=()=>tool('sound',muted?'mute':'sound',muted?T('Enable audio','开启声音','音を出す'):T('Mute','静音','消音'),!muted).replace('<button','<button id="sound"')
const crest='<svg class="crest" viewBox="0 0 250 54" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 15h92l32 32 32-32h92M28 22h62l25 25m20 0 25-25h62M48 29h40l17 17m40 0 17-17h40M104 1l21 38 21-38m-21 0v38M114 3l11 36 11-36"/><path d="M102 22l23-20 23 20M112 32l13-12 13 12"/></svg>'
const art=k=>'<div class="exhibit" style="background-image:url(ex'+carOf(k)+'.webp);background-position:'+(k%2?100:0)+'% '+(k%4>1?100:0)+'%"></div>'
const face=i=>'<img class="portrait" alt="" src="guest'+i+'.webp">'
const talkLabel=()=>T('Interviews','问讯','聞き込み'),clueLabel=()=>T('Evidence','物证','証拠'),linkLabel=()=>T('Deduce','推理','推理'),goBoard=()=>b('board',linkLabel()),back=()=>T('Back','返回','戻る'),nextPart=()=>T('Chapter II · The second voice','第二章 · 第二声部','第二章 · もう一つの声')
function panel(name,content,cls=''){
 const d=$('#box');d.className=cls
 box(name,content)
 d.setAttribute('aria-label',name)
 if(closingTheme&&cls!=='finale')mix(false)
}
$('#box').addEventListener('close',()=>{if(!$('#box').open){$('#box').replaceChildren();if(closingTheme)mix(false)}})
function render(){
 const active=S.started,j=active?S.pos:6,loc=locations(),spots=seq(4*j,4),base=S.part*3,changed=prior!==j
 const controls='<header>'+(active?'<div class="station">'+b('case','<span>'+(S.part?'II':'I')+'</span><strong>'+loc[j]+'</strong><small>'+spots.filter(found).length+' / 4</small>','stationBtn')+'</div>':'')+'<div class="tools">'+
 (active?tool('zoom',zoom?'minus':'zoom',T('Zoom','缩放','拡大'),zoom)+tool('eye','eye',T('Show or hide markers','显示或隐藏线索','目印の表示'),conceal)+tool('help','help',T('Hint','提示','ヒント')):'')+soundButton()+b('language',L(),'tool lang')+(active?tool('case','menu',T('Case file','案卷','事件簿')):'')+'</div></header>'
 const cover='<section class="title">'+crest+'<h1>Blackwood<span>Express</span></h1><div class="name">'+T('THE ALPINE MYSTERIES','黑 木 特 快','ブラックウッド急行')+'</div>'+b('begin',(S.clues.length||S.talk.length?T('Continue','继续调查','調査を続ける'):T('Board the train','登上列车','列車に乗る'))+ico('next'),'start')+'<div class="year">ALPINE LINE　◆　1936</div></section>'
 const nav='<footer><nav class="cars">'+seq(base,3).map(i=>b('car'+i,'<span>0'+(i+1)+'</span>'+loc[i],i===j?'current':'')).join('')+'</nav><nav class="book">'+[['people',talkLabel(),cast().filter(heard).length,4],['notes',clueLabel(),clueList().length,12],['board',linkLabel(),linksHere().filter(i=>S.proof.includes(i)).length,3]].map(([a,label,n,max])=>b(a,ico(a)+label+'<small>'+n+'/'+max+'</small>',n===max?'done':'')).join('')+'</nav></footer>'
 const markerName=k=>found(k)?facts()[k][0]:({4:T('Luggage lock','行李箱锁','鞄の鍵'),5:T('Sheets','散落的乐谱','楽譜'),10:T('Mail safe','邮务保险柜','郵便金庫'),13:T('Piano','钢琴','ピアノ'),14:T('Gramophone','唱机','蓄音機'),18:T('Developing tray','显影盘','現像皿'),20:T('Player','放音机','再生機'),23:T('Brake handle','紧急拉手','非常取っ手')})[k]||facts()[k][0]
 const markers=active?spots.map(k=>button('find'+k,ico(found(k)?'check':'gem')+'<span>'+markerName(k)+'</span>','hot'+(found(k)?' found':''),markerName(k)).replace('<button','<button style="left:'+coords[k][0]+'%;top:'+coords[k][1]+'%;--delay:-'+(k%4)*.68+'s"')).join(''):''
 const app=$('#app')
 app.className=(active?'game':'cover')+(conceal?' clean':'')+(zoom&&active?' zoomed':'')
 if(changed){
 app.innerHTML='<div id="artboard"><div class="room"><img class="view" alt="" src="'+rooms[j]+'.webp"><canvas id="weather" width="1280" height="720"></canvas><div class="points"></div></div></div><div id="hud"></div>'
 app.style.setProperty('--scenery','url('+rooms[j]+'.webp)')
 prior=j;film(j)
 }
 $('#hud').innerHTML=controls+(active?nav+(hunt?huntPanel(j):'')+b('panL','‹','edge west')+b('panR','›','edge east'):cover)
 $('.points').innerHTML=hunt&&active?hiddenObject(j):markers
 app.classList.toggle('hunt',hunt&&active);requestAnimationFrame(edges)
 $('.view').alt=active?loc[j]:'Blackwood Express'
 if(changed)centerRoom()
}
function centerRoom(){
 const v=$('#artboard')
 if(!v)return
 v.scrollTo((v.scrollWidth-v.clientWidth)/2,(v.scrollHeight-v.clientHeight)/2)
}
window.addEventListener('resize',centerRoom)
let drag
document.addEventListener('pointerdown',e=>{
 const v=e.target.closest('#artboard')
 if(!v||e.pointerType!=='mouse'||e.target.closest('button'))return
 drag=[e.clientX+v.scrollLeft,e.clientY+v.scrollTop,v];v.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{if(drag)drag[2].scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)})
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,()=>drag=null)
function goto(i){
 if(!Number.isInteger(i)||i<0||i>5||i>2&&!S.solved)return
 hunt=false;closeBox();S.pos=i;S.part=+(i>2);zoom=conceal=false;ping(196,.32);ping(294,.35,.12);render();centerRoom();save()
}
function briefing(){
 const a=S.part
 panel(title(),tag((a?'II · 02:15':'I · 23:17')+'　/　BLACKWOOD　1936')+p(intro())+
 '<div class="guide">'+T('Inspect the glints. Use the magnifier to zoom and drag. Show evidence during interviews, then connect clues in Deductions.','点击微光调查，用放大镜缩放并拖动查看。问讯时可以出示物证，进入推理页串联线索。','光を調べ、虫眼鏡で拡大してドラッグ。聞き込みで証拠を示し、推理でつなげます。')+'</div>'+
 bookMark()+row(b('close',T('Investigate','开始调查','調べる'),'primary')+b('record',T('Endings','结局册','結末集'))+b('home',T('Title','标题页','タイトル'))+b('reset',T('Restart','重新开始','最初から')))+
 (S.solved?stack(b(a?'car0':'car3',a?'← '+title(0):nextPart()+' →')):''),'brief')
}
function inspect(k,review=false){
 const gate={4:[0],5:[4],13:[12],18:[16,17],20:[13,22]}[k]?.find(i=>!found(i))
 if(gate!=null&&!found(k))return panel(T('A missing piece','还缺一条线索','足りない手掛かり'),p(({4:T('The key was last seen at dinner.','晚餐时有人在桌上见过钥匙。','夕食の時に鍵があった。'),5:T('Open the luggage on the shelf first.','先打开上方的行李箱。','まず荷棚の鞄を開ける。'),13:T('A musical lock. Find the greeting on the score.','琴盖里有机关。先看看琴谱上的问候。','音の鍵だ。譜面で挨拶を探そう。'),18:T('Check the exposure card and the test prints first.','显影前先核对相机的曝光卡与试印照。','露光表と試し焼きを先に確認しよう。'),20:T('You need both the cylinder and the speed instructions.','需要找回蜡筒，并确认转速指示。','蝋管と回転数の指示がいる。')})[k])+b('car'+carOf(gate),locations()[carOf(gate)]+' · '+facts()[gate][0],'primary'))
 if(k===5&&!found(5))return rubbing()
 if([10,13,18,20].includes(k)&&!found(k))return openPuzzle(k)
 if(!found(k)){add(S.clues,k);save();render();chime()}
 const [name,text]=facts()[k],w=cast().find(i=>follow()[i]===k&&!asked(i))
 panel(name,tag('Nº '+String(k+1).padStart(2,0)+'　/　'+locations()[carOf(k)])+art(k)+p(text)+row(
 (k===8&&!S.code?b('morse',T('Decode','译电','解読'),'primary'):'')+(w!=null?b('who'+w,T('Question ','询问 ','聞き込み ')+people()[w][0]):'')+
 (review?b('notes',back()):b('close',T('Continue','继续搜查','続ける'),'primary'))+goBoard()),'detail')
 if(k===20&&!muted)mix(true)
}
function solvedPuzzle(k){
 chime()
 if(k===8){S.code=true;save();panel(T('Decoded','电报已译出','解読成功'),tag('A　·　D　·　A')+p(T('Iris can now print Ada’s dedication. The press route is open.','艾瑞丝可以刊登写给艾达的题词了。已解锁晨报结局。','アイリスはアダへの献辞を掲載できる。朝刊の結末が開いた。'))+b(morseReturn&&S.solved?'different':'close',T('Continue','继续','続ける'),'primary'));return}
 add(S.clues,k);save();render();inspect(k)
}
function notes(){
 panel(clueLabel(),tag(clueList().length+' / 12　·　'+title())+'<div class="grid">'+seq(S.part*12,12).map(k=>b(found(k)?'note'+k:'car'+carOf(k),(found(k)?art(k):'<div class="blank">'+ico('gem')+'</div>')+'<span>'+(found(k)?facts()[k][0]:locations()[carOf(k)])+'</span>','tile')).join('')+'</div>'+row(goBoard()+b('people',talkLabel())),'album')
}

function interviews(){
 panel(talkLabel(),tag(cast().filter(heard).length+' / 4　·　'+title())+'<div class="gallery">'+cast().map(i=>{
 const [n,o]=people()[i];return b('who'+i,face(i)+'<strong>'+n+'</strong><small>'+o+(heard(i)?' ✓':'')+(found(follow()[i])&&!asked(i)?'　◆':'')+'</small>','person')
 }).join('')+'</div><div class="guide">◆　'+T('New evidence to present','有物证可追问','提示できる証拠あり')+'</div>'+row(goBoard()+b('notes',clueLabel())),'witnesses')
}
function who(i,press=false){
 const [name,job,text,extra]=people()[i],k=follow()[i]
 add(S.talk,i+S.part*6)
 if(press){add(S.asked,i+S.part*6);ping(390,.38)}
 render();save()
 panel(name,'<div class="scene">'+face(i)+'<div class="voice">'+tag(job+'　/　'+(press?T('Follow-up','追问','再質問'):T('Statement','证词','証言')))+
 '<h3>'+name+'</h3><blockquote>“'+(press?extra:text)+'”</blockquote>'+
 (press?b('who'+i,T('Original testimony','查看原证词','元の証言')):found(k)?b('offer'+i,T('Present evidence','出示物证','証拠を提示')+(asked(i)?' ✓':''),'primary'):b('car'+carOf(k),'→ '+locations()[carOf(k)]+' · '+facts()[k][0]))+
 row(b('people','← '+talkLabel())+goBoard())+'</div></div>','interview')
}
function offer(i){
 const prompt=S.part?{0:T('Who else knew this tune ten winters ago?','十年前谁也熟悉这支曲子？','十年前この曲を知っていた人は？'),2:T('Who received the revised order?','谁收到了改过的播出指令？','改訂の指示を受け取ったのは？'),4:T('Show her the moment the cylinder was taken.','让她看看蜡筒被取走的瞬间。','蝋管が抜かれた瞬間を見せる。'),5:T('How could a camera work without him?','人不在场，怎么拍照？','彼がいないのに撮れた理由は？')}[i]:[
 T('Was the violin under lock and key?','小提琴也上了锁吗？','楽器に鍵は掛かっていた？'),T('Which key went missing?','哪把钥匙丢了？','なくした鍵は？'),T('Which wire did she send?','她发的是哪封电报？','彼女の電報はどれ？'),T('Disprove his claim that he mailed nothing.','反驳“今晚什么都没寄”的说法。','何も送っていないという証言を崩す。')][i]
 panel(people()[i][0],p(prompt)+choices('show'+i+'x',[])+b('who'+i,back()),'selection')
}
const choices=(cmd,marked)=>'<div class="picks">'+clueList().sort((a,b)=>a-b).map(k=>b(cmd+k,art(k)+'<span>'+facts()[k][0]+'</span>',marked.includes(k)?'chosen':'')).join('')+'</div>'
const timerName=()=>T('Reconstruct the night','还原案发顺序','夜の出来事を並べる')
const reportName=()=>solved()?T('Choose an ending','选择结局','結末を選ぶ'):T('File the report','提交推理','推理を提出')
function board(){
 const suspect=S.part?4:3
 panel(T('Deduction desk','推理桌','推理机'),tag(title()+'　/　'+linksHere().filter(i=>S.proof.includes(i)).length+' / 3')+stack(linksHere().map(i=>{
 let ok=S.proof.includes(i);return b('link'+i,'<span>'+(ok?'✓':'0'+(i%3+1))+'</span><div>'+links()[i][2]+(ok?'<small>'+links()[i][3]+'</small>':'')+'</div>',ok?'proven':'task')
 }).join('')+(!S.part?b('order',(S.order?'✓　':'◇　')+timerName()):'')+b(asked(suspect)?'who'+suspect:'people',asked(suspect)?'✓　'+people()[suspect][0]:T('Challenge the false alibi','出示物证，推翻一条不实证词','証拠を提示して証言を崩す')))+
 row(b('judge',reportName(),'primary')+b('help',T('Hint','提示','ヒント'))+b('notes',clueLabel())),'desk')
}
function link(i){
 choosing=i;const l=links()[i]
 if(S.proof.includes(i))return panel(l[2],'<div class="pair">'+(i===3&&S.photoProof?[14,18]:l.slice(0,2)).map(k=>b('note'+k,art(k)+facts()[k][0],'tile')).join('')+'</div>'+p(l[3])+goBoard())
 panel(l[2],p(T('Select two clues to test a connection.','选两件物证，验证你的推断。','二つの証拠を選んで検証。'))+choices('match',pins)+
 '<div class="guide">'+(pins.length?pins.map(k=>facts()[k][0]).join('　＋　'):clueLabel()+'　'+clueList().length+' / 12')+'</div>'+
 row(b('check',T('Connect','关联','結ぶ')+'　'+pins.length+'/2','primary')+goBoard()+b('help',T('Hint','提示','ヒント'))),'selection')
}
function order(){
 const ids=[9,3,1],missing=ids.find(k=>!found(k)),x=T(['The envelope is logged','Kern signs for the first glass','The lights fail'],['邮包登记入簿','克恩签收第一杯酒','隧道熄灯'],['書留を記帳','ケルンが一杯目に署名','トンネルで停電'])
 if(missing!=null)return panel(timerName(),p(T('Find the three time records first.','先找到三件记录时间的物证。','まず時刻のある証拠を三つ探す。'))+b('car'+carOf(missing),facts()[missing][0]+' →','primary'))
 panel(timerName(),p(T('Select events from earliest to latest. Select again to remove.','从早到晚选择事件，再点一次可撤回。','早い順に選択。再度押すと外せます。'))+stack(ids.map((k,i)=>b('time'+k,'<strong>'+(timeStack.includes(k)?timeStack.indexOf(k)+1:'◇')+'</strong>　'+x[i],timeStack.includes(k)?'chosen':'soft')).join(''))+
 row(b('verify',T('Verify','验证','照合'),'primary')+b('notes',clueLabel())+goBoard()))
}
function needed(){
 if(solved())return
 const missed=(S.part?[12,13,14,15,16,17,18,22,20,21,23]:[0,4,5,7,1,3,11,10,2,9]).find(k=>!found(k))
 if(missed!=null)return ['car'+carOf(missed),locations()[carOf(missed)]+'　/　'+facts()[missed][0]]
 if(cast().some(i=>!heard(i)))return ['people',T('Interview all four witnesses.','完成本章四人的问讯。','今の章の四人全員に話を聞く。')]
 let i=S.part?4:3
 if(!asked(i))return ['people',S.part?T('Which witness claims the piano was live?','谁声称琴声来自现场演奏？','生演奏だったと主張するのは？'):T('Who denied mailing anything?','谁否认寄过东西？','何も送っていないと言ったのは？')]
 if(!S.part&&!S.order)return ['order',timerName()]
 let k=linksHere().find(i=>!S.proof.includes(i))
 if(k!=null)return ['link'+k,links()[k][2]]
}
function hint(){
 S.hints++;save()
 const n=needed(),id=n?.[0]||'judge',name=n?.[1]||reportName(),l=id.startsWith('link')?links()[+id.slice(-1)]:null
 panel(T('A lead','调查方向','手掛かり'),p(name)+(l?p(facts()[l[0]][0]+'　＋　'+facts()[l[1]][0]):id==='people'&&cast().every(heard)?p(facts()[S.part?18:9][0]):'')+b(id,T('Go there','前往','進む')+' →','primary'))
}
function judge(){
 if(solved())return endings()
 const n=needed()
 if(n)return panel(T('Still unresolved','还需查明','残る疑問'),p(n[1])+row(b(n[0],T('Investigate','去调查','調べる'),'primary')+goBoard()))
 const q=questions.length
 if(q===3){
 if(questions.join('')!==(S.part?'220':'312')){questions=[];return panel(T('Contradiction','推理存在矛盾','矛盾あり'),p(S.part?T('Compare the glove, the repeat setting and the first words on the cylinder.','再看看手套、唱片循环挡与录音的第一句话。','手袋と反復設定、録音の最初の言葉を比べよう。'):T('Check who signed for the envelope and who stands to gain from a missing page.','核对邮包署名，再想想谁会从缺页中获利。','封筒の署名と、一頁を抜いて得をする人物を確認しよう。'))+row(b('judge',T('Retry','重试','再挑戦'),'primary')+goBoard()))}
 if(S.part)S.solved2=true;else S.solved=true;save();chime();return endings()
 }
 const name=(S.part?T(['Who hid the cylinder?','How did they fake an alibi?','Why hide it?'],['谁藏起了蜡筒？','如何制造不在场证明？','为什么藏起它？'],['蝋管を隠したのは？','アリバイの方法は？','隠した理由は？']):T(['Who took the page?','Where is it now?','Why take it?'],['谁抽走了这一页？','它现在在哪里？','动机是什么？'],['盗んだのは誰？','今どこにある？','動機は？']))[q]
 const opts=[cast().map(i=>people()[i][0]),S.part?T(['A double','A delayed telegram','A looping disc'],['替身','延时电报','循环播放唱片'],['替え玉','遅れた電報','盤の反復']):[facts()[6][0],T('Mail safe','邮务保险柜','郵便金庫'),locations()[0]],S.part?T(['Preserve the credit','Sell the wax','Delay the train'],['保留共同署名的证据','转卖蜡筒','延误列车'],['合作の証拠を守る','蝋管の転売','列車の遅延']):T(['Blackmail','A souvenir','Keep the royalties'],['勒索钱财','留作纪念','保住版税'],['恐喝','記念品','印税を守る'])][q]
 panel(name,tag('0'+(q+1)+' / 03　·　'+title())+stack(opts.map((s,i)=>b('answer'+i,s)).join(''))+(q?b('undo',back()):goBoard()))
}
function endings(){
 const duet=asked(0)&&asked(4),join=found(19)?'who0':'car4'
 panel(T('Before dawn','天亮之前','夜明け前'),p(S.part?T('Bell admits she hid the cylinder. She never wanted the royalties. “If they cut out the first breath, who will ever know there were two of us?” The station wants an answer.','贝尔承认藏起了蜡筒，却没有索要版税。“开头那一口气都被剪掉了，还有谁会知道，我们曾经是两个人？”电台在等你的答复。','ベルは蝋管を隠したと認めたが、印税は求めなかった。「冒頭の息まで切られたら、二人だったと誰が知ってくれますか」。放送局が返事を待っている。'):T('Kern admits he stole the page to secure the royalties. The conductor holds out the envelope. Who should get it?','克恩承认为了保住版税偷走了那页纸。列车长递来信封，要把它交给谁？','ケルンは印税のために盗んだと認めた。車掌の手に封筒がある。誰に渡す？'))+
 stack(S.part?b('end3',T('Archive the original','将原声封存入档','原盤を保存'))+b('end4',T('Air the full recording','播出完整录音','全編を放送'))+b(duet?'end5':join,duet?'◆ '+T('Invite a live duet','邀请二人现场合奏','二人の生演奏を頼む'):T('Show Ada the rehearsal photo to unlock the duet','找到挎包里的排练照，给艾达看，解锁合奏','撮影鞄の写真をアダに見せて合奏を解放')):b('end0',T('Return it to Ada','私下还给艾达','アダに返す'))+b('end1',T('Report the theft','交给铁路警察','鉄道警察へ'))+b(S.code?'end2':'morse',S.code?T('Publish the dedication','由记者刊出题词','献辞を掲載'):T('Decode the dispatch for the press','破译电报以解锁晨报结局','電報を解読して報道へ')))+(!S.part?b('car3',nextPart()+' →','primary'):''))
}
function ending(i){
 const archived=S.ends.includes(i)
 if(!archived&&(!solved()||carPart(i)!==S.part||i===2&&!S.code||i===5&&!(asked(0)&&asked(4))))return
 add(S.ends,i);save();mix(true)
 panel(finalTitles()[i],tag('FIN　0'+(i+1)+'　/　'+title(carPart(i)))+'<img class="still" alt="" src="finale'+i+'.webp">'+p(epilogues()[i])+row(
 (i<3&&S.solved?b('car3',nextPart()+' →','primary'):'')+(S.part===carPart(i)&&solved()?b('different',T('Change choice','重新选择','選び直す')):'')+b('record',T('Endings','结局册','結末集')+' '+S.ends.length+'/6')),'finale')
}
const carPart=i=>+(i>=3)
function record(){
 panel(T('Case archive','结局册','結末集'),tag(S.ends.length+' / 6　·　'+clueLabel()+' '+S.clues.length+'/24　·　'+T('Hints','提示','ヒント')+' '+S.hints)+'<div class="archive">'+finalTitles().map((x,i)=>S.ends.includes(i)?b('end'+i,'<img alt="" src="finale'+i+'.webp">'+x,'tile'):'<div class="blank">0'+(i+1)+'　◇</div>').join('')+'</div>'+row(b('case',back())+b('board',linkLabel())),'album')
}
function toggle(a,i){if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i)}
listen(a=>{
 if(!S)return
 const i=+a.match(/\d+$/)?.[0],cmd=a.replace(/\d+$/,'')
 if(puzzleAction(a))return
 if(a==='sound'){music();return}
 if(a==='language'){render();save();return}
 if(a==='begin'){S.started=true;render();save();briefing();return}
 if(a==='home'){hunt=false;closeBox();S.started=false;render();save();return}
 if(a==='zoom'){zoom=!zoom;render();centerRoom();return}
 if(a==='eye'){if(hunt)hunt=false;else conceal=!conceal;render();return}
 if(a==='panL'||a==='panR')return pan(a==='panL'?-1:1)
 if(a==='trail')return trail()
 if(cmd==='read')return memory(i)
 if(cmd==='seek')return seek(i)
 if(a==='photo')return photo()
 if(a==='locked')return toast(T('Finish chapter I first.','需先完成第一章。','第一章を終えてください。'))
 if(a==='leave'){hunt=false;closeBox();render();return}
 if(a==='case'){if(hunt){hunt=false;render()}return briefing()}
 if(a==='reset')return panel(T('Restart both chapters?','从第一章重新调查？','第一章から再開？'),p(T('Keep endings and diary fragments. Reset all evidence, interviews and deductions.','保留已收集的结局与日记，清除两章的物证、问讯与推理进度。','集めた結末と日記は残し、両章の証拠、聞き込み、推理を消去。'))+row(b('close',back())+b('yes',T('Restart','重新开始','最初から'),'primary')))
 if(a==='yes'){S={...init(),ends:S.ends,fragments:S.fragments,started:true};goto(0);briefing();return}
 if(cmd==='car'){const part=S.part;goto(i);if(S.part!==part)briefing();return}
 if(cmd==='find'||cmd==='note')return inspect(i,cmd==='note')
 if(a==='notes')return notes()
 if(a==='people')return interviews()
 if(cmd==='who')return who(i)
 if(cmd==='offer')return offer(i)
 if(a.startsWith('show')){const w=+a[4];if(i===follow()[w])return who(w,true);return toast(T('That does not address this claim.','这件物证还无法回应这条证词。','この証言とは結びつかない。'))}
 if(a==='morse'){
 morseReturn=S.solved
 if(!found(8)){goto(2);toast(T('Inspect the telegraph first.','先检查电报机。','まず電信機を調べる。'));return}
 return openPuzzle(8)
 }
 if(a==='board')return board()
 if(cmd==='link'){pins=[];return link(i)}
 if(cmd==='match'){toggle(pins,i);if(pins.length>2)pins.shift();return link(choosing)}
 if(a==='check'){
 const l=links()[choosing]
 if(pins.includes(l[0])&&(pins.includes(l[1])||choosing===3&&pins.includes(18))){if(choosing===3)S.photoProof=pins.includes(18);add(S.proof,choosing);save();render();chime();return board()}
 return toast(T('These clues do not yet prove it.','这组物证还不足以证明。','この組み合わせでは証明できない。'))
 }
 if(a==='order'){timeStack=S.order?[3,1,9]:[];return order()}
 if(cmd==='time'){toggle(timeStack,i);return order()}
 if(a==='verify'){
 if(timeStack.join(',')==='3,1,9'){S.order=true;save();chime();board();toast('23:04　→　23:17　→　23:20');return}
 return toast(T('Check the bill, watch and ledger.','核对酒单、怀表与寄件簿。','伝票、懐中時計、台帳を確認。'))
 }
 if(a==='help')return hunt?trail():hint()
 if(a==='judge'||a==='different'){questions=[];return judge()}
 if(cmd==='answer'){questions.push(i);return judge()}
 if(a==='undo'){questions.pop();return judge()}
 if(a==='record')return record()
 if(cmd==='end')return ending(i)
})
db.open(init()).then(v=>{
 S={...init(),...v}
 if(!('part' in v)&&v.solved){S.order=[3,1,9].every(found);if(found(9))add(S.asked,3)}
 render()
})
