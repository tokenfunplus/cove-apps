/* A boundary has three possible renderings. The source stays intact throughout review. */
const Clean = (() => {
  const bytes = str => new TextEncoder().encode(str).length;
  const unambiguous = new Set([
    'garden','morning','document','development','paragraph','presentation','application','language','information','education','example','interesting','international','important','between','different','beautiful','computer','yesterday','tomorrow','station','writing','reading','together','weather','community','understand','history','family','practice','question','attention','research','another','approach','meeting','journey','afternoon','mountain','experience','university','translation','original','project','product','relationship','material','additional','available','creative','conversation','designed','broken','report','photograph','hyphenation','linebreak','communication','workshop','opportunity','collection','people','children','government','sentence','possible','production','necessary','content','subject','formatting','generally','develop','configuration','environment','technology','publishing','building','knowledge','standard','discussion','article','including','introduction','reference'
  ]);
  const compound = /^(well|self|long|short|time|high|low|user|state|part|full|cross|open|all|two|three|four|world|real|one|half|front|back|day|free|up|down|left|right|cost)$/i;
  const list = /^\s*(?:[-*+•‣◦▪●○➜◆□☐☑–—]\s*|(?:\(?\d{1,4}[.)]|[a-zA-Z][.)]|[ivxlcdm]+\.)\s+|[（(]?[一二三四五六七八九十百\d]+[、。．）)]|#{1,6}\s|>)/;
  const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}，。、《》「」！？：；【】（）]/u;
  const soft = /\u00ad$/;
  const terminal = /[.!?:;。！？：；…](?:[”’"')\]】」]*)$/;
  const codeLine = /^(?:\s{2,}|\t|(?:const|let|var|return|function|async|import|export|def|class|public|private|if|while|else|print|echo|package|from)\b|(?:SELECT|FROM|WHERE|INSERT|ORDER BY|GROUP BY)\b|[{}<>]|[/$#]\s|\/\/|[A-Za-z0-9_.$]+\s*(?:[:=]|\(.*\))|.*(?:\t|\||\S {2,}\S|;[ \t]*$|[{}]$))/;
  function locks(lines, options) {
    let fence = '';
    const locked = lines.map((s,i) => {
      const marker=s.trimStart().match(/^(~{3,}|\x60{3,})/);
      if (marker) {
        if (!fence) fence=marker[1];
        else if (marker[1].startsWith(fence)) fence='';
        return true;
      }
      return Boolean(fence || !s.trim() || options.locked?.has(i)
        || codeLine.test(s) || list.test(s) || s.includes('@') || /https?:\/\/|\bwww\./i.test(s)
        || /\S +$/.test(s) && s.endsWith('  ') || /^\s*([-=_*~]{3,}|\d{1,5})\s*$/.test(s)
        || (s.match(/,/g)||[]).length>=3 && s.split(',').every(v=>v.trim().length<=22));
    });
    // Protect likely stanzas. Short prose and verse are inherently ambiguous.
    if (options.verse!==false) {
      for (let i=0;i<lines.length;) {
        let j=i;
        while (j<lines.length&&!locked[j]) j++;
        if(j-i>=3){
          const block=lines.slice(i,j);
          const latin=block.every(s=>s.length<=36&&!/[-\u00ad\u2010\u2011]$/.test(s)&&/^[A-ZÀ-Þ]/.test(s.trim()));
          // Equal meter distinguishes short verse from ordinary CJK prose with
          // partial sentence endings. Ignore a single final punctuation mark.
          const meter=s=>s.trim().replace(/[，。？！、；]$/,'').length;
          const width=meter(block[0]);
          const verse=width>0&&width<=12&&block.every(s=>cjk.test(s)&&meter(s)===width);
          if(latin||verse)locked.fill(true,i,j);
        }
        i=j+1;
      }
    }
    return locked;
  }

  function plan(text, options={}) {
    const parts=text.split(/(\r\n|\r|\n)/);
    const lines=parts.filter((_,i)=>!(i%2)), eol=parts.filter((_,i)=>i%2);
    const locked=locks(lines,options);
    const edits=[];
    for(let i=0;i<lines.length-1;i++){
      if (locked[i]||locked[i+1]) continue;
      const a=lines[i].trimEnd(), b=lines[i+1].trimStart();
      const last=a.at(-1), first=b[0];
      if (/[-\u00ad\u2010\u2011]$/.test(a)) {
        if (options.words===false) continue;
        const firstPart=a.slice(-80).match(/([\p{L}]+)[-\u00ad\u2010\u2011]$/u)?.[1];
        const lastPart=b.slice(0,80).match(/^(\p{Ll}\p{L}*)/u)?.[1];
        if (!firstPart||!lastPart) continue;
        const word=(firstPart+lastPart).toLowerCase();
        const fixed=last==='\u2011';
        const certain=!fixed&&(soft.test(a)||unambiguous.has(word));
        const protect=fixed||compound.test(firstPart)&&!certain;
        edits.push({line:i,kind:'word',choice:certain?'join':'hyphen',uncertain:!certain&&!protect,firstPart,lastPart});
        continue;
      }
      if (options.lines===false || (options.sentences!==false && terminal.test(a))) continue;
      if (/[\d]/.test(last)&&/[\d]/.test(first)) continue;
      if (/^[A-Z][A-Z ]{2,}$/.test(a) || /^[A-Z][A-Z ]{2,}$/.test(b)) continue;
      if (/\d[,.:/]$/.test(a)&&/^\d/.test(b)) continue;
      // A phone, date or identifier split at a dash is not a wrapped word.
      if (/^[\u2012-\u2014-]/.test(first)&&/\d/.test(last)) continue;
      if (/^[\p{Lu}]/u.test(first)&&!terminal.test(a)&&a.length<34&&a.split(/\s+/).length<5) continue;
      const gap=cjk.test(last)||cjk.test(first)||/^[,.;:?!’”)\]]/.test(b)||/[“‘(\[]$/.test(a)?'':' ';
      edits.push({line:i,kind:'line',choice:'join',gap});
    }
    return {lines,eol,edits,locked};
  }

  function result(plan, decisions = new Map()) {
    let index=0, joined=0, unsure=0, words=0;
    const out=[];
    for (let i=0;i<plan.lines.length;i++) {
      const edit=plan.edits[index];
      const continued=i>0 && plan.edits[index-1]?.line===i-1 && decisions.get(i-1)!=='break';
      const current=continued?plan.lines[i].trimStart():plan.lines[i];
      if (edit?.line!==i) {
        out.push(current,plan.eol[i]||'');
        continue;
      }
      index++;
      const choice=decisions.get(i)||edit.choice;
      if (edit.uncertain&&!decisions.has(i)) unsure++;
      if (choice==='break') {
        out.push(current,plan.eol[i]);
        continue;
      }
      let left=current.trimEnd();
      if (edit.kind==='word') {
        words++;
        if(choice==='join') left=left.slice(0,-1);
        else if(soft.test(left))left=left.slice(0,-1)+'-';
      }
      joined++;
      out.push(left,edit.gap||'');
    }
    return {text:out.join(''),joined,unsure,words};
  }

  // Match boundaries, not repeated line text. Offsets on both sides of a
  // contiguous edit remain reliable even when rows have been added or removed.
  function rebase(oldLines, text, decisions, protectedLines, anchor) {
    const before=oldLines.join('\n'), after=text.split('\n');
    const delta=after.length-oldLines.length;
    let prefix=0, suffix=0;
    const limit=Math.min(before.length,text.length,anchor??Infinity);
    while(prefix<limit&&before[prefix]===text[prefix])prefix++;
    const rest=Math.min(before.length,text.length)-prefix;
    while(suffix<rest&&before.at(-1-suffix)===text.at(-1-suffix))suffix++;
    const start=before.length-suffix;
    const choices=new Map(),locks=new Set();
    let offset=0;
    const edge=(lines,i)=>[
      lines[i].trimEnd().slice(-80).match(/[\p{L}\p{M}\p{N}]+[-\u00ad\u2010\u2011]?$|.$/u)?.[0],
      lines[i+1].trimStart().slice(0,80).match(/^[\p{L}\p{M}\p{N}]+|^./u)?.[0]
    ];
    for(let i=0;i<oldLines.length;i++){
      const end=offset+oldLines[i].length;
      if(protectedLines.has(i)){
        const to=end<=prefix?i:offset>=start?i+delta:delta===0?i:-1;
        if(to>=0&&to<after.length)locks.add(to);
      }
      if(decisions.has(i)){
        const to=end<prefix?i:end>=start?i+delta:-1;
        if(to>=0&&to+1<after.length){
          const [left,right]=edge(oldLines,i), [a,b]=edge(after,to);
          if(left===a&&right===b)choices.set(to,decisions.get(i));
        }
      }
      offset=end+1;
    }
    return {choices,locks,dropped:decisions.size-choices.size,unlocked:protectedLines.size-locks.size};
  }

  function item(final, original, joins) {
    const label=Array.from(final.trim().slice(0,150).replace(/\s+/g,' ')).slice(0,48).join('');
    const paired=typeof original==='string'&&original.length>0&&original!==final;
    return {
      label:label||'Clean Copy',
      detail:(joins?joins+' '+(joins===1?'join':'joins')+' · ':'')+(paired?'Original included · '+final.length+' characters':'Clean only'),
      content:paired?final+'\n\nOriginal\n'+original:final
    };
  }
  function unpack(item) {
    const text=typeof item?.content==='string'?item.content:'';
    const n=Number(item?.detail?.match(/Original included · (\d+) characters$/)?.[1]);
    const divider='\n\nOriginal\n';
    return n>0&&text.slice(n,n+divider.length)===divider?
      {final:text.slice(0,n),original:text.slice(n+divider.length)}:{final:text,original:''};
  }
  return {plan,result,rebase,bytes,item,unpack};
})();
if(typeof module!=='undefined') module.exports=Clean;
