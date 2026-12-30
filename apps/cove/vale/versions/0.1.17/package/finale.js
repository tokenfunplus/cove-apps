import { badge, icon } from './art.js';
import { language, tr } from './locale.js';
import { clock, paths, refreshEndings } from './adventure.js';
import { endings } from './journey.js';
import { heroes, races } from './engine.js';
import { difficulty } from './hud.js';
import { endingLine } from './chronicle.js';
import { mapName } from './map.js';
import { omens } from './omens.js';

const words = {
  duration: ['Time', '用时', '時間', '시간'],
  camps: ['Camps cleared', '清剿营地', '討伐した野営地', '야영지 토벌'],
  kills: ['Kills', '击杀', '撃破数', '처치'],
  heroKills: ['Hero kills', '击杀英雄', '英雄撃破', '영웅 처치'],
  level: ['Hero level', '英雄等级', '英雄レベル', '영웅 레벨'],
  towers: ['Towers destroyed', '推倒防御塔', '破壊した塔', '파괴한 탑'],
  dragon: ['Dragons slain', '击败巨龙', '竜討伐', '용 처치'],
  party: ['Companions', '同行伙伴', '仲間', '동료'],
  report: ['Battle report', '对战详情', '戦績の詳細', '전투 기록'],
  overview: ['Back to results', '返回结算', '結果に戻る', '결과로 돌아가기'],
};
const local = (key) => words[key][{ en: 0, zh: 1, ja: 2, ko: 3 }[language()]];
const level = (g, id) =>
  g.entities.find((e) => e.team === id && e.hp > 0 && e.kind === 'hero' && !e.companion)?.level ??
  g.sides[id].fallen?.level ??
  1;

function insignia(side, won) {
  const feathers = [
    [6, 19],
    [30, 44],
    [50, 65],
    [73, 84],
    [99, 105],
    [130, 127],
  ]
    .map(([x, y], i) => {
      const a = 210 + i * 1.5,
        b = 64 + i * 14;
      if (!won) x += [15, 49, 1, 41, 18, 3][i];
      return `<path d="M${x} ${y}L${a} ${b}L${a + 8} ${b + 19}Q${x + 37} ${y + 45} ${x} ${y}Z" fill="url(#endWing)" stroke="#321b0c" stroke-width="1.7"/>
   <path d="M${x + 1} ${y + 1}L${a} ${b}L${a + 1} ${b + 8}Q${x + 32} ${y + 21} ${x + 1} ${y + 1}Z" fill="url(#endGilt)"/>
   <path d="M${x + 11} ${y + 8}L${a} ${b + 11}" stroke="#fee4a4" stroke-opacity=".48"/>`;
    })
    .join('');
  return `<div class="endMedal" aria-hidden="true">
 <svg class="endWings" viewBox="0 0 552 206" fill="none">
 <defs>
  <linearGradient id="endGilt" x2="0" y2="1"><stop stop-color="#fff8bd"/><stop offset=".23" stop-color="#cc8937"/><stop offset=".46" stop-color="#fff3bb"/><stop offset=".75" stop-color="#bb7c35"/><stop offset="1" stop-color="#ffe6ad"/></linearGradient>
  <linearGradient id="endWing" x2=".18" y2=".87"><stop stop-color="#faecb0"/><stop offset=".44" stop-color="#986029"/><stop offset=".54" stop-color="#422317"/><stop offset="1" stop-color="#d3a462"/></linearGradient>
  <g id="endPlume" transform="${won ? '' : 'translate(0 206) scale(1 -1)'}">
   <path d="M220 68L12 22Q37 54 91 72Q158 134 217 140Z" fill="#271c16"/>
   ${feathers}
   <path d="M219 105L148 95L219 127Z" fill="#6d3a19"/>
   <path d="M221 126Q139 115 87 91Q119 129 231 150M217 154Q187 151 153 141Q188 165 235 171" stroke="url(#endGilt)" stroke-width="2"/>
   <path d="M194 59L72 35L159 61L204 89M197 83L153 69L190 102Z" fill="url(#endGilt)"/>
   <path d="M215 45L186 21L196 62L168 51L196 108" fill="url(#endGilt)" stroke="#5b351a"/>
  </g>
  <g id="endJewel"><path d="M276 1L293 27L276 41L259 27Z" fill="url(#endGilt)" stroke="#52321f"/><path d="M276 10L284 25L276 34L268 25Z" fill="var(--endGem)" stroke="#502816"/><path d="M276 10L276 26L268 25Z" fill="#fff9c7" opacity=".8"/></g>
 </defs>
 <use href="#endPlume"/><use href="#endPlume" transform="translate(552 0) scale(-1 1)"/>
 <circle cx="276" cy="103" r="81" fill="#231714" stroke="url(#endGilt)" stroke-width="6"/>
 <circle cx="276" cy="103" r="76" stroke="#eab669" stroke-dasharray="2 5.46" stroke-width="5"/>
 <circle cx="276" cy="103" r="69.5" stroke="url(#endGilt)" stroke-width="5"/>
 <path d="M221 40L236 10L252 30L276 8L300 30L316 10L331 40Q276 6 221 40" fill="url(#endGilt)" stroke="#865121"/>
 <use href="#endJewel"/><use href="#endJewel" transform="translate(552 206) scale(-1)"/>
 </svg>
 ${badge('hero', side.hero, side.race)}
 </div>`;
}
const glyphs = {
  duration: 'M12 3a9 9 0 1 0 0.01 0M12 6v6l4 2',
  camps: 'M2 20L12 4l10 16H2Zm6 0 4-7 4 7M10 2l2 2 2-2',
  level: 'M3 18l9-6 9 6M3 11l9-6 9 6',
  towers: 'M5 21h14L17 10l2-1V3h-3v3h-2V3h-4v3H8V3H5v6l2 1-2 11M7 10h10M11 21v-5h2v5',
  relic: 'M12 2L3 8l9 14 9-14-9-6M3 8h18M12 2L8 8l4 14 4-14-4-6',
};
function metric(symbol, value, label) {
  const glyph = glyphs[symbol]
    ? `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55"><path d="${glyphs[symbol]}"/></svg>`
    : icon(symbol);
  return `<div class="endMetric"><div>${glyph}<strong>${value}</strong></div><span>${label}</span></div>`;
}

function report(g) {
  const stats = g.objectives?.stats;
  const metrics = [
    [local('level'), (_, i) => level(g, i)],
    [local('kills'), (s) => s.kills],
    [
      'Hero deaths',
      (s, i) =>
        (s.heroDeaths ?? 0) +
        (g.lanes?.brawl?.slots ?? []).reduce(
          (total, slot) => total + (slot.team === i ? slot.deaths || 0 : 0),
          0,
        ),
    ],
    ...(g.lanes
      ? [
          [local('towers'), (_, i) => g.lanes.stats[i].towers],
          [local('heroKills'), (_, i) => g.lanes.stats[i].heroKills],
        ]
      : []),
    [local('camps'), (s) => s.camps],
    ['Relics', (s) => s.relics?.length],
    ['Captured posts', (_, i) => stats?.[i]?.captures],
    [local('dragon'), (_, i) => stats?.[i]?.dragons],
  ];
  const rival = g.sides[1];
  return `<div id="battleReport" hidden>
 <table><thead><tr><th>${heroes[g.sides[0].hero].name}<small>${races[g.sides[0].race].name}</small></th>
 <td>${clock(g.time)}</td>
 <th>${heroes[rival.hero].name}<small>${races[rival.race].name}</small></th></tr></thead>
 <tbody>${metrics.map(([name, get]) => `<tr><td>${get(g.sides[0], 0) ?? 0}</td><th scope="row">${name}</th><td>${get(rival, 1) ?? 0}</td></tr>`).join('')}</tbody></table>
 <p>${g.lanes ? tr('Wave') + ' ' + g.lanes.wave : g.winner === 0 ? 'The enemy keep has fallen.' : 'Your keep has fallen.'}</p>
 </div>`;
}
const corner = `<svg aria-hidden="true" viewBox="0 0 160 160" fill="none" stroke="currentColor"><path d="M2 160V2H160M9 140V39L39 9H140M16 16L72 21L32 32L21 72Z"/><path d="M9 9L30 21L21 30ZM3 84L10 96L3 108M84 3L96 10L108 3" fill="currentColor"/><path d="M29 45Q44 44 44 29L48 47Z" fill="var(--endGem)"/></svg>`;

export function showFinale(g, dialog, award) {
  const us = g.sides[0],
    won = g.winner === 0;
  const tale = g.story && endings[g.story.fate];
  const chapter = tale && won;
  const elapsed = clock(g.time + (g.story?.elapsed ?? 0));
  const stats = [metric('duration', elapsed, local('duration')), metric('attack', us.kills, local('kills'))];
  if (g.story)
    stats.push(
      metric('supply', g.story.party?.length ?? 0, local('party')),
      metric('book', refreshEndings(), 'Endings'),
    );
  else if (g.lanes)
    stats.push(
      metric('towers', g.lanes.stats[0].towers, local('towers')),
      metric('level', g.lanes.wave, 'Wave'),
    );
  else stats.push(metric('camps', us.camps, local('camps')), metric('relic', us.relics.length, 'Relics'));
  const title = chapter ? tale[0] : won ? 'Victory' : 'Defeat';
  const line = chapter
    ? tale[1]
    : g.story
      ? g.story.goal
      : g.lanes
        ? won
          ? 'The enemy fountain has fallen.'
          : 'Your fountain has fallen.'
        : endingLine(g);
  const overline = [
    chapter ? 'Story complete' : (paths[g.mode]?.[0] ?? 'Classic skirmish'),
    g.lanes?.brawl && '3v3',
    !chapter && mapName(g.map),
    g.omen !== 'classic' && omens[g.omen]?.name,
    difficulty[g.difficulty],
  ].filter(Boolean);
  const note = heroes[us.hero].name;
  dialog(`<section id="finale" role="region" aria-labelledby="endTitle" class="${won ? 'triumph' : 'ruin'}${chapter ? ' endStory' : ''}">
  <div class="endStage" aria-hidden="true"></div>
  <div class="endBorder" aria-hidden="true">${corner.repeat(4)}</div>
  <div class="endDust" aria-hidden="true">${Array.from({ length: 37 }, (_, i) => `<i style="left:${(i * 47) % 100}%;--drift:${((i % 9) - 4) * 12}px;animation-duration:${6 + (i % 8)}s;animation-delay:-${(i * 7.86) % 12}s"></i>`).join('')}</div>
  <div class="endScene">
   <div class="endMode">${overline.map((text) => `<span>${text}</span>`).join('')}</div>
   ${insignia(us, won)}
   <h2 id="endTitle">${title}</h2>
   <div class="endHero"><strong>${note}</strong><span>${races[us.race].name}</span><span>Level ${level(g, 0)}</span></div>
   <div id="endOverview"><p class="endQuote">${line}</p><div class="endStats">${stats.join('')}</div></div>
   ${g.story ? '' : report(g) + `<button id="reportToggle" aria-controls="battleReport" aria-expanded="false">${icon('book')}<span>${local('report')}</span></button>`}
   <div class="endHonors">
     <button id="openHonors">${icon('medallion')}<span>${award || 'Honors'}</span> ›</button>
     <button id="retryCareer" hidden></button>
   </div>
   <div class="endActions">
    <button id="again">${icon(g.story ? 'book' : 'attack')}<span>${g.story ? 'Replay story' : 'Rematch'}</span></button>
    <button id="expedition" ${g.story ? 'hidden' : ''} title="New hero, map and rule. Keep the difficulty.">${icon('map')}<span>New expedition</span></button>
    <button id="end">${icon('home')}<span>Return to setup</span></button>
   </div>
  </div>
 </section>`);
  const root = document.getElementById('finale');
  const toggle = root.querySelector('#reportToggle');
  if (toggle)
    toggle.onclick = () => {
      const show = root.classList.toggle('withReport');
      root.querySelector('#battleReport').hidden = !show;
      root.querySelector('#endOverview').hidden = show;
      toggle.querySelector('span').textContent = local(show ? 'overview' : 'report');
      toggle.setAttribute('aria-expanded', show);
      root.scrollTop = 0;
    };
  root.querySelector('#again').focus({ preventScroll: true });
  root.scrollTop = 0;
}
