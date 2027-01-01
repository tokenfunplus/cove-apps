import { bells } from './windbells.js';
import { discoveries, regions } from './frontier.js';
import { t } from './locale.js';
import { speak } from './acting.js';
import { correspondence, pick, hearsay } from './wander-words.js';

// The stop index is saved on each envelope. Keep existing numbers stable.
// The first waypoint sits by the lamp, the last returns along the same path.
function stop(place, x, z, a, reach, actor, wool, hair, links) {
  const u = Math.cos(a),
    v = Math.sin(a);
  return {
    place,
    actor,
    wool,
    hair,
    links,
    lamp: [x - 1.48 * u, z - 1.48 * v],
    a,
    path: [
      [x, z, 10, a - 1.12],
      [x + u * reach, z + v * reach, 5.2, a + 1.2],
      [x + u * reach * 0.45, z + v * reach * 0.45, 1.25, a + 0.32],
    ],
  };
}
function far(i, offset, forward, reach, ...rest) {
  const [place, x, z] = discoveries[i],
    a = regions[i][3];
  return stop(
    place,
    x + offset * Math.cos(a) + forward * Math.sin(a),
    z + offset * Math.sin(a) - forward * Math.cos(a),
    a,
    reach,
    ...rest,
  );
}
export const posts = [
  stop('High Pasture', 14, -25, 3.2, 7.8, 3, 0x246a66, 0xb2492c, [1, 3, 2]),
  stop('South Ridge', 26, 72, 3.65, 7, 6, 0x914326, 0x68321f, [2, 0, 3]),
  stop('East Bank', 125, 2, -0.74, 6, 5, 0x2b4563, 0x583040, [4, 1, 0]),
  stop('North Pass', -14, -222, -2.6, 8, 4, 0x395a83, 0x99989f, [5, 0, 4]),
  stop('The Moors', 610, 165, 0, 7, 8, 0x254c36, 0xac592d, [6, 2, 10]),
  stop('Birch Wood', -651, -143, 0, 5, 7, 0x7e3957, 0xdb9a44, [3, 14, 0]),
  far(0, 5, 4, 5, 4, 0x884021, 0x3e2933, [7, 10, 4]),
  far(1, 5, 1, 7, 2, 0x325743, 0x6e4b38, [8, 11, 6]),
  far(2, 5, 0, 6, 6, 0x67427d, 0xcb7b40, [9, 12, 7]),
  far(3, 4, -2, 5, 3, 0x8a352f, 0x483626, [13, 8, 12]),
  far(4, 5, 4, 7, 8, 0x1d5479, 0x45312f, [11, 6, 4]),
  far(5, 28, 1, 5, 7, 0x198387, 0x8b321b, [12, 10, 7]),
  far(6, 4, -3, 5, 0, 0x7d415f, 0x57372e, [13, 11, 8]),
  far(7, 5, 1, 6, 6, 0x843735, 0x302932, [9, 12, 8]),
  far(8, 5, 2, 6, 2, 0x683a55, 0xc6b597, [15, 5, 3]),
  far(9, 5, -2, 6, 3, 0x355a6e, 0x672733, [14, 5, 0]),
];
const number = (v, limit) => (Number.isSafeInteger(v) && v >= 0 && v <= limit ? v : 0);
const mark = (id) => 1 << id;
export function recoverPost(value) {
  const live = Number.isInteger(value?.from) && posts[value.from]?.links.includes(value.to);
  const total = number(value?.total, 1e9);
  return {
    from: live ? value.from : -1,
    to: live ? value.to : -1,
    total,
    stamps: total ? number(value?.stamps, (1 << posts.length) - 1) : 0,
    tailwind: total && Number.isFinite(value?.tailwind) ? Math.min(360, Math.max(0, value.tailwind)) : 0,
  };
}
export function correspondent(i) {
  const [name, job] = correspondence[i];
  return { name: pick(...name), job: pick(...job) };
}
const name = (i) => correspondent(i).name;
const where = (i) => t(posts[i].place);
const count = (s) => posts.reduce((n, _, i) => n + !!(s.stamps & mark(i)), 0);
export function letterName(s) {
  return s.to < 0
    ? pick('Postmarks', '邮戳簿', '消印帳')
    : pick('Letter for ' + name(s.to), '给' + name(s.to) + '的信', name(s.to) + '宛の手紙');
}
export function restHours(climate) {
  return !!climate && (climate.hour >= 21 || climate.hour < 6);
}
export function postTarget(p, i) {
  const courier = p.wanderers?.[i];
  const [x, z] = courier?.sheltered ? [courier.x, courier.z] : posts[i].path[0];
  return { x, z };
}
function destination(p, i) {
  if (p.inVault) return where(i);
  const { x, z } = postTarget(p, i);
  const dx = x - p.x,
    dz = z - p.z;
  const bearing = (Math.round((Math.atan2(dx, -dz) * 4) / Math.PI) + 8) % 8;
  const compass = pick(
    'N NE E SE S SW W NW',
    '北 东北 东 东南 南 西南 西 西北',
    '北 北東 東 南東 南 南西 西 北西',
  ).split(' ');
  return where(i) + ' · ' + compass[bearing] + ' ' + Math.round(Math.hypot(dx, dz)) + ' m';
}
export function postHint(p) {
  const s = p.post;
  const stamps = count(s) + '/' + posts.length;
  const tally = pick(
    'Postmarks ' + stamps + ' · Delivered ' + s.total,
    '邮戳 ' + stamps + ' · 已送达 ' + s.total + ' 封',
    '消印 ' + stamps + ' · 配達 ' + s.total + ' 通',
  );
  const wind = Math.ceil(s.tailwind);
  const buff = wind ? pick(' · Sprint +25%', ' · 疾跑 +25%', ' · ダッシュ +25%') + ' (' + wind + 's)' : '';
  const sleeping = restHours(p.climate);
  const dawn = pick('Couriers return at 06:00.', '邮差早上 6 点上工。', '配達員は朝6時に戻ります。');
  if (s.to < 0)
    return (
      tally +
      buff +
      '\n' +
      (sleeping
        ? dawn
        : pick(
            'Ask at a lantern for another letter.',
            '去邮灯旁问问有没有新信。',
            '次の手紙はランタンのそばで。',
          ))
    );
  return (
    destination(p, s.to) +
    '\n' +
    (sleeping
      ? dawn
      : p.wanderers?.[s.to]?.sheltered
        ? pick(
            'Check the tent by the green lantern.',
            '去绿色邮灯旁的帐篷找邮差。',
            '緑の灯りのそばのテントへ。',
          )
        : pick('Find the green lantern.', '去找绿色邮灯。', '緑の灯りが目印。')) +
    ' ' +
    tally +
    buff
  );
}
// Find a short series of deliveries towards a missing postmark before
// rotating regular routes. Closed loops cannot strand an unfinished album.
export function nextPost(id, s) {
  const links = posts[id].links;
  const queue = links.map((i) => [i, i]),
    visited = new Set();
  for (const [i, first] of queue) {
    if (visited.has(i)) continue;
    if (!(s.stamps & mark(i))) return first;
    visited.add(i);
    for (const dest of posts[i].links) queue.push([dest, first]);
  }
  return links[(s.total + id) % links.length];
}
export function album(s) {
  return posts.flatMap((post, i) =>
    s.stamps & mark(i) ? [{ title: where(i) + ' · ' + name(i), text: pick(...correspondence[i][3]) }] : [],
  );
}
export function postDialogue(p, n) {
  const id = n.post,
    identity = correspondent(id),
    s = p.post;
  const [, , greeting, news, reply] = correspondence[id];
  let next;
  const bell = id === 0 ? 0 : id >= 6 ? id - 5 : -1;
  const clue = bell >= 0 && !p.elements?.rung?.includes(bell) ? bells[bell]?.tune : null;
  n.reply = false;
  function say(text, choices = [], cue = 0) {
    speak(n, text, cue);
    return { text, choices };
  }
  function menu(text) {
    next = nextPost(id, s);
    const choices = [];
    if (s.to === id)
      choices.push({ label: pick('Hand over the letter', '递交信件', '手紙を渡す'), topic: 'deliver' });
    else if (s.to < 0)
      choices.push({
        label: pick('Take a letter to ' + where(next), '捎信去' + where(next), where(next) + 'へ届ける'),
        topic: 'accept',
      });
    else
      choices.push({
        label: pick('Where do I take this?', '这封信该送去哪儿？', '届け先はどこ？'),
        topic: 'directions',
      });
    choices.push({ label: pick('Any news?', '最近有什么新鲜事？', '何かあった？'), topic: 'news' });
    return say(text, choices, n.reply ? 1 : -1);
  }
  const waiting = s.to === id;
  const again =
    s.stamps & mark(id)
      ? pick(
          'You’re back! I still have the last letter you brought.',
          '你又来了！上回捎来的信，我还留着呢。',
          'また会えたね！ 前に届けてくれた手紙、今も大切にしてるよ。',
        )
      : pick(...greeting);
  const intro = waiting
    ? pick(
        'That seal! Is there a letter from ' + name(s.from) + '?',
        '这个火漆印！是' + name(s.from) + '寄的信吗？',
        'その封は！ ' + name(s.from) + 'からの手紙？',
      )
    : again;
  return {
    ...identity,
    opening: menu(intro),
    ask(topic) {
      n.reply = true;
      if (topic === 'accept' && s.to < 0) {
        s.from = id;
        s.to = next;
        const to = destination(p, next);
        return say(
          pick(
            'Look for ' + name(next) + ' by the red pennant. Check the envelope in your pack.',
            '请交给红旗下的' + name(next) + '。背包里的信封上写着方向。',
            '赤い旗の下にいる' + name(next) + 'にお願い。行き先はバッグの封筒に。',
          ) +
            ' ' +
            to,
          [],
          1,
        );
      }
      if (topic === 'deliver' && s.to === id) {
        const before = count(s);
        s.total++;
        s.stamps |= mark(id);
        s.tailwind = Math.min(s.tailwind + 180, 360);
        s.from = s.to = -1;
        const after = count(s);
        const stamp = after + '/' + posts.length;
        const complete = before < posts.length && after === posts.length
          ? pick(
              ' Your book’s full! Come back for more mail.',
              ' 邮戳集齐啦！下回还来捎信呀。',
              ' 消印が揃ったね！ また頼むよ。',
            )
          : '';
        return say(
          pick(...reply) + complete + '  ·  ' +
            pick(
              'Sprint 25% faster for three minutes.',
              '接下来三分钟，疾跑加快 25%。',
              '3分間、ダッシュが25%速くなるよ。',
            ) +
            '  ✧ ' +
            stamp,
          [{ topic: 'next', label: pick('Another letter?', '还有别的信吗？', 'ほかに手紙は？') }],
          0,
        );
      }
      if (topic === 'directions' && s.to >= 0) {
        return say(
          name(s.to) + ' · ' + destination(p, s.to),
          [{ topic: 'return', label: pick('Send it back instead', '退回原信', '差出人に返送する') }],
          1,
        );
      }
      if (topic === 'return' && s.to >= 0 && s.to !== id) {
        s.from = s.to = -1;
        return say(
          pick(
            'I’ll send it back with the next rider.',
            '我会托下一位骑手送回去。',
            '次の騎手に持ち帰ってもらうよ。',
          ),
        );
      }
      if (topic === 'news') {
        const choices = [
          { topic: 'next', label: pick('About the mail…', '说起送信……', '手紙のことだけど…') },
        ];
        if (clue)
          choices.unshift({
            topic: 'bell',
            label: pick('That bell nearby…', '附近那口钟……', '近くの鐘って…'),
          });
        return say(pick(...news), choices, 2);
      }
      if (topic === 'bell') return say(pick(...hearsay[clue]), [], 3);
      return menu(pick(...greeting));
    },
  };
}
export function postArt(s) {
  const angle = s.to >= 0 ? -11 : 5;
  const paper =
    s.to >= 0
      ? '<path fill="#e2af64" d="M16 85 52 55h16l36 30z"/><path fill="#ffe2a5" d="M16 31h88v5L60 67 16 36Z"/><path fill="#f5be67" stroke="none" d="M26 36h68L60 61Z"/><circle cx="60" cy="62" r="14" fill="#b33d2c"/><circle cx="60" cy="62" r="10" stroke="#ff9970" fill="#de5137"/><path d="M54 62h12m-6-6v12" stroke="#fff2ad"/>'
      : '<path fill="#863d23" d="M18 25h84v70H18z"/><path fill="#fce5b1" d="M24 29h72v62H24z"/>' +
        posts
          .map(
            (site, i) =>
              '<circle cx="' +
              (36 + 16 * (i % 4)) +
              '" cy="' +
              (36 + 16 * Math.floor(i / 4)) +
              '" r="6" fill="' +
              (s.stamps & mark(i) ? '#' + site.wool.toString(16).padStart(6, '0') : 'none') +
              '" stroke="#a77742" stroke-width="1"/>',
          )
          .join('');
  return (
    '<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(' +
    angle +
    ' 60 60)" stroke="#50271d" stroke-width="2.5" stroke-linejoin="round" fill="#ffefc0"><rect x="16" y="31" width="88" height="54" rx="3"/>' +
    paper +
    '</g></svg>'
  );
}
