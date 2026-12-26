const Seasons = (() => {
  const stages = ['First seen','Still waiting','In full flower'];
  const date = value => {
    if (!/^\d{4}-\d\d-\d\d$/.test(value)) return NaN;
    const day = Date.parse(value+'T00:00:00Z');
    return Number.isFinite(day) && new Date(day).toISOString().slice(0,10) === value ? day/86400000 : NaN;
  };
  const elapsed = (start,end) => date(end) - date(start);
  const format = value => new Date(value+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  const interval = n => n+' '+(n===1 ? 'day' : 'days');
  const key = visit => JSON.stringify([visit.tree_id,visit.observed_on.slice(0,4)]);
  function group(rows) {
    const map = new Map();
    for (const visit of rows) {
      const id = key(visit);
      if (!map.has(id)) map.set(id,[]);
      map.get(id).push(visit);
    }
    for (const entries of map.values()) entries.sort((a,b)=>a.observed_on.localeCompare(b.observed_on));
    return map;
  }
  function summary(visits) {
    if (!visits.length) return 'No visits recorded.';
    const first = visits[0], last = visits.at(-1);
    if (visits.some(v=>key(v)!==key(first))) throw new Error('Choose a single tree and year.');
    return first.tree_id+' · '+first.stage+' on '+first.observed_on+
      (first===last ? '. One visit.' : '. '+last.stage+' on '+last.observed_on+
       '. '+interval(elapsed(first.observed_on,last.observed_on))+' between visits.');
  }
  function valid(v,today) {
    if (!v.tree_id.trim() || v.tree_id.length>40) return 'Enter a short tree nickname.';
    if (!Number.isFinite(date(v.observed_on)) || v.observed_on>today || v.observed_on<'0001-01-01') return 'Choose the date you observed the tree, today or earlier.';
    if (!stages.includes(v.stage)) return 'Choose what you saw.';
    if (v.note.length>600) return 'Shorten the note to 600 characters.';
    return '';
  }
  const insert = 'INSERT INTO visits(token,tree_id,observed_on,stage,note,photo_id,cutout_id) VALUES(?,?,?,?,?,?,?) ON CONFLICT(token) DO NOTHING';
  const params = v => [v.token,v.tree_id,v.observed_on,v.stage,v.note,v.photo_id,v.cutout_id];
  const recent = 'SELECT id,tree_id,observed_on,stage,note,photo_id,cutout_id FROM visits ORDER BY id DESC LIMIT 100';
  return {elapsed,format,interval,key,group,summary,valid,insert,params,recent,stages};
})();
