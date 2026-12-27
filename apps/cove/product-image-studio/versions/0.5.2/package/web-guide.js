import { practiceWebCapture } from "./app.js";

const guide = {
  "title": "Product Image Studio",
  "heading": "Collect product details",
  "summary": "Highlight the details on a product page or pick a table of variants.",
  "domain": "studio.example",
  "sample": "CALA Cedar Bath Oil",
  "excerpt": "100 ml     Amber bottle   \u00b7   Black cap\n200 ml     Amber bottle   \u00b7   Black cap",
  "done": "Choose a variant and check the facts. Add your own photo separately.",
  "extra": " For tables, open Apps and pick columns from the page instead."
};
// All content in this dialog is bundled. It never reads the current tab.
const modal = document.createElement("dialog");
modal.id = "ask-guide";
modal.setAttribute("aria-labelledby", "ask-heading");
function add(parent, tag, label, id) {
  const node = document.createElement(tag);
  if (label) node.textContent = label;
  if (id) node.id = id;
  if (tag === "button") node.type = "button";
  parent.append(node);
  return node;
}
const banner = add(modal, "div", "", "ask-brand");
add(banner, "b", "Ask Cove   /   Chrome");
const close = add(banner, "button", "×", "ask-close");
close.setAttribute("aria-label", "Close guide");
add(modal, "h2", guide.heading, "ask-heading");
add(modal, "p", guide.summary);
const preview = add(modal, "div", "", "ask-preview");
add(preview, "div", guide.domain, "ask-address");
add(preview, "strong", guide.sample);
add(preview, "div", guide.excerpt, "ask-selection");
const foot = add(preview, "div", "", "ask-flow");
add(foot, "b", "Ask Cove");
add(foot, "span", "→");
add(foot, "b", guide.title);
const steps = add(modal, "ol");
add(steps, "li", "Install Ask Cove from the Chrome Web Store and open it in Chrome.");
add(steps, "li", "On your Mac, open Cove → Settings → General → Chrome extension. Create a pairing code and paste it into Ask Cove within five minutes. Click Connect.");
add(steps, "li", "Select text on a page. In Ask Cove, send the selection to " + guide.title + ". Include the link only if you want to keep it." + guide.extra);
const note = add(modal, "p", "", "ask-note");
note.setAttribute("role", "status");
const actions = add(modal, "div", "", "ask-buttons");
const pair = add(actions, "button", "Set up Ask Cove", "ask-pair");
const demo = add(actions, "button", "Try a sample", "ask-demo");
document.body.append(modal);
close.onclick = () => modal.close();
const trigger = document.getElementById("web-guide");
trigger.addEventListener("click", () => {
  const connected = cove.ui.getContext().surface === "panel" &&
    (cove.supports("browser.requestSession") ||
      !cove.supports("chat.addToDraft"));
  steps.children[0].hidden = steps.children[1].hidden = connected;
  pair.hidden = !cove.supports("ui.openChromeSetup");
  note.textContent = guide.done + " The sample works offline.";
  demo.textContent = "Try a sample";
  modal.showModal();
  modal.scrollTop = 0;
});
pair.onclick = async () => {
  pair.disabled = true;
  let opened = false;
  try { opened = (await cove.ui.openChromeSetup()).ok; } catch { /* Manual instructions remain available. */ }
  finally { pair.disabled = false; }
  if (opened) modal.close();
  else note.textContent = "Open the Chrome extension settings in Cove on your Mac to pair manually.";
};
demo.onclick = async () => {
  modal.close();
  try { await practiceWebCapture(); }
  catch (error) {
    note.textContent = error.message || "Finish your current edits and try again.";
    modal.showModal();
  }
};
