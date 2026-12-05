// Rebuild the 50 fixed floor plans. Each score selects an original plan, its
// entrance, branching style and number of optional connections.
import { writeFileSync } from 'node:fs';
import {bellFloors} from './anchor-floors.mjs';
const scores = [
 [31,0,0],[62,1,1],[98,2,0],[731,3,2],[487,1,0],[99,3,1],[493,2,1],[242,0,2],[752,3,0],[143,1,1],
 [905,2,0],[611,3,2],[378,1,0],[267,0,1],[836,3,0],[23,0,2],[227,1,1],[433,2,2],[116,0,0],[749,3,1],
 [1437,3,2],[1298,2,0],[883,0,0],[637,1,2],[288,2,1],[151,1,0],[551,0,1],[449,3,2],[803,2,0],[71,1,1],
 [666,1,0],[220,0,2],[319,3,0],[475,2,2],[977,0,0],[194,3,1],[679,1,2],[133,2,2],[57,3,0],[701,0,0],
 [99,3,2],[357,1,0],[462,2,1],[998,0,2],[654,1,1],[137,2,0],[413,0,1],[369,3,2],[128,1,0],[559,2,0]
];
const width=13,height=11,steps=[-width,1,width,-1];
const centers=Array.from({length:30},(_,i)=>(1+2*Math.floor(i/6))*width+1+2*(i%6));
function design(floor,seed,corner,loops){
 let state=seed+floor*3097;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const choose=list=>list[Math.floor(rand()*list.length)];
 const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
 const a=Array(width*height).fill('#'),start=[centers[24],centers[0],centers[5],centers[29]][corner];
 a[start]='.';const active=[start];
 while(active.length){
  const pick=rand()<[.15,.47,.72,.32,.58][Math.floor((floor-1)/10)]?active.length-1:Math.floor(rand()*active.length);
  const at=active[pick], next=steps.filter(d=>Math.abs(at%width-(at+2*d)%width)<=2&&centers.includes(at+2*d)&&a[at+2*d]==='#');
  if(!next.length){active.splice(pick,1);continue;}
  const d=choose(next);a[at+d]='.';a[at+2*d]='.';active.push(at+2*d);
 }
 function flood(origin,blocked=-1){
  const last=new Map([[origin,-1]]),q=[origin];
  for(const at of q)for(const d of steps){const pos=at+d;if(a[pos]&&a[pos]!=='#'&&pos!==blocked&&!last.has(pos)){last.set(pos,at);q.push(pos);}}
  return {last,q};
 }
 const {q,last}=flood(start),end=q.at(-1),path=[];
 for(let at=end;at!==-1;at=last.get(at))path.unshift(at);
 if(path.length<15)return null;
 const free=at=>a[at]==='.';
 const degree=at=>steps.filter(d=>free(at+d)).length;
 const ends=shuffle(centers.filter(at=>!path.includes(at)&&degree(at)===1));
 if(ends.length<4)return null;
 const vault=ends.shift(), vaultGate=last.get(vault);
 if(path.includes(vaultGate))return null;
 const cut=(fraction)=>{const i=Math.round((path.length-1)*fraction);return path[Math.max(2,Math.min(path.length-3,i))];};
 const turn=(floor-1)%10+1;
 const locks=[cut(.42),cut(.77)];
 const blocked=new Set([...path,vault,vaultGate]);
 // Open side rooms and galleries without bypassing the two main checkpoints.
 const sides=shuffle(a.map((ch,i)=>ch==='#'&&i%width>0&&i%width<width-1&&i>width&&i<width*(height-1)?i:-1).filter(i=>i>=0));
 let made=0;
 for(const at of sides){
  if(made===loops*3)break;
  const around=steps.map(d=>at+d).filter(pos=>a[pos]==='.');
  if(around.length<2||around.some(pos=>blocked.has(pos)))continue;
  a[at]='.';made++;
 }
 a[start]='<';a[end]=floor===50?'*':'>';
 a[locks[0]]=turn===9?'R':(turn===2||turn===6?'B':'Y');
 a[locks[1]]=turn===10?'Q':String(1+(floor%3));
 const early=flood(start,locks[0]).q.filter(at=>free(at)&&at!==vault&&at!==vaultGate);
 if(!early.length)return null;
 function place(list,token){const at=list.find(pos=>free(pos)&&pos!==vault&&pos!==vaultGate);if(at===undefined)return false;a[at]=token;return true;}
 if(turn!==9)place(shuffle(early.slice()),a[locks[0]]==='B'?'b':'y');
 if(turn===3){a[vaultGate]='v';a[vault]='i';}
 else {a[vaultGate]=turn%2?'B':'Y';a[vault]=turn===6?'s':turn%2?'d':'a';}
 const spine=path.filter(free);
 if(turn===5||turn===7){if(!place(shuffle(ends.slice()),turn===5?'t':'r'))return null;}
 if(turn===4||turn===8||turn===10)place(shuffle(spine.slice()),'S');
 if(turn===1||turn===4||turn===8)place(shuffle(ends.slice()),'s');
 const before=early.filter(free);
 place(shuffle(before.slice()),floor%2?'a':'d');
 place(shuffle(before.slice()),'h');
 const pool=shuffle([...centers.filter(free),...a.map((_,i)=>i).filter(at=>free(at)&&!centers.includes(at))]);
 for(const token of ['a','d','h',turn%2?'b':'y','g',String(1+floor%4),String(1+(floor+1)%4),'4']){
  if(!place(pool,token))return null;
 }
 const rows=Array.from({length:height},(_,i)=>a.slice(i*width,(i+1)*width).join(''));
 return rows;
}
const levels=scores.map(([seed,corner,loops],i)=>{
 // The opening floor is a deliberate three-way trade. One key opens
 // either the western sluice or the blind crystal vault, never both.
 if(i===0)return [
  '#############',
  '#.....#....>#',
  '#.#.#.#.##..#',
  '#...#.......#',
  '###Y#####3###',
  '#.....#.....#',
  '#.###.#####.#',
  '#..y..Y.a##.#',
  '#.#.#.#####.#',
  '#<..#.......#',
  '#############'
 ];
 if(bellFloors[i+1])return bellFloors[i+1];
 for(let j=0;j<1000;j++){const rows=design(i+1,seed+j,corner,loops);if(rows)return rows;}
 throw Error('No layout for floor '+(i+1));
});
writeFileSync(new URL('../versions/1.0.7/package/levels.js',import.meta.url),
 '// Fixed campaign floor plans, in ascent order.\nexport const levels = [\n'+levels.map((r,i)=>'  // '+(i+1)+'\n  [\n'+r.map(s=>'    '+JSON.stringify(s)).join(',\n')+'\n  ]').join(',\n')+'\n];\n');
