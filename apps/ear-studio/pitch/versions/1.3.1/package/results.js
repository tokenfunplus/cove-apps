"use strict";
const roundSize = 10;
const correctCount = answers => answers.filter(item=>item.choice===item.target).length;

function validResult(record) {
  const {answers,originalHits} = record ?? {};
  if (!Array.isArray(answers) || !answers.length || answers.length>roundSize) return false;
  if (originalHits===null) {
    if (answers.length!==roundSize) return false;
  } else if (!Number.isInteger(originalHits) || originalHits<0 || originalHits+answers.length>roundSize) return false;
  return answers.every(a=>a && Number.isInteger(a.number) && a.number>=1 && a.number<=roundSize &&
    white.includes(a.choice) && white.includes(a.target)) &&
    new Set(answers.map(a=>a.number)).size===answers.length;
}

function resultItem(record,lang) {
  const {answers,originalHits,completed}=record;
  const zh = lang==="zh", review = originalHits!==null;
  const kind = review ? (zh ? "错题复习":"Review") : (zh ? "听音练习":"Ear training");
  const score = correctCount(answers)+"/"+answers.length;
  const original = review ? " · "+(zh ? "原成绩 ":"Original ")+originalHits+"/10" : "";
  const when = new Date(completed).toLocaleString(zh ? "zh-CN":"en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit"});
  const header = "Pitch · "+kind+" · "+score+original;
  const labels = zh ? "题号 · 你的选择 → 正确答案" : "Question · Your choice → Correct note";
  const lines = answers.map(a=>a.number+" · "+nameOf(a.choice)+" → "+nameOf(a.target));
  return {
    label:kind+" · "+when,
    detail:(zh ? "答对 "+score:score+" correct")+original+"\nC4–C5 · A4 = 440 Hz",
    content:[header,"C4–C5 · A4 = 440 Hz",labels,...lines].join("\n")
  };
}

// Parse the human-readable review text, never a live record or a trusted object.
function parseResult(text) {
  if (typeof text!=="string" || text.length>800) return null;
  const [header,range,labels,...lines] = text.trim().split(/\r?\n/);
  const match = /^Pitch · (Ear training|Review|听音练习|错题复习) · (\d{1,2})\/(\d{1,2})(?: · (?:Original|原成绩) (\d)\/10)?$/.exec(header);
  if (!match || range!=="C4–C5 · A4 = 440 Hz" || !labels || lines.length!==Number(match[3])) return null;
  const lang = /[\u4e00-\u9fff]/.test(match[1]) ? "zh":"en";
  const originalHits = match[4]===undefined ? null : Number(match[4]);
  if ((originalHits!==null)!==["Review","错题复习"].includes(match[1])) return null;
  const answers = [];
  for (const line of lines) {
    const row = /^(\d{1,2}) · ([A-G][45]) → ([A-G][45])$/.exec(line);
    if (!row) return null;
    answers.push({number:Number(row[1]),choice:60+notes.indexOf(row[2]),target:60+notes.indexOf(row[3])});
  }
  const record = {lang,answers,originalHits};
  return validResult(record) && correctCount(answers)===Number(match[2]) ? record : null;
}

function fillPairs(container,answers,zh,onPlay) {
  container.replaceChildren();
  for (const item of answers.filter(a=>a.choice!==a.target).sort((a,b)=>a.number-b.number)) {
    const pair = document.createElement("div");
    pair.dataset.question = item.number;
    const number = document.createElement("span");
    number.textContent = String(item.number).padStart(2,"0");
    pair.append(number);
    for (const part of ["choice","target"]) {
      const midi = item[part], button = document.createElement("button");
      button.type = "button";
      button.dataset.part = part;
      button.textContent = nameOf(midi);
      const label = part==="choice" ? (zh ? "你的选择":"your choice") : (zh ? "正确答案":"the correct note");
      button.setAttribute("aria-label",(zh ? "第 "+item.number+" 题，重听" : "Question "+item.number+", play ")+label+" "+nameOf(midi));
      button.onclick = () => onPlay(midi,button);
      pair.append(button);
    }
    container.append(pair);
  }
}
