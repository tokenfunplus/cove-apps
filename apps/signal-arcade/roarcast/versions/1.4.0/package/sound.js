// A new call always replaces the previous call, even during voice discovery.
globalThis.Studio = (() => {
  "use strict";

  let host, synth, notice, nativeOn = true, changing = false;
  let current, issueReported = false;
  let onSpeech=()=>{}, onLevel=()=>{}, onBusy=()=>{};
  function canCrush() {
    return engine()==='managed' && context().speechBitcrusherAvailable===true;
  }
  const preferred=new Map();
  const voices = {
    // Cast index, rate and pitch. The Cove host controls its own voice and pitch.
    host:    [0, 1.14, 0.93],
    shark:   [1, 1.20, 1.12],
    lion:    [2, 0.94, 0.70],
    octopus: [3, 1.30, 1.44],
    rush:    [0, 1.16, 1.12],
    climax:  [0, 1.05, 1.22],
    final:   [0, 1.01, 1.19],
  };
  const language = () => ({ zh: "zh-CN", ja: "ja-JP", ko: "ko-KR", en: "en-US" })[globalThis.L10n?.lang] || "en-US";
  const context = () => host?.ui?.getContext?.() ?? {};
  const modelError = "Check your installed Cove speech model and permission.";

  // Capability and autoplay permission are independent. Never leave a Cove
  // frame for browser speech, even when its grant or chosen model is missing.
  function engine() {
    if (!host) return synth ? "device" : "none";
    if (language() !== "ko-KR" && host.supports?.("speech.read") &&
        context().speechNarrationAvailable === true && typeof host.speech?.read === "function") return "managed";
    return host.supports?.("speech.speak") && typeof host.speech?.speak === "function" ? "device" : "none";
  }

  function hasAnnouncer(lang, id) {
    const { modelRoles, speechRoles } = context();
    return (!modelRoles || modelRoles.includes(id)) &&
      speechRoles?.some(role => role.id === id && role.languages?.includes(lang));
  }

  function init(cove, onNotice, onSpeechChange=()=>{}, meter=()=>{}, busy=()=>{}) {
    onBusy=busy;
    onLevel=meter;
    host = cove;
    onSpeech=onSpeechChange;
    notice = text => onNotice(globalThis.L10n?.t?.(text) ?? text);
    globalThis.addEventListener("roarlanguage", () => { stop(); issueReported = false; });
    if (host) {
      let playback = context().speechPlayback;
      host.ui?.onContextChange?.(state => {
        if (current?.automatic && state.speechAutoplay === false) stop();
        if (current?.managed && Number.isFinite(state.speechOutputLevel)) onLevel(state.speechOutputLevel);
        if (!state.speechPlayback || playback === state.speechPlayback) return;
        playback = state.speechPlayback;
        const cue = current;
        if (!cue) return;
        if (playback === "preparing" || playback === "playing") {
          cue.active = true;
          if (playback === "playing") {
            onSpeech(true);
            cue.started(true);
            issueReported = false;
          }
        } else if (playback === "idle" && cue.active) {
          finish(cue);
        } else if (playback === "failed") {
          finish(cue);
          report(cue.managed ? modelError : "Check the speech grant and local English voice in Cove.");
        }
      });
    } else if (globalThis.SpeechSynthesisUtterance) {
      synth = globalThis.speechSynthesis;
      synth?.getVoices(); // Prime asynchronous voice lists before the first cue.
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    globalThis.addEventListener("pagehide", () => {
      stop();
    });
  }

  function report(message) {
    if (!issueReported) notice(message);
    issueReported = true;
  }

  function voiceMode() {
    if (engine() === "none") return "none";
    if (!host) return nativeOn ? "auto" : "off";
    if (!host.supports("speech.setAutoplay")) return "manual";
    return context().speechAutoplay === true ? "auto" : "off";
  }

  async function toggleVoice() {
    const mode = voiceMode();
    if (changing || mode === "none" || mode === "manual") return;
    changing = true;
    issueReported = false;
    if (mode === "auto") stop();
    try {
      if (host) await host.speech.setAutoplay({ enabled: mode === "off" });
      else nativeOn = !nativeOn;
    } catch {
      notice("Could not change automatic reading. Check the speech grant in Cove.");
    } finally {
      changing = false;
    }
  }

  function finish(cue) {
    if (cue !== current) return;
    current = null;
    onBusy(false);
    onSpeech(false);
    onLevel(0);
    clearTimeout(cue.timer);
    cue.started(false); // No effect once acceptance or playback has resolved.
    for (const done of cue.waiters) done();
  }

  // Capture one cue even if its approval has not returned yet. A timeout only
  // releases this caller. The host still owns playback until idle or stop.
  function waitForEnd(ms = 3000) {
    const cue = current;
    if (!cue?.managed || !Number.isFinite(ms) || ms <= 0) return Promise.resolve();
    return new Promise(resolve => {
      const done = () => {
        clearTimeout(timer);
        cue.waiters.delete(done);
        resolve();
      };
      const timer = setTimeout(done, Math.min(ms, 12000));
      cue.waiters.add(done);
    });
  }

  function stop() {
    const cue = current;
    if (!cue) return;
    finish(cue);
    if (host) {
      if (host.supports("speech.stop") && host.speech?.stop) host.speech.stop().catch(() => {});
    } else if (cue.utterance) {
      synth.cancel();
    }
  }

  function cast() {
    const target = language();
    const local = synth.getVoices().filter(v => v.localService === true && v.lang &&
      v.lang.split(/[-_]/)[0].toLowerCase() === target.slice(0,2) &&
      !(target === "zh-CN" && /[-_](HK|MO|Hant)/i.test(v.lang)));
    const rank = v => Number(v.lang.replace('_','-').toLowerCase() === target.toLowerCase()) * 4 + Number(v.default === true) * 2
      + Number(/premium|enhanced/i.test(v.name));
    return local.sort((a, b) => rank(b) - rank(a));
  }

  function hasVoice() {
    return !host && !!synth && cast().length > 0;
  }
  function candidates() {
    return hasVoice()?cast().map(v=>v.name||v.lang):[];
  }
  function selection(){
    return Math.max(0, candidates().indexOf(preferred.get(language())));
  }
  function select(index){
    const name=candidates()[index];
    if(!name)return;
    stop();
    preferred.set(language(),name);
  }

  function say(text, style = "host", manual = false, grit = 0.64, role = "") {
    const mode = voiceMode();
    if (document.hidden || changing || !text || !(mode === "auto" || (manual && mode === "manual"))) {
      return Promise.resolve(false);
    }
    stop();
    return new Promise(started => {
      const cue = { started, grit, role: role || "announcer", managed: engine() === "managed", automatic: mode === "auto", waiters: new Set() };
      current = cue;
      onBusy(true);
      play(cue, text, style).catch(() => {
        if (current !== cue) return;
        finish(cue);
        report(cue.managed ? modelError
          : "Check your local English voice and speech permissions.");
      });
    });
  }

  async function play(cue, text, style) {
    const [index, rate, pitch] = voices[style] || voices.host;
    if (host) {
      const lang = cue.managed ? language().slice(0, 2) : language();
      const options = { text, language: lang, rate };
      if (cue.automatic) options.autoplay = true;
      if (cue.managed && canCrush() && cue.grit>0) options.bitcrusher=cue.grit;
      if (cue.managed && context().speechOutputLevelAvailable) options.visualize=true;
      if (cue.managed && hasAnnouncer(lang,cue.role)) options.role = cue.role;
      // The game offers its own stop action during preparation and playback.
      if (context().speechPlayback && host.supports?.("speech.stop") && typeof host.speech?.stop==="function")
        options.controls="app";
      const result = cue.managed ? await host.speech.read(options) : await host.speech.speak(options);
      if (current !== cue) return;
      if (cue.managed ? result?.accepted : result?.started) cue.started(true);
      else finish(cue);
      return;
    }

    let available = cast();
    for (let i = 0; !available.length && i < 20; i++) {
      await new Promise(resolve => setTimeout(resolve, 75));
      if (cue !== current) return;
      available = cast();
    }
    if (!available.length) {
      finish(cue);
      report("Add a local English voice to hear commentary. Captions stay on.");
      return;
    }
    const line = new SpeechSynthesisUtterance(text);
    cue.utterance = line;
    line.voice = available.find(v=>v.name && v.name===preferred.get(language())) || available[index % available.length];
    line.lang = line.voice.lang;
    line.pitch = pitch;
    line.rate = rate;
    line.onstart = () => {
      if(current !== cue)return;
      onSpeech(true);
      clearTimeout(cue.timer);
      cue.started(true);
      if (current === cue) issueReported = false;
    };
    line.onend = () => finish(cue);
    line.onerror = () => {
      if (current !== cue) return;
      line.onend();
      report("Device speech failed. Check your local English voice.");
    };
    cue.timer = setTimeout(() => {
      if (current !== cue) return;
      stop();
      report("Device speech did not start. Toggle commentary to try again.");
    }, 3000);
    synth.speak(line);
  }

  return { get busy(){return !!current;}, init, engine, canCrush, hasVoice, candidates, selection, select, voiceMode, toggleVoice, say, waitForEnd, stop };
})();
