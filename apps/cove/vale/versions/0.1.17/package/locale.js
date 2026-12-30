import paths from './locale-paths.js';
import land from './locale-land.js';
import lanes from './locale-lanes.js';
import journey from './journey.js';
import chapters from './lore.js';
import title from './locale-title.js';
import rules from './omens.js';
import front from './locale-front.js';
import objectives from './locale-objectives.js';
import campText from './locale-camps.js';
import combos from './locale-combos.js';
import casts from './locale-casts.js';
import finder from './locale-finder.js';
import wild from './locale-wild.js';
import market from './locale-market.js';
import itemText from './locale-items.js';
import tactics from './locale-tactics.js';
import reach from './locale-reach.js';
import ultimates from './locale-ultimates.js';
import technology from './locale-tech-panel.js';
import advancement from './locale-advancement.js';
import legends from './locale-legends.js';
import factions from './locale-factions.js';
import roster from './locale-units.js';
import menus from './locale-ui.js';
import field from './locale-battle.js';

// Game rules and save files stay language-neutral. Only format the message
// at the point where it is drawn, including messages already in the log.
const languages = { zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어' };
let active = 'en';
export const language = () => active;
export const names = Object.keys(languages);
export function choose(code) {
  const base = code?.split('-')[0];
  active = names.includes(base) ? base : 'en';
  if (typeof document === 'undefined') return;
  document.documentElement.lang = active === 'zh' ? 'zh-CN' : active;
  document.title = 'Vale · ' + tr('Skirmish');
}
export function picker(id) {
  return (
    '<select class="language" id="' +
    id +
    '" aria-label="' +
    tr('Language') +
    '">' +
    names
      .map(
        (code) =>
          '<option lang="' +
          code +
          '" value="' +
          code +
          '"' +
          (code === active ? ' selected' : '') +
          '>' +
          languages[code] +
          '</option>',
      )
      .join('') +
    '</select>'
  );
}
const dictionary = {
  ...tactics,
  ...reach,
  ...market,
  ...itemText,
  ...ultimates,
  ...menus,
  ...field,
  ...roster,
  ...factions,
  ...legends,
  ...technology,
  ...advancement,
  ...wild,
  ...casts,
  ...finder,
  ...combos,
  ...campText,
  ...objectives,
  ...front,
  ...rules,
  ...chapters,
  ...title,
  ...paths,
  ...land,
  ...lanes,
  ...journey,
};
const localeIndex = () => ({ zh: 0, ja: 1, ko: 2 })[active];
const format = [
  [
    /^(.+) recovered\. \+(\d+) gold\. Hero restored\.$/,
    '获得$1，金币 +$2，英雄已恢复。',
    '$1を獲得。金 +$2、英雄を回復。',
    '$1 획득. 금 +$2, 영웅 회복.',
  ],
  [
    /^Patrol defeated\. \+(\d+) gold\.$/,
    '击败巡逻队，金币 +$1。',
    '巡回隊を撃破。金 +$1。',
    '순찰대 격파. 금 +$1.',
  ],
  [
    /^Patrol defeated\. \+(\d+) gold, \+(\d+) timber\.$/,
    '清剿巡队，金币 +$1，木材 +$2。',
    '巡回隊を撃破。金 +$1、木材 +$2。',
    '순찰대 격파. 금 +$1, 목재 +$2.',
  ],
  [
    /^(.+) reached level (\d+)\. (.+) unlocked\.$/,
    '$1 升至 $2 级，解锁「$3」。',
    '$1 がレベル $2 に到達。「$3」を習得。',
    '$1 레벨 $2 달성. $3 잠금 해제.',
  ],
  [/^(.+) reached level (\d+)\.$/, '$1 升至 $2 级。', '$1 がレベル $2 に到達。', '$1 레벨 $2 달성.'],
  [
    /^(.+) recovered\. \+(\d+) gold, \+(\d+) timber\. Hero restored\.$/,
    '获得$1，金币 +$2，木材 +$3，英雄已恢复。',
    '$1を獲得。金 +$2、木材 +$3、英雄を回復。',
    '$1 획득. 금 +$2, 목재 +$3, 영웅 회복.',
  ],
  [/^(.+) of the rival army has fallen\.$/, '敌方$1已阵亡。', '敵の$1が倒れました。', '적 $1 전사.'],
  [/^(.+) has fallen\.$/, '$1已阵亡。', '$1が倒れました。', '$1 전사.'],
  [/^(.+) has returned\.$/, '$1已复活。', '$1が復活。', '$1 부활.'],
  [
    /^Your (.+) is under attack!$/,
    '我方$1正在遭受攻击！',
    '味方の$1が攻撃されています！',
    '아군 $1 공격받는 중!',
  ],
  [
    /^Tempered arms reached rank (\d+)\.$/,
    '武器已强化至 $1 级。',
    '武器強化が $1 段階に到達。',
    '무기 강화 $1단계 완료.',
  ],
  [/^(.+) ready\.$/, '$1训练完成。', '$1の訓練完了。', '$1 훈련 완료.'],
  [/^(.+) complete\.$/, '$1已建成。', '$1の建設完了。', '$1 건설 완료.'],
  [/^(.+) started$/, '开始建造$1', '$1の建設を開始', '$1 건설 시작'],
  [/^(.+) queued\.?$/, '$1已加入队列', '$1を予約', '$1 대기열에 추가'],
  [/^(.+) to collect (gold|timber)\.$/, '$1采集$2。', '$1 · $2を採集。', '$1 · $2 채취.'],
  [/^(\d+)s to build\.$/, '建造耗时 $1 秒', '建設時間 $1 秒', '건설 시간 $1초'],
  [/^(\d+)s to train\.$/, '生产耗时 $1 秒', '生産時間 $1 秒', '생산 시간 $1초'],
  [
    /^Hero returning in (\d+)s\.$/,
    '英雄将在 $1 秒后复活。',
    '英雄の復活まで $1 秒。',
    '영웅 부활까지 $1초.',
  ],
  [/^No (.+) available\.$/, '没有可用的$1。', '$1がありません。', '사용 가능한 $1 없음.'],
  [/^Group (\d+) assigned\.$/, '已编为第 $1 队。', 'グループ $1 を設定。', '$1번 부대 지정.'],
  [/^Need (\d+) more (gold|timber)$/, '还差 $1 $2', '$2が $1 不足', '$2 $1 부족'],
  [/^Auto build (.+)$/, '自动建造$1', '$1を自動建設', '$1 자동 건설'],
  [/^Place (.+)$/, '放置$1', '$1の建設場所を選択', '$1 배치'],
  [/^Replace (.+)$/, '覆盖 $1', '$1 に上書き', '$1 덮어쓰기'],
  [/^Rank (\d+)$/, '$1 阶', 'ランク $1', '$1단계'],
  [/^Level (\d+)$/, '$1 级', 'レベル $1', '레벨 $1'],
  [/^Lv (\d+)$/, '$1级', 'Lv $1', 'Lv $1'],
  [/^(\d+)s$/, '$1秒', '$1秒', '$1초'],
  [/^(\d+) kills$/, '击杀 $1', '撃破 $1', '$1 처치'],
  [/^(\d+) camps cleared$/, '清剿 $1 个营地', '野営地 $1 か所制圧', '야영지 $1곳 정리'],
  [/^(\d+% \+\d+) queued ↗$/, '$1 排队中 ↗', '$1 予約中 ↗', '$1 대기 중 ↗'],
];
function part(s) {
  if (!s || !/[a-zA-Z]/.test(s) || active === 'en') return s;
  const i = localeIndex();
  const entry = dictionary[s] ?? dictionary[s[0].toUpperCase() + s.slice(1)];
  if (entry) return entry[i];
  if (s.includes(' · '))
    return s
      .split(/\s+·\s+/)
      .map(part)
      .join(' · ');
  if (s.includes(' vs '))
    return s
      .split(' vs ')
      .map(part)
      .join(' ' + part('vs') + ' ');
  if (s.includes('. Right-click'))
    return part(s.split('. Right-click')[0]) + ' · ' + part('Right-click to set a rally point.');
  for (const [pattern, ...forms] of format) {
    const m = s.match(pattern);
    if (m) return forms[i].replace(/\$(\d)/g, (_, n) => part(m[n]));
  }
  if (s.includes(', ')) return s.split(', ').map(part).join('、');
  return s
    .replace(/^(.+?)\s+(HP|MP|XP|left|mana|timber|supply|gold)$/, (_, n, k) => n + ' ' + part(k))
    .replace(/^(.+)\s+([0-9.]+)$/, (_, k, n) => part(k) + ' ' + n);
}
export function tr(value) {
  if (!value || active === 'en') return value;
  return value.replace(
    /^(\s*)([\s\S]*?)(\s*)$/,
    (_, left, s, right) => left + part(s.replace(/\s+/g, ' ')) + right,
  );
}

// Only translate rendered text and accessibility attributes. DOM selectors,
// key bindings, game values and embedded assets always keep their identities.
function visit(root, read) {
  for (const child of root.childNodes) {
    if (child.nodeType === 3) {
      if (/[A-Za-z]/.test(child.data)) read(child, 'data', child.data);
    } else if (child.nodeType === 1 && !child.matches('script,style,select,svg,kbd')) {
      for (const attr of ['title', 'aria-label'])
        if (child.hasAttribute(attr)) read(child, attr, child.getAttribute(attr));
      visit(child, read);
    }
  }
}
function setText(node, key, text) {
  if (key === 'data') node.data = tr(text);
  else node.setAttribute(key, tr(text));
}
export function translate(root) {
  if (active !== 'en') visit(root, setText);
}
export function staticText(root) {
  const source = [];
  visit(root, (...args) => source.push(args));
  return () => source.forEach((args) => setText(...args));
}
