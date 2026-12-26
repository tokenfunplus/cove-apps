// Model and local requests share a single editable preview. Never send the
// user's text automatically or let a late reply replace a manual change.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {parts,resolve}=HourTime;
  const MIN=60000;
  const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  const node=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el};
  function create({tr,name,formatDate,fullTime,options,now,busy,propose,choose,endTrial,compare,toast,nearest,repair,live,groupId}){
    const dock=$('conductor'),input=$('request'),ask=$('ask');
    let preview=null,slots=[],lastLang='',pending=null,seen=false,source='',cards='',lastSent='',checking=false;
    const context=()=>({...options(),now:now()});
    // A live clock can tick during Cove's confirmation dialog. User edits
    // leave live mode or change the plan. Keep a request's original instant.
    const key=(ctx,request=false)=>JSON.stringify([groupId(),request&&live()?'live':ctx.ms,
      ctx.duration,ctx.anchor,ctx.cities.map(c=>[c.id,c.hours]),slots]);
    let review=null,feedbackKey='';
    function notice(value='',warning=false){
      const el=$('guideNotice');
      el.hidden=!value;el.dataset.warning=warning;text(el,value);
      feedbackKey=value&&!pending&&!checking?key(options(),true):'';
    }
    function hideReview(){review=null;$('reviewAI').hidden=true}
    function controls(){
      const working=!!pending;
      const ai=HourHost.canGenerate();
      input.readOnly=working;
      $('runAI').hidden=working||!ai;
      $('stopAI').hidden=!working;
      $('runLocal').hidden=working;
      $('runLocal').disabled=$('runAI').disabled=!input.value.trim();
      for(const button of $('examples').children)button.disabled=working;
      const origin=source==='passage'?tr('Shared passage. ','来自对话片段。'):source==='answer'?tr('Shared answer. ','来自对话回答。'):'';
      text($('routing'),origin+(ai?
        tr('Ask AI shares this text, cities and dial time with your Cove model.','点「交给 AI」会把这段文字、城市和表盘时间交给 Cove 模型。'):
        tr('Local commands only. Open in Cove to use AI.','当前仅用本地解析。在 Cove 中可调用 AI。')));
    }
    function labels(){
      lastLang=options().lang;
      const ai=HourHost.canGenerate();
      text(ask.querySelector('span'),ai?tr('Ask AI','AI 排期'):tr('Ask','一句排期'));
      ask.dataset.short=ai?'AI':tr('Ask','排期');
      ask.title=tr('Plan from a message (/)','用一句话排期 (/)');
      text($('guideTitle'),ai?tr('Ask Hourwire','AI 排期'):tr('Quick plan','一句排期'));
      $('foldGuide').setAttribute('aria-label',tr('Collapse panel','收起面板'));
      text($('requestLabel'),tr('Message or scheduling request','消息或排期要求'));
      text($('runAI'),tr('Ask AI ↗','交给 AI ↗'));
      text($('runLocal'),ai?tr('Run locally ↵','本地解析 ↵'):tr('Try on dial ↵','在表盘预览 ↵'));
      $('runLocal').title=tr('Enter to preview locally','按回车在本地预览');
      $('runAI').title=tr('⌘ or Ctrl + Enter to ask your Cove model','⌘ 或 Ctrl + 回车交给 Cove 模型');
      text($('reviewTitle'),tr('Check this suggestion before moving the dial','转动表盘前，请核对 AI 建议'));
      text($('editAI'),tr('Edit','修改要求'));
      text($('acceptAI'),tr('Preview on dial','在表盘预览'));
      text($('stopAI'),tr('Stop generation','停止生成'));
      text($('dropTrial'),tr('Discard','放弃预览'));
      text($('keepTrial'),tr('Save as group','存为新组'));
      text($('pickLabel'),tr('Options','候选时间'));
      text($('compareTrial'),tr('Compare ↗','对比方案 ↗'));
      const examples=preview?[
        [tr('Check fit','查冲突'),tr('Does this time work?','这个时间合适吗？')],
        [tr('−15 min','提前 15 分'),tr('15 minutes earlier','提前 15 分钟')],
        [tr('+30 min','晚半小时'),tr('30 minutes later','再晚半小时')]
      ]:[
        [tr('3 cities','三城排期'),tr('Find a 45 minute meeting in Shanghai, London and New York next week.','下周上海、伦敦、纽约，找 45 分钟开会')],
        [tr('From a text','换算消息'),tr('Are you available next Friday at 3 PM Eastern?','下周五美东时间下午 3 点方便吗？')],
        [tr('+30 min','晚半小时'),tr('30 minutes later','再晚半小时')]
      ];
      $('examples').replaceChildren(...examples.map(([label,value])=>{
        const button=node('button',label);
        button.title=value;
        button.onclick=()=>{
          if(pending)return;
          hideReview();source='';checking=false;input.value=value;notice();controls();input.focus({preventScroll:true});
        };
        return button;
      }));
      controls();
    }
    const offset=n=>'UTC'+(n<0?'−':'+')+String(Math.floor(Math.abs(n)/60)).padStart(2,'0')+':'+String(Math.abs(n)%60).padStart(2,'0');
    function local(slot,c){
      const a=parts(slot.ms,c.zone),b=parts(slot.ms+slot.duration*MIN,c.zone);
      const ambiguous=resolve(a.date,a.minute,c.zone).length>1;
      return {a,b,extra:ambiguous?' · '+offset(a.offset):'',
        range:fullTime(a.minute)+'–'+fullTime(b.minute)+(b.date!==a.date?' +1':'')};
    }
    function choices(ctx){
      const display=slots.length>0&&!!preview;
      $('pickHead').hidden=$('candidates').hidden=!display;
      $('compareTrial').hidden=slots.length<2;
      if(!display){cards='';return}
      const ref=ctx.cities[ctx.anchor];
      const cache=JSON.stringify([slots,ctx.anchor,ctx.lang,ctx.h12,ctx.cities.map(c=>[c.id,c.alias,c.hours])]);
      if(cache!==cards){
        cards=cache;
        $('candidates').replaceChildren(...slots.map((slot,i)=>{
          const item=document.createElement('button');
          const {a,extra,range}=local(slot,ref);
          const check=HourOptions.assess(slot.ms,{...ctx,duration:slot.duration});
          item.dataset.option=i;item.dataset.status=check.status;
          item.onclick=()=>choose(i);
          item.append(node('i','ABC'[i]),node('strong',range),node('small',formatDate(a.date,true)+extra));
          item.title=check.text;
          item.setAttribute('aria-label',['ABC'[i],name(ref),formatDate(a.date),range,extra,check.text].join(' '));
          return item;
        }));
      }
      for(const [i,s] of slots.entries()){
        const el=$('candidates').children[i];
        const selected=String(ctx.ms===s.ms&&ctx.duration===s.duration);
        if(el.getAttribute('aria-pressed')!==selected)el.setAttribute('aria-pressed',selected);
      }
    }
    function readback(ctx,dragging){
      const ref=ctx.cities[ctx.anchor],current=local(ctx,ref);
      const check=HourOptions.assess(ctx.ms,ctx);
      const moved=preview?(ctx.ms-preview.base)/MIN:0;
      const delta=moved||preview?.delta||0;
      const diff=delta<0?'−':'+';
      const amount=Math.abs(delta);
      const distance=amount<1440?amount+tr(' min',' 分钟'):Math.floor(amount/1440)+tr(' d',' 天')+
        (amount%1440?' '+amount%1440+tr(' min',' 分钟'):'');
      text($('origin'),!preview?tr('On the dial','当前表盘'):moved?tr('Dial edit','手动微调'):
        preview.source==='corrected'?tr('Local correction','本地校正'):
        preview.source==='AI'?tr('AI preview','AI 预览'):tr('Local preview','本地预览'));
      text($('difference'),delta?diff+distance:ctx.duration+tr(' min',' 分钟'));
      $('returnTime').hidden=!moved;
      if(moved){
        const original=fullTime(parts(preview.base,ref.zone).minute);
        text($('returnTime').querySelector('span'),original);
        $('returnTime').title=tr('Return to ','回到建议时间 ')+original;
        $('returnTime').setAttribute('aria-label',$('returnTime').title);
      }
      const base=name(ref)+' '+fullTime(current.a.minute);
      const placeholder=preview?tr('Adjust '+base+' or ask for another time…','从'+base+' 继续调整，或换个时间…'):
        tr('Paste a message, or ask for a time…','粘贴消息，或说说想约什么时间…');
      if(input.placeholder!==placeholder)input.placeholder=placeholder;
      text($('readDate'),name(ref)+' · '+formatDate(current.a.date)+current.extra);
      text($('readWindow'),current.range);
      $('readWindow').classList.toggle('long',current.range.length>13);
      const from=moved?preview.base:delta?ctx.ms-delta*MIN:null;
      const original=from==null?null:parts(from,ref.zone);
      const priorLength=preview?.priorDuration;
      const unit=tr(' min',' 分钟');
      let detail='';
      if(original){
        const start=original.date===current.a.date?'':formatDate(original.date,true)+' ';
        detail=start+fullTime(original.minute)+' → '+fullTime(current.a.minute)+' · '+ctx.duration+unit;
      }else if(priorLength&&priorLength!==ctx.duration){
        detail=tr('Length ','时长 ')+priorLength+' → '+ctx.duration+unit+tr(' · same start',' · 开始时间不变');
      }
      $('movement').hidden=!detail;text($('movement'),detail);
      $('readback').dataset.status=check.status;
      text($('assessment'),check.text);
      const fix=check.status==='conflict'?nearest():null;
      $('repair').hidden=fix==null||fix===ctx.ms;
      if(!$('repair').hidden){
        const when=fullTime(parts(fix,ref.zone).minute);
        text($('repair'),tr('Closest fit · '+when+' ↗','最近可行时间 · '+when+' ↗'));
        $('repair').onclick=()=>repair(fix);
      }
      if(checking){
        const detail=ctx.cities.map(c=>{
          const each=HourOptions.assess(ctx.ms,{...ctx,cities:[c],anchor:0});
          if(each.status==='fit')return name(c)+tr(' fits',' 合适');
          if(each.status==='estimate'&&!each.text.startsWith(name(c)))return name(c)+tr(' estimated',' 估算');
          return each.text;
        });
        const prefix=checking==='corrected'?tr('Checked locally · ','已在本地核对 · '):'';
        notice(prefix+detail.join(' · '),check.status==='conflict');
      }
      choices(ctx);
      const others=$('otherTimes');
      others.hidden=!!preview&&slots.length>1;
      if(!others.hidden){
        const list=ctx.cities.filter(c=>c!==ref);
        if(others.childElementCount!==list.length)others.replaceChildren(...list.map(()=>{
          const line=document.createElement('div');line.append(node('b',''),node('span',''));return line;
        }));
        list.forEach((c,i)=>{
          const {a,range}=local(ctx,c),line=others.children[i];
          text(line.firstChild,name(c));text(line.lastChild,(a.date!==current.a.date?formatDate(a.date,true)+'  ':'')+range);
        });
      }
      if(!dragging){
        const planNote=preview?.note&&preview.hours===JSON.stringify(preview.group.cities)?preview.note:'';
        const note=planNote||(ctx.cities.some(c=>!c.hours)?tr('Unset hours estimated at 08:00–22:00','未设时段按 08:00–22:00 估算'):'');
        text($('estimate'),note);
        $('estimate').hidden=!note;
        $('keepTrial').parentElement.hidden=!preview;
        const draft=HourHost.supports('chat.addToDraft');
        text($('sendTrial'),draft?HourHost.context().surface==='panel'?
          tr('Add dial time to chat draft ↗','把表盘时间加入对话草稿 ↗'):
          tr('Add to new chat draft ↗','加入新对话草稿 ↗'):tr('Copy these times','复制各地时间'));
        $('sendTrial').disabled=!!sending||draft&&key(ctx)===lastSent;
      }
    }
    function sync(trial,items,dragging=false){
      const toggled=!!preview!==!!trial;
      if(toggled&&checking){checking=false;notice()}
      preview=trial;slots=items;
      if(lastLang!==options().lang||toggled)labels();
      dock.classList.toggle('previewing',!!preview);
      ask.dataset.trial=!!trial;
      if(dock.hidden)return;
      const ctx=options();
      const version=key(ctx,true);
      if(feedbackKey&&feedbackKey!==version)notice();
      if(pending&&version!==pending.key)cancel(tr('Dial changed. Run again from this time.','表盘已改变，已停止生成。可按新时间重试。'));
      if(review&&version!==review.key)hideReview();
      readback(ctx,dragging);
    }
    function open(focus=false){
      if(!dock.hidden&&busy())return;
      dock.hidden=false;
      document.body.classList.add('guiding');
      ask.setAttribute('aria-expanded','true');
      sync(preview,slots);
      if(focus)input.focus();
    }
    function close(){
      if(pending)cancel();
      hideReview();notice();
      dock.hidden=true;document.body.classList.remove('guiding');
      ask.setAttribute('aria-expanded','false');
      ask.focus({preventScroll:true});
    }
    function offer(ctx){
      const shared=ctx?.suggestedText;
      if(seen||ctx?.surface!=='panel'||!['answer','passage'].includes(shared?.origin)||
        typeof shared.text!=='string'||!shared.text.trim()||shared.text.length>12000)return;
      seen=true;
      if(input.value)return;
      input.value=shared.text;source=shared.origin;controls();open();
    }
    function cancel(reason){
      if(!pending)return;
      pending=null;
      HourHost.cancel();
      controls();notice(reason||tr('Stopped. Your clocks are unchanged.','已停止，表盘未变。'));
    }
    function previewResult(ticket){
      const {intent,source:origin,ctx,result,reason}=ticket;
      hideReview();
      if(intent.kind==='check')checking=origin;
      else propose(intent,origin,result,ctx);
      source='';input.value='';notice();
      if(checking)readback(options(),false);
      else if(reason==='conflict')notice(tr('AI disagreed with your request. Previewing the stated details locally.',
        'AI 建议与原文不符，已按原文在本地校正。'));
      else if(reason==='unreadable')notice(tr('Could not verify the AI reply. Previewing the original request locally.',
        '未能核实 AI 回复，已按原文在本地预览。'));
      controls();
      if(document.activeElement===input)input.blur();
      if(dock.getBoundingClientRect().width===$('surface').getBoundingClientRect().width){
        if(checking)$('guideNotice').scrollIntoView({block:'nearest'});
        else $('clocks').scrollIntoView({block:'start'});
      }
    }
    function offerReview(ticket){
      const {result,ctx,intent}=ticket;
      const {slot,cities,anchor}=result;
      const ref=cities[anchor],when=local(slot,ref);
      const delta=intent.kind==='shift'?(intent.minutes>0?'+':'−')+Math.abs(intent.minutes)+tr(' min · ',' 分钟 · '):'';
      const lines=[cities.map(name).join(' · '),name(ref)+' · '+formatDate(when.a.date)+when.extra,
        delta+when.range+' · '+slot.duration+tr(' min',' 分钟')];
      if(intent.kind==='pick')lines.unshift(tr('Option ','方案 ')+'ABC'[intent.index]);
      if(intent.kind==='find'&&result.slots.length>1)lines.push(tr('First of ','首选，共 ')+result.slots.length+tr(' options',' 项'));
      lines.push(HourOptions.assess(slot.ms,{...ctx,cities,anchor,duration:slot.duration}).text);
      notice();review=ticket;
      text($('reviewSummary'),lines.join('\n'));
      $('reviewAI').hidden=false;
      $('reviewAI').scrollIntoView({block:'nearest'});
    }
    async function run(ai){
      if(pending||busy()||!input.value.trim())return;
      const ctx=context(),request=input.value.trim();
      const ticket={ctx,key:key(ctx,true)};
      hideReview();checking=false;notice();
      try{
        const local=HourRequest.prepare(request,ctx);
        if(ai){
          const prompt=HourRequest.promptFor(request,ctx,local);
          pending=ticket;controls();
          notice(tr('Reading with your Cove model…','Cove 模型正在理解要求…'));
          let response;
          try { response=await HourHost.generate(prompt); }
          catch {
            if(pending!==ticket)return;
            throw Error(tr('AI unavailable or declined. Retry or run locally.','AI 暂不可用或已取消，可重试或选择本地解析。'));
          }
          if(pending!==ticket)return;
          pending=null;
          if(busy()||key(options(),true)!==ticket.key)throw Error(tr('Dial changed. Retry from this time.','表盘已变化，请按当前时间重试。'));
          Object.assign(ticket,HourRequest.reconcile(local,response,ctx));
        }else{
          if(!local)throw Error(tr('Add a city and time or try “30 minutes later”.','请说明城市和时间，或试试“再晚半小时”。'));
          ticket.intent=local;ticket.source='local';
        }
        if(ticket.intent.kind!=='check')ticket.result=HourRequest.proposal(ticket.intent,ctx,slots);
        if(ticket.review)offerReview(ticket);
        else previewResult(ticket);
      }catch(error){
        if(pending===ticket)pending=null;
        notice(error.message,true);
      }finally{controls()}
    }
    let sending=false;
    $('sendTrial').onclick=async()=>{
      if(busy()||sending)return;
      const ctx=options(),draft=HourHost.supports('chat.addToDraft');
      const message=HourPlanTime.poll([{ms:ctx.ms,duration:ctx.duration}],ctx);
      sending=true;$('sendTrial').disabled=true;
      try{
        if(draft){await HourHost.draft(message);lastSent=key(ctx)}
        else await navigator.clipboard.writeText(message);
        toast(draft?tr('Added to draft. Nothing sent.','已加入草稿，尚未发送。'):tr('Times copied.','已复制各地时间。'));
      }catch{notice(tr('Open Invite to edit or copy the times.','请打开邀请，编辑或复制时间。'),true)}
      finally{sending=false;$('sendTrial').disabled=draft&&key(options())===lastSent}
    };
    ask.onclick=()=>dock.hidden?open(true):close();
    $('foldGuide').onclick=close;
    $('runLocal').onclick=()=>run(false);
    $('runAI').onclick=()=>run(true);
    $('stopAI').onclick=()=>cancel();
    $('editAI').onclick=()=>{hideReview();input.focus()};
    $('acceptAI').onclick=()=>{
      if(!review||busy())return;
      if(key(options(),true)!==review.key){hideReview();return}
      previewResult(review);
    };
    $('keepTrial').onclick=()=>endTrial(true);
    $('returnTime').onclick=()=>{if(preview)repair(preview.base)};
    $('dropTrial').onclick=()=>endTrial(false);
    $('compareTrial').onclick=compare;
    input.oninput=()=>{hideReview();source='';checking=false;notice();controls()};
    input.onkeydown=e=>{
      if(e.isComposing)return;
      if(e.key==='Enter'&&!e.shiftKey&&!e.altKey){
        e.preventDefault();
        if(e.metaKey||e.ctrlKey){if(HourHost.canGenerate())run(true)}
        else run(false);
      }
      if(e.key==='Escape'){e.preventDefault();if(pending)cancel();else close()}
    };
    return {open,sync,offer};
  }
  globalThis.HourGuide={create};
})();
