const Rules = (()=>{
  const total = list=>list.reduce((a,b)=>a+b,0);
  const range = n=>Array.from({length:n},(_,i)=>i);
  const clamp = (n,a,b)=>Math.max(a,Math.min(n,b));
  const blank = n=>Array(n).fill(0);
  const gifts=[0,0,1,2,0,1,3,2,1,3];
  function fresh(){
    return {day:1,traded:0,coins:120,fame:0,goodwill:0,research:8,combo:0,record:0,score:0,
      recipe:range(8).map(()=>1),best:blank(80),love:blank(24),visits:blank(24),
      pantry:[2,2,2,1],decor:blank(50),installed:Array(10).fill(-1),recruits:blank(6),
      partners:blank(18),expanded:false,night:null,ending:-1};
  }
  function pair(day){
    const d=(day-1)%30, i=d%18;
    return {i,a:i<12?2*i:i-12,b:i<12?2*i+1:i};
  }
  const sky=day=>day%7===0?5:(day*3+Math.floor(day/4)+2)%5;
  const weatherBonus=(day,family)=>[[0,7],[2,5],[3,6],[0,5],[1,7],[4,6]][sky(day)].includes(family);
  const offer=day=>(day-1+Math.floor((day-1)/5)*2)%5;
  const buff=(s,i)=>s.night?.buff===i;
  const count=(s,variant)=>s.installed.filter(v=>v===variant).length;
  const bookCost=(s,f)=>s.recipe[f]+(s.recipe[f]>=7?4:0);
  function learn(s,f){
    if(s.recipe[f]>=9||s.research<bookCost(s,f))return false;
    s.research-=bookCost(s,f);s.recipe[f]++;return true;
  }
  const price=(s,i)=>Math.round(([6,7,9,13][i]+(s.day*2+3*i)%5)*(buff(s,9)?.5:1));
  const decorPrice=k=>20+Math.floor(k/10)*15+k%10*3;
  function buy(s,item,i){
    if(item==="decor"&&s.decor[i]){
      s.installed[i%10]=s.installed[i%10]===Math.floor(i/10)?-1:Math.floor(i/10);
      return true;
    }
    const cost=item==="decor"?decorPrice(i):item==="crew"?crew[i][3]:item==="spice"?price(s,i):180;
    if(s.coins<cost)return false;
    if(item==="expand"){
      if(s.expanded)return false;
      s.expanded=true;
    }else if(item==="crew"){
      if(s.recruits[i])return false;
      s.recruits[i]=1;
    }else if(item==="decor"){
      s.decor[i]=1;s.installed[i%10]=Math.floor(i/10);
    }else if(item==="spice")s.pantry[i]++;
    else return false;
    s.coins-=cost;
    return true;
  }
  function start(s,choice){
    if(s.night||s.ending>=0)return false;
    const day=s.day,p=pair(day),effect=2*offer(day)+choice;
    if(effect===2)s.pantry=s.pantry.map(n=>n+1);
    if(effect===3)s.coins+=24;
    if(effect===4)s.research+=7;
    if(effect===8)s.fame+=4;
    if(!choice)s.goodwill++;
    s.pantry[day%4]+=1+s.recruits[3];
    const nightOwl=day%3===0;
    const line=[p.a,p.b], amount=3+Number(nightOwl)+Number(s.expanded)+Number(effect===6)+Number(sky(day)===5);
    const draft=range(24).filter(g=>!line.includes(g));
    let order=g=>s.visits[g]*31+(g*11+13*day)%29;
    draft.sort((a,b)=>order(a)-order(b));
    if(day===1)line.push(2);
    for(const g of draft)if(line.length<amount&&!line.includes(g))line.push(g);
    s.night={buff:effect,pair:p.i,relay:0,earned:0,reviews:0,total:line.length,seats:line.map((id,i)=>{
      const family=patrons[id][1],r=s.recipe[family],hidden=nightOwl&&i===line.length-1;
      let level=(day+i*3)%r+1;
      if(day===1)level=0;
      return {id,family,level:hidden?r:level,hidden,patience:2+count(s,1),done:false};
    })};
    return true;
  }
  function available(s,guest){
    return s.night?.seats.filter(g=>!g.done).slice(0,3).includes(guest);
  }
  function reward(s,g,r,spice,percent){
    if(!available(s,g)||r<0||r>s.recipe[g.family]||spice>=0&&!s.pantry[spice])return;
    const night=s.night,id=g.id,f=g.family,match=r===g.level;
    const seasoning=spice>=0&&gifts[r]===spice;
    if(spice>=0)s.pantry[spice]--;
    const points=clamp(percent+(seasoning?15:spice>=0?6:0)+count(s,2)*2,0,100);
    const stars=points>=83?3:points>=57?2:points>=25||s.recruits[4]?1:0;
    const affection=(stars>=2?2:stars)+Number(match&&stars>0)+s.recruits[2]+Number(buff(s,0))+Number(count(s,3)>=2);
    const happy=g.patience>0;
    s.combo=stars>=2?s.combo+1:0;
    s.record=Math.max(s.record,s.combo);
    let pay=5+(match?r:Math.min(r,g.level))*2+stars*(6+s.recruits[0]*2)+count(s,0)*2;
    let tips=(match?6:0)+(seasoning?10:0)+(happy?6:0)+(weatherBonus(s.day,f)?6:0)
      +Math.min(s.combo,8)*(1+s.recruits[5])+(buff(s,1)?6:buff(s,5)?10:0);
    if(stars===0)tips=0;
    const lucky=g.hidden&&stars===3;
    if(lucky)tips+=42;
    // Tonight's postcard pair pays extra for two consecutive, accurate orders.
    // A relay of -1 has ended, 1 is waiting on the partner and 2 is complete.
    const relay=night.relay??(night.seats.slice(0,2).some(other=>other.done)?-1:0),partner=night.seats.indexOf(g)<2;
    const qualifies=partner&&match&&stars>=2;
    const linked=relay===1&&qualifies;
    if(relay===1)night.relay=linked?2:-1;
    else if(!relay&&partner)night.relay=qualifies?1:-1;
    if(linked)tips+=12;
    pay+=tips;
    let xp=2+stars+Number(buff(s,4))+Math.floor(count(s,4)/2);
    if(!s.best[f*10+r]&&stars>0)xp+=2;
    const gift= Math.floor(Math.min(20,s.love[id]+affection)/8)>Math.floor(s.love[id]/8);
    if(gift){s.pantry[id%4]+=2;xp+=2}
    if(lucky)xp+=7;
    if(linked)xp+=4;
    s.research+=xp;s.coins+=pay;s.visits[id]++;
    s.love[id]=Math.min(20,s.love[id]+affection);
    s.best[f*10+r]=Math.max(stars,s.best[f*10+r]);
    s.fame+=stars;
    s.score+=Math.round(points)*(1+r)+stars*100+tips;
    night.reviews+=stars;night.earned+=pay;
    const current=night.seats.filter(g=>!g.done).slice(0,3);
    current.forEach(other=>{if(other!==g)other.patience=Math.max(0,other.patience-1)});
    g.done=true;
    return {pay,xp,affection,stars,points,match,tips,seasoning,lucky,gift,linked};
  }
  function outcome(s){
    if(s.recipe.every(n=>n===9)&&s.best.filter(n=>n===3).length>=24)return 2;
    if(s.goodwill>=16&&s.love.filter(n=>n>=7).length>=12)return 0;
    if(s.coins>=1600&&s.expanded)return 1;
    return 3;
  }
  function finish(s){
    const n=s.night;
    if(!n||!n.seats.every(g=>g.done))return false;
    if(!s.partners[n.pair])s.research+=3;
    s.partners[n.pair]=1;

    if(s.day===30)s.ending=outcome(s);
    s.day++;
    s.night=null;
    return true;
  }
  function rank(s){return Math.max(1,100-Math.floor((s.fame+total(s.love)*.5+total(s.decor)*2)/5))}
  function trade(s,i){
    if(s.traded===s.day)return false;
    const j=s.day%4;
    if(i===0&&s.pantry[j]>=2){
      s.pantry[j]-=2;s.research+=5;
    }else if(i===1&&s.coins>=36){
      s.coins-=36;
      for(let k=0;k<6;k++)s.pantry[(s.day+3*k*k)%4]++;
    }else if(i===2&&s.research>=5){
      s.research-=5;s.coins+=60;
    }else return false;
    s.traded=s.day;
    return true;
  }
  return {trade,fresh,pair,sky,weatherBonus,offer,count,bookCost,learn,price,decorPrice,buy,start,available,reward,outcome,finish,rank,gifts,clamp,range,total,buff};
})();
