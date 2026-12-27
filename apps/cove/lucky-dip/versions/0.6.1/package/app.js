(() => {
  "use strict";
  const { t } = DipLang;
  const $ = (id) => document.getElementById(id);
  const store = DipStore,
    engine = DipEngine,
    machine = DipMachine;
  const sheet = $("sheet"),
    body = $("body"),
    foot = $("footer");
  let sets = store.defaultSets(),
    active = sets[0],
    latest = null;
  let context = {},
    ready = false,
    persistent = false,
    busy = false,
    refreshing = false;
  let version,
    handledSuggestion = false,
    pendingInput,
    lastHandoff;
  const memory = [];
  const supports = (method) => ready && !!cove.supports?.(method);
  const writable = () =>
    persistent &&
    !refreshing &&
    !context.readOnly &&
    (!context.phone || (context.connected && context.phoneCanEdit));
  const available = () => !context.phone || context.connected;
  const preset = (id) => engine.presets.find((item) => item.id === id);
  const current = (id) => sets.find((s) => s.id === id);
  const date = (ms) => new Date(ms).toLocaleString(DipLang.locale, { dateStyle: "medium", timeStyle: "short" });
  function element(tag, text = "", className = "") {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(label, action, style = "") {
    const btn = element("button", label, style);
    btn.type = "button";
    btn.onclick = action;
    return btn;
  }
  let timeout;
  let hintShown = false,
    reloadPending = false;
  function say(text, delay = 2600) {
    clearTimeout(timeout);
    const message = sheet.open ? $("message") : $("status");
    message.textContent = text;
    if (delay)
      timeout = setTimeout(() => {
        message.textContent = "";
      }, delay);
  }
  function card(title, mode) {
    DipTheme.cleanup();
    DipGroup.cleanup();
    $("heading").textContent = title;
    sheet.className = mode;
    $("status").textContent = "";
    const status = element("p");
    status.id = "message";
    status.setAttribute("role", "status");
    body.replaceChildren();
    foot.replaceChildren(status);
    if (!sheet.open) sheet.showModal();
    else $("close").focus();
    body.scrollTop = 0;
  }
  function close() {
    DipTheme.cleanup();
    DipGroup.cleanup();
    if (inbox.id) inbox.finish(false);
    sheet.close();
    queueMicrotask(deliver);
  }
  const common = { card, body, foot, button, element, say, supports, store };
  const inbox = DipInbox.make({
    ...common,
    review: (source) => edit(null, source),
    close,
    canWrite: writable,
    deliver,
  });
  const play = DipPlay.make({
    ...common,
    back: setMenu,
    allSets: () => sets,
    active: () => active,
    busy: () => busy || refreshing,
    canWrite: writable,
    mayDelete: () => writable() && !context.phone,
    lock,
    confirmButton,
    tick: () => machine.tick(),
    openTicket: (draw, back, source = "game") => resultCard(draw, source, back),
  });
  function themes() {
    DipTheme.open({
      ...common,
      back: setMenu,
      review: (name, options, recovered = false) =>
        edit(null, {
          source: t("Review set", "核对选项组", "セットの確認", "세트 검토"),
          name,
          options,
          recovered,
          themeBack: checkpoint(),
        }),
    });
  }
  // Associate each editor with its own baseline, including when restored by Back.
  const dirtyEditors = new WeakMap();
  function leaveEditor(proceed = close) {
    if (sheet.classList.contains("discard")) {
      $("keepEditing").click();
      return;
    }
    const field = $("setName");
    if (!field || !dirtyEditors.get(field)?.()) return proceed();
    const resume = checkpoint();
    const focus = body.contains(document.activeElement) ? document.activeElement : field;
    const name = field.value.trim() || t("Untitled set", "未命名选项组", "名称未設定", "이름 없는 세트");
    card(t("Unsaved edits", "尚未保存", "未保存の変更", "저장하지 않은 변경 사항"), "discard");
    const slip = element("div", "", "ticket");
    const heading = element("strong", name);
    heading.dir = "auto";
    slip.append(
      element("small", t("Pool editor", "编辑选项组", "セット編集", "세트 편집")),
      heading,
      element(
        "small",
        t(
          "Changes have not been saved.",
          "修改尚未保存",
          "変更はまだ保存されていません。",
          "변경 사항을 아직 저장하지 않았어요.",
        ),
      ),
    );
    body.append(
      slip,
      element(
        "p",
        t(
          "Discard these changes or keep editing?",
          "要放弃修改，还是继续编辑？",
          "変更を破棄しますか？",
          "변경 사항을 버릴까요?",
        ),
        "help",
      ),
    );
    const keep = button(
      t("Keep editing", "继续编辑", "編集を続ける", "계속 편집"),
      () => {
        resume();
        focus.focus({ preventScroll: true });
      },
      "primary",
    );
    keep.id = "keepEditing";
    foot.append(
      button(t("Discard changes", "放弃修改", "変更を破棄", "변경 취소"), () => proceed(), "warning"),
      keep,
    );
    keep.focus();
  }
  $("close").onclick = () => leaveEditor();
  sheet.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const keys = [...sheet.querySelectorAll('button,input,select,textarea,summary,[tabindex="0"]')].filter(
      (el) => !el.disabled && !el.closest("[inert]") && el.getClientRects().length && el.tabIndex >= 0,
    );
    if (!keys.length) return;
    const first = keys[0],
      last = keys.at(-1);
    if (
      (event.shiftKey && document.activeElement === first) ||
      (!event.shiftKey && document.activeElement === last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  sheet.oncancel = (e) => {
    e.preventDefault();
    if (!$("close").disabled) leaveEditor();
  };
  sheet.onclick = (e) => {
    const b = sheet.getBoundingClientRect();
    if (
      e.target === sheet &&
      !sheet.classList.contains("editor") &&
      (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
    )
      leaveEditor();
  };
  function confirmButton(btn, prompt, action) {
    const label = btn.textContent;
    let timer;
    function reset() {
      btn.classList.remove("armed");
      btn.textContent = label;
      btn.onclick = ask;
      clearTimeout(timer);
    }
    function ask() {
      btn.classList.add("armed");
      btn.textContent = prompt;
      btn.onclick = () => {
        reset();
        action();
      };
      timer = setTimeout(reset, 5000);
    }
    reset();
  }
  function remaining(set) {
    if (set.kind === "teams")
      return (
        set.options.length +
        t(" people · ", " 人 · ", "人・", "명 · ") +
        set.groups +
        t(" teams", " 组", "チーム", "팀")
      );
    return set.unique
      ? set.used.length === set.options.length
        ? t("Round complete", "本轮已抽完", "一巡しました", "한 바퀴 완료")
        : t("", "", "残り ", "남은 후보 ") +
          (set.options.length - set.used.length) +
          t(" of ", " / ", " / ", " / ") +
          set.options.length +
          t(" left", " 个待抽", "", "")
      : set.options.length + t(" options", " 个选项", "択", "개 항목");
  }

  function render(paint = true) {
    const data = DipLang.ticket(latest) || {
      id: active.id,
      name: active.name,
      result:
        active.id === "lunch" && active.options[0]?.label === t("Ramen", "拉面", "ラーメン", "라멘")
          ? t("Ramen", "拉面", "ラーメン", "라멘")
          : t("Spin me!", "转一转！", "回してね！", "돌려 봐요!"),
      color: 0,
    };
    if (paint)
      machine.show({
        ...data,
        name: active.name,
        result: data.result.includes("\n")
          ? data.result.split("\n").length + t(" teams", " 组", "チーム", "팀")
          : data.result,
      });
    $("tray").ariaLabel = latest
      ? t("Open result: ", "查看结果：", "結果を見る：", "결과 보기 · ") + latest.result
      : t("See how to draw", "了解抽法", "引き方を見る", "뽑는 방법");
    $("tray").title = latest
      ? t("Open ticket · ", "打开票根 · ", "チケットを開く・", "티켓 열기 · ") + latest.result
      : t(
          "Sample ticket · Turn the dial to draw",
          "示例票根 · 转动旋钮开始抽取",
          "見本です。つまみを回して引いてね",
          "예시 티켓이에요. 손잡이를 돌려 보세요",
        );
    $("choose").ariaLabel = t("Choose set: ", "选择选项组：", "セットを選ぶ：", "세트 선택 · ") + active.name;
    $("choose").title =
      active.name +
      " · " +
      remaining(active) +
      t(
        " · Sets, Play (P) and Theme lab",
        " · 选项组、玩法（P）与主题实验室",
        "・セット、遊ぶ（P）、テーマラボ",
        " · 세트, 놀이(P), 테마 연구소",
      );
    $("quickSet").textContent = active.name + " ▾";
    $("quickDraw").textContent = latest
      ? t("Redraw", "重抽", "引き直す", "다시 뽑기")
      : t("Draw", "抽一次", "引く", "뽑기");
    $("quickTicket").hidden = !latest;
    const offer = active.kind === "pick" && !preset(active.id);
    if ($("carry").hidden === offer) {
      $("carry").hidden = !offer;
      machine.layout();
    }
    $("poolName").replaceChildren(
      element("span", active.name + " · "),
      active.options.length + t(" picks", " 个选项", "択", "개 후보"),
    );
    $("poolName").title = active.name + " · " + remaining(active);
    $("dial").ariaLabel = latest
      ? t("Turn to draw again", "转动旋钮再抽一次", "もう一度回す", "다시 돌리기")
      : t("Turn to draw", "转动旋钮抽取", "回して引く", "돌려서 뽑기");
  }
  async function findLatest(id) {
    const last = memory.find((d) => d.id === id);
    if (!persistent || !available() || (last && !writable())) return last || null;
    return store.latest(id);
  }
  function lock(value) {
    busy = value;
    $("machine").setAttribute("aria-busy", String(value));
    if (!value) {
      if (reloadPending) {
        reloadPending = false;
        reload();
      }
      deliver();
    }
  }
  async function select(id) {
    if (busy || refreshing || !current(id)) return;
    lock(true);
    close();
    machine.tick();
    try {
      const record = await findLatest(id);
      active = current(id);
      latest = DipLang.ticket(record);
      render();
      $("live").textContent = active.name + " · " + remaining(active);
      if (writable()) await store.setPref("active", id);
    } catch {
      say(
        t(
          "Could not load or remember this set. Reopen Lucky Dip.",
          "无法读取或记住这个选项组，请重新打开扭蛋机。",
          "セットを読み込むか保存する際に問題が発生しました。Lucky Dip を開き直してください。",
          "세트를 불러오거나 저장하지 못했어요. Lucky Dip을 다시 열어 주세요.",
        ),
      );
    } finally {
      lock(false);
    }
  }
  function step(by) {
    select(sets[(sets.indexOf(active) + by + sets.length) % sets.length].id);
  }

  async function turn(angle = 0, reroll = false) {
    if (busy || refreshing || sheet.open) {
      machine.rotate(0);
      return;
    }
    lock(true);
    const set = structuredClone(active);
    const draw = engine.draw(set, reroll ? latest?.result : null);
    const color = latest
      ? (latest.color + 1 + Math.floor(Math.random() * 3)) % 4
      : Math.floor(Math.random() * 4);
    const record = DipLang.ticket({
      literal: DipLang.literalFields(set, draw.result),
      id: set.id,
      name: set.name,
      result: draw.result,
      drawn: Date.now(),
      color,
    });
    set.used = draw.used;
    const saving = writable();
    const visual = {
      ...record,
      result: set.kind === "teams" ? set.groups + t(" teams", " 组", "チーム", "팀") : record.result,
    };
    const motion = machine.animate(visual, angle);
    let failed = false;
    try {
      if (saving) await store.save(set, record);
      else {
        record.practice = true;
        memory.unshift(record);
        if (memory.length > 60) memory.pop();
      }
    } catch {
      failed = true;
    }
    await motion;
    if (failed) {
      render();
      say(
        t(
          "Could not confirm the draw. Check history before turning again.",
          "未能确认抽取结果，请先查看历史再试。",
          "結果を確認できませんでした。もう一度回す前に履歴を確認してください。",
          "결과를 확인하지 못했어요. 다시 돌리기 전에 기록을 확인해 주세요.",
        ),
        5300,
      );
      await reload();
    } else {
      sets[sets.indexOf(active)] = set;
      active = set;
      latest = record;
      render(false);
      $("live").textContent = active.name + " · " + record.result + " · " + remaining(active);
      if (set.kind === "teams" || [...record.result].length > 18 || $("machine").offsetWidth < 560)
        resultCard(record);
      else if (draw.reset)
        say(t("New round · ", "新一轮 · ", "新しいラウンド・", "새 라운드 · ") + remaining(set));
      else if (!hintShown) {
        hintShown = true;
        say(
          supports("chat.addToDraft")
            ? t(
                "Tap your ticket to redraw or add it to Chat",
                "轻点票根，即可重抽或添加到聊天草稿",
                "チケットをタップして引き直すか、チャットに追加できます",
                "티켓을 눌러 다시 뽑거나 채팅에 추가하세요",
              )
            : t(
                "Tap your ticket to see the result",
                "轻点票根查看结果",
                "チケットをタップして結果を見る",
                "티켓을 눌러 결과를 확인하세요",
              ),
          2800,
        );
      }
    }
    lock(false);
  }
  function redraw() {
    close();
    turn(0, true);
  }
  function setMenu() {
    if (busy) return;
    card(t("Choose a set", "选择选项组", "セットを選ぶ", "세트 선택"), "sets");
    const modes = element("div", "", "modes");
    modes.append(
      button(t("Play", "玩法", "遊ぶ", "놀이"), play.home, "play-key"),
      button(t("Theme lab", "主题实验室", "テーマラボ", "테마 연구소"), themes, "theme-key"),
    );
    for (const key of modes.children) key.setAttribute("aria-label", key.textContent);
    body.append(modes);
    if (active.kind === "pick")
      body.append(
        button(
          t("Group picks", "大家来选", "みんなで選ぶ", "함께 고르기"),
          () => group(active, setMenu),
          "mix-key",
        ),
      );
    const shelf = element("div", "", "shelf");
    sets.forEach((set, i) => {
      const item = button("", () => select(set.id), "mix");
      item.setAttribute("aria-pressed", String(set.id === active.id));
      const capsule = element("i", "", "ball");
      capsule.style.setProperty("--hue", String((i * 79) % 360) + "deg");
      const copy = element("span");
      copy.append(element("strong", set.name), element("small", remaining(set)));
      item.append(capsule, copy);
      shelf.append(item);
    });
    body.append(shelf);
    const audio = button(
      "",
      async () => {
        machine.sound = !machine.sound;
        audio.textContent =
          t("Sound ", "音效", "効果音 ", "효과음 ") +
          (machine.sound ? t("on", "开", "オン", "켜짐") : t("off", "关", "オフ", "꺼짐"));
        audio.setAttribute("aria-pressed", String(machine.sound));
        machine.tick();
        if (writable())
          try {
            await store.setPref("sound", machine.sound ? "1" : "0");
          } catch {
            say(
              t(
                "Sound changed for this session only.",
                "音效设置仅在本次打开时生效。",
                "効果音の設定は今回のみ有効です。",
                "효과음 설정은 이번에만 유지돼요.",
              ),
            );
          }
      },
      "link",
    );
    audio.textContent =
      t("Sound ", "音效", "効果音 ", "효과음 ") +
      (machine.sound ? t("on", "开", "オン", "켜짐") : t("off", "关", "オフ", "꺼짐"));
    audio.setAttribute("aria-pressed", String(machine.sound));
    foot.append(
      audio,
      button(t("Edit set", "编辑选项组", "セット編集", "세트 편집"), () => edit(active)),
      button(t("+ New set", "＋ 新建", "＋ 新規", "＋ 새 세트"), () => edit(null), "primary"),
    );
  }
  const newId = () => crypto.randomUUID();
  function syncEditor() {
    const save = $("saveSet");
    if (!save) return;
    const blocked = refreshing || (persistent && !writable());
    for (const ctrl of foot.querySelectorAll("button:not(.cancel)")) ctrl.disabled = blocked;
    save.textContent = blocked
      ? t("Read only", "只读", "閲覧のみ", "읽기 전용")
      : persistent
        ? t("Save set", "保存选项组", "保存", "세트 저장")
        : t("Use set", "使用选项组", "このセットを使う", "세트 사용");
    const access = $("editAccess");
    access.hidden = !blocked;
    access.textContent = refreshing
      ? t("Refreshing sets…", "正在刷新选项组…", "セットを更新中…", "세트 새로고침 중…")
      : t(
          "Reconnect and enable editing on the Mac to save.",
          "请重新连接，并在 Mac 上允许编辑后再保存。",
          "保存するには再接続し、Mac で編集を許可してください。",
          "저장하려면 다시 연결하고 Mac에서 편집을 허용해 주세요.",
        );
  }
  // Preserve unsaved edits across the group mixer and its review page.
  function checkpoint() {
    const title = $("heading").textContent,
      mode = sheet.className,
      content = [...body.children],
      controls = [...foot.children],
      offset = body.scrollTop;
    return () => {
      card(title, mode);
      body.replaceChildren(...content);
      foot.replaceChildren(...controls);
      body.scrollTop = offset;
      syncEditor();
    };
  }
  function group(set, back) {
    if (busy || refreshing) return;
    const options = set.options.map((o) => ({ label: o.label.trim(), weight: o.weight }));
    const name = set.name.trim() || t("My picks", "我的选择", "私の候補", "내 후보");
    const issue = engine.validate({ name, kind: "pick", options });
    if (issue) {
      say(DipLang.issue(issue));
      return;
    }
    DipGroup.open({
      ...common,
      options,
      name,
      back,
      apply: (filtered) => {
        const reviewBack = checkpoint();
        let label = name;
        if (current(set.id)) {
          const stem = name.replace(/(?: · (?:Group|一起选|모임)|・みんなの候補)(?: \d+)?$/, "");
          let number = 1;
          do {
            const suffix =
              t(" · Group", " · 一起选", "・みんなの候補", " · 모임") + (number === 1 ? "" : " " + number);
            label = [...stem].slice(0, 32 - suffix.length).join("") + suffix;
            number++;
          } while (sets.some((s) => s.name.normalize().toLowerCase() === label.normalize().toLowerCase()));
        }
        edit(null, {
          name: label,
          source: t("Review pool", "核对选项", "候補を確認", "후보 검토"),
          options: filtered,
          groupBack: reviewBack,
        });
      },
    });
  }
  function edit(original, incoming) {
    if (busy) return;
    const fresh = !original;
    if (typeof incoming === "string")
      incoming = {
        name: t("Chat picks", "聊天候选", "チャットの候補", "채팅 후보"),
        source: t("From Chat", "来自聊天", "チャットから", "채팅에서 가져오기"),
        text: incoming,
        options: engine.parse(incoming),
      };
    let proposed = incoming?.name || "";
    for (let n = 2; proposed && sets.some((s) => s.name.toLowerCase() === proposed.toLowerCase()); n++) {
      proposed = [...incoming.name].slice(0, 27).join("") + " " + n;
    }
    const model = original
      ? structuredClone(original)
      : {
          id: newId(),
          rev: 0,
          name: proposed,
          kind: "pick",
          unique: true,
          groups: 2,
          options: incoming?.options || [],
          used: [],
        };
    const wasPreset = preset(model.id);
    card(
      incoming?.source ||
        (fresh
          ? t("New set", "新建选项组", "新規セット", "새 세트")
          : t("Edit set", "编辑选项组", "セット編集", "세트 편집")),
      "editor",
    );
    const access = element("p", "", "help");
    access.id = "editAccess";
    body.append(access);
    if (incoming) {
      const note = incoming.recovered
        ? t(
            "Cove returned an incomplete list. Check the recovered choices or go back to your prompt.",
            "Cove 返回的列表格式不完整。请核对已恢复的选项，也可以返回修改提示词。",
            "Cove のリストが途中で切れました。復元した候補を確認するか、戻って依頼内容を調整してください。",
            "Cove의 목록이 불완전해요. 복구한 항목을 확인하거나 돌아가서 요청을 수정하세요.",
          )
        : incoming.domain
          ? t("From ", "来自 ", "取り込み元：", "가져온 곳 · ") +
            incoming.domain +
            t(
              " · Review the options before saving. Page text stays out of AI.",
              " · 保存前请核对选项。网页内容不会发给模型。",
              " · 保存前に候補を確認してください。ページの内容は AI に渡しません。",
              " · 저장 전에 후보를 확인하세요. 페이지 내용은 AI에 보내지 않아요.",
            )
          : incoming.groupBack
            ? t(
                "Check the weights. Saving creates a new pool and leaves the original unchanged.",
                "核对权重后再保存。新建的选项组不会覆盖原来的列表。",
                "重みを確認してください。別のセットとして保存し、元のセットは残します。",
                "가중치를 확인하세요. 원래 세트는 그대로 두고 새 세트로 저장해요.",
              )
            : t(
                "Check the list before saving. Nothing has been added yet.",
                "保存前请核对列表，当前还没有添加任何选项。",
                "保存前にリストを確認してください。まだ何も追加していません。",
                "목록을 확인한 뒤 저장하세요. 아직 추가된 항목은 없어요.",
              );
      body.append(element("p", note, "help source"));
      if (incoming.text) {
        const preview = element("details", "", "source");
        preview.append(
          element("summary", t("Original selection", "查看原文", "選択した原文", "선택한 원문")),
          element("pre", incoming.text),
        );
        body.append(preview);
      }
    }
    const title = element("input");
    title.id = "setName";
    title.oninput = () => {
      $("message").textContent = "";
    };
    title.placeholder = t("Set name", "选项组名称", "セット名", "세트 이름");
    title.setAttribute("aria-label", t("Set name", "选项组名称", "セット名", "세트 이름"));
    title.value = model.name;
    const type = element("select");
    type.setAttribute("aria-label", t("Draw type", "抽取方式", "抽選方法", "뽑기 방식"));
    type.append(
      new Option(t("Pick one", "抽一个", "1つ選ぶ", "하나 뽑기"), "pick"),
      new Option(t("Split teams", "随机分组", "チーム分け", "팀 나누기"), "teams"),
    );
    type.value = model.kind;
    const head = element("div", "", "field");
    head.append(title, type);
    const rules = element("div", "", "rules");
    const unique = element("input");
    unique.type = "checkbox";
    unique.checked = model.unique;
    const toggle = element("label", t("No repeats", "不重复抽取", "重複なし", "중복 없이"));
    toggle.prepend(unique);
    const groups = element("select");
    groups.setAttribute("aria-label", t("Number of teams", "分组数量", "チーム数", "팀 수"));
    for (let n = 2; n <= 8; n++) groups.append(new Option(n + t(" teams", " 组", "チーム", "팀"), n));
    groups.value = model.groups;
    const left = element("span", "", "help");
    rules.append(toggle, groups, left);
    let reset = false;
    if (model.used.length) {
      const round = button(
        t("Refill", "补满", "補充", "다시 채우기"),
        () => {
          reset = true;
          left.textContent = t("Full on save", "保存后补满", "保存時に補充", "저장 시 채움");
          round.remove();
        },
        "link",
      );
      toggle.after(round);
    }
    const hint = element("p", "", "help");
    const list = element("div", "", "options");
    const bulkBox = element("div", "", "bulk");
    const paste = element("textarea");
    paste.rows = 5;
    paste.placeholder = t(
      "Paste names or choices, one per line or separated by commas.",
      "粘贴姓名或选项，每行一个，也可以用逗号分隔。",
      "名前や候補を改行またはカンマで区切って貼り付けます。",
      "이름이나 후보를 한 줄에 하나씩 또는 쉼표로 구분해 붙여 넣으세요.",
    );
    paste.setAttribute("aria-label", t("Paste list", "粘贴列表", "貼り付け", "목록 붙여넣기"));
    const importButton = button(t("Use list", "使用列表", "リストを使う", "목록 사용"), () => {
      const items = engine.parse(paste.value);
      if (!items.length || items.length > 48) {
        paste.focus();
        say(
          t(
            "Enter between 1 and 48 options here.",
            "请输入 1 至 48 个选项。",
            "候補を1〜48個入力してください。",
            "후보를 1~48개 입력하세요.",
          ),
        );
        return;
      }
      changes.push(structuredClone(model.options));
      model.options = items;
      bulkBox.hidden = true;
      paste.value = "";
      fill();
      const next = title.value.trim() ? list.querySelector("input") : title;
      say(
        t(
          "List ready for review. Save to keep it.",
          "列表已就绪，请核对后保存。",
          "リストを読み込みました。内容を確認して保存してください。",
          "목록을 불러왔어요. 확인한 뒤 저장하세요.",
        ),
      );
      next?.focus({ preventScroll: true });
      next?.scrollIntoView({ block: "center" });
    });
    function reviewPaste(message) {
      say(message);
      importButton.focus({ preventScroll: true });
      importButton.scrollIntoView({ block: "center" });
    }
    bulkBox.append(paste, importButton);
    bulkBox.hidden = !fresh || !!incoming;
    const pasteButton = button(
      t("Paste list", "粘贴列表", "貼り付け", "목록 붙여넣기"),
      () => {
        bulkBox.hidden = !bulkBox.hidden;
        if (!bulkBox.hidden) paste.focus();
      },
      "link",
    );
    const add = button(t("+ Option", "＋ 选项", "＋ 候補", "＋ 후보"), () => {
      if (model.options.length >= 48) {
        say(
          t(
            "Each set holds up to 48 options.",
            "每组最多 48 个选项。",
            "1セットに入る候補は48個までです。",
            "한 세트에는 후보를 최대 48개까지 넣을 수 있어요.",
          ),
        );
        return;
      }
      changes.push(structuredClone(model.options));
      model.options.push({ label: "", weight: 1 });
      fill();
      list.lastElementChild.querySelector("input").focus();
    });
    const toolbar = element("div", "", "toolbar");
    const mix = button(
      t("Group picks", "大家来选", "みんなで選ぶ", "함께 고르기"),
      () => {
        if (!bulkBox.hidden && paste.value.trim()) {
          reviewPaste(
            t(
              "Choose Use list first.",
              "请先点击「使用列表」。",
              "先に「リストを使う」を押してください。",
              "먼저 ‘목록 사용’을 눌러 주세요.",
            ),
          );
          return;
        }
        group({ ...model, name: title.value }, checkpoint());
      },
      "group-key",
    );
    const undo = button(
      t("Undo", "撤销", "元に戻す", "실행 취소"),
      () => {
        if (!changes.length) return;
        const change = changes.pop();
        if (change.removed) model.options.splice(change.index, 0, change.removed);
        else model.options = change;
        fill();
      },
      "link",
    );
    const changes = [];
    toolbar.append(add, pasteButton, mix, undo);
    const more = element("div", "", "toolbar");
    if (original) {
      more.append(
        button(
          t("New set", "新建选项组", "新規セット", "새 세트"),
          () => leaveEditor(() => edit(null)),
          "link",
        ),
      );
      if (wasPreset || !context.phone) {
        const restore = button(
          wasPreset
            ? t("Restore original", "恢复初始设置", "初期状態に戻す", "기본값 복원")
            : t("Delete set", "删除选项组", "セット削除", "세트 삭제"),
          null,
          "link warning",
        );
        confirmButton(
          restore,
          wasPreset
            ? t("Restore set?", "确认恢复？", "初期状態に戻しますか？", "복원할까요?")
            : t("Delete set?", "确认删除？", "削除しますか？", "삭제할까요?"),
          async () => {
            if (wasPreset) await commit({ ...DipLang.view(structuredClone(wasPreset)), rev: original.rev });
            else {
              if (busy || (persistent && !writable())) {
                say(
                  t(
                    "Editing is unavailable.",
                    "当前无法编辑。",
                    "現在は編集できません。",
                    "지금은 편집할 수 없어요.",
                  ),
                );
                return;
              }
              lock(true);
              try {
                if (persistent) await store.remove(original, sets[0].id);
                sets = sets.filter((set) => set.id !== original.id);
                active = sets[0];
                latest = await findLatest(active.id);
                render();
                close();
                say(
                  t(
                    "Set removed. Past tickets remain in history.",
                    "已删除选项组，历史票根仍然保留。",
                    "セットを削除しました。これまでのチケットは履歴に残ります。",
                    "세트를 삭제했어요. 이전 티켓은 기록에 남아요.",
                  ),
                );
              } catch {
                say(
                  t(
                    "Could not remove this set. Reopen to check it.",
                    "删除失败，请重新打开后核对。",
                    "削除できませんでした。開き直して確認してください。",
                    "삭제하지 못했어요. 다시 열어서 확인하세요.",
                  ),
                );
              } finally {
                lock(false);
              }
            }
          },
        );
        more.append(restore);
      }
    }
    function changed() {
      return (
        !original ||
        original.options.length !== model.options.length ||
        original.options.some(
          (item, i) => item.label !== model.options[i].label.trim() || item.weight !== model.options[i].weight,
        )
      );
    }
    function summary() {
      if (sheet.open && sheet.classList.contains("editor")) $("message").textContent = "";
      left.textContent =
        type.value === "teams"
          ? model.options.length + t(" names", " 人", "人", "명")
          : unique.checked && (reset || (original?.used.length && changed()))
            ? t("Full on save", "保存后补满", "保存時に補充", "저장 시 채움")
            : remaining({ ...model, unique: unique.checked, kind: "pick" });
    }
    function fill() {
      const teams = type.value === "teams";
      list.classList.toggle("team-rows", teams);
      mix.hidden = teams || model.options.length < 2 || !!incoming?.groupBack;
      undo.hidden = !changes.length;
      toggle.hidden = teams;
      groups.hidden = !teams;
      rules.querySelector("button")?.toggleAttribute("hidden", teams);
      summary();
      hint.textContent = teams
        ? t(
            "Each person joins one team. Sizes differ by at most one.",
            "每人只加入一组，各组人数最多相差一人。",
            "全員を1人1チームに分けます。人数差は最大1人です。",
            "한 사람당 한 팀에 배정해요. 팀별 인원 차이는 최대 한 명이에요.",
          )
        : t(
            "Weights 1–99 · Odds show a full pool. No repeats refills after the last pick.",
            "权重为 1 至 99。概率按满池计算。开启不重复后，抽完一轮自动补满。",
            "重みは1〜99。確率は全候補があるときの値です。重複なしでは一巡すると全候補が戻ります。",
            "가중치는 1~99예요. 확률은 전체 후보 기준이며, 중복 없이 뽑으면 한 바퀴 후 다시 채워져요.",
          );
      add.textContent = teams
        ? t("+ Name", "＋ 姓名", "＋ 名前", "＋ 이름")
        : t("+ Option", "＋ 选项", "＋ 候補", "＋ 후보");
      list.replaceChildren();
      model.options.forEach((item, i) => {
        const row = element("div", "", "row");
        const label = element("input");
        label.value = item.label;
        const fitLabel = () => {
          row.classList.toggle("long-option", [...label.value].length > 15);
          label.title = label.value;
        };
        fitLabel();
        label.placeholder = teams ? t("Name", "姓名", "名前", "이름") : t("Option", "选项", "候補", "후보");
        label.setAttribute("aria-label", label.placeholder + " " + (i + 1));
        label.oninput = () => {
          item.label = label.value;
          fitLabel();
          summary();
        };
        const weight = element("input");
        weight.type = "number";
        weight.inputMode = "numeric";
        weight.min = 1;
        weight.max = 99;
        weight.required = true;
        weight.value = item.weight;
        weight.setAttribute("aria-label", t("Weight ", "权重 ", "重み ", "가중치 ") + (i + 1));
        weight.hidden = teams;
        weight.oninput = () => {
          item.weight = weight.valueAsNumber;
          summary();
          odds();
        };
        const del = button(
          "×",
          () => {
            changes.push({ index: i, removed: model.options.splice(i, 1)[0] });
            fill();
            (list.children[i]?.querySelector("button") || add).focus();
          },
          "remove",
        );
        del.setAttribute(
          "aria-label",
          t("Remove ", "移除", "削除：", "삭제 · ") + label.placeholder.toLowerCase() + " " + (i + 1),
        );
        const adjust = element("div", "", "stepper");
        adjust.hidden = teams;
        function nudge(by) {
          const btn = button(by === 1 ? "+" : "−", () => {
            weight.value = String(Math.min(99, Math.max(1, (Number(weight.value) || 0) + by)));
            weight.oninput();
          });
          btn.setAttribute(
            "aria-label",
            (by === 1 ? t("Increase", "增加", "増やす", "높이기") : t("Decrease", "减少", "減らす", "낮추기")) +
              t(" weight ", "权重 ", "・重み ", " · 가중치 ") +
              (i + 1),
          );
          return btn;
        }
        adjust.append(nudge(-1), weight, nudge(1), element("small", "", "odds"));
        row.append(label, adjust, del);
        list.append(row);
      });
      odds();
    }
    function odds() {
      if (type.value === "teams") return;
      const total = model.options.reduce((sum, o) => sum + o.weight, 0);
      const valid = model.options.every((o) => Number.isInteger(o.weight) && o.weight >= 1 && o.weight <= 99);
      [...list.querySelectorAll(".odds")].forEach((cell, i) => {
        cell.textContent = valid ? DipGroup.percent(model.options[i].weight, total) : "—";
        cell.title = t(
          "Chance in a full pool",
          "满池时的抽中概率",
          "全候補があるときの確率",
          "전체 후보 기준 확률",
        );
      });
    }
    type.onchange = unique.onchange = fill;
    if (!model.options.length) model.options.push({ label: "", weight: 1 }, { label: "", weight: 1 });
    body.append(head, rules, hint, bulkBox, toolbar, list, more);
    if (incoming && model.options.length > 48) {
      paste.value = incoming.text || "";
      bulkBox.hidden = false;
      model.options = [];
      say(
        t(
          "Review and shorten this list to 48 options.",
          "请将列表精简至 48 个选项以内。",
          "リストを確認し、候補を48個以内に絞ってください。",
          "목록을 검토하고 후보를 48개 이하로 줄여 주세요.",
        ),
        0,
      );
    }
    fill();
    // Accepting or canceling a delivered list has a separate acknowledgement path.
    if (!incoming || incoming.themeBack || incoming.groupBack) {
      const snapshot = () =>
        JSON.stringify([
          title.value,
          type.value,
          unique.checked,
          groups.value,
          paste.value,
          reset,
          model.options,
        ]);
      const initial = snapshot();
      dirtyEditors.set(title, () => snapshot() !== initial);
    }
    async function commit(set) {
      if (busy) return;
      if (persistent && !writable()) {
        say(
          t(
            "Reconnect and enable editing on the Mac to save.",
            "请重新连接，并在 Mac 上允许编辑后再保存。",
            "保存するには再接続し、Mac で編集を許可してください。",
            "저장하려면 다시 연결하고 Mac에서 편집을 허용해 주세요.",
          ),
        );
        return;
      }
      const issue = engine.validate(set);
      if (issue) {
        const index = issue.match(/^(?:Option|Name) (\d+)/)?.[1];
        if (index)
          list.children[Number(index) - 1]
            ?.querySelector(issue.includes("weight") ? ".stepper input" : "input")
            ?.focus();
        else if (issue.includes("a name")) title.focus();
        say(DipLang.issue(issue), 4500);
        return;
      }
      if (
        sets.some(
          (s) => s.id !== set.id && s.name.normalize().toLowerCase() === set.name.normalize().toLowerCase(),
        )
      ) {
        say(
          t(
            "Choose a different name for this set.",
            "请换一个未使用的选项组名称。",
            "別のセット名を入力してください。",
            "다른 세트 이름을 입력하세요.",
          ),
        );
        return;
      }
      lock(true);
      body.inert = true;
      foot.inert = true;
      $("close").disabled = true;
      try {
        if (inbox.id && !writable()) throw new Error("Browser import is unavailable.");
        if (persistent) await store.save(set, null, inbox.id);
        const webImport = !!inbox.id;
        if (webImport) inbox.finish(true);
        if (current(set.id)) sets[sets.indexOf(current(set.id))] = set;
        else sets.push(set);
        active = set;
        latest = null;
        render();
        close();
        say(
          webImport && !supports("chat.addToDraft")
            ? t(
                "Saved · Use Open in Cove ↗ above for group picks and Chat.",
                "已保存 · 点上方的 ↗ 在 Cove 中打开，继续一起选或加入聊天。",
                "保存しました。上の ↗ から Cove で開くと、みんなで選んだりチャットに追加したりできます。",
                "저장했어요. 위의 ↗ 버튼으로 Cove에서 열면 함께 고르거나 채팅에 추가할 수 있어요.",
              )
            : persistent
              ? t(
                  "Set saved · Turn the dial",
                  "已保存 · 转动旋钮试试",
                  "保存しました。回してみよう！",
                  "저장했어요. 돌려 보세요!",
                )
              : t(
                  "Ready for this session · Turn the dial",
                  "本次可用 · 转动旋钮试试",
                  "今回だけのセットです。回してみよう！",
                  "이번에만 쓰는 세트예요. 돌려 보세요!",
                ),
          webImport ? 5400 : 2600,
        );
      } catch {
        say(
          t(
            "Could not save. The set may have changed in another view. Check it before retrying.",
            "保存失败。其他窗口可能修改了此选项组，请重新打开后确认。",
            "保存できませんでした。別の画面で変更されていないか確認してから再試行してください。",
            "저장하지 못했어요. 다른 화면에서 세트가 바뀌었는지 확인한 뒤 다시 시도하세요.",
          ),
          6000,
        );
      } finally {
        body.inert = false;
        foot.inert = false;
        $("close").disabled = false;
        lock(false);
      }
    }
    function save(copy) {
      if (!bulkBox.hidden && paste.value.trim()) {
        reviewPaste(
          t(
            "Choose Use list to review the pasted options first.",
            "请先点「使用列表」，核对粘贴的选项。",
            "まず「リストを使う」を押して、貼り付けた候補を確認してください。",
            "‘목록 사용’을 눌러 붙여 넣은 후보부터 확인해 주세요.",
          ),
        );
        return;
      }
      const options = model.options.map((item) => ({
        weight: type.value === "teams" ? 1 : item.weight,
        label: item.label.trim(),
      }));
      const set = {
        ...model,
        name: title.value.trim(),
        options,
        kind: type.value,
        groups: Number(groups.value),
        unique: type.value === "pick" && unique.checked,
      };
      if (!copy && original && engine.presets.some((p) => p.id === set.id)) {
        if (set.name !== original.name) set.customName = true;
        for (const [i, item] of set.options.entries()) {
          const old = original.options[i];
          if (old?.customLabel || item.label !== old?.label) item.customLabel = true;
        }
      }
      if (copy) {
        set.id = newId();
        set.rev = 0;
        if (set.name === original.name) set.name += t(" copy", " 副本", " のコピー", " 복사본");
      }
      if (reset || copy || set.kind !== original?.kind || set.unique !== original?.unique || changed())
        set.used = [];
      commit(set);
    }
    if (!fresh)
      foot.append(button(t("Save a copy", "保存副本", "コピーを保存", "사본 저장"), () => save(true)));
    else if (incoming?.groupBack || incoming?.themeBack)
      foot.append(
        button(
          t("Back", "返回", "戻る", "뒤로"),
          () => leaveEditor(incoming.groupBack || incoming.themeBack),
          "cancel link",
        ),
      );
    else if (incoming) foot.append(button(t("Cancel", "取消", "キャンセル", "취소"), close, "cancel link"));
    const saveSet = button("", () => save(false), "primary");
    saveSet.id = "saveSet";
    foot.append(saveSet);
    syncEditor();
    if (fresh && !incoming) title.focus();
  }

  function resultCard(draw = latest, source = "tray", back) {
    if (busy && draw !== latest && source !== "game") return;
    draw = DipLang.ticket(draw);
    const sample = !draw;
    card(
      sample
        ? t("Try a draw", "试抽一次", "引いてみよう", "한번 뽑아 보세요")
        : source === "card"
          ? t("Saved ticket", "已存票根", "保存済みチケット", "저장한 티켓")
          : t("Your ticket", "你的票根", "今回のチケット", "내 티켓"),
      "result",
    );
    const ticket = element("article", "", "ticket");
    const name = element("small", sample ? active.name : draw.name);
    const value = element(
      "strong",
      sample ? t("Spin me!", "转一转！", "回してね！", "돌려 봐요!") : draw.result,
    );
    if (!sample && (draw.result.includes("\n") || [...draw.result].length > 20)) value.className = "long";
    value.dir = name.dir = "auto";
    ticket.append(
      name,
      value,
      element(
        "small",
        sample
          ? remaining(active)
          : (draw.practice ? t("Practice · ", "试玩 · ", "お試し・", "연습 · ") : "") + date(draw.drawn),
      ),
    );
    body.append(ticket);
    if (source === "tray" && active.kind === "pick") {
      const { pool, total, reset } = engine.eligiblePool(active, latest?.result);
      const odds = element("details", "", "chance-panel");
      const heading = t(
        sample ? "Draw odds" : "Redraw odds",
        sample ? "本次抽取概率" : "重抽概率",
        sample ? "抽選確率" : "引き直しの確率",
        sample ? "뽑기 확률" : "다시 뽑기 확률",
      );
      odds.append(element("summary", heading + " · " + pool.length + " / " + active.options.length));
      if (reset)
        odds.append(
          element(
            "p",
            t(
              "Next draw starts a new round. The last pick sits out once.",
              "下一抽开始新一轮。上次结果会跳过一次。",
              "次から新しいラウンドです。直前の結果は最初の1回だけ外れます。",
              "다음 뽑기부터 새 라운드예요. 방금 뽑은 항목은 한 번만 쉬어요.",
            ),
          ),
        );
      else if (latest)
        odds.append(
          element(
            "p",
            active.unique
              ? t(
                  "Drawn options return next round.",
                  "本轮已抽中的选项，下轮再加入。",
                  "引いた候補は次のラウンドで戻ります。",
                  "뽑은 후보는 다음 라운드에 돌아와요.",
                )
              : t(
                  "Draw again skips the current pick once.",
                  "点「再抽一次」时，本次结果会跳过一次。",
                  "引き直すと、今の結果を1回だけ除きます。",
                  "다시 뽑을 때는 방금 나온 항목을 한 번 제외해요.",
                ),
          ),
        );
      const ranked = [...pool, ...active.options.map((_, i) => i).filter((i) => !pool.includes(i))];
      for (const i of ranked) {
        const item = active.options[i],
          inPool = pool.includes(i);
        const line = element("div", "", inPool ? "" : "spent");
        const name = element("b", item.label);
        name.dir = "auto";
        line.append(
          name,
          element("output", inPool ? DipGroup.percent(item.weight, total) : t("Out", "跳过", "対象外", "제외")),
        );
        odds.append(line);
      }
      body.append(odds);
    }
    if (sample)
      body.append(
        element(
          "p",
          t(
            "Click the orange dial, drag it around or press Space. Tap the paper after a draw to open your ticket.",
            "点按或拖动橙色旋钮，也可以按空格键。抽完后轻点纸条打开票根。",
            "オレンジのつまみを押すか回すか、スペースキーを押してみよう。出てきた紙をタップするとチケットが開きます。",
            "주황색 손잡이를 누르거나 돌려 보세요. 스페이스 키로도 뽑을 수 있어요. 나온 종이를 누르면 티켓이 열려요.",
          ),
          "help",
        ),
      );
    else if (source === "tray") body.append(element("p", remaining(active), "help"));
    if (!sample && !draw.practice && context.surface === "panel" && !supports("chat.addToDraft"))
      body.append(
        element(
          "p",
          t(
            "Open History in Lucky Dip on Cove to add this ticket to a Chat draft.",
            "在 Cove 里打开扭蛋机的历史记录，即可把票根加入聊天草稿。",
            "Cove の Lucky Dip で履歴を開くと、このチケットをチャットの下書きに追加できます。",
            "Cove에서 Lucky Dip 기록을 열면 이 티켓을 채팅 초안에 추가할 수 있어요.",
          ),
          "help handoff-tip",
        ),
      );
    if (!sample && supports("chat.addToDraft")) {
      const more = button(
        t("Next round in Chat", "聊天里玩下一轮", "チャットで次の一回", "채팅에서 다음 판"),
        () => chatRound(draw, () => resultCard(draw, source, back)),
        "link",
      );
      more.id = "nextRound";
      body.append(more);
      const send = button(
        t("Add to draft", "加入草稿", "下書きに追加", "초안에 추가"),
        async () => {
          if (!supports("chat.addToDraft")) {
            say(
              t(
                "Draft access is unavailable.",
                "无法使用草稿，请检查聊天权限。",
                "下書きへのアクセスが許可されていません。",
                "초안에 접근할 수 없어요.",
              ),
            );
            return;
          }
          send.disabled = true;
          try {
            const answer = await cove.chat.addToDraft(DipTicket.draft(draw, t));
            if (!answer?.ok) throw new Error("Draft unavailable");
            if (!send.isConnected || !sheet.open) return;
            send.textContent = t("Added to draft", "已加入草稿", "下書きに追加済み", "초안에 추가됨");
            say(
              t(
                "Review the draft in Chat before sending.",
                "发送前请先在聊天里核对草稿。",
                "送信前にチャットで下書きを確認してください。",
                "보내기 전에 채팅에서 초안을 확인하세요.",
              ),
              0,
            );
          } catch {
            if (!send.isConnected || !sheet.open) return;
            say(
              t(
                "Could not add to Chat. Check access and reopen from the intended conversation.",
                "添加失败，请检查权限，从目标对话重新打开。",
                "追加できませんでした。権限を確認し、追加先のチャットから開き直してください。",
                "추가하지 못했어요. 권한을 확인하고 원하는 채팅에서 다시 열어 주세요.",
              ),
              0,
            );
            send.disabled = false;
          }
        },
        "primary",
      );
      send.id = "draft";
      foot.append(send);
    }
    if (source === "collection")
      foot.prepend(button(t("Ticket roll", "票根册", "チケット帳", "티켓 모음"), back));
    if (source === "game")
      foot.prepend(button(t("Back to game", "返回游戏", "ゲームに戻る", "게임으로"), back));
    if (source === "history")
      foot.prepend(button(t("History", "历史记录", "履歴", "기록"), back || showHistory));
    if (sample || source === "tray")
      foot.prepend(
        button(
          sample
            ? t("Draw now", "立即抽取", "今すぐ引く", "지금 뽑기")
            : t("Draw again", "再抽一次", "引き直す", "다시 뽑기"),
          redraw,
          sample ? "primary" : "",
        ),
      );
  }
  function chatRound(draw, back) {
    card(t("Next round", "下一轮", "次のラウンド", "다음 라운드"), "followup");
    body.append(
      element(
        "p",
        t(
          "Adjust this draft. Ask Chat for a list, then open Lucky Dip from the answer to review the next set.",
          "可以修改这份草稿。向聊天助手要一份清单，再从回答中打开扭蛋机核对选项。",
          "下書きを調整してチャットで候補を頼みましょう。回答から Lucky Dip を開くと、次のセットを確認できます。",
          "초안을 다듬고 채팅에서 후보를 받아 보세요. 답변에서 Lucky Dip을 열면 다음 세트를 확인할 수 있어요.",
        ),
        "help",
      ),
    );
    const select = element("select");
    select.setAttribute("aria-label", t("Follow-up task", "下一轮任务", "次にすること", "다음 할 일"));
    const prompts = [
      [
        t("Try alternatives", "换些选择", "ほかの候補を探す", "다른 후보 찾기"),
        t(
          "Give us eight different alternatives that build on this pick.",
          "请根据这次的结果提供八个不同的备选方案。",
          "今回の結果をヒントに、違う案を8つ出してください。",
          "이번 결과를 바탕으로 서로 다른 대안 여덟 가지를 제안해 주세요.",
        ),
      ],
      [
        t("Plan an outing", "计划出游", "お出かけプラン", "나들이 계획"),
        t(
          "Suggest eight concrete nearby or at-home activities that would fit this plan. Ask for a location if you need one.",
          "请推荐八项符合这份计划、能在附近或家里进行的具体活动。需要地点时请先问我。",
          "このプランに合う、近所や自宅でできる具体的な活動を8つ提案してください。場所が必要なら先に聞いてください。",
          "이 계획에 맞춰 근처나 집에서 할 수 있는 구체적인 활동 여덟 가지를 제안해 주세요. 위치가 필요하면 먼저 물어봐 주세요.",
        ),
      ],
      [
        t("Play another round", "再玩一轮", "もう一度遊ぶ", "한 판 더"),
        t(
          "Invent eight playful one-minute group challenges inspired by the result. Include the rules in each option.",
          "请根据这个结果设计八个有趣的一分钟团体挑战，每项都写明规则。",
          "結果をもとに、みんなで1分間楽しめるお題を8つ考えてください。それぞれにルールを添えてください。",
          "결과에서 아이디어를 얻어 다 같이 1분 동안 즐길 수 있는 도전 과제 여덟 가지를 만들어 주세요. 항목별로 규칙도 알려 주세요.",
        ),
      ],
    ];
    prompts.forEach(([title], i) => select.append(new Option(title, i)));
    const text = element("textarea");
    text.rows = 8;
    text.setAttribute("aria-label", t("Chat draft", "聊天草稿", "チャットの下書き", "채팅 초안"));
    select.onchange = () => {
      text.value =
        prompts[Number(select.value)][1] +
        t(
          " Use a bullet list with one distinct choice per line, each under 64 characters.\n\n",
          "请用项目列表，每行一个不同的选项，每项不超过 64 个字符。\n\n",
          " 箇条書きで1行に1案ずつ、各案は64文字未満でお願いします。\n\n",
          " 각 항목은 64자 미만으로, 한 줄에 하나씩 글머리표를 붙여 주세요.\n\n",
        ) +
        DipTicket.draft(draw, t);
    };
    select.onchange();
    body.append(select, text);
    const send = button(
      t("Add to draft", "加入草稿", "下書きに追加", "초안에 추가"),
      async () => {
        if (!text.value.trim() || new TextEncoder().encode(text.value).length > 16384) {
          say(
            t(
              "Keep the draft between 1 byte and 16 KiB.",
              "草稿不能为空，且不能超过 16 KiB。",
              "下書きは空にせず、16 KiB 以内に収めてください。",
              "초안을 비워 둘 수 없어요. 16 KiB 이내로 입력하세요.",
            ),
          );
          return;
        }
        if (!supports("chat.addToDraft")) {
          say(
            t(
              "Draft access is unavailable.",
              "无法使用草稿，请检查聊天权限。",
              "下書きへのアクセスが許可されていません。",
              "초안에 접근할 수 없어요.",
            ),
          );
          return;
        }
        send.disabled = true;
        try {
          if (!(await cove.chat.addToDraft(text.value)).ok) throw new Error();
          if (send.isConnected) {
            say(
              t(
                "Added to Chat for review.",
                "已添加到聊天，请先核对。",
                "チャットに追加しました。内容を確認してください。",
                "채팅에 추가했어요. 내용을 확인하세요.",
              ),
              0,
            );
            send.textContent = t("Added to draft", "已加入草稿", "下書きに追加済み", "초안에 추가됨");
          }
        } catch {
          if (send.isConnected) {
            send.disabled = false;
            say(
              t(
                "Could not add this draft. Check Chat access.",
                "添加草稿失败，请检查聊天权限。",
                "追加できませんでした。チャットの権限を確認してください。",
                "초안에 추가하지 못했어요. 채팅 권한을 확인하세요.",
              ),
            );
          }
        }
      },
      "primary",
    );
    send.id = "draft";
    foot.append(button(t("Back", "返回", "戻る", "뒤로"), back), send);
  }
  async function showHistory(search = "") {
    if (typeof search !== "string") search = "";
    if (busy) return;
    card(t("Draw history", "抽取历史", "抽選履歴", "뽑기 기록"), "records");
    const list = element("div", "", "tickets");
    const bar = element("div", "", "find-tickets");
    const filter = element("input");
    filter.placeholder = t(
      "Find a set or result",
      "搜索选项组或结果",
      "セット名や結果で検索",
      "세트 이름이나 결과 검색",
    );
    filter.type = "search";
    filter.maxLength = 100;
    filter.setAttribute("aria-label", t("Find tickets", "查找票根", "チケット検索", "티켓 찾기"));
    filter.value = search;
    const searchNow = () => showHistory(filter.value.trim());
    filter.onkeydown = (event) => {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        searchNow();
      }
    };
    bar.append(filter, button(t("Find", "搜索", "検索", "검색"), searchNow));
    if (search) bar.append(button(t("All", "全部", "すべて", "전체"), () => showHistory()));
    body.append(bar, list);
    let before, newest;
    const load = button(t("Load earlier", "查看更早", "以前の分を表示", "이전 기록 보기"), more, "link");
    const clear = button(t("Clear history", "清除历史", "履歴を消去", "기록 지우기"), null, "link warning");
    confirmButton(
      clear,
      t("Clear history only?", "确认清除历史？", "履歴だけ消去しますか？", "기록만 지울까요?"),
      async () => {
        try {
          if (persistent) {
            if (!writable()) throw new Error(t("Read only", "只读", "閲覧のみ", "읽기 전용"));
            if (newest) await store.clear(newest);
          }
          memory.length = 0;
          latest = null;
          render();
          close();
          say(
            t(
              "History cleared. Sets and game progress are unchanged.",
              "历史已清除，选项组和游戏进度都已保留。",
              "履歴を消去しました。セットとゲームの進行状況はそのままです。",
              "기록을 지웠어요. 세트와 게임 진행 상황은 그대로예요.",
            ),
          );
        } catch {
          say(
            t(
              "Could not clear history. Reopen to check your saved tickets.",
              "无法清除历史，请重新打开后核对票根。",
              "消去できませんでした。開き直してチケットを確認してください。",
              "기록을 지우지 못했어요. 다시 열어 저장한 티켓을 확인하세요.",
            ),
          );
        }
      },
    );
    if (!context.phone && !search && (!persistent || writable())) foot.append(clear);
    if (!search && supports("ui.reviewContext")) {
      const review = button(
        t("Review for Chat", "选择票根用于聊天", "チャット用に選ぶ", "채팅에 쓸 기록 선택"),
        async () => {
          try {
            if (!(await cove.ui.reviewContext())?.ok)
              say(
                t(
                  "Use @Lucky Dip in Chat to review picks.",
                  "在聊天中输入 @Lucky Dip 即可核对结果。",
                  "チャットで @Lucky Dip と入力して結果を確認してください。",
                  "채팅에 @Lucky Dip을 입력해 결과를 확인하세요.",
                ),
              );
          } catch {
            say(
              t(
                "Review unavailable. Use @Lucky Dip in Chat.",
                "无法打开选择面板，请在聊天中输入 @Lucky Dip。",
                "ここでは選べません。チャットで @Lucky Dip と入力してください。",
                "여기서는 선택할 수 없어요. 채팅에 @Lucky Dip을 입력하세요.",
              ),
            );
          }
        },
        "primary",
      );
      review.id = "review";
      foot.append(review);
    }
    function append(originalRow) {
      const row = DipLang.ticket(originalRow);
      const item = button("", () => resultCard(row, "history", () => showHistory(search)), "record");
      const summary = row.id?.startsWith("play-")
        ? row.result
            .split("\n")
            .filter((line, i) => i === 0 || /^[23]\. /.test(line))
            .map((s) => s.split(" · ").at(-1))
            .join("  →  ")
        : row.result;
      item.append(
        element(
          "small",
          row.name +
            (row.practice ? t(" · Practice · ", " · 试玩 · ", "・お試し・", " · 연습 · ") : " · ") +
            date(row.drawn),
        ),
        element("strong", summary),
      );
      list.append(item);
    }
    function matches(record) {
      if (!search) return true;
      const shown = DipLang.ticket(record);
      return [record.name, record.result, shown.name, shown.result].some((text) =>
        text.toLowerCase().includes(search.toLowerCase()),
      );
    }
    memory.filter(matches).forEach(append);
    async function more() {
      load.disabled = true;
      try {
        // A persisted ticket may be in another language. Search both its
        // original fields and the words displayed on the current paper slip.
        list.querySelector(".search-progress")?.remove();
        let found = 0,
          moreRows = false;
        for (let page = 0; page < 8 && found < 10; page++) {
          const records = persistent && available() ? await store.history(before) : [];
          if (!list.isConnected) return;
          newest ??= records[0]?.seq;
          moreRows = records.length === 10;
          for (const [i, record] of records.entries()) {
            before = record.seq;
            if (!matches(record)) continue;
            append(record);
            if (++found === 10) {
              moreRows ||= i + 1 < records.length;
              break;
            }
          }
          if (!moreRows) break;
        }
        if (moreRows) body.append(load);
        else load.remove();
        if (!list.childElementCount) {
          if (moreRows) {
            list.append(
              element(
                "p",
                t(
                  "No match yet. Load earlier tickets to keep searching.",
                  "暂未找到，点「查看更早」继续搜索。",
                  "一致するものはまだありません。以前のチケットも検索できます。",
                  "아직 일치하는 결과가 없어요. 이전 기록도 검색해 보세요.",
                ),
                "help search-progress",
              ),
            );
            return;
          }
          if (search) {
            list.append(
              element(
                "p",
                t(
                  "No tickets found. Try part of a name or choose All.",
                  "没有匹配的票根。试试部分名称，或选择「全部」。",
                  "チケットが見つかりません。名前の一部か「すべて」でお試しください。",
                  "티켓을 찾지 못했어요. 이름 일부를 입력하거나 ‘전체’를 눌러 보세요.",
                ),
                "help",
              ),
            );
            return;
          }
          bar.remove();
          list.append(
            element(
              "p",
              t(
                "Turn the orange dial to collect your first ticket.",
                "转动橙色旋钮，收下你的第一张票根。",
                "オレンジのつまみを回して、最初のチケットを引こう。",
                "주황색 손잡이를 돌려 첫 티켓을 뽑아 보세요.",
              ),
              "help",
            ),
          );
          foot.replaceChildren(
            $("message"),
            button(t("Draw now", "立即抽取", "今すぐ引く", "지금 뽑기"), redraw, "primary"),
          );
        }
      } catch {
        if (list.isConnected)
          say(
            t(
              "Could not open history. Reconnect and try again.",
              "无法打开历史，请重新连接后再试。",
              "履歴を開けません。再接続してからお試しください。",
              "기록을 열지 못했어요. 다시 연결한 뒤 시도하세요.",
            ),
            0,
          );
      } finally {
        load.disabled = false;
      }
    }
    await more();
  }
  function deliver() {
    if (sheet.open || busy || refreshing) return;
    if (inbox.present() || !pendingInput) return;
    const input = pendingInput;
    pendingInput = null;
    if (input.text) edit(null, input.text);
    else if (input.draw) resultCard(input.draw, "card");
    else
      say(
        t(
          "This saved ticket could not be opened.",
          "无法打开这张票根。",
          "保存したチケットを開けませんでした。",
          "저장한 티켓을 열지 못했어요.",
        ),
      );
  }
  function receive(ctx) {
    if (ctx.surface !== "panel") return;
    inbox.receive(ctx);
    if (ctx.handoff && ctx.handoff.id !== lastHandoff) {
      const { id, text, snapshot } = ctx.handoff;
      lastHandoff = id;
      pendingInput = {};
      try {
        const trial = text === undefined ? { v: 1, index: 0 } : JSON.parse(text);
        if (
          trial.v === 1 &&
          Number.isInteger(trial.index) &&
          trial.index >= 0 &&
          Array.isArray(snapshot?.items)
        ) {
          const data = snapshot.items[trial.index]?.content;
          pendingInput.draw = DipTicket.read(data);
        }
      } catch {
        /* Retain a visible invalid-ticket message. */
      }
    } else if (
      !handledSuggestion &&
      typeof ctx.suggestedText?.text === "string" &&
      ctx.suggestedText.text.trim()
    ) {
      handledSuggestion = true;
      pendingInput = { text: ctx.suggestedText.text };
    }
    deliver();
  }
  function connection() {
    const info = $("connection");
    info.textContent = !persistent
      ? t(
          "Session only · Reopen in Cove to save",
          "临时体验 · 请在 Cove 中打开以保存",
          "今回のみ有効・保存するには Cove で開き直してください",
          "이번에만 유지돼요 · 저장하려면 Cove에서 다시 열어 주세요",
        )
      : refreshing
        ? t(
            "Refreshing saved sets…",
            "正在刷新已存选项组…",
            "保存済みセットを更新中…",
            "저장한 세트 새로고침 중…",
          )
        : !available()
          ? t(
              "Disconnected · Draws stay here until you reopen",
              "已断开 · 结果仅保留到下次打开",
              "接続が切れました。開き直すまで結果はこの画面に残ります",
              "연결이 끊겼어요 · 다시 열기 전까지 결과가 이 화면에 남아요",
            )
          : !writable()
            ? t(
                "Read only · Practice draws stay in this view",
                "只读 · 试玩结果仅保留在当前窗口",
                "閲覧のみ・お試しの結果はこの画面だけに残ります",
                "읽기 전용 · 연습 결과는 이 화면에만 남아요",
              )
            : "";
    info.hidden = !info.textContent;
    if ($("review")) $("review").hidden = !supports("ui.reviewContext");
    if ($("nextRound")) $("nextRound").hidden = !supports("chat.addToDraft");
    if ($("draft")) $("draft").hidden = !supports("chat.addToDraft");
    syncEditor();
  }
  async function reload(initial = false) {
    if (refreshing || !available()) return;
    refreshing = true;
    connection();
    try {
      version = supports("sql.dataVersion") ? await cove.sql.dataVersion() : undefined;
      const state = await store.load();
      DipLang.change(state.prefs.language);
      state.sets = state.sets.map(DipLang.view);
      const next = state.sets.find((s) => s.id === (initial ? state.prefs.active : active.id)) || state.sets[0];
      const record = await store.latest(next.id);
      sets = state.sets;
      active = next;
      latest = DipLang.ticket(record);
      machine.sound = state.prefs.sound !== "0";
      persistent = true;
      render();
    } catch {
      persistent = false;
      render();
      say(
        t(
          "Saved sets unavailable. Reopen Lucky Dip to reconnect.",
          "无法读取已存选项组，请重新打开以连接。",
          "セットを読み込めませんでした。Lucky Dip を開き直して再接続してください。",
          "저장한 세트를 불러오지 못했어요. Lucky Dip을 다시 열어 연결하세요.",
        ),
        5000,
      );
    } finally {
      refreshing = false;
      connection();
      if (ready) {
        inbox.receive(context);
        deliver();
      }
    }
  }
  async function checkUpdates() {
    if (!persistent || !available() || busy || sheet.open || refreshing || !supports("sql.dataVersion")) return;
    try {
      const token = await cove.sql.dataVersion();
      if (token !== version && !busy && !sheet.open) await reload();
    } catch {
      /* A disconnected host will announce its new context. */
    }
  }
  function bind() {
    DipLocale.bind(
      async (next) => {
        if (busy || sheet.open || refreshing) return;
        lock(true);

        let remembered = false;
        try {
          if (writable()) {
            await store.setPref("language", next);
            remembered = true;
          }
        } catch {
          /* Session-only fallback remains usable. */
        }
        try {
          const id = active.id;
          DipLang.change(next);
          sets = sets.map(DipLang.view);
          active = current(id);
          latest = DipLang.ticket(latest);
          $("status").textContent = "";
          connection();
          render();
          if (!remembered)
            say(
              t(
                "Language changed for this session only.",
                "语言仅在本次打开时生效。",
                "言語の変更は今回のみ有効です。",
                "언어 변경은 이번에만 적용돼요.",
              ),
            );
        } finally {
          lock(false);
        }
      },
      () => !busy && !sheet.open && !refreshing,
    );
    $("choose").onclick = $("quickSet").onclick = setMenu;
    $("edit").onclick = () => edit(active);
    $("history").onclick = showHistory;
    $("tray").onclick = $("quickTicket").onclick = () => {
      if (!busy) resultCard();
    };
    $("spins").onclick = play.home;
    $("versus").onclick = play.knockout;
    $("collection").onclick = play.book;
    $("lab").onclick = () => {
      if (!busy && !refreshing) themes();
    };
    $("group").onclick = () => group(active, close);
    $("quickDraw").onclick = () => turn(0, true);
    $("prev").onclick = () => step(-1);
    $("next").onclick = () => step(1);
    document.addEventListener("keydown", (e) => {
      if (e.repeat || busy || sheet.open || e.altKey || e.metaKey || e.ctrlKey) return;
      const key = e.key.toLowerCase();
      if (key === " " && !e.target.closest("button")) {
        e.preventDefault();
        turn();
      } else if (key === "arrowleft" || key === "arrowright") {
        e.preventDefault();
        step(key === "arrowleft" ? -1 : 1);
      } else if (key === "h") showHistory();
      else if (key === "e") edit(active);
      else if (key === "p") play.home();
    });
    window.addEventListener("focus", checkUpdates);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkUpdates();
    });
  }
  async function start() {
    DipLang.change("en");
    await machine.init(turn);
    render();
    $("status").textContent = "";
    if (window.cove) {
      try {
        await cove.ready;
        ready = true;
        context = cove.ui.getContext();
        if (!context.phone) await cove.sql.migrate(store.steps);
        await reload(true);
        if (persistent && !context.phone) cove.actions.register("draws.list", store.review);
      } catch {
        say(
          t(
            "Cove did not connect. Reopen the app to use saved sets.",
            "未连接到 Cove，请重新打开以使用已存选项组。",
            "Cove に接続できません。保存済みセットを使うには開き直してください。",
            "Cove에 연결하지 못했어요. 저장한 세트를 쓰려면 다시 열어 주세요.",
          ),
          5000,
        );
      }
    }
    bind();
    $("machine").inert = $("arcade").inert = false;
    connection();
    if (ready) receive(context);
    if (ready)
      cove.ui.onContextChange((next) => {
        const recovered =
          next.phone && next.connected && (!context.connected || (!context.phoneCanEdit && next.phoneCanEdit));
        context = next;
        if (recovered) {
          if (busy) reloadPending = true;
          else reload();
        }
        connection();
        receive(next);
      });
  }
  start().catch(() => {
    $("status").textContent = t(
      "Could not start Lucky Dip. Reopen the app.",
      "扭蛋机未能启动，请重新打开。",
      "Lucky Dip を起動できませんでした。開き直してください。",
      "Lucky Dip을 시작하지 못했어요. 다시 열어 주세요.",
    );
  });
})();
