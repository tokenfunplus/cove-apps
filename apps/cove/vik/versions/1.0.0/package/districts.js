import { coast } from './peninsula.js';
import { seaShore } from './strand.js';
// Keep the two vertical layers separate above the lake. The margin keeps
// a rider following a winding trail from restarting the score at each bend.
export const districts = {
  valley: { name: 'Vik Valley', track: './pasture.mp3' },
  ice: { name: 'Nordhorn Range', track: './nordhorn.mp3' },
  basin: { name: 'Northern Basin', track: './orra.mp3' },
  coast: { name: 'Volcanic Peninsula', track: './nordhorn.mp3' },
  sky: { name: 'Cloud Sea', track: './askholm.mp3' },
};

export function districtAt(p, previous) {
  if (p.inVault) return 'ice';
  if (p.island) return 'sky';
  if (coast(p.x, p.z) > (previous === 'coast' ? 0.36 : 0.52)) return 'coast';
  const beyond = previous === 'basin' || previous === 'sky';
  if (p.z < -1495 + (beyond ? 20 : -20)) {
    const high = p.y > (previous === 'sky' ? 247 : 286);
    return high && Math.hypot(p.x - 440, p.z + 1815) < (previous === 'sky' ? 441 : 398) ? 'sky' : 'basin';
  }
  return p.z < -770 + (previous === 'ice' ? 25 : -25) ? 'ice' : 'valley';
}

// Use the same bands in the destination list, but only for sites the
// existing discovery rules have already put in the atlas.
export function siteDistrict(site, island) {
  return districtAt({ x: site[1], z: site[2], island });
}

// Select the water music independently so atlas labels and inland lakes
// keep their local districts, including when flying over the shore.
export function musicAt(p, district = districtAt(p, p.district)) {
  const afloat = p.swimming || p.depth > 0 || p.boat?.mode === 'rowing';
  if (!afloat || p.room || p.inVault || p.island) return district;
  return seaShore(p.x, p.z, p.y) || coast(p.x, p.z) > 0.14 ? 'ocean' : district;
}

export function regionalMusic(ctx, createTrack, play) {
  // Reuse two media elements and their Web Audio nodes. An inactive slot
  // keeps no URL or decoder. Only a playback offset survives a return trip.
  const slots = [];
  const offsets = new Map();
  const full = Math.PI / 2;
  const duration = 4.6;
  let lead = null;
  let retiring = false;

  function unload(slot) {
    const { clip, id } = slot;
    clip.pause();
    offsets.set(id, clip.currentTime);
    clip.removeAttribute('src');
    clip.load();
    slot.id = null;
  }

  function angle(slot, now) {
    const t = Math.min(1, (now - slot.since) / slot.span);
    return slot.from + (slot.to - slot.from) * t;
  }

  function fade(next, now, span) {
    lead = next;
    for (const slot of slots) {
      if (!slot.id) continue;
      slot.from = angle(slot, now);
      slot.to = slot === next ? full : 0;
      slot.since = now;
      slot.span = span;
      const param = slot.level.gain;
      param.cancelScheduledValues(now);
      param.setValueAtTime(Math.sin(slot.from), now);
      for (let i = 1; i <= 20; i++) {
        const end = now + (span * i) / 20;
        param.linearRampToValueAtTime(Math.sin(angle(slot, end)), end);
      }
    }
  }

  function update(id) {
    const now = ctx.currentTime;
    for (const slot of slots) {
      if (slot.id && slot.id !== id && slot !== lead && !angle(slot, now)) unload(slot);
    }

    let next = slots.find((slot) => slot.id === id);
    if (!next) {
      const track = id === 'ocean' ? './tidewater.mp3' : districts[id].track;
      next = slots.find((slot) => !slot.id);
      if (!next && slots.length < 2) {
        next = { ...createTrack(track) };
        slots.push(next);
      } else if (next) {
        next.clip.src = track;
      } else {
        // A third destination arrived mid-crossfade. Finish on the louder
        // side first. The next tick always uses the latest destination.
        if (!retiring) {
          const [a, b] = slots;
          fade(angle(a, now) >= angle(b, now) ? a : b, now, 0.12);
          retiring = true;
        }
        return;
      }
      const start = lead ? 0 : full;
      Object.assign(next, { id, from: start, to: start, since: now, span: 1 });
      next.level.gain.cancelScheduledValues(now);
      next.level.gain.setValueAtTime(Math.sin(start), now);
      if (offsets.has(id)) next.clip.currentTime = offsets.get(id);
      play(next.clip);
      if (!lead) lead = next;
    }
    // Keep the previous score audible until the new decoder has samples.
    if (next !== lead && next.clip.readyState >= 3 && !next.clip.paused) fade(next, now, duration);
    retiring = false;
  }
  return {
    update,
    resume(id) {
      for (const slot of slots) if (slot.id && slot.clip.paused) play(slot.clip);
      update(id);
    },
    get paused() {
      return !lead || lead.clip.paused;
    },
    pause() {
      for (const slot of slots) if (slot.id) slot.clip.pause();
    },
  };
}
