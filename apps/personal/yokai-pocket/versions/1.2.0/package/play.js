function route(){
 const r=S.run
 return '<div class="path">'+stageNames[S.lang].map((a,i)=>'<span title="'+a+'" class="'+(i+1<r.n?'done':i+1===r.n?'here':'')+(boss(i+1)?' boss':'')+'">'+(S.stamps.includes(i+1)?'✦':i+1)+'</span>').join('')+'</div>'
}
function mapPanel(){
 const r=S.run
 const wards=r.relics.map(i=>line(relicData()[i][0],relicData()[i][1])).join('')
 panel('map',tr('百鬼夜行','百鬼夜行','Night parade'),route()+chapter(r.n)+quest(r)+'<div class="center">'+place(r.n)+'　'+(r.hard?'★ ':'')+(r.risk?tr('险路','険路','Wild path'):tr('灯路','灯りの道','Lantern path'))+'</div><p>'+tr('每场胜利可结识一名新伙伴。第 3、6、8 站有强敌。','勝利で新しい仲間に出会える。3、6、8 番目には大妖怪が待つ。','A new companion joins after each win while any remain. Bosses await at stops 3, 6 and 8.')+'</p>'+teamUI()+'<h3>'+tr('本轮御守','今回のお守り','Run charms')+'</h3>'+(wards||tr('战后可选','勝利で獲得','Choose one after battle.'))+'<div class="actions">'+btn('log',tr('图鉴','図鑑','Journal'))+btn('guide',guide())+btn('close',tr('返回','戻る','Back'),'primary')+'</div>',true)
}
function teamUI(){
 return '<div class="team">'+S.run.p.map(a=>'<button data-a="profile:'+a.id+'">'+img(a.id)+'<b>'+nm(a.id)+'</b><small>♥ '+a.hp+'/'+a.max+'</small></button>').join('')+'</div>'
}
function pausePanel(){
 panel('pause',opts(),'<p>'+tr('最高站点','最高到達点','Best stop')+'　'+S.top+'/8　 ·　'+tr('通关','踏破','Clears')+' × '+S.won+'　 ·　✦ '+S.stars+'</p><div class="actions">'+['中文','日本語','English'].map((a,i)=>btn('lang:'+i,a,S.lang===i?'primary':'')).join('')+'</div><div class="actions">'+btn('sound',tr('音乐与音效','音楽と効果音','Sound')+' '+(S.sound?'ON':'OFF'))+btn('motion',tr('动效','演出','Motion')+' '+(S.motion?'ON':'OFF'))+'</div><div class="actions">'+btn('guide',guide())+btn('precision',tr('精准防御','見切り','Timed guard')+(S.timing?' ON':' OFF'))+btn('tales',bookName())+btn('map',tr('夜行路线','道のり','Route'))+btn('restart',tr('重新出发','やり直す','Restart'),'danger')+'</div><div class="actions">'+btn('close',tr('继续夜行','旅を続ける','Resume'),'primary')+'</div>',true)
}
function restartPanel(){
 panel('restart',tr('新的旅程','新しい旅','New run'),'<p>'+tr('返回第一站。保留金币、图鉴、羁绊和自制画像。本轮御守将清空。','最初から再挑戦。お金、図鑑、絆、絵は残り、お守りだけ失われます。','Return to stop one. Keep coins, allies, portraits and bonds. Run charms expire.')+'</p><div class="actions">'+btn('close',tr('取消','キャンセル','Cancel'))+btn('again',tr('启程','出発','Begin'),'primary')+(S.won?btn('hard',tr('困难夜行','上級','Hard mode')):'')+'</div>',true)
}
function endPanel(){
 const r=S.run,rest=r.phase==='rest',won=r.phase==='victory'
 const victory=tr('万灯归夜','万灯の夜','Lanterns alight'),loss=tr('夜深了','夜が更けた','Nightfall')
 const next=tr('下一站','次の停留所','Next')
 let body=route()+'<div class="line"><div class="grow"><b>'+place(r.n)+' · '+(r.phase==='loss'?tr('暂别','別れ','Farewell'):tr('净化成功','浄化成功','Cleared'))+'</b><p>'+tr('本轮净化','浄化','Defeated')+' × '+r.kills+'　 '+coins(S.gold)+'</p></div>'
 if(r.phase!=='loss'){
 body+='<div>+'+r.reward+'　'+tr('金币','銭','coins')+'</div>'
 if(r.guest>=0)body+='<button class="line" data-a="profile:'+r.guest+'">'+img(r.guest,'portrait')+'<b>＋ '+nm(r.guest)+'</b></button>'}
 body+='</div>'+ (r.phase==='loss'?'':quest(r))
 if(r.phase!=='loss')body+=chapter(r.n)
 if(!rest){if(won)body+='<div class="frame"><b>'+bookName()+'</b><p>'+ending(r)+'</p></div>'
 body+='<div class="garden endGarden">'+r.p.map((h,i)=>'<button data-a="profile:'+h.id+'">'+img(h.id)+'</button>').join('')+'</div><p>'+ (won?tr('八站灯火已点亮。困难模式解锁。','八つの灯りがともった。上級解放。','All eight lights shine. Hard mode unlocked.'):tr('带上已结缘的伙伴，再试一次。','仲間と一緒にもう一度。','Take your new companions on the next run.'))+'</p>'
 body+='<div class="actions">'+btn('log',tr('图鉴','図鑑','Journal'))+btn('again',tr('再来一局','もう一度','New run'),'primary')+(S.won?btn('hard',tr('困难夜行','上級','Hard mode')):'')+'</div>'
 return panel('end',won?victory:loss,body,false,false)
 }
 const relics=relicData()
 body+='<h3>'+tr('战后整备','支度','Between battles')+'　<small>'+r.p.map(a=>nm(a.id)+' '+a.hp+'/'+a.max).join('　')+'</small></h3>'
 if(deciding(r))body+=branch(r)
 else if(!r.picked){
 body+='<p>'+tr('三选一。御守在本轮夜行中持续生效。','ひとつ選択。お守りは今回の旅で有効。','Pick one. Charms last until this run ends.')+'</p><div class="choices">'+[...r.choices,-1].map(i=>'<button class="tile" data-a="claim:'+i+'">'+charm(i)+'<b>'+(i<0?tr('温泉','温泉','Hot spring'):relics[i][0])+'</b><small>'+(i<0?tr('全队回复 5','全員 +5 HP','Heal the party 5'):relics[i][1])+'</small></button>').join('')+'</div>'
 }else{
 const n=r.n+1
 body+='<div class="actions">'+btn('map',titleMap()+' →','primary')+'</div>';body+='<h3>'+next+'　'+place(n)+' '+(boss(n)?'★':'')+'</h3><div class="row">'+[0,1].map(i=>'<button class="tile" data-a="path:'+i+'">'+img(i&&!boss(n)?18+(n*3+S.rounds)%18:waves[n-1][0])+'<b>'+(i?tr('险路','険路','Wild path'):tr('灯路','灯りの道','Lantern path'))+'</b><small>'+(i?tr('敌方生命 +2，重击 +1，金币 +16，星砂 +1','敵 HP +2、強打 +1、銭 +16、星砂 +1','Foes +2 HP, smash +1, coins +16, dust +1'):tr('常规战斗 · 稳步前行','通常戦 · 安定した道','Standard fight'))+'</small></button>').join('')+'</div>'
 }
 body+='<div class="frame"><div class="row">'+btn('yard',courtyard())+btn('log',tr('更换伙伴','仲間交代','Change party'))+(r.shop?tr('摊位已售罄','売り切れ','Sold out'):btn('buy:0',coins(20)+tr('团子 · 全队 +4','団子 · 全員 +4','Dango · heal 4'),'',S.gold<20)+btn('buy:1',coins(20)+tr('灵力补满','霊力満タン','Fill spirit'),'',S.gold<20))+'</div></div>'
 panel('end',tr('夜市小憩','夜市でひと休み','Lantern market'),body,false,false)
}
function journal(tab='log'){if(tab==='garden')return yard()
 inspectTab=tab;let r=S.run
 let title=tr('百物图鉴','百物図鑑','Spirit journal')+'　'+S.owned.length+'/36'
 let tabs='<div class="tabs">'+['log','summon','garden'].map((a,i)=>btn('tab:'+a,tr(['伙伴','唤灵','庭院'],['仲間','召喚','庭'],['Party','Summon','Garden'])[i],a===tab?'sel':'')).join('')+'</div>',body=''
 if(tab==='log'){
 const ids=[...S.owned,...names[0].map((_,i)=>i).filter(i=>!S.owned.includes(i))]
 body=teamUI()+'<p>'+tr('点伙伴查看灵术。开战前或站间可以换队，替补继承当前位置的剩余生命。','仲間を選ぶと霊術を確認。開戦前と戦闘後に交代可能。残り HP を引き継ぎます。','Inspect a spirit to swap before the first move or between fights. Replacements inherit remaining HP.')+'</p><div class="grid">'+ids.map(id=>{
 let open=S.owned.includes(id)
 return '<button class="tile '+(open?'':'lock ')+(r.p.some(h=>h.id===id)?'squad':'')+'" data-a="profile:'+id+'">'+img(id)+(open?nm(id)+(rnk(id)?' ✧'+rnk(id):''):'? ? ?')+'</button>'
 }).join('')+'</div>'
 }else if(tab==='garden'){
 body='<div class="garden">'+S.owned.map((id,i)=>'<button style="--d:-'+i*.33+'s" data-a="profile:'+id+'">'+img(id)+'</button>').join('')+'</div><div class="frame">'+line(tr('羁绊','絆','Bond'),tr('每胜 4 场提升 1 生命，最高三阶。','4 勝ごとに HP +1、最大三段。','Every four wins grants 1 HP, up to three ranks.'))+'</div>'
 }else{
 body='<div class="frame center"><div class="big">✦ '+S.stars+'　 '+coins(S.gold)+'</div><p>'+tr('写下一件身边的物品，找出寄宿其中的妖怪。也可用 Cove 选择照片来辨认。','持ち物の名前を入力するか、Cove で写真を読み取ってください。','Name a household object or choose a picture with Cove. Discover the spirit hiding inside.')+'</p><input id="object" maxlength="48" autocomplete="off" placeholder="'+tr('例如：耳机、茶杯、雨伞…','たとえば、時計や風鈴…','Try headphones, a cup, an umbrella…')+'"><div class="actions">'+btn('summon',tr('寻灵','探す','Find spirit'),'primary')+(cap('images.recognize')?btn('photo',tr('照片识别','写真で探す','Scan photo')):'')+'</div><p><small>'+tr('新伙伴消耗 3 星砂。战斗获胜可以收集星砂。','新しい仲間には星砂 3 個が必要。勝利で入手。','A new spirit costs 3 stardust. Win battles to earn more.')+'</small></p></div>'+ (S.owned.length<36?'<div class="actions">'+btn('lot',coins(65)+tr('抽取未收录伙伴','新しい仲間を引く','Draw a new spirit'),'',S.gold<65)+'</div>':'')
 }
 panel('log',title,tabs+body)
}
function story(id){
 return S.stories[id]||tr(['只要捧起热茶，就能看见故乡的灯火。','听见铃声时，它已经越过了三重鸟居。','它总会站在你和风雨之间。','它把失眠的夜晚装进一颗小小的铃铛。','潮声一响，千万片落叶应声而起。','雷声过后，屋檐下会多出一颗糖。'],['湯気の向こうに故郷の灯りが見える。','鈴の音よりも速く鳥居をくぐる。','嵐の日はいつも隣にいてくれる。','眠れない夜を小さな鈴にしまう。','潮騒に合わせて落ち葉が舞う。','雷のあとに小さな飴を残す。'],['A cup of tea recalls the lights of home.','Already past the third gate before the bell rings.','Never lets a friend face the rain alone.','Keeps sleepless nights in a tiny bell.','The tide calls and a thousand leaves rise.','Leaves a sweet on the sill after a thunderstorm.'])[schools[id]]
}
function profile(id){
 viewId=id
 const r=S.run,own=S.owned.includes(id),enlisted=r.p.some(h=>h.id===id)
 const portrait=S.skins[id]?'<img class="portrait" src="'+S.skins[id]+'" alt="">':face(id,'portrait')
 let html='<div class="line">'+portrait+'<div class="grow"><b>'+skill(id)+'　♡ '+maxLife(id)+'</b><p>'+skills(id)+'</p><small>'+tr('羁绊','絆','Bond')+' '+(S.bond[id]||0)+' · '+('✦'.repeat(rnk(id))+'✧'.repeat(3-rnk(id)))+'</small></div></div>'
 html+='<div class="actions">'+btn('demo:'+id,tr('试招 · 动作鉴赏','演出を見る','Move showcase'),'primary')+'</div>'
 if(own)html+='<div class="center"><small>✧ '+perkCopy(id)+'</small></div>'
 if(own)html+=appearance(id);if(!own)html+='<p>'+tr('在夜行中遇见它，或在唤灵页寻找。','夜行や召喚で仲間にしよう。','Meet them on the road or try summoning.')+'</p>'
 else{
 html+='<div class="frame"><p>'+esc(story(id))+'</p><div class="actions">'+(cap('speech.speak')?btn('speak',tr('听故事','聞く','Listen')):'')+(cap('chat.addToDraft')?btn('share',tr('放入对话草稿','下書きに追加','Add to chat draft')):'')+'</div></div>'
 if(!enlisted&&(r.phase==='rest'||(r.phase==='fight'&&!r.turn)))html+='<h3>'+tr('替换哪位伙伴？','誰と交代？','Replace an ally')+'</h3><div class="team">'+r.p.map((h,i)=>'<button data-a="trade:'+i+'">'+img(h.id)+nm(h.id)+'</button>').join('')+'</div>'
 if(cap('images.generatePixel')||cap('ai.generateLocal'))html+='<div class="actions">'+(cap('images.generatePixel')?btn('skin',tr('创作像素肖像','絵を作る','Pixel portrait')):'')+(cap('ai.generateLocal')?btn('story',tr('创作小传','物語を作る','Write story')):'')+'</div>'
 }
 panel('profile',own?nm(id):'???',html+'<div class="actions">'+btn('close',tr('返回图鉴','図鑑へ','Journal'),'primary')+'</div>',true)
}
function findSpirit(v){
 const text=v.trim().toLowerCase()
 const keys=['cup|tea|coffee|杯|抹茶','cat|ねこ|猫','umbrella|伞|傘','mask|面具|面罩','lantern|灯笼|提灯','drum|鼓','cucumber|黄瓜|胡瓜','fire|火','fox|狐','horn|角','headphone|earbud|earphone|耳机|イヤホン|ヘッドホン','teapot|茶壶|急須','rabbit|兔|うさぎ','carp|鲤|鯉','crow|乌鸦|カラス','mochi|糯米|麻薯|大福','helmet|头盔|兜','nine.tail|九尾','kettle|水壶|やかん','bell|铃铛|鈴','plant|cactus|flower|植物|花盆|仙人掌|多肉|サボテン','keyboard|键盘|キーボード','daruma|达摩|だるま','rice|饭团|おにぎり','folding fan|扇','wind chime|风铃|風鈴','raccoon|狸','owl|猫头鹰|フクロウ','letter|mail|信封|邮筒|手紙','fish|鱼|魚','clock|watch|钟|表|時計','mirror|镜|鏡','mushroom|蘑菇|きのこ','bamboo|竹','star|星','dragon|龙|竜']
 let id=keys.findLastIndex(k=>new RegExp(k).test(text))
 if(id<0)id=Array.from(text).reduce((a,ch)=>(a*31+ch.codePointAt(0))%36,0)
 proposal={kind:'summon',id}
 const known=S.owned.includes(id)
 panel('gift',tr('与你结缘','縁を結ぶ','An encounter'),'<div class="center">'+img(id,'portrait')+'<h3>'+nm(id)+' · '+skill(id)+'</h3><p>'+esc(text)+'　→　'+skills(id)+'</p><p>'+esc(story(id))+'</p></div><div class="actions">'+btn('cancelGift',tr('返回','戻る','Back'))+btn('keep',known?tr('查看伙伴','仲間を見る','Inspect'):tr('结缘','迎える','Recruit')+' ✦ 3','primary',!known&&S.stars<3)+'</div>',true)
}
async function tool(key){
 const id=viewId
 requesting=true;let title=$('#dialog-title')
 if(title)title.textContent=tr('等待 Cove…','Cove を待っています…','Waiting for Cove…')
 const choice=$('#object')
 try{
 if(key==='photo'){
  const result=await host.images.recognize({prompt:'Name the single most prominent everyday object or animal in this picture. Give one short English noun phrase, no other text.'})
  if(result?.text&&choice){choice.value=result.text.trim().slice(0,48);findSpirit(choice.value)}
 }else if(key==='speak')await host.speech.speak({text:nm(id)+'. '+story(id),language:['zh-CN','ja-JP','en-US'][S.lang]})
 else if(key==='share'){await host.chat.addToDraft('Yōkai Pocket · '+nm(id)+'\n'+skill(id)+' · '+skills(id)+'\n'+story(id));tip(tr('已添加到草稿','下書きに追加しました','Added to draft'))}
 else{
  let value
  if(key==='skin'){
  const x=await host.images.generatePixel({prompt:'A single cute '+names[2][id]+' Japanese spirit wearing a tiny scarf, warm pixel art game portrait, strong silhouette, deep indigo background, no text.'})
  if(!x||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(x.dataUrl)||x.dataUrl.length>150000)return
  value=x.dataUrl
  }else value=(await host.ai.generateLocal('Write one gentle folklore vignette in '+['Simplified Chinese','Japanese','English'][S.lang]+' about a tiny Japanese spirit called '+nm(id)+' with this skill: '+skills(id)+'. Set it in a lantern market. Two short sentences only.')).trim().slice(0,300)
  if(!value)return
  proposal={kind:key,id,value}
  panel('gift',nm(id),'<div class="frame center">'+(key==='skin'?'<img style="image-rendering:pixelated;width:10em;margin:auto" src="'+value+'" alt="">':'<p>'+esc(value)+'</p>')+'</div><div class="actions">'+btn('cancelGift',tr('取消','戻る','Cancel'))+btn('keep',tr('保存到图鉴','図鑑に保存','Save to journal'),'primary')+'</div>',true)
 }
 }catch{tip(tr('这项能力暂不可用，请检查模型与授权。','モデルと権限をご確認ください。','Check the model and permissions in Cove.'))}
 finally{requesting=false;if(title?.isConnected)title.textContent=key==='photo'?tr('唤灵','召喚','Summon'):nm(id);if(stale||offline)syncNotice()}
}
function acceptGift(){
 const {kind,id,value}=proposal
 if(kind==='summon'){
  if(!S.owned.includes(id)){if(S.stars<3)return;S.stars-=3;gain(id)}
 }else (kind==='skin'?S.skins:S.stories)[id]=value
 proposal=null;save();bell();profile(id)
}
async function input(code){
 if(!booted||stale||offline){if(code==='reload'&&!offline)location.reload();return}
 if(locked||requesting)return
 const r=S.run,[key,arg]=code.split(':'),id=+arg
 if(key!=='sound')audioOn()
 if(demo!==null){
 if(key==='scene'){
 stageDemo=stageDemo%8+1
 $('#bg').style.backgroundImage='url('+artURL(area(stageDemo)+'.webp')+')'
 $('.scenePick').textContent=place(stageDemo)+'　↻'
 return
 }
 if(key==='repeatDuo')return duoAgain();if(key==='try0'||key==='try2')return rehearse(key==='try2')
 if(key==='prev'||key==='next')return perform((demo+(key==='next'?1:35))%36)
 if(key==='finish'||key==='pause'||key==='close'){
 const old=demo;demo=null;casts=[];particles=[];$('#stage').classList.remove('demo');render();if(pairMode!==null){pairMode=null;return harmony()}profile(old)
 }
 return
 }
 if(/^m[012]$/.test(code)){
 if(!veil.hidden)return
 let grade=0
 if(key==='m1'&&!r.lastGuard&&(S.timing)&&!intent().heal){
 locked=true;grade=await timedGuard();locked=false
 if(stale||offline)return
 if(grade)tip(grade===2?tr('完美防御','完全防御','Perfect'):tr('精准防御','見切り','Precise'),900)
 }
 const move=resolve(+key[1],grade)
 if(!move)return
 S.learn=false;locked=true;save()
 try{await sequence(move);await salute(r)}finally{locked=false;render()}
 if(r.phase==='rest'||r.phase==='victory'){
  ;[62,69,74,77,81,86].forEach((v,i)=>note(v,.8,.24,i*.095))
  if(S.motion)for(let j=0;j<5;j++)burst(j,palette[j%4],40)
 }else if(r.phase==='loss')note(50,1.5,.25,0,'triangle',60)
 return
 }
 if(key!=='sound')note(74,.14,.12,0,'triangle')
 if(/^p[012]$/.test(key)||/^e[01]$/.test(key)){
 if(!veil.hidden||r.phase!=='fight')return
 let i=+key[1]
 if(key[0]==='p'&&r.p[i].hp){
 if(!ready().includes(r.p[i]))return tip(tr('本轮已行动','この巡は行動済み','Already acted this round'))
 r.active=i
 }else if(key[0]==='e'&&r.e[i].hp)r.target=i
 render();hint(r.energy>=cost()?2:showArc);save();return
 }
 switch(key){
 case 'yard':case 'season':case 'pal':case 'thing':case 'pond':case 'feed':case 'cuddle':case 'friend':case 'togglepet':case 'decor':case 'purchase':case 'pic':case 'album':case 'moment':return gardenAct(key,id)
 case 'oldmap':case 'focus':case 'detour':case 'giftroad':case 'skiproad':case 'nighttrain':case 'road':return onRoad(key,id)
 case 'pairs':return harmony()
 case 'precision':S.timing=!S.timing;save();return pausePanel()
 case 'duopreview':return pairPreview(id)
 case 'rise':{
 let g=S.home
 if(!evoIds.includes(viewId)||!(g.progress[viewId]>=evoNeed(viewId)))return
 g.evo[viewId]=true;g.evolved[viewId]=!evolved(viewId);bell();save();profile(viewId)
 if(S.motion)$('#veil .portrait')?.animate([{filter:'brightness(4)',transform:'scale(.45)'},{filter:'brightness(1.7)',transform:'scale(1.24)'},{filter:'none',transform:'scale(1)'}],{duration:850})
 return}
 case 'skinset':S.home.look[viewId]=id;save();return profile(viewId)
 case 'illusion':r.target=1;render();return tip(tr('识破分身，锁定护卫','幻を発見','Decoy! Guard targeted'))
 case 'demo':return perform(id)
 case 'tales':return tales()
 case 'vow':if(deciding(r)&&(id===0||id===1)){r.decisions[r.n]=id;if(id)r.song++;else r.fire++;save();bell();endPanel()}return
 case 'close':return back()
 case 'rotate':if(rotate()){render();save();tip(tr('站位已轮换','位置を交代','Positions changed'),900)}return
 case 'guide':return guidePanel()
 case 'map':return walkMap()
 case 'wallet':return journal('summon')
 case 'pause':return pausePanel()
 case 'restart':return restartPanel()
 case 'hard':case 'again':
 if(key==='hard'&&!S.won)return
 newRun(r.p.map(a=>a.id),key==='hard');dismiss();render();save();return
 case 'lang':S.lang=id;render();pausePanel();save();return
 case 'motion':S.motion=!S.motion;render();pausePanel();save();return
 case 'sound':S.sound=!S.sound;if(!S.sound&&au)master.gain.setTargetAtTime(.0001,au.currentTime,.01);else audioOn();pausePanel();save();return
 case 'log':journal();return
 case 'tab':journal(arg);return
 case 'profile':return profile(id)
 case 'trade':if(trade(viewId,id)){save();journal();bell()}return
 case 'claim':if(!deciding(r)&&claim(id)){save();endPanel();bell()}return
 case 'buy':if(buy(id)){save();endPanel();bell()}return
 case 'path':if(!deciding(r)&&r.phase==='rest'&&r.picked){begin(!!id);dismiss();render();save();bell()}return
 case 'summon':{let text=$('#object').value.trim();if(!text){$('#object').focus();return}return findSpirit(text)}
 case 'lot':{
 if(S.gold<65||S.owned.length>=36)return
 let choice=shuffle(names[0].map((_,i)=>i).filter(i=>!S.owned.includes(i)))[0]
 S.gold-=65;gain(choice);save();bell();return profile(choice)
 }
 case 'keep':if(proposal)acceptGift();return
 case 'cancelGift':if(proposal?.kind==='summon')journal('summon');else profile(viewId);proposal=null;return
 case 'photo':case 'speak':case 'skin':case 'share':case 'story':return tool(key)
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&!el.disabled)input(el.dataset.a);else if(e.target===veil)back()})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.repeat||e.isComposing||!booted)return
 if(e.key==='Escape'){input(veil.hidden?'pause':'close');return}
 if(!veil.hidden){if(e.key==='Enter'&&e.target.id==='object')input('summon');return}
 const a={'1':'m0','2':'m1','3':'m2',q:'p0',w:'p1',e:'p2',r:'rotate',ArrowLeft:'e0',ArrowRight:'e1',b:'log','?':'guide'}[e.key]
 if(a){e.preventDefault();input(a)}
})
document.addEventListener('visibilitychange',()=>{if(au){if(document.hidden)au.suspend().catch(()=>{});else if(S.sound)audioOn()}})
init()
