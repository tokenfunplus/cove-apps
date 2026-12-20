import {
  holidays,
  festivalNow,
  tales,
  completed,
  milestones,
  adjacent,
  ends,
  foodForPip,
  starOpen,
} from './memories.js';
import { friends, season, destinations } from './almanac.js';
import { resources, areas, nodes } from './journey.js';
import { items, period, raining } from './island.js';
import { translate } from './i18n.js';
import { icon } from './icons.js';
import { travelArt } from './travel-art.js';

const $ = (id) => document.getElementById(id);
const flags =
  '<svg aria-hidden="true" width="30" height="28" viewBox="0 0 32 29" stroke="#703923" stroke-width="1.65" stroke-linejoin="round"><path d="M2 5Q15 13 30 5" fill="none"/><path fill="#f67948" d="m2 5 8 3-7 7z"/><path fill="#ffcf4a" d="m11 8 9 0-4 10z"/><path fill="#67ccc0" d="m22 8 8-3-1 10z"/><path d="m9 18 2 3 4 1-4 1-2 3-1-3-3-1 3-1zM23 15l1 3 4 1-4 1-1 3-1-3-3-1 3-1z" fill="#fff5a2"/></svg>';

export function tideUI({ get, view, sheet, row, primary, dialog, commit, say, sfx, toast, showMenu }) {
  const choose = (a) => say(a[0], a[1]);
  const invitations = [
    ['Hold this end steady. Where shall we carve our names?', '帮我扶稳这头。我们把名字刻在哪里好呢？'],
    [
      'The last ferry is gone. Shall we make something warm for the miller?',
      '末班船已经开走了。给水车坊的客人煮碗热汤吧？',
    ],
    [
      'Try these three shells together. Hear the little tune?',
      '把这三枚贝壳串起来试试。听见那段小曲了吗？',
    ],
    [
      'One pearl for the lamp and one for the sea. Ready to light them?',
      '一颗照亮灯塔，另一颗送给海面。一起点亮它们吧？',
    ],
    [
      'A little iron for the spout. Think it’ll whistle like a train?',
      '再用一点铁做壶嘴。你猜，它会像火车一样鸣笛吗？',
    ],
    [
      'Tilt the crystals toward the light. See that streak of green?',
      '把水晶斜着对准光。看见那一道绿色了吗？',
    ],
  ];
  const tr = (t) => translate(t, get().lang || 'en');
  const date = (d) => say('Day ' + d, '第 ' + d + ' 天');
  const btn = (k, text, locked = false) => primary('tide:' + k, text, locked);
  const panel = (title, symbol, body) =>
    sheet(title, symbol, '<div class="scrap" data-local>' + body + '</div>');
  const stage = $('cinema'),
    game = $('game');
  let mode = -1,
    course = [],
    backTo = '',
    welcome = false;
  const island = (k) => tr(areas[k].name);
  const tab = (k, symbol, label) =>
    '<button data-do="tide:' + k + '">' + icon(symbol, 26) + '<span>' + label + '</span></button>';
  const strip = () =>
    '<nav class="memoryTabs">' +
    tab('book', 'book', say('Journal', '回忆录')) +
    tab('pages', 'bag', say('Stories', '奇遇')) +
    tab('calendar', 'sun', say('Festivals', '节日')) +
    '</nav>';

  function refresh() {
    const s = get(),
      first = !s.mem.welcomed,
      party = festivalNow(s);
    const entry = $('scraps');
    entry.dataset.do = first || party ? 'tide:party' : 'tide:book';
    const title = party
      ? choose(holidays[season(s.day)])
      : first
        ? say('Welcome party', '欢迎会')
        : say('Journal', '回忆录');
    entry.innerHTML = (first || party ? flags : icon('book', 27)) + '<span>' + title + '</span>';
    entry.title = title;
    entry.setAttribute('aria-label', title);
    entry.classList.toggle('invitation', party || first);
    const shortcut = $('boardwalk');
    shortcut.dataset.do = s.room ? 'decor:open' : 'life:pier';
    if (s.room)
      shortcut.innerHTML =
        icon('hammer', 32) +
        '<span>' +
        say('Decorate', '布置小屋') +
        '<small>' +
        say('Build & style', '家具与扩建') +
        '</small></span>';
  }
  function pages() {
    const s = get(),
      seen = s.voyage.album,
      n = completed(s);
    panel(
      say('Postcard stories', '明信片奇遇'),
      'bag',
      '<div class="storyStats"><b>' +
        say('Stories', '奇遇') +
        ' · ' +
        n +
        '/6</b><span>' +
        say('Postcards', '明信片') +
        ' · ' +
        seen.length +
        '/6</span></div>' +
        '<p>' +
        say(
          'Make a keepsake with a friend to hang the picture above your window.',
          '和朋友完成一件小事，就能把这张照片挂在小屋窗边。',
        ) +
        '</p>' +
        '<div class="postPages">' +
        tales
          .map((t, i) => {
            const have = seen.includes(i);
            return (
              '<button data-do="tide:story:' +
              i +
              '" ' +
              (have ? '' : 'disabled') +
              '>' +
              (have
                ? travelArt(i, true)
                : '<span class="silhouette">' +
                  icon(['forest', 'fish', 'berry'][Math.floor(i / 2)], 28) +
                  '</span>') +
              '<strong>' +
              (have ? choose(t.title) : choose(destinations[i])) +
              '</strong><small>' +
              (s.mem.pages[i]
                ? '✓ ' + date(s.mem.pages[i])
                : have
                  ? choose(friends[t.who])
                  : [
                      say('Pocket roll', '小面包'),
                      say('Fish parcel', '烤鱼包'),
                      say('Berry tart', '莓果挞'),
                    ][Math.floor(i / 2)]) +
              '</small></button>'
            );
          })
          .join('') +
        '</div>' +
        starTicket(s) +
        primary('life:trips', say('Visit Maple', '栗子的旅行')) +
        strip(),
    );
  }
  function starTicket(s) {
    return row(
      'tide:bay',
      'moon',
      say('Starfall Bay', '星落湾'),
      starOpen(s)
        ? say('Chart a course by starlight', '沿着星光航行')
        : say('Finish two stories to sail', '完成两段奇遇即可启航'),
      starOpen(s) ? icon('pearl', 30) : '<b>' + completed(s) + '/2</b>',
      '',
      !starOpen(s),
    );
  }
  function story(i) {
    const s = get(),
      t = tales[i];
    if (!t || !s.voyage.album.includes(i)) return;
    const done = s.mem.pages[i],
      who = choose(friends[t.who]),
      stock = s.trip.stock[t.icon],
      enough = stock >= t.need;
    const pinned = s.mem.pinned === i;
    const count = tr(resources[t.icon].name) + ' · ' + stock + '/' + t.need;
    const source = resources[t.icon].area;
    let action = '';
    if (!done) {
      const canPick = Object.keys(nodes).some(
        (id) => nodes[id] === t.icon && !s.trip.gathered.includes(id),
      );
      if (!enough && !canPick)
        action = btn('tomorrow:' + i, say('More tomorrow · Plan rest', '明天再来采集 · 准备过夜'));
      else if (!enough) action = btn('gather:' + i, say('Gather in ', '前往采集 · ') + island(source));
      else action = btn('meet:' + i, say('Meet ' + who + ' at ', '去找' + who + ' · ') + island(t.area));
      if (pinned) action += btn('unpin', say('Stop tracking', '取消追踪'));
    }
    panel(
      choose(t.title),
      t.icon,
      '<div class="print">' +
        travelArt(i) +
        '<div><small>' +
        who +
        ' · ' +
        island(t.area) +
        (done ? ' · ' + date(done) : '') +
        '</small><p>“' +
        choose(done ? t.end : t.hint) +
        '”</p></div></div>' +
        (done
          ? '<p class="earned">' +
            say('Photo hung above the cottage window.', '照片已经挂在了小屋窗边。') +
            '</p>' +
            starTicket(s)
          : '<div class="require">' +
            icon(t.icon, 28) +
            count +
            '<b>' +
            say('Window print', '窗边照片') +
            (s.friends[t.who].hearts < 5 ? ' · +1 ♥' : '') +
            '</b></div>') +
        action +
        btn('pages', say('All six stories', '全部奇遇')),
    );
  }
  function calendar() {
    const s = get(),
      now = season(s.day);
    panel(
      say('Island festivals', '四季庆典'),
      'star',
      '<p>' +
        say(
          'Join on the last day of a season to keep its stamp. Watch a preview any time.',
          '每季最后一天来参加庆典，收集专属印章。平时可以预览，也能重温。',
        ) +
        '</p>' +
        holidays
          .map((h, i) => {
            const day = s.mem.festival[i],
              today = i === now && s.day % 7 === 0;
            return row(
              'tide:party:' + i,
              h[2],
              choose(h),
              day
                ? say('Stamped · ', '已盖章 · ') + date(day)
                : date(s.day + (((i + 1) * 7 - (s.day % 28) + 28) % 28)),
              '<b>' +
                (today ? say('Today', '今天') : day ? say('Replay', '重温') : say('Preview', '预览')) +
                '</b>',
              today ? 'active' : '',
            );
          })
          .join('') +
        primary('life:calendar', say('Crops & seasonal menus', '四季作物与菜单')) +
        strip(),
    );
  }
  function book() {
    const s = get(),
      moments = milestones
        .filter((m) => m[4](s))
        .sort((a, b) => (s.mem.first[b[0]] || 0) - (s.mem.first[a[0]] || 0));
    const pending = s.voyage.album.find((i) => !s.mem.pages[i]);
    const latest = pending ?? s.voyage.album[0];
    const header =
      latest === undefined
        ? '<button class="ticket first" data-do="life:trips">' +
          icon('bag', 53) +
          '<span>' +
          say('A letter from far away', '远方的第一封信') +
          '<small>' +
          say('Pack for Maple', '给栗子准备旅粮') +
          '</small></span></button>'
        : '<button class="ticket" data-do="tide:story:' +
          latest +
          '">' +
          travelArt(latest, true) +
          '<span>' +
          choose(tales[latest].title) +
          '<small>' +
          (pending !== undefined ? say('Continue a story', '继续奇遇') : date(s.mem.pages[latest])) +
          '</small></span></button>';
    panel(
      say('Island journal', '海岛回忆录'),
      'book',
      header +
        strip() +
        starTicket(s) +
        (s.trip.area === 'farm'
          ? row(
              'tide:pip',
              'heart',
              say('Spend time with Pip', '陪皮皮玩'),
              say('Play or give a snack', '抛毛线球或喂小鱼'),
              '<b>' + Math.min(5, s.bond) + '/5 ♥</b>',
            )
          : '') +
        '<h3>' +
        say('Little firsts', '小岛上的第一次') +
        ' · ' +
        moments.length +
        '/' +
        milestones.length +
        '</h3>' +
        '<div class="firsts">' +
        [...moments, ...milestones.filter((m) => !m[4](s))]
          .map(
            (m) =>
              '<div class="' +
              (m[4](s) ? '' : 'faded') +
              '">' +
              icon(m[1], 26) +
              '<span>' +
              say(m[2], m[3]) +
              '</span><small>' +
              (s.mem.first[m[0]] ? date(s.mem.first[m[0]]) : m[4](s) ? '✓' : '—') +
              '</small></div>',
          )
          .join('') +
        '</div>' +
        primary('log', say('Today & sharing', '今日日记与分享')),
    );
  }
  function pip() {
    const s = get(),
      m = s.mem,
      i = foodForPip(s);
    const meal = i < 0 ? say('Catch a fish first', '先去钓条鱼') : tr(items[i].name) + ' ×1';
    const mood = raining(s.day)
      ? say('Pip is listening to the rain.', '皮皮正竖着耳朵听雨。')
      : [
          say('Pip heard tiny wings in the garden.', '皮皮听见花园里扑扇翅膀的声音。'),
          say('One more nap before lunch.', '皮皮决定在午饭前再打个盹。'),
          say('Pip is watching the last boat out.', '皮皮正望着远去的船。'),
          say('A warm, sleepy purr.', '皮皮发出了困倦的呼噜声。'),
        ][period(s)];
    panel(
      say('Pip', '皮皮'),
      'heart',
      '<div class="card"><b class="friendship">' +
        '♥'.repeat(Math.min(5, s.bond)) +
        '♡'.repeat(5 - Math.min(5, s.bond)) +
        '</b><small>' +
        mood +
        '</small></div>' +
        row(
          'tide:play',
          'wool',
          say('Roll the yarn', '抛毛线球'),
          m.play === s.day ? say('Play again', '再玩一次') : say('Find a shell together', '一起找到贝壳'),
          m.play === s.day ? '' : icon('shell', 25),
        ) +
        row(
          'tide:treat',
          'fish',
          say('A snack for Pip', '喂皮皮吃鱼'),
          m.treat === s.day ? say('Full until tomorrow', '今天吃饱了') : meal,
          icon('gem', 26),
          '',
          m.treat === s.day || i < 0,
        ) +
        primary('pet-again', say('Pet Pip', '摸摸皮皮')),
    );
  }
  function enter(next) {
    if (mode < 0) backTo = document.activeElement?.id;
    mode = next;
    dialog.close();
    $('toast').hidden = true;
    game.classList.add('atShow');
    stage.hidden = false;
    view.theater(next);
  }
  function leave() {
    mode = -1;
    stage.hidden = true;
    stage.replaceChildren();
    game.classList.remove('atShow');
    view.theater();
    const previous = $(backTo);
    (previous?.offsetWidth ? previous : $('scraps')).focus({ preventScroll: true });
  }
  function top(title, stamp) {
    return (
      '<div class="sceneTop"><div class="panel"><small>' +
      stamp +
      '</small><strong>' +
      title +
      '</strong></div><button data-do="tide:exit" class="panel">' +
      say('Back', '返回') +
      '</button></div>'
    );
  }
  function makeScene(i, done = false, bonus = 0) {
    const t = tales[i],
      who = choose(friends[t.who]),
      s = get();
    if (!done) enter(i + 5);
    const cost = tr(resources[t.icon].name) + ' ×' + t.need;
    const action = btn('make:' + i, say('Use ', '使用 ') + cost);
    const unlock = completed(s) === 2;
    const next = starOpen(s)
      ? btn('bay', say('Starfall Bay', '星落湾'))
      : btn('exit', say('Explore', '继续探索'));
    const note = done
      ? (unlock
          ? say('Starfall Bay unlocked', '星落湾已开放')
          : say('Photo hung in your cottage', '照片已挂在窗边')) +
        (bonus ? say(' · +40 coins', ' · +40 金币') : '')
      : who + ' · ' + island(t.area);
    stage.innerHTML =
      top(choose(t.title), note) +
      '<div class="showBox workshop"><p id="lineUp" role="status">' +
      (done ? travelArt(i, true) : '') +
      '<span>' +
      who +
      ' “' +
      choose(done ? t.end : invitations[i]) +
      '”</span></p><div>' +
      (done ? next : action) +
      btn('pages', say('Stories', '全部奇遇')) +
      '</div></div>';
    stage.querySelector('.primary').focus({ preventScroll: true });
  }
  function party(i) {
    const s = get(),
      local = i === season(s.day) && s.day % 7 === 0;
    welcome = !s.mem.welcomed && !local && i === season(s.day);
    const stamp = welcome
      ? say('Welcome to Cozy Cove', '欢迎来到海边小屋')
      : local
        ? date(s.day)
        : s.mem.festival[i]
          ? say('Remembering ', '回忆 · ') + date(s.mem.festival[i])
          : say('Festival preview', '庆典预览');
    enter(i);
    const h = holidays[i];
    stage.innerHTML =
      top(choose(h), stamp) +
      '<div class="showBox"><p role="status" id="lineUp">' +
      (welcome
        ? say(
            'Mira saved you a spot. Make a wish with the islanders.',
            '米拉给你留了位置。和大家一起许个愿吧。',
          )
        : local && !s.mem.festival.includes(s.day)
          ? say('Join the celebration for a festival stamp.', '和大家一起庆祝，收下今天的印章。')
          : say(h[5], h[6])) +
      '</p><div>' +
      btn('celebrate', say(h[3], h[4])) +
      btn('seasons', say('Festivals', '四季庆典')) +
      '</div></div>';
    stage.querySelector('.primary').focus({ preventScroll: true });
  }
  function position(anchor) {
    if (mode !== 4) return;
    stage.querySelectorAll('.buoy').forEach((el, i) => {
      const [x, y] = anchor('buoy:' + i);
      const tr = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)';
      if (el.style.transform !== tr) el.style.transform = tr;
    });
  }
  function updateCourse(message) {
    const s = get(),
      last = course.at(-1),
      end = ends(s.day)[1];
    const won = course.length === 9;
    view.chart(course);
    stage.querySelectorAll('.buoy').forEach((el, i) => {
      const n = course.indexOf(i);
      el.innerHTML = n >= 0 ? String(n + 1) : icon(i === end ? 'lighthouse' : 'star', 26);
      el.setAttribute(
        'aria-label',
        (i === end ? say('Lighthouse ', '灯塔 ') : say('Star ', '星标 ')) + (i + 1),
      );
      el.classList.toggle('lit', n >= 0);
      el.classList.toggle(
        'near',
        !won && n < 0 && adjacent(last, i) && (i !== end || course.length === 8),
      );
      el.classList.toggle('end', i === end);
      el.classList.toggle('here', i === last);
    });
    $('lineUp').textContent =
      message ||
      course.length +
        '/9 · ' +
        say(
          'Connect every star. Move one step sideways or vertically. Finish at the lighthouse.',
          '点亮所有星标。每次横走或竖走一格，最后抵达灯塔。',
        );
    $('unwind').disabled = course.length <= 1 || won;
    $('retryCourse').textContent = won ? say('Sail again', '再航行一次') : say('Restart', '重新开始');
  }
  stage.addEventListener('keydown', (event) => {
    if (mode !== 4 || !event.target.matches('.buoy') || event.altKey || event.metaKey || event.ctrlKey)
      return;
    const buttons = Array.from(stage.querySelectorAll('.buoy')),
      i = buttons.indexOf(event.target);
    const delta = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    if (buttons[i + delta] && adjacent(i, i + delta)) buttons[i + delta].focus({ preventScroll: true });
  });
  function bay() {
    const s = get();
    if (!starOpen(s)) return;
    enter(4);
    course = [ends(s.day)[0]];
    stage.innerHTML =
      top(
        say('Starfall Bay', '星落湾'),
        s.mem.stars === s.day
          ? say('Free sail', '自由航行')
          : say('Daily prize · Pearl', '每日奖励 · 珍珠'),
      ) +
      Array.from(
        { length: 9 },
        (_, i) => '<button class="buoy" data-do="tide:step:' + i + '"></button>',
      ).join('') +
      '<div class="showBox"><p id="lineUp" role="status"></p><div><button class="primary" id="unwind" data-do="tide:undo">' +
      say('Undo', '退一步') +
      '</button><button class="primary" id="retryCourse" data-do="tide:bay"></button></div></div>';
    updateCourse();
    position(view.anchor);
    stage.querySelector('.near')?.focus({ preventScroll: true });
  }
  async function run(key) {
    const [, action, p] = key.split(':'),
      i = Number(p),
      s = get();
    switch (action) {
      case 'book':
        return book();
      case 'pages':
        if (mode >= 0) leave();
        return pages();
      case 'calendar':
        return calendar();
      case 'story':
        return story(i);
      case 'pip':
        return pip();
      case 'play':
      case 'treat': {
        const play = action === 'play',
          repeat = play && s.mem.play === s.day;
        if (!repeat && !(await commit('mem:' + action))) return;
        dialog.close();
        sfx('pet');
        view.action(action);
        toast(
          repeat
            ? say('Pip pounces!', '皮皮扑了上去！')
            : play
              ? say('Pip found a shell in the yarn! · +1', '毛线球里藏了贝壳！ · +1')
              : say('Pip left a crystal for you · +1', '皮皮给你叼来了水晶 · +1'),
          3200,
        );
        break;
      }
      case 'tomorrow':
        if (!(await commit('mem:pin', i))) return;
        showMenu('rest');
        break;
      case 'gather':
      case 'meet': {
        const gathering = action === 'gather';
        const target = gathering ? resources[tales[i].icon].area : tales[i].area;
        if (!(await commit('mem:pin', i))) return;
        dialog.close();
        if (!(await commit('travel', target))) return;
        view.teleport(target);
        sfx('charm');
        if (!gathering) makeScene(i);
        break;
      }
      case 'make':
        if (await commit('mem:story', i)) {
          sfx('catch');
          view.finishCraft();
          makeScene(i, true, get().coins - s.coins);
        }
        break;
      case 'unpin':
        if (await commit('mem:pin', null)) dialog.close();
        break;
      case 'party':
        return party(p === undefined ? season(s.day) : i);
      case 'seasons':
        leave();
        calendar();
        break;
      case 'exit':
        leave();
        break;
      case 'celebrate': {
        if (mode < 0 || mode >= 4) return;
        const h = holidays[mode];
        let stamped = false;
        if (mode === season(s.day) && festivalNow(s)) stamped = await commit('mem:party');
        else if (welcome && !s.mem.welcomed) await commit('mem:welcome');
        view.celebrate();
        sfx(['charm', 'festival', 'harvest', 'rest'][mode]);
        $('lineUp').textContent =
          (stamped ? say('Stamp collected! ', '已收集节日印章！ ') : '') + say(h[5], h[6]);
        break;
      }
      case 'bay':
        return bay();
      case 'undo':
        if (mode === 4 && course.length > 1 && course.length < 9) {
          course.pop();
          updateCourse();
        }
        break;
      case 'step': {
        if (mode !== 4 || course.length === 9) return;
        if (course.includes(i) || !adjacent(course.at(-1), i))
          return updateCourse(
            say('Pick a neighboring unlit star, or undo a step.', '选择相邻的未点亮星标，或退一步。'),
          );
        if (i === ends(s.day)[1] && course.length !== 8)
          return updateCourse(
            say('Light all the other stars before docking.', '先点亮其他星标，再抵达灯塔。'),
          );
        course.push(i);
        sfx('note' + (course.length % 4));
        if (course.length === 9) {
          const paid = await commit('mem:stars', course);
          sfx('catch');
          updateCourse(
            paid
              ? say('Safe in port · +1 pearl', '抵达港口 · 珍珠 +1')
              : say('Safe in port! The next prize arrives tomorrow.', '顺利靠岸！明天再来领取奖励吧。'),
          );
        } else updateCourse();
        break;
      }
    }
  }
  return { refresh, run, position, active: () => mode >= 0 };
}
