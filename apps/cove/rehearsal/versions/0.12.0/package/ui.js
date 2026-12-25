(() => {
  "use strict";
  const D = RehearsalDialogue,
    S = RehearsalScenes;
  const esc = (text) =>
    String(text ?? "").replace(
      /[&<>"']/g,
      (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x],
    );
  const paths = {
    phone: "M5 3h3l2 5-2.6 2.1a15 15 0 006.5 6.5L16 14l5 2v3a2 2 0 01-2 2C10.2 21 3 13.8 3 5a2 2 0 012-2Z",
    video: "M3 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM16 10l6-4v12l-6-4Z",
    captions:
      "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM10 10a2.5 3 0 1 0 0 4m8-4a2.5 3 0 1 0 0 4",
    play: "M6 4l13 8-13 8Z",
    stop: "M5 5h14v14H5Z",
    hangup:
      "M2 12c4-5 16-5 20 0v3a1 1 0 01-1.3 1l-4-1a1 1 0 01-.7-1v-2a14 14 0 00-8 0v2a1 1 0 01-.7 1l-4 1A1 1 0 012 15Z",
    add: "M4 12h16M12 4v16",
    close: "M5 5l14 14M19 5 5 19",
    down: "m6 9 6 6 6-6",
    up: "M4 20 20 4M4 4h16v16",
    target: "M21 11a9 9 0 1 1-8-8M17 12a5 5 0 1 1-5-5M12 12l6-6m-1 1V4l3-3v3h3l-3 3z",
    next: "M3 12h17m-7-7 7 7-7 7",
    left: "M21 12H4m7-7-7 7 7 7",
    rewind: "M12 5 2 12l10 7zM22 5l-10 7 10 7z",
    check: "m3 13 6 6L21 5",
    hint: "M9 18h6m-5 3h4M8 15C8 12.5 5 12 5 8a7 7 0 0 1 14 0c0 4-3 4.5-3 7z",
    book: "M5 3h14v18l-7-5-7 5z",
    save: "M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5",
    voice: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4",
    micOff:
      "M3 3l18 18M9 9v3a3 3 0 0 0 5.1 2.1M10 3a3 3 0 0 1 5 2v5M5 11a7 7 0 0 0 11.9 4.9M19 11a7 7 0 0 1-.3 2m-6.7 5v4",
    cameraOff:
      "M3 3l18 18M7 7H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 1.8-1M10 6h4a2 2 0 0 1 2 2v4l6-4v9l-3-2",
    listen: "M2 9h4l6-5v16l-6-5H2zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",
    waveform: "M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4",
    ai: "M10 4c0 6-2 8-8 8 6 0 8 2 8 9 0-7 2-9 8-9-6 0-8-2-8-8ZM19 2v5m-2.5-2.5h5",
    compare: "M4 20V4h5m11 16V4h-5M8 12h8m-6-3-3 3 3 3m4 0 3-3-3-3",
    history: "M3 10a9 9 0 1 1 1 7M3 4v6h6m3-4v6l4 2",
    menu: "M3 6h18M3 12h18M3 18h18",
    edit: "M3 21l1-5L17 3l4 4L8 20zM14 6l4 4",
    trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",
    photo: "M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M16 7h.01",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5m0-9v.5",
    expand: "M3 10V3h7m4 18h7v-7M3 3l7 7m11 11-7-7",
  };
  const icon = (type) =>
    type ? `<svg class="symbol" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[type]}"/></svg>` : "";
  const button = (action, label, glyph = "", cls = "", id = "", attrs = "") =>
    `<button type="button" data-action="${action}" data-id="${esc(id)}" class="${cls}" ${attrs}>${icon(glyph)}<span>${esc(label)}</span></button>`;
  const iconButton = (action, label, glyph, id = "", cls = "") =>
    button(action, label, glyph, "icon " + cls, id, `title="${esc(label)}" aria-label="${esc(label)}"`);
  const field = (id, label, value, max, rows = 1, placeholder = "", attrs = "") =>
    `<label class="field"><span>${esc(label)}</span><textarea id="${id}" rows="${rows}" ${max ? `maxlength="${max}"` : ""} placeholder="${esc(placeholder)}" ${attrs}>${esc(value)}</textarea></label>`;
  const caption = (label, text) =>
    `<div class="passage"><div class="kicker">${esc(label)}</div><div class="verbatim">${esc(text)}</div></div>`;
  const row = (...parts) => `<div class="row">${parts.join("")}</div>`;
  const note = (text) => `<p class="note">${esc(text)}</p>`;
  const shot = (sample, index = 0) =>
    `<span aria-hidden="true" class="shot ${Object.hasOwn(S.stories, sample) ? sample : "chair"} pos${index}"></span>`;
  const mark = `<svg class="mark" aria-hidden="true" viewBox="0 0 40 27"><path d="M0 13.5 21 0l-5.1 27zm17 0L39 0l-5.4 27z"/></svg>`;
  const letter = (i) => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1));
  function languagePicker(value, t) {
    return `<label class="language">${t("Dialogue", "对话语言")} <select id="language">
      <option value="en" ${value === "en" ? "selected" : ""}>English</option>
      <option value="zh" ${value === "zh" ? "selected" : ""}>简体中文</option></select></label>`;
  }

  function create(s) {
    const t = (en, zh) => (s.lang === "zh" ? zh : en);
    const mode = () => (s.mode === "local" ? t("Local AI", "本地 AI") : t("Cove model", "Cove 模型"));
    const modelButton = () => button("model", mode(), "ai", "quiet route");
    const langButton = () => button("lang", t("中文", "EN"), "", "quiet");
    const saveButton = () => (s.write ? button("save", t("Save practice", "保存练习"), "save") : "");
    const title = () => S.storyFor(s.session)?.title || s.session.scene.role;
    function callButton() {
      const preview = s.canVideo
        ? button("videoPreview", t("Video preview", "视频预览"), "play", "watch")
        : "";
      const dial = !s.canCall
        ? ""
        : s.video
          ? button("call", t("Video call", "视频对练"), "video", "primary dial")
          : button("call", t("Voice call", "语音通话"), "phone", "primary dial");
      return preview || dial ? `<span class="dial-actions">${preview}${dial}</span>` : "";
    }
    function gallery() {
      const groups = {
        all: t("All", "全部"),
        work: t("Work", "职场"),
        life: t("Daily life", "生活"),
        study: t("Study", "学习"),
        people: t("Relationships", "人际"),
      };
      const filters = Object.entries(groups).map(([id, label]) =>
        button("sceneFilter", label, "", "", id, `aria-pressed="${id === "all"}"`),
      );
      const posters = Object.entries(S.stories).map(([id, story], i) => {
        const { title, goal } = story[s.lang];
        const active = !s.setup && s.session.scene.sample === id;
        return `<button class="poster" data-action="sample" data-id="${id}" data-group="${story.group}" aria-current="${active}">
          <span class="cover">${shot(id)}
            <span class="poster-text"><small>${String(i + 1).padStart(2, "0")} / ${groups[story.group]}</small>${esc(title)}</span>
            ${active ? icon("check") : ""}
          </span>
          <span class="aim">${esc(goal)}</span></button>`;
      });
      return `<div class="filters" role="group" aria-label="${t("Category", "类别")}">${filters.join("")}</div>
        <div class="gallery">${posters.join("")}</div>
        ${row(button("new", t("New scene", "新情境"), "add", "primary"), button("library", t("Saved", "已保存"), "book"))}`;
    }
    const toolbar = () => `<header class="bar">
      <strong class="brand">${mark}Rehearsal</strong>
      <button type="button" data-action="scenes" class="scene-picker" aria-haspopup="dialog">
        <span>${t("Scenes", "情境库")}${s.setup ? "" : `<span class="current-name"> · ${esc(title())}</span>`}</span>${icon("down")}
      </button>
      <div class="tools">${iconButton("library", t("Saved", "已保存"), "book", "", "wide")}
        <span class="wide">${langButton()}</span>
        ${s.setup ? button("exitSetup", t("Back", "返回"), "left", "compact") : button("new", t("New scene", "新情境"), "add", "compact")}
        ${iconButton("menu", t("Menu", "菜单"), "menu")}</div></header>`;
    const echo =
      () => `<div class="strip">${s.incoming.length ? button("incoming", t("Review incoming text", "查看收到的内容") + " (" + s.incoming.length + ")", "next", "incoming") : ""}
      ${s.readonly ? note(t("Read only · Open a saved practice or try the examples.", "只读 · 可以查看已保存的练习或试用示例。")) : ""}</div>`;
    function cinema(q, session = s.session, phase = "") {
      const { scene } = session,
        story = S.storyFor(session);
      const cue = S.cue(session, q);
      const index = phase ? { listen: 1, thinking: 2, answer: 0 }[phase] : cue || (q.parentId ? 1 : 0);
      const userRole = story ? story.name + "  /  " + scene.role : scene.role;
      const scripted = story && (!q.parentId || cue);
      const label = scripted
        ? t("Example", "示例")
        : q.parentId || !s.manual
          ? t("AI simulation", "AI 模拟")
          : t("Opening", "开场");
      const text = esc(q.text);
      const subtitle =
        scripted && scene.language === "zh" && !q.parentId
          ? text.replace(/([，。？])(?=.)/g, "$1<br>")
          : text;
      const long = Array.from(q.text).length > (scene.language === "zh" ? 42 : 90) || userRole.length > 36;
      return `<section class="film ${long ? "long" : ""}">
        ${shot(scene.sample, index)}
        <div class="subtitle">
          <div class="speaker">${esc(userRole)} <span>· ${label}</span></div>
          <h1 lang="${scene.language}" tabindex="-1">${subtitle}</h1>
        </div>
        ${s.canRead && !phase ? iconButton("listen", t("Read aloud", "朗读"), "listen", "", "listen") : ""}
      </section>`;
    }

    function callScreen(video = false, preview = false) {
      const { scene } = s.session;
      const actor = video && globalThis.RehearsalCast?.actors[scene.sample];
      const name = S.storyFor(s.session)?.name;
      const captions = t("Captions", "字幕");
      const toggle = video
        ? button(
            "captions",
            captions,
            "captions",
            preview ? "icon" : "",
            "",
            `title="${captions}" aria-label="${captions}" aria-pressed="true" aria-controls="call-scene"`,
          )
        : "";
      const previewActions =
        button("previewPlay", t("Play line", "播放台词"), "play", "watch") +
        button("previewStop", t("Stop", "停止"), "stop", "watch", "", "hidden") +
        (s.canCall ? button("previewStart", t("Start call", "开始通话"), "video", "connect") : "") +
        (s.canChoose
          ? button(
              "chooseVoice",
              t("Voice", "选声音"),
              "waveform",
              "voice-picker",
              "",
              'aria-haspopup="dialog"',
            )
          : "");
      const mic = button("mute", t("Mute", "静音"), "voice", "mic", "", 'aria-describedby="call-detail"');
      const hangup = button("hangup", t("Hang up", "挂断"), "hangup", "hangup");
      const meter = `<span class="signal" aria-hidden="true">${"<i></i>".repeat(9)}</span>`;
      const myself =
        video && !preview
          ? `<button class="self-view" data-action="selfView" aria-expanded="true" aria-label="${t("Your audio · Camera off", "你的声音 · 摄像头已关")}">
            ${icon("cameraOff")}
            <span class="self-name">${t("You", "你")}</span>
            <span class="self-mic">${icon("micOff")}${meter}</span>
          </button>`
          : "";
      const clock = preview
        ? `<span class="preview-label">${t("Video preview", "视频预览")}</span>`
        : `<span id="elapsed" role="timer">00:00</span>`;
      return `<div class="receiver${video ? " video" : ""}${preview ? " preview" : ""}">
        <header class="call-header">
          <div class="participant">
            <strong lang="${scene.language}">${esc(name || scene.role)}</strong><span class="ai-label">AI</span>
          </div>
          <div class="call-clock">${name ? `<span lang="${scene.language}">${esc(scene.role)}</span>` : ""}${clock}</div>
          ${preview ? `<div class="preview-options">${toggle}${iconButton("previewClose", t("Close", "关闭"), "close")}</div>` : myself}
        </header>
        <div class="stage">
          ${video ? `<div class="portrait" data-sheet="${esc(actor?.file)}" data-tile="${esc(actor?.tile)}"><canvas id="actor" width="627" height="627" aria-hidden="true"></canvas></div>` : ""}
          <div id="call-scene" tabindex="0"></div>
        </div>
        <div class="call-controls">
          <div class="turn-indicator">
            ${meter}
            <strong id="call-phase" role="status" tabindex="-1"></strong>
            <span id="call-detail"></span><span id="call-voice" hidden></span>
            ${preview ? "" : button("sendNow", t("Send now", "立即发送"), "", "send-now", "", "hidden")}
          </div>
          <div id="call-recovery" hidden></div>
          <div class="call-deck">${preview ? previewActions : mic + hangup + toggle}</div>
        </div>
      </div>`;
    }

    function callRecovery({ code, session, pending, mode }) {
      const configured = mode === "configured";
      const labels = {
        ready: t("Ready to talk", "准备好了"),
        reply: t("Their reply", "对方的回答"),
        selection: t("Choose a local language model", "请选择本地语言模型"),
        grant: t("Allow AI in App settings", "请在应用设置里允许使用 AI"),
        model: t("The model didn’t respond", "模型暂时没有回应"),
        busy: t("Cove is busy", "Cove 正忙，请稍后重试"),
        invalid: t("I couldn’t verify that reply", "这次回答没通过检查"),
        input: t("Shorten your reply", "请缩短回答"),
        edit: t("Type a reply", "文字对练"),
        cancelled: t("Request stopped", "已停止请求"),
        denied: t("Check microphone and speech permissions", "请检查麦克风和语音权限"),
        microphone_unavailable: t("Microphone unavailable", "麦克风不可用"),
        no_speech: t("I didn’t hear you", "没听到声音"),
        no_transcript: t("I couldn’t make that out", "刚才没听清"),
        model_required: t("Check your speech models", "请检查语音模型"),
        playback_failed: t("Audio couldn’t play", "语音播放失败"),
        record_failed: t("Recording interrupted", "录音中断"),
        call_timeout: t("The call timed out", "等待超时"),
        budget: t("This conversation is too long", "对话过长，请从较早的一轮继续"),
        capacity: t("This practice is full", "已达对话上限，请另开练习"),
      };
      const advice = ["selection", "grant", "model", "unsupported"].includes(code)
        ? t(
            "In Cove App settings, allow AI and select a local chat model. Then retry here.",
            "在 Cove 应用设置中允许使用 AI，并选好本地聊天模型，再回来重试。",
          )
        : ["microphone_unavailable", "denied"].includes(code)
          ? t(
              "Allow microphone access in your browser and macOS, and speech in Cove.",
              "请检查浏览器和 macOS 的麦克风权限，以及 Cove 的录音和朗读授权。",
            )
          : code === "model_required"
            ? t(
                "Check that a transcription model and a voice for this language are installed in Cove.",
                "请在 Cove 中检查是否已安装语音识别模型和对应语言的朗读模型。",
              )
            : "";
      const edit = !!pending || code === "edit" || configured;
      const replay = ["playback_failed", "reply"].includes(code);
      const reply = D.current(session).text;
      const action = (id, label, glyph, primary = false, attrs = "") =>
        button("recover", label, glyph, primary ? "primary" : "", id, attrs);
      return `<div class="resume-panel">
        <div role="status"><strong>${esc(labels[code] || t("Call paused", "通话暂停"))}</strong>
        ${advice ? note(advice) : ""}</div>
        <p class="resume-line" lang="${session.scene.language}">${esc(reply)}</p>
        ${edit ? field("call-text", t("Your reply", "你的回应"), pending, D.limits.answer, 2) : ""}
        ${
          configured
            ? note(
                t(
                  "Cove’s selected model may be external. Review before sending. Voice stays local.",
                  "Cove 所选模型可能在云端，发送前需确认。语音对练仅用本地模型。",
                ),
              )
            : ""
        }
        ${row(
          edit
            ? action(
                "send",
                configured
                  ? t("Send with Cove model", "用 Cove 模型发送")
                  : code === "edit"
                    ? t("Send to local AI", "发给本地 AI")
                    : t("Retry with local AI", "本地 AI 重试"),
                "ai",
                true,
                D.fits(pending, D.limits.answer) ? "" : "disabled",
              )
            : "",
          !edit && replay ? action("replay", t("Play reply", "播放回答"), "listen") : "",
          action(
            "retry",
            code === "ready"
              ? t("Start call", "开始通话")
              : ["reply", "edit", "playback_failed"].includes(code)
                ? t("Resume voice", "继续语音")
                : t("Retry", "重试"),
            "voice",
            !edit,
            pending.trim() ? "hidden" : "",
          ),
          !edit ? action("edit", t("Type instead", "打字回答"), "edit") : "",
          action(
            "switch",
            configured ? t("Use local AI", "换回本地 AI") : t("Switch to Cove model", "切换到 Cove 模型"),
            "",
          ),
        )}
      </div>`;
    }

    function subtitle(text, language) {
      if (language !== "zh") return esc(text);
      return text
        .split(/(?<=[，。？！；])/u)
        .map((part) => `<span>${esc(part)}</span>`)
        .join("");
    }
    function callScene({ session, pending, turns, phase = "listen" }, video = false) {
      const q = D.current(session);
      if (video) {
        const speaker = pending ? `<b>${t("You", "你")} · </b>` : "";
        const { language } = session.scene;
        return `<div class="call-line"><h1 lang="${language}">${speaker}${subtitle(pending || q.text, language)}</h1></div>`;
      }
      const answer = pending || (turns ? q.answer : "");
      return (
        cinema(q, session, phase) +
        (answer
          ? caption(t("You said", "你刚才说"), answer)
          : caption(
              t("Your goal", "你的目标"),
              session.scene.goal || t("What would you say?", "你会怎么回应？"),
            ))
      );
    }
    function footer() {
      const count = s.session.questions.length - 1;
      return `<footer>${button("details", t("Scene", "情境"), "info", "quiet")}
        ${count ? button("history", t("Takes", "尝试") + " · " + count, "history", "quiet") : ""}
        <span class="space"></span>${s.write && s.view !== "takeaway" ? button("save", t("Save", "保存"), s.dirty || !s.rev ? "save" : "check", "quiet") : ""}
        ${modelButton()}</footer>`;
    }
    // Keep scripted labels stable even when the second option is played first.
    const tag = (q) => {
      const choices = S.choices(s.session, D.get(s.session, q.parentId));
      const example = (x) => choices.find((c) => c.answer === x.answer && c.reaction === x.text);
      const c = example(q);
      if (c) return letter(c.index);
      const typed = D.attempts(s.session, q.parentId).filter((x) => !example(x));
      const index = typed.findIndex((x) => x.id === q.id);
      return choices.length ? String(index + 1) : letter(index);
    };
    function reply(q) {
      const { session } = s,
        { scene } = session;
      const previous = D.attempts(session, q.id);
      const story = S.storyFor(session);
      const choices = S.choices(session, q).filter(
        (c) => !previous.some((x) => x.answer === c.answer && x.text === c.reaction),
      );
      const typed = s.drafts[q.id] || "";
      const showInput = s.compose || !choices.length || typed;
      return `${cinema(q)}
        <div class="objective">
          <div class="goal">
            <span class="kicker">${icon("target")}${t("Your goal", "你的目标")}</span>
            <strong>${esc(scene.goal || t("Respond in your own words", "用自己的话回应"))}</strong>
          </div>
          ${callButton()}
        </div>
        <section class="responses" aria-labelledby="response-title">
        <div class="response-heading">
          <h2 id="response-title">${previous.length ? t("Try another reply", "换种说法") : t("Your reply", "你的回应")}</h2>
          ${button("hint", story && !q.parentId ? t("Hint", "提示") : t("AI hint", "AI 提示"), "hint", "quiet", "", "aria-expanded=" + !!s.tip)}
        </div>
        ${s.tip ? `<aside class="insight">${esc(s.tip)}${story && !q.parentId ? button("aiHint", t("Ask AI", "请 AI 提示"), "ai", "quiet") : ""}</aside>` : ""}
        ${
          previous.length
            ? row(
                button(
                  "restoreTake",
                  t("Previous reply", "上次回答") + " · " + tag(previous.at(-1)),
                  "history",
                  "quiet",
                  previous.at(-1).id,
                ),
                previous.length > 1
                  ? button("compare", t("Compare", "对照"), "compare", "quiet", previous.at(-1).id)
                  : "",
              )
            : ""
        }
        <div class="examples">${choices
          .map(
            (c) => `<button class="choice" data-action="script" data-id="${c.index}">
          <i>${letter(c.index)}</i><span>${esc(c.answer)}</span>${icon("up")}</button>`,
          )
          .join("")}</div>
        ${
          showInput
            ? `<div class="compose">
          <div class="editor">
          ${field("reply", t("Your own reply", "自己回答"), typed, D.limits.answer, 2, t("Say it in your own words…", "试着用自己的话回应…"))}
          <div class="actions">${s.canRecord ? button("speak", t("Speak", "说话"), "voice", "quiet") : ""}
          ${button("submit", t("Reply to AI", "交给 AI 回应"), "next", "primary", "", typed.trim() && typed.length <= D.limits.answer ? "" : "disabled")}</div>
          </div>
          ${note(t("Sends this reply, the active conversation, shared facts and assumptions to ", "将本次回答、当前分支、共同事实和情境假设交给") + mode() + t(". Review any transcript before replying.", "。请先检查语音转写。"))}
          </div>`
            : `<div class="own">${button("compose", t("Try your own reply with AI", "自己回答，与 AI 对练"), "ai", "quiet")}
            ${s.canRecord ? button("speak", t("Speak", "说话"), "voice", "quiet") : ""}</div>`
        }</section>`;
    }
    function reaction(q) {
      const many = D.attempts(s.session, q.parentId).length > 1;
      return `${cinema(q)}
        <section class="reaction">
          ${caption(t("You said", "你刚才说") + "   /   " + tag(q), q.answer)}
          ${callButton()}
        </section>
        <div class="row next-actions">
          ${button("continue", t("Keep going", "接着谈"), "next", s.canCall ? "forward" : "primary", q.id)}
          ${many ? button("compare", t("Compare replies", "对照两次回应"), "compare", "", q.id) : ""}
          ${button("retry", t("Try again", "换种说法"), "rewind", "", q.parentId)}
          ${button("edit", t("Keep this line", "带走这句"), "book", "quiet")}
        </div>`;
    }
    function compare(q) {
      const { session, pair, coaching } = s;
      const parent = D.get(session, q.parentId),
        all = D.attempts(session, q.parentId);
      const story = S.storyFor(session),
        cue = S.cue(session, q);
      const options = (selected) =>
        all
          .map(
            (x) =>
              `<option value="${x.id}" ${selected === x.id ? "selected" : ""}>${tag(x)} · ${esc(x.answer.slice(0, 52))}</option>`,
          )
          .join("");
      const tracks = pair.map((id) => D.get(session, id));
      const same = tracks[0].text.trim() === tracks[1].text.trim();
      const title = same
        ? t("Two replies, same response", "两种说法，对方回应相同")
        : t("Same question, two paths", "同一个问题，两种走向");
      return `<div class="recap">${caption(title, parent.text)}</div>
        ${all.length > 2 ? `<div class="selectors">${pair.map((id, i) => `<select aria-label="${t("Reply", "回答")} ${i + 1}" data-slot="${i}">${options(id)}</select>`).join("")}</div>` : ""}
        <div class="tabs">${tracks.map((x) => button("pick", t("Reply", "回答") + " " + tag(x), x.id === q.id ? "check" : "", "", x.id, "aria-pressed=" + (x.id === q.id))).join("")}</div>
        <div class="pair">${tracks
          .map((x, i) => {
            const active = x.id === q.id;
            const quote = coaching?.index === i && coaching.quote;
            const answer = quote
              ? esc(x.answer).replace(esc(quote), () => "<mark>" + esc(quote) + "</mark>")
              : esc(x.answer);
            return `<button class="take" data-action="pick" data-id="${x.id}" aria-pressed="${active}">
            <span class="still">${shot(session.scene.sample, S.cue(session, x))}<i>${tag(x)}</i></span>
            <span class="select">${active ? "✓ " + t("Selected", "已选") : t("Select", "选这句") + " ↗"}</span>
            <span class="verbatim">${answer}</span>
            <span class="verbatim other">${esc(story?.name || session.scene.role)} — ${esc(x.text)}</span>
          </button>`;
          })
          .join("")}</div>
        ${
          coaching
            ? `<aside class="insight">${icon(coaching.localReview ? "compare" : "ai")} <span>${coaching.localReview ? t("From the replies · ", "根据两次回应 · ") : ""}${esc(coaching.feedback)}</span></aside>`
            : cue && parent.id === "q0"
              ? `<aside class="insight">${esc(story.notes[cue - 1])}</aside>`
              : ""
        }
        ${row(
          button("edit", t("Keep this line", "带走这句") + " · " + tag(q), "book", "primary"),
          button("continue", t("Continue", "接着谈") + " · " + tag(q), "next", "", q.id),
          button("coach", t("AI feedback", "AI 点评"), "ai"),
          button("retry", t("Try again", "再试一次"), "rewind", "quiet", parent.id),
        )}`;
    }
    function takeaway(q) {
      const original = D.get(s.session, q.parentId);
      const value = s.lines[q.id] ?? q.answer;
      const back = button("back", t("Back", "返回"), "left", "quiet");
      return `<div class="recap">${caption(t("Your line", "随身小抄") + "  /  " + tag(q), original.text)}</div>
        <div class="compose">
          ${field("line", t("Make it sound like you", "改成你自己会说的话"), value, 1500, 3)}
          <div class="actions">
            ${s.undo != null ? button("undo", t("Undo suggestion", "撤销建议"), "history", "quiet") : ""}
            ${button("rewrite", t("Rephrase with AI", "AI 润色"), "ai")}
          </div>
          ${note(t("Only this draft goes to the model for rephrasing.", "润色时只把这段草稿交给模型。"))}
          ${note(t("The original conversation stays intact. Save the practice to keep this edit after closing.", "原对话会保持不变。保存练习后，关闭窗口也能保留改动。"))}
        </div>
        ${row(
          s.write ? button("save", t("Save practice", "保存练习"), "save", "primary") : "",
          s.draftOK ? button("draft", t("Add line to Chat draft", "加入聊天草稿"), "next") : "",
          s.write ? button("preview", t("Preview chat card", "预览聊天卡片"), "book") : "",
          back,
        )}`;
    }
    function setup() {
      const f = s.setup;
      const intro = t("Who are you talking to, and what do you need?", "你要和谁谈？想谈成什么？");
      return `<div class="recap setup-head"><div class="kicker">${t("New scene", "新情境")}</div><h1>${f.review ? t("Check the scene", "确认情境") : intro}</h1></div>
      <div class="compose setup">
        ${
          !f.review
            ? `${field("source", t("Describe the situation or paste a message", "描述情况，或粘贴消息"), f.source, null, 5, t("My manager wants the report tomorrow. I need two more days for review.", "主管希望明天收到报告，我还需要两天审核。"))}
          <p class="note" id="source-length" role="status" ${f.source.length > D.limits.source ? "" : "hidden"}>${t("Shorten the text to 5,000 characters before using AI.", "请缩至 5000 字符内再请求 AI。")}</p>
          ${s.ocr ? button("ocr", t("Read a screenshot", "识别截图文字"), "photo", "quiet") : ""}
          ${note(t("AI will use the text above to propose a scene for your review. Remove sensitive details first.", "AI 会根据上方文字起草情境。请先移除敏感内容。"))}`
            : `${f.source ? `<details><summary>${t("Source text", "原始内容")}</summary><p class="verbatim">${esc(f.source)}</p></details>` : ""}
            ${field("role", t("Who will AI play?", "AI 扮演谁？"), f.role, 120, 1, t("Your manager", "主管"))}
            ${field("goal", t("Your private goal", "你的私下目标"), f.goal, 500, 2)}
            ${note(t("Only the coach sees your goal. Check the next fields for details you want to keep private.", "对练角色看不到目标，AI 提示和点评会使用它。请检查下方是否有不想告诉对方的内容。"))}
            ${field("facts", t("Facts you both know", "双方都知道的事实"), f.facts, 2400, 2)}
            ${field("assumptions", t("Fictional constraints", "虚构的情境限制"), f.assumptions, 1000, 2)}
            ${field("opening", t("Opening line · optional", "开场白 · 可选"), f.opening, 900, 2, t("Leave blank for an AI opening", "留空让 AI 开场"))}`
        }
        <div class="actions">${languagePicker(f.language, t)}${modelButton()}</div>
        ${note(
          s.mode === "local"
            ? t(
                "Only on this Mac. Cove can retain model requests and replies.",
                "仅使用本机模型。Cove 可能保留模型请求和回复。",
              )
            : t(
                "Your Cove model may be external. Review the destination in Cove.",
                "所选 Cove 模型可能在云端运行。请在 Cove 中核对发送目标。",
              ),
        )}
      </div>
      ${
        f.review
          ? row(
              button(
                "open",
                f.opening.trim() ? t("Start practice", "开始练习") : t("Let AI open", "让 AI 开场"),
                "next",
                "primary",
              ),
              button("sourceBack", t("Back to source", "返回原文"), "left", "quiet"),
            )
          : row(
              button("prepare", t("Prepare with AI", "AI 起草情境"), "ai", "primary"),
              button("manual", t("Set up manually", "手动设置"), "edit"),
            )
      }`;
    }
    function render() {
      if (s.setup) return toolbar() + echo() + setup();
      const q = D.current(s.session);
      const page = { reply, reaction, compare, takeaway }[s.view];
      return toolbar() + echo() + page(q) + footer();
    }
    return {
      render,
      gallery,
      title,
      mode,
      modelButton,
      langButton,
      saveButton,
      t,
      tag,
      callScreen,
      callRecovery,
      callScene,
      subtitle,
    };
  }
  globalThis.RehearsalUI = { create, esc, icon, button, iconButton, field, caption, row, note, shot };
})();
