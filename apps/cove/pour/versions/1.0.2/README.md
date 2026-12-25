# Pour 1.0.2

Stable release for Cove 0.1.0-beta.28 and later. Version 0.4.2 remains available for earlier hosts.

This build replaces the previous browser pickers and panels with Pour controls. Keep the existing copy in Cove and choose Back up & update to retain its data. Package versions are immutable. Increment the version before importing a build with changed contents.

## Interaction design

Use the shared templates in ui.js and the behavior and styling in controls.js and controls.css for new controls. Keep menus, editable suggestions, date and time pickers, toggles, scales, disclosure rows, progress bars and overlays in the Pour theme. Use the custom text field styles with inputmode for numeric entry and check values in app code. The cover button uses a hidden file input to request a photo from the operating system.

Use the arrow keys to navigate lists, days and rating scales. Enter accepts a highlighted suggestion. Escape dismisses the innermost open panel. Typing in a suggestion field also accepts free text. The calendar uses local dates and keeps the selected time until confirmation.

## Language and learning

Use the language button in the top bar to switch between English, Simplified Chinese and Japanese. On first launch, Pour follows the browser language when supported. Changing languages preserves personal names and notes. Japanese quick entry accepts grams, pour counts and elapsed minutes and seconds. Check recognized quantities before saving.

Learn includes 85 entries in 11 topics with cross-language search, bookmarks, related reading and links into the brewing tools. The map shows 11 origins with approximate markers. Exercises are suggestions for home comparisons. Source links give background on the concepts. No article fetch is needed to read the guide.

## Brew and record

- The Brew tab shows one of four original daypart prints. Select the sun to pin an illustration or follow local time. Choose a roast and flavor without creating a bag, or add a bag to track purchases. The daily pick uses the existing taste ranking and prioritizes matching equipment among candidate recipes.
- Each timed pour has a cumulative scale target and an animated estimate based on elapsed time. No scale is connected. Read the actual weight on your scale. Observation-based methods keep their own cues and never infer kettle input from server volume.
- Voice guidance starts only on request. Installed Cove hosts with managed narration offer the local model, compatible speech roles and available device speech. Install a compatible model under Settings > On this Mac and optionally bind a model and voice to a role in the app settings. Pour sends the active language and current recipe cue to Cove. It stores only the source choice per language, with no audio files. Source selection does not grant autoplay.
- Enable Voice guidance on the brew page to complete autoplay review before the clock starts. Alternatively enable it from the timer. A host without automatic playback can read one step at a time. The standalone preview uses available local device voices. If managed synthesis fails, choose another source explicitly. Pause and stop silence the current cue. Turning voice off revokes host autoplay. Cues and five-minute tasting reminders run while the app is visible.
- Lock disables changes to timer controls. Hold Finish for 1.2 seconds or unlock. A saved running timer uses elapsed wall time, including time spent away from Pour. Pause before switching devices if you want the clock to stop.
- Pair the same installed copy with editing enabled. Send a recipe and select Load recipe on the receiving side, or resume the shared timer. Use one device to control it at a time. Writes check the previous snapshot. A session ID prevents duplicate journal entries. Offline changes are not queued.
- Bag covers are small JPEG thumbnails stored inside the app database. Label text is reviewed before filling empty fields. A pasted label also works without OCR. Journal JSON excludes the photos. Opening date, price, source, finished and buy-again flags are optional. Remaining cups use the best rated dose when available. Cost is based on the original bag weight and grouped by currency.
- Quick log can fill brewing fields from a short dictated note on supported hosts. Check the recognized values and save manually. Rate a cup, select an impression and optionally score six dimensions. A linked experiment checks all controlled parameters before saving. Detach the cup to record a different recipe.
- Lab compares three cups, changing just temperature, grind, coffee or water. Changing water rescales the pour weights. The comparison plots target steps and, when every cup has a profile, radar shapes. Ending an experiment keeps its journal entries.
- The local barista uses up to 30 eligible cups, showing summary evidence and two recent cups. Turning off learning excludes all past cups. Excluded ratings, private notes, photos and prices are never sent to the model. With approval, Cove's local generation chooses among recipe candidates and explains the choice. Missing or invalid output falls back to recipe rules. All recipe changes require review. Check capacity and timing when scaling.
- Insights shows a calendar, period comparisons and a previewable PNG. The image is drawn directly on canvas for compatibility with sandboxed hosts. Learn includes guided motions, the 4:6 split, cross sections, grind sizes, a ratio calculator and the origin map.

## Storage and verification

The original SQL schema is unchanged. The startup file matches the desktop migration, which the paired phone verifies. Additional fields are optional. Session checkpoints, recipe offers and the active experiment use settings rows. Closing a session or dismissing an offer replaces its content with a timestamp so phone editing permission is sufficient.

From the cove-apps root, use Node 24 and an available Cove CLI. Browser checks require Chrome and playwright-core. The phone check also needs Go and a Cove source checkout at COVE_ROOT.

```sh
node --test tests/pour-*.test.mjs
coveapp validate apps/cove/pour/versions/1.0.2/package
node apps/cove/pour/tests/studio/preview.cjs
node apps/cove/pour/tests/studio/run.mjs
POUR_PREVIOUS_PACKAGE=apps/cove/pour/versions/0.4.2/package node apps/cove/pour/tests/studio/run.mjs
node apps/cove/pour/tests/studio/portable.cjs /tmp/Pour.html
node apps/cove/pour/tests/studio/offline.cjs /tmp/Pour.html
node apps/cove/pour/tests/studio/trilingual.cjs /tmp/Pour.html
node apps/cove/pour/tests/studio/controls.cjs /tmp/Pour.html
```

The offline preview uses separate browser storage. It cannot access installed Cove data or pair a device. The offline test simulates device permissions, speech, label recognition and the local model. Exercise those tools on a configured device to verify hardware behavior.
