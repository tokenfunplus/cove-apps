const tideGuideEnglish = new Set((
  "a about air allow along an and any arrive arrives around as at away back balance be bed before beneath " +
  "body both breath breathe breathing breaths bring by calm can carry center chair chest close come comes " +
  "comfortable contact could deep down drift drop each ease earth easier easy edge empty enough even every " +
  "feel feeling feels find fingers first floor flow follow foot gently give go ground hand hands hear " +
  "heavy here in inside is it its jaw just keep kind knees leave leaves length less let life lift " +
  "light lightly like listen little look loose lower make may meet mind moment more movement natural naturally " +
  "near next no not notice now of off on once one open or out own pace pass patience pause place point put quiet " +
  "relax remain rest return rhythm rise room same seat sense settle settling shoulder shoulders side sit slower " +
  "slow slowly small smooth so soft soften softly space still stillness stop stay support surface take takes " +
  "tender than that the their them then there these this those through time to toes together touch towards " +
  "under until up us warm warmth was way weight well when where while wide will wind with without would you your " +
  "ankles attention aware awareness belly blanket blink calmness cheeks clothing comfort coolness edges eyes eyelids " +
  "face familiar feet fingertips forehead forgotten happens hips kindness lap linger loosen meets move muscles nearby " +
  "need neck noise nothing noticing palms patient placing present quietness releasing relieved returning rests rises " +
  "rocking sensations senses sink someplace sounds steady supported surroundings tension think thinking thought thoughts " +
  "tongue toward uncurl unhurried visit wander wandering waves whatever elsewhere"
).split(" "));

const tideGuideRules = {
  en: {
    language: "English",
    instruction: () => `Use only these English words, with normal capitalization and punctuation: ${[...tideGuideEnglish].join(", ")}. Each line must use at least one of breathe, breath, breathing, your, or you.`,
    accepts: line => /^[A-Za-z ,.!?]+$/.test(line) &&
      /\b(?:breathe|breath|breathing|your|you)\b/i.test(line) &&
      !/\b(?:breathe (?:in|out)|breath leave)\b/i.test(line) &&
      line.toLowerCase().match(/[a-z]+/g).every(word => tideGuideEnglish.has(word)),
  },
  zh: {
    language: "Simplified Mandarin Chinese",
    instruction: () => "Use only simplified Chinese characters and Chinese punctuation. Include at least one of 轻、让、这、缓、觉、气、时、稳 in every line.",
    accepts: line => /^[\p{Script=Han}，。！？、；：… ]+$/u.test(line) && /[轻让这缓觉气时稳]/u.test(line) &&
      !/(?:吸气|呼气|吸入|呼出|吐气|屏息|憋气)/u.test(line),
  },
  ja: {
    language: "Japanese",
    instruction: () => "Use only Japanese characters and Japanese punctuation, with hiragana in every line.",
    accepts: line => /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々、。！？・… ]+$/u.test(line) &&
      /\p{Script=Hiragana}/u.test(line) && !/(?:息を(?:吸|吐|止)|吸い込|吐き出)/u.test(line),
  },
};

function tideGuidePrompt(language, count, previous = [], continuing = false) {
  const rule = tideGuideRules[language];
  const exclusion = previous.length ? ` Do not repeat or rephrase any of these earlier sentences: ${previous.join(" / ")}` : "";
  const progression = continuing
    ? "Continue the practice from where it is. Alternate between noticing the body, the natural breath, and sounds nearby. As the session closes, gently bring attention back to the room."
    : "Start by settling into a comfortable position and noticing where the body meets its support. Move slowly through the hands, jaw, shoulders, and other areas of tension. Then invite attention to the natural breath, and guide it back kindly whenever thoughts wander. Near the end, notice the room again and close gently.";
  return `Write ${count} distinct, gentle sentences to read aloud in a quiet adult meditation. Write entirely in ${rule.language}. ${rule.instruction()} ${progression} Use a warm, unhurried voice. Give one concrete invitation per sentence, followed by room for the listener to notice it. Vary the sentence openings and sensory details. Leave breathing phases and timing to the visual. Never instruct the listener to inhale, exhale, or hold a breath. Avoid medical claims and spiritual promises. Put one sentence on each line, 5 to 18 words or 10 to 36 characters per line. Return only the new sentences, with no numbering, heading, translation, quotation marks or Markdown.${exclusion}`;
}

function tideGuideKey(line) {
  return line.normalize("NFKC").toLowerCase().replace(/[^\p{L}]/gu, "");
}

function tideGuideLines(output, language, count, seen) {
  if (typeof output !== "string") return [];
  const rule = tideGuideRules[language];
  const segmenter = new Intl.Segmenter(language, {granularity:"sentence"});
  const lines = [];
  for (const paragraph of output.slice(0, 22000).split(/\r?\n/u)) {
    for (const {segment} of segmenter.segment(paragraph)) {
      const line = segment.trim();
      const key = tideGuideKey(line);
      if (line.length < 8 || line.length > 140 || seen.has(key) || !rule.accepts(line)) continue;
      seen.add(key);
      lines.push(line);
      if (lines.length >= count) return lines;
    }
  }
  return lines;
}
