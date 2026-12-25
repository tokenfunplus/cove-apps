(() => {
  "use strict";

  const voiceError = (code) => Object.assign(new Error(code), { code });
  function hasWords(text, automatic) {
    // Preserve short replies, names and numbers, but discard ASR annotations.
    const spoken = text.replace(
      /<\|[^|]*\|>|\[[^\]]*\]|【[^】]*】|[（(](?:音乐|噪音|掌声|静音|music|noise|silence)[）)]/giu,
      "",
    );
    // SenseVoice sometimes maps a rustle or a breath to a lone filler.
    // Explicit dictation and Send now still accept intentional interjections.
    const words = spoken.replace(/[\p{P}\p{S}\p{Z}\p{C}\s]/gu, "");
    if (automatic && /^(?:[嗯呃额啊噢哦唔哼呀诶哈哎欸嗨嘶]+|u+h+|u+m+|h+m+)$/iu.test(words)) return false;
    return /[\p{L}\p{N}]/u.test(words);
  }

  const playing = (phase) => phase === "preparing" || phase === "playing";
  const recording = (phase) => phase === "opening" || phase === "recording" || phase === "transcribing";

  // Keep provider diagnostics and any transcript out of errors shown by the app.
  function failure(error, fallback) {
    const message = [error?.name, error?.code, error?.message, error].join(" ");
    if (/permission|denied|notallowed|allow speech|grant/i.test(message)) return "denied";
    if (/busy|in progress|wait for|already playing/i.test(message)) return "busy";
    if (/model_required|no .*model|install .*model/i.test(message)) return "model_required";
    if (/microphone_unavailable|notreadableerror|notfounderror/i.test(message))
      return "microphone_unavailable";
    return fallback;
  }

  // Character, English pace and Mandarin pace relative to the Cove profile.
  const performances = {
    hotel: ["female", 1.08, 0.98],
    deadline: ["male", 1.12, 1.0],
    interview: ["female", 1.07, 0.97],
    raise: ["male", 1.04, 0.96],
    scope: ["female", 1.13, 1.0],
    presentation: ["male", 1.02, 0.95],
    refund: ["male", 1.09, 0.99],
    repair: ["female", 1.06, 0.97],
    rebook: ["female", 1.11, 0.99],
    roommate: ["male", 1.14, 1.01],
    apology: ["female", 1.03, 0.95],
    teamwork: ["male", 1.1, 1.0],
  };

  function speaker(context, sample, language) {
    if (!Object.hasOwn(performances, sample)) return {};
    const [category, english, mandarin] = performances[sample];
    const rate = language === "zh" ? mandarin : english;
    const candidates = [language + "-" + sample, sample, language + "-" + category];
    const role = candidates.find(
      (id) =>
        context.modelRoles?.includes(id) &&
        context.speechRoles?.some((r) => r.id === id && r.languages?.includes(language)),
    );
    return { rate, ...(role && { role }) };
  }

  // Start the first thought while the trusted host prepares the next.
  // Never break numbers, names, or a word in the middle to hit a latency goal.
  function phrases(text, language) {
    if (language !== "zh" || text.length < 12) return [text];
    // The second clause is synthesized during the first. Keep short tags
    // and uneven clauses together so conversation doesn't stall mid-line.
    const units = text.split(/(?<=[。；！？])/u).flatMap((part) => {
      if (part.length > 28) return part.split(/(?<=，)/u);
      const pair = /^([\p{Script=Han}]{6,12}，)([\p{Script=Han}]{5,12}[。！？]?)$/u.exec(part);
      return pair && pair[2].length <= pair[1].length + 1 ? pair.slice(1) : [part];
    });
    const result = [];
    let phrase = "";
    for (const unit of units) {
      phrase += unit;
      if (phrase.trim().length >= 6 && result.length < 11) {
        result.push(phrase);
        phrase = "";
      }
    }
    if (phrase && phrase.trim().length < 6 && result.length) result[result.length - 1] += phrase;
    else if (phrase) result.push(phrase);
    return result.length > 1 ? result : [text];
  }

  // Short topic and time clauses can stand on their own in Mandarin. For
  // unpunctuated text, require a complete phrase and a known word boundary.
  // Never cut an amount, proper name or date at an arbitrary token count.
  const words =
    typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh", { granularity: "word" }) : null;
  function opening(text) {
    // Keep a short acknowledgement with the verb. A complete action is a
    // safe boundary before a quantified object, never inside the quantity.
    const action =
      /^(?:(?:好的|好|行|可以|没问题|明白了)[，,])?(?:我|我先|我来|我再|我帮您|我给您)(?:看看|查查|查一下|核对|确认)(?=[一二两三四五六七八九十0-9]+(?:段|张|份|件|个|晚|间).{2,})/u.exec(
        text,
      );
    if (action) return action[0];
    const paused = /^([^，。！？；、]{3,8}[，。！？；])/u.exec(text);
    if (paused) return paused[0];
    if (!words || text.length < 8) return;
    const first = text.split(/[，。！？；、]/u, 1)[0];
    if (!/^\p{Script=Han}{8,}$/u.test(first)) return;
    const candidates = [];
    for (const { index } of words.segment(first)) {
      if (index < 3 || index > 7 || first.length - index < 3) continue;
      const left = first.slice(0, index);
      const right = first.slice(index);
      // Pause at a change of subject, time expression, completed action
      // or question phrase. Keep adjoining numerals, classifiers and
      // short function words attached to the word they modify.
      if (
        /[零一二两三四五六七八九十百千万第的和或把让给能很就再在对从到]$/u.test(left) ||
        /^(?:[零一二两三四五六七八九十百千万点分年月日号块元个次的了着]|美元)/u.test(right)
      )
        continue;
      const subject =
        /^(?:你|您|我|咱|他|她|谁|怎么|具体|能否|什么时候|还要|可以|需要|打算|最晚|能先|要不要)/u.test(right);
      const topic = /(?:点|之前|以后|时候|期间|之后|前|后|里|这次|今天|明早|今晚|刚才|的话)$/u.test(left);
      const verb =
        /(?:验证|确认|核对|检查|判断|测试|了解|考虑|知道|说说|描述|解释|证明|说明|看看|一下|觉得|发现|提到|提名|举例|复盘|举个例子)$/u.test(
          left,
        );
      if (!subject && !topic && !verb) continue;
      // A short verbal complement belongs to the action it modifies.
      const complement = verb ? /^(?:一下子|一下|下|过|清楚)(?=.{3,})/u.exec(right)?.[0] : "";
      const phrase = left + (complement ?? "");
      candidates.push({ left: phrase, cost: Math.abs(4.5 - phrase.length) + (subject || topic ? 0 : 1) });
    }
    return candidates.sort((a, b) => a.cost - b.cost)[0]?.left;
  }

  function splitReply(text) {
    const result = [];
    while (result.length < 9) {
      const first = opening(text);
      if (!first) break;
      const rest = text.slice(first.length);
      const count = (part) => part.match(/[\p{Script=Han}\d]/gu)?.length ?? 0;
      // A very short tag sounds better in the same breath. Avoid a long
      // mid-sentence underrun after a disproportionately short lead.
      if (
        count(rest) < 3 ||
        (count(rest) > count(first) + 5 && !opening(rest) && !/[，。；！？]$/u.test(first))
      )
        break;
      result.push(first);
      text = rest;
    }
    const parts = result.concat(phrases(text, "zh"));
    return parts.length <= 11 && parts.every((part) => part.trim()) ? parts : phrases(parts.join(""), "zh");
  }

  function assignPassages(op, parts) {
    op.passages = parts;
    const counts = parts.map((line) => Math.max(1, line.match(/[a-z]+|\p{Script=Han}|\d/giu)?.length || 0));
    const total = counts.reduce((a, b) => a + b, 0);
    let offset = 0;
    op.weights = counts.map((count) => {
      const part = { start: offset / total, fraction: count / total };
      offset += count;
      return part;
    });
  }

  function progress(op, timing) {
    if (
      op?.phase !== "playing" ||
      !op.visualize ||
      !timing ||
      !Number.isFinite(timing.progress) ||
      !Number.isInteger(timing.index) ||
      !op.weights?.[timing.index]
    )
      return;
    const { index, progress, viseme, face } = timing;
    const { start, fraction } = op.weights[index];
    const weight = (x) => Number.isFinite(x) && x >= 0 && x <= 1;
    const valid = viseme && [viseme.open, viseme.round, viseme.wide].every(weight);
    const pose = Array.isArray(face) && face.length === 52 ? Array.from(face) : null;
    return {
      positionMs: timing.positionMs,
      durationMs: timing.durationMs,
      index,
      passageProgress: Math.min(1, Math.max(0, progress)),
      progress: start + fraction * Math.min(1, Math.max(0, progress)),
      ...(valid && { viseme: { open: viseme.open, round: viseme.round, wide: viseme.wide } }),
      ...(pose?.every(weight) && { face: pose }),
    };
  }

  function create(cove, onChange = () => {}) {
    const page = globalThis.document;
    const supports = (method) =>
      typeof cove?.speech?.[method] === "function" && cove.supports?.("speech." + method) === true;
    let context = cove?.ui?.getContext?.() ?? {};
    let active = null;
    let call = null;
    let ending = null;
    let reviewing = false;
    let disposed = false;

    function snapshot() {
      const available =
        !disposed &&
        context.surface !== "inline" &&
        context.connected !== false &&
        typeof cove?.ui?.onContextChange === "function";
      const playback = available && !!context.speechPlayback && supports("stop");
      const canDevice = playback && supports("speak");
      const canRecord = available && supports("record") && supports("stopRecording");
      const managed = playback && !!context.speechNarrationAvailable && supports("read");
      const canRead = canDevice || managed;
      const listening = call && active?.phase === "recording";
      // The microphone exposes five steps, whereas managed playback reports a fraction.
      const level = listening
        ? context.speechInputLevel / 5
        : active?.phase === "playing" && active.visualize && context.speechPlayback === "playing"
          ? context.speechOutputLevel
          : 0;
      return Object.freeze({
        phase: ending ? "stopping" : (active?.phase ?? "idle"),
        busy: !!active || !!ending,
        canRecord,
        canGreet: context.speechCallOpening === true && managed,
        canRead,
        canDevice,
        canChoose: managed && context.speechVoicePicker === true,
        canStream:
          managed &&
          context.speechStreamingAvailable === true &&
          context.localTextStreaming === true &&
          context.speechVoicePicker === true,
        passageIndex: active?.phase === "playing" ? (active.passageIndex ?? 0) : undefined,
        passage: active?.phase === "playing" ? active.passages?.[active.passageIndex ?? 0] : undefined,
        speaker: active?.phase === "playing" ? context.speechVoice : undefined,
        canCall: canRecord && canRead && supports("endCall") && supports("setAutoplay") && !page?.hidden,
        autoplay: context.speechAutoplay === true,
        activity: listening ? context.speechVoiceActivity || "waiting" : "waiting",
        timing:
          context.speechPlayback === "playing" ? progress(active, context.speechOutputTiming) : undefined,
        level: Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : 0,
      });
    }

    let state = snapshot();
    function publish() {
      const next = snapshot();
      if (Object.keys(next).some((key) => next[key] !== state[key])) {
        state = next;
        if (!disposed) onChange(next);
      }
    }

    async function setAutoplay(enabled) {
      if (typeof enabled !== "boolean" || !state.canCall) throw voiceError("unavailable");
      if (reviewing || active || call || ending) throw voiceError("busy");
      reviewing = true;
      try {
        const result = await cove.speech.setAutoplay({ enabled });
        context = { ...context, speechAutoplay: result?.enabled === true };
        publish();
        return state.autoplay;
      } catch (error) {
        throw voiceError(failure(error, "denied"));
      } finally {
        reviewing = false;
      }
    }

    function start(kind, language, options = {}) {
      if (
        !["en", "zh"].includes(language) ||
        page?.hidden ||
        !(kind === "record" ? state.canRecord : state.canRead)
      )
        throw voiceError("unavailable");
      if (
        active ||
        ending ||
        reviewing ||
        playing(context.speechPlayback) ||
        recording(context.speechRecording)
      ) {
        throw voiceError("busy");
      }
      if (options.mode || options.autoplay) {
        if (!state.canCall || !state.autoplay) throw voiceError("denied");
      } else if (call) throw voiceError("busy");
      if (options.mode === "call" || options.mode === "connect") {
        if (call) throw voiceError("busy");
        call = { ready: false };
      } else if (options.mode === "continue") {
        if (!call?.ready) throw voiceError("unavailable");
        call.ready = false;
      }
      const operation = { kind, ...options, phase: kind === "record" ? "opening" : "preparing" };
      operation.promise = new Promise((resolve, reject) => {
        operation.resolve = resolve;
        operation.reject = reject;
      });
      active = operation;
      publish();
      return operation;
    }

    function settle(operation, value, code) {
      if (operation !== active || operation.phase === "stopping") return;
      clearTimeout(operation.timer);
      active = null;
      if (!code && call && operation.autoplay) call.ready = true;
      publish();
      if (code) operation.reject(voiceError(code));
      else operation.resolve(value);
    }

    function update(next) {
      const previous = context;
      context = next;
      if (call && (next.connected === false || next.speechAutoplay === false)) {
        void endCall();
      }
      const op = active;
      if (op && op.phase !== "stopping") {
        if (op.kind === "record") {
          if (next.speechRecording === "transcribing") op.phase = "transcribing";
          if (next.speechRecording === "recording" && !op.finishing) op.phase = "recording";
        } else if (playing(next.speechPlayback)) {
          op.observed = true;
          if (next.speechPlayback === "playing") {
            op.played = true;
            // Cove clears the face clock between buffers. Hold the last
            // caption until the next clock arrives or the reading ends.
            const index = next.speechOutputTiming?.index;
            if (Number.isInteger(index) && op.passages?.[index]) op.passageIndex = index;
          }
          op.phase = next.speechPlayback;
          clearTimeout(op.timer);
        } else if (next.speechPlayback === "failed" && previous.speechPlayback !== "failed") {
          settle(op, undefined, failure(next.speechError, "playback_failed"));
        } else if (next.speechPlayback === "idle" && op.observed) {
          // A call must not reopen the microphone after cancelled preparation.
          op.finished = true;
          if ((op.autoplay || op.visualize) && !op.played) settle(op, undefined, "playback_failed");
          else if (op.accepted) settle(op);
        }
      }
      publish();
    }

    async function connect(language) {
      if (!state.canGreet) throw voiceError("unavailable");
      const op = start("record", language, { mode: "connect" });
      try {
        cove.speech.record({ language, mode: "connect" }).then(
          (result) =>
            result?.connected === true
              ? settle(op, true)
              : settle(op, null, result?.reason === "model_required" ? "model_required" : "unavailable"),
          (error) => settle(op, null, failure(error, "record_failed")),
        );
      } catch (error) {
        settle(op, null, failure(error, "record_failed"));
      }
      return op.promise;
    }

    async function record(language, mode, prepare) {
      if (mode !== undefined && mode !== "call" && mode !== "continue") throw voiceError("unavailable");
      const op = start("record", language, { mode });
      try {
        // Invoke synchronously within the click. Only this promise contains the transcript.
        const prepareVoice =
          prepare && mode === "call" && language === "zh" && state.canStream
            ? { rate: 1, ...speaker(context, prepare.sample, language) }
            : undefined;
        cove.speech
          .record(mode ? { language, mode, ...(prepareVoice && { prepareVoice }) } : { language })
          .then(
            (result) => {
              const text = typeof result?.text === "string" ? result.text.trim() : "";
              if (hasWords(text, mode && !op.finishing)) settle(op, text);
              // A failed decode still belongs to an active call. Silence
              // timeouts, permission failures and cancellations do not.
              else if (mode && op === active && call && (text || result?.reason === "no_transcript")) {
                call.ready = true;
                settle(op, null, "no_transcript");
              } else if (result == null) settle(op, null);
              else
                settle(
                  op,
                  null,
                  ["model_required", "microphone_unavailable"].includes(result.reason)
                    ? result.reason
                    : "no_speech",
                );
            },
            (error) => settle(op, null, failure(error, "record_failed")),
          );
      } catch (error) {
        settle(op, null, failure(error, "record_failed"));
      }
      return op.promise;
    }

    async function finish() {
      const op = active;
      if (op?.kind !== "record") return;
      if (op.phase === "opening") return cancel();
      if (op.phase !== "recording") return;
      op.phase = "transcribing";
      op.finishing = true;
      publish();
      try {
        op.stopRequest = cove.speech.stopRecording();
        await op.stopRequest;
      } catch (error) {
        if (active !== op || op.phase === "stopping") return;
        op.stopRequest = null;
        op.finishing = false;
        op.phase = context.speechRecording === "transcribing" ? "transcribing" : "recording";
        publish();
        throw voiceError(failure(error, "record_failed"));
      }
    }

    function read(value, language, deviceOnly = false, autoplay = false, preview = false, sample) {
      return play(value, language, { deviceOnly, autoplay, preview, sample });
    }

    function choose(value, language, sample, preview = false) {
      return play(value, language, { chooseVoice: true, preview, sample });
    }

    // The first phrase is committed. The returned function seals the
    // utterance when the final validated model result arrives. Both
    // requests share one playback lifecycle and one microphone barrier.
    function stream(first, sample) {
      let seal;
      const tail = new Promise((resolve) => {
        seal = resolve;
      });
      const done = play(first, "zh", { autoplay: true, sample, tail });
      // A cancellation or playback error can precede model completion.
      void done.catch(() => {});
      return (reply) => {
        seal(reply);
        return done;
      };
    }

    async function play(value, language, { deviceOnly, autoplay, preview, sample, chooseVoice, tail }) {
      const text = typeof value === "string" ? value.trim() : "";
      // Earlier speech.read implementations default to Japanese and reject language.
      const managed =
        !deviceOnly &&
        context.speechNarrationAvailable &&
        supports("read") &&
        Array.from(text).length <= 2400;
      if (chooseVoice && (!managed || !state.canChoose)) throw voiceError("unavailable");
      if (!text || (!managed && (!state.canDevice || new TextEncoder().encode(text).length > 16384))) {
        throw voiceError("unavailable");
      }
      // A preview is always user-initiated. A saved approval can skip the extra confirmation.
      const visualize = managed && context.speechOutputLevelAvailable && (autoplay || preview);
      if (preview && !visualize) throw voiceError("unavailable");
      const op = start("read", language, { autoplay, visualize });
      try {
        // The picker must always wait for a host choice, even on an approved copy.
        const approvedPreview = preview && !chooseVoice && context.speechAutoplay === true;
        const options = { text, controls: "app", ...(autoplay || approvedPreview ? { autoplay: true } : {}) };
        const parts = tail
          ? [text]
          : managed && (visualize || autoplay)
            ? language === "zh" && state.canStream
              ? splitReply(text)
              : phrases(text, language)
            : [text];
        if (visualize) assignPassages(op, parts);
        const profile = {
          ...options,
          language,
          ...speaker(context, sample, language),
          ...(state.canChoose && { voiceMode: chooseVoice ? "choose" : "follow" }),
          ...(visualize ? { visualize: true } : {}),
        };
        const send = ([first = "", ...continuation], stream) =>
          cove.speech.read({
            ...profile,
            text: first,
            ...(continuation.length && { continuation }),
            ...(stream && { stream }),
          });
        async function readManaged() {
          const result = await send(parts, tail ? true : undefined);
          if (!tail || active !== op || op.cancelled) return result;
          if (!result?.streamUnavailable && !(result?.accepted && result.streamId))
            throw voiceError("playback_failed");
          const final = await tail;
          if (active !== op || op.cancelled) return result;
          if (!final.startsWith(text)) throw voiceError("playback_failed");
          // Only an absent compatible managed voice can request this
          // fallback. No speech was started in that case.
          if (result.streamUnavailable) {
            assignPassages(op, [final]);
            return send([final]);
          }
          const rest = final.slice(text.length).replace(/^[\s，。；、！？,.!?]+/u, "");
          const suffix = rest ? splitReply(rest) : [];
          assignPassages(op, [text, ...suffix]);
          return send(suffix, result.streamId);
        }
        const request = managed
          ? readManaged()
          : cove.speech.speak({ ...options, language: language === "zh" ? "zh-CN" : "en-US" });
        request.then(
          (result) => {
            if (!(managed ? result?.accepted : result?.started))
              return settle(op, undefined, autoplay ? "playback_failed" : preview ? "cancelled" : undefined);
            if (active !== op || op.phase === "stopping") {
              // A device confirmation can outlive the stop request sent during review.
              if (op.cancelled && !active && playing(context.speechPlayback)) {
                void cove.speech.stop().catch(() => {});
              }
              return;
            }
            op.accepted = true;
            if (op.finished) return settle(op);
            if (!op.observed) {
              // An accepted request is not proof of playback. Bound a lost startup event.
              op.timer = setTimeout(() => {
                if (active !== op || op.observed) return;
                void cove.speech.stop().catch(() => {});
                settle(op, undefined, "playback_failed");
              }, 10000);
            }
          },
          (error) => settle(op, undefined, failure(error, "playback_failed")),
        );
      } catch (error) {
        settle(op, undefined, failure(error, "playback_failed"));
      }
      return op.promise;
    }

    function endCall() {
      if (ending) return ending;
      const op = active;
      if (!call && !op?.autoplay) return Promise.resolve();
      call = null;
      active = null;
      if (op) {
        clearTimeout(op.timer);
        op.cancelled = true;
        if (op.kind === "record") op.resolve(null);
        else op.reject(voiceError("cancelled"));
      }
      // End capture even between turns, and stop playback independently. A
      // failed host RPC must not leave a pending continuation in this view.
      async function closeCapture() {
        try {
          await cove.speech.endCall();
        } catch {
          if (op?.kind === "record") await cove.speech.stopRecording();
        }
      }
      ending = Promise.allSettled([closeCapture(), (async () => cove.speech.stop())()]).then(() => {
        ending = null;
        publish();
      });
      publish();
      return ending;
    }

    async function cancel() {
      if (call || ending || active?.autoplay) return endCall();
      const op = active;
      if (!op || op.phase === "stopping") return;
      clearTimeout(op.timer);
      op.cancelled = true;
      op.phase = "stopping";
      op.resolve(op.kind === "record" ? null : undefined);
      publish();
      try {
        if (op.kind === "read") await cove.speech.stop();
        else if (op.stopRequest) await op.stopRequest;
        else if (context.speechRecording !== "transcribing") await cove.speech.stopRecording();
      } catch {
        // Keep the stop control if the host reports a live microphone or playback.
        const phase = op.kind === "record" ? context.speechRecording : context.speechPlayback;
        if (!disposed && (playing(phase) || phase === "recording" || phase === "opening")) {
          op.stopRequest = null;
          op.finishing = false;
          op.phase = phase;
          publish();
          return;
        }
      }
      active = null;
      publish();
    }

    const hide = () => {
      if (page?.hidden) void cancel();
      publish();
    };
    const unsubscribe = cove?.ui?.onContextChange?.(update);
    page?.addEventListener("visibilitychange", hide);
    globalThis.addEventListener?.("pagehide", cancel);
    function dispose() {
      disposed = true;
      unsubscribe?.();
      page?.removeEventListener("visibilitychange", hide);
      globalThis.removeEventListener?.("pagehide", cancel);
      publish();
      return cancel();
    }
    return {
      get state() {
        return state;
      },
      connect,
      record,
      finish,
      read,
      stream,
      choose,
      setAutoplay,
      endCall,
      cancel,
      dispose,
    };
  }

  globalThis.RehearsalVoice = Object.freeze({ create, speaker, phrases, opening, splitReply });
})();
