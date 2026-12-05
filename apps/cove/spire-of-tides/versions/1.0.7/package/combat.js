import {weaponAffix, weaponPierce} from './equipment.js';

// Crossing a tide line changes the keeper's next counter. A killing blow stops the bell.
export function bellPhase(hp, maximum) {
  return hp * 3 > maximum * 2 ? 0 : hp * 3 > maximum ? 1 : 2;
}

function openingDefense(weapon, opponent) {
  return Math.max(0, opponent.def - weaponPierce(weapon));
}

function openingDamage(attack, defense, glazed) {
  const power = Math.max(0, attack - defense);
  return power && glazed ? Math.max(1, Math.floor(power / 2)) : power;
}

// A piercing opener can win by itself even when every later strike would deal zero.
function minimumAttack(weapon, opponent) {
  const oneShot = opponent.move === 'glaze' && opponent.hp > 1 ? opponent.hp * 2 : opponent.hp;
  return Math.min(opponent.def + 1, openingDefense(weapon, opponent) + oneShot);
}

// Produce hit records once so the route forecast and the encounter use the same result.
export function resolveMelee(hero, opponent) {
  const weapon = hero.gear?.weapon;
  const affix = weaponAffix(weapon);
  const attack = Math.max(0, hero.atk - opponent.def);
  const counter = Math.max(0, opponent.atk - hero.def);
  const hits = [];
  let ward = Boolean(hero.ward);
  let heroHp = hero.hp;
  let enemyHp = opponent.hp;
  if (!attack && hero.atk < minimumAttack(weapon, opponent)) return { hits, heroHp, enemyHp, outcome: 'blocked' };

  function strike(side, power, round, technique = '', weaponEffect) {
    const before = side === 'hero' ? enemyHp : heroHp;
    const warded = side === 'guard' && ward && power > 0;
    if (warded) ward = false;
    const damage = warded ? 0 : Math.min(before, power);
    if (side === 'hero') enemyHp -= damage;
    else heroHp -= damage;
    const hit = { side, round, damage, heroHp, enemyHp, warded, technique };
    if (weaponEffect) hit.weaponEffect = weaponEffect;
    hits.push(hit);
  }
  for (let round = 1; heroHp > 0 && enemyHp > 0; round++) {
    if (round === 1) {
      if (opponent.move === 'foreword') strike('guard', counter + 16, round, '翻页抢攻');
      else if (opponent.supported || opponent.trait === '先手') strike('guard', counter, round, opponent.supported ? '孢光抢攻' : '先手');
    }
    if (!heroHp) break;
    let heroDamage = attack;
    let weaponEffect;
    if (round === 1) {
      const glazed = opponent.move === 'glaze';
      heroDamage = openingDamage(hero.atk, openingDefense(weapon, opponent), glazed);
      if (affix === 'pierce' && heroDamage > openingDamage(hero.atk, opponent.def, glazed)) weaponEffect = 'pierce';
    } else if (round === 3 && affix === 'critical') {
      heroDamage += Math.max(1, Math.floor(attack / 2));
      weaponEffect = 'critical';
    }
    const previousHp = enemyHp;
    strike('hero', heroDamage, round, opponent.move === 'glaze' && round === 1 ? '釉甲碎裂' : '', weaponEffect);
    if (!enemyHp) break;
    let damage = counter;
    let technique = '';
    if (opponent.move === 'heavy' && round % 3 === 0) {
      damage += 14;
      technique = '铜鳍拍浪';
    }
    if (opponent.move === 'glaze' && opponent.trait === '守钟' && round === 1) {
      damage += 14;
      technique = '窑心喷焰';
    }
    if (opponent.move === 'ebb') {
      const phase = bellPhase(enemyHp, opponent.hp);
      if (phase > bellPhase(previousHp, opponent.hp)) {
        damage += phase === 1 ? 30 : 50;
        technique = phase === 1 ? '沉锚破浪' : '终潮丧钟';
      }
    }
    strike('guard', damage, round, technique);
    if (heroHp && opponent.move === 'orbit' && round % 2 === 0) strike('guard', counter + 16, round, '外环追击');
    else if (heroHp && opponent.trait === '连击') strike('guard', damage, round, '连击');
  }
  return { hits, heroHp, enemyHp, outcome: enemyHp === 0 ? 'won' : 'lost' };
}

// Quote the first nearby weapon breakpoint using the player's current lamp and armor.
export function salvageAttackHint(hero,enemy,battle){
  if(!enemy.salvagePost || battle.outcome!=='won' || battle.heroHp===hero.hp)return '';
  for(let gain=1;gain<=4;gain++){
    const atk=hero.atk+gain;
    const next=resolveMelee({...hero,atk},enemy);
    if(next.heroHp<=battle.heroHp)continue;
    const rounds=battle.hits.at(-1).round-next.hits.at(-1).round;
    return '攻击 +'+gain+'（至 '+atk+'）可少打 '+rounds+' 轮，预计损血降至 '+(hero.hp-next.heroHp)+'。';
  }
  return '';
}

// A deterministic duel has one survival threshold for the current gear and lamp.
export function survivalHint(hero,opponent){
  const needed=minimumAttack(hero.gear?.weapon,opponent)-hero.atk;
  if(needed>0)return '破甲还差 '+needed+' 点攻击。';
  const hp=Number.MAX_SAFE_INTEGER;
  const battle=resolveMelee({...hero,hp},opponent);
  const minimum=hp-battle.heroHp+1;
  return '至少需要 '+minimum+' 生命。'+(hero.hp<minimum?'还差 '+(minimum-hero.hp)+' 点。':'当前生命足够。');
}
