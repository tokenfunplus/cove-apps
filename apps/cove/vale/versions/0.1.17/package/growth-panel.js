import { badge, spellArt } from './art.js';
import { heroes, spells, updateStats } from './engine.js';
import { attributes, growth, spend, rankedSpell } from './growth.js';
import { applyRecommendations, playerHero, recommendedGrowth, recommendedRole } from './recommendations.js';
import { masteryCooldown } from './mastery.js';
import { language, tr } from './locale.js';

const labels = {
  apply: ['Apply build', '一键加点', '一括で振る', '일괄 배분'],
  undo: ['Undo', '撤销', '元に戻す', '되돌리기'],
  recommend: ['Recommended', '推荐方案', 'おすすめ', '추천'],
  applied: ['Applied', '已加点', '割り振り済み', '배분 완료'],
  changes: [
    'Press U to undo before closing. Press P to return to battle.',
    '关闭前可按 U 撤销本次推荐加点，按 P 返回战斗。',
    '閉じる前なら U で元に戻せます。P で戦闘に戻ります。',
    '닫기 전에 U로 되돌리거나 P로 전투에 복귀하세요.',
  ],
  resume: [
    'Press P to return to battle.',
    '按 P 返回战斗。',
    'P で戦闘に戻ります。',
    'P로 전투에 복귀하세요.',
  ],
  title: ['Hero growth', '英雄成长', '英雄の成長', '영웅 성장'],
  attributes: ['Attribute points', '属性点', '能力ポイント', '능력치 포인트'],
  skills: ['Skill points', '技能点', 'スキルポイント', '스킬 포인트'],
  strength: ['Strength', '力量', '筋力', '힘'],
  agility: ['Agility', '敏捷', '敏捷', '민첩'],
  intelligence: ['Intelligence', '智力', '知力', '지능'],
  maxHp: ['Health', '生命上限', '最大HP', '최대 체력'],
  damage: ['Attack', '攻击力', '攻撃力', '공격력'],
  maxMana: ['Mana', '法力上限', '最大MP', '최대 마나'],
  mana: ['Mana', '法耗', '消費MP', '마나'],
  cooldown: ['Cooldown', '冷却', '再使用', '재사용'],
  rank: ['Rank', '阶', '段階', '단계'],
  max: ['Max', '满阶', '最大', '최대'],
  wait: ['Spent', '点数用尽', '使用済み', '소진'],
  guide: [
    'Click or press a marked key to spend immediately.',
    '点击或按对应键立即加点，本局生效。',
    'クリックまたは表示キーで即時に割り振ります。',
    '클릭하거나 표시된 키를 눌러 즉시 배분하세요.',
  ],
  next: [
    'Each level grants 3 attribute points and 1 skill point.',
    '每升一级获得 3 个属性点和 1 个技能点。',
    'レベルごとに能力3点とスキル1点を獲得。',
    '레벨당 능력치 3점과 스킬 1점을 획득합니다.',
  ],
  cost: [
    'Each rank reduces cooldown by 8% and mana cost by 5%.',
    '每升一阶，冷却缩短 8%，法耗降低 5%。',
    '1段階ごとに再使用時間 −8%、消費MP −5%。',
    '한 단계마다 재사용 시간 −8%, 마나 소모 −5%.',
  ],
};
const label = (key) => labels[key][{ en: 0, zh: 1, ja: 2, ko: 3 }[language()]];
const stats = [
  ['maxHp', 20, 'M12 20C10 18 3 13 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5-7 10-9 12Z M6 11h3l2-3 2 6 2-3h3'],
  ['damage', 1, 'm6 14 11-11 4-1-1 5L9 18 M3 12l9 9M7 17l-4 4'],
  ['maxMana', 12, 'M12 2 4 9l8 13 8-13zM4 9h16M12 2l-3 7 3 13 3-13z'],
];
const keys = 'QWERT';
const levelLabel = (n) => tr('Lv ' + n);

function preview(n, next, unit = '') {
  return '<span>' + n + unit + '</span>' + (next == null ? '' : ' <b>→ ' + next + unit + '</b>');
}

function statCard(key, i, state, h) {
  const [field, delta, path] = stats[i];
  const ready = state.attributesLeft > 0;
  const num = h?.[field];
  const val = num == null ? '+' + delta : preview(num, ready ? num + delta : null);
  return `<button data-grow="${key}" aria-keyshortcuts="${i + 1}" ${ready ? '' : 'disabled'}>
   <span class="statName"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label(key)} <strong>+${state[key]}</strong><kbd>${i + 1}</kbd></span>
   <span class="statValue">${label(field)} <span>${val}</span></span>
 </button>`;
}

function skillRow(side, h, level, state, base, i) {
  const rank = state.skills[i],
    cap = i === 4 ? 2 : 3;
  const needed = rank === 0 ? base.level : i === 4 ? 9 : rank === 1 ? 2 : 6;
  const able = state.canRank[i];
  const current = rankedSpell(side, level, i, base);
  // Use the rules' own rounding and derived cooldowns for both sides of the preview.
  let next;
  if (able) {
    const copy = { ...side, growth: { ...side.growth, skills: side.growth.skills.slice() } };
    if (spend(copy, level, i)) next = rankedSpell(copy, level, i, base);
  }
  const cd = (s) => Number(masteryCooldown(h ?? {}, i, s.cd).toFixed(2));
  const status = rank === cap ? label('max') : !rank || level < needed ? levelLabel(needed) : label('wait');
  const pips = Array.from({ length: cap }, (_, j) => '<i class="' + (j < rank ? 'lit' : '') + '"></i>').join(
    '',
  );
  return `<button data-grow="${i}" aria-keyshortcuts="${keys[i]}" class="${rank ? '' : 'sealed'}" ${able ? '' : 'disabled'}>
   <span class="rankArt">${spellArt(side.hero, i)}<kbd>${keys[i]}</kbd></span>
   <span class="rankTitle"><strong>${tr(base.name)}</strong><span class="rankMarks" aria-label="${label('rank')} ${rank}/${cap}">${pips}</span></span>
   <span class="rankMetric"><small>${label('cooldown')}</small><span>${preview(cd(current), next ? cd(next) : null, 's')}</span></span>
   <span class="rankMetric"><small>${label('mana')}</small><span>${preview(current.mana, next?.mana)}</span></span>
   <span class="rankStatus">${able ? '<b>+</b>' : status}</span>
 </button>`;
}

function heading(type, n) {
  return '<h4>' + label(type) + ' <b aria-live="polite">' + n + '</b></h4>';
}

function buildCard(side, before, after, applied) {
  const action = applied ? 'undo' : 'apply';
  const shortcut = applied ? 'U' : 'G';
  const statChanges = attributes
    .filter((key) => after[key] > before[key])
    .map((key) => label(key) + ' +' + (after[key] - before[key]));
  const skillChanges = after.skills
    .map((n, i) => (n > before.skills[i] ? keys[i] + ' +' + (n - before.skills[i]) : ''))
    .filter(Boolean);
  const changes = [statChanges, skillChanges]
    .filter((group) => group.length)
    .map((group) => '<span>' + group.join(' · ') + '</span>')
    .join('');
  return `<section class="growthBuild ${applied ? 'spent' : ''}">
    <div role="status"><strong>${label(applied ? 'applied' : 'recommend')} · ${tr(recommendedRole(side.hero))}</strong>
      <div class="growthDelta">${changes}</div></div>
    <button id="${applied ? 'undoGrowth' : 'recommendGrowth'}" aria-keyshortcuts="${shortcut}">
      ${label(action)} <kbd>${shortcut}</kbd></button>
  </section>`;
}

export function showGrowth(g, { dialog, close, play, update }) {
  const side = g.sides[0],
    h = playerHero(g);
  const level = h?.level ?? side.fallen?.level ?? 1;
  dialog(`<section id="growthPanel" tabindex="-1">
    <header><span>${badge('hero', side.hero, side.race)}</span>
    <div><small>${tr('Battle paused')} · ${levelLabel(level)}</small>
    <h3>${tr(heroes[side.hero].name)} · ${label('title')}</h3></div>
    <button class="trim" id="back" aria-label="Close">×</button></header>
    <div class="growthBody"></div>
    <footer>${label('guide')}</footer>
  </section>`);
  const panel = document.getElementById('growthPanel');
  const body = panel.querySelector('.growthBody');
  panel.querySelector('#back').onclick = close;
  let previous;
  function render() {
    const state = growth(side, level);
    const recommendation = recommendedGrowth(side, level);
    // The record holds paid ranks only. Free unlocks are shown in the skill list.
    const advice = previous
      ? buildCard(side, previous, side.growth, true)
      : recommendation
        ? buildCard(side, side.growth, recommendation, false)
        : '';
    panel.querySelector('footer').textContent = label(
      previous ? 'changes' : recommendation ? 'guide' : 'resume',
    );
    body.innerHTML =
      advice +
      heading('attributes', state.attributesLeft) +
      '<div class="growthStats">' +
      attributes.map((key, i) => statCard(key, i, state, h)).join('') +
      '</div>' +
      heading('skills', state.skillsLeft) +
      '<div class="growthSkills">' +
      spells[side.hero].map((spell, i) => skillRow(side, h, level, state, spell, i)).join('') +
      '</div>' +
      '<p>' +
      label(level === 1 ? 'next' : 'cost') +
      '</p>';
  }
  function refresh() {
    if (h && g.preparing) h.mana = h.maxMana;
    play('pick');
    update();
    render();
  }
  function recommend() {
    const before = side.growth;
    if (!applyRecommendations(g)) return;
    previous = before;
    refresh();
    panel.focus({ preventScroll: true });
  }
  function undo() {
    if (!previous) return;
    side.growth = previous;
    previous = null;
    if (h) updateStats(g, h);
    refresh();
    body.querySelector('#recommendGrowth').focus({ preventScroll: true });
  }
  function add(raw) {
    if (raw == null) return;
    const key = attributes.includes(raw) ? raw : Number(raw);
    if (!spend(side, level, key)) return;
    if (h) updateStats(g, h);
    refresh();
    const next = body.querySelector('[data-grow="' + raw + '"]:enabled');
    (next || panel).focus({ preventScroll: true });
  }
  body.onclick = (event) => {
    if (event.target.closest('#recommendGrowth')) return recommend();
    if (event.target.closest('#undoGrowth')) return undo();
    add(event.target.closest('[data-grow]:enabled')?.dataset.grow);
  };
  panel.onkeydown = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
    const { code } = event;
    if (code === 'KeyG' || code === 'KeyU') {
      event.preventDefault();
      event.stopPropagation();
      return code === 'KeyG' ? recommend() : undo();
    }
    const slot = code.startsWith('Key') ? keys.indexOf(code.slice(3)) : -1;
    const stat = /^(Digit|Numpad)[1-3]$/.test(code) ? attributes[Number(code.at(-1)) - 1] : null;
    if (slot < 0 && !stat) return;
    event.preventDefault();
    event.stopPropagation();
    add(stat ?? slot);
  };
  render();
  panel.focus({ preventScroll: true });
}
