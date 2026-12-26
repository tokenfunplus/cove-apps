// All sounds come from the installed package. Cove's sandbox requires anonymous
// media requests before connecting an element to the Web Audio graph.
globalThis.PaperSound = function createSound(blocked, store) {
  let context,
    gate,
    lease,
    track,
    switchAt = 0,
    active = false,
    cueArmed = false;
  const channels = [];
  function createChannel(loop) {
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.preload = "auto";
    audio.loop = loop;
    const gain = context.createGain();
    gain.gain.value = 0;
    context.createMediaElementSource(audio).connect(gain).connect(gate);
    return { audio, gain, desired: 0, playing: false, aligned: false };
  }
  function load(scene) {
    track = scene;
    channels.slice(0, 2).forEach(({ audio }, i) => {
      audio.src = "audio/" + PaperScenes.names[scene] + (i ? "-foley" : "") + ".mp3";
    });
  }
  function unlock(scene) {
    if (!context) {
      context = new AudioContext();
      gate = context.createGain();
      gate.gain.value = 0;
      gate.connect(context.destination);
      context.onstatechange = () => {
        if (context.state !== "running") stop();
      };
      channels.push(createChannel(true), createChannel(false), createChannel(false));
      channels[2].audio.src = "audio/return.mp3";
      load(scene);
    }
    if (context.state !== "running") context.resume().catch(blocked);
  }
  function play(channel, target) {
    const { audio } = channel;
    if (audio.loop) {
      // Seek once on entry or handoff. Let the decoder join each loop on
      // its own sample clock, even when the next scene has a different length.
      if (channel.aligned) return;
      const duration = audio.duration;
      if (audio.readyState >= 1 && Number.isFinite(duration) && duration > 0) {
        audio.currentTime = target % duration;
        channel.aligned = true;
      }
    } else if (!channel.playing || (audio.readyState >= 2 && Math.abs(audio.currentTime - target) > 0.55)) {
      audio.currentTime = target;
    }
    // Some browsers need play() before the metadata arrives. Keep that
    // channel silent until the first frame with a known loop length.
    if (!channel.playing) {
      channel.playing = true;
      audio.play().catch((error) => {
        if (error.name !== "AbortError" && channel.playing) {
          channel.playing = false;
          channel.aligned = false;
          blocked();
        }
      });
    }
  }
  function silence() {
    for (const channel of channels) {
      channel.playing = false;
      channel.aligned = false;
      channel.gain.gain.cancelScheduledValues(0);
      channel.gain.gain.value = 0;
      channel.desired = 0;
      channel.audio.pause();
    }
    switchAt = 0;
    active = false;
  }
  function release(id) {
    // Closing a window can tear down its SQL bridge first. Expiry covers it.
    store.releaseAudio(id).catch(() => {});
  }
  function stop() {
    cueArmed = false;
    if (!lease) return;
    gate.gain.cancelScheduledValues(0);
    gate.gain.value = 0;
    silence();
    if (lease.owned) release(lease.id);
    lease = undefined;
  }
  async function renew(ticket, displayed) {
    ticket.pending = true;
    // The audio thread can outlive a frozen renderer. Set a hard cutoff on
    // that thread, measured from before the request, safely before SQL expiry.
    const lifetime = store.leaseSeconds - 0.4;
    const cutoff = context.currentTime + lifetime;
    const expires = performance.now() + lifetime * 1000;
    const granted = await store.claimAudio(ticket.id, displayed).catch(() => false);
    if (ticket !== lease) {
      if (granted) release(ticket.id);
      return;
    }
    ticket.pending = false;
    ticket.retry = performance.now() + 500;
    if (!granted || performance.now() >= expires || context.currentTime >= cutoff) {
      if (ticket.owned || granted) {
        ticket.owned = true;
        stop();
      }
      return;
    }
    ticket.owned = true;
    ticket.expires = expires;
    ticket.cutoff = cutoff;
    gate.gain.cancelScheduledValues(0);
    gate.gain.setValueAtTime(1, context.currentTime);
    gate.gain.setValueAtTime(0, cutoff);
  }
  function ownsAudio(displayed) {
    // A new id for every listening interval keeps late releases from
    // silencing a newer interval after a quick pause and resume.
    lease ??= { id: crypto.getRandomValues(new Uint32Array(4)).join("-"), retry: 0 };
    if (!lease.pending && performance.now() >= lease.retry) renew(lease, displayed);
    return lease.owned && performance.now() < lease.expires && context.currentTime < lease.cutoff;
  }
  function level(channel, value) {
    if (channel.desired === value) return;
    const entering = channel.audio.loop && channel.desired === 0;
    channel.desired = value;
    channel.gain.gain.setTargetAtTime(value, context.currentTime, entering ? 0.32 : 0.055);
  }
  function sync(state, now, position, displayed) {
    const { phase, paused, muted, music, ambience, returnCue, volume, scene, skipped } = state;
    const ending = phase === "closing";
    const remaining = PaperTimer.remaining(state, now) / 1000;
    const elapsed = state.duration / 1000 - remaining;
    // A cue-only timer needs the shared output just before the end, not
    // throughout a long silent break.
    const cueWindow = returnCue && (ending ? elapsed < 3 : remaining <= 1.5);
    const audible =
      !paused && !muted && volume > 0 && (music || ambience || cueWindow) && !skipped && (phase === "rest" || ending);
    // Allow the score to continue across the transition into the six-second
    // closing, even while another view commits that transition.
    if (!audible || now >= state.deadline + (ending ? 0 : 6000)) {
      stop();
      return;
    }
    if (!context || context.state !== "running") {
      stop();
      blocked();
      return;
    }
    if (!ownsAudio(displayed)) {
      cueArmed = false;
      if (active) silence();
      return;
    }
    // Ease both stems out before replacing their sources. A fast sequence
    // of scene picks only loads the latest selection after the fade.
    if (active && track !== scene) {
      if (!switchAt) {
        switchAt = context.currentTime + 0.275;
        for (const channel of channels) level(channel, 0);
      }
      if (context.currentTime < switchAt) return;
    }
    switchAt = 0;
    if (track !== scene) {
      silence();
      load(scene);
    }
    const [score, foley, cue] = channels;
    const master = volume / 100;
    // Only the view that heard the end of this rest may chime. Never
    // replay the cue on reopen, late permission, or a mid-close resume.
    if (!ending) cueArmed = !!cueWindow;
    else if (cueArmed) {
      cueArmed = false;
      if (cueWindow && elapsed < 0.65) play(cue, 0);
    }
    level(cue, cueWindow && ending && cue.playing ? master * 0.78 : 0);
    // Let the last phrase trail off; no new music begins as the sheets close.
    const fade = ending ? Math.max(0, 1 - elapsed / 2.1) : 1;
    if (music && !ending) play(score, elapsed);
    const mix = [3, 8, 9].includes(scene) ? 0.55 : 0.66;
    level(score, music && score.aligned ? master * mix * fade : 0);
    let foleyLevel = 0;
    if (ambience) {
      // The middle twelve seconds contain only landscape ambience, so longer
      // breaks can repeat it without replaying the opening or closing sounds.
      const repeat = !ending && state.duration > 20000;
      let offset = ending ? position : 4 + elapsed;
      if (repeat && offset >= 24) offset = 12 + ((offset - 24) % 12);
      // Dip only before a seek. A normal 20-second rest plays straight through.
      if (!repeat || Math.min(24 - offset, remaining) > 0.25) {
        // Keep the paper rustle behind the first and last notes. Let the
        // quieter landscape rise gently as the last sheets slide away.
        const landscape = ending ? 0 : Math.max(0, Math.min(1, (elapsed - 6) / 3));
        foleyLevel = master * (music ? 0.21 * (1 + landscape) : 0.63);
      }
      play(foley, offset);
    }
    level(foley, foleyLevel);
    active = true;
  }
  return { unlock, sync, stop };
};
