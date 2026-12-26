import { byId, required, setValue, status } from "./kit.js";

export async function importText(id) {
  const file = await cove.files.open();
  if (!file) return false;
  setValue(id, required(file.text.replace(/^\uFEFF/, "").trim(), "Imported text", Number(byId(id).maxLength)));
  status("Imported " + file.name + ".");
  return true;
}
