(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const host = window.PigeonHost, engine = window.PigeonCompressor;
  const stage = window.PostStage, prefs = stage.prefs, dialog = el("modal");
  let records = [], job, saving, target = null, timer, lastTotal = 0, lastTarget;
  const ok = () => records.filter(item => item.blob);
  const sum = (items, key) => items.reduce((n,item) => n + item[key].size,0);
  const count = n => n + (n === 1 ? " photo" : " photos");
  const limitText = n => n>=1e6 ? n/1e6+" MB" : n/1e3+" KB";
  function size(n) {
    if (n < 1000) return n + " B";
    const v = n >= 1000000 ? n / 1000000 : n / 1000;
    return Number(v.toFixed(v<10?2:1)) + (n>=1000000?" MB":" KB");
  }
  function notice(text,delay=4200,undo) {
    clearTimeout(timer);
    el("notice").hidden = !text;
    el("notice").querySelector("span").textContent = text || "";
    el("undo").hidden=!undo;
    el("undo").textContent=undo ? "Undo" : "";
    el("undo").onclick=undo ? ()=>{notice("");undo();} : null;
    if (text) timer=setTimeout(()=>notice(""),delay);
  }
  let returnToList;
  function panel(id,title) {
    stage.dismissVisitor();
    if (id!=="proof") returnToList=null;
    if (dialog.dataset.panel==="proof" && id!=="proof") Proof.clear();
    for (const section of dialog.querySelectorAll("section")) section.hidden = section.id !== id;
    el("modalTitle").textContent = title;
    el("dialogError").hidden = true;
    dialog.dataset.panel = id;
    stage.silence();
    if (!dialog.open) dialog.showModal();
    else el("close").focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  function close() {
    returnToList=null;
    if(dialog.open) dialog.close();
    Proof.clear();
  }
  // Only dismissing a proof should go back. A successful export or a new
  // drop can close the entire dialog without resurrecting the old receipt.
  function dismiss() {
    if (!returnToList) return close();
    const {item,scrollTop}=returnToList;
    const index=records.indexOf(Proof.current() || item);
    list();
    const rows=el("rows");
    rows.scrollTop=scrollTop;
    const row=rows.children[index];
    if (!row) return;
    row.querySelector(".info")?.focus({preventScroll:true});
    const rect=row.getBoundingClientRect(), view=rows.getBoundingClientRect();
    if (rect.top < view.top || rect.bottom > view.bottom) row.scrollIntoView({block:"nearest"});
  }
  el("close").onclick = dismiss;
  dialog.addEventListener("cancel",event=>{
    if (returnToList) { event.preventDefault();dismiss(); }
  });
  dialog.addEventListener("close",()=>{
    if(dialog.open) return;
    returnToList=null;
    Proof.clear();
    el("rows").replaceChildren();
    el("partRows").replaceChildren();
    el("override").onclick=null;
  });
  dialog.addEventListener("click",event=>{
    const r = dialog.getBoundingClientRect();
    if(event.target===dialog && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)) dismiss();
  });
  const visibleList = () => dialog.open && dialog.dataset.panel==="batch";
  const over = item => item.metTarget===false;
  const larger = item => item.blob.size>item.file.size;
  const failed = () => records.filter(item=>item.error);
  const selected = () => ok().filter(item=>item.selected);
  const allSent = () => records.length>0 && records.every(item=>item.sent);
  const mixedTargets = (includeSaved=true) =>
    records.some(item=>item.blob && (includeSaved || !item.sent) && item.limit!==target);
  const targetName = n => n===null ? "Auto" : limitText(n);
  function missedLimit(items) {
    const limits=new Set(items.filter(over).map(item=>item.limit));
    return limits.size===1 ? targetName([...limits][0]) : "their targets";
  }
  const slip=el("pressSlip"), slipRows=el("slipRows");
  function meter(item) {
    const bar=document.createElement("progress");
    bar.className="photoProgress";
    bar.setAttribute("aria-label","Progress for "+item.name);
    bar.max=1;
    bar.value=item.blob || item.error ? 1 : item.progress || 0;
    bar.classList.toggle("failed",!!item.error);
    return bar;
  }
  function updateMeter(item) {
    const index=records.indexOf(item);
    if (index<0) return;
    const fraction=Math.min(.99,item.progress || 0);
    const percent=Math.floor(fraction*100)+"%";
    if (!slip.hidden) {
      const row=slipRows.children[index];
      row.querySelector("progress").value=fraction;
      row.querySelector("b").textContent=percent;
    }
    if (visibleList()) {
      const row=el("rows").children[index];
      row.querySelector("progress").value=fraction;
      row.querySelector("small").textContent="Compressing · "+percent;
    }
  }
  function renderSlip() {
    if (!job || !job.slow || job.dismissed) {
      if (!slip.hidden) { slip.hidden=true;slipRows.replaceChildren(); }
      return;
    }
    slip.hidden=false;
    el("slipTitle").textContent="Pressing · "+(ok().length+failed().length)+" / "+records.length;
    slipRows.replaceChildren(...records.map(item=>{
      const row=document.createElement("div"), label=document.createElement("label");
      const name=document.createElement("span"), state=document.createElement("b");
      Proof.filename(name,item.name);
      state.textContent=item.error ? "Failed" : item.blob ? (over(item)?"Over limit":item.unchanged?"Kept":size(item.blob.size)) :
        item.working ? Math.floor((item.progress||0)*100)+"%" : "Waiting";
      label.append(name,state);
      row.append(label,meter(item));
      return row;
    }));
    const current=records.findIndex(item=>!item.blob && !item.error);
    if(current>=0 && !job.scrolled) {
      const row=slipRows.children[current];
      slipRows.scrollTop=Math.max(0,row.offsetTop-slipRows.firstElementChild.offsetTop-row.offsetHeight);
    }
  }
  function showSlip() {
    if (!job || job.slow || job.dismissed || document.hidden) return;
    job.slow=true;
    renderSlip();
    stage.effort();
  }
  el("theatre").addEventListener("presswaiting",showSlip);
  el("hideSlip").onclick=()=>{
    if (job) job.dismissed=true;
    renderSlip();
  };
  for(const event of ["wheel","pointerdown","keydown"]) {
    slipRows.addEventListener(event,()=>{if(job) job.scrolled=true;},{passive:true});
  }
  document.addEventListener("visibilitychange",()=>{
    if (!document.hidden && job && performance.now()-job.started>=3500) showSlip();
  });
  let parts = [];
  function pending() {
    // Only the automatic reset after a completed save means "save again".
    // An explicit empty selection must never turn into a full download.
    const items=ok();
    return items.every(item=>item.sent && !item.explicit) ? items : selected();
  }
  // Keep names and part numbers stable if someone closes the dialog mid-export.
  function plan(items) {
    if (parts.length>1) {
      const matches=group=>group.length===items.length && items.every((item,i)=>item===group[i]);
      const remaining=parts.filter(part=>!part.done);
      if (remaining.length && (matches(remaining.flatMap(part=>part.items)) ||
        matches(parts.flatMap(part=>part.items)))) return parts;
    }
    return host.plan(items);
  }
  function describe(item) {
    if (item.error) return item.error;
    if (!item.blob) return item.working ? "Compressing · "+Math.floor((item.progress||0)*100)+"%" : "Waiting";
    const limit=mixedTargets() ? " · "+targetName(item.limit) : "";
    const note = over(item) ? " · Above "+targetName(item.limit)+" ("+item.blob.size.toLocaleString("en-US")+" B)" :
      larger(item) ? " · Larger after conversion" : item.unchanged && item.limit ? " · Already fits" : "";
    const sizes=item.unchanged ? size(item.blob.size)+" · Original kept" : size(item.file.size)+" → "+size(item.blob.size);
    return sizes+note+(over(item)?"":limit);
  }
  function render() {
    const items = ok(), total = items.length, active = records.length>0;
    const working = !!job, errors = failed().length, above = items.filter(over).length;
    const before = sum(items,"file"), after = sum(items,"blob");
    const kept=total>0 && !working && items.every(item=>item.unchanged);
    const fits=kept && !above && items.every(item=>item.limit!==null);
    const detail = kept ? size(after)+" · Original kept" : total ? size(before)+" → "+size(after) : size(sum(records,"file"));
    const saved = items.filter(item=>item.sent).length;
    const sent = total>0 && saved===total;
    const outgoing=pending();
    const mixed=mixedTargets();
    const subset=outgoing.length!==(sent ? total : total-saved) || (!sent && outgoing.some(item=>item.sent));
    const groups=working ? 0 : plan(outgoing).length;
    const grew=items.filter(larger).length;
    const warning=errors || above || grew;
    const status=errors ? (total ? "Partial":"Failed") : above ? "Over" :
      sent ? "Sent" : grew ? "Check" : groups>1 ? groups+" parts" : kept ? "Kept" : "Ready";
    el("app").classList.toggle("active",active);
    el("invite").hidden = active;
    el("summary").hidden = !active;
    const addMore=el("addMore");
    addMore.querySelector("span").hidden=!allSent();
    addMore.title=allSent() ? "Start a new batch" : "Add photos";
    addMore.setAttribute("aria-label",addMore.title);
    const savings = before ? Math.floor((1-after/before)*100) : 0;
    const discount = !working && !warning && savings>0 ? savings+"% less" : "";
    const hint=errors ? errors+" failed" : above ? above+" over limit" : grew ? grew+" larger" :
      subset ? outgoing.length+" selected" : mixed ? "Mixed targets" :
      saved && !sent ? saved+"/"+total+" saved" : kept ? (fits?"Already fits":"No savings") : "";
    el("receipt").classList.toggle("detailState",!working && !!hint);
    el("receiptCount").textContent = working ? "Pressing " + (total+errors) + "/" + records.length :
      errors && total ? total+(sent ? " saved":" done") : count(total || errors);
    el("receiptSavings").textContent = !working && (hint || discount) ? " · "+(hint || discount) : "";
    el("receiptDetail").textContent = detail;
    el("receiptShort").textContent = !working && (hint || discount) || (total && !working ? size(after) : "View details");
    const mark = el("postmark");
    mark.hidden = !active || working || !!saving;
    mark.classList.toggle("sent",sent);
    mark.classList.toggle("kept",kept && !sent && !warning);
    mark.classList.toggle("problem",!!warning);
    mark.classList.toggle("imprint",!prefs.reduce);
    mark.textContent = status;
    el("receipt").setAttribute("aria-label","View photos, " + el("receiptTitle").textContent +
      ", " + detail + (mark.hidden ? "" : ", " + status));
    el("emptyWeight").textContent = working ? size(sum(records,"file")) : total ? size(after) : "0 MB";
    el("qty").textContent = working ? "Pressing…" : above ? above+" over limit" :
      fits ? "Already under limit" : kept ? "Original kept" : count(total);
    el("weight").textContent = size(before || sum(records,"file")) + (total && !kept?" → ":"");
    el("weight").classList.toggle("caution",!!errors || !!above || after>before);
    if(total && !kept) {
      const output = document.createElement("b");
      output.textContent = size(after);
      el("weight").append(output);
    }
    el("readout").setAttribute("aria-label","View photos, " + detail + (above ? ", "+above+" over limit" : ""));
    el("save").hidden = !active || working || !total;
    const action = saving ? "Saving…" : !outgoing.length ? "Select photos" : outgoing.some(over) ? "Review" :
      groups>1 ? "Save parts" : subset ? "Save "+outgoing.length+" of "+total :
      sent ? "Save again" : saved ? "Save rest" : total===1 ? "Save photo" : "Save ZIP";
    el("save").querySelector("span").textContent=action;
    el("save").querySelector("use").setAttribute("href",outgoing.length ? "#i-down" : "#i-photo");
    el("deskSave").setAttribute("aria-label",action);
    el("compare").hidden = !total || working;
    el("cancel").hidden = !working;
    el("progress").hidden = !working;
    for(const button of all("[data-save]")) button.disabled = !!saving || !total || working;
    el("oneSave").disabled=!!saving || !total;
    for(const button of all("[data-target], [data-add], #compare, #offDuty")) button.disabled=!!saving;
    const targetText = mixed ? "Mixed" : targetName(target);
    const compact=targetText.length>9 ? size(target) : targetText;
    el("dialText").textContent=compact;
    el("target").querySelector("b").textContent=compact;
    el("target").title=mixed ? "Mixed targets. New photos use "+targetName(target)+"." : targetText;
    el("target").setAttribute("aria-label","Target per photo, "+el("target").title);
    el("offDuty").hidden = working;
    el("live").textContent=!active || working ? "" : count(total)+" processed. "+saved+" saved. "+above+" above limit. "+errors+" failed.";
    if (visibleList()) list();
    renderSlip();
    if (dialog.open && dialog.dataset.panel==="parts") renderParts();
  }

  function setTarget(n) {
    close();
    if (saving) return;
    const includeSaved=el("includeSaved").checked;
    if (allSent() && !includeSaved) {
      const previous={records,target,parts};
      clearBatch();
      target=n;
      render();
      notice("New batch set to "+targetName(n)+".",6000,()=>restoreBatch(previous));
      return;
    }
    if (n===target && !includeSaved && !mixedTargets(false)) return;
    notice("");
    const rollback=checkpoint();
    stop();
    target=n;
    if (!records.length) { render();return; }
    const preserveSelection=records.some(item=>item.explicit);
    const inputs=[];
    records=records.map(item=>{
      if(item.sent && !includeSaved) return item;
      const next=replacement(item,preserveSelection);
      inputs.push(next);
      return next;
    });
    run(inputs,rollback,true);
  }
  function targets() {
    const hasSaved=records.some(item=>item.sent), include=el("includeSaved");
    el("retargetSaved").hidden=!hasSaved;
    include.checked=false;
    const choices = [["Auto",null],["100 KB",1e5],["500 KB",5e5],["1 MB",1e6],["2 MB",2e6],["5 MB",5e6]];
    el("presets").replaceChildren(...choices.map(([text,n])=>{
      const button = document.createElement("button");
      button.className = "clay";
      button.textContent=text;
      button.onclick=()=>setTarget(n);
      return button;
    }));
    function scope() {
      const mixed=mixedTargets(include.checked);
      el("targetHelp").textContent=hasSaved && !include.checked ?
        (allSent() ? "Choose a size for the next batch, or recompress these saved photos." :
          "Choose a maximum size for unsaved photos only.") :
        mixed ? "New photos use "+targetName(target)+". Choose a size to update all photos." :
        "Choose a maximum size for each photo.";
      all("#presets button").forEach((button,i)=>{
        const current=choices[i][1]===target && !mixed;
        button.classList.toggle("red",current);
        button.setAttribute("aria-pressed",current);
      });
    }
    include.onchange=scope;
    scope();
    el("amount").value=target ? target/(target>=1e6?1e6:1000) : "";
    el("units").value=target && target<1e6 ? "KB":"MB";
    el("limitError").textContent="";
    panel("targetPanel","Target per photo");
  }
  el("exact").onsubmit=e=>{
    e.preventDefault();
    const n = Math.floor(el("amount").valueAsNumber*(el("units").value==="KB"?1e3:1e6)+1e-8);
    if(!Number.isFinite(n) || n<1000 || n>32000000) {
      el("limitError").textContent = "Choose a limit between 1 KB and 32 MB.";
      return;
    }
    setTarget(n);
  };
  for(const button of all("[data-target]")) button.onclick=targets;
  const preferences = window.PigeonPreferences;
  const mix = {mute:false, effects:true, music:false};
  function syncSound() {
    prefs.mute = mix.mute || !mix.effects;
    if (prefs.mute) stage.silence();
    PostRadio.power(mix.music && !mix.mute);
    el("effects").checked = !prefs.mute;
    el("music").checked = PostRadio.enabled;
    const muted = prefs.mute && !PostRadio.enabled;
    el("sound").querySelector("use").setAttribute("href",muted?"#i-muted":"#i-sound");
    el("sound").title=muted?"Unmute":"Mute";
    el("sound").setAttribute("aria-label",el("sound").title);
  }
  function changeSound(changes) {
    Object.assign(mix,changes);
    for (const [key,value] of Object.entries(changes)) preferences.save(key,value);
    syncSound();
  }
  // The speaker restores the previous mix. An individual switch only enables
  // the requested channel, even when the office was previously muted.
  function channel(key,on) {
    // Claim mute as well so a late preferences read cannot silence a new click.
    changeSound({mute:false,...(mix.mute && {effects:false,music:false}),[key]:on});
  }
  el("sound").onclick=()=>{
    if (!mix.music && !mix.effects) changeSound({mute:false,effects:true});
    else changeSound({mute:!mix.mute});
    if (!prefs.mute) stage.sound("ding");
  };
  el("radio").onclick=()=>{
    if (!PostRadio.unlock()) channel("music",!PostRadio.enabled);
    stage.sound("tap",.42);
    if (PostRadio.enabled) stage.tuneIn();
  };
  el("settings").onclick=()=>{
    el("offDuty").hidden=!!job || !el("closed").hidden;
    el("reduce").checked=prefs.reduce;
    el("subtitles").value=prefs.language;
    panel("preferences","Post office settings");
  };
  el("effects").onchange=e=>{
    channel("effects",e.target.checked);
    if (!prefs.mute) stage.sound("ding");
  };
  el("music").onchange=e=>channel("music",e.target.checked);
  function motion(reduce) {
    prefs.motionChoice=true;
    el("reduce").checked=reduce;
    if (prefs.reduce!==reduce) {prefs.reduce=reduce;stage.settle();}
  }
  function language(value) {
    el("subtitles").value=prefs.language=value;
    el("caption").hidden=true;
  }
  el("reduce").onchange=e=>{motion(e.target.checked);preferences.save("reduce",prefs.reduce);};
  el("subtitles").onchange=e=>{language(e.target.value);preferences.save("language",prefs.language);};
  el("subtitles").value=prefs.language;
  syncSound();
  preferences.restore(saved=>{
    for (const key of Object.keys(mix)) if (key in saved) mix[key]=saved[key];
    syncSound();
    if ("reduce" in saved) motion(saved.reduce);
    if ("language" in saved) language(saved.language);
  });
  el("offDuty").onclick=()=>{
    if (job || saving) return;
    const unsaved=ok().filter(item=>!item.sent).length;
    if (!unsaved && !failed().length) { clearBatch(true);return; }
    el("finishNote").textContent=[unsaved ? count(unsaved)+" unsaved" : "", failed().length ? failed().length+" failed" : ""]
      .filter(Boolean).join(", ")+". Finishing clears this batch. Your original photos stay on your device.";
    panel("finish","Finish shift?");
  };
  el("reviewBatch").onclick=()=>list();
  el("discard").onclick=()=>clearBatch(true);

  function compare(item) {
    const items=ok();
    if (!items.length) return;
    returnToList=visibleList() ? {item,scrollTop:el("rows").scrollTop} : null;
    panel("proof","Compare photos");
    Proof.show(items,Math.max(0,items.indexOf(item)),single=>save([single]));
  }
  el("compare").onclick=()=>compare();
  function iconButton(icon,label,action) {
    const button = document.createElement("button");
    button.setAttribute("aria-label",label);
    button.title=label;
    button.innerHTML='<svg><use href="#i-'+icon+'"/></svg>';
    button.onclick=action;
    button.disabled=!!saving;
    return button;
  }
  function selection() {
    const items=selected(), total=ok().length;
    el("selection").hidden=!!job || !total;
    el("selectAll").checked=!!total && items.length===total;
    el("selectAll").indeterminate=!!items.length && items.length<total;
    el("selectionCount").textContent=items.length+" of "+total+" selected";
    el("unsaved").hidden=!ok().some(item=>item.sent);
    el("saveList").hidden=!!job || !total;
    el("saveList").disabled=!!saving || !items.length;
    const groups=plan(items).length;
    el("saveList").textContent=saving ? "Saving…" : items.some(over) ? "Review limit" :
      groups>1 ? "Save "+groups+" parts" : "Save selected";
  }
  function selectWhere(predicate) {
    for (const item of ok()) {
      item.selected=predicate(item);
      item.explicit=true;
    }
    render();
  }
  el("selectAll").onchange=e=>selectWhere(()=>e.target.checked);
  el("unsaved").onclick=()=>selectWhere(item=>!item.sent);
  el("saveList").onclick=()=>save(selected());

  function list() {
    if(!records.length) return;
    const rows=el("rows");
    const focused=document.activeElement;
    const row=focused.closest(".item");
    const index=Array.from(rows.children).indexOf(row);
    const column=row ? Array.from(row.querySelectorAll("input,button")).indexOf(focused) : -1;
    if (!visibleList()) panel("batch",count(records.length));
    el("modalTitle").textContent=count(records.length);
    rows.replaceChildren(...records.map(item=>{
      const row=document.createElement("div");
      row.className="item";
      if(item.blob && !job) {
        const label=document.createElement("label"), box=document.createElement("input");
        box.type="checkbox";
        box.checked=!!item.selected;
        box.setAttribute("aria-label","Select "+item.name);
        box.onchange=()=>{item.selected=box.checked;item.explicit=true;render();};
        label.append(box);
        row.append(label);
      }
      if(item.blob) {
        // Reserve the slot so a late preview never moves the controls.
        const thumb=new Image();
        if(item.thumb) thumb.src=item.thumb;
        else thumb.style.visibility="hidden";
        thumb.alt="";
        row.append(thumb);
      }
      const info=document.createElement(item.blob?"button":"div");
      info.className="info";
      const name=document.createElement("strong"), detail=document.createElement("small");
      Proof.filename(name,item.name);
      detail.textContent=describe(item);
      if (item.error || over(item) || (item.blob && larger(item))) detail.className="problem";
      info.append(name,detail);
      if (job) info.append(meter(item));
      row.append(info);
      if(item.blob) {
        info.onclick=()=>compare(item);
        const status=document.createElement("span");
        status.className="state"+(item.sent?" saved":"");
        status.textContent=item.sent ? "Saved" : "Unsaved";
        info.append(status);
        row.append(iconButton("down","Save "+item.name,()=>save([item])));
      }
      if(!job) row.append(iconButton("close","Remove "+item.name,()=>{
        if (records.length===1) {clearBatch();return;}
        records=records.filter(r=>r!==item);
        parts=[];
        const remaining=ok();
        if (!remaining.length) stage.street();
        else if (!allSent()) stage.showResults(outcome(remaining));
        notice("");updatePrints();render();
      }));
      return row;
    }));
    if (index>=0) {
      const next=rows.children[Math.min(index,records.length-1)].querySelectorAll("input,button");
      (next[column] || next[next.length-1] || el("close")).focus({preventScroll:true});
    }
    const warning=el("batchWarning");
    warning.hidden=!!job || !ok().some(over);
    warning.textContent=warning.hidden ? "" : "Some photos exceed "+missedLimit(ok())+". Deselect them or choose a larger target.";
    el("retry").hidden=!!job || !failed().length;
    el("retry").disabled=el("clear").disabled=!!saving;
    el("clear").textContent=job?"Cancel":"New batch";
    selection();
  }
  for(const button of all("[data-list]")) button.onclick=list;

  function renderParts() {
    const saved=parts.filter(part=>part.done).length;
    el("partsNote").textContent=saved+" of "+parts.length+" saved. Save each part separately to stay within 96 MiB per download.";
    el("partRows").replaceChildren(...parts.map((part,i)=>{
      const row=document.createElement("div"), label=document.createElement("strong");
      const detail=document.createElement("small"), button=document.createElement("button");
      row.className="part";
      label.textContent="Part "+(i+1)+" · "+count(part.items.length);
      detail.textContent=(part.bytes/1048576).toFixed(1)+" MiB · "+(part.files.length>1 ? "ZIP" : part.name.split(".").pop().toUpperCase());
      label.append(detail);
      const done=part.done;
      button.textContent=done?"Saved":saving?.part===part?"Saving…":"Save";
      button.className=done?"clay":"clay red";
      button.title=part.name;
      button.disabled=!!saving || done;
      button.onclick=()=>download(part);
      row.append(label,button);
      return row;
    }));
    if (!saving) el("partRows").querySelector("button:enabled")?.focus({preventScroll:true});
  }
  function save(items) {
    if(saving || !items.length) return;
    if(items.some(over)) {
      const missed=items.filter(over);
      panel("aboveLimit","Above target");
      el("limitNote").textContent=missed.length+" of "+items.length+" above "+missedLimit(missed)+
        ". The largest result is "+Math.max(...missed.map(item=>item.blob.size)).toLocaleString("en-US")+" bytes. Save this selection anyway?";
      el("reviewLimit").onclick=()=>list();
      el("override").onclick=()=>exportItems(items);
      return;
    }
    exportItems(items);
  }
  function exportItems(items) {
    const groups=plan(items);
    if(groups.length===1) {download(groups[0]);return;}
    parts=groups;
    panel("parts","Save in "+parts.length+" parts");
    renderParts();
  }
  function saveError(message) {
    if(dialog.open) {
      el("dialogError").hidden=false;
      el("dialogError").textContent=message;
    } else notice(message,6500);
  }
  async function download(part) {
    if(saving) return;
    stage.dismissVisitor();
    // The host's download confirmation may stay open longer than the jump.
    const early=stage.beforeLanding();
    const repeat=part.items.every(item=>item.sent);
    const task=saving={controller:new AbortController(),part};
    const {signal}=task.controller;
    notice("");
    el("dialogError").hidden=true;
    render();
    try {
      const {downloaded}=await host.savePart(part,{signal});
      if(saving!==task) return;
      if(!downloaded) {saveError("Download cancelled. Your photos are still here.");return;}
      for (const item of part.items) { item.sent=true;item.selected=false;item.explicit=false; }
      const allSaved=ok().every(item=>item.sent);
      if (allSaved && !selected().length) {
        for (const item of ok()) item.explicit=false;
      }
      part.done=true;
      const moreParts=parts.includes(part) && parts.some(p=>!p.done);
      if(!moreParts && !visibleList()) close();
      if(!job && !moreParts && allSaved && !failed().length) {
        close();
        stage.deliver(early,repeat);
      }
      if (!moreParts && parts.includes(part)) parts=[];
      if(!dialog.open && job) notice("Download started. Compression continues.",2000);
      else if(!allSaved && !dialog.open) notice("Download started. "+count(ok().filter(item=>!item.sent).length)+" left to save.",2300);
    } catch(error) {
      if(!signal.aborted) saveError(error.message);
    } finally {
      if (saving===task) {saving=null;render();}
    }
  }
  for(const button of all("[data-save]")) button.onclick=()=>{
    const items=pending();
    if(items.length) save(items);
    else list();
  };

  // Only tiny downsampled previews live on the counter. The proof view loads
  // the selected pair on demand and clears them on close.
  // A completed photo may outlive its queue through Cancel, rollback or Undo.
  async function thumbnail(item) {
    let image;
    try {
      image=await createImageBitmap(item.blob,{resizeWidth:168,resizeHeight:168,resizeQuality:"low"});
      const canvas=document.createElement("canvas");
      const scale=160/Math.max(item.width,item.height);
      canvas.width=Math.max(1,Math.round(item.width*scale));
      canvas.height=Math.max(1,Math.round(item.height*scale));
      const context=canvas.getContext("2d");
      // Flatten only the tiny JPEG preview. The proof and export keep the PNG's alpha.
      if (item.blob.type==="image/png") {
        context.fillStyle="#f6ead5";
        context.fillRect(0,0,canvas.width,canvas.height);
        context.fillStyle="#d7c3a6";
        for(let y=0;y<canvas.height;y+=16) {
          for(let x=y%32;x<canvas.width;x+=32) context.fillRect(x,y,16,16);
        }
      }
      context.drawImage(image,0,0,canvas.width,canvas.height);
      item.thumb=canvas.toDataURL("image/jpeg",.85);
      const index=records.indexOf(item);
      if(index<0) return;
      updatePrints();
      if(visibleList()) {
        const thumb=el("rows").children[index]?.querySelector("img");
        if(thumb) {
          thumb.src=item.thumb;
          thumb.style.visibility="";
        }
      }
    } catch { /* An unavailable thumbnail does not affect the result. */ }
    finally { image?.close(); }
  }
  function updatePrints() {
    const images=records.filter(r=>r.thumb);
    all("#thumbnails img").forEach((img,i)=>{
      const item=images[2-i];
      if(item) img.src=item.thumb;
      else img.removeAttribute("src");
      img.hidden=!item;
    });
    [el("thumbnail"),...all(".prints img")].forEach((img,i)=>{
      const photo=images[Math.max(0,i-1)];
      if(photo) img.src=photo.thumb;
      else img.removeAttribute("src");
      img.hidden=!photo;
    });
  }
  function stop() {
    clearTimeout(job?.slipTimer);
    job?.controller.abort();
    saving?.controller.abort();
    saving=null;
    job=null;
  }
  function clearBatch(finish=false) {
    if (saving) return;
    const previous={records,target,parts};
    close();stop();notice("");
    records=[];parts=[];lastTotal=0;
    updatePrints();
    if(finish) stage.closeShop();
    else stage.street();
    render();
    if(!finish && previous.records.some(item=>!item.sent)) {
      notice("Batch cleared.",6000,()=>restoreBatch(previous));
    }
  }
  // Keep the last committed version of each photo across nested changes.
  // New completed work and successful retries belong to the batch as well.
  function checkpoint(keepWaiting=false) {
    const previous=job?.rollback;
    const kept=new Map(previous?.records.map(item=>[item.key,item]));
    for(const item of records) {
      const old=kept.get(item.key);
      if(old?.blob || (old && !item.blob)) continue;
      if(item.blob || item.error) kept.set(item.key,item);
      else if(keepWaiting) kept.set(item.key,{...item,working:false,error:"Interrupted. Retry this photo."});
    }
    return {records:[...kept.values()],target:previous ? previous.target : target,parts:previous?.parts || parts};
  }
  function restoreBatch(snapshot) {
    target=snapshot.target;
    records=snapshot.records;
    parts=snapshot.parts;
    lastTarget=target;
    lastTotal=records.length;
    updatePrints();
    if(ok().length) stage.showResults(outcome(ok()));
    else stage.street();
    render();
  }
  function cancel({keepWaiting=false}={}) {
    if (!job) return;
    const {rollback}=job;
    const snapshot=checkpoint(keepWaiting);
    close();stop();
    restoreBatch(snapshot);
    if (!keepWaiting) stage.cancelled();
    notice(rollback?.records.length ? "Stopped. Previous results restored." :
      records.length ? "Stopped. Kept "+count(records.length)+"." : "Compression cancelled.");
  }
  el("clear").onclick=()=>job?cancel():clearBatch();
  el("cancel").onclick=cancel;
  el("retry").onclick=()=>{
    const inputs=failed();
    if(job || saving || !inputs.length) return;
    close();notice("");
    const rollback={records,target,parts};
    const retry=[];
    records=records.map(item=>{
      if(!item.error) return item;
      const next=replacement(item);
      retry.push(next);
      return next;
    });
    run(retry,rollback);
  };

  const entry=file=>({file,key:Symbol(),name:file.name,selected:true,limit:target});
  const replacement=(item,explicit=item.explicit)=>({...entry(item.file),key:item.key,explicit,
    selected:explicit ? item.selected : true});
  function start(files) {
    if (!files.length) return;
    if (saving) {saveError("Finish saving before adding photos.");return;}
    const retained=job ? records : records.filter(item=>!item.sent);
    if(retained.length+files.length>host.limits.count) {
      saveError("Each batch holds up to 36 photos. Save or remove some photos first.");
      return;
    }
    close();notice("");
    const inputs=files.map(entry);
    records=retained.concat(inputs);
    if(job) {
      job.inputs.push(...inputs);
      lastTotal=records.length;
      el("incoming").textContent=size(sum(job.inputs,"file"));
      render();
      return;
    }
    run(inputs);
  }

  // Judge the new work only. Earlier results may still be on the receipt.
  function outcome(inputs) {
    if (inputs.some(over)) return "over";
    if (inputs.some(larger)) return "larger";
    if (inputs.every(item=>item.unchanged)) return inputs.every(item=>item.limit!==null) ? "fits" : "tight";
    const ratio=sum(inputs,"blob")/sum(inputs,"file");
    if (ratio<=0.1) return "record";
    return ratio>=0.95 ? "slight" : "normal";
  }

  // One worker owns the queue. Appending extends the current loop without
  // restarting the scene. A replacement keeps the last committed batch intact.
  async function run(inputs,rollback,retarget=false) {
    const task=job={controller:new AbortController(),inputs,rollback,started:performance.now()};
    const {signal}=task.controller;
    parts=[];
    const heavy=inputs.length>=5 || inputs.some(item=>item.file.size>=4000000);
    el("incoming").textContent=size(sum(inputs,"file"));
    stage.progress(0);
    stage.intake(inputs.length,heavy,lastTotal>0 && lastTarget===target,retarget);
    // A still or interrupted performance has no final exposure to signal the wait.
    task.slipTimer=setTimeout(showSlip,prefs.reduce ? 3500 : 11500);
    el("progress").value=0;
    lastTotal=records.length;lastTarget=target;
    updatePrints();render();
    for (const [index,item] of inputs.entries()) {
      item.working=true;
      const onProgress=f=>{
        if(signal.aborted) return;
        item.progress=f;
        updateMeter(item);
        el("progress").value=(index+f)/inputs.length;
        stage.progress(el("progress").value);
      };
      try {
        const result=await engine.compress(item.file,{targetBytes:target,signal,onProgress});
        if(signal.aborted) return;
        if (result.blob.size>host.limits.each) throw new Error("Above 32 MiB. Choose a smaller target.");
        Object.assign(item,result);
        thumbnail(item);
      } catch(error) {
        if(signal.aborted) return;
        item.error=error.message || "Could not compress this photo.";
        if(rollback?.records.some(previous=>previous.key===item.key && previous.blob)) {
          cancel({keepWaiting:true});
          notice("Could not change target. Previous results restored. "+item.error,6800);
          return;
        }
      }
      item.working=false;
      if(index<inputs.length-1) render();
    }
    if(signal.aborted) return;
    clearTimeout(task.slipTimer);
    job=null;
    const ready=ok(), errors=failed(), above=ready.filter(over).length;
    if(!ready.length) stage.street();
    else if(errors.length) stage.showResults(outcome(ready));
    else stage.results(outcome(inputs));
    render();
    if (errors.length) {
      notice(errors.length+" failed. "+errors[0].error,6800);
    } else if(above) notice(above+" of "+ready.length+" above the limit. Check the batch for details.");
    else if(ready.some(larger)) notice("WebP conversion increased file size. Check the batch for details.");
    else if(ready.length && !mixedTargets() && ready.every(item=>item.unchanged)) notice(target ?
      "Already within "+limitText(target)+". Choose a smaller target to shrink further." :
      "Auto found no smaller copy. Original kept. Try a smaller target.",4800);
  }
  const picker=el("files");
  let pickedAt;
  for(const button of all("[data-add]")) button.onclick=()=>{
    stage.dismissVisitor();
    pickedAt=performance.now();
    picker.click();
  };
  // Unpatched Mac windows return Cancel immediately without showing the picker.
  // Keep drag-and-drop available and never delay the original user gesture.
  picker.addEventListener("cancel",()=>{
    if (performance.now()-pickedAt<500 && host.legacyMacWindow?.() && el("undo").hidden) {
      notice("Drag photos here from Finder, or choose Open in browser above to select files.",8500);
    }
  });
  picker.onchange=()=>{const files=Array.from(picker.files);picker.value="";start(files);};
  let dragDepth=0;
  const dragging=e=>e.dataTransfer?.types.includes("Files");
  document.addEventListener("dragenter",e=>{
    if (!dragging(e)) return;
    if (!dragDepth) stage.dismissVisitor();
    e.preventDefault();
    dragDepth++;
    el("drop").hidden=false;
  });
  document.addEventListener("dragover",e=>{if(dragging(e)){e.preventDefault();e.dataTransfer.dropEffect="copy";}});
  document.addEventListener("dragleave",()=>{dragDepth=Math.max(0,dragDepth-1);if(!dragDepth) el("drop").hidden=true;});
  document.addEventListener("drop",e=>{
    e.preventDefault();dragDepth=0;el("drop").hidden=true;
    start(Array.from(e.dataTransfer.files));
  });
  document.addEventListener("paste",e=>{
    if(e.target.matches("input,select")) return;
    const photos=Array.from(e.clipboardData.files).filter(file=>file.type.startsWith("image/"));
    if(photos.length) { e.preventDefault(); start(photos); }
  });
  updatePrints();render();
})();
