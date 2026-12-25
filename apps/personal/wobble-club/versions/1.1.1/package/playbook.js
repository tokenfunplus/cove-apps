/* One source of control cues, rules and medal targets for every discipline. */
(() => {
  'use strict'
  const controls={
    metro:['Tap to run • Hold at turnstiles','点按赶车，闸机前按住'],
    sofa:['Hold together before each door','门前一起按住，变绿就松开'],
    hotpot:['Release on green to land on a plate','绿灯松手，跳到盘子上'],
    jump:['Tap to run • Hold near the bar','点按助跑，见横杆按住'],
    runway:['Step on green • Keep the beat','跟着绿灯点按，保持节奏'],
    tea:['Hold until green, then release','按到变绿，再松开'],
    sprint:['Tap as your feet land','落地时再次点按']
  }
  const rules={
    cake:['Step together. Hold the higher end down to level the tray. Deliver as much cake as possible.','同时松手，一起迈步。托盘哪头高，就按住那侧调平。先比蛋糕完整度，再比时间。'],
    sprint:['Tap again on landing for a longer stride. First across the line wins.','落地时再点一下，步子更大。率先冲线获胜。'],
    tea:['Hold to steady the cup, then release to step. A full cup spilled costs 15 seconds.','按住稳杯，松开迈步。按洒出比例加时，整杯洒完加 15 秒。'],
    metro:['Beat the train. Hold until green near each turnstile, then release to vault. A crash adds two seconds.','点按赶地铁。闸机前按到变绿再松开跳过去，撞闸一次加 2 秒。'],
    sofa:['Get the sofa through three doors. Both movers hold until green to duck, then release. Each dent costs three seconds.','两人抬沙发过三扇门。门前一起按到变绿，再松开压低沙发。每磕一次加 3 秒。'],
    hotpot:['Charge each jump and release on green to land on a plate. Too short or too long and you get a spicy bath. Each splash adds one second.','每次跳跃都按住蓄力，变绿时松开。太早太晚都会掉进辣汤，每次加 1 秒。'],
    jump:['Tap for the run-up. At the bar, hold until green and let go. Hold too long and the spring fades. Highest jump wins.','点按助跑。提示起跳时按住蓄力，变绿就松手。按太久会卸力，比谁跳得高。'],
    runway:['Step to the beat as your heels grow taller. Release on green. A stumble adds 1.5 seconds.','鞋跟会越来越高。先点一下起步，以后每次绿灯时松开，摔一次加 1.5 秒。']
  }
  const hints={
    fan:['Headwind • Hold to brace','逆风！按住稳住身体'],
    banana:['Banana • Hold, then hop','香蕉皮！按住再松开跳过'],
    jelly:['Jelly • Hold for a soft landing','果冻地板！按住缓冲'],
    gate:['Low gate • Hold to duck','低门！按住低头通过'],
    rain:['Rain • Slow your steps','下雨了，放慢脚步'],
    belt:['Conveyor • Tap fast','反向传送带！加快点按'],
    turnstile:['Turnstile • Hold, then vault','过闸！按到变绿松手跳'],
    door:['Door • Hold together to duck','门来了！一起按住压低沙发'],
    bar:['Jump • Charge and release on green','起跳！按到变绿就松开']
  }
  const profiles={
    top:['Top-heavy','大头重心','Prone to tipping. Take measured steps.','头重容易栽跟头，放慢步子更稳。'],
    noodle:['Noodle','面条身','Springy on the move. Brace for gusts.','跑起来左右甩，遇风记得按稳。'],
    round:['Roller','滚滚球','A tumble can turn into a rolling start.','摔倒了还能顺势滚一段。'],
    wide:['Wide load','宽身板','More drag in a headwind. Duck at gates.','迎风吃力，过门要提前蹲。'],
    legs:['Stilts','大长腿','Big strides. Rush and risk a split.','一步迈得远，太着急容易劈叉。'],
    plain:['All-rounder','均衡型','Steady at a regular pace.','按稳节奏，什么赛道都能试。']
  }
  function trait(a,zh) {
    const values=profiles[Meet.profile?.(a).kind]||profiles.plain
    return {title:values[+zh],hint:values[2+Number(zh)]}
  }
  function target(event,d) {
    return {sprint:24-2*d,tea:[80,90,95][d],sofa:0,hotpot:2-d,jump:155+d*15,runway:2-d}[event]
  }
  function goal(event,d,zh) {
    const n=target(event,d)
    return {
      cake:['Deliver the whole cake','送达完整蛋糕'],
      sprint:['Finish within '+n+' s',n+' 秒内冲线'],
      tea:['Save at least '+n+'% of the tea','保住至少 '+n+'% 的茶'],
      metro:['Catch the train','赶上这班地铁'],
      sofa:['Deliver without a dent','无磕碰送达'],
      jump:['Clear '+n+' cm','跳过 '+n+' 厘米'],
      hotpot:[n?'Splashes ≤ '+n:'No splashes',n?'落汤不超过 '+n+' 次':'全程不落汤'],
      runway:[n?'Stumbles ≤ '+n:'No stumbles',n?'摔跤不超过 '+n+' 次':'全程不摔跤']
    }[event][+zh]
  }
  function earned(s) {
    if(s.event==='cake')return s.cargo==='whole'
    if(s.event==='sofa')return s.dents===0
    const n=target(s.event,s.difficulty)
    return s.players.some((p,i)=>{
      if(i&&s.solo||!p.finish)return false
      switch(s.event){
        case 'tea':return Math.round(p.tea*100)>=n
        case 'metro':return !!p.caught
        case 'jump':return p.height>=n
        case 'runway':case 'hotpot':return p.mistakes<=n
        default:return p.finish<=n
      }
    })
  }
  function prompt(s,zh) {
    const active=s.players.slice(0,s.solo?1:2)
    const idx=active.findIndex(p=>p.hint&&!p.finish&&hints[p.hint])
    if(idx<0)return ''
    const hint=active[idx].hint
    const which=!s.solo&&active[1-idx].hint!==hint&&!Cup.together(s.event)?'P'+(idx+1)+' · ':''
    return which+hints[hint][+zh]
  }
  function status(s,zh) {
    const pair=(key,suffix)=>s.players.map((p,i)=>'P'+(i+1)+' '+key(p)+suffix).join('   ·   ')
    const cn=(en,cn)=>zh?cn:en
    switch(s.event){
      case 'tea':return pair(p=>Math.round(p.tea*100),'%')
      case 'sofa':return cn('Dents ','磕碰 ')+s.dents+'  ·  +'+(3*s.dents)+' s'
      case 'metro':return s.time<s.departure?cn('Train leaves in ','发车倒计时 ')+Math.ceil(s.departure-s.time)+' s':cn('Train departed • keep running','列车已发车，跑完这一程')
      case 'jump':
        if(s.players.some((p,i)=>(!s.solo||!i)&&!p.height&&p.progress>.76))return cn('Get ready to hold…','快到起跳点了，准备按住')
        return s.players.some(p=>p.height)?pair(p=>p.height||'–',' cm'):cn('Tap to build speed','连续点按助跑')
      case 'hotpot':return cn('Splashes  ','落汤  ')+pair(p=>p.mistakes,'')
      case 'runway':return cn('Stumbles  ','摔跤  ')+pair(p=>p.mistakes,'')
      default:return ''
    }
  }
  function charge(s,p) {
    if(p.finish)return -1
    if(s.event==='runway'&&!p.hint)return p.steps?p.beat||0:-1
    if(p.hint&&!['rain','belt'].includes(p.hint)||s.event==='hotpot')return p.charge||0
    if(s.event==='tea')return p.down?p.crouch*.91:0
    return -1
  }
  window.Playbook={trait,controls,rules,goal,earned,prompt,status,charge}
})()
