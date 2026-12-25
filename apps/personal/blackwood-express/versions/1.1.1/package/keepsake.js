'use strict'
// An optional second reading of the six carriages.
const hides=[[12,45,16,34],[58,25,13,31],[86,64,14,12],[59,36,8,15],[56,52,6,11],[54,54,7,7]]
const souvenir=()=>T('A winter photograph','旧冬合影','冬の写真')
const memoryHints=()=>T(['A coat with no passenger','A frame that holds your face','A uniform left on the desk','White flowers by the piano','The clock with no hands','A dish of glass by the lilies'],['披在座椅上的外套','能装下你面容的椭圆','桌上那件制服配饰','钢琴旁的白花','没有指针的计时器','百合旁的玻璃小碟'],['席に掛けた上着','あなたの姿を映す楕円','机に置いた制服の一部','鍵盤のそばの白い花','針のない時計','百合のそばのガラスの小皿'])
const fragments=()=>T([
'I was eleven. Mama put my first ticket in the pocket of her coat. I thought the little punched hole was where you looked through to see our destination.',
'In the mirror Mama lifted my bowing arm. Lucia braided my hair. For just a second I could see three of us and three more behind the glass.',
'The conductor lent me his cap. I announced a special stop for anyone who needed to practise. Not one soul laughed.',
'Lucia tucked a flower between the keys. I forgot the notes, so she played four, then waited. Mama called that waiting part of the music.',
'The photographer turned the hourglass over. Mama said to smile. I played the wrong note. Nobody kept still.',
'We put the first print under a glass dish to flatten it. On the back, in Mama’s hand, “The only performance I would never change.”'
],[
'那年我十一岁。妈妈把我人生第一张车票塞进大衣口袋。我以为凑近票上的小圆孔，就能望见终点站。',
'镜子里，妈妈扶正我握弓的右臂，露西娅给我编辫子。一瞬间我们有六个人，三个站在玻璃这边，三个站在那边。',
'列车长把大盖帽借给我。我宣布列车将临时停靠，专供需要练琴的旅客使用。全车竟然没一个人笑。',
'露西娅把花夹在琴键间。我忘了谱，她就弹四个音，等我接上。妈妈说，等我的那一段也算音乐。',
'摄影师把沙漏倒了过来。妈妈说笑一个，我偏偏拉错了音。这下谁也坐不住了。',
'第一张照片洗出来，我们拿玻璃碟压平它。背面有妈妈的字。“唯一一场，我一个音也不想改的演出。”'
],[
'十一歳の冬。母が初めての切符を上着に入れてくれた。小さな穴を覗けば終着駅が見えると思った。',
'鏡の中で母は弓を持つ私の腕を直し、ルチアは髪を編んだ。ガラスのこちらと向こうに三人ずついた。',
'車掌さんに帽子を借り、練習したい方のために臨時停車しますと告げた。驚いたことに誰も笑わなかった。',
'ルチアは鍵盤に花を挟んだ。音を忘れた私に四音を弾き、待ってくれた。母は待つ間も音楽だと言った。',
'写真屋が砂時計を返した。母が笑ってと言った時、私は音を外した。もうじっとしていられる人はいなかった。',
'最初の写真はガラスの小皿で押さえた。裏には母の字。「一音も変えたくない、たった一度の演奏」'
])
let hunt=false
const memoryDone=i=>S.fragments.includes(i)
const bookMark=()=>b('trail',ico('map')+'<span>'+souvenir()+'</span> '+S.fragments.length+'/6','bookmark')
function trail(){
 panel(souvenir(),tag('ADA　/　1926　·　'+S.fragments.length+' / 6')+p(T('Ada wrote down six memories of this train. Find the objects in the old diary to recover her photograph. This search is optional.','艾达把十年前的旅程写成了六段日记。按日记提示在各车厢找到旧物，就能拼回一张家庭合影。可随时中断，不影响主线。','アダが十年前の旅で見た六つの品。日記を頼りに探すと、一枚の写真が戻ります。本編とは別に楽しめます。'))+
 '<div class="journal">'+locations().map((name,i)=>b(memoryDone(i)?'read'+i:i<3||S.solved?'seek'+i:'locked',(memoryDone(i)?'✓ ':'0'+(i+1)+'　')+name+'<small>'+(i>2&&!S.solved?title(1):memoryHints()[i])+'</small>')).join('')+'</div>'+
 row((S.fragments.length===6?b('photo',T('View photograph','展开照片','写真を見る'),'primary'):'')+b('close',back())),'ledger')
}
function memory(k){
 if(!memoryDone(k)){
 if(k!==S.pos||!hunt)return
 add(S.fragments,k);save();tone([294,349,440,330,392,587][k]);if(S.fragments.length===6)return photo()
 }
 panel(memoryHints()[k],tag('ADA　/　1926　　0'+(k+1))+'<div class="page">'+p(fragments()[k])+'</div>'+row(b('trail',souvenir()+'　'+S.fragments.length+'/6','primary')+b('leave',T('Resume case','返回主线','本編へ'))),'ledger')
}
function photo(){
 if(S.fragments.length!==6)return
 hunt=false;render();mix(true)
 panel(souvenir(),tag('1926　·　ADA & LUCIA　/　6 OF 6')+'<img alt="" class="still" src="memory.webp">'+p(T('I always thought we were posing for the camera. All this time we were waiting for someone to play the next note.　— Ada','我一直以为我们是在等快门。原来那一刻，我们都在等另一个人接上下一个音。　—— 艾达','シャッターを待っていたと思っていた。本当は皆、誰かが次の音を奏でるのを待っていたのだ。　アダ'))+b('trail',T('Read the diary','重读日记','日記を読む'),'primary'),'finale')
}
const hiddenObject=j=>{
 const [x,y,w,h]=hides[j]
 return button('read'+j,'','secret',memoryHints()[j]).replace('<button','<button style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"')
}
function huntPanel(j){
 return '<div class="searchbar">'+b('trail','‹　'+memoryHints()[j],'hintText')+b('leave','×','leave')+'</div>'
}
function seek(i){
 if(i>2&&!S.solved)return
 goto(i);hunt=true;render()
}
document.addEventListener('pointermove',e=>{
 if(!hunt||$('#box').open)return
 const el=$('.points'),r=el.getBoundingClientRect()
 el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')
})
function pan(dir){
 const el=$('#artboard');el.scrollBy({left:el.clientWidth*dir*.64,behavior:reduced.matches?'instant':'smooth'})
}
function edges(){
 const v=$('#artboard')
 if(!v||!S.started)return
 $('#app').classList.toggle('left',v.scrollLeft>3)
 $('#app').classList.toggle('right',v.scrollLeft+v.clientWidth<v.scrollWidth-3)
}
document.addEventListener('scroll',e=>{if(e.target.id==='artboard')edges()},true)


// The paper covers an indented line. Track coverage separately from the rendered strokes.
function rubbing(){
 panel(facts()[5][0],tag('Nº 06　/　'+locations()[1])+p(T('Drag across the three faint lines to take a rubbing. You can also shade them one at a time.','在三行浅痕上来回拖动，拓印底下的字迹。也可以按下方按钮逐行拓印。','三本の薄い線をなぞって筆跡を写し取る。下のボタンで一行ずつこすることもできます。'))+
 '<div class="paper"><div class="script">'+T('To my daughter Ada,|I leave the rights|to this music.','致我的女儿艾达，|我将这首曲子的版权|留给你。','娘のアダへ|この曲の権利を|あなたに遺します。').split('|').map(t=>'<div>'+t+'</div>').join('')+'</div><canvas width="840" height="390" id="rubbing"></canvas></div>'+
 '<div class="graphite"><div></div></div>'+row('<span id="percent" aria-live="polite">0%</span><button class="primary" id="shade">'+T('Shade a line','拓印一行','一行こする')+'</button>'),'rub')
 const surface=$('#rubbing'),pen=surface.getContext('2d'),step=$('#shade'),meter=$('#percent'),bar=$('.graphite div'),seen=new Set()
 let last=null,done=false
 pen.fillStyle='#ead4aa';pen.fillRect(0,0,840,390)
 for(let i=0;i<21000;i++){
 pen.fillStyle=i%2?'#76472619':'#fff5c129';pen.fillRect(Math.random()*840,Math.random()*390,Math.random()*7+1,1)
 }
 for(let i=0;i<3;i++){
 pen.strokeStyle='#aa76454e';pen.lineWidth=2;pen.setLineDash([6,10]);pen.beginPath();pen.moveTo(75,65+i*130);pen.lineTo(765,65+i*130);pen.stroke()
 }
 pen.globalCompositeOperation='destination-out';pen.lineCap='round';pen.setLineDash([])
 function mark(x,y,old){
 if(done)return
 const [u,v]=old||[x,y]
 pen.lineWidth=92;pen.beginPath();pen.moveTo(u,v);pen.lineTo(x+.1,y+.1);pen.stroke()
 const n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)/18))
 for(let i=0;i<=n;i++){
 const a=u+(x-u)*i/n,b=v+(y-v)*i/n,line=Math.floor(b/130),cell=Math.floor((a-60)/60)
 if(cell>=0&&cell<12&&line>=0&&line<3&&Math.abs(b-65-line*130)<53)seen.add(line*12+cell)
 }
 const q=Math.min(100,Math.round(100*seen.size/28))
 meter.textContent=bar.style.width=q+'%'
 if(q>=100){
 done=true;surface.style.opacity=0;step.disabled=true
 setTimeout(()=>{if(surface.isConnected&&$('#box').open)solvedPuzzle(5)},reduced.matches?80:640)
 }
 }
 function trace(e){
 const r=surface.getBoundingClientRect(),x=(e.clientX-r.left)*840/r.width,y=(e.clientY-r.top)*390/r.height
 mark(x,y,last);last=[x,y]
 }
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);trace(e)}
 surface.onpointermove=e=>{if(surface.hasPointerCapture(e.pointerId))trace(e)}
 surface.onlostpointercapture=()=>{last=null}
 step.onclick=()=>{
 let best=seq(0,3).map(i=>seq(i*12,12).filter(k=>seen.has(k)).length),y=best.indexOf(Math.min(...best))*130+65
 mark(785,y,[55,y]);ping(345,.15)
 }
}
