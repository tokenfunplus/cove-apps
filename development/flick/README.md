# Flick 1.5.1

A stop-motion studio for Cove 0.1.0-beta.29 or later.

## Start here

- In Cove, open **My apps → Import app**, choose `Flick.coveapp`, review permissions and open the app. To upgrade, select the existing copy during import. Use **Studio menu → Language** for English, Simplified Chinese, Korean or Japanese.
- For a quick tour, open **My first film** from the studio menu. Add the three groups of poses and play the twelve-frame result. **Reels → Five little visitors** loads the editable five-character film with eight Foley layers. Original daylight and moonlit fox reels remain available.
- Open `Flick.html` in Chrome for a one-file preview without Cove. Drop pictures or a project into the window to start. It works offline. Save a project or film before closing. Changes to the preview last for this session only.

## Direct a performance

1. Open **Reels → New reel**, then **Puppets**. Select Fox, Bunny, Penguin, Bear or Cat. The three-dimensional sets and articulated parts are original Blender renders. Flick moves the joints and composites the layers on a two-dimensional canvas.
2. In **Pose**, drag an ear or paw to turn it. Drag the body to reposition the character. Tap an eye to blink. Drag the prop and watch the character follow it. Use **Shoot again** to record one exposure and keep posing.
3. In **Motion**, draw a path for the puppet or its prop. Set the number of frames, choose timing, and preview. For a change between two poses, start with the same puppet as the current frame and adjust the new pose before switching to Motion. Each character also has a signature move.
4. In **Lighting**, move the sun on the stage and adjust the softness, warmth, focus and weather. The lighting is simulated. The sun handle and motion guide stay out of the export. Insert a pose or sequence and choose **Edit → Pose** to refine a single frame.
5. **Fox · Meadow** and **Fox · Moonrise** are separate pose sheets. Queue individual pictures with **+** and insert the group. Two paper sets also support manual positioning and in-betweens.

## Photograph a scene

- Allow Camera for this copy. Capture one to four exposures on the Mac. Or import up to 36 JPEG or PNG images in filename order. Flick stores a working copy up to 1600 pixels on the longer side. Keep your original photo files.
- Turn on **Onion skin** to align the next exposure. Compatible Cove builds expose `cameraReference` and can show the last frame inside their trusted camera. The reference never becomes part of the photo. Older hosts offer alignment after capture. The desktop host and phone page must both support live alignment.
- In the review, compare to the preceding adjusted picture, lock the first reference, discard one photo or apply the framing to all. **Auto align** estimates small translations of a textured background. Check for uncovered edges. It cannot correct large rotations, a change of camera angle or movement of the entire set.
- For a paired phone, grant camera and editing access separately. With compatible phone pages, choose one or three photographs and a 3 or 10 second timer. Old pairings support one photograph. Review the photo on the phone, then choose explicitly whether to save to the Mac. Phone access is limited to this copy. Use the Mac to clear unused media.

## Cut, plan and add sound

Use the wheel next to the timecode to scrub. Drag a filmstrip image to reorder it, or drag its right edge to extend a hold. Widths scale logarithmically. Use **Shift + arrows** or **Select** to choose a range and **Space** to loop it. Use **[** and **]** for relative hold changes. In Edit, click **Hold** on a range to use one value. **D** duplicates, **T** opens titles, and **F** starts a countdown for a screening.

- **Framing & cuts** selects 16:9, 9:16, 4:3 or square. Put the cursor on a cut and choose a dissolve or wipe. Transitions span up to three positions. Drag captions directly on their preview. Select multiple frames for a progressive reveal.
- **Storyboard** accepts a local outline, manual steps or an optional model-generated shot list. Review the text before sending it to a selected model, which may run remotely. **Shot guide** maps seconds to exposure ticks, identifies the next shot and can loop a finished section. **Check frames** looks locally for repeated images, light jumps, changes of framing and long holds. You decide what to edit.
- In Chat select the reel's text context. The timing card can change speed and accent the endpoints. Use **Try in Flick** and compare the two timings before applying. A/B is a visual preview of the active reel or the selected range. Speed is global to the reel. Chat drafts require review. Pictures and audio are excluded from these requests.
- **Sound desk** mixes up to eight layers. Drag a narration, effect or ambient file onto the desk, or add a built-in effect. For imports use WAV, MP3 or M4A that the browser can decode, up to 16 MB and 30 seconds each. Set level, start, trim and repeat. Imported clips are stored locally in mono at 24 kHz, up to 75 seconds total per copy. Keep a copy of original recordings. Playback and export with sound support up to three minutes.

## Save and recover

Edits save in the installed copy. Up to 16 reels, 144 positions per reel and 32 session undo steps per reel, subject to available storage. Concurrent changes may require a reload or saving a separate copy. **Reels → Projects** includes the latest ten rolling snapshots and can recover uncommitted photo uploads. Recovery creates a new reel. Photos needed by a snapshot remain protected. Clearing unused photos also clears undo history.

- **Back up reel** includes working photos, sound, captions and editable data. Save every numbered JSON part together. Cove reviews each download and limits text files to 1 MiB. Flick supports up to 200 parts. Drop all parts on Flick together or open them individually. Review before saving a separate copy. A database-only host backup omits the actual photo files.
- **Export** produces a film, still or contact sheet. Installed copies can also export groups of 36 JPEG frames in a ZIP. A film includes titles, transitions and holds for one pass through the reel. A frame ZIP has one image per timeline position. On compatible browsers a film uses H.264 with optional AAC. A recording fallback may use WebM and needs a visible window. The host's single video limit is 32 MiB.
- Flick checks each export format with `cove.media.supportsExport` and checks the browser's encoders separately. With an older SDK it reads `mediaExportFormats` from the current host context. If neither is available, Mac hosts from beta.29 support both film formats. Older phone pages offer PNG stills, JPEG contact sheets and ZIP frame sets when export is enabled. Flick refreshes the available formats when the host context changes and checks the selected format again before saving.

## Verification and rebuilding

From the repository root with Node 22+, Chrome, playwright-core and the Cove CLI available, run the following. Keep generated files in the temporary directory. The installed test starts a local service with a fresh profile, a virtual camera and disposable data. Set `COVE_LOCAL_SERVICE` or `COVEAPP` to override the macOS defaults.

```sh
root="$PWD"
app="$root/apps/cove/flick/versions/1.5.1/package"
out="$(mktemp -d)"
export COVE_DATA_DIR="$(mktemp -d)"
node --test tests/flick*.test.mjs
node tests/flick-bridge.cjs
coveapp validate "$app"
coveapp pack "$app" "$out/Flick.coveapp"
coveapp validate "$out/Flick.coveapp"
node development/flick/standalone.cjs "$out/Flick.html"
cd "$out"
node "$root/tests/flick-installed.mjs" --preview "$app"
node "$root/tests/flick-installed.mjs" "$out/Flick.coveapp"
node "$root/tests/flick-theatre.cjs" "$out/Flick.html"
```

The bridge test simulates the phone, model and Chat surfaces. For a hardware check, pair a phone, enable camera and editing, take and approve one exposure, align and save it, and check the Mac timeline. Repeat with cancellation. For a provider check, review a short storyboard request, generate a plan, review the returned lines and inspect the Chat draft before sending.

To verify upgrade compatibility, run the installed test with the new archive followed by `--upgrade-from /path/to/Flick-1.5.0.coveapp`. The same check accepts a 1.0.0 archive. Use the patched Local Service with `COVE_REQUIRE_CAMERA_REFERENCE=1` to require live alignment. The camera and permission regression uses temporary synthetic media. The optional `FLICK_GALLERY=1` flag writes screenshots of the simulated Chat fixtures for local review.

## Artwork

See `development/flick/atelier/README.md` for the five sets and articulated cast. The remaining instructions cover the original two fox pose banks.

The packaged images are ready to use. Only rebuild them when editing the miniature sets. The modeling scripts create the character, materials, lighting and movements from scratch. Use Blender 5.2 with Cycles, Node, sharp 0.35.5 and lucide 1.8.0. Make the build dependencies available to Node outside of the app. Start at the repository root with Blender on PATH. A high-resolution still may be rendered separately with `SIZE=300` in a scratch copy of the art directory.

```sh
export F="$PWD/apps/cove/flick/versions/1.5.1/package"
cd development/flick
mkdir -p felt
blender -b --factory-startup --python-exit-code 1 -P theatre.py -- $(seq 0 23)
SAMPLES=16 blender -b --factory-startup --python-exit-code 1 -P night.py -- $(seq 24 39)
node build.cjs
```

The image bank is generated in `proofs.js` and the numbered strip scripts. Keep the Lucide license beside the compiled icons. Raw PNGs and Blender intermediates stay outside the package.
