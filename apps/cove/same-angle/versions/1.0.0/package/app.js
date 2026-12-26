(async () => {
  const A = Angle;
  const $ = id => document.getElementById(id);
  const context = () => cove.ui.getContext();
  const editable = () => !context().readOnly && (!context().phone || context().connected && context().phoneCanEdit);
  const report = (text, error = false) => {
    $("status").textContent = text;
    $("status").classList.toggle("error", error);
  };
  let room = "Kitchen", index = 0, spots = [], missing = new Set(), images = new Map();
  let working, dirty = false, busy = false, needsCheck = false, reference, disconnected = false;
  const row = () => spots[index];
  const current = () => !dirty && row()?.revision > 0;
  function access() {
    const writable = editable() && !disconnected;
    const photo = writable && cove.supports("camera.capture") && cove.supports("media.put");
    const both = working?.visits.every(frame => frame && images.has(frame.id));
    $("save").disabled = !writable || !dirty || needsCheck && !$("confirm").checked;
    $("decision").disabled = !both;
    $("verify").hidden = !needsCheck;
    $("reset").disabled = !dirty;
    $("chat").hidden = !cove.supports("ui.reviewContext");
    $("chat").disabled = !current();
    $("photos").hidden = $("sheet").hidden = !cove.supports("media.export");
    $("photos").disabled = $("sheet").disabled = dirty || !spots.some(s => s.revision);
    for (let n=0; n<2; n++) {
      $("take"+n).disabled = !photo || n === 1 && !images.has(working?.visits[0]?.id);
      $("date"+n).disabled = !working?.visits[n] || !writable;
    }
    $("captureHint").textContent = !writable ? "Saving requires a connection and editing access. Refresh after reconnecting."
      : !photo ? "Camera access is unavailable. Check permissions or open this copy on the Mac."
      : reference && context().cameraReference ? "The earlier frame will guide the live camera. Picker photos skip alignment. Save to Mac separately."
      : "Review the first frame before your return shot. Check dates before saving. Retakes keep earlier originals.";
  }
  function run(fn) {
    return async () => {
      if (busy) return;
      busy = true;
      $("studio").disabled = $("room").disabled = $("reload").disabled = true;
      try { await fn(); }
      catch {
        report("Could not complete this step. Check permissions and the connection. Refresh saved records before retrying.", true);
      } finally {
        busy = false;
        $("studio").disabled = $("room").disabled = !working;
        $("reload").disabled = false;
        if (working) access();
      }
    };
  }
  function touch(date = false) {
    dirty = true;
    if (date) { needsCheck = true; $("confirm").checked = false; }
    report("Preview only · Save to Mac to keep this observation.");
    access();
  }
  function list() {
    const progress = A.progress(spots, missing);
    $("progress").textContent = progress.count + "/6 reviewed";
    $("meter").value = progress.count;
    $("remaining").textContent = (6-progress.count) + " open · " + progress.unresolved + " marked unclear.";
    $("spots").replaceChildren();
    $("jump").replaceChildren();
    spots.forEach((s, n) => {
      const status = A.status(s, missing);
      const btn = document.createElement("button");
      const badge = document.createElement("b");
      badge.textContent = String(n+1);
      const label = document.createElement("span");
      label.textContent = s.name;
      const caption = document.createElement("small");
      caption.textContent = status;
      label.append(caption);
      btn.append(badge,label);
      btn.className = status === "Unclear" || status === "Retake needed" ? "open" : A.reviewed(status) ? "ok" : "";
      btn.setAttribute("aria-pressed",String(n === index));
      btn.onclick = run(async () => {
        if (n !== index && await canLeave()) edit(n);
      });
      $("spots").append(btn);
      $("jump").append(new Option((n+1) + ". " + s.name + " · " + status, n));
    });
    $("jump").value = String(index);
  }
  async function decode(url) {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }
  function guide(image) {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 640 / Math.max(image.width, image.height));
    const w = canvas.width = Math.max(1, Math.round(image.width*scale));
    const h = canvas.height = Math.max(1, Math.round(image.height*scale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image,0,0,w,h);
    return {width:w, height:h, pixels:ctx.getImageData(0,0,w,h).data, opacity:32};
  }
  function reveal(value) {
    $("slider").value = value;
    $("divider").style.left = value + "%";
    $("after").style.clipPath = "inset(0 0 0 " + value + "%)";
  }
  function renderFrames() {
    const [a,b] = working.visits.map(v => images.get(v?.id));
    reference = a ? guide(a) : undefined;
    $("sketch").hidden = $("empty").hidden = !!(a || b);
    $("empty").textContent = index ? "Frame the detail" : "Start with the whole room";
    $("compare").hidden = $("divider").hidden = !(a && b);
    [a,b].forEach((image,n) => {
      const img = $(n ? "after" : "before");
      img.hidden = !image;
      if (image) img.src = image.src;
      else img.removeAttribute("src");
      const visit = working.visits[n];
      $("date"+n).value = visit?.date || "";
      $("take"+n).textContent = (image ? "Retake" : "Take") + (n ? " later photo" : " first photo");
    });
    reveal(a && b ? 50 : 0);
    access();
  }
  function edit(n) {
    index = n;
    working = structuredClone(row());
    dirty = needsCheck = $("confirm").checked = false;
    for (const key of [...images.keys()]) if (key.startsWith("draft-")) images.delete(key);
    $("name").value = working.name;
    $("note").value = working.note;
    $("decision").value = working.decision;
    $("index").textContent = "SPOT " + (index+1) + " OF 6";
    list();
    renderFrames();
    report(working.name + " · " + A.status(working, missing));
  }
  async function read(roomName) {
    return A.plan(roomName, await cove.sql.query("SELECT slot,data,revision FROM spots WHERE room=? ORDER BY slot", [roomName]));
  }
  async function inspect(rows) {
    const empty = new Set();
    const loaded = new Map();
    for (const s of rows) for (const f of s.visits) {
      if (!f || loaded.has(f.id)) continue;
      const file = cove.supports("media.get") && await cove.media.get({id:f.id});
      if (file) loaded.set(f.id,await decode(file.dataUrl));
      else empty.add(f.id);
    }
    return {loaded,empty};
  }
  async function openRoom(next, n = 0) {
    const rows = await read(next);
    const {loaded,empty} = await inspect(rows);
    room = next;
    $("room").value = next;
    spots = rows;
    images = loaded;
    missing = empty;
    disconnected = false;
    edit(n);
  }
  async function canLeave() {
    if (!dirty) return true;
    if (!cove.supports("ui.confirm")) { report("Save or discard edits first.",true); return false; }
    return (await cove.ui.confirm({title:"Discard unsaved edits?", message:"Pending photos and edits to this spot will be lost. Saved records stay on the Mac."})).confirmed;
  }
  async function capture(n) {
    const options = {count:1};
    if (n && reference && context().cameraReference) options.reference = reference;
    const result = await cove.camera.capture(options);
    if (!result) return report("Camera canceled. Your observation is unchanged.");
    const photo = await decode(result.photos[0].dataUrl);
    if (photo.src === images.get(working.visits[1-n]?.id)?.src) return report("Use a distinct photo for each visit.", true);
    const key = "draft-" + n;
    images.set(key,photo);
    working.visits[n] = {id:key,date:A.today()};
    working.decision = $("decision").value = "";
    renderFrames();
    touch(true);
  }
  async function save() {
    if (!editable() || disconnected || !dirty || needsCheck && !$("confirm").checked) return;
    const data = structuredClone(working);
    data.note = data.note.trim();
    data.name = data.name.trim();
    const issue = A.validate(data,missing);
    if (issue) return report(issue,true);
    const fresh = (await read(room))[index];
    if (fresh.revision !== data.revision) return report("This spot changed on another screen. Refresh before editing.", true);
    for (const [n,visit] of data.visits.entries()) {
      if (!visit?.id.startsWith("draft-")) continue;
      const old = row().visits[n];
      const {id} = await cove.media.put({dataUrl:images.get(visit.id).src});
      if (old && old.id !== id && !missing.has(old.id)) data.previous.push({...old,visit:n});
      visit.id = id;
    }
    const check = A.validate(data,missing);
    if (check) return report(check,true);
    const params = [JSON.stringify(data),Date.now(),room,index];
    const result = data.revision ? await cove.sql.execute("UPDATE spots SET data=?,changed=?,revision=revision+1 WHERE room=? AND slot=? AND revision=?", [...params,data.revision])
      : await cove.sql.execute("INSERT INTO spots(data,changed,room,slot,revision) VALUES(?,?,?,?,1)", params);
    if (result.changes !== 1) return report("This spot changed. Refresh before saving again.",true);
    await openRoom(room, index);
    report("Saved on Mac · " + A.status(row(),missing));
  }
  function sheet(rows, source, absent) {
    const pages = [];
    const progress = A.progress(rows,absent);
    for (let offset=0; offset<rows.length; offset+=3) {
      const canvas = document.createElement("canvas");
      const w = canvas.width = 1190, h = canvas.height = 1684;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0,0,w,h);
      ctx.fillStyle = "#17574e";
      ctx.font = "bold 44px Georgia,serif";
      ctx.fillText(room + " · Condition sheet",55,77);
      ctx.font = "24px system-ui";
      ctx.fillText("Same Angle  /  " + A.today() + "  /  " + progress.count + " of 6 reviewed  /  " + progress.unresolved + " unclear",55,126);
      rows.slice(offset,offset+3).forEach((s,n) => {
        const y = 175 + n*470;
        ctx.fillStyle = "#173b36";
        ctx.font = "bold 27px system-ui";
        ctx.fillText((s.slot+1) + "   " + s.name,55,y+24,720);
        ctx.fillStyle = "#914210";
        ctx.fillText(A.status(s,absent),810,y+24,320);
        ctx.font = "22px system-ui";
        s.visits.forEach((f,k) => {
          const x = 55 + 550*k;
          ctx.fillStyle = "#f1f4f2";
          ctx.fillRect(x,y+40,530,254);
          const im = source.get(f?.id);
          ctx.fillStyle = "#2e4341";
          if (im) {
            const ratio = Math.min(530/im.width,254/im.height);
            ctx.drawImage(im,x+(530-im.width*ratio)/2,y+40+(254-im.height*ratio)/2,im.width*ratio,im.height*ratio);
          } else ctx.fillText(f ? "Photo missing" : "No shot saved", x+30,y+171);
          ctx.fillText((k ? "Later" : "First") + "   " + (f?.date || "—"),x,y+324);
        });
        const text = Array.from(s.note.replace(/\s+/gu," "));
        for(let j=0; j<4 && text.length; j++) ctx.fillText(text.splice(0,48).join(""),55,y+354+j*25,1080);
      });
      ctx.font = "21px system-ui";
      ctx.fillStyle = "#536662";
      ctx.fillText("Observer notes and dates   /   Page " + (1+offset/3) + " of 2",55,1630);
      pages.push({w,h,image: atob(canvas.toDataURL("image/jpeg",.9).split(",")[1])});
    }
    return "data:application/pdf;base64," + btoa(A.pdf(pages));
  }
  async function exportRoom(pdf) {
    const saved = await read(room);
    const {loaded, empty} = await inspect(saved);
    let payload;
    if (pdf) payload = {name:room+"-condition.pdf",dataUrl:sheet(saved,loaded,empty)};
    else {
      const files = [];
      for (const s of saved) {
        const all = [...s.visits,...s.previous];
        for (const [n,f] of all.entries()) {
          if (!f) continue;
          const dataUrl = loaded.get(f.id)?.src || (await cove.media.get({id:f.id}))?.dataUrl;
          if (!dataUrl) return report("Some originals are missing. Review the condition sheet and restore missing photos first.",true);
          const suffix = n < 2 ? (n ? "later" : "first") : "retake-" + n;
          files.push({name: (s.slot+1) + "-" + suffix + "-" + f.date + ".jpg", dataUrl});
        }
      }
      if (!files.length) return report("Save at least one photograph first.", true);
      payload = {name:room+"-photos.zip",files};
    }
    const result = await cove.media.export(payload);
    report(result.downloaded ? "Download started. Check the exported file." : "Export canceled.");
  }
  $("room").onchange = run(async () => {
    const next = $("room").value;
    $("room").value = room;
    if (await canLeave()) await openRoom(next);
  });
  $("jump").onchange = run(async () => {
    const next = Number($("jump").value);
    $("jump").value = index;
    if (await canLeave()) edit(next);
  });
  for (const n of [0,1]) {
    $("take"+n).onclick = run(() => capture(n));
    $("date"+n).oninput = () => { working.visits[n].date = $("date"+n).value; touch(true); };
  }
  for (const field of ["note","name","decision"]) $(field).oninput = () => { working[field] = $(field).value; touch(); };
  $("confirm").onchange = access;
  $("save").onclick = run(save);
  $("reset").onclick = () => edit(index);
  $("reload").onclick = run(async () => { if (await canLeave()) await openRoom(room,index); });
  $("slider").oninput = () => reveal($("slider").value);
  $("first").onclick = () => reveal(100);
  $("last").onclick = () => reveal(0);
  $("sheet").onclick = run(() => exportRoom(true));
  $("photos").onclick = run(() => exportRoom(false));
  $("chat").onclick = run(() => cove.ui.reviewContext());
  try {
    await cove.ready;
    if (!context().phone) await cove.sql.migrate(A.migration);
    cove.actions.register("library.resume", async () => {
      const [latest] = await cove.sql.query("SELECT room FROM spots ORDER BY changed DESC LIMIT 1");
      if (!latest) return { text:"Start with a wide shot, then a detail." };
      const saved = await read(latest.room);
      const { empty } = await inspect(saved);
      const summary = A.progress(saved,empty);
      return {text: latest.room + " · " + summary.count + "/6 reviewed · " + summary.unresolved + " unclear."};
    });
    cove.actions.register("spot.review", async () => {
      if (!current()) return {text:"Select one saved spot to review."};
      const item = row();
      const fresh = (await read(item.room))[item.slot];
      if (fresh.revision !== item.revision) return {text:"Refresh this spot before review."};
      const { empty } = await inspect([item]);
      return {items:[{label:item.room + " · " + item.name,content:A.describe(item,empty)}]};
    });
    cove.ui.onContextChange(ctx => {
      if (ctx.phone && !ctx.connected) disconnected = true;
      if (!busy && working) access();
    });
    const [latest] = await cove.sql.query("SELECT room,slot FROM spots ORDER BY changed DESC LIMIT 1");
    await run(() => openRoom(latest?.room || room, latest?.slot || 0))();
  } catch { report("Open this copy on Mac and check permissions before reconnecting.", true); }
})();
