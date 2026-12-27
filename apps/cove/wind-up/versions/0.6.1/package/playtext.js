// The English catalogue remains the save format for every release. Identify
// built-in acts by their original text and theme, never by a player's title alone.
import {locale, tr} from './language.js';
import {themes} from './repertoire.js';
import {bills} from './bills.js';
import {riddles} from './riddles.js';
import {repertoireZh} from './zh-repertoire.js';
import {billsZh} from './zh-bills.js';
import {locksZh,riddlesZh} from './zh-puzzles.js';
import {repertoireJa} from './ja-repertoire.js';
import {billsJa} from './ja-bills.js';
import {locksJa,riddlesJa} from './ja-puzzles.js';
import {repertoireKo} from './ko-repertoire.js';
import {billsKo} from './ko-bills.js';
import {locksKo,riddlesKo} from './ko-puzzles.js';

const catalogues={
  'zh-CN':{themes:repertoireZh,bills:billsZh,locks:locksZh,riddles:riddlesZh},
  ja:{themes:repertoireJa,bills:billsJa,locks:locksJa,riddles:riddlesJa},
  ko:{themes:repertoireKo,bills:billsKo,locks:locksKo,riddles:riddlesKo}
};
export const themeName = i => locale==='en'?themes[i].name:catalogues[locale].themes[i][0];
export const themeId = label => themes.findIndex((t,i)=>t.name.toLowerCase()===label?.toLowerCase() ||
  Object.values(catalogues).some(c=>c.themes[i][0]===label));
export const lockText = (puzzle,i) => locale==='en'?puzzle:{...puzzle,...catalogues[locale].locks[i]};

const originals = new Map(), aliases = new Map();
const key=(title,theme)=>theme+'|'+title;
function register(item,lookup) {
  const translations={};
  for (const [tag,c] of Object.entries(catalogues)) {
    const translated=lookup(c);
    translations[tag]=translated;
    const alias=key(translated.title,item.theme);
    if (!aliases.has(alias)) aliases.set(alias,[]);
    aliases.get(alias).push({item,translated});
  }
  originals.set(key(item.title,item.theme),{item,translations});
}
themes.forEach(({tasks},theme)=>tasks.forEach(([title,tip,minutes],i)=>{
  register({title,tip,theme,minutes},c=>{
    const pair=c.themes[theme][1][i];
    return {title:pair[0],tip:pair[1]};
  });
}));
bills.forEach((bill,i)=>bill.acts.forEach((a,j)=>register(a,c=>c.bills[i].acts[j])));
riddles.forEach((r,i)=>register(r,c=>c.riddles[i]));

export function catalogueAct(title,theme) {
  return originals.get(key(title,theme))?.item;
}
export function sourceTitle(title,theme,content) {
  const matches=aliases.get(key(title,theme));
  if (!matches) return title;
  const match=matches.find(({translated})=>content?.split('\n').includes(translated.tip));
  return (match || (matches.length===1?matches[0]:undefined))?.item.title ?? title;
}
export function showText(bill) {
  if (locale==='en') return bill;
  const i=bills.findIndex(b=>b.id===bill.id);
  if (i>=0) {
    const {name,intro}=catalogues[locale].bills[i];
    return {...bill,name,intro};
  }
  return {...bill,name:bill.userNamed?bill.name:tr(bill.name),intro:tr(bill.intro)};
}
export function actText(task) {
  if (locale==='en') return task;
  const match=originals.get(key(task.title,task.theme));
  const translated=match && match.item.tip===task.tip ? match.translations[locale] : {};
  const bill=task.showName && bills.find(b=>b.name===task.showName && b.acts.some(a=>a.title===task.title));
  return {...task,...translated,cue:task.cue?.map(tr),
    showName:task.userNamed ? task.showName : bill ? showText(bill).name : tr(task.showName)};
}
