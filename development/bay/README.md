# Bay 1.5.0

Bay is a local room planner for Cove 0.1.0-beta.28 or later. Only 1.5.0 is in the catalog. The 1.4.0 source is retained for upgrade coverage.

## Try a layout

1. Open **Samples** and choose **Studio**. Turn on **Clearance** with a 60 cm reference. Inspect the 46 cm gap beside the bed. This is a planning aid, not a building code check.
2. Save the layout. Lock the furniture that should stay fixed. Use **Rearrange** to review a local proposal or choose a Cove model after reviewing the measurements.
3. Change the floor in **Material library**. Open **Walk in**, select a room and adjust the lamps or curtains. Save the camera and use **Compare** to check two designs in matching light.
4. Use **Film** to capture a silent tour. Direct video downloads require a host with video export. On beta.28, use the ZIP of 12 stills. File export requires confirmation.

The floor plan image and named viewpoints stay in the local copy. The JSON exchange format carries room geometry, furniture, finishes and lighting. Tracing is manual. Dimensions, walking clearance, window views and lighting are approximations. The packaged panoramas are generated views of fictional surroundings. The Three.js license is bundled in each package.

## Verification

Run `pnpm test` from the repository root. After building the release archive, the following checks use Chrome and an isolated local service. Set `COVE_LOCAL_SERVICE` to select a different service executable.

```sh
node tests/bay-installed.mjs releases/cove/bay/1.5.0.coveapp --addon tests/bay-flows.mjs
node tests/bay-installed.mjs releases/cove/bay/1.5.0.coveapp --addon tests/bay-studio.mjs
```

Use `--upgrade-from <archive>` in place of `--addon` with a locally packed 1.4.0 archive to check that saved layouts survive installation and reopening.
