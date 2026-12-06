# Pet Cove

Pet Cove is an unpublished Cove Mini App with an animated cat and dog. Import
`versions/0.1.0/package` through Cove's App import flow. You can switch animals,
offer food, play, pet, and settle them without installing a model.

To enable model-driven care, install the Cove build from
[tokenfunplus/cove#97](https://github.com/tokenfunplus/cove/pull/97) or a later
build advertising `ai.selectPetAction`. Open Settings > On this Mac, follow
the [PetInst model page](https://huggingface.co/manfye/PetInst-LLM-270M-Intent-v2.2-GGUF),
accept the terms there, download the Q8_0 GGUF, and import it in Cove.
Grant the App text generation and turn on **Let PetInst choose actions**.
PetInst receives the pet's recent behavior and the current interaction.
After the toggle is enabled, the pet can choose a new behavior during
idle time while the App is open. The App never requests a cloud model.

## Art

Cat and dog models and their Idle and Walking clips are by Quaternius,
from [Animated Animales Low Poly](https://opengameart.org/node/78596),
under CC0 1.0. The package includes colored sprite sheets rendered from
the original Blender rigs. It plays both clips from its own assets.

To reproduce the sheets with Blender 5.2 and FFmpeg, extract `Cat.blend`
and `Dog.blend` from the original pack. From this App directory, run
the following for each species, using lowercase names in the output files.

```sh
blender --background --factory-startup --disable-autoexec Cat.blend \
  --python tools/render-pet.py -- frames/cat
ffmpeg -i frames/cat/idle-%02d.png -vf 'format=rgba,tile=8x1' \
  -frames:v 1 -update 1 versions/0.1.0/package/assets/cat-idle.png
ffmpeg -i frames/cat/walking-%02d.png -vf 'format=rgba,tile=12x1' \
  -frames:v 1 -update 1 versions/0.1.0/package/assets/cat-walking.png
```
