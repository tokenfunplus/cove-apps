import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../apps/cove/clean-copy/versions/1.2.1/package/'+name,import.meta.url),'utf8');
const Clean=vm.runInThisContext('(() => {\n'+read('clean.js')+'\nreturn Clean;\n})()');
const run=(input,options,overrides)=>Clean.result(Clean.plan(input,options),new Map(overrides));

test('Clean Copy repairs a PDF excerpt and preserves bullets and blank lines',()=>{
  const raw='Meet me at the\ngar-\nden gate.\n\n• North entrance\n• Bring a ticket';
  const out=run(raw);
  assert.equal(out.text,'Meet me at the garden gate.\n\n• North entrance\n• Bring a ticket');
  assert.equal(out.joined,2);
  assert.equal(out.unsure,0);
  assert.equal(run(raw,{},[[1,'break']]).text,'Meet me at the gar-\nden gate.\n\n• North entrance\n• Bring a ticket');
  assert.equal(run(raw,{},[[0,'break'],[1,'break']]).text,raw);
  assert.equal(run('The ferry crosses the\nbay every morn-\ning.').text,'The ferry crosses the bay every morning.');
});

test('Clean Copy defaults to keeping real and uncertain hyphens',()=>{
  assert.equal(run('well-\nbeing').text,'well-being');
  assert.equal(run('self-\ncare').text,'self-care');
  assert.equal(run('un\u00ad\nknown').text,'unknown');
  const raw='astron-\nomical';
  assert.equal(run(raw).text,'astron-omical');
  assert.equal(run(raw).unsure,1);
  assert.equal(run(raw,{},[[0,'join']]).text,'astronomical');
  assert.equal(run(raw,{},[[0,'join']]).unsure,0);
  assert.equal(run(raw,{},[[0,'break']]).text,raw);
  assert.equal(run('order 13-\n042-B').text,'order 13-\n042-B');
});

test('Clean Copy protects structure, locks and source line endings',()=>{
  for(const raw of [
    '• Bring\n• Another\n1. Pack\n2. Go',
    'Code\n\`\`\`txt\nno\nmerging\n\`\`\`\nFooter',
    'May 4\n| Time | Place |\n|---|---|\n| 1 | Pier |\nMay 5',
    'Item  Price\nTea   12\nJuice  17',
    'Item\tPrice\nTea\t12\nJuice\t17',
    'A bright morning\nAcross a silent hill\nBefore the dawn',
    'Hello.\r\nWe leave later!\r\n\r\n',
    'const x = 2;\nlet y = x;\nreturn y',
    'Contact\ninterested@example.com\nand support',
    '09:15\n10:26',
    'Keep  \nbreaks',
  ])assert.equal(run(raw).text,raw);
  assert.equal(run('line\nline\nline',{locked:new Set([1])}).text,'line\nline\nline');
  assert.equal(run('The rain\r\n in spring.\r\n\r\nMore').text,'The rain in spring.\r\n\r\nMore');
  assert.equal(run('The\nsun',{lines:false}).text,'The\nsun');
  assert.equal(run('gar-\nden',{words:false}).text,'gar-\nden');
  assert.equal(run('Yes.\nNo.',{sentences:false}).text,'Yes. No.');
  assert.equal(run('a'.repeat(120000)+'\nnext').joined,1);
});

test('Clean Copy handles CJK text without adding Latin spaces',()=>{
  const source='\u5468\u516d\u4e0a\u5348\uff0c\u6211\u4eec\u5728\n\u82b1\u56ed\u95e8\u53e3\u89c1\u3002';
  assert.equal(run(source).text,source.replace('\n',''));
  assert.equal(run('\u4eca\u5929\u3002\n\u660e\u5929\u3002').joined,0);
  assert.equal(run('Study\ntogether').text,'Study together');
});

test('Clean Copy only shares originals when selected, including delimiter-like text',()=>{
  const final='A 🌤\n\nOriginal\nwhat a day!';
  const raw='A 🌤\n\nOriginal\nwhat a\nday!';
  const share=Clean.item(final,null,1);
  assert.equal(share.content,final);
  assert.deepEqual(Clean.unpack(share),{final,original:''});
  const pair=Clean.item(final,raw,1);
  assert.deepEqual(Clean.unpack(pair),{final,original:raw});
  assert.deepEqual(Clean.unpack({content:final,detail:'Original included · 13'}),{final,original:''});
  assert.equal(Clean.bytes('🌤'),4);
});

test('Clean Copy uses matching startup migrations and a bounded read-only context action',async()=>{
  const used=[];
  const sand=vm.createContext({Clean,cove:{sql:{query:async sql=>{
    used.push(sql);
    return Array.from({length:10},()=>({final:'abc '.repeat(3000),joins:4,original:null}));
  }}}});
  vm.runInContext(read('store.js'),sand);
  assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(steps)',sand)),JSON.parse(read('cove-startup.json')).steps);
  const snapshot=await vm.runInContext('copiesForReview()',sand);
  assert.ok(snapshot.items.length>0);
  assert.ok(Clean.bytes(JSON.stringify(snapshot))<=59000);
  assert.equal(used.length,1);
  assert.match(used[0],/^SELECT .* LIMIT 10$/);
});

test('Clean Copy distinguishes soft, non-breaking and printed PDF hyphens',()=>{
  assert.equal(run('gar\u2010\nden').text,'garden');
  assert.equal(run('gar\u2011\nden').text,'gar\u2011den');
  assert.equal(run('well\u2010\nbeing').text,'well\u2010being');
  assert.equal(run('un\u00ad\nknown',{},[[0,'hyphen']]).text,'un-known');
  assert.equal(run('re-\ncreation').unsure,1);
  assert.equal(run('re-\ncreation',{},[[0,'hyphen']]).unsure,0);
  assert.equal(run('In 12,\n540 cases').text,'In 12,\n540 cases');
  assert.equal(run('ID 16\n-25').text,'ID 16\n-25');
  const verse='\u6625\u7720\u4e0d\u89c9\u6653\uff0c\n\u5904\u5904\u95fb\u557c\u9e1f\u3002\n\u591c\u6765\u98ce\u96e8\u58f0\uff0c\n\u82b1\u843d\u77e5\u591a\u5c11\u3002';
  assert.equal(run(verse).text,verse);
  assert.equal(run('\u6211\u4eec\u5c06\u5728\n\u4e0a\u6d77\u4f1a\u9762\u3002\n\u8bf7\u5e26\u597d\n\u8f66\u7968\u3002').text,
    '\u6211\u4eec\u5c06\u5728\u4e0a\u6d77\u4f1a\u9762\u3002\n\u8bf7\u5e26\u597d\u8f66\u7968\u3002');
});

test('Clean Copy follows a reviewed break and its specific lock through inserted lines',()=>{
  const before='moved\nastron-\nomical\nmoved\nmoved\nwell-\nbeing';
  const choices=new Map([[1,'join'],[5,'break']]);
  const locks=new Set([4]);
  const inserted='Header\n\n'+before;
  const a=Clean.rebase(before.split('\n'),inserted,choices,locks);
  assert.deepEqual([...a.choices],[[3,'join'],[7,'break']]);
  assert.deepEqual([...a.locks],[6]);
  assert.equal(a.dropped,0);
  const edited=inserted.replace('astron-','Completely astron-');
  const b=Clean.rebase(inserted.split('\n'),edited,a.choices,a.locks);
  assert.equal(b.choices.get(3),'join');
  const changed=edited.replace('astron-','re-');
  const c=Clean.rebase(edited.split('\n'),changed,b.choices,b.locks);
  assert.equal(c.dropped,1);
  assert.deepEqual([...c.choices],[[7,'break']]);
  const d=Clean.rebase(changed.split('\n'),changed.slice('Header\n\n'.length),c.choices,c.locks);
  assert.deepEqual([...d.choices],[[5,'break']]);
  assert.deepEqual([...d.locks],[4]);
});

test('Clean Copy review decisions can be undone independently amid thousands of wraps',()=>{
  const raw='line\n'.repeat(1800)+'astron-\nomical\n\n'+'more text\n'.repeat(2400)+'phyto-\nplankton';
  const data=Clean.plan(raw), overrides=new Map();
  const edits=data.edits.filter(e=>e.uncertain);
  assert.deepEqual(edits.map(e=>e.line),[1800,4203]);
  for(const e of edits)overrides.set(e.line,'join');
  assert.equal(Clean.result(data,overrides).unsure,0);
  overrides.delete(1800);
  const half=Clean.result(data,overrides);
  assert.equal(half.unsure,1);
  assert.match(half.text,/astron-omical/);
  assert.match(half.text,/phytoplankton$/);
  assert.equal(Clean.result(Clean.plan(raw,{words:false}),overrides).text.endsWith('phyto-\nplankton'),true);
  assert.equal(Clean.result(data,overrides).text.endsWith('phytoplankton'),true);
});

const Tools=vm.runInThisContext('(() => {\n'+read('tools.js')+'\nreturn CopyTools;\n})()');
test('List cleanup preserves first spelling, counts discarded rows and sorts numerically',()=>{
  const input='  room 10\r\nRoom 2\r\n  \r\nROOM 10\r\nRoom 2';
  assert.deepEqual(Tools.list(input,{order:'asc',style:'number'}),
    {text:'1. Room 2\n2. room 10',items:2,duplicates:2,blank:1});
  assert.equal(Tools.list(input,{ignoreCase:false}).items,3);
  assert.equal(Tools.list(input,{dedupe:false}).items,4);
  assert.equal(Tools.list(input,{trim:false}).text.startsWith('  room 10'),true);
  assert.equal(Tools.list('1. Pear\t- Tea;Pear,Avocado',{split:'cells',order:'desc',markers:true,style:'bullet'}).text,
    '• Tea\n• Pear\n• Avocado');
  assert.equal(Tools.list(' a, b\nA, B').text,'a, b');
  assert.equal(Tools.list(' \n\t').text,'');
});

test('Transcript cleanup understands SRT counters, WebVTT voices, speaker turns and audio cues',()=>{
  const srt='1\r\n00:00:01,000 --> 00:00:02,500\r\nAva: Hello.\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,900\r\nAva: Good morning.\r\n[Music]';
  const out=Tools.transcript(srt,{cues:true});
  assert.deepEqual(out,{text:'Ava: Hello. Good morning.',times:2,merged:1,labels:2,sounds:1});
  assert.equal(Tools.transcript(srt,{timestamps:false,speakers:'keep'}).text,srt.replaceAll('\r',''));
  assert.equal(Tools.transcript('WEBVTT\n\n00:01.000 --> 00:05.010 align:start\n<v Host>Welcome\nback.</v>').text,'Host: Welcome back.');
  assert.equal(Tools.transcript('3\nFour guests will join at 09:05.').text,'3\nFour guests will join at 09:05.');
  const turns='[00:02] Nia: Hello\nNia: (00:04) again.\n00:08 Sol: Hi!\n00:10 [applause]';
  assert.equal(Tools.transcript(turns).text,'Nia: Hello again.\nSol: Hi!\n[applause]');
  assert.equal(Tools.transcript(turns,{speakers:'drop',cues:true}).text,'Hello\nagain.\nHi!');
  assert.equal(Tools.transcript(turns,{speakers:'keep',cues:true}).text,'Nia: Hello\nNia: again.\nSol: Hi!');
  assert.equal(Tools.transcript('[00:01] \u6797\uff1a\u4eca\u5929\n[00:05] \u6797\uff1a\u89c1\u3002').text,'\u6797\uff1a\u4eca\u5929\u89c1\u3002');
});

test('Redaction covers contacts, IDs and overlapping literal matches without matching regular expressions',()=>{
  const raw='Ticket: A4-820. Call +1 (202) 555-0193 or write to noa+app@example.com.\nID: X199, 123-45-6789.\nNoa [A.B] banana';
  const out=Tools.redact(raw,{literals:'NOA\n[A.B]\nana'});
  assert.equal(out.text,'Ticket: [ID]. Call [phone] or write to [email].\nID: [ID], [ID].\n[private] [private] b[private]');
  assert.equal(out.matches.length,8);
  assert.equal(Tools.redact('Leave A12B, hide A.*B',{literals:'A.*B',style:'blocks'}).text,'Leave A12B, hide ████');
  assert.equal(Tools.redact('tel +86 138 0013 8000\n\u8ba2\u5355\u53f7\uff1aCR-2005').text,'tel [phone]\n\u8ba2\u5355\u53f7\uff1a[ID]');
  assert.equal(Tools.redact('Do not share this').text,'');
  assert.equal(Tools.redact('2026-12-01').matches.length,0);
  for(const [input,literals] of [['name','X'.repeat(4001)],['a'.repeat(12001),'a']]){
    const blocked=Tools.redact(input,{literals});
    assert.equal(blocked.blocked,true);
    assert.equal(blocked.text,'');
  }
});

test('Redaction keeps calendar times intact and consumes complete adjacent phone numbers',()=>{
  const numbers='13800138000 13900139000';
  const raw='2026-12-27 09:00 '+numbers+'\n2025.04.21 22:15';
  const out=Tools.redact(raw);
  assert.equal(out.text,'2026-12-27 09:00 [phone] [phone]\n2025.04.21 22:15');
  assert.deepEqual(out.matches.map(({start,end})=>raw.slice(start,end)),numbers.split(' '));
  assert.equal(Tools.redact('12345 67890 22222 33333 44444').text,'[phone]');
  assert.equal(Tools.redact('2025-04-21 17:15').matches.length,0);
  const adjacent='foo@example.com\u6216\u8005bar@example.org\u3002';
  assert.equal(Tools.redact(adjacent).text,'[email]\u3002');
});

test('Chinese numbered rows lose markers before splitting and deduplication',()=>{
  const input='1\u3001\u82f9\u679c\n2\u3001\u82f9\u679c\n3\u3001\u9999\u8549';
  for(const split of ['cells','lines']){
    const out=Tools.list(input,{markers:true,split});
    assert.equal(out.text,'\u82f9\u679c\n\u9999\u8549');
    assert.equal(out.duplicates,1);
  }
  assert.equal(Tools.list(input).text,input);
});

test('Transcript handles named WebVTT cues, preserved SRT counters and Chinese brackets',()=>{
  const vtt='WEBVTT\n\nfirst\n00:01.000 --> 00:03.000\n<v Ava>Hello.</v>\n\nsecond\n00:03.200 --> 00:05.000\n<v Ava>Goodbye.</v>';
  assert.equal(Tools.transcript(vtt).text,'Ava: Hello. Goodbye.');
  const srt='1\n00:00:01,000 --> 00:00:03,000\nAva: Hello.\n2\n00:00:03,000 --> 00:00:06,000\nAva: Goodbye.';
  assert.equal(Tools.transcript(srt,{timestamps:false}).text,srt);
  const zh='\u301000:10\u3011\u6797\uff1a\u4f60\u597d\uff01\n\u301000:11\u3011\u6797\uff1a\u4e16\u754c\u3002\n\u3010\u638c\u58f0\u3011';
  assert.deepEqual(Tools.transcript(zh,{cues:true}),
    {text:'\u6797\uff1a\u4f60\u597d\uff01\u4e16\u754c\u3002',times:2,merged:1,labels:2,sounds:1});
});

test('Shelf upgrade preserves previous clean and paired copies without trusting them as redacted',async()=>{
  const {DatabaseSync}=await import('node:sqlite');
  const db=new DatabaseSync(':memory:');
  try{
    const shelf120=[
      {sql:'CREATE TABLE preferences (id INTEGER PRIMARY KEY, data TEXT NOT NULL)',params:[]},
      {sql:'CREATE TABLE copies (id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, final TEXT NOT NULL, original TEXT, joins INTEGER NOT NULL)',params:[]}
    ];
    const {steps}=JSON.parse(read('cove-startup.json'));
    assert.deepEqual(steps[0],shelf120);
    for(const {sql} of shelf120)db.exec(sql);
    db.exec("INSERT INTO copies(created, final, original, joins) VALUES ('now', 'A', NULL, 0),('now', 'B C', 'B'||char(10)||'C', 1)");
    for(const {sql} of steps.slice(1).flat())db.exec(sql);
    const saved=db.prepare('SELECT final,original,joins,redacted FROM copies ORDER BY id').all();
    assert.deepEqual(saved.map(row=>Object.values(row)),[['A',null,0,0],['B C','B\nC',1,0]]);
    const sand=vm.createContext({Clean,cove:{sql:{query:async sql=>db.prepare(sql).all()}}});
    vm.runInContext(read('store.js'),sand);
    const {items}=await vm.runInContext('copiesForReview()',sand);
    assert.deepEqual(Clean.unpack(items[0]),{final:'B C',original:'B\nC'});
    assert.deepEqual(Clean.unpack(items[1]),{final:'A',original:''});
  }finally{db.close()}
});
