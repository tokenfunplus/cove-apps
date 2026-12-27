# Cove Apps

This is the source and release repository for Cove browser Apps. New package
bytes are published to a private Vercel Blob store after review; cover and
screenshot bytes are published to a separate public store. CoveWeb imports the
checked-in catalogs and serves authenticated downloads at the catalog's stable
`/apps/` URLs. Existing Git-tracked archives remain as historical releases.

## Layout

| Path | Purpose |
| --- | --- |
| `apps/<publisher>/<app>/versions/<version>/package/` | Exact source folder passed to `coveapp validate` and `coveapp pack` |
| `apps/<publisher>/<app>/versions/<version>/release.json` | Channel, supported host version, and collection details for a published version |
| `apps/<publisher>/<app>/package.json` | pnpm workspace metadata, outside the App archive |
| `catalog/browser-app-index.json` | Generated public catalog (`cove.browser-app/1`) consumed by CoveWeb |
| `catalog/browser-app-media.json` | Cover, video and versioned screenshot references consumed by CoveWeb |
| `catalog/app-categories.json` | Category groups, topics and assignments by App identity |
| `catalog/migration-baseline.json` | Fixed record of the four pre-migration releases |
| `releases/<publisher>/<app>/<version>.coveapp` | Historical archives and ignored local outputs for new releases |
| `contracts/<host-version>/` | Immutable stable author-kit snapshot used for compatibility checks |
| `contracts/preview/` | Current preview author-kit snapshot and CI CLI source revision |
| `tests/fixtures/` | Historical browser App package used by update acceptance |

The `package/` folder is intentionally isolated from `package.json`,
`node_modules`, tests, and publication metadata. The `Pocket Tarot` source in
`apps/examples/pocket-tarot` is an unpublished development example: it has no
`release.json`, catalog entry, or public archive.

[Petal Press](apps/fieldwork/petal-press/versions/1.6.0/package/) and
[Same Angle](apps/fieldwork/same-angle/versions/1.6.0/package/) 1.6.0 support
Cove beta.28 and later. Both keep the original fieldwork publisher for in-place
updates. Choose English, Simplified Chinese, Japanese or Spanish from the header.
Petal Press uses 2016–2025 flowering and full bloom dates published by the Japan
Meteorological Agency. Its seasonal scenes and Same Angle's example kitchen are
AI-generated. The kitchen dates and notes are fictional. Keep original photos
separately when backing up an installed copy.

[Wilding and Pitstop 1.4.0, Kiln and Offcut 1.3.0](development/objects/README.md) require
Cove beta.29. Shape pottery, keep a private field journal, track vehicle costs
or plan furniture cuts. Each studio includes a 3D workspace, paired phone
controls and a reviewed summary for Cove.

[Gather 1.1.0](development/gather/README.md) requires Cove beta.29. Compare
seating plans, take a seat in the 3D venue and check guests in on a paired
phone. Optional local document tools can read guest lists. Review anonymous
table counts before preparing a host briefing with Cove.

[Flick 1.5.1](development/flick/README.md) requires Cove beta.29. Animate
five felt puppets or align photos from a Mac or paired phone. The storyboards
and timing cards use text. Photos and audio stay out of Chat. Live reference
overlays need a compatible host and phone page. On beta.29, align after capture.

Salt Camera 2.0.1 requires Cove beta.28 (SDK 1.23) for its photo library,
reviewed exports and paired phone capture. The 36 camera looks and editing
tools work without a model. See the included credits.txt for photo credits,
individual license terms and historical price sources. The three linked
originals remain on their publishers’ sites.

Pika Roll 1.4.0 requires Cove beta.27 for camera capture and portrait
effects. The camera session starts after review in an installed App.
The App receives up to four original photos, including their backgrounds.
Voice cues are optional. The store demo uses the built-in sample photos.

Kissa 25 2.0.0 runs on Cove beta.26 and later. The six cafés each have
daylight, dusk and night scenes. Follow local time or choose One visit to
see sunset during a focus timer. Update the original personal/kissa-25 copy
to keep settings and receipts. The store demo compresses one session and
uses the built-in ambient sounds. Music credits are in package/credits.txt.

After Hours 2.0.0, Blackwood Express 1.1.0, Sora Yu 1.1.0, The Edit 1.1.0
and Kissa 25 1.1.0 require Cove beta.26. Each release includes an MP4
walkthrough in the media catalog. The Kissa 25 update keeps its original
publisher and App ID so existing installations can upgrade in place.

Nami Rail 1.4.0, Poco Steps 1.0.0, Charm Club 1.0.0 and Kissa 25 1.0.0
require Cove beta.26. Keep their original `personal` publisher IDs to update
existing installations. Kissa 25 includes the offline radio credits and
license in `package/credits.txt`.

Reading Inbox 3.3.0 supports Ask Cove highlights and tagged article snapshots.
Use Cove beta.24 or later with Ask Cove 0.4.0 or later for full article saves.
Select the existing Reading Inbox copy when upgrading to retain saved records.

The icon patch releases keep the original channels and host requirements. Older
branches remain available from the version picker. The highest stable version
continues to be the default for each App.

The existing Japanese Review Book and Reading Inbox 2.0.0 previous (Cove
0.1.0-beta.15) and 2.1.0 stable (Cove 0.1.0-beta.16) archives were copied
byte-for-byte from CoveWeb. Their source folders
were also copied without changes, so the catalog's `source_digest`, `digest`,
and `bytes` values remain unchanged. Some historical package READMEs mention
CoveWeb; editing those files would change already published source digests.

Furi Reader 2.0.0 bundles 17 full Japanese classics, 37 graded passages and
362 bilingual study notes. Update the installed copy to keep its notebook.
It supports Cove 0.1.0-beta.16 and later. It uses the installed
Japanese system voice on hosts without managed Japanese speech.

Arcana Atlas 1.2.0 is a three-card tarot journal for Cove 0.1.0-beta.17 and
later. It opens in English and remembers English, Japanese, or Simplified
Chinese per installed copy. New interpretations, speech, and export labels
follow that preference. Saved questions, readings, and reflections keep
their original text. Use the same `personal/arcana-atlas` copy to keep its
journal and draft when updating from 1.1.0.

[Roarcast: Riot Rush 3.0.0](apps/signal-arcade/riot-rush/) requires Cove beta.30.
Seven fighters share a seven-district campaign with optional local co-op.
Clear the timed vault to unlock Silent Cathedral. Press C on the roster
to try nine effects in Practice. Press T there to switch between a rival
and a boss. The game runs offline in English, Simplified Chinese and Japanese.

## Local workflow Apps

Receipt Ledger, Product Image Studio, Interview Notes, and Recipe Prep each
have a stable 0.1.0 package for Cove 0.1.0-beta.17. Receipt Ledger reads
a PNG with a vision model or imports receipt text. Product Image Studio
prepares listing copy from a PNG and product facts. Interview Notes works
with pasted or imported transcripts. Recipe Prep scales servings, combines
shopping lists, and reads individual steps aloud.

Receipt Ledger, Product Image Studio, and Interview Notes also have 0.2.0
preview packages for development hosts with SDK 1.5. They add local OCR for
images and PDFs, foreground removal, and audio transcription respectively.
Install the optional local model in Cove for these operations.

## The Edit 1.2.0

The Edit includes 292 looks, 195 pieces and 46 styling challenges. The eight
styles each have 32 new seasonal looks alongside the original collections.
The gallery shows 16 looks per page. Filter by style, season or occasion,
or open an item in the wardrobe to see how it is worn. The gallery also
offers five three-day wardrobes per style, one classic and four seasonal.
Each uses ten pieces and can fill three open days without replacing plans.

The package retains the beta.26 host requirement, publisher, permissions,
existing garment IDs, portrait references and challenge progress. Update the
same installed copy to keep personal photos, saved outfits and plans.
The built-in images use lossy WebP. Startup loads the current look and
its pieces. Personal images and saved JPEG dimensions are unchanged.

Run `node --test tests/the-edit.test.mjs` to check image decoding, size and
catalog compatibility. With Chrome installed, set `COVEAPP_CLI` to the beta.26
CLI and `COVE_LOCAL_SERVICE` to a compatible local service, then run
`node tests/the-edit-upgrade.mjs` for fresh installation, upgrade and export.

## Check the repository

Use Node 22 or newer and pnpm 10.11.0:

```sh
pnpm install --frozen-lockfile
pnpm check
```

`pnpm check` compares historical ZIP resources with their package source,
verifies local archive hashes and sizes, validates new Blob-backed release
metadata and source digests, checks media references, stable author-kit
snapshots, and App behavior tests. CI rebuilds newly added Blob-backed packages
with pinned Cove CLIs to verify their catalog digests before publication.
The publication gate uses CoveWeb's limits: each complete `.coveapp` archive
must be at most 32 MiB and the generated catalog at most 32 MiB. Public
manifests need a nonblank name, a description string, and a capabilities array.
CI builds Cove CLIs from the exact source revisions recorded in the
beta.15, beta.16, beta.17, beta.18, beta.20, beta.21, beta.25, beta.26, beta.27, beta.28, beta.29, and preview author-kit snapshots. It uses each CLI
to validate the matching previous, stable, or preview channel's source folders
and archives. It reruns the full test suite with the pinned preview CLI to
exercise building, signing, and failed-build recovery. If the
Cove repository is private, configure a
`COVE_SOURCE_READ_TOKEN` secret with read-only access to `tokenfunplus/cove`;
without access, CI fails instead of skipping validation.

CI also runs `pnpm apps:baseline` against `origin/main` for pull requests and
the prior commit for pushes to `main`. It keeps previously published release
entries and stable author-kit snapshot files immutable. The fixed migration
baseline is checked even while `main` has no catalog, including on a first
push with an all-zero prior commit. The published beta.15, beta.16, beta.17, beta.18, beta.20, and beta.21
stable author-kit contracts and schemas are pinned to their published bytes.

For local package-parser validation, use the CLIs built from the source
revisions in `contracts/0.1.0-beta.15/contract.json`,
`contracts/0.1.0-beta.16/contract.json`, `contracts/0.1.0-beta.17/contract.json`, `contracts/0.1.0-beta.18/contract.json`, `contracts/0.1.0-beta.20/contract.json`,
`contracts/0.1.0-beta.21/contract.json`, `contracts/0.1.0-beta.25/contract.json`,
`contracts/0.1.0-beta.26/contract.json`, `contracts/0.1.0-beta.27/contract.json`,
`contracts/0.1.0-beta.28/contract.json`, `contracts/0.1.0-beta.29/contract.json`, and `contracts/preview/contract.json`:

```sh
COVEAPP_CLI=/path/to/beta15/coveapp pnpm apps:validate previous
COVEAPP_HOST_CLIS='{"0.1.0-beta.16":"/path/to/beta16/coveapp","0.1.0-beta.17":"/path/to/beta17/coveapp","0.1.0-beta.18":"/path/to/beta18/coveapp","0.1.0-beta.20":"/path/to/beta20/coveapp","0.1.0-beta.21":"/path/to/beta21/coveapp","0.1.0-beta.25":"/path/to/beta25/coveapp","0.1.0-beta.26":"/path/to/beta26/coveapp","0.1.0-beta.27":"/path/to/beta27/coveapp","0.1.0-beta.28":"/path/to/beta28/coveapp","0.1.0-beta.29":"/path/to/beta29/coveapp"}' pnpm apps:validate stable
COVEAPP_CLI=/path/to/preview/coveapp pnpm apps:validate preview
```

The preview command includes unpublished Pocket Tarot. Run all three before
publishing a new release. The previous host, Cove 0.1.0-beta.15, does not
support signed App updates. The preview CLI supports `coveapp sign`;
`coveapp --version` alone does not identify preview capability. A compatible
Cove binary, browser, and a CoveWeb session are also required for the optional
end-to-end acceptance:

```sh
COVE_REPO_DIR=../cove COVE_SERVICE_BIN=../cove/.artifacts/cove-local-service \
  COVEAPP_CLI=/path/to/beta16/coveapp COVEWEB_TEST_URL=http://127.0.0.1:54977 \
  pnpm test:published
```

Set `COVEWEB_TEST_COOKIE` to an authenticated CoveWeb session Cookie header
when testing the sign-in-gated download route. Keep this value outside Git and
diagnostics. The test fails with a clear sign-in message if it cannot download.

The acceptance uses a temporary Cove data directory and a labelled local model
fixture. It downloads from the running CoveWeb site, installs and updates the
Apps, and checks their main flows. It does not use personal data or a Provider
Key.

## Classify Apps

Define broad groups and their topics in `catalog/app-categories.json`. Use
unique lowercase IDs and keep them stable when changing display labels. Assign
each published App one or more topic IDs using its `publisher/app` identity.
Choose the most representative topic first for the collection card. An App can
appear in several groups, and every version uses the same topic assignment.
Apps without an assignment keep the category recorded in their release.

Use `pnpm apps:catalog` for category-only changes. It verifies the existing
releases and regenerates the index without a Cove CLI. Then sync the updated
index with `pnpm apps:sync` in CoveWeb. CoveWeb lists groups and topics as Apps
are assigned to them. For a new App, add its topics before running
`pnpm apps:build` with the release.

## Add or publish a version

1. Add `apps/<publisher>/<app>/versions/<new-version>/package/` with a
   `manifest.json` whose identity and version match the path. Keep build tools,
   tests, and dependencies outside `package/`.
2. Add a sibling `release.json` with `channel` (`stable` or `preview` for new
   versions; `previous` records an older published stable release),
   `host_version` (the matching Cove version for stable or previous, or `null` for preview),
   `category`, `artwork`, `features`, and `sections`. For a new stable host
   version, add its immutable author-kit `contract.json` and manifest schema
   under `contracts/<host-version>/` first, then extend the CI toolchain mapping
   to build and run that host's exact CLI. Advancing preview capabilities
   requires updating `contracts/preview/` to the corresponding author-kit
   snapshot.
3. For a signed release on a host that supports signatures, add
   `"signing": "ed25519"` to its `release.json`. Create the key with the
   matching CLI and keep its private file outside this repository. A later
   signed version of the same App must use the same key; after signing starts,
   a later unsigned version is rejected. Existing 2.0.0/2.1.0 packages remain
   unsigned. Set `COVEAPP_SIGNING_KEY` for one App, or provide a JSON
   `COVEAPP_SIGNING_KEYS` map from `publisher/app` to private-key paths when
   publishing multiple Apps in one build. A mapped key takes precedence over
   the single-key fallback; keys and their contents never belong in Git.
4. Run `pnpm apps:build` with `COVEAPP_HOST_CLIS` mapping each versioned host
   to its exact CLI and `COVEAPP_PREVIEW_CLI` set for unpublished or preview
   sources. A missing host mapping stops the build. If signing a new
   release, also set `COVEAPP_SIGNING_KEY` or `COVEAPP_SIGNING_KEYS` to external
   private-key paths.
   The script validates source, packs or signs only new versions, validates
   archives, and updates `catalog/browser-app-index.json` last. A new entry
   records a deterministic `package_blob_path` containing the full SHA-256.
   Locally built archives under `releases/` are ignored by Git; keep them for
   review, but do not commit them. Blob object paths keep the full SHA-256 in a
   directory and the release version as the `.coveapp` filename. Failed builds
   roll back newly linked archives; an interrupted build can reuse matching
   bytes on retry.

   ```sh
   COVEAPP_HOST_CLIS='{"0.1.0-beta.15":"/path/to/beta15/coveapp","0.1.0-beta.16":"/path/to/beta16/coveapp","0.1.0-beta.17":"/path/to/beta17/coveapp","0.1.0-beta.18":"/path/to/beta18/coveapp","0.1.0-beta.20":"/path/to/beta20/coveapp","0.1.0-beta.21":"/path/to/beta21/coveapp","0.1.0-beta.25":"/path/to/beta25/coveapp","0.1.0-beta.26":"/path/to/beta26/coveapp","0.1.0-beta.27":"/path/to/beta27/coveapp","0.1.0-beta.28":"/path/to/beta28/coveapp","0.1.0-beta.29":"/path/to/beta29/coveapp"}' \
     COVEAPP_PREVIEW_CLI=/path/to/preview/coveapp \
     pnpm apps:build
   # For one signed preview release, also set COVEAPP_SIGNING_KEY=/path/to/private-key.
   # For several signed Apps, set COVEAPP_SIGNING_KEYS='{"publisher/app":"/path/to/key"}'.
   ```
5. Capture real App screenshots with fixed scenes and isolated data, then
   review and upload the WebP images. A version may include an MP4 gameplay preview in the descriptor’s `video` field, with a file path, name, alt text and caption. The storefront plays it before the screenshots. An AI-generated cover can be added to
   the descriptor before upload. The upload command decodes every static WebP,
   verifies its dimensions and exact Blob read-back bytes, then updates the
   media catalog under a file lock so parallel App uploads keep both entries.

   ```sh
   pnpm apps:media:capture reading-room/furi-reader@1.2.0 \
     apps/reading-room/furi-reader/versions/1.2.0/media/scenes.json
   # Edit .artifacts/app-media/reading-room/furi-reader/1.2.0/captures.json
   # to add or revise alt text, captions, and an optional WebP cover.
   COVE_MEDIA_BLOB_TOKEN=... pnpm apps:media:upload \
     .artifacts/app-media/reading-room/furi-reader/1.2.0/captures.json
   ```

   Images stay outside Git. For newly uploaded images, keep the complete
   `sha256`, byte size, dimensions, alt text, and captions in
   `catalog/browser-app-media.json`. The media store
   token belongs only in a trusted local or CI environment. A capture scene
   may generate a cover from the real App UI; a reviewed AI or designer-made
   WebP cover can also be added to `captures.json` before upload. Existing
   Furi Reader artwork remains unchanged.
6. Run `pnpm check`, `pnpm apps:baseline`, and all three channel-specific
   `pnpm apps:validate` commands above. Review the catalog, source, archive,
   media, and digest changes together. CI reruns `pnpm apps:build origin/main`
   for added versions, checks that it reproduces the committed catalog, and
   fetches newly referenced public images to verify their bytes before merge.
7. For a new signed release, upload its package from a trusted key-holding
   environment **before merging** the App PR. With the matching CLI, external
   signing key and private Blob token configured, run
   `pnpm apps:publish --since origin/main`. This verifies the locally rebuilt
   package and reads back the uploaded bytes. Keep the signing key and token
   outside Git and untrusted PR jobs.
8. After the App PR enters `main`, the protected publish job runs
   `pnpm apps:publish --since <prior-main-sha>` with
   `COVE_PACKAGE_BLOB_TOKEN` and the pinned host CLIs. Once Blob-backed releases
   exist, every main push needs the private Blob token. The job pages through
   the package store and checks the size of every existing catalog package.
   It rebuilds unsigned new or missing archives, checks the digest, uploads
   missing bytes without overwrite, and reads them back before triggering
   CoveWeb synchronization. For a pre-uploaded signed archive, it checks the
   exact Blob bytes, source resources, signer and cryptographic signature with
   the pinned Cove CLI without needing the private signing key. A missing
   signed archive fails publication before website synchronization.
   If two pushes upload the same package concurrently, the losing upload
   succeeds only after reading back and verifying the winner's exact bytes.
   `pnpm apps:publish --all` is an explicit repair and audit command.
   If a signed archive later needs repair, a trusted key holder can rerun
   `pnpm apps:publish --all` with `COVEAPP_SIGNING_KEY` or a
   `COVEAPP_SIGNING_KEYS` path map. Do not put keys or key material in this
   repository or its CI workflows.
   The publish job also runs `pnpm apps:media:verify --since <prior-main-sha>`
   to fetch and check newly referenced public images. CoveWeb syncs catalog
   metadata into a reviewed website PR. New package and media bytes stay in
   Blob; historical local archives remain available for old releases. Run
   `pnpm test:published` with an authenticated CoveWeb session before the
   website release.

Retain all published versions. Multiple stable versions can coexist; CoveWeb
chooses the highest numeric stable version as the current default. The 2.1.0
packages became stable in Cove 0.1.0-beta.16 without changing their package
bytes; the 2.0.0 packages remain available as previous releases. This
migration captures those published statuses in its fixed baseline. For future
promotions, publish a new version rather than editing an indexed release.
App identity and version are immutable; signer requirements for installed
signed Apps also apply to future updates.
