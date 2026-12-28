# Scroll Stitch

This app joins vertically overlapping screenshots, lays out photo collages, covers details with opaque rectangles and splits long images into numbered files. The user decides which details to hide and which flattened previews to keep.

The read-only action `proofs.list` accepts an empty object and returns recent saved proofs. Each proof summarizes the number of source images, the final pixel dimensions, the number of covered areas and the date. The small raster for review is part of the saved Chat card. Text sent to a model does not include OCR, filenames, browser excerpts, or the pixels of the preview. Do not infer a person's identity or the contents of a hidden region. A mask count cannot establish that an image is safe to publish.

The live app uses local SQL for reviewed previews, preferences and text references. It uses `local.layout` on a reviewed portion of the image only after the user asks. `media.export` handles the user's PNG or ZIP. Inline controls inspect the selected snapshot without loading live data.
