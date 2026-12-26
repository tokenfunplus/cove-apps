// Cover art uses local actor atlases. Only resolved public plays reach the newspaper.
globalThis.Issues = (() => {
  'use strict';
  const heroes = Object.freeze([0, 1, 2, 3, 5]);
  const tr = (...words) => words[['en','zh','ja','ko'].indexOf(L10n.lang)] || words[0];
  const t = (key, ...values) => L10n.t(key, ...values);
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const pad = n => String(n).padStart(2,'0');
  const heroName = hero => t(Circuit.names[hero]);
  const stamp = id => Mic.info(id)?.name || '';
  const palettes = [
    ['#19ebff','#0d62ce','#22105d','#ff474c'],
    ['#ffe75c','#ff760a','#8d103c','#75ebff'],
    ['#ff74de','#b22ae0','#240755','#4affa3'],
    ['#8efffb','#167af6','#42159d','#ff3ca6'],
    ['#ffd043','#f14519','#720632','#f2f1dc'],
    ['#fff840','#ed6d07','#40188d','#6fffea'],
    ['#ffc85b','#dd3829','#490e20','#8fffa5']
  ];
  const theme = hero => palettes[hero].map((color,i) => '--is' + i + ':' + color).join(';');
  const pose = (hero,frame,extra='') => '<i aria-hidden="true" class="is-pose ' + extra +
    '" style="background-image:var(--sheet' + hero + ');background-position:' +
    (frame % 4 * 100/3) + '% ' + (Math.floor(frame / 4) * 50) + '%"></i>';
  const svg = (view,body,cls) => '<svg aria-hidden="true" viewBox="' + view + '" class="' + cls + '">' + body + '</svg>';
  const icons = [
    '<path d="M-24 16 -8 -20 1 -12 -3 -2 20 -17 27 -7 3 12 12 18 -17 23Z"/><path class="is-spark" d="M14 -29 18 -21 26 -19 18 -15 16 -7 11 -15 3 -16 11 -21Z"/>',
    '<path d="M0 -28 25 -16 22 6Q17 19 0 29Q-17 19 -22 6L-25 -16Z"/><path class="is-spark" d="M0 -20 17 -11 14 6 0 18Z"/>',
    '<path d="M-27 -17H-12L-8 -23H9L13 -17H27V20H-27Z"/><circle cx="-11" cy="1" r="9" class="is-spark"/><circle cx="11" cy="1" r="9" class="is-spark"/>',
    '<path d="M-24 20 -12 5 -21 2 12 -25 8 -10 24 -14 0 14 4 2Z"/><path class="is-spark" d="M15 5 18 13 27 17 18 19 15 27 12 19 4 17 12 13Z"/>',
    '<path d="M0 -27 7 -12 23 -11 11 0 14 16 0 8 -14 16 -11 0 -23 -11 -7 -12Z"/><path class="is-spark" d="M-20 4 -16 12 -9 15 -17 18 -20 25 -23 18 -30 15 -23 12ZM20 4 24 12 31 15 24 18 20 25 17 18 10 15 17 12Z"/>',
    '<path d="M-14 -22Q-4 1 23 -5Q17 25 -7 22Q-32 14 -14 -22Z"/><path class="is-spark" d="M11 -29 15 -20 25 -17 15 -13 11 -3 7 -13 -3 -17 7 -20Z"/>'
  ];
  const sealShape = Array.from({length:40}, (_,i) => {
    const r = i%2 ? 42 : 49, a = Math.PI*i/20;
    return Math.round(r*Math.sin(a))+','+Math.round(r*Math.cos(a));
  }).join(' ');
  const emblem = (id,earned) => svg('-51 -51 102 102',
    '<polygon points="' + sealShape + '" class="is-rim"/><circle r="36" class="is-well"/>' +
    '<circle r="30" class="is-etch"/><g class="is-icon">' + icons[id] + '</g>' +
    (earned ? '<path class="is-check" d="M17 34 25 42 42 23"/>' : ''), 'is-seal');

  // A distinct ink silhouette for each hero, printed behind the character.
  const insignia = {
    0: '<path d="M-9 190Q30 134 92 166Q55 176 92 214Q108 151 157 179Q123 190 155 222Q218 150 316 188Q271 183 262 228Q305 179 374 228Q282 244 305 302H-7Z"/><path d="M-6 116Q109 127 102 244Q53 179 -6 240Z"/><path d="M221 175Q252 98 363 87Q294 114 307 169L270 138Z"/>',
    1: '<path d="M-20 143 63 213 54 61 117 137 164 33 193 158 267 74 248 211 338 130 292 279 10 282Z"/><path d="M-10 240 84 260 45 136 171 223 242 169 238 221 324 202 306 284 6 300Z"/>',
    2: '<path d="M-18 311C122 214 -20 142 35 124C60 117 69 155 37 149C64 180 97 144 77 111C30 32 -36 130 0 202Z"/><path d="M338 329C201 252 366 181 278 113C235 80 201 133 246 157Q229 121 257 133C317 155 196 256 249 336Z"/><circle cx="292" cy="235" r="15"/><circle cx="282" cy="198" r="11"/><circle cx="277" cy="164" r="8"/>',
    3: '<path d="M160 37 178 140 299 83 228 168 352 213 236 220 278 302 159 236 19 318 81 230 -45 213 82 165 7 91 137 135Z"/><ellipse cx="160" cy="188" rx="204" ry="36" fill="none" transform="rotate(-24 160 188)"/>',
    5: '<path d="M-6 105 85 159 52 41 168 147 195 86 175 180 334 49 263 168 302 143 213 297 55 292 19 210 64 245Z"/><path d="M-10 147 67 209 5 181 78 293 -15 238Z M258 260 334 154 303 230 341 199 274 307Z"/>'
  };
  function gallery(hero, mask = 0) {
    if (!heroes.includes(hero)) return '';
    const owned = mask & 63;
    const labels = [
      tr('Rip current','\u6df1\u6d77\u72c2\u6f6e','\u9006\u5dfb\u304f\u6ce2','\uc131\ub09c \ud574\ub958'),
      tr('Crown of fire','\u70c8\u7130\u738b\u51a0','\u708e\u306e\u738b\u51a0','\ubd88\uaf43 \uc655\uad00'),
      tr('Midnight ink','\u5348\u591c\u58a8\u6f6e','\u771f\u591c\u4e2d\u306e\u58a8','\ud55c\ubc24\uc758 \uba39\ubb3c'),
      tr('Star rush','\u661f\u5149\u75be\u9a70','\u6d41\u661f\u75be\u8d70','\uc720\uc131 \uc9c8\uc8fc'),
      tr('Thunder punch','\u96f7\u9706\u4e00\u62f3','\u96f7\u9cf4\u30d1\u30f3\u30c1','\ucc9c\ub465 \uc8fc\uba39')
    ];
    const n = heroes.indexOf(hero), name = heroName(hero);
    const count = Mic.ids.filter(i => owned & (1 << i)).length;
    const status = count === 6 ? tr('Full set!','\u5168\u5957\u96c6\u9f50\uff01','\u30b3\u30f3\u30d7\u30ea\u30fc\u30c8\uff01','\uc804\ubd80 \uc218\uc9d1!')
      : !owned ? tr('Keep a promise with this monster to unlock the cover.','\u7528\u8fd9\u53ea\u602a\u517d\u5151\u73b0\u5ba3\u8a00\uff0c\u89e3\u9501\u5c01\u9762\u3002','\u3053\u306e\u602a\u7363\u3067\u5ba3\u8a00\u3092\u9054\u6210\u3057\u3066\u8868\u7d19\u3092\u89e3\u653e\u3002','\uc774 \uad34\uc218\ub85c \uc120\uc5b8\uc744 \uc9c0\ud0a4\uba74 \ud45c\uc9c0\uac00 \uc5f4\ub9b0\ub2e4.')
      : tr('Earn one stamp for each different call you land.','\u6bcf\u5151\u73b0\u4e00\u79cd\u65b0\u5ba3\u8a00\uff0c\u5c31\u80fd\u6536\u96c6\u4e00\u679a\u5370\u7ae0\u3002','\u9055\u3046\u5ba3\u8a00\u3092\u9054\u6210\u3059\u308b\u305f\u3073\u306b\u30b9\u30bf\u30f3\u30d7\u3092\u7372\u5f97\u3002','\uc0c8\ub85c\uc6b4 \uc120\uc5b8\uc744 \uc9c0\ud0ac \ub54c\ub9c8\ub2e4 \ub3c4\uc7a5\uc744 \ubc1b\ub294\ub2e4.');
    const seals = Mic.ids.map(i => {
      const has = !!(owned & (1 << i)), title = stamp(i);
      const aria = title + ' \u00b7 ' + (has ? tr('Earned','\u5df2\u83b7\u5f97','\u7372\u5f97\u6e08\u307f','\ud68d\ub4dd') : tr('Missing','\u672a\u83b7\u5f97','\u672a\u7372\u5f97','\ubbf8\ud68d\ub4dd'));
      return '<li class="' + (has ? 'is-inked' : 'is-empty') + '" aria-label="' + escape(aria) + '">' +
        emblem(i,has) + '<span>' + escape(title) + '</span></li>';
    }).join('');
    return '<article class="is-spread" style="' + theme(hero) + '" data-cover="' + hero + '">' +
      '<div class="is-book' + (owned ? '' : ' is-locked') + '">' +
        '<div class="is-sleeve"><div class="is-rays"></div>' +
        svg('0 0 320 390',insignia[hero],'is-motif') +
        '<i aria-hidden="true" class="is-brand"></i><span class="is-number">#' + pad(n+1) + '</span>' +
        pose(hero,[6,10,4,11,6][n]) +
        '<div class="is-sash"><b>' + escape(name) + '</b><span>' + labels[n] + '</span></div>' +
        '<i class="is-barcode" aria-hidden="true"></i></div></div>' +
      '<section class="is-album"><div class="is-count"><b>' + tr('Call stamps','\u5ba3\u8a00\u5370\u7ae0','\u5ba3\u8a00\u30b9\u30bf\u30f3\u30d7','\uc120\uc5b8 \ub3c4\uc7a5') +
      '</b><span>' + count + ' / 6</span></div><ul>' + seals + '</ul><p>' + status + '</p></section></article>';
  }

  function strip(session, state, history) {
    if (!history.length) return '';
    const crew = session.crew || state.crew || [0,1,2];
    const name = seat => heroName(crew[seat]);
    const claim = session.boast;
    const shot = claim && Mic.ids.includes(claim.id) &&
      history.find(r => r.before.round === claim.round && r.n === claim.beat);
    const opening = shot ? history.find(r => r.before.round === claim.round) : history[0];
    // Exclude the deal and all proposed actions. We need the public reveal and
    // its starting camera, never the potential refill, rival hands or model text.
    const weight = ({b,before,cut}) => Math.max(...b.damage) +
      (before.air !== b.state.air ? 3 : 0) + (cut ? 1 : 0) +
      (b.state.players.some((p,i) => !p.hp && before.players[i].hp) ? 6 : 0);
    const action = shot || history.slice(1).reduce((best,r) => !best || weight(r) >= weight(best) ? r : best, null) || opening;
    const final = history.at(-1);
    const move = (r,i) => t(Roar.cards[r.b.cards[i]]?.name || 'On air');
    const line = (seat, label) => name(seat) + ' \u00b7 ' + label;
    const hero = crew[0];
    const block = t('Block'), health = t('HP');
    const impact = action.b;
    const hurt = impact.damage.indexOf(Math.max(...impact.damage));
    const guard = impact.blocked.indexOf(Math.max(...impact.blocked));
    const shift = action.before.air !== impact.state.air;
    const scene = (r, tone, actor, frame, heading, effect, caption, badge = '') =>
      '<section class="is-panel is-' + tone + '" style="' + theme(crew[actor]) + '" data-round="' + r.before.round + '" data-beat="' + r.n + '">' +
        '<div class="is-frame"><div class="is-rays"></div>' + pose(crew[actor],frame) +
        '<button class="is-when" data-act="highlight-' + history.indexOf(r) + '"><span>▶ ' + t('Replay') + ' · ' + t('Round {0}',r.before.round) + ' / ' + (r.n+1) + '</span></button>' +
        '<b class="is-bang">' + escape(effect) + '</b>' + badge + '</div>' +
        '<div class="is-story"><b>' + escape(heading) + '</b><p>' + escape(caption) + '</p></div></section>';
    const panels = [];
    if (shot) {
      panels.push(scene(opening,'open',0,10,stamp(claim.id),
        tr('My call!','\u542c\u6211\u8bf4\uff01','\u5ba3\u8a00\uff01','\ub0b4 \uc120\uc5b8!'), line(0,Mic.info(claim.id).short)));
      const proof = [
        tr('Took the camera on two','\u7b2c\u4e8c\u62cd\u62a2\u5230\u955c\u5934','2\u624b\u76ee\u3067\u4e3b\u5f79\u306b','\ub450 \ubc88\uc9f8 \uc218\uc5d0 \uce74\uba54\ub77c \ud68d\ub4dd'),
        block + ' ' + impact.blocked[0],
        tr('Hit both','\u540c\u65f6\u547d\u4e2d','2\u4f53\u306b\u547d\u4e2d','\ub458 \ub2e4 \uba85\uc911') + ' \u00b7 ' + impact.damage[1] + ' + ' + impact.damage[2],
        tr('Held the camera','\u5b88\u4f4f\u955c\u5934','\u4e3b\u5f79\u3092\u7dad\u6301','\uce74\uba54\ub77c \uc0ac\uc218'),
        '+' + (impact.state.players[0].stars - opening.before.players[0].stars) + ' \u2605',
        tr('Scored off camera','\u955c\u5934\u5916\u5f97\u5206','\u8107\u5f79\u3067\u5f97\u70b9','\uce74\uba54\ub77c \ubc16\uc5d0\uc11c \ub4dd\uc810')
      ];
      const won = claim.won;
      panels.push(scene(action,'turn',0,won ? 6 : 8,move(action,0),
        won ? tr('Nailed it!','\u8bf4\u5230\u505a\u5230\uff01','\u9054\u6210\uff01','\uc131\uacf5!') : tr('Miss!','\u5931\u624b\uff01','\u5931\u6557\uff01','\uc2e4\ud328!'),
        won ? proof[claim.id] : line(0,tr('Call missed','\u5ba3\u8a00\u843d\u7a7a','\u5ba3\u8a00\u5931\u6557','\uc120\uc5b8 \uc2e4\ud328')),
        won ? '<i class="is-mark">' + emblem(claim.id,true) + '</i>' : ''));
    } else {
      panels.push(scene(opening,'open',0,5,move(opening,0),
        tr('Go!','\u5f00\u6218\uff01','\u958b\u6226\uff01','\uc2dc\uc791!'), line(0,tr('Opener','\u8d77\u624b','\u521d\u624b','\uccab \uc218'))));
      if (shift && impact.state.players[impact.state.air].hp) {
        const star = impact.state.air;
        panels.push(scene(action,'turn',star,6,name(star),tr('On air!','\u62a2\u955c\uff01','\u4e3b\u5f79\uff01','\uc8fc\uc778\uacf5!'),
          move(action,star) + ' \u00b7 ' + t('The camera changes hands!')));
      } else if (impact.damage[hurt]) {
        panels.push(scene(action,'turn',hurt,8,name(hurt),'-' + impact.damage[hurt] + ' ' + health,
          impact.state.players[hurt].hp ? tr('Takes the hit','\u786c\u625b\u4e00\u51fb','\u4e00\u6483\u3092\u53d7\u3051\u308b','\ud55c \ubc29\uc744 \ub9de\uc558\ub2e4') : t('Knockout!')));
      } else if (impact.blocked[guard]) {
        panels.push(scene(action,'turn',guard,3,move(action,guard),block + ' ' + impact.blocked[guard],name(guard)));
      } else {
        const seat = impact.state.air;
        panels.push(scene(action,'turn',seat,4,move(action,seat),impact.state.players[seat].stars + ' \u2605',line(seat,t('On air'))));
      }
    }
    const { winner, reason } = state.result || {};
    const took = Number.isInteger(winner);
    const champ = took ? winner : 0, p = state.players[champ];
    const outcome = reason === 'rescue' ? tr('Saved!','\u6551\u63f4\u6210\u529f\uff01','\u6551\u51fa\u6210\u529f\uff01','\uad6c\uc870 \uc131\uacf5!')
      : reason === 'double' ? t('Double K.O.') : took ? tr('Victory!','\u80dc\u5229\uff01','\u52dd\u5229\uff01','\uc2b9\ub9ac!')
      : reason === 'draw' ? t('Draw!') : reason === 'time' ? tr('Time!','\u65f6\u95f4\u5230\uff01','\u6642\u9593\u5207\u308c\uff01','\uc2dc\uac04 \ucd08\uacfc!') : t('K.O.');
    const headline = took ? t('{0} wins!',name(champ)) : reason === 'draw' ? t('Draw!') : t('Try again');
    const city = state.doom && Circuit.goal(state);
    const progress = city ? ' \u00b7 ' + t(city.name) + ' ' + city.progress + '/' + city.target
      : reason === 'rescue' ? ' \u00b7 ' + t('{0} boats saved',state.rescues) : '';
    panels.push(scene(final,'end',champ,took ? 11 : !p.hp ? 9 : 8,headline,outcome,
      p.stars + ' \u2605   /   ' + p.hp + ' ' + health + progress));
    const edition = session.mode === 'tour' ? t('World Tour') : session.mode === 'doom' ? t('Doom Tour') : t('Arcade');
    return '<article class="is-edition" style="' + theme(hero) + '">' +
      '<div class="is-head"><i class="is-brand" aria-hidden="true"></i><b>' +
      tr('Arena Extra','\u64c2\u53f0\u53f7\u5916','\u602a\u7363\u53f7\u5916','\uacbd\uae30\uc7a5 \ud638\uc678') + '</b><span>' + escape(edition) + '</span></div>' +
      '<div class="is-triptych">' + panels.join('') + '</div>' +
      '<div class="is-tally">' + state.players.map((fighter,i) =>
        '<span>' + (winner === i ? '\u2605 ' : '') + escape(name(i)) + ' <b>' + fighter.stars + ' \u2605</b></span>').join('') +
      '</div></article>';
  }
  return Object.freeze({ heroes, gallery, strip, stamp });
})();
