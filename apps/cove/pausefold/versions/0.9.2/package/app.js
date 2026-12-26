(async () => {
  "use strict";
  if(globalThis.cove) await PauseSettings.ready;
  const $ = id => document.getElementById(id);
  const Audio = PauseAudio, Host = PauseHost;
  const t = PauseLocale.t;
  const local = globalThis.PauseBrowser;
  const MIN = 200;
  const clamp = (n, low, high) => Math.min(high,Math.max(low,n));
  const pad = n => String(n).padStart(2,"0");
  const msText = ms => (ms/1000).toFixed(ms%10 ? 3:2);
  const secText = n => Number(n.toFixed(3)).toString();
  const art = PauseWave.create($("art"),showScene);
  const icons = {
    check:"M21.5 12a9.5 9.5 0 1 1-19 0a9.5 9.5 0 1 1 19 0 M7.5 12l3 3 6-6",
    clock:"M21.5 12a9.5 9.5 0 1 1-19 0a9.5 9.5 0 1 1 19 0 M12 6v6l4 2",
    edit:"m3 21 5-1 13-13-4-4L4 16z M14 6l4 4",
    down:"m5 9 7 7 7-7", arrow:"M2 12h19M14 5l7 7-7 7",
    left:"m15 6-6 6 6 6",right:"m9 6 6 6-6 6",
    menu:"M3 6h18M3 12h18M3 18h18",
    folder:"M2 6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z M3 10h18",
    wave:"M2 11v3m4-8v12m4-15v18m4-14v10m4-8v6m4-4v2",
    filter:"M3 6h7m4 0h7M3 12h2m4 0h12M3 18h12m4 0h2 M10 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M5 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
    video:"M3 5h13v14H3z M16 10l5-3v10l-5-3",
    download:"M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4",
    share:"M4 6h16v12H9l-5 3z M8 10h8m-8 4h5",
    reset:"M4 10a8 8 0 1 1 2 8M4 4v6h6",
    info:"M21.5 12a9.5 9.5 0 1 1-19 0a9.5 9.5 0 1 1 19 0 M12 11v6 M12 7v.3",
    back:"m12 5-7 7 7 7m7-14-7 7 7 7",
    listen:"M3 15v-3a9 9 0 0 1 18 0v3M3 13h4v7H5a2 2 0 0 1-2-2Zm18 0h-4v7h2a2 2 0 0 0 2-2Z",
    openlock:"M5 11h14v10H5z M8 11V7a4 4 0 0 1 7.9-1.1 M12 15v2",
    lock:"M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2",
    drag:"M-4 12h32m-26-6-6 6 6 6M22 6l6 6-6 6",
    undo:"M9 5 3 11l6 6m-6-6h12a6 6 0 0 1 0 12H9",
    play:"M5 2 22 12 5 22Z",pause:"M5 3h4v18H5zM15 3h4v18h-4z",
  };
  function icon(node, name) {
    node.dataset.icon=name;
    node.setAttribute("aria-hidden","true");
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox",name==="drag"?"-6 0 36 24":"0 0 24 24");
    const p=document.createElementNS(svg.namespaceURI,"path");
    p.setAttribute("d",icons[name]);
    if (name==="play" || name==="pause") p.setAttribute("fill","currentColor");
    svg.append(p); node.replaceChildren(svg);
  }
  document.querySelectorAll("[data-icon]").forEach(i=>icon(i,i.dataset.icon));

  let clip, edit, capMs, target, selected, protectedSet, profile, maxMs;
  let pace="", automatic=new Set(), queue=null, reviewing=false, inspect=false, speechReview="";
  let warnings=new Map(), transitions=[], priority=[];
  const lengths={natural:680,tight:320};
  let history=[], redo=[], dragging=null, editedAudio=null, noticeTimer, scheduled=0;
  let ctx=null, source=null, playingOriginal=false, playFrom=0, playUntil=0, started=0, position=0, tick=0;
  let selection=null, request=null, handoff=null;
  const track=$("track"), brush=track.getContext("2d"), overview=document.createElement("canvas");
  const thumb=$("thumb");
  const short = matchMedia("(max-width:640px)");
  const maxFileBytes = 64*1024*1024;
  const purposes=["","Open","Analyze","Edit pauses","Apply cuts","Listen","Export"];
  PauseScenes.scenes.forEach((name,i)=>{
    if(!i)return;
    const button=document.createElement("button");
    button.dataset.scene=String(i);
    const num=document.createElement("span"),label=document.createTextNode(""),detail=document.createElement("small");
    num.textContent=pad(i);
    const localize=()=>{
      label.data=t(name);
      detail.textContent=t(purposes[i]);
    };
    localize();
    PauseLocale.onChange(localize);
    button.append(num,label,detail);
    button.onclick=()=>{
      stop();
      art.scene(i,{restart:i===4||i===6});
      $("scenePick").focus();
    };
    $("sceneList").append(button);
  });
  function showScene(n,touring){
    $("instrument").dataset.scene=String(n);
    $("sceneNo").textContent=pad(n);
    $("sceneName").textContent=t(PauseScenes.scenes[n]);
    $("editPauses").hidden=n===3||touring;
    $("playAll").setAttribute("aria-pressed",String(touring));
    $("playAll").querySelector("span").textContent=t(touring?"Stop":"Play all");
    icon($("playAll").querySelector("i"),touring?"pause":"play");
    for(const button of $("sceneList").children)
      button.setAttribute("aria-pressed",String(Number(button.dataset.scene)===n));
  }
  $("editPauses").onclick=()=>{stop();art.scene(3)};
  $("playAll").onclick=()=>{stop();art.tour()};
  $("speech").addEventListener("close",()=>{if(art.current()===2)art.scene(3)});

  let notice;
  function clearNotice() {
    clearTimeout(noticeTimer);
    notice=null;
    $("notice").hidden=true;
    $("notice").textContent="";
  }
  function notify(key,timeout=4200,...args) {
    clearTimeout(noticeTimer);
    notice=()=>t(key,...args);
    $("notice").textContent=notice();
    $("notice").hidden=false;
    noticeTimer=setTimeout(clearNotice,timeout);
  }
  function time(seconds) {
    const ms=Math.round(seconds*1000);
    return pad(Math.floor(ms/60000))+":"+pad(Math.floor(ms/1000)%60);
  }
  function showTime(el, frames) {
    const ms=Math.ceil(frames*1000/clip.rate);
    const seconds=ms/1000;
    const remainder=ms%1000;
    el.textContent=time(seconds);
    if (remainder) {
      const small=document.createElement("small");
      small.textContent=msText(remainder).slice(1);
      el.append(small);
    }
  }
  function state() {
    return {capMs,target,selected,pace,wordCuts:clip.wordCuts,report:clip.report,kept:[...protectedSet],automatic:[...automatic]};
  }
  function commit(old) {
    if (JSON.stringify(state())===JSON.stringify(old)) return;
    history.push(old);
    if (history.length>100) history.shift();
    redo=[];
  }
  function change(fn) {
    stop();
    art.scene(3);
    clearNotice();
    const old=state();
    fn();
    commit(old);
    playingOriginal=false;
    position=0;
    update();
  }
  function restore(old) {
    clearNotice();
    stop(); position=0;
    art.scene(3);
    ({capMs,target,selected,pace}=old);
    clip.wordCuts=old.wordCuts;clip.report=old.report;
    automatic=new Set(old.automatic);
    protectedSet=new Set(old.kept);
    playingOriginal=false;
    update();
  }
  function undo(back=true) {
    const from=back?history:redo;
    if (!from.length) return;
    (back?redo:history).push(state());
    restore(from.pop());
  }
  function fittedCap(){
    const {frames,gaps}=PauseSpeech.timing(clip);
    return Audio.fit(frames,clip.rate,gaps,target,protectedSet,MIN);
  }
  function fit() {
    capMs=target && clip.gaps.length ? fittedCap() : maxMs;
  }
  // Presets never override a manually locked pause. Only Natural adds
  // precautionary locks. Releasing one explicitly keeps it released.
  function setPace(name) {
    for (const i of automatic) protectedSet.delete(i);
    automatic.clear();
    pace=name;
    if(name==="natural") clip.assessments.forEach(({reason},index)=>{
      if (reason && !protectedSet.has(index)) {
        automatic.add(index);
        protectedSet.add(index);
      }
    });
    if (lengths[name]) {
      target=null;
      capMs=Math.min(maxMs,lengths[name]);
    }
  }
  for (const name of Object.keys(lengths)) {
    $(name).onclick=()=>{
      change(()=>setPace(name));
      if(automatic.size) notify(automatic.size===1?"Kept {0} possible sound at original length.":"Kept {0} possible sounds at original length.",4200,automatic.size);
    };
  }
  function chooseClip(channels,rate,name,{demo=false,processed=false,gaps=Audio.detect(channels,rate)}={}) {
    const frames=channels[0].length;
    const env=PauseWave.peaks(channels,rate);
    stop();
    clearNotice();
    clip={name,frames,rate,channels,gaps,demo,processed,env,wordCuts:[],report:null,assessments:Audio.assess(channels,rate,gaps)};
    pace="";automatic.clear();
    selected=demo?7:0; protectedSet=new Set();
    maxMs=gaps.reduce((n,g)=>Math.max(n,Math.ceil((g.end-g.start)*1000/rate)),MIN);
    capMs=maxMs; target=null; history=[];redo=[]; position=0; playingOriginal=false;
    const preset=demo?"fit":PauseSettings.pacing();
    if (gaps.length && preset!=="original") {
      history.push(state());
      if (demo) {target=60;pace="fit";fit()}
      else setPace(preset);
    }
    clipLabels();
    $("filename").textContent=name;
    $("sample").hidden=!demo;
    $("openLabel").hidden=!demo;
    $("measure").hidden=$("gapTools").hidden=!gaps.length;
    profile=null;
    $("empty").hidden=!!gaps.length;
    thumb.setAttribute("aria-valuemax",maxMs);
    art.scene(demo?1:2,{stay:demo||$("speech").open?0:3.65});
    drawOverview();
    update();
  }
  function clipLabels(){
    const {processed,channels,rate,demo,name}=clip;
    $("original").querySelector("span").textContent=t(processed?"Denoised":"Original");
    $("original").title=t(processed?"Listen before trimming pauses":"Listen to the original");
    $("saveFormat").textContent=t("16-bit · {0} kHz · {1}",rate/1000,t(channels.length===1?"Mono":"Stereo"));
    $("file").setAttribute("aria-label",t(demo?"Open recording. Demo loaded from {0}":"Choose a recording. {0}",name));
    $("file").title=t("{0} · Choose a recording",name);
  }
  function demo() {
    const {rate,gaps,pcm}=PauseDemo;
    const raw=atob(pcm);
    const samples=new Float32Array(raw.length/2);
    for(let i=0;i<samples.length;i++) {
      const word=raw.charCodeAt(i*2) | (raw.charCodeAt(i*2+1)<<8);
      samples[i]=((word<<16)>>16)/32768;
    }
    chooseClip([samples],rate,"Voice intro.wav",{demo:true,gaps});
  }

  function indexCuts() {
    warnings.clear();
    let removed=0;
    transitions=edit.cuts.map(({start,end,index})=>{
      if(index<0){
        const join=start-removed;
        removed+=end-start;
        // Contiguous approved words form one audible join.
        let i=-index-1;
        const words=[];
        while(i<clip.wordCuts.length&&clip.wordCuts[i].end<=end)words.push(clip.wordCuts[i++].text);
        const phrase=words.join(" ");
        return {index,join,retained:0,word:true,phrase,score:.1};
      }
      const gap=clip.gaps[index], length=gap.end-gap.start;
      const join=start-removed, retained=length-(end-start);
      removed+=end-start;
      const item=clip.assessments[index];
      const short=retained<clip.rate*.30, heavy=(end-start)/length>=.8;
      const reason=item.reason||(short?"Short join":heavy?"Large cut":"");
      if (reason) warnings.set(index,reason);
      return {index,join,retained,score:item.score||(short ? .3 : heavy ? .2 : 0)};
    });
    priority=transitions.slice().sort((a,b)=>b.score-a.score||a.join-b.join);
  }
  function status() {
    const over=target && edit.frames>target*clip.rate;
    $("limit").classList.toggle("over",!!over);
    $("limit").setAttribute("aria-label",target ? t(over?"Over {0} second limit. Change limit":"Within {0} second limit. Change limit",target):t("Fit to a time limit"));
    $("deadline").textContent=target ? t("Fit · {0} s",secText(target)) : t("Fit");
    for (const name of ["natural","tight","fit"]){
      const el=$(name==="fit"?"limit":name);
      el.setAttribute("aria-pressed",String(pace===name));
      if (name!=="fit") el.disabled=!clip.gaps.length;
    }
    $("limit").title=over?t("Above the limit by {0} s. Edit limit.",secText((edit.frames/clip.rate)-target)):t("Set a duration limit");
    icon($("limitIcon"),!target||over?"clock":"check");
    showTime($("before"),clip.frames);
    showTime($("after"),edit.frames);
    const count=priority.length;
    const words=$("words").querySelector("small");
    words.hidden=!clip.wordCuts.length;
    words.textContent=clip.wordCuts.length;
    $("words").title=clip.wordCuts.length?t("{0} speech cuts. Review or restore words.",clip.wordCuts.length):t("Review fillers and repeated phrases");
    const saved=secText(edit.removed/clip.rate);
    const flagged=warnings.size ? t("{0} flagged",warnings.size)+" · " : "";
    $("review").disabled=!count;
    $("review").hidden=!count;
    $("review").classList.toggle("flagged",!!warnings.size);
    $("review").title=t(warnings.size?"Listen to flagged joins first, then the rest":"Listen to just the edited joins");
    $("hint").textContent=over ? t("{0} s over limit",secText(Math.ceil(1000*(edit.frames/clip.rate-target))/1000)) :
      edit.removed ? flagged+t("{0} s shorter",saved) : t(clip.gaps.length?"No cuts":"Original length");
    $("undo").disabled=!history.length;
    $("reset").disabled=maxMs===capMs&&!target&&!protectedSet.size&&!clip.wordCuts.length;
    $("cap").textContent=t("{0} s",msText(capMs));
    thumb.setAttribute("aria-valuenow",capMs);
    thumb.setAttribute("aria-valuetext",t("{0} milliseconds",capMs));
    $("gapIndex").textContent=pad(selected+1)+" / "+pad(clip.gaps.length);
    $("prev").disabled=$("next").disabled=clip.gaps.length<=1;
    const keep=protectedSet.has(selected);
    const g=clip.gaps[selected], reason=warnings.get(selected);
    $("kept").hidden=!g;
    if(g){
      const length=g.end-g.start;
      const cut=edit.cuts.find(c=>c.index===selected);
      const remaining=length-(cut?cut.end-cut.start:0);
      const duration=n=>t("{0} s",secText(n/clip.rate));
      const tag=automatic.has(selected)?t(clip.assessments[selected].reason)+" · "+t("Kept"):
        keep?t("Kept"):reason?"! "+t(reason):cut?"":t("Unchanged");
      $("kept").textContent=(tag?tag+" · ":"")+duration(length)+(cut?" → "+duration(remaining):"");
      $("kept").className=keep?"locked":reason?"warn":"";
    }
    const label=t(keep?"Allow trimming this pause":"Keep this pause");
    $("protect").title=label;
    $("protect").setAttribute("aria-label",label);
    $("protect").setAttribute("aria-pressed",String(keep));
    icon($("protect").querySelector("i"),keep?"lock":"openlock");
    playingUI();
  }
  // Logarithmic zoom keeps sub-second pauses editable even in takes with long silences.
  const fraction = n => Math.log(n/MIN)/Math.log(Math.max(MIN+1,maxMs)/MIN);
  const capAt = f => clamp(Math.round(MIN*Math.pow(maxMs/MIN,clamp(f,0,1))/10)*10,MIN,maxMs);
  function geometry() {
    const small=short.matches;
    return small?{start:.258,min:.275,span:.354}:{start:.45,min:.135,span:.305};
  }
  function draw() {
    scheduled=0;
    const {start,min,span}=geometry();
    const end=start+min+span*fraction(capMs);
    const inst=$("instrument");
    inst.style.setProperty("--begin",start*100+"%");
    inst.style.setProperty("--end",end*100+"%");
    inst.style.setProperty("--center",(start+end)*50+"%");
    const ruler=$("ruler");
    const step=[50,100,200,250,500,1000,2000,5000,10000,30000,60000,120000].find(n=>capMs<=n*6)||300000;
    ruler.replaceChildren();
    for(let i=step;i<capMs;i+=step){
      const t=document.createElement("span"); t.style.left=(i/capMs)*100+"%";ruler.append(t);
    }
    art(start,end,profile,short.matches,{
      selected,gap:selection,rate:clip.rate,dragging:!!dragging,kept:protectedSet.has(selected),
      warning:warnings.has(selected),tightness:selection&&!protectedSet.has(selected)?
        clamp(1-capMs*clip.rate/1000/(selection.end-selection.start),0,1):0,
    });
    drawTrack();
  }
  function update() {
    edit=PauseSpeech.combine(Audio.plan(clip.frames,clip.rate,clip.gaps,capMs,protectedSet),clip.wordCuts,clip.frames);
    indexCuts();
    editedAudio=null;
    if (selection!==clip.gaps[selected] || !profile) {
      selection=clip.gaps[selected];
      profile=PauseWave.profile(clip.env,selection,clip.rate);
    }
    status();
    if (Host.hosted&&!dragging) Host.setSummary(Host.summary({...PauseSpeech.timing(clip),rate:clip.rate,sourceFrames:clip.frames,capMs,protectedSet,targetSeconds:target}));
    if (!scheduled) scheduled=requestAnimationFrame(draw);
  }
  function focusGap(index) {
    if (!clip.gaps.length) return;
    clearNotice();
    const listen=!!source&&inspect;
    stop(); position=0;
    art.scene(3);
    selected=(index+clip.gaps.length)%clip.gaps.length;
    update();
    if(listen) $("audition").click();
  }
  function toggleProtection() {
    const rest=queue?.slice();
    change(()=>{
      automatic.delete(selected);
      if (protectedSet.has(selected)) protectedSet.delete(selected);
      else protectedSet.add(selected);
    });
    if (rest?.length) {reviewNext(rest);return}
    notify(protectedSet.has(selected)?"Kept at original length. Other pauses still follow the cap.":"Pause follows the cap again.");
  }
  $("prev").onclick=()=>focusGap(selected-1);
  $("next").onclick=()=>focusGap(selected+1);
  $("protect").onclick=toggleProtection;
  $("undo").onclick=()=>undo();
  $("reset").onclick=()=>change(()=>{protectedSet.clear();automatic.clear();clip.wordCuts=[];pace="";capMs=maxMs;target=null});

  $("ruler").onpointerdown=e=>{
    if (e.button===0 && !dragging) thumb.onpointerdown(e);
  };
  thumb.onpointerdown=e=>{
    if (e.button!==0||dragging) return;
    clearNotice();
    stop(); position=0; playingOriginal=false;
    art.scene(3,{instant:true});
    playingUI();drawTrack();
    thumb.setPointerCapture(e.pointerId);
    const {span}=geometry();
    dragging={id:e.pointerId,x:e.clientX,start:fraction(capMs),width:$("instrument").clientWidth*span,old:state(),
      fit:target?fittedCap():null};
    $("editor").classList.add("dragging");
    if (!scheduled) scheduled=requestAnimationFrame(draw);
  };
  thumb.onpointermove=e=>{
    if (e.pointerId!==dragging?.id) return;
    const f=dragging.start+(e.clientX-dragging.x)/dragging.width;
    let n=capAt(f);
    if (target && dragging.fit!==null && Math.abs(f-fraction(dragging.fit))*dragging.width<3) n=dragging.fit;
    if (f>=1) n=maxMs;
    if (f<=0) n=MIN;
    if (n!==capMs) {pace="";capMs=n;update()}
  };
  function finishDrag(cancel) {
    if (!dragging) return;
    const {old}=dragging;
    dragging=null;
    $("editor").classList.remove("dragging");
    if (cancel) restore(old);
    else {commit(old);update()}
  }
  thumb.onpointerup=()=>finishDrag(false);
  thumb.onlostpointercapture=thumb.onpointerup;
  thumb.onpointercancel=()=>finishDrag(true);
  thumb.onkeydown=e=>{
    const step=e.shiftKey?100:e.altKey?1:10;
    const n={ArrowRight:capMs+step,ArrowUp:capMs+step,ArrowLeft:capMs-step,ArrowDown:capMs-step,
      Home:MIN,End:maxMs,PageUp:capMs+100,PageDown:capMs-100}[e.key];
    if (n==null) return;
    e.preventDefault();
    change(()=>{pace="";capMs=clamp(n,MIN,maxMs)});
  };

  // Keep the timeline in source time so selecting different edits never
  // moves the pause markers. Only the playback head skips removed frames.
  function outputFrame(original) {
    let result=original;
    for (const cut of edit.cuts) {
      if (cut.start>=original) break;
      result-=Math.min(original,cut.end)-cut.start;
    }
    return result;
  }
  function sourceFrame(output) {
    let result=output;
    for(const cut of edit.cuts){
      if (result<cut.start) break;
      result+=cut.end-cut.start;
    }
    return result;
  }
  function drawOverview() {
    const w=track.clientWidth, h=track.clientHeight;
    const d=Math.min(devicePixelRatio||1,2);
    overview.width=track.width=Math.round(w*d);
    overview.height=track.height=Math.round(h*d);
    const g=overview.getContext("2d");
    g.scale(d,d); g.fillStyle="#8491a2";
    const p=clip.env.values;
    for(let x=0;x<w;x++){
      let v=0;
      for(let j=Math.floor(x*p.length/w);j<Math.ceil((x+1)*p.length/w);j++) v=Math.max(v,p[j]||0);
      const height=Math.max(1.5,v*h*.85);
      g.fillRect(x,(h-height)/2,1.1,height);
    }
  }
  function drawTrack() {
    const w=track.width,h=track.height,d=Math.min(devicePixelRatio||1,2);
    brush.clearRect(0,0,w,h);
    brush.drawImage(overview,0,0);
    const x=f=>w*f/clip.frames;
    for(let i=0;i<clip.gaps.length;i++) {
      const g=clip.gaps[i],start=x(g.start),end=x(g.end);
      const active=i===selected;
      if(warnings.has(i)){
        const mid=(start+end)/2;
        brush.fillStyle="#ff8868";
        brush.beginPath();
        brush.moveTo(mid-3*d,h*.12);brush.lineTo(mid+3*d,h*.12);brush.lineTo(mid,h*.12+5*d);
        brush.fill();
      }
      brush.fillStyle=warnings.has(i)?"#ff896a":protectedSet.has(i)?"#ffc273":active?"#fff":"#cce4ff65";
      brush.fillRect(start,h*.5-d,end-start,2*d);
      if (active || protectedSet.has(i)){
        brush.fillRect(start,h*.28,d*1.5,h*.44);
        brush.fillRect(end,h*.28,d*1.5,h*.44);
      }
    }
    for(const {start,end} of clip.wordCuts){
      const left=x(start),size=Math.max(2*d,x(end)-left);
      brush.fillStyle="#ffbd6928";brush.fillRect(left,0,size,h);
      brush.fillStyle="#ffcd7c";brush.fillRect(left,h*.9,size,2*d);
    }
    if (source||position>0) {
      const head=x(playingOriginal?position:sourceFrame(position));
      brush.fillStyle="#c8e5ff";
      brush.fillRect(head,0,1.6*d,h);
      brush.fillStyle="#c7e5ff27";brush.fillRect(0,0,head,h);
    }
    track.setAttribute("aria-valuemax",secText((playingOriginal?clip.frames:edit.frames)/clip.rate));
    track.setAttribute("aria-valuenow",secText(position/clip.rate));
    $("elapsed").hidden=!(source||position);
    $("elapsed").textContent=t(playingOriginal?(clip.processed?"Denoised":"Original"):"Edited")+" · "+time(position/clip.rate);
  }
  function playingUI() {
    $("instrument").classList.toggle("listen",!!source);
    $("instrument").classList.toggle("inspect",!!source&&inspect&&!speechReview);
    $("passage").hidden=!speechReview;
    if(speechReview)$("passage").textContent=t("Removed “{0}”",speechReview);
    $("review").setAttribute("aria-pressed",String(reviewing));
    const n=priority.length;
    $("review").querySelector("span").textContent=reviewing?t("Stop review"):t(n===1?"Review {0} cut":"Review {0} cuts",n);
    if(reviewing) $("hint").textContent=t("Cut {0} of {1}",n-queue.length,n)+" · "+t(speechReview?"Edit in Words":"Lock to keep");
    $("original").setAttribute("aria-pressed",String(playingOriginal));
    $("edited").setAttribute("aria-pressed",String(!playingOriginal));
    $("preview").querySelector("span").textContent=t(source?"Pause":"Preview");
    icon($("preview").querySelector("i"),source?"pause":"play");
  }
  // Read the PCM at the audio clock, including cut joins. A bounded window makes
  // seeks immediate and keeps the analysis outside the playback and recording paths.
  function pulseAt(channels,rate,frame,from=0,until=channels[0].length) {
    const start=Math.max(from,frame-Math.ceil(rate*.032));
    const end=Math.min(until,frame+Math.ceil(rate*.012));
    const bassMix=1-Math.exp(-2*Math.PI*280/rate);
    const bodyMix=1-Math.exp(-2*Math.PI*2200/rate);
    let energy=0,low=0,high=0;
    for (const channel of channels) {
      // Sum power independently so opposite-polarity stereo never cancels out.
      let bass=channel[start],body=bass;
      for (let i=start;i<end;i++) {
        const sample=channel[i];
        bass+=bassMix*(sample-bass);
        const treble=sample-body;
        body+=bodyMix*treble;
        energy+=sample*sample;
        low+=bass*bass;
        high+=treble*treble;
      }
    }
    const count=Math.max(1,(end-start)*channels.length);
    const level=power=>Math.min(1,Math.log1p(50*Math.sqrt(power/count))/Math.log(21));
    // The camera reaches the junction on the sample actually being heard.
    // Only edited audio has a splice. Original playback travels continuously.
    let nearest=null, distance=Infinity;
    if(!(source&&playingOriginal)) {
      for(const item of transitions){
        const offset=(frame-item.join)/rate;
        if(Math.abs(offset)<Math.abs(distance)) {nearest=item;distance=offset}
        if(offset<0) break;
      }
    }
    const atJoin=nearest && Math.abs(distance)<.95;
    const caption=$("passage");
    caption.hidden=!source||(!speechReview&&(inspect||!atJoin));
    if (!caption.hidden&&!speechReview) {
      const label=nearest.word?t("Removed “{0}”",nearest.phrase):t("Pause {0} · {1} s",pad(nearest.index+1),secText(nearest.retained/rate));
      if(caption.textContent!==label) caption.textContent=label;
    }
    art.pulse(level(energy),frame/rate,level(low),level(high*2),frame/channels[0].length,
      distance,nearest?warnings.has(nearest.index):false,!!nearest?.word,!!nearest);
  }
  const resetPulse=()=>art.pulse(0,0,0,0,-1);
  function updateHead() {
    if (!source) return;
    position=Math.min(playUntil,playFrom+Math.floor(Math.max(0,ctx.currentTime-started)*clip.rate));
    pulseAt(playingOriginal?clip.channels:samples(),clip.rate,position,playFrom,playUntil);
    drawTrack();tick=requestAnimationFrame(updateHead);
  }
  function stop() {
    cancelAnimationFrame(tick);
    const wasReview=reviewing;
    reviewing=inspect=false;
    speechReview="";
    queue=null;
    if (!source) return;
    art.scene(3);
    resetPulse();
    source.onended=null;
    source.stop();source.disconnect();source=null;
    if(wasReview) status();else playingUI();
    drawTrack();
  }
  function samples() {
    if (!editedAudio) editedAudio=edit.removed?Audio.render(clip.channels,clip.rate,edit):clip.channels;
    return editedAudio;
  }
  function play(original=false,from=0,end,rest=null,phrase="") {
    stop();
    speechReview=phrase;
    inspect=end!=null;
    reviewing=rest!==null;
    queue=rest;
    try {
      ctx ||= new AudioContext();
      ctx.resume().catch(()=>notify("Click Preview again to enable audio."));
      const data=original?clip.channels:samples();
      const size=data[0].length;
      playFrom=from>=size?0:Math.max(0,Math.floor(from));
      playUntil=Math.floor(Math.min(end??size,size));
      const buffer=ctx.createBuffer(data.length,playUntil-playFrom,clip.rate);
      data.forEach((channel,i)=>buffer.copyToChannel(channel.subarray(playFrom,playUntil),i));
      if (inspect) {
        // No boundary clicks when skipping between non-adjacent excerpts.
        const fade=Math.min(Math.floor(.006*clip.rate),Math.floor(buffer.length/2));
        for(let i=0;i<data.length;i++) {
          const ch=buffer.getChannelData(i);
          for(let j=0;j<fade;j++) {ch[j]*=j/fade;ch[ch.length-j-1]*=j/fade}
        }
      }
      playingOriginal=original;
      source=ctx.createBufferSource();
      source.buffer=buffer;source.connect(ctx.destination);
      started=ctx.currentTime;source.start();
      art.scene(5);
      source.onended=()=>{
        source.disconnect();source=null;position=0;
        resetPulse();
        cancelAnimationFrame(tick);
        if (queue?.length) {reviewNext(queue);return}
        art.scene(3);
        const finished=reviewing;
        queue=null;reviewing=inspect=false;speechReview="";
        status();drawTrack();
        if(finished) notify("Review complete. Your edit is ready to preview.",2500);
      };
      playingUI();updateHead();
    } catch {
      queue=null;reviewing=inspect=false;speechReview="";source=null;status();notify("Cannot play this recording. Try a shorter WAV file.");
    }
  }
  function togglePlayback() {
    if (source) stop();
    else play(playingOriginal,position);
  }
  function compare(original) {
    if (source && playingOriginal===original) { stop();return; }
    const pos=playingOriginal?position:sourceFrame(position);
    play(original,original?pos:outputFrame(pos));
  }
  $("preview").onclick=togglePlayback;
  $("original").onclick=()=>compare(true);
  $("edited").onclick=()=>compare(false);
  function reviewNext(indices) {
    const [i,...rest]=indices;
    const item=transitions.find(t=>t.index===i);
    if(!item) return;
    if(item.word){
      const reach=clip.rate*1.25;
      play(false,item.join-reach,item.join+reach,rest,item.phrase);
      return;
    }
    selected=i;
    selection=clip.gaps[i];
    profile=PauseWave.profile(clip.env,selection,clip.rate);
    status();
    if(!scheduled) scheduled=requestAnimationFrame(draw);
    // Preserve real speech on both sides without playing unrelated passages.
    const reach=clip.rate*1.02+item.retained/2;
    play(false,item.join-reach,item.join+reach,rest);
  }
  $("review").onclick=()=>{
    if(reviewing) {stop();return}
    stop();
    if(priority.length) reviewNext(priority.map(t=>t.index));
  };
  $("audition").onclick=()=>{
    if(source&&inspect) {stop();return}
    const {start,end}=clip.gaps[selected];
    play(false,outputFrame(start)-clip.rate*1.35,outputFrame(end)+clip.rate*1.35);
  };
  function seek(original) {
    const active=!!source;
    stop();
    position=playingOriginal?original:outputFrame(original);
    if (active) play(playingOriginal,position);
    else {art.scene(3);drawTrack()}
  }
  track.onpointerdown=e=>{
    const rect=track.getBoundingClientRect();
    const x=clamp((e.clientX-rect.left)/rect.width,0,1);
    const frame=Math.floor(clip.frames*x);
    let nearest=-1, distance=Infinity;
    clip.gaps.forEach(({start,end},i)=>{
      const dx=Math.max(start-frame,frame-end,0);
      if(dx<distance) {distance=dx;nearest=i}
    });
    if (distance*rect.width/clip.frames<5) {
      selected=nearest;update();
      seek(Math.max(0,clip.gaps[selected].start-clip.rate));
    } else seek(frame);
  };
  track.onkeydown=e=>{
    const current=playingOriginal?position:sourceFrame(position);
    const dest={ArrowLeft:current-clip.rate,ArrowRight:current+clip.rate,Home:0,End:clip.frames-1}[e.key];
    if (dest==null) return;
    e.preventDefault();
    seek(clamp(dest,0,clip.frames-1));
  };

  function dialog(title,description,accept,fn,field) {
    $("durations").hidden=!field?.presets;
    $("title").textContent=t(title);
    $("description").textContent=description;
    $("field").hidden=!field;$("input").disabled=!field;
    if(field){
      $("field").querySelector("span").textContent=field.label;
      Object.assign($("input"),{min:field.min,max:field.max,step:field.step??.001,value:field.value});
    }
    $("accept").textContent=t(accept);
    $("dismiss").hidden=!fn;
    $("accept").onclick=()=>{
      if (field&&!$("input").reportValidity()) return;
      const n=$("input").valueAsNumber;
      $("dialog").close();fn?.(n);
    };
    $("dialog").showModal();
    if (field) {$("input").focus();$("input").select()}
  }
  $("input").onkeydown=e=>{
    if(e.key==="Enter") {e.preventDefault();$("accept").click()}
  };
  $("dismiss").onclick=()=>$("dialog").close();
  $("amount").onclick=()=>dialog("Cap for all unlocked pauses",t("Shorten eligible pauses to this length. Shorter and locked pauses stay intact."),"Apply",
    value=>change(()=>{pace="";capMs=Math.round(value*1000)}),
    {label:t("Seconds (0.20 to {0})",msText(maxMs)),min:.2,max:maxMs/1000,value:capMs/1000});
  $("limit").onclick=()=>{
    const locks=new Set([...protectedSet].filter(i=>!automatic.has(i)));
    const {frames,gaps}=PauseSpeech.timing(clip);
    const shortest=Audio.plan(frames,clip.rate,gaps,MIN,locks);
    dialog("Fit to a time limit",[
      t("Keep the longest pauses that fit without speeding up speech."),
      automatic.size?t("Only manual locks carry over from Natural."):"",
      t("Shortest available edit is {0} s.",secText(Math.ceil(shortest.frames*1000/clip.rate)/1000))
    ].filter(Boolean).join(" "),"Fit recording",n=>{
      change(()=>{setPace("fit");target=n;fit()});
      if(edit.frames>target*clip.rate) notify("Limit unreachable. Unlock pauses or allow more time.");
    },{label:t("Time limit in seconds"),presets:true,min:.001,max:86400,
      value:target||Math.max(1,Math.floor(edit.frames/clip.rate))});
  };
  $("durations").onclick=e=>{
    if(!e.target.dataset.seconds) return;
    $("input").value=e.target.dataset.seconds;
    $("input").focus();
  };
  $("help").onclick=()=>dialog("Shorten the quiet parts",[
    t("Natural keeps up to 0.68 s of each long pause and protects possible sounds. Tight keeps 0.32 s. Fit meets a time limit where possible. Manual locks survive preset changes."),
    t("Words finds fillers and repeats from word timings. In Cove, Open & clean starts transcription and optional on-device context review. Check the language, then share the result. Play the draft before applying. Ambiguous words stay in the recording by default."),
    t("Drag the grip or enter seconds. Arrow keys adjust by 10 ms. Hold Alt for 1 ms or Shift for 100 ms."),
    t("Review plays the joins. Triangles mark potentially abrupt cuts. Click Original or Edited to compare."),
    t("Space plays or pauses. Undo with ⌘Z or Ctrl+Z. Save your work before opening another recording or closing the editor.")
  ].join("\n\n"),"Done");
  function menu(id,button,open) {
    $(id).hidden=!open;
    $(button).setAttribute("aria-expanded",String(open));
  }
  function closeMenus() {
    menu("files","file",false);
    menu("options","actions",false);
    menu("sceneList","scenePick",false);
  }
  document.addEventListener("click",e=>{
    for(const [id,button] of [["files","file"],["options","actions"],["sceneList","scenePick"]]){
      const inside=$(button).contains(e.target);
      menu(id,button,inside && $(id).hidden);
    }
  });
  document.addEventListener("keydown",e=>{
    if ($("speech").open||$("dialog").open||$("settings").open||!$("busy").hidden) return;
    if(e.key==="Escape"){
      if(!$("sceneList").hidden)$("scenePick").focus();
      else if(art.touring())art.tour();
      closeMenus();finishDrag(true);return;
    }
    if(dragging) return;
    if(e.code==="Space" && e.target.tagName!=="BUTTON"){e.preventDefault();togglePlayback()}
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="z"){
      e.preventDefault();undo(!e.shiftKey);
    }
  });

  function busy(message,cancel) {
    $("busy").hidden=!message;
    $("progress").textContent=message?t(message):"";
    $("cancel").hidden=!cancel;
    $("cancel").onclick=cancel||null;
    for(const el of document.querySelectorAll("#editor > :not(#busy)")) el.inert=!!message;
  }
  // In the native Mac window only the host frame may present an open panel.
  const dropOnly=Host.hosted && /Macintosh.*AppleWebKit/.test(navigator.userAgent) &&
    !/(Safari|Chrome|Chromium|Firefox)\//.test(navigator.userAgent);
  function pickRecording(clean=false) {
    const input=document.createElement("input");
    input.type="file";
    input.accept="audio/*,.m4a,.wav,.mp3,.flac,.ogg";
    input.onchange=()=>{
      if(input.files[0])openFile(input.files[0],false,clean);
    };
    // Keep the editor usable if the chooser is cancelled or blocked.
    input.click();
  }
  async function openFile(file,denoise=false,clean=false) {
    if (!$("busy").hidden) return;
    stop();
    busy(denoise?"Review denoising in Cove…":"Reading audio…");
    let recording;
    try {
      if(denoise) recording=await Host.denoise();
      else {
        if(file.size>maxFileBytes) {notify("Choose an audio file under 64 MiB.");return}
        recording={buffer:await file.arrayBuffer(),name:file.name,processed:false};
      }
      if(!recording) return;
      const raw=recording.buffer;
      if(raw.byteLength>maxFileBytes) {notify("Choose an audio file up to 64 MiB.");return}
      $("progress").textContent=t("Reading audio…");
      const {channels,rate}=await Audio.decode(raw);
      chooseClip(channels,rate,recording.name,{processed:recording.processed});
      if(recording.processed) notify("Using the denoised mono copy approved in Cove.");
      if(clean)speech.open(true);
      else if(handoff) offerHandoff();
    } catch (error) {
      if (error instanceof RangeError && error.message.startsWith("Choose ")) notify(error.message);
      else if(denoise&&!recording) notify("Check the local denoise model and permission in Cove, or choose Open recording.");
      else notify("Could not decode that file. Try a WAV, MP3, M4A or FLAC recording.");
    } finally {busy("")}
  }
  $("open").onclick=()=>pickRecording();
  $("openClean").onclick=()=>pickRecording(true);
  $("denoise").onclick=()=>openFile(null,true);
  $("example").onclick=()=>{stop();demo()};
  {
    const root=$("editor");
    root.ondragover=e=>{e.preventDefault();root.classList.add("drop")};
    root.ondragleave=e=>{if(!root.contains(e.relatedTarget))root.classList.remove("drop")};
    root.ondrop=e=>{
      e.preventDefault();root.classList.remove("drop");
      if(e.dataTransfer.files.length && !$("dialog").open && !$("speech").open && !$("settings").open){
        closeMenus();
        openFile(e.dataTransfer.files[0]);
      }
    };
  }

  async function saveVideo() {
    stop();
    const controller=new AbortController();
    busy("Preparing video…",()=>controller.abort());
    try {
      const channels=samples(),rate=clip.rate;
      await art.prepareVideo(channels[0].length/rate,controller.signal);
      const result=await Host.exportVideo({channels,rate,canvas:$("art"),
        onFrame:progress=>{
          art.record(progress,channels[0].length/rate);
          pulseAt(channels,rate,Math.floor(progress*channels[0].length));
          art.capture();
        },
        onStop:()=>{resetPulse();art.scene(3)},
        signal:controller.signal,onProgress:f=>$("progress").textContent=f>=1?t("Review the video in Cove…"):t("Recording waveform video · {0}%",Math.floor(f*100))});
      if(result?.downloaded)art.scene(6,{stay:6.35,count:edit.cuts.length,restart:true});
      notify(result?.downloaded?"Video download started.":"Video export canceled.");
    } catch (err) {
      notify(err.name==="AbortError"?"Video export canceled.":"Video could not be exported. Try a shorter recording in the active Mac window.");
    } finally {busy("")}
  }
  function overrun() {
    return target && edit.frames>target*clip.rate ?
      t("The edit is {0} s over your {1} s limit.",secText(Math.ceil((edit.frames/clip.rate-target)*1000)/1000),secText(target))+" " : "";
  }
  $("save").onclick=()=>{
    const warning=overrun();
    if(warning) dialog("Over the time limit",warning+t("Save this version anyway?"),"Save WAV",saveWav);
    else saveWav();
  };
  async function saveWav(){
    stop();
    busy(local?"Preparing WAV…":"Review the WAV in Cove…");
    try {
      const stem=clip.name.replace(/\.[^.]+$/,"").trim()||"Voice take";
      const suffix="-edited.wav";
      const {read}=new TextEncoder().encodeInto(stem,new Uint8Array(180-suffix.length));
      const name=stem.slice(0,read)+suffix;
      const wav=Audio.wav(samples(),clip.rate);
      if(local) local.download(wav,name);
      else {
        const result=await Host.save(name,wav);
        if(!result?.downloaded) {notify("WAV export canceled.");return}
      }
      art.scene(6,{stay:6.35,count:edit.cuts.length,restart:true});
      notify("WAV download started.");
    } catch {
      notify(local?"Could not create the WAV. Try a shorter recording.":"Could not export the WAV. Check Pausefold’s save permission in Cove.");
    } finally {busy("")}
  }
  $("video").onclick=()=>dialog("Save waveform video",overrun()+
    t("Includes the edited voice track. Keep this window open for {0}. Video encoding may add a fraction of a second. The original stays untouched.",time(edit.frames/clip.rate)),"Continue",saveVideo);
  $("share").onclick=async()=>{
    try {await Host.review()}catch{notify("Enable Chat sharing in Cove and try again.")}
  };
  function offerHandoff(){
    if(!handoff||$("dialog").open||$("speech").open||$("settings").open) return;
    const draft=handoff;
    handoff=null;
    dialog("Try saved timing?",t("Apply a {0} s cap to this recording. The original recording is not included in the card.",msText(draft.capMs)),"Apply",
      ()=>change(()=>{pace="";capMs=clamp(draft.capMs,MIN,maxMs);target=draft.targetSeconds||null}));
  }
  function contextLabels(){
    $("open").hidden=dropOnly;
    $("openLabel").textContent=t(dropOnly?"Drop recording":"Open recording");
    $("openClean").hidden=dropOnly||!!local||!Host.supports("local.segments");
    $("denoise").hidden=!!local||!Host.supports("local.denoise");
    $("save").hidden=!local&&!Host.canSaveWav();
    $("video").hidden=!Host.canExportVideo();
    $("exportNote").hidden=!$("save").hidden;
    $("exportNote").textContent=t($("video").hidden?
      "Export is unavailable here. On Mac, check Save files in App permissions." :
      "Video includes your edited audio. WAV export is unavailable here.");
    $("actions").querySelector("span").textContent=t($("save").hidden&&$("video").hidden?"More":"Save");
    const actionIcon=$("actions").querySelector("i");
    icon(actionIcon,$("save").hidden&&$("video").hidden?"menu":"download");
    $("share").hidden=!Host.supports("ui.reviewContext");
    $("fileNote").classList.toggle("dropHint",dropOnly);
    $("fileNote").textContent=t(dropOnly?
      "Drag a recording from Finder onto this window. Open Words to review speech. Up to 10 min and 64 MiB." :
      "Drop audio anywhere. Up to 10 min and 64 MiB.");
  }
  function context(info){
    contextLabels();
    const draft=Host.handoff(info);
    if(draft&&draft.id!==request){
      request=draft.id;handoff=draft;
      if(clip.demo) notify("Open a recording to try the saved timing.");
      else offerHandoff();
    }
  }
  const speech=PauseSpeech.create({
    current:()=>clip,stop,sense:()=>art.scene(2),
    draft(rows){
      const t=PauseSpeech.timing({...clip,wordCuts:rows});
      const cap=pace==="fit"&&target&&t.gaps.length?
        Audio.fit(t.frames,clip.rate,t.gaps,target,protectedSet,MIN):capMs;
      return PauseSpeech.combine(Audio.plan(clip.frames,clip.rate,clip.gaps,cap,protectedSet),rows,clip.frames);
    },
    async example(){
      const wav=Uint8Array.from(atob(PauseSample.wav),ch=>ch.charCodeAt(0));
      const {channels,rate}=await Audio.decode(wav.buffer);
      chooseClip(channels,rate,"Mandarin sample.wav");
      clip.sample=true;
      $("sample").hidden=false;
      $("example").hidden=false;
    },
    apply(report,rows){
      const added=rows.some(c=>!clip.wordCuts.includes(c));
      change(()=>{
        clip.report=report;
        clip.wordCuts=rows;
        if(pace==="fit"&&target)fit();
      });
      if(added){
        art.heal();
        art.scene(4,{stay:4.9,count:rows.length,restart:true});
      }
      notify(rows.length?(rows.length===1?"{0} speech cut applied. Undo to restore.":"{0} speech cuts applied. Undo to restore."):"Spoken words restored.",2300,rows.length);
    }
  });
  demo();
  PauseLocale.onChange(()=>{
    clipLabels();
    contextLabels();
    showScene(art.current(),art.touring());
    status();
    drawTrack();
    if(notice&&!$("notice").hidden)$("notice").textContent=notice();
  });
  PauseSettings.connect(art);
  context(null);
  Host.init(context).then(context).catch(()=>notify("Cove could not initialize. Reopen Pausefold on your Mac."));
  new ResizeObserver(()=>{drawOverview();draw()}).observe($("editor"));
  window.addEventListener("pagehide",()=>{stop();ctx?.close();ctx=null});
})();
