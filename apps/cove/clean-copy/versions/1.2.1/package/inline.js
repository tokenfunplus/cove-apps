'use strict';
const $=id=>document.getElementById(id);
const tx=(id,s)=>{$(id).textContent=s};
let items=[],index=0,zh=false,original=false,big=false,savedHeight=0,received=false;
const t=(en,cn)=>zh?cn:en;
let comparing=false, changeIndex=0;
const scrolls=[0,0];

// Derive joins only from the two shared strings. Today's rules may differ.
function compareJoins(before,after){
  if(!before||!after)return [];
  const separator=/[\s\-\u00ad\u2010\u2011]/;
  let a=0,b=0;
  const joins=[];
  while(a<before.length||b<after.length){
    const start=a, end=b;
    while(a<before.length&&separator.test(before[a]))a++;
    while(b<after.length&&separator.test(after[b]))b++;
    const left=before.slice(start,a),right=after.slice(end,b);
    if(left!==right&&/[\r\n]/.test(left)&&!(/[\r\n]/.test(right))){
      joins.push({before:[start,a],after:[end,b]});
    }
    if(before[a]!==after[b])return [];
    a++;b++;
  }
  return joins;
}
function excerpt(target,text,[start,end]){
  const mark=document.createElement('mark');
  const prefix=Array.from(text.slice(Math.max(0,start-65),start));
  const suffix=Array.from(text.slice(end,end+65));
  const clean=str=>str.replace(/\s+/g,' ');
  const gap=text.slice(start,end).replace(/\u00ad/g,'-').replace(/ *(\r\n|\r|\n) */g,' ↵ ');
  mark.textContent=prefix.slice(-3).join('')+gap+suffix.slice(0,3).join('');
  target.replaceChildren((start>prefix.join('').length||prefix.length>21?'…':'')+clean(prefix.slice(-21,-3).join('')),
    mark,clean(suffix.slice(3,21).join(''))+(suffix.length>21?'…':''));
  target.scrollTop=0;
}
function change(delta=0){
  const item=items[index];
  const n=item?.joins?.length||0;
  $('compare').hidden=!n;
  $('compare').setAttribute('aria-expanded',String(comparing));
  tx('compare',comparing?t('Read text','读全文'):t('Changes','改动')+' · '+n);
  $('compareView').hidden=!comparing;
  $('words').hidden=comparing;
  if(!n||!comparing)return;
  changeIndex=(changeIndex+n+delta)%n;
  const join=item.joins[changeIndex];
  tx('oldLabel',t('Original','原文'));
  tx('newLabel',t('Clean copy','净稿'));
  $('pairs').classList.toggle('big',big);
  excerpt($('old'),item.original,join.before);
  excerpt($('new'),item.final,join.after);
  $('earlier').hidden=$('later').hidden=n===1;
  $('earlier').setAttribute('aria-label',t('Previous change','上一处改动'));
  $('later').setAttribute('aria-label',t('Next change','下一处改动'));
  tx('changeCount',t('Join ','拼合 ')+(changeIndex+1)+' / '+n);
}
function show(){
  document.documentElement.lang=zh?'zh-Hans':'en';
  const item=items[index];
  $('toggle').hidden=!item?.original;
  tx('lang',t('中文','EN'));
  $('lang').lang=t('zh-Hans','en');
  tx('count',comparing?t('Compare joins','对照改动'):t(original?'Original':'Cleaned text',original?'原文':'净稿'));
  tx('toggle',t(original?'Clean copy':'Original',original?'查看净稿':'查看原文'));
  const words=$('words');
  words.textContent=item?(original?item.original:item.final):t('No text in this selection.','这份分享没有文本。');
  words.classList.toggle('big',big);
  change();
  words.scrollTop=scrolls[Number(original)];
  tx('expand',big?'A−':'A+');
  $('expand').setAttribute('aria-label',t(big?'Use regular text':'Enlarge text',big?'恢复字号':'放大字号'));
  $('prev').hidden=$('next').hidden=items.length<2;
  $('prev').setAttribute('aria-label',t('Previous copy','上一份'));
  $('next').setAttribute('aria-label',t('Next copy','下一份'));
  tx('at',items.length>1?String(index+1)+' / '+items.length:'');
  $('open').hidden=!item||!cove.supports?.('ui.openPanelWithDraft');
  tx('open',t('Open in panel','带到侧栏'));
  tx('status','');
}
function read(ctx){
  if(received||!ctx.snapshot)return;
  received=true;
  const snapshot=ctx.snapshot;
  items=snapshot.items?.map(item=>{
    const copy=Clean.unpack(item);
    return {...copy,joins:compareJoins(copy.original,copy.final)};
  })||[];
  if(!items.length&&snapshot.text)items=[{final:snapshot.text,original:''}];
  show();
}
function remember(){if(!comparing)scrolls[Number(original)]=$('words').scrollTop}
$('toggle').onclick=()=>{remember();original=!original;comparing=false;show()};
$('lang').onclick=()=>{remember();zh=!zh;show()};
$('expand').onclick=()=>{remember();big=!big;show()};
$('compare').onclick=()=>{remember();comparing=!comparing;show()};
$('earlier').onclick=()=>change(-1);
$('later').onclick=()=>change(1);
function page(n){
  index=(index+n+items.length)%items.length;
  original=comparing=false;changeIndex=0;scrolls.fill(0);show();
}
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='Escape'&&comparing){$('compare').click();$('compare').focus();return}
  const delta=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(!delta)return;
  if(comparing)change(delta);
  else if(items.length>1)page(delta);
  else return;
  e.preventDefault();
});
$('prev').onclick=()=>page(-1);
$('next').onclick=()=>page(1);
$('open').onclick=async()=>{
  try{
    const result=await cove.ui.openPanelWithDraft(JSON.stringify({index,original}));
    if(result?.ok===false)throw Error();
  }
  catch{tx('status',t('Could not open. Try again from Chat.','未能打开，请从聊天中重试。'))}
};
async function start(){
  try{
    await cove.ready;
    cove.ui.onContextChange(read);
    read(cove.ui.getContext());
    if(cove.supports?.('ui.setInlineHeight')){
      new ResizeObserver(()=>{
        const next=Math.ceil($('card').getBoundingClientRect().height);
        if(savedHeight!==next){
          savedHeight=next;
          cove.ui.setInlineHeight(next).catch(()=>{});
        }
      }).observe($('card'));
    }
  }catch{tx('status','Reopen this answer in Cove to view the saved excerpt.')}
}
start();
