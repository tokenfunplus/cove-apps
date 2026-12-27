import {syrup,base,scoop,topping,readMix} from './menu.js'

// The default matcher reads only the menu vocabulary on this device.
const aliases={
  melon:/\b(?:green|melon|honeydew|cantaloupe)\b|\u871c\u74dc|\u54c8\u5bc6\u74dc|\u30e1\u30ed\u30f3/,
  orange:/\b(?:orange|tangerine|mandarin|citrus|yuzu|fruity)\b|\u6a59|\u67da\u5b50|\u30aa\u30ec\u30f3\u30b8/,
  blue:/\b(?:blue|ocean|curacao|cura\u00e7ao|lagoon)\b|\u84dd|\u85cd|\u30d6\u30eb\u30fc/,
  soda:/\b(?:soda|seltzer|fizz\w*|bubbly|sparkling|carbonated|refreshing|crisp)\b|\u82cf\u6253|\u8607\u6253|\u6c14\u6ce1|\u6c23\u6ce1|\u30bd\u30fc\u30c0/,
  milk:/\b(?:milk|milky|creamy|shake)\b|\u725b\u5976|\u725b\u4e73|\u5976\u9999|\u30df\u30eb\u30af/,
  tea:/\b(?:black tea|iced tea|tea|earl grey|floral)\b|\u7ea2\u8336|\u7d05\u8336|\u51b0\u8336/,
  coffee:/\b(?:coffee|espresso|mocha|roast|bitter|cold brew)\b|\u5496\u5561|\u30b3\u30fc\u30d2\u30fc|\u82e6/,
  vanilla:/\b(?:vanilla|custard|classic)\b|\u9999\u8349|\u30d0\u30cb\u30e9/,
  matcha:/\b(?:matcha|green tea|earthy)\b|\u62b9\u8336/,
  chocolate:/\b(?:chocolate|cocoa|mocha|choc|chocolatey)\b|\u5de7\u514b\u529b|\u53ef\u53ef|\u30c1\u30e7\u30b3/,
  strawberry:/\b(?:strawberr(?:y|ies)|berry|berries|pink)\b|\u8349\u8393|\u3044\u3061\u3054/,
  cream:/\b(?:whipped cream|whip|chantilly)\b|\u5976\u6cb9|\u30db\u30a4\u30c3\u30d7/,
  cherry:/\b(?:cherry|cherries|maraschino)\b|\u6a31\u6843|\u6afb\u6843|\u8f66\u5398\u5b50|\u30c1\u30a7\u30ea\u30fc/,
  wafer:/\b(?:wafer\w*|cookie\w*|crunchy|crisp biscuit)\b|\u5a01\u5316|\u997c\u5e72|\u9905\u4e7e/
}
const preferred={
  chocolate:{base:'coffee',syrup:'orange'},
  matcha:{base:'milk',syrup:'melon'},
  strawberry:{base:'soda',syrup:'blue'},
  coffee:{syrup:'orange',scoop:'chocolate'},
  tea:{syrup:'orange'},milk:{syrup:'melon'}
}
const numbers='one two three four five six seven eight nine ten eleven twelve'.split(' ')
// Read only recipe vocabulary. Keep the original text in the editor and
// pass it to a model only when the user has reviewed the request.
const vocabulary=[
  [/オーツミルク|귀리\s*(?:우유|음료)|오트밀크/g,'oat milk'],
  [/植物性|ヴィーガン|ビーガン|乳製品なし|식물성|비건|유제품\s*없이/g,'plant based'],
  [/カフェイン(?:レス|なし|抜き)|カフェインフリー|카페인\s*(?:없이|제외|빼)|디카페인/g,'no caffeine'],
  [/ブルー(?:シトラス|ハワイ)?|블루(?:\s*시트러스)?|파란색/g,'blue'],
  [/オレンジ|みかん|오렌지|귤/g,'orange'],[/メロン|멜론/g,'melon'],
  [/ソーダ|サイダー|炭酸水|소다|탄산수|사이다/g,'soda'],
  [/アイスティー?|ティー|紅茶|こうちゃ|홍차|아이스티/g,'iced tea'],
  [/コーヒー|珈琲|커피|에스프레소/g,'coffee'],
  [/牛乳|ミルク|우유|밀크/g,'milk'],[/バニラ|바닐라/g,'vanilla'],
  [/抹茶|緑茶|말차|녹차/g,'matcha'],[/チョコ(?:レート)?|ココア|초콜릿|초코|코코아/g,'chocolate'],
  [/いちご|苺|イチゴ|딸기/g,'strawberry'],
  [/ホイップ(?:クリーム)?|生クリーム|(?:휘핑|생)\s*크림/g,'whipped cream'],
  [/チェリー|さくらんぼ|サクランボ|체리/g,'cherry'],
  [/ウ[エェ]ハース|웨하스|웨이퍼/g,'wafer'],
  [/トッピング|토핑/g,'topping'],[/シロップ|시럽/g,'syrup'],
  [/アイス(?:クリーム)?|아이스크림/g,'ice cream']
]
const nativeCounts=['한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두']
function localTerms(text){
  return text.replace(/(?:1|一)\s*杯(?:あたり|当たり|につき)|(?:한|1)\s*잔\s*당/g,' per glass ')
    .replace(/(열한|열두|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(?:잔|인분|명)/g,(_,word)=>' '+(nativeCounts.indexOf(word)+1)+' glasses ')
    .replace(/(\d+)\s*(?:잔|인분|명)/g,' $1 glasses ')
    .replace(/ミリリットル|밀리리터/g,' ml ')
    .replace(/甘さ(?:は|を)?(?:ひかえめ|控えめ)|甘くない|甘さ少なめ|微糖|少なめ|덜\s*달(?:게|고|아요)?|덜\s*단|많이\s*달지\s*않게|당도\s*낮게|저당/g,' less sweet ')
    .replace(/甘め|多め|たっぷり|더\s*달게|아주\s*달게|시럽\s*많이/g,' extra sweet ')
    .replace(/(?:手元に|手持ち|家に|があります|がある|집에|가지고 있|있어요|냉장고)/g,' on hand ')
    .replace(/(\d)\s*ml\s*の/g,'$1 ml ')
}
function normalize(raw){
  let text=localTerms(raw.slice(0,12000).normalize('NFKC').toLowerCase())
  for(const [word,id] of vocabulary){
    text=text.replace(word,(hit,at,source)=>{
      const suffix=source.slice(at+hit.length,at+hit.length+28)
      const avoid=/^\s*(?:は|を|이|가|는|은|를|을)?\s*(?:抜き|ぬき|なし|無し|いらない|不要|入れない|除く|苦手|빼|빼고|빼줘|없이|제외|싫|넣지\s*말)/.test(suffix)
      return ' '+(avoid?'no ':'')+id+' '
    })
  }
  return text.replace(/\s{2,}/g,' ').replace(/syrup\s*(?:を|は|が|는|은|을|를|은 총|총|合計)\s*(?=\d)/g,'syrup ').replace(/blue citrus/g,'blue').replace(/green tea/g,'matcha')
    .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,s=>String(numbers.indexOf(s)+1))
    .replace(/\u6beb\u5347/g,' ml')
    .replace(/\u5341([\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d])(?=\s*[\u676f\u4eba])/g,(_,n)=>String(10+' \u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d'.indexOf(n)))
    .replace(/[\u4e00\u4e8c\u4e24\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341](?=\s*[\u676f\u4eba])/g,s=>String(s==='\u4e24'?2:' \u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341'.indexOf(s)))
}
function measures(text){
  const batch=text.match(/(?:^|[^\d.])(\d{1,4})\s*(?:glasses|servings?|floats?|people|portions?|cups? of soda|\u676f|\u4eba)/)||
    text.match(/\b(?:for|serves|makes|yield:?)\s+(\d{1,4})\b(?!\s*(?:g|ml|min|hours|seconds)\b)/)||
    text.match(/\b(\d{1,2})\s+(?:[a-z-]+\s+){1,5}(?:floats?|sodas?|glasses)\b/)
  const n=batch?Number(batch[1]):undefined
  if(batch&&(n<1||n>12))return {error:'A batch can have 1 to 12 glasses. Adjust the quantity in the request.'}
  const pour=text.match(/\b(\d{1,4}(?:\.\d+)?)\s*ml\s*(?:(?:of |orange |blue |melon |citrus |honeydew |simple )*syrup|(?:\u871c\u74dc|\u54c8\u5bc6\u74dc|\u9999?\u6a59\u5b50?|\u84dd[\u8272\u67d1]?)?\u7cd6\u6d46)/)||
    text.match(/(?:syrup|\u7cd6\u6d46)\s*(?:共计|共|总计|合计|总量|用量|用|加|为|in total|total)?\s*[:\-]?\s*(\d{1,4}(?:\.\d+)?)\s*ml/)
  // A cherry in each glass does not make a batch syrup total a per-glass pour.
  const individual=match=>!!match&&(
    /(?:\beach|\bper (?:serving|glass|drink|float|person)|\u6bcf\u676f)\s*[:=-]?\s*(?:加(?:入)?|使用|用|倒入|放)?\s*(?:orange|melon|blue|蜜瓜|哈密瓜|香?橙子?|蓝(?:色|柑)?)?\s*$/.test(text.slice(0,match.index))||
    /^\s*(?:\(\s*)?(?:(?:(?:in |for )?each|apiece|per (?:serving|glass|drink|float|person))\b|\/?\s*每杯|\/\s*杯)/.test(text.slice(match.index+match[0].length))
  )
  const each=individual(pour)
  const quantity=pour?Number(pour[1]):undefined
  if(quantity===0)return {error:'The house recipe uses at least 10 ml of syrup. Try another menu item.'}
  const per=quantity/(each?1:n||1)
  const ml=pour?Math.min(30,Math.max(10,Math.round(per/10)*10)):/\b(?:less sweet|light|low sugar|not too sweet|not sweet|lightly sweet|dry|little syrup)\b|\u5c11\u7cd6|\u5fae\u751c|\u6e05\u6de1|\u4e0d\u8981\u592a\u751c/.test(text)?10:
    /\b(?:extra sweet|very sweet|more syrup|sweeter)\b|\u591a\u7cd6|\u751c\u4e00\u70b9/.test(text)?30:20
  const notes=[]
  if(!pour&&/\b(?:cups?|tbsp|tablespoons?|oz)\b[^,.;\n]{0,30}\bsyrup/.test(text)){
    notes.push('The source uses other units. Check the house pour of '+ml+' ml per glass.')
  }
  if(pour){
    if(n>1&&!each)notes.push(quantity+' ml syrup ÷ '+n+' glasses = '+Number(per.toFixed(1))+' ml each.')
    if(per!==ml)notes.push('Nearest house pour is '+ml+' ml.')
    const base=text.match(/\b(\d{1,4})\s*ml\s*(?:of\s+)?(?:sparkling water|soda(?: water)?|milk|black coffee|iced tea|coffee|tea)\b|\b(\d{1,4})\s*ml\s*(?:\u82cf\u6253|\u6c14\u6ce1|\u725b\u5976|\u51b0?\u7ea2\u8336|\u5496\u5561)/)||
      text.match(/(?:苏打水?|气泡水|牛奶|冰?红茶|咖啡)\s*[:\-]?\s*(\d{1,4})\s*ml/)
    if(base&&Number(base[1]||base[2])!==(200-ml)*(individual(base)?1:n||1))notes.push('Base adjusted to '+(200-ml)+' ml per glass to leave room for ice and a scoop.')
  }
  return {n,ml,recipe:!!pour,measured:!!pour||ml!==20,note:notes.join(' ')}
}

export function matchText(raw) {
  const text=normalize(raw)
    .replace(/\*\*|__/g,'')
    .replace(/\(\s*(?:or|alternatively|substitute|optional)\b[^)]{1,200}\)/g,' ')
  const plant=/\b(?:vegan|plant[ -]?based|dairy[ -]?free|no dairy|oat milk|oat drink)\b|\u7eaf\u7d20|\u71d5\u9ea6[\u5976\u996e]|\u690d\u7269\u57fa/.test(text)
  const sizes=measures(text)
  if(sizes.error)return sizes
  const {ml,n,note}=sizes
  if(/\b(?:sugar[ -]?free|no ice cream|no sugar|no syrup|without ice cream|without syrup)\b|\u65e0\u7cd6|(?:\u4e0d\u8981|\u4e0d\u52a0)(?:\u51b0\u6dc7\u6dcb|\u7cd6\u6d46)/.test(text)){
    return {error:'All floats here use syrup and one frozen scoop. This menu cannot meet that request.'}
  }
  const include=[],avoid=[]
  for(const [id,re] of Object.entries(aliases)){
    const hit=text.match(re)
    if(!hit)continue
    const before=text.slice(Math.max(0,hit.index-25),hit.index)
    const after=text.slice(hit.index+hit[0].length,hit.index+hit[0].length+16)
    const skip=/^\s*(?:就|也|都)?(?:不要|不加|别加|不放|去掉|省略|不用|免了)(?:了|吧)?(?=$|[\s,，。.!！？、;；])/.test(after)||/(?:\b(?:no|without|avoid|skip|not|hate|dislike|hold the|do not add|don.t like)\s+(?:(?:any|the)\s+)?|(?:\u4e0d\u8981|\u4e0d\u52a0|\u522b\u52a0|\u4e0d\u559c\u6b22|\u6ca1\u6709|不放|去掉|省略|不用|不需要)\s*)$/.test(before)
    ;(skip?avoid:include).push([id,hit.index])
  }
  const plain=/\b(?:no toppings?|plain|without toppings?)\b|\u4e0d\u8981\u914d\u6599/.test(text)
  const pantry=/\b(?:i have|i.ve got|on hand|in my|pantry|we have|leftover)\b|\u6211\u6709|\u73b0\u6709|\u5bb6\u91cc/.test(text)
  if(!include.length&&!avoid.length&&!plain&&!plant&&!sizes.measured)return {error:'Try a flavor, a base or a topping from the cabinet. For example, “light orange tea with a wafer”.'}
  const yes=include.sort((a,b)=>a[1]-b[1]).map(([id])=>id)
  const no=avoid.map(([id])=>id)
  const defaults=Object.assign({},...yes.map(id=>preferred[id]))
  const choose=(group,fallback)=>[...yes,fallback,...Object.keys(group)].find(id=>Object.hasOwn(group,id)&&!no.includes(id))
  if(/\b(?:without caffeine|no caffeine|caffeine[ -]?free)\b|\u65e0\u5496\u5561\u56e0/.test(text))no.push('tea','coffee','matcha')
  if(/\b(?:gluten[ -]?free|no biscuit)\b/.test(text))no.push('wafer')
  const s=choose(syrup,defaults.syrup||'melon')
  const b=choose(base,defaults.base||'soda')
  const i=choose(scoop,defaults.scoop||'vanilla')
  const extras=yes.filter(id=>Object.hasOwn(topping,id)&&!no.includes(id))
  if(!sizes.recipe&&!extras.length&&!plain&&!pantry&&!no.includes('cherry'))extras.push('cherry')
  const mix=readMix({syrup:s,base:b,scoop:i,ml,plant,toppings:plain?[]:extras})
  if(!mix)return {error:'Every float needs a syrup, base and scoop. Try leaving one choice in each group.'}
  const fields={}
  for(const key of ['syrup','base','scoop'])if(yes.includes(mix[key]))fields[key]=mix[key]
  if(sizes.measured)fields.ml=ml
  if(plant)fields.plant=true
  if(plain||sizes.recipe||yes.some(id=>Object.hasOwn(topping,id)))fields.toppings=mix.toppings
  return {mix,n,note,fields,avoid:no,pantry:new Set(pantry?[['syrup',s],['base',b],['scoop',i],...mix.toppings.map(id=>[id,id])].filter(([,id])=>yes.includes(id)).map(([field])=>field):[])}
}

// Keep explicitly requested ingredients and exclusions even when a small model
// suggests a different house default. Leave unmentioned choices to the model.
export function reconcile(text,advice){
  const local=matchText(text)
  if(!local.mix)return local.error.startsWith('Try a flavor')?advice:local
  const mix={...advice.mix,...local.fields}
  for(const key of ['syrup','base','scoop'])if(local.avoid.includes(mix[key]))mix[key]=local.mix[key]
  mix.toppings=mix.toppings.filter(id=>!local.avoid.includes(id))
  const adjusted=JSON.stringify(mix)!==JSON.stringify(advice.mix)||(local.n&&advice.n!==local.n)
  return {mix:readMix(mix),n:local.n||advice.n,note:local.note,pantry:local.pantry,
    reason:adjusted?'Kept the ingredients and quantities specified in your request.':advice.reason}
}

// Never use pieces of an invalid response. Rebuild from the reviewed text
// and mark the proposal for manual review before applying or saving.
export function checkedSuggestion(request,parsed){
  if(parsed?.mix)return reconcile(request,parsed)
  if(parsed?.error)return parsed
  const local=matchText(request)
  if(!local.mix)return local
  return {...local,localFallback:true}
}
