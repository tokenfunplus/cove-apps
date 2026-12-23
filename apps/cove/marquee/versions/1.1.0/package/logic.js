const designs = Array.from({ length: 6 }, (_, i) => i);
function poster(f) {
  const x = ["0%", "50%", "100%"][f.art % 3],
    y = f.art < 3 ? "0%" : "100%";
  return `<span class="still" style="background-position:${x} ${y}" aria-hidden="true"></span>`;
}
