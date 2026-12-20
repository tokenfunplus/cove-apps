"""Export the control assets to use in a new, unpublished package."""
import sys
from pathlib import Path

src = Path(__file__).resolve().parent
css=(src/"cove-controls.css").read_text()
js=(src/"cove-controls.js").read_text()
# Keep already-designed widgets in each package; install only the relevant styles.
slices=['html body :is(input[type="checkbox"],input[type="radio"]):not','html body input[type="range"]:not','html body progress {','html body details > summary {','html body [data-cv-model]']
pos=[0]+[css.index(x) for x in slices]+[len(css)]
sections=dict(zip('bcrpdw',[css[a:b] for a,b in zip(pos,pos[1:])]))
# Use the app's own theme accent and extend the light-on-dark games with dark check marks.
dark={'spire-of-tides':'var(--gold,#dec692)','after-hours':'#f1ae69','pika-roll':'#ef8289','tide':'#8ad4cf','chirp-deck':'#68bfa5'}
extra={
'morsel': '.phone .adjust > summary::before{display:none}',
'spire-of-tides': 'html body .level-strip progress{height:6px} html body .duel-vital progress{height:4px} html body .duel-vital progress::-webkit-progress-value{background:var(--life)}',
'dayflow': 'html body button.cv-choice[data-kind=time]{font-variant-numeric:tabular-nums;width:100%}',
'pika-roll': '#box button.cv-choice[data-kind=color] {padding:4px; width:38px; height:34px; min-height:0; justify-content:center;flex:none} #box button.cv-choice[data-kind=color] :is(.cv-value),#box button.cv-choice[data-kind=color]::after{display:none} #box button.cv-choice[data-kind=color] .cv-chip{width:22px;height:22px}',
'tide':'[data-tide-renderer=webgl] button.cv-choice{display:none!important} html body .cv-choice{width:100%}',
'rowfold':'html body button.cv-choice {font-size:13px;min-width:76px; flex:1}',
'sejian':'html body button.cv-choice[data-for=language] {font-size:12px; flex:none; padding-inline:8px}',
'the-edit':'html body .select button.cv-choice{min-width:0;width:100%}html body .cv-choice[data-kind=color]{max-width:145px}',
'charm-club':'html body button.cv-choice[data-kind=color]{max-width:145px}',
'dosefolio':'html body .field button.cv-choice,html body .time-field button.cv-choice{width:100%}',
}
# These presets describe the first adoption. Existing releases are immutable.
presets = {
    "branchline": "cw",
    "calca": "cdw",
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
    "rowfold": "rw",
    "sejian": "w",
    "spire-of-tides": "rdp",
    "after-hours": "cdw",
    "arcana-atlas": "w",
    "charm-club": "crw",
    "kissa-25": "r",
    "pika-roll": "rw",
    "poco-steps": "c",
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
        # Dayflow already has a menu on every surface.
        source = js.replace("const selector = 'select,", "const selector = '") if app == "dayflow" else js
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
