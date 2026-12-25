# Setbook 0.5.1

Stable release for Cove 0.1.0-beta.28 or later. Import `package/` or the packed `.coveapp`. To retain existing data, choose the existing Setbook copy when upgrading. The app identity is still `cove/setbook`. Earlier releases remain available.

## Training

- Open **Today → More options → Poster artwork** or **Settings → Poster artwork**. Automatic selection uses the local calendar day and session type. A pinned illustration is stored with the other settings. Eight illustrations depict six athletes, three women and three men. The artwork combines the existing Setbook character with illustrations generated for this build using OpenAI ImageGen. All eight WebP files are bundled.
- Filter the library for demonstrations or open an exercise during a workout. There are 53 animated examples and three plank holds. Switch between front and side views, scrub the repetition or select its start and peak. Reduced motion disables autoplay. The diagrams are schematic.
- Review setup notes and related exercises. Replacing an unstarted exercise keeps compatible targets and rest intervals. Review the load for the new exercise. The saved plan stays unchanged.

## Quick logging and local coach

Type or dictate one exercise per line, for example `Bench press 60 kg 3x8 rest 90s` or `Plank 2 sets 30 seconds`. In an active workout the current exercise can be omitted. Use explicit kg or lb for loaded movements. Review the transcript and parsed sets, then confirm to update the draft. Finish the workout to add it to history. Only the final set can start a rest timer.

Cove handles microphone access, recording and local transcription on supported surfaces. Voice requires the applicable permissions and a working local transcription model. Setbook keeps the input in the form and saves the confirmed workout fields.

History shows observed figures for the selected exercise and period. It defaults to 28 days, supports 1 to 365 days and treats a month in a question as 30 days. Optional interpretation sends the question and displayed figures to `cove.ai.generateLocal`. Adapting a workout can use the local model to fill time and equipment from a request. It validates these fields and previews all changes before applying them. These actions require local generation in Cove and have no cloud fallback. Typed logging, history figures and manual time and equipment controls work without a generative model.

Adapt before logging. The estimate uses 30 seconds per untimed set and the configured rests. Grouped sets, warm-ups and drop sets require manual editing.

## Progress

Record events compare each exercise to all earlier observations. The first result establishes a baseline. Multiple improvements in the same exercise and workout count as one event. Monthly and annual posters export a 1080 by 1350 PNG containing the visible statistics and an exercise label. Private notes and photos stay out of this export. Body photos can be compared with a slider.

Plan completion compares finished working sets to the original targets captured at the start of a saved plan workout. Each exercise is capped at its planned count. Warm-ups and substitutes cannot fill missing sets. Workouts without a snapshot, including older history, are excluded. The percentage does not measure missed calendar days.

## Local verification

From the repository root with Node 24, Playwright Core, Chrome and the Cove CLI available, run

```sh
node --test tests/setbook-studio.test.mjs
node apps/cove/setbook/tests/studio/preview.cjs /tmp/Setbook-preview.html
node apps/cove/setbook/tests/studio/browser.cjs /tmp/setbook-shots /tmp/Setbook-preview.html
coveapp validate apps/cove/setbook/versions/0.5.1/package
coveapp pack apps/cove/setbook/versions/0.5.1/package /tmp/Setbook-0.5.1.coveapp
coveapp validate /tmp/Setbook-0.5.1.coveapp
```

The standalone HTML uses synthetic in-memory data that resets on reload. Speech and generation are disabled there. The browser tests use simulated SDK responses and temporary SQLite records. Check physical microphone input and model quality separately with the intended device and local models.
