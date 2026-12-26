(() => {
  "use strict";
  const { $, t, el, btn, modal, close, notice, motion } = UI;
  const bridge = PassBridge, inbox = PassReceive, photo = inbox.state;
  const machine = $("machine"), message = $("message");
  const transmit = { text:"", options:[""], selected:0, preferred:undefined, matrix:null, pending:false, printed:false, error:false };
  let waitTimer, waiting = false, inPanel = false, copyTimer;
  let mode = "send", revision = 0, timer, undoTimer, undoValue, composing = false;
  let revealed, reviewItems, lastResults, exporting = false, adding = false;
  const sendMode = () => mode === "send";
  const current = () => sendMode() ? transmit.options[transmit.selected] ?? "" :
    photo.busy ? "" : photo.results[photo.index]?.text ?? "";
  const info = () => PassPayload.describe(current());
  const hidden = data => data.sensitive && revealed !== data.text;
  const overflow = data => UI.zh ? "超出 " + (data.bytes - PassPayload.MAX_BYTES) + " 字节" :
    "Over by " + (data.bytes - PassPayload.MAX_BYTES) + (data.bytes === PassPayload.MAX_BYTES + 1 ? " byte" : " bytes");
  const show = (id, visible) => { $(id).hidden = !visible; };
  const can = bridge.supports;
  const fail = err => notice(t(err?.code || "failed"));
  const effects = PassMotion;

  function paintCode() {
    const { matrix } = transmit;
    if (!sendMode() || !matrix || !$("qrArea").clientWidth) return;
    const px = UI.paint(matrix,$("code"),$("qrArea"));
    show("code",px >= 3);
    show("dense",px < 3);
    $("dense").textContent = t("oversize") + " ↗";
    $("qrArea").title = px < 4 ? t("oversize") : t("enlarge");
  }
  const observer = new ResizeObserver(paintCode);
  observer.observe($("qrArea"));
  window.addEventListener("resize",paintCode);

  function idle(title, hint) {
    $("title").textContent = t(title);
    $("hint").textContent = t(hint);
  }
  function drawSend(data) {
    const valid = !!transmit.matrix;
    const reselect = transmit.selected < 0;
    const updating = transmit.pending && transmit.printed && data.valid && !hidden(data);
    show("printed",valid || updating);
    show("idle",!valid && !updating);
    $("qrArea").disabled = $("caption").disabled = !valid;
    $("paste").classList.toggle("shortcut",!!window.cove || !navigator.clipboard?.readText);
    $("paste").title = t($("paste").classList.contains("shortcut") ? "pressPaste" : "paste");
    show("clear",message.value.length > 0);
    show("choose",reselect || transmit.options.length > 1 || data.reason === "tooLong");
    $("choose").textContent = reselect ? t("reselect") : data.reason === "tooLong" ? t("choose") :
      transmit.selected ? t("link")+" "+transmit.selected : t("chooseLink");
    $("choose").classList.toggle("primary",reselect || transmit.selected > 0);
    show("share",valid || hidden(data));
    show("save",can("media.export"));
    $("save").disabled = !valid || exporting;
    $("enlarge").disabled = !valid && (!hidden(data) || !data.valid);
    $("enlarge").classList.toggle("reveal",hidden(data) && data.valid);
    $("enlarge").title = t(hidden(data) && data.valid ? "print" : "enlarge");
    $("enlarge").setAttribute("aria-label",$("enlarge").title);
    $("miniMore").disabled = !message.value;
    const warning = reselect ? t("changed") : data.reason === "tooLong" ? overflow(data) :
      data.sensitive ? t("sensitive") : data.warning ? t("suspicious") : "";
    show("warning",!!warning);
    $("warning").textContent = warning;
    if (updating) {
      $("title").textContent = t("pending");
      $("caption").firstElementChild.textContent = "…";
      show("code",false);
      show("dense",false);
    } else if (valid) {
      $("title").textContent = t("scan");
      const caption = PassPayload.destination(data,transmit.options) || (transmit.options.length > 1 ? t("full") : t("text"));
      $("caption").firstElementChild.textContent = caption;
      $("caption").title = t("details") + " · " + data.bytes + " B";
      $("caption").setAttribute("aria-label",caption + " · " + t("details"));
      paintCode();
    } else if (reselect) idle("reselect","changed");
    else if (transmit.error || data.reason === "invalid") idle("error","invalid");
    else if (data.reason === "tooLong") idle("long","short");
    else if (hidden(data)) idle("check","sensitive");
    else if (transmit.pending) idle("pending","appears");
    else idle("empty","appears");
  }
  function drawReceive(data) {
    const got = !photo.busy && photo.results.length > 0;
    $("decoded").classList.toggle("long",data.text.length > 45 || /[\r\n]/.test(data.text));
    show("idle",!got);
    show("decoded",got);
    show("receiveMore",got);
    const tooLong = got && !hidden(data) && data.reason === "tooLong";
    show("receiveWarning",tooLong);
    $("receiveWarning").textContent = tooLong ? t("qrLimit") + " · " + data.bytes + " / " +
      PassPayload.MAX_BYTES + (UI.zh ? " 字节" : " bytes") : "";
    $("decoded").classList.toggle("overLimit",tooLong);
    $("draft").disabled = photo.busy;
    $("draft").lastElementChild.textContent = t(got ? hidden(data) ? "reveal" :
      can("chat.addToDraft") ? "chat" : "sendThis" : photo.hasImage ? "retry" : "picker");
    $("draft").firstElementChild.hidden = !got || !can("chat.addToDraft") || hidden(data);
    if (!got) {
      $("resultText").textContent = "";
      $("host").textContent = "";
    }
    if (got) {
      const privateData = hidden(data);
      $("title").textContent = t(privateData ? "hidden" : data.host ? "found" : "foundText");
      $("host").textContent = privateData ? t("sensitive") : data.host;
      show("host",!!$("host").textContent);
      const value = privateData ? "••••••••" : data.text;
      if ($("resultText").textContent !== value) {
        $("resultText").textContent = value;
        $("resultText").scrollTop = 0;
      }
      $("resultText").classList.toggle("suspect",!!data.warning && !privateData);
      $("resultText").title = data.warning ? t(data.sensitive ? "sensitive" : "suspicious") : "";
      $("selectLink").lastElementChild.textContent = t(privateData ? "reveal" : data.host ? "selectLink" : "selectText");
      show("next",photo.results.length > 1);
      $("next").textContent = (photo.index+1) + " / " + photo.results.length + " →";
      $("next").title = t("next");
      $("draft").disabled = adding || (!privateData && !can("chat.addToDraft") && !data.valid);
    } else if (photo.busy && waiting) idle("waiting","pending");
    else if (photo.busy) idle("ready","pending");
    else if (photo.error === "NO_CODE") idle("noCode","cropHint");
    else if (photo.error === "CANCELLED") idle("stopped","retry");
    else if (photo.error) idle("bad",({IMAGE_FORMAT:"Use a PNG, JPEG or WebP",IMAGE_SIZE:"Use an image up to 12 MiB and 20 MP",
      UNSUPPORTED_DATA:"noBinary",IMAGE_INVALID:"Could not read this image"})[photo.error] || "cropHint");
    else idle("ready","pickHint");
  }
  function render() {
    const send = sendMode();
    const data = info();
    const ready = send ? !!transmit.matrix : !photo.busy && !!photo.results.length;
    machine.dataset.mode = mode;
    machine.classList.toggle("hasText", !!transmit.text);
    machine.classList.toggle("ready",ready);
    $("send").setAttribute("aria-pressed",String(send));
    $("receive").setAttribute("aria-pressed",String(!send));
    show("outbox",send); show("inbox",!send);
    show("sentActions",send); show("receivedActions",!send);
    show(send ? "decoded":"printed",false);
    $("lever").title = t(send ? "lever" : photo.hasImage ? "retry" : "picker");
    $("lever").setAttribute("aria-label",$("lever").title);
    if (send) drawSend(data);
    else drawReceive(data);
    $("title").classList.toggle("tight",!UI.zh && $("title").textContent.length > 16);
    $("status").textContent = $("title").textContent + (send && data.reason === "tooLong" ? " "+overflow(data) : "");
  }
  function resetShare() {
    revealed = undefined;
    reviewItems = undefined;
  }
  function makeCode(force = false) {
    clearTimeout(timer);
    transmit.pending = false;
    transmit.error = false;
    const data = PassPayload.describe(transmit.options[transmit.selected]);
    if (data.valid && !hidden(data)) {
      try { transmit.matrix = PassQR.encode(data.text); }
      catch { transmit.error = true; }
    }
    render();
    if (transmit.matrix && sendMode()) {
      if (force || !transmit.printed) effects.feed();
      transmit.printed = true;
    }
  }
  function invalidate() {
    clearTimeout(timer);
    effects.interruptFeed();
    resetShare();
    revision++;
    transmit.matrix = null;
    $("code").width = $("code").height = 0;
    $("code")._matrix = null;
    $("caption").firstElementChild.textContent = "";
  }
  function change(text,instant=false, preferred) {
    invalidate();
    const id = revision;
    if (text) {
      clearTimeout(undoTimer);
      undoValue = undefined;
      if (!$("notice").querySelector("button").hidden || $("notice").firstElementChild.textContent === t("pressPaste")) {
        $("notice").hidden = true;
      }
    }
    transmit.text = text;
    const links = text.length <= 120000 ? PassPayload.links(text) : [];
    transmit.options = [text,...links.filter(link => link !== text)];
    // Follow the exact chosen address through reordering and edits. A missing
    // link blocks output until a choice is made, including from the toolbar.
    transmit.preferred = text && preferred !== text ? preferred : undefined;
    transmit.selected = transmit.preferred ? transmit.options.indexOf(transmit.preferred) : 0;
    transmit.error = false;
    transmit.pending = Boolean(text.trim());
    if (!transmit.pending) transmit.printed = false;
    if (composing) { render(); return; }
    if (instant || !transmit.pending) return makeCode();
    render();
    timer = setTimeout(() => { if (revision === id) makeCode(); },160);
  }
  function setText(text,preferred) {
    message.value = text;
    change(text,true,preferred);
  }
  function switchMode(next) {
    if (mode === next) return;
    if ($("dialog").open) close();
    clearTimeout(waitTimer);
    waiting = false;
    effects.cancel();
    if (!sendMode()) inbox.cancel();
    resetShare();
    mode = next;
    if (PassPayload.describe(transmit.options[transmit.selected]).sensitive) transmit.matrix = null;
    render();
    effects.decideMode(!sendMode());
  }
  function receiveChanged() {
    if (sendMode()) return;
    clearTimeout(waitTimer);
    waiting = false;
    if (photo.busy) waitTimer = setTimeout(() => {
      if (!sendMode() && photo.busy) { waiting = true; render(); }
    },300);
    const changed = photo.results !== lastResults;
    lastResults = photo.results;
    resetShare();
    render();
    if (photo.busy) effects.search();
    else if (changed && photo.results.length) effects.resolve(true);
    else if (photo.error === "NO_CODE" || photo.error === "DECODER") effects.resolve(false);
    else effects.stopSearch();
  }
  function pasteHint() {
    message.focus();
    message.select();
    notice(t("pressPaste"));
  }
  async function paste() {
    const id = revision;
    if (window.cove || !navigator.clipboard?.readText) return pasteHint();
    try {
      const value = await navigator.clipboard.readText();
      if (id === revision && sendMode() && value) setText(value);
      else if (!value) pasteHint();
    } catch { pasteHint(); }
  }
  function clearText() {
    clearTimeout(undoTimer);
    undoValue = {text:transmit.text, preferred:transmit.preferred};
    setText("");
    const id = revision;
    message.focus();
    notice(t("cleared"),t("undo"),() => {
      if (undoValue && revision === id && sendMode()) setText(undoValue.text,undoValue.preferred);
      undoValue = undefined;
    },5000);
    undoTimer = setTimeout(() => { undoValue = undefined; },5000);
  }
  function edit(selectPart=false) {
    const body = modal(t(selectPart ? "choose":"edit"));
    const editor = el("textarea");
    editor.value = transmit.text;
    const initial = editor.value;
    editor.dir = "auto";
    editor.setAttribute("aria-label",t("label"));
    editor.spellcheck = false;
    const save = () => {
      close();
      if (editor.value !== initial) setText(editor.value,transmit.preferred);
    };
    const row = el("div",undefined,"row");
    const use = btn(t("chooseShort"),() => {
      if (editor.selectionStart === editor.selectionEnd) return;
      const part = editor.value.slice(editor.selectionStart,editor.selectionEnd);
      close(); setText(part);
    });
    const bytes = el("small");
    const update = () => {
      const data = PassPayload.describe(editor.value.slice(editor.selectionStart,editor.selectionEnd) || editor.value);
      bytes.textContent = data.bytes + " / 2,000 " + (UI.zh ? "字节" : "bytes");
      use.disabled = editor.selectionStart === editor.selectionEnd || !data.valid;
    };
    editor.onselect = editor.oninput = editor.onkeyup = editor.onmouseup = update;
    editor.onkeydown = event => {
      if (event.key === "Enter" && (event.metaKey||event.ctrlKey) && !event.isComposing) {
        event.preventDefault();
        save();
      }
    };
    row.append(use,btn(t("done"),save,"key primary"));
    body.append(el("p",t("instruction")),editor,bytes,row);
    editor.focus();
    update();
  }
  function choose() {
    if (transmit.options.length < 2 && transmit.selected >= 0) return edit(true);
    const body = modal(t(transmit.selected < 0 ? "chooseContent" : "chooseLink"));
    if (PassPayload.describe(transmit.text).reason === "tooLong") body.append(btn(t("choose"),() => edit(true)));
    transmit.options.slice(0,100).forEach((text,i) => {
      const item = PassPayload.describe(text);
      const title = i === 0 ? t("full") + (item.sensitive ? " · " + t("sensitive") : "") :
        item.sensitive ? item.host + " · " + t("hidden") : text;
      const pick = btn(title,() => {
        close(); change(transmit.text,true,i ? text : undefined);
      },"key choice");
      pick.setAttribute("aria-pressed",String(i === transmit.selected));
      body.append(pick);
    });
  }
  function reveal() {
    const data = info();
    const body = modal(t("check"));
    body.append(el("p",t("sensitive")),el("small",t("privacy")),btn(t(sendMode()?"print":"reveal"),() => {
      close();
      if (current() !== data.text) return;
      revealed = data.text;
      if (sendMode()) makeCode(true); else render();
    },"key primary"));
  }
  function enlarge() {
    if (hidden(info())) return reveal();
    if (!transmit.matrix) return;
    const data = info();
    const body = UI.zoom(transmit.matrix,t("scan"),data.host || t("text"));
    body.append(el("div",data.text,"original"));
    if (inPanel && can("ui.requestExpand") && innerWidth < 840) {
      const field = body.querySelector(".zoomField");
      bridge.expand().catch(() => {
        if (field.isConnected) {
          body.append(btn(t("moreRoom"),() => bridge.expand().catch(fail)));
        }
      });
    }
  }
  async function save() {
    if (!transmit.matrix || exporting || !sendMode()) return;
    exporting = true;
    $("save").disabled = true;
    try {
      const px = Math.ceil(1024/(transmit.matrix.size+8));
      const canvas = PassQR.draw(transmit.matrix,el("canvas"),px);
      const result = await bridge.exportPNG(canvas);
      if (result?.downloaded) notice(t("download"));
    } catch (err) { fail(err); }
    finally { exporting = false; $("save").disabled = !transmit.matrix; }
  }
  function submitDraft(data) {
    if (adding || current() !== data.text) return;
    close();
    adding = true;
    $("draft").disabled = true;
    bridge.addToDraft(data.text).then(() => notice(t("added")),fail)
      .finally(() => { adding=false; render(); });
  }
  function add() {
    const data = info();
    if (hidden(data)) return reveal();
    const body = modal(t("confirm"));
    body.append(el("div",data.text,"original"),el("small",t("privacy")),btn(t("chat"),() => submitDraft(data),"key primary"));
  }
  // Keep the live editor (including selection, scroll and undo history) mounted
  // beneath this confirmation until the user explicitly accepts the handoff.
  const replacement = $("replaceDialog");
  let incomingText, interruptedEdit;
  function dismissReplacement(restore = true) {
    incomingText = undefined;
    $("incoming").textContent = "";
    replacement.close();
    if (restore && interruptedEdit?.editor.isConnected) {
      const {editor, start, end, direction, top} = interruptedEdit;
      editor.focus({preventScroll:true});
      editor.setSelectionRange(start,end,direction);
      editor.scrollTop = top;
    }
    interruptedEdit = undefined;
  }
  replacement.oncancel = event => { event.preventDefault(); dismissReplacement(); };
  $("replaceCancel").onclick = () => dismissReplacement();
  $("replaceApply").onclick = () => {
    const text = incomingText;
    dismissReplacement(false);
    if (text === undefined) return;
    close();
    switchMode("send");
    setText(text);
  };
  function transfer({ texts, index }) {
    const text = texts[index];
    if (replacement.open) dismissReplacement();
    if (transmit.text === text && sendMode()) return;
    if (!transmit.text && !$("dialog").open) {
      switchMode("send");
      return setText(text);
    }
    incomingText = text;
    const editor = $("dialog").querySelector("textarea");
    if (editor) interruptedEdit = {
      editor, start:editor.selectionStart, end:editor.selectionEnd,
      direction:editor.selectionDirection, top:editor.scrollTop
    };
    $("incoming").textContent = PassPayload.describe(text).sensitive ? t("sensitive") : text;
    replacement.showModal();
  }
  function receiveAction() {
    const data = info();
    if (!photo.results.length) return photo.hasImage ? inbox.retry() : $("pick").click();
    if (hidden(data)) return reveal();
    if (can("chat.addToDraft")) return add();
    transfer({texts:[data.text],index:0});
  }
  function buttonActions(body, data) {
    if (!data.text.trim()) return;
    if (hidden(data)) { body.append(btn(t("reveal"),reveal)); return; }
    const source = el("div",data.text,"original");
    source.tabIndex = 0;
    source.dir = "auto";
    body.append(source);
    if (data.warning) body.append(el("small",t(data.sensitive?"sensitive":"suspicious")));
    if (can("chat.addToDraft")) body.append(btn(t("chat"),add));
    if (can("ui.reviewContext") && data.valid) {
      const choices = sendMode() ? transmit.options : photo.results.map(r=>r.text);
      const candidates = Array.from(new Set([data.text,...choices])).filter(text=>{
        const item = PassPayload.describe(text);
        return item.valid && !hidden(item);
      }).slice(0,12);
      // The menu and Cove's toolbar must read the same set, even if the
      // user closes the host review without attaching any records.
      const selected = new Set(reviewItems ?? [data.text]);
      if (candidates.length > 1) {
        body.append(el("small",t("shared")));
        candidates.forEach(value => {
          const row = el("label",undefined,"candidate");
          const input = el("input");
          input.type = "checkbox";
          input.checked = selected.has(value);
          input.onchange = () => {
            if (input.checked) selected.add(value); else selected.delete(value);
            reviewItems = [...selected];
            syncReview();
          };
          const label = el("span", value);
          label.dir = "auto";
          label.title = value;
          row.append(input,label);
          body.append(row);
        });
      }
      const review = btn(t("review"),() => {
        if (current() !== data.text || !selected.size) return close();
        close();
        bridge.review().catch(fail);
      },"key primary");
      review.id = "review";
      body.append(review);
      function syncReview() {
        review.disabled = !selected.size;
        review.textContent = t("review") + (candidates.length > 1 ? " (" + selected.size + ")" : "");
        for (const input of body.querySelectorAll(".candidate input")) {
          input.disabled = !input.checked && selected.size >= 4;
        }
      }
      syncReview();
    } else if (can("chat.addToDraft")) body.append(el("small",t("help")));
    if (!sendMode() && data.valid) body.append(btn(t("sendThis"),()=>transfer({texts:[data.text],index:0})));
    if (sendMode() && transmit.matrix && !can("media.export")) body.append(el("small",t("unsupported")));
    if (sendMode()) body.append(btn(t("clear"),()=>{ close();clearText(); }));
  }
  function menu(settings) {
    const body = modal(t(settings ? "options" : "share"));
    buttonActions(body,info());
    if (settings) {
      const lang = el("label", t("language"));
      const select = el("select");
      for (const [v,l] of [["en","English"],["zh","简体中文"]]) select.add(new Option(l,v));
      select.value = UI.zh ? "zh":"en";
      select.onchange = () => {
        UI.locale(select.value === "zh");
        message.placeholder = t("placeholder");
        inbox.refresh(); render(); menu(true);
      };
      lang.append(select);
      const reduce = el("label",t("reduce"));
      const check = el("input");
      check.type = "checkbox";
      check.checked = !motion();
      check.disabled = UI.pref.matches;
      check.onchange = () => {
        document.documentElement.dataset.motion = check.checked ? "off" : "on";
        effects.cancel();
      };
      reduce.append(check);
      body.append(lang,reduce,el("small",t("shortcuts")));
    }
    body.append(el("small",t("privacy")));
  }
  function lever() {
    if (sendMode()) {
      if (!transmit.matrix && (!info().valid || hidden(info()))) effects.crank();
      if (transmit.selected < 0) return choose();
      if (hidden(info())) return reveal();
      if (!message.value.trim()) return pasteHint();
      if (info().reason === "tooLong") return choose();
      makeCode(true);
    } else if (photo.hasImage) { effects.crank();inbox.retry(); }
    else { effects.crank(); $("pick").click(); }
  }
  $("send").onclick = () => { switchMode("send"); message.focus({preventScroll:true}); };
  $("receive").onclick = () => switchMode("receive");
  document.querySelector(".switch").onkeydown = e => {
    if (["ArrowLeft","ArrowRight"].includes(e.key)) {
      e.preventDefault(); switchMode(sendMode() ? "receive":"send"); $(mode).focus();
    }
  };
  $("more").onclick = () => menu(true);
  for (const id of ["share","miniMore","receiveMore","caption"]) $(id).onclick = () => menu(false);
  effects.connect(lever);
  $("enlarge").onclick = $("qrArea").onclick = enlarge;
  $("clear").onclick = clearText;
  $("edit").onclick = () => edit();
  $("choose").onclick = choose;
  $("paste").onclick = paste;
  $("save").onclick = save;
  $("draft").onclick = receiveAction;
  $("next").onclick = () => inbox.select((photo.index+1)%photo.results.length);
  $("selectLink").onclick = () => {
    if (hidden(info())) return reveal();
    UI.select($("resultText"));
    clearTimeout(copyTimer);
    const label = $("selectLink").lastElementChild;
    label.textContent = "⌘ C";
    $("status").textContent = t("copy");
    copyTimer = setTimeout(() => {
      if (label.textContent === "⌘ C") label.textContent = t(info().host ? "selectLink" : "selectText");
    },2600);
  };
  message.placeholder = t("placeholder");
  let replacing = false;
  message.onbeforeinput = e => {
    replacing = e.inputType?.startsWith("insert") && message.selectionStart === 0 &&
      message.selectionEnd === message.value.length && !e.isComposing;
  };
  message.oncompositionstart = () => { composing = true; };
  message.oncompositionend = () => { composing = false; change(message.value,false,transmit.preferred); };
  message.oninput = e => {
    const instant = e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop";
    change(message.value,instant,replacing ? undefined : transmit.preferred);
    if (message.value && !instant) effects.writing();
    replacing = false;
  };
  message.onkeydown = e => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !composing) {e.preventDefault(); lever();}
  };
  document.addEventListener("paste",e=>{
    if (e.defaultPrevented || $("dialog").open || replacement.open || !sendMode() || e.target === message || e.clipboardData?.files.length) return;
    const text=e.clipboardData?.getData("text/plain");
    if (text) { e.preventDefault(); message.focus(); setText(text); }
  });
  inbox.init({onChange:receiveChanged,onFile:()=>switchMode("receive"),modal,close,t,notice,motion});
  render();
  let first = true;
  bridge.start({
    onContext(ctx) {
      inPanel = ctx.surface === "panel";
      if (first && ctx.surface === "page") message.focus({preventScroll:true});
      first = false;
      render();
    },
    onInput:transfer,
    onError:fail,
    getItems:() => {
      const data = info();
      if (!data.valid || hidden(data) || (sendMode() && !transmit.matrix)) return [];
      return reviewItems || [data.text];
    }
  });
})();
