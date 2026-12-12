"use strict";

// Per-scene field guide: focus, reading, alternate line, language tip, local context.
// Explanations follow the interface language; examples stay in Japanese.
const guide = {
 cafe:["おすすめ","おすすめ","今日のおすすめ、教えてもらえますか？",
 "Use おすすめ to invite a personal recommendation. 教えてもらえますか makes the request softer.|추천을 물을 때 おすすめ를 써요. 教えてもらえますか는 부탁을 부드럽게 해요.|おすすめ 是请对方推荐。把「何ですか」换成「教えてもらえますか」，语气像在请教。|おすすめ pide una recomendación. 教えてもらえますか suaviza la petición.",
 "A kissaten is a traditional coffee shop. Ask about the house blend to get the owner talking.|喫茶店은 전통적인 찻집이에요. 블렌드를 물으면 주인과 이야기를 이어 갈 수 있어요.|喫茶店 是传统咖啡馆。想和老板多聊两句，可以问店里的招牌拼配。|Un kissaten es una cafetería tradicional. Pregunta por la mezcla de la casa."],
 shop:["ほう","ほう","辛いのを一つお願いします。",
 "ほう picks one of two options. 試してみたい says you want to give it a try.|ほう는 둘 중 한쪽을 골라요. 試してみたい는 한번 시도하고 싶다는 뜻이에요.|「辛いほう」指两个选项中辣的那个。「試してみたい」表示想尝试，还没下单。|ほう elige entre dos opciones. 試してみたい expresa ganas de probar.",
 "At the register you may hear 袋はご利用ですか. To decline a bag clearly, say 袋はいりません.|계산할 때 袋はご利用ですか라고 물을 수 있어요. 봉투가 필요 없으면 袋はいりません이라고 해요.|在便利店结账，店员可能问「袋はご利用ですか」。不需要袋子时，说「袋はいりません」比只说「大丈夫です」更明确。|En la caja quizá oigas 袋はご利用ですか. Para rechazar la bolsa con claridad, di 袋はいりません."],
 station:["どちら","どちら","どっち側に座ると海が見えますか？","どちら politely asks which side. どっち is conversational.|どちら는 정중하게 어느 쪽인지 물어요. どっちは 회화체예요.|どちら 礼貌地问哪一边，和熟人说话可以用 どっち。|どちら pregunta qué lado de forma cortés. どっち es coloquial.","各駅停車 stops at every station. Check the destination as well as the train type.|各駅停車는 모든 역에 서요. 행선지도 확인하세요.|各駅停車 每站都停。问路时可以同时确认终点和列车种类。|Un 各駅停車 para en todas las estaciones. Comprueba también el destino."],
 books:["見覚え","みおぼえ","この橋、どこかで見た気がします。","見覚えがあります means something looks familiar, even if you cannot place it.|見覚えがあります는 어디선가 본 기억이 있다는 뜻이에요.|見覚えがあります 表示眼熟，不一定记得在哪里见过。|見覚えがあります indica que algo te suena de vista.","古本 means a secondhand book. 絵はがき is an illustrated postcard.|古本은 헌책이고 絵はがき는 그림엽서예요.|古本 指二手书，絵はがき 指图画明信片。|古本 es un libro de segunda mano y 絵はがき una postal ilustrada."],
 vinyl:["もう少し","もうすこし","もうちょっと静かな曲がいいです。","もう少し adjusts degree. もうちょっと is its conversational counterpart.|もう少し는 정도를 조절해요. もうちょっと는 회화체예요.|もう少し 表示「再……一点」。聊天时也常说 もうちょっと。|もう少し ajusta el grado. もうちょっと es más coloquial.","B面 is the reverse side of a record. 一枚 counts one record.|B面은 음반의 뒷면이에요. 한 장은 一枚예요.|B面 是唱片的背面。数唱片用「枚」。|B面 es la cara B del disco. 一枚 cuenta un disco."],
 bike:["沿い","ぞい","川のそばを走ってみたいです。","沿い marks a route along something. を marks the path traveled.|沿い는 무언가를 따라가는 길을, を는 지나가는 경로를 나타내요.|沿い 表示沿着，川沿いを走る 中的 を 标出经过的路线。|沿い indica un recorrido junto a algo. を marca el trayecto.","A 自転車屋 repairs or sells bikes. パンク is the everyday word for a flat tire.|自転車屋는 자전거 가게예요. 펑크는 パンク라고 해요.|自転車屋 是自行车店。车胎扎了可以说「パンクしました」。|自転車屋 es una tienda de bicis. Para un pinchazo se dice パンク."],
 clay:["持ちやすい","もちやすい","こちらは手になじみます。","Attach やすい to a verb stem to say something is easy to do: 持つ → 持ちやすい.|동사 어간에 やすい를 붙이면 하기 쉽다는 뜻이에요.|动词连用形加 やすい 表示容易做某事。持つ → 持ちやすい，容易拿稳。|Añade やすい a la raíz del verbo para expresar facilidad: 持つ → 持ちやすい.","茶碗 can refer to a tea bowl or rice bowl. The setting tells you which.|茶碗은 찻사발이나 밥공기를 가리켜요. 문맥을 살펴보세요.|茶碗 既可能指抹茶碗，也可能指饭碗，可以结合使用场景判断。|茶碗 puede ser un cuenco de té o de arroz según el contexto."],
 festival:["入っています","はいっています","中身は何ですか？","入っています describes what is already inside the snack.|入っています는 이미 안에 들어 있는 상태를 나타내요.|入っています 描述里面装着什么，是结果状态。|入っています describe el contenido actual del aperitivo.","屋台 is a stall. 一つ、二つ works when ordering snacks by the piece.|屋台는 노점이에요. 간식을 낱개로 살 때 一つ、二つ를 써요.|屋台 是摊位。按个数买小吃时可以说「一つください」。|屋台 es un puesto. Pide piezas con 一つ o 二つ."],
 ferry:["まで","まで","霧が晴れたら撮りましょうか。","まで marks the endpoint of waiting. ませんか invites the other person to join.|まで는 기다림의 끝을, ませんか는 제안을 나타내요.|まで 标出等待的终点。ませんか 把建议说成邀请，给对方选择空间。|まで marca hasta cuándo esperar. ませんか invita a participar.","渡し船 is a short ferry crossing. 一本 counts a scheduled service.|渡し船는 건너편으로 가는 배예요. 운항 편은 一本으로 셀 수 있어요.|渡し船 指往返两岸的渡船。「次の便」指下一班。|渡し船 es un transbordador de corta distancia. 次の便 es la próxima salida."],
 ramen:["硬め","かため","麺は少し硬くしてください。","め means on the firmer side. でお願いします politely specifies a choice.|め는 비교적 그렇다는 뜻이고 でお願いします는 정중한 선택이에요.|硬め 表示偏硬。「〜でお願いします」适合说明自己选哪种。|め significa más bien firme. でお願いします expresa una elección cortés.","In Hakata ramen shops you may hear 替え玉, an extra portion of noodles for the remaining broth.|하카타 라멘집에서 替え玉는 남은 국물에 넣는 추가 면이에요.|博多拉面店里的「替え玉」指另点一份面，放进剩下的汤里。|En Hakata, 替え玉 es una ración extra de fideos para el caldo que queda."],
 stars:["に見えます","にみえます","小さい舟みたいですね。","Noun + に見えます describes resemblance. みたい is more casual.|명사 + に見えます는 닮아 보임을 나타내요. みたい가 더 편한 표현이에요.|名词加 に見えます 表示看起来像什么。熟人间也可用 みたい。|Nombre + に見えます expresa parecido. みたい es más informal.","星座 means constellation. Ask about the name with 何という星座ですか.|星座는 별자리예요. 이름은 何という星座ですか라고 물어요.|星座 指星座，问名字可以说「何という星座ですか」。|星座 significa constelación. Pregunta el nombre con 何という星座ですか."],
 park:["卵焼き","たまごやき","中に卵焼きがあります。","Use が to identify what is inside: 卵焼きが入っています.|무엇이 들어 있는지 말할 때 が를 써요.|说明装了什么时，用 が 标出内容物，如「卵焼きが入っています」。|Usa が para identificar lo que hay dentro: 卵焼きが入っています.","花見 means enjoying the blossoms. おかず refers to the dishes that accompany rice.|花見는 꽃구경이고 おかず는 밥에 곁들이는 반찬이에요.|花見 指赏花，おかず 是配饭吃的菜。|花見 es contemplar las flores. おかず son los platos que acompañan al arroz."]
};
function localText(line) {return line.split("|")[["en","ko","zh","es"].indexOf(uiLang)]}
addWords(`
Language tips|표현 팁|表达技巧|Expresiones
Scene guide|장면 안내|场景文化|Contexto
Coach|코치|辅导|Tutor
Another way to say it|다른 표현|换个说法|Otra forma de decirlo
Selection|선택한 표현|选词注释|Selección
Select Japanese text for a note.|일본어를 선택하면 설명을 볼 수 있어요.|选中日语词句即可查看注释。|Selecciona texto japonés para ver una nota.
Explain in context|문맥으로 설명|解释这处用法|Explicar en contexto
Open in Cove for an AI explanation.|Cove에서 AI 설명을 확인하세요.|在 Cove 安装版中可获取所选文字的 AI 解释。|Abre Cove para obtener una explicación con IA.
Image generation model|이미지 생성 모델|图像生成模型|Modelo de imagen
Illustration · choose in Cove|일러스트 · Cove에서 선택|插画 · 在 Cove 中选择模型|Ilustración · elegir en Cove
Pixel art · Cove default|픽셀 · Cove 기본값|像素画 · Cove 默认|Píxeles · predeterminado de Cove
The partner repeated a line. Try again.|상대가 같은 말을 반복했어요. 다시 시도하세요.|人物重复了刚说过的话，请重试。|El personaje repitió una frase. Vuelve a intentarlo.
`);

addWords(`
Guided continuation|가이드 대사|引导式接话|Continuación guiada
Reading the selection…|선택한 표현을 살펴보는 중…|正在解释所选文字……|Analizando la selección…
Could not explain this selection. Try again.|설명을 불러오지 못했어요. 다시 시도하세요.|这次未能生成注释，请重试。|No se pudo explicar la selección. Inténtalo de nuevo.
Meaning depends on the surrounding line.|앞뒤 문장에 따라 뜻이 달라져요.|可以结合原句查看这个片段的意思和用法。|Consulta su sentido y uso en la frase.
`);
function novelLine(line,prior) {
  const norm=s=>s.normalize("NFKC").replace(/[\p{P}\p{S}\s]/gu,"");
  const split=s=>s.match(/[^。！？!?]+[。！？!?]*/g)||[];
  const old=new Set(prior.flatMap(s=>[norm(s),...split(s).map(norm)]));
  const nearEcho=part=>{
    const key=norm(part);
    if(!key || old.has(key))return true;
    if(key.length<9)return false;
    const pairs=str=>new Set(Array.from({length:str.length-1},(_,i)=>str.slice(i,i+2)));
    const current=pairs(key);
    for(const known of old){
      if(Math.min(key.length,known.length)/Math.max(key.length,known.length)<0.78)continue;
      const earlier=pairs(known);let shared=0;
      for(const pair of current)if(earlier.has(pair))shared++;
      if(2*shared/(current.size+earlier.size)>0.82)return true;
    }
    return false;
  };
  if(nearEcho(line))return "";
  return split(line).filter(part=>!nearEcho(part)).join("").trim();
}
function imageOptions() {
  const options=[["paint","Illustration · choose in Cove"]];
  if(supported("images.generatePixel") || preview)options.push(["pixel","Pixel art · Cove default"],["mini-pixel-art-m-p1","mini-pixel-art M-P1"],["ubanova-32","UbaNova-32"],["pixel32-bilingual","Pixel32 Bilingual v3 Reflow"]);
  return options;
}
let sheetOrigin, menuClose;
function closeSheet(){
  menuClose?.();el("overlay").hidden=true;el("studio").inert=false;document.querySelector(".mast").inert=false;state.dialog="";
  sheetOrigin?.focus({preventScroll:true});
}
document.addEventListener("click",e=>{if(e.target.id==="overlay")closeSheet()});
document.addEventListener("keydown",e=>{
  if(el("overlay").hidden || menuClose)return;
  if(e.key==="Escape"){e.preventDefault();closeSheet()}
  if(e.key==="Tab"){
    const items=[...el("sheet").querySelectorAll("button:not(:disabled),[tabindex='0']")].filter(n=>n.getClientRects().length);
    if(e.shiftKey && document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}
    else if(!e.shiftKey && document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}
  }
});
function bindPicker(trigger,label,options,initial,choose) {
  trigger.value=initial;trigger.textContent=t(options.find(([v])=>v===initial)?.[1]??initial);
  trigger.setAttribute("aria-label",t(label));trigger.setAttribute("aria-haspopup","menu");trigger.setAttribute("aria-expanded","false");
  trigger.onclick=()=>{
    menuClose?.();
    const list=node("div",undefined,"choice-list");list.setAttribute("role","menu");list.setAttribute("aria-label",t(label));
    const close=()=>{
      list.remove();trigger.setAttribute("aria-expanded","false");menuClose=null;
      document.removeEventListener("pointerdown",outside,true);window.removeEventListener("resize",close);
    };
    const outside=e=>{if(!list.contains(e.target)&&e.target!==trigger)close()};
    menuClose=close;
    for(const [value,title] of options){
      const b=action(title,async()=>{
        close();trigger.focus();trigger.disabled=true;
        try{await choose(value);trigger.value=value;trigger.textContent=t(title)}
        catch{say("Could not save this preference.");const status=el("sheet-body").querySelector(".sheet-status");if(status)status.textContent=t("Could not save this preference.")}
        finally{trigger.disabled=false;controls()}
      });
      b.setAttribute("role","menuitemradio");b.setAttribute("aria-checked",String(value===trigger.value));list.append(b);
    }
    document.body.append(list);trigger.setAttribute("aria-expanded","true");
    const r=trigger.getBoundingClientRect(),box=list.getBoundingClientRect();
    list.style.left=Math.max(5,Math.min(r.left,innerWidth-box.width-5))+"px";
    list.style.top=(r.bottom+box.height+5<innerHeight?r.bottom+3:Math.max(4,r.top-box.height-3))+"px";
    const items=[...list.children];(list.querySelector('[aria-checked="true"]')||items[0]).focus();
    list.onkeydown=e=>{
      if(["Escape","Tab"].includes(e.key)){close();trigger.focus();if(e.key==="Escape"){e.preventDefault();e.stopPropagation()}return}
      const i=items.indexOf(document.activeElement),next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
      if(next!==undefined){e.preventDefault();items[next].focus()}
    };
    document.addEventListener("pointerdown",outside,true);window.addEventListener("resize",close);
  };
}
let guideTab="Coach",selectionNote=null,guideScene="";
function renderGuide() {
  const s=state.scene, g=guide[s.id];
  if(guideScene!==s.id){selectionNote=null;guideScene=s.id}
  el("guide-tabs").replaceChildren(...["Coach","Language tips","Scene guide","Ask the coach"].map(key=>{
    const b=action(key,()=>{guideTab=key;renderGuide();el("guide-tabs").querySelector('[aria-pressed=true]').focus({preventScroll:true})},"bare");
    b.setAttribute("aria-pressed",String(guideTab===key));return b;
  }));
  el("coach-page").hidden=guideTab!=="Coach";el("guide-page").hidden=["Coach","Ask the coach"].includes(guideTab);el("ask-panel").hidden=guideTab!=="Ask the coach";el("ask-input").placeholder=t("Ask about this line…");drawQuestions();
  const panel=el("guide-page");
  if(guideTab==="Language tips")panel.replaceChildren(node("strong",g[0],"language-example"),node("p",localText(g[3])),node("p","Another way to say it","section-label"),node("span",g[2],"language-example"));
  else if(guideTab==="Scene guide")panel.replaceChildren(node("strong",s.title),node("p",s.hook),node("p",localText(g[4])));
  renderAnnotation();
}
const vocabulary={
  "星の形":["ほしのかたち","the shape of a star; の connects 星 to 形|별의 모양. の는 星와 形를 연결해요.|星星的形状。「の」把「星」和「形」连起来，说明是什么的形状。|la forma de una estrella; の une 星 con 形"],
  "雨":["あめ","rain|비|雨|lluvia"],"今日":["きょう","today|오늘|今天|hoy"],"大丈夫":["だいじょうぶ","all right; okay|괜찮음|没事、不要紧|estar bien"],"袋":["ふくろ","bag|봉투|袋子|bolsa"],"甘い":["あまい","sweet|달다|甜的|dulce"],"辛い":["からい","spicy|맵다|辣的|picante"],"お菓子":["おかし","snacks or sweets|과자|点心或零食|dulces o aperitivos"],"電車":["でんしゃ","train|전철|电车|tren"],"海":["うみ","sea|바다|海|mar"],"橋":["はし","bridge|다리|桥|puente"],"名前":["なまえ","name|이름|名字|nombre"],"曲":["きょく","piece of music|곡|乐曲|pieza musical"],"霧":["きり","fog|안개|雾|niebla"],"星":["ほし","star|별|星星|estrella"],"何":["なに／なん","what|무엇|什么|qué"],"一枚":["いちまい","one flat item, such as a photo|사진 등 얇은 것 한 장|一张，用于照片等薄片|una unidad plana, como una foto"]
};
function renderAnnotation(target=el("annotation")) {
  const n=selectionNote;
  target.replaceChildren(node("b","Selection","section-label"));
  if(!n){target.append(node("p","Select Japanese text for a note."));return}
  const word=node("strong",n.word,"language-example");
  let explanation="";
  const s=state.scene,g=guide[s.id];
  if(n.word===s.opening)explanation=t(s.gloss);
  else if(n.word===s.phrase)explanation=t(s.meaning);
  else if(n.word===g[0])explanation=g[1]+" · "+localText(g[3]);
  else if(vocabulary[n.word])explanation=vocabulary[n.word][0]+" · "+localText(vocabulary[n.word][1]);
  const sentenceMeaning=n.context===s.opening?t(s.gloss):n.context===replyHint()[0]?replyHint()[2]:"";
  if(sentenceMeaning && n.word!==n.context)target.append(node("p",localText("Whole line|문장 전체|整句释义|Frase completa")+" · "+sentenceMeaning));
  target.append(word,n.result?markdown(n.result):node("p",explanation || (preview?"Open in Cove for an AI explanation.":"Meaning depends on the surrounding line.")));
  if(n.result || preview)return;
  const explain=action("Explain in context",async()=>{
    if(state.call || state.task || state.loading || state.artPending)return;
    state.task="annotation";controls();explain.disabled=true;target.lastElementChild.before(node("p","Reading the selection…"));
    try{
      n.result=await coaching("annotation",{selection:n.word,sentence:n.context,scene:s.title});
    }catch{n.result=t("Could not explain this selection. Try again.")}
    finally{state.task="";controls();if(n===selectionNote){if(n.result===t("Could not explain this selection. Try again.")){n.result="";renderAnnotation(target);target.append(node("p","Could not explain this selection. Try again."))}else renderAnnotation(target)}}
  },"bare");
  explain.dataset.explain="";explain.disabled=!!state.task||!!state.call;target.append(explain);
}
function captureSelection(){
  const sel=window.getSelection();if(!sel?.rangeCount||sel.isCollapsed)return;
  const range=sel.getRangeAt(0),base=range.commonAncestorContainer;
  const source=(base.nodeType===1?base:base.parentElement)?.closest("#line,#phrase,#learner-said span,.entry .jp,.note strong,.note del,.learner-quote,#guide-page .language-example");
  const word=sel.toString().trim();
  if(!source || !word || word.length>350 || !/[ぁ-ヺ一-龯]/.test(word))return;
  if(selectionNote?.word===word && selectionNote.context===source.textContent)return;
  selectionNote={word,context:source.textContent,result:""};
  if(source.closest("#sheet-body")){
    let panel=el("sheet-body").querySelector(".annotation");
    if(!panel){panel=node("div",undefined,"annotation");el("sheet-body").prepend(panel)}
    renderAnnotation(panel);
  }
  renderAnnotation();
}
document.addEventListener("selectionchange",captureSelection);

// A missing model hint still gives the learner a way to ask about this turn.
function replyHint(){
  const s=state.scene,last=sessionTurns().at(-1);
  if(!last)return [s.phrase,s.reading,t(s.meaning)];
  if(last.hint?.phrase)return [last.hint.phrase,last.hint.reading,last.hint.lang===uiLang?last.hint.meaning:""];
  const clauses=last.reply.match(/[^。！？!?、]+/g)||[last.reply];
  const quote=(clauses.find(x=>x.trim().length>=4)||clauses[0]).trim();
  return ["「"+quote+"」って、どういう意味ですか？","",localText("What does “{quote}” mean?|「{quote}」는 무슨 뜻인가요?|「{quote}」是什么意思？|¿Qué significa «{quote}»?").replace("{quote}",quote)];
}
addWords("Keep talking|이어서 말하기|接着聊|Sigue conversando");
