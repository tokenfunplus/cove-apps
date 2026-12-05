let language = "en";
export const locale = () => language;
export function useLanguage(value) {
  language = value === "zh" ? "zh" : "en";
  if (typeof document !== "undefined")
    document.documentElement.lang = language === "en" ? "en" : "zh-CN";
}
export const tr = (en, zh) => (language === "en" ? en : zh);
const copy = {
  折页漫游: "Foldwalk",
  我的手册: "My walks",
  新建手册: "New walk",
  手册: "Walks",
  关闭: "Close",
  城市步行折页: "City walking folio",
  沿途站点: "Stops along the way",
  沿途停靠: "Along the walk",
  行程速览: "Field notes",
  出发: "Departure",
  预计结束: "Finish",
  步行合计: "On foot",
  "＋ 添加一站": "+ Add stop",
  识别预约: "Scan a booking",
  编辑手册: "Edit walk",
  新建步行手册: "New walking folio",
  手册名称: "Walk title",
  城市或街区: "City or neighborhood",
  出发时间: "Departure time",
  创建手册: "Create walk",
  保存更改: "Save changes",
  编辑站点: "Edit stop",
  添加一站: "Add a stop",
  查看识别原文: "Review recognized text",
  站点名称: "Stop name",
  "停留（分钟）": "Time here (min)",
  "从上一站步行（分钟）": "Walk from previous stop (min)",
  "固定预约（选填）": "Booked time (optional)",
  "沿途笔记（选填）": "Field note (optional)",
  "雨天改去哪里（选填）": "Rain alternative (optional)",
  保存站点: "Save stop",
  上移: "Move up",
  下移: "Move down",
  移除: "Remove",
  "移除这一站？": "Remove this stop?",
  保留站点: "Keep stop",
  确认移除: "Remove stop",
  换用雨天备选: "Use rain alternative",
  固定预约: "Reservation",
  用这条路线改一版: "Make this walk mine",
  "用这条路线改一版 ↗": "Make this walk mine ↗",
  "编辑手册 ↗": "Edit this walk ↗",
  "正在翻找手册…": "Opening your walks…",
  "还没有手册。新建一本，或从上海示例开始。":
    "No walks saved yet. Start with Shanghai or create your own.",
  上一页: "Previous",
  下一页: "Next",
  "未能打开手册，请重试。": "Could not open this walk. Try again.",
  "未能读取手册，请重新打开。":
    "Could not read your walks. Reopen the library.",
  已保存到这本手册: "Walk saved",
  "无法打开手册。请关闭并重新打开应用。":
    "Could not open your walks. Close and reopen Foldwalk.",
  "另一视图已更新此手册。请保留要复制的编辑，关闭后从「我的手册」重新打开。":
    "This walk changed in another view. Copy any edits you want to keep, then reopen it from My walks.",
  "保存失败。请保留编辑并检查应用设置。":
    "Save failed. Keep your edits and check App settings.",
  "备选名称超过 36 字，请缩短后切换。":
    "Shorten the alternative to 36 characters before switching.",
  "正在等候预约识别…": "Waiting for the booking scan…",
  "没有读到文字。可以改用清晰截图，或点「添加一站」手动填写。":
    "No text found. Try a clearer image or use Add stop.",
  "预约识别未完成。请检查应用权限和本机 OCR 模型，或点「添加一站」手动填写。":
    "Scan did not finish. Check the app’s permission and local OCR model, or use Add stop.",
  "尚未安排站点。添加想去的第一站，或从预约开始。":
    "Add your first stop or scan a booking to start the walk.",
  "在站点中填写预约时间，即可查看抵达余量。":
    "Add a booked time to a stop to see how much time you have to spare.",
  "请填写有效的时间。": "Enter a valid time.",
  "请填写城市和手册名称。": "Enter a city and a walk title.",
  "每本半日手册最多安排十站。": "A half-day walk can include up to ten stops.",
  "请补全站名并检查文字长度。": "Enter a stop name and check the text lengths.",
  "停留可设为 1–240 分钟，步行可设为 0–180 分钟。":
    "Allow 1–240 minutes at a stop and 0–180 minutes for walking.",
  "半日折页最多可安排 12 小时，请调整停留或预约时间。":
    "A half-day folio spans up to 12 hours. Adjust the stops or bookings.",
  行程: "Itinerary",
  雨天备选: "Rain plan",
  已存折页: "Saved folio",
  折页内容: "Folio contents",
  "打开侧栏 ↗": "Open live walk ↗",
  口袋路线: "Pocket itinerary",
  "这版折页没有雨天备选。": "No rain alternative in this selection.",
  "这次没有保存路线。": "No route was saved in this selection.",
  "请重新打开这张折页。": "Reopen this saved folio.",
  请从聊天工具打开侧栏: "Open Foldwalk from Chat tools",
  尚未安排站点: "No stops yet",
  图上的站点: "Stops on the illustrated route",
  折页漫游语言: "Foldwalk language",
};
export const t = (key) => (language === "en" ? (copy[key] ?? key) : key);
export function localize(root = document) {
  for (const el of root.querySelectorAll("[data-copy]"))
    el.textContent = t(el.dataset.copy);
  for (const el of root.querySelectorAll("[data-label]"))
    el.setAttribute("aria-label", t(el.dataset.label));
}
export function languageLabel(button) {
  button.textContent = tr("中文", "EN");
  button.setAttribute("aria-label", tr("Switch to Chinese", "切换到英文"));
  button.lang = tr("zh-CN", "en");
}
