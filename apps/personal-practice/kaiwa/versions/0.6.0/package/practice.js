"use strict";
addWords(`
Listen first|먼저 듣기|先听再揭晓|Escuchar primero
Show subtitles|자막 보기|揭晓字幕|Revelar subtítulos
Always show|항상 표시|始终显示|Mostrar siempre
Subtitles|자막|字幕|Subtítulos
Get a hint|힌트 보기|给我一点提示|Dame una pista
Sentence frame|문장 틀|看看句型|Ver estructura
Show example|예문 보기|查看完整示范|Ver el ejemplo
Ask the coach|코치에게 질문|追问教练|Preguntar al tutor
Ask about this line…|이 표현에 대해 질문하기…|针对刚才这句追问……|Pregunta sobre esta frase…
Ask|질문|追问|Preguntar
End practice|연습 마치기|结束对话|Terminar práctica
Practice review|연습 돌아보기|本次练习反馈|Repaso de la práctica
Preparing feedback…|피드백 작성 중…|正在准备反馈……|Preparando comentarios…
Try again|다시 시도|重试|Reintentar
No completed turns yet.|아직 완료한 대화가 없어요.|这次还没有已完成的对话轮次。|Aún no hay turnos completados.
Coach unavailable. Try again.|코치의 답을 받지 못했어요. 다시 시도하세요.|暂时未能取得对应语言的反馈，请重试。|No se obtuvo una respuesta en tu idioma. Inténtalo de nuevo.
Open in Cove for AI coaching.|Cove에서 AI 코칭을 이용하세요.|在 Cove 安装版中可使用 AI 辅导。|Abre la app en Cove para recibir ayuda de IA.
Your last line|마지막으로 한 말|你最后说的一句|Tu última frase
Completed turns|완료한 대화|已完成轮数|Turnos completados
Coach is thinking…|코치가 생각 중…|教练正在思考……|El tutor está pensando…
`);
const practiceUI = {key:"",revealed:false,hint:0,questions:[],working:false};
function boundary(){return state.prefs["ended."+state.scene.id]??-Infinity}
function sessionTurns(){return state.turns.filter(x=>x.id>boundary())}

// Supported coaching Markdown is rendered as DOM text and semantic elements.
function markdown(source){
  const root=node("div",undefined,"coach-markdown");
  function inline(parent,line){
    const tokens=line.split(/(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*)/g);
    for(const part of tokens){
      const strong=part.startsWith("**")||part.startsWith("__");
      if(strong || /^[*`].+[*`]$/.test(part)){
        const n=document.createElement(strong?"strong":part[0]==="`"?"code":"em");
        n.textContent=part.slice(strong?2:1,strong?-2:-1);parent.append(n);
      }else parent.append(document.createTextNode(part));
    }
  }
  let list;
  for(const raw of String(source||"").split(/\r?\n/)){
    const line=raw.trim(), item=line.match(/^([-*+] |\d+[.)] )(.+)/);
    if(item){
      const tag=/^\d/.test(item[1])?"ol":"ul";
      if(list?.localName!==tag){list=node(tag);root.append(list)}
      const li=node("li");inline(li,item[2]);list.append(li);continue;
    }
    list=null;if(!line)continue;
    const heading=line.match(/^#{1,6}\s+(.+)/),p=node(heading?"h4":"p");
    inline(p,heading?heading[1]:line);root.append(p);
  }
  return root;
}
const coachRules={
 zh:"你是日语教练。全文使用简体中文，标题也用中文。日语只用于原词、读音或例句。直接回答，不写英文前言，不加罗马音。用简短 Markdown 段落与列表。",
 ko:"일본어 코치입니다. 제목과 설명은 모두 한국어로 쓰세요. 일본어는 인용문과 읽는 법에만 사용하세요. 영어 서문 없이 짧은 마크다운으로 답하세요.",
 es:"Eres docente de japonés. Escribe títulos y explicaciones solo en español. Usa japonés solo para citas y ejemplos. Responde directamente con Markdown breve.",
 en:"Write all headings and explanations in English. Use Japanese for quotations, readings and examples. Start directly and use concise Markdown."
};
function fitsLanguage(text,lang){
  if(!text.trim())return false;
  const prose=text.replace(/[「『][^」』]*[」』]/g," ").replace(/`[^`]*`/g," ");
  const english=/\b(?:the|this|which|here is|here's|translation|meaning|reading|means|used to|your|you can|in this|let's|okay)\b/i;
  if(lang==="zh" && /[ぁ-ヺ]/.test(prose) && !/[这是的意思在表示指用于语读作可以中形状建议]/.test(prose))return false;
  if(lang==="zh"||lang==="ko")return (lang==="zh"?/\p{Script=Han}/u:/\p{Script=Hangul}/u).test(prose) && !english.test(prose) && !/(?:[a-z]{2,}[ \t]+){2}[a-z]{2,}/i.test(prose);
  if(lang==="es")return !english.test(prose) && /\b(?:el|en|es|la|de|para|que|una?|se|significa|usaste|puedes|us[aá]|tiene|has|bien|tu|por|con|expresa)\b|[ñáéíóú¿¡]/i.test(prose);
  return /[a-z]{2,}/i.test(prose) && !/\p{Script=Hangul}/u.test(prose) && (english.test(prose) || !/\b(?:para|esta|significa|expresa|puedes|siguiente|practica|utiliza|emplea|traducción)\b|[¿¡ñ]/i.test(prose));
}
async function coaching(kind,payload){
  const lang=uiLang,role=partnerPref("model"), instructions={
    annotation:localText("Explain only the selected expression: reading, meaning here and one usage point.|선택한 표현의 읽는 법, 문맥 속 뜻, 용법 한 가지만 설명하세요.|只解释选中的词，写出假名、此处含义和一个用法要点。|Explica solo la lectura, el sentido en contexto y un uso de la selección."),
    question:localText("Answer the learner’s question about this dialogue in up to three paragraphs.|이 대화에 대한 질문에 세 문단 이내로 답하세요.|针对这段对话回答学习者的追问，最多三小段。|Responde a la pregunta sobre este diálogo en tres párrafos como máximo."),
    review:localText("Review only the learner’s actual lines. Quote one success, explain one specific improvement and suggest one thing to try next. Avoid pronunciation judgments.|실제 학습자 발화를 인용해 장점 한 가지, 개선점 한 가지, 다음 연습을 제안하세요. 발음 평가는 생략하세요.|只针对这次练习。引用用户原句，给一条做得好的地方、一条具体改善建议和一个下次可尝试的表达。不评价发音。|Cita las palabras del alumno, destaca un acierto, una mejora concreta y un próximo paso. Omite juicios de pronunciación.")
  };
  const prompt=coachRules[lang]+"\n"+instructions[kind]+"\n"+JSON.stringify(payload);
  let rejected="";
  for(let pass=0;pass<2;pass++){
    const revise=localText("Rewrite the following draft in English, including the headings.|아래 초안의 제목과 설명을 모두 한국어로 다시 쓰세요.|请把以下草稿中的标题和解释全部改写为简体中文，只保留日语例句。不要描述改写过程。|Reescribe el borrador y sus títulos solo en español.");
    const p=pass?prompt+"\n"+revise+"\n"+JSON.stringify(rejected):prompt;
    const raw=await(role==="@local"?host.ai.generateLocal(p):host.ai.generate(p,role?{role}:undefined));
    const result=String(raw??"").replace(/<think>[\s\S]*?<\/think>/gi,"").trim();
    if(fitsLanguage(result,lang))return result.slice(0,4200);
    rejected=result.slice(0,2000);
  }
  throw Error("language");
}
const hintSeeds={
 cafe:["おすすめ","今日の〜は何ですか？"],shop:["辛いほう","〜を試してみたいです。"],station:["席","〜はどちらですか？"],books:["見覚え","〜に見覚えがあります。"],vinyl:["静かな","もう少し〜はありますか？"],bike:["川沿い","〜を走りたいです。"],clay:["持ちやすい","こっちのほうが〜です。"],festival:["中身","何が〜ていますか？"],ferry:["霧","〜まで待ちませんか？"],ramen:["硬め","〜でお願いします。"],stars:["舟","私には〜に見えます。"],park:["卵焼き","〜が入っています。"]
};
function drawPractice(){
  const last=sessionTurns().at(-1),key=[state.scene.id,boundary(),last?.id].join("/");
  if(key!==practiceUI.key){
    practiceUI.key=key;practiceUI.revealed=false;practiceUI.hint=0;
  }
  const hidden=state.prefs.subtitles==="listen" && !practiceUI.revealed;
  el("line").hidden=hidden;el("listen").classList.toggle("listen-first",hidden);el("listen-label").hidden=!hidden;el("reveal").hidden=!hidden;el("translate").hidden=hidden||!!last;
  if(hidden)el("gloss").hidden=true;
  const stage=practiceUI.hint, phrase=replyHint()[0];
  const chunks=phrase.match(/[ァ-ヶー]{2,}|[一-龯]+[ぁ-ん]{0,2}/g)||[];
  const keyword=chunks.find(x=>x.length>1)||chunks[0]||phrase.slice(0,2);
  const seed=last?[keyword,phrase.replace(keyword,"〜")]:hintSeeds[state.scene.id];
  el("phrase").textContent=stage===1?seed[0]:stage===2?seed[1]:phrase;
  el("phrase").hidden=stage===0;el("meaning").hidden=stage<3||!replyHint()[2];el("kana").hidden=stage<3||!replyHint()[1];
  el("hint-more").hidden=stage>=3;el("hint-more").textContent=t(["Get a hint","Sentence frame","Show example"][stage]||"Show example");
  el("use").parentElement.hidden=stage<3;
  if(stage<3)el("reading").hidden=true;
}
function selectLearnerQuestion(turn){
  guideTab="Ask the coach";
  selectionNote={word:turn.answer,context:turn.answer,result:""};
  renderGuide();
  el("ask-input").value=localText("Review my grammar and word choice and suggest a natural phrasing.|제 문법과 단어 선택을 살펴보고 자연스러운 표현을 알려 주세요.|请分析我这句日语的语法和用词，并给出自然的说法。|Revisa mi gramática y vocabulario y sugiere una expresión natural.");
  controls();
  if(!el("ask-send").disabled)void askCoach();
}
function resetQuestions(){
  practiceUI.questions=[];el("ask-input").value="";el("ask-status").textContent="";drawQuestions();
}
function drawQuestions(){
  const box=el("answers");box.replaceChildren();
  for(const pair of practiceUI.questions){box.append(node("b",pair.q),markdown(pair.a))}
  if(preview)box.append(node("small","Open in Cove for AI coaching.","muted"));
}
async function askCoach(){
  const input=el("ask-input"),q=input.value.trim();
  if(!q||el("ask-send").disabled)return;
  practiceUI.working=true;controls();
  try{
    if(state.call)await endCall();
    state.task="question";controls();el("ask-status").textContent=t("Coach is thinking…");
    const a=await coaching("question",{line:el("line").textContent,selection:selectionNote?{word:selectionNote.word,line:selectionNote.context}:null,question:q,previous:practiceUI.questions.slice(-2)});
    practiceUI.questions.push({q,a});input.value="";drawQuestions();el("ask-status").textContent="";
  }catch{el("ask-status").textContent=t("Coach unavailable. Try again.")}
  finally{state.task="";practiceUI.working=false;controls()}
}
async function finishPractice(){
  if(el("end-practice").disabled)return;
  practiceUI.working=true;controls();
  try{
    if(state.call)await endCall();else if(playing()||state.task==="audio")await stopAudio();
    let turns=sessionTurns(),page=state.turns;
    while(!preview && page.length===32 && page[0].id>boundary()){
      page=await getTurns(state.scene.id,page[0].id);
      turns=[...page.filter(x=>x.id>boundary()),...turns];
    }
    const body=sheet("Practice review","review");
    if(!turns.length){body.append(node("p","No completed turns yet."));return}
    const last=turns.at(-1);
    await preference("ended."+state.scene.id,last.id);
    resetQuestions();selectionNote=null;state.message="";el("draft").value="";renderScene();
    body.append(node("p",t("Completed turns")+" · "+turns.length),block("Your last line",last.answer));
    if(preview){body.append(node("p","Open in Cove for AI coaching.","muted"));return}
    const report=node("div");body.append(report);
    const sampled=turns.length<=16?turns:[...turns.slice(0,4),...turns.slice(-12)];
    if(turns.length>16)body.append(node("p",localText("Feedback uses the first four and last twelve exchanges.|처음 네 번과 마지막 열두 번의 대화를 바탕으로 피드백을 작성해요.|反馈选取本次练习的前四轮和最后十二轮对话。|Los comentarios se basan en los primeros cuatro y los últimos doce turnos."),"muted"));
    async function generate(){
      state.task="review";controls();report.replaceChildren(node("p","Preparing feedback…"));
      try{report.replaceChildren(markdown(await coaching("review",{scene:state.scene.title,total:turns.length,dialogue:sampled.map(x=>({learner:x.answer,partner:x.reply}))})))}
      catch{report.replaceChildren(node("p","Coach unavailable. Try again."),action("Try again",generate))}
      finally{state.task="";controls()}
    }
    await generate();
  }catch{say("Coach unavailable. Try again.")}
  finally{practiceUI.working=false;controls()}
}
// A quiet tail relative to this utterance's own peak also catches cases where
// background noise keeps the host's voice-activity flag in "speaking".
function watchMic(call,ctx){
  const level=ctx.speechInputLevel, capturing=call.capturing && ctx.speechRecording==="recording";
  if(capturing && ctx.speechVoiceActivity==="speaking")call.detected=true;
  if(capturing && !call.detected && Number.isFinite(level))call.floor=Math.min(call.floor,level);
  if(capturing && Number.isFinite(level))call.peak=Math.max(call.peak||0,level);
  const tail=capturing && call.detected && !call.finishing && (ctx.speechVoiceActivity==="pause" || (call.peak>=2 && (level<=Math.min(2,call.peak-2) || (Number.isFinite(call.floor) && level<=call.floor && level<call.peak))));
  if(!tail){clearTimeout(call.tail);call.tail=null;return}
  if(call.tail)return;
  call.tail=setTimeout(async()=>{
    call.tail=null;
    if(state.call!==call || !call.capturing || call.finishing || state.ctx.speechRecording!=="recording")return;
    call.finishing=true;controls();
    try{await host.speech.stopRecording()}catch{if(state.call===call)await endCall("Recording stopped.")}
  },ctx.speechVoiceActivity==="pause"?800:1450);
}
