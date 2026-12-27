import { byId, bind, value, status, element, task } from "./kit.js";
import { evidence } from "./extract.js";
import { possibleDuplicate } from "./insights.js";
import { store } from "./ledger.js";

let photo, active = "amount";
const labels = {amount:"Total",currency:"Currency",merchant:"Merchant",date:"Date"};

export function trace(field = active) {
  active = field;
  const source = value("source");
  byId("trace").hidden = !source;
  byId("proof").hidden = !source && !photo && !cove.supports("media.put");
  byId("proof-buttons").hidden = !cove.supports("media.put") && !photo;
  if (!source) return;
  const matches = evidence(source,field,value(field));
  byId("trace-title").textContent = labels[field] + " · " + (matches.length ? "Matching text" : "Check source");
  byId("matches").replaceChildren(...matches.slice(0,4).map(text => element("mark", text)));
  if (!matches.length) byId("matches").textContent = value(field) ? "No direct match. Check before saving." : "Enter a value to check it against the text.";
}

function renderPhoto() {
  byId("photo").hidden = !photo;
  byId("detach").hidden = !photo;
  byId("attach").hidden = !!photo || !cove.supports("media.put");
  byId("proof-buttons").classList.toggle("attached", !!photo);
  byId("queue").hidden = !photo?.dataUrl || !!photo?.id;
  byId("preview").hidden = !photo?.dataUrl;
  const image = byId("preview").querySelector("img");
  if (photo?.dataUrl) image.src = photo.dataUrl;
  else image.removeAttribute("src");
  byId("photo-caption").textContent = !photo?.dataUrl ? "Photo unavailable. The link stays intact unless detached." :
    photo.id ? "On Mac · Excluded from database backups." : "Save with the receipt or send to the Mac inbox for manual review. Backups exclude photos.";
  trace();
}

export function clearProof(entry) {
  photo = entry?.photo_id ? {id:entry.photo_id} : null;
  byId("keep").checked = !!entry?.source_text;
  renderPhoto();
  trace("amount");
}

export async function loadPhoto(id) {
  if (!id) return;
  try {
    const result = await cove.media.get({id});
    photo = {id, dataUrl:result?.dataUrl};
  } catch { photo = {id}; }
  renderPhoto();
}

export function proofState() {
  return [byId("keep").checked, photo?.id ?? photo?.key ?? ""];
}

export function attachment() {
  const source = byId("source").value;
  if (source.length > 12000) throw Error("Shorten the source text to 12,000 characters.");
  return {source_text: byId("keep").checked && source.trim() ? source : null, photo};
}

function queuePhoto(sql, id) {
  return sql.execute("INSERT INTO inbox (photo_id, added) SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM inbox WHERE photo_id = ?) AND NOT EXISTS (SELECT 1 FROM entries WHERE photo_id = ?)",
    [id,new Date().toISOString(),id,id]);
}

// Media and SQL commit separately. The host can reuse an existing photo ID,
// and a lost write acknowledgement can hide a successful commit.
async function releaseUnused(host, id) {
  const [links] = await host.sql.query("SELECT (SELECT count(*) FROM entries WHERE photo_id = ?) + (SELECT count(*) FROM inbox WHERE photo_id = ?) AS n",[id,id]);
  if (links.n) return;
  if (!host.ui.getContext().phone && host.supports("media.remove")) {
    await host.media.remove({id});
  } else {
    // Phones cannot delete Mac media. Keep unfiled photos visible for review.
    await queuePhoto(host.sql, id);
    return true;
  }
}

async function withPhoto(host, image, write) {
  if (!image || image.id) return write(image?.id ?? null);
  const {id} = await host.media.put({dataUrl:image.dataUrl});
  try {
    return await write(id);
  } catch (error) {
    let queued;
    try { queued = await releaseUnused(host,id); }
    catch { throw Error("Check the receipt and photo library on your Mac before trying again. The photo may still be saved."); }
    if (queued) throw Error(error.message + " The unfiled photo is in your Mac inbox.");
    throw error;
  }
}

export async function saveReviewed(host, data, current, attachment, confirm) {
  const match = !current && await possibleDuplicate(host.sql,data);
  if (match) {
    const approved = match.identical
      ? await confirm("Save an identical receipt?", "A matching receipt already exists. Save another only for a separate purchase.")
      : await confirm("Similar receipt found", "The ledger already has " + data.currency + " " + data.amount + " at " + match.merchant + " on this date. Save a separate purchase?");
    if (!approved) return;
  }
  return withPhoto(host, attachment.photo, async photo_id => {
    const proof = {source_text:attachment.source_text, photo_id, source_page:attachment.source_page, webId:attachment.webId};
    const saved = await store(host.sql, data, current, !!match?.identical, proof);
    if (!saved) throw Error("A matching receipt was just saved elsewhere. Review the ledger before trying again.");
    return {saved,proof};
  });
}

export async function inbox() {
  const [pending] = await cove.sql.query("SELECT count(*) AS n FROM inbox WHERE NOT EXISTS (SELECT 1 FROM entries WHERE entries.photo_id = inbox.photo_id)");
  byId("waiting").hidden = !pending.n;
  byId("waiting").querySelector("strong").textContent = pending.n + (pending.n === 1 ? " photo" : " photos") + " to review";
}

export async function finishPhoto(previous, next) {
  if (next && !cove.ui.getContext().phone) await cove.sql.execute("DELETE FROM inbox WHERE photo_id = ?", [next]);
  if (previous && previous !== next && await releaseUnused(cove,previous))
    status("Receipt saved. Remove the detached photo in the Mac inbox.");
}

export function setupProof(openNext, confirm) {
  for (const id of Object.keys(labels)) {
    for (const event of ["input","focus"]) byId(id).addEventListener(event,() => trace(id));
  }
  document.querySelector(".pair").addEventListener("focusin", event => {
    if (event.target.closest("label")?.querySelector("#date")) trace("date");
  });
  byId("source").addEventListener("input",()=>trace());
  byId("trace-all").onclick = () => {
    byId("capture").open = true;
    byId("source").focus();
  };
  byId("preview").onclick = () => {
    byId("zoom").querySelector("img").src = photo.dataUrl;
    byId("zoom").showModal();
  };
  byId("close-photo").onclick = () => byId("zoom").close();
  byId("zoom").onclose = () => byId("zoom").querySelector("img").removeAttribute("src");
  byId("attach").onclick = () => byId("picture").click();
  byId("picture").onchange = event => task(async () => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type) || file.size > 24 * 1024 * 1024) return status("Use a JPEG or PNG up to 24 MiB.",true);
    const dataUrl = await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error("Could not read this photo."));
      reader.readAsDataURL(file);
    });
    photo = {dataUrl,key:crypto.randomUUID()};
    renderPhoto();
  });
  bind("camera", async () => {
    const image = (await cove.camera.capture({count:1}))?.photos[0];
    if (!image) return;
    photo = {dataUrl:image.dataUrl,key:crypto.randomUUID()};
    renderPhoto();
  });
  bind("detach",() => { photo = null; renderPhoto(); });
  bind("queue",async () => {
    await withPhoto(cove, photo, id => queuePhoto(cove.sql,id));
    photo = null;
    renderPhoto();
    await inbox();
    status("Photo saved on Mac. Open the ledger to review unfiled photos.");
  });
  const firstPhoto = async () => (await cove.sql.query("SELECT photo_id FROM inbox WHERE NOT EXISTS (SELECT 1 FROM entries WHERE entries.photo_id = inbox.photo_id) ORDER BY added, photo_id LIMIT 1"))[0];
  byId("skip-photo").hidden = !cove.supports("media.remove");
  bind("skip-photo",async () => {
    const first = await firstPhoto();
    if (!first) return inbox();
    if (photo?.id === first.photo_id) throw Error("Detach this photo in the editor before removing it.");
    if (!await confirm("Remove the first inbox photo?", "This removes the oldest unfiled photo from the inbox and Mac library.")) return;
    await cove.sql.execute("DELETE FROM inbox WHERE photo_id = ?",[first.photo_id]);
    await finishPhoto(first.photo_id,null);
    await inbox();
  });
  bind("next-photo", async () => {
    const first = await firstPhoto();
    if (!first) return inbox();
    await openNext(first.photo_id);
  });
}
