// The kitchen runs entirely on the local simulation clock. Results do not depend on display refresh.
const Kitchen=(()=>{
  const {clamp,range}=Rules;
  const beats=[1.5,2.4,3.3,3.9,4.8,5.7,6.3,7.2];
  function create(family,level,assist,seed,tournament=false){
    const scale=(1+.023*level)*assist, n=[1,5,8,4,4,6,8,7][family];
    // Keep all cues and scoring in the same seeded timeline.
    let state=(seed*314159+level*1009+17)>>>0;
    const rng=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0) / 4294967296);
    function shuffled(items){
      for(let i=items.length-1;i>0;i--){
        const j=Math.floor(rng()*(i+1));
        [items[i],items[j]]=[items[j],items[i]];
      }
      return items;
    }
    const varied=tournament||level>1;
    const pattern=shuffled([0,0,0,0,1,1,1,1]);
    const times=varied?beats.map((n,i)=>i===0||i===7?n:n+.21*(rng()-.5)):beats;
    const cuts=[.2,.6,.4,.8],pours=[.55,.83,.63,.75],lanes=[0,1,2];
    if(varied){shuffled(cuts);shuffled(pours);shuffled(lanes)}
    return {family,level,seed,scale,n,ready:false,time:0,heat:.2,progress:0,quality:0,offset:0,cool:0,
      stack:[0],drops:[],next:0,held:false,flash:0,mark:null,completed:false,hits:[],pattern,armed:false,
      beats:times,cuts,pours,lanes,focusLeft:0,focusUsed:false,chain:0,longest:0};
  }
  const target=m=>.60+.145*Math.sin(1.7*m.time+m.level*.46);
  const layer=m=>clamp(Math.sin(m.time*2.7+m.next*1.78)*210,-208,208);
  const knife=m=>.5+.48*Math.sin(m.time*2.5-1.5);
  const cut=m=>m.cuts[m.next%4];
  const pour=m=>m.pours[m.next%4];
  const dumpling=m=>m.lanes[[1,0,2,1,2,0,2][(m.next+m.seed)%7]];
  const flip=(m,i)=>(m.time-m.offset)/([3.2,4.34,5.48][(i+m.seed+Math.floor(m.next/3))%3]);
  function rating(error,forgiveness=.2){return clamp(130-Math.abs(error)/forgiveness*100,0,100)}
  function mark(m,n,miss="LATE|晚了|遅い"){
    m.miss=miss;
    m.flash=.36;m.mark=Math.round(n);m.hits.push(n);m.next++;
    m.chain=m.mark>=83?m.chain+1:0;
    m.longest=Math.max(m.longest,m.chain);
    if(m.next===m.n)m.completed=true;
  }
  function input(m,lane,down){
    if(m.completed)return;
    if(!down){
      if(m.held&&m.family===4&&m.armed){
        mark(m,rating(m.progress-pour(m),.17),m.progress<pour(m)?"MORE|再加点|もう少し":"LESS|少一点|少なめ");
        m.armed=false;m.progress=0;m.cool=.15;m.offset=m.time;
      }
      m.held=false;return;
    }
    if(!m.ready){
      m.ready=true;
      if(m.family!==0&&m.family!==4)return;
    }
    if(m.cool>0)return;
    m.held=true;
    m.cool=.095;
    const f=m.family;
    if(f===1){
      const last=m.stack.at(-1), dx=layer(m)-last;
      m.stack.push(last+clamp(dx,-84,84));
      mark(m,rating(dx,123),dx<0?"←  LEFT|偏左|左ずれ":"RIGHT  →|偏右|右ずれ");
      m.offset=m.time;m.cool=.28;
    }else if(f===2){
      const d=m.time-m.beats[m.next];
      if(d<-.4){m.flash=.31;m.mark=0;m.miss="EARLY|早了|早い";return}
      mark(m,rating(d,.3),d<0?"EARLY|早了|早い":undefined);
    }else if(f===3){
      mark(m,rating(knife(m)-cut(m),.125),knife(m)<cut(m)?"←  LEFT|偏左|左ずれ":"RIGHT  →|偏右|右ずれ");
      m.offset=m.time;m.cool=.25;
    }else if(f===4){
      m.armed=true;
    }else if(f===5){
      if(!m.drops[lane]&&lane>=0&&lane<3){
        m.drops[lane]=true;
        mark(m,rating(flip(m,lane)-.74,.25),flip(m,lane)<.74?"EARLY|早了|早い":undefined);
        if(m.next%3===0){m.drops=[];m.offset=m.time}
      }
    }else if(f===6){
      mark(m,m.pattern[m.next]===lane?100:0,"MISS|按错|ミス");m.offset=m.time;
    }else if(f===7){
      mark(m,lane===dumpling(m)?rating(Math.max(0,.38-(m.time-m.offset)),.28):0,lane===dumpling(m)?"EARLY|早了|早い":"MISS|按错|ミス");
      m.offset=m.time;m.cool=.22;
    }
  }
  function focus(m){
    if(!m.ready||m.completed||m.focusUsed)return false;
    m.focusUsed=true;m.focusLeft=2;
    return true;
  }
  function step(m,delta){
    if(!m.ready||m.completed)return;
    const slowed=Math.min(m.focusLeft,delta);
    m.focusLeft-=slowed;
    const dt=(delta-slowed*.55)*m.scale;
    m.time+=dt;m.flash=Math.max(0,m.flash-dt);m.cool=Math.max(0,m.cool-dt);
    const f=m.family,lap=m.time-m.offset;
    if(f===0){
      m.heat=clamp(m.heat+dt*(m.held?.64:-.41),0,1);
      m.quality+=rating(m.heat-target(m),.27)*dt;
      if(m.time>=6)mark(m,Math.min(100,m.quality/5.4),"OOPS!|哎呀！|あっ！");
    }else if(f===4){
      if(m.armed)m.progress+=dt*.66;
      if(m.progress>1.01||lap>5){
        m.progress=0;m.offset=m.time;m.armed=false;mark(m,0);
      }
    }else if(f===5){
      // Resolve at most one timeout per step, even when a frame was slow.
      for(let i=0;i<3;i++)if(!m.drops[i]&&flip(m,i)>=1.02){
        m.drops[i]=true;
        mark(m,0);
        if(m.next%3===0){m.drops=[];m.offset=m.time}
        break;
      }
    }else if(f===2){
      if(m.time>m.beats[m.next]+.38)mark(m,0);
    }else if(lap>[0,3.45,0,3.4,0,0,1.45,1.4][f]){
      if(f===1)m.stack.push(m.stack.at(-1));
      mark(m,0);m.offset=m.time;
    }
  }
  function grade(m){return Math.round(Rules.total(m.hits)/m.n)}
  function timer(m){
    return clamp(m.family===0?m.time/6:m.family===2?m.time/7.58:m.family===5?m.next/m.n:
      (m.next+(m.time-m.offset)/[6,3.45,7.58,3.4,5,0,1.45,1.4][m.family])/m.n,0,1);
  }
  return {create,beats,input,focus,step,timer,grade,target,layer,knife,cut,pour,flip,dumpling};
})();
