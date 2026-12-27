"use strict";
// The tournament never reads a campaign slot. Every player gets the same three
// tickets, even with a new save. Cycle each family through all ten recipes.
const Cup=(()=>{
  const today=(time=Date.now())=>Math.floor(time/86400000);
  const deck=[0,3,6,1,4,7,2,5];
  const ranks=[0,150,225,300];
  const names=["Rookie|新秀|新人","Bronze|铜牌|銅賞","Silver|银牌|銀賞","Gold|金牌|金賞"];
  function order(day,slot){
    const ticket=day*3+slot,cycle=Math.floor(ticket/8),family=deck[ticket%8];
    const judges=Rules.range(patrons.length).filter(i=>patrons[i][1]===family);
    const id=judges[(cycle+family)%judges.length],level=(cycle*7+family*3)%10;
    return {family,id,level,seed:ticket*13+level*5};
  }
  function start(record,day=today()){
    if(record?.day===day)return record;
    return {
      day,best:0,record:record?.record??0,
      medals:record?.medals||[0,0,0,0],pins:record?.pins||Array(24).fill(false),
      scores:[null,null,null],flame:-1
    };
  }
  const score=state=>state.scores.reduce((sum,r)=>sum+(r?.points||0),0);
  const rank=points=>ranks.reduce((i,v,j)=>points>=v?j:i,0);
  const complete=state=>state.scores.every(Boolean);
  function retry(state){
    if(!complete(state))return false;
    state.scores=[null,null,null];state.flame=-1;
    return true;
  }
  function serve(state,slot,quality,flame){
    if(!Number.isInteger(slot)||slot<0||slot>=3||state.scores[slot]||
      !Number.isInteger(quality)||quality<0||quality>100||flame&&state.flame!==-1)return;
    const {id}=order(state.day,slot);
    if(flame)state.flame=slot;
    const points=flame?(quality>=70?quality*2:0):quality;
    const pin=quality>=83&&!state.pins[id];
    if(pin)state.pins[id]=true;
    state.scores[slot]={points,quality};
    const sum=score(state),done=complete(state),best=done&&sum>state.best;
    if(best){
      const before=rank(state.best),after=rank(sum);
      if(after>before){
        if(before)state.medals[before]--;
        state.medals[after]++;
      }
      state.best=sum;
      state.record=Math.max(state.record,sum);
    }
    return {pin,points,done,best,sum};
  }
  return {today,order,start,serve,retry,score,rank,complete,names,ranks};
})();
