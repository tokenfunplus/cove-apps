export const blades = ['潮纹短刃', '窑火短刃', '镜叶细剑', '星齿弯刀', '白潮长刃'];
export const shields = ['铜扣护腕', '锚铁盾', '藻镜圆盾', '星仪臂盾', '白潮重盾'];

// Saved gear carries its original name and stat bonus. Rehearsals may supply just the name.
function bladeTier(weapon) {
  const named = blades.indexOf(weapon?.name);
  if (named >= 0) return named + 1;
  const tier = weapon?.value / 4;
  return Number.isInteger(tier) && tier >= 1 && tier <= blades.length ? tier : 0;
}

export function weaponPierce(weapon) {
  const tier = bladeTier(weapon);
  return tier <= 3 ? tier * 4 : 0;
}

export function weaponAffix(weapon) {
  const tier = bladeTier(weapon);
  if (!tier) return null;
  return tier <= 3 ? 'pierce' : 'critical';
}

export function weaponAffixText(weapon) {
  switch (weaponAffix(weapon)) {
    case 'pierce': return '首击破甲 · 第一击无视最多 ' + weaponPierce(weapon) + ' 点防御。';
    case 'critical': return '第三击暴击 · 每场第三击伤害增加一半（向下取整，至少增加 1 点）。';
    default: return '';
  }
}
