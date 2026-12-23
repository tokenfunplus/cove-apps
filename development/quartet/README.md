# Personal Mini Apps 1.1.0

These four apps target [Cove 0.1.0-beta.28](https://www.hicove.io/docs/prompts/build-your-first-app.md) and SDK 1.23. The 1.0.0 packages are upgrade fixtures. The publisher and app IDs stay the same. The initial stable catalog release for all four apps is 1.1.0. Only that version has a release descriptor.

## User workflows

| App | Primary task | Recovery case |
| --- | --- | --- |
| Split | Import an item and a printed total, adjust shares, inspect a personal receipt and save. | Reject a currency or subtotal mismatch without changing the bill. Return a removed participant to the original weight, recover a closed draft and switch groups. |
| Second Take | Create a rehearsal, set a target, practice once, revise a line and compare the next take. | Close a review with Escape and reopen. Retain words, time and cue revisions. Keep timer-only results without requiring text. |
| Lumi | Read, search, mark, annotate and share a passage with optional surrounding text. | Scroll to a late passage and reopen it. Delete another document and confirm the original sample annotations survive. |
| Marquee | Choose tonight's program, record a screening and share an issue with one ticket. | Enter an earlier episode after the finale, correct a ticket, then export, remove a title and restore only the missing record. |

Each app bundles its own identical shared runtime. Do not change the first SQL migration. The second step adds private draft storage and a reviewed browser clip inbox. Copies save the text by delivery ID before acknowledging receipt. Drafts and inbox items are excluded from the Chat context action. Inline answers render only the reviewed snapshot. A handoff to a panel offers a current matching record when available and requires user action before changing it. Saved Chat drafts are editable and are never sent automatically.

## Behavior and permissions

- Split uses integer minor units and one currency per group. Equal fractions rotate among matching weights within a receipt. The personal view includes proportional fees and any rounding adjustment. Suggested transfers do not move funds. The optional phone review uses camera access, text recognition and editing access. Only text is sent to the Mac for review.
- Second Take keeps private cues in this copy, up to three earlier revisions, pending text, duration, input levels and measured intervals where available. It does not store recording files. Clearing the cue also clears its saved revisions. Imported timed speech can link an observed pause to a phrase if the transcript still matches. Speech pace counts language-dependent units. Compare and include a second take explicitly.
- Lumi follows the host theme by default. Its paper choices override that preference. Device voices require a speech grant. Continuous reading needs separate automatic playback approval and resumes at the current sentence. Standard playback restarts the passage. Model explanations require review before keeping a note.
- Marquee has no online movie metadata dependency. A title can use typography, bundled art, a reviewed photo or an image from the local orientation tool. Confirm photo storage on Mac. Journal JSON backups preserve title details, statuses, episodes, ratings, reviews and tickets in numbered parts. Restore skips existing record IDs. Personal photos reside in Cove media storage and export separately. Reattach them on a different copy.
- All four use optional text generation, reviewed Chat selections and explicit text export. Review model input before choosing an on-device model or a configured provider. A provider may process text off the Mac.

## Reproduce checks

Use Node 24, Chrome, Playwright Core and the matching Mac CLI. The app tests run from a scratch directory and launch disposable instances. The browser fixtures simulate SDK calls with SQLite in memory. They do not need live credentials.

```sh
set -eu
repo="$PWD"
export PATH="/Applications/Cove.app/Contents/MacOS:$PATH"
node --test tests/quartet.test.mjs
node tests/quartet-core.cjs
node tests/quartet-panels.cjs
node tests/quartet-capabilities.cjs
work=$(mktemp -d)
export COVE_DATA_DIR="$work/data"
mkdir -p "$COVE_DATA_DIR"
for app in split second-take lumi marquee
do
  dir="$repo/apps/cove/$app/versions"
  mkdir "$work/$app"
  cd "$work/$app"
  coveapp validate "$dir/1.1.0/package"
  node "$repo/tests/quartet-installed.mjs" "$dir/1.1.0/package" "$app" --preview
  coveapp pack "$dir/1.0.0/package" old.coveapp
  coveapp pack "$dir/1.1.0/package" "$app.coveapp"
  coveapp validate "$app.coveapp"
  node "$repo/tests/quartet-installed.mjs" "$PWD/$app.coveapp" "$app" --upgrade "$PWD/old.coveapp" --addon "$repo/tests/quartet-flows.mjs"
done
```

See [catalog capture instructions](catalog.md). For end-to-end device testing, verify physical devices, installed model results and user-approved real Chat delivery separately. A simulation verifies application behavior against the supplied data only.
