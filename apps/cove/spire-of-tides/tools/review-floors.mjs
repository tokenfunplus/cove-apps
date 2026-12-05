// Print the first-ascent ledger for each floor. Recovery on an older floor is
// recorded separately so it cannot make the current room look more expensive.
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {playCampaign} from './play-campaign.mjs';
import {campaignFloor,floorGuards} from '../versions/1.0.6/package/campaign.js';
import {levelProgress} from '../versions/1.0.6/package/growth.js';
import {floorName,enemyTiles} from '../versions/1.0.6/package/world.js';

export function stairFights(board){
  const entrance=board.indexOf('<'),exit=board.search(/[>*]/);
  const cost=Array(board.length).fill(Infinity),queue=[entrance];
  cost[entrance]=0;
  for(const pos of queue)for(const d of [-13,1,13,-1]){
    const next=pos+d,tile=board[next];
    if(!tile||tile==='#')continue;
    const candidate=cost[pos]+Number(enemyTiles.includes(tile));
    if(candidate<cost[next]){cost[next]=candidate;queue.push(next);}
  }
  return cost[exit];
}

export function reviewRoute(mode,options={}){
  const floors=[];
  let row,previous;
  function onStep(action,args,state){
    const now={floor:state.floor,hp:state.hp,xp:state.xp,gold:state.gold,atk:state.atk,def:state.def,level:levelProgress(state.xp).level};
    if(row){
      const local=previous.floor===row.floor;
      row.lowestVisitedFloor=Math.min(row.lowestVisitedFloor,now.floor);
      if(action==='actOnTile'&&now.xp>previous.xp&&enemyTiles.includes(campaignFloor(state,previous.floor).join('')[args[0]])){
        if(local){row.fights++;row.loss+=previous.hp-now.hp;row.xp+=now.xp-previous.xp;}
        else row.recovery.add(previous.floor);
      }else if(local&&now.xp>previous.xp){
        row.trainingXp+=now.xp-previous.xp;
      }
      const restored=action==='actOnTile'&&['y','b'].includes(args[1])&&previous.gold>now.gold;
      if(action==='purchase'||restored){
        if(local)row.spent+=previous.gold-now.gold;
        else row.recovery.add(previous.floor);
      }
      if(action==='actOnTile'&&!local&&now.floor===previous.floor)row.recovery.add(previous.floor);
      if(local)row.low=Math.min(row.low,now.hp);
      if(now.floor===row.floor)row.exit=now;
    }
    if(!row||state.highest>row.floor){
      const grid=campaignFloor(state,state.floor);
      row={floor:state.floor,name:floorName(state.floor),total:floorGuards(grid).total,
        mandatory:stairFights(grid.join('')),entry:now,exit:now,low:now.hp,lowestVisitedFloor:now.floor,
        fights:0,loss:0,xp:0,trainingXp:0,spent:0,recovery:new Set()};
      floors.push(row);
    }
    previous=now;
  }
  const {s}=playCampaign({...options,mode,trade:true,onStep});
  return {finished:s.finished,floors};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values}=parseArgs({options:{'heal-below':{type:'string',default:'160'}}});
  const healBelow=Number(values['heal-below']);
  if(!/^\d+$/.test(values['heal-below'])||!Number.isSafeInteger(healBelow))throw Error('购药线须为非负整数。');
  const routes=['explore','direct','collect'].map(mode=>reviewRoute(mode,{healBelow}));
  if(routes.some(r=>!r.finished))process.exitCode=1;
  console.log('层\t名称\t最少/全层守卫\t常规入层等级/生命/攻/防\t常规战数/损血/经验/本层消费\t离层生命(常规/赶路/清图)\t本层最低生命(常规/赶路/清图)\t有效回访(常规/赶路/清图)\t最远折返层数(常规/赶路/清图)\t本层训练经验(常规/赶路/清图)');
  for(const row of routes[0].floors){
    const trio=routes.map(r=>r.floors[row.floor-1]);
    if(trio.some(r=>!r))break;
    console.log([row.floor,row.name,[row.mandatory,row.total].join('/'),
      [row.entry.level,row.entry.hp,row.entry.atk,row.entry.def].join('/'),
      [row.fights,row.loss,row.xp,row.spent].join('/'),
      trio.map(r=>r.exit.hp).join('/'),trio.map(r=>r.low).join('/'),
      trio.map(r=>[...r.recovery].join(',')||'–').join('/'),
      trio.map(r=>r.floor-r.lowestVisitedFloor).join('/'),trio.map(r=>r.trainingXp).join('/')].join('\t'));
  }
}
