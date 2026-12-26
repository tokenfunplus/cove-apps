// Keep large images outside SQL. The text-only entries.recent action never reads these IDs.
import { putEntry } from "./kit.js";
import { decodePhoto } from "./composition.js";

const layers = ["original", "cutout", "thumbnail"];

async function releaseUnused(project) {
  if (!project || !cove.supports("media.remove")) return true;
  // A different project may share the same content-addressed file.
  try {
    for (const id of new Set(layers.map(layer => project[layer]).filter(Boolean))) {
      const matches = await cove.sql.query(
        "SELECT id FROM entries WHERE json_extract(body, '$.project.original') = ? OR " +
        "json_extract(body, '$.project.cutout') = ? OR json_extract(body, '$.project.thumbnail') = ? LIMIT 1",
        [id, id, id],
      );
      if (!matches.length) await cove.media.remove({ id });
    }
    return true;
  } catch {
    // The SQL change already succeeded. Never retry a save due to cleanup.
    return false;
  }
}

export async function saveProject(name, data, reference, current, snapshot) {
  const project = { settings: snapshot.settings };
  let saved;
  try {
    for (const layer of layers) {
      if (snapshot[layer]) {
        const dataUrl = snapshot[layer].toDataURL("image/png");
        project[layer] = (await cove.media.put({ dataUrl })).id;
      }
    }
    saved = await putEntry(name, { ...data, project }, reference, current);
  } catch (error) {
    await releaseUnused(project);
    throw error;
  }
  const cleaned = await releaseUnused(current?.project);
  return { saved: { ...saved, title: name, project }, cleaned };
}

export async function deleteEntry(entry) {
  const result = await cove.sql.execute("DELETE FROM entries WHERE id = ? AND revision = ?", [entry.id, entry.revision]);
  if (result.changes !== 1) throw new Error("This entry changed in another window. Open Projects again.");
  return releaseUnused(entry.body.project);
}

export async function loadPhotos(project) {
  const result = { settings: project.settings, missing: false };
  for (const layer of ["original", "cutout"]) {
    if (!project[layer]) continue;
    try {
      const file = cove.supports("media.get") && await cove.media.get({ id: project[layer] });
      if (file?.dataUrl) result[layer] = await decodePhoto(file.dataUrl);
      else result.missing = true;
    } catch {
      result.missing = true;
    }
  }
  return result;
}
