const Watt = (() => {
  const sample = [
    {meter:'Home', start:'2026-02-01', end:'2026-02-28', days:'28', usage:'280', reading:'actual', kind:'kwh'},
    {meter:'Home', start:'2026-03-01', end:'2026-04-02', days:'33', usage:'297', reading:'actual', kind:'kwh'},
  ];
  const number = n => Number(n.toFixed(3)).toLocaleString('en-US', {maximumFractionDigits:3});
  const sign = n => (n > 0 ? '+' : '') + number(n);
  const percent = (a,b,unit) => a === 0 ? sign(b-a) + ' ' + unit :
    (b > a ? '+' : '') + Number(((b-a)/a*100).toFixed(1)) + '%';
  function date(value) {
    const time = Date.parse(value+'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === value ? time/86400000 : NaN;
  }
  function compare(bills,confirmed) {
    const [a,b] = bills;
    for (const v of bills) {
      if (v.kind !== 'kwh') return {error:'Enter period consumption in kWh. Other units and cumulative readings cannot be compared.'};
      if (!/^\d{1,9}(?:\.\d{1,4})?$/.test(v.usage)) return {error:'Recheck consumption. Use a decimal point without commas or separators.'};
      if (!/^\d{1,4}$/.test(v.days) || Number(v.days)<1) return {error:'Enter a positive billed day count.'};
      if (date(v.end)-date(v.start)+1 !== Number(v.days)) return {error:'Recheck the dates and billed days. Include both the first and last billed day.'};
      if (v.reading !== 'actual') return {error:'A verdict needs two actual readings. Check the reading type on each bill.'};
    }
    if (b.start <= a.end) return {error:'Put the earlier bill first. The periods cannot overlap.'};
    if (!a.meter.trim() || a.meter.trim() !== b.meter.trim()) return {error:'Use the same meter nickname on both bills.'};
    if (!confirmed) return {error:'Check both periods and confirm the readings to compare.'};
    const amounts = bills.map(v=>Number(v.usage));
    const days = bills.map(v=>Number(v.days));
    const daily = bills.map((v,i)=>amounts[i]/days[i]);
    const totalChange = percent(...amounts,'kWh');
    const dailyChange = percent(...daily,'kWh/day');
    const lengthEffect = (days[1]-days[0])*daily[0];
    const rateEffect = days[1]*(daily[1]-daily[0]);
    const net = amounts[1]-amounts[0];
    return {amounts,days,daily,totalChange,dailyChange,lengthEffect,rateEffect,net};
  }
  function summary(bills) {
    const result = compare(bills,true);
    if (result.error) throw new Error('Recheck the saved pair.');
    return bills.map((v,i)=>v.start+' to '+v.end+' (actual): '+v.usage+' kWh / '+v.days+' days = '+number(result.daily[i])+' kWh/day.').join('\n')+
      '\nTotal '+result.totalChange+' · Daily '+result.dailyChange+'.';
  }
  function csv(bills) {
    if (compare(bills,true).error) throw new Error('Check the pair before exporting.');
    const quote = value => {
      const text = String(value).replaceAll('"','""');
      return '"' + (/^[\s]*[=+@-]/.test(text) ? "'" : '') + text + '"';
    };
    return ['meter_alias,start,end,billed_days,kWh,reading_type,confirmed',...bills.map(v=>
      [v.meter.trim(),v.start,v.end,v.days,v.usage,v.reading,'true'].map(quote).join(','))].join('\r\n');
  }
  const cumulative = text => /cumulative|register|meter\s*(?:read|index)|previous\s*reading|current\s*reading|opening\s*read|closing\s*read/i.test(text);
  function candidate(text) {
    if (cumulative(text)) return '';
    if (/\d{4}-\d\d-\d\d/.test(text)) return 'date';
    if (/\bkwh\b|consumption|usage/i.test(text)) return 'usage';
    if (/\bdays?\b/i.test(text)) return 'days';
    return '';
  }
  function statements(bills, token) {
    if (compare(bills,true).error) throw new Error('Check the pair before saving.');
    const rows = bills.map(v=>[v.meter.trim(),v.start,v.end,Number(v.days),Number(v.usage)]);
    const lookup = '(SELECT id FROM bills WHERE meter_alias=? AND start=? AND end=? AND billed_days=? AND kwh=?)';
    return [
      ...rows.map(params=>({sql:"INSERT INTO bills(meter_alias,start,end,billed_days,kwh,reading_type,confirmed) VALUES(?,?,?,?,?,'actual',1) ON CONFLICT DO NOTHING",params})),
      {sql:'INSERT INTO pairs(token,earlier,later) VALUES(?,'+lookup+','+lookup+') ON CONFLICT(token) DO NOTHING',params:[token,...rows.flat()]},
    ];
  }
  const query = 'SELECT p.id,a.meter_alias AS meter,a.start AS a_start,a.end AS a_end,a.kwh AS a_usage,a.billed_days AS a_days,b.start AS b_start,b.end AS b_end,b.kwh AS b_usage,b.billed_days AS b_days FROM pairs p JOIN bills a ON a.id=p.earlier JOIN bills b ON b.id=p.later ORDER BY p.id DESC LIMIT 20';
  const unpack = row => ['a','b'].map(prefix=>({meter:row.meter,start:row[prefix+'_start'],end:row[prefix+'_end'],usage:String(row[prefix+'_usage']),days:String(row[prefix+'_days']),reading:'actual',kind:'kwh'}));
  return {compare,number,sign,summary,csv,cumulative,candidate,statements,query,unpack,sample};
})();
