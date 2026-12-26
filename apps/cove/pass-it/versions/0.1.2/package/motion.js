(() => {
  "use strict";
  const { $, motion, pref } = UI;
  const machine = $("machine"), handle = $("lever"), stick = $("stick");
  const tracks = new Map();
  let gesture, rest, lookTimer, searchTimer, looking = false, glance = 0;
  const moving = () => !document.hidden && motion();
  const visible = () => !!$("head").getClientRects().length &&
    document.querySelector(".illustration").offsetHeight > 0;
  const transform = (...frames) => frames.map(frame => typeof frame === "string" ? {transform:frame} : frame);
  const at = (offset, value) => ({offset,transform:value});
  const home = "translate(0px,0px) rotate(0deg)";
  const ease = "cubic-bezier(.23,.68,.23,1)";

  // A gesture owns one track per articulated part. A newer gesture replaces
  // the previous movement without letting an old finish callback reset it.
  function play(node, frames, duration, delay = 0, easing = ease) {
    if (!moving()) return;
    const part = typeof node === "string" ? $(node) : node;
    tracks.get(part)?.cancel();
    const animation = part.animate(frames,{duration,delay,easing,fill:"backwards"});
    tracks.set(part,animation);
    animation.onfinish = animation.oncancel = () => {
      if (tracks.get(part) === animation) tracks.delete(part);
    };
  }
  function interruptFeed() {
    for (const id of ["ticket","rollers","printed"]) tracks.get($(id))?.cancel();
  }
  function stopSearch() {
    clearTimeout(searchTimer);
    searchTimer = undefined;
  }
  function stop() {
    for (const animation of tracks.values()) animation.cancel();
    tracks.clear();
    stopSearch();
    clearTimeout(lookTimer);
    looking = false;
    machine.classList.remove("looking");
  }
  function blink(delay=0) {
    play("eyelid",transform("scaleY(0)", at(.38,"scaleY(1)"), at(.55,"scaleY(1)"),"scaleY(0)"),154,delay,"ease-in-out");
  }
  function twinkle(delay=0) {
    for (const [id,lag] of [["starLeft",0],["starRight",84]]) {
      play(id,transform("scale(1)",at(.26,"scale(.56)"),at(.62,"scale(1.19)"),"scale(1)"),345,delay+lag,"ease-in-out");
    }
  }
  function tip(delay=0) {
    play("capTip",transform(home,at(.32,"translate(0px,3px) rotate(3.2deg)"),at(.75,"translate(0px,-1px) rotate(-.6deg)"),home),490,delay,"ease-in-out");
    play("badgeFlash",[{opacity:0},{opacity:.96,offset:.35},{opacity:0}],230,delay+180);
  }
  function shine(delay=0) {
    play("glint",[{opacity:0,transform:"translateX(0)"},{opacity:.7,offset:.38},
      {opacity:0,transform:"translateX(355px)"}],360,delay,"ease-in-out");
  }
  function idle() {
    clearTimeout(rest);
    if (!moving()) return;
    rest = setTimeout(() => {
      if (moving() && !tracks.size && !looking && !gesture && visible() && !document.querySelector("dialog[open]")) {
        if (machine.dataset.mode === "send") {
          if (++glance % 3 === 0) tip();
          else blink();
        } else {
          play("lensEye",transform(home,at(.24,"translateX(-10px)"),at(.68,"translateX(-10px)"),home),650,0,"ease-in-out");
        }
      }
      idle();
    },6500 + Math.random()*3500);
  }

  // Gaze tracks a run of keystrokes, never restarts its animation per key.
  function writing() {
    if (!moving() || !visible()) return;
    clearTimeout(lookTimer);
    if (!looking) {
      machine.classList.add("looking");
      looking = true;
    }
    lookTimer = setTimeout(() => {
      machine.classList.remove("looking");
      looking = false;
    },720);
  }
  function decideMode(receive) {
    const btn = $(receive ? "receive" : "send").querySelector("i");
    play(btn, transform("translateY(3px) scale(.84)",at(.54,"translateY(-2px) scale(1.09)"),home),240);
    if (!moving() || !visible()) return;
    // The glove leaves along an arc around the elbow. The other hand
    // rises from behind the machine, so neither pose needs to be morphed.
    const exchange = (id,from,overshoot,enter) => {
      const raised = {opacity:1,transform:home};
      const lowered = {opacity:0,transform:from};
      if (enter) play(id,[lowered,{opacity:1,offset:.25},{opacity:1,transform:overshoot,offset:.8},raised],260,126);
      else play(id,[raised,{opacity:1,transform:overshoot,offset:.12},{opacity:1,offset:.52},lowered],158,0,"ease-in");
    };
    exchange("letter","translate(45px,44px) rotate(37deg)","translate(-4px,-2px) rotate(-1.3deg)",!receive);
    exchange("reader","translate(-12px,78px) rotate(62deg)","translate(1px,-2px) rotate(-1deg)",receive);
    // The glass is transparent until it reaches the face.
    play("focusEye",receive ? [{opacity:0},{opacity:1}] : [{opacity:1},{opacity:0}],65,receive ? 207 : 12,"ease-in-out");
    play("head",transform(home,at(.42,"translate(-2px,3px) rotate(2deg)"),home),370,0,"ease-in-out");
    blink(13);
    if (receive) shine(216);
    else tip(194);
    twinkle(235);
  }
  function position(f) {
    return "translateY(" + 60*f + "px) rotate(" + 12*f + "deg)";
  }
  function crank() {
    if (!moving() || !handle.offsetWidth) return;
    const start = gesture?.distance || 0;
    play(stick, transform(position(start),at(.28,position(1)),at(.38,position(.98)),
      at(.73,position(-.054)),at(.88,position(.018)),position(0)),380,0,"cubic-bezier(.26,.56,.5,1)");
    play("handleGlare",transform(home,at(.4,"translate(10px,4px) rotate(-9deg)"),home),380);
    play("handleArrow",transform(home,at(.3,"translate(3px,6px)"),home),270);
  }
  function feed() {
    if (!moving()) return;
    const small = machine.clientWidth < 840;
    const delay = small ? 0 : 74, duration = small ? 185 : 248;
    crank();
    const track = $("ticket");
    play("rollers",transform("translateY(-12px)","translateY(0)"),duration,delay,"linear");
    play(track, transform(small ? "translateY(-32%)" : "translateY(-102%)",
      at(.82,"translateY(2px)"),at(.95,"translateY(-1px)"),"translateY(0)"),duration,delay,"cubic-bezier(.27,.56,.34,1)");
    // Hold the matrix out of the moving sheet. It appears in one frame on
    // its final pixel grid and is left untouched by the finishing accents.
    play($("printed"),[{visibility:"hidden"},{visibility:"hidden"}],delay+duration);
    play(document.querySelector(".sparks"),transform("scale(.9)",at(.32,"scale(1.06)"),"scale(1)"),275,delay+duration-60);
    if (!visible()) return;
    play("letter",transform(home,at(.26,"translate(-17px,1px) rotate(1.8deg)"),
      at(.61,"translate(5px,-2px) rotate(-3.2deg)"),at(.83,"translate(-1px,0px) rotate(.6deg)"),home),445,0,"ease-in-out");
    play("head",transform(home,at(.56,"translate(3px,4px) rotate(1.8deg)"),home),450,0,"ease-in-out");
    for (const pupil of document.querySelectorAll(".gaze")) {
      play(pupil,transform("translate(0px,3px)",at(.42,"translate(6px,-1px)"),at(.76,"translate(6px,-1px)"),home),660,0,"ease-in-out");
    }
    tip(delay+52);
    twinkle(delay+duration-70);
  }
  function search() {
    if (searchTimer || !moving() || !visible()) return;
    let count=0;
    function sweep() {
      if (!moving() || !visible() || machine.dataset.mode !== "receive" || ++count>3) return;
      play("reader",transform(home,at(.23,"translate(-6px,1px) rotate(-1deg)"),
        at(.68,"translate(8px,0px) rotate(.6deg)"),home),810,0,"ease-in-out");
      play("lensEye",transform(home,at(.28,"translate(-17px,-5px)"),at(.6,"translate(-1px,-8px)"),home),790,0,"ease-in-out");
      shine(100);
      searchTimer=setTimeout(sweep,860);
    }
    sweep();
  }
  function resolve(found) {
    stopSearch();
    if (!moving()) return;
    if (visible()) {
      if (found) {
        play("lensEye",transform(home,at(.44,"translate(3px,-11px)"),home),445,0,"ease-in-out");
        twinkle(72);
      } else {
        play("capTip",transform(home,at(.38,"translate(-1px,2px) rotate(1.8deg)"),home),540);
        play("lensEye",transform(home,at(.32,"translate(-19px,-8px)"),at(.56,"translate(-19px,-8px)"),home),620,0,"ease-in-out");
      }
    }
    const receipt = $(found ? "decoded" : "idle");
    play(receipt.querySelector(".postmark"),[
      {transform:"rotate(-9deg) scale(1.21)",opacity:0},{transform:"rotate(-2deg) scale(.96)",opacity:1,offset:.64},{transform:"none"}
    ],218,40);
    if (found) play("resultText",[{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"none"}],160);
  }
  function release() {
    handle.classList.remove("drag");
    stick.style.removeProperty("transform");
    gesture = undefined;
  }
  function cancel() {
    stop();
    release();
    idle();
  }
  function connect(run) {
    handle.onpointerdown = e => {
      if (!moving() || e.button !== 0 || !e.isPrimary) return;
      tracks.get(stick)?.cancel();
      handle.setPointerCapture(e.pointerId);
      gesture = {id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};
    };
    handle.onpointermove = e => {
      if (!gesture || e.pointerId !== gesture.id || !handle.hasPointerCapture(e.pointerId)) return;
      const travel = Math.max(e.clientX-gesture.x, e.clientY-gesture.y, 0);
      gesture.distance = Math.min(1,travel/(handle.clientWidth*.56));
      handle.classList.add("drag");
      stick.style.transform = position(gesture.distance);
    };
    handle.onpointercancel = release;
    handle.onlostpointercapture = () => {
      const last = gesture;
      setTimeout(() => { if (gesture === last) release(); },0);
    };
    handle.onclick = () => { run(); release(); };
    document.addEventListener("visibilitychange",cancel);
    pref.addEventListener("change",cancel);
    idle();
  }
  window.PassMotion = Object.freeze({connect,cancel,interruptFeed,writing,decideMode,feed,crank,search,stopSearch,resolve});
})();
