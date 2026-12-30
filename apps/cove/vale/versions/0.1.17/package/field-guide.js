import { language } from './locale.js';

const instructions = {
  start: [
    'Choose a lane or give an order to start.',
    '选路或下达指令即可开战。',
    'レーンを選ぶか指示を出すと開戦します。',
    '공격로를 선택하거나 명령을 내리면 전투가 시작됩니다.',
  ],
  spend: ['Use recommended build', '一键推荐加点', 'おすすめを適用', '추천 포인트 배분'],
  undo: ['Undo build', '撤销加点', '元に戻す', '배분 취소'],
  back: ['View honors', '查看荣誉', '戦績を見る', '기록 보기'],
  retry: ['Save failed · Retry', '保存失败 · 重试', '保存失敗 · 再試行', '저장 실패 · 재시도'],
  paused: [
    'Open growth with P to spend points. Try the recommended build.',
    '按 P 暂停并加点，可以一键采用英雄推荐方案。',
    'P で時間を止めて、おすすめの成長を試せます。',
    'P를 눌러 일시정지하고 추천 포인트를 배분하세요.',
  ],
  aim: [
    'Repeat to auto-aim · Right-click to cancel',
    '再按一次自动瞄准 · 右键取消',
    '再入力で自動照準 · 右クリックで取消',
    '다시 눌러 자동 조준 · 우클릭으로 취소',
  ],
  auto: [
    'Double-tap a skill to auto-aim. Space centers your hero.',
    '连按两次技能可自动瞄准，空格定位英雄。',
    'スキルを2回押すと自動照準。スペースで英雄を表示。',
    '스킬을 두 번 눌러 자동 조준하고 스페이스로 영웅을 찾으세요.',
  ],
  march: [
    'F2 selects the army. Click the ground to move or an enemy to attack.',
    '按 F2 选中全军，点地面移动，点敌人攻击。',
    'F2 で全軍選択。地面をクリックで移動、敵をクリックで攻撃。',
    'F2로 부대를 선택한 뒤 지면을 클릭해 이동하거나 적을 클릭해 공격하세요.',
  ],
  train: [
    'Train a fighter with N. Build more housing with V when supply runs low.',
    '按 N 训练士兵，人口不足时按 V 建造住房。',
    'N で兵士を訓練。人口枠が足りない時は V で家を建てます。',
    'N으로 병사를 훈련하고 인구가 부족할 때 V로 집을 지으세요.',
  ],
  explore: [
    'Press G to scout camps and order your next move.',
    '按 G 查看野怪营地，在地图上指挥部队出发。',
    'G で野営地を確認し、進軍先を指示します。',
    'G로 야영지를 찾고 부대의 다음 목적지를 지정하세요.',
  ],
};
export function guideText(id) {
  return instructions[id][{ en: 0, zh: 1, ja: 2, ko: 3 }[language()]];
}

export function preparation(g, left) {
  if (!g.preparing) return '';
  const action = g.preparing.before ? 'undo' : left ? 'spend' : null;
  return action ? `<button data-prep="${action}">${guideText(action)}</button>` : '';
}

export function coaching(g, ui, hero, points) {
  if (!hero || g.difficulty || ui.mode || ui.panel || g.preparing || g.story) return;
  if (g.time - hero.hitTime < 4 || g.time - hero.attackTime < 3) return;
  const left = points && (points.attributesLeft > 0 || points.skillsLeft > 0);
  if (left && g.time - ui.levelAt < 6 && ui.levelAt > 0) return guideText('paused');
  if (g.lanes) return g.time < 5 && ui.lane != null ? guideText('auto') : null;
  if (!ui.smart || !ui.ordered || g.time > 34 || ui.notice?.until > g.time) return;
  if (ui.recruited && g.time - ui.recruited < 6) return guideText('march');
  if (g.time > 8 && g.time < 14 && !ui.recruited) return guideText('train');
  if (g.time > 23 && g.time < 29) return guideText('explore');
}

export function signal(button) {
  if (!button || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  button.animate(
    [
      { filter: 'brightness(1.75)', boxShadow: 'inset 0 0 0 2px #fff7c6, 0 0 10px #f9c460' },
      { filter: 'brightness(1)', boxShadow: 'inset 0 0 0 0 transparent, 0 0 1px transparent' },
    ],
    { duration: 365, easing: 'ease-out' },
  );
}
