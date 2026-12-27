import { stories } from './play.js'
import { bills } from './playbills.js'
import { tr } from './language.js'
const plays = structuredClone(stories)
const shows = structuredClone(bills)

// Keep object identities during a vote. IDs, timing and branch paths do not depend on language.
export function dressScores() {
  function localize(src, visible) {
    for (const key of ['title', 'label', 'question', 'ending', 'genre']) {
      if (src[key]) visible[key] = tr(src[key])
    }
    src.lines?.forEach((line, i) => (visible.lines[i].text = tr(line.text)))
    src.choices?.forEach((branch, i) => localize(branch, visible.choices[i]))
    if (src.root) localize(src.root, visible.root)
  }
  plays.forEach((s, i) => localize(s, stories[i]))
  shows.forEach((s, i) => localize(s, bills[i]))
}
