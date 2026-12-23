let month, journalVersion = 0, reviewTask, reflectionStop = Promise.resolve();
let journalRows = [], selectedDate;

function renderMoods(container, row, onSaved) {
  const options = row.mood ? [...moods, "clearMood"] : moods;
  container.replaceChildren(...options.map(key => {
    const btn = itemNode("button",copy(key));
    btn.setAttribute("aria-pressed",String(key === row.mood));
    btn.onclick = async () => {
      for (const option of container.children) option.disabled = true;
      const mood = key === "clearMood" ? null : key;
      try {
        await updateMood(row.id,mood);
        row.mood = mood;
        if (container.isConnected) {
          renderMoods(container,row,onSaved);
          onSaved();
        }
      } catch {
        for (const option of container.children) option.disabled = false;
        announce("saveFail");
      }
    };
    return btn;
  }));
}

function closeJournal() {
  journalVersion++;
  cancelReview();
  journalRows = [];
  $("log").replaceChildren();
}

function cancelReview() {
  if (reviewTask?.started && supports("ai.cancel")) {
    reflectionStop = cove.ai.cancel().catch(() => {});
  }
  reviewTask = null;
  $("review").textContent = "";
  $("reflect").textContent = copy("reflect");
}

async function reflect() {
  if (reviewTask) return cancelReview();
  const task = reviewTask = {};
  $("reflect").textContent = copy("cancel");
  $("review").textContent = copy("reflecting");
  const {days,minutes,feelings} = summarize(journalRows);
  const language = {en:"English",zh:"Simplified Chinese",ja:"Japanese"}[prefs.language];
  const prompt = [
    "Write a private two-sentence journal reflection in " + language + ". Use a warm, plain voice.",
    "Describe a single fact from the totals, then ask one gentle optional question. No heading or markdown.",
    "Do not infer health, trends, causes or feelings that were not recorded. Do not recommend a goal.",
    "Monthly totals: " + JSON.stringify({sessions:journalRows.length,minutes,days:days.size,optionalMoodCounts:feelings}),
  ].join("\n");
  try {
    await reflectionStop;
    if (reviewTask !== task) return;
    task.started = true;
    const text = await cove.ai.generateLocal(prompt);
    if (reviewTask !== task) return;
    if (typeof text !== "string" || !text.trim()) throw new Error("No reflection returned.");
    $("review").textContent = clipText(text.trim(),1200);
  } catch {
    if (reviewTask === task) $("review").textContent = copy("reflectError");
  } finally {
    if (reviewTask === task) {
      reviewTask = null;
      $("reflect").textContent = copy("reflect");
    }
  }
}

function drawLog(date) {
  selectedDate = date;
  for (const btn of $("calendar").querySelectorAll("button")) {
    btn.setAttribute("aria-pressed",String(Boolean(date && btn.dataset.date === dayKey(date))));
  }
  $("day").textContent = date ? practiceDate(date) : copy("sessions");
  const rows = date ? journalRows.filter(row => dayKey(new Date(row.finished)) === dayKey(date)) : journalRows;
  const time = new Intl.DateTimeFormat(prefs.language,{hour:"numeric",minute:"2-digit"});
  $("log").replaceChildren(...rows.map(row => {
    const li = itemNode("li");
    const heading = itemNode("div",undefined,"entry-top");
    heading.append(itemNode("strong",copy(row.pattern) + " · " + durationLabel(row.minutes)));
    if (editable()) {
      const picker = itemNode("div",undefined,"choices");
      picker.hidden = true;
      const edit = itemNode("button",copy(row.mood || "chooseMood"));
      edit.setAttribute("aria-expanded","false");
      edit.onclick = () => {
        picker.hidden = !picker.hidden;
        edit.setAttribute("aria-expanded",String(!picker.hidden));
        renderMoods(picker,row,() => {
          cancelReview();
          drawFeelings();
          edit.textContent = copy(row.mood || "chooseMood");
          edit.setAttribute("aria-expanded","false");
          picker.hidden = true;
          edit.focus({preventScroll:true});
          announce(row.mood ? "moodSaved" : "moodRemoved");
        });
      };
      heading.append(edit);
      li.append(heading,picker);
    } else {
      if (row.mood) heading.append(itemNode("span",copy(row.mood)));
      li.append(heading);
    }
    const details = [practiceDate(row.finished),time.format(row.finished),copy(row.scene),copy(row.theme)].filter(Boolean);
    li.append(itemNode("p",details.join(" · "),"hint"));
    if (supports("chat.addToDraft")) {
      li.append(button(copy("attach"),async () => {
        const result = await cove.chat.addToDraft(reference(row));
        if (result.ok) announce("attached");
      },copy("attach") + " · " + details[0] + " · " + details[1]));
    }
    return li;
  }));
  if (!rows.length) $("log").append(itemNode("li",copy("emptyMonth"),"hint"));
}

function drawFeelings() {
  const {feelings} = summarize(journalRows);
  $("mood-summary").replaceChildren(...Object.entries(feelings).map(([mood,count]) =>
    itemNode("span",copy(mood) + " · " + count)));
}

function drawCalendar(weekMinutes) {
  const lang = prefs.language;
  const today = new Date();
  const {days, minutes, favorite} = summarize(journalRows);
  $("stats").replaceChildren(...[["week",weekMinutes],["month",minutes],["days",days.size]].map(([key,value]) => {
    const row = itemNode("div");
    row.append(itemNode("strong",key === "days" ? String(value) : durationLabel(value,"short")),copy(key));
    return row;
  }));
  $("favorite").textContent = favorite ? copy("favorite") + " · " + copy(favorite) : "";
  const weekday = new Intl.DateTimeFormat(lang,{weekday:"short"});
  $("calendar").replaceChildren(...Array.from({length:7},(_,i) => itemNode("span",weekday.format(new Date(2024,0,1 + i)))));
  for (const date of monthGrid(month)) {
    if (!date) { $("calendar").append(itemNode("div")); continue; }
    const key = dayKey(date);
    const records = days.get(key);
    const cell = itemNode(records ? "button" : "div",String(date.getDate()));
    if (records) {
      cell.dataset.date = key;
      label(cell,practiceDate(date) + " · " + durationLabel(summarize(records).minutes));
      cell.onclick = () => drawLog(selectedDate && dayKey(selectedDate) === key ? null : date);
    }
    if (key === dayKey(today)) cell.setAttribute("aria-current","date");
    $("calendar").append(cell);
  }
  drawFeelings();
  $("reflection").hidden = !minutes || !supports("ai.generateLocal");
  drawLog(null);
}

async function loadMonth(value) {
  const version = ++journalVersion;
  cancelReview();
  month = value;
  const year = month.getFullYear(), index = month.getMonth();
  const next = new Date(year,index + 1,1);
  const now = new Date();
  $("next").disabled = next > now;
  $("month").textContent = new Intl.DateTimeFormat(prefs.language,{year:"numeric",month:"long"}).format(value);
  for (const id of ["calendar","stats","favorite","mood-summary","day","log"]) $(id).replaceChildren();
  $("reflection").hidden = true;
  try {
    const rows = await rangeRows(month,next);
    const weekStart = new Date(now.getFullYear(),now.getMonth(),now.getDate() - 6);
    const [week] = await cove.sql.query("SELECT SUM(minutes) AS total FROM practice WHERE finished >= ? AND finished <= ?",[weekStart.getTime(),now.getTime()]);
    if (version !== journalVersion) return;
    journalRows = rows;
    drawCalendar(week.total || 0);
  } catch { if (version === journalVersion) announce("error"); }
}

function openJournal() {
  const now = new Date();
  $("previous").onclick = () => loadMonth(new Date(month.getFullYear(),month.getMonth()-1,1));
  $("next").onclick = () => loadMonth(new Date(month.getFullYear(),month.getMonth()+1,1));
  $("export-area").hidden = !supports("files.save");
  $("reflect").onclick = reflect;
  loadMonth(new Date(now.getFullYear(),now.getMonth(),1));
}

function registerJournal() {
  cove.actions.register("practice.recent",async () => ({items:(await recent()).map(row => ({
    label:copy(row.pattern) + " · " + practiceDate(row.finished),detail:durationLabel(row.minutes),content:reference(row),
  }))}));
  $("export").onclick = async () => {
    try {
      const records = await recent();
      if (!records.length) return announce("empty");
      const {downloaded} = await cove.files.save({name:"tide-practice.csv",text:exportRows(records)});
      announce(downloaded ? "download" : "exportCancelled");
    } catch { announce("error"); }
  };
}
