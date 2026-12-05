// Traverse the campaign using the same movement, spending and combat rules as the UI.
import {pathToFileURL} from 'node:url';
import {newRun,tiles,tileAt,safePath,visit,purchase,actOnTile,revisit,residentsHere,canBindSeal,bindSeal} from '../versions/1.0.2/package/adventure.js';
import {doors,chapter,foe} from '../versions/1.0.2/package/world.js';
import {activeFormation,opponentAt} from '../versions/1.0.2/package/tactics.js';
import {resolveMelee} from '../versions/1.0.2/package/combat.js';
import {shipParts,canRestore} from '../versions/1.0.2/package/salvage.js';
import {wares} from '../versions/1.0.2/package/market.js';
import {levelProgress} from '../versions/1.0.2/package/growth.js';
import {landmarkDone} from '../versions/1.0.2/package/campaign.js';

export function playCampaign({mode='collect',trade=false,stopAt=51,onStep,healBelow=160,archiveRoute='either',waitForMirror=false}={}){
  const s=newRun(),fights=[],sales=[],restorations=[],bosses=[],stages=[];
  function step(action,...args){
    action(s,...args);
    onStep?.(action.name,args,s);
  }
  onStep?.('newRun',[],s);
  function shop(want){
    for(const {id,pos} of residentsHere(s)){
      const offer=wares(s,id).find(x=>want.includes(x.id)&&!x.reason);
      if(!offer||!safePath(s,pos))continue;
      step(visit,id);step(purchase,id,offer.id);sales.push([s.floor,offer.id,offer.price]);return true;
    }
    return false;
  }
  function getKey(){
    const floor=s.floor;
    for(let n=s.highest;n>=4;n--){
      const market={...s};
      revisit(market,n);
      const stocked=residentsHere(market).some(({id,pos})=>safePath(market,pos)&&
        wares(market,id).some(item=>item.id==='bronze'&&!item.reason));
      if(!stocked)continue;
      step(revisit,n);
      shop(['bronze']);
      step(revisit,floor);
      return true;
    }
    return false;
  }
  function salvageKey(part){
    if(!trade||mode!=='collect')return null;
    // Collectors normally use their copper on doors. Keep a spare copper when
    // using the alternative recipe so the next corridor remains accessible.
    return ['b','y'].find(key=>canRestore(s,part,key)&&(key!=='y'||s.keys.y>part.keys.y));
  }
  function doTile(p){
    const t=tileAt(s,p),hp=s.hp,f=s.floor,level=levelProgress(s.xp).level;
    if(t==='C'){
      const part=shipParts.find(item=>item.floor===f),key=salvageKey(part);
      step(actOnTile,p,key);
      restorations.push({floor:f,name:part.name,gold:part.gold,key,keys:part.keys[key]});
    }else step(actOnTile,p,'西弦');
    if(foe(t,f)){
      const hit={floor:f,level,hp,loss:hp-s.hp};fights.push(hit);if(t==='Q')bosses.push(hit);
    }
  }
  function gather(goal=null,backfill=false){
    for(let turn=0;turn<180;turn++){
      for(const {id,pos} of residentsHere(s)){
        if(canBindSeal(s,id)&&safePath(s,pos)){step(visit,id);step(bindSeal,id);}
      }
      if(trade){
        shop(['blade','shield']);
        if(s.hp<healBelow)shop(['amber','tonic']);
      }
      const board=tiles(s).join(''),exit=board.search(/[>*]/);
      const metGoal=(!goal||goal());
      if(!backfill&&mode!=='collect'&&metGoal&&safePath(s,exit)&&(s.floor%10!==0||s.bosses.includes(s.floor)))return;
      const open=[];
      const link=waitForMirror?activeFormation(s):null;
      for(let p=0;p<board.length;p++){
        const t=tileAt(s,p);
        if('#.<>*S'.includes(t)||!safePath(s,p))continue;
        if(t==='C'&&!salvageKey(shipParts.find(item=>item.floor===s.floor)))continue;
        if(link?.kind==='rail'&&link.source===p)continue;
        if(archiveRoute==='vault'&&s.floor===23&&t==='u')continue;
        if(archiveRoute==='rubbing'&&s.floor===26&&t==='i')continue;
        if(doors[t]&&!s.keys[doors[t]])continue;
        if(t==='v'&&!s.etched.includes(chapter(s.floor)))continue;
        if(t==='Q'&&!s.seals.includes(chapter(s.floor)))continue;
        if(t==='u'&&s.floor===36&&!landmarkDone(s,32))continue;
        const enemy=opponentAt(s,p);let cost=doors[t]?8:0;
        if(enemy){
          const fight=resolveMelee(s,enemy);if(fight.outcome!=='won')continue;
          cost=2+(s.hp-fight.heroHp)*0.1;
        }
        if(mode==='direct'&&!backfill){
          // Prefer obstacles on a shortest geometric path to the stairs. A blocked
          // fight still leaves reachable side branches available for recovery.
          if(toExit.has(s.floor)&&toExit.get(s.floor).has(p))cost-=15;
        }
        open.push({p,cost});
      }
      if(!open.length){
        if(!s.keys.y&&s.floor>=4&&Array.from(board).some((t,p)=>t==='Y'&&tileAt(s,p)==='Y'&&safePath(s,p))&&getKey())continue;
        return;
      }
      open.sort((a,b)=>a.cost-b.cost||a.p-b.p);doTile(open[0].p);
    }
    throw Error('Traversal exceeded the action limit on floor '+s.floor);
  }
  const toExit=new Map();
  for(let f=1;f<=50;f++){
    if(f===stopAt)break;
    const board=tiles(s).join(''),end=board.search(/[>*]/);
    const prev=new Map([[s.pos,-1]]);
    for(const p of prev.keys())for(const d of [-13,13,-1,1]){
      const n=p+d;if(board[n]&&board[n]!=='#'&&!prev.has(n))prev.set(n,p);
    }
    const route=new Set();for(let p=end;p!==-1;p=prev.get(p))route.add(p);
    toExit.set(f,route);
    const z=chapter(f);
    const goal=()=>{
      if(f===5)return s.etched.includes(0);
      if(f===7||f===27)return s.keys.r>0;
      if(f===23&&archiveRoute==='vault')return true;
      if([13,15,23,32,36,42,46,49].includes(f))return landmarkDone(s,f);
      if([16,26].includes(f))return s.seals.includes(z);
      return true;
    };
    gather(goal);
    if(f===5){
      step(revisit,3);gather(()=>s.seals.includes(0));step(revisit,f);
    }
    const blocked=()=>!safePath(s,end)||(f%10===0&&!s.bosses.includes(f))||!goal();
    if(trade&&blocked()){
      // Return to cleared markets for upgrades and medicine before retrying a hard floor.
      for(let n=f;n>=1&&blocked();n--){
        step(revisit,n);
        for(let count=0;count<16&&shop(['blade','shield','grit','amber','tonic']);count++){}
        gather(null,true);
        step(revisit,f);gather(goal);
      }
    }
    if(blocked()){
      stages.push({stuck:f,hp:s.hp,atk:s.atk,def:s.def,keys:s.keys});
      break;
    }
    doTile(end);
    if(f%10===0)stages.push({floor:f,level:levelProgress(s.xp).level,hp:s.hp,gold:s.gold,atk:s.atk,def:s.def});
  }
  return {s,fights,bosses,sales,restorations,stages};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const [mode,trade] of [['collect',false],['collect',true],['explore',true],['direct',true]]){
    const {s,fights,bosses,sales,stages}=playCampaign({mode,trade});
    console.log(mode,trade?'with supplies':'keys only',JSON.stringify({finished:s.finished,stages,bosses,sales:sales.length,midLoss:fights.filter(h=>h.floor>20&&h.floor<=40&&h.loss>0).length,midFights:fights.filter(h=>h.floor>20&&h.floor<=40).length}));
  }
}
