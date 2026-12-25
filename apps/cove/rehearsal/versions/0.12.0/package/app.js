(() => {
  "use strict";
  const host = globalThis.cove;
  const D = RehearsalDialogue,
    AI = RehearsalAI,
    S = RehearsalScenes;
  const { esc, icon, button, iconButton, field, caption, row, note } = RehearsalUI;
  const byId = (id) => document.getElementById(id);
  const app = byId("app"),
    phone = byId("phone"),
    sheet = byId("sheet"),
    notice = byId("notice");
  const supports = (name) => !!host?.supports?.(name);
  const lang = navigator.language?.startsWith("zh") ? "zh" : "en";
  const state = {
    lang,
    mode: "local",
    session: S.start("hotel", lang),
    view: "reply",
    manual: false,
    lines: {},
    drafts: {},
    incoming: [],
    pair: [],
    rev: 0,
    dirty: false,
    setup: null,
    compose: false,
    tip: "",
    coaching: null,
  };
  const ui = RehearsalUI.create(state);
  const { t } = ui;
  let store,
    voice,
    call,
    ctx = {},
    ready = false,
    dbToken;
  let stored = [],
    page = 0,
    shelf = "list",
    confirmNext,
    messageTimer;
  let task = null;
  let deviceVoice = false;
  let voiceOnly = false;
  let screen = null;
  let captions = true;
  const lastVoice = new Map();
  const current = () => D.current(state.session);
  const scene = () => state.session.scene;
  const line = () => (state.lines[current().id] ?? current().answer).trim();
  const closeButton = () => iconButton("close", t("Close", "关闭"), "close");
  const dismiss = () => {
    if (sheet.open) sheet.close();
  };
  function show(title, body) {
    sheet.innerHTML = `<header><h2 id="sheet-title">${esc(title)}</h2>${closeButton()}</header><div class="sheet-body">${body}</div>`;
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  function tell(text, error = false, action = "") {
    if (task || voice?.state.busy) return;
    clearTimeout(messageTimer);
    if (sheet.open) {
      sheet.querySelector(".alert")?.remove();
      sheet.insertAdjacentHTML("afterbegin", `<div class="alert" role="alert">${esc(text)}${action}</div>`);
      sheet.scrollTop = 0;
      return;
    }
    notice.hidden = false;
    notice.innerHTML = `<span>${esc(text)}</span>${action}${iconButton("clear", t("Dismiss", "关闭"), "close")}`;
    if (!error)
      messageTimer = setTimeout(() => {
        if (!task) notice.hidden = true;
      }, 3500);
  }
  function failure(error) {
    const messages = {
      input: t("Check the text and field lengths.", "请检查内容和长度。"),
      invalid: t(
        "The result could not be verified. Review your input or try a different model.",
        "无法核实结果。请检查输入或尝试其他模型。",
      ),
      selection: t(
        "Choose a local chat model in Cove App settings.",
        "请在 Cove 应用设置里选择本地聊天模型。",
      ),
      grant: t("Allow AI in Cove App settings.", "请在 Cove 应用设置里允许使用 AI。"),
      model: t(
        "Check the model and AI permission in Cove. Your draft is still here.",
        "请检查 Cove 的模型与 AI 权限。草稿已保留。",
      ),
      unsupported: t(
        "This AI mode is unavailable here. Try opening in Cove.",
        "此处无法使用该 AI 模式。请在 Cove 中打开。",
      ),
      budget: t(
        "Too much context. Shorten the scene or return to an earlier turn.",
        "上下文过长。请缩短情境或回到较早的一轮。",
      ),
      busy: t("Another task is running. Try again after it finishes.", "其他任务正在运行，请稍后再试。"),
      denied: t("Check microphone and speech permissions in Cove.", "请检查 Cove 麦克风和语音权限。"),
      microphone_unavailable: t(
        "Allow microphone access in your browser and macOS, then try again.",
        "请允许浏览器和 macOS 使用麦克风后重试。",
      ),
      call_timeout: t("The call timed out. Your microphone is off.", "通话等待超时，麦克风已关闭。"),
      no_transcript: t(
        "Couldn’t make out your words. Start a new call or type your reply.",
        "连续几次没听清，通话已结束。可以重新拨打或输入回答。",
      ),
      no_speech: t("No speech detected. Try again or type your reply.", "没有检测到语音。请重试或输入回答。"),
      record_failed: t("Recording failed. Your draft is unchanged.", "录音失败。草稿已保留。"),
      model_required: t("Choose a compatible speech model in Cove.", "请在 Cove 中选择兼容的语音模型。"),
      playback_failed: t("This voice could not read the line.", "当前声音无法朗读这句。"),
      unavailable: t(
        "This action is unavailable here. Check permissions in Cove.",
        "当前无法操作，请检查 Cove 权限。",
      ),
      conflict: t(
        "Another view changed this practice. Save a copy or reopen it.",
        "其他窗口修改了练习。请另存副本或重新打开。",
      ),
      capacity: t(
        "Storage or message limit reached. Shorten the text or remove old records.",
        "已达到存储或内容上限，请缩短内容或清理旧记录。",
      ),
      cancelled: t("Stopped. Your draft is unchanged.", "已停止。草稿已保留。"),
    };
    const code = error?.code;
    const extra = ["model", "unsupported"].includes(code)
      ? ui.modelButton()
      : code === "conflict" && state.write && !sheet.open
        ? button("copy", t("Save a copy", "另存副本"))
        : "";
    tell(
      messages[code] ||
        t(
          "Couldn’t confirm this action. Check your saved items and Cove permissions.",
          "无法确认操作结果，请检查保存记录和 Cove 权限。",
        ),
      true,
      extra,
    );
  }
  function sync() {
    const active = ready && ctx.connected !== false;
    state.readonly = !!(ctx.readOnly || ctx.connected === false || (ctx.phone && !ctx.phoneCanEdit));
    state.write = active && supports("sql.execute") && !state.readonly;
    state.draftOK = active && supports("chat.addToDraft");
    state.ocr = active && supports("images.extractText");
    state.canRead = voice?.state.canRead;
    state.canChoose = active && !deviceVoice && voice?.state.canChoose;
    state.canRecord = voice?.state.canRecord;
    state.canCall = active && voice?.state.canCall && AI.available("local") && !state.readonly;
    state.canVideo = Boolean(
      active &&
      state.canRead &&
      !deviceVoice &&
      ctx.speechOutputLevelAvailable &&
      ctx.speechNarrationAvailable &&
      supports("speech.read") &&
      S.storyFor(state.session) &&
      globalThis.RehearsalAvatar?.mount,
    );
    state.video = state.canVideo && !voiceOnly;
    document.body.dataset.surface = ctx.surface || "page";
  }
  function draw(focus, scroll = false) {
    sync();
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    app.innerHTML = ui.render();
    if (focus) app.querySelector(focus)?.focus({ preventScroll: !focus.startsWith("#") });
    if (scroll) window.scrollTo(0, 0);
  }
  function go(view, id, focus) {
    dismiss();
    if (id && id !== current().id) {
      state.session = D.select(state.session, id);
      state.dirty = true;
    }
    state.view = view;
    state.undo = null;
    state.tip = "";
    state.compose = false;
    draw(focus || (view === "reaction" ? ".film h1" : null), !focus);
  }
  function start(session, manual = false) {
    Object.assign(state, {
      session,
      manual,
      setup: null,
      rev: 0,
      recordId: null,
      drafts: {},
      lines: {},
      dirty: !session.scene.sample,
      pair: [],
      coaching: null,
    });
    go("reply");
  }
  function decide(title, message, label, fn) {
    confirmNext = fn;
    show(
      title,
      note(message) + row(button("confirm", label, "", "primary"), button("close", t("Cancel", "取消"))),
    );
  }
  function replace(fn) {
    const f = state.setup;
    if (!state.dirty && !(f && [f.source, f.facts, f.goal, f.role, f.opening, f.assumptions].some(Boolean)))
      return fn();
    decide(
      t("Leave unsaved work?", "离开未保存的练习？"),
      t(
        "Your last save will remain. Changes since then will be lost.",
        "上次保存的版本会保留，之后的修改会丢失。",
      ),
      t("Discard changes", "放弃修改"),
      fn,
    );
  }

  function progress(warning = "") {
    if (!task && !voice?.state.busy) return;
    const phase = voice?.state.phase;
    const phases = {
      opening: t("Opening microphone…", "正在打开麦克风…"),
      recording: t("Listening…", "正在录音…"),
      transcribing: t("Transcribing…", "正在转写…"),
      preparing: t("Preparing voice…", "正在准备朗读…"),
      playing: t("Reading aloud…", "正在朗读…"),
      stopping: t("Stopping…", "正在停止…"),
    };
    notice.hidden = false;
    notice.innerHTML = `<span class="pulse"></span><span>${esc(warning || phases[phase] || task?.label)}</span>${
      phase === "recording" && task ? button("finish", t("Done", "完成"), "check", "primary") : ""
    }
      ${task?.cancel || voice?.state.busy ? button("cancel", t("Stop", "停止")) : ""}`;
  }
  async function run(label, perform, commit, cancel = null) {
    if (task) return;
    dismiss();
    clearTimeout(messageTimer);
    const op = { label, cancel };
    task = op;
    app.inert = true;
    app.setAttribute("aria-busy", "true");
    progress();
    function release() {
      task = null;
      app.inert = false;
      app.removeAttribute("aria-busy");
      notice.hidden = true;
    }
    try {
      const result = await perform();
      if (task !== op) return;
      release();
      return commit(result);
    } catch (error) {
      if (task !== op) return;
      release();
      if (
        label === t("Reading aloud…", "正在朗读…") &&
        ctx.speechNarrationAvailable &&
        voice?.state.canDevice &&
        ["playback_failed", "model_required"].includes(error?.code)
      ) {
        return tell(
          t("Reading unavailable.", "朗读不可用。"),
          true,
          button("device", t("Try device voice", "使用设备声音")),
        );
      }
      if (label === t("Listening…", "正在录音…")) byId("reply")?.focus();
      failure(error);
    }
  }
  const ask = (label, perform, commit) => run(label, perform, commit, () => AI.cancel());
  function stop() {
    if (screen?.preview) return closePreview();
    if (call?.active) return call.end();
    if (!task && voice?.state.busy) return voice.cancel();
    if (!task?.cancel) return;
    const op = task;
    task = null;
    app.inert = false;
    app.removeAttribute("aria-busy");
    notice.hidden = true;
    Promise.resolve(op.cancel())
      .then(() => {
        if (voice?.state.busy) progress(t("Still active. Try Stop again.", "仍在运行，请再次点停止。"));
      })
      .catch(failure);
  }
  function voicePicker() {
    return button(
      "chooseVoice",
      t("Choose and preview a voice", "选声音并试听"),
      "waveform",
      "",
      "",
      'aria-haspopup="dialog"',
    );
  }
  function callSettings() {
    sync();
    const approved = voice.state.autoplay;
    const cn = scene().language === "zh";
    const device = deviceVoice || !ctx.speechNarrationAvailable;
    const roleId = RehearsalVoice.speaker(ctx, scene().sample, scene().language).role;
    const roleVoice = ctx.speechRoles?.find((r) => r.id === roleId)?.voice;
    show(
      t("Call settings", "通话设置"),
      caption(
        cn ? t("Mandarin · Local AI", "普通话 · 本地 AI") : t("English · Local AI", "英语 · 本地 AI"),
        current().text,
      ) +
        note(
          (voice.state.canGreet && !deviceVoice
            ? t("Your partner speaks first. ", "对方先开口。")
            : t("You speak first. ", "你先说话。")) +
            t(
              "Pause to send your words to local AI. The mic reopens after each reply. Leaving this tab ends the call.",
              "停顿后自动发送给本地 AI。对方说完会再次打开麦克风，切到其他标签页会挂断。",
            ),
        ) +
        note(
          t(
            "Only this path, shared facts and assumptions go with each turn. Cove can retain model history.",
            "每轮只附带当前分支、共同事实和情境假设。Cove 可能保留模型历史。",
          ),
        ) +
        (voice.state.canDevice && ctx.speechNarrationAvailable
          ? row(
              button(
                "callVoice",
                t("Cove voice", "Cove 语音"),
                "listen",
                "",
                "managed",
                "aria-pressed=" + !device,
              ),
              button(
                "callVoice",
                t("Device voice", "设备声音"),
                "listen",
                "",
                "device",
                "aria-pressed=" + device,
              ),
            )
          : "") +
        (state.canChoose
          ? row(voicePicker()) +
            note(
              t(
                "Cove remembers this language’s voice while this page is open. If the model is missing, it uses the default voice.",
                "本页会记住当前语言的声音。未安装所选模型时，自动使用默认声音。",
              ),
            ) +
            (lastVoice.has(scene().language)
              ? note(t("Last heard · ", "上次播放 · ") + lastVoice.get(scene().language))
              : "")
          : !device && state.canVideo && scene().sample
            ? note(
                roleVoice
                  ? t("Character voice · ", "角色声音 · ") + roleVoice
                  : t(
                      "Using the default voice. To personalize it, add a voice role in Cove App settings named ",
                      "当前使用默认声音。可以在 Cove 应用设置里添加语音角色，名称为 ",
                    ) +
                      scene().language +
                      "-" +
                      scene().sample,
              )
            : "") +
        (state.canVideo
          ? row(
              button(
                "callMode",
                t("Video call", "视频对练"),
                "video",
                "",
                "video",
                "aria-pressed=" + state.video,
              ),
              button(
                "callMode",
                t("Voice only", "仅语音"),
                "phone",
                "",
                "voice",
                "aria-pressed=" + !state.video,
              ),
            ) +
            note(
              t(
                "The animated partner uses Cove’s voice. Your camera stays off.",
                "角色跟随 Cove 语音说话，不会打开你的摄像头。",
              ),
            )
          : "") +
        (!approved
          ? note(
              t(
                "Allow automatic reading once for this copy. Start the call when you're ready.",
                "先允许此副本自动朗读。准备好后再点「开始通话」。",
              ),
            )
          : "") +
        row(
          approved
            ? button("startCall", t("Start call", "开始通话"), state.video ? "video" : "phone", "primary")
            : button("autoOn", t("Allow automatic reading", "允许自动朗读"), "listen", "primary"),
          approved ? button("autoOff", t("Turn off automatic reading", "关闭自动朗读"), "", "quiet") : "",
        ),
    );
  }

  function openScreen(preview) {
    clearTimeout(messageTimer);
    dismiss();
    notice.hidden = true;
    // Starting from the preview keeps the connected WebGL canvas and eye line.
    const reuse = !preview && screen?.preview && screen.video && state.video;
    const view = reuse
      ? screen
      : {
          preview,
          video: preview || state.video,
          renderer: null,
          step: { phase: "listen", session: state.session, turns: 0 },
        };
    screen = view;
    app.inert = true;
    view.preview = preview;
    const markup = ui.callScreen(view.video, preview);
    if (reuse) {
      const template = document.createElement("template");
      template.innerHTML = markup;
      phone.querySelector(".receiver").classList.remove("preview");
      for (const selector of [".call-header", ".call-controls"])
        phone.querySelector(selector).replaceWith(template.content.querySelector(selector));
    } else phone.innerHTML = markup;
    phone.hidden = false;
    phone.dataset.muted = "false";
    phone.dataset.mic = "off";
    view.outputBars = phone.querySelectorAll(".turn-indicator .signal i");
    view.inputBars = phone.querySelectorAll(".self-view .signal i");
    phone.querySelector('[data-action="captions"]')?.setAttribute("aria-pressed", String(captions));
    phone.setAttribute(
      "aria-label",
      preview
        ? t("Video preview", "视频预览")
        : state.video
          ? t("Video call", "视频对练")
          : t("Voice call", "语音通话"),
    );
    phone.dataset.phase = "";
    if (view.video && !reuse) {
      // Keep a single renderer across all turns. A late failure from a previous
      // renderer must not replace a newer call or interrupt its microphone.
      const fallback = () => {
        if (screen !== view || !view.video) return;
        view.video = false;
        releaseRenderer(view);
        phone.querySelector(".receiver").classList.remove("video");
        phone.querySelector(".portrait")?.remove();
        byId("call-scene").innerHTML = ui.callScene(view.step);
        phone.dataset.phase = "";
        displayVoice(voice.state);
      };
      view.fallback = fallback;
      try {
        const renderer = RehearsalAvatar.mount(byId("actor"), scene().sample, fallback);
        if (view.video) view.renderer = renderer;
        else renderer?.destroy();
      } catch {
        fallback();
      }
    }
    (preview ? phone.querySelector('[data-action="previewPlay"]') : byId("call-phase")).focus({
      preventScroll: true,
    });
    if (preview) showStep(view.step);
  }
  function releaseRenderer(view) {
    const renderer = view.renderer;
    view.renderer = null;
    try {
      renderer?.destroy();
    } catch {
      // A lost graphics context must not strand the call controls.
    }
  }
  function closeScreen() {
    const view = screen;
    screen = null;
    releaseRenderer(view);
    phone.hidden = true;
    phone.replaceChildren();
    app.inert = false;
  }
  function closePreview() {
    if (!screen?.preview) return;
    if (voice.state.busy) void voice.cancel();
    closeScreen();
    if (!document.hidden) app.querySelector('[data-action="videoPreview"]')?.focus({ preventScroll: true });
  }
  async function playPreview(choose = false) {
    const view = screen;
    if (!view?.preview || voice.state.busy) return;
    try {
      if (choose) await voice.choose(current().text, scene().language, scene().sample, true);
      else await voice.read(current().text, scene().language, false, false, true, scene().sample);
      if (screen === view && view.preview && view.played)
        phone.querySelector('[data-action="previewPlay"] span').textContent = t("Replay", "重播");
    } catch (error) {
      if (screen === view && view.preview && error?.code !== "cancelled")
        byId("call-phase").textContent = t("Check Cove’s voice", "请检查 Cove 语音");
    }
  }
  function meter(bars, level) {
    const amplitude = Math.sqrt(level);
    bars.forEach((bar, i) => {
      bar.style.transform =
        "scaleY(" + (0.15 + amplitude * [0.25, 0.56, 0.35, 0.7, 0.85, 0.5, 0.65, 0.43, 0.25][i]) + ")";
    });
  }
  function displayVoice(st) {
    if (!screen) return;
    const { preview, step, renderer } = screen;
    const callPhase = step.phase;
    const activity = st.phase === "recording" ? st.activity : st.phase;
    let phase = preview ? st.phase : activity;
    if (!preview) {
      if (["checking", "paused", "writing", "muting", "muted"].includes(callPhase)) phase = callPhase;
      else if (callPhase === "replaying" && st.phase !== "playing") phase = "preparing";
      else if (callPhase === "greeting" && !["playing", "stopping"].includes(st.phase)) phase = "greeting";
      else if (st.phase !== "stopping" && st.phase !== "playing" && callPhase === "thinking")
        phase = callPhase;
      else if (activity === "idle") phase = callPhase === "answer" ? "preparing" : "opening";
    }
    const muteChanged = phone.dataset.muted !== String(call.muted);
    if (renderer) {
      // Listening uses the coarse input meter for attention only.
      const level = phase === "speaking" || (phase === "playing" && st.phase === "playing") ? st.level : 0;
      try {
        const text = D.current(step.session).text;
        const language = step.session.scene.language;
        renderer.update(
          phase,
          level,
          st.passage || text,
          language,
          phase === "playing" ? st.timing : undefined,
        );
        if (phase === "playing" && (screen.awaitingAudio || screen.passage !== st.passageIndex)) {
          screen.awaitingAudio = false;
          screen.passage = st.passageIndex;
          const phrase = st.passage || RehearsalVoice.phrases(text, language)[screen.passage] || text;
          const line = phone.querySelector(".call-line h1");
          if (line) line.innerHTML = ui.subtitle(phrase, language);
          byId("call-scene").scrollTop = 0;
        } else if (phase !== "playing" && screen.passage !== undefined) {
          screen.passage = undefined;
          const line = phone.querySelector(".call-line h1");
          if (line && !step.pending) line.innerHTML = ui.subtitle(text, language);
        }
      } catch {
        screen.fallback();
      }
    }
    if (preview && phase === "playing" && st.speaker) {
      const label = byId("call-voice");
      const name = lastVoice.get(scene().language);
      if (screen.renderer && st.timing?.face) screen.animated = true;
      const value = name && screen.animated ? "LAM · " + name : name;
      if (value && label.textContent !== value) {
        label.textContent = value;
        label.title = value;
        label.hidden = false;
      }
    }
    if (phone.dataset.phase !== phase || muteChanged) {
      const mic = phone.querySelector('[data-action="mute"]');
      if (mic) {
        phone.querySelector('[data-action="sendNow"]').hidden = !call.canSend();
        phone.dataset.muted = String(call.muted);
        phone.dataset.mic = st.phase === "recording" && !call.muted ? "on" : "off";
        mic.disabled = call.muteBusy;
        if (muteChanged) {
          mic.querySelector(".symbol").outerHTML = icon(call.muted ? "micOff" : "voice");
          mic.querySelector("span").textContent = call.muted ? t("Unmute", "取消静音") : t("Mute", "静音");
        }
      }
      if (phase === "preparing" || (!preview && phase !== "playing")) {
        screen.animated = false;
        const label = byId("call-voice");
        label.hidden = true;
        label.textContent = "";
      }
      const labels = {
        checking: t("Checking local AI…", "正在检查本地 AI…"),
        paused: t("Mic off", "麦克风已关"),
        writing: t("Waiting for a reply…", "正在等待回答…"),
        idle: t("Mic and camera off", "麦克风和摄像头已关"),
        muted: t("Microphone muted", "麦克风已静音"),
        muting: t("Muting…", "正在静音…"),
        opening: t("Opening microphone…", "正在打开麦克风…"),
        greeting: t("Connecting…", "正在接通…"),
        waiting: step.retry
          ? t("I missed that. Please repeat.", "刚才没听清，请再说一遍")
          : t("Your turn", "轮到你了"),
        speaking: t("Listening", "正在听你说"),
        pause: t("Sending soon", "即将自动发送"),
        transcribing: t("Transcribing…", "正在转写…"),
        thinking: t("Thinking…", "正在思考…"),
        preparing: preview ? t("Preparing audio…", "正在准备语音…") : t("Thinking…", "正在思考…"),
        playing: t("Speaking", "对方正在说话"),
        stopping: preview ? t("Stopping…", "正在停止…") : t("Ending call…", "正在挂断…"),
      };
      phone.dataset.phase = phase;
      byId("call-phase").textContent = labels[phase] || labels.waiting;
      byId("call-detail").textContent =
        preview || ["muting", "muted", "stopping", "paused", "checking", "writing"].includes(phase)
          ? ""
          : call.muted
            ? t("Mic muted", "已静音")
            : phase === "pause"
              ? t("Still listening", "可以继续说话")
              : st.phase === "recording"
                ? t("Pause to send", "停顿后自动发送")
                : phase === "opening"
                  ? t("Allow access if prompted", "如有提示，请允许麦克风访问")
                  : screen.video
                    ? ""
                    : t("Mic off", "麦克风已关");
      if (screen.fallback && !screen.video && st.phase !== "recording")
        byId("call-detail").textContent = t("Still image", "静态画面");
      if (preview) {
        if (phase === "playing") screen.played = true;
        const play = phone.querySelector('[data-action="previewPlay"]');
        const stop = phone.querySelector('[data-action="previewStop"]');
        const start = phone.querySelector('[data-action="previewStart"]');
        const picker = phone.querySelector('[data-action="chooseVoice"]');
        const focused = [play, stop, picker].includes(document.activeElement);
        play.hidden = st.busy;
        stop.hidden = !st.busy;
        stop.disabled = phase === "stopping";
        if (start) start.disabled = st.busy;
        if (picker) picker.disabled = st.busy;
        if (focused) (st.busy ? stop : play).focus({ preventScroll: true });
      }
    }
    meter(screen.outputBars, phase === "playing" || st.phase === "recording" ? st.level : 0);
    meter(screen.inputBars, st.phase === "recording" && !call.muted ? st.level : 0);
  }
  function showStep(step) {
    if (!screen) return;
    const previous = screen.step;
    const stage = byId("call-scene");
    screen.step = step;
    const panel = byId("call-recovery");
    if (step.phase === "paused") {
      screen.awaitingAudio = false;
      stage.replaceChildren();
      panel.innerHTML = ui.callRecovery(step);
      panel.hidden = false;
      panel.scrollTop = 0;
      displayVoice(voice.state);
      const focus =
        step.code === "edit"
          ? byId("call-text")
          : panel.querySelector("button.primary:not(:disabled),textarea");
      focus?.focus({ preventScroll: true });
      return;
    }
    if (!panel.hidden) {
      panel.hidden = true;
      panel.replaceChildren();
      byId("call-phase").focus({ preventScroll: true });
    }
    // Mute changes can arrive in the middle of a captioned sentence.
    if (
      !screen.preview &&
      stage.hasChildNodes() &&
      previous.phase === step.phase &&
      previous.session === step.session
    )
      return displayVoice(voice.state);
    // Keep the user's words on screen until the first audible frame of the reply.
    screen.awaitingAudio = screen.video && step.phase === "answer";
    if (!screen.awaitingAudio) stage.innerHTML = ui.callScene(step, screen.video);
    if (step.phase !== "listen" || !step.turns) stage.scrollTop = 0;
    displayVoice(voice.state);
  }
  async function startCall() {
    if (!state.canCall || !voice.state.autoplay) return callSettings();
    const greet = !screen?.played;
    openScreen(false);
    const started = performance.now();
    const clock = setInterval(() => {
      const seconds = Math.floor((performance.now() - started) / 1000);
      byId("elapsed").textContent = [Math.floor(seconds / 60), seconds % 60]
        .map((n) => String(n).padStart(2, "0"))
        .join(":");
    }, 1000);
    let result;
    try {
      result = await call.start(state.session, deviceVoice, greet);
    } finally {
      clearInterval(clock);
      closeScreen();
    }
    const { session, pending, turns, error } = result;
    if (turns) {
      state.session = session;
      state.dirty = true;
      state.coaching = null;
      state.pair = [];
    }
    if (pending) {
      const id = current().id;
      // Preserve any unsent typing without silently merging it into the next turn.
      if (!state.drafts[id]?.trim()) {
        state.drafts[id] = pending;
        state.dirty = true;
      } else if (state.drafts[id] !== pending) {
        confirmNext = () => {
          state.drafts[id] = pending;
          state.dirty = true;
          go("reply", id, "#reply");
        };
        go("reply", id);
        show(
          t("Call ended", "通话已结束"),
          caption(t("Unsent transcript", "尚未发出的转写"), pending) +
            caption(t("Existing draft", "原有草稿"), state.drafts[id]) +
            row(
              button("confirm", t("Use transcript", "使用转写"), "voice", "primary"),
              button("close", t("Keep draft", "保留草稿")),
            ),
        );
        return;
      }
      go("reply", id, "#reply");
    } else if (turns) go("reaction");
    else if (!document.hidden) app.querySelector('[data-action="call"]')?.focus({ preventScroll: true });
    if (error?.code === "no_speech")
      return tell(t("No speech detected. Call ended.", "没有听到说话声，通话已结束。"));
    if (error && ["playback_failed", "model_required"].includes(error.code) && turns && !pending)
      return tell(
        t(
          "Call ended. Check Cove’s voice or try a device voice.",
          "通话已结束。请检查 Cove 语音或改用设备声音。",
        ),
        true,
        button("callSettings", t("Call settings", "通话设置"), "phone"),
      );
    if (error && error.code !== "cancelled") return failure(error);
    tell(
      pending
        ? t(
            "Call ended. Check the last transcript before sending.",
            "通话已结束。最后一句已留在输入框，请核对。",
          )
        : t("Call ended", "通话已结束") + (turns ? t(" · Turns: ", " · 对话轮数 ") + turns : ""),
    );
  }
  const emptySetup = () => ({
    source: "",
    role: "",
    goal: "",
    facts: "",
    assumptions: "",
    opening: "",
    language: state.lang,
    review: false,
  });
  function setup(values = {}) {
    dismiss();
    state.setup = { ...emptySetup(), ...values };
    draw(state.setup.review ? "#role" : "#source");
  }
  function submit(answer, reaction) {
    const q = current();
    state.session = D.submit(state.session, q.id, answer, reaction);
    if (state.drafts[q.id]?.trim() === answer) delete state.drafts[q.id];
    state.dirty = true;
    state.coaching = null;
    go("reaction");
  }
  function compare(id) {
    const q = D.get(state.session, id);
    const all = D.attempts(state.session, q.parentId);
    const other = all.filter((x) => x.id !== id).at(-1);
    if (!other) return;
    state.pair = all
      .filter((x) => x === other || x.id === id)
      .sort((a, b) => ui.tag(a).localeCompare(ui.tag(b)))
      .map((x) => x.id);
    state.coaching = null;
    go("compare", id);
  }
  function scenePicker() {
    show(t("Choose a scene", "选择情境") + " · " + Object.keys(S.stories).length, ui.gallery());
  }
  function filterScenes(group) {
    for (const button of sheet.querySelectorAll(".filters button"))
      button.setAttribute("aria-pressed", String(button.dataset.id === group));
    let count = 0;
    for (const poster of sheet.querySelectorAll(".poster")) {
      poster.hidden = group !== "all" && group !== poster.dataset.group;
      if (!poster.hidden) count++;
    }
    byId("sheet-title").textContent = t("Choose a scene", "选择情境") + " · " + count;
    sheet.scrollTop = 0;
  }
  function details() {
    const sc = scene();
    show(
      ui.title(),
      caption(t("Your private goal", "你的私下目标"), sc.goal || "—") +
        caption(t("Shared facts", "共同事实"), sc.facts || "—") +
        caption(t("Assumptions", "情境假设"), sc.assumptions || "—") +
        note(
          t(
            "Reactions are possibilities. Nothing is booked or promised.",
            "对方的反应仅为模拟，不会产生真实预订或承诺。",
          ),
        ) +
        row(
          button("revise", t("Edit as new scene", "改成新情境"), "edit"),
          button("reset", t("Start over", "从头开始"), "rewind"),
        ),
    );
  }
  function menu() {
    show(
      "Rehearsal",
      row(
        ui.langButton(),
        ui.modelButton(),
        state.canCall && !state.setup && ["reply", "reaction"].includes(state.view)
          ? button("callSettings", t("Call settings", "通话设置"), "phone")
          : state.canChoose && !state.setup
            ? voicePicker()
            : "",
        button("library", t("Saved", "已保存"), "book"),
        !state.setup ? ui.saveButton() : "",
        button("scenes", t("Scenes", "切换情境"), "down"),
        !state.setup ? button("details", t("Scene details", "情境详情"), "info") : "",
        ctx.surface === "panel" && supports("ui.requestExpand")
          ? button("expand", t("Expand", "展开"), "expand")
          : "",
      ) +
        note(
          t(
            "Only saved practices survive closing. A reviewed browser selection is kept in Saved. Model requests and replies can remain in Cove’s task history.",
            "关闭后仅保留已保存的练习。已批准的浏览器选文会存入「已保存」。Cove 任务历史可能保留模型请求和回复。",
          ),
        ),
    );
  }
  function modelPicker() {
    const options = ["local", "configured"].map((id) =>
      button(
        "mode",
        id === "local"
          ? t("Only on this Mac", "仅本机模型")
          : t("Use Cove’s selected model", "使用 Cove 所选模型"),
        state.mode === id ? "check" : "ai",
        "",
        id,
        "aria-pressed=" + (state.mode === id),
      ),
    );
    show(
      t("AI destination", "AI 处理位置"),
      row(...options) +
        note(
          t(
            "Local AI requires a selected on-device language model. No automatic cloud fallback. Cove’s selected model may be external and requires review before sending.",
            "本地 AI 需要选中已安装的本机语言模型。不会自动切换到云端。Cove 所选模型可能在云端，发送前需确认。",
          ),
        ) +
        note(
          t(
            "Preparation uses your source. Role-play uses the public brief and chosen path. Hints and feedback also use your goal. Cove may retain request history.",
            "准备情境使用原文。角色对练只使用公开信息和当前分支。提示与点评还会用到你的目标。Cove 可能保留请求历史。",
          ),
        ),
    );
  }
  function history() {
    const path = D.history(state.session);
    const rows = state.session.questions.map((q, i) => {
      const active = path.includes(q);
      return `<div class="history ${active ? "active" : ""}">
        <small>${active ? "● " : ""}${i ? t("From", "来自") + " " + Number(q.parentId.slice(1)) + " · " + ui.tag(q) : t("Opening", "开场")}</small>
        ${i ? `<p>${esc(q.answer)}</p>` : ""}
        <p class="other">${i} / ${esc(q.text)}</p>
        ${row(
          i ? button("restoreTake", t("View take", "查看回答"), "", "quiet", q.id) : "",
          button("continue", t("Reply here", "从这里回答"), "rewind", "quiet", q.id),
          i && D.attempts(state.session, q.parentId).length > 1
            ? button("compare", t("Compare", "对照"), "compare", "quiet", q.id)
            : "",
        )}
        </div>`;
    });
    show(
      t("All takes", "所有尝试"),
      note(
        t(
          "Dots mark the active path. Open any take to continue from there.",
          "圆点标记当前分支。可从任意一轮继续。",
        ),
      ) + rows.join(""),
    );
  }

  function checkpoint(copy) {
    const value = {
      id: state.recordId || crypto.randomUUID(),
      title: ui.title(),
      session: state.session,
      manual: state.manual,
      drafts: state.drafts,
      lines: state.lines,
      view: state.view,
      pair: state.pair,
    };
    return run(
      t("Saving…", "正在保存…"),
      () => (copy ? store.copy(value) : store.save(value, state.rev)),
      (record) => {
        state.recordId = record.id;
        state.rev = record.revision;
        state.dirty = false;
        draw();
        tell(t("Practice saved on this Mac.", "练习已保存在本机。"));
      },
    );
  }
  function restore(record) {
    const v = record?.value,
      sn = v?.session;
    if (!D.valid(sn)) throw { code: "invalid" };
    const q = D.current(sn);
    const map = (data) =>
      Object.fromEntries(
        sn.questions.filter((x) => typeof data?.[x.id] === "string").map((x) => [x.id, data[x.id]]),
      );
    const pair =
      Array.isArray(v.pair) &&
      v.pair.length === 2 &&
      v.pair.includes(q.id) &&
      v.pair[0] !== v.pair[1] &&
      v.pair.every((id) => sn.questions.some((x) => x.id === id && x.parentId === q.parentId))
        ? v.pair
        : [];
    const view =
      q.parentId && ["reaction", "takeaway", ...(pair.length ? ["compare"] : [])].includes(v.view)
        ? v.view
        : "reply";
    Object.assign(state, {
      session: D.select(sn, q.id),
      rev: record.revision,
      recordId: record.id,
      manual: !!v.manual,
      drafts: map(v.drafts),
      lines: map(v.lines),
      pair,
      setup: null,
      dirty: false,
      coaching: null,
    });
    go(view);
  }
  function library(tab = "list", offset = 0) {
    if (!ready)
      return tell(t("Open in Cove to view saved practices.", "请在 Cove 中打开以查看已保存的练习。"), true);
    const names = {
      list: t("Practices", "练习"),
      cards: t("Chat cards", "聊天卡片"),
      imports: t("Clips", "选文"),
    };
    if (!Object.hasOwn(names, tab)) return;
    return run(
      t("Loading…", "正在读取…"),
      () => Promise.all([store[tab](12, offset), store.usage()]),
      ([entries, bytes]) => {
        stored = entries;
        shelf = tab;
        page = offset;
        const tabs = Object.keys(names).map((key) =>
          button("shelf", names[key], "", "", key, "aria-pressed=" + (tab === key)),
        );
        const rows = entries.map((item, index) => {
          const text = tab === "list" ? item.title : tab === "cards" ? item.line : item.text;
          const desc =
            tab === "list"
              ? new Date(item.updated).toLocaleString()
              : tab === "cards"
                ? item.question
                : t("Browser selection", "浏览器选文");
          return `<div class="record"><button data-action="load" data-id="${index}"><b>${esc(text)}</b><small>${esc(desc)}</small></button>
          ${state.write && !ctx.phone ? iconButton("remove", t("Remove", "删除"), "trash", index) : ""}</div>`;
        });
        show(
          t("Saved", "已保存"),
          row(...tabs) +
            (rows.join("") || note(t("No saved items here yet.", "这里还没有保存的内容。"))) +
            (tab === "cards" && supports("ui.reviewContext") && entries.length
              ? row(button("review", t("Review in Cove", "在 Cove 中审阅"), "next", "primary"))
              : "") +
            row(
              offset ? button("prev", t("Previous", "上一页"), "left") : "",
              rows.length === 12 ? button("next", t("Next", "下一页"), "next") : "",
            ) +
            note(t("Approx. record size ", "记录大小约 ") + (bytes / 1048576).toFixed(2) + " / 16 MiB"),
        );
      },
    );
  }
  function preview(item) {
    const text = item.question
      ? caption(t("Question", "问题"), item.question) + caption(t("Saved reply", "已保存的回答"), item.line)
      : caption(t("Review before using", "请先检查内容"), item.text);
    show(
      t("Incoming practice", "收到的练习素材"),
      text +
        note(
          t(
            "Only the text you choose to use will enter setup. No AI request yet.",
            "仅把你确认的内容带入情境设置。尚未请求 AI。",
          ),
        ) +
        row(
          button("use", t("Use in new scene", "用于新情境"), "next", "primary"),
          item === state.incoming[0] ? button("ignore", t("Dismiss", "忽略")) : "",
        ),
    );
    confirmNext = () => {
      if (state.incoming[0] === item) state.incoming.shift();
      setup(
        item.question
          ? {
              role:
                S.stories[item.sample || (item.hotel ? "hotel" : item.deadline ? "deadline" : "")]?.[
                  item.language
                ].role || t("Other speaker", "对方"),
              opening: item.question,
              language: item.language,
              review: true,
            }
          : { source: item.text },
      );
    };
  }
  function previewCard() {
    if (!line()) return byId("line").focus();
    show(
      t("Chat card preview", "聊天卡片预览"),
      field("card-question", t("Question", "问题"), D.get(state.session, current().parentId).text, 900, 2) +
        field("card-line", t("Chosen reply", "选中的回答"), line(), 1500, 3) +
        note(
          t(
            "Save only this question and reply for review. Labels and both texts can reach the Chat model if you attach and send them.",
            "仅把这组问答存为待审阅卡片。添加并发送后，标签和两段文字都可能交给聊天模型。",
          ),
        ) +
        row(
          button("stage", t("Save for review", "保存待审阅"), "book", "primary"),
          button("close", t("Cancel", "取消")),
        ),
    );
  }
  function stage() {
    const data = {
      question: byId("card-question").value.trim(),
      line: byId("card-line").value.trim(),
      language: scene().language,
      sample: scene().sample,
      hotel: scene().sample === "hotel",
      deadline: scene().sample === "deadline",
    };
    if (!data.question || !data.line) return failure({ code: "input" });
    return run(
      t("Saving card…", "正在保存卡片…"),
      () => store.stage(data),
      () => {
        show(
          t("Card saved", "卡片已保存"),
          note(
            t(
              "Select the card in Cove’s context review. It hasn’t been sent.",
              "在 Cove 上下文审阅中选择这张卡片。尚未发送。",
            ),
          ) +
            row(
              supports("ui.reviewContext")
                ? button("review", t("Review in Cove", "在 Cove 中审阅"), "next", "primary")
                : "",
              button("shelf", t("Saved cards", "已存卡片"), "book", "", "cards"),
            ),
        );
      },
    );
  }

  function dispatch(a, id) {
    if (a === "selfView" && screen?.video && !screen.preview) {
      const tile = phone.querySelector(".self-view");
      tile.setAttribute("aria-expanded", String(tile.getAttribute("aria-expanded") !== "true"));
      return;
    }
    if (a === "mute" && call?.active) return call.toggleMute();
    if (a === "sendNow" && call?.active)
      return call.sendNow()?.catch(() => {
        if (screen && call.canSend()) byId("call-detail").textContent = t("Try again", "请重试");
      });
    if (a === "captions" && screen?.video) {
      captions = !captions;
      phone.querySelector('[data-action="captions"]').setAttribute("aria-pressed", String(captions));
      return;
    }
    if (screen?.preview) {
      if (a === "previewClose") return closePreview();
      if (a === "previewStop") return voice.cancel();
      if (a === "previewPlay") return playPreview();
      if (a === "chooseVoice") return playPreview(true);
      if (a !== "previewStart" || voice.state.busy) return;
      if (screen.video && state.video && state.canCall && voice.state.autoplay && state.mode === "local")
        return startCall();
      closePreview();
      a = "call";
    }
    if (a === "hangup") return call?.end();
    if (a === "recover" && call?.active) return call.recover(id, byId("call-text")?.value);
    if (call?.active) return;
    if (a === "cancel") return stop();
    if (a === "finish")
      return voice
        .finish()
        .catch(() => progress(t("Could not finish. Try again or stop.", "未能结束，请重试或停止。")));
    if (task || voice?.state.busy) return;
    if (a === "clear") {
      notice.hidden = true;
      return;
    }
    notice.hidden = true;
    const s = state,
      q = current(),
      sc = scene(),
      f = s.setup;
    const model = s.mode;
    switch (a) {
      case "videoPreview":
        if (state.canVideo) return openScreen(true);
        return;
      case "call":
        if (!voice.state.autoplay || state.mode !== "local") return callSettings();
        return startCall();
      case "callSettings":
        return callSettings();
      case "chooseVoice":
        if (!state.canChoose) return;
        return run(
          t("Choose a voice…", "正在选择声音…"),
          () => voice.choose(q.text, sc.language, sc.sample),
          () => (state.canCall ? callSettings() : menu()),
          () => voice.cancel(),
        );
      case "callVoice":
        deviceVoice = id === "device";
        draw();
        return callSettings();
      case "callMode":
        voiceOnly = id === "voice";
        draw();
        return callSettings();
      case "autoOn":
      case "autoOff":
        return run(
          t("Updating automatic reading…", "正在设置自动朗读…"),
          () => voice.setAutoplay(a === "autoOn"),
          () => callSettings(),
        );
      case "startCall":
        return startCall();
      case "close":
        dismiss();
        return;
      case "confirm": {
        const accept = confirmNext;
        confirmNext = null;
        dismiss();
        return accept?.();
      }
      case "scenes":
        return scenePicker();
      case "sceneFilter":
        return filterScenes(id);
      case "sample":
        return replace(() => start(S.start(id, s.lang)));
      case "menu":
        return menu();
      case "details":
        return details();
      case "history":
        return history();
      case "model":
        return modelPicker();
      case "mode":
        s.mode = id;
        dismiss();
        draw();
        return;
      case "lang": {
        dismiss();
        s.lang = s.lang === "zh" ? "en" : "zh";
        if (!f && S.storyFor(s.session) && !s.rev && !s.dirty && !q.parentId)
          start(S.start(sc.sample, s.lang));
        else draw();
        return;
      }
      case "new":
        if (f) {
          dismiss();
          return;
        }
        return setup();
      case "exitSetup": {
        const leave = () => {
          s.setup = null;
          draw(null, true);
        };
        if ([f.source, f.role, f.facts, f.goal, f.assumptions, f.opening].some(Boolean))
          return decide(
            t("Leave setup?", "退出设置？"),
            t(
              "Your current practice will stay. The new brief will be discarded.",
              "将保留当前练习并丢弃新情境草稿。",
            ),
            t("Discard brief", "丢弃草稿"),
            leave,
          );
        return leave();
      }
      case "revise":
        return setup({ ...sc, review: true, opening: s.session.questions[0].text });
      case "reset":
        return replace(() => start(D.create(sc, s.session.questions[0].text), s.manual));
      case "manual":
        f.review = true;
        draw("#role");
        return;
      case "sourceBack":
        f.review = false;
        draw("#source");
        return;
      case "ocr":
        return run(
          t("Reading image…", "正在识别文字…"),
          () => host.images.extractText(),
          (result) => {
            if (result?.text) {
              f.source = [f.source, result.text].filter(Boolean).join("\n");
              draw("#source");
            } else if (result) tell(t("No text was found.", "未识别到文字。"));
          },
        );
      case "prepare":
        if (!D.fits(f.source, D.limits.source)) {
          byId("source").focus();
          return tell(
            t(
              "Enter up to 5,000 characters, or use manual setup.",
              "请输入不超过 5000 字符的内容，或手动设置。",
            ),
            true,
          );
        }
        return ask(
          t("Preparing your scene…", "正在准备情境…"),
          () => AI.prepare(f.source, f.language, model),
          (result) => {
            Object.assign(f, result, { review: true, opening: "" });
            draw("#role");
          },
        );
      case "open": {
        if (!f.role.trim()) {
          byId("role").focus();
          return tell(t("Name the other speaker first.", "请先填写对方的角色。"), true);
        }
        const next = D.sceneFrom({
          role: f.role.trim(),
          facts: f.facts.trim(),
          goal: f.goal.trim(),
          assumptions: f.assumptions.trim(),
          language: f.language,
        });
        const begin = () =>
          f.opening.trim()
            ? start(D.create(next, f.opening.trim()), true)
            : ask(
                t("Creating the opening…", "正在生成开场白…"),
                () => AI.opening(next, model),
                (text) => start(D.create(next, text)),
              );
        if (s.dirty)
          return decide(
            t("Start a new practice?", "开始新练习？"),
            t("Unsaved changes in the previous practice will be lost.", "之前练习中未保存的修改会丢失。"),
            t("Start new practice", "开始新练习"),
            begin,
          );
        return begin();
      }
      case "script": {
        const c = S.choices(s.session, q).find((x) => x.index === Number(id));
        if (c) submit(c.answer, c.reaction);
        return;
      }
      case "compose":
        s.compose = true;
        draw("#reply");
        return;
      case "submit": {
        const answer = byId("reply").value.trim();
        if (!D.fits(answer, D.limits.answer)) return failure({ code: "input" });
        return ask(
          t("Waiting for a reply…", "正在等待对方回应…"),
          () => AI.reaction(s.session, q.id, answer, model),
          (reply) => submit(answer, reply),
        );
      }
      case "hint": {
        if (s.tip) {
          s.tip = "";
          draw('[data-action="hint"]');
          return;
        }
        const example = S.storyFor(s.session);
        if (example && !q.parentId) {
          s.tip = example.hint;
          draw('[data-action="hint"]');
          return;
        }
        return dispatch("aiHint");
      }
      case "aiHint":
        return ask(
          t("Finding a hint…", "正在生成提示…"),
          () => AI.hint(sc, q.text, model),
          (text) => {
            s.tip = text;
            draw('[data-action="hint"]');
          },
        );
      case "restoreTake":
        return go("reaction", id);
      case "continue":
      case "retry":
        return go("reply", id);
      case "compare":
        return compare(id);
      case "pick":
        return go(
          "compare",
          id,
          `[data-action="pick"][data-id="${id}"]${matchMedia("(max-width:580px)").matches ? "" : ".take"}`,
        );
      case "coach":
        return ask(
          t("Comparing the two replies…", "正在对照两次回答…"),
          () =>
            AI.coach(
              sc,
              D.get(s.session, q.parentId).text,
              s.pair.map((key) => D.get(s.session, key)),
              model,
            ),
          (result) => {
            s.coaching = result;
            draw('[data-action="coach"]');
          },
        );
      case "edit":
        s.returnTo = s.view;
        return go("takeaway", null, "#line");
      case "rewrite": {
        const before = line();
        if (!before) return byId("line").focus();
        return ask(
          t("Rephrasing your line…", "正在润色原句…"),
          () => AI.revise(sc.language, before, model),
          (after) => {
            if (after === before) return tell(t("The wording is unchanged.", "AI 保留了原句。"));
            confirmNext = () => {
              s.undo = s.lines[q.id] ?? q.answer;
              s.lines[q.id] = after;
              s.dirty = true;
              draw("#line");
            };
            show(
              t("Compare wording", "对照措辞"),
              caption(t("Your wording", "原句"), before) +
                caption(t("AI suggestion", "AI 建议"), after) +
                note(
                  t("Check names, dates and commitments before using it.", "采用前请核对称呼、日期和承诺。"),
                ) +
                row(
                  button("confirm", t("Use suggestion", "采用建议"), "check", "primary"),
                  button("close", t("Keep mine", "保留原句")),
                ),
            );
          },
        );
      }
      case "undo":
        if (s.undo != null) {
          s.lines[q.id] = s.undo;
          s.undo = null;
          s.dirty = true;
          draw("#line");
        }
        return;
      case "back":
        return go(s.returnTo === "compare" && s.pair.includes(q.id) ? "compare" : "reaction");
      case "speak": {
        if (!byId("reply")) {
          s.compose = true;
          draw();
        }
        return run(
          t("Listening…", "正在录音…"),
          () => voice.record(sc.language),
          (text) => {
            if (text) {
              s.drafts[q.id] = [s.drafts[q.id], text].filter(Boolean).join(" ");
              s.dirty = true;
              draw("#reply");
              if (s.drafts[q.id].length > 1500)
                tell(t("Shorten your reply to 1,500 characters.", "请把回答缩至 1500 字符内。"), true);
            }
          },
          () => voice.cancel(),
        );
      }
      case "device":
      case "listen":
        return run(
          a === "device" ? t("Using device voice…", "正在使用设备声音…") : t("Reading aloud…", "正在朗读…"),
          () => voice.read(q.text, sc.language, a === "device", false, false, sc.sample),
          () => {},
          () => voice.cancel(),
        );
      case "save":
      case "copy":
        return checkpoint(a === "copy");
      case "library":
        return library();
      case "shelf":
        return library(id);
      case "prev":
        return library(shelf, page - 12);
      case "next":
        return library(shelf, page + 12);
      case "load": {
        const item = stored[Number(id)];
        if (shelf !== "list") return preview(item);
        return replace(() => run(t("Opening…", "正在打开…"), () => store.get(item.id), restore));
      }
      case "remove": {
        const item = stored[Number(id)];
        return decide(
          t("Remove this saved item?", "删除这条保存记录？"),
          t(
            "This cannot be undone. Sent cards and Cove’s task history stay intact.",
            "删除后无法恢复。已发送的卡片和 Cove 任务历史不会改变。",
          ),
          t("Remove", "删除"),
          () =>
            run(
              t("Removing…", "正在删除…"),
              () =>
                shelf === "list"
                  ? store.remove(item.id, item.revision)
                  : shelf === "cards"
                    ? store.unstage(item.id)
                    : store.removeImport(item.id),
              () => {
                if (shelf === "list" && item.id === s.recordId) {
                  s.recordId = null;
                  s.rev = 0;
                  s.dirty = true;
                  draw();
                }
                if (shelf === "imports") {
                  s.incoming = s.incoming.filter((x) => x.id !== item.id);
                  draw();
                }
                return library(shelf, stored.length === 1 && page ? page - 12 : page);
              },
            ),
        );
      }
      case "draft":
        if (!line()) return byId("line").focus();
        return run(
          t("Adding to draft…", "正在加入草稿…"),
          () => store.addToDraft(line()),
          () => tell(t("Added to your Chat draft. Nothing was sent.", "已加入聊天草稿，尚未发送。")),
        );
      case "preview":
        return previewCard();
      case "stage":
        return stage();
      case "review":
        dismiss();
        return store.review();
      case "incoming":
        return preview(s.incoming[0]);
      case "ignore":
        s.incoming.shift();
        dismiss();
        draw();
        return;
      case "use": {
        const accept = confirmNext;
        if (!f) return accept();
        return decide(
          t("Replace the current brief?", "替换当前情境草稿？"),
          t("The new source will replace your setup.", "新内容会替换正在编辑的草稿。"),
          t("Replace", "替换"),
          accept,
        );
      }
      case "expand":
        dismiss();
        return host.ui.requestExpand();
    }
  }

  document.addEventListener("click", (event) => {
    const b = event.target.closest("button[data-action]");
    if (!b || b.disabled) return;
    try {
      const result = dispatch(b.dataset.action, b.dataset.id);
      result?.catch?.(failure);
      if (!event.detail && !b.isConnected && !sheet.open && document.activeElement === document.body) {
        (task ? notice : app).querySelector("button:not(:disabled),textarea")?.focus({ preventScroll: true });
      }
    } catch (error) {
      failure(error);
    }
  });
  phone.addEventListener("input", ({ target }) => {
    if (target.id !== "call-text") return;
    call.edit(target.value);
    phone.querySelector('[data-id="send"]').disabled = !D.fits(target.value, D.limits.answer);
    const resume = phone.querySelector('[data-id="retry"]');
    if (resume) resume.hidden = !!target.value.trim();
  });
  app.addEventListener("input", ({ target }) => {
    const { id, value } = target;
    if (state.setup && Object.hasOwn(state.setup, id)) state.setup[id] = value;
    if (id === "source") byId("source-length").hidden = value.length <= D.limits.source;
    if (id === "reply" || id === "line") {
      (id === "reply" ? state.drafts : state.lines)[current().id] = value;
      state.dirty = true;
      if (id === "reply")
        app.querySelector('[data-action="submit"]').disabled = !value.trim() || value.length > 1500;
      const save = app.querySelector('footer [data-action="save"] span');
      if (save) save.textContent = t("Save", "保存");
    }
  });
  app.addEventListener("change", ({ target }) => {
    if (target.id === "opening")
      app.querySelector('[data-action="open"] span').textContent = target.value.trim()
        ? t("Start practice", "开始练习")
        : t("Let AI open", "让 AI 开场");
    if (target.id === "language") state.setup.language = target.value;
    if (target.dataset.slot !== undefined) {
      const slot = Number(target.dataset.slot);
      if (state.pair[1 - slot] === target.value) state.pair.reverse();
      else state.pair[slot] = target.value;
      state.coaching = null;
      go("compare", target.value, `[data-slot="${slot}"]`);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.isComposing || sheet.open) return;
    if (event.key === "Escape") {
      if (task || screen) stop();
      else notice.hidden = true;
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && event.target.id === "reply") {
      event.preventDefault();
      app.querySelector('[data-action="submit"]')?.click();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (ready && !call?.active && !task && !state.canCall && voice?.state.canCall) draw();
  });
  window.addEventListener("pagehide", stop);
  async function contextChanged(next) {
    const old = ctx;
    ctx = next;
    if (
      ctx.connected === false ||
      (screen && ctx.surface !== old.surface) ||
      (call?.active && next.speechAutoplay === false)
    )
      stop();
    if (
      [
        "surface",
        "readOnly",
        "connected",
        "phoneCanEdit",
        "speechNarrationAvailable",
        "speechOutputLevelAvailable",
        "speechVoicePicker",
      ].some((k) => old[k] !== ctx[k])
    ) {
      draw();
      if (screen?.video && !state.canVideo) screen.fallback();
    }
    if (!ready || (!ctx.browserSelection && !ctx.handoff && !ctx.suggestedText)) return;
    const incoming = await store.receive(ctx);
    if (incoming) {
      state.incoming.push(incoming);
      if (!task) draw();
    }
  }
  window.addEventListener("focus", async () => {
    if (!store || !ready || task || screen) return;
    try {
      const token = await store.dataVersion();
      if (token && token !== dbToken && state.recordId) {
        const saved = await store.get(state.recordId);
        if (saved?.revision !== state.rev && !task && !sheet.open) failure({ code: "conflict" });
      }
      dbToken = token;
    } catch {
      /* The conditional save also checks for conflicting edits. */
    }
  });
  async function init() {
    try {
      if (!host) throw new Error();
      await host.ready;
      ctx = host.ui.getContext();
      voice = RehearsalVoice.create(host, (st) => {
        if (st.speaker) {
          const label = [st.speaker.voice, st.speaker.model].filter(Boolean).join(" · ");
          if (label) lastVoice.set(scene().language, label);
        }
        if (!phone.hidden) return displayVoice(st);
        if (task || st.busy) progress();
        else if (notice.querySelector(".pulse")) notice.hidden = true;
      });
      call = RehearsalCall.practice(voice, AI, showStep);
      store = RehearsalStore.create(host);
      await store.init();
      ready = true;
      host.ui.onContextChange((next) => contextChanged(next).catch(failure));
      draw();
      await contextChanged(host.ui.getContext());
    } catch (error) {
      draw();
      if (!ready)
        tell(
          t(
            "Open in Cove to use AI and saved practices. The examples work here.",
            "在 Cove 中打开可使用 AI 并保存练习。这里可以体验示例。",
          ),
          true,
        );
      else failure(error);
    }
  }
  init();
})();
