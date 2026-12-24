// All distances are in track pixels. The host advances the meet in 1/60 s steps.
;(function (scope) {
  'use strict'
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const unit = x => clamp(x, 0, 1)
  const smooth = x => x * x * (3 - 2 * x)
  const round = x => Math.round(x * 1000) / 1000
  const tau = Math.PI * 2
  const lengths = {
    cake: 7040, sprint: 8220, tea: 6490, metro: 6550, sofa: 6600,
    hotpot: 26 * 245, jump: 4740, runway: 6040
  }

  // The renderer measures the finished ink, so cutouts, erasures and decoration
  // all count. For a headless replay estimate mass from the pen strokes.
  function inkMetrics(athlete) {
    if (!athlete.ink?.length || athlete.base) {
      return {width: 250, height: 270, centroidY: 0.5, fill: 0.75}
    }
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
    let area = 0, moment = 0
    for (const line of athlete.ink) {
      if (line[0] < 0) continue
      let sum = 0, ySum = 0
      for (let i = 2; i < line.length; i += 2) {
        const x = line[i], y = line[i + 1], j = i + 2 < line.length ? i + 2 : 2
        left = Math.min(left, x)
        right = Math.max(right, x)
        top = Math.min(top, y)
        bottom = Math.max(bottom, y)
        const cross = x * line[j + 1] - y * line[j]
        sum += cross
        ySum += (y + line[j + 1]) * cross
      }
      area += Math.abs(sum) / 2
      moment += Math.sign(sum) * ySum / 6
    }
    const width = Math.max(1, right - left), height = Math.max(1, bottom - top)
    return {
      width, height, fill: unit(area / (width * height)),
      centroidY: area ? unit((moment / area - top) / height) : 0.5,
      left, top
    }
  }

  // A gap on the left or right can shrink the occupied row spans of a
  // hollow circle. Sample the pen path against its ellipse, weighting by
  // segment length so an unevenly sampled stroke still counts as a loop.
  function followsRim(a) {
    if (!a.ink?.length || a.base) return false
    const {left, top, width, height} = inkMetrics(a)
    let near = 0, total = 0
    for (const line of a.ink) {
      if (line[0] < 0) continue
      for (let i = 4; i < line.length; i += 2) {
        const dx = line[i] - line[i - 2], dy = line[i + 1] - line[i - 1]
        const length = Math.hypot(dx, dy)
        total += length
        for (const t of [0.125, 0.375, 0.625, 0.875]) {
          const x = 2 * (line[i] - left - t * dx) / width - 1
          const y = 2 * (line[i + 1] - top - t * dy) / height - 1
          if (Math.abs(x * x + y * y - 1) < 0.32) near += length / 4
        }
      }
    }
    return total > 2 * Math.max(width, height) && near > total * 0.68
  }

  function profile(a) {
    const m = a.type === 'custom' ? scope.Artists?.measure?.(a) ?? inkMetrics(a) : inkMetrics(a)
    const aspect = m.width / Math.max(1, m.height)
    const leg = unit(a.leg ?? 0.5)
    const hollow = m.fill < 0.45
    const center = hollow ? Math.min(m.centroidY, m.spanCentroidY ?? 1) : m.centroidY
    const ring = hollow && aspect > 0.75 && aspect < 1.28 &&
      (m.spanFill >= 0.66 && m.spanFill <= 0.86 || followsRim(a))
    const kind = ring ? 'round'
      : center < 0.41 ? 'top'
      : aspect < 0.53 ? 'noodle'
      : aspect > 1.57 ? 'wide'
      : leg >= 0.8 && a.type !== 'custom' ? 'legs'
      : aspect > 0.75 && aspect < 1.28 && m.fill >= 0.56 && m.fill <= 0.85 ? 'round'
      : leg >= 0.8 ? 'legs'
      : 'plain'
    return {kind, leg, aspect, ...m}
  }

  function random(seed) {
    // Mix adjacent seeds before drawing the race layout.
    let state = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b)
    state = Math.imul(state ^ (state >>> 16), 0x45d9f3b)
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return state / 4294967296
    }
  }

  const sizes = {
    fan: [420, 164], banana: [128, 48], jelly: [240, 44],
    rain: [545, 225], gate: [212, 210], belt: [490, 31],
    door: [300, 400], turnstile: [70, 110], plate: [180, 24], bar: [130, 150]
  }
  function prop(type, at, id) {
    const [w, h] = sizes[type]
    return {type, x: Math.round(at - w / 2), w, h, id}
  }
  function route(event, length, seed) {
    const features = []
    if (event === 'metro') {
      features.push(prop('turnstile', length * 0.30, 0), prop('turnstile', length * 0.64, 1))
    } else if (event === 'sofa') {
      for (let i = 0; i < 3; i++) features.push(prop('door', length * (i + 1) / 4, i))
    } else if (event === 'hotpot') {
      for (let i = 0; i <= 26; i++) features.push(prop('plate', i * 245, i))
    } else if (event === 'jump') features.push(prop('bar', length - 280, 0))
    const hazards = []
    if (Number.isInteger(seed)) {
      const rng = random(seed ^ 0x67de821)
      // Keep the two or three encounters clear of authored jumps and doors.
      const slots = {
        cake: [0.145, 0.51, 0.82], sofa: [0.125, 0.375, 0.625, 0.875],
        jump: [0.20, 0.425, 0.69], metro: [0.145, 0.46, 0.82]
      }[event] || [0.20, 0.49, 0.78]
      const types = ['fan', 'banana', 'jelly', 'rain', 'gate']
      if (event !== 'hotpot' && event !== 'runway') types.push('belt')
      const count = rng() < 0.5 ? 2 : 3
      while (slots.length > count) slots.splice(Math.floor(rng() * slots.length), 1)
      for (const slot of slots) {
        const type = types.splice(Math.floor(rng() * types.length), 1)[0]
        hazards.push(prop(type, slot * length + rng() * 104 - 52, hazards.length))
      }
    }
    return {features, hazards}
  }

  function create({event = 'cake', team, difficulty = 1, solo = false, seed, cpu = []}) {
    const d = clamp(difficulty | 0, 0, 2)
    const length = lengths[event]
    const cakeRace = event === 'cake', sofa = event === 'sofa'
    const coop = cakeRace || sofa
    const tea = event === 'tea', metro = event === 'metro', jump = event === 'jump'
    const hotpot = event === 'hotpot', runway = event === 'runway'
    const seeded = Number.isInteger(seed)
    const departure = metro ? [32, 25, 21][d] : 0
    const takeoff = length - 560
    const {features, hazards} = route(event, length, seed)
    let dents = 0, door = 0
    const center = coop ? 775 : 800
    const course = cakeRace ? [
      {type: 'mat', x: 2350, w: 1220, h: 84 + d * 18},
      {type: 'spring', x: 5310, w: 400, h: 34 + d * 9}
    ] : []
    const players = [0, 1].map(i => {
      const athlete = profile(team[i])
      const {leg, kind} = athlete
      const ground = coop ? 755 : i ? 470 : 780
      const height = coop && team[i].type === 'custom' ? scope.Artists?.height?.(team[i]) : null
      const gait = coop ? 0.305 + leg * 0.055 : 0.314 + leg * 0.03
      return {
        i, leg, kind, ground, s: coop ? 1 : 0.61,
        sway: unit(athlete.aspect - 1.4), head: height ?? (262 + leg * 155),
        auto: !coop && (Boolean(cpu[i]) || solo && i === 1),
        rng: random(seed ^ Math.imul(i + 1, 0xad72f5a9) ^ (cpu[0] ? 0x5eac119 : 0)),
        cpuAt: 0.36 + (i ? 0 : 0.05),
        gait, duration: gait,
        down: false, held: 0, queued: false, braced: false,
        lastTap: -1, tempo: 1, queuedHold: 0, lastStep: -1, duckedAt: -5,
        air: 0, age: 1, stride: 0, steps: 0, distance: 0, finish: 0,
        x: 0, y: ground, lift: 0, phase: 0, run: 0, lean: 0, crouch: 0,
        bounce: 0, sprung: false, cream: false, hand: null,
        slosh: 0, wave: 0, tea: 1, nextTap: -1,
        mistakes: 0, height: 0, gates: 0, nextHazard: 0, onMark: false, shortTaps: 0,
        vault: 0, duck: 0, misstep: false, submerged: 0,
        wobble: 0, recoil: 0, stress: 0, rhythm: 0, momentum: 0,
        recover: 0, tumble: '', gust: 0, impact: 0
      }
    })
    const board = {x: 775, y: 565, angle: 0, w: 510}
    const cake = {
      x: 775, y: 553, angle: 0, wobble: 0, squash: 0, stage: 'whole',
      target: 0, cherry: true, berries: 3, offset: 0, warning: false,
      cherryX: 775, cherryY: 553, flight: 0
    }
    let time = 0, done = false, winner = -1, remaining = null, saves = 0, scroll = 0, camera = 0
    let events = [], debris = []
    let tiltRate = 0, heave = 0, speed = 0, slide = 0, jiggle = 0
    let flight = null, shed = false, dangerSide = 0, settle = 0, cherryOffset = 0, cherrySpeed = 0
    const emit = (type, i, detail) => events.push({type, i, time: round(time), ...detail})
    const controlled = p => !p.auto && !(solo && p.i === 1)

    function position(p) {
      return coop ? scroll + p.x - center : p.distance
    }
    function nextCue(p) {
      if (p.finish) return ''
      if (jump && p.distance >= takeoff - 0.01 && !p.height) return 'bar'
      if (metro && features[p.gates]?.x - p.distance < 230) return 'turnstile'
      if (sofa && features[door]?.x - scroll < 240) return 'door'
      const obstacle = hazards[p.nextHazard]
      if (obstacle && obstacle.x - position(p) < 310) return obstacle.type
      return ''
    }
    function power(p, hold, cue) {
      if (hotpot) return unit(1 - ((hold - 0.27) / 0.23) ** 2)
      if (cue === 'bar') return unit(1 - ((hold - 0.4) / 0.3) ** 2)
      if (cue === 'gate' || cue === 'door') {
        const wide = cue === 'door' ? players.some(q => q.kind === 'wide') : p.kind === 'wide'
        return unit(hold / (wide ? 0.36 : 0.25))
      }
      return unit(hold / 0.25)
    }
    function beat(p) {
      if (!p.steps) return 1
      const phase = (time - p.lastStep) % 0.55
      return unit(1 - Math.min(phase, 0.55 - phase) / 0.42)
    }
    function press(i) {
      const p = players[i]
      if (done || !controlled(p) || p.down || p.finish) return
      if (jump && p.onMark && p.air) return
      p.down = true
      p.held = 0
    }
    function ready(p) {
      // The takeoff marker deserves a fresh press. Never consume a stray
      // tap buffered on the approach as the player's only high jump.
      if (jump && p.air && p.onMark) return false
      const buffer = coop ? 0.09 : Math.min(0.16, p.duration - 0.2)
      return !p.finish && !p.queued && p.air <= buffer + 1e-8
    }
    function release(i) {
      const p = players[i]
      if (!p.down || done || !controlled(p)) return
      p.down = false
      const interval = time - p.lastTap
      p.lastTap = time
      if (!ready(p)) return
      // Keep the cue up across two accidental approach taps. The third
      // tap remains a valid short jump for players who can only tap.
      if (jump && p.onMark && p.held < 0.13 && p.shortTaps < 2) {
        p.shortTaps++
        return
      }
      // Capture the charge now. Another press before takeoff must not alter
      // the queued step's momentum or the tea already steadied by this hold.
      p.tempo = smooth(unit((interval - 0.18) / 0.12))
      p.queuedHold = p.held
      p.queued = true
      if (coop && solo) {
        players[1].queued = true
        players[1].queuedHold = p.held
      }
    }
    function cancel() {
      for (const p of players) {
        if (p.auto) continue
        p.down = p.queued = p.braced = false
        p.lastTap = -1
        p.held = 0
      }
    }

    function computer(p) {
      if (p.finish) return
      if (coop && solo && p.i === 1) {
        const rise = players[0].y - p.y
        p.braced = rise > 20
        p.down = p.braced || (players[0].down && rise >= -15)
        if (players[0].finish) p.queued = true
        return
      }
      if (!p.auto) return
      const cue = nextCue(p)
      const precision = p.error ?? 0
      let hold = tea ? 0.12 : 0.067
      if (hotpot) hold = 0.27 + precision * (0.18 - 0.045 * d)
      else if (cue === 'bar') hold = 0.4 + precision * (0.34 - d * 0.07)
      else if (cue && cue !== 'rain' && cue !== 'belt') {
        hold = (p.kind === 'wide' ? 0.35 : 0.25) + precision * (0.15 - 0.04 * d)
      }
      p.down = time >= p.cpuAt - hold
      if (time < p.cpuAt || !ready(p)) return
      p.queued = true
      p.queuedHold = p.held
      p.held = 0
      p.down = false
      p.error = p.rng() * 2 - 1
      const cycle = runway ? 0.66 - d * 0.065 : (tea || hotpot ? 0.715 : 0.60) - d * 0.095
      const drift = seeded ? p.error * 0.055 : Math.sin(p.steps * 1.74) * 0.039
      p.cpuAt = time + cycle + 0.016 * (p.leg - 0.5) + drift
    }

    function stumble(p) {
      if (p.recover > 0.15) return
      if (runway) p.mistakes++
      p.tumble = p.kind === 'round' ? 'roll' : p.kind === 'legs' ? 'split' : 'stumble'
      p.recover = 0.54
      p.recoil += p.kind === 'noodle' ? 8 : 4
      emit(p.tumble, p.i)
    }

    function encounter(p, stride, interval) {
      const obstacle = hazards[p.nextHazard]
      if (!obstacle || position(p) + stride < obstacle.x) return stride
      p.nextHazard++
      const type = obstacle.type
      const safe = coop && solo && p.i === 1 || (type === 'rain' ? interval >= 0.43 :
        type === 'belt' ? interval <= 0.52 : power(p, p.queuedHold, type) >= 0.85)
      emit('hazard', p.i, {hazard: type, ok: safe})
      if (type === 'fan') p.gust = safe ? 0.15 : p.kind === 'wide' ? 0.94 : 0.65
      if (type === 'gate' && safe) p.duck = 0.48
      if (type === 'banana' && safe) p.vault = 78
      if (type === 'jelly') p.vault = safe ? 45 : 150
      if (safe) return stride
      stumble(p)
      if (tea) p.wave += 2.5 * (p.steps % 2 ? 1 : -1)
      p.duration += type === 'fan' && p.kind === 'wide' ? 0.35 : 0.17
      // Never push a runner backwards or dislodge a fixed landing target.
      return hotpot || jump && p.onMark ? stride : stride * (p.tumble === 'roll' ? 0.90 : 0.62)
    }

    function specialStep(p, stride, interval) {
      const cue = nextCue(p)
      const strength = power(p, p.queuedHold, cue)
      const moving = unit((0.75 - interval) / 0.4)
      if (metro && cue === 'turnstile') {
        const gate = features[p.gates++]
        const clear = strength >= 0.85
        p.vault = clear ? 136 : 46
        p.duration = clear ? 0.55 : 0.66
        if (!clear) {
          p.mistakes++
          stumble(p)
        }
        emit(clear ? 'leap' : 'bump', p.i)
        return gate.x - p.distance + (clear ? 190 : 88)
      }
      if (sofa && cue === 'door' && strength >= 0.85) {
        p.duck = 0.62
        p.duckedAt = time
      }
      if (hotpot) {
        p.misstep = Math.abs(p.queuedHold - 0.27) > 0.124 - d * 0.014
        p.vault = 64 + 55 * strength
        p.duration = 0.48 + (p.misstep ? 0.08 : 0)
        return 245
      }
      if (jump) {
        if (cue === 'bar') {
          p.height = Math.round(58 + 128 * strength + 39 * p.momentum + p.leg * 7)
          p.vault = p.height
          p.duration = 1.05
          emit('leap', p.i, {height: p.height})
          return length - p.distance
        }
        p.momentum = 0.72 * p.momentum + 0.28 * moving * p.tempo
        p.onMark = p.distance + stride >= takeoff
        if (p.onMark && !p.auto) p.down = false
        return Math.min(takeoff - p.distance, stride)
      }
      if (runway && p.steps) {
        // Taking an extra beat costs time, but a green cue always lands cleanly.
        const miss = !cue && beat(p) < 0.52 + d * 0.06 + p.distance / length * 0.1
        p.rhythm = clamp(p.rhythm + (miss ? 1 : -1), 0, 2)
        if (p.rhythm >= 2) {
          p.rhythm = 0
          stumble(p)
          return stride * 0.68
        }
        if (!miss) return stride * 1.1
      }
      return stride
    }

    function step(p, i, gap) {
      const cadence = p.age
      const interval = time - p.lastStep
      const bonus = smooth(unit((0.24 - d * 0.035 - cadence) / 0.14))
      const rhythm = event === 'sprint' ? 0.82 + p.tempo * (0.18 + bonus * 0.08) : 1
      const pull = coop ? clamp(gap / 235, -0.38, 0.38) : 0
      const reach = coop ? 0.18 : 0.02 + 0.055 * smooth(unit(1 - cadence / 0.18))
      let stride = 158 * (1 + reach * (p.leg - 0.5)) * (1 + pull) * rhythm
      p.duration = p.gait
      p.vault = 0
      if (p.kind === 'top' || seeded && p.leg >= 0.8) {
        // Rapid push-offs accumulate forward pitch. A steady landing resets it.
        const rushed = p.kind === 'top' ? interval < 0.43 && p.queuedHold < 0.15 : p.tempo < 0.45
        p.stress = Math.max(0, p.stress + (rushed ? 1 : -2))
        if (p.stress >= 3) {
          p.stress = 0
          stumble(p)
          stride *= 0.74
        }
      }
      if (p.kind === 'noodle') p.recoil += (p.steps % 2 ? -1 : 1) * 4
      stride = specialStep(p, stride, interval)
      stride = encounter(p, stride, interval)
      p.stride = Math.min(stride, Math.max(0, length - p.distance))
      if (jump && p.onMark && !p.height && p.auto) p.cpuAt = time + p.duration + 0.43 + p.error * 0.2
      p.air = p.duration
      p.steps++
      p.lastStep = time
      p.age = 0
      p.queued = false
      if (tea) {
        const splash = unit(1.18 - cadence * 2.8 - p.queuedHold * 2.6)
        p.wave += (p.steps % 2 ? 1 : -1) * (0.85 + 3.7 * splash)
      }
      emit('step', i)
    }

    function markFinish(p, i) {
      if (p.finish || p.distance < length - 1e-6) return
      p.distance = length
      p.finish = time
      p.queued = p.down = false
      emit('goal', i)
    }

    function move(p, i, dt) {
      // Holding through landing must still give a full green release window.
      if (p.down && !(hotpot && p.air > 0.27) && !(jump && p.onMark && p.air)) p.held += dt
      p.recover = Math.max(0, p.recover - dt)
      p.duck = Math.max(0, p.duck - dt)
      p.gust = Math.max(0, p.gust - dt)
      p.submerged = Math.max(0, p.submerged - dt)
      const crouch = p.braced ? unit((players[0].y - p.y) * 0.0056) : p.down || p.duck ? 1 : 0
      p.crouch += (crouch - p.crouch) * (1 - Math.exp(-dt * 15))
      if (p.air > 0) {
        const before = 1 - p.air / p.duration
        p.air = Math.max(0, p.air - dt)
        const f = 1 - p.air / p.duration
        p.distance += (smooth(f) - smooth(before)) * p.stride
        p.phase = ((p.steps - 1 + f) * Math.PI) % tau
        if (p.air === 0) {
          emit('land', i)
          if (p.misstep) {
            p.mistakes++
            p.submerged = 0.30
            p.misstep = false
            emit('splash', i)
            stumble(p)
          }
          if (p.onMark && !p.height) emit('takeoff', i)
        }
      } else p.age += dt
      const f = 1 - p.air / p.duration
      const swing = Math.sin(Math.PI * (1 - f))
      p.run = Math.max(Math.sqrt(Math.max(swing, 0)), p.run * Math.exp(-dt * 10))
      p.lift = p.vault ? 4 * f * (1 - f) * p.vault : swing * (29 + 18 * p.leg) * p.s
      p.lift -= 38 * Math.sin(Math.PI * p.submerged / 0.30)
      p.recoil -= (65 * p.wobble + 6 * p.recoil) * dt
      p.wobble = clamp(p.wobble + p.recoil * dt, -0.65, 0.65)
      p.impact = Math.sin(Math.PI * p.recover / 0.54)
      p.lean = swing * 0.13 + p.crouch * 0.11 + p.sway * Math.sin(p.phase) * 0.09
      p.lean += p.stress * 0.10 + p.wobble - p.gust * 0.6
      if (runway) p.lean += (0.09 + p.distance / length * 0.16 + p.rhythm * 0.19) * Math.sin(p.phase)
      if (p.tumble === 'stumble') p.lean += 0.64 * p.impact
    }

    function ground(p, i, dt) {
      const x = p.x + scroll
      let height = 0
      for (const mat of course) {
        const edge = Math.min(x - mat.x, mat.x + mat.w - x)
        height += mat.h * smooth(unit((edge + 61) / 122))
        if (mat.type === 'spring' && x > mat.x + mat.w * 0.25 && !p.sprung) {
          p.sprung = true
          p.bounce = 0.54
          emit('bounce', i)
        }
      }
      p.y = p.ground - height
      if (p.bounce > 0) {
        const f = 1 - p.bounce / 0.54
        p.lift += 4 * f * (1 - f) * (86 + 28 * d) * (1 - 0.43 * p.crouch)
        p.lean -= Math.sin(f * tau) * 0.22
        p.bounce = Math.max(0, p.bounce - dt)
      }
    }

    function particle(type, x, y, side, s = 1) {
      debris.push({type, x, y, vx: side * 245, vy: -255, angle: 0, s})
    }
    function drift(dt, dx) {
      for (const item of debris) {
        item.x += item.vx * dt - dx * 0.5
        item.y += item.vy * dt
        item.vy += 1560 * dt
        item.angle += Math.sign(item.vx) * 6 * dt
      }
      debris = debris.filter(item => item.y < 990 && item.x > -80)
    }

    function drink(p, i, dt) {
      const hand = grip(p)
      p.hand = hand
      // The moving surface trails the cup and loses volume at the rim.
      if (!p.finish) {
        p.wave -= (63 * p.slosh + 4.6 * p.wave + p.wobble * 8) * dt
        p.slosh += p.wave * dt
        const excess = Math.abs(p.slosh) - (0.24 - d * 0.022 + (1 - p.tea) * 0.22)
        if (excess > 0 && p.tea > 0) {
          p.tea = Math.max(0, p.tea - excess * dt * (0.72 + d * 0.12))
          if (time > p.nextTap) {
            p.nextTap = time + 0.26
            const side = Math.sign(p.slosh)
            particle('drop', hand.x + side * 42, hand.y - 60, side, 0.72)
            emit('spill', i)
          }
        }
      } else {
        p.slosh *= Math.exp(-dt * 6)
      }
    }

    function grip(p) {
      return {
        x: p.x + 202 * p.s,
        y: p.y - (159 + p.leg * 65 - p.crouch * 32) * p.s - p.lift
      }
    }

    function balance(dt, gap) {
      const [a, b] = players
      const lift = a.lift - b.lift
      const difference = b.y - a.y
      // A pair's elbows absorb a little of the mat height. The solo helper
      // crouches instead, and helps level the far edge during practice.
      let adjustment = -difference * 0.07
      if (solo) adjustment = d === 0 ? -Math.max(0, difference) * 0.3 : 0
      const torque = (a.wobble - b.wobble) * 24 + (a.stress - b.stress) * 16
      const slope = difference + adjustment + torque + lift * 0.74 + (b.crouch - a.crouch) * 101 - gap * 0.47
      const target = clamp(Math.atan2(slope, board.w), -0.43, 0.43)
      const mid = (a.y + b.y) * 0.5 - 190 + (a.crouch + b.crouch) * 39 - (a.lift + b.lift) * 0.32
      tiltRate += (127 * (target - board.angle) - 16 * tiltRate) * dt
      board.angle += tiltRate * dt
      heave += (171 * (mid - board.y) - 19 * heave) * dt
      board.y += heave * dt
      const x = Math.cos(board.angle) * board.w * 0.5
      const y = Math.sin(board.angle) * board.w * 0.5
      a.hand = {x: board.x - x, y: board.y - y}
      b.hand = {x: board.x + x, y: board.y + y}
      a.lean += board.angle * 0.26 + gap / 2000
      b.lean -= board.angle * 0.26 + gap / 2000
    }

    function trayPoint(offset) {
      const sin = Math.sin(board.angle), cos = Math.cos(board.angle)
      return {x: board.x + offset * cos + sin * 12, y: board.y + offset * sin - cos * 12}
    }

    function tip(side) {
      const i = side > 0 ? 1 : 0
      cake.target = i
      cake.stage = 'flying'
      cake.warning = false
      const height = 218 * (1 - 0.34 * cake.squash)
      const shift = 12 + height * Math.tan(cake.wobble)
      const sin = Math.sin(cake.angle), cos = Math.cos(cake.angle)
      flight = {
        t: 0, x: cake.x, y: cake.y, angle: cake.angle, side,
        cherryX: cake.x + shift * cos + height * sin,
        cherryY: cake.y + shift * sin - height * cos + 26
      }
      fly(0)
      emit('drop', i)
    }

    function fly(dt) {
      flight.t += dt
      const f = unit(flight.t / 0.68)
      cake.flight = f
      const p = players[cake.target]
      const overshoot = Math.abs(flight.angle) >= 0.38
      const x = p.x + (overshoot ? 220 * flight.side : 0)
      const squat = p.crouch * Math.min(69, (34 + 156 * p.leg) * 0.68)
      const y = overshoot ? p.y - 10 : p.y - p.lift - p.head + squat
      cake.x = flight.x + (x - flight.x) * f
      cake.y = flight.y + (y - flight.y) * f - 4 * f * (1 - f) * (overshoot ? 360 : 152)
      cake.angle = flight.angle + flight.side * Math.PI * f
      const target = trayPoint(0)
      cake.cherryX = flight.cherryX + (target.x - flight.cherryX) * f
      cake.cherryY = flight.cherryY + (target.y - flight.cherryY) * f - 4 * f * (1 - f) * 94
      if (f === 1) {
        p.cream = !overshoot
        cake.stage = p.cream ? 'head' : 'lost'
        flight = null
        emit('smash', cake.target)
      }
    }

    function cargoStep(dt, acceleration) {
      const angle = board.angle
      const slope = Math.sin(angle)
      if (flight) return fly(dt)
      if (cake.stage === 'head' || cake.stage === 'lost') {
        if (!cake.cherry) return
        cherrySpeed += (1600 * slope - 2.5 * cherryOffset - 1.92 * cherrySpeed) * dt
        cherryOffset += cherrySpeed * dt
        const pos = trayPoint(cherryOffset)
        cake.cherryX = pos.x
        cake.cherryY = pos.y
        if (Math.abs(cherryOffset) > 237) {
          cake.cherry = false
          particle('cherry', pos.x, pos.y - 26, Math.sign(cherryOffset))
          emit('cherry', cherryOffset > 0 ? 1 : 0)
        }
        return
      }
      // A weak restoring force models the lip of the serving tray. Static
      // friction filters tiny tremors; sudden starts add a backwards impulse.
      const traction = Math.sign(slope) * Math.max(0, Math.abs(slope) - 0.032)
      const intro = smooth(unit(scroll / 1350))
      const gravity = (2020 + 405 * d) * (0.56 + 0.44 * intro)
      const restore = 3.55 - d * 0.23 + (1 - intro) * 1.7
      // A deliberate crouch on the high end brakes an outward slide. Release
      // the brake on the way back to avoid sticking near the rim.
      const correction = Math.sign(cake.offset) * (players[0].crouch - players[1].crouch)
      const brace = cake.warning && cake.offset * slide > 0 ? unit((correction - 0.55) / 0.45) : 0
      slide += (traction * gravity - cake.offset * restore - (1.97 + 4 * brace) * slide - acceleration * 0.047) * dt
      cake.offset += slide * dt
      jiggle += ((-cake.wobble - slope * 0.38) * 79 - 5 * jiggle - 4 * tiltRate) * dt
      cake.wobble = clamp(cake.wobble + jiggle * dt, -0.32, 0.32)
      cake.squash = unit((cake.stage === 'squashed' ? 0.54 : 0) + Math.abs(heave) * 0.0011)
      const pos = trayPoint(cake.offset)
      cake.x = pos.x
      cake.y = pos.y
      cake.angle = angle
      const distance = Math.abs(cake.offset)
      const side = Math.sign(cake.offset)
      const i = side > 0 ? 1 : 0
      if (distance > 52 && !cake.warning) {
        cake.warning = true
        dangerSide = i
        emit('tip', i)
      }
      if (cake.warning) {
        settle = distance < 32 && Math.abs(slide) < 86 ? settle + dt : 0
        if (settle > 0.09) {
          cake.warning = shed = false
          settle = 0
          saves++
          emit('save', dangerSide)
        }
      }
      if (distance > 93 && !shed && cake.berries > 0) {
        shed = true
        cake.berries--
        particle('berry', cake.x + side * 124, cake.y - 162, side)
        emit('berry', i)
      }
      if (distance > 117) cake.stage = 'squashed'
      if (distance > 154) tip(side)
    }

    function doorway() {
      const frame = features[door]
      if (!frame || scroll < frame.x + frame.w / 2) return
      door++
      const [a,b] = players
      const together = Math.abs(a.duckedAt - b.duckedAt) <= 0.55
      const clear = together && time - Math.min(a.duckedAt, b.duckedAt) <= 1.1
      if (clear) {
        emit('clear', 0)
      } else {
        dents++
        tiltRate += board.angle > 0 ? -2.5 : 2.5
        stumble(a)
        stumble(b)
        emit('dent', a.duckedAt < b.duckedAt ? 0 : 1)
      }
    }

    function penalty(p) {
      if (tea) return (1 - p.tea) * 15
      if (sofa) return dents * 3
      return p.mistakes * (metro ? 2 : runway ? 1.5 : 1)
    }
    function score(p) {
      if (!p.finish) return 0
      if (jump) return 300 - p.height
      if (sofa) return Math.max(players[0].finish, players[1].finish) + penalty(p)
      return p.finish + penalty(p)
    }
    function finish() {
      done = true
      if (!coop) {
        const [a, b] = players
        const delta = score(a) - score(b)
        if (!a.finish) winner = 1
        else if (!b.finish) winner = 0
        else if (Math.abs(delta) > 0.001) winner = delta < 0 ? 0 : 1
      }
      emit('finish', winner)
    }

    function tick(dt) {
      if (done || !(dt > 0)) return
      time += dt
      for (const p of players) computer(p)
      const [a, b] = players
      const prevGap = b.distance - a.distance
      for (const [i, p] of players.entries()) {
        if (p.queued && !p.air && !p.finish) step(p, i, i === 0 ? prevGap : -prevGap)
        move(p, i, dt)
      }
      // The two ends of the board cannot be pulled infinitely far apart.
      if (coop) {
        a.distance = Math.min(a.distance, b.distance + 268)
        b.distance = Math.min(b.distance, a.distance + 268)
      }
      if (!a.air) markFinish(a, 0)
      if (!b.air) markFinish(b, 1)
      const gap = b.distance - a.distance
      const nextScroll = coop ? (b.distance + a.distance) * 0.5 : Math.max(a.distance, b.distance)
      const dx = nextScroll - scroll
      scroll = nextScroll
      // In adjacent lanes, keep both athletes on screen without disguising
      // overtakes. A photo finish uses a shared line and true pixel spacing.
      const spread = coop ? 0 : 384 * Math.tanh(gap / 768)
      const nextCamera = scroll - Math.abs(spread)
      drift(dt, nextCamera - camera)
      camera = nextCamera
      if (coop) {
        a.x = 365 - gap * 0.205
        b.x = 1185 + gap * 0.205
        ground(a, 0, dt)
        ground(b, 1, dt)
        balance(dt, gap)
        const acceleration = clamp((dx / dt - speed) / dt, -2700, 2700)
        speed = dx / dt
        if (sofa) doorway()
        else cargoStep(dt, acceleration)
        if (a.finish && b.finish && !flight) finish()
      } else {
        for (const [i, p] of players.entries()) {
          p.x = center + (i ? spread : -spread)
          if (tea) drink(p, i, dt)
        }
        if (a.finish && b.finish) {
          remaining = 0
          finish()
        } else if (a.finish || b.finish) {
          const [first, second] = a.finish ? [a,b] : [b,a]
          // Give an active tea runner a chance to win on adjusted time.
          // In solo the host fast-forwards a trailing CPU to its real score.
          const cutoff = jump ? first.finish + 9 : second.age < 4 ? score(first) - penalty(second) : 0
          const deadline = second.auto ? first.finish + 20 : Math.max(first.finish + 4, cutoff)
          remaining = Math.max(0, deadline - time)
          if (remaining < 1e-6) {
            remaining = 0
            finish()
          }
        }
      }
    }

    function project(obj) {
      const [a,b] = players
      return {
        ...obj, y: a.ground,
        x: round(coop ? center + obj.x - scroll : obj.x + a.x - a.distance),
        x2: round(coop ? center + obj.x - scroll : obj.x + b.x - b.distance)
      }
    }

    function snapshot() {
      const label = cake.stage === 'whole' || cake.stage === 'squashed'
        ? cake.stage : cake.cherry ? 'cherry' : 'empty'
      const visible = features.filter(f => !hotpot ||
        players.some(p => Math.abs(f.x + p.x - p.distance - 710) < 950))
      return {
        event, difficulty: d, solo, done, winner, lanes: !coop, time: round(time),
        remaining: remaining === null ? null : round(remaining),
        progress: scroll / length, scroll: camera, finishX: length - camera + center,
        hazards: hazards.map(project), features: visible.map(project), seed, departure, dents,
        players: players.map(p => {
          const hint = nextCue(p)
          return {
            x: p.x, y: p.y, s: p.s, phase: p.phase, run: p.run, lift: p.lift,
            lean: p.lean, crouch: p.crouch, hand: p.hand && {...p.hand}, cream: p.cream,
            steps: p.steps, down: p.down, ready: ready(p),
            progress: p.distance / length, finish: round(p.finish),
            score: round(score(p)), tea: p.tea, slosh: p.slosh,
            overheld: p.down && (hotpot && p.held > 0.36 || hint === 'bar' && p.held > 0.52),
            kind: p.kind, hint, charge: p.down ? round(power(p, p.held, hint)) : 0,
            beat: runway ? round(beat(p)) : 0, height: p.height, mistakes: p.mistakes,
            caught: Boolean(metro && p.finish && score(p) <= departure),
            roll: p.tumble === 'roll' && p.recover ? round(tau * (1 - p.recover / 0.54)) : 0,
            split: p.tumble === 'split' ? round(p.impact) : 0,
            stumble: p.tumble === 'stumble' ? round(p.impact) : 0
          }
        }),
        obstacles: course.map(mat => ({...mat, x: mat.x - scroll, y: 755})),
        saves, cargo: label, board: {...board}, cake: {...cake},
        debris: debris.map(({type, x, y, angle, s}) => ({type, x, y, angle, s}))
      }
    }

    players[0].x = coop ? 365 : center
    players[1].x = coop ? 1185 : center
    if (coop) balance(0, 0)
    else if (tea) {
      for (const p of players) p.hand = grip(p)
    }
    return {
      press, release, cancel, tick, snapshot,
      drain() {
        const batch = events
        events = []
        return batch
      }
    }
  }
  scope.Meet = {create, profile}
})(typeof window === 'undefined' ? globalThis : window)
