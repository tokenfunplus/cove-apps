# Gather 1.1.0

Gather is an illustrated seating studio for Cove 0.1.0-beta.29 or later. Open the event name to start a gathering. The sample is a fictional garden reception with 56 guests, a pinned head table and four people left to seat. The first edit saves a copy.

## New in 1.1

- Open Tables in the sidebar to see availability and locate each table. Select a table to inspect its seating chart and guest list together. The arrows move between tables. Hover over a name to locate a chair. Use the plan menu to switch between guests, seat numbers, meals and arrivals. Press `/` to search.
- Select an unseated guest to see a proposed seat or a set of seats for a linked party. Review the highlighted seats before accepting. The suggestion keeps seated guests in place. When comparing full plans, pick a change and switch between Before and After to see the move.
- Select a table on the 3D floor or open it from the inspector. Select a name tag to see the room from that chair. Drag to look around, use the arrows to switch seats and select the chair icon to return to the table. Change the lighting without leaving the seat. The table settings, candles and greenery are illustrative.
- After check-in, open the guest's seat pass from the confirmation. The PNG includes the event title, date, this guest's name, seat and a locator map. Check the event and table names before sharing. Keep the staff check-in view private.
- Update the existing installed copy to retain saved events. Version 1.1 uses the same SQL schema as 1.0. The new document reading permissions are optional. The offline file and another installed copy use separate storage.

## Working with a plan

1. Set the room dimensions and the initial table count. Choose Garden, Seaside, Gallery or Supper. Use zero tables for a blank room.
2. Add guests individually or paste CSV or TSV into Import. Use the columns Name, Group, RSVP and Meal. A header lets you reorder the columns. A blank reply means Yes. Pending guests reserve space. Declines release seats. Matching names are skipped unless you opt to keep them during review.
3. Drag a table or decoration. Use the arrow keys on a selected object for small steps and Shift for larger steps. Use a wheel or pinch to zoom. Click the percentage to fit. Select a table to change its shape, capacity or orientation, or to visit it in 3D.
4. Drag a guest to a seat, tap a guest and choose a seat, or open an empty chair to search. Drag between occupied chairs to swap. Drag an occupied chair back to the guest list to unseat. A pin protects an exact seat. Search highlights matches on the plan.
5. Add same-table and separate-table rules. Set a shorter walk preference in guest details. Compare Fill gaps, By group and Mix groups before applying a plan. Use Undo to step back. Duplicate an event to keep an independent version.
6. In 3D, drag to orbit and scroll or pinch for distance. Use the arrows to visit each table, toggle the projected guest labels and compare day and evening. The image export captures the venue without the guest label overlay. This view requires WebGL 2.
7. Use Check-in at the door. Check-in confirms a pending RSVP. Select Arrived to undo a check-in. A paired phone opens this view and can record arrivals when connected with editing enabled.
8. Export the plan as PNG, save the roster as CSV or print the floor plan, seating directory, table signs, individual place cards and attendance list as A4 PDFs. Place cards print ten per sheet. Print at actual size. The PDFs contain raster artwork. Review warnings before printing. Files may contain names and dietary information.

## Data and limits

Gather stores a revisioned event document in the installed copy's local SQL database. Old edits are rejected when another view has saved changes. Close the stale sheet and refresh before editing again. Open views check for changes while idle. A new session opens the most recently changed event. Undo history is local to one view and clears on reload, event switch or external update.

One copy holds up to 40 events. Each event supports up to 240 guests, 40 tables, 28 decorations including the entrance, 240 pair rules and a 207,000-byte encoded record. Tables hold 2–12 seats. The room can be 10–60 m wide and 8–60 m deep. The seating algorithm uses deterministic retries with grouped components, hard pair constraints, pinned seats and soft preferences. It can return a partial plan. Review the proposed moves and outstanding guests. Overlap checks use approximate footprints and conservative bounds for rotated tables. Verify room access and clearances at the venue.

## Cove integration

- File access is optional. Opening CSV requires `files.open`. Exports use `files.save` and the host's confirmation UI. The browser table receiver reviews rows, stores the delivery ID with the event and acknowledges after saving. A retry can be recognized across saved events.
- Open Cove in the toolbar for the host desk. Select a count to review unseated guests, pending replies or warnings. The offline edition labels this entry Host desk.
- On a supported Mac, use Table scan (`local.table`) for a simple table or Read text (`images.extractText`) for a plain list. Select an image or a PDF page through Cove. The panel can also request rows from a compatible browser session when available. Review and edit the staged text before importing. Check the order of columns and any recognition errors. Merged cells are unsupported.
- Prepare a host briefing shows which totals will go to the model. Select an available model, review the checklist and edit it before saving or adding it to a draft. The selected model may run remotely. Gather sends a formatting prompt, counts and numbered table occupancies. This action never sends the event title, roster, pair rules or dietary notes.
- The manual `plan.review` action and inline snapshot contain counts by table number. A compatible host can show a thumbnail with numbered tables and seat occupancy. It omits names and decorations. Review with Cove shows the text before adding it to a draft with `chat.attach`. Anything you type into the question is included.
- Describe seating rules uses `ai.generate` only on request. Choose the on-device model when available or the selected model, which may run remotely. The model receives a formatting prompt, the guest count and the instructions you submit. Use guest numbers to keep names out of the prompt. Review pairs before applying them. Automatic seating runs entirely in the app.
- The offline HTML has independent browser storage, scoped to the file path. Browser storage policies may make this temporary. Moving the file may separate it from its saved data. Export before closing if storage is unavailable. Host features, pairing and model calls require Cove.

## Build and verify

Use a recent Node 24 runtime, the Cove CLI and Chrome. The browser checks require playwright-core. Run from the repository root.

```sh
pkg=apps/cove/gather/versions/1.1.0/package
out=$(mktemp -d)
node --test tests/gather.test.mjs
coveapp validate "$pkg"
coveapp pack "$pkg" "$out/Gather.coveapp"
coveapp validate "$out/Gather.coveapp"
node development/gather/offline.mjs "$out"
node tests/gather-browser.cjs "$out" --screens
node tests/gather-bridge.cjs "$out"
node tests/gather-installed.mjs --preview "$pkg"
node tests/gather-installed.mjs "$out/Gather.coveapp" --screens "$out"
# Optional upgrade check with a separately saved 1.0 development archive
if [ -n "$GATHER_PREVIOUS_ARCHIVE" ]; then
  node tests/gather-installed.mjs "$out/Gather.coveapp" --upgrade-from "$GATHER_PREVIOUS_ARCHIVE"
fi
```

The bridge test uses SQLite in memory and simulated document reading, browser sessions, SDK events and model responses. The installed test launches Cove with a temporary data directory and closes the test service. It defaults to the standard macOS installation. Override the binary paths with `COVE_LOCAL_SERVICE` and `COVEAPP` when needed. Physical device pairing, real extension handoff, live models and physical printing require separate checks.

## Assets

The watercolor atlas is original generated artwork packaged as WebP. The venue uses Three.js, PDF output uses pdf-lib, icons use Lucide, and the typography uses Geist and Instrument Serif. The corresponding licenses ship with the package. All runtime resources are local. No network asset fetches or analytics are required.
