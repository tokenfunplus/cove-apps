const CueRoom = (() => {
  const maxTime = 300000;
  const maxCues = 300;
  const cue = (start, end, text = "") => ({ start, end, original: text, text, reviewed: false });
  const example = () => ({
    title: "First ferry", speed: 20, cues: [
      cue(0, 1600, "The first ferry leaves just before dawn."),
      cue(2400, 4800, "The crossing takes twelve minutes."),
      cue(5100, 6900, "[Distant bell]"),
      cue(7000, 9800, "Look for the blue light above the pier.")
    ]
  });
  const characters = text => Array.from(text.replace(/[\r\n]/g, "")).length;
  const speed = line => line.end > line.start ? characters(line.text) * 1000 / (line.end - line.start) : null;
  const format = ms => {
    const pad = x => String(x).padStart(2, "0");
    return "00:" + pad(Math.floor(ms / 60000)) + ":" + pad(Math.floor(ms / 1000) % 60)
      + "." + String(ms % 1000).padStart(3, "0");
  };
  function check(cues, i) {
    const { start, end, text } = cues[i];
    if (![start, end].every(Number.isSafeInteger) || start < 0 || end > maxTime || end <= start)
      return "Keep the start before the end within five minutes.";
    if (cues[i - 1]?.end > start || cues[i + 1]?.start < end) return "Timing overlaps or runs out of order.";
    if (!text.trim()) return "Enter a caption.";
    if (/[\r\n][ \t]*[\r\n]/.test(text.trim().replace(/\r\n/g, "\n"))) return "Remove blank lines inside this caption.";
    if (text.length > 4096 || text.includes("\0")) return "Shorten the caption or remove unsupported characters.";
    return "";
  }
  function verify(sheet) {
    if (!sheet.title.trim() || sheet.title.length > 80) return "Give this clip a short name.";
    if (!Number.isFinite(sheet.speed) || sheet.speed < 1 || sheet.speed > 100) return "Set the speed warning between 1 and 100.";
    if (!sheet.cues.length || sheet.cues.length > maxCues) return "Use 1–300 cues.";
    for (let i = 0; i < sheet.cues.length; i++) {
      const problem = check(sheet.cues, i);
      if (problem) return "Cue " + (i + 1) + " · " + problem;
    }
    return "";
  }
  function fit(sheet, i) {
    const line = sheet.cues[i];
    return Math.min(sheet.cues[i+1]?.start ?? maxTime,
      Math.max(line.end, line.start + Math.ceil(characters(line.text) * 10 / sheet.speed) * 100));
  }
  function split(sheet, i, caret) {
    const line = sheet.cues[i];
    const a = line.text.slice(0, caret).trim();
    const b = line.text.slice(caret).trim();
    if (!a || !b || /[\uD800-\uDBFF]$/.test(a) || line.end - line.start < 200 || sheet.cues.length === maxCues) return false;
    const fraction = characters(a) / (characters(a) + characters(b));
    const middle = Math.max(line.start + 100, Math.min(line.end - 100, line.start +
      Math.round((line.end - line.start) * fraction / 100) * 100));
    const part = (start, end, text) => ({ ...line, start, end, text, reviewed: false });
    sheet.cues.splice(i, 1, part(line.start, middle, a), part(middle, line.end, b));
    return true;
  }
  function fromSegments(segments) {
    if (!Array.isArray(segments) || !segments.length || segments.length > maxCues) return;
    if (segments.some(s => !Number.isFinite(s.start) || !Number.isFinite(s.end) ||
      s.start < 0 || s.end > 300 || s.end <= s.start || (s.text?.length ?? 0) > 4096)) return;
    return segments.map(s => cue(Math.round(s.start * 1000), Math.round(s.end * 1000), s.text ?? ""));
  }
  function excerpt(line) {
    const cps = speed(line);
    return format(line.start) + " → " + format(line.end) + " · " + cps.toFixed(1) + " characters/s\n" + line.text;
  }
  function csvField(value) {
    const plain = String(value);
    const safe = /^[\s]*[=+\-@\t\r]/.test(plain) ? "'" + plain : plain;
    return '"' + safe.replaceAll('"', '""') + '"';
  }
  function exportText(sheet, csv = false) {
    if (verify(sheet)) throw new Error("Resolve timing and text errors first.");
    if (csv) return "cue,start_ms,end_ms,characters,characters_per_second,reviewed,text\r\n" +
      sheet.cues.map((line, i) => [i+1, line.start, line.end, characters(line.text),
        speed(line).toFixed(2), line.reviewed, csvField(line.text)].join(",")).join("\r\n") + "\r\n";
    return "WEBVTT\n\n" + sheet.cues.map(line =>
      format(line.start) + " --> " + format(line.end) + "\n" +
      line.text.trim().replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    ).join("\n\n") + "\n";
  }
  const migration = [[{sql:"CREATE TABLE clips (id TEXT PRIMARY KEY, title TEXT NOT NULL, sheet TEXT NOT NULL, revision INTEGER NOT NULL, changed INTEGER NOT NULL)"}]];
  return { maxTime, maxCues, cue, example, characters, speed, format, check, verify, fit, split, fromSegments, excerpt, exportText, migration };
})();
if (typeof module !== "undefined") module.exports = CueRoom;
