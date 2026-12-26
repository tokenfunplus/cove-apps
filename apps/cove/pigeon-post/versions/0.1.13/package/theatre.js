// The stage observes work. Its clock never starts, finishes or blocks a job.
(() => {
  "use strict";
  const by = id => document.getElementById(id);
  const stage = by("theatre"), sets = [...stage.querySelectorAll(".set")];
  const bird = by("gugu"), parcel = by("parcel"), guest = by("guest"), truck = by("trolley");
  const pet = by("pet");
  const shadow = by("seatShadow"), dial = by("dial"), replay = by("again"), tag = by("tag");
  const callMouse = by("callMouse");
  const cuckoo = by("cuckoo");
  // Each prop gets a long rest between hints. A tap retires just that hint
  // for this visit, including across new batches and shifts.
  const nextHint = new Map();
  const desk = by("desk"), pickup = by("pickup"), handoff = by("handoff");
  const prints = [...by("inspection").querySelectorAll(".prints img")];
  const caption = by("caption"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(max-aspect-ratio: 1/1)");
  const prefs = { mute: false, reduce: still.matches, language: /^zh(?:-|$)/i.test(navigator.language) ? "zh" : "en" };
  let room = by("street"), queue = [], clock, subtitleTimer, idleClock, expression;
  let done = false, stamped = false, lastGag = "", shift = 0, snail = 0, busy = false, workingShot = false;
  let outcome = "", changes = 0, landed = false, pressing = false, closing = false;
  let invited = "", visiting = false, lastBell = -Infinity;
  const intact = () => outcome === "fits" || outcome === "tight";
  const sounds = new Map();
  const warm = [];
  function preload() {
    for (const name of ["sage","red","paper","lift","blink","cleared","sealed","clock1","clock2"]) {
      const img = new Image();
      img.src = "assets/" + name + ".webp";
      warm.push(img);
    }
    for (const [folder, count] of [["gugu",9],["parcel",6],["extra",12],["guests",15],["launch",9],["land",9],["acting",9],["idle",10],["tea",9],["dispatch",3],["return",4]]) {
      for (let i=0;i<count;i++) {
        const img = new Image();
        img.src = "assets/" + folder + "/" + i + ".webp";
        warm.push(img);
      }
    }
  }
  preload();
  function cue(name) {
    try {
      if (!sounds.has(name)) sounds.set(name, new Audio("assets/sounds/" + name + ".mp3"));
    } catch { return null; }
    return sounds.get(name);
  }
  function sound(name, volume = .72, inProof = false) {
    if (prefs.mute || document.hidden || (by("modal").open && name!=="ding" && !inProof)) return;
    try {
      const audio = cue(name);
      if (!audio) return;
      audio.volume = volume;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch { /* Audio is optional in a restricted frame. */ }
  }
  function silence() {
    for (const a of sounds.values()) a.pause();
  }
  function clearLine() {
    clearTimeout(subtitleTimer);
    caption.hidden = true;
    delete caption.dataset.cue;
  }
  function line(zh, en, voice = "coo") {
    sound(voice);
    clearLine();
    if (prefs.language === "off" || by("modal").open || document.hidden) return;
    caption.lang = prefs.language === "zh" ? "zh-Hans" : "en";
    caption.textContent = prefs.language === "zh" ? zh : en;
    caption.hidden = false;
    subtitleTimer = setTimeout(clearLine, 2650);
  }
  // Lines are paired so both subtitle tracks follow the same physical joke.
  const remarks = {
    fits: [
      ["您瞧，连帽子都不必摘。","Fits, sir. I can keep my hat on."],
      ["这么轻？那我就放它一马。","Light as a feather. I'll let it through."],
      ["早就合格啦，先生。","It passed inspection before it got here."]
    ],
    tight: [
      ["再压，可就只剩邮票了。","Any flatter and it'd be a stamp."],
      ["唔，哪位同行先坐过了？","Has a colleague sat on this already?"]
    ],
    record: [
      ["好家伙，足足轻了九成！","Nine tenths lighter! My word."],
      ["瞧瞧，宝刀未老，先生。","Still got the old touch, sir."],
      ["嘿，刚才那一坐，值了。","Now that was a sit worth having."]
    ],
    slight: [
      ["才轻了这么一点儿？","All that for a fraction of an ounce?"],
      ["唔，这台秤该送修了。","We really must have this scale looked at."]
    ],
    change: [
      ["又改主意了，我的老伙计？","Another change of heart, old chap?"],
      ["噢，好极了。再来一遍。","Oh, splendid. Once more, then."],
      ["这回可说定了，嗯？","Settled this time, are we?"]
    ],
    stop: [
      ["噢，您可真是位好心人。","Oh, you are a kind soul."],
      ["多谢。我的腰也向您致意。","Thank you. My back sends its regards."],
      ["我就知道您会回心转意。","I knew you'd come round."]
    ],
    rush: [
      ["噢，您倒比我还急着下班。","In a bigger hurry to leave than I am?"],
      ["咦？我还没坐下呢！","Gone? I hadn't even sat down!"],
      ["等等，刚才那包裹呢？","Just a minute. Where's my parcel?"]
    ],
    express: [
      ["第二份？头一份才到门口呢。","Another copy? The first is still at the door."],
      ["瞧，我们的特快专递到了。","Behold, our express service."],
      ["别跑，老兄。还有一份！","Don't rush off. There's another one!"]
    ],
    apprentice: [
      ["小伙子，靠的是分量。","It's the weight that counts, lad."],
      ["好极了。明儿您替我坐。","Splendid. You can sit in for me tomorrow."],
      ["好胳膊。可惜用不着。","Fine arms, lad. Pity we don't use them."]
    ],
    cat: [
      ["嘘，值夜班的刚睡下。","Shh. The night shift just went to bed."],
      ["好极了。现在咱俩都醒了。","Splendid. Now we're both awake."],
      ["瞧，您把局长给吵醒了。","You've woken the Postmaster, sir."]
    ],
    petCat: [
      ["他睁了一只眼。算半天班吗？","One eye open. Does that count as half a shift?"],
      ["轻点儿，先生。他在梦里加班呢。","Gently, sir. He's working overtime in his dreams."],
      ["您瞧，连敷衍都只用一只眼。","One eye is all he can spare, sir."]
    ],
    petMouse: [
      ["别敬礼了，小伙子。来接班。","Never mind the salute, lad. Take my shift."],
      ["敬礼是我教的。瞧这派头！","I taught him that salute. Quite the officer!"],
      ["瞧，他还没领过第一份薪水呢。","Wait till he sees his first paycheck."]
    ],
    petSnail: [
      ["慢点儿，老兄。帽子要飞了。","Easy, old chap. You'll lose your hat."],
      ["老兄，行个礼就成。别过夜。","Just a bow, old chap. Don't stay the night."],
      ["噢，他已经在全速前进了。","He is going flat out, I assure you."]
    ],
    petClock: [
      ["老伙计，您就不能报个六点吗？","Couldn't you make it six, old chap?"],
      ["别催。他一天只说一个词。","Patience. He knows exactly one word."],
      ["他叫一声，我就得多坐一回。","Every time he calls, I have to sit again."]
    ],
    closing: [
      ["老伙计，明早可别太准时。","Old chap, do sleep in tomorrow."],
      ["噢，今天总算是做了件令人愉快的事。","At last, a job I enjoy!"],
      ["再叫一声，老伙计。我爱听这句。","Once more, old chap. I love that bit."]
    ],
    overtime: [
      ["噢，我的帽子才刚摘呢。","I'd just taken my hat off."],
      ["您一定是在跟我开玩笑。","You must be joking."],
      ["我就知道，那钟快了。","I knew that clock was fast."]
    ],
    over: [
      ["还重了点儿，先生。","Still a little over, sir."],
      ["唔，怕是得换个大信封。","We may need a bigger envelope."]
    ],
    larger: [
      ["咦，怎么倒重了？","Heavier? How did that happen?"],
      ["这身新包装可真够沉的。","That new wrapping weighs a ton."]
    ]
  };
  const lastRemark = new Map();
  function remark(kind, firstLine, repeat = false) {
    if (document.hidden || by("modal").open) return;
    const lines = remarks[kind], previous = lastRemark.get(kind);
    const pick = previous === undefined ? (firstLine ?? Math.floor(Math.random()*lines.length)) : repeat ? previous :
      (previous + 1 + Math.floor(Math.random()*(lines.length-1))) % lines.length;
    lastRemark.set(kind,pick);
    line(...lines[pick],pick%2 ? "coo" : "coo2");
    if (!caption.hidden) caption.dataset.cue = kind;
  }
  function frame(node, src) {
    const url = "assets/" + src + ".webp";
    if (node.getAttribute("src") !== url) node.src = url;
  }
  const asides = [
    [["噢，您怎么还没走？","莫非，您信不过我的手艺？"],["Oh, still here?","Don't you trust my work?"]],
    [["您尽管慢慢看，先生。","下班的钟又不会等我。"],["Take your time, sir.","The clock won't wait for me."]],
    [["您瞧见那道褶子了吗？","那可是我亲自坐出来的。"],["See that little crease?","I sat on it myself."]],
    [["再凑近些，先生。","兴许还能找着我的一根羽毛。"],["A little closer, sir.","You might find a feather."]]
  ];
  let lastAside = -1;
  function proofAside(zoomed) {
    const strip = by("proofAside"), head = strip.querySelector("img"), text = strip.querySelector("span");
    const next = lastAside<0 ? 0 : zoomed && lastAside!==3 ? 3 :
      (lastAside+1+Math.floor(Math.random()*(asides.length-1)))%asides.length;
    lastAside = next;
    const words = asides[next][prefs.language==="zh" ? 0 : 1];
    strip.lang = prefs.language==="zh" ? "zh-Hans" : "en";
    const timers = [];
    const poseAt = (delay, id) => {
      if (!prefs.reduce) timers.push(setTimeout(()=>frame(head,"idle/"+id),delay));
    };
    const say = index => {
      text.textContent=words[index];
      sound("coo2",index ? .23 : .31,true);
    };
    frame(head,prefs.reduce ? "idle/6" : "idle/4");
    strip.hidden=false;
    say(0);
    poseAt(84,5);
    poseAt(330,6);
    poseAt(1810,8);
    poseAt(1980,5);
    timers.push(setTimeout(()=>say(1),2050));
    poseAt(2380,7);
    poseAt(4850,1);
    return () => {
      timers.forEach(clearTimeout);
      sounds.get("coo2")?.pause();
      strip.hidden=true;
      text.textContent="";
    };
  }
  // The stamp and paper prints are baked into the wide set. Lift only
  // their silhouettes on impact, leaving the table, tray and buttons still.
  const props = [
    {
      id:"stamp", box:[1280,385,305,365], pivot:[235,321],
      edge:"M161 304 Q160 296 165 291 L164 262 Q166 250 181 251 L205 252 Q201 244 210 234 Q223 221 204 180 C182 108 292 110 286 170 C283 191 254 213 269 235 Q278 245 272 259 L294 262 Q302 265 299 300 Q305 309 299 321 L188 323 Q157 319 161 304 Z",
      // Handle leans first, then the wooden foot rocks on the counter.
      frames:[[0,0],[-2.4,-1],[-4.2,-5],[2.2,-2],[1,0],[-.6,0],[0,0]]
    },
    {
      id:"cards", box:[0,335,394,427], pivot:[204,392],
      edge:"M48 393 L69 254 Q70 247 82 248 L43 99 Q40 86 55 84 L301 51 Q312 50 314 62 L332 156 L356 155 Q365 155 362 169 L338 354 L306 358 L299 394 Z",
      frames:[[0,0],[0,0],[.5,-4],[.9,-9],[-.5,-5],[.25,-2],[0,0]]
    }
  ];
  let rebounding = false;
  function propsAtRest() {
    if (!rebounding) return;
    rebounding=false;
    for (const prop of props) if (prop.canvas) prop.canvas.hidden=true;
    by("thumbnails").style.removeProperty("transform");
  }
  function impact(step) {
    if (step===0 || step>=6 || portrait.matches || prefs.reduce) return propsAtRest();
    const art=desk.querySelector(".back");
    if (art.naturalWidth!==1585) return;
    rebounding=true;
    for (const prop of props) {
      const [x,y,w,h]=prop.box, [px,py]=prop.pivot;
      const [angle,lift]=prop.frames[step];
      if (!prop.canvas) {
        const canvas=document.createElement("canvas");
        canvas.className="deskProp";
        canvas.setAttribute("aria-hidden","true");
        canvas.width=w;
        canvas.height=h;
        Object.assign(canvas.style,{left:x/1585*100+"%",top:y/992*100+"%",width:w/1585*100+"%"});
        desk.querySelector("picture").after(canvas);
        prop.canvas=canvas;
        prop.path=new Path2D(prop.edge);
      }
      const ctx=prop.canvas.getContext("2d");
      if (!ctx) continue;
      prop.canvas.hidden=false;
      ctx.clearRect(0,0,w,h);
      if (prop.id==="stamp") {
        ctx.save();
        ctx.clip(prop.path);
        ctx.drawImage(art,x+145,y+118,50,118,188,118,114,118);
        ctx.drawImage(art,x+207,y+368,88,14,159,236,146,90);
        ctx.restore();
      } else {
        by("thumbnails").style.transform="translateY("+lift/992*100+"%) rotate("+angle+"deg)";
      }
      ctx.save();
      ctx.translate(px,py+lift);
      ctx.rotate(angle*Math.PI/180);
      ctx.translate(-px,-py);
      ctx.clip(prop.path);
      ctx.drawImage(art,x,y,w,h,0,0,w,h);
      ctx.restore();
    }
  }
  function resetJump() {
    propsAtRest();
    bird.classList.remove("puppet");
    bird.style.removeProperty("--feet");
    bird.style.removeProperty("--body");
    dial.style.removeProperty("--kick");
    tag.style.removeProperty("transform");
    shadow.hidden = true;
  }
  const poses = {x:"extra/", i:"idle/", t:"tea/", r:"return/"};
  function pose(id) {
    resetJump();
    expression = id;
    frame(bird.firstElementChild, typeof id === "number" ? "gugu/" + id : poses[id[0]] + id.slice(1));
  }
  function place() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const isPortrait = portrait.matches;
    const ratio = isPortrait ? 2/3 : room.id === "desk" ? 1586/992 : 2;
    // The street bell sits near the right edge. Crop more of the lane on
    // the left, keeping both the postbox and the bell's swing in shot.
    const focus = { arrival: .54, desk: .522, pickup: .54, inspection: .515, street: isPortrait ? .5 : .68, basement: .5 }[room.id];
    const maxCrop = isPortrait ? (room.id==="street" ? 1.015 : 1.08) :
      ({street:1.15, desk:1.12, pickup:1.26}[room.id] ?? 1.65);
    let size = Math.min(Math.max(w,h*ratio),w*maxCrop,h*ratio*(isPortrait ? (room.id === "pickup" ? 1.16 : 1.085) : room.id === "desk" ? 1.025 : 1.055));
    if (size < w && w/size < 1.048) size = w;
    room.style.width = size + "px";
    room.style.left = w/2 - Math.max(0,size-w)*(focus-.5)*2 + "px";
    room.style.top = (size/ratio > h && !isPortrait && room.id==="street" ? size/ratio/2 : h/2) + "px";
    if (room===desk) {
      stage.style.setProperty("--desk-width",size+"px");
      stage.style.setProperty("--desk-height",size/ratio+"px");
    }
  }
  new ResizeObserver(place).observe(stage);
  // Cropping can put a prop completely outside a narrow sidebar.
  const visibleProps = new IntersectionObserver(entries=>{
    for (const entry of entries) entry.target.tabIndex=entry.intersectionRatio>=.15 ? 0 : -1;
  }, {root:stage,threshold:.15});
  for (const prop of stage.querySelectorAll(".hot")) visibleProps.observe(prop);
  portrait.addEventListener("change",place);
  portrait.addEventListener("change",PostBell.stop);
  portrait.addEventListener("change",()=>{
    if (catHere()) {
      if (visiting) {
        clearTimeout(clock);
        queue = [];
        visiting = false;
        clearLine();
        idleSoon();
      }
      anchor = catSpot();
      curlUp();
    } else dismissVisitor();
  });
  function cut(id) {
    PostBell.stop();
    room = by(id);
    sets.forEach(set => set.hidden = set !== room);
    stage.dataset.scene = id;
    if (id === "street" || id === "desk") {
      room.append(bird);
      bird.hidden = false;
    } else bird.hidden = true;
    if (id !== "street") by("street").classList.remove("night");
    hidePet();
    clearLine();
    place();
  }
  function halt(keepCat = false) {
    invited = "";
    callMouse.hidden = true;
    by("street").classList.remove("farewell");
    visiting = false;
    lastBell = -Infinity;
    workingShot = false;
    pressing = false;
    closing = false;
    resetJump();
    handoff.hidden = true;
    by("inspection").classList.remove("reading");
    desk.classList.remove("receiving","passing");
    pickup.classList.remove("frank", "sent");
    prints.forEach(print => print.style.removeProperty("clip-path"));
    clearTimeout(clock);
    clearTimeout(idleClock);
    queue = [];
    if (keepCat && catHere()) curlUp();
    else hidePet();
    door(0);
    silence();
    clearLine();
  }
  // A frame holds for an integral number of exposures at 12 fps.
  function play(sequence, complete) {
    clearTimeout(clock);
    queue = sequence.slice();
    let due = performance.now();
    const step = () => {
      const frame = queue.shift();
      if (!frame) return complete?.();
      frame[1]();
      // Limit catch-up after a busy frame so contact is always visible.
      due = Math.max(due, performance.now() - 24) + frame[0]*1000/12;
      clock = setTimeout(step, due - performance.now());
    };
    step();
  }
  const show = (id, hold, fn) => [hold, () => { pose(id); fn?.(); }];
  // Pin the paper to the scale. The final replacement has a loose tag
  // pivoting on the twine, so its bounding box ends at the paper itself.
  let currentPacket = 2;
  function pack(id) {
    currentPacket = id;
    frame(parcel, "parcel/" + id);
    parcel.style.setProperty("--width",[45,47,49,51,53,54][id] + "%");
    parcel.style.setProperty("--bottom",[68,69,71.6,73.9,75.2,67.35][id] + "%");
    tag.hidden = id !== 5;
  }
  function seated() {
    callMouse.hidden = !busy || prefs.reduce || intact();
    callMouse.classList.remove("tall");
    if (room.id !== "desk") cut("desk");
    desk.classList.toggle("unpacked",intact());
    pack(5);
    pose(8);
    replay.hidden = prefs.reduce || !done || intact();
  }
  // Replacement puppets are cropped to their silhouettes. Register the toes
  // (then the rump) against the packet, keeping the hat at the same scale.
  // Widths include the extended wings. Never stretch a pose to make it squash.
  const puppetWidths = {
    acting: [33.3,38.6,38,27.5,30.7,30.8,33.4,33.6,34.3],
    launch: [30,33,33,35,37,37,37.5,30.1,29.8],
    land: [32.2,35.8,38,37.6,37,36.2,35,33.6,36.3]
  };
  function exposure(sheet, id, packet, base, hold, {fx, kick = 0, air = 0, swing = 0, tilt = 0, jolt = 0} = {}) {
    return [hold, () => {
      expression = null;
      pack(packet);
      callMouse.classList.toggle("tall",packet!==5);
      if (invited==="apprentice") followParcel(packet,air,fx);
      bird.classList.add("puppet");
      bird.style.setProperty("--body",puppetWidths[sheet][id]+"%");
      bird.style.setProperty("--feet",base+"%");
      frame(bird.firstElementChild, sheet+"/"+id);
      shadow.hidden = false;
      shadow.style.setProperty("--contact", [0,0,49.5,52.5,55.6,61.2][packet]+"%");
      shadow.style.opacity = 0.94 - air * 0.65;
      shadow.style.scale = 1 + air * 0.22;
      dial.style.setProperty("--kick",kick+"deg");
      if (!tag.hidden) tag.style.transform = `perspective(45cqw) rotateX(${tilt}deg) rotateZ(${swing}deg)`;
      if (fx==="thump" || fx==="sit") landed=true;
      impact(jolt);
      if (fx) sound(fx);
    }];
  }
  const lift = (...args) => exposure("launch", ...args);
  const land = (...args) => exposure("land", ...args);
  const act = (...args) => exposure("acting", ...args);
  function firstAttempt() {
    // A little impatient hop. The wrapping springs back, and Gugu has to
    // pull his feet under him and brace with both wings to get up again.
    return [
      lift(1,3,55,1,{fx:"crinkle"}),
      lift(2,3,55.6,2,{kick:3}),
      lift(3,3,55,1,{fx:"fluff"}),
      lift(4,3,53,1,{air:.3,kick:-4}),
      lift(5,3,49.8,1,{air:.6,kick:-3}),
      lift(6,3,47.2,1,{air:.7}),
      lift(7,3,49.3,1,{air:.4,kick:2}),
      land(1,3,55,1,{fx:"sit",kick:9}),
      land(2,4,59,1,{kick:14}),
      land(4,4,59,2,{fx:"tap",kick:-6}),
      land(5,3,55,1,{kick:3}),
      land(6,3,55.5,2),
      land(8,3,55.5,4,{fx:"coo2"}),
      act(0,3,55.5,2),
      act(1,3,55,1),
      act(2,3,55,2),
      lift(0,3,55,3)
    ];
  }
  function cancelled() {
    if (document.hidden || prefs.reduce) return;
    clearTimeout(idleClock);
    play([show("i4",2),show("i5",2),show("x8",5,()=>remark("stop")),
      show("i0",2),show("x7",5),show(done ? 8 : 1,3)],()=>idleSoon());
  }
  // Already small enough. Check the label and slide the intact parcel
  // off the counter. Only a successful result can trigger this shortcut.
  function passThrough() {
    halt();
    busy = false;
    if (prefs.reduce || document.hidden || by("modal").open) {
      seated();
      idleSoon();
      return;
    }
    workingShot = true;
    if (room !== desk) cut("desk");
    replay.hidden = true;
    desk.classList.remove("unpacked");
    const pass=(face,hold,x,fx)=>[hold,()=>{
      desk.classList.add("passing");
      desk.style.setProperty("--run",x+"%");
      act(face,2,66,1)[1]();
      shadow.hidden=true;
      fx?.();
    }];
    play([
      pass(5,3,0),pass(3,2,0),pass(5,4,0,()=>remark(changes>1 ? "change" : outcome)),
      pass(4,2,3),pass(5,1,16,()=>sound("slide",.36)),
      pass(5,1,44),pass(4,1,80),pass(4,1,123),pass(0,1,165),
      [2,()=>{desk.classList.remove("passing");seated();pose("i5");}],
      show("i8",2),show("x7",6),show(1,4)
    ],()=>{workingShot=false;idleSoon();});
  }
  function verdict() {
    if (prefs.reduce || document.hidden || by("modal").open) return idleSoon();
    if (outcome==="record") {
      play([show("i4",2),show(2,4,()=>remark("record")),show("x8",5),show(2,4),show(8,4)],()=>idleSoon());
    } else if (["slight","over","larger"].includes(outcome)) {
      const tap=(poseId,kick,hold)=>show(poseId,hold,()=>{
        dial.style.setProperty("--kick",kick+"deg");
        if (kick>0) sound("tap",.4);
      });
      play([show("i6",4),tap("x7",7,1),tap("i7",-4,2),tap("x7",5,1),tap("i7",-2,1),
        show("i6",7,()=>remark(outcome)),show("x6",6),show(8,3)],()=>idleSoon());
    } else idleSoon();
  }
  function perform(gag) {
    if (pressing && intact()) return passThrough();
    if (room.id !== "desk") cut("desk");
    desk.classList.remove("receiving");
    handoff.hidden = true;
    replay.hidden = true;
    callMouse.hidden = false;
    if (!prefs.mute && !document.hidden) {
      ["crinkle","fluff","thump","tap"].forEach(cue);
    }
    // He reads the label, looks up at the customer, then sighs. Borrow
    // exposures from the old hold so the takeoff stays on its original beat.
    const shots = [
      lift(0,2,52,2),
      act(3,2,52,2,{fx:"sigh"}),
      act(4,2,52,1),
      act(5,2,52,3),
      lift(0,2,52,2)
    ];
    if (pressing && changes>1) remark("change");
    if (gag === "jump") shots.push(...firstAttempt());
    // Register the shadow on the packet through the whole flight. Hold
    // the crouch, then open the wings, tuck the feet and fall rump first.
    shots.push(
      lift(1,3,55,2,{fx:"crinkle"}),
      lift(2,4,58.6,gag === "jump" ? 4 : 2,{kick:3}),
      lift(3,4,58,1,{fx:"fluff"}),
      lift(4,4,55.3,1,{air:.25,kick:-5}),
      lift(5,4,49.7,1,{air:.67,kick:-8}),
      lift(6,4,46.5,1,{air:.94,kick:-6}),
      lift(7,4,45.6,1,{air:1,kick:-4}),
      lift(8,4,47.6,1,{air:.78,kick:-3}),
      land(0,4,51.5,1,{air:.36,kick:3}),
      land(1,4,58,1,{fx:"thump",kick:13,jolt:1}),
      land(2,5,62.5,1,{kick:21,swing:-8,tilt:15,jolt:2}),
      // Hold the squash. The tag swings past the twine as the cap falls
      // and the needle settles, each stopping on a different exposure.
      land(3,5,64,1,{fx:"tap",kick:-11,swing:-26,tilt:30,jolt:3}),
      land(3,5,64,1,{kick:6,swing:-15,tilt:18,jolt:4}),
      land(3,5,64,1,{kick:2,swing:6,tilt:5,jolt:5}),
      land(4,5,62.6,1,{kick:-4,swing:20,tilt:-9}),
      land(5,5,61.8,1,{kick:2,swing:16,tilt:-7}),
      land(5,5,61.8,1,{swing:6}),
      land(6,5,63.1,1,{swing:-5,tilt:3}),
      land(6,5,63.1,3,{swing:-2}),
      act(6,5,63,1),
      land(7,5,63,3),
      act(7,5,63,1),
      act(8,5,63,1),
      land(8,5,63.2,3)
    );
    if (gag === "jump" && !invited) shots.push(
      show(8,12,() => {
        if (!invited && (!pressing || outcome==="normal")) line("头一回是量尺寸，先生。","Just taking measurements, sir.");
      })
    );
    else if (gag === "weight") shots.push(
      show("x7",3),show("x3",5,() => sound("coo2")),
      show("x4",5,() => sound("sit")),show("x3",4),show(8,7));
    else if (gag === "sleep") shots.push(show(0,11,() => sound("sigh")));
    else if (gag === "comment") shots.push(show(2,3,() => {
      if (outcome==="normal") line("您知道吗？我年轻的时候也是会飞的。","I used to fly, you know.");
    }),show(8,14));
    else shots.push(show(8,4));
    play(shots, () => {
      const report = pressing;
      pressing = false;
      workingShot = false;
      busy = !done;
      seated();
      if (done) {
        if (invited==="apprentice") apprentice(true);
        else if (report) verdict();
        else idleSoon();
      }
      else {
        stage.dispatchEvent(new Event("presswaiting"));
      }
    });
  }
  function street(afterHours = false) {
    halt();
    outcome = "";
    changes = 0;
    done = stamped = busy = false;
    by("closed").hidden = true;
    door(0);
    by("street").classList.remove("night");
    by("cards").removeAttribute("style");
    cut("street");
    pose(1);
    PostRadio.shift(afterHours);
    idleSoon(2700);
  }
  // A new job cuts into the current take. Fit the reaction into the five
  // exposures in which the postbox swallows the cards, even during a tea break.
  function reaction() {
    if (typeof expression === "string" && expression.startsWith("t")) {
      return ["t4","t5","t6","t7","t8"];
    }
    if (["i1","i2","i3","i4",0].includes(expression)) return ["i3","i4","i5","i5","x7"];
    return [1,"i0","i5",2,"x7"];
  }
  function postCards(faces) {
    return [[0,0],[-11,-3],[-34,4],[-69,2],[-100,0]].map(([y,degrees],i) =>
      show(faces[i],1,()=>{
        const cards = by("cards");
        cards.style.transform = "translateY("+y+"%) rotate("+degrees+"deg)";
        cards.style.clipPath = "inset("+(-y)+"% 0 0)";
        if (i === 2 && faces[1] === "t5") sound("tap");
      })
    );
  }
  function inspect() {
    const backdrop = by("inspection").querySelector(".back");
    // Feed the real thumbnails through the brass slots in sequence.
    const read = (pose, hold, first, second, fx) => [hold,()=>{
      if (room.id !== "inspection") cut("inspection");
      room.classList.toggle("reading", pose !== "inspection");
      frame(backdrop,pose);
      prints[0].style.clipPath = "inset(0 0 "+first+"%)";
      prints[1].style.clipPath = "inset(0 0 "+second+"%)";
      if (fx) sound(fx,.55);
    }];
    const pass = (x,y,w) => [1,()=>{
      frame(backdrop,"cleared");
      handoff.hidden = false;
      handoff.style.setProperty("--left",x+"%");
      handoff.style.setProperty("--seat",y+"%");
      handoff.style.setProperty("--package",w+"%");
    }];
    return [
      read("inspection",1,65,100,"slide"), read("inspection",1,12,68),
      read("inspection",2,0,0), read("blink",1,0,0), read("lift",2,0,0), read("blink",1,0,0,"tap"),
      pass(73,86,29),pass(78,89,34),pass(93,94,39)
    ];
  }
  function wrapBatch(count) {
    by("packingCount").textContent = count + " photos";
    const bundle = by("bundle");
    const path = [
      [18,65,10,"cards"],[25,70,14,"cards"],[32,73,17,"cards"],
      [36,74,20,"parcel/1"],[40,74,23,"parcel/0"],[47,73,22,"parcel/0"],
      [59,69,21,"parcel/0"],[72,64,19,"parcel/0"],[84,60,17,"parcel/0"]
    ];
    return [
      ...path.map(([x,y,s,graphic],i)=>[1,()=>{
        if (!i) { cut("basement"); sound("twine"); }
        room.style.setProperty("--focus",Math.min(82,x+2)+"%");
        frame(bundle,graphic);
        Object.assign(bundle.style,{left:x+"%",top:y+"%",width:s+"%"});
      }]),
      [5,()=>{cut("arrival");sound("tap",.5);}]
    ];
  }
  function receive(fromLift) {
    // Keep the packet travelling right through the cut. The express lift
    // already ends on the scale, so that take only needs a small settling hop.
    const run = fromLift ? [-4,1,0,0,0] : [-115,-87,-67,-24,3];
    const hop = fromLift ? [
      lift(0,2,52,1),lift(1,2,52,1),lift(2,2,52,1),lift(1,2,52,1),lift(0,2,52,1)
    ] : [
      act(5,2,66,1),lift(1,2,66,1),lift(3,2,59,1),lift(5,2,48.6,1),lift(4,2,52.8,1)
    ];
    return hop.map(([hold,render],i)=>[hold,()=>{
      if (!i) {
        cut("desk");
        desk.classList.add("receiving");
        replay.hidden = true;
        sound("slide",.32);
      }
      desk.style.setProperty("--run",run[i]+"%");
      desk.style.setProperty("--tip",[0,-2,1,-1,0][i]+"deg");
      render();
      if (!fromLift) shadow.hidden = true;
      if (i===4) sound("tap",.45);
    }]);
  }
  function intake(count, heavy, repeat, retarget = false) {
    PostRadio.shift(false);
    const fromStreet = room.id === "street";
    const overtime = !by("closed").hidden;
    const faces = reaction();
    halt();
    desk.classList.remove("unpacked");
    changes = retarget ? changes+1 : 0;
    outcome = "";
    landed = false;
    done = stamped = busy = false;
    by("closed").hidden = true;
    by("street").classList.remove("night");
    shift++;
    const chance = Math.random();
    let gag = heavy && chance < .55 ? "jump" : chance < .16 ? "weight" :
      chance < .30 ? "comment" : chance < .43 ? "sleep" : "";
    if (gag === lastGag || shift === 1 && !heavy) gag = "";
    if (prefs.reduce || document.hidden) { seated(); return; }
    workingShot = pressing = true;
    const shots = [];
    sound("flap");
    if (fromStreet) {
      bird.hidden = false;
      if (overtime) shots.push(show("i5",2),show("x6",15,()=>remark("overtime")),show("x5",4));
      shots.push(...postCards(faces));
    }
    const express = !retarget && count >= 8 && Math.random() < .55;
    if (express) {
      gag = "";
      shots.push(...wrapBatch(count));
    } else if (!repeat && !retarget) shots.push(...inspect());
    lastGag = gag;
    if (room === desk && repeat && !express && faces[0] !== 1) {
      shots.push(...faces.slice(1).map(id=>show(id,1)));
    }
    play(shots,()=>{
      if (intact()) passThrough();
      else play(receive(express),()=>perform(gag));
    });
  }
  function postmark() {
    // The same little trolley carries the envelope from the sorting room
    // through the tunnel. The ink appears under the rubber, never ahead of it.
    const press = by("sealPress");
    const hit = (wing, strike, x, hold = 1, displacement = 0, fx) => [hold,()=>{
      frame(press,"dispatch/"+wing);
      pickup.style.setProperty("--strike",strike+"%");
      pickup.style.setProperty("--roll",x+"%");
      pickup.style.setProperty("--jolt",displacement+"%");
      if (fx === "stamp") frame(truck.firstElementChild,"sealed");
      if (fx) sound(fx);
    }];
    return [
      hit(0,-4,68),hit(0,3,57),hit(0,12,51),hit(0,25,50),
      hit(1,43,50,1,1.1,"stamp"),hit(1,42,50),
      hit(2,30,50),hit(2,10,50),hit(2,-4,49,1,0,"trolley"),
      hit(2,-4,40),hit(2,-4,20),hit(2,-4,-6)
    ];
  }
  function peek(pose) {
    frame(by("window").firstElementChild,pose);
  }
  function windowTake(poses) {
    play(poses.map(([src,hold])=>[hold,()=>peek(src)]),()=>idleSoon());
  }
  function deliver(early = false, repeat = false) {
    halt();
    busy = false;
    stamped = true;
    cut("pickup");
    const roll = (x,y,w) => {
      truck.style.setProperty("--x",x+"%");
      truck.style.setProperty("--y",y+"%");
      truck.style.setProperty("--cart",w+"%");
    };
    const skip = prefs.reduce || document.hidden;
    frame(truck.firstElementChild,skip ? "sealed" : "truck");
    if (skip) {roll(54,92,35.6);peek("idle/1");return;}
    if (repeat && !early) invited = "express";
    pickup.classList.add("frank");
    const track = [[75,73,12],[73,74,15],[71,76,19],[68,79,22],[65,83,26],[61,87,30],[56,90,34],[53,92,36],[54,92,35.6]];
    play([...postmark(),...track.map((point,i)=>[1,()=>{
      pickup.classList.remove("frank");
      roll(...point);
      if (i===0) peek(early ? "idle/4" : "idle/6");
      if (i===3) {
        peek(early ? "idle/5" : "gugu/1");
        if (early) remark("rush");
      }
      if (i===6) peek(early ? "gugu/2" : "extra/7");
    }])],()=>{
      pickup.classList.add("sent");
      ring();
      if (invited==="express") return express();
      windowTake(early ? [["gugu/2",4],["idle/6",4],["idle/8",2],["idle/6",6],["idle/1",5]] :
        [["idle/5",2],["extra/7",6],["idle/0",3],["idle/1",5],["idle/3",5],["idle/1",2]]);
    });
  }
  // Keep the target on the same prop as the puppet. The cart and counter
  // controls retain their own hit areas, including during a greeting.
  let anchor, cartProgress, petPose, doorPose = 0;
  const petNames = {cat:"Pet the cat",mouse:"Greet the apprentice",snail:"Greet the express snail"};
  const catHere = () => !pet.hidden && pet.dataset.animal === "cat";
  function restPet() {
    delete pet.dataset.flick;
    delete pet.dataset.twitch;
    delete pet.dataset.salute;
    pet.style.removeProperty("--pose");
  }
  function hidePet() {
    restPet();
    delete pet.dataset.cap;
    pet.hidden = true;
    pet.removeAttribute("style");
    delete pet.dataset.animal;
    anchor = cartProgress = undefined;
  }
  function appear(i,x,y,size) {
    restPet();
    if (i<3) pet.dataset.cap=i;
    else delete pet.dataset.cap;
    if (pet.parentElement !== room) room.append(pet);
    const animal = i<3 ? "snail" : i<6 ? "mouse" : "cat";
    if (animal !== pet.dataset.animal) {
      pet.dataset.animal = animal;
      pet.setAttribute("aria-label",petNames[animal]);
    }
    petPose=i;
    frame(guest,"guests/"+i);
    Object.assign(pet.style,{left:x+"%",top:y+"%",width:size+"%"});
    pet.hidden = false;
  }
  function watch(face) {
    if (room===pickup) peek(typeof face==="number" ? "gugu/"+face : poses[face[0]]+face.slice(1));
    else pose(face);
  }
  function leave() {
    visiting = false;
    if (doorPose) door(0);
    if (!by("closed").hidden) return;
    hidePet();
    clearLine();
    watch(room===desk ? 8 : 1);
    idleSoon();
  }
  function dismissVisitor() {
    lastBell = -Infinity;
    if (pet.hasAttribute("data-flick")) {
      clearTimeout(clock);
      queue = [];
      restPet();
      idleSoon();
    }
    if (invited==="apprentice") hidePet();
    invited = "";
    if (!visiting) return;
    clearTimeout(clock);
    queue = [];
    silence();
    leave();
  }
  function cameo(shots,finish=leave) {
    invited = "";
    if (prefs.reduce || document.hidden || by("modal").open) return idleSoon();
    clearTimeout(idleClock);
    visiting = true;
    play(shots,finish);
  }
  // Each sculpture has a different silhouette. Register its paws to the sill
  // and keep the tail planted as the shoulders and chin sink.
  const widths = {0:.8,1:.65,2:.58,3:158/178,4:177/178,6:217/215,8:1.22,9:.91,10:1.02,11:1.14,12:1.18,13:1.18,14:1.2};
  function perch(i,below=0) {
    const {x,y,size}=anchor;
    const width=size*(widths[i] || 1);
    appear(i,x-(i>=6 ? (width-size)*.33 : 0),y,width);
    pet.style.transform = below ? "translateY("+below+"%)" : "";
    pet.style.clipPath = below ? "inset(0 0 "+below+"% 0)" : "";
  }
  const sit = (i,hold,face,below=0,say) => [hold,()=>{
    perch(i,below);
    watch(face);
    if (say) remark(say,say==="apprentice" ? 1 : undefined);
  }];
  function curlUp() {
    perch(8);
  }
  function flickTail() {
    restHint("cat");
    const poses = Math.random()<.5 ? [0,1,3,4,4,3,1,0] : [0,1,2,3,2,1,0,0,1,0];
    pet.dataset.flick="";
    play(poses.map(i=>[1,()=>pet.style.setProperty("--pose",i)]),()=>{
      restPet();
      idleSoon();
    });
  }
  function nap() {
    visiting = false;
    clearLine();
    curlUp();
    watch(room===desk ? 8 : 1);
    idleSoon();
  }
  const settleCat = () => [
    sit(9,3,"i8"),sit(10,2,"i2"),sit(11,3,"i3"),sit(12,4,0),sit(8,6,"i4")
  ];
  function catSpot() {
    if (room===pickup) return portrait.matches ? {x:13,y:86,size:15} : {x:79,y:81,size:9};
    if (room===desk) return portrait.matches ? {x:82,y:62,size:14} : {x:91,y:74,size:8};
    return portrait.matches ? {x:82.4,y:63,size:14} : {x:79.6,y:68.5,size:7.8};
  }
  function nightShift() {
    anchor = catSpot();
    cameo([
      sit(8,1,"i5",62),sit(8,2,"i7",18),sit(8,1,"i7"),
      sit(7,5,2,0,"cat"),sit(6,5,"i7"),sit(6,3,"i8"),
      sit(7,4,"i2"),...settleCat()
    ],nap);
  }
  // The thick package has a tag baked into the clay. The flattened one has
  // a swinging tag. Both call the same puppet from the first visible frame.
  function followParcel(packet,air=0,fx) {
    const ledge=[0,0,45,48.5,52.5,59.8][packet];
    anchor = portrait.matches
      ? {x:82.5,y:ledge*.65+23.6,size:15}
      : {x:73.4,y:ledge,size:9.2};
    perch(fx==="thump" || fx==="sit" ? 5 : air>.25 ? 4 : 3);
  }
  callMouse.onclick = () => {
    if (prefs.reduce || !(workingShot || busy) || room!==desk || callMouse.hidden) return;
    nextHint.set(replay,Infinity);
    if (invited==="apprentice") return pet.click();
    invited="apprentice";
    followParcel(currentPacket);
    sound("tap",.35);
  };
  const capFrames = ["reach","brim","peek","caught","attention","salute"];
  const capPose = (name,hold,face,say) => [hold,()=>{
    perch(3);
    pet.dataset.salute=name;
    pet.style.setProperty("--pose",capFrames.indexOf(name));
    watch(face);
    if (say) remark(say);
  }];
  // Hold Gugu's stare for a quarter second after the paw snaps up.
  // His eyes close before the wing drops. Both puppets share one clock.
  function returnSalute({say, stepDown = false}) {
    return [
      capPose("salute",3,"i9",say),
      show("r0",1),show("r1",2),show("r2",2),show("r3",1),
      capPose("attention",1,"r3"),show("r1",1),
      sit(3,1,"r0",stepDown ? 33 : 0),sit(3,1,8,stepDown ? 75 : 0)
    ];
  }
  // Keep the original 23 exposures plus two for the exit.
  function straightenCap() {
    const pause=Math.random()<.5 ? 1 : 0;
    return [
      [1,()=>{restHint("mouse");perch(3);watch(8);}],
      capPose("reach",2,8),capPose("brim",3+pause,8),capPose("peek",2,"i8"),
      capPose("caught",2,"i9"),capPose("attention",2-pause,"i9"),
      ...returnSalute({stepDown:room===desk})
    ];
  }
  function apprentice(alreadyHere=false, greeting="apprentice") {
    if (prefs.reduce || document.hidden || by("modal").open) return dismissVisitor();
    followParcel(5);
    cameo([
      ...(alreadyHere ? [sit(3,2,"i7")] : [sit(3,1,"i6",75),sit(3,1,"i7",37),sit(3,2,"i7")]),
      sit(4,3,"i7"),sit(5,5,"i7",0,greeting),sit(5,4,2),
      sit(3,3,"x7"),sit(4,2,"i8"),sit(5,6,"x6"),
      ...(hintDue("mouse") && quiet() ? straightenCap() : [sit(3,23,"i7"),sit(3,1,"i8",33),sit(3,1,8,75)])
    ]);
  }
  // Spend the existing seven exposures of the snail's pause on a ripple
  // from one feeler to the other. Its feet, satchel and route stay put.
  function feelers([duration,placeSnail]) {
    if (!hintDue("snail")) return [[duration,placeSnail]];
    const poses = Math.random()<.5 ? [1,2,3,4,5,6,7] : [6,5,4,3,2,1,0];
    return poses.map((pose,i)=>[duration/poses.length,()=>{
      if (!i) {
        placeSnail();
        if (!quiet() || pet.matches(":hover, :focus-visible")) return;
        restHint("snail");
        pet.dataset.twitch="";
      }
      if (pet.hasAttribute("data-twitch")) pet.style.setProperty("--pose",pose);
    }]);
  }
  // Creep out from behind the post, bow, then pass behind cart 39.
  const crawl = (i,hold,progress,face,say) => [hold,()=>{
    const [start,end,floor,width] = portrait.matches ? [4,20.4,82,16.8] : [30.25,36.1,82.6,8.3];
    if (pet.nextElementSibling!==truck) truck.before(pet);
    pet.style.zIndex = "0";
    cartProgress = progress;
    const x = start+(end-start)*progress;
    const w = width*[1,.82,.77][i];
    appear(i,x,floor,w);
    const left = Math.max(0,50-(x-start)/w*100);
    pet.style.clipPath = left ? "inset(-30% 0 0 "+left+"%)" : "";
    watch(face);
    if (say) remark(say);
  }];
  const behindCart = () => [
    crawl(1,3,.55,"i7"),crawl(0,2,.68,"i6"),crawl(1,2,.89,"i7"),crawl(0,2,1.04,"i6"),
    crawl(1,2,1.25,"i8"),crawl(0,2,1.45,"i1"),crawl(1,1,1.73,"i1")
  ];
  function express() {
    cameo([
      crawl(0,2,-.34,"i4"),crawl(1,2,-.09,"i5"),crawl(0,2,.13,"i6"),
      crawl(1,3,.32,"i7","express"),crawl(0,3,.48,"i6"),...feelers(crawl(1,7,.51,2)),
      crawl(2,9,.51,"i8"),crawl(1,6,.52,"i6"),...behindCart()
    ]);
  }
  function visit(who) {
    const streetSet = room.id==="street", narrow = streetSet && portrait.matches;
    if (who===2) {
      if (streetSet) return nightShift();
      anchor = catSpot();
      return cameo([sit(6,10,1),sit(7,8,2),...settleCat()],nap);
    }
    if (who===1) {
      // Keep the introductory line for the first deliberate invitation.
      if (room===desk) return intact() ? idleSoon() : apprentice(false,"petMouse");
      anchor = narrow ? {x:72,y:89,size:15} : {x:80,y:88,size:7.2};
      if (hintDue("mouse")) return cameo([sit(3,3,1),sit(3,2,"x7"),...straightenCap()]);
      return cameo([sit(3,5,1),sit(4,4,"x7"),sit(5,9,2),sit(3,12,1,0,"petMouse")]);
    }
    snail = (snail+1)%3;
    const steps = narrow ? 6 : 11, size = narrow ? 19 : 9;
    const shots = [];
    for(let j=0;j<steps;j++) {
      const x = streetSet ? (narrow?49:35)+snail*(narrow?12:14)+j*1.6 : 28+j*.52;
      shots.push([3,()=>{
        anchor = {x,y:streetSet?95:59.8,size};
        perch(j%2);
        watch(j===2?"x7":1);
      }]);
    }
    shots.push(...feelers([7,()=>{perch(2);watch(2);sound("coo2");}]));
    cameo(shots);
  }
  pet.onclick = () => {
    if (pet.hidden || prefs.reduce || document.hidden || by("modal").open) return;
    nextHint.set(pet.dataset.animal,Infinity);
    if (workingShot || busy) {
      if (invited==="apprentice") { perch(5);remark("petMouse"); }
      return;
    }
    clearLine();
    silence();
    door(0);
    if (catHere()) {
      if ([6,7,9,10].includes(petPose)) {
        cameo([sit(9,2,"i7"),sit(6,6,2,0,"petCat"),sit(7,4,"i7"),...settleCat()],nap);
        return;
      }
      cameo([
        sit(12,1,"i5"),sit(13,4,"i7",0,"petCat"),sit(14,7,"i6"),
        sit(13,4,"i7"),sit(12,4,"i8"),sit(13,3,"i7"),sit(12,3,"i8"),sit(8,6,0)
      ],nap);
    } else if (pet.dataset.animal==="mouse") {
      cameo([
        capPose("attention",2,"i9"),...returnSalute({say:"petMouse"}),
        sit(5,6,"x6"),sit(3,5,"i8"),sit(3,1,8,33),sit(3,1,8,75)
      ]);
    } else if (cartProgress!==undefined) {
      const at = Math.max(.48,Math.min(.56,cartProgress));
      cameo([
        crawl(1,2,at,"i5"),crawl(2,8,at,"i7","petSnail"),crawl(1,4,at,"i8"),
        crawl(2,5,at,"i7"),...behindCart()
      ]);
    } else {
      cameo([sit(1,3,"i7"),sit(2,9,2,0,"petSnail"),sit(1,6,"i6"),sit(2,12,1)]);
    }
  };
  function phone() {
    halt(true);
    play([
      show("x9",5,()=>sound("ding")),show("x10",8,()=>line("是的，局长。","Yes, Postmaster.","coo2")),
      show("x11",17,()=>line("当然，我热爱这份工作。","Of course I adore my job.")),
      show("x9",4,()=>sound("flap")),show("x6",10,()=>sound("sigh")),show(1,4)
    ],()=>idleSoon());
  }
  const door = i=>{
    doorPose=i;
    frame(cuckoo.firstElementChild,"clock"+i);
    cuckoo.setAttribute("aria-label",!by("closed").hidden ? "Replay the clock bird's farewell" :
      i ? "Greet the clock bird" : "Wake the clock bird");
  };
  function hintDue(key) {
    return performance.now() >= (nextHint.get(key) ?? 0);
  }
  function restHint(key) {
    nextHint.set(key,performance.now()+28000+Math.random()*18000);
  }
  function hintReady(prop) {
    return hintDue(prop) &&
      pet.hidden && caption.hidden && by("notice").hidden &&
      !prop.matches(":hover, :focus-visible");
  }
  function hint(prop) {
    restHint(prop);
    if (prop===replay) {
      // Twelve exposures per second. Only the clay tag moves around its
      // string. The button stays put throughout the diminishing swing.
      const swing = Math.random()<.5 ? [-3,-8,-11,-10,-5,1,5,6,4,1,-2,-3,-1,1] :
        [2,6,8,7,3,-2,-5,-4,-1,2,2,1];
      return cameo(swing.map(angle=>[1,()=>{tag.style.transform="rotate("+angle+"deg)";}]));
    }
    // The sleepy bird listens with its beak shut. When Gugu looks up,
    // the little door shuts before he can get a good look.
    const peep = [11+Math.floor(Math.random()*5),()=>door(1)];
    if (!by("closed").hidden || Math.random()<.35) return cameo([peep]);
    cameo([[6,()=>door(1)],show("i6",3),show("i7",4),
      show("i7",4,()=>door(0)),show("i8",4)]);
  }
  function quiet() {
    return !prefs.reduce && !document.hidden && !by("modal").open && by("drop").hidden &&
      !by("offDuty").disabled && !busy && !workingShot;
  }
  function waveAfterHours(repeat=false) {
    if (prefs.reduce || document.hidden) return;
    clearTimeout(idleClock);
    const open = (i,hold,fx) => [hold,()=>{
      door(i);
      room.classList.toggle("farewell",i!==0);
      fx?.();
    }];
    play([
      open(repeat?1:0,3),
      open(1,3,()=>sound("tap",.35)),
      open(2,10,()=>{
        if (repeat) remark("closing",0,true);
        else sound("coo2",.35);
      }),
      open(1,2),open(2,9),open(1,4),open(0,1)
    ],()=>{
      // One last silent look out of the window if nobody has found him.
      if (!repeat && nextHint.get(cuckoo)!==Infinity) {
        idleClock=setTimeout(()=>{
          if (!by("closed").hidden && quiet() && hintReady(cuckoo)) hint(cuckoo);
        },13000+Math.random()*7000);
      }
    });
  }
  function clockBird() {
    if (room.id!=="street") return;
    nextHint.set(cuckoo,Infinity);
    if (!by("closed").hidden) {
      if (visiting) dismissVisitor();
      return waveAfterHours(true);
    }
    if (closing && doorPose===2) {
      door(1);
      remark("petClock");
      return;
    }
    if (prefs.reduce || workingShot) return sound("ding");
    const answer = doorPose!==0;
    halt(true);
    if (answer) {
      play([show("i7",2,()=>door(1)),show(2,6,()=>{door(2);remark("petClock");}),
        show("i7",3,()=>door(1)),show("x7",7,()=>door(2)),show("i8",3,()=>door(1)),
        show(1,10,()=>door(0))],()=>idleSoon());
      return;
    }
    play([
      show("i6",2,()=>door(1)),show("i7",5,()=>{door(2);sound("coo2");}),
      show("i8",3,()=>door(1)),show("i7",5,()=>{door(2);sound("coo2");}),
      show("i6",2,()=>door(0)),show("i1",4),show("i8",8,()=>line("好极了，真是可靠的同事。","A most dependable colleague.","sigh")),show(1,8)
    ],()=>idleSoon());
  }
  cuckoo.onclick = clockBird;
  function teaBreak() {
    return [
      show("t8",2),show("t0",2),show("t1",3),show("t2",2),
      show("t3",8),show("t4",4),show("t3",6),show("t2",1),
      show("t1",2),show("t0",1),show("t8",3,()=>sound("tap",.3)),show(1,3)
    ];
  }
  function doze() {
    return [
      show("i0",3),show("i1",6),show("i2",5),show("i1",3),show("i3",6),
      show("i4",2),show("i5",3),show("i6",3),show("i8",4),show(1,3)
    ];
  }
  function checkTime() {
    return [
      show("i8",2),show("i6",2),show("i7",10),show("i6",2),
      show("i7",5),show("i8",5),show("i0",3),show(1,3)
    ];
  }
  let lastIdle = -1;
  let heardClock = false;
  function tuneIn() {
    if (heardClock || room.id!=="street" || !by("closed").hidden || !quiet() ||
        visiting || queue.length || !pet.hidden || !caption.hidden) return;
    heardClock = true;
    clearTimeout(idleClock);
    play([
      show("i4",2),show("i6",2),show("i7",7),show("i6",2),
      show("i7",4,()=>{
        if (PostRadio.enabled && quiet()) line("噢，怎么才三点？","Oh, is it only three?","sigh");
      }),
      show("i8",3),show("i0",4),show(1,4)
    ],()=>idleSoon());
  }
  function idleSoon(ms = 3800+Math.random()*5500) {
    clearTimeout(idleClock);
    if (prefs.reduce) return;
    if (room===desk && pet.hidden && !replay.hidden && !nextHint.has(replay)) ms=1700+Math.random()*900;
    if (catHere() && !nextHint.has("cat")) ms=2000+Math.random()*850;
    idleClock = setTimeout(()=>{
      if (!by("closed").hidden) return;
      if (!quiet()) return idleSoon();
      if (catHere() && petPose===8 && hintDue("cat") && caption.hidden && by("notice").hidden &&
          !pet.matches(":hover, :focus-visible")) return flickTail();
      let pick = Math.floor(Math.random()*16);
      if (pick === lastIdle) pick = (pick+3)%16;
      if (catHere() && pick<3) pick=5;
      lastIdle = pick;
      if (room.id==="pickup") {
        if (pick<3) visit(2);
        else if (pick<8) windowTake([["idle/4",6],["extra/7",6],["idle/8",2],["idle/1",4]]);
        else windowTake([["idle/2",6],["idle/1",5],["idle/3",7],["idle/1",3]]);
        return;
      }
      if (room.id!=="street" && room.id!=="desk") return;
      const tea = pick===3 || pick===11;
      if (room===desk && done && !replay.hidden && !intact() && hintReady(replay)) return hint(replay);
      if (room.id==="street" && !tea && hintReady(cuckoo)) return hint(cuckoo);
      if (pick===8) return phone();
      if (pick<3 && !(room.id==="desk" && (stage.clientWidth<640 || portrait.matches))) return visit(pick);
      const rest = tea ? teaBreak() :
        pick===4 ? [show("x6",6),show("x5",4),show(1,8)] :
        pick===5 || pick===12 ? doze() :
        pick===6 || pick===9 ? checkTime() :
        [show("i0",1),show("i1",2),show("i8",2),show(1,4)];
      play(rest,()=>idleSoon());
    },ms);
  }
  function ring() {
    sound("bell");
    if (!prefs.reduce && !document.hidden) PostBell.ring(room,portrait.matches);
  }
  let poke = 0;
  function greet() {
    if (busy || workingShot || !by("closed").hidden) {sound("coo2");return;}
    halt(true);
    if (room.id==="desk" && !prefs.reduce && !intact() && !catHere() && poke%3===2) {
      poke++;
      workingShot = true;
      perform("jump");
      return;
    }
    const quips = [
      ["我看得见您。","I can see you, you know."],
      ["噢，您是什么时候进来的？","How long have you been there?"],
      ["请给我一点私人空间，先生。","A little privacy, if you please."],
      ["三十九年了，我竟然还在干这个。","Thirty-nine years on the job. Good grief."],
      ["就不能让我喝上一口吗？","Just one sip, if you please."]
    ];
    const i = poke++ % quips.length;
    line(...quips[i]);
    if (!prefs.reduce) {
      const answer = i===4 ? teaBreak() : i===1 ? doze() : i===3 ? checkTime() :
        [show("i4",2),show("i5",3),show("x6",6),show("i6",2),show("x7",8),show(1,2)];
      play(answer,()=>idleSoon());
    }
  }
  function finishClosing() {
    closing = workingShot = false;
    room.classList.add("night");
    by("closed").hidden = false;
    door(0);
    bird.hidden = true;
    sound("flap");
    waveAfterHours();
  }
  function closeShop() {
    street(true);
    halt();
    // The closing recording already includes the bell on its first beat.
    if (!PostRadio.enabled) sound("bell");
    if (!prefs.reduce && !document.hidden) PostBell.ring(room,portrait.matches);
    if (prefs.reduce || document.hidden) return finishClosing();
    closing = workingShot = true;
    // The shutter still drops on exposure twelve. The clock can wave
    // independently while the closed sign and bell are already usable.
    room.classList.add("farewell");
    play([show("i7",2,()=>door(1)),show("i7",2,()=>{door(2);remark("closing",0);}),
      show("x8",5),show("i7",1),show(3,2,()=>door(1))],finishClosing);
  }
  function settle() {
    by("radio").classList.toggle("still",prefs.reduce);
    const wasClosing = closing, wasPressing = pressing;
    PostBell.stop();
    halt();
    if (wasClosing) return finishClosing();
    if (!by("closed").hidden) return;
    if (room.id==="street" && !done && !wasPressing) pose(1);
    else if (stamped) {
      cut("pickup");
      peek("idle/1");
      frame(truck.firstElementChild,"sealed");
      truck.removeAttribute("style");
    } else seated();
    idleSoon();
  }
  by("bell").onclick = () => {
    const now = performance.now();
    if (!by("closed").hidden) street();
    else if (catHere()) pet.click();
    else if (!workingShot && !busy && !prefs.reduce && !document.hidden) {
      const twice = now-lastBell <= 1100;
      halt();
      if (twice) nightShift();
      else {
        lastBell = now;
        play([show("i4",2),show("i5",3),show("i7",6),show("i8",2),show(1,3)],()=>idleSoon());
      }
    }
    ring();
  };
  by("closed").onclick = () => { street(); ring(); };
  by("pickupBell").onclick = () => {
    dismissVisitor();
    ring();
    if (prefs.reduce || !pickup.classList.contains("sent")) return;
    clearTimeout(idleClock);
    windowTake([["idle/5",5],["extra/7",11],["idle/8",2],["idle/1",4]]);
  };
  bird.onclick = greet;
  replay.onclick = () => {
    if (workingShot || busy || prefs.reduce || room.id !== "desk") return;
    nextHint.set(replay,Infinity);
    halt();
    invited = "apprentice";
    workingShot = true;
    perform("jump");
  };
  by("window").onclick = () => {
    halt();seated();idleSoon();
  };
  still.addEventListener("change",()=>{
    if (!prefs.motionChoice) { prefs.reduce = still.matches; settle(); }
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden) settle();});
  street();
  window.PostStage = {
    street, intake, deliver, closeShop, prefs, settle, silence, sound, proofAside, cancelled, dismissVisitor, tuneIn,
    beforeLanding() { return pressing && !landed && !intact(); },
    effort() {
      if (by("modal").open || done || document.hidden || room.id!=="desk") return;
      line("噢，老天……这一包可真有点儿费劲。","Good heavens… this one's putting up a fight.","coo2");
      if (!prefs.reduce && busy) {
        play([show("x7",3),show("x5",6),show("x6",3),show(8,4)],seated);
      }
    },
    showResults(kind="") { halt(); outcome=kind; busy = stamped = false; done = true; seated();idleSoon(); },
    results(kind="normal") {
      outcome=kind;
      done = true;
      if (!by("modal").open) sound("ding",.25);
      // A fast result can arrive while the cards are still being inspected.
      // Finish that cut, but never start a jump when the original was kept.
      if (intact()) {
        if (room===desk || !workingShot) passThrough();
        return;
      }
      if (busy) {
        const requested = invited==="apprentice";
        busy=false; halt(); seated();
        if (requested) apprentice(); else verdict();
      }
      if (room.id === "desk" && !workingShot) replay.hidden = prefs.reduce;
    },
    progress(fraction) { by("dial").style.setProperty("--angle",(-166 + 143*fraction)+"deg"); }
  };
})();
