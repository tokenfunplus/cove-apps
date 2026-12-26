// Public instants are epoch milliseconds. Internally all spans are half-open
// intervals of integer minutes, so a call can end exactly at closing time.
(() => {
  "use strict";
  const MIN = 60000, DAY = 1440;
  const dayStart = minute => Math.floor(minute / DAY) * DAY;
  const iso = minute => new Date(minute * MIN).toISOString().slice(0, 10);
  const formatters = new Map(), days = new Map(), preferences = new Map(), results = new Map();

  function remember(map, limit, key, create) {
    if (map.has(key)) return map.get(key);
    const value = create();
    if (map.size >= limit) map.delete(map.keys().next().value);
    map.set(key, value);
    return value;
  }

  function midnight(date) {
    const ms = Date.parse(date + "T00:00:00Z");
    if (!Number.isFinite(ms) || iso(ms / MIN) !== date) throw new RangeError("Invalid date");
    return ms / MIN;
  }

  function addDays(date, count) {
    return iso(midnight(date) + count * DAY);
  }

  function offsetAt(minute, zone) {
    const formatter = remember(formatters, 64, zone, () => new Intl.DateTimeFormat("en-US", {
      timeZone: zone, year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hourCycle: "h23",
    }));
    const local = {};
    for (const part of formatter.formatToParts(minute * MIN)) local[part.type] = Number(part.value);
    const wall = new Date(0);
    wall.setUTCFullYear(local.year, local.month - 1, local.day);
    wall.setUTCHours(local.hour % 24, local.minute);
    return wall.getTime() / MIN - minute;
  }

  // Cache UTC days by zone. Find the precise minute of an offset change
  // without assuming it occurs at 02:00 or that it is exactly one hour.
  function segments(day, zone) {
    return remember(days, 1024, zone + "/" + day, () => {
      const end = day + DAY, list = [];
      let start = day, offset = offsetAt(day, zone);
      for (let probe = day + 360; probe <= end; probe += 360) {
        const last = Math.min(probe, end - 1);
        const after = offsetAt(last, zone);
        if (after === offset) continue;
        let lo = start, hi = last;
        while (lo + 1 < hi) {
          const mid = Math.floor((lo + hi) / 2);
          if (offsetAt(mid, zone) === offset) lo = mid;
          else hi = mid;
        }
        list.push([start, hi, offset]);
        start = hi;
        offset = after;
      }
      list.push([start, end, offset]);
      return list;
    });
  }

  function parts(ms, zone) {
    if (!Number.isFinite(ms)) throw new RangeError("Invalid instant");
    const utc = Math.floor(ms / MIN);
    const offset = segments(dayStart(utc), zone).find(span => utc < span[1])[2];
    const local = utc + offset;
    return { date: iso(local), minute: local - dayStart(local), offset };
  }

  // Map a local interval through all offset segments it touches. Overlapping
  // wall times produce both physical occurrences. Missing minutes produce none.
  function wallSpans(date, minute, length, zone) {
    if (!Number.isInteger(minute) || minute < 0 || minute >= DAY) throw new RangeError("Invalid local minute");
    const first = midnight(date) + minute, spans = [];
    for (let day = dayStart(first) - DAY; day < first + length + DAY; day += DAY) {
      for (const [a, b, offset] of segments(day, zone)) {
        const start = Math.max(a, first - offset), end = Math.min(b, first + length - offset);
        if (start < end) spans.push([start, end, offset]);
      }
    }
    return spans;
  }

  function resolve(date, minute, zone) {
    return wallSpans(date, minute, 1, zone).map(([start]) => start * MIN);
  }

  function nextValid(date, minute, zone) {
    const spans = wallSpans(date, minute, 2 * DAY, zone);
    let first = null, earliest = Infinity;
    for (const [start, , offset] of spans) {
      if (start + offset < earliest) {
        first = start * MIN;
        earliest = start + offset;
      }
    }
    return first;
  }

  function append(spans, start, end) {
    if (start >= end) return;
    const last = spans[spans.length - 1];
    if (last && last[1] === start) last[1] = end;
    else spans.push([start, end]);
  }

  // A daily interval is expressed on each city's wall clock. Join adjacent
  // physical pieces across midnight and DST only if no forbidden minute intervenes.
  function callHours(day, { zone, hours }) {
    const [open, close] = hours;
    if (!Number.isInteger(open) || open < 0 || open >= DAY ||
        !Number.isInteger(close) || close < 0 || close > DAY || open === close)
      throw new RangeError("Invalid call hours");
    return remember(preferences, 256, [day, zone, open, close].join("/"), () => {
      const length = close > open ? close - open : DAY + close - open;
      const spans = [];
      // Include nearby intervals for early/late feedback, even on a skipped date.
      for (let d = day - 2 * DAY; d < day + 4 * DAY; d += DAY) {
        for (const [a, b, offset] of segments(d, zone)) {
          const first = dayStart(a + offset - open) + open - offset;
          for (let t = first; t < b; t += DAY) append(spans, Math.max(t, a), Math.min(t + length, b));
        }
      }
      return spans;
    });
  }

  function check(ms, duration, cities) {
    const start = Math.floor(ms / MIN), end = start + duration;
    const conflicts = [];
    let set = 0, shorter = duration;
    cities.forEach((city, index) => {
      if (!city.hours) return;
      set++;
      let remaining = 0, best = Infinity, issue;
      for (const [a, b] of callHours(dayStart(start), city)) {
        const early = Math.max(0, a - start), late = Math.max(0, end - b);
        if (start >= a && start < b) {
          remaining = b - start;
          issue = { index, early, late };
          break;
        }
        if (early + late <= best) {
          best = early + late;
          issue = { index, early, late };
        }
      }
      shorter = Math.min(shorter, remaining);
      if (issue.early || issue.late) conflicts.push(issue);
    });
    return { set, conflicts, shorter };
  }

  function intersect(left, right) {
    const overlap = [];
    for (let i = 0, j = 0; i < left.length && j < right.length;) {
      const [a, b] = left[i], [c, d] = right[j];
      append(overlap, Math.max(a, c), Math.min(b, d));
      if (b < d) i++;
      else j++;
    }
    return overlap;
  }

  // Include calls ending tomorrow. Only the start must be on the reference
  // date. Return inclusive start ranges, including [t,t] for a single fit.
  function windows(date, referenceZone, duration, cities) {
    const key = JSON.stringify([date, referenceZone, duration, cities.map(c => [c.zone, c.hours])]);
    return remember(results, 96, key, () => {
      const day = midnight(date), ranges = [];
      let longest = 0, at = null;
      let shared = [[day - DAY, day + 3 * DAY]];
      for (const city of cities) {
        if (city.hours) shared = intersect(shared, callHours(day, city));
      }
      const starts = [];
      for (const [a, b] of wallSpans(date, 0, DAY, referenceZone)) append(starts, a, b);
      for (const [a, b] of starts) {
        for (const [open, close] of shared) {
          const start = Math.max(a, open);
          if (start >= b || start >= close) continue;
          const available = Math.min(duration, close - start);
          if (available > longest) {
            longest = available;
            at = start * MIN;
          }
          const last = Math.min(b - 1, close - duration);
          if (start <= last) ranges.push([start * MIN, last * MIN]);
        }
      }
      return { ranges, longest, at };
    });
  }

  globalThis.HourTime = Object.freeze({ parts, resolve, nextValid, addDays, check, windows });
})();
