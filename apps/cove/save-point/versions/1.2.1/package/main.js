import {terms, excerpt, clip, rules, line, valid, safeLink, empty, branchName, nameKey, when, pickLine, promptFor, suggestion, handoffRow} from './core.js'
import {store} from './store.js'
import {setupFocus} from './focus.js'
import {boardLimit,parseTasks,templates,localDay,shiftDay,period,recapText} from './journey.js'

const $=id=>document.getElementById(id)
const host=window.cove
const supports=method=>host.supports?.(method)===true
const dialog=$('dialog'), content=$('content'), step=$('step')
const t=(en,cn)=>zh?cn:en
const defaultName=()=>t('My project','我的项目')
let db, focusTimer, zh=false, slots=[], saved=null, draft=null, state='edit', clipId='', clipCount=0
let dirty=false, busy=false, cardIndex='', signal=null, seenText='', pending=null, incoming=[], readOnly=false
let revision=0, operation=0
const transfers=new Map()
const icons={
 find:'M4 1h8v2h2v2h2v7h-2v2h2v2h2v2h2v2h-5v-2h-2v-2h-2v-1H4v-2H2v-2H0V5h2V3h2zM5 4v2H3v4h2v2h6v-2h2V6h-2V4z',
 notes:'M3 2h11v2h3v2h2v13H3zM5 4v13h12V8h-5V4zM7 9h8v2H7zM7 13h6v2H7z',
 trail:'M2 15h5v5H2zM7 16h5v2H7zM12 12h2v6h-2zM6 10h8v2H6zM4 6h2v6H4zM4 4h9v2H4zM13 1h6v8h-6z',
 chat:'M1 3h18v12H9v2H7v2H4v-4H1zM3 5v8h3v2h1v-2h10V5zM5 8h2v2H5zM9 8h2v2H9zM13 8h2v2h-2z',
 more:'M1 8h4v4H1zM8 8h4v4H8zM15 8h4v4h-4z'
}
function labelTool(key,text){
  $(key).innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[key]+'"/></svg>'
  $(key).append(document.createTextNode(text))
}
function node(tag,text='',cls=''){
  const x=document.createElement(tag)
  x.textContent=text
  if(cls)x.className=cls
  return x
}
function p(s,cls='note'){return node('p',s,cls)}
function row(...els){const container=node('div','','row');container.append(...els.filter(Boolean));return container}
function notice(s,error=false){
  const target=dialog.open?$('warning'):$('status')
  target.textContent=s
  target.classList.toggle('error',error)
}
function fail(){
  notice(t('Could not finish. Reopen the list to check saved changes, then try again.','操作未完成，请重新查看已保存的记录后再试。'),true)
}
function invoke(fn){
  return (e)=>{
    if(busy)return
    try{Promise.resolve(fn(e)).catch(fail)}catch{fail()}
  }
}
function button(text,onClick,cls=''){
  const b=node('button',text,cls)
  b.type='button'
  b.onclick=invoke(onClick)
  return b
}
function field(title,value,limit,rows=0){
  const el=node(rows?'textarea':'input')
  if(rows)el.rows=rows
  el.value=value
  el.maxLength=limit
  el.autocomplete='off'
  const label=node('label',title)
  label.append(el)
  return [label,el]
}
function item(name,detail,onClick,active=false){
  const b=button('',onClick,'item'+(active?' active':''))
  b.append(node('b',name),node('small',detail))
  return b
}
function close(){
  operation++
  if(signal){
    signal=false
    host.ai.cancel().catch(()=>{})
  }
  dialog.close()
}
function show(title,...children){
  operation++
  $('warning').textContent=''
  $('title').textContent=title
  content.replaceChildren(...children.filter(Boolean))
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  const first=content.querySelector('input,textarea,button:not(:disabled)')
  ;(first||$('close')).focus({preventScroll:true})
}
function confirmBox(title,question,act,label=t('Continue','继续'),back=close){
  show(title,p(question,'data'),row(button(t('Cancel','取消'),back),button(label,act,'danger')))
}
function leave(fn){
  if(dirty)confirmBox(t('Leave draft?','放弃草稿？'),t('Discard this unsaved draft? Your saved checkpoints will stay intact.','要放弃这份未保存的草稿吗？已保存的存档不受影响。'),fn,t('Discard','放弃'))
  else return fn()
}
async function locked(fn){
  if(busy)return
  busy=true
  $('game').setAttribute('inert','')
  content.setAttribute('inert','')
  try{await fn()}finally{
    busy=false
    $('game').removeAttribute('inert')
    content.removeAttribute('inert')
  }
}
function size(){
  if(step.hidden)return
  step.style.height='auto'
  step.style.height=step.scrollHeight+3+'px'
}
function counter(){
  $('count').textContent=state==='edit'&&draft.step.length>=140?draft.step.length+' / '+rules.step:''
}
function showIncoming(){
  const count=clipCount+incoming.length
  const box=$('incoming')
  box.hidden=count===0
  if(count)box.replaceChildren(node('b',t('To review · ','待核对 · ')+count),button(t('View excerpts','查看摘录'),openInbox))
}
function showProgress(slot){
  $('quest-summary').textContent=slot?.total?slot.completed+' / '+slot.total+t(' done',' 已完成'):t('Plan tasks','规划任务')
  $('quest-summary').toggleAttribute('data-progress',!!slot?.total)
}
function render(message=''){
  revision++
  const edit=state==='edit',live=state==='opened'
  const current=edit?draft:saved
  document.documentElement.lang=zh?'zh-CN':'en'
  $('language').textContent=t('中文','EN')
  $('language').setAttribute('aria-label',t('简体中文','English'))
  $('close').setAttribute('aria-label',t('Close','关闭'))
  $('game').classList.toggle('camp',!edit)
  $('project').textContent=current.name
  const active=slots.filter(x=>!x.archived)
  const ix=active.findIndex(x=>x.id===current.id)
  showProgress(active[ix])
  $('quest-title').textContent=t('Quest board','任务板')
  $('focus-title').textContent=t('Focus timer','专注计时')
  $('recap-title').textContent=t('Recap','进展回顾')
  $('recap-summary').textContent=t('Day / week','每日 / 每周')
  $('slot-label').textContent=t('Save slots','项目槽位')+(ix>=0?'  '+String(ix+1).padStart(2,'0'):'')
  $('slots').title=current.name+' · '+t('Select or name a project','选择或命名项目')
  $('caption').textContent=edit?t('Next step','下一步'):live?t('Continue here','从这里继续'):t('Checkpoint','已存档')
  $('action').textContent=edit?t('Save','存档'):live?t('Next step','新一步'):t('Resume','继续')
  step.placeholder=t('e.g. Finish slide 7','例如，补完第 7 页')
  step.value=draft.step
  step.hidden=!edit
  step.disabled=readOnly
  $('primary').disabled=readOnly&&(edit||live)
  $('notes').disabled=readOnly
  $('saved-step').disabled=readOnly&&live
  $('saved-step').hidden=edit
  $('saved-step').textContent=current.step
  $('saved-step').title=t('Open this checkpoint','查看这条存档')
  $('detail').hidden=!live
  if(live){
    const list=[]
    if(saved.step.length>35)list.push(p(saved.step,'copy'))
    if(saved.note)list.push(p(saved.note,'copy'))
    if(saved.link)list.push(p(saved.link,'copy'))
    list.push(row(button(t('Copy step','复制下一步'),()=>copyText(saved.step)),saved.link&&button(t('Copy link','复制链接'),()=>copyText(saved.link)),!readOnly&&button(t('Finish project','完成项目'),()=>finish(saved))))
    $('detail').replaceChildren(...list)
  }
  labelTool('notes',edit?(draft.note||draft.link?t('Details','备注详情'):t('Note / link','备注与链接')):t('Edit','编辑'))
  labelTool('trail',t('Trail log','历史记录'))
  labelTool('find',t('Find','查找'))
  $('find').title=t('Find a step · ⌘K / Ctrl+K','查找存档 · ⌘K / Ctrl+K')
  labelTool('chat',t('Cove Chat','Cove 聊天'))
  labelTool('more',t('More','更多'))
  $('trail').disabled=!saved
  if(readOnly)notice(t('Viewing only. Open an editable copy to save.','当前只读，请在可编辑的副本中存档。'))
  else notice(message||(edit?t('Leave one action for when you return.','写下回来时能立刻做的一件事。'):t('Saved · ','保存于 ')+when(saved.stamp,zh)))
  counter()
  showIncoming()
  requestAnimationFrame(size)
}
function load(row,opened=false){
  saved=row?.ver?row:null
  draft=row?{...row}:empty(defaultName())
  state=saved?(opened?'opened':'camp'):'edit'
  clipId=''
  pending=null
  dirty=false
  render()
}
function focusStep(){
  requestAnimationFrame(()=>{
    step.focus()
    const n=step.value.length
    step.setSelectionRange(n,n)
  })
}
function startEdit(point,source='',message='',transfer=null){
  pending=transfer
  close()
  state='edit'
  draft={...point}
  dirty=true
  clipId=source
  render(message)
  focusStep()
}
function editCurrent(){ details() }
function details(){
  const [nameLabel,name]=field(t('Project name','项目名称'),draft.name,rules.project)
  const [noteLabel,note]=field(t('Note · optional','备注 · 可选'),draft.note,rules.note,4)
  const [linkLabel,link]=field(t('Web link · optional','网页链接 · 可选'),draft.link,rules.link)
  link.inputMode='url'
  link.placeholder='https://'
  const output=p('')
  const linkHint=t('Keeps the site and path only. Check the path for personal details.','仅保留网站和路径，请检查路径中是否有个人信息。')
  link.oninput=()=>{
    const path=safeLink(link.value)
    output.hidden=!link.value.trim()
    output.textContent=path===null?t('Use an HTTP or HTTPS link without sign-in details.','使用不含登录信息的 HTTP 或 HTTPS 链接。'):path?t('Will save · ','将保存 · ')+path:linkHint
  }
  link.oninput()
  const reuse=saved?.link&&!draft.link&&button(t('Reuse previous link','沿用上个链接'),()=>{
    if(link.value.trim())return
    link.value=saved.link;link.oninput();reuse.disabled=true;link.focus()
  })
  if(reuse)link.addEventListener('input',()=>{reuse.disabled=!!link.value.trim()})
  const apply=button(t('Apply to draft','应用到草稿'),()=>{
    const path=safeLink(link.value),title=line(name.value)
    if(!title){name.focus();return notice(t('Enter a project name.','请填写项目名称。'),true)}
    if(path===null){link.focus();return notice(t('Check the web link.','请检查网页链接。'),true)}
    startEdit({...draft,name:title,note:note.value.trim(),link:path},clipId,t('Draft updated. Press Save to keep it.','草稿已更新，点存档即可保留。'),pending)
  },'primary')
  show(t('Note & link','备注与链接'),nameLabel,noteLabel,linkLabel,reuse,p(linkHint),output,row(button(t('Cancel','取消'),close),apply))
  note.focus()
}
function makeProject(seed,branch=false,transfer=null){
  const [label,name]=field(t('Project name','项目名称'),branch?branchName(seed.name,slots,zh):'',rules.project)
  name.placeholder=t('Trip deck','旅行分享')
  const create=button(t('Start draft','新建草稿'),()=>{
    const text=line(name.value)
    if(!text||slots.some(x=>nameKey(x.name)===nameKey(text))){
      name.focus()
      return notice(t('Choose a different project name.','请换一个项目名称。'),true)
    }
    saved=null
    startEdit({...empty(text),step:seed?.step||'',note:seed?.note||'',link:seed?.link||''},seed===draft?clipId:'','',seed===draft?pending:transfer)
  },'primary')
  name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();create.click()}}
  show(branch?t('New branch','新建分支'):t('New slot','新建槽位'),label,p(t('Save a step or add tasks to keep this project.','保存下一步或添加任务后，项目会出现在槽位中。')),row(button(t('Cancel','取消'),close),create))
  name.select()
}
async function selectProject(id){
  const row=await db.current(id)
  if(!row||row.archived)return openSlots()
  close(); load(row)
  $('primary').focus({preventScroll:true})
}
async function openSlots(archived=false){
  const id=operation
  const list=await db.slots()
  if(id!==operation)return
  slots=list
  const filtered=slots.filter(x=>!!x.archived===archived)
  const entries=node('div','','slot-list')
  const [label,search]=field(t('Find project','搜索项目'),'',rules.project)
  function filter(){
    const rows=filtered.filter(x=>nameKey(x.name).includes(nameKey(search.value)))
    entries.replaceChildren(...rows.map(x=>item(x.name,when(x.stamp,zh)+' · '+(x.ver?t('Step ','第 ')+x.ver+(zh?' 步':''):t('Quest board','任务板'))+(x.total?' · '+x.completed+'/'+x.total:''),()=>{
      if(archived)return archivedActions(x)
      if(x.id===draft.id)return close()
      return leave(()=>selectProject(x.id))
    },draft.id===x.id)))
    if(!rows.length)entries.append(p(t('No projects here yet.','这里暂无项目。')))
  }
  search.oninput=filter;filter()
  const open=button(t('Active','进行中'),()=>openSlots(false))
  const done=button(t('Finished','已完成'),()=>openSlots(true))
  open.setAttribute('aria-pressed',String(!archived))
  done.setAttribute('aria-pressed',String(archived))
  show(t('Save slots','项目槽位'),row(open,done),
    !archived&&!readOnly&&row(button(t('+ New project','＋ 新项目'),()=>leave(()=>makeProject()),'primary'),button(t('Name this slot','命名当前槽位'),editCurrent)),
    filtered.length>5&&label,entries)
}
async function finish(point){
  confirmBox(t('Finish project?','完成项目？'),point.name+'\n'+t('Move this project and its trail to Finished. You can restore it later.','将项目和历史存档移到已完成，可随时恢复。'),async()=>{
    if(readOnly)return
    await locked(async()=>{
      if(!await db.archive(point,true))return conflict()
      slots=await db.slots()
      close(); load((await db.recent())[0])
      notice(t('Moved to Finished. Restore in Save slots.','项目已完成，可从项目槽位恢复。'))
    })
  },t('Finish','完成'))
}
function archivedActions(slot){
  if(readOnly)return show(t('Finished','已完成'),p(slot.name,'data'))
  show(t('Finished','已完成'),p(slot.name,'data'),row(button(t('Restore','恢复'),async()=>{
    if(readOnly)return
    if(!await db.archive(slot,false))return openSlots(true)
    await openSlots()
    render()
  },'primary'),button(t('Delete…','删除…'),()=>{
    confirmBox(t('Delete project?','删除项目？'),slot.name+'\n'+t('Permanently delete all checkpoints, tasks and focus records for this project.','这将永久删除此项目的所有存档、任务和专注记录。'),async()=>{
      if(readOnly)return
      await db.remove(slot)
      await Promise.all([focusTimer.sync(),openSlots(true)])
    },t('Delete','永久删除'),()=>archivedActions(slot))
  },'danger')))
}
async function trail(before=Number.MAX_SAFE_INTEGER){
  if(!saved)return
  const id=operation,rows=await db.history(saved.id,before)
  if(id!==operation)return
  if(!rows.length)return notice(t('No older steps found.','没有更早的存档。'))
  const path=node('div','','trail-line')
  for(const point of rows)path.append(item(point.step,'#'+point.ver+' · '+when(point.stamp,zh),()=>{
    show(t('Checkpoint','存档')+' '+point.ver,p(point.name+' · '+when(point.stamp,zh)),p(point.step,'data'),
      point.note&&p(point.note,'data'),point.link&&p(point.link,'data'),
      row(button(t('Back','返回'),()=>trail(before)),button(t('Copy step','复制下一步'),()=>copyText(point.step))),
      !readOnly&&button(t('Branch from here','从这里新建分支'),()=>leave(()=>makeProject(point,true)),'primary'))
  },point.ver===saved.ver))
  show(t('Trail log','历史记录'),p(saved.name),path,row(before!==Number.MAX_SAFE_INTEGER&&button(t('Latest','最新记录'),()=>trail()),rows.at(-1).ver>1&&button(t('Earlier','更早记录'),()=>trail(rows.at(-1).ver))))
}
async function conflict(){
  slots=await db.slots()
  show(t('Another version','发现其他版本'),p(t('That project changed or its name is taken. Your draft is intact. Save it under another name or check the current version.','项目已更新或名称已占用。当前草稿仍在，可换名保存或查看最新版本。')),
    row(button(t('Keep editing','继续编辑'),close),button(t('Save a copy','另存副本'),()=>makeProject(draft,true),'primary')),
    button(t('Reload projects…','重新载入项目…'),()=>leave(async()=>{const [current]=await db.recent();close();load(current);await openSlots()})))
}
async function save(){
  if(readOnly)return
  const text=line(step.value)
  if(!valid(text,rules.step)){focusStep();return notice(t('Enter a next step to save.','请先写下你的下一步。'),true)}
  const row={...draft,step:text,name:line(draft.name)}
  if(saved&&['name','step','note','link'].every(k=>row[k]===saved[k])&&!clipId&&!pending){
    load(saved)
    notice(t('This checkpoint is already saved.','这条存档已保存。'))
    return
  }
  await locked(async()=>{
    notice(t('Saving…','保存中…'))
    slots=await db.slots()
    if(slots.some(x=>x.id!==row.id&&nameKey(x.name)===nameKey(row.name)))return conflict()
    const result=await db.save(row,{id:crypto.randomUUID(),stamp:Date.now()},clipId)
    if(!result)return conflict()
    const index=slots.findIndex(r=>r.id===result.id)
    const slot=index===-1?{}:slots.splice(index,1)[0]
    slots.unshift({...slot,...result})
    if(clipId)clipCount=Math.max(0,clipCount-1)
    if(pending)incoming=incoming.filter(entry=>entry!==pending)
    load(result)
    const scene=document.querySelector('.scene')
    scene.classList.add('flash')
    setTimeout(()=>scene.classList.remove('flash'),710)
  })
  if(!dialog.open)$('primary').focus({preventScroll:true})
}
function primary(){
  if(state==='edit')return save()
  if(state==='camp'){
    state='opened';render(t('Resumed · ','继续自 ')+when(saved.stamp,zh))
    $('primary').focus({preventScroll:true})
    return
  }
  startEdit({...saved,step:'',note:'',link:''},'',t('Your last step is in Trail log.','上一步已保存在历史记录中。'))
}


async function openBoard({lines=''}={}){
  const token=operation
  const current=draft
  let board=await db.board(current.id)
  if(token!==operation||draft!==current)return
  if(!board)return notice(t('Refresh projects in More before opening this board.','请在更多中刷新项目后再打开任务板。'),true)
  let buffer=lines,typedName=draft.name,group=0
  let suggestName=!draft.id&&typedName===defaultName()
  const canEdit=!readOnly
  async function commit(tasks,focus=-1,added=false){
    if(readOnly)return
    const name=line(typedName)
    if(!draft.id&&(!name||slots.some(s=>nameKey(s.name)===nameKey(name)))){
      $('quest-name')?.focus()
      return notice(t('Choose a different project name.','请换一个项目名称。'),true)
    }
    const position=dialog.scrollTop,opened=operation
    let ok=false
    await locked(async()=>{
      const req={id:crypto.randomUUID(),stamp:Date.now()}
      const id=await db.saveBoard({...draft,name},board.rev,tasks,req)
      if(!id){
        notice(t('The project changed elsewhere. Reopen the board to check it.','项目已在其他窗口更新，请重新打开任务板查看。'),true)
        return
      }
      if(!draft.id){
        draft.id=id;draft.name=name
        // Creating the board saved the slot name, but no checkpoint or excerpt.
        if(!draft.step&&!draft.note&&!draft.link&&!clipId&&!pending)dirty=false
      }
      board={rev:req.id,tasks}
      slots=await db.slots()
      render()
      ok=true
    })
    if(ok&&operation===opened){
      if(added)buffer=''
      draw()
      dialog.scrollTop=position
      const target=$('quest-list').children[focus]
      if(target){
        target.querySelector('input').focus({preventScroll:true})
        target.scrollIntoView({block:'nearest'})
      }else $('quest-input')?.focus()
    }
  }
  function edit(i,value=board.tasks[i].task){
    const items=board.tasks.slice()
    const [label,input]=field(t('Task','任务'),value,rules.step,3)
    const saveTo=pos=>{
      const task=line(input.value)
      if(!task)return notice(t('Enter a task first.','请填写任务。'),true)
      const next=items.slice()
      next.splice(i,1)
      next.splice(pos,0,{...items[i],task})
      return commit(next,pos)
    }
    const up=button(t('↑ Move up','↑ 上移'),()=>saveTo(i-1),'quest-up')
    const down=button(t('↓ Move down','↓ 下移'),()=>saveTo(i+1),'quest-down')
    up.disabled=i===0;down.disabled=i===items.length-1
    const remove=button(t('Delete…','删除…'),()=>confirmBox(t('Delete task?','删除任务？'),items[i].task+'\n'+t('This removes it from the board and recaps.','此任务将从任务板和回顾中删除。'),()=>commit(items.filter((_,j)=>j!==i)),t('Delete','删除'),()=>edit(i,input.value)),'danger')
    show(t('Edit task','编辑任务'),label,row(up,down),row(remove,button(t('Cancel','取消'),draw),button(t('Save','保存'),()=>saveTo(i),'primary')))
    input.select()
  }
  function use(task){
    const apply=()=>startEdit({...draft,step:task,note:'',link:''},'',t('Task ready. Save to set your next step.','任务已填入，存档后设为下一步。'))
    if((dirty&&(draft.step||draft.note||draft.link))||buffer.trim()){
      return confirmBox(t('Replace draft?','替换草稿？'),t('Replace unsaved text, note and link with this task?','要用此任务替换尚未保存的文字、备注和链接吗？'),apply,t('Replace','替换'),draw)
    }
    apply()
  }
  function draw(){
    const items=board.tasks
    const done=items.filter(x=>x.done).length
    const overview=node('div'),list=node('ol')
    overview.id='quest-overview';list.id='quest-list'
    const progress=node('progress')
    progress.max=items.length||1;progress.value=done
    progress.setAttribute('aria-label',t('Tasks completed','已完成任务'))
    overview.append(node('b',draft.name),node('span',done+' / '+items.length+t(' done',' 已完成')),progress)
    items.forEach(({task,done},i)=>{
      const entry=node('li','',done?'complete':'')
      const label=node('label','','quest-check')
      const check=node('input');check.type='checkbox';check.checked=!!done;check.disabled=!canEdit
      check.onchange=invoke(()=>{
        check.checked=!!done
        return commit(items.map((x,j)=>j===i?{task,done:done?0:Date.now()}:x),i)
      })
      label.append(check,node('span',task));entry.append(label)
      if(canEdit){
        if(!done)entry.append(button(t('Next step','设为下一步'),()=>use(task),'quest-next'))
        entry.append(button(t('Edit','编辑'),()=>edit(i),'quest-edit'))
      }
      list.append(entry)
    })
    const [nameLabel,name]=field(t('Project name','项目名称'),typedName,rules.project)
    name.id='quest-name'
    name.oninput=()=>{typedName=name.value;suggestName=false}
    const [label,input]=field(t('Add tasks · one per line','添加任务 · 每行一项'),buffer,65536,items.length?2:3)
    input.id='quest-input'
    input.placeholder=t('Paste a list or pick a template','粘贴任务清单或选择模板')
    input.oninput=()=>{buffer=input.value}
    const choices=node('div')
    choices.id='quest-templates'
    const fill=text=>{
      buffer=input.value=[input.value.trimEnd(),text].filter(Boolean).join('\n')
      input.rows=5;input.focus();input.scrollTop=input.scrollHeight
    }
    const current=draft.step.trim()&&button(t('+ Current step','＋ 当前步骤'),()=>fill('- [ ] '+line(draft.step)))
    const groups=templates(t),tabs=row()
    tabs.id='quest-groups'
    function choose(i){
      group=i
      for(const el of tabs.children)el.setAttribute('aria-pressed',String(el===tabs.children[i]))
      choices.replaceChildren(...groups[i].slice(1).map(([title,...tasks])=>button(title,()=>{
        if(suggestName&&!input.value.trim()&&!draft.id&&!slots.some(s=>nameKey(s.name)===nameKey(title))){
          typedName=name.value=title
        }
        fill(tasks.join('\n'))
      })))
    }
    groups.forEach(([name],i)=>tabs.append(button(name,()=>choose(i))))
    choose(group)
    const add=button(t('Add tasks','添加任务'),async()=>{
      let tasks
      try{tasks=parseTasks(input.value,Date.now())}catch{return notice(t('Keep each task within 240 characters.','每项任务最多 240 个字符。'),true)}
      if(!tasks.length){input.focus();return notice(t('Write a task or choose a template.','请填写任务或选择模板。'),true)}
      if(tasks.length+items.length>boardLimit)return notice(t('Up to 60 tasks per board.','每个任务板最多 60 项。'),true)
      await commit([...items,...tasks],items.length,true)
    },'primary')
    add.id='quest-add'
    input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();add.click()}}
    show(t('Quest board','任务板'),draft.id?overview:canEdit&&nameLabel,
      list,items.length&&done===items.length&&p(t('All tasks complete!','任务全部完成！')),
      canEdit&&label,canEdit&&row(current,add),canEdit&&p(t('Templates · edit before adding','模板 · 可修改后再添加')),canEdit&&tabs,canEdit&&choices,
      !canEdit&&!items.length&&p(t('No tasks for this project.','此项目暂无任务。')))
  }
  draw()
  if(lines&&canEdit){
    const input=$('quest-input')
    input.focus()
    input.setSelectionRange(0,0)
    notice(t('Check each line before adding. The excerpt stays in your inbox.','请逐行核对后再添加。摘录会保留在收件箱。'))
  }
}

function openRecap(){
  let weekly=false,day=localDay(new Date()),ticket=0
  const edits=new Map()
  const dayTab=button(t('Day','按日'),()=>change(day,false))
  const weekTab=button(t('Week','按周'),()=>change(day,true))
  dayTab.id='recap-day';weekTab.id='recap-week'
  const date=node('input')
  date.type='date';date.value=day;date.id='recap-date';date.min='0001-01-01';date.max='9999-12-31'
  date.setAttribute('aria-label',t('Choose a date','选择日期'))
  date.onchange=invoke(()=>date.value&&date.validity.valid?change(date.value,weekly):date.value=day)
  const prev=button('←',()=>change(shiftDay(day,weekly?-7:-1),weekly))
  const next=button('→',()=>change(shiftDay(day,weekly?7:1),weekly))
  prev.setAttribute('aria-label',t('Previous period','上一时段'))
  next.setAttribute('aria-label',t('Next period','下一时段'))
  const dates=row(prev,date,next)
  dates.id='recap-days'
  const result=node('div')
  result.className='recap-body'
  function change(value,week){
    if(value.length!==10||value<date.min||value>date.max)return
    weekly=week;date.value=day=value
    return refresh()
  }
  async function refresh(){
    const token=++ticket
    dayTab.setAttribute('aria-pressed',String(!weekly))
    weekTab.setAttribute('aria-pressed',String(weekly))
    $('warning').textContent=''
    result.replaceChildren(p(t('Loading…','读取中…')))
    const range=period(day,weekly)
    const data=await db.recap(range)
    if(token!==ticket||!result.isConnected||!dialog.open)return
    const stats=node('div')
    const shortSession=data.seconds>0&&data.seconds<60
    const focus=shortSession?[data.seconds,t('Focus sec','专注秒数')]:[Math.floor(data.seconds/60),t('Focus min','专注分钟')]
    stats.id='recap-stats'
    for(const [count,title] of [[data.completed,t('Tasks done','完成任务')],[data.checkpoints,t('Checkpoints','存档')],focus]){
      const cell=node('div')
      cell.append(node('b',String(count)),node('span',title))
      stats.append(cell)
    }
    const text=edits.get(range.label)??recapText(t,range.label,data)
    const [label,preview]=field(t('Edit recap · all projects','编辑回顾 · 所有项目'),text,16384,7)
    preview.id='recap-preview'
    const copy=button(t('Copy recap','复制回顾'),()=>copyText(preview.value))
    copy.id='recap-copy'
    let sharing=false
    const send=button(t('Add to Chat draft','加入聊天草稿'),async()=>{
      sharing=send.disabled=true
      let ok=false
      try{ok=(await host.chat.addToDraft(preview.value))?.ok}catch{}
      if(!send.isConnected||!dialog.open)return
      sharing=false
      checkText()
      notice(ok?t('Added to the Chat draft.','已加入聊天草稿。'):t('Check Chat access or copy the recap.','请检查聊天权限或复制回顾。'),!ok)
    },'primary')
    send.id='recap-chat'
    function checkText(){
      const long=new TextEncoder().encode(preview.value).length>16384
      copy.disabled=!preview.value.trim()
      send.disabled=long||copy.disabled||sharing||readOnly
      notice(long?t('Shorten the recap for Chat or copy the full text.','请缩短回顾后加入聊天，或直接复制全文。'):'',long)
    }
    preview.oninput=()=>{edits.set(range.label,preview.value);checkText()}
    checkText()
    result.replaceChildren(node('b',range.label),stats)
    if(!data.sessions&&!data.completed&&!data.checkpoints){
      result.append(p(t('No activity in this period. Finish a task, save a step or complete a focus session.','此时段暂无记录。可完成任务、存档或结束一次专注。')))
      if(!readOnly)result.append(button(t('Open quest board','打开任务板'),openBoard))
    }
    result.append(label,row(copy,supports('chat.addToDraft')&&send),p(t('Includes up to eight recent entries per section. Notes and saved links stay private.','每组最多展示最近八条记录，不包含备注和保存的链接。')))
  }
  show(t('Progress recap','进展回顾'),row(dayTab,weekTab,button(t('Today','今天'),()=>change(localDay(new Date()),false))),dates,result)
  return refresh()
}

function provenance(point){
  const older=point.latest!==point.ver
  const status=point.archived?t('Finished','已完成'):older?t('Earlier','旧存档'):t('Current','当前')
  return status+' · #'+point.ver+(older?' / '+point.latest:'')
}

function openSearch(){
  const input=node('input')
  input.id='query'
  input.type='search'
  input.placeholder=t('Project, step, note or link','项目、下一步、备注或链接')
  input.setAttribute('aria-label',input.placeholder)
  input.autocomplete='off'
  input.maxLength=80
  const filters=row(),results=node('div'),summary=p('')
  filters.id='filters'
  results.id='matches'
  summary.setAttribute('role','status')
  let filter='all',ticket=0,timer,more=null,words=[],loading=false,intent=''

  function render(){
    show(t('Find a step','查找存档'),input,filters,summary,results)
  }
  function detail(point,opener){
    const position=dialog.scrollTop
    const resume=async()=>{
      const revision=operation
      const current=await db.current(point.id)
      if(revision!==operation)return
      if(!current||current.archived||current.ver!==point.ver){
        return notice(t('The project changed. Search again for its current step.','项目已更新，请重新搜索当前存档。'),true)
      }
      close();load(current,true)
      $('primary').focus()
    }
    function returnToList(){
      render()
      dialog.scrollTop=position
      opener.focus({preventScroll:true})
    }
    show(t('Checkpoint','存档')+' '+point.ver,
      button(t('← Results','← 返回结果'),returnToList,'back-to-results'),
      node('b',point.name),point.caption&&point.caption!==point.name&&p(t('Saved as · ','存档时名称 · ')+point.caption),
      p(provenance(point)+' · '+when(point.stamp,zh)),p(point.step,'data'),
      point.note&&p(point.note,'data'),point.link&&p(point.link,'data'),
      row(button(t('Copy step','复制下一步'),()=>copyText(point.step)),point.link&&button(t('Copy link','复制链接'),()=>copyText(point.link))),
      !readOnly&&row(
        !point.archived&&point.ver===point.latest&&button(t('Resume','继续'),()=>leave(resume),'primary'),
        button(t('New branch','新建分支'),()=>leave(()=>makeProject(point,true)),point.archived||point.ver!==point.latest?'primary':'')
      ))
  }
  function addLine(target,tag,value,prefix='',matchedOnly=false){
    const parts=excerpt(value,words,tag==='b'?96:72)
    if(matchedOnly&&!parts.some(([,hit])=>hit))return
    const el=node(tag,prefix)
    for(const [text,hit] of parts)el.append(hit?node('mark',text):text)
    target.append(el)
  }
  function result(point){
    const b=button('',()=>detail(point,b),'item result')
    const meta=node('span','','result-meta')
    meta.append(node('span',provenance(point),point.archived?'ended':point.ver===point.latest?'now':'earlier'),node('time',when(point.stamp,zh)))
    b.append(meta)
    addLine(b,'span',point.name)
    addLine(b,'b',point.step)
    if(point.caption&&point.caption!==point.name)addLine(b,'small',point.caption,t('Saved as · ','原名 · '),true)
    addLine(b,'small',point.note,t('Note · ','备注 · '),true)
    addLine(b,'small',point.link,t('Link · ','链接 · '),true)
    return b
  }
  async function fetchPage(before,token){
    if(!dialog.open||!results.isConnected||token!==ticket)return
    try{
      const {rows,more:hasMore}=await db.search(input.value,filter,before)
      if(!dialog.open||!results.isConnected||token!==ticket)return
      more?.remove()
      const items=rows.map(result)
      results.append(...items)
      if(hasMore){
        more=button(t('Show more','显示更多'),()=>{
          if(loading)return
          loading=true
          more.disabled=true
          return fetchPage(rows.at(-1).cursor,token)
        })
        results.append(more)
      }
      const count=results.querySelectorAll('.result').length
      const total=count+(hasMore?'+':'')
      summary.textContent=count?(zh?total+' 条存档 · 从新到旧':total+(total==='1'?' checkpoint':' checkpoints')+' · Newest first')
        :words.length?t('No match. Try fewer words or another filter.','没有匹配的存档，试试减少关键词或切换筛选。')
        :filter==='all'?t('Save your first step to find it here.','保存第一条下一步后，即可在这里找到。'):t('No checkpoints in this view.','此分类中暂无存档。')
      if(before)items[0]?.focus()
      if(intent&&document.activeElement===input){
        if(intent==='Enter')items[0]?.click()
        else items[0]?.focus()
      }
      intent=''
    }catch{
      if(token===ticket&&results.isConnected){
        summary.textContent=t('Could not search. Change the query to retry.','搜索失败，请修改关键词重试。')
        if(more)more.disabled=false
      }
    }finally{if(token===ticket)loading=false}
  }
  function search(delay=0){
    clearTimeout(timer)
    const token=++ticket
    intent=''
    words=terms(input.value)
    results.replaceChildren()
    loading=true
    summary.textContent=t('Searching…','搜索中…')
    timer=setTimeout(()=>fetchPage(undefined,token),delay)
  }
  for(const [id,label] of [['all',t('All','全部')],['latest',t('Current','当前')],['older',t('Earlier','旧存档')],['finished',t('Finished','已完成')]]){
    const tab=button(label,()=>{
      filter=id
      for(const other of filters.children)other.setAttribute('aria-pressed',String(other===tab))
      search()
    })
    tab.dataset.scope=id
    tab.setAttribute('aria-pressed',String(filter===id))
    filters.append(tab)
  }
  input.oninput=()=>search(105)
  input.onkeydown=e=>{
    if(e.isComposing||!['ArrowDown','Enter'].includes(e.key))return
    e.preventDefault()
    const hit=results.querySelector('button')
    if(!hit&&loading){intent=e.key;return}
    if(e.key==='Enter')hit?.click()
    else hit?.focus()
  }
  render()
  search()
}

async function copyText(text){
  const target=node('textarea')
  target.readOnly=true
  target.value=text
  target.className='scratch'
  ;(dialog.open?content:document.body).append(target)
  target.select()
  let copied=false
  try{copied=document.execCommand('copy')}catch{}
  target.remove()
  if(!copied){
    try{await navigator.clipboard.writeText(text);copied=true}catch{}
  }
  if(copied)return notice(t('Copied.','已复制。'))
  const [label,value]=field(t('Press ⌘C or Ctrl+C to copy.','按 ⌘C 或 Ctrl+C 复制。'),text,text.length,4)
  value.readOnly=true
  show(t('Copy','复制'),label)
  value.select()
}
function sourceDialog(source){
  const [label,input]=field(t('Review the excerpt','核对摘录'),source.body,rules.source,5)
  const [nextLabel,action]=field(t('Draft a next step','拟定下一步'),pickLine(source.body),rules.step,2)
  const withNote=node('input'),useLink=node('input')
  withNote.type='checkbox';useLink.type='checkbox'
  const noteOption=node('label',t('Keep excerpt as note','用摘录作备注'),'check')
  noteOption.prepend(withNote)
  const linkOption=node('label',source.link,'check')
  linkOption.prepend(useLink)
  useLink.checked=!!source.link
  const helper=p('')
  const reset=button(t('Use first action','取首条行动'),()=>{action.value=pickLine(input.value);action.focus()})
  const plan=button(t('Plan as tasks','按行建任务'),()=>{
    if(!input.value.trim())return notice(t('Enter an excerpt first.','请先输入一段文字。'),true)
    return openBoard({lines:input.value})
  })
  const ai=button(t('Suggest locally','本机建议'),async()=>{
    if(signal){
      ai.disabled=true
      signal=false
      await host.ai.cancel().catch(()=>{})
      return
    }
    if(!input.value.trim())return notice(t('Enter an excerpt first.','请先输入一段文字。'),true)
    const active=operation
    const text=input.value
    const session={}
    signal=session
    input.readOnly=true
    reset.disabled=plan.disabled=true
    ai.textContent=t('Stop','停止')
    notice(t('Looking for one unfinished step…','正在寻找一项待做的事…'))
    try{
      const result=await host.ai.generateLocal(promptFor(text,zh))
      if(active!==operation||signal!==session)return
      const answer=suggestion(result)
      if(!answer)return notice(t('No clear action found. Edit the draft below.','没有识别出明确行动，请手动填写。'))
      // An AI response is a proposal. Never replace the user's edited draft automatically.
      const candidate=button(t('Use suggestion','采用建议'),()=>{
        action.value=answer;candidate.remove();idea.remove();action.focus()
      })
      const idea=p(answer,'data')
      helper.replaceChildren(idea,candidate)
      notice(t('Check the suggestion before using it.','请核对建议内容。'))
    }catch{
      if(signal===session)notice(t('Local suggestion unavailable. Check on-device model access in Cove or write the step below.','本机模型不可用。请检查 Cove 的本机模型设置，或直接写下下一步。'),true)
    }finally{
      if(active===operation){
        if(!signal)notice(t('Suggestion stopped.','建议已停止。'))
        signal=null;input.readOnly=false;reset.disabled=plan.disabled=false;ai.textContent=t('Suggest locally','本机建议');ai.disabled=false
      }
    }
  })
  const use=button(t('Use draft','应用草稿'),()=>{
    const text=line(action.value)
    if(!valid(text,rules.step))return notice(t('Write a next step first.','请填写下一步。'),true)
    if(withNote.checked&&input.value.length>rules.note)return notice(t('Shorten the note to 1,200 characters or uncheck the note.','备注请缩短到 1200 字内，或取消勾选。'),true)
    const apply=()=>startEdit({...draft,step:text,note:withNote.checked?input.value.trim():'',link:useLink.checked?source.link:''},source.id||'',t('Review this draft before saving.','请核对草稿后再存档。'),incoming.includes(source)?source:null)
    if(dirty&&(draft.step||draft.note||draft.link))confirmBox(t('Replace draft?','替换草稿？'),t('This replaces your unsaved step, note and link.','将替换本次尚未保存的下一步、备注与链接。'),apply,t('Replace','替换'))
    else apply()
  },'primary')
  const remove=button(t('Discard','丢弃'),()=>confirmBox(t('Discard excerpt?','丢弃摘录？'),t('Remove this excerpt from the inbox?','从收件箱移除此摘录？'),async()=>{
    if(readOnly)return
    if(source.id){
      await db.discard(source.id)
      clipCount=await db.count()
      if(clipId===source.id)clipId=''
    }else incoming=incoming.filter(x=>x!==source)
    showIncoming();close()
  },t('Discard','丢弃')))
  show(t('Catch a step','提取下一步'),label,row(reset,!readOnly&&(source.id||incoming.includes(source))&&plan,supports('ai.generateLocal')&&ai),helper,nextLabel,noteOption,source.link&&linkOption,
    p(t('Check names and dates. This draft stays editable until you save it.','请核对人名和时间，使用后仍可编辑。')),
    !readOnly&&row((source.id||incoming.includes(source))&&remove,use))
}
async function openInbox(){
  const list=await db.clips()
  const buttons=incoming.map(entry=>{
    if(entry.snapshot)return item(t('From saved card','来自历史卡片'),entry.snapshot.step,()=>{
      show(t('Saved version','已分享的版本'),p(entry.snapshot.name+' · '+when(entry.snapshot.stamp,zh)),
        p(entry.snapshot.step,'data'),entry.snapshot.note&&p(entry.snapshot.note,'data'),
        p(t('Continue in a new slot to protect your current progress.','继续到新项目，当前存档不会被覆盖。')),
        !readOnly&&button(t('New branch','新建分支'),()=>leave(()=>makeProject(entry.snapshot,true,entry)),'primary'),
        button(t('Dismiss','移除'),()=>{incoming=incoming.filter(x=>x!==entry);showIncoming();close()}))
    })
    return item(t('From Chat','来自聊天'),clip(entry.body,95),()=>sourceDialog(entry))
  })
  for(const excerpt of list){
    buttons.push(item(t('From browser · ','来自浏览器 · ')+when(excerpt.stamp,zh),excerpt.title,async()=>{
      const source=await db.clip(excerpt.id)
      if(source)sourceDialog(source)
      else await openInbox()
    }))
  }
  show(t('Inbox','收件箱'),...buttons,!buttons.length&&p(t('Reviewed browser excerpts will appear here.','核准的网页摘录会显示在这里。')),button(t('Paste text','粘贴文字'),()=>sourceDialog({body:'',link:''})))
}
function chat(){
  const current=state==='edit'?draft:saved
  const text=line(current.step)
  const kinds=clipCount+incoming.length
  show(t('Cove Chat','Cove 聊天'),
    kinds>0&&button(t('Inbox · ','收件箱 · ')+kinds,openInbox),
    button(t('Draft from text','从文字提取下一步'),()=>sourceDialog({body:current.note||text,link:''})),
    text&&p(text,'data'),
    text&&row(button(t('Copy step','复制下一步'),()=>copyText(text)),supports('chat.addToDraft')&&button(t('Add step to Chat draft','将下一步加入聊天草稿'),async()=>{
      let ok=false
      try{ok=(await host.chat.addToDraft(text))?.ok}catch{}
      notice(ok?t('Added to the Chat draft.','已加入聊天草稿。'):t('Open in a conversation and allow Chat access, or copy the step.','请在对话中打开并允许聊天权限，或直接复制下一步。'),!ok)
    })),
    p(t('Choose a saved step with or without its note. Links are excluded. You can also use @Save Point in Chat.','选择存档时可决定是否包含备注，链接不参与分享。也可以在聊天中使用 @Save Point。')),
    supports('ui.reviewContext')&&button(t('Review saved steps','核对已存档的步骤'),async()=>{
      try{
        const result=await host.ui.reviewContext()
        if(!result?.ok)throw Error()
        close()
      }catch{
        notice(t('Review unavailable. Check Chat access or use @Save Point in Chat.','无法核对，请检查聊天权限或在聊天中使用 @Save Point。'),true)
      }
    },'primary'))
}
function more(){
  show(t('More','更多'),
    !readOnly&&button(t('New project','新建项目'),()=>leave(()=>makeProject())),
    button(t('Inbox · ','收件箱 · ')+(clipCount+incoming.length),openInbox),
    dirty&&button(t('Discard draft…','放弃草稿…'),()=>leave(async()=>{const current=draft.id&&await db.current(draft.id);close();load(current||saved)})),
    !readOnly&&saved&&button(t('Branch this step','从当前步骤新建分支'),()=>makeProject(draft,true)),
    !readOnly&&draft.id&&button(t('Finish project…','完成项目…'),()=>leave(()=>finish(saved||draft))),
    button(t('Refresh saved projects','重新读取项目'),()=>leave(async()=>{
      slots=await db.slots();clipCount=await db.count()
      const current=draft.id&&await db.current(draft.id)
      close();load(current&&!current.archived?current:(await db.recent())[0])
    })),
    p(t('Press ⌘K or Ctrl+K to find any saved step. ⌘ Enter or Ctrl Enter saves your step. Add one note or a link to help you resume. Links are copied manually. Finished projects stay in Save slots.','按 ⌘K 或 Ctrl+K 查找存档。按 ⌘ Enter 或 Ctrl Enter 存档。可加一条备注或一个链接，链接可手动复制。已完成的项目留在项目槽位里。')))
}
async function delivery(input){
  if(readOnly||!input||input.format!=='cove.browser-selection/1'||!supports('ui.acceptBrowserSelection')||!valid(input.text,rules.source)||!valid(input.id,128))return
  if(transfers.has(input.id)){
    transfers.set(input.id,true)
    return
  }
  try{
    for(;;){
      transfers.set(input.id,false)
      try{
        await db.capture(input)
        const accepted=await host.ui.acceptBrowserSelection(input.id)
        if(accepted?.ok===false)throw Error()
        return
      }catch{if(!transfers.get(input.id))throw Error()}
    }
  }finally{
    transfers.delete(input.id)
    clipCount=await db.count()
    showIncoming()
  }
}
function changed(c){
  if(readOnly!==!!c.readOnly){
    readOnly=!!c.readOnly
    if(dialog.open)close()
    render()
  }
  if(c.surface!=='panel')return
  delivery(c.browserSelection).catch(()=>notice(t('Check Inbox. Retry the transfer in Ask Cove if needed.','请核对收件箱，必要时在 Ask Cove 重试传递。'),true))
  if(c.handoff?.id&&c.handoff.id!==cardIndex){
    cardIndex=c.handoff.id
    const record=handoffRow(c.handoff)
    if(record){
      incoming.unshift({snapshot:record})
      if(!busy&&!dialog.open)openInbox().catch(fail)
    }
  }
  const passage=c.suggestedText?.text
  if(valid(passage,rules.source)&&passage!==seenText){
    seenText=passage
    const transfer=incoming.find(x=>x.body===passage)||{body:passage,link:''}
    if(!incoming.includes(transfer))incoming.unshift(transfer)
    if(!dirty&&!draft.id&&!dialog.open&&!readOnly){
      pending=transfer
      draft.step=pickLine(transfer.body)
      dirty=true
      render(t('From Chat. Check the draft or review the excerpt.','来自聊天，请核对草稿或查看摘录。'))
    }
  }
  showIncoming()
}
async function sync(){
  if(!db||busy||dialog.open)return
  const token=revision
  const [list,count]=await Promise.all([db.slots(),db.count()])
  if(token!==revision||busy||dialog.open)return
  slots=list;clipCount=count
  showIncoming()
  const match=draft.id&&slots.find(x=>x.id===draft.id)
  showProgress(match)
  if(draft.id&&(!match||match.ver!==draft.ver||match.archived||saved&&match.name!==saved.name)){
    notice(t('Updated elsewhere. Refresh in More to see the latest version.','项目已在其他窗口更新，请点更多重新读取。'))
  }else if(!dirty&&!draft.id&&slots.some(x=>!x.archived)){
    const [newest]=await db.recent()
    if(token===revision&&!dirty&&!saved&&!dialog.open&&newest)load(newest)
  }
}
async function init(){
  await host.ready
  db=store(host.sql)
  await db.init()
  host.actions.register('checkpoints.list',()=>db.context())
  host.actions.register('library.resume',()=>db.summary())
  ;[zh,slots,clipCount]=await Promise.all([db.language(),db.slots(),db.count()])
  const [last]=await db.recent()
  readOnly=!!host.ui.getContext().readOnly
  $('loading').hidden=true;$('game').hidden=false
  load(last)
  focusTimer=setupFocus({sql:host.sql,t,show,close,getPoint:()=>state==='edit'?draft:saved,readOnly:()=>readOnly,notify:notice})
  $('quests').onclick=invoke(openBoard)
  $('recap').onclick=invoke(openRecap)
  $('primary').onclick=invoke(primary)
  $('saved-step').onclick=invoke(()=>state==='camp'?primary():editCurrent())
  $('slots').onclick=invoke(()=>openSlots())
  $('notes').onclick=invoke(editCurrent)
  $('trail').onclick=invoke(()=>trail())
  $('find').onclick=invoke(openSearch)
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.isComposing||busy||dialog.open||event.altKey)return
    const command=(event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'
    const slash=event.key==='/'&&!event.target.matches('input,textarea,[contenteditable]')
    if(!command&&!slash)return
    event.preventDefault()
    openSearch()
  })
  $('chat').onclick=invoke(chat)
  $('more').onclick=invoke(more)
  $('close').onclick=close
  $('language').onclick=invoke(async()=>{
    const next=!zh
    if(!readOnly)await db.setLanguage(next)
    const useDefault=!dirty&&!draft.id&&draft.name===defaultName()
    zh=next
    if(useDefault)draft.name=defaultName()
    render()
  })
  step.oninput=()=>{
    draft.step=step.value
    dirty=true
    counter();size()
    if($('status').classList.contains('error'))notice(t('Ready to save.','可以存档。'))
  }
  step.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){
      e.preventDefault()
      if(e.ctrlKey||e.metaKey)$('primary').click()
    }
  }
  dialog.oncancel=e=>{
    e.preventDefault()
    if(busy)return
    const back=content.querySelector('.back-to-results')
    if(back)back.click()
    else close()
  }
  dialog.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key)||!e.target.matches('button.item'))return
    e.preventDefault()
    const list=[...content.querySelectorAll('button.item')]
    list[(list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus()
  }
  host.ui.onContextChange(changed)
  changed(host.ui.getContext())
  window.addEventListener('resize',size)
  window.addEventListener('focus',invoke(sync))
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync().catch(fail)})
}
init().catch(()=>{
  $('loading').hidden=false
  $('loading').textContent=t('Could not open Save Point. Reopen this copy in Cove to retry.','无法打开存档点，请在 Cove 重新打开此副本。')
})
