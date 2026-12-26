"use strict";
const drawing = (body, w = 32, h = 32) =>
  '<svg class="paint" aria-hidden="true" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 40 40" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
  body +
  "</svg>";
const sketches = {
  library: drawing(
    '<g transform="rotate(-14 20 23)"><rect x="5" y="5" width="25" height="29" rx="2.5" stroke="#906233" fill="#fff5dc"/><rect x="8" y="8" width="19" height="20" fill="#dd7138"/></g><g transform="rotate(10 25 23)"><rect x="12" y="7" width="25" height="29" rx="2.5" fill="#fff8ea" stroke="#75422c"/><path fill="#70bec0" d="M15 10h19v19H15z"/><circle cx="28" cy="16" r="4" fill="#ffdc7b"/><path d="M15 25l7-9 9 13H15" fill="#306c58"/><path d="m20 29 9-8 5 4v4" fill="#284f54"/></g>',
    29,
    29,
  ),
  day: drawing(
    '<circle cx="19" cy="19" r="9" fill="#f9b336" stroke="#c46a16"/><path stroke="#cc7117" stroke-width="2.6" d="M19 3v3m0 26v3M3 19h3m26 0h3M8 8l2 2m18 18 2 2M8 30l2-2m18-18 2-2"/><path d="M13 19q0-5 6-6" stroke="#ffe49a" stroke-width="2"/>',
    27,
    27,
  ),
  amber: drawing(
    '<path stroke="#c55525" fill="#ef8944" d="M7 23a13 13 0 0 1 26 0z"/><path stroke="#b66438" stroke-width="2.3" d="M20 4v2M6 9l2 2m26-2-2 2M5 27h30M12 32h16"/>',
    27,
    27,
  ),
  moon: drawing(
    '<path d="M23 5a15 15 0 1 0 12 20Q11 29 23 5Z" fill="#f7cb77" stroke="#915426"/><path d="M30 4q0 7-6 8 6 1 6 8 1-7 6-8-5-1-6-8" fill="#7aa6b6" stroke="#396577"/>',
    27,
    27,
  ),
  inspect: drawing(
    '<g transform="rotate(-42 20 20)"><rect x="17" y="25" rx="2" width="6" height="15" stroke="#56301d" fill="#bf733a"/><circle cx="20" cy="14.5" r="12" stroke="#744525" fill="#ffda8e"/><circle cx="20" cy="14.5" r="8.6" stroke="#774520" fill="#7cb5bc"/><path d="M15 14q0-4 5-4" stroke="white" stroke-width="2.5"/></g>',
    26,
    26,
  ),
  peek: drawing(
    '<path d="M4 20q16-24 32 0Q20 44 4 20Z" fill="#fdf4df" stroke="#315157" stroke-width="2.4"/><circle cx="20" cy="20" r="8" fill="#388080"/><circle cx="20" cy="20" r="4" fill="#173d40"/><circle cx="22" cy="17" r="1.9" fill="white"/>',
    26,
    26,
  ),
  hint: drawing(
    '<path d="M16 30q0-3-3-6a10 10 0 1 1 14 0q-3 3-3 6Z" fill="#ffda68" stroke="#a46020" stroke-width="2.1"/><path d="M14 18q0-6 6-6" stroke="#fff9c6" stroke-width="3"/><path d="M16 32h8m-6 4h4" stroke="#78502e" stroke-width="2.6"/><path stroke="#d47522" stroke-width="2.5" d="M20 2v2m12 3 2-1m-1 10 3 1M8 7 6 6m1 10-3 1"/>',
    26,
    26,
  ),
};
function lampControl() {
  const k = data.light || "day";
  return control("light", T("light") + " · " + T(k), sketches[k], "tool skylight");
}
function meter(p) {
  const n = count(p),
    placed = p.placed.length;
  const stops = n <= 12 ? n : 12;
  let beads = "";
  for (let i = 1; i <= stops; i++) beads += '<i class="' + (placed * stops >= i * n ? "filled" : "") + '"></i>';
  return '<div class="beads" style="--dots:' + stops + ";--fraction:" + placed / n + '">' + beads + "</div>";
}
function sealMark() {
  return '<div class="medal"><img alt="" src="' + MARK + '"></div>';
}
function painted(a, key, cls = "") {
  return control(a, T(key), sketches[a] + "<span>" + esc(T(key)) + "</span>", cls);
}
function inspectControl() {
  return control("inspect", T("inspect"), sketches.inspect, "tool seeWood");
}
