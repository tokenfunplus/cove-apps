'use strict'

// Session snapshots retain source image references only in memory. Recipes have
// their own allowlist and never pass through the snapshot serializer.
const PikaPlay=(()=>{
 const events=['capture','pose','filter','frame','decorate','draw','print','capsule']
 const seals=[40,14,21,31,19,30,37,46]
 const tasks=()=>tr('Take a photo|Try a pose|Use a filter|Style a frame|Add a sticker|Doodle|Print a strip|Draw a capsule','拍一张照片|挑战姿势|试用滤镜|更换相框|贴上贴纸|画个涂鸦|冲印相纸|抽次扭蛋','写真を撮る|ポーズに挑戦|フィルター|フレーム変更|シールを貼る|らくがき|プリント|ガチャを回す')
 const names=()=>tr('Cherry kiss|Prima ballerina|Blue mixtape|Honey meadow|Garage band|Cosmic candy|Lemon float|Cocoa kitten|Berry parfait|Moon express','樱桃之吻|芭蕾少女|蓝调磁带|蜂蜜花园|车库乐队|宇宙软糖|柠檬冰沙|可可猫咪|莓果圣代|月光列车','チェリーキス|プリマドンナ|青いテープ|はちみつの丘|ガレージバンド|星のキャンディ|レモンフロート|ココアねこ|いちごパフェ|月夜の特急')
 const themes=[
  [1,1,[12,50,13,55]],[6,2,[15,16,13,17]],[3,4,[20,37,19,41]],[2,1,[34,31,33,7]],
  [4,3,[38,12,20,46]],[11,2,[44,18,45,43]],[9,1,[5,24,29,11]],[7,0,[6,2,8,53]],
  [10,4,[3,1,0,51]],[14,3,[23,42,43,47]]
 ]
 const photos=new WeakMap()
 let last=-1
 const icon=(i,c='')=>'<img class="pk-cut '+c+'" src="st'+i+'.webp" alt="">'
 const sub=t=>'<p class="pk-sub">'+t+'</p>'
 const panel=(title,body,size='wide')=>modal(title,'<div class="pk-panel">'+body+'</div>',size)
 const apply=()=>T('Apply','套用','適用')
 const ok=(a,t)=>B(a,t,'pk-action')
 const cancel=(a,t=T('Cancel','取消','キャンセル'))=>B(a,t,'pk-soft')
 const tally=()=>events.reduce((n,e)=>n+Number(!!P.badges[e]),0)
 function earn(e){
  if(!P||!events.includes(e))return
  P.badges??={}
  if(P.badges[e])return
  P.badges[e]=true
  savePrefs()
  // Keep the reward local to the button, away from camera and print dialogs.
  const entry=$('[data-a="play"]')
  if(entry){
   entry.dataset.stamps=tally()
   entry.querySelector('.pk-burst')?.remove()
   const fx=document.createElement('span')
   fx.className='pk-burst';fx.setAttribute('aria-hidden','true')
   fx.innerHTML=icon(seals[events.indexOf(e)])
   entry.append(fx)
   setTimeout(()=>fx.remove(),1150)
  }
 }
 function sealBook(fresh){
  const n=tally(),labels=tasks()
  return '<div class="pk-stamps"><div class="pk-head"><strong>'+T('Stamp rally','集章手帐','スタンプラリー')+'</strong><b>'+n+' / '+events.length+'</b></div><div class="pk-marks">'+events.map((e,i)=>{
   const done=!!P.badges[e]
   return '<div class="pk-task'+(done?' pk-done':'')+(e===fresh?' pk-new':'')+'"><div class="pk-seal">'+icon(seals[i])+(done?'<i aria-label="'+T('Done','已完成','達成')+'">'+I('check',12)+'</i>':'')+'</div>'+labels[i]+'</div>'
  }).join('')+'</div>'+sub(n===events.length?I('heart',15)+T('Full card! Every stamp is yours.','集章成功！八枚印章全部到手。','全スタンプ達成！おめでとう。'):T('Try each activity to collect its stamp.','完成上方小任务，收集专属印章。','遊ぶたびにスタンプを集めよう。'))+'</div>'
 }
 function changeNote(){
  const fx=S.frames.some(f=>f.fx?.[S.pick])
  return sub(T('Replaces the stickers, frame and filter on this strip. Photos, captions and doodles stay.','替换当前条的贴纸、相框和滤镜，照片、题字和涂鸦保留。','この列のシール、枠、フィルターを変更。写真と文字、らくがきはそのまま。')+
   (fx?T(' Clears individual photo filters on this strip.','同时重置当前条的单张滤镜。','この列の個別フィルターはリセットされます。'):''))
 }
 function theme(i){
  const [f,edge,ids]=themes[i],{settings,stickers}=defaults(i,f,ids)
  return {paper:i,settings,stickers,edge,pad:64,ink:defaultInk(i)}
 }
 function styled(r){
  const s=snapState()
  Object.assign(s.rolls[s.pick],copy(r))
  for(const frame of s.frames)if(frame.fx)frame.fx[s.pick]=null
  return s
 }
 function showPreview(state,target){
  const original=S
  try{
   S=state
   target.append(paint(cv(192,528)))
  }finally{S=original}
 }
 function lottery(i=-1,fresh=''){
  const prize=i>=0,style=prize?theme(i):null
  const globe='<div class="pk-globe">'+[14,42,6,12,31,46].map(j=>'<span>'+icon(j)+'</span>').join('')+'</div>'
  const machine='<div class="pk-machine">'+globe+'<div class="pk-slot"><b>★</b><i></i><b>★</b></div></div>'
  const reveal=prize?'<div class="pk-prize"><div class="pk-proof"></div><div><small>№ '+num(i)+'</small><strong>'+names()[i]+'</strong>'+sub(paperNames()[i]+' · '+textOf(Film.names[style.settings.filter]))+'<div class="pk-mini">'+style.stickers.slice(0,3).map(s=>s.id<48?icon(s.id):'').join('')+'</div></div></div>':machine
  panel(T('Capsule club','扭蛋俱乐部','ガチャクラブ'),'<div class="pk-play"><div class="pk-toy">'+reveal+'<div class="pk-row">'+
   (prize?cancel('pdraw',I('dice')+T('Again','再抽一次','もう一度'))+ok('papply',I('check')+apply()):ok('pdraw',I('dice')+T('Draw a style','抽取造型','ガチャを回す')))+'</div>'+
   (prize?changeNote():sub(T('10 surprise looks · Preview before applying','10 款惊喜造型 · 先预览再套用','全10種 · 試してから適用')))+
   '</div>'+sealBook(fresh)+'</div>')
  if(prize)showPreview(styled(style),$('.pk-proof'))
 }
 function draw(){
  const fresh=!P.badges.capsule
  last=pick(themes.map((_,i)=>i).filter(i=>i!==last))
  earn('capsule');tone('pop');lottery(last,fresh?'capsule':'')
 }
 function enter(state){
  remember()
  S=state;selected=-1;active=0
  closeBox();refresh('enter')
 }
 function sampleMenu(){
  panel(T('Sample rolls','样片画册','サンプル集'),sub(T('Loads a new pair of strips. Undo takes you back.','切换两条相纸的全部内容，可撤销回到上一步。','2列とも入れ替わります。元に戻すこともできます。'))+
   '<div class="pk-samples">'+presets.map((id,i)=>B('psample'+i,'<img src="'+id+'.webp" alt=""><span>'+sampleNames()[i]+'</span>','pk-sample')).join('')+'</div>')
 }
 const title=()=>T('My album','我的相册','マイアルバム')
 const rTitle=()=>T('Style recipes','造型配方','スタイルレシピ')
 const tabs=r=>'<div class="pk-tabs">'+B('album',I('album')+T('Snapshots','快照','スナップ')+' · '+session.length+'/6',r?'':'pk-on')+B('precipes',I('star')+T('Recipes','配方','レシピ')+' · '+P.recipes.length+'/8',r?'pk-on':'')+'</div>'
 const del=(i,r)=>B((r?'prdrop':'pdrop')+i,I('trash',16),'pk-delete',T('Delete','删除','削除'))
 function album(){
  const cards=session.map((s,i)=>'<div class="pk-card"><div class="pk-pair"></div><div class="pk-row">'+B('prestore'+i,I('undo',15)+T('Restore','恢复','復元'),'pk-soft')+del(i,false)+'</div></div>').join('')
  panel(title(),tabs(false)+sub(T('Both strips stay editable until you close or reload the app. Print to keep a copy.','同时收藏两条，可继续编辑。关闭或刷新后快照清空，长久保存请冲印。','2列をまとめて保存し、また編集できます。終了・再読み込みで消えるので、残す場合はプリントを。'))+
   '<div class="pk-row">'+(session.length<6?ok('pkeep',I('heart')+T('Keep this pair','收藏当前两条','この2列を保存')):sub(T('Album full. Delete a pair to add another.','相册已满，删除一套后可继续收藏。','アルバムがいっぱいです。1組削除して追加できます。')))+'</div>'+
   (cards?'<div class="pk-grid">'+cards+'</div>':'<div class="pk-empty">'+icon(40)+sub(T('Your snapshots will appear here.','收藏的快照会出现在这里。','保存したスナップはここに並びます。'))+'</div>'))
  $$('.pk-pair').forEach((el,i)=>el.append(...photos.get(session[i])))
 }
 function keep(){
  if(session.length>=6)return
  const state=snapState()
  photos.set(state,[0,1].map(k=>paint(cv(160,440),k)))
  session.unshift(state)
  tone('pop');album()
 }
 function restore(i){
  const s=session[i]
  if(s)enter({frames:s.frames.map(f=>({...f,fx:f.fx&&copy(f.fx)})),rolls:copy(s.rolls),pick:s.pick})
 }
 function recipeStyle(){
  const {paper,settings,edge,pad,stickers}=roll()
  const params={}
  for(const k of ['filter','mix',...Object.keys(blank())])params[k]=Number(settings[k])||0
  const decals=stickers.filter(s=>Number.isInteger(s.id)&&s.id>=0&&s.id<56)
   .map(({id,x,y,s,r,flip})=>({id,x:+x,y:+y,s:+s,r:+r,flip:!!flip}))
  return {paper,settings:params,edge,pad,ink:defaultInk(paper),stickers:decals}
 }
 function recipes(){
  const cards=P.recipes.map(({name,style},i)=>{
   const {paper,settings,stickers}=style
   return '<div class="pk-recipe"><canvas width="132" height="132"></canvas><div><strong>'+esc(name)+'</strong>'+sub(paperNames()[paper]+' · '+textOf(Film.names[settings.filter])+' · '+I('star',12)+' '+stickers.length)+'</div>'+B('puse'+i,apply(),'pk-soft')+del(i,true)+'</div>'
  }).join('')
  const editor='<div class="pk-edit"><input id="pk-name" maxlength="24" placeholder="'+T('Name this recipe','为配方取名','レシピ名')+'" aria-label="'+rTitle()+'">'+ok('psave',I('plus',16)+T('Save recipe','保存配方','保存'))+'</div>'
  panel(title(),tabs(true)+sub(T('Saves the current frame, built-in stickers and filter on this device. Photos, captions and doodles are excluded.','仅本地保存当前条的相框、内置贴纸和滤镜。不会保存照片、题字和涂鸦。','この列の枠、内蔵シール、フィルターのみ端末に保存。写真、文字、らくがきは含みません。'))+
   (P.recipes.length<8?editor:sub(T('Delete a recipe to save a new one.','配方已满，请先删除一份。','新しく保存するには1件削除してください。')))+
   (cards?'<div class="pk-list">'+cards+'</div>'+changeNote():'<div class="pk-empty">'+icon(13)+sub(T('Save a look and reuse it on new photos.','收藏喜欢的造型，下次换照片也能套用。','お気に入りのスタイルを次の写真にも。'))+'</div>'))
  $$('.pk-recipe canvas').forEach((v,i)=>{
   const {paper,stickers}=P.recipes[i].style,c=ctx(v)
   paperFill(c,paper,330,330)
   if(stickers.length)cut(c,stickers[0].id,66,66,102,-.15)
  })
 }
 function save(){
  const input=$('#pk-name')
  if(!input||P.recipes.length>=8)return
  const name=input.value.trim()||paperNames()[roll().paper]+' · '+textOf(Film.names[roll().settings.filter])
  P.recipes.unshift({name,style:recipeStyle()})
  savePrefs();tone('pop');recipes()
 }
 function confirmDrop(i,r){
  const record=(r?P.recipes:session)[i]
  if(!record)return
  panel(r?rTitle():title(),sub(r?T('Delete this recipe?','删除这份配方？','このレシピを削除しますか？')+' '+esc(record.name):T('Remove both saved strips from this album?','要从相册删除这套快照中的两条相纸吗？','このスナップの2列を削除しますか？'))+
   '<div class="pk-row">'+cancel(r?'precipes':'album')+ok((r?'prdel':'pdel')+i,I('trash')+T('Delete','确认删除','削除'))+'</div>','')
 }
 function handle(cmd,arg){
  const i=Number(arg)
  switch(cmd){
   case 'play':lottery();break
   case 'pdraw':draw();break
   case 'papply':if(last>=0)enter(styled(theme(last)));break
   case 'samples':sampleMenu();break
   case 'psample':if(presets[i])enter(initial(i));break
   case 'album':album();break
   case 'pkeep':keep();break
   case 'prestore':restore(i);break
   case 'pdrop':confirmDrop(i,false);break
   case 'pdel':if(session[i])session.splice(i,1);album();break
   case 'precipes':recipes();break
   case 'psave':save();break
   case 'puse':if(P.recipes[i])enter(styled(P.recipes[i].style));break
   case 'prdrop':confirmDrop(i,true);break
   case 'prdel':if(P.recipes[i]){P.recipes.splice(i,1);savePrefs()}recipes();break
   default:return false
  }
  return true
 }
 return {earn,handle}
})()

function progress(event){PikaPlay.earn(event)}
function handlePlay(cmd,arg){return PikaPlay.handle(cmd,arg)}
