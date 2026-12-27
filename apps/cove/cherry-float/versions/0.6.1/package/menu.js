export const syrup = {
  orange: {title: 'Orange', ingredient: 'orange syrup', color: '#ff721a'},
  melon: {title: 'Melon', ingredient: 'melon syrup', color: '#76e018'},
  blue: {title: 'Blue citrus', ingredient: 'nonalcoholic blue citrus syrup', color: '#14b5da'}
}
export const base = {
  soda: {title: 'Soda', ingredient: 'chilled soda water', note: 'Crisp, sparkling and clear', color: '#adedef'},
  milk: {title: 'Milk', ingredient: 'cold whole milk', note: 'Soft, rich and milky', color: '#fff5d8'},
  tea: {title: 'Iced tea', ingredient: 'chilled unsweetened black tea', note: 'Fragrant with a dry finish', color: '#da802d'},
  coffee: {title: 'Coffee', ingredient: 'chilled black coffee', note: 'Dark roast with a bitter edge', color: '#643415'}
}
export const scoop = {
  vanilla: {title: 'Vanilla', color: '#ffedc9', note: 'Mellow custard'},
  matcha: {title: 'Matcha', color: '#9bb84e', note: 'Grassy green tea'},
  strawberry: {title: 'Strawberry', color: '#ff9aab', note: 'Tart summer fruit'},
  chocolate: {title: 'Chocolate', color: '#844128', note: 'Deep cocoa'}
}
export const topping = {
  cream: {title: 'Whipped cream', ingredient: 'whipped cream'},
  cherry: {title: 'Cherry', ingredient: 'cocktail cherry'},
  wafer: {title: 'Wafer', ingredient: 'wafer cookie'}
}
export const sweetness = {10:'Light',20:'Classic',30:'Extra'}
export const menu = [
  ['Melon soda','melon','soda','vanilla',20,'cherry','The classic green soda with a bright red cherry.'],
  ['Sunset fizz','orange','soda','strawberry',20,'cream cherry','Orange bubbles under a soft berry cloud.'],
  ['Blue lagoon','blue','soda','vanilla',30,'wafer cherry','Electric blue citrus with a crisp wafer sail.'],
  ['Cafe noir','orange','coffee','chocolate',10,'wafer','Bittersweet cocoa and a twist of orange.'],
  ['Garden milk','melon','milk','matcha',20,'cream wafer','Green tea and ripe melon in creamy layers.'],
  ['Blue hour','blue','milk','strawberry',20,'cream','A pastel float with ribbons of berry and citrus.'],
  ['Amber tea','orange','tea','vanilla',10,'cherry wafer','Lightly sweet black tea with fragrant orange.'],
  ['Kissa mocha','melon','coffee','vanilla',10,'cherry cream wafer','An old-school parfait with a coffee kick.'],
  ['Double jade','melon','tea','matcha',10,'','Two teas, a light pour of melon and nothing extra.'],
  ['Ocean breeze','blue','tea','strawberry',20,'cherry','Dark tea over blue citrus with strawberry ice cream.'],
  ['Orange silk','orange','milk','vanilla',20,'cream cherry','A silky orange creamsicle in a glass.'],
  ['Night train','blue','coffee','chocolate',20,'cream cherry','A blue syrup pool under black coffee and cocoa.']
].map(([name,syrup,base,scoop,ml,garnish,note]) => ({name,note,mix:{
  syrup,base,scoop,ml,toppings:Object.keys(topping).filter(id=>garnish.split(' ').includes(id))
}}))

export const initial = menu[0].mix
export const servings = n => Number.isInteger(n) && n>=1 && n<=12
export function readMix(value) {
  if (!value || typeof value!=='object') return null
  const {syrup:s,base:b,scoop:i,ml,toppings:t}=value
  if (![10,20,30].includes(ml) || !Array.isArray(t) || t.length>3 ||
      ![[s,syrup],[b,base],[i,scoop],...t.map(x=>[x,topping])].every(([id,options])=>
        typeof id==='string' && Object.hasOwn(options,id)) || new Set(t).size!==t.length) return null
  const result={syrup:s,base:b,scoop:i,ml,toppings:Object.keys(topping).filter(x=>t.includes(x))}
  if(value.plant===true)result.plant=true
  return result
}
export function cleanName(name) {
  return typeof name==='string' ? Array.from(name.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g,' ').trim()).slice(0,40).join('').trim() : ''
}
export function label(m) {
  return syrup[m.syrup].title+' '+(m.plant&&m.base==='milk'?'oat drink':base[m.base].title.toLowerCase())
}
export function flavor(m) {
  return [label(m),scoop[m.scoop].title,...m.toppings.map(id=>topping[id].title),...(m.plant?['Plant swaps']:[])].join(' · ')
}
export function count(n) { return n+(n===1?' glass':' glasses') }
function ingredientNames(m){
  return {
    base:m.plant&&m.base==='milk'?'cold oat drink':base[m.base].ingredient,
    scoop:m.scoop+(m.plant?' plant-based frozen dessert':' ice cream'),
    cream:m.plant?'coconut whip':'whipped cream'
  }
}
export function ingredients(m,n=1) {
  const parts=ingredientNames(m)
  const lines=[
    ['syrup',m.ml+' ml',syrup[m.syrup].ingredient],
    ['ice','100 g','ice cubes'],
    ['base',(200-m.ml)+' ml',parts.base],
    ['scoop','65 g',parts.scoop]
  ]
  if (m.toppings.includes('cream')) lines.push(['cream','15 g',parts.cream])
  if (m.toppings.includes('cherry')) lines.push(['cherry','1',n===1?'cocktail cherry':'cocktail cherries'])
  if (m.toppings.includes('wafer')) lines.push(['wafer','1',n===1?'wafer cookie':'wafer cookies'])
  return lines.map(([id,qty,title])=>({id,qty:qty.replace(/^\d+/,v=>Number(v)*n),title}))
}
export function steps(m) {
  const products=ingredientNames(m)
  const parts=['Pour '+m.ml+' ml of '+syrup[m.syrup].ingredient+' into a chilled 400 ml glass. Add 100 g of ice.']
  let line='Slowly pour '+(200-m.ml)+' ml of '+products.base+' over the ice.'
  if (m.base==='soda') line+=' Stir once from below and let the bubbles settle.'
  else line+=' Use the back of a spoon to keep the syrup at the bottom.'
  parts.push(line)
  line='Rest one 65 g scoop of '+products.scoop+' on the ice.'
  if(m.toppings.includes('cream')) line+=' Pipe 15 g of '+products.cream+' alongside.'
  if(m.toppings.includes('cherry')) line+=' Add a drained cherry.'
  if(m.toppings.includes('wafer')) line+=' Tuck in a wafer just before serving.'
  if(m.plant)line+=' Check the labels on all garnishes and syrups for your preferences.'
  parts.push(line)
  return parts
}
export function ticket(name,m,n=1,stock=null,shoppingRows=null) {
  const lines=(shoppingRows||ingredients(m,n)).filter(row=>!stock?.has(row.id)).map(row=>(stock?'[ ] ':'- ')+row.qty+' '+row.title)
  return [(stock?'Shopping list · ':'')+cleanName(name)+' · '+count(n),...lines,
    ...(stock?[]:['','For each glass',...steps(m).map((s,i)=>(i+1)+'. '+s)])].join('\n')
}

// A human-readable first line lets a card recover the exact saved selection.
export function record(name,m,n=1) {
  return {
    label:cleanName(name),
    detail:count(n)+' · '+flavor(m),
    content:[m.ml+' ml '+syrup[m.syrup].ingredient+' per glass',m.base,m.scoop,...m.toppings.map(id=>'garnish: '+id),...(m.plant?['plant']:[])].join(' / ')+'\n'+ticket(name,m,n)
  }
}
export function unpack(item) {
  if(typeof item?.content!=='string'||!cleanName(item.label)) return null
  const fields=item.content.split('\n',1)[0].split(' / ')
  const pour=/^(10|20|30) ml (melon|orange|nonalcoholic blue citrus) syrup per glass$/.exec(fields[0])
  // Keep reading older saved cards which used four positional fields.
  const [syrup,base,scoop,quantity,...toppings]=pour
    ? [pour[2].startsWith('nonalcoholic')?'blue':pour[2],fields[1],fields[2],pour[1]+' ml',...fields.slice(3).map(id=>id.replace(/^garnish: /,''))]
    : fields
  if(!/^(10|20|30) ml$/.test(quantity)) return null
  const plant=toppings.at(-1)==='plant'
  if(plant)toppings.pop()
  const mix=readMix({syrup,base,scoop,ml:parseInt(quantity,10),toppings,plant})
  return mix?{name:cleanName(item.label),mix}:null
}
export function savedCount(item){
  const n=Number(item?.detail?.match?.(/^(\d+)\s*(?:glass(?:es)?|杯|잔) /)?.[1])
  return servings(n)?n:1
}
export function handoff(data) {
  const items=data?.snapshot?.items
  if(!Array.isArray(items)) return []
  if(data.text===undefined) return items.flatMap(item=>{const x=unpack(item);return x?[{...x,n:savedCount(item)}]:[]})
  try {
    const {v,index,n}=JSON.parse(data.text)
    const result=v===1 && Number.isInteger(index) && servings(n) && unpack(items[index])
    return result?[{...result,n}]:[]
  } catch { return [] }
}
