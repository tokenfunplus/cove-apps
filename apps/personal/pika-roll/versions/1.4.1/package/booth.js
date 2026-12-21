'use strict'
let changing=false,mode=1,seconds=3,poseSet=[],take=0,pool=[],pendingFiles=null
const poseNames=()=>cueWords('Big smile|Make a heart|Peace sign|Tilt left|Close your eyes|A little wink|Puff your cheeks|Look surprised|Tiny heart|Chin on hand|Point up|Look to the right|Air kiss|Strike a star pose|Freestyle!|Laugh out loud','灿烂微笑|双手比心|剪刀手|向左歪头|闭上眼睛|眨眨眼|鼓起脸颊|假装惊讶|指尖比心|手托下巴|指向天空|看向右边|送个飞吻|巨星登场|自由发挥|放声大笑','にっこり|ハートを作る|ピース|左に傾けて|目を閉じて|ウインク|ほっぺを膨らませて|びっくり|指ハート|あごに手|上を指して|右を向いて|投げキス|スターのポーズ|自由に！|大笑い')
const cueWords=(...translations)=>translations[voiceCode()?P.voice:lang].split('|')
const modes=()=>tr('Single|Four shots|Pose game|Pick 4 of 8','单张补拍|四连拍|姿势挑战|八选四','1枚|4連写|ポーズ|8枚から4枚')
const takeCount=()=>[1,4,4,8][mode]
const nativeAvailable=()=>!!window.cove?.supports?.('camera.capture')
const browserAvailable=()=>!window.cove&&typeof window.liveBooth==='function'
function randomCues(){
 const a=Array.from({length:16},(_,i)=>i)
 poseSet=Array.from({length:4},()=>a.splice(Math.floor(Math.random()*a.length),1)[0])
}
function promptList(){
 const words=poseNames()
 if(mode===2)return poseSet.map(i=>words[i])
 const sequence=cueWords("Look at the lens|Give me a smile|Your best pose|One more!","看镜头啦|笑一笑|换个姿势|最后一张","カメラを見て|にっこり|好きなポーズ|最後の一枚")
 return mode===0?[sequence[0]]:mode===3?[...sequence.slice(0,3),words[1],words[2],words[9],words[5],sequence[3]]:sequence
}
function positions(){
 return '<div class="switch startAt">'+S.frames.map((f,i)=>B('at'+i,num(i),active===i?'on':'soft')).join('')+'</div>'
}
function batch(){
 modal(T('Add photos','导入照片','写真を追加'),
 '<p>'+T('Start at this shot. Drop, paste or choose up to four images.','选择起始格，拖放、粘贴或选择最多四张照片。','開始位置を選び、写真を4枚まで追加。ドロップやペーストもできます。')+'</p>'+
 positions()+'<p class="sub">'+T('Photos stay in this session. Export your favourites before closing.','照片仅在当前会话保留，关闭前记得冲印保存。','写真はこの画面を閉じるまで。プリントして保存してください。')+'</p>'+B('pick',I('picture')+T('Select photos','选择照片','写真を選ぶ'),'primary'))
}
function shoot(){
 if(!poseSet.length)randomCues()
 const live=nativeAvailable()&&mode!==3||browserAvailable(),spokenHere=browserAvailable()||nativeAvailable()&&enhancedCamera()&&mode!==3
 const origin=mode===3?T('Choose eight photos and keep four.','选择八张照片，自选最喜欢的四张。','8枚からお好きな4枚を選びます。'):
 live?T('Pose between shots. Both strips fill automatically.','只管摆好姿势，照片自动排入两条相纸。','ポーズを変えるだけで2列に自動配置。'):
 T('Use your device’s photo picker. Live preview needs the camera host.','使用系统选图，实时取景需要支持相机的 Cove。','写真を追加できます。撮影には対応版が必要です。')
 const t=T('Voice guide','语音引导','音声ガイド')
 const voice=spokenHere?`<div class="voiceHeading"><b>${I('sound',17)} ${t}</b>
 ${voiceCode()&&!(P.voiceEngine==='local'&&hasStudioSDK())?B('audition',I('play',13)+T('Listen','试听','試聴'),'listen'):''}
 ${B('shutter',I(P.sound?'sound':'mute',15)+T('Shutter','快门音','シャッター'),'shutter '+(P.sound?'enabled':''))}</div>
 <div class="switch voices">${[3,1,2,0].map(i=>B('voice'+i,voiceLabels()[i],P.voice===i?'on':'soft')).join('')}</div>`:
 '<div class="sub">'+(live?T('Upgrade Cove for voice and live effects.','新版 Cove 可开启语音和实时特效。','音声とライブ効果にはCoveの更新が必要です。'):origin)+'</div>'
 modal(T('Camera studio','拍摄小屋','撮影ブース'),`<div class="shoot">
 <div class="switch studioModes">${modes().map((t,i)=>B('mode'+i,t,i===mode?'on':'soft')).join('')}</div>
 <div class="studioLayout"><div class="studioLeft">
 ${visualFrame()}
 ${mode===2?'<div class="prompts">'+promptList().map((s,i)=>'<span><b>'+num(i)+'</b>'+esc(s)+'</span>').join('')+ib('prompts','dice',T('New poses','更换姿势','別のポーズ'))+'</div>':mode===0?positions():live?'<p class="sub">'+origin+'</p>':''}
 ${live?'<div class="row delay"><span>'+T('Timer','倒计时','タイマー')+'</span>'+[0,3,5,10].map(n=>B('timer'+n,n?n+' s':T('Fast','快速','速写'),seconds===n?'on':'soft')).join('')+'</div>':''}
 </div>
 <div class="studioRight">${voice}${enginePanel()}
 <div class="effectPanel"></div></div></div>
 <div class="row studioActions">${B('rehearse',I('play',15)+T('Visual demo','样片演练','デモ'),'soft')}
 ${B('begin',I('camera',21)+(live?T('Start session','进入取景','撮影へ'):mode===3?T('Choose 8','选取八张','8枚選択'):T('Camera / photos','拍照或选图','カメラ・写真')),'primary fill')}</div></div>`,'wide studio')
 showLens(P.effect,mode===0?stripIndex(active,S.pick):0)
 setupEffects(P.effect,P.faceMasks,(fx,pair,kind,style)=>{
  if(kind!=='compare'){
   P.effect=fx;P.faceMasks=pair;P.portrait=style
   if(kind!=='slider')storeBoothPrefs()
  }
  showLens(fx,mode===0?stripIndex(active,S.pick):0,pair,style,kind!=='fx'&&kind!=='mask'&&kind!=='scene')
 })
 $$('.voices button,.studioModes button,.delay button,.shutter,.voiceEngine button').forEach(b=>b.setAttribute('aria-pressed',String(b.matches('.on,.chosen,.enabled'))))
}

async function readLocal(file){
 if(file.size>25e6||!/^image\/(jpeg|png|webp|gif|heic|heif|avif|bmp)$/i.test(file.type))throw Error('Unsupported image')
 const url=await new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reader.onabort=()=>reject(Error('Read failed'));reader.readAsDataURL(file)
 })
 return decodePhoto(url)
}
async function decodePhoto(url){
 const im=await loadImage(url),scale=Math.min(1,1690/Math.max(im.naturalWidth,im.naturalHeight))
 const out=cv(im.naturalWidth*scale,im.naturalHeight*scale),c=ctx(out)
 c.imageSmoothingQuality='high';c.drawImage(im,0,0,out.width,out.height)
 return frame(out)
}
function applyPhotos(list,at=0,event='capture'){
 if(!list.length)return
 remember()
 list.forEach((f,i)=>{S.frames[(at+i)%4]=event?{...f,lens:[P.effect,P.effect],masks:[P.faceMasks.slice(),P.faceMasks.slice()],portraits:[copy(P.portrait),copy(P.portrait)]}:f})
 active=(at+list.length)%4;pool=[];selected=-1
 closeBox();refresh('enter')
 if(event)progress(event)
 if(event&&mode===2&&list.length===4)progress('pose')
 tone('pop')
 const indicator=$('.switcher span'),label=indicator.textContent
 const note=list.length===1?T('Updated ','已更新第 ','更新 ')+num(at)+T('',' 格','枚目'):T('Added ','已排入 ','追加 ')+list.length+' / 4'
 indicator.textContent=note
 animate(indicator,[{opacity:.3,color:'#b81144'},{opacity:1,color:'#ed2450'}],350)
 setTimeout(()=>{if(indicator.textContent===note)indicator.textContent=label},2400)
}
let chosen=[]
function shortlist(){
 modal(T('Choose your four','挑选四张','4枚選んでください'),'<div class="pool">'+pool.map((x,i)=>B('select'+i,'<canvas></canvas><span></span>','pickImg',num(i))).join('')+'</div><div class="row"><p class="fill" id="count"></p>'+done('finish')+'</div>','wide')
 $$('.pool canvas').forEach((v,i)=>v.replaceWith(transform(cv(360,240),{...pool[i],masks:[P.faceMasks,P.faceMasks],portraits:[P.portrait,P.portrait]},roll().settings,i+1)))
 showChosen()
}
function showChosen(){
 $$('.pool button').forEach((b,i)=>{const n=chosen.indexOf(i);b.classList.toggle('chosen',n>=0);b.querySelector('span').textContent=n<0?'':num(n)})
 $('#count').textContent=chosen.length+' / 4';$('[data-a=finish]').disabled=chosen.length!==4
}
function receive(list){
 if(mode===3){pool=list;chosen=[];shortlist()}
 else applyPhotos(list,mode===0?active:0)
}
function pickFiles(purpose){
 pendingFiles=purpose
 const input=purpose==='device'?'#snap':'#files'
 $('#files').multiple=purpose!=='replace'
 $(input).value='';$(input).click()
}
async function loadFiles(files,purpose='bulk'){
 if(changing||!files.length)return
 changing=true
 const count=purpose==='pool'?8:purpose==='bulk'?4:1
 try{
  if(purpose==='pool'&&files.length<8){toast(T('Choose eight photos at once.','请一次选择八张照片。','8枚まとめて選んでください。'));return}
  const list=[]
  for(const file of files.slice(0,count))list.push(await readLocal(file))
  if(purpose==='device'){
   pool.push(...list);tone('snap')
   if(pool.length<takeCount())deviceStep()
   else receive(pool)
  }else if(purpose==='pool')receive(list)
  else applyPhotos(list,active,null)
 }catch{toast(T('Choose a supported photo under 25 MB.','请选择 25 MB 以内的有效图片。','25 MB以下の画像を選択してください。'))}
 finally{changing=false;pendingFiles=null}
}
function deviceStep(){
 const next=pool.length
 modal(T('Shot ','第 ','写真 ')+num(next)+' / '+takeCount(),'<div class="device"><h3>'+esc(promptList()[next])+'</h3><div class="recent">'+pool.map(()=>'<canvas></canvas>').join('')+'</div>'+B('device',I('camera')+T('Next photo','拍摄下一张','次の写真'),'primary')+'</div>')
 $$('.recent canvas').forEach((v,i)=>v.replaceWith(transform(cv(216,144),pool[i],roll().settings,i)))
}
async function begin(){
 if(changing)return
 pool=[]
 stopVisual();stopExample()
 const count=takeCount(),cues=promptList(),voiceLanguage=voiceCode(),sound=P.sound,effect=P.effect
 if(nativeAvailable()&&count<=4){
  changing=true
  try{
   const opts={count,intervalMs:seconds*1000,mirror:true,cues}
   if(enhancedCamera())Object.assign(opts,{sound,effect},voiceLanguage?{voiceLanguage}:{})
   if(hasStudioSDK()){
    if(voiceLanguage)opts.voiceEngine=P.voiceEngine
    if(P.faceMasks.some(Boolean))opts.faceMasks=P.faceMasks.slice()
   }
   if(portraitHost())Object.assign(opts,portraitOptions(P.portrait))
   const session=window.cove.camera.capture(opts)
   closeBox()
   const result=await session
   if(!result)return
   if(!Array.isArray(result.photos)||result.photos.length!==count)throw Error('Incomplete capture')
   const list=[]
   for(const image of result.photos){
    if(!image.dataUrl?.startsWith('data:image/jpeg;base64,'))throw Error('Invalid photo')
    list.push(await decodePhoto(image.dataUrl))
   }
   if(levelsValid(result.beauty)){P.portrait.levels=copy(result.beauty);storeBoothPrefs()}
   receive(list)
  }catch(error){if(/Allow camera\.capture|permission|grant/i.test(error?.message))toast(T('Allow camera access in Cove app settings.','请在 Cove 的小应用设置里允许相机权限。','Coveのアプリ設定でカメラを許可してください。'));else toast(T('Camera unavailable. Check permission or add photos.','相机未就绪，请检查权限或导入照片。','カメラの許可を確認するか写真を追加してください。'))}
  finally{changing=false}
 }else if(browserAvailable()){
  closeBox();window.liveBooth({mode:[0,1,3,2][mode],count,seconds,cues,voiceLanguage,sound,effect,faceMasks:P.faceMasks.slice(),portrait:portraitOptions(P.portrait),receive:(items,levels)=>{
   if(levelsValid(levels)){P.portrait.levels=copy(levels);storeBoothPrefs()}
   receive(items.map(v=>frame(v)))
  }})
 }else pickFiles(mode===3?'pool':'device')
}


async function demo(){
 stopVisual();stopExample()
 const count=takeCount(),cues=promptList(),shots=sampleFrames(0).concat(sampleFrames(1))
 modal(T('Sample session','样片演练','サンプル'),'<div class="rehearsal"><div class="finder"><canvas id="shot" width="720" height="480"></canvas><strong></strong><div class="flash"></div></div><div class="row"><h3 class="fill"></h3><b></b>'+B('close',T('Cancel','取消','中止'),'soft')+'</div></div>','mid')
 const root=$('.rehearsal'),v=$('#shot'),wait=n=>new Promise(r=>setTimeout(r,n))
 visual=mountFX($(".finder"),P.effect)
 const live=()=>root.isConnected&&$('#box').open&&document.visibilityState==='visible'
 let list=[]
 for(let i=0;i<count;i++){
  if(!live())return
  visual.shot(i);const f=shots[i]
  transform(v,{...f,portraits:[P.portrait,P.portrait]},roll().settings,i+1)
  stopPortrait?.();stopPortrait=movingPortrait(v,f,P.faceMasks)
  $('.rehearsal h3').textContent=cues[i]||T('Smile!','笑一笑！','にっこり！')
  $('.rehearsal b').textContent=num(i)+' / '+count
  for(let n=3;n>=1;n--){
   if(!live())return
   $('.finder strong').textContent=n
   if(!reduced.matches)animate($('.finder strong'),[{opacity:.2,transform:'scale(1.32)'},{opacity:1,transform:'scale(1)'}],240)
   tone('tick');await wait(reduced.matches?110:316)
  }
  if(!live())return
  $('.finder strong').textContent='';tone('snap')
  animate($('.flash'),[{opacity:.85},{opacity:0}],370)
  list.push(f);await wait(400)
 }
 if(live())receive(list)
}
for(const key of ['files','snap'])$('#'+key).onchange=e=>{
 const files=[...e.target.files];e.target.value=''
 if(pendingFiles)loadFiles(files,pendingFiles)
}
const allowDrop=()=>!changing&&(!$('#box').open||$('#box .startAt')||$('#crop')&&$('#box').open)&&!$('dialog[open]:not(#box)')
document.addEventListener('dragover',e=>{e.preventDefault();if(allowDrop())$('#app').classList.add('over')})
document.addEventListener('dragleave',()=>$('#app').classList.remove('over'))
document.addEventListener('drop',e=>{e.preventDefault();$('#app').classList.remove('over');if(allowDrop())loadFiles([...e.dataTransfer.files],$('#box[open] #crop')?'replace':'bulk')})
document.addEventListener('paste',e=>{if(allowDrop()&&e.clipboardData?.files.length)loadFiles([...e.clipboardData.files])})
function handleBooth(cmd,n){
 switch(cmd){
  case 'quick':mode=1;begin();break
  case 'retake':mode=0;begin();break
  case 'shoot':shoot();break
  case 'open':batch();break
  case 'at':active=n;if($('#fxPhoto')&&$('#box').open)showLens(P.effect,stripIndex(n,S.pick));$$('.startAt button').forEach((b,i)=>b.className=i===n?'on':'soft');break
  case 'swap':pickFiles('replace');break
  case 'pick':pickFiles('bulk');break
  case 'timer':
   seconds=voiceCode()&&n===0?3:n;storeBoothPrefs();shoot()
   if(n===0&&voiceCode())toast(T('Voice cues need at least 3 seconds.','开启语音时，每张至少留 3 秒。','音声ガイドには3秒以上必要です。'))
   break
  case 'voice':
   stopExample();P.voice=n
   if(voiceCode()&&!seconds)seconds=3
   storeBoothPrefs();shoot();break
  case 'engine':stopExample();P.voiceEngine=n?'local':'device';storeBoothPrefs();shoot();break
  case 'shutter':P.sound=!P.sound;storeBoothPrefs();shoot();if(P.sound)tone('snap');break
  case 'audition':hearVoice();break
  case 'mode':mode=n;shoot();break
  case 'prompts':randomCues();shoot();break
  case 'begin':begin();break
  case 'rehearse':demo();break
  case 'device':pickFiles('device');break
  case 'select':
   if(chosen.includes(n))chosen=chosen.filter(i=>i!==n)
   else if(chosen.length<4)chosen.push(n)
   showChosen();break
  case 'finish':if(chosen.length===4)applyPhotos(chosen.map(i=>pool[i]));break
  default:return false
 }
 return true
}

