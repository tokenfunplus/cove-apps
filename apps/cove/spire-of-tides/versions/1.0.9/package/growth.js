// Experience is campaign-wide. For a given total the same level is always reached,
// regardless of battle order, backtracking or when an older save was upgraded.
export function experienceReward(tile,floor){
  const base={1:5,2:6,3:7,4:8,Q:24}[tile];
  if(!base)return 0;
  return base+Math.floor((floor-1)/10)*(tile==='Q'?6:2);
}
const firstLevelCost=12,levelCostStep=5;
export function experienceForLevel(level){
  const gains=level-1;
  return gains*firstLevelCost+levelCostStep*gains*(gains-1)/2;
}
export function levelProgress(xp){
  let level=1,needed=firstLevelCost,into=xp;
  while(into>=needed){
    into-=needed;
    level++;
    needed+=levelCostStep;
  }
  return {level,into,needed};
}
export function awardExperience(state,gain){
  const before=levelProgress(state.xp).level;
  state.xp+=gain;
  const {level}=levelProgress(state.xp);
  const gained=level-before;
  state.atk+=gained;
  state.def+=gained;
  return gained?'升至 '+level+' 级，攻击 +'+gained+'、防御 +'+gained+'。':'';
}
