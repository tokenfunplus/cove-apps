# Mini App catalog captures

Use the published Cove 0.1.0-beta.28 CLI, Chrome, Node 22+, playwright-core, and sharp.
Make the Node packages available on the module path. Set `COVEAPP_CLI` if the CLI is outside
the default Mac installation.

Run from the repository root with an output directory outside the app packages.

```sh
node development/quartet/catalog.cjs output/Cove-Quartet-1.1.0/catalog
```

Append one or more app names to refresh only their images. The supported names are
`split`, `second-take`, `lumi`, and `marquee`.

The script launches a separate CLI developer preview per app. Each process has disposable
storage and is stopped after capture. The browser only visits that preview and local fixtures.
All inputs are fictional. The receipt dates, film ticket dates, and rehearsal timestamps reflect
the capture session. No microphone, model, or private conversation is used.

Each app gets four lossless WebP files at 3840 × 2160. Open `index.html` to inspect the set
and `APP/metadata.json` for image names, descriptions, captions and source information.

- `cover.webp` is an editorial composition using the app’s own artwork or a high-resolution
  crop of the running app.
- `page.webp` shows the light page. Tall page captures extend the surrounding background on the sides.
- `detail.webp` shows a later action in the same preview after switching to dark mode.
- `chat.webp` pairs the narrow CLI panel with the packaged inline view. The card runs in a
  simulated read-only Chat context using an item reviewed through the preview’s actual
  context action. Its source and the selected draft are checked for agreement.

The script does not build packages or publish media. Capture again after changing source.
