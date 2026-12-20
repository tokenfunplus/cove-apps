import {tileAt,residentsHere} from './adventure.js';
import {stationNames} from './campaign.js';
import {personById} from './people.js';
import {activeFormation,opponentAt} from './tactics.js';
import {WIDTH,enemyTiles,treasure} from './world.js';
import {translate} from './translate.js';

const directions=[['北',-WIDTH],['东',1],['南',WIDTH],['西',-1]];

export function mapReading(state,locale){
  const say=source=>translate(source,locale);
  const row=Math.floor(state.pos/WIDTH)+1,col=state.pos%WIDTH+1;
  const neighbors=residentsHere(state),link=activeFormation(state);
  function tileName(pos){
    const tile=tileAt(state,pos);
    if(!tile||tile==='#')return '墙';
    if(link?.kind==='rail'&&link.cells.includes(pos))return '封锁星轨';
    const resident=neighbors.find(person=>person.pos===pos);
    if(resident)return personById(resident.id).name;
    if(enemyTiles.includes(tile))return opponentAt(state,pos).name;
    if(tile==='u')return stationNames[state.floor];
    return treasure[tile]||'通道';
  }
  const position=locale==='zh'?'第 '+state.floor+' 层，第 '+row+' 行 '+col+' 列。':'Floor '+state.floor+', row '+row+', column '+col+'. ';
  const nearby=directions.map(([name,offset])=>say(name)+' '+say(tileName(state.pos+offset)));
  return position+nearby.join(locale==='zh'?'，':', ')+(locale==='zh'?'。':'.');
}
