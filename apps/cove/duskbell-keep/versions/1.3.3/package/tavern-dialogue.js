export const SPEAKERS = ["archer","infantry","cavalry","priest","mage"];
export const TOPICS = [
  ["royalCourt", "the king's latest decree and how the town takes it", "国王的新政令和百姓的反应"],
  ["princess", "the princess and a small rumor from the royal court", "公主和王宫里最近的传闻"],
  ["town", "the city's lively streets, alleys, markets and inns", "城市里热闹的街巷、集市和旅店"],
  ["monsters", "the monsters that live near the western crossing", "西边渡口附近出没的怪物"],
  ["darkLord", "a rumor of a distant demon lord", "一个远方魔王的传闻"],
  ["weapons", "the price of enchanted arrows or a piece of equipment", "附魔箭或一件装备的趣闻和价格"],
  ["spellcraft", "an everyday use of spells or healing", "法术或治疗在生活里的小用处"],
  ["road", "an odd incident on a road or outside the gates", "路上或城门外的一桩怪事"],
];

const codes = ["A","B","C","D","E"];
const aliases = [
  ["archer","弓箭手","弓兵","arquero","궁수","лучник"],
  ["infantry","步兵","infantería","보병","пехотинец"],
  ["cavalry","骑兵","騎兵","caballería","기병","всадник"],
  ["priest","牧师","司祭","sacerdote","사제","жрец"],
  ["mage","魔法师","法师","魔法使い","mago","마법사","маг"],
];
const speakers = Object.fromEntries(SPEAKERS.flatMap((speaker,index)=>[
  [codes[index].toLowerCase(),speaker], [String(index+1),speaker], ...aliases[index].map(name=>[name,speaker]),
]));

export function tavernPrompt({ topic, language, locale, wave, previous }) {
  const conversation = previous.slice(-5).map(({speaker,line})=>codes[SPEAKERS.indexOf(speaker)] + "|" + line).join("\n");
  if (locale === "zh-CN") return [
    "续写一段《暮钟堡》的中文酒馆对话。西桥守军刚打完第 "+wave+" 波，边喝酒边闲聊。",
    "话题："+topic+"。围绕话题闲聊，不写旁白，不照抄格式说明。",
    "A弓箭手，B步兵，C骑兵，D牧师，E法师。挑三四个人轮流说。每人两三句完整的话，四十到八十个汉字，有见闻、细节或观点。",
    "输出三到四行，每行格式是 角色字母|整段对白。让各人回应前一个人的话，并补充新细节。不要加开场白或总结。",
    conversation ? "前文：\n"+conversation+"\n接着聊：" : "对话：",
  ].join("\n");
  return [
    "Short medieval tavern banter after wave "+wave+" at Duskbell Keep, which guards a western crossing.",
    "Topic: "+topic+". Write in "+language+" only. The speakers are relaxing over drinks.",
    "A archer, B infantry, C cavalry, D priest, E mage. Pick three or four speakers. Give each turn two or three complete sentences, with a concrete detail or a reaction to the previous person.",
    "Output three or four lines in letter|dialogue format. Keep each speaker's full turn on one line. Continue the conversation instead of repeating earlier lines.",
    conversation ? "Earlier dialogue:\n"+conversation+"\nContinue the same topic:" : "Dialogue:",
  ].join("\n");
}

function dialogueLine(value) {
  const line = value.replace(/\s+/gu," ").trim().replace(/^["“]+|["”]+$/gu,"");
  const chars = Array.from(line);
  return chars.length > 230 ? chars.slice(0,229).join("")+"…" : line;
}

export function readTavernDialogue(value) {
  const raw = String(value ?? "").trim().slice(0,6000)
    .replace(/([。！？.!?])\s*(?=[A-E1-5][^\p{Script=Latin}\p{N}\s|｜:：]{0,10}\s*[|｜])/gu,"$1\n");
  const start = raw.indexOf("["), end = raw.lastIndexOf("]");
  let turns = [];
  if (start >= 0 && end > start) {
    try {
      const parsed = JSON.parse(raw.slice(start,end+1));
      if (Array.isArray(parsed)) turns = parsed;
    } catch { /* A model can use speaker labels instead of JSON. */ }
  }
  if (turns.length === 0) {
    for (const text of raw.split("\n")) {
      const match = text.match(/^\s*(?:[-*]|\d+[.)])?\s*[|｜]?\s*([^:|：｜]{1,16})\s*[:|：｜]\s*(.+?)\s*$/u);
      if (!match) {
        const continuation = text.trim();
        if (continuation && turns.length && !/^(```|(?:dialogue|对话|前文)[:：]?\s*$)/iu.test(continuation)) {
          turns.at(-1).line += " " + continuation;
        }
        continue;
      }
      const alias = match[1].replace(/[(（].*?[)）]|[*]/gu,"").trim().toLowerCase();
      const prefix = alias.match(/^([a-e1-5])(?=[^\p{Script=Latin}])/u)?.[1];
      turns.push({speaker:speakers[alias] ?? speakers[prefix],line:match[2]});
    }
  }
  const seen = new Set();
  return turns.flatMap(turn => {
    if (!turn || !SPEAKERS.includes(turn.speaker) || typeof turn.line !== "string") return [];
    const line = dialogueLine(turn.line);
    if (!line || seen.has(line)) return [];
    seen.add(line);
    return [{speaker:turn.speaker,line}];
  }).slice(0,5);
}

export function anotherTopic(previous, random = Math.random) {
  const available = TOPICS.filter(([id])=>id!==previous);
  return available[Math.floor(random()*available.length)];
}
