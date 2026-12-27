import {syrup,base,scoop,topping,ingredients,menu,readMix,servings} from './menu.js'
import {specials} from './shop.js'

const keys=Object.keys
export const shelves=[
  ['Syrups',keys(syrup),'ml'],['Cold drinks',keys(base),'ml'],['Ice cream',keys(scoop),'g'],
  ['Finishing touches',['cream','ice'],'g'],['Pieces',['cherry','wafer'],'']
]
export const names={...syrup,...base,...scoop,...topping,ice:{title:'Ice cubes'}}
export const amountKeys=shelves.flatMap(([,group])=>group)
export const restrictions={
  plant:'Use oat drink, plant-based scoops and coconut whip',
  gentle:'Skip coffee, black tea and matcha',
  waferFree:'Leave out wafers'
}
export function pantry(value={}){
  const options={n:servings(value?.n)?value.n:1,stock:{}}
  for(const id of keys(restrictions))options[id]=value?.[id]===true
  for(const id of amountKeys){
    const x=value?.stock?.[id]
    if(Number.isInteger(x)&&x>0&&x<=99999)options.stock[id]=x
  }
  return options
}
export function pantryKey(m,id){
  return ['syrup','base','scoop'].includes(id)?m[id]:id
}
export function onHand(m,id,p){
  const key=pantryKey(m,id)
  // The quantities for substitute ingredients apply only in the matching pantry mode.
  if(['scoop','cream'].includes(id)||key==='milk'){
    if(Boolean(m.plant)!==p.plant)return 0
  }
  return p.stock[key]||0
}
export function due(m,n,p) {
  return ingredients(m,n).map(row=>{
    const amount=parseInt(row.qty,10)
    const have=onHand(m,row.id,p)
    const need=Math.max(0,amount-have)
    const qty=row.qty.replace(/^\d+/,String(need))
    return {...row,full:row.qty,fullTitle:row.title,qty,have,need,amount,title:need===1?row.title.replace('cherries','cherry').replace('cookies','cookie'):row.title}
  })
}
export function adapt(m,p){
  const next={...m,plant:p.plant}
  if(p.gentle){
    if(['tea','coffee'].includes(m.base))next.base=(p.stock.milk||0)>(p.stock.soda||0)?'milk':'soda'
    if(m.scoop==='matcha')next.scoop=(p.stock.strawberry||0)>(p.stock.vanilla||0)?'strawberry':'vanilla'
  }
  if(p.waferFree)next.toppings=m.toppings.filter(k=>k!=='wafer')
  return readMix(next)
}
export function plan(p){
  const seen=new Set()
  const menuOptions=[...menu,...specials].map(item=>{
    const mix=adapt(item.mix,p)
    return {mix,name:item.name,changed:JSON.stringify(mix)!==JSON.stringify(item.mix)}
  })
  // Include a make-now option even when none of the named recipes uses this pantry.
  const best=options=>keys(options).sort((a,b)=>(p.stock[b]||0)-(p.stock[a]||0))[0]
  const custom=adapt({syrup:best(syrup),base:best(base),scoop:best(scoop),ml:20,
    toppings:keys(topping).filter(id=>(p.stock[id]||0)>=p.n*(id==='cream'?15:1))},p)
  for(const ml of [20,10,30])menuOptions.push({name:'Pantry special',mix:{...custom,ml}})
  return menuOptions.filter(({mix})=>{
    const id=JSON.stringify(mix)
    if(seen.has(id))return false
    seen.add(id)
    return true
  }).map(item=>{
    const missing=due(item.mix,p.n,p).filter(row=>row.need)
    return {...item,missing,loss:missing.reduce((total,row)=>total+row.need/row.amount,0)}
  }).sort((a,b)=>a.missing.length-b.missing.length||a.loss-b.loss)
}
export function pantryList(p) {
  const list=[]
  for(const [,group,unit] of shelves){
    for(const id of group)if(p.stock[id])list.push(id+' '+p.stock[id]+unit)
  }
  return list.join(', ')||'No quantities entered'
}
