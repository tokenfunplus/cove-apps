const $ = (id) => document.getElementById(id);
const supports = (method) => cove.supports?.(method) === true;
const localDate = (stamp) => new Intl.DateTimeFormat(undefined, {dateStyle: "medium"}).format(new Date(stamp));
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const recordId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), part => part.toString(16).padStart(8, "0")).join("");

function clipText(text, maxLength) {
  return text.slice(0, maxLength).replace(/[\uD800-\uDBFF]$/, "");
}
function status(message, error = false) {
  $("status").textContent = message;
  $("status").classList.toggle("error", error);
}
function report(error) {
  status(error?.message || "This operation could not be completed.", true);
}
function click(id, handler) {
  $(id).addEventListener("click", async () => {
    try { await handler(); } catch (error) { report(error); }
  });
}
function notice(message) {
  status(message);
  if (supports("ui.toast")) cove.ui.toast(message).catch(() => {});
}
function itemNode(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, handler, label) {
  const element = itemNode("button", text);
  element.type = "button";
  if (label) element.setAttribute("aria-label", label);
  element.addEventListener("click", async () => {
    element.disabled = true;
    try { await handler(); } catch (error) { report(error); }
    finally { element.disabled = false; }
  });
  return element;
}
async function attach(text) {
  const result = await cove.chat.addToDraft(text);
  if (result.ok) notice("Added to the Chat draft.");
}
async function confirmAction(title, message) {
  return supports("ui.confirm") && (await cove.ui.confirm({title, message})).confirmed;
}
function optional(id, method) {
  $(id).hidden = !supports(method);
}
async function boot(start) {
  try {
    if (typeof cove === "undefined") throw new Error("Open this Mini App inside Cove.");
    await cove.ready;
    for (const control of document.querySelectorAll("[data-method]")) {
      control.hidden = !supports(control.dataset.method);
    }
    document.querySelectorAll("[data-expand]").forEach(control => {
      const update = (context) => { control.hidden = context.surface !== "panel" || !supports("ui.requestExpand"); };
      update(cove.ui.getContext());
      cove.ui.onContextChange(update);
      click(control.id, async () => { await cove.ui.requestExpand(); });
    });
    await start();
    $("loading").hidden = true;
    $("app").hidden = false;
  } catch (error) {
    $("loading").textContent = error?.message || "Cove could not start this Mini App. Reopen it to try again.";
  }
}
