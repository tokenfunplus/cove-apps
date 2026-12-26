// A plate is an illustration of a restaurant style. It never decodes private visit photos.
const dishArt = (k) => '<img class="plate" alt="" draggable="false" src="' + Dishes.art(k) + '">';
function storefrontPicker() {
  return (
    '<div class="lookbook">' +
    types
      .map((k, i) =>
        btn(
          "style:" + k,
          (PLATES[i] ? '<img alt="" src="' + PLATES[i] + '">' : "") + "<span>" + tr(k) + "</span>",
          "",
          "styleCard " + (k === form.type ? "picked" : ""),
        ),
      )
      .join("") +
    "</div>"
  );
}
function climate() {
  modal(
    "Street lights",
    muted("Set the season and lighting for the whole street.") +
      '<div class="climate">' +
      weather
        .map((title, i) =>
          btn(
            "season:" + i,
            '<img alt="" src="' +
              (PLATES[types.length + i] || "") +
              '"><span>' +
              icon(weatherIcons[i]) +
              tr(title) +
              "</span>",
            "",
            "weatherCard " + (state.weather === i ? "picked" : ""),
          ),
        )
        .join("") +
      "</div>" +
      btn("stroll", "Full street", "Maximize"),
  );
}
let ledgerMonth = "",
  strolling = false;
function ledger() {
  const entries = venues()
    .flatMap((v) => v.visits.map((d) => ({ d, v })))
    .sort((a, b) => b.d.day.localeCompare(a.d.day));
  const months = [...new Set(entries.map(({ d }) => d.day.slice(0, 7)))];
  if (!months.includes(ledgerMonth)) ledgerMonth = "";
  const subset = entries.filter(({ d }) => d.day.startsWith(ledgerMonth));
  const totals = new Map(),
    styles = new Map(),
    ids = new Set();
  for (const { v, d } of subset) {
    if (d.amount !== "" && d.currency)
      totals.set(d.currency, (totals.get(d.currency) || 0) + Math.round(Number(d.amount) * 100));
    ids.add(v.id);
    styles.set(v.type, (styles.get(v.type) || 0) + 1);
  }
  const book = practice(),
    money = Array.from(
      totals,
      ([unit, cents]) =>
        unit +
        " " +
        (cents / 100).toLocaleString(uiLocale(), {
          maximumFractionDigits: 2,
          minimumFractionDigits: cents % 100 ? 2 : 0,
        }),
    );
  modal(
    book ? "Sample passport" : "My tasting passport",
    '<div class="months">' +
      ["", ...months].map((m) => pick("ledger:" + m, m || "All visits", ledgerMonth === m)).join("") +
      "</div>" +
      '<div class="ledgerLine">' +
      [
        [ids.size, "Places"],
        [subset.length, "Visits"],
        [styles.size + "/12", "Styles"],
      ]
        .map(([n, s]) => "<div><strong>" + n + "</strong>" + eyebrow(s) + "</div>")
        .join("") +
      "</div>" +
      (money.length
        ? '<div class="totals">' + eyebrow("Logged spend") + "<b>" + money.join(" · ") + "</b></div>"
        : "") +
      (book ? btn("menu", "Full menu", "Utensils") : tastingReport(subset)) +
      muted(
        book
          ? "Sample visits only. Tap a stamp to browse the illustrated menu."
          : "Stamps show storefront styles in this period. Tap one to see your visits.",
      ) +
      '<div class="stamps">' +
      types
        .map((k) => {
          const n = styles.get(k);
          return btn(
            (book ? "plate:" : "stamp:") + k,
            (n ? dishArt(k) : "<i>" + icon("Utensils", 23) + "</i>") +
              "<b>" +
              tr(k) +
              "</b>" +
              (n ? "<small>× " + n + "</small>" : ""),
            "",
            "stamp " + (n ? "" : "blankStamp"),
          );
        })
        .join("") +
      "</div>" +
      bar(
        "<h3>" + tr("Visit timeline") + "</h3>",
        eyebrow(txt(subset.length === 1 ? "{0} entry" : "{0} entries", subset.length)),
      ) +
      '<div class="timeline">' +
      subset
        .map(({ v, d }, i) =>
          btn(
            "history:" + v.id,
            '<span class="grow"><strong>' +
              esc(d.dish || v.name) +
              '</strong><span class="sub">' +
              esc(v.name) +
              " · " +
              esc(d.day) +
              "</span></span>" +
              esc(price(d)),
            "",
            "entry",
          ),
        )
        .join("") +
      "</div>",
  );
  const on = $(".months .picked");
  if (on) on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.offsetLeft - 64;
}
function stamped(k) {
  const list = venues().filter((v) => v.type === k && v.visits.some((d) => d.day.startsWith(ledgerMonth)));
  modal(
    uiLocale() === "en" ? k[0].toUpperCase() + k.slice(1) : tr(k),
    eyebrow(ledgerMonth || "All visits") +
      (list.length
        ? list
            .map((v, i) =>
              listEntry(v, i, v.visits.find((d) => d.day.startsWith(ledgerMonth)).dish || tr(v.type)),
            )
            .join("")
        : muted("No visits to this style in the selected period.")) +
      row(btn("passport", "Go back", "ArrowLeft") + primary("newStyle:" + k, "Add a place", "Plus"), "wrap"),
  );
}
function toggleStreet() {
  strolling = !strolling;
  closeModal();
  document.body.classList.toggle("strolling", strolling);
  hud();
}
document.addEventListener("keydown", (e) => {
  if (strolling && e.key === "Escape" && !opened()) toggleStreet();
});
function plateCount() {
  return types.length + weather.length;
}
function setPlate(i) {
  const portrait = i < types.length;
  state.weather = portrait ? [0, 2, 3, 1, 4, 5, 2, 0, 3, 5, 1, 4][i] : i - types.length;
  chosen = portrait ? sample.find((v) => v.type === types[i]).id : sample[0].id;
  district.sync();
  district.postcard(portrait);
}
