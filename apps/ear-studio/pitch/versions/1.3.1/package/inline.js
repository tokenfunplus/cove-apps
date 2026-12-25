"use strict";
const $ = id=>document.getElementById(id);
const synth = createSynth();
let records = [], index = 0, zh = false, previousHeight = 0;
const t = (en,cn)=>zh ? cn:en;

function message(text) {
  $("error").textContent=text;
  $("error").hidden=!text;
}
async function play(midi,button) {
  try {
    await synth.play(midi);
    message("");
    document.querySelectorAll(".playing").forEach(node=>node.classList.remove("playing"));
    button.classList.add("playing");
    clearTimeout(button.timer);
    button.timer=setTimeout(()=>button.classList.remove("playing"),350);
  } catch {
    message(t("Check your audio output and try again.","请检查音频输出后重试。"));
  }
}
function draw() {
  const record = records[index];
  document.querySelector("article").hidden=!record;
  if (!record) {
    message(t("No playable Pitch result in this selection. Check the saved text.","此选择中没有可回放的成绩，请查看已保存的文字。"));
    return;
  }
  message("");
  const {answers,originalHits,lang} = record;
  zh = lang==="zh";
  document.documentElement.lang = t("en","zh-CN");
  document.querySelector("nav").hidden = records.length<2;
  $("position").textContent=(index+1)+" / "+records.length;
  $("previous").disabled=index===0;
  $("previous").setAttribute("aria-label",t("Previous result","上一份成绩"));
  $("next").disabled=index===records.length-1;
  $("next").setAttribute("aria-label",t("Next result","下一份成绩"));
  const hits=correctCount(answers), misses=answers.length-hits;
  $("kind").textContent = originalHits===null ? t("Ear training","听音练习"):t("Review","错题复习");
  $("card-score").textContent = hits+" / "+answers.length;
  $("qualifier").textContent = originalHits!==null ? t("Original ","原成绩 ")+originalHits+"/10" :
    misses ? t(misses+" missed","答错 "+misses+" 题") : t("Perfect!","满分！");
  $("sequence").replaceChildren();
  for (const {target,choice,number} of answers) {
    const key = document.createElement("button");
    key.type="button";
    const label = document.createElement("small");
    label.textContent = String(number).padStart(2,"0");
    key.append(label,nameOf(target));
    key.classList.toggle("miss",choice!==target);
    key.setAttribute("aria-label",t("Question "+number+", play "+nameOf(target),"第 "+number+" 题，试听 "+nameOf(target)));
    key.onclick=()=>play(target,key);
    $("sequence").append(key);
  }
  $("hint").textContent=t("Tap a note to hear the target.","点击音名重听正确音。");
  $("mistakes").hidden=!misses;
  $("mistakes-title").textContent=t("Compare","对比回听");
  $("pair-label").innerHTML=t('Yours <b>→</b> Target','你的选择 <b>→</b> 正确答案');
  fillPairs($("pairs"),answers,zh,play);
}
$("previous").onclick=()=>{ if (index>0) { index--;draw(); } };
$("next").onclick=()=>{ if (index<records.length-1) { index++;draw(); } };

function update({snapshot}) {
  const contents = Array.isArray(snapshot?.items) ? snapshot.items.map(item=>item?.content) : [snapshot?.text];
  records=contents.map(parseResult).filter(Boolean);
  index=Math.min(index,Math.max(0,records.length-1));
  draw();
}
async function start() {
  try {
    await cove.ready;
    update(cove.ui.getContext());
    cove.ui.onContextChange(update);
    if (cove.supports?.("ui.setInlineHeight")) {
      new ResizeObserver(()=>{
        const height=Math.max(120,Math.min(600,Math.ceil(document.body.getBoundingClientRect().height)));
        if (height!==previousHeight) {
          previousHeight=height;
          cove.ui.setInlineHeight(height).catch(()=>{});
        }
      }).observe(document.body);
    }
  } catch {
    message("Could not open the saved result. Reopen the card to try again.");
  }
}
start();
