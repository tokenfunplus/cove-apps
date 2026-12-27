import { tr, translate } from './language.js'
import { operaPlays, operaRoles, operaSets, operaMotions } from './opera-scores.js'
export const roles = ['Fox', 'Rabbit', 'Narrator', 'Crane', 'Deer', 'Owl', 'Koi', ...operaRoles]
export const guests = ['None', ...roles.slice(3, 7)]
export const props = ['None', 'Lantern', 'Jade fan', 'Plum blossom', 'Hand drum']
export const dyes = ['Cinnabar', 'Peacock', 'Amethyst', 'Saffron', 'Ink wash']
export const guestOf = (line) => (line.who >= 3 && line.who < 7 ? line.who - 2 : line.guest || 0)
export const scenes = [
  'Pine grove',
  'Moon bridge',
  'Lantern fair',
  'First snow',
  'Bamboo mist',
  'Amber crossing',
  'Lotus lake',
  'Plum palace',
  ...operaSets,
]
export const motions = [
  'Speak',
  'Bow',
  'Wave',
  'Leap',
  'Listen',
  'Shiver',
  'Approach',
  'Whisper',
  ...operaMotions,
]
export const maxLines = 72
export const maxText = 240
export const limits = {
  gx: [-480, 440],
  gy: [-260, 68],
  gHead: [-35, 35],
  fx: [-122, 148],
  fy: [-82, 10],
  fHead: [-24, 28],
  fArm: [-34, 33],
  fPaw: [-36, 36],
  fTail: [-18, 13],
  fBody: [-14, 18],
  rx: [-150, 150],
  ry: [-139, 10],
  rHead: [-25, 27],
  rArm: [-25, 32],
  rEar: [-28, 28],
  rBody: [-22, 20],
  rPaw: [-36, 36],
}

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
export const length = (play) => play.lines.reduce((sum, line) => sum + line.seconds, 0)
export const startAt = (play, i) => play.lines.slice(0, i).reduce((sum, line) => sum + line.seconds, 0)
export function locate(play, time) {
  let start = 0
  for (const [i, line] of play.lines.entries()) {
    if (time < start + line.seconds || i === play.lines.length - 1)
      return { i, start, line, progress: clamp((time - start) / line.seconds, 0, 1) }
    start += line.seconds
  }
}
export function clock(seconds) {
  const n = Math.floor(seconds)
  return [Math.floor(n / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':')
}

export function cue(who = 0, text = '', motion = 0, scene = 0, seconds = 3, light = 100) {
  return { who, text, motion, scene, seconds, light, pose: {} }
}
function story(title, scene, lines) {
  return {
    title,
    lines: lines.map(([role, motion, text, seconds = 3, set = scene, light = 100]) =>
      cue(role, text, motion, set, seconds, light),
    ),
  }
}
export const stories = [
  story('The Borrowed Shadow', 0, [
    [0, 2, 'Rabbit, may I borrow your shadow?'],
    [1, 4, 'What happened to yours?'],
    [0, 1, 'I left it under the old pine.'],
    [1, 3, 'Then stand beside me. Just here.'],
    [2, 0, 'The two shadows touched.', 3, 0, 82],
    [1, 7, 'Look! Now we have a dragon.', 3, 0, 108],
  ]),
  story('The Moon in the Well', 1, [
    [2, 0, 'On the fifteenth night, the village well began to shine.', 5],
    [1, 3, 'Fox! The moon has fallen in!', 3],
    [0, 4, 'Quick, fetch the longest thread you have.'],
    [1, 5, 'My thread keeps breaking on the ripples.', 4],
    [0, 6, 'Try the silver side. I’ll hold your feet.', 4],
    [2, 0, 'A drop of water landed on Fox’s nose.', 4, 1, 78],
    [0, 1, 'Oh! Look up.'],
    [1, 2, 'Two moons! Let’s leave this one for the fish.', 4, 1, 110],
  ]),
  story('A Festival for Fireflies', 2, [
    [2, 0, 'Every house on Market Street had a lantern.', 4],
    [1, 7, 'Our paper lantern has a hole in it.'],
    [0, 2, 'A door, you mean.'],
    [1, 4, 'A door for whom?'],
    [2, 0, 'A spark drifted in from the pines.', 4, 0, 65],
    [0, 1, 'Welcome, little keeper of the flame.', 4, 2, 79],
    [1, 3, 'Look, another guest! And another!'],
    [2, 0, 'Until dawn the lantern blinked like a hundred stars.', 5, 2, 114],
  ]),
  story('Tracks in the Snow', 3, [
    [0, 5, 'Someone is following us.'],
    [1, 4, 'How many feet?'],
    [0, 6, 'Four small ones, two large ones. And a brush.', 4],
    [1, 1, 'Walk backwards with me. Slowly.', 4],
    [2, 0, 'They crept backwards all the way to the pine.', 4, 3, 89],
    [0, 3, 'Aha! We caught them!'],
    [1, 2, 'Now tell your tail to stop sweeping away the evidence.', 5],
  ]),
  story('The Last Ferry', 0, [
    [2, 0, 'The old ferryman had gone home for the winter.', 4],
    [1, 5, 'My grandmother is waiting across the river.', 4, 1],
    [0, 4, 'What’s in that basket?'],
    [1, 7, 'Hot chestnuts. They won’t stay hot forever.', 4],
    [0, 6, 'Take my tail. Hold on tight.'],
    [2, 0, 'Fox stepped onto the water.', 3, 1, 76],
    [1, 3, 'You can walk on rivers?'],
    [0, 1, 'Just this one. Just tonight.'],
    [2, 0, 'Beneath the first snow lay a bridge of ice.', 4, 3],
    [1, 2, 'Come in, Fox. There’s enough for three.', 4, 2],
  ]),
  ...operaPlays(cue),
]
export const isHuman = (n) => Number.isInteger(n) && n >= 7 && n < roles.length
export function company(line) {
  return line.cast ?? (isHuman(line.who) ? [line.who] : null)
}
export function setRole(line, role) {
  const prior = line.who
  const cast = company(line)
  line.who = role
  if (role === 2) {
    line.motion = 0
    if (cast) line.cast = cast
    return
  }
  if (!isHuman(role)) {
    delete line.cast
    return
  }
  delete line.guest
  if (cast?.includes(role)) line.cast = cast
  else if (cast?.length === 2)
    line.cast = cast.map((r, i) => (r === prior || (prior === 2 && !i) ? role : r))
  else line.cast = [role]
}
export function nextTurn(line, text = '', who) {
  const cast = company(line)
  const speaker = who ?? (cast ? (cast.find((r) => r !== line.who) ?? cast[0]) : line.who === 0 ? 1 : 0)
  const next = {
    ...cue(line.who, text, 0, line.scene, text ? estimate(text) : 3, line.light),
    guest: guestOf(line),
    prop: line.prop || 0,
    dye: line.dye || 0,
  }
  if (cast) next.cast = [...cast]
  setRole(next, speaker)
  return next
}
export function valid(play) {
  const int = (x, min, max) => Number.isInteger(x) && x >= min && x <= max
  return (
    typeof play?.title === 'string' &&
    !!play.title.trim() &&
    play.title.length <= 80 &&
    !/[\r\n]/.test(play.title) &&
    Object.keys(play).every((key) => ['title', 'lines'].includes(key)) &&
    Array.isArray(play.lines) &&
    int(play.lines.length, 1, maxLines) &&
    play.lines.every(
      (l) =>
        typeof l?.text === 'string' &&
        !/[\r\n]/.test(l.text) &&
        Object.keys(l).every((key) =>
          [
            'who',
            'text',
            'motion',
            'scene',
            'seconds',
            'light',
            'pose',
            'dye',
            'guest',
            'prop',
            'cast',
          ].includes(key),
        ) &&
        ['dye', 'guest', 'prop'].every((k) => l[k] === undefined || int(l[k], 0, 4)) &&
        (l.cast === undefined ||
          (Array.isArray(l.cast) &&
            int(l.cast.length, 1, 2) &&
            l.cast.every(isHuman) &&
            new Set(l.cast).size === l.cast.length &&
            (l.who === 2 || l.cast.includes(l.who)))) &&
        l.text.length <= maxText &&
        int(l.who, 0, roles.length - 1) &&
        int(l.motion, 0, motions.length - 1) &&
        int(l.scene, 0, scenes.length - 1) &&
        int(l.light, 45, 125) &&
        int(l.seconds, 1, 60) &&
        !!l.pose &&
        typeof l.pose === 'object' &&
        !Array.isArray(l.pose) &&
        Object.entries(l.pose).every(([k, v]) => Object.hasOwn(limits, k) && int(v, ...limits[k])),
    )
  )
}

export function spokenLanguage(text) {
  if (/\p{Script=Hangul}/u.test(text)) return 'ko'
  if (/[\u3040-\u30ff]/u.test(text)) return 'ja'
  if (/\p{Script=Han}/u.test(text)) return 'zh'
  return 'en'
}
export function estimate(text) {
  const units = text
    .replace(/[\p{Script=Han}\p{Script=Hangul}\u3040-\u30ff]/gu, ' x ')
    .match(/[\p{L}\p{N}]+/gu)
  return clamp(Math.ceil((units?.length || 1) / (spokenLanguage(text) === 'en' ? 2.6 : 4)), 2, 60)
}
export function direction(l) {
  const extras = [guests[guestOf(l)], props[l.prop || 0], dyes[l.dye || 0]]
  const styling = company(l)
    ? '{' +
      company(l)
        .map((r) => roles[r])
        .join(' + ') +
      '} '
    : guestOf(l) || l.prop || l.dye
      ? '{' + extras.join(' / ') + '} '
      : ''
  return (
    styling +
    '[' +
    [scenes[l.scene], motions[l.motion], l.seconds + 's', l.light + '%'].join(' | ') +
    '] '
  )
}
export function transcript(play, withDirections = true) {
  return play.lines
    .map((l) => (withDirections ? direction(l) : '') + roles[l.who] + ': ' + l.text)
    .join('\n')
}

function splitLong(text) {
  let line = '',
    chunks = []
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) {
    if (line.length + segment.length > maxText) {
      const space = line.lastIndexOf(' ')
      const stop = space > maxText * 0.65 ? space : line.length
      chunks.push(line.slice(0, stop))
      line = line.slice(stop).trimStart()
    }
    line += segment
  }
  return [...chunks, line]
}
const aliases = new Map([
  ['bunny', 1],
  ['赵子龙', 7],
  ['趙子龍', 7],
  ['白娘子', 8],
  ['船翁', 10],
  ['乔老汉', 10],
  ['趙雲', 7],
  ['張飛', 9],
  ['조운', 7],
  ['장비', 9],
  ['백소정', 8],
])
const compact = (label) => label.replace(/\s+/gu, '').toLowerCase()
function cueNames(keys, names = new Map()) {
  for (const [id, key] of keys.entries())
    for (const locale of ['en', 'zh-CN', 'ja', 'ko'])
      names.set(compact(translate(key, locale)), id)
  return names
}
cueNames(roles, aliases)
const stages = cueNames(scenes)
const gestures = cueNames(motions)
for (const [name, motion] of [['唱', 'Sing'], ['跺脚', 'Stamp'], ['行礼', 'Bow'], ['挥手', 'Wave']])
  gestures.set(name, motions.indexOf(motion))

export function speaker(raw) {
  // A stage aside can be inside or outside the Markdown around the name.
  const named = raw.match(/^\s*\*{0,2}([^:*：()（）\n]{1,35}?)\*{0,2}\s*(?:[(（]([^()（）\n]{1,50})[)）]\s*\*{0,2}\s*)?[:：]\*{0,2}\s*/u)
  if (!named) return null
  const role = aliases.get(compact(named[1]))
  if (role == null) return null
  return { role, prefix: named[0], motion: named[2] && gestures.get(compact(named[2])) }
}
export function parseText(input, title = tr('New play'), scene = 0) {
  const lines = []
  let turn = 0
  for (let raw of input.split(/\r?\n/u)) {
    raw = raw
      .trim()
      .replace(/^(?:[-*•>] |\d+[.)] )/u, '')
      .replace(/^\*\*(Fox|Rabbit|Narrator|Crane|Deer|Owl|Koi)(:?)\*\*/i, '$1$2')
    if (!raw) continue
    const styling = raw.match(/^\{([^/]+) \/ ([^/]+) \/ ([^}]+)\} /)
    const options = {}
    const players = raw.match(/^\{([^}]+)\}\s*/)
    if (players) {
      const ids = players[1].split(/[+＋]/u).map((name) => aliases.get(compact(name)))
      if (ids.length <= 2 && new Set(ids).size === ids.length && ids.every(isHuman)) {
        options.cast = ids
        raw = raw.slice(players[0].length)
      }
    }
    if (
      styling &&
      guests.includes(styling[1]) &&
      props.includes(styling[2]) &&
      dyes.includes(styling[3])
    ) {
      if (guests.indexOf(styling[1])) options.guest = guests.indexOf(styling[1])
      if (props.indexOf(styling[2])) options.prop = props.indexOf(styling[2])
      if (dyes.indexOf(styling[3])) options.dye = dyes.indexOf(styling[3])
      raw = raw.slice(styling[0].length)
    }
    let seconds,
      light = 100,
      motion = 0
    const match = raw.match(/^\[([^|｜\]]+)[|｜]([^|｜\]]+)[|｜]\s*(\d+)\s*(?:s|秒|초)\s*[|｜]\s*(\d+)\s*[%％]\s*\]\s*/iu)
    if (match && stages.has(compact(match[1])) && gestures.has(compact(match[2]))) {
      scene = stages.get(compact(match[1]))
      motion = gestures.get(compact(match[2]))
      seconds = clamp(+match[3], 1, 60)
      light = clamp(+match[4], 45, 125)
      raw = raw.slice(match[0].length)
    }
    const named = speaker(raw)
    const role = named?.role ?? turn
    if (named) {
      raw = raw.slice(named.prefix.length)
      if (!seconds && role !== 2 && named.motion != null) motion = named.motion
    }
    if (options.cast && role !== 2 && !options.cast.includes(role)) delete options.cast
    for (const text of splitLong(raw)) {
      if (lines.length >= maxLines || text.length > maxText)
        throw Error(tr('Split this passage into shorter parts. Each play holds up to 72 lines.'))
      lines.push({ ...cue(role, text, motion, scene, seconds || estimate(text), light), ...options })
    }
    if (role < 2) turn = 1 - role
  }
  if (!lines.length) throw Error(tr('Enter at least one line of dialogue.'))
  const cast = [...new Set(lines.map((l) => l.who).filter(isHuman))]
  if (cast.length)
    for (const line of lines) {
      if (!line.cast && (isHuman(line.who) || line.who === 2)) {
        line.cast =
          cast.length < 3 || line.who === 2 || cast.slice(0, 2).includes(line.who)
            ? cast.slice(0, 2)
            : [line.who]
      }
    }
  return { title, lines }
}
