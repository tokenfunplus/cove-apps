// Words are evidence for a proposed edit. Only the supplied cue boundaries
// are eligible for a cut, even when one cue contains a whole sentence.
(() => {
  "use strict";

  const han = /\p{Script=Han}/u;
  const pieces = /\p{Script=Han}|[\p{Script=Latin}\p{M}]+(?:['’][\p{Script=Latin}\p{M}]+)*|\p{N}+|[^\s]/gu;
  const hesitation = /^(?:u+h+|u+m+|e+r+m*|a+h+|h+m+|[嗯呃额額啊唔])$/u;
  const plainHesitation = /^(?:u+h+|u+m+|e+rm+|呃)$/u;
  const connective = /^(?:那个|那個|就是)$/u;
  const discourse = /^(?:我|你|您|他|她|咱|大家|其实|其實|然后|然後|因为|因為|所以|今天|昨天|明天|早上|上午|中午|下午|晚上|现在|現在|首先|接下来|接下來|如果|可以|请|請|先|这个|這個|那个|那個|就是|[嗯呃啊])/u;
  const ending = /[。！？!?；;]|(?<!\.)\.(?!\.)/u;
  const pairs = { '"':'"', "'":"'", "“":"”", "‘":"’", "「":"」", "『":"』", "《":"》", "[":"]", "【":"】", "(":")", "（":"）" };
  const quote = /["“”‘’「」『』《》'\[\]【】()（）]/u;
  const breakMark = /[,，、…—–-]|\.{2}/u;
  const emphasis = /^(?:非常|很|太|特别|特別|真的|好|好好|谢谢|謝謝|对|對|是|不|快|慢|别|別|没|沒|再|越来越|越來越|重要|注意|走|来|來|小心|加油|可以|no|yes|so|very|really|more|please|go|thank you|thanks|sorry|never|that|had|bye|the end)$/u;
  const restart = /^(?:[我你他她咱您]|我[们們]|你[们們]|他[们們]|[我你他她]想|我[觉覺]得|[这這]个|[这這]個|然后|然後|因为|因為|所以|其实|其實|如果|但是|i|we|you|they|it|the|a|and|but|i think|i want|i was|i'm)$/u;
  const mention = /(?:口头禅|口頭禪|发音|發音|念|读|讀|这个词|這個詞|所谓|所謂|说了个|說了個|\b(?:word|sound|say|pronounce|called|spell|spelled|saying|pronounced|letter)\s*)$/u;
  const number = /[\p{N}零〇一二两兩三四五六七八九十百千万萬亿億壹贰貳叁肆伍柒捌玖拾佰仟]|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/u;
  const stress = /(?:再说一遍|再說一遍|再强调|再強調|重复|重複|特别|特別|千万|千萬|必须|必須|一定|务必|務必|真的|绝对|絕對|重要|谢谢|謝謝|辛苦了|加油|注意|小心|救命|\b(?:must|definitely|please|never|repeat|again|really|absolutely|seriously|very|urgent|warning|thank|help)\b)/u;
  const startPhrase = /^(?:我[们們]?|你[们們]?|咱[们們]|大家|今天|现在|現在|接下来|接下來|然后|然後|首先|所以|其实|其實|如果|(?:i|we|you|they|let's|i'm|we're|today|this|the|here|next|what|if|so)\b)/u;
  const openEnd = /(?:一下|看看|看下|说说|說說|讲讲|講講|准备|準備|打算|考虑|考慮|需要|想要|关于|關於|可以|应该|應該|先|要|想|来|來|\b(?:to|the|a|an|our|my|at|for|with|about|from|in|of|will|can|could|would|should|going))$/u;
  const response = /^(?:好(?:[的吧啊呀啦吗嗎我]|$)|对[啊呀的]|對[啊呀的]|是[的啊呀]|(?:我)?(?:知道|明白|没错|沒錯|同意|收到|没问题|沒問題)|行(?:[吧啊呀]|$)|可以[啊呀的]|yes\b|no\b|okay\b|ok\b|oh\b)/u;
  const leadIn = /(?:然后|然後|因为|因為|所以|但是|其实|其實|我觉得|我覺得|我想|我们|我們|大家|今天|现在|現在|首先|接下来|接下來|比如|可能|那么|那麼|还有|還有|那个|那個|就是|[嗯呃啊])$/u;
  const predicate = /^(?:(?:我[们們]?|你[们們]?|他[们們]?|大家|咱[们們]?)?(?:想|觉得|覺得|先|要|准备|準備|打算|需要|可以|已经|已經|来|來|在|开始|開始|刚才|剛才|开会|開會|接下来|接下來|今天|现在|現在)|因为|因為|所以|然后|然後|[嗯呃啊])/u;
  const name = /^[王李张張刘劉陈陳杨楊黃黄赵趙吴吳周徐孙孫马馬朱胡林郭何高罗羅郑鄭梁谢謝宋唐许許冯馮韩韓曹曾彭萧蕭蔡潘田董余苏蘇叶葉程][\p{Script=Han}]{1,2}$/u;

  function tokenize(segments) {
    const words = [];
    let punctuation = "", invalid = false;
    const closers = [];
    segments.forEach((cue, index) => {
      const text = typeof cue?.text === "string" ? cue.text.trim() : "";
      if (!text) invalid = true;
      for (const match of text.matchAll(pieces)) {
        const raw = match[0];
        if (/^\p{P}$/u.test(raw)) {
          if (raw === closers.at(-1)) closers.pop();
          else if (pairs[raw]) closers.push(pairs[raw]);
          punctuation += raw;
          continue;
        }
        const prev = words.at(-1);
        const gap = !prev || prev.index === index ? 0 : cue.start - segments[prev.index].end;
        words.push({
          raw, key:raw.normalize("NFKC").toLowerCase().replace(/’/g,"'"), index, quoted:closers.length>0,
          gap, boundary:punctuation, stop:invalid || gap > 1.1 || ending.test(punctuation) || quote.test(punctuation),
        });
        punctuation = "";
        invalid = false;
      }
    });
    return {words, trailing:punctuation};
  }

  // Retain the speaker's original spelling, with a space between Latin words.
  function excerpt(words, from, to, normalized = false) {
    let text = "";
    for (let i = Math.max(0,from); i < Math.min(to,words.length); i++) {
      const word = words[i];
      if (text && !normalized) text += word.boundary;
      if (text && !han.test(word.raw) && !han.test(words[i-1].raw) &&
          (normalized || !word.boundary || /[,;.!?]/.test(word.boundary))) text += " ";
      text += normalized ? word.key : word.raw;
    }
    return text;
  }

  function filler(words, i, trailing, segments) {
    const w = words[i], prev = words[i-1], next = words[i+1];
    const pair = w.key + (next?.key || "");
    const compound = connective.test(pair) && !next.stop && !next.boundary && next.gap < .36;
    if (w.quoted || (!compound && !hesitation.test(w.key))) return;
    const width = compound ? 2 : 1;
    const following = words[i+width];
    const left = excerpt(words,i-6,i,true), right = excerpt(words,i+width,i+width+9,true);
    const mark = following?.boundary ?? trailing;
    // Recognizers can absorb a pause into a stretched word instead of
    // emitting a gap. Duration is evidence only for an entire timed cue.
    const stretched = prev?.index !== w.index && following?.index !== words[i+width-1].index &&
      segments[words[i+width-1].index].end - segments[w.index].start >= (compound ? .95 : .72);
    const isolated = !prev || w.stop || breakMark.test(w.boundary) || w.gap >= .13;
    const breakAfter = breakMark.test(mark) || following?.gap >= .13;
    if (mention.test(left) || quote.test(mark) || /[?!？！]/.test(mark) ||
        !following || following.gap > 1.4 || /^(?:字|[这這][个個][词詞字]|一声|一聲|了一声|了一聲|的意思|这个发音|這個發音|(?:means|sounds like|is a filler|is pronounced)\b)/u.test(right)) return;
    if (compound) {
      // No punctuation is common in speech models. Only offer a lexical
      // pause when a preceding lead-in and a following restart support it.
      const delayedSubject=stretched && pair !== "就是" && /^(?:我[们們]|你[们們]|他[们們]|大家)/u.test(right);
      const relative=/^(?:我|你|他|她|大家|咱).{0,7}的/u.test(right);
      // Keep a demonstrative chosen from a list or the object of a verb.
      const choice=pair!=="就是" && /(?:选|選|买|買|换|換|拿|用|要|喜欢|喜歡|不是|还是|還是|而是|这个|這個)$/u.test(left);
      const assertion=pair==="就是" && !breakAfter &&
        /^(?:要|想|应该|應該|为了|為了|希望|因为|因為|现在|現在|今天|明天|刚才|剛才|我想要|我[们們]要的)/u.test(right);
      if (left.endsWith(pair) || right.startsWith(pair) || ending.test(mark) || relative || choice || assertion ||
          (!delayedSubject && !w.stop && prev && !leadIn.test(left) && !(isolated && breakAfter && /[我想说說是]$/u.test(left))) ||
          (!discourse.test(right) && !predicate.test(right)) ||
          (!delayedSubject && !breakAfter && !predicate.test(right)) ||
          (pair === "就是" && /^(?:他|她|你|我$|我自己|那个|那個|这个|這個)/u.test(right))) return;
      return {width, suggested:false, reason:"Possible verbal pause before a restart"};
    }
    if (w.key==="呃" && (right.startsWith("逆") || left.endsWith("打"))) return;
    if (!han.test(w.raw) && (w.raw===w.raw.toUpperCase() || (!w.boundary && number.test(prev?.key)))) return;
    if (/^[额額]$/u.test(w.key) && (!isolated || !breakAfter || !discourse.test(right) || /[金数數名余餘配限面超份总總差]$/u.test(left))) return;
    if (w.key === "啊" || /^a+h+$/.test(w.key)) {
      // Sentence-final particles, greetings and exclamations carry tone.
      if ((!isolated && !stretched && !leadIn.test(left)) || (!breakAfter && !predicate.test(right)) ||
          following.stop || (han.test(w.key) && !discourse.test(right)) ||
          /(?:什么|什麼|怎样|怎樣|怎么|怎麼|哪里|哪裡|干嘛|[好对對是来來呀吧呢吗嗎嘛哪哎])$/u.test(left)) return;
      return {width, suggested:false, reason:"Possible hesitation or expressive pause"};
    }
    if (/^(?:嗯|唔|h+m+)$/u.test(w.key)) {
      if (response.test(right) || /[?？]/.test(w.boundary) || following.stop || /^(?:行了|好的|没错|沒錯|是吗|是嗎|当然|當然|没事|沒事|明白|yeah\b|yep\b|right\b|sure\b|i (?:see|know|agree)\b)/u.test(right) ||
          (w.key==="唔" && /^(?:系|係|知|想|使|该|該|好|得|可以|要|会|會|识|識|错|錯)/u.test(right)) ||
          /^[嗯唔]/u.test(right) || /[嗯唔]$/u.test(left) || /^(?:哼|哈)/u.test(right)) return;
      return {width, suggested:false, reason:"Could be a hesitation or a reply"};
    }
    if (/^u+h+$/.test(w.key) && (/^(?:oh|huh|uh)\b/.test(right) || /^u+h+$/.test(prev?.key))) return;
    const suggested=isolated && (breakAfter || !han.test(w.raw)) && !following.stop;
    const strong=suggested && plainHesitation.test(w.key) && breakAfter && !stretched &&
      !/[?!？！:：]/.test(w.boundary) && !response.test(right) && !hesitation.test(following.key) &&
      !/^(?:打嗝|huh\b|oh\b|right\b|sure\b|yeah\b)/u.test(right) &&
      !number.test(following.key) && !stress.test(left);
    return {width, suggested, strong,
      reason:"Hesitation before speech resumes"};
  }

  // Prefer the smallest complete phrase in a chain. Otherwise four
  // repetitions could look like two copies of an already doubled phrase.
  function doubled(words,i,width) {
    for (let period=1; period*2<=width; period++) {
      if (width%period) continue;
      let k=period;
      while (k<width && words[i+k].key===words[i+k%period].key) k++;
      if (k===width) return true;
    }
    return false;
  }

  // Keep the final reading. Do not cross a quotation or sentence boundary
  // inside either phrase. A complete repeated sentence may be reviewed.
  function repeated(words,i,trailing,segments) {
    if (words[i].quoted || hesitation.test(words[i].key)) return;
    const limit = Math.min(24, Math.floor((words.length-i)/2));
    for (let width=limit; width>=1; width--) {
      // A single plain hesitation may interrupt an abandoned start. Offer
      // that entire interval for listening, never silently bridge replies.
      const middle=words[i+width];
      const interrupted=width>=2 && plainHesitation.test(middle.key) && !middle.stop &&
        words[i].key===words[i+width+1]?.key && !!filler(words,i+width,trailing,segments);
      const at=i+width+(interrupted?1:0);
      if (words[i].key !== words[at].key) continue;
      function same(at) {
        if (at+width > words.length) return false;
        for (let j=0; j<width; j++) {
          const token = words[at+j];
          const repeatedSentence=j===0 && width>=(han.test(token.key)?6:4) &&
            token.gap<=1.1 && /^[。.]+$/u.test(token.boundary);
          if ((token.stop && !repeatedSentence) || token.quoted || token.key !== words[i+j].key ||
              (j && words[i+j].stop)) return false;
        }
        return true;
      }
      if (!same(at) || doubled(words,i,width)) continue;
      const key=excerpt(words,i,i+width,true);
      const chinese=han.test(key), common=restart.test(key), verbal=connective.test(key);
      const second=words[at];
      const divided=breakMark.test(second.boundary) || second.gap >= .09;
      const left=excerpt(words,i-6,i,true);
      if (emphasis.test(key) || name.test(key) || mention.test(left)) continue;
      const numeric=key.replace(/一(?:下|起|直|般|样|樣|点|點|些|定|会儿|會兒)/gu,"");
      if (number.test(numeric)) continue;
      if (interrupted && (second.stop || (!common && !startPhrase.test(key)))) continue;
      if (!common && !verbal && (width < (chinese ? 3 : 2) || (!divided && width < (chinese ? 5 : 3)))) continue;
      if (!chinese && !common && words.slice(i,i+width).every(w=>/^[A-Z]/.test(w.raw))) continue;
      let kept=at;
      while (kept-i < 48 && same(kept+width)) kept+=width;
      const tail=words[kept+width];
      if ((width===1 || verbal) && (!tail || tail.stop)) continue;
      const continuation=!!tail && !tail.stop && !breakMark.test(tail.boundary);
      // Confidence is evidence for a preview only. A short stammer,
      // repeated sentence, list, chant or second speaker is not enough.
      const strong=!interrupted && kept===i+width && width>=(chinese?5:3) &&
        divided && second.gap<=.7 && !second.stop && continuation && tail.gap<=.2 &&
        !tail.boundary && !hesitation.test(tail.key) && !/[?!？！:：]/.test(words[i].boundary) &&
        startPhrase.test(key) && openEnd.test(key) && !stress.test(left) && !stress.test(key) &&
        !/^[啊呢吧嘛呀哦啦了]$/u.test(tail.key) &&
        words.slice(i,kept+width).every((word,j)=>j%width===0 ||
          (!word.boundary && word.gap<=.3 && !hesitation.test(word.key)));
      return {width:kept-i, strong, suggested:!interrupted && common && width>1 && divided && continuation && !second.stop,
        reason:interrupted?"Possible restart after a hesitation":
          continuation?"Repeated start before a continuation":"Possible repetition or emphasis"};
    }
  }

  function findDetailed(segments) {
    const {words,trailing}=tokenize(segments);
    const candidates=[];
    let unaligned=0;
    for (let i=0; i<words.length;) {
      const fillerMatch=filler(words,i,trailing,segments);
      const match=fillerMatch || repeated(words,i,trailing,segments);
      if (!match) { i++; continue; }
      const end=i+match.width;
      const first=words[i].index, last=words[end-1].index;
      const from=segments[first].start, to=segments[last].end;
      let valid=words[i-1]?.index!==first && words[end]?.index!==last &&
        (first===0 || segments[first-1]?.end<=from) && (last===segments.length-1 || segments[last+1]?.start>=to);
      for (let k=first; valid && k<=last; k++) {
        const cue=segments[k];
        valid=Number.isFinite(cue?.start) && Number.isFinite(cue?.end) && cue.start>=0 &&
          cue.end>cue.start && (k===first || cue.start>=segments[k-1].end);
      }
      if (!valid || to-from>(fillerMatch ? 1.7 : 5)) unaligned++;
      else candidates.push({
        first,last,kind:fillerMatch ? "filler" : "repeat",
        text:excerpt(words,i,end),before:excerpt(words,i-12,i).slice(-55),after:excerpt(words,end,end+12).slice(0,55),
        leading:words[i].boundary.slice(-3),trailing:(words[end]?.boundary??trailing).slice(0,3),
        reason:match.reason,suggested:match.suggested,strong:!!match.strong,
      });
      i=end;
    }
    return {candidates,unaligned};
  }

  globalThis.PauseWords=Object.freeze({findDetailed,find:segments=>findDetailed(segments).candidates});
})();
