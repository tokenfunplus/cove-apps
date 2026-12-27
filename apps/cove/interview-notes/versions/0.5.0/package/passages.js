import { actionText } from "./references.js";

function timecode(seconds) {
  const ms = Math.round(seconds * 1000);
  const whole = Math.floor(ms / 1000);
  return [Math.floor(whole / 60), whole % 60].map(n => String(n).padStart(2, "0")).join(":")
    + "." + String(ms % 1000).padStart(3, "0");
}

export function timedText(segments) {
  if (!Array.isArray(segments) || !segments.length) {
    throw new Error("No speech intervals were shared. Try Transcribe audio instead.");
  }
  return segments.map(({ start, end, text }) => {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start) {
      throw new Error("Invalid speech interval. Try Transcribe audio instead.");
    }
    if (typeof text !== "string" || !text.trim()) {
      throw new Error("Some intervals have no words. Enable transcription in Cove or try Transcribe audio.");
    }
    return "[" + timecode(start) + "–" + timecode(end) + "] " + text.trim();
  }).join("\n\n");
}

// Use original offsets even when case folding changes the string length.
export function findMatches(text, query) {
  if (!query) return [];
  const pattern = new RegExp(query.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&"), "giu");
  return Array.from(text.matchAll(pattern), match => ({
    start: match.index,
    end: match.index + match[0].length,
  }));
}

export function selection(text, start, end) {
  const passage = text.slice(start, end);
  if (!passage.trim()) throw new Error("Select a passage in the transcript first.");
  if (passage.length > 1400) throw new Error("Select up to 1,400 characters at a time.");
  return { start, text: passage };
}

// Keep duplicates tied to their own occurrence. Never search for a different
// occurrence to replace a passage edited in place.
export function moveClips(before, after, clips) {
  if (before === after || !clips.length) return clips;
  let left = 0;
  const common = Math.min(before.length, after.length);
  while (left < common && before[left] === after[left]) left++;
  let suffix = 0;
  while (suffix < common - left && before.at(-suffix - 1) === after.at(-suffix - 1)) suffix++;
  return clips.map(clip => {
    if (clip.start + clip.text.length <= left || clip.start < before.length - suffix) return clip;
    return { ...clip, start: clip.start + after.length - before.length };
  });
}

export function inTranscript(text, clip) {
  return Number.isInteger(clip.start) && clip.start >= 0 && text.startsWith(clip.text, clip.start);
}

export function encodeClips(text, clips) {
  if (!clips.every(clip => inTranscript(text, clip))) {
    throw new Error("A clipped quote changed. Restore the original text or remove the marked quote before continuing.");
  }
  return clips.map(({ start, text }) => ({ start, end: start + text.length }));
}

export function decodeClips(text, ranges = []) {
  return ranges.map(({ start, end }) => {
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > text.length || start >= end) {
      throw new Error("This interview has an invalid quote range.");
    }
    return selection(text, start, end);
  });
}

export function markdown({ title, notes, transcript, quotes, actions, sources = [] }) {
  const excerpts = decodeClips(transcript, quotes).map(clip => clip.text.replace(/^/gm, "> "));
  return ["# " + title, notes, actionText(actions), excerpts.length && "## Quotes", ...excerpts, "## Transcript", transcript,
    sources.length && "## Web sources", ...sources.map(item => item.url || item.domain)]
    .filter(Boolean).join("\n\n");
}
