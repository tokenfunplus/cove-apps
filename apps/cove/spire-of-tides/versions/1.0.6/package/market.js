import {amberHealing,chapter,foe} from './world.js';
import {resolveMelee,survivalHint} from './combat.js';
import {opponentAt} from './tactics.js';
import {campaignFloor} from './campaign.js';
import {personById,locals} from './people.js';
import {blades,shields} from './equipment.js';

export {blades,shields};
const products={
  oil:{name:'护灯油',kind:'随身道具',carry:true,amount:1,price:6,limit:2},
  tonic: {name:'潮露瓶',kind:'药剂',stat:'hp',amount:24,price:5,limit:4},
  amber: {name:'浓潮露',kind:'药剂',stat:'hp',price:11,limit:3},
  grit: {name:'海砂磨石',kind:'养护',stat:'atk',amount:1,price:7,limit:3},
  bronze: {name:'铜钥匙',kind:'钥匙',key:'y',price:7,limit:2},
  indigo: {name:'靛钥匙',kind:'钥匙',key:'b',price:12,limit:1},
  blade: {kind:'武器',stat:'atk',slot:'weapon',price:18,limit:1},
  shield: {kind:'护具',stat:'def',slot:'shield',price:8,limit:1}
};
const regionalStalls=['歪灯货摊','窑口行栈','藻湾小铺','星台货亭','归港行栈'];
export function stallName(person,floor) {
  if(person.shop==='forge')return person.id==='misha'?'旧锚炉':'星仪工坊';
  if(person.shop==='apothecary')return person.name+'的药柜';
  return regionalStalls[chapter(floor)];
}
export function equipmentPrice(slot,tier){
  return slot==='weapon'?18+tier*24:8+tier*16;
}
export function ownedWeapons(state){
  if(state.gear.weapons)return state.gear.weapons;
  // Older voyages kept the equipped weapon and a receipt for every purchase.
  const weapons=new Map([['缆刀',{name:'缆刀',value:0}]]);
  for(const [code,count] of Object.entries(state.sales)){
    const [,tier,id]=code.split('/');
    const name=blades[tier];
    if(count>0&&id==='blade'&&name)weapons.set(name,{name,value:(Number(tier)+1)*4});
  }
  weapons.set(state.gear.weapon.name,state.gear.weapon);
  return [...weapons.values()];
}
export function equipWeapon(state,name){
  const weapons=ownedWeapons(state);
  const item=weapons.find(weapon=>weapon.name===name);
  if(!item)throw Error('尚未取得这把武器。');
  state.atk+=item.value-state.gear.weapon.value;
  state.gear.weapons=weapons;
  state.gear.weapon=item;
  state.lastDoor=null;
  state.message='已换上'+name+'。';
}

// Forecast carried blades against the very same guard, including its formation
// and any lit ward. Neither inspecting a weapon nor losing its forecast spends anything.
export function spareWeaponForecasts(state,enemy){
  const equipped=state.gear.weapon;
  const forecasts=ownedWeapons(state).filter(weapon=>weapon.name!==equipped.name).map(weapon=>{
    const hero={...state,atk:state.atk-equipped.value+weapon.value,gear:{...state.gear,weapon}};
    return {weapon,result:resolveMelee(hero,enemy)};
  });
  const rank={won:2,lost:1,blocked:0};
  return forecasts.sort((a,b)=>rank[b.result.outcome]-rank[a.result.outcome]||
    b.result.heroHp-a.result.heroHp||a.result.enemyHp-b.result.enemyHp||b.weapon.value-a.weapon.value);
}
export function wares(state,merchant) {
  const person=personById(merchant);
  if(!person?.shop || !locals(state.floor).includes(person))return [];
  const tier=chapter(state.floor);
  const carriesBlade=state.floor%10===8||state.floor===29;
  let list;
  if(person.shop==='supply')list=['shield','tonic','grit',...(state.floor>=4?['bronze']:[]),...(carriesBlade?['blade']:[]),...(tier>0&&(carriesBlade||state.floor%10===0)?['amber']:[])];
  if(person.shop==='forge')list=['blade','shield','grit'];
  if(person.shop==='apothecary')list=['tonic','oil','amber','indigo'];
  return list.map(id=>{
    const item=products[id], code=[merchant,tier,id].join('/'),sold=state.sales[code]||0;
    let name=item.name,amount=item.amount,price=item.price+tier*2;
    if(item.slot){
      name=(item.slot==='weapon'?blades:shields)[tier];
      amount=(tier+1)*(item.slot==='weapon'?4:2);
      price=equipmentPrice(item.slot,tier);
    } else if(id==='amber')amount=amberHealing(tier);
    else if(item.stat==='hp')amount+=tier*10;
    const summitStock=merchant==='aman'&&id==='amber'&&state.floor>=30&&state.floor%10===0;
    const limit=item.limit+(summitStock?4:0);
    const reserve=summitStock&&sold>=item.limit;
    if(reserve)price+=6;
    const gain=item.slot?amount-state.gear[item.slot].value:amount;
    let reason='';
    if(item.slot==='weapon'&&ownedWeapons(state).some(weapon=>weapon.name===name))reason='已拥有这把武器，可在角色菜单中换装。';
    else if(item.slot==='shield'&&gain<=0)reason='已装备同级或更强兵装';
    else if(sold>=limit)reason='本区已售罄';
    else if(state.gold<price)reason='还差 '+(price-state.gold)+' 枚旧金币';
    return {id,code,name,kind:item.kind,slot:item.slot,stat:item.stat,key:item.key,carry:item.carry,amount,gain,price,reserve,remaining:Math.max(0,(reserve?limit:item.limit)-sold),reason};
  });
}
export const statNames={hp:'生命',atk:'攻击',def:'防御'};
export function offerEffect(state,p) {
  if(p.carry)return '护灯油 '+(state.oil||0)+' → '+((state.oil||0)+1)+' 瓶，可在角色菜单中点灯。';
  if(p.key)return (p.key==='b'?'靛钥匙':'铜钥匙')+' '+state.keys[p.key]+' → '+(state.keys[p.key]+1);
  return statNames[p.stat]+' '+state[p.stat]+' → '+(state[p.stat]+p.gain);
}
export function forecast(state,offer) {
  const pendingKeeper=state.floor%10===0&&!state.bosses.includes(state.floor);
  const token=pendingKeeper?'Q':'3';
  const pos=[...campaignFloor(state).join('')].findIndex((t,i)=>t===token&&!state.cleared[state.floor]?.includes(i));
  const enemy=pos<0?foe(token,state.floor):opponentAt(state,pos);
  const loss=s=>{const result=resolveMelee(s,enemy);return result.outcome==='won'?(s.hp-result.heroHp)+' 点':'无法取胜';};
  const improved={...state};
  if(offer.stat)improved[offer.stat]+=offer.gain;
  if(offer.slot)improved.gear={...state.gear,[offer.slot]:{name:offer.name,value:offer.amount}};
  const quote={name:enemy.name+(enemy.supported?'（孢光支援中）':''),before:loss(state),after:loss(improved)};
  if(pendingKeeper)quote.requirement=survivalHint(improved,enemy);
  return quote;
}
export function buy(state,merchant,id) {
  const offer=wares(state,merchant).find(x=>x.id===id);
  if(!offer)throw Error('这里没有这件商品。');
  if(offer.reason)throw Error(offer.reason);
  if(offer.slot==='weapon')state.gear.weapons=[...ownedWeapons(state),{name:offer.name,value:offer.amount}];
  state.gold-=offer.price;
  state.sales[offer.code]=(state.sales[offer.code]||0)+1;
  if(offer.carry)state.oil=(state.oil||0)+1;
  else if(offer.key)state.keys[offer.key]++;
  else state[offer.stat]+=offer.gain;
  if(offer.slot)state.gear[offer.slot]={name:offer.name,value:offer.amount};
  if(offer.stat==='hp')return '已饮用'+offer.name+'，生命 +'+offer.gain+'（现为 '+state.hp+'），余 '+state.gold+' 枚旧金币。';
  return '已'+(offer.slot?'装备':'购入')+offer.name+'，余 '+state.gold+' 枚旧金币。';
}
