// Stage chunks before swapping the play's reel identifier. Failed writes keep
// the previous take intact. A reel is never included in a shared snapshot.
import { limit, rate, maxTake, usedSeconds } from './sound.js'

function encode(bytes) {
  let data = ''
  for (let i = 0; i < bytes.length; i += 16384)
    data += String.fromCharCode(...bytes.subarray(i, i + 16384))
  return btoa(data)
}
export async function stageReel(sql, play) {
  if (usedSeconds(play) > limit) throw Error('Audio limit exceeded')
  const reel = crypto.randomUUID()
  const now = Date.now()
  await sql.execute(
    'DELETE FROM reels WHERE created < ? AND NOT EXISTS (SELECT 1 FROM plays WHERE plays.reel = reels.reel)',
    [now - 86400000],
  )
  let sequence = 0
  try {
    for (const [index, line] of play.lines.entries()) {
      if (!line.take) continue
      const { pcm } = line.take
      if (
        !(pcm instanceof Int16Array) ||
        !pcm.length ||
        pcm.length > maxTake * rate ||
        pcm.length > line.seconds * rate
      )
        throw Error('Invalid take')
      const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength)
      for (let i = 0; i < bytes.length; i += 108000) {
        await sql.execute('INSERT INTO reels (reel,seq,cue,fragment,created) VALUES (?,?,?,?,?)', [
          reel,
          sequence++,
          index,
          encode(bytes.subarray(i, i + 108000)),
          now,
        ])
      }
    }
    return reel
  } catch (e) {
    await release(sql, reel)
    throw e
  }
}
export async function release(sql, reel) {
  if (reel)
    try {
      await sql.execute(
        'DELETE FROM reels WHERE reel=? AND NOT EXISTS (SELECT 1 FROM plays WHERE plays.reel = reels.reel)',
        [reel],
      )
    } catch {
      /* A later save reclaims unreferenced chunks. */
    }
}
export async function restore(sql, reel, play) {
  const groups = new Map()
  let n = 0,
    total = 0
  for (;;) {
    const [row] = await sql.query('SELECT cue,fragment FROM reels WHERE reel=? AND seq=?', [reel, n++])
    if (!row) break
    const { cue, fragment } = row
    if (!play.lines[cue] || fragment.length > 144000) throw Error('Invalid recording')
    const data = atob(fragment)
    total += data.length
    if (total > limit * rate * 2 || data.length % 2) throw Error('Invalid recording length')
    groups.set(cue, (groups.get(cue) || '') + data)
  }
  if (!groups.size) throw Error('Missing recording')
  for (const [i, raw] of groups) {
    if (raw.length > Math.min(maxTake, play.lines[i].seconds) * rate * 2) throw Error('Invalid cue')
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0))
    play.lines[i].take = { pcm: new Int16Array(bytes.buffer) }
  }
}
