# Producing the set and its replacements

## Make a short proof first

1. Lock the camera, crop, aspect, light, scale and stage coordinates. Mark the floor, desk edge, handle center and the lead's resting eye line. Save a neutral master and a clean plate. Use one stable color transform.
2. Capture the lead at rest, looking at the work, at first contact, at maximum load and after recovery. Add a side view if a hand, hat or prop overlaps. Inspect the five poses at target size. Compare head volume, eye spacing, accessory fit, pressure and the silhouette. Correct these before filling the gaps.
3. Choose what changes independently. Render a complete frame for coupled deformation, complex shadows or a single shot. For a reusable app, separate the clean room, rear objects, contact shadow, main puppet, foreground blocker, reactive prop, text and controls. Divide a mechanical prop at a real pivot. Record each crop's untrimmed bounds, anchor and depth. Check that a screen reader encounters the real action once.
4. For 3D, keep one sculpt, constrained pivots, consistent UV or object coordinates and a repeatable random seed. Pose the joints, faces and yielding volumes. Set stepped keys, or render individual posed states. Inspect the contact from a second angle and clean the intersections. For physical puppets, lock exposure and focus, mark the support pins and check light drift.
5. For generated artwork, use the same approved visual master and angle for each replacement. Specify a single physical change and keep a ledger of the invariants below. Inspect the actual files for drift. Use a fresh pose with the new occlusions and visible surfaces. Regenerate a drifting replacement or use a controllable rig. A crossfade or stretch cannot supply the missing anatomy.
6. Keep captions, numbers and keyboard focus live in an app. Preload and decode the first shot, progressively prepare later actions, release unused large surfaces and supply a resting fallback. Estimate decoded memory as width × height × 4 × concurrent RGBA surfaces. A short review reel can afford more than the running app.

### Brief for one replacement

> Preserve [approved silhouette, dimensions, thumbprints, clothes and handedness], [fixed lens, shadows, background and ground marks]. The support changes from [A] to [B]. [Limb] now presses [surface] at [anchor]. Reveal [newly exposed edge]. Hold [other landmark] still. [Accessory] has yet to catch up. Keep [area] clean for live content. Deliver [full canvas or a registered transparent layer].

## Local exposure sheet

Optional review tools live in [scripts](../scripts/). Use a separate work folder with the sheet and its stills. These tools accept same-size, static PNG and WebP on a registered canvas. Composite cropped layers onto the canvas first. Use one record per held pose, including explicit returns to a prior file. Each hold counts positive integer exposures. The example assumes two images supplied by the project.

```json
{
  "title": "Spring test",
  "description": "A paw lowers a brass key and lets it rise.",
  "fps": 12,
  "poses": [
    {"src": "frames/rest.png", "hold": 4, "label": "Ready"},
    {"src": "frames/down.png", "hold": 2, "label": "Load", "contact": true},
    {"src": "frames/rest.png", "hold": 5, "label": "Release", "caption": "There."}
  ]
}
```

Run from the work folder. Set `SKILL_DIR` to the directory containing this skill's SKILL.md. Use Python 3.9+ and Node 18+ with their standard libraries. If necessary set `PYTHON` to the Python executable.

```sh
python3 "$SKILL_DIR/scripts/check-frames.py" sheet.json
node "$SKILL_DIR/scripts/preview-motion.js" sheet.json take-01.html
```

The checker inspects relative paths, file structure, dimensions, exposure totals and duplicate bytes. It cannot judge registration or performance. Open the new HTML locally to decode the frames, play, pause, skip and inspect the contact mark. Chinese titles select Chinese controls. Review sheets embed all frame data, which suits short tests. Pick a new output filename for each take. To export a movie, preserve all holds at an integer multiple of the exposure rate. Check the decoded runtime against the sheet and verify the final pose is held long enough to read.

## Optional worked 3D study

[Rain Desk](../assets/rain-desk/sample.mp4) shows the same acting principles in another setting. The [Blender source](../assets/rain-desk/rain.py) includes a clay surface, a camera, sculpted parts, eye replacements, a deforming arm, button travel, hat drag and a spring needle. Its [exposure sheet](../assets/rain-desk/sheet.json) assigns 63 exposures to 21 distinct poses. Pose 09 is first contact, 10 is maximum travel and 12 is the needle overshoot. Reuse the technique. Invent the world and model for each brief.

For a reproduction, copy the example to a **new** work folder. The renderer starts a clean background scene, uses Cycles and refuses existing target files. Blender 5.3.1 was used for the sample. Set `BLENDER` to the Blender executable and run only the steps needed.

```sh
mkdir rain-study && cp "$SKILL_DIR"/assets/rain-desk/{rain.py,sheet.json} rain-study/
"$BLENDER" -b --factory-startup -t 4 --python-exit-code 1 -P rain-study/rain.py -- test
"$BLENDER" -b --factory-startup -t 4 --python-exit-code 1 -P rain-study/rain.py -- all
node "$SKILL_DIR/scripts/preview-motion.js" rain-study/sheet.json rain-study/take-01.html
```

The quick test writes three smaller proofs separately. The full render writes 21 registered frames. Use a fresh copy and replace `all` with individual indices for an isolated contact study. The viewer needs the full set. The shipped silent movie provides a reference without installing Blender.
