function analyze(text, seconds) {
  const words =
    text.match(
      /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\p{N}]+(?:['’-][\p{Script=Latin}]+)*/gu,
    ) || [];
  const fillers =
    text.match(
      /\b(?:um+|uh+|erm+|you know|basically)\b|\u90a3\u4e2a|\u55ef+|\u3048\u30fc\u3068/giu,
    ) || [];
  return {
    count: words.length,
    pace:
      seconds && words.length
        ? Math.round((60 * words.length) / seconds)
        : null,
    fillers: fillers.length,
  };
}
function gaps(segments) {
  let end = 0,
    pauses = [];
  for (const s of segments) {
    if (end && s.start - end >= 1.2)
      pauses.push({ at: end, length: s.start - end });
    end = Math.max(end, s.end);
  }
  return pauses;
}
function clock(n) {
  return (
    Math.floor(n / 60)
      .toString()
      .padStart(2, "0") +
    ":" +
    Math.floor(n % 60)
      .toString()
      .padStart(2, "0")
  );
}
if (typeof module !== "undefined") module.exports = { analyze, gaps, clock };
