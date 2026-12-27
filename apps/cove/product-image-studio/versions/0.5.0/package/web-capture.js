import { byId, bind, element, setValue, value, status, task, actionButton } from "./kit.js";
import { tableType, practice, validateCapture, details, combineFacts } from "./web-facts.js";

export function webCapture({ switchTab, markDirty, confirmChange }) {
  let incoming;
  let sources = [];
  const dismissed = new Set();
  const edits = new Map();
  const picker = byId("web-row");
  const panel = byId("web-incoming");
  const context = () => cove.ui.getContext();

  function showSources(list) {
    sources = [...list];
    byId("web-sources").hidden = !sources.length;
    byId("web-references").replaceChildren(...sources.map((source, i) => {
      const item = element("div");
      const remove = actionButton("Remove", () => {
        showSources(sources.filter((_, j) => i !== j));
        markDirty();
      }, "quiet");
      remove.setAttribute("aria-label", "Remove source " + (i + 1));
      item.append(element("span", source), remove);
      return item;
    }));
  }

  function update() {
    byId("web-pick").hidden = !!incoming || !cove.supports("browser.requestSession") ||
      typeof cove.browser?.requestSession !== "function" || !!context().browserTable || !!context().browserSelection;
    if (!incoming) return;
    const previous = !!value("facts") || sources.length > 0;
    byId("web-append").hidden = !previous;
    byId("web-apply").textContent = previous ? "Replace facts" : "Use details";
    byId("web-apply").classList.toggle("primary", !previous);
    const length = value("web-preview").length;
    byId("web-count").textContent = length + " / 3600";
    byId("web-count").classList.toggle("over", length > 3600);
  }

  function choose() {
    const data = details(incoming.input, picker.value);
    incoming.source = incoming.demo ? "" : data.source;
    byId("web-origin").textContent = incoming.demo ? "Practice · studio.example" : incoming.source;
    const edit = edits.get(picker.value);
    setValue("web-preview", edit?.text ?? data.text);
    setValue("web-name", edit?.name ?? data.name);
    byId("web-name-label").hidden = !!value("title");
    update();
  }

  function review(input, method) {
    validateCapture(input);
    incoming = { input, method, demo: input === practice };
    edits.clear();
    const table = input.format === tableType;
    byId("web-choice").hidden = !table;
    byId("web-summary").textContent = table ? "Product table" : "Selected details";
    if (table) {
      const options = input.rows.map((row, i) => {
        const preview = row.filter(Boolean).join(" · ");
        return new Option((i + 1) + " · " + preview.slice(0, 90), String(i));
      });
      picker.replaceChildren(...options, new Option("All rows as specifications", "all"));
      picker.value = "0";
    }
    byId("web-hint").textContent = input.truncated ? "The selection was shortened. Check for missing details." :
      incoming.demo ? "Practice with a sample SKU. Changes stay here until you save." :
      "Check names and measurements. Save the listing to keep this source on your Mac.";
    status();
    panel.hidden = false;
    switchTab("listing");
    choose();
    panel.focus({preventScroll:true});
  }

  function close() {
    if (incoming.method) dismissed.add(incoming.input.id);
    panel.hidden = true;
    incoming = null;
    edits.clear();
    picker.replaceChildren();
    setValue("web-preview");
    setValue("web-name");
    byId("web-origin").textContent = "";
    update();
  }

  async function receive() {
    update();
    if (incoming) return;
    const ctx = context();
    if (ctx.surface !== "panel") return;
    const table = ctx.browserTable?.format === tableType;
    const input = table ? ctx.browserTable : ctx.browserSelection;
    const method = table ? "acceptBrowserTable" : "acceptBrowserSelection";
    if (!input?.id || dismissed.has(input.id) || !cove.supports("ui." + method)) return;
    try {
      review(input, method);
      // Ask Cove closes an unacknowledged handoff after ten seconds. Confirm
      // receipt into the visible editor only, never a save or a model request.
      if (table) await cove.ui.acceptBrowserTable(input.id);
      else await cove.ui.acceptBrowserSelection(input.id);
    } catch (error) { status(error.message, true); }
  }

  async function apply(append) {
    const text = combineFacts(value("facts"), value("web-preview"), append);
    const { source } = incoming;
    const next = new Set(append ? sources : []);
    if (source) next.add(source);
    if (new TextEncoder().encode(JSON.stringify([...next])).length > 16384)
      throw Error("Remove an older source before adding more details.");
    if (!append && (value("facts") || sources.length) &&
        !await confirmChange("Replace verified facts?", "Only the reviewed details and their source will remain. Your photo and listing copy stay as they are.")) return;
    if (!value("title")) setValue("title", value("web-name"));
    setValue("facts", text);
    showSources([...next]);
    markDirty();
    close();
    status("Details added. Review the listing before saving.");
    receive();
  }

  picker.addEventListener("change", choose);
  for (const field of ["web-preview", "web-name"]) byId(field).addEventListener("input", () => {
    edits.set(picker.value, { text: byId("web-preview").value, name: byId("web-name").value });
    update();
  });
  byId("facts").addEventListener("input", update);
  byId("title").addEventListener("input", () => { byId("web-name-label").hidden = !!value("title"); });
  bind("web-apply", () => apply(false));
  bind("web-append", () => apply(true));
  bind("web-dismiss", async () => {
    if (edits.size && !await confirmChange("Discard this review?", "Changes in the web preview will be lost. Your listing stays as it is.")) return;
    close();
    receive();
  });
  bind("web-pick", async () => {
    const session = await cove.browser.requestSession({ purpose: "Review product specifications and add selected facts to your listing." });
    if (!session) return;
    try {
      const table = await session.pick();
      if (table && !incoming) review(table);
    } finally {
      await session.close().catch(() => {});
    }
  });

  return {
    init() {
      cove.ui.onContextChange?.(receive);
      receive();
    },
    practice() {
      return task(() => {
        if (!incoming) return review(practice);
        switchTab("listing");
        status("Finish the current review before starting a new one.");
      });
    },
    load(list) {
      showSources(list || []);
      byId("web-name-label").hidden = !!value("title");
      update();
    },
    sources: () => sources,
  };
}
