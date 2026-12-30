import { badge, spellArt } from './art.js';
import { heroes, updateStats } from './engine.js';
import { language, tr } from './locale.js';
import { learn, milestones, paths } from './mastery.js';

const text = {
  title: ['Talents', '天赋', '才能', '특성'],
  guide: [
    'Choose one per row. Confirmed talents last for this match.',
    '每行任选一项，确认后本局无法更改。',
    '各段から1つ選択。確定後はこの対戦中に変更できません。',
    '줄마다 하나씩 선택하세요. 확정한 특성은 이번 전투 동안 변경할 수 없습니다.',
  ],
  save: ['Confirm talents', '确认天赋', '才能を確定', '특성 확정'],
  ready: ['Choose one', '可选择', '選択可能', '선택 가능'],
  active: ['Learned', '已习得', '習得済み', '습득 완료'],
  locked: ['Locked', '未解锁', '未解放', '잠김'],
  new: ['Talent available', '可选择新天赋', '才能を選択できます', '새 특성 선택 가능'],
};
const talents = {
  force: [
    7,
    ['Might', '破军', '剛力', '괴력'],
    ['+5 weapon damage', '武器伤害 +5', '武器ダメージ +5', '무기 피해 +5'],
  ],
  guard: [
    3,
    ['Ironhide', '铁壁', '鉄壁', '철벽'],
    ['−3 damage per weapon hit taken', '每次受到的武器伤害 −3', '被武器ダメージ −3', '받는 무기 피해 −3'],
  ],
  reach: [
    5,
    ['Keen Eye', '鹰眼', '鷹の目', '매의 눈'],
    ['+0.7 attack range', '攻击射程 +0.7', '通常攻撃の射程 +0.7', '공격 사거리 +0.7'],
  ],
  stride: [
    1,
    ['Fleetfoot', '疾行', '俊足', '쾌속'],
    ['+9% movement speed', '移动速度 +9%', '移動速度 +9%', '이동 속도 +9%'],
  ],
  spring: [
    4,
    ['Wellspring', '灵泉', '霊泉', '영혼샘'],
    ['+1.5 mana per second', '每秒回复法力 +1.5', '毎秒マナ回復 +1.5', '초당 마나 회복 +1.5'],
  ],
  heart: [
    2,
    ['Fortitude', '坚韧', '不屈', '불굴'],
    ['+70 maximum health', '生命上限 +70', '最大体力 +70', '최대 체력 +70'],
  ],
  flurry: [
    11,
    ['Flurry', '连击', '連撃', '연격'],
    ['+5% attack speed', '攻击速度 +5%', '攻撃速度 +5%', '공격 속도 +5%'],
  ],
  focus: [
    'Q',
    ['Focus', '凝神', '集中', '집중'],
    ['Q cooldown −1s', 'Q 冷却时间 −1 秒', 'Q 再使用時間 −1秒', 'Q 재사용 대기시간 −1초'],
  ],
  rhythm: [
    'WE',
    ['Resonance', '共鸣', '共鳴', '공명'],
    [
      'W and E cooldowns −2s each',
      'W、E 冷却各 −2 秒',
      'W・E 再使用時間 各−2秒',
      'W와 E 재사용 대기시간 각각 −2초',
    ],
  ],
};
const local = (words) => words[{ en: 0, zh: 1, ja: 2, ko: 3 }[language()]];
function profile(g) {
  const side = g.sides[0];
  const hero = g.entities.find((e) => !e.companion && !e.team && e.kind === 'hero' && e.hp > 0);
  const level = hero?.level ?? side.fallen?.level ?? 1;
  const ready = milestones.filter((tier) => level >= tier && !side.mastery?.[tier]);
  return { side, hero, level, ready };
}

export function masteryButton(g) {
  const { side, ready, level } = profile(g);
  if (level < milestones[0]) return '';
  const learned = milestones
    .filter((tier) => side.mastery?.[tier])
    .map((tier) => local(talents[side.mastery[tier]][1]));
  const title = [ready.length ? local(text.new) : local(text.title), ...learned, 'L'].join(' · ');
  const marks = milestones.map((tier) => (side.mastery?.[tier] ? '◆' : '◇')).join('');
  return `<button id="masteryKey" aria-haspopup="dialog" title="${title}" aria-label="${title}" class="${ready.length ? 'ready' : ''}"><b>${ready.length ? '+' + ready.length : marks}</b><span>${local(text.title)}</span><kbd>L</kbd></button>`;
}

function seal(hero, tile) {
  if (tile === 'Q') return spellArt(hero, 0);
  if (tile === 'WE') return spellArt(hero, 1) + spellArt(hero, 2);
  return `<i class="goods" aria-hidden="true" style="background-position:${((tile % 4) * 100) / 3}% ${Math.floor(tile / 4) * 50}%"></i>`;
}

export function showMastery(g, { dialog, close, play, update }) {
  const { side, hero, level, ready } = profile(g);
  const draft = new Map();
  const options = paths(side.hero);
  const rows = milestones.map((tier, i) => {
    const picked = side.mastery?.[tier];
    const status = picked ? text.active : tier > level ? text.locked : text.ready;
    const cards = options[i].map((key) => {
      const [tile, name, description] = talents[key];
      return `<button data-talent="${key}" data-tier="${tier}" aria-pressed="${picked === key}" ${ready.includes(tier) ? '' : 'disabled'}>
      <span class="talentSeal">${seal(side.hero, tile)}</span>
      <span><strong>${local(name)}</strong>${local(description)}</span></button>`;
    });
    return `<section class="talentRow"><h4>${tr('Level')} ${tier} <span>${local(status)}</span></h4>${cards.join('')}</section>`;
  });
  dialog(`<section id="masteryPanel"><header>
    <span>${badge('hero', side.hero, side.race)}</span>
    <div><b>${tr('Battle paused')}</b><h3>${tr(heroes[side.hero].name)} · ${local(text.title)}</h3></div>
    <button id="closeMastery" class="trim" aria-label="Close">×</button></header>
    <p>${local(text.guide)}</p>${rows.join('')}
    <footer><button class="trim" id="leaveMastery">Back</button>
    ${ready.length ? `<button class="primary" id="learnMastery" disabled>${local(text.save)}</button>` : ''}</footer></section>`);
  const panel = document.getElementById('masteryPanel');
  panel.querySelector('#leaveMastery').onclick = close;
  panel.querySelector('#closeMastery').onclick = close;
  const save = panel.querySelector('#learnMastery');
  if (!save) return;
  for (const card of panel.querySelectorAll('[data-talent]:enabled')) {
    card.onclick = () => {
      const { tier, talent } = card.dataset;
      draft.set(Number(tier), talent);
      for (const button of card.parentElement.querySelectorAll('[data-talent]'))
        button.setAttribute('aria-pressed', String(button === card));
      save.disabled = false;
    };
  }
  save.onclick = () => {
    for (const [tier, key] of draft) learn(side, level, tier, key);
    if (hero) updateStats(g, hero);
    play('pick');
    update();
    close();
  };
}
