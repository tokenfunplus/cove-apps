const Basket = (() => {
  const empty = () => Array.from({length:6},(_,index)=>({week:index+1,grams:null,reason:'',status:'pending'}));
  const fixture = () => ({category:'Leafy greens',trial:'Buy one smaller bag of spinach.',changed:false,
    weeks:[420,380,280,360,250,310].map((grams,i)=>({week:i+1,grams,status:'measured',reason:i<2?'Bought too much':'Left over'}))});
  const known = week => (week.status==='zero' && week.grams===0) ||
    (week.status==='measured' && typeof week.grams==='number' && week.grams>0 && week.grams<=1000000);
  const baselineReady = weeks => weeks.length===6 && weeks.slice(0,2).every(known);
  const display = n => Number(n.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2});
  function compare(plan) {
    const {weeks,trial,changed}=plan;
    const measured=weeks.filter(known).length;
    if (changed) return {measured,reason:'Household changed. Keep the six totals separate.'};
    if (weeks.length!==6 || measured!==6) return {measured,reason:'Compare after six measured weeks. A blank week stays unknown.'};
    if (!trial.trim()) return {measured,reason:'Record the change you tried before comparing.'};
    const average=rows=>rows.reduce((sum,row)=>sum+row.grams,0)/rows.length;
    const before=average(weeks.slice(0,2)), after=average(weeks.slice(2));
    const delta=after-before;
    const label=before===0 ? (delta>0?'+':'')+display(delta)+' g/week' :
      delta===0 ? 'No change' : display(Math.abs(100*delta/before))+'% '+(delta<0?'less':'more');
    return {measured,before,after,delta,label};
  }
  function parseSpeech(value) {
    const hits=[...value.matchAll(/(?:^|[^0-9.,+-])(\d+(?:\.\d{1,2})?)\s*(?:g|grams?)\b/gi)];
    if (hits.length!==1) return {};
    const number=Number(hits[0][1]);
    if (number<=0 || number>1000000) return {};
    const reason = /too much|overbought/i.test(value) ? 'Bought too much' :
      /spoiled|went bad/i.test(value) ? 'Spoiled' : /leftover|left over/i.test(value) ? 'Left over' : '';
    return {grams:number,reason};
  }
  function summary(plan) {
    const stats=compare(plan);
    return plan.category+' · '+plan.weeks.map(w=>'W'+w.week+' '+(known(w)?w.grams+' g':w.status)).join(', ')+
      '. Change: '+(plan.trial || 'undecided')+'. '+(stats.label || stats.reason)+' What should I try next time I shop?';
  }
  function csv(plan) {
    const quote = value => {
      const str=String(value??'').replaceAll('"','""');
      return '"'+(/^\s*[=+@-]/.test(str)?"'":'')+str+'"';
    };
    return ['week,category,grams,reason,status,trial,household_changed',...plan.weeks.map(w=>
      [w.week,plan.category,w.grams,w.reason,w.status,w.week>2?plan.trial:'',plan.changed].map(quote).join(','))].join('\r\n');
  }
  const insert='INSERT INTO runs(run,revision,token,category,trial,changed,weeks) VALUES(?,?,?,?,?,?,?) ON CONFLICT(token) DO NOTHING';
  const params = (plan,token)=>[plan.run,plan.revision+1,token,plan.category,plan.trial,Number(plan.changed),JSON.stringify(plan.weeks)];
  const latest='SELECT run,revision,category,trial,changed,weeks FROM runs WHERE id IN (SELECT max(id) FROM runs GROUP BY run) ORDER BY id DESC LIMIT 20';
  const unpack=row=>({...row,changed:!!row.changed,weeks:JSON.parse(row.weeks)});
  return {empty,fixture,known,baselineReady,display,compare,parseSpeech,summary,csv,insert,params,latest,unpack};
})();
