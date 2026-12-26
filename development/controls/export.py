"""Export the control assets to use in a new, unpublished package."""
import sys
from pathlib import Path

src = Path(__file__).resolve().parent
css=(src/"cove-controls.css").read_text()
js=(src/"cove-controls.js").read_text()
# Keep already-designed widgets in each package; install only the relevant styles.
slices=['html body :is(input[type="checkbox"],input[type="radio"]):not','html body input[type="range"]:not','html body progress {','html body details > summary {','/* Hide pickers']
pos=[0]+[css.index(x) for x in slices]+[len(css)]
sections=dict(zip('bcrpdw',[css[a:b] for a,b in zip(pos,pos[1:])]))
# Use the app's own theme accent and extend the light-on-dark games with dark check marks.
dark={'spire-of-tides':'var(--gold,#dec692)','after-hours':'#f1ae69','pika-roll':'#ef8289','tide':'#8ad4cf','chirp-deck':'#68bfa5'}
extra={
'morsel': '.phone .adjust > summary::before{display:none}',
'spire-of-tides': 'html body .level-strip progress{height:6px} html body .duel-vital progress{height:4px} html body .duel-vital progress::-webkit-progress-value{background:var(--life)}',
'dayflow': 'html body button.cv-choice[data-kind=time]{font-variant-numeric:tabular-nums;width:100%}',
'pika-roll': '#box button.cv-choice[data-kind=color] {padding:4px; width:38px; height:34px; min-height:0; justify-content:center;flex:none} #box button.cv-choice[data-kind=color] :is(.cv-value),#box button.cv-choice[data-kind=color]::after{display:none} #box button.cv-choice[data-kind=color] .cv-chip{width:22px;height:22px}',
'tide':'html body .cv-choice{width:100%}',
'rowfold':'html body button.cv-choice {font-size:13px;min-width:76px; flex:1}',
'sejian':'html body button.cv-choice[data-for=language] {font-size:12px; flex:none; padding-inline:8px}',
'the-edit':'html body .select button.cv-choice{min-width:0;width:100%}html body .cv-choice[data-kind=color]{max-width:145px}',
'charm-club':'html body button.cv-choice[data-kind=color]{max-width:145px}',
'dosefolio':'html body .field button.cv-choice,html body .time-field button.cv-choice{width:100%}',
}
# Reuse the existing compact language labels. Only the custom opener is interactive.
for app, host in (("bay", ".bayLang"), ("fluff-factory", "#languagePicker")):
    extra[app] = f"""
html body {host} > button.cv-choice {{
  position:absolute; inset:0; width:100%; height:100%; min-height:0;
  border:none; background:transparent; padding:0; color:inherit;
}}
html body {host} > button.cv-choice::after,
html body {host} > button.cv-choice .cv-value {{ display:none }}
"""
extra["fluff-factory"] += """
html body .cv-popup:not([data-dark]) {background:#fffaf0; color:#5b3928; --cv-hi:#ffe1ce; --cv-ink:#82381f}
"""
extra["bay"] += """
html body #studioContent button.cv-choice {max-width:100%; min-width:0; font-size:13px}
html body .wipe input[type=range] {height:100%; background:none; opacity:0; cursor:ew-resize}
"""
extra["setbook"] = """
:root {--cv-check:#14243c}
html body .cv-popup, html body .cv-popup[data-dark] {
  background:var(--panel); color:var(--ink); border:2px solid var(--stroke);
  box-shadow:var(--offset); --cv-hi:var(--gold); --cv-ink:#14243c;
}
html body .cv-popup [role=option][aria-selected=true]:not([data-active]) {color:var(--ink)}
html body .cv-popup :is([role=option][data-active],button:enabled:hover) {color:var(--cv-ink)}
html body :is(.nut-field,.pl-fields,label) > button.cv-choice {width:100%; min-width:0}
html body .pr-load button.cv-choice {min-height:32px; padding:5px 9px}
html body button.cv-choice[data-kind=file] {margin-block-end:8px}
"""
extra["pigeon-post"] = """
:root {--cv-brand:#96372c;--cv-line:#946744;--cv-wash:#fff1d6}
html body button.cv-choice,
html body button.cv-choice:hover:enabled {
  background:linear-gradient(#fff4d9b8,#ffffef80),#fff6e4 url(assets/cream.webp) center / 125% 150%;
  border:1.5px solid #946744; border-radius:11px 9px 12px 10px; padding:9px;
  box-shadow:inset 1px 2px 3px #6e442854,0 1px #fff3d8; color:#40291b;
}
html body .cv-popup, html body .cv-popup[data-dark] {
  background:#f9e3bf url(assets/cream.webp) center / 130% 165%;
  border:2px solid #895336; color:#40291b; font:600 15px/1.4 var(--type);
  --cv-ink:#792e24; --cv-hi:#bb814b45;
  box-shadow:inset 0 1px 3px #fff5cc,0 3px 0 #56311c,0 6px 14px #3f211379;
}
html body input[type=checkbox]:not([hidden]) {width:22px; height:22px}
@media (forced-colors:none) {
  /* The three preferences use sliding clay knobs instead of check marks. */
  #preferences input[type=checkbox] {display:block}
  #preferences input[type=checkbox]::before {border:0; opacity:1; transform:none}
}"""
extra["ripple"] = """
html body button.cv-choice[data-kind=color] {flex:none; padding:4px; width:46px}
html body button.cv-choice[data-kind=color] .cv-value {display:none}
"""
extra["forma-id"] = """
html body .cv-popup:not([data-dark]) {--cv-ink:#4c30bc; --cv-hi:#eeeaff}
html body #before input#split {opacity:0}
html body #paintBox input#hue::-webkit-slider-thumb {margin:0}
html body button.cv-choice[data-for=fileLimit] {max-width:100%; flex:1}
"""
# These apps already own the visible listbox. Preserve their keyboard contracts.
own_menu = {"dayflow", "lumi", "second-take", "marquee", "split", "spire-of-tides"}
# Export styles only for the control families in each app.
presets = {
    "bay": "crpdw",
    "fluff-factory": "crw",
    "forma-id": "rw",
    "marquee": "cdw",
    "ripple": "crpw",
    "setbook": "crpdw",
    "split": "dw",
    "wobble-club": "crw",
    "lumi": "crdw",
    "second-take": "crdw",
    "orrery": "r",
    "pitch": "r",
    "pigeon-post": "cw",
    "blackwood-express": "r",
    "room-404": "r",
    "sprout": "c",
    "epoch": "d",
    "nami-rail": "",
    "sora-yu": "",
    "folio": "",
    "branchline": "cw",
    "calca": "crdw",
    "cozy-cove": "p",
    "dayflow": "cdw",
    "diff": "cpw",
    "dosefolio": "cdw",
    "duskbell-keep": "d",
    "fuu-post": "d",
    "foldwalk": "dw",
    "guilie": "c",
    "inkproof": "r",
    "japanese-review-book": "d",
    "morsel": "cdw",
    "rowfold": "crw",
    "receipt-ledger": "cdw",
    "interview-notes": "c",
    "recipe-prep": "pd",
    "product-image-studio": "crw",
    "sejian": "w",
    "spire-of-tides": "rdpw",
    "after-hours": "crdw",
    "arcana-atlas": "w",
    "charm-club": "crw",
    "kissa-25": "crw",
    "pika-roll": "rw",
    "poco-steps": "cw",
    "the-edit": "crpw",
    "chirp-deck": "cr",
    "tide": "rpw",
    "pageskiff": "crpdw",
}

def assets(app):
    kinds = presets[app]
    style = "".join(sections[k] for k in "bcrpdw" if k in "b" + kinds)
    if app in dark:
        style += "\n:root{--cv-brand:" + dark[app] + ";--cv-check:#18231d}\n"
    if app in extra:
        style += "\n" + extra[app] + "\n"
    yield "cove-controls.css", style
    if "w" in kinds:
        source = js.replace("const selector = 'select,", "const selector = '") if app in own_menu else js
        yield "cove-controls.js", source
    elif "r" in kinds:
        yield "cove-controls.js", (src / "range.js").read_text()


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in presets:
        sys.exit("Usage: python3 export.py APP NEW_OUTPUT_DIRECTORY")
    output = Path(sys.argv[2])
    output.mkdir(parents=True, exist_ok=False)
    for name, content in assets(sys.argv[1]):
        (output / name).write_text(content)
