// The film clock is independent of drawing speed. One sample is one tenth of a second.
const Diner=(()=>{
  const W=1200,H=670,tau=Math.PI*2
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const pt=(x,y)=>({x,y})
  const marks=[[126,191],[574,191],[1066,191],[134,536],[613,536],[1071,536]].map(a=>pt(...a))
  const tables=[[332,270],[867,270],[332,459],[867,459]].map(a=>pt(...a))
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
  const closest=(v,a,b)=>clamp(((v.x-a.x)*(b.x-a.x)+(v.y-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2||1),0,1)
  const mix=(a,b,q)=>pt(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q)
  const exposed=(a,b)=>tables.some(o=>dist(o,mix(a,b,closest(o,a,b)))<60)
  function legal(p){
    const q=pt(clamp(p.x,39,1161),clamp(p.y,162,563))
    for(const t of tables){
      const d=dist(t,q)
      if(d<64){
        const a=Math.atan2(q.y-t.y,q.x-t.x)
        q.x=t.x+Math.cos(a)*64;q.y=t.y+Math.sin(a)*64
      }
    }
    return q
  }
  const corners=tables.flatMap(t=>Array.from({length:8},(_,i)=>pt(t.x+Math.cos(i*tau/8)*72,t.y+Math.sin(i*tau/8)*72)))
  const edges=corners.map(a=>corners.map(b=>exposed(a,b)?Infinity:dist(a,b)))
  function route(from,to){
    const dest=legal(to)
    if(!exposed(from,dest))return [dest]
    const d=corners.map(c=>exposed(from,c)?Infinity:dist(from,c))
    const seen=[],last=[]
    let end=-1,best=Infinity
    for(let k=0;k<corners.length;k++){
      let j=-1
      for(let i=0;i<d.length;i++)if(!seen[i]&&d[i]<best&&(j<0||d[i]<d[j]))j=i
      if(j<0)break
      seen[j]=true
      const endDist=d[j]+dist(dest,corners[j])
      if(endDist<best&&!exposed(corners[j],dest)){best=endDist;end=j}
      for(let i=0;i<d.length;i++){
        const len=d[j]+edges[j][i]
        if(len<d[i]){d[i]=len;last[i]=j}
      }
    }
    const out=[dest]
    while(end>=0){out.unshift(corners[end]);end=last[end]}
    return out
  }
  function random(seed){
    let x=seed>>>0
    return (n=1)=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296*n}
  }
  const counts=[22,36,50], times=[540,480,430]
  const poses=['walk','snack','tray','dance','drink','look','work','jump','duck']
  function plan(seed,level){
    const rnd=random(seed),n=counts[level],first=[0,1,3][Math.floor(rnd(3))]
    const second=first===3?2:rnd()<.52?2:4
    const entry=legal(pt(173+rnd(845),301+rnd(163)))
    return {seed,level,n,entry,goals:[first,second,5],actor:Math.floor(rnd(n)),limit:times[level]}
  }
  const poseAt=[3,6,2,1,4,5]
  function start(seed,level,scene=0){
    const p=plan(seed,level)
    p.scene=scene
    if(scene)p.limit+=scene===1?65:95
    const rnd=random(seed^85321)
    for(let i=0;i<36;i++){
      if([0,6,12,18].every(t=>guards(p,t).every(g=>!caught(g,p.entry)&&dist(p.entry,g)>78)))break
      p.entry=legal(pt(143+rnd(900),256+rnd(212)))
    }
    return {...p,training:level===0,t:0,heat:0,stage:0,work:0,rest:0,step:0,blend:false,run:0,mask:0,alarms:[],events:[],
      path:[],trail:[[p.entry.x,p.entry.y,5,1]],end:'',seen:false,facing:1,walk:0}
  }
  function guest(seed,i){
    const rnd=random(seed+Math.imul(85013,i+1))
    const key=Math.floor(rnd(6)),stop=marks[key]
    const side=i%2===0?-1:1
    const seat=tables[i%4],a=(Math.floor(i/4)%4)*tau/4+.18
    const dine=pt(seat.x+Math.cos(a)*87,seat.y+Math.sin(a)*79)
    const queue=legal(pt(stop.x+rnd(142)-71,stop.y+rnd(70)-35))
    const bench=legal(pt(45+rnd(1110),175+rnd(375)))
    const dance=pt(488+rnd(220),277+rnd(154))
    const nodes=i<16?[[dine,i%2?1:4,58+rnd(52)],[bench,5,13],[queue,poseAt[key],13]]:
      i%3===1?[[dance,3,42+rnd(40)],[bench,1,13],[queue,poseAt[key],20]]:
      [[bench,5,14],[queue,poseAt[key],19],[dine,6,15],[legal(pt(600+side*495,179+rnd(360))),4,11]]
    const segments=[]
    let total=0
    const add=(a,b,pose,duration)=>{
      const len=Math.max(1,Math.round(duration))
      segments.push({a,b,t:total,pose,len,dir:a.x===b.x?side:Math.sign(b.x-a.x)})
      total+=len
    }
    const speed=8+rnd(4.4)
    for(let j=0;j<nodes.length;j++){
      let [p,pose,n]=nodes[j]
      add(p,p,pose,n)
      for(const q of route(p,nodes[(j+1)%nodes.length][0])){
        add(p,q,i%4===0?2:0,dist(p,q)/speed)
        p=q
      }
    }
    return {segments,total,phase:Math.floor(i<16?rnd(nodes[0][2]+42):rnd(total))}
  }
  const allBots=p=>Array.from({length:p.n},(_,i)=>guest(p.seed,i))
  function guard(p,j,t){
    const spot=marks[p.goals[j]]
    const k=Math.floor((p.seed/(j?31:3))%79)
    const side=spot.x>870?-1:spot.x<300?1:p.seed%2?1:-1
    const y=spot.y<300?1:-1
    const x=spot.x+side*(169+Math.sin(t*.064+k)*26)
    const a=spot.y+y*(55+Math.cos(t*.053+k)*52)
    const period=[98,90,82][p.level]
    const q=((t+k)%period)/period
    const watching=q<.48+p.level*.035
    const rot=Math.atan2(spot.y-a,spot.x-x)+(watching?.17*Math.sin(t*.2):side*y*1.97)
    return {x,y:a,rot,range:237+12*p.level,angle:.54,watching,shift:Math.ceil((watching?.48+p.level*.035-q:1-q)*period)}
  }
  function guards(p,t){
    const g=[guard(p,0,t),guard(p,1,t)]
    if(p.level>0)g.push({x:595+390*Math.sin(t*.032),y:367,rot:t*.046,angle:.47,range:196,watching:true})
    if(p.level===2)g.push({x:1032+62*Math.sin(t*.1),y:425,rot:t*.062,angle:.51,range:176,watching:true})
    return g
  }
  function caught(g,h){
    const d=dist(g,h)
    return d<38||(d<g.range&&((h.x-g.x)*Math.cos(g.rot)+(h.y-g.y)*Math.sin(g.rot))>d*Math.cos(g.angle))
  }
  function chaos(p,t){
    const alarms=[...p.alarms]
    const base=72+p.seed%45
    for(let i=base;i<t+1;i+=120)alarms.push(i)
    let at=-100
    for(const a of alarms)if(a<=t&&a>at)at=a
    if(p.training&&!p.script){
      const bell=p.alarms.findLast(tick=>tick<=t&&t-tick<47)
      if(bell!=null)return {age:t-bell,at:bell,kind:0,duration:47,active:true}
    }
    const kind=p.alarms.includes(at)?0:1+((p.seed+Math.floor(at/120))%3)
    return {age:t-at,at,kind,duration:kind?19:31,active:t-at<(kind?19:31)}
  }
  function divert(p){
    if(p.alarms.length>=quota(p)||p.t-(p.alarms.at(-1)??-500)<74)return false
    p.alarms.push(p.t)
    if(p.level<2)p.heat=Math.max(0,p.heat-(p.level===0?43:20))
    return true
  }
  const need=[14,20,9]
  const relay=pt(600,360)
  const delivery=p=>p.side===1&&p.stage===1
  function drop(p){
    const unused=[0,1,2,3,4].filter(i=>!p.goals.includes(i))
    return unused[(p.seed>>>7)%unused.length]
  }
  const quota=p=>p.side?1:2
  const signal=p=>p.scene===2&&!p.script&&p.stage===1&&!p.met&&!delivery(p)
  function tunnel(p,time=p.t){
    const phase=(time+p.seed%32)%96
    return {dark:p.scene===1&&phase>=56,left:Math.ceil(phase>=56?96-phase:56-phase)}
  }
  const hero=p=>{const [x,y]=p.trail.at(-1);return pt(x,y)}
  // The first errand is legal. Let a new player learn the signs in safety.
  const welcome=(p,t=p.t)=>!!p.training&&!p.script&&(!p.events.length||t<=p.events[0]+8)
  const rushing=p=>p.run>[31,30,26][p.level]&&!welcome(p)
  function pace(p){
    if(p.mask||!p.seen||p.heat<36||p.end)return 1
    return p.level===0?.3:p.level===1?.72:1
  }
  function advance(p,dx=0,dy=0){
    if(p.end)return
    p.t++
    let h=hero(p),orig=h
    const key=p.goals[p.stage],goal=marks[key],v=p.stage===2?11:12.6
    if(dx||dy){
      p.path=[];p.blend=false
      const scale=v/Math.hypot(dx,dy)
      h=legal(pt(h.x+dx*scale,h.y+dy*scale))
    }else if(!p.blend&&p.path.length){
      const next=p.path[0],d=dist(h,next)
      h=d<=v?p.path.shift():mix(h,next,v/d)
    }
    const moved=dist(h,orig)>1
    if(Math.abs(h.x-orig.x)>1)p.facing=Math.sign(h.x-orig.x)
    const gs=guards(p,p.t),panic=chaos(p,p.t)
    const dark=tunnel(p).dark
    p.seen=p.t>19&&!welcome(p)&&!dark&&!panic.active&&gs.some(g=>caught(g,h))
    const near=dist(h,goal)<57||dist(h,slot(p,p.stage,0))<30
    const waiting=p.scene===1&&p.stage===1&&!dark
    const job=near&&!moved&&!p.blend&&!waiting&&!signal(p)&&!delivery(p)
    if(delivery(p)){
      p.collect=p.blend&&dist(h,marks[drop(p)])<65?(p.collect||0)+1:0
      if(p.collect>=10){p.side=2;p.mask=22;p.heat=Math.max(0,p.heat-20);p.collect=0}
    }
    if(signal(p)){
      p.knock=p.blend&&dist(h,relay)<90?(p.knock||0)+1:0
      if(p.knock>=10){p.met=p.t;p.mask=28;p.heat=Math.max(0,p.heat-26)}
    }
    p.exposed=p.blend&&p.seen&&p.mask===0
    if(p.blend&&!p.exposed){
      p.rest++;p.run=0;p.heat=Math.max(0,p.heat-3.9)
      if(p.rest>=12)p.mask=Math.max(16,p.mask-1)
    }else{
      p.mask=Math.max(0,p.mask-1)
      p.rest=0
      p.run=moved?p.run+1:0
      // Running attracts attention, but only a guard can catch the player.
      const fast=rushing(p)&&!panic.active&&!dark&&!p.mask?[1.18,1.18,1.7][p.level]:0
      const alert=p.seen&&!p.mask?(job?[6.7,6.9,9.5]:[5.25,5.3,7.8])[p.level]:0
      const cool=panic.active||dark?1.7:[.46,.6,.46][p.level]
      const strain=fast&&p.heat<58?Math.min(58-p.heat,fast):0
      p.heat=clamp(p.heat+(alert?alert+(p.stage===2?1.1:0)+(p.level===0&&p.heat>=60?2.2:0):strain||(fast?0:-cool)),0,100)
    }
    if(job)p.work++
    else if(!near)p.work=0
    let pose=moved?0:job?poseAt[key]:p.blend?(h.x>435&&h.x<766?3:h.y>330?1:4):5
    if(p.heat>=100)p.end='caught'
    else if(p.work>=need[p.stage]){
      p.events.push(p.t);p.work=0;p.stage++;p.run=0
      if(p.stage===3)p.end='escaped'
      else if(p.training&&p.stage===1)p.heat=0
      else p.heat=clamp(p.heat+(panic.active?0:[24,10,14][p.level]),0,p.level===0?72:92)
    }
    if(!p.end&&p.t>=p.limit)p.end='timeout'
    p.trail.push([Math.round(h.x),Math.round(h.y),pose,p.facing])
  }
  function normal(b,time,i){
    const at=(time+b.phase)%b.total
    const s=b.segments.find(s=>s.t+s.len>at)||b.segments[0]
    const p=mix(s.a,s.b,(at-s.t)/s.len)
    return [Math.round(p.x),Math.round(p.y),s.pose,s.dir]
  }
  function slot(p,j,index){
    const g=marks[p.goals[j]],a=(index+(Math.floor(p.seed/(j*11+19))%4))%4
    const ox=[-80,-25,26,81][a],oy=[23,-18,25,-19][a]
    return pt(g.x+ox,g.y+(g.y>300?-oy:oy))
  }
  function crew(p){
    const ids=Array.from({length:p.n},(_,i)=>i).filter(i=>i!==p.actor)
    const rnd=random(p.seed^177604)
    for(let i=ids.length-1;i>0;i--){const j=Math.floor(rnd(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
    return [p.actor,...ids.slice(0,8)]
  }
  // Several orders are served simultaneously. Distinct groups overlap at the
  // two counters. Their members follow the same walk and service choreography.
  // The station seats and aisle lanes are independently shuffled. Four diners
  // appear in both photos. Three match the witness, but only one fits all three.
  // A witness remembers an ordered sequence, never a suspect number.
  // Negative poses mean a tray held to the left or right of the body.
  function beats(p){
    const pool=[[2,6,4,1],[3,8,7],[-1,-2]]
    const r=random(p.seed^0xb5da47ab)
    const kind=p.rule,three=kind>=5
    const types=kind>=8?[0,1,2]:Array(three?3:2).fill((kind-2)%3)
    if(kind>=8)types.push(...types.splice(0,Math.floor(r(3))))
    const offsets=three?[-9,0,9]:[-7,7]
    let last
    return types.map((type,i)=>{
      const choices=pool[type],options=choices.filter(v=>v!==last||type===2&&three&&i===2)
      const target=last=options[Math.floor(r(options.length))]
      const other=choices.filter(v=>v!==target)
      return {offset:offsets[i],target,alt:other[Math.floor(r(other.length))]}
    })
  }
  function matches(a,pose){
    return pose<0?a.pose===2&&a.dir===(pose===-1?-1:1):a.pose===pose
  }
  function witness(p){
    if(!p.script||!p.events[0])return null
    if(p.rule)return {t:p.events[0]+96,beats:beats(p)}
    if(!p.scene)return null
    const t=p.events[0]+96,dir=p.seed&64?1:-1,carrying=!!(p.seed&2048)
    return {t,dir,carrying,prop:p.scene===1?2:6}
  }
  function crossing(p,bots){
    const ids=crew(p),rnd=random(p.seed^309515)
    const shuffle=arr=>{
      for(let j=arr.length-1;j>0;j--){const k=Math.floor(rnd(j+1));[arr[j],arr[k]]=[arr[k],arr[j]]}
      return arr
    }
    const tracks=ids.map(i=>[normal(bots[i],0,i)])
    const events=[]
    function leg(stops,length,hold){
      tracks.forEach((track,k)=>{
        const z=stops[k]
        const [x,y,,d]=track.at(-1),start=pt(x,y)
        let last=start,total=0
        const parts=route(start,z).map(next=>{
          const n=dist(last,next);total+=n;last=next;return {n,next}
        })
        const count=Math.min(length,Math.max(1,Math.ceil(total/(9+rnd(2.8)))))
        const before=Math.floor(rnd(length-count+1))
        const idle=(a,b,dir,pose,n)=>{for(let i=0;i<n;i++)track.push([a,b,pose,dir])}
        idle(x,y,d,track.at(-1)[2],before)
        let i=0,done=0,dir=d;last=start
        for(let tick=1;tick<=count;tick++){
          const len=total*tick/count
          while(i+1<parts.length&&done+parts[i].n<len){done+=parts[i].n;last=parts[i++].next}
          const {next,n}=parts[i],a=mix(last,next,(len-done)/(n||1))
          if(Math.abs(next.x-last.x)>1)dir=Math.sign(next.x-last.x)
          track.push([Math.round(a.x),Math.round(a.y),0,dir])
        }
        idle(z.x,z.y,dir,z.pose,length-count-before+hold)
      })
    }
    function photo(j,group){
      shuffle(group)
      const aim=marks[p.goals[j]]
      const stops=tracks.map((_,k)=>{
        const ix=group.indexOf(k)
        if(ix<0)return {x:426+Math.round(rnd(346)),y:222+Math.round(rnd(240)),pose:5}
        return {...(j===2?slot(p,j,ix):pt(aim.x+(ix%3-1)*72+Math.round(rnd(12)-6),aim.y+(ix<3?-30:30)+Math.round(rnd(9)-4))),pose:poseAt[p.goals[j]]}
      })
      let hold=need[j]
      const duration=j===1?82:100
      if(p.scene===1&&j===1){
        while(true){
          const cover=tunnel(p,tracks[0].length-1+duration+hold)
          if(cover.dark&&cover.left<=21)break
          hold++
        }
      }
      leg(stops,duration,hold)
      events.push(tracks[0].length-1)
    }
    photo(0,[0,1,2,3,4,5])
    const clue=witness({...p,script:true,events})
    const lanes=shuffle(p.rule?[252,306,359,410,460,513]:[191,260,329,398,467,536])
    // One extra actor fits each photo plus every beat. Four match the two
    // photos, and every single beat can be omitted to admit a false match.
    const changes=clue.beats
    const masks=changes?.length===3?[0,1,2,4]:[0,1,2,3]
    const columns=shuffle([-95,-58,-23,21,64,96])
    // Keep alternating positions clear of the neighbouring dancer.
    if(changes){
      const staggered=[-94,58,-53,24,-24,97]
      const mirror=rnd()<.5?-1:1
      lanes.forEach((y,i)=>{columns[i]=staggered[[252,306,359,410,460,513].indexOf(y)]*mirror})
    }
    const paths=tracks.map((_,k)=>{
      const i=[0,1,2,3,4,6].indexOf(k)
      if(i<0)return {x:k===5?145:1050,y:k===7?220:480,pose:1}
      if(changes)return {x:600+columns[i],y:lanes[i],pose:5,dir:columns[i]>0?-1:1}
      const dir=clue.dir*(k===2||k===3?-1:1)
      const carrying=clue.carrying!==(k===1||k===3)
      return {x:600-dir*128,y:lanes[i],pose:carrying?clue.prop:0,dir}
    })
    leg(paths,80,0)
    tracks.forEach((track,k)=>{
      const {x,y,dir,pose}=paths[k]
      for(let t=1;t<=32;t++){
        if(!changes||!dir){track.push([x+(dir||0)*t*8,y,pose,dir||1]);continue}
        const j=changes.findIndex(s=>Math.abs(t-16-s.offset)<=(changes.length===2?5:3))
        if(j<0){track.push([x,y,5,dir]);continue}
        const step=changes[j],move=masks[k]&(1<<j)?step.alt:step.target
        track.push([x,y,move<0?2:move,move<0?(move===-1?-1:1):dir])
      }
    })
    photo(1,[0,1,2,3,6,7])
    photo(2,[0,3,7,8])
    tracks.forEach((track,k)=>{bots[ids[k]].ticket=track})
    return {events,trail:tracks[0]}
  }
  function sequence(p,bots){
    if(p.scene||p.rule)return crossing(p,bots)
    const ids=crew(p),rnd=random(p.seed^87134)
    const group=[[0,1,2,3],[0,4,5,6],[0,7,8,1]]
    const tracks=ids.map(i=>[normal(bots[i],0,i)])
    const events=[]
    for(let j=0;j<3;j++){
      const plans=tracks.map((track,k)=>{
        const [x,y]=track.at(-1),seat=group[j].indexOf(k)
        const z=seat>=0?slot(p,j,seat):legal(pt(246+rnd(710),252+rnd(220)))
        const path=route(pt(x,y),z)
        const steps=[]
        let last=pt(x,y)
        for(const dest of path){
          const len=Math.ceil(dist(last,dest)/(9.1+rnd(3.5)))
          for(let i=1;i<=len;i++){
            const point=mix(last,dest,i/len)
            steps.push([Math.round(point.x),Math.round(point.y),0,dest.x<last.x?-1:1])
          }
          last=dest
        }
        return {steps,pose:seat>=0?poseAt[p.goals[j]]:1+Math.floor(rnd(4))}
      })
      const span=Math.max(...plans.map(a=>a.steps.length))+20+Math.floor(rnd(10))
      tracks.forEach((track,k)=>{
        const {steps,pose}=plans[k]
        const before=Math.floor((span-steps.length)*(.25+rnd(.71)))
        const [x,y,,dir]=track.at(-1)
        for(let i=0;i<before;i++)track.push([x,y,i<8?track.at(-1)[2]:i<26?5:1,dir])
        track.push(...steps)
        const [u,v,,d]=track.at(-1)
        for(let i=0;i<span-before-steps.length+need[j];i++)track.push([u,v,pose,d])
      })
      events.push(tracks[0].length-1)
    }
    tracks.forEach((track,k)=>{bots[ids[k]].ticket=track})
    return {events,trail:tracks[0]}
  }
  function mystery(seed,level,scene=0,rule=0){
    // Check what an observer can actually see, with extra margin around the
    // yellow frame. Only newly generated solo games are sampled here. Saved
    // films continue to use the original crowd and timing, frame for frame.
    for(let n=0;n<16;n++,seed=(Math.imul(seed,1664525)+1013904223)>>>0){
      const p=start(seed,level,scene),bots=allBots(p)
      if(rule)p.rule=rule
      Object.assign(p,sequence(p,bots),{script:true,end:'escaped',stage:3})
      p.t=p.trail.length-1
      const groups=p.events.slice(0,2).map((time,j)=>{
        const station=p.goals[j],z=marks[station]
        return people(p,bots,time).filter(a=>a.pose===poseAt[station]&&
          Math.abs(a.x-z.x)<142&&Math.abs(a.y-z.y)<111).map(a=>a.i)
      })
      if(scene||rule){
        const both=groups[0].filter(i=>groups[1].includes(i))
        if(both.length!==4||!both.includes(p.actor))continue
        const clue=witness(p)
        if(rule){
          const samples=clue.beats.map(s=>people(p,bots,clue.t+s.offset).filter(a=>
            Math.abs(a.x-600)<150&&matches(a,s.target)).map(a=>a.i))
          const seen=groups.map(g=>g.filter(i=>samples.every(a=>a.includes(i))))
          const complete=both.filter(i=>samples.every(a=>a.includes(i)))
          if(complete.length===1&&complete[0]===p.actor&&seen.every(g=>g.length>=2)&&
            samples.every((_,k)=>both.filter(i=>samples.every((a,j)=>j===k||a.includes(i))).length>=2))return p
          continue
        }
        const a=people(p,bots,clue.t-10),b=people(p,bots,clue.t+10)
        const seen=a.filter(c=>Math.abs(c.x-600)<160&&Math.sign(b[c.i].x-c.x)===clue.dir&&
          c.pose===(clue.carrying?clue.prop:0)&&b[c.i].pose===c.pose).map(c=>c.i)
        if(seen.includes(p.actor)&&groups.every(g=>g.filter(i=>seen.includes(i)).length>=2)&&
          both.filter(i=>seen.includes(i)).length===1)return p
        continue
      }
      if(groups.every(g=>g.length>=3&&g.includes(p.actor))&&groups[0].every(i=>i===p.actor||!groups[1].includes(i)))return p
    }
    // A fixed case per level keeps startup bounded for pathological seeds.
    const p=start(5340201,level,scene)
    if(rule)p.rule=rule
    Object.assign(p,sequence(p,allBots(p)),{script:true,end:'escaped',stage:3})
    p.t=p.trail.length-1
    return p
  }
  function crowd(p){
    const b=allBots(p)
    if(p.script)sequence(p,b)
    else if(p.trail)crew(p).slice(1,7).forEach((id,i)=>{b[id].station=[Math.floor(i/2),i%2+1]})
    return b
  }
  function partner(p,b,time){
    const [j,index]=b.station,seat=slot(p,j,index)
    const t=(time+b.phase)%63
    const f=Math.max(0,Math.sin((t-22)/41*Math.PI))
    const pose=poseAt[p.goals[j]]
    return [seat.x+f*(index===1?-13:34),seat.y+f*(seat.y>300?-84:84),t>22?2:pose,index===1?1:-1]
  }
  function people(p,bots,time,extra=[]){
    const sample=Math.floor(time),alpha=time-sample
    const e=chaos({...p,alarms:p.alarms.concat(extra)},time)
    const arr=bots.map((b,i)=>{
      const track=b.ticket
      const a=track?track[Math.min(sample,track.length-1)]:b.station?partner(p,b,time):normal(b,time,i)
      const next=track?track[Math.min(sample+1,track.length-1)]:a
      const q=pt(a[0]+(next[0]-a[0])*alpha,a[1]+(next[1]-a[1])*alpha)
      let pose=a[2]
      if(e.active&&!track&&(i*3+p.seed)%5!==0){
        const f=Math.sin(Math.PI*e.age/e.duration)
        q.x+=Math.sign(q.x-600)*29*f
        q.y+=Math.cos(i*2)*21*f
        pose=e.age<7?7:8
      }
      return {...q,i,pose,dir:a[3],service:!!(track||b.station)}
    })
    if(p.trail){
      const a=p.trail[Math.min(sample,p.trail.length-1)],b=p.trail[Math.min(sample+1,p.trail.length-1)]
      arr[p.actor]={x:a[0]+alpha*(b[0]-a[0]),y:a[1]+alpha*(b[1]-a[1]),i:p.actor,pose:a[2],dir:a[3]}
    }
    // Restore spacing around the tables without changing the recorded route.
    for(let rep=0;rep<4;rep++)for(let i=0;i<arr.length;i++){
      const a=arr[i]
      for(let j=0;j<i;j++){
        const b=arr[j],x=a.x-b.x,y=(a.y-b.y)*.93
        if(Math.abs(x)>54||Math.abs(y)>54)continue
        const d=Math.hypot(x,y)||.1
        if(d>=54)continue
        const k=(54-d)/d*.5
        const fa=i===p.actor||a.service,fb=j===p.actor||b.service
        const m=fa&&!fb?0:fb&&!fa?2:1
        a.x+=x*k*m;a.y+=y*k*m;b.x-=x*k*(2-m);b.y-=y*k*(2-m)
      }
      if(i!==p.actor)Object.assign(a,legal(a))
    }
    return arr
  }
  // Four bytes per sample, independent of the display width. No user or device fields.
  function pack(p){
    const data=new Uint8Array(p.trail.length*4)
    p.trail.forEach(([x,y,pose,d],i)=>{
      data.set([x>>4,(x&15)*16+(y>>8),y&255,pose*2+(d===1?1:0)],i*4)
    })
    return {v:1,...(p.training&&!p.script?{training:true}:{}),...(p.rule?{rule:p.rule}:{}),...(p.scene?{scene:p.scene,met:p.met||0}:{}),script:!!p.script,seed:p.seed,level:p.level,events:p.events,alarms:p.alarms,end:p.end,frames:btoa(String.fromCharCode(...data))}
  }
  function unpack(q){
    if(!q||q.v!==1||!counts[q.level]||!Number.isInteger(q.level)||!Number.isInteger(q.seed)||typeof q.frames!=='string'||q.frames.length>7200)return null
    if(q.scene!=null&&![0,1,2].includes(q.scene))return null
    const p=start(q.seed,q.level,q.scene||0)
    p.training=q.level===0&&q.training===true
    if(q.rule!==undefined){
      if(!Number.isInteger(q.rule)||q.rule<2||q.rule>8||q.script!==true)return null
      p.rule=q.rule
    }
    const raw=atob(q.frames)
    if(raw.length<8||raw.length%4)return null
    p.trail=[]
    for(let i=0;i<raw.length;i+=4){
      const a=raw.charCodeAt(i),b=raw.charCodeAt(i+1),c=raw.charCodeAt(i+2),d=raw.charCodeAt(i+3)
      const x=a*16+(b>>4),y=(b&15)*256+c
      if(x<20||x>1180||y<130||y>580||d>=poses.length*2)return null
      p.trail.push([x,y,d>>1,d%2?1:-1])
    }
    p.t=p.trail.length-1
    if(q.scene===2&&Number.isInteger(q.met)&&q.met>0&&q.met<=p.t)p.met=q.met
    for(const k of ['events','alarms']){
      if(!Array.isArray(q[k])||q[k].length>3||!q[k].every((x,i)=>Number.isInteger(x)&&x>=0&&x<=p.t&&(!i||x>q[k][i-1])))return null
      p[k]=q[k]
    }
    p.end=['caught','escaped','timeout'].includes(q.end)?q.end:''
    p.stage=p.events.length;p.script=q.script===true
    return p
  }
  return {W,H,pace,welcome,rushing,delivery,drop,quota,plan,beats,matches,tunnel,relay,signal,witness,counts,times,poseAt,marks,tables,dist,pt,mix,clamp,random,slot,crowd,route,start,mystery,advance,divert,guards,chaos,hero,need,people,pack,unpack}
})()
