let plan = Basket.fixture();
let week = 0;
let demo = true;
let dirty = false;
let recording = false;
let attempt;
let opened = false;
const current = () => plan.weeks[week];
const node = (tag,text,cls) => {
  const item = document.createElement(tag);
  item.textContent = text;
  if (cls) item.className = cls;
  return item;
};
function valid() {
  if (!plan.category.trim()) return 'Name the food category.';
  if (plan.weeks.some(w=>w.status==='measured' && !Basket.known(w))) return 'Recheck the weight in grams. Use positive numbers or choose Nothing discarded.';
  if (!plan.weeks.some(w=>w.status!=='pending')) return 'Record a week, even if the measurement is missing.';
  return '';
}
function updateSave() {
  const message = valid();
  el('validation').textContent = demo ? 'Example only. Start a new record for your household.' : message;
  el('save').disabled = demo || !canWrite() || !dirty || !!message || recording;
  el('slip').disabled = !plan.trial.trim() || !Basket.baselineReady(plan.weeks) || demo;
  el('csv').disabled = demo || !!message;
  el('speech').disabled = demo;
  el('new').disabled = el('sample').disabled = recording;
}
function render() {
  const stats = Basket.compare(plan);
  const baseline = Basket.baselineReady(plan.weeks);
  el('mode').textContent = (demo ? 'Example · ' : '') + (plan.category || 'Unused food')+' / g';
  el('count').textContent = stats.measured+' of 6 weeks';
  el('headline').textContent = stats.label || (baseline ? 'Try one change' : 'Weigh two weeks');
  el('explain').textContent = stats.reason || 'Weekly average '+Basket.display(stats.before)+' g before and '+
    Basket.display(stats.after)+' g after. Recorded change alone cannot establish a cause or savings.';
  const max = Math.max(1,...plan.weeks.map(w=>Basket.known(w)?w.grams:0));
  for (const [i,v] of plan.weeks.entries()) {
    const button = el('plot').children[i];
    const value = Basket.known(v) ? String(v.grams) : v.status==='missing' ? 'n/a' : '—';
    button.firstElementChild.textContent = value;
    button.setAttribute('aria-label','Week '+v.week+', '+(Basket.known(v)?value+' grams':v.status));
    button.setAttribute('aria-pressed', i===week);
    const bar = button.querySelector('.bar');
    bar.classList.toggle('empty',!Basket.known(v));
    bar.firstChild.style.height = Basket.known(v) ? Math.max(2,v.grams/max*100)+'%' : '';
  }
  el('decision').textContent = baseline ? plan.trial || 'Choose one change to take shopping.' : 'Start with two measured weeks.';
  el('trial').disabled = demo || !baseline;
  el('unlock').textContent = baseline ? 'Keep this one change for the next four weeks.' : 'Available after two measured baseline weeks.';
  el('reason').disabled = demo || current().status!=='measured';
  el('grams').disabled = demo || ['missing','zero'].includes(current().status);
  for (const button of el('statusButtons').children) {
    button.setAttribute('aria-pressed',current().status===button.dataset.status);
    button.disabled = demo;
  }
  updateSave();
}
function select(i) {
  week=i;
  el('week').textContent = 'Week '+(i+1)+' · '+(i<2?'Baseline':'Trial');
  el('grams').value = current().grams ?? '';
  el('reason').value = current().reason;
  el('transcript').hidden=true;
  el('transcript').textContent='';
  render();
}
function change() {
  dirty=true;
  attempt=undefined;
  tell('');
  render();
}
function load(record,example=false) {
  plan=record;
  demo=example;
  attempt=undefined;
  dirty=false;
  el('category').value=plan.category;
  el('trial').value=plan.trial;
  el('changed').checked=plan.changed;
  el('category').disabled=el('changed').disabled=demo;
  const next=plan.weeks.findIndex(v=>!Basket.known(v));
  select(next<0 ? 5 : next);
}
async function replace(record,example=false) {
  if (dirty && (!has('ui.confirm') || !(await cove.ui.confirm({
    title:'Replace the unsaved record?',message:'Your unsaved edits will be discarded.'
  })).confirmed)) return;
  load(record,example);
  tell('');
  if (!plan.category) el('category').focus();
}
const blank = () => ({run:crypto.randomUUID(),revision:0,category:'',trial:'',changed:false,weeks:Basket.empty()});
for (let i=0;i<6;i++) {
  const button=node('button','');
  const bar=node('span','','bar');
  bar.append(node('i',''));
  button.append(node('span',''),bar,node('span','W'+(i+1)));
  button.onclick=()=>select(i);
  el('plot').append(button);
}
for (const [status,title] of [['measured','Finish week'],['zero','Nothing discarded'],['missing','Missing measurement']]) {
  const button=node('button',title);
  button.dataset.status=status;
  button.onclick=()=>{
    current().status=status;
    if (status!=='measured') {
      current().grams=status==='zero'?0:null;
      current().reason='';
    } else if (current().grams===0) current().grams=null;
    select(week);
    change();
    if (status==='measured') el('grams').focus();
  };
  el('statusButtons').append(button);
}
el('category').oninput = () => { plan.category=el('category').value.trim(); change(); };
el('trial').oninput = () => { plan.trial=el('trial').value.trim(); change(); };
el('changed').onchange = () => { plan.changed=el('changed').checked; change(); };
el('grams').oninput = () => {
  const value=el('grams').value.trim();
  current().status='measured';
  current().grams=/^\d+(?:\.\d{1,2})?$/.test(value)?Number(value):null;
  change();
};
el('reason').oninput = () => { current().reason=el('reason').value.trim(); change(); };
function recordingState() {
  const state=cove.ui.getContext();
  const phase=state.speechRecording;
  el('recording').textContent = recording ? (phase==='transcribing' ? 'Transcribing…' : 'Listening · '+(state.speechInputLevel??0)+'/5') : '';
  el('speech').textContent = recording ? 'Stop recording' : 'Dictate weight';
}
el('speech').onclick=async()=>{
  if (recording) {
    try { await cove.speech.stopRecording(); }
    catch { tell('Could not stop the recording. Close the recording in Cove.'); }
    return;
  }
  if (!has('speech.stopRecording')) return tell('Recording unavailable. Type the grams instead.');
  const entry=current();
  const prior=entry.grams;
  const priorReason=entry.reason;
  const priorStatus=entry.status;
  recording=true;
  recordingState();
  updateSave();
  try {
    const result=await cove.speech.record({language:'en'});
    if (!result?.text) return tell('No transcript received. Type the weight in grams.');
    if (entry!==current() || entry.grams!==prior || entry.reason!==priorReason || entry.status!==priorStatus) {
      return tell('The active week changed. No transcript was applied.');
    }
    const suggestion=Basket.parseSpeech(result.text);
    if (suggestion.grams) {
      entry.status='measured';
      entry.grams=suggestion.grams;
      entry.reason=suggestion.reason;
      select(week);
      change();
    }
    el('transcript').textContent='Heard “'+result.text+'”. Review the weight and reason before saving.';
    el('transcript').hidden=false;
    tell(suggestion.grams ? 'Check the proposed values.' : 'Could not isolate one weight. Type the grams manually.');
  } catch { tell('Recording unavailable. Check speech access or type the weight.'); }
  finally { recording=false; recordingState(); updateSave(); }
};
const records = async () => (await cove.sql.query(Basket.latest)).map(Basket.unpack);
async function refresh() {
  const list=await records();
  if (!opened) {
    const text=cove.ui.getContext().suggestedText?.text;
    if (text) {
      el('handoff').value=text;
      el('reference').hidden=false;
      load(blank());
    } else if (list.length) load(list[0]);
    else load(Basket.fixture(),true);
    opened=true;
    cove.ui.onContextChange(recordingState);
  }
  el('list').replaceChildren();
  if (!list.length) el('list').textContent='Save a record to continue next week.';
  for (const item of list) {
    const button=node('button',item.category+' · '+Basket.compare(item).measured+'/6 weeks');
    button.onclick=()=>void work(()=>replace(item),'Could not reopen this record.');
    el('list').append(button);
  }
}
action('new',()=>replace(blank()),'Could not start a record.');
action('sample',()=>replace(Basket.fixture(),true),'Could not open the example.');
action('save',async()=>{
  if (!canWrite() || valid() || demo || recording) return;
  attempt ??= crypto.randomUUID();
  await cove.sql.execute(Basket.insert,Basket.params(plan,attempt));
  plan.revision++;
  attempt=undefined;
  dirty=false;
  tell('Record saved. Return next week to add another measurement.');
  try { await refresh(); } catch { tell('Record saved. Refresh the list to see it.'); }
},'Could not confirm this version. Refresh and review the latest saved record before retrying.');
action('csv',async()=>downloadResult(await cove.files.save({name:'next-basket.csv',text:Basket.csv(plan)})),'Could not export. Check file access.');
action('slip',async()=>downloadResult(await cove.files.save({name:'shopping-slip.txt',text:plan.category+' — '+plan.trial})),'Could not export. Check file access.');
action('share',async()=>{await cove.ui.reviewContext();},'Check sharing access or reopen in Chat.');
action('refresh',async()=>{await refresh();tell('History refreshed.');},'Could not refresh saved records.');
async function choices() {
  return (await records()).map(record=>({label:record.category,content:Basket.summary(record)}));
}
async function resume() {
  const [latest]=await records();
  if (!latest) return 'Weigh the unused portion of one food for two weeks.';
  return latest.category+' · '+Basket.compare(latest).measured+'/6 weeks · '+(latest.trial || 'Choose a shopping change');
}
connect(refresh,choices,resume).catch(()=>tell('Could not load records. Reopen this copy in Cove on the Mac.'));
