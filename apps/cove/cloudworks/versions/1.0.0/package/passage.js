// Short, deterministic visualization of the air crossing the ridge. This
// timeline never changes the hourly measurements or the two saved experiments.
const limit = (x) => Math.min(1, Math.max(0, x));
export function ease(from, to, x) {
  const p = limit((x - from) / (to - from));
  return p * p * (3 - 2 * p);
}
export const crossing = 5.2;
export const rate = (c) => 1 + (c.speed - 5) * 0.045;
export function altitude(c, q) {
  const lift = 0.59 + c.height * 0.00528 - Math.max(0, c.height - 490) * 0.00443;
  return 1.79 + lift * ease(-4.85, -0.14, q) - (lift - 0.38) * ease(0.16, 4.72, q);
}
export function passage(c, result, seconds) {
  const time = Math.max(0, seconds) * rate(c);
  const q = Math.min(4.4, -4.51 + time * 1.666);
  const front = result[c.wind === 1 ? 'west' : 'east'];
  const cover = Math.sqrt(front.cloud / 100);
  const build = ease(-4.47, -2.22, q);
  const dry = ease(0.02, 4.05, q);
  return {
    wind: c.wind,
    x: q * c.wind,
    y: altitude(c, q),
    opacity: cover * ease(-4.45, -2.52, q) * (1 - dry),
    rain: front.rain + front.snow > 0 ? ease(-3.07, -2.04, q) * (1 - ease(-1.42, -0.14, q)) : 0,
    build,
    dry,
    q,
  };
}

// The following air feeds a standing cloud above the windward slope. The
// leading parcel continues across the peak and breaks into sunlit wisps.
export function hillside(c, result, seconds, previous) {
  const time = seconds * rate(c);
  const front = c.wind === 1 ? 0 : 1;
  const old = previous && c.wind !== previous.c.wind ? previous.result : null;
  const bank = ease(1.02, 2.35, time);
  const rain = ease(0.98, 1.83, time);
  const linger = 1 - ease(0, 0.94, time);
  const lead = passage(c, result, seconds);
  const sides = ['west', 'east'].map((name, i) => {
    const site = result[name];
    const on = i === front ? bank : ease(2.85, 4.26, time);
    const fall = site.rain + site.snow === 0 ? 0 : i === front ? rain : ease(3.43, 4.61, time);
    const cover = site.cloud * 0.01;
    const remnant = old ? old[name].cloud * 0.01 * linger : 0;
    return {
      cover: cover * on,
      shade: Math.max(
        remnant,
        cover * on,
        lead.opacity * (i === front ? 1 - ease(-1.35, 0, lead.q) : 0.29 * ease(-0.75, 1.05, lead.q)),
      ),
      fall: Math.max(fall, i === front ? lead.rain : 0),
      remnant,
      depth: i === front ? ease(0.99, 1.95, time) : ease(3.48, 4.65, time),
    };
  });
  return { time, lead, sides, front, linger };
}

// Preview values always describe the whole hour. During playback each
// station integrates water only after precipitation reaches its ground.
export function reading(weather, index, p, flow, startTime = 0) {
  const side = flow?.sides[index];
  const arrival = flow ? Math.max(0, ((index === flow.front ? 1.56 : 4.02) - startTime) / crossing) : 0.4;
  const stage = limit((p - arrival) / (1 - arrival));
  const cloud = side ? Math.max(side.cover, side.remnant) : 0.01 * weather.cloud * limit((p - 0.14) * 3.4);
  return {
    water: ((weather.snow || weather.rain) * stage).toFixed(1),
    cloud: Math.round(cloud * 100) + '%',
    fog: Math.round(weather.fog * limit((p - 0.14) * 3.4)) + '%',
  };
}
