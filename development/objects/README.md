# Kiln, Wilding, Pitstop and Offcut

Four independent browser apps for Cove 0.1.0-beta.29 and later. Each review build uses its own versioned folder, database and local media library. No service changes or external endpoints are required. All models, fonts, illustrations and materials are local. Keep the bundled third-party licenses with redistributions.

## 1.4 field walks and roadbooks

Wilding and Pitstop add optional fields to the existing local workspace. Neither needs a new permission or a schema migration. Kiln and Offcut stay on 1.3.0.

- Wilding keeps the first six specimen numbers and both sets of pin coordinates. Eighteen extra prints appear in old and new cabinets. Only edits, hidden print IDs and completed matches need storage. Removing a print hides it in the cabinet. Guided walks use the original artwork independently. A prompt can start a personal note without making the sample an observation. An optional local prompt variation uses only the printed exercise.
- Pitstop opens demo records separately from personal ones. The collection thumbnails depict the stock vehicles. Start a clean copy to keep the chosen body and finish with an empty ledger. Costs per 100 km use the distance between the smallest and largest readings in the selected period. The estimate is unavailable without two distinct readings. Totals keep each vehicle's currency. Service ideas leave mileage and dates blank.
- Roadbook templates are fictional. Dots reflect checked stops, and the line follows the uninterrupted sequence from the first stop. There is no location tracking. Checking in does not change costs or odometer readings. Editing the list resets its check-ins. Local packing ideas use vehicle type, distance and stop count. Route names, stops and notes stay out of model prompts and the shared summary.

## 1.3 materials and presentation

Existing projects open in place with the same permissions and storage schema. New slip patterns and habitat marks are optional fields. Each studio still runs locally with the bundled materials. [Artwork and generation prompts](Art.md) document the five new images.

| Studio | Try on a phone | Rendering |
| --- | --- | --- |
| Kiln | Select a vessel, switch glaze and apply a wraparound motif in Brush. Inspect the rim on a stone plinth in the expanded view, export a labeled 1400 × 1760 portrait and fire a copy. | Six 2048 × 1024 glazes, a separate height texture, curved foot and turned wheel. Only the current and one recently decoded glaze are retained. |
| Wilding | Switch between Habitat and Plate, magnify a detail and pin it. Each illustration keeps its own marks. Previous sample pins remain on the original plates. Use the forewing and antenna presets for a close look. Orbit the model or rotate the light to see the iridescence. | Six sample habitats and four procedural wing surfaces for the two articulated studies. Personal photos stay separate. |
| Pitstop | Pick paint, start a full turn and interrupt it by dragging the vehicle. Expand the showroom and scrub the angle scale in portrait. Use the download icon for a garage poster. | Detailed bodywork, wheels, brakes and trim. Repeated components share batched draws. |
| Offcut | Switch among Plan, Sunroom and Loft. Open doors, select a part, or change material. Open the selected panel by tapping the expand icon. Flip it to inspect the other face and any hardware. Deselect the part to see room choices again. Export a room view as PNG. | Grain follows board dimensions. Recessed fronts, end grain and hinge details remain visible at close range. Rooms are illustrative backdrops without physical scale. |

## 1.2 phone controls

The four apps retain the previous workspace schema and capabilities. Compact layouts apply to narrow panels and short landscape windows. Pinch on a 3D model to change scale. Drag vertically across a slider to scroll, or horizontally to edit. Dialogs follow the visual viewport when the keyboard changes its height. Input type hints and the Next key help with consecutive measurements. Read-only and retry notices remain visible.

| Studio | Main change | Touch review |
| --- | --- | --- |
| Kiln | The current tool, its palette and the wheel share the same viewport. | A second finger cancels an unfinished brush or shaping gesture. Compact side controls leave the rim clear. |
| Wilding | The bottom bar links the cabinet, journal, new observation, annual review and wing study. | The loupe moves away from the contact point. Returning from a drag does not create a pin. Color and type changes keep the editor in place. |
| Pitstop | Expense entry stays within reach. Non-overview tabs condense the showroom in portrait. | Recent dates, number keyboards and a separate paint picker on small screens reduce precision taps. The model is reused across expense changes. |
| Offcut | Design, Finish, Parts and Sheets sit below or beside a persistent assembly. | Tap a sheet, then a panel on the diagram or its list entry to select that part and scroll to it in Parts. |

## 1.1 rendering pass

All four packages keep their 1.0 workspace formats. An installed upgrade was exercised in an isolated host. The checked-in 1.3.0 packages contain the vendored libraries. Set LIB to one such package directory when starting a new version. Each 3D viewport supports keyboard orbit and zoom, double-click magnification and a modified wheel gesture. Geometry, textures and lighting are local.

| Studio | Model and materials | Light and interaction |
| --- | --- | --- |
| Kiln | Curved inner lip, throwing ridges, iron flecks, separate clay and glaze roughness, UV-aligned handles and turned wheel details | HDR reflection cards, three studio lights, inner cavity shading, diameter ring and adjustable slip brush |
| Wilding | Independently generated wing meshes with ridges, colored membranes, veins and scales, segmented bodies, feelers and fine hairs | Adjustable angle, light rotation, wing movement and soft projected wing shadows. The printed sample plates remain separate from the mesh. |
| Pitstop | Refined hood, beltline, curved glazing, spoiler, detailed brakes and split spokes | Illuminated turntable, emissive lights at night and animated side, rear and wheel views |
| Offcut | Optional milled door relief, distinct end grain, brass pull assemblies and hinge plates | Light presets, projected dimension guides, shaded interiors and a diffused floor shadow derived from panel positions. Door surface treatment has no effect on stock sizing. |

These are interactive visualizations. The wing studies are illustrative and the modeled fittings do not define drilling instructions. Use the light controls to change the illumination. The material studies do not require real camera data or inference. On an existing flat-front project select the front style control in Design to enable the grooves.

## Trying a build

Import one .coveapp in Cove. Open it in a page for the large workspace, or from Ask Cove for a compact panel. Choose Cove inside each app to see the exact summary for Chat. The editable draft and the reviewed context are separate user actions. The inline view uses the saved answer snapshot. Camera, voice, local vision, model generation, file and browser actions depend on the platform, grants and installed models. No model is needed for the core editors. 3D uses WebGL 2.

### Review before sharing

The draft and the `studio.review` snapshot use the same summary function. Check user-entered names before sharing. A title can itself contain personal information.

| App | Fields included in the summary |
| --- | --- |
| Kiln | Vessel name, firing status, dimensions, wall and radii, glaze, shape and ornament settings |
| Wilding | Observation title, category, year and month, color, mark count and sample indicator. Photos, place and note fields stay out. |
| Pitstop | Vehicle type, mileage, period, expenses by category, open and due reminder counts, planned upgrade count and total budget. Plates, receipts and notes stay out. |
| Offcut | Dimensions, finish and thickness, part counts, door relief, stock, grain and kerf, any selected part and either missing parts or sheet usage and estimated cost |

### Browser trials

The single-file HTML builds are offline trials with per-browser storage. Their data is independent of the installed copy. Open one in a modern browser, preferably Chrome. Clipboard photo paste is available in Wilding. Native host tools require the installed package.

## Kiln

Start with one of six forms. Drag the surface horizontally to form the vessel and the background to orbit. Fine adjustment edits ten radii in millimetres. Glaze controls depth, flow and gloss. Brush lays down slip along the surface UV coordinates. Fire adds a fixed visual variation and saves an edition. Open a shelf piece to work on a copy.

The profile study uses an optional local vision result and a fixed reference height of 200 mm. Confirm the estimated radii before applying them. The shelf holds up to 12 editions, subject to workspace size. Export a PNG, a browser-encoded silent turntable movie or a visual OBJ mesh. Rename the .obj.txt download to .obj. The handle and vessel are distinct surfaces. No claim of watertight geometry or real kiln simulation is made.

## Wilding

The 24 printed illustrations are examples, excluded from personal annual counts. Filter by type, color, month or search text, compare two records and switch to the journal. Open a specimen to drag a loupe, tap to mark a feature or print a location-free plate. Blue morpho and Luna moth open articulated 3D wing studies. Its geometry is illustrative. See [the original plate prompt](wilding/prompt.md).

The camera, clipboard, cutout and dictation actions populate a pending record. A name suggested by vision is tentative. Review it before use. The image is stored only on Save. Deleting a record leaves its photo in the private library for undo. Index export contains private metadata and references, without the underlying photos. Keep it private. Annual reflection uses personal counts only.

## Pitstop

Start a new vehicle in Garage to keep real entries separate from Vector GT demonstration data. Customize the plate, body color, vehicle class, currency, budget and odometer. Drag to orbit and click a wheel for a tire reminder. A reminder becomes due at the first entered threshold. Upcoming means within 30 days or 500 km. These are local indicators while the app is open.

Completing a reminder and buying a planned upgrade open an editable expense. The reminder or plan is removed only when that expense is saved. Spending totals include the chosen period. The transfer CSV includes dated service and parts entries for that period. Check the description column before sharing. OCR, reviewed manual text and local suggestions never prescribe maintenance or diagnose faults.

## Offcut

Create a low console, bookcase, side table or wall shelf. Dimensions are exterior millimetres. Adjust width, height, depth, dividers, shelves and thickness. Inspect panels, open doors, switch projection and scrub the exploded assembly. A selected part has the same ID in the model, list and sheet map. Use Sheets to adjust stock, grain, price and kerf or add leftover material. A reviewed browser table, scanned table or TSV can supply a price. A local model or sketch can propose dimensions for review.

The model assumes square butt joints, full-thickness back and doors, inset doors on the outside bays and a 2 mm reveal. Grain follows the first cut-list dimension. Partition widths allocate rounding to the final bay. Nesting compares six greedy guillotine layouts. Stock is processed with reusable rectangles first. Kerf is deducted from free rectangles. Area use includes partially used remnants. Cost includes only new sheets. Incomplete layouts identify each missing part and block PDF export. No global optimality, structural certification, joinery allowance or hardware clearance is implied. The JSON contains rectangular panel geometry in millimetres with a Y-up axis. It is an interchange file without a dedicated Bay importer.

## Review record

| App | First pass and resolution | Second pass and resolution |
| --- | --- | --- |
| Kiln | Fixed the orthographic near plane clipping the turntable and moved controls off the lip. Retuned glaze pooling. | Added precise profile entry, reused textures during strokes, reduced thumbnail storage and tested firing, opening copies and model export. |
| Wilding | Isolated neighboring illustration edges and surfaced search, comparison and personal-only filters on narrow screens. | Added no-photo plate artwork, guarded dictation and clarified undo after removal. Tested pins, wings, compare, journal storage and private summary boundaries. |
| Pitstop | Corrected headlight occlusion, glass reflections, body seams and narrow controls. | Connected steering, seat, fenders and drivetrain components. Period labels now follow cost filters. Tested reminders, conversions, undo and switching vehicles. |
| Offcut | Improved contact shadows and view controls. Tested 180 dimension, grain and kerf combinations. | Corrected separated dowel locations and improved part references on sheets, selection labels and PDF. Acknowledgement of supplier tables now follows a successful save of the selected price. |

## Rebuilding and testing

The app folders already contain ready-to-pack source. The development directory contains the editable UI, geometry, shared runtime and builder. The builder retains the checked-in Three.js, icons, fonts and PDF library in the package folders. To rebuild, use Node 24 with sharp 0.35.5, playwright-core 1.62.1 and Chrome through your development environment. Use the installed Cove service and CLI on macOS for integration. The script uses a temporary data directory and cleans it on exit.

```sh
export O="$(mktemp -d)"
for id in kiln wilding pitstop offcut
do
  node development/objects/build.cjs "$id"
  version=$(node -p "require('./apps/cove/$id/package.json').version")
  package="apps/cove/$id/versions/$version/package"
  coveapp validate "$package"
  coveapp pack "$package" "$O/$id.coveapp"
  node tests/objects-installed.mjs "$O/$id.coveapp" "$id"
done
for name in Kiln Wilding Pitstop Offcut
do
  node tests/objects-touch.cjs "$name"
  MOVIE=1 node tests/objects.cjs "$name" review
done
node tests/objects-bridge.cjs
node tests/wilding-walks.cjs
node tests/pitstop-fleet.cjs
```

The builder embeds WebP assets into local scripts and style sheets. Rebuilding an app uses the checked-in assets directly. Run the following optional generators from the repository root to change the procedural textures. Wing generation also uses @napi-rs/canvas. Regenerate the kiln form strip after building its standalone preview with the new textures. Rebuild the affected packages after refreshing artwork.

```sh
node development/objects/kiln/bake-glazes.cjs
node development/objects/build.cjs kiln
node development/objects/kiln/miniatures.cjs
node development/objects/wilding/wing-textures.cjs
node development/objects/pitstop/render-portraits.cjs
node development/objects/offcut/timber.cjs rift
node development/objects/offcut/timber.cjs crown
```

Set UPGRADE_FROM to a 1.3.0 archive for Wilding or Pitstop and a 1.2.0 archive for Kiln or Offcut for an in-place upgrade check. PREVIOUS_VERSION and APP_VERSION can override the expected versions. The touch suite uses Chromium device emulation and multi-contact events. It checks portrait widths of 320, 360, 375, 390 and 430 CSS pixels and landscape widths of 568, 667 and 844. Set PACKAGE_ROOT to a folder containing an unpacked directory named after each studio to run on the contents of the archives. It captures both themes, checks the initial button and slider sizes, and exercises editing and selection. Use a paired phone for hardware-specific checks such as keyboard occlusion and touch latency.

The installed tests exercise real package import, icon, SQL migration, state reload and stale revision recovery. Browser flows exercise editing and local exports. The bridge test uses simulated callbacks for a paired device, local models, camera, OCR, cutout, browser delivery, reviewed content and drafts. It does not exercise a physical phone, microphone, live browser extension or model inference.

The writer stores one revision-checked workspace per app. The 190,000-byte limit leaves headroom in the host query envelope. Wilding photos use separate private media storage. Undo retains up to 45 previous states in memory. A stale writer can export its unsaved copy and explicitly load the newer revision. JSON exports are inspection snapshots and do not include an automatic restore path.
