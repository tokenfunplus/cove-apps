'use strict'
const bTitle=()=>T('Record shelf','唱片架','レコード棚')
const back=()=>T('Back','返回','戻る')
function toggleLike(i){
 const k=S.likes.indexOf(i)
 if(k===-1)S.likes.push(i);else S.likes.splice(k,1)
 lights();save()
}
function shelf(tab=albumTab,keep=false){
 albumTab=tab
 const old=keep?$('#box').scrollTop:0,tape=tab==='tape',titles=[T('All','全部','全て'),T('On this station','当前频道','この局'),T('Liked','喜欢','お気に入り'),T('Mixtape','混音带','テープ')]
 const list=tape?S.tape:tab==='liked'?S.likes:tab==='here'?available().filter(i=>stationOf(i)===S.i):available()
 const header='<div class="tabs">'+['all','here','liked','tape'].map((a,i)=>action('tab'+i,titles[i]+(i===3?' '+S.tape.length:''),tab===a?'pill chosen':'pill')).join('')+'</div>'
 const tools=tape?row('<div class="cass"><i></i><i></i></div><span class="fill">AH — 74　'+fmt(list.reduce((s,k)=>s+lengths[k],0))+'</span>'+(list.length?action('runTape',icon('play',true)+T('Play tape','播放混音带','再生'),'primary'):'')+action('tab0','＋ '+T('Add','选曲','追加'))):'<p class="caption">'+(tab==='here'?names[S.i]+' · '+genres[S.i]:T('Use + to build a mixtape. Tap a cover to listen.','点 ＋ 收进混音带，点封面播放。','＋でテープに追加。ジャケットで再生。'))+'</p>'
 const body=list.map(i=>{
  const inTape=S.tape.includes(i),liked=S.likes.includes(i),here=S.track===i
  return '<div class="songRow'+(here?' playing':'')+'">'+action('spin'+i,sleeve(i)+'<span><b>'+tracks[i]+'</b><small>'+names[stationOf(i)]+' ・ '+fmt(lengths[i])+'</small></span>','songChoice')+
  (tape?(i!==list[0]?tiny('raise'+i,'up',T('Earlier','上移','前へ')):'')+(i!==list.at(-1)?tiny('lower'+i,'down',T('Later','下移','後へ')):'')+tiny('put'+i,'minus',T('Remove','移出','外す')):
  button('love'+i,icon('star',liked),'tiny'+(liked?' liked':''),T('Like','喜欢','お気に入り'))+tiny('put'+i,inTape?'ok':'plus',inTape?T('Remove from tape','移出混音带','テープから外す'):T('Add to tape','加入混音带','テープに追加'),inTape?'tiny ink':'tiny'))+'</div>'
 }).join('')
 panel(bTitle(),header+tools+'<div class="tracks">'+(body||hint(tape?T('Add tracks from All. Drag-free ordering with the arrows.','从「全部」添加曲目，再用箭头调整播放顺序。','「全て」から追加。矢印で順序を変更。'):T('Heart a song to save it here.','点亮心形，收藏喜欢的歌。','ハートで曲を保存。')) )+'</div>','library')
 $('#box').scrollTop=old
}
const mixKeys=['music','rain','sea','fire','vinyl','tone']
const mixNames=()=>T(['Music','Rain','Surf','Fireplace','Vinyl','Treble'],['音乐','雨声','海浪','壁炉','黑胶','高音'],['音楽','雨音','波','暖炉','レコード','高音'])
const blend=[[.94,.36,0,0,.14,-3],[.72,0,.55,0,0,-4],[.79,0,0,.37,.36,-5],[.93,0,0,0,0,0]]
function mixer(){
 const sliders=mixNames().map((label,i)=>{
  const k=mixKeys[i],sign=i===5
  return '<label class="setting"><span>'+label+'</span><input type="range" id="'+k+'" min="'+(sign?-12:0)+'" max="'+(sign?6:100)+'" value="'+(sign?S[k]:Math.round(S[k]*100))+'"><output></output></label>'
 }).join('')
 panel(T('Sound mixer','混音台','ミキサー'),'<div class="tabs">'+T(['Rain café','Shore','Fireside','Clean'],['雨夜咖啡','海岸','炉火','纯净'],['雨カフェ','海辺','暖炉','クリア']).map((a,i)=>action('blend'+i,a,'pill')).join('')+'</div>'+dj.arrangements()+sliders+
 '<div class="slots">'+[0,1,2].map(i=>'<div>'+action('loadMix'+i,'M'+(i+1)+'　'+(S.mixes[i]?T('Recall','载入','呼出'):T('Empty','空','空き')))+action('keepMix'+i,T('Save','保存','保存'),'bare')+'</div>').join('')+'</div>'+
 row(action('fx',T('Button sounds','按键音','操作音')+(S.fx?' ✓':' —'))+action('listen',air.playing?T('Pause','暂停','一時停止'):T('Play mix','试听','試聴'),'primary')),'mixer')
 for(let k of mixKeys){
  const el=$('#'+k),output=el.nextElementSibling
  const set=()=>{output.textContent=el.value+(k==='tone'?' dB':'%');el.style.setProperty('--v',100*(el.value-el.min)/(el.max-el.min)+'%')}
  set();el.oninput=()=>{S[k]=+el.value/(k==='tone'?1:100);set();air.apply();night.still()};el.onchange=save
 }
}
function applyMix(values){
 if(!values)return
 values.forEach((n,i)=>S[mixKeys[i]]=n);air.apply();night.still();save();mixer()
}
function scenery(){
 panel(T('Window seat','窗边夜景','窓辺'),'<div class="views">'+stations().map(i=>action('pin'+i,'<img src="city'+i+'.webp" alt=""><span>'+views()[i]+(S.scene===i?' ✓':'')+'</span>','pic'+(S.scene===i?' selected':''))).join('')+'</div>'+
 dj.scenery()+row(action('autoScene',T('Follow station','跟随电台','選局と連動')+(S.scene===-1?' ✓':''))+action('motion',T('Motion','动态光影','動き')+(S.motion?' ✓':' —')))+
 '<label class="setting"><span>'+T('Dimmer','调暗','調光')+'</span><input type="range" min="0" max="90" id="dim" value="'+Math.round(100*S.dimmer)+'"><output></output></label>'+
 hint(T('Try the chime, crane, lamp and skyline. On narrow screens, swipe the view sideways.','试试风铃、纸鹤、台灯和远处的天际线。窄屏可以左右滑动窗景，赏景模式可收起电台。','風鈴、折り鶴、ランプ、遠くの空をタップ。狭い画面では左右にスワイプできます。')),'scenery')
 const el=$('#dim')
 el.oninput=()=>{S.dimmer=+el.value/100;dim();el.nextElementSibling.textContent=el.value+'%';el.style.setProperty('--v',el.value/.9+'%')};el.oninput();el.onchange=save
}
function timerBox(){
 panel(T('Sleep timer','睡眠定时','スリープタイマー'),hint(T('Music and background sounds fade together over the last 15 seconds. Leave the radio open.','最后 15 秒音乐和环境声会一起渐弱。请保持电台打开。','最後の15秒で音楽と環境音が一緒に消えます。ラジオを開いたままにしてください。'))+
 row([10,20,30,45,60,0].map(i=>action('time'+i,i?i+' min':T('Off','关闭','オフ'))).join(''))+
 '<label class="setting"><span>'+T('Minutes','分钟','分')+'</span><input id="sleep" type="range" min="1" max="120" step="1" value="25"><output>25</output></label>'+
 row(action('startSleep',T('Start timer','开始计时','開始'),'primary')))
 $('#sleep').oninput=e=>e.target.nextElementSibling.textContent=e.target.value
}
const lines=()=>T([
'At the corner café, a single cup is still warm. There is no need to finish everything tonight.',
'The river carries the lights of the bridge in a hundred small pieces. Let a thought float by without following it.',
'Side B begins where the crowd goes quiet. Keep one small moment from today for yourself.',
'Past the last traffic light, the sky is almost blue. The road home knows all the turns.',
'The map says we came back to the same place. But now the tree outside has flowered.'],[
'街角咖啡馆里，还有一只温热的杯子。今晚不必把所有事情都做完。',
'河水把桥灯揉成了几百片碎金。让一个念头自己漂远，不必跟上去。',
'唱片翻到 B 面，人群渐渐安静。今天有没有一件小事，想留给自己？',
'最后一个红绿灯之后，夜色已经泛蓝。回家的路记得每个转弯。',
'地图说我们回到了原来的地方。可是窗外的那棵树，已经开花了。'],[
'角の喫茶店には、まだ温かいカップがひとつ。今夜すべてを終わらせなくてもいい。',
'川面には橋の光がいくつにも揺れています。浮かんだ思いをそのまま流してみましょう。',
'レコードを裏返すと、街が少し静かになりました。今日のひとことを自分のために。',
'最後の信号を過ぎると、空はもう薄い青。帰り道はすべての曲がり角を覚えています。',
'地図の上では出発点に戻ったけれど、窓の外のあの木には花が咲いている。'])
function deskAction(a){
 const i=+a.match(/\d+$/)?.[0],cmd=a.replace(/\d+$/,'')
 switch(cmd){
 case 'library':shelf('all');break
 case 'tracklist':shelf('here');break
 case 'tab':shelf(['all','here','liked','tape'][i]);break
 case 'spin':
  closeBox();programme.end();choose(i,albumTab==='tape'?'tape':albumTab==='here'?'station':'all',true);break
 case 'love':toggleLike(i);shelf(albumTab,true);break
 case 'put':
  if(S.tape.includes(i))S.tape.splice(S.tape.indexOf(i),1);else S.tape.push(i)
  if(S.mode==='tape'&&!S.tape.includes(S.track))S.mode='all'
  save();lights();shelf(albumTab,true);break
 case 'raise':case 'lower':{
  const j=S.tape.indexOf(i),k=j+(cmd==='raise'?-1:1)
  if(j>=0&&k>=0&&k<S.tape.length){S.tape.splice(j,1);S.tape.splice(k,0,i);save();shelf('tape',true)}break
 }
 case 'runTape':closeBox();programme.end();choose(S.tape[0],'tape',true);break
 case 'mix':mixer();break
 case 'blend':applyMix(blend[i]);break
 case 'keepMix':S.mixes[i]=mixKeys.map(k=>S[k]);save();mixer();toast(T('Mix saved','混音已保存','ミックスを保存'));break
 case 'loadMix':if(S.mixes[i])applyMix(S.mixes[i]);else toast(T('Save a mix here first.','先在这里保存混音。','先に保存してください。'));break
 case 'listen':if(air.playing){programme.snapshot();programme.dismiss();air.stop()}else choose(S.track);mixer();break
 case 'fx':S.fx=!S.fx;save();mixer();break
 case 'scenes':scenery();break
 case 'motion':S.motion=!S.motion;save();dim();scenery();break
 case 'pin':case 'autoScene':S.scene=a==='autoScene'?-1:i;save();night.show(scene());closeBox();break
 case 'timer':timerBox();break
 case 'time':case 'startSleep':{
  const n=a==='startSleep'?+$('#sleep').value:i
  programme.end();stopAt=S.deadline=n?Date.now()+n*60000:0;save()
  if(air.playing)air.level(S.volume);clock();closeBox();break
 }
 default:return false
 }
 return true
}
