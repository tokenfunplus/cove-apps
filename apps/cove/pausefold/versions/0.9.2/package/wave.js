(() => {
  "use strict";
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));

  // Cache a 10 ms peak envelope. Keep the editing model in sample frames.
  function peaks(channels, rate) {
    const stride = Math.max(1, Math.round(rate * .01));
    const values = new Float32Array(Math.ceil(channels[0].length / stride));
    let high = .001;
    for (const ch of channels) {
      for (let i=0,k=0; i<ch.length; i+=stride,k++) {
        let peak = values[k];
        const stop = Math.min(ch.length, i+stride);
        for (let j=i;j<stop;j++) peak = Math.max(peak,Math.abs(ch[j]));
        values[k] = peak;
        high = Math.max(high,peak);
      }
    }
    for (let i=0;i<values.length;i++) values[i] = Math.sqrt(values[i]/high);
    return {stride, values};
  }

  // Sample the two sides of the selected pause. The original audio determines
  // the profile, while the length of the central bridge follows the edit.
  function profile(env, gap, rate) {
    const {stride,values} = env;
    const samples = new Float32Array(256);
    for (let i=0;i<samples.length;i++) {
      let center;
      if (!gap) center = i*values.length/256;
      else if (i<128) center = (gap.start - (128-i)*rate/64)/stride;
      else center = (gap.end + (i-128)*rate/90)/stride;
      const low = Math.max(0,Math.floor(center-12)), high = Math.min(values.length,Math.ceil(center+12));
      let sum = 0;
      for (let j=low;j<high;j++) sum += values[j]*(1-Math.abs(j-center)/13);
      samples[i] = clamp(sum/13,0,1);
    }
    return samples;
  }

  // Only secondary material parameters ease. Seam coordinates always come
  // from the same edit that positioned the ruler and the grip.
  function create(canvas,onScene) {
    const motion = document.getElementById("motion");
    const instrument = document.getElementById("instrument");
    const awareness = PauseAwareness.create();
    let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hidden = false, raf = 0, stamp = 0, dirty = true, recording = false;
    let previous, draw, levels, responsive = true, quality = 1;
    const director=PauseScenes.director((scene,touring)=>{
      canvas.dataset.scene=String(scene);
      onScene(scene,touring);
      // Stage one likely successor while the current view is already moving.
      // No additional scenes run or allocate full-size targets in the background.
      const next=touring?(scene===6?3:scene+1):[0,3,4,5,3,3,3][scene];
      if(!moving||recording||!draw?.prepare||!window.requestIdleCallback)return;
      window.requestIdleCallback(()=>{
        if(!moving||recording||document.hidden||hidden||s.dragging||director.current!==scene)return;
        try { draw.prepare?.(next); }
        catch (err) { console.warn("Deferred scene preparation.",err.message); }
      });
    });
    const s = {
      transition:"immersive", release:1, heal:1, depth:0, distance:Infinity, atRisk:false, wordJoin:false, spliced:false,
      seconds:0, time:0, energy:0, low:0, high:0, progress:-1, stress:0,
      pointerX:0, pointerY:0, sense:PauseAwareness.still, seed:0, blend:1, previousSeed:0,
      levels:new Float32Array(256)
    };
    const audio = {energy:0, low:0, high:0};
    const initialLevels = new Float32Array(256);
    function schedule() {
      if (!recording && !raf && !hidden && !document.hidden && levels) raf = requestAnimationFrame(frame);
    }
    function software() {
      if (canvas.dataset.renderer === "canvas") return;
      if (canvas.dataset.renderer === "webgl") {
        // A canvas cannot change context type after WebGL is initialized.
        const next = canvas.cloneNode(false);
        canvas.replaceWith(next);
        canvas = next;
      }
      canvas.dataset.renderer = "canvas";
      draw = PauseFallback(canvas);
      dirty = true;
      schedule();
    }
    try {
      const gl = canvas.getContext("webgl", {alpha:false, antialias:true, preserveDrawingBuffer:true,
        premultipliedAlpha:false, powerPreference:"low-power"});
      if (!gl) software();
      else {
        canvas.dataset.renderer = "webgl";
        draw = PauseScenes.pipeline(gl);
        canvas.addEventListener("webglcontextlost", event => {event.preventDefault(); software()});
      }
    } catch (err) {
      console.warn("Using software rendering.", err.message);
      software();
    }
    let slow = 0;
    function paint(now, capture = false) {
      const lightweight = canvas.dataset.renderer === "canvas";
      const interval = lightweight ? 1000 / 24 : (s.dragging || s.progress >= 0 ? 1000 / 60 : 1000 / 35);
      if (!dirty && !capture && now - stamp < interval - 1) return;
      const dt = stamp ? clamp((now - stamp) / 1000,0,.1) : 0;
      if (moving && stamp && now > stamp && !capture) {
        // Keep high pixel density on fast displays, back off on a busy GPU.
        slow = now - stamp > 68 ? slow + 1 : Math.max(0,slow-1);
        if (slow >= 7) { quality = Math.max(.6,quality*.85); slow = 0; }
      }
      stamp = now;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1,(lightweight ? 1320 : capture ? 1440 : 2400)/w,
        Math.sqrt((lightweight ? 820000 : capture ? 1000000 : 2400000)/(w*h))) * quality;
      const width = Math.max(1,Math.round(w*dpr)), height = Math.max(1,Math.round(h*dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (moving) {
        s.time += dt;
        s.release=s.dragging?0:Math.min(1,s.release+dt*.93);
        s.heal=s.dragging?1:Math.min(1,s.heal+dt/2.25);
        s.blend = Math.min(1,s.blend+dt*2.1);
        s.stress *= Math.exp(-6*dt);
        for (const k of ["energy","low","high"]) {
          const alpha = capture ? 1 : 1-Math.exp(-(audio[k]>s[k]?28:9)*dt);
          s[k] += (audio[k]-s[k])*alpha;
        }
        s.sense=awareness.step(dt,s.seed,s.energy);
        const pull=.12+.88*s.sense.watch-.6*s.sense.flinch;
        s.pointerX+=(s.sense.x*pull-s.pointerX)*(1-Math.exp(-6*dt));
        s.pointerY+=(s.sense.y*pull-s.pointerY)*(1-Math.exp(-6*dt));
      }
      const amount = s.blend*s.blend*(3-2*s.blend);
      if (dirty || s.blend < 1 || !s.settled) {
        for (let i=0;i<256;i++) s.levels[i]=initialLevels[i]+(levels[i]-initialLevels[i])*amount;
        s.settled = s.blend === 1;
      }
      try {
        director.draw(s,dt,moving,draw);
      } catch (err) {
        if(lightweight) throw err;
        console.warn("Using software rendering.",err.message);
        software();
        director.draw(s,0,moving,draw);
      }
      // During the tour the scale should come into focus with the seam.
      if(director.touring&&director.current===3&&s.transition==="immersive"){
        const enter=(director.progress-.59)/.31;
        const exit=(PauseScenes.lengths[3]-director.age-.2)/.4;
        instrument.style.setProperty("--calibration",String(clamp(Math.min(enter,exit),0,1)));
      }else if(instrument.style.getPropertyValue("--calibration"))instrument.style.removeProperty("--calibration");
      dirty = false;
    }
    function frame(now) {
      raf = 0;
      if (document.hidden || hidden) return;
      paint(now);
      if (moving) schedule();
    }
    function setMovement(enabled,initial=false) {
      motion.setAttribute("aria-pressed",String(enabled));
      motion.querySelector("small").textContent=PauseLocale.t(enabled?"On":"Off");
      const tour=document.getElementById("playAll");
      tour.disabled=!enabled;
      tour.title=PauseLocale.t(enabled?"Watch all six scenes without changing the recording":"Enable Live motion in Settings to play all scenes");
      if(!initial&&moving===enabled)return;
      moving=enabled;
      stamp=0;
      s.blend=1;
      s.heal=1;
      s.release=enabled&&!levels?0:1;
      instrument.classList.toggle("still",!moving);
      forgetContact();
      s.stress=s.pointerX=s.pointerY=s.energy=s.low=s.high=0;
      if (!enabled) s.progress=-1;
      dirty=true;
      schedule();
    }
    setMovement(moving,true);
    function visibility() {
      if (document.hidden || hidden) {
        forgetContact();
        cancelAnimationFrame(raf);
        raf = stamp = 0;
      } else { dirty=true; schedule(); }
    }
    document.addEventListener("visibilitychange",visibility);
    window.addEventListener("pagehide",()=>{hidden=true;visibility()});
    window.addEventListener("pageshow",()=>{hidden=false;visibility()});
    function forgetContact(){
      awareness.forget();
      s.pointerX=s.pointerY=0;
      if(!moving)s.sense=PauseAwareness.still;
    }
    function notice(e){
      if(!moving||!responsive||recording||s.dragging||!e.isPrimary||e.target!==canvas)return;
      const rect=canvas.getBoundingClientRect();
      const x=2*(e.clientX-rect.left)/rect.width-1,y=2*(e.clientY-rect.top)/rect.height-1;
      if(Math.abs(x)>1||Math.abs(y)>1)awareness.leave();
      else awareness.contact(x,y,performance.now()/1000);
    }
    for(const name of ["pointerdown","pointermove"])instrument.addEventListener(name,notice,{passive:true});
    for(const name of ["pointerout","pointercancel","pointerup"]){
      instrument.addEventListener(name,e=>{
        if(e.isPrimary&&e.target===canvas&&(name!=="pointerup"||e.pointerType!=="mouse"))awareness.leave();
      },{passive:true});
    }
    window.addEventListener("blur",forgetContact);
    function render(a,b,samples,mobile,meta={}) {
      if(meta.dragging&&!s.dragging)forgetContact();
      if (moving && (levels!==samples || (!meta.dragging&&previous&&
          (s.dragging||Math.abs(previous.b-b)>.002||s.kept!==!!meta.kept)))) s.release=0;
      if (levels !== samples) {
        initialLevels.set(s.levels);
        // A reproducible fingerprint keeps a passage recognizable on return.
        let hash = (meta.selected || 0)+131;
        for (let i=0;i<samples.length;i+=3) hash = Math.imul(hash ^ Math.round(samples[i]*239),16777619);
        s.previousSeed = s.seed;
        s.seed = (hash>>>0)/4294967296*100;
        s.blend = moving && levels ? 0 : 1;
        s.settled = false;
        levels = samples;
      }
      if (moving && previous && previous.a===a && b!==previous.b)
        s.stress=clamp(s.stress+(previous.b-b)*34,-1,1);
      previous = {a,b};
      Object.assign(s,{a,b,mobile,dragging:!!meta.dragging,kept:!!meta.kept,
        warning:!!meta.warning,tightness:meta.tightness||0});
      dirty=true;
      // render() already runs on the editor's animation frame.
      if (!hidden && !document.hidden) paint(performance.now());
      if (moving) schedule();
    }
    render.preferences=(enabled,transition,response=true)=>{
      responsive=response;
      if(!responsive)forgetContact();
      s.transition=transition;
      setMovement(enabled);
    };
    render.scene=(n,options)=>{
      recording=false;
      if(!moving&&options?.stay)director.action(3,{instant:true});
      else director.action(n,options);
      dirty=true;schedule();
    };
    render.current=()=>director.current;
    render.touring=()=>director.touring;
    render.tour=()=>{
      if(!moving)return;
      director.sequence(!director.touring);
      dirty=true;schedule();
    };
    render.prepareVideo=async(seconds,signal)=>{
      // Finish geometry uploads and shader links before starting the audio clock.
      for(const index of seconds<13?[5]:[1,2,3,4,5,6]){
        if(!moving||!draw.prepare)return;
        await new Promise(resolve=>setTimeout(resolve,0));
        signal.throwIfAborted();
        try { draw.prepare(index); }
        catch(err) {
          console.warn("Using software rendering.",err.message);
          software();
          return;
        }
      }
    };
    render.record=(progress,seconds)=>{
      if(!moving)return;
      // While exporting, the audio clock owns the canvas. A second animation
      // loop can saturate the GPU and leave the encoder with a stale frame.
      if(!recording){
        forgetContact();
        recording=true;
        cancelAnimationFrame(raf);
        raf=0;
      }
      director.record(progress,seconds);
    };
    render.heal=()=>{
      if(!moving)return;
      s.heal=0;
      dirty=true;
      schedule();
    };
    render.pulse=(energy,seconds,low=energy,high=energy,progress=-1,distance=Infinity,atRisk=false,wordJoin=false,spliced=false)=>{
      if(progress>=0)Object.assign(s,{distance,atRisk,wordJoin,spliced,seconds});
      Object.assign(audio,{energy,low,high});
      s.progress=moving?progress:-1;
      if (moving) schedule();
    };
    render.capture=()=>{ if (moving && levels && !document.hidden) paint(performance.now(),true); };
    return render;
  }
  globalThis.PauseWave={peaks,profile,create};
})();
