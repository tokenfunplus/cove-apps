import {cn} from './zh.js'
import {ja} from './ja.js'
import {ko} from './ko.js'

// Keep recipe IDs, saved names, input values and model output independent of UI copy.
export const languageNames={en:'English','zh-CN':'简体中文',ja:'日本語',ko:'한국어'}
const dictionaries={en:{},'zh-CN':cn,ja,ko}
let locale='en',dict=dictionaries.en
export const languageCode=()=>locale
const pick=(zh,jp,kr)=>locale==='ja'?jp:locale==='ko'?kr:zh
const bindings=new WeakMap()
for(const [lang,words] of Object.entries(dictionaries)){
  if(lang==='en')continue
  const gap=lang==='ko'?' ':''
  for(const [id,key] of Object.entries({orange:'Orange',melon:'Melon',blue:'Blue citrus',soda:'Soda',milk:'Milk',tea:'Iced tea',coffee:'Coffee',vanilla:'Vanilla',strawberry:'Strawberry',chocolate:'Chocolate',matcha:'Matcha',ice:'Ice cubes',cherry:'Cherry',wafer:'Wafer',cream:'Cream',syrup:'Syrup',base:'Base',scoop:'Scoop'}))words[id]=words[key]
  for(const id of ['vanilla','strawberry','chocolate','matcha']){
    words[id+' ice cream']=words[id]+gap+words['Ice cream']
    words[id+' plant-based frozen dessert']=lang==='ja'?'植物性'+words[id]+'アイス':lang==='ko'?'식물성 '+words[id]+' 아이스크림':words[id]+'植物基冰淇淋'
  }
  for(const key of ['Orange','Melon','Blue citrus']){
    for(const base of ['Soda','Milk','Iced tea','Coffee','Oat drink','Syrup']){
      const label=key+' '+base.toLowerCase()
      words[label]??=words[key]+gap+words[base]
    }
  }
  Object.assign(words,lang==='zh-CN'?{ml:'毫升',g:'克'}:{ml:'ml',g:'g'})
}
function quantity(n,unit,item){
  if(!item)return n+' '+t(unit)
  if(locale==='zh-CN')return n+' '+t(unit)+t(item)
  if(unit==='×')return t(item)+' × '+n
  return t(item)+' '+n+' '+unit
}
function instruction(text){
  return text
    .replace(/^Pour (\d+) ml of (.+) into a chilled 400 ml glass\. Add 100 g of ice\.$/,(_,ml,item)=>pick(
      '取冷藏过的 400 毫升玻璃杯，倒入 '+ml+' 毫升'+t(item)+'，再放入 100 克冰块。',
      '冷やした400 mlのグラスに'+t(item)+'を'+ml+' ml注ぎ、氷を100 g入れます。',
      '차갑게 식힌 400 ml 잔에 '+t(item)+' '+ml+' ml를 붓고 얼음 100 g을 넣으세요.'))
    .replace(/^Slowly pour (\d+) ml of (.+) over the ice\./,(_,ml,item)=>pick(
      '沿冰块缓缓倒入 '+ml+' 毫升'+t(item)+'。','氷を伝わせて'+t(item)+'を'+ml+' mlゆっくり注ぎます。','얼음을 따라 '+t(item)+' '+ml+' ml를 천천히 부으세요.'))
    .replace(' Stir once from below and let the bubbles settle.',pick('从杯底轻搅一下，等气泡平稳。','底から一度だけ混ぜ、泡が落ち着くまで待ちます。',' 바닥부터 한 번 저어 거품이 가라앉을 때까지 기다리세요.'))
    .replace(' Use the back of a spoon to keep the syrup at the bottom.',pick('用勺背引流，让糖浆沉在杯底。','シロップが底に残るようにスプーンの背を使います。',' 숟가락 뒷면을 따라 부으면 시럽이 바닥에 남아요.'))
    .replace(/^Rest one 65 g scoop of (.+?) on the ice\./,(_,item)=>pick('将一球 65 克的'+t(item)+'放在冰块上。','氷の上に'+t(item)+'を1玉（65 g）のせます。','얼음 위에 '+t(item)+' 한 스쿱(65 g)을 올리세요.'))
    .replace(/ Pipe 15 g of (.+?) alongside\./,(_,item)=>pick('在旁边挤上 15 克'+t(item)+'。','横に'+t(item)+'を15 g絞ります。',' 옆에 '+t(item)+' 15 g을 짜세요.'))
    .replace(' Add a drained cherry.',pick('放一颗沥干的樱桃。','汁気を切ったチェリーを一つ添えます。',' 물기를 뺀 체리 한 알을 올리세요.'))
    .replace(' Tuck in a wafer just before serving.',pick('上桌前插好威化饼。','出す直前にウエハースを差します。',' 내기 직전에 웨하스를 꽂으세요.'))
    .replace(' Check the labels on all garnishes and syrups for your preferences.',pick('按自己的饮食需求核对所有点缀和糖浆的配料表。','飾りやシロップは原材料表示もご確認ください。',' 취향과 식단에 맞게 모든 장식과 시럽의 원재료를 확인하세요.'))
}
const rules=[
  [/^(\d+(?: [a-z]+)?) on hand · (.+) required$/,(a,b)=>pick('已有 '+t(a)+' · 需要 '+t(b),'手持ち '+t(a)+' · 必要量 '+t(b),'보유 '+t(a)+' · 필요 '+t(b))],
  [/^(\d+) ml syrup each$/,n=>pick('每杯糖浆 '+n+' 毫升','1杯にシロップ'+n+' ml','한 잔당 시럽 '+n+' ml')],
  [/^(\d+) glass(?:es)?$/,n=>n+pick(' 杯','杯','잔')],
  [/^(\d+) (set|plate)s?$/,(n,type)=>n+pick(' 份',type==='set'?'セット':'皿',type==='set'?'세트':'접시')],
  [/^Glass (\d+) of (\d+) · Step (\d+) of 3$/,(n,b,i)=>pick('第 '+n+' / '+b+' 杯 · 第 '+i+' / 3 步',n+'杯目 / 全'+b+'杯 · 手順 '+i+' / 3',b+'잔 중 '+n+'번째 · '+i+' / 3단계')],
  [/^(\d+) of 3 served\s+·\s+(\d+) \/ 9 stars$/,(n,s)=>pick('已接待 '+n+' / 3 位  ·  '+s+' / 9 星','接客 '+n+' / 3人 · 星 '+s+' / 9','손님 '+n+' / 3명 · 별 '+s+' / 9개')],
  [/^(\d+) of 3 daily guests served$/,n=>pick('今日已接待 '+n+' / 3 位','本日の接客 '+n+' / 3人','오늘 맞은 손님 '+n+' / 3명')],
  [/^(\d+) of 16 dessert seals$/,n=>t('Dessert seal')+' '+n+' / 16'],
  [/^Dessert seal · (\d+) of 16 collected$/,n=>t('Dessert seal')+' · '+n+' / 16'],
  [/^(\d+) of 5 matched$/,n=>pick('符合 '+n+' / 5 项','正解 '+n+' / 5','일치 '+n+' / 5개')],
  [/^(\d+) ready with these amounts\. Choose a recipe to review\.$/,n=>pick('现有食材可做 '+n+' 款，点选即可核对配方。','この分量で作れるのは'+n+'種類。レシピを選んで確認しましょう。','현재 분량으로 '+n+'가지를 만들 수 있어요. 레시피를 골라 확인하세요.')],
  [/^Resume (.+)$/,name=>pick('继续接待 '+name,name+'さんの続き',name+' 주문 이어서')],
  [/^Blossom table · No\. (\d+)$/,n=>pick('樱花窗边 · '+n+' 号桌','桜の窓辺 · '+n+'番テーブル','벚꽃 창가 · '+n+'번 테이블')],
  [/^(?:Order No\.|ORDER) (\d+)$/,n=>pick('订单 '+n+' 号','ご注文 '+n+'番','주문 '+n+'번')],
  [/^Read (.+)’s order$/,name=>pick('查看 '+name+' 的订单',name+'さんの注文を見る',name+' 주문 보기')],
  [/^(.+)’s order$/,name=>pick(name+' 的订单',name+'さんの注文',name+'의 주문')],
  [/^([★☆]+)\s+Signed recipe$/,stars=>stars+'   '+t('Signed recipe')],
  [/^Recipe collected · Best score (.+)$/,stars=>pick('已收录配方 · 最佳成绩 ','レシピ獲得 · 最高記録 ','레시피 획득 · 최고 기록 ')+stars],
  [/^([✓↺]) (.+)$/,(symbol,key)=>symbol+' '+t(key)],
  [/^Try (.+)$/,word=>pick('试试'+t(word),t(word)+'にしてみて',t(word)+' 추천')],
  [/^Need (.+)$/,items=>pick('还缺 ','あと必要なもの ','부족한 재료 ')+t(items)],
  [/^(.+)\? “(.+)”$/,(item,clue)=>t(item)+pick('？','？','? ') + t('“'+clue+'”')],
  [/^“(.+)”$/,clue=>locale==='ja'?'「'+t(clue)+'」':'“'+t(clue)+'”'],
  [/^Now playing · (.+)$/,song=>pick('正在播放','再生中','재생 중')+' · '+song],
  [/^Ask Cove · (.+)$/,domain=>'Ask Cove · '+(domain==='Browser'?t(domain):domain)],
  [/^Saved · (.*) · See Favorites in Cove\.$/,qty=>pick('已保存 '+t(qty)+'。可在 Cove 的收藏中查看。',t(qty)+'分を保存しました。Cove のお気に入りをご覧ください。',t(qty)+' 분량을 저장했어요. Cove 즐겨찾기에서 확인하세요.')],
  [/^Cove AI suggestion · Review every choice\.(?: (.*))?$/,(reason='')=>pick('Cove AI 推荐 · 请逐项核对。','Cove AI の提案 · 内容をご確認ください。','Cove AI 추천 · 항목을 확인하세요. ')+(Object.hasOwn(dict,reason)?dict[reason]:reason)]
]
export function t(text){
  if(typeof text==='function')return text(locale)
  if(locale==='en'||!text)return text
  if(Object.hasOwn(dict,text))return dict[text]
  if(text.trim()!==text)return text.replace(text.trim(),t(text.trim()))
  if(/^(Pour |Slowly pour |Rest one )/.test(text))return instruction(text)
  const parts=text.split(/(?<=\.) (?=Place a drained cherry|Add a wafer at|Add an extra rosette)/)
  if(parts.length>1)return parts.map(t).join(locale==='ko'?' ':'')
  for(const [pattern,format] of rules){
    const match=pattern.exec(text)
    if(match)return format(...match.slice(1))
  }
  for(const sep of [' · ',' + ',', ']){
    if(text.includes(sep))return text.split(sep).map(t).join(sep===', '&&locale!=='ko'?'、':sep)
  }
  const amount=text.match(/^(\d+(?:\.\d+)?) (ml|g|×)(?: (.+))?$/)
  if(amount)return quantity(...amount.slice(1))
  const pieces=text.match(/^(\d+) (.+)$/)
  if(pieces&&Object.hasOwn(dict,pieces[2]))return locale==='zh-CN'?pieces[1]+' '+t(pieces[2]):quantity(pieces[1],'×',pieces[2])
  const stock=text.match(/^(\S+) (\d+)(ml|g)?$/)
  if(stock)return t(stock[1])+' '+stock[2]+t(stock[3]||'')
  return text
}
export function measureText(text){
  if(locale==='en')return text
  return text.replace(/The source uses other units\. Check the house pour of (\d+) ml per glass\./g,pick('原文使用其他单位，请核对本店每杯 $1 毫升的用量。','原文の単位が異なります。当店の1杯分は$1 mlです。','원문의 단위가 달라요. 한 잔당 $1 ml가 맞는지 확인하세요.'))
    .replace(/([\d.]+) ml syrup ÷ (\d+) glasses = ([\d.]+) ml each\./g,pick('糖浆 $1 毫升 ÷ $2 杯，每杯 $3 毫升。','シロップ$1 ml ÷ $2杯で、1杯分は$3 mlです。','시럽 $1 ml를 $2잔으로 나누면 한 잔당 $3 ml예요.'))
    .replace(/Nearest house pour is (\d+) ml\./g,pick('最接近的用量为 $1 毫升。','一番近い分量は$1 mlです。','가장 가까운 분량은 $1 ml예요.'))
    .replace(/Base adjusted to (\d+) ml per glass to leave room for ice and a scoop\./g,pick('为冰块和冰淇淋留出空间，底饮已调整为每杯 $1 毫升。','氷とアイスの分を空け、ベースを1杯あたり$1 mlに調整しました。','얼음과 아이스크림이 들어가도록 베이스를 한 잔당 $1 ml로 맞췄어요.'))
}
// A binding belongs to a text node so an update cannot replace the controls
// in a label, lose focus, reset a form or change an option's stored value.
function bind(node,key,render){
  if(!bindings.has(node))bindings.set(node,new Map())
  bindings.get(node).set(key,render)
  render()
}
function word(node,source){
  bind(node,'text',()=>{node.data=t(source)})
}
export function fragment(source){
  const node=document.createTextNode('')
  word(node,source)
  return node
}
export function copy(node,source){
  node.replaceChildren(fragment(source))
}
export function attr(node,key,source){
  bind(node,key,()=>node.setAttribute(key,t(source)))
}
export function watch(node,fn){
  bind(node,'render',fn)
}
export function initCopy(){
  const root=document.body
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    if(n.data.trim()&&!n.parentElement.closest('[data-action="toggle-language"]'))word(n,n.data)
  }
  for(const el of root.querySelectorAll('[aria-label], [title]')){
    for(const prop of ['aria-label','title'])if(el.hasAttribute(prop))attr(el,prop,el.getAttribute(prop))
  }
}
export function setLanguage(next){
  if(!Object.hasOwn(languageNames,next)||next===locale)return
  locale=next
  dict=dictionaries[next]
  if(typeof document==='undefined')return
  document.documentElement.lang=next
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT)
  const tasks=[]
  for(let n=walker.nextNode();n;n=walker.nextNode()){
    if(bindings.has(n))tasks.push(...bindings.get(n).values())
  }
  for(const refresh of tasks)refresh()
}
export function draftText(text,keepName=''){
  if(locale==='en')return text
  return text.split('\n').map((line,i)=>{
    if(i===0&&keepName&&line.includes(keepName)){
      const start=line.startsWith('Shopping list · '+keepName)?'Shopping list · ':''
      const end=line.slice(start.length+keepName.length)
      return (start?t('Shopping list')+' · ':'')+keepName+end.slice(0,3)+t(end.slice(3))
    }
    const prefix=line.match(/^(?:- |\[ \] |\d+\. )/)?.[0]||''
    return prefix+t(line.slice(prefix.length))
  }).join('\n')
}
