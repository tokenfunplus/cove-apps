'use strict';
const $ = id => document.getElementById(id);
const text = (id,value) => {$(id).textContent=value};
const listen = (id,callback) => {$(id).onclick=callback};
const source=$('source'), result=$('result');
const strings = {
  intro:['Tidy up copied text.','日常文字整理台。'],
  modes:['Choose a task','选择整理方式'],pdf:['PDF repair','修复断行'],pdfHint:['Rejoin lines','还原段落与断词'],
  list:['Lists','整理清单'],listHint:['Sort & dedupe','排序与去重'],transcript:['Transcripts','整理逐字稿'],transcriptHint:['Strip timecodes','去掉时间码'],
  redact:['Redact','隐私遮盖'],redactHint:['Hide details','抹去敏感信息'],reuse:['Use last input','用上份原文'],
  listPlaceholder:['Paste one item per line, or choose Cells below…','每行粘贴一项，也可以在下方选择按单元格拆分…'],
  transcriptPlaceholder:['Paste meeting notes, SRT or WebVTT subtitles…','粘贴会议记录、SRT 或 WebVTT 字幕…'],
  redactPlaceholder:['Paste text to mask personal details…','粘贴需要遮盖隐私的文字…'],
  split:['Split by','分隔方式'],rows:['Lines','换行'],cells:['Cells','单元格'],order:['Order','排序'],same:['As pasted','原顺序'],asc:['A → Z','升序'],desc:['Z → A','降序'],
  style:['Format','格式'],plainList:['Plain','纯文本'],number:['1. 2. 3.','1. 2. 3.'],bullet:['• Bullets','• 项目符号'],
  trim:['Trim spaces','清理首尾空格'],dedupe:['Remove duplicates','去掉重复项'],ignoreCase:['Ignore case','忽略大小写'],markers:['Strip markers','去掉项目符号及编号'],
  speakers:['Speakers','发言人'],merge:['Merge same speaker','合并同一人发言'],keepNames:['Keep each line','保留每行'],dropNames:['Remove names','删除人名'],
  timestamps:['Remove timestamps','移除时间码'],cues:['Remove sound cues','移除音效提示'],
  maskSelection:['Mask selection','遮盖选区'],selectMask:['Select text in the original to mask it everywhere.','选中原文中的文字以遮盖所有匹配项。'],
  localMasks:['Looks for emails, phone numbers and common IDs on this device.','在本机查找邮箱、电话及常见编号。'],
  extraMasks:['Also mask · one per line','额外遮盖 · 每行一项'],literalHint:['Names, places…','姓名、地址…'],
  maskStyle:['Replace with','替换为'],labels:['[Labels]','[标签]'],blocks:['████','████'],
  missed:['Check for missed details. Only this masked text can be saved or shared.','请检查是否有遗漏。仅可保存或分享已遮盖的文字。'],
  reviewed:['I’ve checked this copy','我已检查这份净稿'],masked:['Masked copy','遮盖结果'],
  none:['No matches. Select text or add a phrase.','没有匹配项，请选中文字或添加词语。'],
  blocked:['Shorten the text or use fewer phrases (up to 40, 4,000 characters total).','请缩短文字或减少词语（最多 40 条，共 4,000 字符）。'],
  noOutput:['No text left. Adjust the settings.','处理后没有内容，请调整设置。'],
  listAction:['Clean list','整理清单'],transcriptAction:['Clean up','整理发言'],redactAction:['Preview','预览遮盖'],
  find:['Find','定位'],cellHint:['Split on commas, semicolons, tabs and new lines.','按逗号、分号、制表符和换行拆分。'],
  example:['Examples','示例'],open:['Open','打开'],rules:['Rules','规则'],saved:['Shelf','摘录'],load:['Use text','使用选文'],dismiss:['Dismiss','忽略'],
  before:['Original','原文'],after:['Clean copy','净稿'],review:['Review','逐处检查'],clear:['Clear','清空'],protect:['Lock lines','锁定选行'],
  hyphen:['Keep hyphen','保留连字符'],break:['Keep break','保留换行'],export:['Export .txt','导出文本'],save:['Save copy','保存摘录'],
  draft:['Add to draft','加入草稿'],hint:['Switch tasks without losing edits. Save to keep a copy.','切换任务时保留编辑内容。保存摘录后可下次查看。'],
  lines:['Join wrapped lines','合并多余换行'],words:['Repair split words','处理跨行断词'],sentences:['Keep breaks after punctuation','保留句末换行'],
  verse:['Protect short verse-like blocks','保护疑似诗行'],fixed:['Blank lines and detected lists, tables and code stay in place. Your choices return when a rule is re-enabled.','自动保留空行及识别出的列表、表格和代码。重新启用规则后会恢复之前的选择。'],
  cancel:['Cancel','取消'],apply:['Apply','应用'],close:['Close','关闭'],shelfHelp:['Open one of the last 100 copies. Chat review offers a recent selection.','可打开最近 100 份摘录。聊天中可选取最近保存的内容。'],
  share:['Review in Chat','在聊天中核对'],explain:['Save to this copy’s shelf. You can choose it later in Chat. Nothing is sent now.','保存至本机摘录架，之后可在聊天中选择。当前不会发送。'],
  pair:['Include the original for comparison','一并保存原文，供对照使用'],fix:['Fix lines','整理换行'],copy:['Copy','复制'],finish:['Finish','完成'],next:['Next','下一处'],
  join:['Join lines','合并行'],word:['Join word','拼成一词'],wordCue:['Check the spelling before copying.','复制前请核对拼写。'],lineCue:['Keep the original break or join the lines.','保留原来的换行，或者合并两行。'],
  replace:['Replace this text?','替换当前文字？'],replaceWarn:['Unsaved edits will be lost.','未保存的修改将丢失。'],replaceYes:['Replace','替换'],
  delete:['Delete','删除'],remove:['Delete this copy?','删除这份摘录？'],removeWarn:['This removes the local copy. Previous Chat references stay unchanged.','将删除本地摘录。已分享的历史卡片保持原样。'],
  empty:['Open a clean copy and choose Save copy to keep it here.','打开净稿后选择保存摘录，即可在此查看。'],
  select:['Select one or more lines in the original, then lock them.','请先在原文中选择需要锁定的行。'],unlock:['Unlock all','全部解锁'],
  sourceHint:['Paste copied text here…','在这里粘贴文字…'],try:['Try the example or paste your text.','先试试示例，或粘贴自己的文字。'],
  plain:['No repairs needed.','无需整理。'],manualCopy:['Text selected. Press ⌘C or Ctrl+C to copy.','已全选。按 ⌘C 或 Ctrl+C 复制。'],
  copied:['Copied.','已复制。'],stored:['Saved on the shelf.','已保存至摘录架。'],manual:['Select text to copy.','选中文字即可复制。'],added:['Added to draft. Review it in Chat.','已加入草稿，请在聊天中核对。'],
  exportOK:['Download requested. Check the destination.','已请求下载，请查看保存位置。'],aborted:['Canceled. Your text is intact.','已取消，文字保持原样。'],
  denied:['Check this app’s permissions in Cove and try again.','请检查 Cove 中的应用权限后重试。'],readonly:['Reopen this copy on your Mac to save.','请在 Mac 上重新打开以保存。'],
  fail:['Could not save. Check your connection and try again.','未能保存，请检查连接后重试。'],shareFail:['Could not open review. Try @Clean Copy in Chat.','未能打开核对，请在聊天中输入 @Clean Copy。'],
  host:['Open in Cove to save and share copies.','在 Cove 中打开以保存和分享。'],init:['Could not connect to Cove. Reopen to retry.','未能连接 Cove，请重新打开。'],
  big:['Too long for a card. Shorten the excerpt or export the text instead.','内容超出卡片上限，请缩短摘录或导出文本。'],
  limit:['Chat accepts 16 KiB. Shorten the text or export a file.','聊天草稿最多 16 KiB。请缩短文字或导出文件。'],
  fileLimit:['Export supports plain text up to 1 MiB.','仅可导出不超过 1 MiB 的纯文本。'],
  compare:['Original included','含原文'],only:['Clean only','仅净稿'],notFound:['Copy unavailable. Reopen the shelf.','摘录不可用，请重新打开摘录架。'],
  received:['Text received.','已接收选文。'],fromChat:['Text from Chat','聊天选文'],fromBrowser:['Ask Cove selection','Ask Cove 选文'],
  retry:['Acknowledgment failed. Retry receipt.','确认接收失败，请重试。'],retryButton:['Retry receipt','重试确认'],access:['Cannot read the shelf. Reopen this copy.','无法读取摘录架，请重新打开应用。'],
  all:['All','全部'],pending:['To check','待确认'],picked:['Chosen','已选'],reset:['Reset','撤销选择'],
  focus:['Focus','专注'],exitFocus:['Exit focus','退出专注'],lineTitle:['Show these lines in the original','定位到原文'],
  chosen:['Your choice','已手动选择'],automatic:['Suggested','自动建议'],unresolved:['Check the split word','请确认断词'],
  changed:['Edited text changed a decision. Check again.','原文改动影响了已有选择，请重新检查。'],
  lostLock:['Changed lines unlocked. Select to lock again.','改动部分已解锁，请重新选择锁定。'],
  preview:['View copy','看净稿'],checked:['All split words checked','已核对全部断词'],
  prev:['Previous change','上一处'],nextChange:['Next change','下一处']
};
const prefs={zh:false,lines:true,words:true,sentences:true,verse:true};
const tr=key=>strings[key][prefs.zh?1:0];
const say=value=>text('status',value);
const count=(n,one,many,cn)=>n+' '+(prefs.zh?cn:n===1?one:many);
let view='source', data, output, cursor=0, sample=true, active=false, host=false, readOnly=false;
let protectedLines=new Set(),decisions=new Map(), incoming=null, loading=false;
let savedSnapshot=null, filter='all', anchor, focused=false, valid=false, lineCount=0;
let pending=[], picked=[];
let mode='pdf', exampleIndex=0, matchIndex=-1, previousText='', drafting=false;
const drafts=new Map();
const localized=pair=>pair[Number(prefs.zh)];
function taskSettings(){
  const zh=prefs.zh;
  if(mode==='list')return {
    split:$('listSplit').value,order:$('listOrder').value,style:$('listStyle').value,
    trim:$('trim').checked,dedupe:$('dedupe').checked,ignoreCase:$('ignoreCase').checked,
    markers:$('markers').checked,zh
  };
  if(mode==='transcript')return {
    timestamps:$('timestamps').checked,speakers:$('speakers').value,cues:$('cues').checked
  };
  return {literals:$('literals').value,style:$('redactionStyle').value,zh};
}
function useExample(index=0){
  exampleIndex=index;
  const [,pair,preset={}]=examples[mode][index];
  for(const field of document.querySelectorAll('#'+mode+'Controls input,#'+mode+'Controls select,#'+mode+'Controls textarea')){
    const value=preset[field.id];
    if(field.type==='checkbox')field.checked=value??field.defaultChecked;
    else field.value=Array.isArray(value)?localized(value):value??field.options?.[0].value??'';
  }
  setText(localized(pair),true);
}
function showExamples(){
  text('exampleTitle',tr(mode)+' · '+tr('example'));
  const list=$('examples');
  list.replaceChildren();
  examples[mode].forEach(([title,pair],i)=>{
    const btn=document.createElement('button'),snippet=document.createElement('small');
    btn.dataset.example=i;
    btn.textContent=localized(title);
    snippet.textContent=localized(pair).replace(/\s+/g,' ');
    btn.append(snippet);
    btn.onclick=()=>{
      $('exampleLibrary').close();
      replace(()=>useExample(i));
    };
    list.append(btn);
  });
  openDialog('exampleLibrary');
}
function switchMode(next){
  if(next===mode)return;
  const body=source.value;
  drafts.set(mode,{body,sample,exampleIndex,view,filter,cursor,decisions,protectedLines,savedSnapshot,
    sourceTop:source.scrollTop,resultTop:result.scrollTop});
  previousText=!sample&&mode!=='redact'&&body.trim()?body:'';
  mode=next;
  const draft=drafts.get(mode);
  drafts.delete(mode);
  decisions=new Map();protectedLines=new Set();
  display();
  if(!draft){useExample();return}
  ({sample,exampleIndex,view,filter,cursor,decisions,protectedLines,savedSnapshot}=draft);
  anchor=undefined;data=null;
  source.value=draft.body;
  if(sample&&view==='source'&&!decisions.size&&!protectedLines.size){
    const [,pair,preset]=examples[mode][exampleIndex];
    source.value=localized(pair);
    if(preset?.literals)$('literals').value=localized(preset.literals);
  }
  say('');evaluate();
  source.scrollTop=draft.sourceTop;
  result.scrollTop=draft.resultTop;
}
function canOutput(){
  if(view!=='result'||!valid||!result.value.trim())return false;
  if(mode!=='redact')return true;
  if(!$('confirmRedaction').checked)return false;
  if(savedSnapshot)return savedSnapshot.redacted===true&&result.value===savedSnapshot.final;
  return output.matches.length>0&&result.value===output.text&&result.value!==source.value;
}
function stats(){
  if(!source.value.trim())return source.placeholder;
  if(mode==='redact'){
    if(output.blocked)return tr('blocked');
    if(!output.matches.length)return tr('none');
    return count(output.matches.length,'mask','masks','处遮盖');
  }
  if(!output.text.trim())return tr('noOutput');
  if(mode==='list'){
    const removed=[];
    if(output.duplicates)removed.push(count(output.duplicates,'duplicate','duplicates','项重复'));
    if(output.blank)removed.push(count(output.blank,'blank','blanks','个空行'));
    return count(output.items,'item','items','项')+(removed.length?' · '+(prefs.zh?'已去掉 ':'−')+removed.join(' / '):'');
  }
  return [output.times&&count(output.times,'timestamp removed','timestamps removed','个时间码已移除'),
    output.merged&&count(output.merged,'line merged','lines merged','行已合并'),
    output.sounds&&count(output.sounds,'cue removed','cues removed','个提示已移除'),
    $('speakers').value==='drop'&&output.labels&&count(output.labels,'name removed','names removed','个人名已移除')
  ].filter(Boolean).join(' · ')||count(lineCount,'line','lines','行');
}
const supported=method=>host&&Boolean(cove.supports?.(method));
const rules=['lines','words','sentences','verse'];
const known=new Set();
function display() {
  document.documentElement.lang=prefs.zh?'zh-Hans':'en';
  document.querySelectorAll('[data-t]').forEach(el=>{el.textContent=tr(el.dataset.t)});
  text('lang',prefs.zh?'EN':'中文');
  $('lang').lang=prefs.zh?'en':'zh-Hans';
  $('lang').setAttribute('aria-label',prefs.zh?'English':'简体中文');
  $('modes').setAttribute('aria-label',tr('modes'));
  $('listSplit').title=tr('cellHint');
  $('literals').placeholder=tr('literalHint');
  source.placeholder=tr(mode==='pdf'?'sourceHint':mode+'Placeholder');
  text('resultTab',tr(mode==='redact'?'masked':'after'));
  source.setAttribute('aria-label',tr('before'));
  result.setAttribute('aria-label',$('resultTab').textContent);
  $('prev').setAttribute('aria-label',tr('prev'));
  $('next').setAttribute('aria-label',tr('nextChange'));
  $('position').title=tr('lineTitle');
  showFocusLabel();
  if(!window.cove)text('hint',tr('host'));
}

function showFocusLabel(){
  const label=tr(focused?'exitFocus':'focus');
  text('focusLabel',label);
  $('focus').title=label;
  $('focus').setAttribute('aria-label',label);
  $('focus').setAttribute('aria-pressed',String(focused));
}
function toggleFocus(){
  focused=!focused;
  document.body.classList.toggle('focused',focused);
  showFocusLabel();
  window.scrollTo(0,0);
}
function evaluate(rebuild=true) {
  matchIndex=-1;
  $('confirmRedaction').checked=false;
  pending=[];picked=[];
  if(mode!=='pdf'){
    output={joined:0,...CopyTools[mode](source.value,taskSettings())};
    data={lines:source.value.split('\n'),edits:[]};
    valid=!!output.text.trim()&&(mode!=='redact'||output.matches.length>0&&output.text!==source.value);
  }else{
    if(rebuild){
      const line=data?.edits[cursor]?.line;
      data=Clean.plan(source.value,{...prefs,locked:protectedLines});
      cursor=line==null?Math.min(cursor,Math.max(0,data.edits.length-1)):Math.max(0,data.edits.findIndex(e=>e.line===line));
      valid=!!source.value.trim();
    }
    data.edits.forEach((e,i)=>{
      if(decisions.has(e.line))picked.push(i);
      else if(e.uncertain)pending.push(i);
    });
    output=Clean.result(data,decisions);
  }
  if(savedSnapshot)valid=!!savedSnapshot.final.trim();
  result.value=savedSnapshot?.final??output.text;
  lineCount=result.value.split('\n').length;
  for(const el of [source,result])el.classList.toggle('long',el.value.length>200||el.value.split('\n',9).length>7);
  render();
}
function render() {
  const n=data.edits.length;
  const pdf=mode==='pdf',privateMode=mode==='redact';
  document.body.dataset.mode=mode;
  for(const btn of document.querySelectorAll('#modes button'))btn.setAttribute('aria-pressed',String(mode===btn.dataset.mode));
  for(const task of ['list','transcript','redact'])$(task+'Controls').hidden=mode!==task;
  $('rules').hidden=$('protect').hidden=$('reviewTab').hidden=!pdf;
  $('reuse').hidden=!previousText||!sample&&!!source.value.trim()||source.value===previousText;
  $('ignoreCase').disabled=!$('dedupe').checked;
  $('maskSelection').hidden=$('redactionReview').hidden=!privateMode;
  $('nextMatch').hidden=!privateMode||!output.matches.length;
  if(!$('nextMatch').hidden)text('nextMatch',tr('find')+' '+(matchIndex<0?'':(matchIndex+1)+'/')+output.matches.length);
  const ready=canOutput();
  $('export').disabled=$('save').disabled=!ready;
  $('draft').disabled=drafting||!ready;
  if(view==='review'&&!n)view='source';
  for(const id of ['source','review','result']){
    $(id+'View').hidden=view!==id;
    $(id+'Tab').setAttribute('aria-pressed',String(view===id));
  }
  $('reviewTab').disabled=n===0||!!savedSnapshot;
  $('resultTab').disabled=!valid;
  $('go').disabled=!valid||view==='result'&&!ready;
  $('clear').disabled=!source.value.length;
  $('protect').disabled=!valid;
  text('editCount',String(savedSnapshot?0:n));
  text('protect',protectedLines.size?tr('unlock')+' ('+protectedLines.size+')':tr('protect'));
  text('size',count(data.lines.length,'line','lines','行'));
  text('changes',count(lineCount,'line','lines','行'));
  const action=pdf?'fix':mode+'Action';
  text('go',tr(view==='source'?action:view==='result'?'copy':canAdvance()?'next':pending.length?'preview':'finish'));
  let summary=sample&&view==='source'?tr('try'):n?count(output.joined,'join','joins','处合并'):valid?tr('plain'):tr('sourceHint');
  $('jumpPending').hidden=view==='review'||!pending.length||!!savedSnapshot;
  if(!$('jumpPending').hidden)text('jumpPending',prefs.zh?'核对 '+pending.length+' 处断词':'Check '+count(pending.length,'split word','split words',''));
  if(view==='review'&&filter==='pending'&&!pending.length)summary=tr('checked');
  if(!pdf)summary=stats();
  if(savedSnapshot)summary=view==='result'?tr('stored'):tr(savedSnapshot.original?'compare':'only');
  text('summary',summary);
  if(view==='review')review();
  $('import').hidden=!supported('files.open');
  $('saved').hidden=!active;
  $('save').hidden=!active||readOnly||!!savedSnapshot;
  $('reviewChat').hidden=!supported('ui.reviewContext');
  $('draft').hidden=view!=='result'||!supported('chat.addToDraft');
  $('export').hidden=!supported('files.save');
  $('incoming').hidden=!incoming;
  if(incoming){
    text('from',tr(incoming.retry?'retry':incoming.id?'fromBrowser':'fromChat'));
    text('take',tr(incoming.retry?'retryButton':'load'));
    text('quote',incoming.body.slice(0,92)+(incoming.body.length>92?'…':''));
  }
}
function switchView(next,focus) {
  say('');
  view=next;
  render();
  if(focus)$(focus).focus({preventScroll:true});
}
function contextEdge(line,tail) {
  const limit=focused?28:18;
  if(line.length<=limit)return line;
  const chars=Array.from(tail?line.slice(-45):line.slice(0,45));
  const clipped=tail?chars.slice(-limit).join(''):chars.slice(0,limit).join('');
  const whole=tail?clipped.replace(/^\S*\s+/, ''):clipped.replace(/\s+\S*$/, '');
  return tail?'…'+(whole.length>=6?whole:clipped):(whole.length>=6?whole:clipped)+'…';
}
function review() {
  const e=data.edits[cursor],line=e.line,word=e.kind==='word',choice=decisions.get(line)||e.choice;
  const a=data.lines[line].trimEnd(),b=data.lines[line+1].trimStart();
  const left=word?e.firstPart+(a.at(-1)==='\u00ad'?'-':a.at(-1)):contextEdge(a,true);
  const right=word?e.lastPart:contextEdge(b,false);
  $('beforeLine').parentNode.classList.toggle('word',word);
  const before=left+'\n'+right;
  text('total',data.edits.length);
  text('pendingCount',pending.length);
  text('pickedCount',picked.length);
  for(const id of ['all','picked','pending']){
    const button=$(id+'Edits');
    button.setAttribute('aria-pressed',String(filter===id));
    button.disabled=id!=='all'&&!queue(id).length&&filter!==id;
  }
  const list=queue(), index=list?list.indexOf(cursor):cursor;
  const n=list?list.length:data.edits.length;
  $('next').disabled=$('prev').disabled=n<1||(n===1&&index!==-1);
  const place=index===-1?'↗':(index+1)+' / '+n;
  text('position',(prefs.zh?'第 '+(line+1)+' 行':'Line '+(line+1))+(index===-1?' ':' · ')+place);
  $('position').setAttribute('aria-label',$('position').textContent+' · '+tr('lineTitle'));
  text('beforeLine',before);
  text('afterLine',choice==='break'?before:(word&&choice==='join'?e.firstPart:left)+(e.gap||'')+right);
  const manual=decisions.has(line);
  $('afterLine').classList.toggle('fit',word&&$('afterLine').textContent.length>=12);
  text('cue',tr(manual?'chosen':e.uncertain?'unresolved':'automatic'));
  $('undoDecision').disabled=!manual;
  const span=focused?155:56;
  const leftText=a.slice(0,-left.length),rightText=b.slice(right.length);
  const context=$('context');
  context.hidden=!word||!leftText&&!rightText;
  context.replaceChildren();
  if(!context.hidden){
    const mark=document.createElement('mark');
    mark.textContent=$('afterLine').textContent.replace('\n','↵');
    const start=leftText.length>span?'…'+leftText.slice(-span).replace(/^\S+\s+/,''):leftText;
    const end=rightText.length>span?rightText.slice(0,span).replace(/\s+\S+$/,'')+'…':rightText;
    context.append(start,mark,end);
  }
  text('join',tr(word?'word':'join'));
  $('hyphen').hidden=!word;
  for (const id of ['join','hyphen','stop'])$(id).setAttribute('aria-pressed',String(choice===(id==='stop'?'break':id)));
}
function queue(mode=filter){
  return mode==='pending'?pending:mode==='picked'?picked:null;
}
function canAdvance(){
  const list=queue();
  if(!list)return cursor<data.edits.length-1;
  if(filter==='pending')return list.length>1||list.length===1&&list[0]!==cursor;
  return !!list.length&&list.at(-1)!==cursor;
}
function advance(step){
  const list=queue();
  if(list){
    if(!list.length)return;
    cursor=step>0?list.find(i=>i>cursor)??list[0]:list.findLast(i=>i<cursor)??list.at(-1);
  }else{
    const n=data.edits.length;
    if(!n)return;
    cursor=(cursor+step+n)%n;
  }
  render();
}
function openReview(mode){
  filter=mode;
  const list=queue();
  if(list?.length&&!list.includes(cursor))cursor=list.find(i=>i>cursor)??list[0];
  switchView('review');
}
function revealSource(){
  const line=data.edits[cursor].line;
  let start=0;
  for(let i=0;i<line;i++)start+=data.lines[i].length+1;
  switchView('source','source');
  selectRange(start,start+data.lines[line].length+1+data.lines[line+1].length);
}
function selectRange(start,end){
  source.setSelectionRange(start,end);
  // Setting the selection alone does not scroll a textarea in Chromium.
  // Measure wrapped rows in the active font to center the two source lines.
  const mirror=document.createElement('div');
  const style=getComputedStyle(source);
  for(const prop of ['font','padding','whiteSpace','wordSpacing','letterSpacing','lineHeight','overflowWrap','tabSize'])mirror.style[prop]=style[prop];
  Object.assign(mirror.style,{position:'absolute',visibility:'hidden',top:'0',left:'0',width:source.clientWidth+'px'});
  mirror.textContent=source.value.slice(0,start);
  const marker=document.createElement('span');
  marker.textContent='·';
  mirror.append(marker);
  document.body.append(mirror);
  source.scrollTop=Math.max(0,marker.offsetTop-source.clientHeight*0.32);
  mirror.remove();
}
function setText(value,isSample=false) {
  filter='all';cursor=0;data=null;decisions.clear();anchor=undefined;
  if(mode==='redact'&&!isSample)$('literals').value='';
  source.value=value;
  sample=isSample;
  view='source';
  protectedLines.clear();
  savedSnapshot=null;
  say('');
  evaluate();
  source.scrollTop=0;
}
function restore(item,redacted=false){
  const record=Clean.unpack(item);
  setText(mode==='redact'?record.final:record.original||record.final);
  // Only a previously reviewed masked copy can be re-exported unchanged in Redact.
  if(mode==='redact'&&(!redacted||record.original))return;
  savedSnapshot={...record,redacted};valid=!!record.final.trim();
  result.value=record.final;lineCount=result.value.split('\n').length;
  view='result';
  render();
  result.classList.toggle('long',record.final.length>200);
}
function leaveShelfResult(){
  if(!savedSnapshot)return;
  // Reapplying rules starts from the source preserved with this snapshot.
  savedSnapshot=null;
}
function openDialog(id){
  const dlg=$(id);
  if(dlg.open)return;
  const last=document.activeElement;
  dlg.addEventListener('close',()=>{
    if(last?.isConnected&&!last.closest('[hidden],dialog:not([open])')&&document.activeElement===document.body)last.focus({preventScroll:true});
  },{once:true});
  dlg.showModal();
  dlg.querySelector('button:not([hidden]):not([disabled]),input:not([disabled])')?.focus({preventScroll:true});
}
function question(action,title='replace',message='replaceWarn',yes='replaceYes') {
  text('confirmTitle',tr(title));text('warning',tr(message));text('proceed',tr(yes));
  listen('proceed',()=>{$('confirm').close();action()});
  openDialog('confirm');
}
function replace(action){
  if(!sample&&source.value.trim()&&!savedSnapshot)question(action);
  else action();
}
function persistPrefs(){
  if(!active||readOnly)return;
  remember(prefs).catch(()=>say(tr('fail')));
}
function copyText(){
  result.focus({preventScroll:true});
  result.select();
  let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  say(tr(ok?'copied':'manualCopy'));
  if(ok)$('go').focus({preventScroll:true});
}
function checkBudget(){
  const paired=mode!=='redact'&&$('pair').checked&&!$('pairRow').hidden;
  const final=result.value,original=paired?source.value:null;
  const item=Clean.item(final,original,output.joined);
  const size=Clean.bytes(JSON.stringify(item).replace(/[<>&]/g,'000000'));
  $('confirmSave').disabled=!canOutput()||size>14000;
  text('budget',size>14000?tr('big'):tr(item.content!==final?'compare':'only'));
  return {final,original};
}

async function saveCopy(){
  const {final,original}=checkBudget();
  if($('confirmSave').disabled||loading||readOnly)return;
  loading=true;
  $('confirmSave').disabled=true;
  try {
    await cove.sql.execute('INSERT INTO copies (created,final,original,joins,redacted) VALUES (?, ?, ?, ?, ?)',[new Date().toISOString(),final,original,output.joined,mode==='redact'?1:0]);
    $('storing').close();
    say(tr('stored'));
  }catch{text('budget',tr('fail'))}
  finally{loading=false;$('confirmSave').disabled=false}
}

async function shelf() {
  if(!active)return;
  try{
    const rows=await recent();
    const list=$('records');list.replaceChildren();
    if(!rows.length)list.textContent=tr('empty');
    for(const row of rows){
      const record=document.createElement('div'),show=document.createElement('button'),del=document.createElement('button'),detail=document.createElement('small');
      record.className='row record';
      show.textContent=row.title;
      detail.textContent=new Date(row.created).toLocaleString(prefs.zh?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' · '+tr(row.paired?'compare':'only');
      show.append(detail);
      show.onclick=()=>replace(async()=>{
        try{
          const [entry]=await cove.sql.query('SELECT final,original,joins,redacted FROM copies WHERE id=?',[row.id]);
          $('shelf').close();
          if(!entry)return say(tr('notFound'));
          restore(Clean.item(entry.final,entry.original,entry.joins),entry.redacted===1&&entry.original==null);
        }catch{list.textContent=tr('access')}
      });
      del.textContent=tr('delete');
      del.hidden=readOnly;
      del.onclick=()=>question(async()=>{
        try{
          await cove.sql.execute('DELETE FROM copies WHERE id=?',[row.id]);
          await shelf();
        }catch{list.textContent=tr('fail')}
      },'remove','removeWarn','delete');
      record.append(show,del);list.append(record);
    }
    openDialog('shelf');
  }catch{say(tr('access'))}
}

async function accepted(selection){
  if(!selection.id||!supported('ui.acceptBrowserSelection'))return;
  try{await cove.ui.acceptBrowserSelection(selection.id)}
  catch{incoming={...selection,retry:true};render()}
}
function receive(ctx){
  readOnly=!!ctx.readOnly||!!ctx.phone&&!(ctx.phoneCanEdit&&ctx.connected);
  const input=ctx.browserSelection;
  let person;
  if(ctx.surface==='panel'&&input?.format==='cove.browser-selection/1'&&supported('ui.acceptBrowserSelection')&&typeof input.text==='string'&&!known.has(input.id)){
    known.add(input.id);person={id:input.id,body:input.text};
  }else if(ctx.handoff&&!known.has('draft'+ctx.handoff.id)){
    known.add('draft'+ctx.handoff.id);
    let fields={};try{fields=JSON.parse(ctx.handoff.text||'{}')||{}}catch{}
    const entry=ctx.handoff.snapshot?.items?.[fields.index||0];
    const pair=Clean.unpack(entry);
    const body=(fields.original&&pair.original)||pair.final||ctx.handoff.snapshot?.text;
    if(typeof body==='string')person={body};
  }else if(ctx.suggestedText?.text&&!known.has('suggestion')){
    known.add('suggestion');person={body:ctx.suggestedText.text};
  }
  if(person&&person.body.trim()){
    if((sample||!source.value.trim())&&!document.querySelector('dialog[open]')){
      setText(person.body);
      say(tr('received'));
      void accepted(person);
    }else incoming=person;
  }
  render();
}

function bind(){
  for(const button of document.querySelectorAll('#modes button'))button.onclick=()=>switchMode(button.dataset.mode);
  for(const control of document.querySelectorAll('.controls input,.controls select,#literals')){
    control.oninput=()=>{
      leaveShelfResult();say('');
      if(control.id==='literals')sample=false;
      evaluate();
    };
  }
  $('confirmRedaction').onchange=render;
  listen('nextMatch',()=>{
    matchIndex=(matchIndex+1)%output.matches.length;
    const {start,end}=output.matches[matchIndex];
    source.focus({preventScroll:true});
    selectRange(start,end);
    render();
  });
  listen('maskSelection',()=>{
    const selected=source.value.slice(source.selectionStart,source.selectionEnd).trim();
    if(!selected)return say(tr('selectMask'));
    leaveShelfResult();
    $('literals').value=[$('literals').value,selected].filter(Boolean).join('\n');
    sample=false;say('');evaluate();
  });
  listen('reuse',()=>setText(previousText));
  listen('sourceTab',()=>{if(mode==='redact')$('confirmRedaction').checked=false;switchView('source','source')});
  listen('reviewTab',()=>openReview(pending.length?'pending':'all'));
  listen('jumpPending',()=>{openReview('pending');$('pendingEdits').focus()});
  listen('focus',toggleFocus);
  listen('position',revealSource);
  for(const mode of ['all','pending','picked'])listen(mode+'Edits',()=>openReview(mode));
  listen('undoDecision',()=>{
    decisions.delete(data.edits[cursor].line);
    evaluate(false);
    document.querySelector('.options button[aria-pressed=true]')?.focus({preventScroll:true});
  });
  listen('resultTab',()=>switchView('result'));
  listen('prev',()=>advance(-1));listen('next',()=>advance(1));
  for(const id of ['join','hyphen','stop'])listen(id,()=>{
    decisions.set(data.edits[cursor].line,id==='stop'?'break':id);
    evaluate(false);
  });
  listen('go',()=>{
    if(view==='result'){if(canOutput())copyText()}
    else if(view==='review'&&canAdvance())advance(1);
    else switchView('result');
  });
  listen('lang',()=>{
    prefs.zh=!prefs.zh;
    display();say('');
    if(sample&&view==='source'&&!decisions.size&&!protectedLines.size){
      const [,pair,preset]=examples[mode][exampleIndex];
      if(preset?.literals)$('literals').value=localized(preset.literals);
      setText(localized(pair),true);
    }else if(mode==='redact'||mode==='list')evaluate();else render();
    persistPrefs();
  });
  listen('example',showExamples);
  listen('clear',()=>replace(()=>{setText('');source.focus()}));
  source.onfocus=()=>{if(sample)source.select()};
  source.onpaste=()=>{if(sample)source.select()};
  source.onbeforeinput=event=>{
    anchor=event.inputType==='insertText' || event.inputType==='insertLineBreak'?source.selectionStart:undefined;
  };
  source.oninput=()=>{
    if(mode==='redact'&&(sample||!source.value))$('literals').value='';
    sample=false;savedSnapshot=null;
    if(![tr('changed'),tr('lostLock')].includes($('status').textContent))say('');
    if(protectedLines.size||decisions.size){
      const moved=Clean.rebase(data.lines,source.value,decisions,protectedLines,anchor);
      decisions=moved.choices;
      protectedLines=moved.locks;
      if(moved.dropped||moved.unlocked)say(tr(moved.dropped?'changed':'lostLock'));
    }
    anchor=undefined;evaluate();
  };
  listen('protect',()=>{
    if(protectedLines.size)protectedLines.clear();
    else{
      const start=source.selectionStart,end=source.selectionEnd;
      if(start===end)return say(tr('select'));
      const first=source.value.slice(0,start).split('\n').length-1;
      const last=source.value.slice(0,end-(source.value[end-1]==='\n'?1:0)).split('\n').length-1;
      for(let i=first;i<=last;i++)protectedLines.add(i);
    }
    leaveShelfResult();say('');evaluate();
  });
  listen('rules',()=>{
    for(const rule of rules)$(rule).checked=prefs[rule];
    openDialog('settings');
  });
  listen('apply',()=>{
    for(const rule of rules)prefs[rule]=$(rule).checked;
    persistPrefs();
    $('settings').close();leaveShelfResult();
    if(view==='review')view='source';
    say('');evaluate();
  });
  listen('take',()=>{
    const use=()=>{const p=incoming;incoming=null;if(!p.retry)setText(p.body);say(tr('received'));render();void accepted(p)};
    if(incoming.retry)use();else replace(use);
  });
  listen('skip',()=>{incoming=null;render()});
  listen('import',async()=>{
    const destination=mode;
    try{
      const file=await cove.files.open();
      if(file&&mode===destination)replace(()=>setText(file.text));
      else say(tr('aborted'));
    }
    catch{say(tr('denied'))}
  });
  listen('export',async()=>{
    if(!canOutput())return;
    if(Clean.bytes(result.value)>1048576)return say(tr('fileLimit'));
    try{
      const file=await cove.files.save({name:'clean-copy.txt',text:result.value});
      say(tr(file?.downloaded?'exportOK':'aborted'));
    }catch{say(tr('denied'))}
  });
  listen('draft',async()=>{
    if(!canOutput())return;
    if(Clean.bytes(result.value)>16384)return say(tr('limit'));
    drafting=$('draft').disabled=true;
    try{await cove.chat.addToDraft(result.value);say(tr('added'))}
    catch{say(tr('denied'))}
    finally{drafting=false;render()}
  });
  listen('saved',shelf);
  listen('save',()=>{
    if(!canOutput())return;
    $('pairRow').hidden=mode==='redact'||source.value===result.value;
    $('pair').checked=false;checkBudget();openDialog('storing');
  });
  $('pair').onchange=checkBudget;
  listen('confirmSave',saveCopy);
  listen('reviewChat',async()=>{
    $('shelf').close();
    try{await cove.ui.reviewContext()}catch{say(tr('shareFail'))}
  });
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  document.addEventListener('keydown',e=>{
    if(e.isComposing||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'&&focused){toggleFocus();$('focus').focus({preventScroll:true})}
    if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();$('go').click()}
    if(view==='review'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}
  });
  document.addEventListener('paste',e=>{
    if(document.querySelector('dialog[open]')||e.target===$('literals')||e.target===source&&view==='source')return;
    const pasted=e.clipboardData?.getData('text/plain');
    if(!pasted)return;
    e.preventDefault();
    replace(()=>{setText(pasted);source.focus()});
  });
}

async function start(){
  display();bind();useExample();
  if(!window.cove)return;
  try{
    await cove.ready;
    host=true;
    if(!cove.ui.getContext().phone)await cove.sql.migrate(steps);
    cove.actions.register('copies.list',copiesForReview);
    active=true;
    const initial=await restorePreferences();
    for(const key of Object.keys(prefs))if(typeof initial[key]==='boolean')prefs[key]=initial[key];
    display();
    if(sample)useExample(exampleIndex);
    else if(view==='source')evaluate();
    cove.ui.onContextChange(receive);
    receive(cove.ui.getContext());
  }catch{say(tr('init'));render()}
}
start();
