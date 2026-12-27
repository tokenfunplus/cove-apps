'use strict'

const journalActions=(()=>{
  const bookTitle=()=>T('Lookbook','搭配册','コーデ帳')
  const weekTitle=()=>T('Next seven days','未来七天','これからの7日間')
  const packingTitle=()=>T('Packing list','行李清单','持ち物リスト')
  const back=(a,s)=>B(a,I('left',15)+s,'jBack')
  const stamp=f=>'<div class="kicker">Nº '+two(lookNumber(f))+' &nbsp; / &nbsp; '+modes()[f.mode]+'</div>'
  const thumb='<canvas data-view></canvas>'
  const show=f=>{if(f){remember();loadFrame(f)}}
  const saveBook=()=>{save();mount()}
  let first=-1

  function love(){
    const i=fav(),f=current(),old=S.faves[i]
    let message
    if(i<0){
      if(S.faves.length>=40)return toast(T('Lookbook full. Remove a look to save another.','搭配册已满，请先移除一套。','保存上限です。コーデを一つ削除してください。'))
      S.faves.unshift(f)
      message=T('Saved to lookbook','已加入搭配册','コーデ帳に保存しました')
    }else if((old.background??0)!==f.background||old.mode!==f.mode||JSON.stringify(old.layout??null)!==JSON.stringify(f.layout??null)){
      S.faves[i]=f
      message=T('Saved look updated','已更新收藏的搭配','コーデを更新しました')
    }else{
      if(old.note)return remove(i)
      S.faves.splice(i,1)
      message=T('Removed from lookbook','已取消收藏','コーデ帳から削除しました')
    }
    saveBook();if(fav()>=0)collectAnimation();toast(message)
  }
  function book(start=-1){
    first=start
    const compare=T('Compare','对比','比較')
    const header=start<0?T('Choose a look to wear or compare two.','点选搭配试穿，或选两套进行对比。','タップで着替え、二つ選んで比較できます。'):
      T('Select a second look to compare.','请选择另一套搭配进行对比。','もう一つ選んで比較しましょう。')
    if(!S.faves.length){
      popup(bookTitle(),'<div class="jEmpty">'+I('heart',36)+'<p>'+T('Save a look with the heart.','点爱心，收藏喜欢的搭配。','ハートでコーデを保存できます。')+'</p>'+B('loveclose',T('Save this look','收藏当前搭配','このコーデを保存'),'primary')+'</div>')
      return
    }
    popup(bookTitle()+' · '+S.faves.length,
      '<div class="row between jIntro"><span class="muted">'+header+'</span>'+(start<0?'':B('book',T('Cancel','取消','キャンセル'),'outline'))+'</div>'+
      '<div class="jGrid">'+S.faves.map((f,i)=>{
        const action=(start<0?'restore':'compare')+i
        return '<div class="jLook'+(i===start?' jSelected':'')+'">'+
          B(action,thumb+'<strong>'+esc(titleOf(f))+'</strong><span>'+(f.note?esc(f.note):modes()[f.mode]+'　/　Nº '+two(lookNumber(f)))+'</span>','jCover')+
          '<div class="jTools">'+(start<0?B('edit'+i,I('pen',14)+T('Note','备注','メモ')):'')+
          (S.faves.length>1?B('compare'+i,(i===start?I('check',15):I('layers',15))+compare):'')+
          (start<0?icon('remove'+i,'x',T('Remove','移除','削除')):'')+'</div></div>'
      }).join('')+'</div>','wide')
    fillViews(S.faves)
  }
  function edit(i){
    const f=S.faves[i]
    popup(titleOf(f),'<label class="jMemo">'+T('Note','搭配备注','メモ')+
      '<textarea maxlength="80" rows="4">'+esc(f.note||'')+'</textarea></label><div class="row between">'+back('book',bookTitle())+
      B('memo'+i,T('Save note','保存备注','メモを保存'),'primary')+'</div>')
    $('#box textarea').focus()
  }
  function remove(i){
    const f=S.faves[i]
    popup(T('Remove from lookbook?','从搭配册移除？','コーデ帳から削除しますか？'),
      '<p>'+esc(titleOf(f))+'</p><p class="muted">'+T('This removes its note. Your plans stay in place.','备注将一并移除，日程不变。','メモも削除されます。予定は変わりません。')+'</p><div class="row between">'+
      B('book',T('Cancel','取消','キャンセル'),'outline')+B('forget'+i,T('Remove','移除','削除'),'primary')+'</div>')
  }
  function compare(i){
    if(first<0||!S.faves[first])return book(i)
    if(first===i)return book()
    const ids=[first,i]
    popup(T('Side by side','并排对比','並べて比較'),'<div class="jPair">'+ids.map(j=>{
      const f=S.faves[j],other=S.faves[j===i?first:i]
      return '<div>'+thumb+stamp(f)+'<h3>'+esc(titleOf(f))+'</h3>'+swatches(f)+
        '<div class="jList">'+f.outfit.map((id,k)=>'<div class="'+(id===other.outfit[k]?'muted':'jDiff')+'">'+
          (id==null?'—':img(id)+esc(itemName(id)))+'</div>').join('')+'</div>'+
        B('restore'+j,T('Wear this look','试穿这套','このコーデを使う'),'primary')+'</div>'
    }).join('')+'</div>'+back('book',bookTitle()),'wide')
    fillViews(ids.map(j=>S.faves[j]))
  }

  // Dates are local calendar keys. A plan can expire without touching the wear log.
  const dayKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
  function dates(){
    const now=new Date()
    return Array.from({length:7},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,12))
  }
  const planned=()=>dates().map(d=>S.week[dayKey(d)]).filter(Boolean)
  const checklist=()=>[...new Set(planned().flatMap(f=>f.outfit).filter(present))]
  function reconcile(){
    const valid=new Set(dates().map(dayKey))
    for(const k in S.week)if(!valid.has(k))delete S.week[k]
    const used=checklist()
    for(const id in S.packed)if(!used.includes(+id))delete S.packed[id]
    save()
  }
  function week(){
    const days=dates(),today=dayKey(days[0]),worn=S.log[today],full=planned().length===7
    const active=current(),visible=active.outfit.filter(present)
    const same=worn&&worn.length===visible.length&&eq(worn,visible)
    const hasPlans=planned().length>0
    if(Object.keys(S.week).length!==planned().length)reconcile()
    const views=[active]
    const formatter=new Intl.DateTimeFormat(['en','zh-CN','ja'][lang],{month:'short',day:'numeric'})
    const weekday=new Intl.DateTimeFormat(['en','zh-CN','ja'][lang],{weekday:'short'})
    popup(weekTitle(),'<div class="jCurrent">'+thumb+'<div class="fill">'+stamp(active)+'<h3>'+esc(titleOf(active))+'</h3></div>'+
      (!same?B('wore',I('check',16)+(worn?T('Update today','替换今日记录','今日の記録を変更'):T('Wore today','记录今日穿着','今日着た')),'outline'):'')+'</div>'+
      (worn?'<div class="jLog"><span>'+T('Worn today','今日穿着','今日着た服')+'</span><div class="fill">'+worn.filter(id=>id!=null&&(catalog[id]||S.own[id])).map(id=>img(id)).join('')+'</div>'+B('unwear',I('undo',14)+T('Undo','撤回','取り消す'))+'</div>':'')+
      '<div class="jSchedule">'+days.map((d,i)=>{
        const k=dayKey(d),f=S.week[k]
        if(f)views.push(f)
        const date='<div class="jDate"><b>'+(i?weekday.format(d):T('Today','今天','今日'))+'</b><small>'+formatter.format(d)+'</small></div>'
        return '<div class="jDay">'+date+(f?B('date'+k,thumb+'<span>'+esc(titleOf(f))+'</span>','jPlan'):
          '<span class="fill muted">—</span>')+
          B('set'+k,f?T('Replace','替换','変更'):I('plus',15)+T('Add','排入','追加'),'jSet')+
          (f?icon('clear'+k,'x',T('Clear day','清空当天','予定を外す')):'')+'</div>'
      }).join('')+'</div><div class="row jFoot">'+
      (!full?B('fillweek',I('spark',16)+T('Fill open days','推荐搭配填满空日','空き日に提案を追加'),'primary'):'')+
      (hasPlans?B('packing',packingTitle()+' · '+checklist().length,'outline'):'')+'</div>','medium')
    fillViews(views)
  }
  function fillWeek(){
    const used=planned().map(f=>f.outfit),counts={}
    const count=row=>row.filter(present).forEach(id=>counts[id]=(counts[id]||0)+1)
    used.forEach(count)
    let missing=false
    for(const day of dates()){
      const key=dayKey(day)
      if(S.week[key])continue
      const suggestion=candidates(S,1,used,counts)[0]
      if(!suggestion){missing=true;break}
      const {outfit,mode,background,ref}=suggestion
      const i=matchLook(suggestion)
      S.week[key]={style:S.style,outfit:[...outfit],mode,background,ref:i>=0?i:ref,layout:null,no:++S.counter,note:''}
      used.push(outfit);count(outfit)
    }
    reconcile();week()
    if(missing)toast(noMatch())
  }
  function packing(){
    const ids=checklist().sort((a,b)=>itemSlot(a)-itemSlot(b))
    const tally=()=>ids.filter(i=>S.packed[i]).length+' / '+ids.length
    popup(packingTitle(),'<div class="row between">'+back('week',weekTitle())+'<strong class="jCount">'+tally()+'</strong></div><div class="jBag">'+ids.map(id=>
      '<label>'+img(id)+'<span class="fill">'+esc(itemName(id))+'</span><input type="checkbox" data-check="'+id+'" '+(S.packed[id]?'checked':'')+'></label>'
    ).join('')+'</div>','medium')
    $$('#box [data-check]').forEach(el=>el.onchange=()=>{
      S.packed[el.dataset.check]=el.checked
      $('.jCount').textContent=tally();save()
    })
  }

  function exportLook(template){
    const f=current()
    const titles=T(['Gallery','Magazine','Packing list'],['画廊','杂志','行李清单'],['ギャラリー','雑誌','持ち物リスト'])
    popup(T('Export look','导出搭配','書き出し'),
      '<div class="jOutput"><div class="jPrint"></div><div class="jOptions">'+stamp(f)+'<h3>'+esc(titleOf(f))+'</h3>'+
      titles.map((s,i)=>B('template'+i,'<small>0'+(i+1)+'</small><span class="fill">'+s+'</span>'+(i===template?I('check',16):''),'jTemplate'+(i===template?' jActive':''))).join('')+
      '<small class="muted">JPEG　1800 × 2250</small>'+B('download',I('export',16)+T('Save image','保存图片','画像を保存'),'primary')+'</div></div>','wide')
    const slot=$('#box .jPrint'),button=$('#box [data-a=download]')
    slot.dataset.template=template
    const previewCard=()=>{
      if(!slot.isConnected)return
      const card=printCard(f,template,800)
      card.setAttribute('aria-label',titles[template])
      slot.replaceChildren(card);button.disabled=false
    }
    const ref=matchLook(f)
    if(template!==1||ref<0||portraits[ref]?.naturalWidth&&portraits[ref].complete)return previewCard()
    button.disabled=true;slot.textContent=T('Loading portrait…','正在载入街拍…','写真を読み込み中…')
    photo('look'+ref+'.webp').then(im=>{portraits[ref]=im;previewCard()},()=>previewCard())
  }
  return {
    love,loveclose(){closeBox();love()},
    book:()=>book(),edit,remove,compare,
    forget(i){S.faves.splice(i,1);saveBook();book()},
    memo(i){S.faves[i].note=$('#box textarea').value.trim();save();book()},
    restore:i=>show(S.faves[i]),week,plan:week,fillweek:fillWeek,packing,
    date:k=>show(S.week[k]),
    set(k){if(dates().some(d=>dayKey(d)===k))S.week[k]=current();reconcile();week()},
    clear(k){delete S.week[k];reconcile();week()},
    wore(){S.log[dayKey(new Date())]=S.outfit.filter(present);save();week()},
    unwear(){delete S.log[dayKey(new Date())];save();week()},
    export:()=>exportLook(0),template:exportLook,
    download(){
      const template=+$('#box .jPrint').dataset.template
      savePhoto(printCard(current(),template),'The-Edit-'+lookNumber(S)+'.jpg',lang)
    }
  }
})()

function handleJournal(cmd,arg){
  if(!Object.hasOwn(journalActions,cmd))return false
  const date=cmd==='set'||cmd==='clear'||cmd==='date'
  journalActions[cmd](date?arg:+arg)
  return true
}
