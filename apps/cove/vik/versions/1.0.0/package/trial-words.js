import { shrines, sequence, solved } from './trials.js';
const places = [
  ['The Toll Arch', '石门关', '岩門の関所'],
  ['The Looking Glass', '湖中镜殿', '湖の鏡殿'],
  ['The Water Organ', '瀑布琴房', '滝のオルガン堂'],
  ['The Belfry in the Pines', '松顶钟台', '松の鐘楼'],
  ['The Split Crown', '冰冠王座', '氷冠の玉座'],
  ['The Sand Clock', '日晷庭院', '砂の日時計'],
  ['The Baths', '白石浴场', '白石の浴場'],
  ['The Orrery of Night', '观星台', '星見台'],
  ['The Old Beacon', '旧灯塔', '古い灯台'],
  ['The Shell Choir', '贝壳礼堂', '貝殻の聖堂'],
];
const clues = [
  [
    'Follow the echo between the walls.',
    '两侧的石壁传来回声。按回声的顺序敲击。',
    '岩壁のこだまの順に叩こう。',
  ],
  [
    'Match the reflections. Either outer mirror also turns the middle one.',
    '还原倒影。转动两侧的镜子，中间的也会转。',
    '両端の鏡を回すと中央も回る。映る数を合わせよう。',
  ],
  [
    'Match the three falls. Each touch raises a pipe by one, then returns it to zero.',
    '让音管和瀑布一样高。每敲一次升一格，三格之后归零。',
    '滝に高さを合わせよう。音管は一段ずつ伸び、三段の次はゼロ。',
  ],
  [
    'Ring all three bells. Each switch also flips its neighbors.',
    '让三口钟一起响。每次也会切换紧挨着的钟。',
    '三つの鐘を鳴らそう。左右に隣り合う鐘も切り替わる。',
  ],
  [
    'Strike the ice in the order the cracks spread.',
    '沿着裂纹敲冰，每敲一次边缘就回到中央。',
    'ひびが走る順に氷を叩こう。端を叩いたら中央へ。',
  ],
  [
    'Set the three sundials. The middle dial runs backwards.',
    '转动日晷，重现石壁上的时刻。中央的日晷逆转。',
    '石壁の時刻に合わせよう。中央の日時計は逆回転。',
  ],
  [
    'Share the water equally. A bowl pours one drop to the next, from III back to I.',
    '让三池平分泉水。每次流一滴到下一池，第三池流回第一池。',
    '泉を等分しよう。水は一滴ずつ次の鉢へ。Ⅲの次はⅠ。',
  ],
  [
    'Return all rings to zero. Each turn also moves the next ring two steps.',
    '让三环同时归零。转动一环会带动下一环前进两格。',
    '三つの輪をゼロに戻そう。次の輪も二目盛り進む。',
  ],
  [
    'Set the tide marks. Each lantern also raises the next one. Two ticks, then low tide.',
    '对齐潮痕。每盏灯带动下一盏，一起升一格。两格后退潮归零。',
    '潮位を合わせよう。隣の灯も一緒に上がる。二段の次は干潮。',
  ],
  [
    'Send pearls against the current. Each shell passes one pearl to the previous shell.',
    '逆流传珠。每次将一颗珍珠传到前一只贝壳，第一只传给第三只。',
    '流れに逆らい、真珠を一粒ずつ前の貝へ。ⅠからはⅢへ。',
  ],
];
const spoils = [
  [
    ['Climber’s piton', '攀岩钉', '登山用ハーケン'],
    [
      'Lose less speed walking uphill. Works with the climbing coat.',
      '徒步上坡时受到的阻力更小，可与登山外套叠加。',
      '上り坂での減速を抑える。登山服と併用可能。',
    ],
  ],
  [
    ['Shard of lake glass', '湖镜碎片', '湖鏡のかけら'],
    [
      'Parry a guardian within 0.48 seconds of raising your guard.',
      '举盾后 0.48 秒内可弹反守卫的攻击。',
      '防御開始から0.48秒間、守護者の攻撃を弾ける。',
    ],
  ],
  [
    ['Organ reed', '风琴簧片', 'オルガンのリード'],
    [
      'The wind horn summons a column of air 50 m taller.',
      '风角召唤的气流增高 50 米。',
      '角笛の上昇気流が50m高くなる。',
    ],
  ],
  [
    ['Winged pine seed', '松树翅果', '翼のある松の種'],
    [
      'Updrafts give 25% more lift while gliding.',
      '滑翔时，上升气流的升力提高 25%。',
      '滑空中の上昇気流の揚力が25%増す。',
    ],
  ],
  [
    ['Ice fang', '冰牙', '氷の牙'],
    [
      'Lesser guardians stagger longer when struck.',
      '普通守卫被击中后会更久才站稳。',
      '小型の守護者が長くひるむ。',
    ],
  ],
  [
    ['Sand runners', '沙行绑腿', '砂走りの脚絆'],
    [
      'Sprint 16% faster on foot. Stacks with fleet boots.',
      '徒步冲刺速度提高 16%，可与疾行靴叠加。',
      '走る速度が16%上がる。俊足の靴と併用可能。',
    ],
  ],
  [
    ['Spring water flask', '白泉水壶', '白泉の水筒'],
    [
      'Recover a heart every 12 seconds while wounded in combat.',
      '战斗中受伤后，每 12 秒恢复一颗心。',
      '戦闘中に負傷している間、12秒ごとにハートを一つ回復。',
    ],
  ],
  [
    ['Meteor iron', '陨铁', '隕鉄'],
    [
      'Weapon techniques recharge 22% sooner.',
      '武器技能的冷却时间缩短 22%。',
      '武器の技の待ち時間が22%短くなる。',
    ],
  ],
  [
    ['Tern feather', '燕鸥尾羽', 'アジサシの尾羽'],
    [
      'Swim 25% faster on the surface with a water mount.',
      '水中坐骑在水面游动时提速 25%。',
      '水上の騎乗時に泳ぐ速度が25%上がる。',
    ],
  ],
  [
    ['Nautilus shell', '鹦鹉螺', 'オウムガイ'],
    [
      'Swim 35% faster with a diving mount below the waves.',
      '骑乘潜水坐骑时，水下游速提高 35%。',
      '潜水中の騎乗速度が35%上がる。',
    ],
  ],
];
const beasts = [
  ['Gate ram', '石门岩羊', '岩門の牡羊'],
  ['Mirror moth', '镜蛾', '鏡蛾'],
  ['Pipe toad', '音管蟾蜍', '笛吹きガエル'],
  ['Pine owl', '松林鸮', '松林のフクロウ'],
  ['Glacier lynx', '冰原猞猁', '氷河のオオヤマネコ'],
  ['Dune scarab', '沙丘甲虫', '砂丘の甲虫'],
  ['Spring turtle', '泉龟', '泉のカメ'],
  ['Fallen star', '坠星兽', '星の獣'],
  ['Beacon gull', '守塔鸥', '灯台のカモメ'],
  ['Reef squid', '珊瑚乌贼', '珊瑚イカ'],
];
const labels = [
  ['Touch the first mark', '触碰刻印 Ⅰ', '印Ⅰに触れる'],
  ['Touch the second mark', '触碰刻印 Ⅱ', '印Ⅱに触れる'],
  ['Touch the third mark', '触碰刻印 Ⅲ', '印Ⅲに触れる'],
  ['At rest', '休眠', '眠り'],
  ['The guardian stirs', '守卫苏醒了', '守護者が目覚めた'],
  ['Try the glowing mark.', '靠近金色光点指引的刻印。', '金の光が示す印を試そう。'],
  ['The echo faded.', '回声消散了。', 'こだまが消えた。'],
  ['Empty bowl.', '这里已经空了。', 'ここは空だ。'],
];
export const trialWords = Object.fromEntries(
  [...places, ...clues, ...spoils.flat(), ...beasts, ...labels].map(([key, ...pair]) => [key, pair]),
);
export const trialItems = Object.fromEntries(
  shrines.map((b) => [b.id, spoils[b.region].map((row) => row[0])]),
);
export const foeName = (b) => beasts[b.region][0];
export const titleOf = (b) => places[b.region][0];
export function showTrial(panel, p, b, t) {
  const a = p.trials[b.id],
    seq = sequence(b),
    pulse = p.runePulse?.id === b.id ? p.runePulse : null;
  const done = solved(p, b),
    miss = pulse?.effect === 'miss';
  panel.hidden = false;
  panel.classList.toggle('unsealed', done);
  panel.classList.toggle('miss', miss);
  const roman = ['Ⅰ', 'Ⅱ', 'Ⅲ'];
  panel.querySelector('strong').textContent = t(titleOf(b));
  panel
    .querySelectorAll('i')
    .forEach((el, i) =>
      el.classList.toggle('lit', seq ? i < Math.floor((a[0] * 3) / b.goal.length) : a[i] === b.goal[i]),
    );
  let hint = t(clues[b.region][0]);
  if (miss) hint = t(seq ? 'The echo faded.' : 'Empty bowl.') + ' ' + hint;
  if (pulse?.effect === 'read' && p.hintTrial >= 0) hint += ' ' + t('Try the glowing mark.');
  const status = seq
    ? b.goal.map((n, i) => (i < a[0] ? '◆' : roman[n])).join(' · ')
    : a.join('   ') + '   →   ' + b.goal.join('   ');
  panel.querySelector('span').textContent = done
    ? t('The guardian stirs') + ' · ' + t(foeName(b))
    : hint + '   ' + status;
}
