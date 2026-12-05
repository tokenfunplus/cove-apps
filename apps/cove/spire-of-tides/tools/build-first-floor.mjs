import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {levels} from '../versions/1.0.7/package/levels.js';
import {foe} from '../versions/1.0.7/package/world.js';
const source=new URL('./first-floor/',import.meta.url);
const game=new URL('../versions/1.0.7/package/',import.meta.url);
const output=new URL('../../../../.artifacts/spire-of-tides/',import.meta.url);
const read=(base,name)=>readFile(new URL(name,base),'utf8');
const [template,css,art,controls,equipment,combat,duelArt]=await Promise.all([
  read(source,'preview.html.in'),read(source,'duel.css'),read(game,'map-art.js'),read(source,'controls.js'),
  read(game,'equipment.js'),read(game,'combat.js'),read(game,'duel-art.js')
]);
const parts={
  DUEL_CSS:css, ART:art.replace(/^(import|export) .*$/gm,''), UI:controls,
  DATA:'const grid='+JSON.stringify(levels[0])+',guard='+JSON.stringify(foe('3',1))+';',
  COMBAT:[equipment,combat].join('\n').replace(/^import .*$/gm,'').replace(/^export /gm,''),
  DUEL_ART:duelArt.replace(/^export function /gm,'function ')
};
const html=template.replace(/\/\*__(\w+)__\*\//g,(_,part)=>{
  if(!(part in parts)) throw Error('Unknown preview section '+part);
  return parts[part];
});
await mkdir(output,{recursive:true});
for(const name of ['floor-01.html','floor-layout.html']) await writeFile(new URL(name,output),html);
