// Resolve the draw exactly once at match creation. Replays and saves carry a concrete rule.
export const omens = {
  classic: { name: 'Classic', desc: 'Standard timing, rewards and combat.' },
  swift: { name: 'Crosswinds', desc: 'Both sides capture or neutralize a post in 5s instead of 8s.' },
  hunt: {
    name: 'Wild Hunt',
    desc: 'Camp respawn time −30%. Camp XP +20% for both sides. Ashwing is unaffected.',
  },
  siege: { name: 'Dusk Siege', desc: 'From 5:00, both armies deal 20% more weapon damage to buildings.' },
  random: { name: 'Surprise Me', desc: 'Draw a special rule at the start. The previous rule is skipped.' },
};

const variants = ['swift', 'hunt', 'siege'];
export function resolveOmen(key, previous) {
  if (key !== 'random') return variants.includes(key) ? key : 'classic';
  const choices = variants.filter((id) => id !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

export const captureTime = (g) => (g?.omen === 'swift' ? 5 : 8);
export const captureGuide = (g) => {
  const seconds = captureTime(g);
  return `Hold the ring with a hero or permanent troop for ${seconds}s. Enemy posts take ${seconds}s more to neutralize.`;
};
export const campXP = (g) => (g?.omen === 'hunt' ? 1.2 : 1);

export default {
  Classic: ['经典模式', 'クラシック', '클래식'],
  [omens.classic.desc]: [
    '沿用标准节奏、奖励与战斗规则。',
    '標準の進行速度、報酬、戦闘ルールで対戦します。',
    '기본 진행 속도와 보상, 전투 규칙을 적용합니다.',
  ],
  Crosswinds: ['疾风行军', '疾風の進軍', '질풍 행군'],
  [omens.swift.desc]: [
    '双方占领据点或解除敌方控制的时间从 8 秒缩短至 5 秒。',
    '両軍の拠点占領と中立化にかかる時間が8秒から5秒に短縮されます。',
    '양측의 거점 점령과 무력화 시간이 8초에서 5초로 단축됩니다.',
  ],
  'Wild Hunt': ['荒野狩猎', '荒野の狩り', '야생 사냥'],
  [omens.hunt.desc]: [
    '野怪刷新时间缩短 30%，双方打野经验提高 20%。烬翼古龙不受影响。',
    '野営地の再出現時間が30%短縮。両軍とも野営地での経験値が20%増えます。灰翼の古竜は対象外。',
    '야영지 재생성 시간이 30% 줄고 양측의 야영지 경험치가 20% 증가합니다. 잿빛날개 고룡은 제외됩니다.',
  ],
  'Dusk Siege': ['暮色攻城', '黄昏の攻城戦', '황혼의 공성전'],
  [omens.siege.desc]: [
    '开战 5 分钟后，双方部队对建筑的武器伤害提高 20%。',
    '開始5分後から、両軍の部隊が建物に与える武器ダメージが20%増加します。',
    '전투 시작 5분 후부터 양측 부대가 건물에 주는 무기 피해가 20% 증가합니다.',
  ],
  'Surprise Me': ['随机战局', 'おまかせ', '무작위'],
  [omens.random.desc]: [
    '开局时随机抽取一条特殊规则，不与上一局重复。',
    '開始時に前回とは異なる特殊ルールを抽選します。',
    '대전 시작 시 직전과 다른 특별 규칙을 무작위로 선택합니다.',
  ],
  [captureGuide({ omen: 'swift' })]: [
    '英雄或常驻战斗单位留在圈内 5 秒即可占领。敌占据点须先用 5 秒解除控制。',
    '英雄か常駐の戦闘ユニットを円内に5秒置くと占領。敵の拠点は中立化にさらに5秒必要です。',
    '영웅 또는 상시 전투 유닛이 원 안에서 5초간 버티면 점령합니다. 적 거점은 먼저 5초간 무력화해야 합니다.',
  ],
};
