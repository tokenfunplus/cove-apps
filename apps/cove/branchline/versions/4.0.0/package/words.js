const dictionary = {
  chatSelection: ["Selected in Chat", "\u804a\u5929\u9009\u6bb5"],
  chatAnswer: ["Answer from Chat", "\u804a\u5929\u56de\u7b54"],
  chatHelp: ["Edit before mapping. Cancel to discard this text.", "\u5efa\u56fe\u524d\u53ef\u7f16\u8f91\u539f\u6587。\u53d6\u6d88\u540e\u4e0d\u4f1a\u4fdd\u5b58\u8349\u7a3f。"],
  keepDraft: ["Save draft", "\u5b58\u8349\u7a3f"],
  draftKept: ["Draft saved. Open it from your library.", "\u8349\u7a3f\u5df2\u4fdd\u5b58，\u53ef\u5728\u56fe\u5e93\u4e2d\u7ee7\u7eed\u7f16\u8f91。"],
  incoming: ["Review Chat text", "\u67e5\u770b\u804a\u5929\u9009\u6bb5"],
  pendingWeb: ["Review web text", "\u67e5\u770b\u7f51\u9875\u9009\u6bb5"],
  fromChat: ["From Chat", "\u6765\u81ea\u804a\u5929"],
  moreText: ["Remove {count} characters to generate a map.", "\u8bf7\u5220\u51cf {count} \u4e2a\u5b57\u7b26\u540e\u518d\u751f\u6210\u5bfc\u56fe。"],
  oneTooMany: ["Remove 1 character to generate a map.", "\u8bf7\u5220\u51cf 1 \u4e2a\u5b57\u7b26\u540e\u518d\u751f\u6210\u5bfc\u56fe。"],
  answerSnapshot: ["Saved answer map", "\u56de\u590d\u4e2d\u7684\u5bfc\u56fe"],
  sharedSnapshot: ["Shared branch snapshot", "\u5df2\u5206\u4eab\u7684\u5206\u652f\u5feb\u7167"],
  snapshotSource: ["Source excerpts saved in Chat", "\u5bf9\u8bdd\u91cc\u4fdd\u5b58\u7684\u539f\u6587\u6458\u5f55"],
  copyMap: ["Edit a copy", "\u7f16\u8f91\u526f\u672c"],
  copyCreated: [
    "Local copy saved. Select a branch or idea to edit it.",
    "\u5df2\u4fdd\u5b58\u672c\u5730\u526f\u672c，\u9009\u62e9\u5206\u652f\u6216\u89c2\u70b9\u5373\u53ef\u7f16\u8f91。",
  ],
  nestedName: ["Add sub-branches", "\u751f\u6210\u5b50\u5206\u652f"],
  nestedAI: [
    "Group related ideas inside each main branch.",
    "\u5728\u4e3b\u5206\u652f\u5185\u518d\u5f52\u4e00\u5c42\u76f8\u5173\u89c2\u70b9。",
  ],
  nestedStructure: [
    "Use deeper Markdown headings as sub-branches.",
    "\u5c06\u4e0b\u4e00\u7ea7 Markdown \u6807\u9898\u4f5c\u4e3a\u5b50\u5206\u652f。",
  ],
  subtopicName: ["Sub-branch (optional)", "\u5b50\u5206\u652f（\u9009\u586b）"],
  subtopicHelp: [
    "Use the same sub-branch name to group ideas. Leave blank to place the idea directly on the main branch.",
    "\u5b50\u5206\u652f\u540d\u79f0\u76f8\u540c\u7684\u89c2\u70b9\u4f1a\u5f52\u5230\u4e00\u8d77。\u7559\u7a7a\u5219\u76f4\u63a5\u6302\u5728\u4e3b\u5206\u652f\u4e0b。",
  ],
  nestedFormat: [
    "The model did not return usable sub-branches. Try again or turn off sub-branches.",
    "\u6a21\u578b\u672a\u8fd4\u56de\u53ef\u7528\u7684\u5b50\u5206\u652f。\u8bf7\u91cd\u8bd5，\u6216\u5173\u95ed\u5b50\u5206\u652f。",
  ],
  invalidSubtopic: [
    "Enter a sub-branch name of up to 40 characters.",
    "\u5b50\u5206\u652f\u540d\u79f0\u6700\u591a 40 \u4e2a\u5b57\u7b26。",
  ],
  cancelAI: ["Cancel grouping", "\u53d6\u6d88\u5f52\u7c7b"],
  conflict: [
    "This map changed in another window. Save again to keep a separate copy.",
    "\u53e6\u4e00\u7a97\u53e3\u5df2\u66f4\u6539\u6b64\u5bfc\u56fe。\u518d\u6b21\u4fdd\u5b58\u53ef\u4fdd\u7559\u72ec\u7acb\u526f\u672c。",
  ],
  library: ["Library", "\u56fe\u5e93"],
  shelfTitle: ["Saved maps", "\u5df2\u4fdd\u5b58\u7684\u5bfc\u56fe"],
  oneRoute: ["branch", "\u4e2a\u5206\u652f"],
  oneIdea: ["idea", "\u4e2a\u89c2\u70b9"],
  new: ["Paste a passage", "\u7c98\u8d34\u9009\u6bb5"],
  keep: ["Save to library", "\u4fdd\u5b58\u5230\u56fe\u5e93"],
  saved: ["Saved", "\u5df2\u4fdd\u5b58"],
  sample: ["Example map", "\u793a\u4f8b\u5bfc\u56fe"],
  preview: ["Map preview", "\u5bfc\u56fe\u9884\u89c8"],
  stored: ["Saved map", "\u5df2\u5b58\u5bfc\u56fe"],
  board: ["Mind map", "\u601d\u7ef4\u5bfc\u56fe"],
  routes: ["branches", "\u4e2a\u5206\u652f"],
  stops: ["ideas", "\u4e2a\u89c2\u70b9"],
  legend: [
    "Select an idea to read the original sentence.",
    "\u9009\u62e9\u89c2\u70b9，\u67e5\u770b\u5bf9\u5e94\u7684\u539f\u53e5。",
  ],
  route: ["Branch", "\u5206\u652f"],
  quote: ["Source passage", "\u539f\u6587\u6458\u5f55"],
  draft: ["Add quote to draft", "\u5c06\u5f15\u6587\u52a0\u5165\u8349\u7a3f"],
  source: ["Edit source", "\u7f16\u8f91\u539f\u6587"],
  prev: ["Previous branch", "\u4e0a\u4e00\u4e2a\u5206\u652f"],
  next: ["Next branch", "\u4e0b\u4e00\u4e2a\u5206\u652f"],
  coverage: [
    "{used} of {total} source excerpts mapped",
    "\u5df2\u5f15\u7528 {used}/{total} \u6761\u5019\u9009\u6458\u5f55",
  ],
  from: ["Pasted selection", "\u7c98\u8d34\u9009\u6bb5"],
  newTitle: ["New mind map", "\u65b0\u5efa\u601d\u7ef4\u5bfc\u56fe"],
  editTitle: ["Edit this passage", "\u7f16\u8f91\u8fd9\u6bb5\u539f\u6587"],
  titleLabel: ["Map title (optional)", "\u5bfc\u56fe\u6807\u9898（\u9009\u586b）"],
  passage: ["Selected passage", "\u539f\u6587\u9009\u6bb5"],
  placeholder: [
    "Paste a webpage selection or meeting notes…",
    "\u7c98\u8d34\u7f51\u9875\u9009\u6bb5\u6216\u4f1a\u8bae\u8bb0\u5f55…",
  ],
  url: ["Read a webpage", "\u8bfb\u53d6\u7f51\u9875"],
  urlLabel: ["Public page address", "\u516c\u5f00\u7f51\u9875\u5730\u5740"],
  read: ["Read page", "\u8bfb\u53d6"],
  build: ["Generate map", "\u751f\u6210\u5bfc\u56fe"],
  method: ["Generation method", "\u751f\u6210\u65b9\u5f0f"],
  structure: ["Original structure", "\u6309\u539f\u6587\u7ed3\u6784"],
  topics: ["By topic · AI", "\u6309\u4e3b\u9898\u6574\u7406 · AI"],
  structureHelp: [
    "Follow headings and paragraphs on this device.",
    "\u5728\u672c\u673a\u6309\u6807\u9898\u548c\u6bb5\u843d\u751f\u6210。",
  ],
  topicsHelp: [
    "Use an on-device model to group and label excerpts.",
    "\u7528 Cove \u672c\u673a\u6a21\u578b\u5f52\u7c7b\u539f\u53e5\u5e76\u63d0\u70bc\u89c2\u70b9\u540d。",
  ],
  aiUnavailable: [
    "No local model available.",
    "\u5f53\u524d\u5bbf\u4e3b\u672a\u63d0\u4f9b AI \u5f52\u7c7b。",
  ],
  editBranch: ["Edit branch", "\u7f16\u8f91\u5206\u652f"],
  editIdea: ["Edit idea", "\u7f16\u8f91\u89c2\u70b9"],
  branchName: ["Branch name", "\u5206\u652f\u540d\u79f0"],
  ideaName: ["Idea name", "\u89c2\u70b9\u540d\u79f0"],
  position: ["Branch position", "\u5206\u652f\u987a\u5e8f"],
  target: ["Belongs to branch", "\u6240\u5c5e\u5206\u652f"],
  cancelEdit: ["Cancel", "\u53d6\u6d88"],
  applyEdit: ["Apply changes", "\u5e94\u7528\u66f4\u6539"],
  applied: [
    "Changes applied. Save the map to keep them.",
    "\u66f4\u6539\u5df2\u5e94\u7528，\u4fdd\u5b58\u5bfc\u56fe\u5373\u53ef\u4fdd\u7559。",
  ],
  emptyBranch: [
    "Moving this last idea also removes its empty branch.",
    "\u79fb\u8d70\u6700\u540e\u4e00\u4e2a\u89c2\u70b9\u540e，\u7a7a\u5206\u652f\u4e5f\u4f1a\u79fb\u9664。",
  ],
  invalidName: [
    "Enter a name of 1–80 characters.",
    "\u540d\u79f0\u8bf7\u8f93\u5165 1 \u81f3 80 \u4e2a\u5b57\u7b26。",
  ],
  shareLimit: [
    "This branch would exceed the size Cove can share. Choose a different branch or shorten the name.",
    "\u6b64\u5206\u652f\u5c06\u8d85\u8fc7 Cove \u7684\u5355\u6761\u5206\u4eab\u4e0a\u9650，\u8bf7\u9009\u62e9\u5176\u4ed6\u5206\u652f\u6216\u7f29\u77ed\u540d\u79f0。",
  ],
  rebuild: [
    "Rebuild as a new map. Your original and its links will stay in the library.",
    "\u91cd\u65b0\u751f\u6210\u4f1a\u521b\u5efa\u65b0\u56fe，\u56fe\u5e93\u4e2d\u7684\u539f\u56fe\u53ca\u5176\u94fe\u63a5\u5c06\u4fdd\u7559。",
  ],
  close: ["Close", "\u5173\u95ed"],
  empty: ["Your saved maps will appear here.", "\u4fdd\u5b58\u7684\u5bfc\u56fe\u5c06\u663e\u793a\u5728\u8fd9\u91cc。"],
  older: ["Older", "\u66f4\u65e9"],
  newer: ["Newer", "\u66f4\u65b0"],
  saveOk: ["Map saved to your library.", "\u5bfc\u56fe\u5df2\u4fdd\u5b58\u5230\u56fe\u5e93。"],
  draftOk: ["Quote added to your Cove draft.", "\u5f15\u6587\u5df2\u52a0\u5165 Cove \u8349\u7a3f。"],
  error: [
    "Cove could not complete this action. Check access and try again.",
    "Cove \u672a\u80fd\u5b8c\u6210\u64cd\u4f5c。\u8bf7\u68c0\u67e5\u6743\u9650\u540e\u91cd\u8bd5。",
  ],
  startup: [
    "Could not open Branchline. Reopen the app to retry.",
    "\u65e0\u6cd5\u6253\u5f00 Branchline。\u8bf7\u91cd\u65b0\u6253\u5f00\u5e94\u7528。",
  ],
  invalid: [
    "Enter a passage of 1–12,000 characters.",
    "\u8bf7\u8f93\u5165 1 \u81f3 12,000 \u4e2a\u5b57\u7b26\u7684\u9009\u6bb5。",
  ],
  invalidUrl: [
    "Enter a public HTTP or HTTPS address.",
    "\u8bf7\u8f93\u5165\u516c\u5f00\u7684 HTTP \u6216 HTTPS \u5730\u5740。",
  ],
  reading: ["Waiting for Cove’s page review…", "\u6b63\u5728\u7b49\u5f85 Cove \u786e\u8ba4\u8bfb\u53d6\u7f51\u9875…"],
  readDone: [
    "Page loaded. Select the part you want to keep.",
    "\u7f51\u9875\u5df2\u8f7d\u5165，\u53ef\u7f16\u8f91\u8981\u4fdd\u7559\u7684\u90e8\u5206。",
  ],
  readLong: [
    "Page loaded. Shorten the selection to 12,000 characters to map it.",
    "\u7f51\u9875\u5df2\u8f7d\u5165。\u8bf7\u5c06\u9009\u6bb5\u7f29\u77ed\u81f3 12,000 \u4e2a\u5b57\u7b26。",
  ],
  cancelled: ["Request canceled.", "\u8bf7\u6c42\u5df2\u53d6\u6d88。"],
  aiBusy: ["Waiting for Cove to group your ideas…", "\u6b63\u5728\u7b49\u5f85 Cove \u5f52\u7c7b\u8981\u70b9…"],
  aiError: [
    "Cove could not group this passage. Check the selected model and its access, or select Original structure.",
    "Cove \u672a\u80fd\u5f52\u7c7b\u6b64\u9009\u6bb5。\u8bf7\u68c0\u67e5\u6240\u9009\u6a21\u578b\u548c\u6743\u9650，\u6216\u6539\u9009“\u6309\u539f\u6587\u7ed3\u6784”。",
  ],
  aiNeedsModel: [
    "Choose an on-device model in Cove’s App settings, or select Original structure to generate without AI.",
    "\u8bf7\u5728 Cove \u7684\u5e94\u7528\u8bbe\u7f6e\u4e2d\u9009\u62e9\u672c\u673a\u6a21\u578b，\u6216\u6539\u9009“\u6309\u539f\u6587\u7ed3\u6784”\u76f4\u63a5\u751f\u6210。",
  ],
  aiFormat: [
    "Cove returned no usable idea names linked to the text. Try again or select Original structure.",
    "\u6a21\u578b\u672a\u8fd4\u56de\u53ef\u5bf9\u5e94\u539f\u53e5\u7684\u89c2\u70b9\u540d。\u8bf7\u91cd\u8bd5，\u6216\u6539\u9009“\u6309\u539f\u6587\u7ed3\u6784”。",
  ],
  review: [
    "Map ready. Review its branches, then save.",
    "\u5bfc\u56fe\u5df2\u751f\u6210。\u6838\u5bf9\u5206\u652f\u540e\u5373\u53ef\u4fdd\u5b58。",
  ],
  discard: ["Discard unsaved changes?", "\u653e\u5f03\u672a\u4fdd\u5b58\u7684\u66f4\u6539？"],
  unsavedSource: ["This draft could not be saved. Close without keeping your edits?", "\u8349\u7a3f\u4fdd\u5b58\u5931\u8d25。\u8981\u5173\u95ed\u5e76\u653e\u5f03\u8fd9\u6b21\u7f16\u8f91\u5417？"],
  discardBody: ["Your current preview will be replaced.", "\u5f53\u524d\u9884\u89c8\u5c06\u88ab\u66ff\u6362。"],
  frozen: ["Shared map excerpt", "\u5df2\u5206\u4eab\u7684\u5bfc\u56fe\u9009\u6bb5"],
  missing: ["No saved branch in this reference.", "\u6b64\u5f15\u7528\u4e2d\u6ca1\u6709\u5df2\u4fdd\u5b58\u7684\u5206\u652f。"],
  selected: ["Selected idea", "\u5f53\u524d\u89c2\u70b9"],
  start: ["Origin", "\u8d77\u70b9"],
  working: ["Working…", "\u5904\u7406\u4e2d…"],
  sourceEdit: ["Edit source & rebuild", "\u7f16\u8f91\u539f\u6587\u5e76\u91cd\u65b0\u751f\u6210"],
  pending: [
    "Save your map after reviewing the source.",
    "\u6838\u5bf9\u539f\u6587\u540e\u5373\u53ef\u4fdd\u5b58\u5bfc\u56fe。",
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
    discardDraft:"\u4e22\u5f03\u8349\u7a3f", resume:"\u7ee7\u7eed\u8349\u7a3f", drafts:"\u8349\u7a3f", draftUntitled:"\u672a\u547d\u540d\u8349\u7a3f", draftSaving:"\u6b63\u5728\u4fdd\u5b58\u8349\u7a3f…",
    draftPersisted:"\u8349\u7a3f\u5df2\u4fdd\u5b58\u5230\u8fd9\u53f0 Mac。", draftFailed:"\u4fdd\u5b58\u8349\u7a3f\u5931\u8d25。\u8bf7\u4fdd\u6301\u7a97\u53e3\u6253\u5f00\u5e76\u91cd\u8bd5。",
    renameMap:"\u6539\u540d", renameLabel:"\u5bfc\u56fe\u6807\u9898", renameSave:"\u4fdd\u5b58\u540d\u79f0", renamed:"\u5df2\u6539\u540d。",
    fitMap:"\u9002\u5e94\u7a97\u53e3", zoomIn:"\u653e\u5927", zoomOut:"\u7f29\u5c0f", locate:"\u5b9a\u4f4d\u8282\u70b9",
    reviewBranch:"\u6838\u5bf9\u539f\u6587\u4e0e\u5206\u652f", branchReview:"\u6838\u5bf9\u539f\u6587", noUnmapped:"\u5df2\u91c7\u96c6\u7684\u539f\u6587\u5747\u5df2\u5165\u56fe。",
    unmappedCount:"{count} \u6bb5\u5df2\u91c7\u96c6\u7684\u539f\u6587\u8fd8\u672a\u5165\u56fe。\u52fe\u9009\u8981\u52a0\u5165\u5f53\u524d\u5206\u652f\u7684\u6bb5\u843d。",
    regenerateBranch:"\u9884\u89c8 AI \u91cd\u505a", proposalHeading:"\u5206\u652f\u9884\u89c8",
    applyBranch:"\u66ff\u6362\u5f53\u524d\u5206\u652f", branchReady:"\u5176\u4ed6\u5206\u652f\u4fdd\u7559\u539f\u4f4d。",
    branchFailed:"\u672c\u673a\u6a21\u578b\u672a\u80fd\u8fd4\u56de\u6709\u6548\u7684\u6539\u5199。\u8bf7\u91cd\u8bd5。",
    branchNoModel:"\u8bf7\u5148\u5728 Cove \u4e3a\u8fd9\u4e2a\u5e94\u7528\u9009\u62e9\u6258\u7ba1\u672c\u673a\u6a21\u578b。",
    savePNG:"\u6574\u56fe PNG", saveBranchPNG:"\u9009\u4e2d\u5206\u652f PNG", pngSaved:"PNG \u5df2\u4e0b\u8f7d。",
    imageFailed:"PNG \u5bfc\u51fa\u5931\u8d25，\u53ef\u4ee5\u8bd5\u8bd5\u5bfc\u51fa\u5f53\u524d\u5206\u652f。",
    paste: "\u7c98\u8d34\u539f\u6587", find: "\u67e5\u627e\u8282\u70b9", findLabel: "\u641c\u7d22\u8282\u70b9\u540d\u6216\u539f\u6587",
    findNone: "\u6ca1\u6709\u5339\u914d\u7684\u8282\u70b9。", exportMap: "\u5bfc\u51fa", exportLabel: "\u542b\u539f\u6587\u5f15\u7528\u7684 Markdown \u5927\u7eb2",
    selectMarkdown: "\u9009\u4e2d\u6587\u672c\u4ee5\u590d\u5236", saveMarkdown: "\u4e0b\u8f7d .md", downloadReady: "Markdown \u5df2\u4e0b\u8f7d。",
    copyMarkdown: "\u6309 Ctrl \u6216 Command + C \u590d\u5236\u6240\u9009\u6587\u672c。",
    collapseMap: "\u53ea\u770b\u4e3b\u5206\u652f", expandMap: "\u5c55\u5f00\u5168\u90e8\u5c42\u7ea7", undo: "\u64a4\u9500\u7f16\u8f91", undone: "\u5df2\u64a4\u9500\u7f16\u8f91。", fold: "\u6536\u8d77\u8282\u70b9", unfold: "\u5c55\u5f00\u8282\u70b9",
    moveGroup: "\u79fb\u52a8\u5b50\u5206\u652f", removeBranch: "\u5220\u9664\u5206\u652f", branchRemoved: "\u5df2\u5220\u9664\u5206\u652f，\u53ef\u4ee5\u64a4\u9500。",
    addIdea: "\u6dfb\u52a0\u8282\u70b9", removeIdea: "\u5220\u9664\u8282\u70b9", removed: "\u5df2\u5220\u9664\u8282\u70b9，\u53ef\u4ee5\u64a4\u9500。",
    newIdeaName: "\u8282\u70b9\u540d", newBranchLabel: "\u4e3b\u5206\u652f", newBranch: "\u65b0\u5efa\u5206\u652f",
    newBranchName: "\u5206\u652f\u540d", optionalSubtopic: "\u5b50\u5206\u652f（\u53ef\u9009）", selectQuote: "\u9009\u62e9\u4e00\u6bb5\u672a\u4f7f\u7528\u7684\u539f\u6587",
    quotePlaceholder: "\u9009\u62e9\u539f\u6587", noQuotes: "\u53ef\u7528\u539f\u6587\u90fd\u5df2\u52a0\u5165\u5bfc\u56fe。",
    savedSourceOnly: "\u8fd9\u4efd\u5feb\u7167\u6ca1\u6709\u5269\u4f59\u7684\u53ef\u7528\u539f\u6587。",
    sourceSample: "\u8fd9\u4efd\u5feb\u7167\u53ea\u5305\u542b\u90e8\u5206\u539f\u59cb\u6750\u6599。",
    invalidNewIdea: "\u8bf7\u8f93\u5165\u7b80\u77ed\u540d\u79f0\u5e76\u9009\u62e9\u539f\u6587。", branchLimit: "\u5bfc\u56fe\u5df2\u8fbe\u5230\u5341\u4e8c\u6761\u4e3b\u5206\u652f。",
    addSuccess: "\u5df2\u6dfb\u52a0\u8282\u70b9。", shelfSearch: "\u641c\u7d22\u5df2\u4fdd\u5b58\u7684\u5bfc\u56fe", publishedVersion: "\u5df2\u4fdd\u5b58\u5230\u672c\u5730\u56fe\u5e93。",
    reviewTitle: "\u7c98\u8d34\u7f51\u9875\u539f\u6587", chromeModel: "\u7528 Cove \u672c\u673a\u6a21\u578b\u7ed9\u539f\u6587\u5206\u7ec4，\u5e76\u63d0\u70bc\u6210\u7b80\u77ed\u6807\u7b7e。",
  },
};

export const words = (lang, key) =>
  libraryWords[lang]?.[key] ??
  dictionary[key]?.[lang === "zh" ? 1 : 0] ?? key;
export const langLabel = (lang) => (lang === "zh" ? "English" : "\u7b80\u4f53\u4e2d\u6587");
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
