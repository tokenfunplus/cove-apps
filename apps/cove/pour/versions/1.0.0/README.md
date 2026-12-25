# Pour 1.0.0

Stable release for Cove 0.1.0-beta.28 or later. The historical 0.4.2 sources and distribution metadata stay in place.

## Brew and record

- The Brew tab shows one of four original daypart prints. Select the sun to pin an illustration or follow local time. Choose a roast and flavor without creating a bag, or add a bag to track purchases. The daily pick uses the existing taste ranking and prioritizes matching equipment among candidate recipes.
- Each timed pour has a cumulative scale target and an animated estimate based on elapsed time. No scale is connected. Read the actual weight on your scale. Observation-based methods keep their own cues and never infer kettle input from server volume.
- Voice guidance starts only on request. Supported Cove hosts review autoplay and read the current target and next pour through a local device voice. A host with only per-utterance review can read one step at a time. Other browsers can use a matching local SpeechSynthesis voice. Turning voice off revokes host autoplay. After pausing, enable voice again. Cues and five-minute tasting reminders run while the app is visible.
- Lock disables changes to timer controls. Hold Finish for 1.2 seconds or unlock. A saved running timer uses elapsed wall time, including time spent away from Pour. Pause before switching devices if you want the clock to stop.
- Pair the same installed copy with editing enabled. Send a recipe and select Load recipe on the receiving side, or resume the shared timer. Use one device to control it at a time. Writes check the previous snapshot. A session ID prevents duplicate journal entries. Offline changes are not queued.
- Bag covers are small JPEG thumbnails stored inside the app database. Label text is reviewed before filling empty fields. A pasted label also works without OCR. Journal JSON excludes the photos. Opening date, price, source, finished and buy-again flags are optional. Remaining cups use the best rated dose when available. Cost is based on the original bag weight and grouped by currency.
- Quick log can fill brewing fields from a short dictated note on supported hosts. Check the recognized values and save manually. Rate a cup, select an impression and optionally score six dimensions. A linked experiment checks all controlled parameters before saving. Detach the cup to record a different recipe.
- Lab compares three cups, changing just temperature, grind, coffee or water. Changing water rescales the pour weights. The comparison plots target steps and, when every cup has a profile, radar shapes. Ending an experiment keeps its journal entries.
- The local barista uses up to 30 eligible cups, showing summary evidence and two recent cups. Turning off learning excludes all past cups. Excluded ratings, private notes, photos and prices are never sent to the model. With approval, Cove's local generation chooses among recipe candidates and explains the choice. Missing or invalid output falls back to recipe rules. All recipe changes require review. Check capacity and timing when scaling.
- Insights shows a calendar, period comparisons and a previewable PNG. The image is drawn directly on canvas for compatibility with sandboxed hosts. Learn includes guided motions, the 4:6 split, cross sections, grind sizes, a ratio calculator and seven origins.

## Storage and verification

The original SQL schema is unchanged. The startup file matches the desktop migration, which the paired phone verifies. Additional fields are optional. Session checkpoints, recipe offers and the active experiment use settings rows. Closing a session or dismissing an offer replaces its content with a timestamp so phone editing permission is sufficient.

From the cove-apps root, use Node 24 and an available Cove CLI. Browser checks require Chrome and playwright-core. The phone check also needs Go and a Cove source checkout at COVE_ROOT.

```sh
node --test tests/pour-*.test.mjs
coveapp validate apps/cove/pour/versions/1.0.0/package
node apps/cove/pour/tests/studio/preview.cjs
node apps/cove/pour/tests/studio/run.mjs
POUR_PREVIOUS_PACKAGE=apps/cove/pour/versions/0.4.2/package node apps/cove/pour/tests/studio/run.mjs
node apps/cove/pour/tests/studio/portable.cjs /tmp/Pour.html
node apps/cove/pour/tests/studio/offline.cjs /tmp/Pour.html
```

The offline preview uses separate browser storage. It cannot access installed Cove data or pair a device. The offline test simulates device permissions, speech, label recognition and the local model. Exercise those tools on a configured device to verify hardware behavior.
