(() => {
  "use strict";

  const MAX_BYTES = globalThis.PassQR?.byteLimit ?? 2000;
  const encoder = new TextEncoder();
  const invisible = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u;
  const credentialKey = /(?:^|[_-])(?:password|passwd|pwd|secret|auth|token|apikey|api_key|key|otp|signature|sig|session|sessionid|code)(?:$|[_-])/i;
  const privateText = /(?:^|\s)(?:WIFI:|otpauth(?:-migration)?:|bearer\s|-----BEGIN [^\n]*PRIVATE KEY-----|(?:password|passwd|pwd|secret|token|api[_-]?key)\s*[:=])/i;

  // Parsing supplies display metadata only. Never replace the payload with URL.href.
  function webURL(text) {
    if (!/^https?:\/\/[^/?#\\]/i.test(text) || /\s|\\/u.test(text) || invisible.test(text)) return null;
    try {
      const url = new URL(text);
      return /^[\x21-\x7e]+$/.test(url.host) ? url : null;
    } catch {
      return null;
    }
  }

  function privateURL(url) {
    return url.username || url.password ||
      [...url.searchParams.keys()].some(key => credentialKey.test(key)) ||
      /(?:#|[?&])(?:[\w-]*token|password|secret|code|signature|otp|session|api[_-]?key)=/i.test(url.hash);
  }

  function describe(value) {
    const text = typeof value === "string" ? value : "";
    const bytes = encoder.encode(text).length;
    let reason = "";
    if (typeof value !== "string" || /[\ud800-\udfff]/u.test(text)) reason = "invalid";
    else if (!text.trim()) reason = "empty";
    else if (bytes > MAX_BYTES) reason = "tooLong";

    const url = webURL(text);
    const host = url?.host ?? "";
    const credentials = !!(url?.username || url?.password);
    // Inspect every address before previewing the original prose. In
    // particular, a trailing newline must not turn off the privacy gate.
    const sensitive = privateText.test(text) || !!(url && privateURL(url)) ||
      (/https?:\/\//i.test(text) && links(text).some(link => link !== text && privateURL(webURL(link))));
    const authority = url ? text.split(/[/?#]/, 3)[2] : "";
    const suspicious = /(?:^|\.)xn--/i.test(host) || /[^\x21-\x7e]|%/u.test(authority) ||
      (!url && /^\s*https?:/i.test(text)) || invisible.test(text.replace(/[\r\n\t\u200c\u200d]/g, ""));
    const warning = credentials ? "credentials" : sensitive ? "sensitive" : suspicious ? "suspicious" : "";
    return { text, host, bytes, valid: reason === "", reason, sensitive, warning };
  }

  // Prose often wraps a link in parentheses. Keep balanced path punctuation.
  function unwrap(candidate) {
    const spare = { ")": 0, "]": 0, "}": 0 };
    const close = { "(": ")", "[": "]", "{": "}" };
    for (const char of candidate) {
      if (Object.hasOwn(close, char)) spare[close[char]]--;
      else if (Object.hasOwn(spare, char)) spare[char]++;
    }
    let end = candidate.length;
    while (end > 0) {
      const char = candidate[end - 1];
      if (spare[char] > 0) spare[char]--;
      else if (!/[.,;:!?]/.test(char)) break;
      end--;
    }
    return candidate.slice(0, end);
  }

  function links(text) {
    if (typeof text !== "string") return [];
    const passage = text.replace(/[,;](?=https?:\/\/)/gi, " ");
    const matches = passage.match(/\bhttps?:\/\/[^\s<>"'\x60\u2018\u2019\u201c\u201d\u3001\u3002\u3009\u300b\u3011\uff01\uff09\uff0c\uff1b\uff1f]+/giu);
    if (matches?.length === 1 && webURL(text)) return [text];
    const found = new Set();
    for (const match of matches ?? []) {
      const value = unwrap(match);
      if (webURL(value)) found.add(value);
    }
    return [...found];
  }

  // Show enough of the destination to tell apart links to the same site.
  // This is display-only. The code and the attached record retain the input.
  function destination(data, choices) {
    if (!data.host || data.sensitive || !choices.some(text => text !== data.text && webURL(text)?.host === data.host)) {
      return data.host;
    }
    const url = webURL(data.text);
    const parts = url.pathname.split("/").filter(Boolean);
    const path = parts.length ? "/" + parts.at(-1) : "";
    return data.host + path + url.search + url.hash;
  }

  globalThis.PassPayload = Object.freeze({ MAX_BYTES, describe, links, destination });
})();
