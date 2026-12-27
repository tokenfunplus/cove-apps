// Narrow, die-cut numerals. Both faces of a split flap use the same artwork.
const shapes = [
  "M29 0Q58 0 58 37V103Q58 140 29 140Q0 140 0 103V37Q0 0 29 0M29 18Q20 18 20 37V103Q20 122 29 122Q38 122 38 103V37Q38 18 29 18",
  "M4 26Q24 15 27 2H44V138H22V36L9 41Z",
  "M0 43V35Q0 0 29 0Q58 0 58 34Q58 54 40 80Q21 108 21 119H57V138H0V128Q0 105 21 74Q38 48 38 34Q38 18 29 18Q20 18 20 36V43Z",
  "M1 39V32Q1 0 29 0Q57 0 57 32V42Q57 61 44 67Q58 72 58 94V105Q58 140 29 140Q0 140 0 108V99H20V107Q20 122 29 122Q38 122 38 105V93Q38 76 25 76H16V58H25Q37 58 37 43V33Q37 18 29 18Q20 18 20 32V39Z",
  "M0 87L33 2H53V91H61V110H53V138H34V110H0ZM17 91H34V41Z",
  "M4 2H55V21H22L21 53Q27 47 36 47Q58 47 58 80V106Q58 140 29 140Q0 140 0 107V99H20V107Q20 122 29 122Q38 122 38 106V81Q38 65 29 65Q21 65 20 78L1 75Z",
  "M57 37H38Q38 18 29 18Q20 18 20 37V60Q25 53 35 53Q58 53 58 85V104Q58 140 29 140Q0 140 0 104V37Q0 0 29 0Q57 0 57 37M29 71Q20 71 20 86V105Q20 122 29 122Q38 122 38 105V86Q38 71 29 71",
  "M1 2H58V20Q32 78 32 138H10Q10 79 37 21H1Z",
  "M29 0Q57 0 57 33V40Q57 59 45 67Q58 74 58 94V105Q58 140 29 140Q0 140 0 105V94Q0 74 13 67Q1 60 1 40V33Q1 0 29 0M29 18Q21 18 21 34V41Q21 58 29 58Q37 58 37 41V34Q37 18 29 18M29 76Q20 76 20 94V105Q20 122 29 122Q38 122 38 105V94Q38 76 29 76",
  "M1 103H20Q20 122 29 122Q38 122 38 103V80Q33 87 23 87Q0 87 0 55V36Q0 0 29 0Q58 0 58 36V103Q58 140 29 140Q1 140 1 103M29 69Q38 69 38 54V35Q38 18 29 18Q20 18 20 35V54Q20 69 29 69"
]

function face(value, side) {
  const el = document.createElement("span")
  el.className = "leaf " + side
  const ns = "http://www.w3.org/2000/svg"
  const svg = document.createElementNS(ns, "svg")
  const width = value.length * 71 - 13
  svg.setAttribute("viewBox", "0 0 " + width + " 140")
  svg.setAttribute("preserveAspectRatio","none")
  if (value.length > 2) {
    svg.style.width = "91%"
    svg.style.height = Math.max(53, 141 * (3 / value.length)) + "%"
  }
  for (const [i, digit] of Array.from(value).entries()) {
    const path = document.createElementNS(ns, "path")
    path.setAttribute("d",shapes[digit])
    path.setAttribute("transform","translate(" + i * 71 + " 0)")
    svg.append(path)
  }
  el.append(svg)
  return el
}

export function setDrums(root, p, force = false) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  root.querySelectorAll(".drum").forEach((el, i) => {
    const v = p.values[i], prior = el.dataset.value
    if (prior === v && !force && el.dataset.unit === p.units[i]) return
    el.dataset.value = v
    el.dataset.unit = p.units[i]
    el.replaceChildren(face(v,"top"), face(v,"bottom"))
    if (prior && !reduce && !document.hidden) {
      const a = face(prior, "top outgoing")
      const b = face(prior, "bottom old")
      const c = face(v, "bottom incoming")
      el.append(b, a, c)
      c.addEventListener("animationend", () => { a.remove(); b.remove(); c.remove() }, {once:true})
    }
  })
  root.setAttribute("aria-label",p.label + ". " + p.values.map((v,i)=> v + " " + p.units[i]).join(", "))
}
