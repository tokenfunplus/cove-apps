import { cleanNotice } from './privacy.js';

// Parse only the text the user supplied. Never turn a question or a disagreement
// into an implicit change to the current plan.
const pad = (n) => String(n).padStart(2, '0');
const iso = (year, month, day) => [year, pad(month), pad(day)].join('-');
const dayMs = 86400000;
const dateAt = (ms) => new Date(ms).toISOString().slice(0, 10);
const validTime = (value) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

function validDate(value) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const stamp = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(stamp) && dateAt(stamp) === value && !value.startsWith('0000');
}

export function validateEvent(fields = {}) {
  const errors = [];
  const { date, meet, start, status } = fields;
  if (status && !['cancelled', 'scheduled'].includes(status)) errors.push('Choose a valid event status.');
  if (status !== 'cancelled') {
    for (const [key, label] of [
      ['title', 'a title'],
      ['date', 'a date'],
      ['meet', 'a meeting time'],
      ['place', 'a meeting place'],
    ]) {
      if (!String(fields[key] ?? '').trim()) errors.push('Enter ' + label + '.');
    }
  }
  if (date && !validDate(date)) errors.push('Enter a valid date (YYYY-MM-DD).');
  if (meet && !validTime(meet)) errors.push('Enter a valid meeting time (HH:mm).');
  if (start && !validTime(start)) errors.push('Enter a valid start time (HH:mm).');
  if (status !== 'cancelled' && validTime(meet) && validTime(start) && start < meet) {
    errors.push('The start time is earlier than the meeting time. Check both times for the same day.');
  }
  return errors;
}

const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const weekdays = 'sun mon tue wed thu fri sat'.split(' ');
const monthName =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const namedDate = new RegExp(
  '\\b(?:(' +
    monthName +
    ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?|(\\d{1,2})(?:st|nd|rd|th)?\\s+(' +
    monthName +
    ')\\.?)(?:,?\\s+(\\d{4}))?\\b',
  'gi',
);
const weekday =
  /\b(?:(this|next)\s+)?(sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?)\b|([本这下]?)(?:周|星期|礼拜)\s*([日一二三四五六天])/gi;
const dayWord = /\b(day after tomorrow|tomorrow|tonight|today)\b|大后天|今天|今晚|今早|明天|明晚|明早|后天/gi;
const tentative =
  /[?？]|\b(?:maybe|possibly|perhaps|tentative|could|might|should we|we should|how about|what if|unconfirmed|suggest|propose|tbd)\b|要不|不如|或许|也许|可能|待定|建议|暂定|考虑|是否|好吗|行吗|可以吗|怎么样|(?:改到|改在|改成|取消).{0,24}吧(?:[。！!,，]|$)/i;
const unsettled =
  /\b(?:invalidated|obsolete|disregard|still (?:on|correct|right)|not final|to be (?:decided|announced)|will be announced|until further notice|details to follow|(?:time|location|venue) change|change of (?:plans?|schedule|venue|location|time))\b|作废|再通知|以新通知为准|等(?:我|我们|群里)?通知|等安排|改天|改期(?:了|[，,。！!\n])|尚未确定|还没定|不办了|再商量|再说|另行安排|待确认|未确认|(?<!没)有变动?/i;

// A withdrawal can invalidate a previously complete invitation. A change of
// time alone cannot resolve a closed gate, or vice versa.
const unavailablePlace =
  /\b(?:closed|under (?:repair|construction|maintenance)|no entry|(?:do not|don['’]t|won['’]t|no longer|not) (?:meet(?:ing)?|gather(?:ing)?|go|use|at))\b|维修|检修|施工|封闭|封了|关闭|不[让能]进|禁止通行|(?:不要|别|不用|不再)(?:去|到|在|走|来|集合)|不在|不是.{0,20}(?:门|入口|出口|站|集合)/i;
const rescheduled =
  /\b(?:postponed|rescheduled|delayed|(?:time|date|schedule) (?:has been |was |is )?(?:changed|moved))\b|延期|改期|延后|推迟|(?:时间|日期)(?:改|变更)/i;
// These expressions are not precise calendar dates or replacement venues.
// In particular, "moved to next week" must not yield a place of "next week".
const vagueChange =
  /\b(?:next (?:week(?:end)?|month|year)|(?:another|a later|a different) (?:day|date|time|location|place|venue)|(?:time|date|place|location|venue) (?:is |was )?(?:incorrect|wrong)|(?:wrong|incorrect) (?:time|place|date))\b|(?:改|换)(?:到|为|在|成)?\s*(?:下(?:一?个)?(?:(?:周|星期|礼拜)(?!\s*[日一二三四五六天])|月)|(?:其他|别的)(?:时间|地方|地点))|(?:时间|日期|地点)(?:不对|错了|有误|变了)|改(?:地方|时间|地点)了/i;
const incompleteChange =
  /\b(?:moved|changed)(?:$| (?:due to|because|again|today|yesterday|just now)\b)|(?:\bnot (?:at )?|不是\s*)(?:\d{1,2}(?::\d\d|[点时]|\s*[ap]m)|[一二两三四五六七八九十]{1,3}点)/i;

export function needsConfirmation(text) {
  return tentative.test(text) || unsettled.test(text);
}

// A reply deadline can look like the only explicit clock in a school or
// team notice. Keep it in the source but never use it as a meeting time.
const deadline = /\b(?:rsvp|deadline|(?:reply|respond|register|sign up)\s+(?:before|by))\b|截止|截至|前(?:回复|报名|交回|提交|确认|登记)/i;
const zoneAbbreviation = /\b(?:[PCEM][SD]T|IST|JST|AE[SD]T|CEST|CET|BST)\b/;

const change =
  /\b(?:actually|instead|correction|update|new (?:time|venue|place|location)|moved?|changed?|switch(?:ed)?|rescheduled?|earlier|later|delay(?:ed)?)\b|推迟|提前|延后|改[成在为到]|^(?:改|换)(?=.{1,18}(?:门|入口|出口|站))|改期|更新|更正|换[成在到]|→|->/i;
const timeMarker =
  /\b(?:show\s*time|show|curtain|start(?:s|ing)?|begins?|kickoff|performance)\b|开演|开始|开场|演出|放映|开赛|开饭|开讲|开幕|开课/i;
const unchanged = /\b(?:unchanged|same as before|no change|stays? the same)\b|不变|照旧|没有变化|维持原/i;
const negative =
  /\b(?:do not|don['’]t|isn['’]t|wasn['’]t|won['’]t|not|never|ignore|disregard)\b|不[用要再去改带会取]|别改|未取消|没取消|取消不了/i;
const clean = (value) =>
  String(value ?? '').replace(/^[\s,:;.!?。！？、，；：—–-]+|[\s,:;.!?。！？、，；：—–-]+$/gu, '');

function* sentences(text) {
  let start = 0;
  for (const separator of text.matchAll(/[\r\n;；。!?！？]+|\.(?=\s|$)/g)) {
    const end = separator.index + separator[0].length;
    const sentence = text.slice(start, end).trim();
    if (
      separator[0] === '.' &&
      /\b(?:Dr|Mr|Ms|St|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.$/i.test(sentence)
    )
      continue;
    if (sentence) yield sentence;
    start = end;
  }
  if (text.slice(start).trim()) yield text.slice(start).trim();
}

// Preserve comma-separated packing lists and notes, and the comma in "Jun 14, 2027".
function clauses(source) {
  const parts = source
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .replace(/^\[(?:\d{4}[-/]\d{1,2}[-/]\d{1,2} )?\d{1,2}:\d{2}(?::\d{2})?\]\s*/, '')
    // Keep structured field labels and strip a sender name from chat lines.
    .replace(
      /^(?!(?:title|date|place|location|venue|address|event|name|meet|meeting|start|showtime|bring|notes?|time|timezone|where|when|reminder|update|correction)\b|(?:集合|活动|地点|时间|标题|名称|日期|备注|说明|提示|注意事项|请|带|开演|演出|地址|位置|改|更新|出发|更正|记得|别忘|不用|开始|开场))[\p{L}·]{1,16}\s*:\s*/iu,
      '',
    )
    .replace(/(\b[A-Za-z]+ \d{1,2}(?:st|nd|rd|th)?),\s*(\d{4})\b/gi, '$1 $2')
    .split(
      /[,|]|\s+·\s+|\s+(?:and |then )(?=(?:show(?:time)?|starts?|bring|notes?:|meet)\b)|(?<=集合|碰头|见面)(?=\s*(?:[早晚下上中]|\d|[一二三四五六七八九十两]+点))|(?<=集合|开演|开始|见面)(?=记得带|请携带)/i,
    );
  const result = [];
  for (const part of parts) {
    if (
      result.length &&
      /^(?:bring\b|notes?\b|(?:记得|请)?带|备注)/i.test(result.at(-1)) &&
      !/^(?:meet\b|start|show|where|place|bring|date|notes?\b|title|event|cancel|also|地点|备注|活动|集合|开演|记得带|请携带|另外|再带|取消|不用|不带|改到|\d{1,2}:)/i.test(
        part.trim(),
      )
    ) {
      result[result.length - 1] += ',' + part;
    } else if (clean(part)) result.push(clean(part));
  }
  return result;
}

// Keep explicitly stated offsets as labels. Never infer an offset from an
// ambiguous abbreviation or convert the event into the host's local zone.
function readZone(text, offer) {
  return text
    .replace(/北京时间|东京时间|香港时间|新加坡时间/g, (label) => {
      offer(
        'zone',
        {
          北京时间: 'Asia/Shanghai',
          东京时间: 'Asia/Tokyo',
          香港时间: 'Asia/Hong_Kong',
          新加坡时间: 'Asia/Singapore',
        }[label],
      );
      return ' ';
    })
    .replace(/\b(UTC|GMT)(?:\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?)?\b/gi, (_, zone, sign, hour, minute = '00') => {
      const offset = sign ? sign + pad(hour) + ':' + minute : '';
      const issue = +hour > 14 || +minute > 59 || (+hour === 14 && +minute !== 0);
      offer('zone', zone.toUpperCase() + offset, issue ? 'Check the time zone offset.' : '');
      return ' ';
    })
    .replace(/\b[A-Za-z_]+\/(?:[A-Za-z_+-]+\/)?[A-Za-z_+-]+\b/g, (zone) => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: zone });
      } catch {
        return zone;
      }
      offer('zone', zone);
      return ' ';
    });
}

function readDates(text, now, base, offer, days) {
  const calendar = (year, month, day, reason = '') => {
    let value = iso(year || new Date(now).getUTCFullYear(), month, day);
    if (!year) {
      if (validDate(base.date) && base.date.slice(4) === value.slice(4)) value = base.date;
      else if (value < dateAt(now)) {
        if (validDate(value) && now - Date.parse(value + 'T00:00:00Z') < 30 * dayMs) {
          reason ||= 'This date just passed. Check that next year is correct.';
        }
        value = iso(new Date(now).getUTCFullYear() + 1, month, day);
      }
    }
    offer('date', value, reason || (!validDate(value) ? 'Invalid calendar date.' : ''));
    return ' ';
  };
  return text
    .replace(/(?:^|\b)(\d{4})\s*[-./年]\s*(\d{1,2})\s*[-./月]\s*(\d{1,2})(?!\d)\s*[日号]?/g, (_, y, m, d) =>
      calendar(y, +m, +d),
    )
    .replace(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?/g, (_, m, d) => calendar('', +m, +d))
    .replace(namedDate, (_, a, b, c, d, y) =>
      calendar(y, months.indexOf((a || d).toLowerCase().slice(0, 3)) + 1, +(b || c)),
    )
    .replace(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/g, (_, a, b, year) => {
      if (+a <= 12 && +b <= 12 && +a !== +b) {
        calendar(year, +a, +b, 'Confirm the month and day.');
        return calendar(year, +b, +a, 'Confirm the month and day.');
      }
      return +a > 12 ? calendar(year, +b, +a) : calendar(year, +a, +b);
    })
    .replace(dayWord, (word) => {
      const offset = word === '大后天' ? 3 : /day after|后天/i.test(word) ? 2 : /tomorrow|明/i.test(word) ? 1 : 0;
      offer('date', dateAt(now + offset * dayMs));
      return /今晚|明晚|tonight/i.test(word) ? ' 晚上 ' : /今早|明早/.test(word) ? ' 早上 ' : ' ';
    })
    .replace(weekday, (_, en, name, zh, char) => {
      const day = name ? weekdays.indexOf(name.slice(0, 3).toLowerCase()) : '日一二三四五六天'.indexOf(char) % 7;
      const today = new Date(now).getUTCDay();
      const delta = /next|下/i.test(en || zh) ? 7 + ((day + 6) % 7) - ((today + 6) % 7) : (day - today + 7) % 7;
      days.push({ day, date: dateAt(now + delta * dayMs), offer });
      return ' ';
    });
}

const clock =
  /(凌晨|早上|上午|中午|下午|傍晚|晚上|晚)?\s*\b(\d{1,2})(?::(\d{2})|\s*[点时](?:\s*(半|一刻|三刻|\d{1,2})\s*分?)?|(?=\s*[ap]\.?m\b)|(?<=\bat \d{1,2})(?=\s*(?:$|at\b|in\b|by\b)))(?!\d)\s*([ap]\.?m\b\.?)?/gi;
const offset =
  /(?:(earlier|later|delay(?:ed)?|postponed?|push(?:ed)? back|move(?:d)? up|提前|推迟|延后|往后|晚|早)\s*(?:by\s*)?)?(\d{1,4}|半|[一二三四五六七八九十两]{1,3})\s*(minutes?\b|mins?\b|m\b|hours?\b|hrs?\b|h\b|分钟|小时)\s*(earlier|later|late\b|后|前)?/gi;

function quantity(amount) {
  if (amount === '半') return 0.5;
  if (/^\d+$/.test(amount)) return +amount;
  const digit = (c) => '零一二三四五六七八九'.indexOf(c);
  const number = amount.replace('两', '二');
  if (/^[一二三四五六七八九]?十[一二三四五六七八九]?$/.test(number)) {
    const [tens, ones] = number.split('十');
    return 10 * digit(tens || '一') + digit(ones || '零');
  }
  return number.length === 1 ? digit(number) : -1;
}

const dayPart = /凌晨|早上|清晨|早晨|上午|中午|下午|傍晚|晚上|夜里|夜间|\b(?:morning|afternoon|evening)\b/gi;
function periodOf(word) {
  if (/中午/.test(word)) return 'noon';
  return /下午|傍晚|晚|夜|afternoon|evening|^p/i.test(word) ? 'pm' : 'am';
}

function readTimes(text, current, offer, warn, context) {
  // Dayparts may precede the event name, be separated by punctuation, or apply
  // to both the meeting and the show. Prefer explicit AM/PM over context.
  const periods = text.match(dayPart) || [];
  if (periods.length === 1) {
    context.period = periodOf(periods[0]);
    context.stated = true;
  }
  if (periods.length <= 1) text = text.replace(dayPart, ' ');
  text = text
    .replace(/一刻钟/g, '15分钟')
    .replace(/个小时/g, '小时')
    .replace(/\bhalf(?:[\s-]+an)?[\s-]+hour\b/gi, '30 minutes');

  const key = timeMarker.test(text) ? 'start' : 'meet';
  const alternatives = /\bor\b|或/i.test(text);
  const shifted = text.replace(offset, (match, prefix, amount, unit, suffix) => {
    const direction = prefix || suffix;
    if (!direction) return match;
    const old = current(key);
    if (!validTime(old)) {
      warn('A time shift needs an existing ' + (key === 'meet' ? 'meeting' : 'start') + ' time.');
      return ' ';
    }
    const sign = /earl|up|提前|早|前/i.test(direction) ? -1 : 1;
    const minutes = quantity(amount) * (/^h|小时/i.test(unit) ? 60 : 1);
    if (!Number.isInteger(minutes) || minutes < 0) {
      warn('Check the length of the time change.');
      return ' ';
    }
    const total = +old.slice(0, 2) * 60 + +old.slice(3) + sign * minutes;
    const withinDay = ((total % 1440) + 1440) % 1440;
    offer(
      key,
      pad(Math.floor(withinDay / 60)) + ':' + pad(withinDay % 60),
      total !== withinDay ? 'Time change crosses midnight. Confirm the date and time.' : '',
      !alternatives,
    );
    return ' ';
  });
  const numeric = shifted.replace(/[一二三四五六七八九十两]{1,3}(?=[点时分])/g, (match) => {
    const n = quantity(match);
    return n < 0 ? match : String(n);
  });
  return numeric.replace(clock, (_, prefix, h, m, chinese, suffix) => {
    let hour = Number(h);
    const minute = { 半: 30, 一刻: 15, 三刻: 45 }[chinese] ?? Number(m || chinese || 0);
    if (suffix && (hour < 1 || hour > 12)) {
      warn('Check the 12-hour time.');
      return ' ';
    }
    const explicit = suffix || prefix;
    const period = explicit ? periodOf(explicit) : context.period;
    const shortHour = h.length === 1 || (!m && h[0] !== '0');
    const conflict =
      (period === 'pm' && hour < 12 && h[0] === '0' && context.stated) ||
      (period === 'am' && hour > 12 && periods.length > 0);
    if (
      validTime(pad(hour) + ':' + pad(minute)) &&
      hour > 0 &&
      !suffix &&
      ((!period && shortHour && hour <= 12) || conflict)
    ) {
      const reason = 'Confirm whether this is a morning or afternoon time.';
      for (const n of [hour % 12, (hour % 12) + 12]) offer(key, pad(n) + ':' + pad(minute), reason);
      return ' ';
    }
    if (
      hour < 12 &&
      ((period === 'pm' && (shortHour || context.stated || explicit)) || (period === 'noon' && hour < 6))
    )
      hour += 12;
    if (hour === 12 && ((suffix && /^a/i.test(suffix)) || prefix === '凌晨' || periods.includes('凌晨')))
      hour = 0;
    if (validTime(pad(hour) + ':' + pad(minute))) {
      context.period = hour >= 12 ? 'pm' : 'am';
      if (explicit) context.stated = true;
    }
    const value = pad(hour) + ':' + pad(minute);
    offer(key, value, validTime(value) ? '' : 'Invalid time.', !alternatives && change.test(text));
    return ' ';
  });
}

function readPlace(text) {
  const place = text
    .trim()
    .replace(/^(?:改|新)(?:集合)?地点\s*[:：]?\s*/, '地点:')
    .replace(/^是(?=.{1,20}(?:门|入口|出口|站)$)/, '')
    .replace(/\s+/g, ' ')
    .replace(/(?:\s+(?:instead|at|on))+$/i, '')
    .replace(
      /^(?:maybe|perhaps|actually|what if|how about|could we|can we|should we|let['’]s|要不|不如|建议|可能|暂定|我们|大家|请)\s*/gi,
      '',
    )
    .replace(/^(?:我们|大家)\s*/, '');
  const changed = place.match(
    /(?:\b(?:from|change|changed|move|moved|switch|new location|meet)\b.*?\bto\s+|(?:gate|entrance|station|hall|lobby)\s+to\s+|->|→|改在|改成|改到|改为|换到|换成|换(?=.{1,18}门)|^改(?=.{1,18}(?:门|入口|出口|站))|门改)\s*(.+)$/i,
  );
  const named = place.match(
    /^(?:meeting point|meeting spot|meeting place|venue|where|place|location|address|集合地点|集合点|集合于|集合在|出发地点|地点|地址|位置)\s*(?:is\b|在|为|:)?\s*(.+)$/i,
  );
  const meeting = place.match(
    /(?:^|\s)(?:meet(?:ing)?\b(?: up)?(?:\s+(?:us|there|is(?: now)?|now))?\s*(?:(?:at|by|in)\b|:)?\s*|at\s+)(.+)$/i,
  );
  const chinese = place.match(/^(?:在|到|于)?\s*(.+?)\s*(?:集合|碰面|见面|碰头|汇合|见)(?:吧|吗)?$/);
  const bare = place.match(/^(.+?\s(?:gate|station|entrance|lobby)|.{1,24}(?:门|入口|出口|站))$/i);
  const value = changed?.[1] || named?.[1] || meeting?.[1] || chinese?.[1] || bare?.[1] || '';
  const result = clean(
    value
      .replace(/吧$/, '')
      .replace(/\s+(?:at|by|on|from|for|in|around|instead)$/i, '')
      .replace(/(?:集合|见面|碰头|碰面|汇合|见)(?:吗|吧)?$/, '')
      .replace(/^(?:at\b|在|到|还是)\s*/i, ''),
  );
  if (
    /^(?:time|date)(?:\s+(?:has|been|is|was|now|moved?|changed?|rescheduled?|updated?|delayed|pushed|back|from|to|at))+$/i.test(result) ||
    /^(?:is|is now|now|at|by|on|from|to|in|or|later|earlier|up|time|point|spot|here|there|instead|时间|集合|地点|晚上|上午|下午|\d{1,2})$/i.test(
      result,
    ) ||
    /^(?:moved?|changed?|updated?|rescheduled?|\d+ (?:min|hour))/i.test(result)
  )
    return '';
  return result;
}

const normalize = (value) => value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const packing =
  /^(?:(?:(?:also|please|remember to|and|additionally)\s+)*bring\b|(?:(?:另外|还有|也|再|记得|记住|请|需要|别忘了|还要|改|只)\s*)*(?:携带|带上|带好|带))\s*:?\s*(.+)$/i;
const removeItem =
  /^(?:(?:no need to|do not|don['’]t|no longer need to)\s+bring\s+(.+?)|(?:不用|无需|不必|不要|不需要)(?:再)?(?:带上|携带|带)(.+?)|(.+?)(?:不用|无需|不必|不需要)(?:再)?(?:带上|携带|带))(?:了|啦| anymore)?$/i;
function readPacking(part, current, offer, warn) {
  const remove = removeItem.exec(part);
  const add = packing.exec(part);
  if (!remove && !add) return false;
  const before = current('bring');
  const value = clean(
    (remove ? remove.slice(1).find(Boolean) : add[1]).replace(/\s+(?:too|as well|instead)$/i, ''),
  );
  const replace = /^(?:改|只)带|\binstead$/i.test(part);
  const items = (s) =>
    s
      .split(/[,、，]|\s+and\s+/i)
      .map(clean)
      .filter(Boolean);
  const held = items(before);
  const requested = items(value);
  const separator = /\p{Script=Han}/u.test(before + value) ? '、' : ', ';
  const includes = (arr, target) => arr.some((item) => normalize(item) === normalize(target));
  let next;
  if (remove) {
    if (!requested.every((item) => includes(held, item))) {
      warn('Check which items are no longer needed.');
      return true;
    }
    next = held.filter((item) => !includes(requested, item)).join(separator);
  } else if (!before || replace) next = value;
  else {
    const extra = requested.filter((item) => !includes(held, item));
    next = extra.length ? before + separator + extra.join(separator) : before;
  }
  offer('bring', next, '', true);
  return true;
}

// Pasted threads often include one guest's ETA. It is not the group's plan.
const personalArrival =
  /(?:我(?!们)|他|她|个人).{0,12}(?:提前|早到|晚[到来点]|[早晚]\s*(?:[0-9半一二两三四五六七八九十]+)\s*(?:分|个?小时)|迟到|赶不上|堵车|才能到|先走|会到|到达)|(?:你们|大家)(?:先(?:进|走|去)|不用等我)|\b(?:I(?:['’](?:m|ll|d))?|my|she|he)\b.{0,36}\b(?:early|earlier|late|later|delayed|arrive|arriving|get there|be there|eta|running behind|stuck)\b|\b(?:go ahead without me|don't wait for me)\b/i;
const cancelled =
  /\b(?:cancelled|canceled|called off)\b|\bcancel (?:the |our |today's )?(?:meeting|event|dinner|party|show|trip|concert)\b|取消(?:了|啦|掉了)?(?:哈|哦|啊|吧|吗|呢)?$|取消.{0,12}(?:活动|聚会|演出|比赛|行程|聚餐|晚餐|会议|见面|约会|开会)/i;
const reinstated =
  /\b(?:back on|reinstated|resumed)\b|恢复(?:活动|演出|原计划)|照常(?:举行|进行|开会)|(?:聚餐|活动|演出|会议|比赛)(?:已)?恢复/i;
const personalCancel =
  /\b(?:my|his|her)\s+(?:ticket|attendance|reservation|booking|participation|registration)\b|(?:取消|cancel).{0,12}(?:报名|预约|订票|订单|预订|提醒|请假|注册)/i;

export function parseNotices(text, base = {}, today = new Date()) {
  const fields = { ...base, status: base.status || 'scheduled' };
  const proposals = [],
    days = [],
    warnings = new Set();
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const current = (key) => proposals.findLast((p) => p.key === key && !p.pending)?.value ?? fields[key] ?? '';
  let first = true;
  let withdrawnPlace;
  const context = { period: '', stated: false };
  let differentEvent = false;
  // A quoted chat update can span several clauses. Strip only paired
  // quotation marks around the whole line, preserving quoted event names.
  text = cleanNotice(text).text.replace(/^[ \t]*(?:「([^「」\n]+)」|“([^“”\n]+)”|"([^"\n]+)")[ \t]*$/gm, '$1$2$3');
  for (const source of sentences(String(text ?? ''))) {
    const uncertain = tentative.test(source);
    for (let part of clauses(source)) {
      const initial = first;
      first = false;
      const correction = change.test(part);
      function offer(key, value, issue = '', revised = correction) {
        if (!value && key !== 'bring') return;
        if (key === 'title' && base.title && normalize(value) !== normalize(base.title)) differentEvent = true;
        const previous = String(base[key] ?? '');
        const conflict = 'Conflicting ' + key + ' values. Choose one.';
        const existing = proposals.filter((p) => p.key === key && (!p.pending || p.reason === conflict));
        let reason = issue || (uncertain ? 'This reads like a suggestion.' : '');
        if (issue) warnings.add(issue);
        if (!reason && existing.some((p) => p.value !== value)) {
          if (revised) {
            for (const old of existing) proposals.splice(proposals.indexOf(old), 1);
            warnings.delete(conflict);
          } else {
            reason = conflict;
            for (const old of existing) {
              old.pending = true;
              old.reason = reason;
            }
            warnings.add(reason);
          }
        }
        if (proposals.some((p) => p.key === key && p.value === value && p.reason === reason)) return;
        proposals.push({ key, value, previous, source, pending: !!reason, reason });
      }
      const explicit = /^(?:(?:event\s+)?(?:title|name)|event|活动名称|活动名|标题|活动|名称)\s*:\s*(.+)$/i.exec(
        part,
      );
      const note = /^(?:notes?|reminder|备注|说明|提示|注意事项)\s*:\s*(.+)$/i.exec(part);
      if (explicit || note) {
        offer(note ? 'notes' : 'title', (explicit || note)[1]);
        continue;
      }
      if (deadline.test(part)) {
        if (/\d|[点时]|今天|明天|后天|tomorrow|today/i.test(part))
          warnings.add('Check the event, date, meeting time and place.');
        continue;
      }
      if (zoneAbbreviation.test(part)) {
        warnings.add('Check the time zone offset.');
        continue;
      }
      if (personalArrival.test(part)) {
        warnings.add('A personal arrival message was ignored. The group time is unchanged.');
        continue;
      }
      if (readPacking(part, current, offer, (msg) => warnings.add(msg))) continue;
      if (vagueChange.test(part) || incompleteChange.test(part)) {
        warnings.add('Check the event, date, meeting time and place.');
        continue;
      }
      if (unavailablePlace.test(part) ||
          (negative.test(part) && current('place') && normalize(part).includes(normalize(current('place'))))) {
        withdrawnPlace = current('place');
        continue;
      }
      if (
        negative.test(part) ||
        unchanged.test(part) ||
        personalCancel.test(part) ||
        /不是|不在|没有取消|并非取消|取消不了|没说要取消/.test(part)
      )
        continue;
      if (reinstated.test(part)) {
        offer('status', 'scheduled', '', true);
        continue;
      }
      if (cancelled.test(part)) {
        const uncertainCancel = /(?:吗|吧|呢)$|取消与否|(?:是否|会不会|可能|考虑|计划).{0,10}取消/i.test(part);
        offer('status', 'cancelled', uncertainCancel ? 'Confirm whether this event is cancelled.' : '', true);
        continue;
      }
      part = readZone(part, offer);
      const priorDate = current('date');
      const shifted = rescheduled.test(part);
      const priorMeet = current('meet');
      const priorStart = current('start');
      // Preserve names like "Sunday Sketch" when a separate calendar date follows.
      const namedEvent =
        initial &&
        /^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) [A-Z][\w' -]*$/.test(part) &&
        new RegExp('\\b' + monthName + '\\s+\\d{1,2}\\b', 'i').test(text);
      if (namedEvent) {
        offer('title', part);
        continue;
      }
      part = readDates(part, now, base, offer, days);
      if (priorDate && priorDate !== current('date')) {
        context.period = '';
        context.stated = false;
      }
      // An uncertain time must not set the implied daypart for subsequent facts.
      const periods = uncertain ? { ...context } : context;
      part = clean(readTimes(part, current, offer, (msg) => warnings.add(msg), periods));
      if (shifted && priorDate === current('date') && priorMeet === current('meet') && priorStart === current('start')) {
        warnings.add('Check whether the event is still scheduled.');
        continue;
      }
      if (!part) continue;
      const place = readPlace(part);
      if (place) {
        const choices = place.split(/\s+or\s+|或者|或是|或/i);
        for (const option of choices)
          offer(
            'place',
            clean(option),
            choices.length > 1 ? 'Choose a meeting place.' : '',
            correction || /\bto\b/i.test(part),
          );
      } else if ((initial || (!base.title && /^(?:一起|去看|我们去)/.test(part))) && !uncertain) {
        const title = clean(
          part
            .replace(
              /^(?:晚上|下午|早上|上午|中午)?\s*(?:一起|我们)?\s*(?:有个|有一个|去看(?!展)|去(?=看展)|去参加|去听|看(?!展)|参加|let['’]s (?:go (?:to |see )?|see ))?\s*/i,
              '',
            )
            .replace(/\s+(?:at|on|from)$/i, ''),
        );
        if (
          title &&
          !correction &&
          (!base.title ||
            !/^(?:(?:活动|演出|聚会|会议)?(?:时间|地点|开始|开场|开演|见面|集合)|演出|活动|show|concert)$/i.test(
              title,
            )) &&
          (!base.title ||
            /\d{1,2}\s*月|明天|明晚|明早|今天|周[一二三四五六日天]|星期|\b(?:today|tomorrow|tonight)\b|\d{1,2}[-/:]\d{1,2}/i.test(
              text,
            )) &&
          !/^(?:出发时间|出发地点|收到|我们|好的|一起|大家|另外|原定|还是|在|开场|开始|开赛|开饭|明早|时间|地点|\b(?:at|tomorrow|ok|thanks|the (?:event|meeting|show|start|concert|gathering)|same|it's|still|please)\b)/i.test(
            title,
          ) &&
          !/^(?:(?:when|where|meet(?:ing)?|date|time|starts?|showtime|at|on|from|venue|place|zone|timezone|let['’]s|we)\b|集合|时间|开演|日期|改到|推迟|提前)/i.test(
            title,
          ) &&
          title.length <= 100 &&
          (title !== part || /\d|今天|明天|后天|集合|碰头|\bmeet\b/i.test(text))
        )
          offer('title', title);
      }
    }
  }
  if (withdrawnPlace !== undefined && (!withdrawnPlace || normalize(current('place')) === normalize(withdrawnPlace)))
    warnings.add('Check the event, date, meeting time and place.');
  if (unsettled.test(text)) warnings.add('Check whether the event is still scheduled.');
  const dates = proposals.filter((p) => p.key === 'date');
  for (const { day, date, offer } of days) {
    if (!dates.length) offer('date', date);
    for (const entry of dates) {
      if (validDate(entry.value) && new Date(entry.value + 'T00:00Z').getUTCDay() !== day) {
        entry.pending = true;
        entry.reason = 'The weekday does not match the date. Confirm the date.';
        warnings.add(entry.reason);
      }
    }
  }
  for (const p of proposals) if (!p.pending) fields[p.key] = p.value;
  return { fields, proposals, warnings: [...warnings], differentEvent };
}
