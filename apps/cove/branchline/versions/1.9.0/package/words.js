const dictionary = {
  chatSelection: ["Selected in Chat", "聊天选段"],
  chatAnswer: ["Answer from Chat", "聊天回答"],
  chatHelp: ["Edit before mapping. Cancel to discard this text.", "建图前可编辑原文。取消后不会保存草稿。"],
  keepDraft: ["Save draft", "存草稿"],
  draftKept: ["Draft saved. Open it from your library.", "草稿已保存，可在图库中继续编辑。"],
  incoming: ["Review Chat text", "查看聊天选段"],
  pendingWeb: ["Review web text", "查看网页选段"],
  fromChat: ["From Chat", "来自聊天"],
  moreText: ["Remove {count} characters to generate a map.", "请删减 {count} 个字符后再生成导图。"],
  oneTooMany: ["Remove 1 character to generate a map.", "请删减 1 个字符后再生成导图。"],
  answerSnapshot: ["Saved answer map", "回复中的导图"],
  sharedSnapshot: ["Shared branch snapshot", "已分享的分支快照"],
  snapshotSource: ["Source excerpts saved in Chat", "对话里保存的原文摘录"],
  copyMap: ["Edit a copy", "编辑副本"],
  copyCreated: [
    "Local copy saved. Select a branch or idea to edit it.",
    "已保存本地副本，选择分支或观点即可编辑。",
  ],
  nestedName: ["Add sub-branches", "生成子分支"],
  nestedAI: [
    "Group related ideas inside each main branch.",
    "在主分支内再归一层相关观点。",
  ],
  nestedStructure: [
    "Use deeper Markdown headings as sub-branches.",
    "将下一级 Markdown 标题作为子分支。",
  ],
  subtopicName: ["Sub-branch (optional)", "子分支（选填）"],
  subtopicHelp: [
    "Use the same sub-branch name to group ideas. Leave blank to place the idea directly on the main branch.",
    "子分支名称相同的观点会归到一起。留空则直接挂在主分支下。",
  ],
  nestedFormat: [
    "The model did not return usable sub-branches. Try again or turn off sub-branches.",
    "模型未返回可用的子分支。请重试，或关闭子分支。",
  ],
  invalidSubtopic: [
    "Enter a sub-branch name of up to 40 characters.",
    "子分支名称最多 40 个字符。",
  ],
  cancelAI: ["Cancel grouping", "取消归类"],
  conflict: [
    "This map changed in another window. Save again to keep a separate copy.",
    "另一窗口已更改此导图。再次保存可保留独立副本。",
  ],
  library: ["Library", "图库"],
  shelfTitle: ["Saved maps", "已保存的导图"],
  oneRoute: ["branch", "个分支"],
  oneIdea: ["idea", "个观点"],
  new: ["Paste a passage", "粘贴选段"],
  keep: ["Save to library", "保存到图库"],
  saved: ["Saved", "已保存"],
  sample: ["Example map", "示例导图"],
  preview: ["Map preview", "导图预览"],
  stored: ["Saved map", "已存导图"],
  board: ["Mind map", "思维导图"],
  routes: ["branches", "个分支"],
  stops: ["ideas", "个观点"],
  legend: [
    "Select an idea to read the original sentence.",
    "选择观点，查看对应的原句。",
  ],
  route: ["Branch", "分支"],
  quote: ["Source passage", "原文摘录"],
  draft: ["Add quote to draft", "将引文加入草稿"],
  source: ["Edit source", "编辑原文"],
  prev: ["Previous branch", "上一个分支"],
  next: ["Next branch", "下一个分支"],
  coverage: [
    "{used} of {total} source excerpts mapped",
    "已引用 {used}/{total} 条候选摘录",
  ],
  from: ["Pasted selection", "粘贴选段"],
  newTitle: ["New mind map", "新建思维导图"],
  editTitle: ["Edit this passage", "编辑这段原文"],
  titleLabel: ["Map title (optional)", "导图标题（选填）"],
  passage: ["Selected passage", "原文选段"],
  placeholder: [
    "Paste a webpage selection or meeting notes…",
    "粘贴网页选段或会议记录…",
  ],
  url: ["Read a webpage", "读取网页"],
  urlLabel: ["Public page address", "公开网页地址"],
  read: ["Read page", "读取"],
  build: ["Generate map", "生成导图"],
  method: ["Generation method", "生成方式"],
  structure: ["Original structure", "按原文结构"],
  topics: ["By topic · AI", "按主题整理 · AI"],
  structureHelp: [
    "Follow headings and paragraphs on this device.",
    "在本机按标题和段落生成。",
  ],
  topicsHelp: [
    "Use an on-device model to group and label excerpts.",
    "用 Cove 本机模型归类原句并提炼观点名。",
  ],
  aiUnavailable: [
    "No local model available.",
    "当前宿主未提供 AI 归类。",
  ],
  editBranch: ["Edit branch", "编辑分支"],
  editIdea: ["Edit idea", "编辑观点"],
  branchName: ["Branch name", "分支名称"],
  ideaName: ["Idea name", "观点名称"],
  position: ["Branch position", "分支顺序"],
  target: ["Belongs to branch", "所属分支"],
  cancelEdit: ["Cancel", "取消"],
  applyEdit: ["Apply changes", "应用更改"],
  applied: [
    "Changes applied. Save the map to keep them.",
    "更改已应用，保存导图即可保留。",
  ],
  emptyBranch: [
    "Moving this last idea also removes its empty branch.",
    "移走最后一个观点后，空分支也会移除。",
  ],
  invalidName: [
    "Enter a name of 1–80 characters.",
    "名称请输入 1 至 80 个字符。",
  ],
  shareLimit: [
    "This branch would exceed the size Cove can share. Choose a different branch or shorten the name.",
    "此分支将超过 Cove 的单条分享上限，请选择其他分支或缩短名称。",
  ],
  rebuild: [
    "Generating again replaces your edits to names, groups and order.",
    "重新生成会替换手动调整的名称、分组和顺序。",
  ],
  close: ["Close", "关闭"],
  empty: ["Your saved maps will appear here.", "保存的导图将显示在这里。"],
  older: ["Older", "更早"],
  newer: ["Newer", "更新"],
  saveOk: ["Map saved to your library.", "导图已保存到图库。"],
  draftOk: ["Quote added to your Cove draft.", "引文已加入 Cove 草稿。"],
  error: [
    "Cove could not complete this action. Check access and try again.",
    "Cove 未能完成操作。请检查权限后重试。",
  ],
  startup: [
    "Could not open Branchline. Reopen the app to retry.",
    "无法打开 Branchline。请重新打开应用。",
  ],
  invalid: [
    "Enter a passage of 1–12,000 characters.",
    "请输入 1 至 12,000 个字符的选段。",
  ],
  invalidUrl: [
    "Enter a public HTTP or HTTPS address.",
    "请输入公开的 HTTP 或 HTTPS 地址。",
  ],
  reading: ["Waiting for Cove’s page review…", "正在等待 Cove 确认读取网页…"],
  readDone: [
    "Page loaded. Select the part you want to keep.",
    "网页已载入，可编辑要保留的部分。",
  ],
  readLong: [
    "Page loaded. Shorten the selection to 12,000 characters to map it.",
    "网页已载入。请将选段缩短至 12,000 个字符。",
  ],
  cancelled: ["Request canceled.", "请求已取消。"],
  aiBusy: ["Waiting for Cove to group your ideas…", "正在等待 Cove 归类要点…"],
  aiError: [
    "Cove could not group this passage. Check the selected model and its access, or select Original structure.",
    "Cove 未能归类此选段。请检查所选模型和权限，或改选“按原文结构”。",
  ],
  aiNeedsModel: [
    "Choose an on-device model in Cove’s App settings, or select Original structure to generate without AI.",
    "请在 Cove 的应用设置中选择本机模型，或改选“按原文结构”直接生成。",
  ],
  aiFormat: [
    "Cove returned no usable idea names linked to the text. Try again or select Original structure.",
    "模型未返回可对应原句的观点名。请重试，或改选“按原文结构”。",
  ],
  review: [
    "Map ready. Review its branches, then save.",
    "导图已生成。核对分支后即可保存。",
  ],
  discard: ["Discard unsaved changes?", "放弃未保存的更改？"],
  unsavedSource: ["This draft could not be saved. Close without keeping your edits?", "草稿保存失败。要关闭并放弃这次编辑吗？"],
  discardBody: ["Your current preview will be replaced.", "当前预览将被替换。"],
  frozen: ["Shared map excerpt", "已分享的导图选段"],
  missing: ["No saved branch in this reference.", "此引用中没有已保存的分支。"],
  selected: ["Selected idea", "当前观点"],
  start: ["Origin", "起点"],
  working: ["Working…", "处理中…"],
  sourceEdit: ["Edit source & rebuild", "编辑原文并重新生成"],
  pending: [
    "Save your map after reviewing the source.",
    "核对原文后即可保存导图。",
  ],
};
const libraryWords = {
  en: {
    discardDraft:"Discard draft", resume:"Resume draft", drafts:"Drafts", draftUntitled:"Untitled draft", draftSaving:"Saving draft…",
    draftPersisted:"Draft saved on this Mac.", draftFailed:"Draft could not be saved. Keep this view open and try again.",
    renameMap:"Rename", renameLabel:"Map title", renameSave:"Save name", renamed:"Map renamed.",
    fitMap:"Fit", zoomIn:"Zoom in", zoomOut:"Zoom out", locate:"Locate idea",
    reviewBranch:"Review source & branch", branchReview:"Review source", noUnmapped:"All captured excerpts are represented.",
    unmappedCount:"{count} unused captured excerpts. Select any to include in this branch revision.",
    regenerateBranch:"Preview an AI revision", proposalHeading:"Proposed branch",
    applyBranch:"Replace this branch", branchReady:"The remaining branches stay in place.",
    branchFailed:"The on-device model returned no usable revision. Try again.",
    branchNoModel:"Choose a managed on-device model in Cove to revise this branch.",
    savePNG:"Full map PNG", saveBranchPNG:"Selected branch PNG", pngSaved:"PNG downloaded.",
    imageFailed:"The PNG could not be exported. Try the selected branch.",
    paste: "Paste text", find: "Find a node", findLabel: "Search names or quotations",
    findNone: "No matching nodes.", exportMap: "Export", exportLabel: "Markdown outline with original quotations",
    selectMarkdown: "Select text to copy", saveMarkdown: "Download .md", downloadReady: "Markdown downloaded.",
    copyMarkdown: "Press Ctrl or Command + C to copy the selected text.",
    collapseMap: "Main branches only", expandMap: "Show all levels", undo: "Undo edit", undone: "Edit undone.", fold: "Collapse ideas", unfold: "Expand ideas",
    moveGroup: "Move sub-branch", removeBranch: "Remove branch", branchRemoved: "Branch removed. Undo is available.",
    addIdea: "Add an idea", removeIdea: "Remove idea", removed: "Idea removed. Undo is available.",
    newIdeaName: "Idea name", newBranchLabel: "Main branch", newBranch: "New branch",
    newBranchName: "Branch name", optionalSubtopic: "Sub-branch (optional)", selectQuote: "Choose an unused source excerpt",
    quotePlaceholder: "Select an excerpt", noQuotes: "Every available excerpt is already on the map.",
    savedSourceOnly: "No unused excerpts are available in this saved source.",
    sourceSample: "This snapshot contains a sample of the original material.",
    invalidNewIdea: "Enter a short name and choose an excerpt.", branchLimit: "This map already has twelve main branches.",
    addSuccess: "Idea added.", shelfSearch: "Search saved maps", publishedVersion: "Saved to your library.",
    reviewTitle: "Paste a webpage passage", chromeModel: "Groups excerpts into short labels using a Cove on-device model.",
  },
  zh: {
    discardDraft:"丢弃草稿", resume:"继续草稿", drafts:"草稿", draftUntitled:"未命名草稿", draftSaving:"正在保存草稿…",
    draftPersisted:"草稿已保存到这台 Mac。", draftFailed:"保存草稿失败。请保持窗口打开并重试。",
    renameMap:"改名", renameLabel:"导图标题", renameSave:"保存名称", renamed:"已改名。",
    fitMap:"适应窗口", zoomIn:"放大", zoomOut:"缩小", locate:"定位节点",
    reviewBranch:"核对原文与分支", branchReview:"核对原文", noUnmapped:"已采集的原文均已入图。",
    unmappedCount:"{count} 段已采集的原文还未入图。勾选要加入当前分支的段落。",
    regenerateBranch:"预览 AI 重做", proposalHeading:"分支预览",
    applyBranch:"替换当前分支", branchReady:"其他分支保留原位。",
    branchFailed:"本机模型未能返回有效的改写。请重试。",
    branchNoModel:"请先在 Cove 为这个应用选择托管本机模型。",
    savePNG:"整图 PNG", saveBranchPNG:"选中分支 PNG", pngSaved:"PNG 已下载。",
    imageFailed:"PNG 导出失败，可以试试导出当前分支。",
    paste: "粘贴原文", find: "查找节点", findLabel: "搜索节点名或原文",
    findNone: "没有匹配的节点。", exportMap: "导出", exportLabel: "含原文引用的 Markdown 大纲",
    selectMarkdown: "选中文本以复制", saveMarkdown: "下载 .md", downloadReady: "Markdown 已下载。",
    copyMarkdown: "按 Ctrl 或 Command + C 复制所选文本。",
    collapseMap: "只看主分支", expandMap: "展开全部层级", undo: "撤销编辑", undone: "已撤销编辑。", fold: "收起节点", unfold: "展开节点",
    moveGroup: "移动子分支", removeBranch: "删除分支", branchRemoved: "已删除分支，可以撤销。",
    addIdea: "添加节点", removeIdea: "删除节点", removed: "已删除节点，可以撤销。",
    newIdeaName: "节点名", newBranchLabel: "主分支", newBranch: "新建分支",
    newBranchName: "分支名", optionalSubtopic: "子分支（可选）", selectQuote: "选择一段未使用的原文",
    quotePlaceholder: "选择原文", noQuotes: "可用原文都已加入导图。",
    savedSourceOnly: "这份快照没有剩余的可用原文。",
    sourceSample: "这份快照只包含部分原始材料。",
    invalidNewIdea: "请输入简短名称并选择原文。", branchLimit: "导图已达到十二条主分支。",
    addSuccess: "已添加节点。", shelfSearch: "搜索已保存的导图", publishedVersion: "已保存到本地图库。",
    reviewTitle: "粘贴网页原文", chromeModel: "用 Cove 本机模型给原文分组，并提炼成简短标签。",
  },
};

export const words = (lang, key) =>
  libraryWords[lang]?.[key] ??
  dictionary[key]?.[lang === "zh" ? 1 : 0] ?? key;
export const langLabel = (lang) => (lang === "zh" ? "English" : "简体中文");
export const $ = (id) => document.getElementById(id);
export function button(label, handler, cls = "") {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = cls;
  btn.textContent = label;
  btn.onclick = handler;
  return btn;
}
export function element(tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

export const routeCode = (index) => String(index + 1).padStart(2, "0");
export function stationCode(route, stop) {
  let suffix = "";
  for (let n = stop + 1; n > 0; n = Math.floor((n - 1) / 26))
    suffix = String.fromCharCode(65 + ((n - 1) % 26)) + suffix;
  return routeCode(route) + suffix;
}
