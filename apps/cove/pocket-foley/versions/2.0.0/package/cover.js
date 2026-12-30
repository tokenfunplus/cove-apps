// A cutaway in the theft frame. Its clock stops with a modal and never
// changes the time or poses on either of the detective's photographs.
const Cover=(()=>{
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  function pick(c,n){
    c.seed=(Math.imul(c.seed,1664525)+1013904223)>>>0
    return Math.floor(c.seed/4294967296*n)
  }
  function start(p){
    const c={seed:p.seed^(p.scene+1)*119331,level:p.level,loud:!!p.alarms.length,
      phase:'watch',reach:false,held:0,bank:0,turn:0,pose:5,mistakes:0,age:0,remaining:0,lock:0,reason:''}
    // Keep the controls in place within a game. Never assign the same
    // change of pose twice in a row.
    const bag=[1,3,4,6]
    c.cards=Array.from({length:3},()=>bag.splice(pick(c,bag.length),1)[0])
    c.other=c.cards[pick(c,3)]
    return c
  }
  function busted(c,reason){
    c.held=c.bank=Math.min(86,Math.max(c.bank,Math.floor(c.held)-14))
    c.reach=false;c.pose=7;c.mistakes++;c.lock=600;c.reason=reason
    c.phase='watch';c.remaining=0
    return 'bark'
  }
  function away(c){
    c.turn++
    c.phase='away'
    c.warning=[1850,1520,1340][c.level]+Math.min(c.mistakes,3)*260
    c.remaining=c.duration=c.warning+[2380,2000,1730][c.level]+pick(c,970)-(c.loud?930:0)
    return 'turn'
  }
  function returning(c){
    c.phase='return'
    c.remaining=c.warning
    c.other=c.cards[(c.cards.indexOf(c.other)+1+pick(c,2))%3]
    return 'look'
  }
  function input(c,choice){
    if(c.lock||c.phase==='done')return
    if(choice==='reach'){
      if(c.reach||c.held===100)return
      if(c.phase==='watch')return busted(c,'seenHand')
      c.reach=true;c.pose=5
      return 'lift'
    }
    if(!c.cards.includes(choice))return
    if(choice!==c.other)return busted(c,'wrongAct')
    c.pose=choice;c.reason='';c.reach=false
    if(c.phase==='away')return 'stop'
    c.bank=c.held
    if(c.held===100){c.phase='done';c.remaining=700;return 'stash'}
    return away(c)
  }
  function tick(c,elapsed){
    c.age+=elapsed
    if(c.lock){
      c.lock=Math.max(0,c.lock-elapsed)
      if(!c.lock)c.pose=5
    }
    if(c.phase==='watch')return
    if(c.phase==='done'){
      c.remaining-=elapsed
      if(c.remaining<=0)return 'win'
      return
    }
    c.remaining=Math.max(0,c.remaining-elapsed)
    if(c.reach){
      const old=c.held
      c.held=clamp(old+elapsed*100/([2110,3030,3540][c.level]+(c.loud?1220:0)),0,100)
      if(c.held===100&&old<100){
        // Even a perfect grab needs a believable alibi on the last look.
        if(c.phase==='away')return returning(c)
        c.remaining=Math.max(c.remaining,c.warning)
        return 'full'
      }
    }
    if(c.phase==='away'&&c.remaining<=c.warning)return returning(c)
    if(!c.remaining){
      if(c.reach)return busted(c,'lateHand')
      c.phase='watch'
      return 'idle'
    }
  }
  return {start,input,tick}
})()
