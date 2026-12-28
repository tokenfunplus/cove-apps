// Work from the original on every pass so a change of settings is reversible.
const CopyTools = (() => {
  function list(input, options={}) {
    const {split='lines',trim=true,dedupe=true,ignoreCase=true,markers=false,
      order='original',style='plain',zh=false}=options;
    // In a numbered list the ideographic comma belongs to the marker, not a cell boundary.
    if(markers){
      const marker=split==='cells'?/(^|[\n\r,;\t，；、])[ ]*\d+、 */g:/(^|[\n\r])[ \t]*\d+、[ \t]*/g;
      input=input.replace(marker,'$1');
    }
    const parts=input.split(split==='cells'?/\r\n|[\n\r,;\t，；、]/:/\r\n|[\n\r]/);
    const seen=new Set(),items=[];
    let duplicates=0,blank=0;
    for(const row of parts){
      let item=trim?row.trim():row;
      if(markers)item=item.replace(/^\s*(?:[-*+•◦▪●]|\d+[.)、])\s+/,'');
      if(!item.trim()){blank++;continue}
      const key=ignoreCase?item.normalize().toLowerCase():item;
      if(dedupe&&seen.has(key)){duplicates++;continue}
      seen.add(key);
      items.push(item);
    }
    if(order!=='original'){
      const collator=new Intl.Collator(zh?'zh-CN':'en',{numeric:true,sensitivity:'variant'});
      items.sort((a,b)=>(order==='desc'?-1:1)*collator.compare(a,b));
    }
    const text=items.map((s,i)=>(style==='number'?(i+1)+'. ':style==='bullet'?'• ':'')+s).join('\n');
    return {text,items:items.length,duplicates,blank};
  }

  const range=/^\d{1,3}:\d\d(?::\d\d)?(?:[.,]\d+)?\s*-->\s*\d{1,3}:\d\d(?::\d\d)?(?:[.,]\d+)?(?:\s|$)/;
  const stamp=/^(?:[[(（【]\s*\d{1,3}:\d\d(?::\d\d)?(?:[.,]\d+)?\s*[\])）】]|\d{1,3}:\d\d(?::\d\d)?(?:[.,]\d+)?(?=\s|$))\s*(?:[-–—]\s+)?/;
  const speaker=/^([\p{L}][\p{L}\p{N} ._'’-]{0,35})([:：])(?!\/\/)(\s*)/u;
  const sound=/[[(（【](?:music|applause|laughter|laughs|silence|inaudible|noise|音乐|掌声|笑声|静音|听不清)[\])）】]/gi;
  function transcript(input,{timestamps=true,speakers='merge',cues=false}={}){
    const rows=input.split(/\r\n|[\r\n]/).map(row=>row.trim());
    const webvtt=/^WEBVTT(?:\s|$)/.test(rows[0]);
    const out=[];
    let times=0,merged=0,labels=0,sounds=0,last='',space=false,continuation=false;
    for(let i=0;i<rows.length;i++){
      let row=rows[i];
      if(!row){space=true;continuation=false;continue}
      if(timestamps&&i===0&&webvtt)continue;
      const identifier=range.test(rows[i+1])&&(/^\d+$/.test(row)||webvtt&&!rows[i-1]);
      if(identifier||range.test(row)){
        continuation=false;
        if(timestamps){if(!identifier)times++;continue}
        if(space&&out.length)out.push('');
        out.push(row);
        last='';space=false;continue;
      }
      if(timestamps){
        const time=row.match(stamp);
        if(time){times++;row=row.slice(time[0].length);continuation=false}
      }
      if(!timestamps&&stamp.test(row))continuation=false;
      if(cues)row=row.replace(sound,()=>{sounds++;return ''}).trim().replace(/ {2,}/g,' ');
      if(!row)continue;
      row=row.replace(/^<v ([^>]{1,36})>\s*/i,'$1: ').replace(/<\/v>$/i,'');
      const name=row.match(speaker);
      if(name)labels++;
      if(name&&timestamps){
        const tail=row.slice(name[0].length);
        const time=tail.match(stamp);
        if(time){times++;row=name[0]+tail.slice(time[0].length)}
      }
      const repeat=name&&name[1]===last;
      const join=speakers==='merge'&&(repeat||(!name&&continuation));
      if(name&&(speakers==='drop'||join))row=row.slice(name[0].length);
      if(join&&out.length){
        const gap=/[\p{Script=Han}。！？，]$/u.test(out.at(-1))&&/^[\p{Script=Han}]/u.test(row)?'':' ';
        if(row)out[out.length-1]+=gap+row;
        merged++;
      }else if(row){
        if(space&&out.length&&(!timestamps||!times))out.push('');
        out.push(row);
      }
      space=false;
      if(name)last=name[1];
      else if(!join)last='';
      continuation=!!last&&!!out.length;
    }
    return {text:out.join('\n'),times,merged,labels,sounds};
  }

  // Match identifiers locally. Combine entire overlapping spans before replacing
  // anything so a manually supplied substring cannot unmask the rest of an email.
  const formats={
    // Scan again after @ so another address in the same unspaced text is still found.
    email:/(?<![\p{L}\p{M}\p{N}._%+'-])[\p{L}\p{M}\p{N}._%+'-]+@(?=([\p{L}\p{N}-]{1,63}(?:\.[\p{L}\p{N}-]{1,63})+))/gu,
    id:/(?:\b(?:ID|SSN|passport|account|ticket|order|booking|member|employee|case|customer)\b|身份证号?|护照号?|订单号?|账号|工号)(?:[ \t]+(?:ID|number|no\.?))?[ \t]*[:：#=-]?[ \t]*([a-z0-9][a-z0-9_./-]{1,62}[a-z0-9])/gi,
    number:/\b(?:\d{3}-\d\d-\d{4}|\d{17}[\dXx]|\d{13,19})\b/g,
    phone:/(?:\+\d{1,3}[ .-]?)?(?:\(\d{1,5}\)[ .-]?)?\d(?:[ .-]?\d){6}(?:[.-]?\d| (?!\d{7})\d)*(?:[ \t]*(?:x|ext\.?)\s*\d{1,6})?/gi
  };
  const names={email:['email','邮箱'],id:['ID','证件号'],phone:['phone','电话'],literal:['private','已隐藏']};
  function redact(input,{literals='',style='labels',zh=false}={}){
    const blocked={text:'',matches:[],blocked:true};
    if(literals.length>4000)return blocked;
    const custom=new Set(literals.split(/\r\n|[\r\n]/).map(s=>s.trim()).filter(Boolean));
    if(custom.size>40)return blocked;
    const spans=[];
    // Keep offsets intact while excluding calendar dates from phone detection,
    // even when a time or a second number immediately follows a date.
    const calendar=/\b(?:19|20)\d\d([.-])(?:0[1-9]|1[0-2])\1(?:0[1-9]|[12]\d|3[01])(?!\d)|\b(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?!\d)/g;
    const phones=input.replace(calendar,value=>'\n'.repeat(value.length));
    for(const [kind,re] of Object.entries(formats)){
      const body=kind==='phone'?phones:input;
      for(const match of body.matchAll(re)){
        const end=match.index+match[0].length+(kind==='email'?match[1].length:0);
        if(kind==='id'&&!/\d/.test(match[1])&&!/[:：#=]/.test(match[0]))continue;
        const start=kind==='id'?end-match[1].length:match.index;
        spans.push({start,end,kind:kind==='number'?'id':kind});
        if(spans.length>12000)return blocked;
      }
    }
    for(const value of custom){
      // A lookahead also covers overlapping occurrences such as "ana" in "banana".
      const escaped=value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const pattern=new RegExp('(?='+escaped+')','giu');
      for(const {index:start} of input.matchAll(pattern)){
        spans.push({start,end:start+value.length,kind:'literal'});
        if(spans.length>12000)return blocked;
      }
    }
    const matches=[];
    spans.sort((a,b)=>a.start-b.start||b.end-a.end);
    for(const span of spans){
      const previous=matches.at(-1);
      if(previous&&span.start<previous.end)previous.end=Math.max(previous.end,span.end);
      else matches.push(span);
    }
    const out=[];
    let p=0;
    for(const m of matches){
      const label=style==='blocks'?'████':'['+names[m.kind][zh?1:0]+']';
      out.push(input.slice(p,m.start),label);
      p=m.end;
    }
    out.push(input.slice(p));
    return {text:matches.length?out.join(''):'',matches,blocked:false};
  }
  return {list,transcript,redact};
})();
