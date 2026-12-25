import {plotFloor} from './map-art.js';
import {readFormationRecord,readElitePositions} from './tactics.js';
import {chapter,floorName} from './world.js';
import {shipParts,drawFerry} from './salvage.js';
import {translate} from './translate.js';
import {initLanguage,language} from './language-ui.js';
import {formatRecord,recordLanguage} from './record-format.js';

const get=id=>document.getElementById(id);
const tr=text=>translate(text,language());
let snapshot;
let drawnRecord;

function showCard(){
 const items=snapshot?.items||[];
 const sources=items.length?items.map(item=>item.content||''):[snapshot?.text||''];
 const source=sources[0];
 // Decode only the attached snapshot. A later state of the game cannot change
 // its guards, floor map or which parts were installed on the ferry.
 const canonical=formatRecord(source,'zh').split('\n');
 const lines=formatRecord(source,language()).split('\n');
 const mapStart=canonical.indexOf('#############');
 const rows=mapStart>=0?canonical.slice(mapStart,mapStart+11):[];
 const board=rows.join('');
 const floor=Number(/^第 (\d+) 层 · /.exec(canonical[0])?.[1]);
 const canDraw=floor>=1&&floor<=50&&rows.length===11&&rows.every(r=>/^[#.N@SKC><*1234QybrYBRadhHgsvtiu]{13}$/.test(r))&&board.includes('@');
 const headers=canonical.slice(2,mapStart);
 const selected=headers.find(line=>line.startsWith('关注守卫　'))?.match(/^关注守卫　(.+) · 第 (\d+) 行 (\d+) 列$/);
 let target=null;
 if(canDraw&&selected){
  const row=Number(selected[2]),column=Number(selected[3]),pos=(row-1)*13+column-1;
  if(row>=1&&row<=11&&column>=1&&column<=13&&'1234Q'.includes(board[pos]))target=pos;
 }
 const label=tr('潮痕之塔 · 楼层手记');
 document.title=label;
 get('card-label').textContent=label;
 let title=items[0]?.label;
 if(canDraw){
  const floorTitle=floor+'F · '+floorName(floor);
  if(!title||title===floorTitle||title===translate(floorTitle,'en'))title=floor+'F · '+tr(floorName(floor));
 }
 get('title').textContent=title||tr('楼层残局');
 get('summary').textContent=canDraw?lines[1]:tr(source?'已收录冒险者留下的文字。':'这张手记没有附上楼层。');
 const kit=get('kit');kit.replaceChildren();
 document.querySelector('.inline-card').classList.toggle('tactical-note',target!==null);
 if(target!==null){
  get('card-label').textContent=tr('潮痕之塔')+' · '+floor+'F · '+tr(floorName(floor));
  get('title').textContent=tr(selected[1]);
  const forecast=canonical.findIndex(line=>line.startsWith('交锋预测　'));
  if(forecast>=0)get('summary').textContent=lines[forecast].replace(/^(交锋预测　|Forecast: )/,'');
  for(let i=2;i<mapStart;i++)if(/^(出战兵装　|挑战条件　)/.test(canonical[i])){
   if(kit.childNodes.length)kit.append(document.createElement('br'));
   kit.append(lines[i].replace(/^挑战条件　/,'').replace(/^Fight conditions: /,''));
  }
 }else if(canDraw){
  for(let i=2;i<mapStart;i++){
   if(!/^(旅人 |钥匙 铜 |归航船具 )/.test(canonical[i]))continue;
   if(kit.childNodes.length)kit.append(document.createElement('br'));
   kit.append(lines[i]);
  }
 }
 const log=canonical.slice(2,mapStart).find(line=>line.startsWith('归航船具 '))||'';
 const parts=shipParts.filter(part=>log.includes(part.name));
 const lights=headers.includes('渡船已装上双舷灯。');
 const boat=get('card-boat');
 boat.hidden=!canDraw||target!==null||(!parts.length&&!lights&&!canonical.some(line=>line.startsWith('五钟齐鸣 · ')));
 if(!boat.hidden&&source!==drawnRecord)drawFerry(boat,parts,lights);
 const map=get('card-map');
 map.hidden=!canDraw;
 map.setAttribute('aria-label',tr('保存时的楼层地图'));
 if(canDraw&&source!==drawnRecord){
  const residents=[];
  for(let pos=0;pos<board.length;pos++){
   if(board[pos]==='N'||board[pos]==='S')residents.push({pos,shop:board[pos]==='S',color:board[pos]==='S'?'#deb46e':'#adbf99'});
  }
  plotFloor(map,{grid:rows,elites:readElitePositions(canonical,board),formation:readFormationRecord(canonical),target,pos:board.indexOf('@'),gone:new Set(),zone:chapter(floor),residents});
 }
 drawnRecord=source;
 get('snapshot').textContent=sources.map(text=>formatRecord(text,language())).join('\n\n');
 get('record').hidden=!sources.some(Boolean);
 get('expand').textContent=tr('展开完整记录');
 get('open').textContent=tr('在侧栏继续冒险');
}
cove.ready.then(async()=>{
 snapshot=cove.ui.getContext()?.snapshot;
 const first=snapshot?.items?.[0]?.content??snapshot?.text??'';
 await initLanguage(get('language'),showCard,recordLanguage(first)||'en');
 cove.ui.onContextChange(context=>{snapshot=context.snapshot;showCard();});
}).catch(e=>{get('summary').textContent=tr(e.message);});
get('open').onclick=()=>cove.ui.openPanel().catch(e=>{get('error').textContent=tr(e.message);});
