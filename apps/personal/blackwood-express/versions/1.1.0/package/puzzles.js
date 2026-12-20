;(() => {
  'use strict'
  // Replace just the readout during play. Focus and slider drags stay intact.
  let current = null
  const keys = 'CDEFGAB'
  const notes = [261.6256,293.6648,329.6276,349.2282,391.9954,440,493.8833]
  const motif = 'DFAE'
  const signals = ['–··','····','·–','–·–']
  const alphabet = 'DHAK'
  const soundLabel = () => muted ? T('♪ Off','♪ 静音','♪ オフ') : T('♪ On','♪ 有声','♪ オン')
  const letters = (s,fn) => [...s].map(fn).join('')
  const title = k => ({
    8:T('Last transmission','最后的电报','最後の電報'),
    10:T('Mail safe','邮务保险柜','郵便金庫'),
    13:T('The piano latch','钢琴暗扣','ピアノの留め金'),
    18:T('The developing tray','暗房显影盘','暗室の現像皿'),
    20:T('Wax cylinder player','蜡筒放音机','蝋管再生機')
  })[k]
  const instructions = k => ({
    8:T('Match the three groups on the tape to the letters below.','对照下方电码表，依次译出纸带上的三个字母。','テープの三つの信号を、下の符号表で文字に直そう。'),
    10:T('Enter the time of the blackout in four digits.','按铁路计时输入熄灯时刻，四位数字。','停電した時刻を24時間制の4桁で入力しよう。'),
    13:T('Play the four notes written beneath the forget-me-nots.','弹奏勿忘草下方用蓝墨水写下的四个音。','勿忘草の下に青いインクで記された四音を弾こう。'),
    18:T('Adjust the developing time until the shadows and highlights are clear.','调节显影时间，让暗部和高光都能看清。','明部も暗部もくっきりと見えるよう、現像時間を合わせよう。'),
    20:T('Set the speed from the brass plate, then lower the needle.','按黄铜铭牌上的说明调整转速，再放下唱针。','真鍮板の指示通りに速度を合わせてから、針を下ろそう。')
  })[k]
  const hint = k => ({
    8:T('The first and last letters match. One short pulse followed by a long one means A.','首尾是同一个字母。先短后长，代表 A。','最初と最後は同じ文字。短い音の次に長い音で A。'),
    10:T('The watch stopped at 23:17. Leave out the punctuation.','怀表停在 23:17。输入时省略中间的冒号。','懐中時計は23時17分で止まった。数字だけを入力しよう。'),
    13:T('The blue letters read D · F · A · E. Use the ivory keys.','蓝墨水写着 D · F · A · E。依次按下对应的白键。','青い文字は D・F・A・E。この順番に白鍵を弾こう。'),
    18:T('The best test print took 6 seconds. Novak’s card says to double it.','最清晰的试印照用了 6 秒。诺瓦克的曝光卡要求加倍。','最も鮮明な試し焼きは6秒。露光表ではその倍の時間。'),
    20:T('The disc turns at 78 rpm. Double that, then add four.','唱片每分钟转 78 圈。先乘二，再加四。','円盤は毎分78回転。その倍に4を足そう。')
  })[k]
  function slots(n) {
    return '<div class="pz-slots" aria-live="polite" aria-atomic="true">'+
      '<i></i>'.repeat(n)+'</div>'
  }
  const back = () => T('Erase','删除','一字消す')
  const clear = () => T('Clear','清空','クリア')
  function safe() {
    const pad=[1,2,3,4,5,6,7,8,9,back(),0,T('Open','开启','開く')]
    return '<div class="pz-vault"><div class="pz-wheel" aria-hidden="true"><i></i></div>'+slots(4)+'</div>'+
      '<div class="pz-pad">'+pad.map((x,i)=>b('key'+i,x,i===11?'primary':'soft')).join('')+'</div>'
  }
  function wire() {
    const tape=letters('ADA',c=>'<span>'+letters(signals[alphabet.indexOf(c)],mark=>'<i>'+mark+'</i>')+'</span>')
    return '<div class="pz-tape">'+tape+'</div>'+slots(3)+
      '<div class="pz-code">'+letters(alphabet,(c,i)=>b('sig'+i,'<strong>'+c+'</strong><span>'+signals[i]+'</span>'))+'</div>'+
      '<div class="pz-row">'+b('wirePlay','▷ '+T('Replay signal','重听电报','再生'))+b('pzClear',clear())+'</div>'
  }
  function piano() {
    const staff='<div class="pz-staff" aria-hidden="true"><svg viewBox="0 0 32 70"><path d="M12 44C5 37 15 27 23 32S30 51 16 51C3 51-3 37 8 26S31 5 18 3C8 6 15 26 19 41S23 65 13 65Q6 65 8 57" fill="none" stroke="currentColor" stroke-width="3.3"/><circle cx="10" cy="58" r="3.7" fill="currentColor"/></svg>'+
      '<i></i>'.repeat(4)+'</div>'
    const white=letters(keys,n=>b('note'+n,n,'pz-white'))
    const black=[0,1,3,4,5].map(i=>'<span style="left:'+((i+1)*100/7)+'%">'+
      b('sharp'+keys[i],'<span class="pz-sr">'+keys[i]+'♯</span>','pz-black')+'</span>').join('')
    return staff+slots(4)+'<div class="pz-piano">'+white+black+'</div>'+
      '<div class="pz-row">'+b('pzErase',back())+b('pzClear',clear())+'</div>'
  }
  function scale(cylinder) {
    const [id,min,max,val,prefix,label,unit]=cylinder?
      ['cylinderSpeed',72,192,120,'rpm',T('Speed','转速','回転数'),'RPM']:
      ['developTime',1,24,6,'dev',T('Developing time','显影时间','現像時間'),T('sec','秒','秒')]
    return '<div class="pz-scale"><div class="pz-value"><label for="'+id+'">'+label+'</label>'+
      '<output for="'+id+'">'+val+'</output><span>'+unit+'</span></div><div class="pz-slider">'+
      b(prefix+'Minus','−')+'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="1" value="'+val+'">'+
      b(prefix+'Plus','+')+'</div></div>'
  }
  function film() {
    return '<div class="pz-tray"><div class="pz-film">'+art(18)+'</div></div>'+scale(false)+
      b('develop',T('Fix the image','定影','定着する'),'primary pz-main')
  }
  function cylinder() {
    return '<div class="pz-player" aria-hidden="true"><div class="pz-bed"></div><div class="pz-mandrel"></div>'+
      '<div class="pz-roll"><i></i></div><div class="pz-arm"><i></i></div><div class="pz-gear"></div></div>'+
      slots(4)+scale(true)+b('playCylinder','▷ '+T('Lower needle','落针播放','針を下ろす'),'primary pz-main')
  }
  const tools = {8:wire,10:safe,13:piano,18:film,20:cylinder}
  const active = state => state && state===current && state.root.isConnected && !state.root.closest('dialog:not([open])')
  function later(state,ms,fn) {
    const id=setTimeout(()=>{
      state.ids.delete(id)
      if(active(state))fn()
    },ms)
    state.ids.add(id)
  }
  function cancel(state) {
    if(!state)return
    state.ids.forEach(clearTimeout)
    state.ids.clear()
    state.root.querySelectorAll('.pz-lit').forEach(n=>n.classList.remove('pz-lit'))
  }
  function status(s,message='',error=false) {
    s.get('.pz-status').textContent=message || instructions(s.k)
    s.root.classList.toggle('pz-error',error)
    if(error){
      const pane=s.get('.pz-pane')
      pane.classList.remove('pz-shake')
      void pane.offsetWidth
      pane.classList.add('pz-shake')
    }
  }
  function fill(s) {
    s.root.querySelectorAll('.pz-slots i').forEach((slot,i)=>{
      const c=s.value[i]||''
      slot.textContent=c&&s.k===13&&c===c.toLowerCase()?c.toUpperCase()+'♯':c
      slot.classList.toggle('pz-set',!!c)
    })
    if(s.k===10)s.get('.pz-wheel').style.transform='rotate('+s.angle+'deg)'
    if(s.k===13)s.root.querySelectorAll('.pz-staff i').forEach((note,i)=>{
      const c=s.value[i]
      note.textContent=c && c===c.toLowerCase()?'♯':''
      note.classList.toggle('pz-written',!!c)
      note.classList.toggle('pz-ledger',!!c&&c.toUpperCase()==='C')
      if(c)note.style.bottom=(1+keys.indexOf(c.toUpperCase())*4)+'px'
    })
  }
  function win(s) {
    if(!active(s))return
    cancel(s)
    current=null
    solvedPuzzle(s.k)
  }
  function update(s,adjusted=false) {
    const n=s.range.valueAsNumber
    const output=s.get('output')
    output.textContent=n
    s.range.setAttribute('aria-valuetext',n+' '+output.nextElementSibling.textContent)
    if(s.k===18){
      const f=Math.abs(n-12)/12
      const el=s.get('.pz-film')
      el.style.setProperty('--grain',String(.05+f*.42))
      el.style.setProperty('--blur',(f**1.4*6)+'px')
      el.style.setProperty('--light',String(n<12?1+1.8*f:1-.85*f))
      el.style.setProperty('--contrast',String(n<12?1-.8*f:1+.97*f))
    }else{
      s.root.style.setProperty('--turn',60/n+'s')
      if(adjusted) {
        s.value=''
        fill(s)
      }
    }
    if(adjusted)status(s)
  }
  window.openPuzzle = function(k) {
    if(!Object.hasOwn(tools,k))return
    cancel(current)
    const html='<section class="pz pz-'+k+'">'+
      '<div class="pz-pane"><div class="pz-plate" aria-hidden="true">B.W. &nbsp; ◆ &nbsp; Nº '+({8:'03',10:'07',13:'04',18:'18',20:'02'})[k]+'</div>'+
      tools[k]()+'</div><div class="pz-status" role="status">'+instructions(k)+'</div>'+
      '<div class="pz-help" hidden>'+hint(k)+'</div><div class="pz-foot">'+
      b('pzHint',T('Hint','提示','ヒント'))+b('sound',soundLabel())+'</div></section>'
    panel(title(k),html,'device')
    const root=document.querySelector('#box .pz')
    const s=current={k,root,get:sel=>root.querySelector(sel),ids:new Set(),value:'',angle:0,busy:false}
    s.get('[data-a=pzHint]').setAttribute('aria-expanded','false')
    if(k===18 || k===20){
      s.range=s.get('input')
      s.range.addEventListener('input',()=>update(s,true))
      s.range.addEventListener('change',()=>update(s,true))
      update(s)
    }
  }
  function replay(s) {
    cancel(s)
    let time=0
    for(const group of s.root.querySelectorAll('.pz-tape span')){
      for(const mark of group.children){
        const length=mark.textContent==='·'?110:330
        later(s,time,()=>{
          mark.classList.add('pz-lit')
          if(!muted)ping(720,length/1000)
        })
        time+=length
        later(s,time,()=>mark.classList.remove('pz-lit'))
        time+=110
      }
      time+=220
    }
  }
  function safeKey(s,i) {
    if(i===11){
      if(s.value==='2317')return win(s)
      const short=s.value.length<4
      if(!short)s.value=''
      if(!muted)ping(155,.21)
      status(s,short?T('The lock needs four digits.','还需要补足四位数字。','4桁を入力してください。'):
        T('The bolt held. Check the stopped watch.','锁舌没动。再看看停摆的怀表。','開かない。止まった懐中時計を確認しよう。'),true)
    }else{
      status(s)
      if(i===9){
        s.value=s.value.slice(0,-1)
        s.angle-=34
      }else if(s.value.length<4){
        const n=(i+1)%11
        s.value+=n
        s.angle+=36+n*9
      }
      if(!muted)ping(260+i*16,.105)
    }
    fill(s)
  }
  function enter(s,a) {
    const wire=s.k===8
    status(s)
    if(wire) {
      cancel(s)
      const index=+a[3]
      s.value+=alphabet[index]
      if(!muted)ping(628,.095)
    }else{
      const n=a.slice(-1)
      const sharp=a.startsWith('sharp')
      const key=s.get('[data-a='+a+']')
      key.classList.add('pz-lit')
      later(s,193,()=>key.classList.remove('pz-lit'))
      if(!muted)tone(notes[keys.indexOf(n)]*(sharp?2**(1/12):1))
      s.value+=sharp?n.toLowerCase():n
    }
    const goal=wire?'ADA':motif
    if(s.value===goal)return win(s)
    if(s.value.length===goal.length){
      s.value=''
      status(s,wire?T('No match. Compare one group at a time.','译文不对。试着逐组对照长短码。','一致しない。一組ずつ長短を照らし合わせよう。'):
        T('The latch stayed shut. Check the order of the notes.','暗扣未开。再核对一下琴音的顺序。','留め金が動かない。音の順番を確かめよう。'),true)
    }
    fill(s)
  }
  function fix(s) {
    update(s)
    const n=s.range.valueAsNumber
    if(n===12)return win(s)
    if(!muted)ping(196,.18)
    status(s,n<12?T('The print is pale. Give it more time.','影像太浅，再多显影几秒。','像が薄い。現像時間を延ばそう。'):
      T('The shadows ran together. Shorten the time.','阴影糊成一片。缩短显影时间。','影がつぶれている。時間を短くしよう。'),true)
  }
  function play(s) {
    update(s)
    const speed=s.range.valueAsNumber
    const ratio=speed/160,interval=345/ratio
    s.busy=true
    s.value=''
    fill(s)
    s.root.classList.add('pz-playing')
    const controls=s.root.querySelectorAll('.pz-pane button,input')
    controls.forEach(el=>el.disabled=true)
    status(s,T('Reading the grooves…','唱针沿着刻纹移动……','針が溝をたどっている…'))
    for(let i=0;i<4;i++){
      later(s,90+i*interval,()=>{
        if(!muted)tone(notes[keys.indexOf(motif[i])]*ratio)
        s.value+=speed===160?motif[i]:speed<160?'↓':'↑'
        fill(s)
      })
    }
    later(s,180+4*interval,()=>{
      if(speed===160)return win(s)
      s.busy=false
      controls.forEach(el=>el.disabled=false)
      s.root.classList.remove('pz-playing')
      status(s,speed<160?T('The notes drag. Increase the speed.','音调低沉，试着加快转速。','音が低すぎる。回転数を上げよう。'):
        T('The notes sound too high. Slow the roll.','音调尖细，试着降低转速。','音が高すぎる。回転数を下げよう。'),true)
    })
  }
  window.puzzleAction = function(a) {
    const s=current
    if(!active(s))return false
    if(a==='sound'){
      later(s,30,()=>{s.get('[data-a=sound]').textContent=soundLabel()})
      return false
    }
    if(a==='pzHint'){
      const hint=s.get('.pz-help')
      hint.hidden=!hint.hidden
      if(!hint.hidden&&!s.usedHint){s.usedHint=true;S.hints++;save()}
      s.get('[data-a=pzHint]').setAttribute('aria-expanded',String(!hint.hidden))
    }else if(a==='pzClear'||a==='pzErase'){
      if(![8,13].includes(s.k))return false
      cancel(s)
      s.value=a==='pzClear'?'':s.value.slice(0,-1)
      fill(s)
      status(s)
    }else if(s.k===10&&/^key(?:[0-9]|10|11)$/.test(a)){
      safeKey(s,+a.slice(3))
    }else if(s.k===8&&a==='wirePlay'){
      replay(s)
    }else if((s.k===8&&/^sig[0-3]$/.test(a))||(s.k===13&&/^(?:note[A-G]|sharp[CDFGA])$/.test(a))){
      enter(s,a)
    }else if((s.k===18&&/^dev(Plus|Minus)$/.test(a))||(s.k===20&&/^rpm(Plus|Minus)$/.test(a))){
      if(!s.busy){
        if(a.endsWith('Plus'))s.range.stepUp()
        else s.range.stepDown()
        update(s,true)
        if(!muted)ping(215+s.range.valueAsNumber,.047)
      }
    }else if(s.k===18&&a==='develop'){
      fix(s)
    }else if(s.k===20&&a==='playCylinder'){
      if(!s.busy)play(s)
    }else return false
    return true
  }
})()
