'use strict'
const studio=(()=>{
 const names=['Rin','Ao','Nagi','Rei','Hikari']
 const host=i=>T(names,['凛','青','凪','零','光'],['リン','アオ','ナギ','レイ','ヒカリ'])[i]||names[0]
 const label=i=>names[i].toUpperCase()+(lang?' · '+host(i):'')
 const language=()=>['en','zh','ja'][lang], supports=m=>!!window.cove?.supports?.(m)
 let ctx={},reader=null,mic=null,write=null,passage='',seen=null,skipSpeech=false
 const meter=()=>reader&&ctx.speechPlayback==='playing'?Number(ctx.speechOutputLevel)||0:0
 const managed=()=>supports('speech.read')&&(ctx.speechNarrationAvailable||lang===2)
 function role(i){
  const setting=S.voices[i]||'auto'
  if(setting==='default'||setting==='device')return
  const key=setting==='auto'?names[i].toLowerCase():setting
  return (ctx.speechRoles||[]).find(r=>r.id===key&&r.languages?.includes(language()))?.id
 }
 function canSpeak(i){
  return S.voices[i]==='device'?supports('speech.speak'):managed()||supports('speech.speak')
 }
 function update(c){
  ctx=c||{}
  const newText=ctx.suggestedText?.text
  if(newText&&ctx.suggestedText!==seen){seen=ctx.suggestedText;passage=newText.slice(0,12000);$('#app')?.classList.add('hasArticle')}
  const state=c.speechPlayback
  if(reader){
   if(state==='playing'||state==='preparing'){
    reader.live=true
    if(state==='playing'&&!reader.ducked){reader.ducked=true;air.voice(.32)}
   }else if((state==='idle'||state==='failed')&&reader.live)finish(state==='failed')
  }
  if(mic&&mic.button?.isConnected){
   const recording=c.speechRecording
   mic.button.textContent=recording==='transcribing'?T('Transcribing…','转写中…','変換中…'):recording==='recording'?T('Stop ','停止 ','停止 ')+'▮'.repeat(1+(c.speechInputLevel||0)):T('Cancel mic','取消录音','録音を中止')
  }
  const el=$('.dj-auto');if(el)el.textContent=autoText()
 }
 function init(){
  if(window.cove?.ui){update(cove.ui.getContext());cove.ui.onContextChange(update)}
 }
 function finish(error=false){
  const r=reader;if(!r)return
  reader=null;clearTimeout(r.timeout)
  if(r.button?.isConnected){r.button.innerHTML=r.label;r.button.classList.remove('isReading')}
  $('#app')?.classList.remove('talking');air.voice(1)
  if(error){
   if(r.auto)skipSpeech=true
   toast(T('Check the local voice and speech access in Cove.','请检查 Cove 的本地音色与朗读权限。','Cove の音声と権限を確認してください。'))
  }
  r.onend?.()
 }
 function stop(manualOnly=false){
  if(!reader||manualOnly&&reader.auto)return
  finish()
  if(supports('speech.stop'))cove.speech.stop().catch(()=>{})
 }
 function chunks(text){
  const list=[]
  while(text.length>2100){
   const prefix=text.slice(0,2100)
   const last=Math.max(...['。','？','！','\n','. ','! ','? '].map(p=>prefix.lastIndexOf(p)))
   const end=last>900?last+1:prefix.length-(/[\uD800-\uDBFF]$/.test(prefix)?1:0)
   list.push(text.slice(0,end));text=text.slice(end)
  }
  if(text.trim())list.push(text)
  return list
 }
 function withinLimits(text,i){
  const device=S.voices[i]==='device'||!managed()||!ctx.speechNarrationAvailable
  if((device&&text.trim().length>2100)||new TextEncoder().encode(text).byteLength>32000){
   toast(device?T('Shorten to 2100 characters or use Cove narration.','请缩短到 2100 字内，或切换到 Cove 本地模型。','2100文字以内にするか、Cove 音声を使ってください。'):
    T('Text exceeds 32 KB. Shorten it or adapt it first.','选文超过 32 KB，请缩短或先改编。','32 KB を超えています。短くするか台本を作成してください。'))
   return false
  }
  return true
 }
 async function read(text,i,button,auto=false,onend){
  if(reader&&button&&button===reader.button){stop();return}
  if(!text.trim()||mic||!withinLimits(text,i))return
  if(auto&&(!ctx.speechAutoplay||skipSpeech||reader||!S.volume||!canSpeak(i)))return
  if(!S.volume)return toast(T('Unmute the radio first.','请先取消静音。','消音を解除してください。'))
  if(!canSpeak(i))return toast(T('Enable local speech in Cove.','请在 Cove 启用本地朗读。','Cove で読み上げを有効にしてください。'))
  stop()
  const r=reader={button,label:button?.innerHTML,auto,onend}
  if(button){button.textContent=T('Stop','停止朗读','停止');button.classList.add('isReading')}
  $('#app').classList.add('talking')
  const managedVoice=managed()&&S.voices[i]!=='device'
  const opts={rate:S.rate,...(auto?{autoplay:true}:{})}
  try{
   const parts=chunks(text.trim())
   let ok
   if(managedVoice){
    const id=role(i)
    ok=(await cove.speech.read({...opts,text:parts[0],...(id?{role:id}:{}),
      ...(ctx.speechOutputLevelAvailable?{visualize:true}:{}),
      ...(ctx.speechNarrationAvailable?{language:language(),tone:'calm',...(parts.length>1?{continuation:parts.slice(1)}:{})}:{})
    })).accepted
   }else ok=(await cove.speech.speak({...opts,text:parts[0],language:['en-US','zh-CN','ja-JP'][lang]})).started
   if(reader!==r)return
   if(!ok){finish();return}
   if(ctx.speechPlayback===undefined){r.ducked=true;air.voice(.32)}
   r.timeout=setTimeout(()=>{if(reader===r)stop()},Math.max(60000,text.length*850))
  }catch{if(reader===r)finish(true)}
 }
 function stopRecord(){
  if(!mic)return
  const m=mic;mic=null
  if(m.button?.isConnected)m.button.innerHTML=m.label
  air.voice(1);if(supports('speech.stopRecording'))cove.speech.stopRecording().catch(()=>{})
 }
 async function record(button,textarea){
  if(mic){try{await cove.speech.stopRecording()}catch{stopRecord()}return}
  if(!supports('speech.record'))return toast(T('Enable microphone access and local transcription in Cove.','请在 Cove 启用麦克风和本地转写模型。','Cove でマイクと文字起こしを設定してください。'))
  stop();const m=mic={button,label:button.innerHTML}
  air.voice(.06);update(ctx)
  try{
   const res=await cove.speech.record({language:language()})
   if(mic!==m||!textarea.isConnected)return
   if(res.text?.trim()){
    textarea.value=(textarea.value.trim()+' '+res.text.trim()).trim().slice(0,textarea.maxLength>0?textarea.maxLength:12000)
    textarea.dispatchEvent(new Event('input',{bubbles:true}));textarea.focus()
   }else if(res.reason)toast(res.reason==='model_required'?T('Install a transcription model in Cove.','请在 Cove 安装转写模型。','Cove で文字起こしモデルを追加してください。'):T('No speech captured. Try again.','未能听清，请再试一次。','聞き取れませんでした。'))
  }catch{if(mic===m)toast(T('Check microphone and transcription access in Cove.','请检查麦克风和本地转写权限。','録音と文字起こしの権限を確認してください。'))}
  finally{if(mic===m){mic=null;air.voice(1);if(button.isConnected)button.innerHTML=m.label}}
 }
 async function generate(prompt){
  if(!supports('ai.generateLocal')||write)throw Error('Local generation unavailable')
  const token=write={}
  try{
   const result=await cove.ai.generateLocal(prompt)
   if(write!==token||typeof result!=='string'||!result.trim())throw Error('Generation unavailable')
   return result.replace(/<think>[\s\S]*?<\/think>/gi,'').trim()
  }finally{if(write===token)write=null}
 }
 function cancel(){if(write){write=null;cove.ai.cancel().catch(()=>{})}}
 const autoText=()=>T('Auto voice','自动播报','自動音声')+(ctx.speechAutoplay?' ✓':' —')
 async function autoplay(){
  if(!supports('speech.setAutoplay'))return toast(T('Open the installed app in Cove.','请在 Cove 中打开已安装的应用。','Cove のインストール済みアプリで開いてください。'))
  const enabled=!ctx.speechAutoplay
  if(!enabled)stop()
  try{
   const result=await cove.speech.setAutoplay({enabled})
   if(enabled&&result?.enabled)skipSpeech=false
   update({...ctx,speechAutoplay:result.enabled})
  }catch{toast(T('Check voice permissions.','请检查朗读权限。','音声権限を確認してください。'))}
 }
 return {init,withinLimits,read,record,stopRecord,stop,cancel,generate,host,label,meter,role,managed,canSpeak,autoText,autoplay,supports,
  get ctx(){return ctx},get active(){return !!reader},get recording(){return !!mic},
  get passage(){return passage},clearText(){passage='';$('#app').classList.remove('hasArticle')},
  reset(){skipSpeech=false}}
})()
