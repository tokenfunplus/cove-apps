(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const strings = {
    send: ["Send","发送"], receive: ["Receive","接收"], label: ["Text or link","文字或链接"],
    paste: ["Paste","粘贴"], choose: ["Choose text","选择内容"], clear: ["Clear","清空"], edit: ["Edit text","编辑文字"],
    placeholder: ["Paste text or a link","粘贴文字或链接"], save: ["Save PNG","保存 PNG"], enlarge: ["Enlarge","放大"],
    details: ["View text","查看原文"], share: ["More actions","更多操作"], options: ["Settings and actions","设置与操作"],
    cancel: ["Cancel","取消"], close: ["Close","关闭"], drop: ["Paste or drop an image","粘贴或拖入图片"],
    types: ["Choose a PNG, JPEG or WebP","选择 PNG、JPEG 或 WebP 图片"], discard: ["Remove image","移除图片"],
    lever: ["Pull to print","拉杆出票"], crop: ["Select area","框选区域"], another: ["Try another image","更换图片"],
    "Select area":"框选区域", "Drag around a QR code or adjust the edges below.":"拖动框选二维码，或调节下方边界。",
    "Codes found":"已识别", "All codes":"全部结果",
    "Scroll to the code, then drag or adjust the edges below.":"滚动到二维码位置，再拖动框选或调节下方边界。",
    changed:["Link changed. Choose what to share.","链接已变更，请重新选择分享内容。"],
    reselect:["Choose again","重新选择"], chooseContent:["Choose content","选择内容"],
    qrLimit:["Over QR limit","超出二维码上限"],
    "Select an area to look for more.":"可框选其他区域继续识别。",
    Left:"左", Top:"上", Right:"右", Bottom:"下", "Read area":"识别选区", Reset:"重置", Code:"二维码",
    "Image preview":"图片预览","Use a PNG, JPEG or WebP":"请选择 PNG、JPEG 或 WebP 图片",
    "Use an image up to 12 MiB and 20 MP":"请选择不超过 12 MiB、2000 万像素的图片",
    "Could not read this image":"无法读取这张图片","One image at a time":"一次选择一张图片","Showing the first 8 codes":"显示前 8 个二维码",
    empty: ["Ready to send","准备发送"], appears: ["Your code appears here","二维码将显示在这里"],
    scan: ["Scan with phone","用手机扫码"], text: ["Text","文字"], link: ["Link","链接"], ready: ["Ready to read","准备识别"],
    pickHint: ["Choose an image to read its QR code","选择图片，读取其中的二维码"], waiting: ["Reading…","正在识别…"],
    pending: ["Preparing…","准备中…"], long: ["Too much text","内容超长"], short: ["Choose a shorter selection","请选择较短的内容"],
    check: ["Check before sharing","分享前请核对"], found: ["Link found","找到链接"], foundText: ["Text found","找到文字"],
    noCode: ["No QR code found","未找到二维码"], retry: ["Try again","重试"], cropHint: ["Select an area or try another image","请框选二维码或更换图片"],
    stopped: ["Reading stopped","已停止识别"], bad: ["Cannot read code","无法读取二维码"],
    selectLink: ["Select link","选中链接"], selectText: ["Select text","选中文字"], copy: ["Press ⌘ C to copy","按 ⌘ C 复制"],
    next: ["Next","下一张"], previous: ["Previous","上一张"], chat: ["Add to draft","加入草稿"],
    review: ["Review in Chat","在聊天中审阅"], added: ["Added to draft","已加入草稿"], download: ["Download started","已开始下载"],
    full: ["Full text","完整文字"], sendThis: ["Make QR code","生成二维码"], replace: ["Replace text?","替换当前内容？"],
    use: ["Use this text","使用这段文字"], cleared: ["Cleared","已清空"], undo: ["Undo","撤销"], done: ["Done","完成"],
    shortcuts: ["⌘ V to paste · ⌘ Enter to print · Esc to close","⌘ V 粘贴 · ⌘ Enter 出票 · Esc 关闭"],
    privacy: ["QR processing stays on this device. Only share text you want in Chat. Shared text may be sent to a model.","二维码在本地处理。只分享你希望加入聊天的文字，所选文字可能会发送给模型。"],
    language: ["Language","语言"], reduce: ["Reduce motion","减少动态效果"], reveal: ["Reveal text","显示文字"],
    sensitive: ["May contain private information","可能包含敏感信息"], suspicious: ["Check the address and hidden characters","请检查网址和不可见字符"],
    print: ["Show code","显示二维码"], pin: ["Saved selection","已保存的内容"], invalid: ["Check the selected text and try again.","请检查所选文字后重试。"],
    open: ["Open app","打开应用"], forward: ["Open in panel","在侧栏中打开"], moreRoom: ["Expand panel","展开侧栏"],
    emptyCard: ["Open the saved text in Chat to view this selection.","请在聊天里展开已保存的原文。"],
    pressPaste: ["Press ⌘ V to paste","按 ⌘ V 粘贴"], unsupported: ["PNG export needs a newer Cove version","请更新 Cove 后导出 PNG"],
    oversize: ["Enlarge to scan","放大扫码"], error: ["Unable to make this code","无法生成二维码"],
    saved: ["Open the saved selection in Chat.","请在聊天中查看已保存内容。"], permission: ["Check app permissions in Cove.","请检查 Cove 应用权限。"],
    unavailable: ["This action is unavailable here.","当前无法执行此操作。"], failed: ["Cove could not complete the request.","Cove 无法完成此操作。"],
    interrupted: ["Check the destination before trying again.","请先确认目标会话后重试。"], busy: ["Wait for the previous request to finish.","请等待上一次请求完成。"],
    startup: ["Reopen PASS IT! in Cove to reconnect.","请在 Cove 中重新打开 PASS IT!。"],tooLarge:["Select fewer items or shorter text.","请减少选择或缩短内容。"],
    noBinary:["This QR code is not supported text.","不支持该二维码的内容格式。"], picker:["Choose image","选择图片"],
    confirm:["Share this text?","分享这段文字？"], hidden:["Content hidden","内容已隐藏"], read:["Read image","识别图片"],
    help:["To save a chat card, review PASS IT! from the current chat panel.","请在当前聊天侧栏中审阅 PASS IT! 来保存聊天卡片。"],
    selected:["Selected text","所选文字"], shared:["Choose up to 4 items for review.","选择最多 4 条内容供审阅。"], limit:["Choose up to 4 items.","最多选择 4 条内容。"],
    chooseLink:["Choose a link","选择链接"],chooseShort:["Use selection","使用选区"],instruction:["Select the part to encode.","选中需要生成二维码的文字。"]
  };
  let chinese = /^zh\b/i.test(navigator.language);
  const t = key => {
    const value = strings[key];
    return Array.isArray(value) ? value[+chinese] : chinese && value ? value : key;
  };
  const icons = {
    plane: '<path d="M2 10L22 2l-5 20-6-6-4 3 .5-6z" fill="currentColor"/><path d="M7 13L19 5 10 15" fill="var(--icon-cut, var(--paper))" stroke="none"/>',
    scan:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5" stroke-width="3"/>',
    gear:'<circle cx="12" cy="12" r="3.6"/><path d="M10 1h4l.6 2.7 1.8.8 2.4-1.4 2.5 2.7-1.4 2.4.7 1.7 2.6.5v3.7l-2.7.6-.8 1.7 1.4 2.4-2.8 2.5-2.3-1.4-1.7.7-.6 2.4H10l-.6-2.5-1.7-.7-2.2 1.3-2.7-2.8 1.4-2.2-.7-1.8-2.5-.5V10l2.6-.6.8-1.8-1.5-2.3 2.7-2.6 2.4 1.5 1.6-.7z"/>',
    clipboard:'<rect x="8" y="2" width="8" height="5" rx="1.4"/><path d="M8 5H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" stroke-width="3"/>',
    download:'<path d="M12 2v13m-5-5 5 5 5-5M3 14v7h18v-7" stroke-width="3.1"/>',
    x:'<path d="M5 5l14 14M19 5L5 19" stroke-width="2.7"/>',
    picture:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M3 19l5-5 3 3 6-7 5 5"/>',
    chat:'<path d="M6 18C-2 13 2 3 12 3s14 10 6 14q-3 2-8 1l-7 4z"/>',
    more:'<path stroke-width="4" d="M4 12h.1m7.9 0h.1m7.9 0h.1"/>',
    crop:'<path d="M6 2v16h16M2 6h16v16"/>',
    bolt:'<path d="M13 1L4 14h7l-1 9 10-14h-8z"/>'
  };
  function locale(zh = chinese) {
    chinese = zh;
    document.documentElement.lang = chinese ? "zh-Hans" : "en";
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
    for (const el of document.querySelectorAll("[data-label]")) {
      el.title = t(el.dataset.label);
      el.setAttribute("aria-label",el.title);
    }
  }
  for (const el of document.querySelectorAll("[data-icon]")) {
    el.setAttribute("aria-hidden","true");
    el.innerHTML = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none">'+icons[el.dataset.icon]+'</svg>';
  }
  locale();
  function el(tag, text, cls = "") {
    const node = document.createElement(tag);
    node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function btn(text, run, cls = "key") {
    const node = el("button", text, cls);
    node.type = "button";
    node.onclick = run;
    return node;
  }
  let noticeTimer;
  function notice(text, label, callback, ms = 3400) {
    clearTimeout(noticeTimer);
    const area = $("notice"), action = area.querySelector("button");
    area.hidden = false;
    area.firstElementChild.textContent = text;
    action.hidden = !callback;
    action.textContent = label || "";
    action.onclick = () => { area.hidden = true; callback(); };
    noticeTimer = setTimeout(() => { area.hidden = true; action.onclick = null; }, ms);
  }
  const dialog = $("dialog");
  let cleanup;
  function close() {
    if (dialog.open) dialog.close();
    cleanup?.();
    cleanup = null;
    $("body").replaceChildren();
  }
  dialog.setAttribute("aria-labelledby","dialogTitle");
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close();
  };
  $("close").onclick = close;
  function modal(title, wide = false) {
    close();
    dialog.classList.toggle("wide", wide);
    $("dialogTitle").textContent = title;
    dialog.showModal();
    dialog.scrollTop = 0;
    return $("body");
  }
  // A module covers an integral number of physical pixels. Never interpolate
  // a previous bitmap on resize or reuse a code after a revision change.
  function paint(matrix, canvas, field, minSize = 0) {
    const d = devicePixelRatio || 1;
    const dim = matrix.size + 8;
    const px = Math.max(1,Math.ceil(minSize*d),Math.floor(Math.min(field.clientWidth,field.clientHeight)*d/dim));
    const side = dim * px;
    if (canvas._matrix !== matrix || canvas.width !== side) {
      PassQR.draw(matrix,canvas,px);
      canvas.style.width = canvas.style.height = (side/d) + "px";
      canvas._matrix = matrix;
    }
    return px/d;
  }
  function zoom(matrix,title,description) {
    const body = modal(title,true);
    const field = el("div",undefined,"zoomField");
    const canvas = el("canvas",undefined,"qr");
    canvas.setAttribute("aria-label",description);
    field.append(canvas);
    body.append(field);
    const draw = () => paint(matrix,canvas,field);
    const observer = new ResizeObserver(draw);
    observer.observe(field);
    cleanup = () => observer.disconnect();
    draw();
    return body;
  }
  function select(el) {
    el.focus({preventScroll:true});
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  const pref = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = () => !pref.matches && document.documentElement.dataset.motion !== "off";
  window.UI = { $,t,locale,el,btn,notice,modal,close,paint,zoom,select,motion,pref,get zh(){return chinese;} };
})();
