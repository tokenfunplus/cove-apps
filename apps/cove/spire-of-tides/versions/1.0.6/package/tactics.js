import {campaignFloor,hasSalvageRoutes,landmarkDone} from './campaign.js';
import {foe} from './world.js';

// One marked patrol per room. Coordinates use the same fixed grid as the save.
const formations={
  21:{kind:'spore',source:27,cells:[93]},
  23:{kind:'spore',source:53,cells:[96]},
  26:{kind:'spore',source:20,cells:[107]},
  32:{kind:'rail',source:83,cells:[84]},
  35:{kind:'rail',source:126,cells:[125]},
  36:{kind:'rail',source:93,cells:[92]}
};

export function activeFormation(state,floor=state.floor){
  const link=formations[floor];
  if(!link||floor<=(state.originalPatrolsThrough||0)||floor<=(state.legacyThrough||0))return null;
  const gone=state.cleared[floor]||[];
  if(gone.includes(link.source))return null;
  if(link.kind==='spore'&&gone.includes(link.cells[0]))return null;
  if(link.kind==='rail'&&landmarkDone(state,36))return null;
  return link;
}

export function opponentAt(state,pos){
  const token=campaignFloor(state).join('')[pos];
  if(state.cleared[state.floor]?.includes(pos))return null;
  const enemy=foe(token,state.floor,pos,hasSalvageRoutes(state,state.floor));
  const link=activeFormation(state);
  if(enemy&&link?.kind==='spore'&&link.cells.includes(pos))enemy.supported=true;
  return enemy;
}

export function elitePositions(state,floor=state.floor){
  const positions=new Set(),board=campaignFloor(state,floor).join('');
  const salvage=hasSalvageRoutes(state,floor),gone=state.cleared[floor]||[];
  for(let pos=0;pos<board.length;pos++){
    const token=board[pos];
    if('1234'.includes(token)&&!gone.includes(pos)&&foe(token,floor,pos,salvage).elite)positions.add(pos);
  }
  return positions;
}

// Only mark positions that were explicitly identified as elite when the card was attached.
// Check both the coordinate and species against the attached board.
export function readElitePositions(lines,board){
  const positions=new Set();
  for(const line of lines){
    const hit=/^([1-4]) 精英 · .+ · 第 (\d+) 行 (\d+) 列$/.exec(line);
    if(!hit)continue;
    const y=Number(hit[2]),x=Number(hit[3]),pos=(y-1)*13+x-1;
    if(x>=1&&x<=13&&y>=1&&y<=11&&board[pos]===hit[1])positions.add(pos);
  }
  return positions;
}

const labels={spore:'孢光连线',rail:'封锁星轨'};
const coordinate=pos=>'('+String(pos%13+1)+','+(Math.floor(pos/13)+1)+')';
export function formationRecord(link){
  return labels[link.kind]+'（列,行） '+[link.source,...link.cells].map(coordinate).join(' → ');
}
// Cards keep the positions recorded at attachment time, even after the player moves.
export function readFormationRecord(lines){
  const line=lines.find(s=>/^(孢光连线|封锁星轨)（列,行） /.test(s));
  if(!line)return null;
  const points=[...line.matchAll(/\((\d+),(\d+)\)/g)].map(m=>[Number(m[1]),Number(m[2])]);
  if(points.length<2||points.length>5||points.some(([x,y])=>x<1||x>13||y<1||y>11))return null;
  const [source,...cells]=points.map(([x,y])=>(y-1)*13+x-1);
  return {kind:line.startsWith(labels.spore)?'spore':'rail',source,cells};
}

export function formationHint(link){
  return link.kind==='spore'?'绿线从巡者连向受援守卫。先打巡者可断开支援，或点亮护灯抵消受援守卫的第一下伤害。':
    '紫色星轨封路。击败偏星哨可打开本层星轨，校准 36F 的偏光镜可打开整座星台的星轨。';
}
