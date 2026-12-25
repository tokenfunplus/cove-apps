# Flick's miniature theatre

The five Flick puppets and their dioramas are original Blender geometry. Each actor has an independent backdrop, a movable prop and articulated parts rendered under the same studio lighting. The browser loads cast files when the stage chooser or an animated actor is first opened. The bundled WebP artwork is ready to use.

## Rebuild one actor

Use Blender 5.2.2 with Cycles, Node 22 or later, and sharp 0.35.5. Run from this directory with Blender and Node on PATH. Set `F` to the package folder or another existing destination. Regenerating an actor replaces its `cast-*.js`.

```sh
export F="$PWD/../../../apps/cove/flick/versions/1.5.0/package"
actor=fox
SAMPLES=21 blender -b --factory-startup --python-exit-code 1 -P puppets.py -- "$actor"
SAMPLES=19 blender -b --factory-startup --python-exit-code 1 -P sets.py -- "$actor"
node print.cjs "$actor"
```

Choose `fox`, `bunny`, `penguin`, `bear` or `cat`. Use a separate Blender process per render. Both scripts reset the scene and seed the same procedural material library. Leave the render scale at 100 percent. `prints/` is temporary and outside the app. The packer checks print boundaries and writes a neutral composition there as `<actor>-test.png`. The running theatre supplies the moving floor shadow, lights, focus and expressions.

## Rig coordinates

All part positions and pivots are measured in the 1280 × 720 stage. The foot anchor is (640, 620). Positive X is right, positive Y is down. A layer has an encoded WebP in `src`, absolute top left `x, y`, display dimensions `w, h`, and a pivot `px, py`. Left and right refer to the viewer. The two eyes, alternate closed lids, ears and optional bear yawn follow the head. Arms, legs and optional tail pivot independently around the torso. The prop has a separate world transform. Actor art and the corresponding set can be replaced independently at build time.
