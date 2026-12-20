'use strict'
const arrangements=['blend','original','live','quiet']
const arrangementNames=()=>T(['Alternate','Records','Live band','Acoustic'],['交替','原版','现场乐队','轻演奏'],['交互','原盤','生演奏','静かな演奏'])
const weatherKeys=['auto','clear','rain','snow','mist']
const weatherNames=()=>T(['Linked','Clear','Rain','Snow','Mist'],['联动','晴夜','雨夜','初雪','薄雾'],['連動','晴れ','雨','初雪','霧'])
const seasonKeys=['auto','spring','summer','autumn','winter']
const seasonNames=()=>T(['Today','Spring','Summer','Autumn','Winter'],['当季','春','夏','秋','冬'],['今の季節','春','夏','秋','冬'])
const modes=['radio','focus','reading','sleep']
const modeLabels=()=>T(['Radio','Focus','Reading','Sleep'],['电台','专注','阅读','睡眠'],['ラジオ','集中','読書','睡眠'])
const talkLevels=()=>T(['Music only','Bookends','Interludes'],['纯音乐','开场与道别','曲间陪伴'],['音楽だけ','始めと終わり','曲間トーク'])
const sprite=i=>'<i aria-hidden="true" class="portrait" style="background-position:'+(i%3*50)+'% '+(i>2?100:0)+'%"></i>'
const profile=i=>T(
 ['A letter over midnight jazz','Piano from the moonlit pier','Lost tapes from the last train','A drive through the neon port','Postcards from the first ferry'],
 ['午夜爵士与城市来信','月光码头的钢琴夜话','末班车上捡来的录音带','霓虹港口的夜行故事','第一班渡轮的明信片'],
 ['真夜中のジャズと街の便り','月の桟橋からピアノを','終電で拾ったテープ','ネオンの港を駆ける物語','始発の船からの絵葉書'])[i]
const persona=i=>['warm, mature jazz presenter with a city notebook','soft-spoken pianist at a fishing port','playful lo-fi field recordist who rides the last train','understated night driver collecting urban legends','hopeful dawn broadcaster by the ferry'][i]
const programme=(()=>{
 const adjustable=['rain','sea','fire','vinyl','music','tone','weather','dimmer','arrangement','scene','mode']
 let script=[],ribbon=null,prior=0,listened=0,recorded=false,checkpoint=0,skip=0
 function template(i){
  return [
   T('Welcome to '+names[i]+'. I’m '+studio.host(i)+'.','这里是'+views()[i]+'，我是'+studio.host(i)+'。','こちらは '+names[i]+'。'+studio.host(i)+'です。')+T([
    ' I’ve put the record on. Come in out of the cold.',' One boat is still out there. Let’s play until it comes home.',' I saved you the window seat on the last train.',' Take the coast road tonight. All the lights are green.',' The first ferry is just turning into the sun.'],[
    '唱针放下了。进来吧，靠窗那盏灯还给你留着。','海上还有一盏渔灯。弹一支曲子，等它靠岸吧。','末班车靠窗的位置，帮你留好了。','今晚走沿海公路吧，前面一路绿灯。','第一班渡轮正迎着朝阳转弯。'],[
    'レコードに針を落としました。窓辺へどうぞ。','まだ漁火がひとつ。港に着くまで弾きましょう。','終電の窓際、取っておいたよ。','今夜は海沿いを。信号はずっと青です。','朝一番の船が光のほうへ曲がります。'])[i],
   lines()[i],
   T(['The sax player left a book of matches from a club that closed years ago.','I hear a bell at the tip of the pier. The tide has turned.','Whoever taped this song left a bicycle bell in the mix.','That old cinema still lights up its sign at midnight.','A sparrow has found the warm spot on the studio roof.'],['萨克斯手留下了一盒火柴，上面印着一家早已歇业的爵士酒吧。','栈桥尽头的铃铛响了，潮水开始转向了。','这盘带子的主人，把一声自行车铃也录进去了。','那家老电影院每天零点还会亮一会儿招牌。','一只麻雀找到了录音室屋顶最暖和的角落。'],['サックス奏者が残したマッチ。もうない店の名前がありました。','桟橋の鈴が鳴りました。潮が変わる頃です。','このテープ、自転車のベルも入ってるね。','古い映画館の看板は今も零時に一度だけ灯ります。','屋根の暖かいところを雀が見つけました。'])[i],
   T(['I’ll leave the lamp on for the next time you drop in. Good night.','The boat is home. Rest well.','That was our stop. See you on the next tape.','The road ends here tonight. I’m glad you came along.','The kettle is singing. Enjoy the morning.'],['下次再来，灯还会亮着。晚安。','船到家了。好好休息。','到站啦，下盘带子再见。','今晚就开到这里。谢谢你陪我一路。','水壶开始唱歌了。愿你今天过得舒心。'],['また来る日まで、灯りをつけておきます。おやすみ。','船が帰ってきました。ゆっくり休んでください。','到着。次のテープで会おうね。','今夜はここまで。付き合ってくれてありがとう。','お湯が沸きました。よい一日を。'])[i]
  ]
 }
 const shuffled=(i,prefer=[])=>{
  const group=available().filter(k=>stationOf(k)===i)
  const rank=k=>prefer.includes(k)?80-prefer.indexOf(k):Math.random()+.7*S.likes.includes(k)-2*S.recent.slice(0,2).includes(k)
  return group.map(k=>[k,rank(k)]).sort((a,b)=>b[1]-a[1]).map(pair=>pair[0])
 }
 function parse(input,base,ai={}){
  const q=input.normalize('NFKC').toLowerCase().replace(/[一二三四五六七八九十两]+(?=\s*分)/g,word=>{
   const digit=c=>'零一二三四五六七八九'.indexOf(c==='两'?'二':c)
   const [a,b]=word.split('十')
   return String(b===undefined?(a.length===1?digit(a):word):(a?digit(a):1)*10+(b?digit(b):0))
  })
  const detect=[/爵士|jazz|ジャズ|89\.6/,/钢琴|ピアノ|piano|94\.2|海浪|surf/,/lo[ -]?fi|末班|終電|99\.8/,/夜驾|兜风|开车|drive|ドライブ|synth|105\.4/,/朝阳|晨曦|dawn|夜明け|107\.6/]
  const song=available().find(k=>q.includes(tracks[k].toLowerCase()))
  const station=song!=null?stationOf(song):stations().find(k=>detect[k].test(q))
  const i=station??(Number.isInteger(ai.station)&&stations().includes(ai.station)?ai.station:base.i)
  const n=q.match(/(\d{1,3})\s*(min|分|h(?:ou)?r?|小时|時間)/)
  const minutes=n?Number(n[1])*(/h|小时|時間/.test(n[2])?60:1):/半小时|半个小时|half an hour|半時間|三十分钟/.test(q)?30:/一小时|一个小时|一時間|one hour/.test(q)?60:Number.isInteger(ai.minutes)?ai.minutes:base.minutes
  const w=/雪|snow/.test(q)?'snow':/雨|rain/.test(q)?'rain':/fog|mist|霧|雾/.test(q)?'mist':/晴|clear/.test(q)?'clear':weatherKeys.includes(ai.weather)?ai.weather:base.weather
  const silent=/纯音乐|别说话|无人声|不要说|声なし|音楽だけ|no (talk|voice)|music only|instrumental only/.test(q)
  const quiet=/助眠|睡|困|sleep|眠|寝/.test(q)
  const talk=silent||quiet||!base.talk?0:Number.isInteger(ai.talk)?lim(ai.talk,0,base.talk):base.talk
  const style=quiet||/安静|舒缓|疲|累|静か|soft|calm|gentle/.test(q)?'quiet':/现场|ライブ|live/.test(q)?'live':arrangements.includes(ai.style)?ai.style:base.style
  const valid=t=>typeof t==='string'&&t.trim().length>0&&t.length<=260
  const text=template(i)
  if(ai.station===i&&Array.isArray(ai.lines))for(let k=0;k<4;k++)if(valid(ai.lines[k]))text[k]=ai.lines[k].trim()
  if(S.brief)text.forEach((t,k)=>{text[k]=t.match(/^[^。！？.!?]+[。！？.!?](?=\s|[^0-9]|$)/)?.[0]||t})
  return {kind:quiet?'sleep':'radio',i,minutes:lim(minutes,1,120),weather:w,talk,style,
   order:shuffled(i,song!=null?[song]:Array.isArray(ai.order)?ai.order:[]),text,
   ambient:/fire|炉火|壁炉|暖炉/.test(q)?'fire':/海|波|ocean|surf|waves/.test(q)?'sea':base.ambient}
 }
 const preset=(kind,i=S.i)=>({
  kind,i,minutes:kind==='focus'?25:kind==='reading'?45:30,weather:kind==='sleep'?'rain':S.weather,
  talk:kind==='radio'?S.talk:0,style:kind==='focus'?'live':kind==='radio'?S.arrangement:'quiet',
  order:shuffled(i),text:template(i),ambient:kind==='reading'?'fire':kind==='sleep'?'rain':'keep'
 })
 const timeline=p=>{
  if(!p.talk)return []
  const last=p.minutes*60-32
  const cues=[[0,0]]
  if(p.talk===2&&last>75){
   // Match interludes to the deck transitions shown on the cue sheet.
   const gaps=[]
   let t=0,slot=0
   while(t<last-28){
    t+=lengths[p.order[slot++%p.order.length]]-4.5
    if(t<=last-28)gaps.push(Math.round(t))
   }
   const nearest=target=>gaps.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a,gaps[0])
   if(gaps.length)cues.push([nearest(last*.43),1])
   if(last>230&&gaps.length>1){
    const second=nearest(last*.76)
    if(second>cues[1][0])cues.push([second,2])
   }
  }
  cues.push([last,3]);return cues
 }
 function dismiss(){ribbon=null;$('#announcement')?.classList.remove('show');studio.stop()}
 function announce(text,i){
  if(studio.recording||studio.active||!S.volume)return
  ribbon={text,i,end:Date.now()+Math.max(11500,Math.min(40000,text.length*155))}
  const a=$('#announcement')
  a.innerHTML=button('djSay',sprite(i)+'<span><b>'+studio.label(i)+'　·　'+freq[i]+' FM</b>'+esc(text)+'</span>','say',T('Read aloud','朗读','読み上げ'))+tiny('djSkip','skip',T('Skip','跳过','スキップ'))
  a.classList.add('show')
  studio.read(text,i,null,true)
 }
 function start(plan){
  end();studio.reset()
  const prev=Object.fromEntries(adjustable.map(k=>[k,S[k]]))
  const {kind,i,minutes,order,talk}=plan
  script=plan.text.slice()
  S.session={kind,i,minutes,order,talk,prev,cue:0,lines:talk?script:[],language:lang}
  S.weather=plan.weather;S.scene=-1;S.arrangement=plan.style
  if(plan.ambient!=='keep'||S.weather==='rain'){
   S.sea=plan.ambient==='sea'?.42:0;S.fire=plan.ambient==='fire'?.31:0;S.rain=S.weather==='rain'||plan.ambient==='rain'?.4:0
  }
  if(kind==='sleep'||kind==='reading'){
   S.tone=-5;S.music=.66;S.vinyl=.035
   if(kind==='sleep')S.dimmer=Math.max(.3,S.dimmer)
  }else if(kind==='focus'){S.tone=-2;S.music=.8;S.vinyl=.08}
  stopAt=Date.now()+minutes*60000;S.deadline=stopAt
  choose(order[0],'station',true)
  room.refresh()
 }
 function end(){
  dismiss()
  if(!S.session)return
  const old=S.session
  Object.assign(S,old.prev);if(S.mode==='tape'&&!S.tape.includes(S.track))S.mode='all'
  S.session=null;script=[];stopAt=S.deadline=0
  air.apply();dim();night.show(scene());updateVolume()
 }
 function expire(){
  const focus=S.session?.kind==='focus'
  stopAt=S.deadline=0;studio.stop();air.stop(true);end();save()
  if(focus){toast(T('Focus complete. Stretch for a moment.','专注结束，起来伸个懒腰吧。','集中タイム終了。少し伸びをしましょう。'));air.level(S.volume);air.bell(523);air.bell(784,.21)}
 }
 function resume(){
  stopAt=S.deadline||0
  if(stopAt&&stopAt<=Date.now()){
   if(S.session)Object.assign(S,S.session.prev)
   if(S.mode==='tape'&&!S.tape.includes(S.track))S.mode='all'
   S.session=null;stopAt=S.deadline=0;save()
  }
  if(S.session)script=S.session.lines?.length===4?S.session.lines:template(S.session.i)
 }
 function track(){prior=listened=0;recorded=false}
 function snapshot(){
  if(air.id===S.track&&air.song?.duration)S.position=Math.max(0,air.song.currentTime)
  S.deadline=stopAt;save()
 }
 function update(){
  const p=S.session,now=Date.now(),song=air.song
  if(air.playing&&song&&!song.paused&&song.readyState>=2&&!song.seeking){
   if(prior&&song.currentTime>prior)listened+=Math.min(1,song.currentTime-prior)
   prior=song.currentTime
   if(!recorded&&listened>=12){
    recorded=true
    if(!S.heard.includes(S.track))S.heard.push(S.track)
    S.recent=[S.track,...S.recent.filter(k=>k!==S.track)].slice(0,8);snapshot()
   }
   if(now-checkpoint>5500){checkpoint=now;snapshot()}
   if(p){
    if(p.language!==lang){
     script=template(p.i);p.lines=script;p.language=lang
    }
    const elapsed=(p.minutes*60000-stopAt+now)/1000
    const cue=timeline(p)[p.cue]
    const between=cue&&cue[1]>0&&cue[1]<3
    const due=cue&&(elapsed>=cue[0]||(between&&elapsed>=cue[0]-20&&song.currentTime<1.5))
    if(due&&!$('#box').open){
     p.cue++;snapshot()
     if(elapsed-cue[0]<28&&now>skip&&script[cue[1]]?.trim())announce(script[cue[1]],p.i)
    }
    if(p.kind==='sleep'){
     const level=.3+.57*Math.min(1,elapsed/(.8*p.minutes*60))
     $('#app').style.setProperty('--dim',Math.max(level,S.dimmer))
    }
   }
  }
  if(ribbon&&now>ribbon.end&&!studio.active){ribbon=null;$('#announcement').classList.remove('show')}
  const a=$('#app');a.classList.toggle('program',!!p)
  a.classList.toggle('withResume',!air.playing&&S.position>2)
  $('[data-a=letter]').classList.toggle('post-due',mail.due()>0)
  const ttl=stopAt?fmt(Math.ceil((stopAt-now)/1000)):''
  const badge=$('.djStatus')
  if(badge)badge.textContent=p?modeLabels()[modes.indexOf(p.kind)]+' · '+ttl:S.position>2&&!air.playing?T('Resume ','续播 ','続き ')+fmt(S.position):studio.label(S.i)
  const rain=$('#miniRain')
  if(rain&&!rain.matches(':active')){rain.value=Math.round(S.rain*100);rain.style.setProperty('--v',rain.value+'%')}
  const mini=$('#miniTime');if(mini)mini.textContent=ttl||freq[S.i]+' FM'
  if($('#sessionClock'))$('#sessionClock').textContent=ttl
 }
 function handle(a){
  if(a==='djSay'&&ribbon){if(studio.active)dismiss();else studio.read(ribbon.text,ribbon.i);return true}
  if(a==='djSkip'){dismiss();skip=Date.now()+3000;return true}
  if(a==='djEnd'){end();save();lights();closeBox();return true}
  return false
 }
 return {start,end,expire,resume,parse,preset,template,timeline,track,snapshot,update,dismiss,handle}
})()
