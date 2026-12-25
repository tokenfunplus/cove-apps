# Tide 1.8.1

This version updates `quiet-practice/tide`. Import the package and choose **Update** for the existing copy. Open that copy on the Mac once before reconnecting a phone. The first four SQLite migrations are identical to 1.4.3. The fifth migration adds optional scene, landscape and mood fields, a date index and per-copy settings. A new copy can start on compatible paired phones using the bundled startup schema.

## Practice

Choose Reset, Daily calm, Sleep, Morning or Free. Tap the clock to set 1–60 minutes and a breathing rhythm. Each practice remembers its own music, mix, cues, scenery, duration, rhythm, intention and guidance frequency. System language, voice, master mute, timer visibility, low power and control visibility apply across practices. Settings offers a reset for the selected practice.

The three rhythms use 4/6, 4/4 or 4/2/6 seconds. Only whole cycles begin. Any remaining four seconds are a quiet rest following the last exhale. Escape pauses an active session. Another press while paused ends it. Hiding the page pauses playback. Tap the scene or use Tab to bring back faded controls. On a paired phone, keep the app in the foreground and tap the host's **Enable voice** control to unlock audio for narration.

In Sound, set each of six synthesized nature layers independently, loop a track, shuffle the five bundled recordings, or choose Off. Eyes closed adds rising and falling tones, a short hold cue and a completion chime. Master mute includes speech and cues. Scenery includes six procedural views. Low power reduces resolution and update rate, and stops idle motion. The system reduced-motion preference keeps the ring still.

## Guidance and records

- Built-in English, Japanese and Simplified Chinese captions follow elapsed time. Narration and local AI are independently optional. Narration needs Cove speech access, a compatible model and consent. The first and last captions are part of the app. The local model can supply up to four intervening lines per request. Slow or unavailable generation leaves the built-in script in place.
- Only `ai.generateLocal` is used. Personalized guidance sends the selected practice, intention, optional text and recent lines to Cove's on-device model. Tide clears the free-text note from the field when practice starts and never writes it to its database. Cove manages model tasks and their retention.
- Only completed sessions enter the journal. Mood is optional and can be changed or removed there. Select a day to filter the month and select it again to see the full month. Dates use the current device's local timezone. The seven-day total always ends today. A read-only phone can practice without saving.
- An explicitly requested reflection uses only aggregated monthly counts, minutes and mood counts. Tide clears the reflection when leaving the calendar. The last 12 sessions are available for CSV export or selection via `practice.recent`. Only date, rhythm and duration are shared. Existing saved Chat snapshots remain readable.
- A failed save can be retried while the page stays open. Closing or reloading discards unsaved changes.

## Local checks

Run these commands from this version directory using Node 24. The two browser checks require Chrome and playwright-core. The installed check starts a disposable local service in a new temporary data directory and declines optional grants.

```sh
node --test tests/*.test.mjs
node tests/surfaces.mjs
coveapp validate package
coveapp pack package /tmp/Tide-1.8.1.coveapp
coveapp pack ../1.4.3/package /tmp/Tide-1.4.3.coveapp
node tests/installed.mjs /tmp/Tide-1.8.1.coveapp /tmp/Tide-1.4.3.coveapp
```

The surfaces test simulates the SDK, speech events and model output. The installed test uses real Cove storage and accelerates the practice clock. Set `TIDE_REALTIME=1` to run the one-minute upgrade scenario in real time with playback measured in muted Chrome. A real speech model and a paired device require separate listening and device checks.

See [recording licenses](package/MUSIC-LICENSES.md). Ambient sound, cue tones and visuals run locally from code.
