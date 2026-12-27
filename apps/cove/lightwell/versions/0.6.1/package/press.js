import {t,local} from './locale.js';
import {specimens,papers,studies,number,clamp,arrange,freshSheet,finished} from './herbarium.js';
import {fullDay,monthOf} from './calendar.js';
import {makePress} from './impressions.js';

const $=id=>document.getElementById(id);
const tabs=['compose','lettering','lessons','collect','proof'];
const controls=['arrange','inscribe','studyLink','albumLink'];
const copy=sheet=>JSON.parse(JSON.stringify(sheet));
const setting=(el,value)=>el.setAttribute('aria-pressed',String(value));
const supports=key=>Boolean(cove.supports?.(key));
function tile(label,action) {
  const el=document.createElement('button');
  el.textContent=t(label);el.type='button';el.onclick=action;
  return el;
}

export function mountPress({store,state,show,message}) {
  let press,sheet,revision,selected=-1,mode='compose',activeStudy,stock=0,orientation;
  let offset=0,item,collected=new Set(),savedLight,opened=false,loading=false,changing=false;
  let pending=false,syncing=false,conflict=false,proofToken=0;
  const paper=$('paper'),undo=[],redo=[];
  const current=()=>sheet.pieces[selected];
  const editable=()=>state().writable&&!changing;
  const work=()=>mode!=='collect'&&mode!=='proof';
  function fail() {if(state().view==='press')message(t('Could not finish that step. Check the connection and try again.'));}
  function bind(id,action) {$(id).onclick=()=>Promise.resolve().then(action).catch(fail);}
  function draftStatus() {
    $('draftHint').textContent=!state().writable?t('Read only. Changes stay in this view.'):
      conflict?t('Another view changed the draft. Keep yours in the album.'):
      syncing?t('Saving draft…'):pending?t('Draft not saved. Edit to retry.'):
      revision?t('Draft saved on this workbench.'):t('Move a specimen or choose a study to begin.');
    $('savePrint').disabled=!editable()||!sheet.pieces.length;
  }
  // Serialize local snapshots. A stale surface can still keep its own print
  // without replacing the work in progress on another device.
  async function sync() {
    pending=true;
    if(syncing)return;
    syncing=true;
    draftStatus();
    try {
      while(pending&&state().writable&&!conflict) {
        pending=false;
        const next=await store.sketch(copy(sheet),revision);
        if(!next){conflict=true;break;}
        revision=next;
      }
    } catch { pending=true; }
    finally {syncing=false;draftStatus();}
  }
  function draw() {
    const original=mode==='proof'?item.sheet:sheet;
    press.draw(paper,original,mode==='compose'?selected:-1);
    paper.tabIndex=mode==='compose'?0:-1;
    paper.style.touchAction=mode==='compose'?'none':'pan-y';
    paper.setAttribute('aria-label',(original.title||t('Botanical print'))+'. '+original.pieces.map(p=>t(specimens[p.id])).join(', ')+
      (mode==='compose'?local('. Drag a specimen or use arrow keys to move it.','。拖动标本或用方向键移动。','。標本をドラッグするか矢印キーで移動してください。','. 표본을 끌거나 방향키로 옮기세요.'):''));
  }
  function refresh() {
    selected=Math.min(selected,sheet.pieces.length-1);
    draw();
    $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
    $('blank').disabled=!sheet.pieces.length;
    const piece=current();
    $('pieceTools').hidden=!piece;
    if(piece) {
      $('pieceLabel').textContent=t(specimens[piece.id])+' · '+(selected+1)+' / '+sheet.pieces.length;
      $('scale').value=piece.size;$('rotate').value=piece.angle;
      $('front').disabled=selected===sheet.pieces.length-1;
    }
    $('pressHint').textContent=sheet.pieces.length===16?t('All 16 places are full. Remove a specimen to add another.'):
      piece?t('Drag on paper or use arrow keys.'):t('Choose a specimen, then drag it on the paper.');
    $('workTitle').value=sheet.title;
    $('inscription').value=sheet.caption;
    $('inspire').textContent=t(studies[sheet.study].question);
    [...$('papers').children].forEach((el,i)=>setting(el,sheet.paper===i));
    const seal=t(sheet.seal||savedLight),date=fullDay(state().day);
    $('seal').textContent=sheet.seal?local('Remove '+seal+' seal','移除'+seal+'印章','「'+seal+'」の印を外す','‘'+seal+'’ 도장 빼기'):
      savedLight?local('Add '+seal+' seal','盖上'+seal+'印章','「'+seal+'」の印を押す','‘'+seal+'’ 도장 찍기'):t('No saved color');
    $('redate').hidden=sheet.day===state().day;
    $('redate').textContent=local('Change to '+date,'改为'+date,date+'に変更',date+'로 변경');
    $('seal').disabled=!savedLight&&!sheet.seal;
    $('sealHint').textContent=fullDay(sheet.day)+' · '+(sheet.seal?t('The jewel will appear on your print.'):
      savedLight?t('Optional jewel from this day. No journal text is copied.'):t('Light this day in the calendar to add its jewel.'));
    draftStatus();
  }
  function tab(name) {
    mode=name;
    tabs.forEach((id,i)=>{
      $(id).hidden=id!==name;
      if(controls[i])setting($(controls[i]),id===name);
    });
    $('drawers').hidden=!work();
    $('saveTools').hidden=!work()||name==='lessons';
    $('tray').scrollTop=0;
    $('status').hidden=true;
    if(name==='lessons')choose(sheet.study);
    if(name==='compose'&&selected<0)selected=sheet.pieces.length-1;
    refresh();
  }
  function remember(){
    undo.push(copy(sheet));
    if(undo.length>50)undo.shift();
    redo.length=0;
  }
  function update(fn) {
    remember();fn();refresh();sync();
  }
  function replace(next) {
    update(()=>{sheet=next;selected=next.pieces.length-1;});
    readLight();
    tab('compose');
  }
  function travel(from,to) {
    if(!from.length)return;
    to.push(copy(sheet));
    sheet=from.pop();selected=sheet.pieces.length-1;
    readLight();refresh();sync();
  }
  async function readLight() {
    const key=sheet.day;
    savedLight=undefined;
    try {
      const entries=monthOf(key)===state().month?state().rows:await store.month(monthOf(key));
      if(sheet.day===key){
        savedLight=entries.find(row=>row.day===key)?.mood;
        if(mode==='lettering'&&state().view==='press')refresh();
      }
    } catch { /* The optional seal can wait until the next visit. */ }
  }
  function choose(index) {
    activeStudy=index;
    const study=studies[index];
    [...$('studyGrid').children].forEach((el,i)=>{
      setting(el,i===index);
      el.textContent=(collected.has(i)?'✦ ':number(i+1)+' ')+t(studies[i].title);
    });
    $('brief').textContent=t(study.question);
    $('ingredients').replaceChildren();
    for(const id of study.ids){
      const icon=new Image();icon.src=press.stock[id].tile.toDataURL();
      icon.alt=icon.title=t(specimens[id]);$('ingredients').append(icon);
    }
    $('progress').textContent=local(
      collected.size+' of 12 collected. Keep a print with all three specimens to mark this study. You can undo a new layout.',
      '已收集 '+collected.size+' / 12。将三个标本都放进花笺并收藏即可完成。新构图可以撤销。',
      '完成 '+collected.size+' / 12。三つの標本をすべて配置して作品集に保存しましょう。新しい配置は元に戻せます。',
      collected.size+' / 12 완료. 표본 세 개를 모두 넣고 작품집에 저장하세요. 새 배치는 되돌릴 수 있어요.');
  }
  function add(id) {
    if(sheet.pieces.length>=16){message(t('Remove a specimen to make room.'));return;}
    update(()=>{
      const n=sheet.pieces.length;
      sheet.pieces.push({id,x:n?250+(n*107)%290:390,y:n?260+(n*79)%218:416,size:n?270:448,angle:0});
      selected=n;
    });
    if(matchMedia('(max-width:740px)').matches)$('book').scrollTop=0;
  }
  function showStock(i) {
    stock=i;
    [...$('stock').children].forEach((el,index)=>setting(el,index===stock));
    $('tiles').replaceChildren();
    for(let id=i*9;id<i*9+9;id++) {
      const el=tile('',()=>add(id));
      el.setAttribute('aria-label',local('Add '+t(specimens[id]),'添加'+t(specimens[id]),t(specimens[id])+'を追加',t(specimens[id])+' 추가'));el.title=t(specimens[id]);
      el.append(press.stock[id].tile);
      $('tiles').append(el);
    }
  }
  function pointer(event){
    const r=paper.getBoundingClientRect();
    return {x:(event.clientX-r.left)*780/r.width,y:(event.clientY-r.top)*980/r.height};
  }
  function position(x,y) {
    current().x=clamp(Math.round(x),70,710);
    current().y=clamp(Math.round(y),125,680);
    draw();
  }
  paper.onpointerdown=event=>{
    if(mode!=='compose'||orientation||event.button!==0)return;
    const {x,y}=pointer(event);
    const hit=press.hit(sheet.pieces,x,y);
    if(hit===-1)return;
    selected=hit;
    orientation={dx:current().x-x,dy:current().y-y,id:event.pointerId};
    paper.setPointerCapture(event.pointerId);
    refresh();
  };
  paper.onpointermove=event=>{
    if(event.pointerId!==orientation?.id||!current())return;
    if(!orientation.moved){remember();orientation.moved=true;}
    const {x,y}=pointer(event);
    position(x+orientation.dx,y+orientation.dy);
  };
  paper.onlostpointercapture=()=>{
    if(orientation?.moved){refresh();sync();}
    orientation=null;
  };
  paper.onkeydown=e=>{
    if(!current()||mode!=='compose')return;
    const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    const step=e.shiftKey?28:6;
    update(()=>position(current().x+step*delta[0],current().y+step*delta[1]));
  };
  for(const [id,field] of [['scale','size'],['rotate','angle'],['workTitle','title'],['inscription','caption']]){
    const input=$(id);
    let on=false;
    input.oninput=()=>{
      if(!on){on=true;remember();}
      if(input.type==='range')current()[field]=Number(input.value);
      else sheet[field]=input.value;
      draw();sync();
    };
    input.onchange=input.onblur=()=>{on=false;refresh();};
  }
  function initialize(){
    [t('Flowers'),t('Foliage'),t('Wings')].forEach((label,i)=>$('stock').append(tile(label,()=>showStock(i))));
    showStock(0);
    for(const study of studies)$('studyGrid').append(tile(study.title,()=>choose(study.id)));
    papers.forEach(([name,color],i)=>{
      const el=tile(name,()=>update(()=>{sheet.paper=i;}));
      el.style.background=color;
      $('papers').append(el);
    });
  }
  async function album(page=0) {
    const token=++proofToken;
    const {items,more}=await store.prints(page);
    if(state().view!=='press'||token!==proofToken)return;
    offset=page;
    $('albumGrid').replaceChildren();
    for(const print of items) {
      const el=tile('',()=>showProof(print));
      const thumb=document.createElement('canvas');
      thumb.width=234;thumb.height=294;
      press.draw(thumb,print.sheet);
      const name=document.createElement('span');
      name.textContent=print.sheet.title||t(studies[print.sheet.study].title);
      el.append(thumb,name);
      $('albumGrid').append(el);
    }
    $('earlierPrints').disabled=!page;
    $('laterPrints').disabled=!more;
    $('albumNum').textContent=local('Page '+(page/6+1),'第 '+(page/6+1)+' 页',(page/6+1)+'ページ',(page/6+1)+'쪽');
    $('collectionHint').textContent=items.length?local(
      collected.size+' of 12 studies collected. Open a print to export it or edit a copy.',
      '已收集 '+collected.size+' / 12 幅习作。打开花笺可以导出或编辑副本。',
      '完成 '+collected.size+' / 12。作品を開くと書き出したり複製して編集したりできます。',
      '본보기 '+collected.size+' / 12 완료. 작품을 열어 내보내거나 사본을 편집하세요.'):
      t('Your album is empty. Choose a study, add a personal line and keep your first print.');
    tab('collect');
  }
  function showProof(print){
    item=print;
    const {sheet:work}=print;
    $('workDate').textContent=fullDay(work.day);
    $('proofTitle').textContent=work.title||t(studies[work.study].title);
    $('proofCaption').textContent=work.caption;
    $('proofList').textContent=work.pieces.map(p=>t(specimens[p.id])).join(' · ');
    const study=t(studies[work.study].title);
    $('milestone').textContent=finished(work)?'✦ '+local(study+' collected','已收藏「'+study+'」','「'+study+'」を保存','‘'+study+'’ 저장됨')+' · '+collected.size+' / 12':t('Free composition · Saved in album');
    $('deleteCheck').hidden=true;$('deletePrint').hidden=!editable();
    const png=supports('media.export');
    $('exportPrint').hidden=!png&&!supports('files.save');
    $('exportPrint').textContent=png?t('Export PNG'):t('Save illustrated Markdown');
    $('exportHint').textContent=$('exportPrint').hidden?t('File export is unavailable in this view.'):t('The print includes the date, lettering and any seal you added.');
    tab('proof');
    $('book').scrollTop=0;
  }
  bind('openPress',async()=>{
    if(loading)return;
    loading=true;
    const label=$('openPress').lastChild;
    const waiting=setTimeout(()=>{label.textContent=t('Opening…');},350);
    try {
      if(!press) {press=await makePress();initialize();}
      for(const [i,el] of [...$('stock').children].entries())el.textContent=t(['Flowers','Foliage','Wings'][i]);
      for(const [i,el] of [...$('papers').children].entries())el.textContent=t(papers[i][0]);
      showStock(stock);
      collected=await store.collected();
      if(!opened||(!syncing&&!pending&&!conflict)) {
        const draft=await store.workbench();
        // Rebuild only the untouched sample after a language or date change.
        if(!opened||draft.revision!==revision||(!draft.sheet&&!revision&&!undo.length&&!redo.length)) {
          const day=state().day;
          revision=draft.revision;
          sheet=draft.sheet||arrange(freshSheet(day,Number(day.slice(5,7))-1));
          selected=sheet.pieces.length-1;
          undo.length=redo.length=0;
        }
        opened=true;
      }
      show('press',t('Flower press'));
      readLight();
      tab('compose');
    } catch {message(t('Could not open the workbench. Check the connection and try again.'));}
    finally {loading=false;clearTimeout(waiting);label.textContent=t('Flower press');}
  });
  for(let i=0;i<3;i++)bind(controls[i],()=>tab(tabs[i]));
  bind('prevPiece',()=>{selected=(selected+sheet.pieces.length-1)%sheet.pieces.length;refresh();});
  bind('nextPiece',()=>{selected=(selected+1)%sheet.pieces.length;refresh();});
  bind('blank',()=>update(()=>{sheet.pieces=[];selected=-1;}));
  bind('undo',()=>travel(undo,redo));
  bind('redo',()=>travel(redo,undo));
  bind('removePiece',()=>update(()=>sheet.pieces.splice(selected,1)));
  bind('front',()=>update(()=>{
    sheet.pieces.push(...sheet.pieces.splice(selected,1));
    selected=sheet.pieces.length-1;
  }));
  bind('redate',()=>{
    update(()=>{sheet.day=state().day;sheet.seal='';});
    readLight();
  });
  bind('seal',()=>update(()=>{sheet.seal=sheet.seal?'':savedLight;}));
  bind('template',()=>replace(arrange(freshSheet(state().day,activeStudy))));
  bind('beginStudy',()=>replace(freshSheet(state().day,activeStudy)));
  bind('albumLink',()=>album());
  bind('earlierPrints',()=>album(offset-6));
  bind('laterPrints',()=>album(offset+6));
  bind('resume',()=>tab('compose'));
  bind('newStudy',()=>replace(arrange(freshSheet(state().day,(item.sheet.study+1)%studies.length))));
  bind('remix',()=>replace(copy(item.sheet)));
  bind('savePrint',async()=>{
    if(!editable()||!sheet.pieces.length)return;
    const print={id:crypto.randomUUID(),sheet:copy(sheet)};
    changing=true;draftStatus();
    try {
      await store.keep(print.id,print.sheet);
      if(finished(print.sheet))collected.add(print.sheet.study);
      changing=false;
      if(state().view==='press')showProof(print);
    } finally {changing=false;draftStatus();}
  });
  bind('deletePrint',()=>{$('deleteCheck').hidden=false;$('deletePrint').hidden=true;$('leavePrint').focus();});
  bind('leavePrint',()=>{$('deleteCheck').hidden=true;$('deletePrint').hidden=false;$('deletePrint').focus();});
  bind('confirmDelete',async()=>{
    if(!editable())return;
    changing=true;
    try {
      await store.discardPrint(item.id);
      collected=await store.collected();
      await album();
    } finally {changing=false;draftStatus();}
  });
  bind('exportPrint',async()=>{
    const name='Lightwell-Plate-'+number(item.sheet.study+1)+'-'+item.sheet.day;
    $('exportPrint').disabled=true;
    try {
      const result=supports('media.export')
        ?await cove.media.export({name:name+'.png',dataUrl:paper.toDataURL('image/png')})
        :await cove.files.save({name:name+'.md',text:'![Botanical print]('+paper.toDataURL('image/jpeg',.87)+')'});
      if(state().view==='press')message(result?.downloaded?t('Export started.'):t('Export canceled.'));
    } finally {$('exportPrint').disabled=false;}
  });
  return ()=>{if(opened&&state().view==='press')draftStatus();};
}
