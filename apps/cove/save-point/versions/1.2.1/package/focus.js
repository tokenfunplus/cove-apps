// One timer per installed copy. Deadlines survive suspension and reopening.
// Only elapsed focus time (never a break or a draft's text) goes into the recap.
export function remainingMs(clock,now=Date.now()){
  if(!clock)return 0
  if(clock.mode==='done')return 0
  return Math.min(clock.total,Math.max(0,clock.mode==='paused'?clock.left:clock.until-now))
}

export function clockLabel(ms){
  const n=Math.ceil(ms/1000)
  return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}

export function makeClock(minutes,kind,project,title,now=Date.now()){
  if(!Number.isInteger(minutes)||minutes<1||minutes>120)throw Error('Choose 1–120 minutes')
  const total=minutes*60000
  return {id:crypto.randomUUID(),mode:'running',kind,total,until:now+total,
    project:project||'',title:String(title||'').trim().slice(0,240)}
}

export function moveClock(clock,event,now=Date.now()){
  if(!clock||clock.mode==='done')return clock
  const left=remainingMs(clock,now)
  if(left===0||event==='finish'){
    return {id:clock.id,mode:'done',kind:clock.kind,total:clock.total,
      elapsed:Math.floor((clock.total-left)/1000),ended:left?now:clock.until,project:clock.project}
  }
  if(event==='pause'&&clock.mode==='running')return {...clock,mode:'paused',left}
  if(event==='resume'&&clock.mode==='paused')return {...clock,mode:'running',until:now+left}
  return clock
}

export function focusStore(sql){
  const get=async()=>JSON.parse((await sql.query('SELECT state FROM focus_clock WHERE slot=1'))[0]?.state||'null')
  async function change(before,next){
    const source=JSON.stringify(before),target=JSON.stringify(next)
    const ops=[]
    if(next?.mode==='done'&&next.kind==='focus'&&next.elapsed>0&&before?.id===next.id){
      ops.push({sql:'INSERT INTO focus_log(id,ended,seconds,project) SELECT ?,?,?,? FROM focus_clock WHERE slot=1 AND state=? ON CONFLICT(id) DO NOTHING',
        params:[next.id,next.ended,next.elapsed,next.project,source]})
    }
    // A stale tab must never finish, overwrite or remove a newer session.
    if(before===null){
      ops.push({sql:'INSERT INTO focus_clock(slot,state) VALUES(1,?) ON CONFLICT(slot) DO NOTHING',params:[target]})
    }else if(next===null){
      ops.push({sql:'DELETE FROM focus_clock WHERE slot=1 AND state=?',params:[source]})
    }else{
      ops.push({sql:'UPDATE focus_clock SET state=? WHERE slot=1 AND state=?',params:[target,source]})
    }
    await sql.transaction(ops)
    const value=await get()
    return {value,ok:JSON.stringify(value)===target}
  }
  async function today(){
    const date=new Date()
    const start=date.setHours(0,0,0,0)
    const end=date.setDate(date.getDate()+1)
    const [stats]=await sql.query('SELECT count(*) AS n,coalesce(sum(seconds),0) AS seconds FROM focus_log WHERE ended>=? AND ended<?',[start,end])
    return stats
  }
  return {get,change,today}
}

export function setupFocus({sql,t,show,close,getPoint,readOnly,notify}){
  const $=id=>document.getElementById(id)
  const db=focusStore(sql)
  let current=null,minutes=25,active=false,saving=false,loading=false,version=0,retryAt=0
  let kind='focus',inputLabel='',sampleId='',panel=null
  const lengths={focus:25,break:5}
  const open=()=>!!(panel?.isConnected&&$('dialog').open)
  const hint=()=>notify(t('Could not save this timer. Reopen Focus to check.','计时未能保存，请重新打开专注页确认。'),true)
  const node=(tag,id,txt='')=>{
    const n=document.createElement(tag)
    if(id)n.id=id
    n.textContent=txt
    return n
  }
  function btn(id,label,fn,style=''){
    const b=node('button',id,label)
    b.type='button';b.className=style
    b.onclick=()=>{if(!saving)Promise.resolve(fn()).catch(hint)}
    return b
  }
  const duration=s=>s<60?s+t(' sec',' 秒'):Math.floor(s/60)+t(' min',' 分钟')+(s%60?' '+s%60+t(' sec',' 秒'):'')
  function refresh(){
    const summary=$('focus-summary')
    if(!summary)return
    const left=current?remainingMs(current):minutes*60000
    const done=current?.mode==='done',paused=current?.mode==='paused'
    const mode=current?.kind||kind
    const time=clockLabel(left)
    const label=!current?t('25 min','25 分钟'):done?t('Done','已完成'):
      (paused?'Ⅱ ':mode==='break'?t('Rest ','休息 '):'')+time
    if(summary.textContent!==label)summary.textContent=label
    $('focus-start').classList.toggle('timing',!!current&&!done)
    if(open()&&$('focus-digits')){
      const display=done?clockLabel(current.elapsed*1000):time
      if($('focus-digits').textContent!==display)$('focus-digits').textContent=display
      const track=$('focus-meter')
      track.value=done?1:current?1-left/current.total:0
    }
    if(current&&!done&&!paused&&!left&&!saving&&!loading&&!readOnly()&&!(open()&&$('focus-back'))&&Date.now()>retryAt){
      retryAt=Date.now()+5000
      void write(moveClock(current,'finish')).catch(hint)
    }
  }
  async function sync(force=false){
    if(loading||saving)return
    loading=true
    const before=current
    try{
      const next=await db.get()
      const changed=JSON.stringify(next)!==JSON.stringify(before)
      if(changed)current=next
      if(open()&&(changed||force))draw()
    }finally{loading=false;refresh()}
  }
  async function write(value){
    if(saving||readOnly())return
    saving=true
    const showing=open()
    try{
      const result=await db.change(current,value)
      current=result.value
      if(showing&&open())draw()
      if(!result.ok)notify(t('Timer updated in another window. Showing the latest state.','其他窗口更新了计时器，已同步。'))
      else if(current?.mode==='done'&&!open())notify(t('Time’s up. Open Focus to continue.','时间到，打开专注页可继续。'))
    }finally{saving=false;refresh()}
  }
  function prepare(mode,mins){
    const point=getPoint()||{}
    lengths.focus=25;lengths.break=5
    kind=mode;minutes=mins
    inputLabel=kind==='focus'?point.step||'':''
    sampleId=point.id||''
  }
  function begin(){
    const raw=Number($('focus-length').value)
    if(!Number.isInteger(raw)||raw<1||raw>120){
      notify(t('Enter a whole number from 1 to 120.','请输入 1 到 120 的整数。'),true)
      $('focus-length').focus()
      return
    }
    minutes=raw
    return write(makeClock(raw,kind,sampleId,kind==='focus'?inputLabel:''))
  }
  function startOver(mode,mins){
    prepare(mode,mins)
    return write(null)
  }
  function stop(){
    // The duration shown and the time we record refer to the same End click.
    const finished=moveClock(current,'finish')
    const elapsed=finished.elapsed
    const controls=node('div','focus-actions')
    const cancel=btn('focus-back',t('Keep timer','继续计时'),draw)
    const discard=btn('focus-cancel',t('Discard','放弃'),()=>startOver('focus',25),'danger')
    controls.append(cancel,discard)
    if(elapsed>0&&current.kind==='focus'){
      controls.append(btn('focus-log',t('Log time','记录用时'),()=>write(finished),'primary'))
    }
    const title=t('End timer?','结束计时？')
    panel=node('section','focus-box')
    panel.append(node('p','focus-hint',t('Elapsed · ','已用时 · ')+duration(elapsed)),controls)
    show(title,panel)
  }
  function buildSetup(){
    const choices=node('div','focus-presets')
    const custom=node('input','focus-length')
    custom.type='number';custom.min='1';custom.max='120';custom.step='1';custom.value=minutes
    custom.inputMode='numeric'
    const chooser=kind==='focus'?[10,25,50]:[5,10,15]
    function select(){
      for(const b of choices.children)b.setAttribute('aria-pressed',String(Number(b.value)===minutes))
      refresh()
    }
    for(const n of chooser){
      const chip=btn('focus-'+n,n+t(' min',' 分钟'),()=>{
        minutes=n;custom.value=n;select()
      })
      chip.value=n;choices.append(chip)
    }
    const row=node('div','focus-minutes')
    const label=node('label',null,t('Minutes','分钟'));label.htmlFor=custom.id
    row.append(label,custom,btn('focus-kind',kind==='focus'?t('Take a break','切换休息'):t('Focus','切换专注'),()=>{
      if(Number.isInteger(minutes)&&minutes>=1&&minutes<=120)lengths[kind]=minutes
      kind=kind==='focus'?'break':'focus'
      minutes=lengths[kind]
      draw()
      $('focus-kind').focus({preventScroll:true})
    }))
    custom.oninput=()=>{minutes=custom.validity.valid&&custom.value?Number(custom.value):0;select()}
    custom.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)Promise.resolve(begin()).catch(hint)}
    panel.append(choices,row)
    if(kind==='focus'){
      const task=node('input','focus-task')
      task.type='text';task.maxLength=240;task.value=inputLabel
      task.placeholder=t('What will you work on? (optional)','准备做什么？（可选）')
      task.setAttribute('aria-label',t('Focus task','专注任务'))
      task.oninput=()=>{inputLabel=task.value}
      panel.append(task)
    }
    const start=btn('focus-run',kind==='focus'?t('Start focus','开始专注'):t('Start break','开始休息'),begin,'primary')
    start.disabled=readOnly()
    panel.append(start)
    select()
  }
  function draw(){
    const rev=++version
    const isBreak=(current?.kind||kind)==='break'
    const done=current?.mode==='done',paused=current?.mode==='paused'
    panel=node('section','focus-box')
    const banner=node('div','focus-scene')
    banner.className=isBreak?'rest':''
    const state=done?t('Finished','已完成'):paused?t('Paused','已暂停'):isBreak?t('Rest','休息'):t('Focus','专注')
    const digits=node('div','focus-digits')
    digits.setAttribute('role','timer')
    const caption=node('b','focus-label',state);caption.className='pixel'
    const track=node('progress','focus-meter')
    track.max=1;track.setAttribute('aria-label',t('Time elapsed','时间进度'))
    banner.append(caption,digits,track)
    panel.append(banner)
    if(!current)buildSetup()
    else{
      if(current.title)panel.append(node('p','focus-current',current.title))
      const bar=node('div','focus-actions')
      if(done){
        if(!isBreak)panel.append(node('p','focus-hint',t('Added to your recap. Your checkpoint is unchanged.','用时已计入回顾，存档进度保持不变。')))
        bar.append(btn('focus-again',t('New focus','再专注一次'),()=>startOver('focus',25),'primary'),
          btn('focus-rest',t('Take a break','休息一下'),()=>startOver('break',5)))
      }else{
        bar.append(btn('focus-pause',paused?t('Resume','继续'):t('Pause','暂停'),
          ()=>write(moveClock(current,paused?'resume':'pause')),'primary'),
          btn('focus-end',t('End…','结束…'),stop))
      }
      for(const b of bar.children)b.disabled=readOnly()
      panel.append(bar)
      if(!done)panel.append(node('p','focus-hint',t('You can close this window. The timer is saved on this Mac.','可以关闭窗口，计时进度会保存在这台 Mac 上。')))
    }
    const stats=node('p','focus-today')
    panel.append(stats)
    show(isBreak?t('Camp break','营地休息'):t('Focus camp','专注营地'),panel)
    refresh()
    db.today().then(({n,seconds})=>{
      if(rev===version)stats.textContent=t('Today · ','今天 · ')+duration(seconds)+t(' in '+n+' focus session'+(n===1?'':'s'),' · 专注 '+n+' 次')
    }).catch(()=>{})
    const target=$('focus-pause')||$('focus-again')||$('focus-'+minutes)
    if(target)target.focus({preventScroll:true})
  }
  $('focus-start').onclick=async()=>{
    if(active||saving)return
    active=true
    try{
      if(!current||current.mode==='done')prepare('focus',25)
      await sync()
      if(!$('dialog').open)draw()
    }catch{hint()}finally{active=false}
  }
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync().catch(hint)})
  window.addEventListener('focus',()=>sync().catch(hint))
  setInterval(()=>{if(!document.hidden)refresh()},500)
  sync().catch(hint)
  return {sync}
}
