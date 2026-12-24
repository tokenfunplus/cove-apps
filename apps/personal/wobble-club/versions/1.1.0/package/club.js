/* Wobble Club · local game director */
(() => {
  'use strict'
  const $=selector=>document.querySelector(selector)
  const arena=$('#arena'),desk=$('#desk'),press=$('#press'),hud=$('#hud'),sheet=$('#sheet')
  const field=$('#field'),ctx=field.getContext('2d',{alpha:false})
  const bg=new Image()
  bg.crossOrigin='anonymous'
  bg.src='gym.webp'
  const events=Cup.events
  let competition=null,heat=null,raceSeed,raceFrames=[]
  const settings={
    zh:navigator.language.startsWith('zh'),event:'cake',solo:true,difficulty:1,
    keys:['F','J'],sound:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    best:{},team:null,cup:null
  }
  const cfg=settings
  const t=(en,zh)=>cfg.zh?zh:en
  const eventName=()=>Post.title(cfg.event,cfg.zh)
  const course=(difficulty=cfg.difficulty)=>t(['Practice','Classic','Wild'],['慢速练习','标准赛道','疯狂赛道'])[difficulty]
  const save=()=>Records.save(cfg)
  const setLanguage=()=>{
    document.documentElement.lang=t('en','zh-CN')
    document.title=t('Wobble Club','怪东西运动会')
  }
  const clone=structuredClone
  let view='loading',game,snap,runTeam,cleanup,remap=-1,lastIssue,showNames=false,chosen=[]
  let sound,noticeTimer,matchTimer,handed=0,selected=0
  let clock=0,countIn=0,then=performance.now(),lastDraw=0,bestRun=false,acc=0
  const panel=()=>Records.host?.ui.getContext().surface==='panel'
  function say(text) {
    const el=$('#notice')
    clearTimeout(noticeTimer)
    el.textContent=text
    noticeTimer=setTimeout(()=>el.textContent='',2900)
  }
  function wake() {
    if(!cfg.sound||!window.AudioContext)return
    try {
      sound ||= new AudioContext()
      if(sound.state==='suspended')sound.resume().catch(()=>{})
    } catch { /* Silent play works without audio output. */ }
  }
  function beep(hz=550,len=.08,end=hz,volume=.055,delay=0) {
    if(!cfg.sound||!sound)return
    const at=sound.currentTime+delay,osc=sound.createOscillator(),g=sound.createGain()
    osc.type='triangle'
    osc.frequency.setValueAtTime(hz,at)
    osc.frequency.exponentialRampToValueAtTime(end,at+len)
    g.gain.setValueAtTime(.0001,at)
    g.gain.exponentialRampToValueAtTime(volume,at+.006)
    g.gain.exponentialRampToValueAtTime(.0001,at+len)
    osc.connect(g).connect(sound.destination)
    osc.start(at);osc.stop(at+len+.01)
  }
  const icons={
    prev:'<path d="M22 5 10 16l12 11"/>',
    next:'<path d="m10 5 12 11-12 11"/>',
    arrow:'<path d="M3 16h25M17 5l11 11-11 11"/>',
    close:'<path d="m6 6 20 20M6 26 26 6"/>',
    pause:'<path d="M10 5v22M22 5v22" stroke-width="7"/>',
    cup:'<path d="M8 7H2q-1 11 10 11M24 7h6q1 11-10 11M16 20v6M9 29h14" stroke-width="3"/><path d="M7 3h18q0 18-9 18T7 3" fill="#ffce27" stroke-width="2.5"/><path d="m16 5 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z" stroke="none" fill="currentColor"/>',
    reel:'<path d="M2 5h28v22H2zM2 11h28M6 5l4 6M15 5l4 6M24 5l4 6" stroke-width="2.8"/><path fill="currentColor" d="M13 16v7l6-3.5z" stroke-width="1.5"/>',
    medal:'<path d="M11 16 4 3h8l4 8 4-8h8l-7 13" stroke-width="2.3" fill="#ed4436"/><circle cx="16" cy="21" r="9.5" fill="#ffcc28" stroke-width="2.6"/><path d="m16 14 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" stroke="none" fill="currentColor"/>',
    team:'<path d="M10 4q6 9 12 0l8 6-4 7-3-1v13H9V16l-3 1-4-7Z" fill="#ffce27" stroke-width="2.6"/><path d="M14 16l3-2v8" stroke-width="2.6"/>',
    paper:'<path d="M3 6h22v19q0 3 3 3H6q-3 0-3-3ZM25 10h5v15q0 3-2 3M7 11h13M7 16h5v7H7zM17 16h4M17 22h4" stroke-width="2.6"/>',
    draw:'<path d="M4 28 6 18 21 3q2-2 6 2t2 6L14 26ZM18 7l7 7M6 18l8 8" fill="#ffce27" stroke-width="3"/><path d="m4 28 4-1-3-3" fill="currentColor"/>',
    settings:'<path d="M3 7h26M3 16h26M3 25h26" stroke-width="3"/><g fill="#ffce27" stroke-width="3"><circle cx="11" cy="7" r="4"/><circle cx="23" cy="16" r="4"/><circle cx="14" cy="25" r="4"/></g>',
    home:'<path d="M2 15 16 3l14 12M6 13v15h7v-8h6v8h7V13" stroke-width="3"/>',
    flag:'<path d="M3 30 9 3q5-2 11 0t10 0l-4 17q-4 1-10-1t-10 0" stroke-width="2.4"/><path fill="currentColor" stroke="none" d="m8 3 6-1-1 6-6 1ZM13 8l5 1-1 6-5-1ZM19 3l6 1-1 6-6-1ZM24 10l5-1-2 6-5 1ZM7 14h5l-1 5H6ZM17 14l5 1v5l-6-1Z"/>',
    save:'<path d="M16 3v17M9 13l7 7 7-7M4 22v6h24v-6"/>',
    again:'<path d="M4 15a12 12 0 1 1 2 9M4 5v11h10"/>',
    runner:'<circle cx="21" cy="5" r="4" fill="currentColor" stroke="none"/><path d="M7 14l4-5 7 2 4 5 6-2M18 11l-5 8 7 3 2 7M13 19l-4 6H3"/>',
    sound:'<path d="M3 12h5l8-7v22l-8-7H3ZM22 10q6 6 0 12M26 5q10 11 0 22" stroke-width="3"/>',
    mute:'<path d="M3 12h5l8-7v22l-8-7H3ZM22 12l8 8M22 20l8-8" stroke-width="3"/>'
  }
  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="4">'+icons[name]+'</svg>'
  }
  function btn(id,label,inner,cls='') {
    return '<button type="button" data-act="'+id+'" class="'+cls+'" title="'+label+'" aria-label="'+label+'">'+(inner||label)+'</button>'
  }
  const circle=(id,label,type=id)=>btn(id,label,icon(type),'circle')
  function exitView() {
    clearTimeout(matchTimer)
    cleanup?.()
    cleanup=null
    held.clear()
    game?.cancel()
    replay=null
    remap=-1
    if(sheet.open)sheet.close()
    press.replaceChildren()
    hud.replaceChildren()
    desk.replaceChildren()
    arena.hidden=desk.hidden=press.hidden=true
  }
  function home() {
    exitView()
    view='home'
    arena.hidden=false
    arena.className='lobby'
    const play=t('Play now','开始比赛'),draw=t('Draw','画个选手')
    const pending=cfg.cup?.rounds.length
    const cupLabel=pending&&pending<3?t('Cup ','续赛 ')+(1+pending)+'/3':t('Cup','三项赛')
    hud.innerHTML='<div class="corners"><aside>'+circle('archive',t('My papers','往期小报'),'paper')+
      circle('team',t('My team','我的选手'))+circle('sound',t('Sound','声音'),cfg.sound?'sound':'mute')+'</aside><aside>'+
      circle('records',t('Medal book','奖章册'),'medal')+btn('help',t('How to play','玩法'),'?','circle')+circle('settings',t('Settings','设置'))+'</aside></div>'+
      '<div class="banner"><h1><span>WOBBLE</span> <em>CLUB</em></h1>'+
      '<div class="picker">'+circle('prev',t('Previous event','上一项'))+
      btn('events',t('All events','全部项目'),eventName()+'<i aria-hidden="true"></i>','eventTitle')+circle('next',t('Next event','下一项'))+'</div></div>'+
      '<div class="menu">'+btn('draw',draw,icon('draw')+draw,'skew')+
      btn('play',play,play+icon('arrow'),'primary skew')+
      btn('cup',t('Wobble Cup','怪东西三项赛'),icon('cup')+cupLabel,'skew cupTab')+
      btn('mode',t('Switch player mode','切换人数'),icon('runner')+(cfg.solo?t('Solo','单人'):t('Duo','双人'))+'<b>↻</b>','skew')+
      '</div>'
    if(panel())panelTools()
    preview()
  }
  function chooseEvent() {
    showSheet('events',t('Pick an event','选择比赛项目'),'<div class="program"></div>')
    for(const event of events) {
      const card=document.createElement('button')
      const sample=Object.assign(document.createElement('canvas'),{width:400,height:225})
      const c=sample.getContext('2d')
      c.scale(.25,.25)
      Scene.draw(c,Scene.demo(cfg.team,.48,event),cfg.team,{bg,labels:false,reduced:true,zh:cfg.zh})
      card.setAttribute('aria-pressed',event===cfg.event)
      card.dataset.act='pick-'+event
      card.append(sample,Post.title(event,cfg.zh))
      card.onclick=()=>{cfg.event=event;save();home()}
      $('#sheet .program').append(card)
    }
  }
  function cupBoard(cup=cfg.cup,celebrate=false) {
    exitView()
    view='cup'
    const n=cup.rounds.length,final=n===3
    const order=n?Cup.standings(cup):cup.roster.map((_,i)=>({i,rank:0,total:0}))
    const mode=cup.solo?t('Solo','单人'):t('Duo','双人')
    const title=final?t('Awards','颁奖典礼'):n?t('Standings','积分榜'):t('Wobble Cup','怪东西运动会')
    const scoreLabel=t('pts','分')
    const schedule=cup.schedule.map((id,i)=>
      '<li class="'+(i===n?'live':i<n?'over':'')+'"><b>'+(i<n?'✓':i+1)+'</b>'+Post.title(id,cfg.zh)+'</li>').join('')
    const intro=t('Four runners, three events. Score 5, 3, 2 or 1 point. Pairs share 4 or 2 in round two.','四人比三场。个人赛依次得 5、3、2、1 分。第二场两人一组，同队各得 4 或 2 分。')
    press.hidden=false
    press.scrollTop=0
    press.innerHTML='<section class="cupStage'+(final?' finals':'')+'">'+
      (final?'<div class="souvenir"><label><input type="checkbox" id="cupNames">'+t('Include names','合影署名')+'</label></div>':'')+
      '<div class="scoreCard stock">'+circle('home',t('Back to club','返回首页'))+
      '<h2>'+icon('cup')+title+'</h2><div class="details">'+mode+' · '+course(cup.difficulty)+' · '+t('4 athletes','4 名选手')+'</div>'+
      '<ol class="route">'+schedule+'</ol>'+
      '<div class="entrants'+(n?' sorted':'')+'"></div>'+
      '<p>'+(final?t('Ties go to the runner with more wins.','同分时，赢得场次更多的选手优先。'):n?Playbook.rules[cup.schedule[n]][+cfg.zh]:intro)+'</p>'+
      '<div class="cupActions">'+
      (final?btn('poster',t('Save podium','保存合影'),icon('save')+t('Podium PNG','保存合影'),'primary'):
        btn('begin',t('Start round ','开始第 ')+(n+1)+t('',' 场'),t('Play ','开始 · ')+Post.title(cup.schedule[n],cfg.zh)+icon('arrow'),'primary'))+
      (n?btn('roundPaper',t('Last paper','本场战报'),icon('paper')+t('Last paper','本场战报')):btn('cupDraw',t('Draw','画个选手'),icon('draw')+t('Draw','画个选手')))+
      (final?btn('newCup',t('New cup','再办一届'),icon('again')+t('New cup','再办一届')):
        n?btn('resetCup',t('Start over','重新抽签')):btn('shuffle',t('Redraw events','重抽项目'),icon('again')+t('Shuffle','重抽项目')))+
      '</div></div></section>'
    for(const row of order){
      const a=cup.roster[row.i],item=document.createElement('div')
      item.className='entrant slot'+row.i
      const gain=n?cup.rounds[n-1].rows[row.i].points:0
      item.innerHTML=(n?'<em>'+row.rank+'</em>':'')+'<b>P'+(row.i+1)+'</b><div><strong></strong><small></small></div>'+
        (n?'<span class="gain">+'+gain+'</span><span class="tally">'+row.total+' '+scoreLabel+'</span>':'')
      item.querySelector('b').after(portrait(a,228))
      item.querySelector('strong').textContent=a.name||'P'+(row.i+1)
      const label=row.i===0||row.i===1&&!cup.solo?t('Player','玩家'):'CPU'
      const desc=final?Cup.award(cup,row,cfg.zh):n?roundScore(cup,row.i):Playbook.trait(a,cfg.zh).title
      item.querySelector('small').textContent=label+' · '+desc
      $('.entrants').append(item)
    }
    if(final) {
      let photo
      const names=$('#cupNames')
      names.onchange=()=>{
        photo?.remove()
        photo=Podium.poster(cup,bg,cfg.zh,names.checked)
        photo.setAttribute('role','img')
        photo.setAttribute('aria-label',t('Award ceremony','领奖台合影'))
        $('.souvenir').prepend(photo)
      }
      names.onchange()
      $('[data-act="poster"]').onclick=()=>exportImage(photo,'Wobble-Cup-'+cup.id+'.png')
      if(celebrate) {
        ;[523,659,784,1046,784,1046].forEach((note,i)=>beep(note,.35,note,.075,i*.15))
        if(!cfg.reduced) {
          const party=document.createElement('div')
          party.className='party'
          party.setAttribute('aria-hidden','true')
          for(let j=0;j<60;j++){
            const piece=document.createElement('i')
            piece.style.left=(j*43%100)+'%'
            piece.style.animationDelay=(j%17)*.065+'s'
            party.append(piece)
          }
          press.append(party)
          setTimeout(()=>party.remove(),3400)
        }
      }
    } else {
      if(!n)$('[data-act="cupDraw"]').onclick=()=>register(0,false,cup)
      $('[data-act="begin"]').onclick=()=>{
        cfg.cup=cup
        Object.assign(cfg,{event:cup.schedule[n],solo:cup.solo,difficulty:cup.difficulty})
        save()
        start(cup.roster.slice(0,2),cup.seeds[n],cup)
      }
    }
  }
  function roundScore(cup,i) {
    const round=cup.rounds.at(-1).rows[i],event=cup.schedule[cup.rounds.length-1]
    if(event==='jump'&&round.score)return round.height+' cm'
    const cargo=event==='cake'?t(['Whole','Squashed','Cherry','Tray'],['完整','压扁','樱桃','空盘'])[round.order]+' · ':''
    return cargo+Post.seconds(round.score,cfg.zh)
  }
  function newCup() {
    cupBoard(Cup.create(cfg,Cup.roll()))
  }
  async function roundPaper(){
    const id=cfg.cup?.rounds.at(-1)?.issue
    const issue=id&&(lastIssue?.id===id?lastIssue:(await Records.recent().catch(()=>[])).find(item=>item.id===id))
    if(view!=='cup')return
    if(issue)openIssue(issue)
    else say(t('This paper has left the archive.','本场战报已不在最近 12 期中。'))
  }
  function resetCup(){
    showSheet('resetCup',t('Start a new cup?','重开一届？'),
      '<p>'+t('This replaces the current standings. Your papers stay in the archive.','本届积分会清空，已经印出的小报仍会保留。')+'</p>'+
      '<div class="actions">'+btn('close',t('Keep playing','继续本届'),null,'primary')+btn('newCup',t('New cup','重新抽签'))+'</div>')
  }
  function panelTools() {
    arena.classList.add('panel')
    hud.insertAdjacentHTML('beforeend','<div class="warmup stock">'+
      btn('swap',t('Change athlete','换一个选手'),'P'+(selected+1)+' ↻')+
      '<canvas id="sample" width="220" height="240"></canvas><label>'+t('Leg length','腿长')+
      '<input id="leg" type="range" min="0" max="100" value="'+Math.round(cfg.team[selected].leg*100)+'"></label>'+
      (Records.supports('ui.requestExpand') ? btn('expand',t('Expand','展开')) : '')+'</div>')
    $('#leg').oninput=e=>{cfg.team[selected].leg=e.target.value/100;preview()}
    $('#leg').onchange=()=>{Records.keep(cfg.team);save()}
  }
  function preview() {
    const time=cfg.reduced?0:clock
    Scene.draw(ctx,Scene.demo(cfg.team,time,cfg.event),cfg.team,{bg,labels:false,reduced:cfg.reduced,zh:cfg.zh})
    const sample=$('#sample')
    if(sample) {
      const c=sample.getContext('2d')
      c.clearRect(0,0,220,240)
      Artists.paint(c,cfg.team[selected],{x:105,y:222,s:.46,phase:1+time*9,run:1})
    }
  }
  function register(index=panel()?selected:0,fresh=false,cup=null) {
    exitView()
    view='drawing'
    desk.hidden=false
    cleanup=Artists.mount(desk,{team:clone(cfg.team),index,fresh,zh:cfg.zh,reduced:cfg.reduced,
      onSave(team){
        cfg.team=team.map(Artists.safe)
        Records.keep(cfg.team)
        if(cup)cup.roster.splice(0,2,...clone(cfg.team))
        save()
        if(cup)cupBoard(cup)
        else home()
      },onCancel:()=>cup?cupBoard(cup):home()})
  }
  function portrait(a,w) {
    const page=Object.assign(document.createElement('canvas'),{width:w,height:w})
    const z=w/Math.max(490,Artists.height(a)+90)
    Artists.paint(page.getContext('2d'),a,{s:z,x:w*.49,y:w*.5+Artists.height(a)*z/2,phase:1.15,run:.89})
    return page
  }
  function teamSheet() {
    const list=Records.runners().map(row=>({id:row.id,athlete:Artists.safe(row.athlete)})).filter(r=>r.athlete)
    const named=t('My team','我的选手')
    const saved=list.concat(Artists.defaults(cfg.zh).map(athlete=>({athlete})))
    const active=cfg.team[selected]
    const match=row=>JSON.stringify(row.athlete)===JSON.stringify(active)
    const current=list.find(match)
    showSheet('team',named,
      '<div class="lineup"><div></div>'+btn('switch',t('Swap sides','交换站位'),'⇄')+'<div></div></div>'+
      '<div class="kits">'+btn('edit',t('Edit','编辑'),icon('draw')+t('Edit','编辑'))+
      btn('sticker',t('Save sticker','存贴纸'),icon('save')+t('Sticker','存贴纸'))+
      btn('fresh',t('New','新建'),'+ '+t('New','新建'),'primary')+'</div>'+
      '<div class="trait"></div><p class="assign">'+t('Choose a runner for ','选择选手替换 ')+'P'+(selected+1)+'</p>'+
      '<div class="shelf"></div><small>'+t('Your last 12 drawings stay on this device.','本机保留最近 12 幅画作。')+'</small>'+
      (current?btn('remove',t('Remove drawing','移除这幅画')):''))
    const trait=Playbook.trait(active,cfg.zh)
    $('#sheet .trait').textContent=trait.title+' · '+trait.hint
    function card(a,slot) {
      const b=document.createElement('button')
      const name=document.createElement('span')
      name.textContent=a.name||t('Runner','选手')
      b.append(portrait(a,224),name)
      if(slot!==undefined) {
        const p=document.createElement('b')
        p.textContent='P'+(slot+1)
        b.prepend(p)
      }
      b.title=name.textContent
      return b
    }
    cfg.team.forEach((a,i)=>{
      const b=card(a,i)
      b.setAttribute('aria-pressed',i===selected)
      b.onclick=()=>{selected=i;teamSheet()}
      sheet.querySelectorAll('.lineup div')[i].append(b)
    })
    for(const row of saved) {
      const b=card(row.athlete)
      b.setAttribute('aria-pressed',match(row))
      b.onclick=()=>{
        cfg.team[selected]=row.athlete
        save()
        preview()
        teamSheet()
      }
      $('#sheet .shelf').append(b)
    }
    if(current)$('#sheet [data-act="remove"]').onclick=()=>{
      showSheet('remove',t('Remove drawing?','移除这幅画？'),
        '<p>'+t('This also resets any matching team slots. Printed issues keep their pictures.','正在使用它的位置会换回初始选手，往期小报仍会保留原画。')+'</p>'+
        '<div class="actions">'+btn('team',t('Keep it','保留'))+btn('confirm',t('Remove','确认移除'),'','primary')+'</div>')
      $('#sheet [data-act="confirm"]').onclick=()=>{
        Records.forget(current.id)
        cfg.team=cfg.team.map((athlete,i)=>match({athlete})?Artists.defaults(cfg.zh)[i]:athlete)
        save()
        preview()
        teamSheet()
      }
    }
  }
  function showSheet(name,title,body) {
    sheet.dataset.page=name
    sheet.innerHTML=circle('close',t('Back','返回'))+'<h2>'+title+'</h2>'+body
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=0
  }
  function close() {
    replay=null
    remap=-1
    sheet.close()
    if(view==='paused')resume()
  }
  function instructions() {
    const [a,b]=cfg.keys
    const key=cfg.solo?a:a+' + '+b
    const hint=cfg.solo?t('You control P1. P2 is automatic.','你控制 P1，P2 自动行动。'):
      t('Play both keys or split them with a friend.','一个人按两键，或跟朋友一人一键。')
    const rule=Playbook.rules[cfg.event][+cfg.zh]
    showSheet('help',eventName(),'<p class="keyhint">'+key+'</p><p>'+hint+'</p><p>'+
      t('Press to crouch, release to step. You can also tap the on-screen keys.','按下蹲低，松开迈步。也可以直接点屏幕上的按键。')+'</p><p>'+
      (cfg.solo&&cfg.event==='cake'?t('P2 follows your steps. Tap quickly going up the mat. Hold when your end is high.', 'P2 会跟着你走。上垫子时轻点，自己这头高时按住调平。'):rule)+
      '</p><p class="trait">'+Playbook.trait((view==='paused'?runTeam:cfg.team)[0],cfg.zh).hint+'</p>'+btn(view==='paused'?'resume':'play',view==='paused'?t('Resume','继续'):t('Play now','开始比赛'),null,'primary'))
  }
  function settingsSheet() {
    const row=(txt,inner)=>'<div class="row"><span>'+txt+'</span>'+inner+'</div>'
    const toggle=v=>v?t('On','开'):t('Off','关')
    showSheet('settings',t('Settings','设置'),
      row(t('Language','语言'),btn('lang',t('简体中文','English')))+
      row(t('Course','赛道'),btn('course',course()+' ↻'))+
      row(t('Sound','声音'),btn('audio',toggle(cfg.sound)))+
      row(t('Reduce motion','减少动态效果'),btn('motion',toggle(cfg.reduced)))+
      row(t('Step keys','迈步按键'),'<aside>'+cfg.keys.map((key,i)=>btn('key'+i,'P'+(i+1),remap===i?'…':key)).join('')+'</aside>')+
      '<small>'+t('Select a key, then press A–Z. Esc pauses a race.','选中按键，再按 A–Z 设置。Esc 暂停比赛。')+'</small>')
  }
  // Keep a rolling buffer plus the strongest incident and a few checkpoints.
  // Space use stays bounded even when the runners stand still indefinitely.
  let shots=[],ring=[],impact,crossing,messageUntil=0,replay=null
  const held=new Map()
  function stepKey(i) {
    const auto=i===1&&cfg.solo
    return '<button type="button" class="pad p'+i+'" data-pad="'+i+'" '+(auto?'disabled':'')+'><kbd>'+
       (auto?'P2':cfg.keys[i])+'</kbd><span>'+(auto?t('AUTO','自动'):t('STEP','迈步'))+'</span></button>'
  }
  function guide() {
    if(cfg.event==='cake')return cfg.solo?t('Tap '+cfg.keys[0]+' to walk together','点按 '+cfg.keys[0]+' 一起走'):t('Release '+cfg.keys.join(' + ')+' together',cfg.keys.join(' + ')+' 同时松开')
    return Playbook.controls[cfg.event][+cfg.zh]
  }
  function start(team=cfg.team,seed=Cup.roll(),cup=null) {
    exitView()
    wake()
    view='ready'
    runTeam=clone(team)
    raceSeed=seed
    competition=cup
    heat=cup?Cup.heat(cup):null
    game=Meet.create({...cfg,team:runTeam,seed})
    raceFrames=[]
    snap=game.snapshot()
    acc=0
    shots=[]
    ring=[]
    impact=crossing=null
    messageUntil=0
    arena.hidden=false
    arena.dataset.discipline=cfg.event
    arena.className='meet'+(cup?' cupRace':'')+(snap.lanes?' lanes':'')+(cfg.solo?' solo':'')
    hud.innerHTML='<div class="ticket">'+icon('flag')+'<div><small>'+(cup?t('Cup ','三项赛 ')+(cup.rounds.length+1)+'/3':course())+'</small><strong>'+eventName()+'</strong></div></div>'+
      '<div class="meter">'+icon('flag')+'<div class="lane"><span id="marker0">'+icon('runner')+'</span><span id="marker1">'+icon('runner')+
      '</span></div>'+icon('flag')+'</div>'+circle('pause',t('Pause','暂停'))+
      '<div class="pads">'+stepKey(0)+stepKey(1)+'</div><time></time><span id="callout" role="status">'+guide()+'</span>'
    if(cup)hud.insertAdjacentHTML('beforeend','<canvas id="track" width="820" height="112"></canvas>')
    for(const el of hud.querySelectorAll('.pad')) {
      el.onpointerdown=e=>{
        if(e.button!==0||el.disabled)return
        e.preventDefault()
        el.setPointerCapture(e.pointerId)
        down(+el.dataset.pad,'p'+e.pointerId)
      }
      el.onpointerup=e=>up('p'+e.pointerId)
      el.onlostpointercapture=el.onpointercancel=e=>drop('p'+e.pointerId)
      el.oncontextmenu=e=>e.preventDefault()
    }
    drawMeet()
  }
  function down(i,source) {
    if(view!=='ready'&&view!=='running'||sheet.open||i===1&&cfg.solo||held.has(source)||snap.players[i].finish)return
    if(view==='ready') {
      view='running'
      then=performance.now()
      wake()
    }
    held.set(source,i)
    game.press(i)
    $('.p'+i).classList.add('down')
  }
  function up(source) {
    const i=held.get(source)
    if(i==null)return
    held.delete(source)
    if(!Array.from(held.values()).includes(i)) {
      game.release(i)
      $('.p'+i)?.classList.remove('down')
    }
  }
  function drop(source) {
    if(held.has(source))pause()
  }
  function pause() {
    if(!['ready','running','countdown'].includes(view))return
    view='paused'
    game.cancel()
    held.clear()
    for(const pad of hud.querySelectorAll('.pad'))pad.classList.remove('down')
    showSheet('pause',t('Time out!','暂停一下'),'<div class="actions">'+
      btn('resume',t('Resume','继续比赛'),null,'primary')+btn('retry',t('Restart','重新开始'))+
      (!cfg.solo&&!competition?btn('solo',t('Restart solo','改为单人重开')):'')+
      btn('help',t('How to play','怎么玩'))+btn('audio',t('Sound','声音'),icon(cfg.sound?'sound':'mute')+t('Sound','声音'))+
      btn('home',t('Back to club','返回首页'))+'</div>')
  }
  function resume() {
    sheet.close()
    then=performance.now()
    countIn=.95
    view='countdown'
    cue(t('Ready?','准备'),1)
  }
  function cue(str,duration) {
    const el=$('#callout')
    if(el&&el.textContent!==str)el.textContent=str
    messageUntil=snap.time+duration
  }
  function incident(e) {
    const type=e.type
    if(type==='goal'&&snap.lanes&&!crossing&&snap.event!=='jump')crossing=snap
    const weight=({bump:6,clear:4,stumble:5,split:6,roll:6,hazard:3,dent:7,splash:6,leap:9,goal:1,bounce:2,tip:3,berry:4,save:5,spill:5,drop:8,smash:7,cherry:6})[type]
    const ownJump=snap.event==='jump'&&type==='leap'&&cfg.solo&&!e.i
    if(ownJump||weight&&weight>(impact?.weight||0)) {
      impact={weight,time:e.time,before:ring.at(-11)||ring[0]||snap,after:snap,clip:ring.slice()}
    }
    const human=!cfg.solo||e.i!==1
    if(type==='takeoff'&&human)beep(740,.15,890)
    if(type==='clear'||type==='hazard'&&e.ok&&human){
      beep(575,.13,960)
      if(type==='clear')cue(t('Clear!','顺利过门！'),.58)
    }
    if(type==='bump'&&human)cue(t('Missed it! +2 s','撞闸了！+2 秒'),.8)
    if(type==='step')beep(e.i?285:194,.069,75,.04)
    if(type==='bounce')beep(204,.2,726)
    if(type==='save') {
      cue(t('Saved!','救回来了！'),1)
      beep(652,.16,976)
    }
    if(type==='smash'||type==='spill'||type==='drop')beep(490,.19,63)
    if(type==='tip')beep(570,.13,748)
    if(['stumble','split','roll','dent','splash','leap'].includes(type)&&(!cfg.solo||!e.i||!snap.lanes)) {
      const msg={stumble:t('Whoops!','脚下一滑！'),split:t('The splits!','劈了个叉！'),roll:t('Keep rolling!','顺势打个滚！'),
        dent:t('Ouch! +3 s','磕到了！+3 秒'),splash:t('Splash! +1 s','落汤了！+1 秒'),leap:t('Lift-off!','起飞！')}
      beep(type==='leap'?303:433,.23,type==='leap'?850:97)
      cue(msg[type],.52)
    }
    if(type==='finish') {
      ;[523,659,784,1046].forEach((f,i)=>beep(f,.36,f,.085,i*.105))
    }
  }
  function simulate(delta) {
    const rush=cfg.solo&&snap.lanes&&snap.players[0].finish?6:1
    acc+=delta*rush*(cfg.difficulty===0?.77:1)
    let moved=false
    while(acc>=1/60&&!snap.done) {
      game.tick(1/60)
      heat?.tick()
      acc-=1/60
      moved=true
    }
    if(!moved)return
    snap=game.snapshot()
    for(const e of game.drain())incident(e)
    if(snap.time-(ring.at(-1)?.time??-1)>.063) {
      ring.push(snap)
      if(ring.length>21)ring.shift()
      if(impact && snap.time-impact.time<1.2)impact.clip.push(snap)
    }
    if(snap.event==='jump') {
      const peak=frame=>Math.max(...frame.players.map((p,i)=>p.height&&(!cfg.solo||!i)?p.lift:0))
      if(peak(snap)>(crossing?peak(crossing):0))crossing=snap
    }
    if(impact&&snap.time-impact.time<(snap.event==='jump'?.54:.32))impact.after=snap
    if(raceFrames.length<21&&snap.progress>=raceFrames.length/21)raceFrames.push(snap)
    if(snap.progress>=[.024,.235,.4,.62,.78,.94][shots.length])shots.push(snap)
    const k=snap.cake, [a,b]=snap.players
    const warning=Playbook.prompt(snap,cfg.zh)
    if(snap.remaining>0&&!warning)cue(cfg.solo&&a.finish?t('Fast-forward to finish','快进至终点'):t('Finish in ','倒计时 ')+Math.ceil(snap.remaining)+' s',.1)
    else if(!snap.lanes&&!cfg.solo&&Boolean(a.steps)!==Boolean(b.steps)&&snap.time>.7) {
      const key=cfg.keys[a.steps?1:0]
      cue(t('Both players needed! Tap '+key,'还差一位！请点按 '+key),.15)
    }
    else if(warning) {
      cue(warning+(snap.remaining>0?' · '+Math.ceil(snap.remaining)+'s':''),.08)
    } else if(snap.event==='cake'&&k.warning&&['whole','squashed'].includes(k.stage)) {
      const high=snap.board.angle<0?1:0
      const level=Math.abs(snap.board.angle)<.04||snap.board.angle*k.offset<0
      if(level)cue(cfg.solo?t('Keep stepping','继续迈步'):t('Release together','同时松开'),.24)
      else cue(cfg.solo&&high===1?t('Quick taps on ','轻点 ')+cfg.keys[0]:t('Hold ','按住 ')+cfg.keys[high]+t(' to level',' 调平'),.28)
    } else if(snap.time>=messageUntil) {
      const p=snap.players
      const approaching=snap.event==='cake'&&snap.progress>.115&&snap.progress<.25
      const text=snap.progress<.045&&!(a.steps&&b.steps)?guide():approaching?
        (cfg.solo?t('Tap quickly up the mat','上垫子时轻点'):t('Hold the high side','按住高的一侧')):!snap.lanes&&!cfg.solo&&Math.abs(p[0].progress-p[1].progress)>.03?
        t('Tap ','点按 ')+cfg.keys[p[0].progress<p[1].progress?0:1]:Playbook.status(snap,cfg.zh)
      cue(text,.04)
    }
    drawMeet()
    if(snap.done)finished()
  }
  function drawMeet() {
    Scene.draw(ctx,snap,runTeam,{bg,labels:true,reduced:cfg.reduced,zh:cfg.zh})
    if(heat)Podium.track($('#track'),competition.roster,snap,heat.snapshot())
    snap.players.forEach((p,i)=>{
      $('#marker'+i).style.left=(100*(!snap.lanes?snap.progress:p.progress))+'%'
      const pad=$('.p'+i)
      const charge=Playbook.charge(snap,p)
      const green=charge>=(cfg.event==='runway'&&!p.hint? .75:.85)&&p.ready
      pad.classList.toggle('charging',charge>=0&&!pad.disabled)
      if(charge>=0)pad.style.setProperty('--charge',charge)
      pad.classList.toggle('busy',!p.ready)
      if(!pad.disabled&&green&&!pad.classList.contains('release')&&
          (p.hint==='bar'||cfg.event==='runway'||cfg.event==='hotpot'))beep(i?655:830,.059,962,.026)
      pad.classList.toggle('release',green)
      pad.classList.toggle('late',p.overheld&&p.ready)
      if(!pad.disabled) {
        const text=p.finish?t('Done','已到达'):p.overheld&&p.ready?t('Let go','松手！'):green?(p.down?t('Let go','松开'):t('Tap!','点按！')):
          charge>=0&&cfg.event!=='runway'?t('Hold','按住'):t('Step','迈步')
        if(pad.lastChild.textContent!==text)pad.lastChild.textContent=text
      }
    })
    const jumpReady=snap.event==='jump'&&snap.players.some((p,i)=>p.hint==='bar'&&(!cfg.solo||!i))
    arena.classList.toggle('takeoff',jumpReady)
    $('time').textContent=snap.time.toFixed(1)+' s'
  }
  const keyFor=({event,difficulty,solo})=>event+'/'+difficulty+'/'+(solo?1:0)
  const goal=(event,d)=>Playbook.goal(event,d,cfg.zh)
  const earned=Playbook.earned
  function ranking(s) {
    const n=s.event==='cake'?s.time:s.players[s.solo?0:Math.max(s.winner,0)].score
    if(!n)return false
    const key=keyFor(s)
    const order=s.event==='cake'?['whole','squashed','cherry','empty'].indexOf(s.cargo):0
    const old=cfg.best[key]
    const best=!old||order<old.order||order===old.order&&n<old.time
    const medal=earned(s)||!!old?.medal
    cfg.best[key]=best?{order,time:n,medal}:{...old,medal}
    save()
    return best
  }
  function book(d=(view==='paper'?lastIssue.end:cfg).difficulty,solo=(view==='paper'?lastIssue.end:cfg).solo) {
    const rows=events.map(event=>{
      const best=cfg.best[keyFor({event,difficulty:d,solo})]
      const stamp=best?.medal
      const cargo=t(['Whole','Squashed','Cherry','Tray'],['完整','压扁','樱桃','空盘'])
      const time=best?event==='jump'?(300-best.time)+' cm':((event==='cake'?cargo[best.order]+' · ':'')+Post.seconds(best.time)):'—'
      return '<button data-act="enter-'+event+'" class="'+(stamp?'won':'')+'"><span>'+icon('medal')+'</span>'+
        '<span><b>'+Post.title(event,cfg.zh)+'</b><small>'+goal(event,d)+'</small></span>'+
        '<span class="personal">'+time+'</span>'+icon('next')+'</button>'
    })
    showSheet('records',t('Medal book','奖章册'),
      '<div class="categories">'+[0,1,2].map(i=>btn('grade'+i,course(i))).join('')+'</div>'+
      '<div class="bookTitle">'+btn('players',solo?t('Solo ↻','单人 ↻'):t('Duo ↻','双人 ↻'))+
      '<b>'+t(solo?'P1 best':'Team best',solo?'P1 最佳':'双人最佳')+'</b></div>'+
      '<div class="challenges">'+rows.join('')+'</div><p>'+
      t('Pick an event to play. Full cakes rank first. Spilled tea adds time.','点项目开赛。运蛋糕先比完整度，端茶洒出要加时。')+'</p>')
    sheet.querySelectorAll('.categories button').forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===d)
      button.onclick=()=>book(i,solo)
    })
    $('#sheet [data-act=players]').onclick=()=>book(d,!solo)
    sheet.querySelectorAll('.challenges button').forEach((button,i)=>{
      button.onclick=()=>{
        Object.assign(cfg,{event:events[i],difficulty:d,solo})
        save()
        start(view==='paper'?lastIssue.team:cfg.team)
      }
    })
  }
  function finished() {
    view='finish'
    held.clear()
    cue(t('Finish!','冲线！'),1)
    const frames=shots.slice()
    let picks=[0,frames.length-1]
    if(impact&&impact.weight>1) {
      picks=[frames.length,frames.length+1]
      frames.push(impact.before,impact.after)
    }
    if(!frames.length){frames.push(snap);picks=[0,0]}
    // Keep the most revealing 2.5 seconds. Four decimals retain subpixel poses
    // while bounding storage, including on older hosts with small query limits.
    const clip=impact?.clip || ring
    const round=(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v
    const issue=JSON.parse(JSON.stringify({team:runTeam,end:snap,crossing,frames,picks,clip,race:[...raceFrames,snap]},round))
    const cup=competition
    if(cup)issue.cup={id:cup.id,index:cup.rounds.length}
    bestRun=ranking(snap)
    const stored=Records.add(issue).then(()=>{
      if(cup) {
        const result=Cup.round(snap,heat.finish())
        cup.rounds.push({...result,issue:issue.id})
        lastIssue=issue
        return save()
      }
    })
    matchTimer=setTimeout(async()=>{
      await stored
      if(cup)cupBoard(cup,true)
      else openIssue(issue,true)
    },cfg.reduced?400:1100)
  }
  function openIssue(issue,fresh=false) {
    exitView()
    view='paper'
    lastIssue=issue
    chosen=[...issue.picks]
    showNames=false
    press.hidden=false
    const s=issue.end
    const chip=btn('names',t('Names','署名'),null,'switch')
    press.scrollTop=0
    const score=s.players.map((p,i)=>{
      const label='P'+(i+1)+' '
      if(!p.finish)return label+Post.seconds(0,cfg.zh)
      if(s.event==='jump')return label+p.height+' cm'
      if(s.event==='metro')return label+Post.seconds(p.score)+(p.caught?' ✓':' ×')
      return label+Post.seconds(p.finish)+(s.event==='tea'||p.mistakes?' → '+Post.seconds(p.score):'')
    }).join('  ·  ')
    const thisCup=issue.cup?.id&&issue.cup.id===cfg.cup?.id
    const stats=s.event==='sofa'?Post.seconds(s.players[0].score)+'  ·  '+t('Dents ','磕碰 ')+s.dents:s.event==='cake'?t('Time','用时')+' '+Post.seconds(s.time)+'  ·  '+s.saves+t(s.saves===1?' save':' saves',' 次救回'):score
    const trophy=bestRun&&fresh?t('New best!','新纪录！'):'№ '+String(issue.id).padStart(3,'0')
    press.innerHTML='<div class="paperView"><div id="print"></div><div class="controls stock">'+
      '<aside>'+circle('home',t('Home','首页'))+circle('archive',t('My papers','往期小报'),'paper')+'</aside>'+
      '<strong class="record">'+trophy+'</strong><p>'+stats+'</p>'+
      (s.event!=='cake'&&s.players.some(p=>!p.finish)?'<small>'+t('DNF means time ran out.','倒计时结束前没冲线的选手记为未完赛。')+'</small>':s.event==='metro'?'<small>'+t('✓ Caught the train   × Missed it','✓ 赶上地铁   × 错过地铁')+'</small>':score.includes('→')?'<small>'+t('Finish → with penalties','冲线用时 → 加时后')+'</small>':'')+
      btn('records',t('Medal book','奖章册'),icon('medal')+(earned(s)?t('Goal met!','挑战达成！'):goal(s.event,s.difficulty))+icon('next'),'prize'+(earned(s)?' gold':''))+
      '<div class="edits">'+btn('frame0',t('Change first photo','换第一格'),'① ↻')+btn('frame1',t('Change second photo','换第二格'),'② ↻')+chip+'</div>'+
      '<div class="mediaActions">'+(issue.clip?.length>1?btn('replay',t('Slow motion','慢放')):'')+
      btn('export',t('Save PNG','保存战报'),icon('save')+t('Save PNG','存战报'))+'</div>'+
      btn('reel',t('Highlight reel','生成高光短片'),icon('reel')+t('Highlight reel','生成高光短片'),'movie')+
      (Records.supports('ui.reviewContext')?btn('review',t('Review in Cove','在 Cove 中预览')):'')+
      '<div class="rounds">'+(thisCup?btn('cup',t('Cup standings','返回运动会'),icon('cup')+t('Standings','返回运动会'),'primary'):btn('again',t('Rematch','再来一局'),icon('again')+t('Rematch','再来一局'),'primary')+
      btn('advance',t('Next event','下一项'),t('Next','下一项')+icon('next')))+'</div></div></div>'
    renderPaper()
  }
  function replayMoment() {
    const frames=lastIssue.clip
    showSheet('replay',t('Slow motion','慢动作回放'),
      '<canvas width="1280" height="720"></canvas><div class="scrub">'+
      btn('roll',t('Play / pause','播放或暂停'),t('Pause','暂停'))+
      '<input aria-label="'+t('Replay position','回放进度')+'" type="range" min="0" max="'+(frames.length-1)+'" value="0"><output></output></div>')
    const c=$('#sheet canvas').getContext('2d')
    c.scale(.8,.8)
    replay={frames,c,i:0,playing:!cfg.reduced}
    $('#sheet input').oninput=e=>{
      replay.playing=false
      replay.i=Number(e.target.value)
      replayFrame()
    }
    replayFrame()
  }
  function replayFrame() {
    const {frames,c,i,playing}=replay
    const frame=frames[Math.floor(i)]
    Scene.draw(c,frame,lastIssue.team,{bg,labels:false,reduced:cfg.reduced})
    $('#sheet output').textContent=frame.time.toFixed(1)+' s'
    $('#sheet input').value=Math.floor(i)
    $('[data-act="roll"]').textContent=playing?t('Pause','暂停'):t('Play','播放')
  }
  function roll() {
    if(replay.i>=replay.frames.length-1)replay.i=0
    replay.playing=!replay.playing
    replayFrame()
  }
  function renderPaper() {
    const page=Post.print(lastIssue,bg,{zh:cfg.zh,showNames,picks:chosen})
    page.setAttribute('aria-label',Post.outcome(lastIssue.end,cfg.zh)[0])
    page.setAttribute('role','img')
    $('#print').replaceChildren(page)
    $('[data-act="names"]').setAttribute('aria-pressed',showNames)
  }
  function changePhoto(i) {
    // Cycle chronologically while keeping the two panels distinct.
    const frames=lastIssue.frames
    const order=frames.map((_,n)=>n).sort((a,b)=>frames[a].time-frames[b].time)
    const at=order.indexOf(chosen[i])
    for(let n=1;n<order.length;n++) {
      const index=order[(at+n)%order.length]
      if(Math.abs(frames[index].time-frames[chosen[1-i]].time)>.08) {
        chosen[i]=index
        lastIssue.picks=[...chosen]
        Records.edit(lastIssue.id,lastIssue.picks)
        renderPaper()
        break
      }
    }
  }
  async function exportImage(page,name) {
    const back=sheet.open&&sheet.dataset.page==='team'
    try {
      const status=await Records.download(page,lastIssue?.id,name)
      if(status==='preview') {
        showSheet('export',t('Save image','保存图片'),'<p>'+t('Right-click or hold the picture to save it.','右键或长按下方图片保存。')+'</p><img alt="Wobble Club">'+(back?btn('team',t('My team','我的选手')):''))
        $('#sheet img').src=page.toDataURL('image/png')
      } else if(status==='sent') {
        if(back)$('#sheet .assign').textContent=t('Sticker saved','已开始下载贴纸')
        else say(t('Download started','已开始下载'))
      }
    } catch {
      const message=t('Export unavailable. Please try again.','导出失败，请重试。')
      if(back&&$('#sheet .assign'))$('#sheet .assign').textContent=message
      else say(message)
    }
  }
  let backIssues=[]
  async function archive() {
    showSheet('archive',t('My papers','往期小报'),'<p>…</p>')
    try { backIssues=await Records.recent() }
    catch {say(t('Could not load papers','暂时无法读取战报'));sheet.close();return}
    if(!sheet.open||sheet.dataset.page!=='archive')return
    $('dialog p').remove()
    const list=document.createElement('div')
    list.className='collection'
    for(const [i,issue] of backIssues.entries()) {
      const button=document.createElement('button')
      button.dataset.act='issue'+i
      const label=document.createElement('span')
      label.textContent='№ '+String(issue.id).padStart(3,'0')+' · '+Post.title(issue.end.event,cfg.zh)
      const b=document.createElement('strong')
      b.textContent=Post.outcome(issue.end,cfg.zh)[0]
      label.append(b)
      button.append(Post.photo(issue,issue.crossing||issue.end,bg,208),label)
      list.append(button)
    }
    sheet.append(list)
    const note=document.createElement('p')
    note.textContent=backIssues.length?t('Your latest 12 finishes stay on this device.','本机保留最近 12 期。'):t('Finish your first race to make the front page.','跑完第一场比赛，你就是头条。')
    sheet.append(note)
    if(!backIssues.length)sheet.insertAdjacentHTML('beforeend',btn('play',t('Play now','开始比赛'),null,'primary'))
  }
  function setEvent(offset) {
    cfg.event=events[(events.indexOf(cfg.event)+offset+events.length)%events.length]
    save()
    home()
  }
  function toggle(option) {
    cfg[option]=!cfg[option]
    if(option==='sound')wake()
    if(option==='zh') {
      const old=Artists.defaults(!cfg.zh),next=Artists.defaults(cfg.zh)
      cfg.team.forEach(a=>{
        const i=old.findIndex(b=>b.type===a.type&&b.name===a.name)
        if(i!==-1)a.name=next[i].name
      })
      setLanguage()
    }
    save()
    if(view==='home')home()
  }
  function rematch(next=false) {
    const {team,end}=lastIssue
    Object.assign(cfg,{event:next?events[(events.indexOf(end.event)+1)%events.length]:end.event,solo:end.solo,difficulty:end.difficulty})
    save()
    start(team,next?Cup.roll():end.seed||Cup.roll())
  }
  const actions={
    cup:()=>cfg.cup?cupBoard():newCup(),newCup,shuffle:newCup,resetCup,roundPaper,events:chooseEvent,
    reel:()=>Reel.open({issue:lastIssue,bg,zh:cfg.zh,showNames,picks:chosen,sheet,close,reduced:cfg.reduced}),
    prev:()=>setEvent(-1), next:()=>setEvent(1), mode:()=>toggle('solo'), sound:()=>toggle('sound'),
    team:teamSheet,edit:()=>register(selected),fresh:()=>register(selected,true),
    switch:()=>{cfg.team.reverse();save();preview();teamSheet()},
    sticker:()=>exportImage(portrait(cfg.team[selected],1024),'Wobble-Club-P'+(selected+1)+'.png'),
    draw:()=>register(), swap:()=>{selected=1-selected;home()},
    expand:()=>Records.host.ui.requestExpand().catch(()=>say(t('Open from Apps','请从应用列表打开'))),
    settings:settingsSheet, help:instructions, close, home, archive,
    solo:()=>{toggle('solo');start(runTeam)},play:()=>start(), pause, retry:()=>start(runTeam,raceSeed,competition), resume, again:()=>rematch(),advance:()=>rematch(true),records:()=>book(),
    key0:()=>{remap=0;settingsSheet()},key1:()=>{remap=1;settingsSheet()},
    audio:()=>{
      toggle('sound')
      if(view==='paused')$('[data-act="audio"]').innerHTML=icon(cfg.sound?'sound':'mute')+t('Sound','声音')
      else settingsSheet()
    },
    lang:()=>{toggle('zh');settingsSheet()}, motion:()=>{toggle('reduced');settingsSheet()},
    course:()=>{cfg.difficulty=(cfg.difficulty+1)%3;save();settingsSheet()},
    names:()=>{showNames=!showNames;renderPaper()},frame0:()=>changePhoto(0),frame1:()=>changePhoto(1),
    roll,replay:replayMoment,export:()=>exportImage($('#print canvas')),review:()=>Records.host.ui.reviewContext().catch(()=>say(t('Open review from Chat','请从聊天中预览')))
  }
  document.addEventListener('click',e=>{
    const id=e.target.closest('[data-act]')?.dataset.act
    if(!id)return
    wake()
    if(id!=='play')beep(328,.064,464,.036)
    if(id.startsWith('issue'))openIssue(backIssues[Number(id.slice(5))])
    else actions[id]?.()
  })
  sheet.oncancel=e=>{e.preventDefault();close()}
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||view==='drawing'||e.target.matches('input,textarea'))return
    const letter=e.code.match(/^Key([A-Z])$/)?.[1]||e.key.toUpperCase()
    if(sheet.open) {
      if(remap>=0&&!e.repeat&&/^[A-Z]$/.test(letter)) {
        e.preventDefault()
        if(cfg.keys[1-remap]===letter)cfg.keys[1-remap]=cfg.keys[remap]
        cfg.keys[remap]=letter
        remap=-1
        save()
        settingsSheet()
      }
      return
    }
    if(view==='home') {
      if(e.repeat)return
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')setEvent(e.key==='ArrowLeft'?-1:1)
      if(e.key==='Enter'&&!e.target.closest('button'))start()
      return
    }
    if((view==='paper'||view==='cup')&&e.key==='Escape')home()
    if(view!=='ready'&&view!=='running')return
    if(e.key==='Escape'||e.code==='Space') {
      e.preventDefault()
      if(!e.repeat)pause()
      return
    }
    const i=cfg.keys.indexOf(letter)
    if(i!==-1) {
      e.preventDefault()
      if(!e.repeat)down(i,'k'+letter)
    }
  })
  document.addEventListener('keyup',e=>up('k'+(e.code.match(/^Key([A-Z])$/)?.[1]||e.key.toUpperCase())))
  window.addEventListener('blur',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  function loop(now) {
    const delta=Math.max(0,Math.min((now-then)/1000,.1))
    then=now
    if(replay?.playing) {
      const last=replay.frames.length-1
      const at=Math.floor(replay.i)
      replay.i=Math.min(last,replay.i+delta*7.5)
      if(replay.i===last)replay.playing=false
      if(at!==Math.floor(replay.i))replayFrame()
    } else if(view==='home'&&!cfg.reduced&&!sheet.open) {
      clock+=delta
      if(now-lastDraw>33) {preview();lastDraw=now}
    } else if(view==='countdown') {
      countIn-=delta
      if(countIn<=0) {
        view=snap.time?'running':'ready'
        cue(snap.time?t('Go!','走！'):guide(),.6)
      }
    } else if(view==='running')simulate(delta)
    requestAnimationFrame(loop)
  }
  async function handoff(context) {
    const h=context.handoff
    if(view!=='home'||!h||h.id===handed)return
    handed=h.id
    const n=h.text?.match(/^Wobble #(\d+)$/)?.[1]
    if(!n)return
    const issues=await Records.recent().catch(()=>[])
    const issue=issues.find(x=>String(x.id)===n)
    if(view!=='home')return
    if(issue)openIssue(issue)
    else say(t('That issue has left the archive.','这一期已不在本地存档中。'))
  }
  function paperGrain() {
    const grain=document.createElement('canvas')
    grain.width=grain.height=192
    const c=grain.getContext('2d')
    const data=c.createImageData(192,192)
    let seed=37
    for(let i=0;i<data.data.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const v=(seed>>>24)>112?255:26
      data.data.set([v,v,v,seed%48],i)
    }
    c.putImageData(data,0,0)
    document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')')
  }
  async function boot() {
    paperGrain()
    await Promise.all([bg.decode().catch(()=>{}),document.fonts.load('32px Varsity'),document.fonts.load('24px Notes')])
    const prefs=await Records.init(bg,()=>say(t('Storage unavailable. Playing in memory.','本地保存不可用，记录仅在本次打开时保留。')))
    for(const k of ['solo','zh','sound','reduced'])if(typeof prefs[k]==='boolean')cfg[k]=prefs[k]
    if(events.includes(prefs.event))cfg.event=prefs.event
    if([0,1,2].includes(prefs.difficulty))cfg.difficulty=prefs.difficulty
    if(Array.isArray(prefs.keys)&&prefs.keys.length===2&&new Set(prefs.keys).size===2&&prefs.keys.every(x=>/^[A-Z]$/.test(x)))cfg.keys=prefs.keys
    cfg.best=prefs.best||{}
    cfg.cup=Cup.restore(prefs.cup)
    cfg.team=Array.isArray(prefs.team)&&prefs.team.length===2&&prefs.team.every(Artists.safe)?prefs.team.map(Artists.safe):Artists.defaults(cfg.zh)
    Records.keep(cfg.team)
    setLanguage()
    home()
    requestAnimationFrame(loop)
    if(Records.host) {
      Records.host.ui.onContextChange(handoff)
      handoff(Records.host.ui.getContext())
    }
  }
  boot()
})()
