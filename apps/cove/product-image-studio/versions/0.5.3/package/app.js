import {
  byId, value, setValue, textInput, optional, status, bind, start,
  generate, putEntry, getEntry, actionButton, element, download, share, clip,
} from "./kit.js";
import { webCapture } from "./web-capture.js";
import { draftPrompt, listingDraft } from "./listing.js";
import { loadPhotos, saveProject, deleteEntry } from "./projects.js";
import { initStudio, clearPhoto, changed, recognitionImage, restore, snapshot, markSaved, applyStyle } from "./studio.js";

const fields = ["title", "facts", "observation", "listing-title", "alt", "description"];
let current = null;
const capture = webCapture({ switchTab, markDirty, confirmChange });
export async function practiceWebCapture() {
  await capture.practice();
}

function record(fallback) {
  return {
    title: !value("title") && fallback ? fallback : textInput("title", "Product name"),
    facts: optional(value("facts"), "Verified details", 3600),
    ...(capture.sources().length ? { sources: capture.sources() } : {}),
    observation: optional(value("observation"), "Image notes", 3600),
    listingTitle: optional(value("listing-title"), "Listing title", 180),
    alt: optional(value("alt"), "Image alt text", 250),
    description: optional(value("description"), "Listing description", 4500),
  };
}

function copyText(data) {
  return [
    "# " + data.title,
    data.listingTitle && "Listing title: " + data.listingTitle,
    data.alt && "Image alt text: " + data.alt,
    data.description && "Description:\n" + data.description,
    data.facts && "Verified details:\n" + data.facts,
  ].filter(Boolean).join("\n\n");
}

let dirty = false;
function markDirty(value = true) {
  dirty = value;
  byId("listing-tab").classList.toggle("dirty", dirty);
}

function reviewNotes() {
  byId("check-color").textContent = value("observation") ? "Append color" : "Check color";
  byId("use-notes").checked = false;
  byId("review-notes").hidden = byId("review-hint").hidden = !value("observation");
}
byId("observation").addEventListener("input", reviewNotes);

function switchTab(tab) {
  window.scrollTo(0, 0);
  for (const page of ["listing", "image"]) {
    byId(page).hidden = page !== tab;
    byId(page + "-tab").setAttribute("aria-pressed", String(page === tab));
  }
}

function toggleLibrary(open) {
  byId("library").hidden = !open;
  byId("recent").setAttribute("aria-expanded", String(open));
}

async function confirmChange(title, message) {
  if (!cove.supports("ui.confirm")) {
    throw new Error("Open this workspace on your Mac to confirm the change.");
  }
  return (await cove.ui.confirm({ title, message })).confirmed;
}

function canClear() {
  return (!dirty && !changed()) || confirmChange("Clear this workspace?",
    "Your unsaved changes will be lost. Save a project first to keep photos and listing copy.");
}

async function open(id) {
  if (!await canClear()) return;
  const saved = await getEntry(id);
  const data = saved.body;
  const photos = data.project ? await loadPhotos(data.project) : null;
  current = { id, revision: saved.revision, project: data.project, title: saved.title, incomplete: !!photos?.missing };
  for (const key of fields) setValue(key, data[key === "listing-title" ? "listingTitle" : key]);
  capture.load(data.sources);
  markDirty(false);
  reviewNotes();
  toggleLibrary(false);
  if (photos) {
    restore(photos, saved.title);
    if (cove.supports("media.get")) {
      switchTab("image");
      status(photos.missing ? "Some photos are missing. Reopen to retry. Saving a photo project will create a separate copy." : "Project opened.", photos.missing);
    } else {
      switchTab("listing");
      status("Edit listing copy here. Open the project in Cove on your Mac for its photos.");
    }
  } else {
    clearPhoto();
    switchTab("listing");
    status("Opened saved listing copy.");
  }
}

let page = 0;
async function refresh() {
  const rows = await cove.sql.query(
    "SELECT id, title, saved_at, revision, json_extract(body, '$.project.thumbnail') AS thumb " +
    "FROM entries ORDER BY saved_at DESC, id DESC LIMIT 9 OFFSET ?", [page * 8]);
  if (!rows.length && page > 0) { page--; return refresh(); }
  const library = byId("saved");
  library.replaceChildren();
  byId("previous").disabled = !page;
  byId("next").disabled = rows.length <= 8;
  byId("paging").hidden = !page && rows.length <= 8;
  if (!rows.length) library.append(element("p", "Save a project to reuse its style on your next photo.", "muted"));
  for (const row of rows.slice(0, 8)) {
    const container = element("div", "", "record");
    const button = actionButton("", () => open(row.id), "entry");
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(row.saved_at));
    const info = element("span", row.title);
    info.append(element("small", (row.thumb ? "Project" : "Listing") + " · " + date));
    const icon = element("span", row.thumb ? "—" : "Aa", "thumb");
    button.append(icon, info);
    container.append(button);
    if (row.thumb) {
      const use = actionButton("Use style", async () => {
        applyStyle((await getEntry(row.id)).body.project.settings);
        toggleLibrary(false);
        switchTab("image");
      }, "quiet");
      container.append(use);
      if (cove.supports("media.get")) {
        try {
          const file = await cove.media.get({ id: row.thumb });
          if (file?.dataUrl) {
            const img = element("img");
            img.alt = "";
            img.src = file.dataUrl;
            icon.replaceChildren(img);
          }
        } catch { /* An unavailable thumbnail should not block opening the project. */ }
      }
    }
    if (!cove.ui.getContext().phone && cove.supports("media.remove")) {
      const remove = actionButton("×", async () => {
        if (!await confirmChange("Delete this entry?", "This removes the saved entry and its unshared photos from this Mac.")) return;
        const saved = await getEntry(row.id);
        if (saved.revision !== row.revision) throw new Error("This entry changed. Open Projects again.");
        const cleaned = await deleteEntry(saved);
        if (current?.id === row.id) {
          current = null;
          markDirty();
        }
        await refresh();
        status(cleaned ? "Entry deleted." : "Entry deleted. Some photos may remain on this Mac.", !cleaned);
      }, "quiet remove");
      remove.setAttribute("aria-label", "Delete " + row.title);
      remove.dataset.write = "";
      container.append(remove);
    }
    library.append(container);
  }
}
bind("previous", () => { page--; return refresh(); });
bind("next", () => { page++; return refresh(); });
bind("save-project", () => {
  setValue("project-name", current?.title || value("title") || "Untitled project");
  byId("new-copy").hidden = !current;
  const incomplete = !!current?.incomplete;
  byId("copy-warning").hidden = !incomplete;
  byId("make-copy").checked = incomplete;
  byId("make-copy").disabled = incomplete;
  byId("confirm-project").textContent = incomplete ? "Save a copy" : current ? "Update project" : "Save project";
  byId("project-dialog").showModal();
  byId("project-name").select();
});
byId("make-copy").addEventListener("change", event => {
  byId("confirm-project").textContent = event.target.checked ? "Save a copy" : "Update project";
});
byId("project-name").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) byId("confirm-project").click();
});
byId("cancel-project").addEventListener("click", () => byId("project-dialog").close());
bind("confirm-project", async () => {
  const name = value("project-name");
  if (!name) {
    setValue("project-name");
    byId("project-name").reportValidity();
    return;
  }
  byId("project-dialog").close();
  const data = record(name);
  // A transient read error must never make the old layers eligible for cleanup.
  const target = current?.incomplete || byId("make-copy").checked ? null : current;
  status("Saving on this Mac…");
  const { saved, cleaned } = await saveProject(name, data, copyText(data), target, snapshot());
  current = saved;
  setValue("title", data.title);
  markDirty(false);
  markSaved(name);
  status(cleaned ? "Project saved on this Mac." : "Project saved. Some earlier photos may remain on this Mac.", !cleaned);
});
for (const key of fields) byId(key).addEventListener("input", () => markDirty());
for (const tab of ["listing", "image"]) bind(tab + "-tab", () => switchTab(tab));
bind("recent", async () => {
  if (byId("library").hidden) { page = 0; await refresh(); }
  toggleLibrary(byId("library").hidden);
});
byId("close").addEventListener("click", () => {
  toggleLibrary(false);
  byId("recent").focus();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !byId("library").hidden) byId("close").click();
});
document.addEventListener("click", event => {
  if (!event.target.closest("#library, #recent")) toggleLibrary(false);
});

async function describeImage(prompt, append = false) {
  const image = cove.ui.getContext().phone ? undefined : recognitionImage();
  const result = await cove.images.recognize({
    ...(image && {image}),
    prompt,
  });
  if (!result) return;
  if (!result.text?.trim()) throw Error("No image details were returned. Your notes are unchanged.");
  const previous = value("observation");
  if (previous && !append && !await confirmChange("Replace image notes?", "Your current notes will be replaced with the reviewed result.")) return;
  const notes = append && previous ? previous + "\nColor: " + result.text.trim() : result.text.trim();
  if (append && notes.length > 3600) throw Error("Shorten your notes before appending color. Your notes are unchanged.");
  markDirty();
  setValue("observation", clip(notes, 3600));
  reviewNotes();
  status("Check the image notes before including them in the draft.");
}
bind("describe-image", () => describeImage(
  "Describe the visible product in 2 or 3 short sentences. Include its shape, colors, packaging and distinct visible details. Note uncertainty. Do not infer materials, quantities or benefits."
));
bind("identify-image", () => describeImage("What object is pictured? Answer in 3 words."));
bind("check-color", () => describeImage("What color is the main object in the image? Answer briefly.", true));
bind("original-title", () => {
  setValue("listing-title", textInput("title", "Product name"));
  markDirty();
});
bind("draft", async () => {
  const data = record();
  const notes = byId("use-notes").checked ? data.observation : "";
  if (!data.facts && !notes) throw new Error("Add verified product facts or review and include your image notes.");
  const hasCopy = Boolean(data.listingTitle || data.alt || data.description);
  if (hasCopy &&
      !await confirmChange("Replace existing copy?", "The new draft will replace the title, alt text and description in this editor.")) return;
  const source = { title: data.title, facts: data.facts, ...(notes && { reviewedImageNotes: notes }) };
  const result = listingDraft(source, await generate(draftPrompt, source), hasCopy);
  setValue("listing-title", clip(result.listingTitle.trim(), 180));
  setValue("alt", clip(result.alt.trim(), 250));
  setValue("description", clip(result.description.trim(), 4500));
  markDirty();
  byId("listing-title").scrollIntoView({ block: "center" });
  if (result.fromSource) {
    status("The model returned incomplete copy. Started with your original details. Review the alt text and description before saving.");
    return;
  }
  const titleNote = result.usedVerifiedName ? "Suggested the full name from your facts. Choose Use original name to switch back. " : "";
  status(titleNote + (result.replaced.length
    ? "Check the wording and measurements. Used your original text for the " + result.replaced.join(" and ") + ". Review before saving."
    : "Listing draft ready for review."));
});
bind("save", async () => {
  const data = record();
  if (current?.project) data.project = current.project;
  const title = current?.project ? current.title : data.title;
  const saved = await putEntry(title, data, copyText(data), current);
  current = { ...saved, title, project: data.project, incomplete: !!current?.incomplete };
  markDirty(false);
  status("Listing copy saved on this Mac.");
});
bind("new", async () => {
  if (!await canClear()) return;
  current = null;
  for (const key of fields) setValue(key);
  capture.load();
  markDirty(false);
  reviewNotes();
  clearPhoto();
  switchTab("image");
  window.scrollTo(0, 0);
});
bind("send", () => share(clip(copyText(record()), 3300)));
bind("export", () => download("product-listing.md", copyText(record())));

void start(() => {
  const { suggestedText, surface, browserSelection, browserTable } = cove.ui.getContext();
  const shared = surface === "panel" && suggestedText?.text?.trim();
  byId("local-option").hidden = !cove.supports("ai.generateLocal");
  byId("local-only").checked = !byId("local-option").hidden;
  initStudio(!shared && !browserSelection && !browserTable,
    () => confirmChange("Replace this photo?", "Your unsaved image changes will be lost. The listing text stays."),
    () => confirmChange("Is this the same photo?", "Confirm to pair the cutout with the current original and replace any earlier cutout. For a different photo, cancel and start a new project."),
  );
  if (shared) {
    setValue("facts", clip(shared, 3600));
    switchTab("listing");
    markDirty();
    status(shared.length > 3600
      ? "Review the excerpt from Chat before drafting. Only the first part fits."
      : "Check the details from Chat before drafting.");
  }
  if (surface === "panel" && cove.supports("browser.requestSession") && typeof cove.browser?.requestSession === "function")
    switchTab("listing");
  capture.init();
});
