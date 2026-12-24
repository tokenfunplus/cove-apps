/* Four entrants in two simultaneous heats. Both pairs run the same seeded course. */
;(function(scope){
  'use strict'
  const events=['cake','sprint','tea','metro','sofa','hotpot','jump','runway']
  const together=id=>id==='cake'||id==='sofa'
  const cargo=['whole','squashed','cherry','empty']
  const roll=()=>1+Math.floor(Math.random()*2147483646)
  function random(seed) {
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  }
  function visitor(index,zh) {
    const names=zh?['桃桃','糯米团','辣椒圈','豆腐块']:['Peach','Mochi','Pepper','Tofu']
    const paths=[
      [5,7,238,30,272,105,370,101,299,168,323,265,239,215,155,267,183,175,109,114,204,107,238,30],
      [4,8,100,194,109,140,129,109,164,98,188,62,210,46,252,48,285,72,307,108,348,112,375,134,388,174,371,215,325,225,167,227,113,215,100,194],
      [2,8,222,61,265,57,307,79,343,130,345,179,323,232,275,265,212,271,154,241,126,187,132,130,162,84,222,61],
      [3,8,142,73,171,59,319,69,334,102,330,246,288,258,140,243,128,196,142,73]
    ]
    return {name:names[index],type:'custom',leg:[.5,.28,.4,.76][index],ink:[paths[index]],finish:{at:1,v:2,style:index%3}}
  }
  function create(settings,seed=roll()) {
    const {team,solo,difficulty,zh}=settings,rand=random(seed)
    const pick=list=>list.splice(Math.floor(rand()*list.length),1)[0]
    const individual=events.filter(id=>!together(id)),runners=[0,1,2,3]
    // Sandwich a co-op event between two individual races. Teammates
    // share a result in the middle, leaving the last race decisive.
    const schedule=[pick(individual),pick(['cake','sofa']),pick(individual)]
    return {id:seed,solo,difficulty,schedule,seeds:schedule.map(()=>1+Math.floor(rand()*2147483646)),
      roster:[...structuredClone(team),visitor(pick(runners),zh),visitor(pick(runners),zh)],rounds:[]}
  }
  function restore(cup) {
    if(!cup||!Number.isSafeInteger(cup.id)||typeof cup.solo!=='boolean'||![0,1,2].includes(cup.difficulty)||
        !Array.isArray(cup.schedule)||cup.schedule.length!==3||new Set(cup.schedule).size!==3||
        !cup.schedule.every((id,i)=>events.includes(id)&&together(id)===(i===1))||!Array.isArray(cup.seeds)||cup.seeds.length!==3||
        !cup.seeds.every(Number.isSafeInteger)||!Array.isArray(cup.roster)||cup.roster.length!==4||
        !Array.isArray(cup.rounds)||cup.rounds.length>3)return null
    const roster=cup.roster.map(scope.Artists.safe)
    if(!roster.every(Boolean))return null
    for(const r of cup.rounds) {
      if(!Array.isArray(r?.rows)||r.rows.length!==4||!r.rows.every(p=>p&&Number.isInteger(p.rank)&&p.rank>=1&&p.rank<=4&&
        Number.isInteger(p.points)&&p.points>=0&&p.points<=5&&
        ['points','steps','score','mistakes','rank'].every(key=>Number.isFinite(p[key]))))return null
    }
    return {...cup,roster}
  }
  function heat(cup) {
    const n=cup.rounds.length,event=cup.schedule[n],seed=cup.seeds[n],difficulty=cup.difficulty
    const coop=together(event)
    const race=scope.Meet.create({event,team:cup.roster.slice(2),difficulty,seed,solo:false,cpu:[!coop,!coop]})
    const rand=random(seed)
    const delay=[0,0],release=[0,0]
    let state=race.snapshot(),frame=0
    function tick(){
      if(state.done)return
      if(coop){
        for(let i=0;i<2;i++){
          if(delay[i]===0) {
            const p=state.players[i]
            const duck=p.hint==='door' || p.hint==='gate'
            const high=event==='cake' && (i?state.board.angle<-.08:state.board.angle>.08)
            const wide=p.hint==='door'?state.players.some(q=>q.kind==='wide'):p.kind==='wide'
            const hold=duck?(wide?17:12)+Math.floor(rand()*7):high?12:4
            const beat=Math.round(34-4*difficulty+rand()*4)
            delay[i]=beat
            release[i]=hold
            race.press(i)
          }
          if(--release[i]===0)race.release(i)
          delay[i]--
        }
      }
      race.tick(1/60)
      race.drain()
      frame++
      if(frame%2===0)state=race.snapshot()
    }
    function finish(){
      // A fast first heat may end before the visitors. Finish their actual
      // simulation, with a cutoff to keep a bad course from blocking the UI.
      while(!state.done&&frame<60*100)tick()
      return state
    }
    return {tick,finish,snapshot:()=>state}
  }
  function round(a,b) {
    const coop=together(a.event)
    const rows=[a,b].flatMap(state=>state.players.map(p=>{
      const finished=coop?state.done:p.finish>0
      const order=state.event==='cake'?cargo.indexOf(state.cargo):0
      const score=state.event==='cake'?state.time:p.score
      return {score:finished?score:0,order,steps:p.steps,mistakes:state.event==='sofa'?state.dents:p.mistakes||0,
        height:p.height||0,saves:state.saves||0}
    }))
    for(const p of rows){
      const ahead=rows.filter(other=>other.score&&(!p.score||other.order<p.order||
        other.order===p.order&&other.score<p.score-.001)).length
      p.rank=p.score?ahead+1:4
      p.points=!p.score?0:coop?(ahead?2:4):[5,3,2,1][ahead]
    }
    return {rows}
  }
  function standings(cup) {
    const rows=cup.roster.map((_,i)=>{
      const sum=key=>cup.rounds.reduce((n,r)=>n+r.rows[i][key],0)
      const wins=cup.rounds.filter(r=>r.rows[i].rank===1).length
      return {i,total:sum('points'),steps:sum('steps'),saves:sum('saves'),mistakes:sum('mistakes'),wins}
    })
    // Tied runners share both rank and prize. Stable ordering only determines
    // where they stand in the photograph.
    rows.sort((a,b)=>b.total-a.total||b.wins-a.wins)
    for(const [i,p] of rows.entries()) {
      const prev=rows[i-1]
      p.rank=prev&&prev.total===p.total&&prev.wins===p.wins?prev.rank:i+1
    }
    return rows
  }
  function award(cup,row,zh) {
    const all=standings(cup),used=new Set()
    for(const runner of all) {
      if(runner.rank===1) {
        if(runner.i===row.i)return zh?'全能怪冠军':'Club champion'
        continue
      }
      const most=key=>runner[key]&&runner[key]===Math.max(...all.map(p=>p[key]))
      const options=[
        [most('saves'),'Cake rescuer','奶油救援队长'],
        [most('mistakes'),'Best belly flop','最佳翻车姿势'],
        [most('steps'),'Busiest feet','全场最忙的腿'],
        [runner.mistakes===0,'Steady as jelly','稳如一块年糕'],
        [runner.wins,'Podium regular','领奖台常客'],
        [runner.mistakes>0,'Rubber knees','弹簧膝盖奖'],
        [runner.steps>0,'Happy feet','快乐小碎步'],
        [true,'Crowd favorite','观众缘爆棚'],
        [true,'Best game face','表情管理大师'],
        [true,'Team spirit','气氛组组长']
      ]
      const choice=options.find(([ok,title])=>ok&&!used.has(title))
      if(runner.i===row.i)return choice[zh?2:1]
      used.add(choice[1])
    }
  }
  scope.Cup={create,restore,events,together,roll,heat,round,standings,award}
})(typeof window==='undefined'?globalThis:window)
