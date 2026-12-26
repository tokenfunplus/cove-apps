(() => {
  "use strict";

  const encoder = new TextEncoder();
  const byteLength = text => encoder.encode(text).length;
  const selectionLimit = 16 * 1024;
  const maxItems = 4;

  // Local Service validates the re-serialized JSON, including Go's HTML escapes.
  function fitsSelection(value) {
    const json = JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, "\\u0000");
    return byteLength(json) <= selectionLimit;
  }

  function error(code) {
    const messages = {
      startup: "Reopen PASS IT! in Cove to reconnect.",
      invalid: "Check the selected text and try again.",
      tooLarge: "Select fewer items or shorter text.",
      unavailable: "This action is unavailable here.",
      busy: "Wait for the previous request to finish.",
      permission: "Check the permissions for PASS IT! in Cove.",
      interrupted: "Check the destination before trying again.",
      failed: "Cove could not complete the request."
    };
    return Object.assign(new Error(messages[code]), { code });
  }

  function fromHost(cause) {
    const message = String(cause?.message ?? "");
    if (/grant|permission|allow |files\.save|chat\.attach/i.test(message)) return error("permission");
    if (/interrupt|closed|reopen|disconnect|timed? out|conversation|no longer/i.test(message)) return error("interrupted");
    return error("failed");
  }

  function snapshot(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    if (("items" in value) === ("text" in value)) return [];
    let texts;
    if ("items" in value) {
      if (!Array.isArray(value.items) || !value.items.length || value.items.length > maxItems) return [];
      texts = value.items.map(item => item?.content);
    } else {
      texts = [value.text];
    }
    if (!texts.every(text => PassPayload.describe(text).valid) || !fitsSelection(value)) return [];
    return texts;
  }

  function records(texts) {
    if (!Array.isArray(texts) || texts.length === 0) {
      throw new Error("Select a code in this PASS IT! window before loading records.");
    }
    if (texts.length > maxItems) throw error("tooLarge");
    const items = texts.map((content, index) => {
      const { valid, host, bytes } = PassPayload.describe(content);
      if (!valid) throw error("invalid");
      const title = host && host.length <= 253 ? host : host ? "Link" : "Text";
      return {
        label: texts.length === 1 ? title : (index + 1) + ". " + title,
        detail: (host ? "Link" : "Text") + " \u00b7 " + bytes + (bytes === 1 ? " byte" : " bytes"),
        content
      };
    });
    if (!fitsSelection({ items })) throw error("tooLarge");
    return { items };
  }

  function fromCard({ snapshot: saved, text }) {
    const texts = snapshot(saved);
    if (!texts.length) throw error("invalid");
    let index = 0;
    if (text !== undefined) {
      if (typeof text !== "string" || byteLength(text) > 4096) throw error("invalid");
      const draft = JSON.parse(text);
      if (draft?.v !== 1 || !Number.isInteger(draft.index) ||
          draft.index < 0 || draft.index >= texts.length) throw error("invalid");
      index = draft.index;
    }
    return { texts, index, source: "handoff" };
  }

  // Context notifications can repeat on every resize, including a previous delivery.
  function panelReceiver(onInput, onError) {
    const consumed = new Set();
    let suggestion;
    return ({ handoff, suggestedText }) => {
      const changed = suggestion?.origin !== suggestedText?.origin || suggestion?.text !== suggestedText?.text;
      suggestion = suggestedText;
      let input;
      try {
        if (handoff && !consumed.has(handoff.id)) {
          if (!Number.isSafeInteger(handoff.id) || handoff.id < 1) throw error("invalid");
          consumed.add(handoff.id);
          input = fromCard(handoff);
        } else if (changed && suggestion) {
          const { origin, text } = suggestion;
          if (!["passage", "answer"].includes(origin) || typeof text !== "string" ||
              text.length > 24000 || [...text].length > 12000 || !text.trim() ||
              /[\ud800-\udfff]/u.test(text)) throw error("invalid");
          // The editor can select a shorter excerpt. Never truncate the original.
          input = { texts: [text], index: 0, source: origin };
        }
      } catch {
        onError?.(error("invalid"));
        return;
      }
      if (input) onInput?.(input);
    };
  }

  let session;
  let registeredSDK;
  const inlineMethods = new Set(["ui.setInlineHeight", "ui.openPanel", "ui.openPanelWithDraft"]);

  function supports(method) {
    if (!session?.context) return false;
    const { context, sdk } = session;
    if (context.surface === "inline" || context.readOnly) {
      if (!inlineMethods.has(method)) return false;
    } else if (inlineMethods.has(method)) return false;
    if (!sdk) return method === "media.export";
    return sdk.supports?.(method) === true;
  }

  function stop() {
    session?.unsubscribe?.();
    session = undefined;
  }

  async function loadRecords() {
    if (!supports("actions.register")) throw error("unavailable");
    let texts;
    try {
      texts = session.getItems?.();
    } catch {
      throw error("failed");
    }
    return records(texts);
  }

  async function start({ onContext, onInput, onError, getItems } = {}) {
    stop();
    const sdk = globalThis.cove;
    const current = { sdk, getItems, pending: new Set() };
    session = current;
    const dispose = () => { if (session === current) stop(); };
    const receive = panelReceiver(onInput, onError);
    function update(ctx) {
      if (session !== current) return;
      current.context = ctx;
      onContext?.(ctx);
      if (ctx.surface === "panel" && !ctx.readOnly) receive(ctx);
    }
    if (!sdk) {
      update({ surface: "page", readOnly: false, standalone: true });
      return dispose;
    }
    try {
      await sdk.ready;
      if (session !== current) return dispose;
      current.unsubscribe = sdk.ui.onContextChange(update);
      if (!current.context) update(sdk.ui.getContext());
      if (getItems && registeredSDK !== sdk && supports("actions.register")) {
        sdk.actions.register("stamp.review", loadRecords);
        registeredSDK = sdk;
      }
    } catch {
      if (session === current) {
        dispose();
        onError?.(error("startup"));
      }
    }
    return dispose;
  }

  // Invoke immediately, while the host can still verify the user's click.
  async function request(method, run) {
    if (!supports(method)) throw error("unavailable");
    const { sdk, pending } = session;
    if (pending.has(method)) throw error("busy");
    pending.add(method);
    try {
      return await run(sdk);
    } catch (cause) {
      throw fromHost(cause);
    } finally {
      pending.delete(method);
    }
  }

  async function addToDraft(text) {
    if (typeof text !== "string" || !text.trim() || /[\ud800-\udfff]/u.test(text)) throw error("invalid");
    if (byteLength(text) > selectionLimit) throw error("tooLarge");
    return request("chat.addToDraft", sdk => sdk.chat.addToDraft(text));
  }

  function exportPNG(canvas) {
    return request("media.export", sdk => {
      const name = "pass-it-qr.png";
      const dataUrl = canvas.toDataURL("image/png");
      if (!dataUrl.startsWith("data:image/png;base64,")) throw error("failed");
      if (sdk) return sdk.media.export({ name, dataUrl });
      const link = document.createElement("a");
      link.download = name;
      link.href = dataUrl;
      link.click();
      return { downloaded: true };
    });
  }

  async function openPanel(index) {
    if (index === undefined) return request("ui.openPanel", sdk => sdk.ui.openPanel());
    if (!Number.isInteger(index) || index < 0 || index >= snapshot(session?.context?.snapshot).length) {
      throw error("invalid");
    }
    const text = JSON.stringify({ v: 1, index });
    return request("ui.openPanelWithDraft", sdk => sdk.ui.openPanelWithDraft(text));
  }

  async function setHeight(value) {
    if (!Number.isFinite(value)) throw error("invalid");
    if (!supports("ui.setInlineHeight")) throw error("unavailable");
    const current = session;
    const height = Math.max(120, Math.min(600, Math.ceil(value)));
    if (height === current.height) return { ok: true };
    current.height = height;
    try {
      return await current.sdk.ui.setInlineHeight(height);
    } catch (cause) {
      if (height === current.height) current.height = undefined;
      throw fromHost(cause);
    }
  }

  globalThis.PassBridge = Object.freeze({
    start, stop, supports, snapshot, addToDraft, exportPNG, openPanel, setHeight,
    review: () => request("ui.reviewContext", sdk => sdk.ui.reviewContext()),
    expand: () => request("ui.requestExpand", sdk => sdk.ui.requestExpand())
  });
})();
