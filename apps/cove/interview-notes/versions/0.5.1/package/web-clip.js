// Ask Cove supplies an address only when the reader includes the link.
// Never recover omitted URLs from the selected text or query a remote site.
export function attribution({ domain, url }) {
  const site = typeof domain === "string" && /^[\w.-]{1,253}$/.test(domain) ? domain : "Web selection";
  if (typeof url === "string" && url.length <= 2048) {
    try {
      const address = new URL(url);
      if (["http:", "https:"].includes(address.protocol) && address.hostname === site &&
          !address.username && !address.password) {
        return { domain: site, url: address.origin + address.pathname };
      }
    } catch { /* Keep the domain when no public link can be displayed. */ }
  }
  return { domain: site };
}

export function webClip(input) {
  const text = input.text.replace(/^\uFEFF/, "").replace(/\r\n?/g,"\n").trim();
  if (!text || text.length > 12000) throw new Error("Choose a passage of up to 12,000 characters.");
  return { text, source: attribution(input) };
}

export function addPassage(transcript, sources, clip) {
  const prefix = transcript ? transcript + "\n\n" : "";
  const combined = prefix + clip.text;
  if (combined.length > 24000) {
    throw new Error("This interview would exceed 24,000 characters. Start a new interview or select a shorter passage.");
  }
  const next = [...sources];
  const { domain, url } = clip.source;
  if (!next.some(item => item.domain === domain && item.url === url)) {
    if (next.length >= 24) throw new Error("Remove a source or start a new interview before adding another source.");
    next.push(clip.source);
  }
  return { transcript: combined, sources: next, start: prefix.length };
}

export const exampleClip = {
  title: "First light at Juniper",
  domain: "studio.example",
  url: "https://studio.example/podcasts/first-light",
  text: [
    "[00:14] Alex: What changed on the morning shift?",
    "[00:19] Mira: We moved the order board beside the ovens.",
    "[00:27] Mira: I will test the new layout on Friday.",
    "[00:33] Alex: Who will cover the weekend?",
  ].join("\n"),
};
