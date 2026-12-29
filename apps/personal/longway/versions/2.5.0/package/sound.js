// Two independent switches. Nothing creates an audio device or starts a song
// until the listener asks. All environmental sounds share one small noise loop.
window.trailSound = (() => {
  const titles = [
    'Follow the trail',
    'Windward',
    'Turning Tides',
    'Lantern Song',
    'Last Embers',
    'Tea for Two',
    'Under the Caps',
    'Ribbons Aloft',
    'Meridian',
  ]
  const files = [
    '',
    'windward.mp3',
    'tides.mp3',
    'lanterns.mp3',
    'embers.mp3',
    'kettle.mp3',
    'glow.mp3',
    'ribbons.mp3',
    'meridian.mp3',
  ]
  let song,
    fading,
    state,
    sky,
    outgoing = 1,
    fade = 1,
    busy = false,
    failed = 0
  // A long stay moves through related pieces. A new soundscape starts
  // with its own theme. Manual selection always loops the chosen track.
  const themes = [1, 1, 2, 1, 2, 3, 3, 1, 3, 2, 5, 6, 7, 8]
  const sets = [
    [],
    [1, 5, 7, 2],
    [2, 6, 1, 5],
    [3, 8, 5, 1],
    [4, 6, 8, 3],
    [5, 1, 2, 3],
    [6, 8, 4, 2],
    [7, 1, 5, 3],
    [8, 6, 3, 4],
  ]
  let base = 0,
    position = 0
  function theme(s, climate) {
    if (s.camp) return 4
    if (s.current === 11 || s.current === 13) return themes[s.current]
    if (climate?.night > 0.55) return 4
    return themes[s.current] || 1
  }
  function selection(s, climate) {
    if (s.score && files[s.score]) return s.score
    const key = theme(s, climate)
    return sets[key][key === base ? position : 0]
  }
  function follow(s, climate) {
    const next = s.score ? 0 : theme(s, climate)
    if (next !== base) {
      base = next
      position = 0
      failed = 0
    }
    if (!base || !song || busy || failed || song.index !== selection(s, climate)) return
    // Keep loop enabled as a fallback when the next asset is slow to decode.
    if (song.duration > 8 && song.duration - song.currentTime <= 3.6)
      position = (position + 1) % sets[base].length
  }
  let lowered = false,
    blend = 1
  function duck(value) {
    if (value === lowered) return
    lowered = value
    if (bus) bus.gain.setTargetAtTime(value ? 0.28 : 1, ctx.currentTime, 0.18)
  }
  function volume() {
    if (song) song.volume = blend * (state.volume / 100) * Math.sin((fade * Math.PI) / 2)
    if (fading) fading.volume = blend * ((outgoing * state.volume) / 100) * Math.cos((fade * Math.PI) / 2)
  }
  async function change() {
    const index = selection(state, sky)
    if (busy || hidden || (song?.index === index && !song.paused)) return
    busy = true
    const incoming = new Audio(files[index])
    incoming.loop = true
    incoming.index = index
    incoming.volume = 0
    try {
      await incoming.play()
      if (hidden || !sound.music) {
        incoming.pause()
        return
      }
      // During a fast second switch keep the louder side of the blend.
      // Dropping both previous tracks can make a silent gap.
      const prior = outgoing * Math.cos((fade * Math.PI) / 2)
      const latest = Math.sin((fade * Math.PI) / 2)
      if (fading && prior > latest) {
        song?.pause()
        outgoing = prior
      } else {
        fading?.pause()
        outgoing = latest
        fading = song
      }
      song = incoming
      fade = 0
      failed = 0
      volume()
    } finally {
      busy = false
    }
  }
  function music(s, climate, dt) {
    state = s
    sky = climate
    if (!sound.music || hidden) return
    follow(s, climate)
    const target = lowered ? 0.19 : 1
    blend += (target - blend) * Math.min(1, dt * (lowered ? 8 : 2.8))
    if (Math.abs(blend - target) < 0.001) blend = target
    const current = selection(s, climate)
    if (current !== song?.index && current !== failed && !busy)
      change().catch(() => {
        if (hidden) return
        failed = current
        if (!song) sound.music = false
      })
    if (fade < 1) {
      fade = Math.min(1, fade + dt / (fading ? 3.4 : 0.9))
      volume()
      if (fade === 1) {
        fading?.pause()
        fading = null
      }
    } else if (song && Math.abs(song.volume - blend * (state.volume / 100)) > 1e-7) volume()
  }
  let ctx,
    bus,
    noise,
    beds,
    hidden = false
  let step,
    nextBed = 0,
    nextBird = 0,
    nextPop = 0,
    nextDrop = 0
  const random = (a, b) => a + (b - a) * Math.random()
  const route = (node, pan) => {
    if (!pan || !ctx.createStereoPanner) return node.connect(bus)
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    node.connect(stereo).connect(bus)
  }

  function filtered(type, hz, q, pan) {
    const source = ctx.createBufferSource(),
      eq = ctx.createBiquadFilter()
    source.buffer = noise
    source.loop = true
    eq.type = type
    eq.frequency.value = hz
    eq.Q.value = q
    const level = ctx.createGain()
    level.gain.value = 0
    source.connect(eq).connect(level)
    route(level, pan)
    return { source, eq, level: level.gain }
  }
  function build() {
    ctx = new AudioContext()
    bus = ctx.createGain()
    bus.gain.value = 0
    bus.connect(ctx.destination)
    noise = ctx.createBuffer(2, 4 * ctx.sampleRate, ctx.sampleRate)
    for (let i = 0; i < 2; i++) {
      const samples = noise.getChannelData(i)
      for (let j = 0; j < samples.length; j++) samples[j] = 2 * Math.random() - 1
    }
    beds = [
      filtered('lowpass', 340, -3, 0), // wind against the path
      filtered('bandpass', 980, 0.8, 0), // canopy
      filtered('lowpass', 5300, -2, 0), // showers
      filtered('lowpass', 740, -2, 0), // surf
      filtered('bandpass', 415, 0.6, 0.19), // coals
    ]
    for (const bed of beds) bed.source.start(0, random(0, 4))
  }

  function envelope(source, volume, at, peak, length, attack = 0.006) {
    volume.setValueAtTime(0, at)
    volume.linearRampToValueAtTime(peak, at + attack)
    volume.exponentialRampToValueAtTime(0.00001, at + length)
    if (source.buffer) source.start(at, random(0, 3.9))
    else source.start(at)
    source.stop(at + length + 0.01)
  }
  function rustle(at, hz, q, pan, peak, length, attack) {
    const { source, level } = filtered('bandpass', hz, q, pan)
    envelope(source, level, at, peak, length, attack)
  }
  function footfall(at, sign, region, wet) {
    const pan = sign * 0.18,
      snow = region === 6
    // Heel, toe, and the finer scatter of loose grit. Softer snow and a
    // second layer on wet ground keep the same gait across regions.
    rustle(at, random(107, 147), 1.1, pan, random(0.38, 0.56), 0.21, 0.012)
    rustle(at + 0.019, random(380, 730), 0.78, pan, snow ? 0.12 : 0.19, 0.245, 0.02)
    rustle(at + random(0.026, 0.061), snow ? 1510 : 2510, 1.26, pan, random(0.045, 0.082), 0.198, 0.031)
    if (wet > 0.16) rustle(at + 0.028, 3650, 0.78, pan, 0.093 * wet, 0.26, 0.034)
    if (sign === 1 && !snow) rustle(at + 0.055, random(580, 810), 3, 0.29, 0.17, 0.073, 0.004)
  }
  function call(at, pan, hz, length, peak, end) {
    const wave = ctx.createOscillator(),
      level = ctx.createGain()
    wave.frequency.setValueAtTime(0.86 * hz, at)
    wave.frequency.exponentialRampToValueAtTime(hz, at + length * 0.28)
    wave.frequency.exponentialRampToValueAtTime(end * hz, at + length)
    wave.connect(level)
    route(level, pan)
    envelope(wave, level.gain, at, peak, length, length * 0.22)
  }
  function flock(at, region, night) {
    const pan = random(-0.85, 0.85)
    if (region === 11) {
      // Drops patter from cap to cap.
      for (let i = 0; i < 3; i++)
        rustle(at + i * 0.31, 1900 - i * 340, 9, pan * (1 - i * 0.4), 0.054, 0.19, 0.007)
    } else if (region === 13) {
      rustle(at, 720, 3, pan, 0.018, 3.2, 1.12)
    } else if (region === 12 && night <= 0.5 && Math.random() < 0.45) {
      // A distant balloon burner.
      rustle(at, 280, 0.55, pan, 0.087, 2.25, 0.36)
    } else if (night > 0.5) {
      const f = random(3670, 4040)
      for (let i = 0; i < 7; i++) rustle(at + i * 0.069, f, 26, pan, 0.046, 0.061, 0.015)
    } else if (region === 2 || region === 9) {
      call(at, pan, random(880, 1140), 0.52, 0.01, 0.54)
    } else {
      const f = random(1960, 2810),
        count = Math.floor(random(1, 4))
      call(at, pan, f, 0.128, 0.009, 0.63)
      for (let i = 0; i < count; i++) {
        call(at + 0.181 + i * 0.123, pan, f * random(1.02, 1.21), 0.096, random(0.004, 0.008), 0.87)
      }
    }
  }

  function tick(s, climate, speed, dt) {
    music(s, climate, dt)
    if (!sound.nature || hidden || !climate || ctx.state !== 'running') return
    const now = ctx.currentTime
    const wet = climate.snow ? 0 : climate.weather
    const n = Math.floor(s.meters / 0.68)
    // Do not replay a backlog of steps when the page wakes or the app reloads.
    if (speed > 0 && !s.camp && dt < 0.5 && n === step + 1) footfall(now, n % 2 ? 1 : -1, s.current, wet)
    step = n
    if (now >= nextBed) {
      nextBed = now + 0.14
      const wind = 0.5 + 0.26 * Math.sin(0.565 * now) + 0.24 * Math.sin(0.916 * now + 1)
      beds[0].eq.frequency.setTargetAtTime(230 + 193 * wind, now, 0.4)
      const coast = s.current === 2 || s.current === 9,
        fen = s.current === 4
      const canopy = [1, 3, 8, 10, 11].includes(s.current)
      const sea = 0.51 + 0.45 * Math.sin(now * 0.83 + 0.27 * Math.sin(now * 0.56))
      const levels = [
        (0.093 + 0.062 * wind) * (climate.snow ? 1.23 : 1),
        (0.007 + 0.022 * wind) * (canopy ? 1.92 : 0.76),
        0.058 * wet,
        coast ? 0.043 + 0.123 * sea : fen ? 0.029 : 0,
        s.camp ? 0.093 : 0,
      ]
      beds.forEach((bed, i) => bed.level.setTargetAtTime(levels[i], now, 0.37))
    }
    if (now > nextBird) {
      nextBird = now + random(6, 18)
      if (wet < 0.42 && !climate.snow && s.current !== 5) flock(now, s.current, climate.night)
    }
    if (s.camp && now >= nextPop) {
      nextPop = now + random(0.08, 0.61)
      rustle(now, random(600, 2800), 1.75, 0.23, random(0.04, 0.13), random(0.046, 0.14), 0.002)
      if (Math.random() < 0.23) rustle(now + 0.059, 2170, 1.4, 0.11, 0.061, 0.052, 0.002)
    }
    if (wet > 0.2 && now >= nextDrop) {
      nextDrop = now + random(0.081, 0.28)
      rustle(now, random(1200, 3600), 3.4, random(-0.74, 0.74), 0.093 * wet, 0.09, 0.003)
    }
  }
  async function playNature() {
    if (!ctx) build()
    await ctx.resume()
    if (ctx.state !== 'running') throw new Error('Outdoor sounds could not start.')
    step = undefined
    nextBed = 0
    nextBird = ctx.currentTime + random(1.7, 3.8)
    bus.gain.setTargetAtTime(lowered ? 0.28 : 1, ctx.currentTime, 0.11)
  }
  async function switchSound(which) {
    if (which === 'music') {
      failed = 0
      base = position = 0
      sound.music = !sound.music
      if (!sound.music) {
        fade = 1
        song?.pause()
        fading?.pause()
        fading = song = null
      } else if (!hidden) {
        try {
          await change()
        } catch (error) {
          sound.music = false
          throw error
        }
      }
      return sound.music
    }
    if (which !== 'nature') throw new Error('Unknown sound.')
    if (sound.nature) await ctx?.suspend()
    else if (!hidden) await playNature()
    sound.nature = !sound.nature
    return sound.nature
  }
  const changing = new Map()
  function toggle(which) {
    // A quick double tap during playback approval must not leave a song
    // playing with the corresponding switch shown as off.
    if (!changing.has(which)) {
      changing.set(
        which,
        switchSound(which).finally(() => changing.delete(which)),
      )
    }
    return changing.get(which)
  }
  function hide(value) {
    if (hidden === value) return
    hidden = value
    if (hidden) {
      song?.pause()
      fading?.pause()
      ctx?.suspend().catch(() => {})
    } else {
      if (sound.music && song)
        song.play().catch(() => {
          if (!hidden) {
            sound.music = false
            fading?.pause()
          }
        })
      if (sound.music && fading) fading.play().catch(() => {})
      if (sound.music && !song && !busy)
        change().catch(() => {
          sound.music = false
        })
      if (sound.nature)
        playNature().catch(() => {
          if (!hidden) sound.nature = false
        })
    }
  }
  const sound = {
    music: false,
    nature: false,
    toggle,
    tick,
    hide,
    titles,
    selection,
    duck,
    volume,
    get current() {
      return song?.index
    },
    get failed() {
      return failed
    },
  }
  return sound
})()
