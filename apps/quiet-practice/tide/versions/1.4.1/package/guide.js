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
  "under until up us warm warmth was way weight well when where while wide will wind with without would you your"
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

function tideGuidePrompt(language) {
  const rule = tideGuideRules[language];
  return `Write eight short, gentle lines of on-screen guidance for a quiet adult breathing session. Write entirely in ${rule.language}. ${rule.instruction()} Put one sentence on each line, 4 to 14 words or 8 to 28 characters per line. Invite the reader to soften the shoulders or notice a quiet sensation. Leave breathing phases and timing to the visual. Never instruct the reader to inhale, exhale, or hold a breath. Return only the lines, with no numbering, heading, translation, quotation marks or Markdown.`;
}

function tideGuideLines(output, language) {
  if (typeof output !== "string") return [];
  const rule = tideGuideRules[language];
  return output.split(/\r?\n/u).slice(0, 16).map(line => line.trim())
    .filter(line => line.length >= 8 && line.length <= 100 && rule.accepts(line)).slice(0, 8);
}
