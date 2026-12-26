const articles = [];
let metric = 'daily';
let demo = true;
let saved = false;
let token;
const field = (article, name) => article.querySelector('[name="' + name + '"]');
const read = () => articles.map(article => Object.fromEntries(
  [...article.querySelectorAll('[name]')].map(input => [input.name,input.value.trim()])
));
function node(tag,text,cls) {
  const item = document.createElement(tag);
  if (cls) item.className = cls;
  item.textContent = text;
  return item;
}
function captureChange(event) {
  if (demo) {
    for (const article of articles) {
      const reading = field(article,'reading');
      if (reading!==event?.target) reading.value='unknown';
    }
  }
  el('confirmed').checked = false;
  token = undefined;
  demo = saved = false;
  tell('');
  render();
}
function load(bills, mode) {
  demo = mode === 'sample';
  saved = mode === 'saved';
  token = undefined;
  articles.forEach((article, i) => {
    const values = bills[i] || {kind:'kwh',reading:'unknown'};
    article.querySelector('.cells').replaceChildren();
    for (const input of article.querySelectorAll('[name]')) input.value = values[input.name] || '';
  });
  el('confirmed').checked = !demo && saved;
  el('confirmed').disabled = demo;
  render();
}
function updateSave() {
  const result = Watt.compare(read(), demo || el('confirmed').checked);
  el('save').disabled = demo || saved || !!result.error || !window.cove || !canWrite();
  el('export').disabled = demo || !!result.error;
  el('confirmed').disabled = demo;
}
function render() {
  const bills = read();
  const result = Watt.compare(bills, demo || el('confirmed').checked);
  el('mode').textContent = demo ? 'Example · Home' : saved ? 'Saved · '+bills[0].meter : 'Your comparison';
  el('daily').setAttribute('aria-pressed', metric === 'daily');
  el('total').setAttribute('aria-pressed', metric === 'amounts');
  el('review').textContent = demo ? 'Fictional example. Start your own to save a comparison.' : result.error || '';
  el('headline').textContent = result.error ? 'Check both bills' :
    metric === 'daily' ? result.dailyChange+' daily use' : result.totalChange+' total use';
  el('bars').replaceChildren();
  el('explain').textContent = result.error || '';
  el('identity').textContent = '';
  updateSave();
  if (result.error) return;
  const values = result[metric];
  const peak = Math.max(...values, 0.000001);
  values.forEach((value,i) => {
    const axis = node('div','','axis');
    axis.append(node('span',(i ? 'Later' : 'Earlier')+' · '+bills[i].usage+' kWh / '+bills[i].days+' days'),
      node('strong',Watt.number(value) + (metric === 'daily' ? ' kWh/day' : ' kWh')));
    const bar = node('div','',i ? 'rail' : 'rail first');
    const extra = metric === 'amounts' && i === 1 && result.days[1]>result.days[0] ?
      value*(result.days[1]-result.days[0])/result.days[1] : 0;
    for (const [kind,qty] of [['fill',value-extra],['hatch',extra]]) {
      const part = node('div','',kind);
      part.style.width = (qty / peak * 100) + '%';
      bar.append(part);
    }
    el('bars').append(axis,bar);
  });
  el('explain').textContent = 'Entire bill '+result.totalChange+' · Daily average '+result.dailyChange+
    (metric === 'amounts' && result.days[1]>result.days[0] ? '. Hatch shows extra days at the new daily rate.' : '.');
  el('identity').textContent = 'Period length at the earlier rate '+Watt.sign(result.lengthEffect)+
    ' kWh, rate change over the later period '+Watt.sign(result.rateEffect)+
    ' kWh. Net '+Watt.sign(result.net)+' kWh. These figures cannot explain why use changed.';
}
function reviewCells(article, cells) {
  const target = article.querySelector('.cells');
  const table = node('table','');
  table.setAttribute('aria-label','Recognized bill cells');
  const headings = table.createTHead().insertRow();
  for (const label of ['Original','Correction','Use as']) headings.append(node('th',label));
  const rows = table.createTBody();
  const ordered = [...cells].sort((a,b)=>a.row-b.row || a.column-b.column);
  const labels = new Map();
  for (const c of ordered) labels.set(c.row,(labels.get(c.row) || '')+' '+c.text);
  for (const c of ordered) {
    const row = rows.insertRow();
    const label = 'Row '+(c.row+1)+', column '+(c.column+1);
    const raw = row.insertCell();
    raw.textContent = c.text || 'Recheck blank';
    const hint = labels.get(c.row);
    const proposed = Watt.candidate(hint);
    raw.dataset.match = String(!!proposed);
    raw.title = label;
    const input = node('input','');
    input.value = c.text;
    input.setAttribute('aria-label','Correct '+label);
    row.insertCell().append(input);
    const choose = node('select','');
    choose.setAttribute('aria-label','Use '+label+' as');
    for (const [key,title] of [['','Choose'],['usage','kWh'],['days','Days'],['start','First day'],['end','Last day']]) {
      if (key==='usage' && Watt.cumulative(hint)) continue;
      choose.add(new Option(title,key));
    }
    choose.onchange = () => {
      const name = choose.value;
      choose.value = '';
      if (!name) return;
      let value = input.value.trim();
      if (name === 'usage') value = value.replace(/\s*kWh$/i,'');
      if (name === 'days') value = value.replace(/\s*days?$/i,'');
      if ((name === 'days' || name === 'usage') ? !/^\d+(?:\.\d+)?$/.test(value) : !/^\d{4}-\d\d-\d\d$/.test(value)) {
        tell('Recheck the value. Use digits, a decimal point or YYYY-MM-DD.'); return;
      }
      field(article,name).value = value;
      captureChange();
      tell('Copied to the bill. Verify all fields against the original.');
    };
    row.insertCell().append(choose);
  }
  target.replaceChildren(node('p',cells.length ? 'Review the cells below. Highlights suggest dates or usage. Assign corrected values individually. Blanks need a manual check.' : 'No cells detected. Enter the bill details manually.'),table);
}
async function scan(article) {
  const result = await cove.local.table({readText:true});
  if (!result) return tell('No table shared. Your fields are unchanged.');
  if (demo) load([], 'manual');
  field(article,'reading').value = 'unknown';
  field(article,'days').value = '';
  field(article,'usage').value = '';
  captureChange();
  reviewCells(article, result.cells);
}
for (const name of ['Earlier bill','Later bill']) {
  const article = el('bill').content.firstElementChild.cloneNode(true);
  article.querySelector('h3').textContent = name;
  article.setAttribute('aria-label',name);
  article.querySelector('.fields').oninput = captureChange;
  const scanButton = article.querySelector('.scan');
  scanButton.setAttribute('aria-label','Read table for '+name.toLowerCase());
  scanButton.onclick = () => void work(()=>scan(article),'Could not read the table. Check local model access or enter the values manually.');
  el('entries').append(article);
  articles.push(article);
}
const pairs = async () => (await cove.sql.query(Watt.query)).map(Watt.unpack);
async function choices() {
  return (await pairs()).map(pair => ({label:'Electricity · '+pair[1].end,content:Watt.summary(pair)}));
}
async function resume() {
  const [latest] = await pairs();
  if (!latest) return 'Compare two bills by total consumption and daily use.';
  const result = Watt.compare(latest,true);
  return latest[1].end+' · Daily use '+result.dailyChange+' · Total '+result.totalChange;
}
let opened = false;
async function refresh() {
  const list = await pairs();
  if (!opened && list.length) load(list[0], 'saved');
  if (!opened && cove.ui.getContext().suggestedText?.text) {
    el('reference').value = cove.ui.getContext().suggestedText.text;
    el('handoff').hidden = false;
    load([], 'manual');
  }
  opened = true;
  el('history').replaceChildren();
  if (!list.length) el('history').textContent = 'No saved bills yet. Only confirmed comparisons appear here.';
  for (const pair of list) {
    const button = node('button',pair[0].meter+' · '+pair[0].start+' to '+pair[1].end+' · '+Watt.compare(pair,true).dailyChange+' daily');
    button.onclick = () => { load(pair,'saved'); tell('Saved comparison opened.'); window.scrollTo(0,0); };
    el('history').append(button);
  }
}
el('daily').onclick = () => { metric='daily'; render(); };
el('total').onclick = () => { metric='amounts'; render(); };
el('clear').onclick = () => { load([], 'manual'); tell('Enter the consumption for each period.'); field(articles[0],'usage').focus(); };
el('example').onclick = () => { load(Watt.sample,'sample'); tell(''); };
el('confirmed').onchange = render;
action('save',async () => {
  const bills = read();
  if (!canWrite() || demo || !el('confirmed').checked) return;
  token ??= crypto.randomUUID();
  await cove.sql.transaction(Watt.statements(bills,token));
  saved = true;
  render();
  tell('Comparison saved on this Mac.');
  try { await refresh(); } catch { tell('Saved. Refresh the list to see the new comparison.'); }
},'Save unconfirmed. Refresh the list or retry the same comparison.');
action('refresh',async () => { await refresh(); tell('History refreshed.'); },'Could not refresh history.');
action('export',async () => {
  if (!el('confirmed').checked || demo) return;
  downloadResult(await cove.files.save({name:'wattline.csv',text:Watt.csv(read())}));
},'Could not export. Check file access and try again.');
action('chat',async () => { await cove.ui.reviewContext(); },'Open this copy beside Chat and check the sharing grant.');
load(Watt.sample,'sample');
connect(refresh,choices,resume).catch(()=>tell('Could not open records. Reopen this copy on the Mac.'));
