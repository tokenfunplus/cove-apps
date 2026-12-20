# Embedded browser controls

Each App needs its own local files to run offline inside a Cove frame. The source here is used for **new versions only**. Keep the files in already published packages unchanged.

Run `python3 development/controls/export.py pageskiff .artifacts/new-controls` from the repository root. Copy the generated assets into a new package. Include the stylesheet after local styles and the deferred script after the App scripts on each applicable surface. For PageSkiff, run `node build.cjs --pack` from the version directory to rebuild the standalone editor too.

The presets select base styles, checks and radios (c), sliders (r), progress (p), disclosures (d) and popup widgets (w). Apps with their own custom controls can omit individual groups. A slider-only script keeps the fill aligned with assigned values. For choice popups, retain a labelled, single-value field for the form value, reset and input/change handlers. The widget owns the visible trigger and keyboard focus. Use hidden file inputs with a styled opener when possible. The system file dialog still belongs to the operating system.

Run the following with Node 24, installed Chrome and a recent Cove CLI that supports all stable Apps. The preview server uses disposable data and simulated model requests.

```sh
node tests/control-interactions.cjs
COVEAPP_DEV_CLI=/path/to/coveapp node tests/controls-browser.cjs
node tests/diff-surfaces.mjs
```

The first check covers dynamic controls, form reset, disabled options, keyboard navigation, file selection and modal behavior in five locales. The second opens the latest stable version of each App and inspects its initial surface. Pass App slugs as arguments to restrict the check. App-specific suites cover further workflows.
