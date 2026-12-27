(() => {
  "use strict";
  const t = (...args) => globalThis.DipLang?.t(...args) ?? args[0];
  const routeText = (value) => globalThis.DipLang?.label?.(value) ?? value;
  const stopText = (game, value) => (game.slot === "custom" ? value : routeText(value));
  const planName = (game) =>
    game.slot === "custom"
      ? t("My three spins", "我的三连转", "マイ3連スピン", "나만의 세 번 돌리기")
      : routeText(game.name);

  // Each stop has its own bag. In a custom outing the same set may supply two
  // stops, so avoid repeats within the itinerary as well as between plays.
  function roll(plan, index, random = Math.random) {
    const next = structuredClone(plan);
    const stage = next.stages[index];
    if (stage.locked || stage.done || plan.award) return next;
    const indices = stage.options.map((_, i) => i);
    const elsewhere = next.stages
      .filter((s) => s !== stage && s.pick != null)
      .map((s) => s.options[s.pick].label);
    const distinct = indices.filter((i) => !elsewhere.includes(stage.options[i].label));
    let pool = distinct.some((i) => i !== stage.pick) ? distinct : indices;
    if (pool.length > 1) pool = pool.filter((i) => i !== stage.pick);
    const unused = pool.filter((i) => !stage.used.includes(i));
    if (unused.length) pool = unused;
    else {
      const last = stage.used.at(-1);
      if (pool.length > 1) pool = pool.filter((i) => i !== last);
      stage.used = [];
    }
    const weight = (i) => stage.options[i].weight || 1;
    let ticket = random() * pool.reduce((sum, i) => sum + weight(i), 0);
    stage.pick = pool.find((i) => (ticket -= weight(i)) < 0) ?? pool.at(-1);
    stage.used.push(stage.pick);
    stage.done = false;
    delete next.guesses;
    return next;
  }
  // Captions are also persisted in the games table. Keep the original format
  // there and localize only the generated suffixes when displaying them.
  function storedCaption(game) {
    if (game.slot === "knockout") {
      const count = game.bracket.labels.length - game.bracket.votes.length;
      return game.name + " · " + (count === 1 ? "Winner" : count + " left");
    }
    const n = game.stages.filter((s) => s.pick != null).length;
    return n < 3 ? n + " / 3 spun" : game.stages.filter((s) => s.done).length + " / 3 done";
  }
  function displayCaption(slot, text) {
    if (slot === "knockout")
      return text
        .replace(/ · Winner$/, t(" · Winner", " · 已决出冠军", " · 優勝決定", " · 우승 확정"))
        .replace(/ · (\d+) left$/, t(" · $1 left", " · 剩余 $1 项", " · 残り$1候補", " · 남은 후보 $1개"));
    return text
      .replace(/^(\d+) \/ 3 spun$/, t("$1 / 3 spun", "已抽 $1 / 3 站", "$1 / 3 スピン", "$1 / 3 뽑기"))
      .replace(/^(\d+) \/ 3 done$/, t("$1 / 3 done", "完成 $1 / 3 站", "$1 / 3 完了", "$1 / 3 완료"));
  }
  const caption = (game) => displayCaption(game.slot, storedCaption(game));
  function itinerary(game) {
    return game.stages
      .map((s, i) => {
        const option = s.options[s.pick];
        const title = stopText(game, s.name) + " · " + stopText(game, option.label);
        return i + 1 + ". " + title + (option.note ? "\n" + stopText(game, option.note) : "");
      })
      .join("\n\n");
  }
  function make({
    card,
    button,
    element,
    body,
    foot,
    say,
    back,
    store,
    canWrite,
    busy,
    allSets,
    active,
    lock,
    mayDelete,
    confirmButton,
    tick,
    openTicket,
  }) {
    const bracket = DipBracket;
    const session = new Map();
    const routeList = DipRecipes.routes;
    const memory = [];
    const album = DipAlbum.make({
      page,
      body,
      foot,
      button,
      element,
      openGame,
      openTicket,
      home,
      store,
      busy,
      canWrite,
      say,
      memory,
    });
    function animate(visual) {
      tick();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
      if (visual.reels) {
        visual.reels.forEach((i) => {
          const reel = body.querySelector(".w" + i + " .reel");
          if (!reel) return;
          reel.replaceChildren(
            ...Array.from({ length: 6 }, (_, n) => DipAlbum.sprite((i * 5 + n) % 16, element)),
          );
          reel.style.setProperty("--loops", i + 3);
          reel.classList.add("spinning");
        });
      } else {
        body.querySelector(".duelist." + (visual.side ? "right" : "left"))?.classList.add("pressed");
        if (visual.decided) {
          body.querySelector(".side" + visual.side)?.classList.add("victor");
          body.querySelector(".side" + (1 - visual.side))?.classList.add("out");
          if (visual.tie) body.querySelector(".battle")?.classList.add("toss");
        }
      }
      return new Promise((done) =>
        setTimeout(done, visual.reels ? 675 : visual.tie ? 860 : visual.decided ? 480 : 140),
      );
    }
    const help = (text) => element("p", text, "help");
    const backButton = (label = t("Play", "玩法", "遊ぶ", "놀이"), action = home) =>
      button(label, action, "link");
    const picks = () => allSets().filter((s) => s.kind === "pick");
    function pickMenu(title, id) {
      const input = element("select");
      input.setAttribute("aria-label", title);
      picks().forEach((set) => input.append(new Option(set.name, set.id)));
      if (picks().some((s) => s.id === id)) input.value = id;
      return input;
    }
    function chip(text, hue) {
      const mark = element("span", text, "token");
      mark.style.setProperty("--hue", hue + "deg");
      return mark;
    }
    let sequence = 0;
    function page(name, mode = "") {
      sequence++;
      card(name, "play " + mode);
      if (!canWrite())
        body.append(
          help(
            t(
              "Practice mode · This session stays in this view.",
              "试玩模式 · 进度仅保留在当前窗口。",
              "お試しモード · 進行状況はこの画面だけに残ります。",
              "체험 모드 · 진행 상황은 이 화면에서만 유지돼요.",
            ),
          ),
        );
    }
    async function resume(slot) {
      if (!canWrite()) return session.get(slot);
      return store.resume(slot);
    }
    // Persist the outcome and the resume point together. Do not award a ticket
    // twice if a second open panel is still looking at an earlier round.
    async function update(game, show, visual, award) {
      if (busy()) return;
      lock(true);
      body.inert = foot.inert = document.getElementById("close").disabled = true;
      try {
        if (canWrite() && !game.practice) {
          await store.play(game, storedCaption(game), award);
        } else {
          game.practice = true;
          session.set(game.slot, game);
          if (award) memory.unshift(award);
        }
        if (visual) await animate(visual);
        show(game);
      } catch {
        say(
          t(
            "Progress could not be confirmed. Reopen Play to check the last saved turn.",
            "进度可能没有保存。请重新打开「玩法」，查看上次保存的回合。",
            "保存を確認できません。「遊ぶ」を開き直して、最後に保存された回を確認してください。",
            "저장 여부를 확인할 수 없어요. ‘놀이’를 다시 열어 마지막으로 저장된 차례를 확인하세요.",
          ),
          5400,
        );
      } finally {
        body.inert = foot.inert = document.getElementById("close").disabled = false;
        lock(false);
      }
    }
    async function home() {
      if (busy()) return;
      page(t("Three Spins", "三连转", "3連スピン", "세 번 돌리기"), "lobby");
      const menu = element("div", "", "play-grid");
      const knockout = button("", () => openGame("knockout"), "game-choice faceoff");
      const line = element(
        "span",
        t(
          "Vote on pairs. Pass the device and spin to break a tie.",
          "两两对决，轮流传递设备投票。平票时转一下决胜。",
          "2つずつ対決！端末を回して投票し、同票ならスピンで決着。",
          "두 후보씩 대결해요. 기기를 돌려 가며 투표하고 동점이면 돌려서 결정해요.",
        ),
      );
      knockout.append(
        chip("VS", 0),
        element("strong", t("Knockout", "淘汰赛", "勝ち抜き戦", "토너먼트")),
        line,
      );
      menu.append(knockout);
      body.append(
        menu,
        help(
          t(
            "Pick a theme. Lock your favorite stops and keep a ticket to earn its charm.",
            "选个主题，锁定喜欢的站点。保存票根就能收集对应的挂饰。",
            "テーマを選び、気に入った場所を固定。チケットを保存するとチャームが手に入ります。",
            "테마를 고르고 마음에 드는 코스를 잠그세요. 티켓을 저장하면 참을 모을 수 있어요.",
          ),
        ),
      );
      const choices = element("div", "", "routes");
      const nodes = new Map([["knockout", line]]);
      for (const [i, route] of routeList.entries()) {
        const item = button("", () => openGame(route.id), "route");
        const desc = element("span", routeText(route.description));
        nodes.set(route.id, desc);
        item.append(DipAlbum.sprite(i, element), element("strong", routeText(route.name)), desc);
        item.dataset.route = route.id;
        choices.append(item);
      }
      const random = button(
        t("Surprise me", "帮我选", "おまかせ", "랜덤 추천"),
        async () => {
          if (busy()) return;
          random.disabled = true;
          try {
            const counts = await album.counts();
            if (!random.isConnected) return;
            const low = Math.min(...routeList.map((r) => counts.get(r.id) || 0));
            const pool = routeList.filter((r) => (counts.get(r.id) || 0) === low);
            await openGame(pool[Math.floor(Math.random() * pool.length)].id);
          } catch {
            if (random.isConnected)
              say(
                t(
                  "Could not load your charms. Pick a theme below.",
                  "暂时无法读取挂饰，请从下面挑个主题。",
                  "チャームを読み込めません。下からテーマを選んでください。",
                  "참을 불러올 수 없어요. 아래에서 테마를 선택하세요.",
                ),
              );
          } finally {
            random.disabled = false;
          }
        },
        "theme-key surprise",
      );
      random.title = t(
        "Pick from the themes with the fewest kept tickets",
        "从票根最少的主题中随机选一个",
        "チケットが一番少ないテーマからランダムに選ぶ",
        "저장한 티켓이 가장 적은 테마 중에서 무작위로 선택",
      );
      menu.prepend(random);
      body.append(choices);
      const mix = button(t("Mix my sets", "自选三站", "組み合わせ", "세트 조합"), () => openGame("custom"));
      mix.dataset.route = "custom";
      foot.append(
        backButton(t("All sets", "全部选项组", "全セット", "전체 세트"), back),
        mix,
        button(t("Charm book", "挂饰册", "チャーム帳", "참 도감"), album.book, "primary"),
      );
      try {
        const rows = canWrite()
          ? await store.games()
          : [...session.values()].map((game) => ({ slot: game.slot, caption: storedCaption(game) }));
        for (const row of rows) {
          if (row.slot === "custom")
            mix.textContent = t("Resume mix", "继续自选", "組み合わせ再開", "조합 이어 하기");
          const label = nodes.get(row.slot);
          if (label) {
            label.textContent =
              t("Resume · ", "继续 · ", "再開 · ", "이어서 · ") + displayCaption(row.slot, row.caption);
            label.classList.add("resume");
          }
        }
      } catch {
        if (menu.isConnected)
          say(
            t(
              "Saved games are unavailable. Reopen Play.",
              "无法读取游戏存档，请重新打开「玩法」。",
              "セーブデータを読み込めません。「遊ぶ」を開き直してください。",
              "저장한 게임을 불러올 수 없어요. ‘놀이’를 다시 열어 주세요.",
            ),
          );
      }
    }
    async function openGame(slot) {
      if (busy()) return;
      const current = ++sequence;
      try {
        const game = await resume(slot);
        if (sequence !== current || !document.getElementById("sheet").open) return;
        if (!game && (slot === "knockout" || slot === "custom") && !picks().length) {
          say(
            t(
              "Create a pick-one set to play this mode.",
              "请先创建一个「抽一个」选项组，再来玩这个模式。",
              "このモードで遊ぶには「1つ選ぶ」のセットを作ってください。",
              "이 모드에서 놀려면 ‘하나 뽑기’ 세트를 만드세요.",
            ),
          );
          return;
        }
        if (slot === "knockout") game ? match(game) : setupMatch();
        else game ? plan(game) : setupPlan(slot);
      } catch {
        say(
          t(
            "Could not open this game. Reopen Play.",
            "无法打开这局游戏，请重新打开「玩法」。",
            "ゲームを開けません。「遊ぶ」を開き直してください。",
            "게임을 열 수 없어요. ‘놀이’를 다시 열어 주세요.",
          ),
        );
      }
    }
    function resetProgress(game, target) {
      if (!game.practice && !mayDelete()) return;
      const clear = button(
        t("Clear progress", "清除进度", "進行をリセット", "진행 초기화"),
        null,
        "link warning",
      );
      confirmButton(
        clear,
        t("Clear this game?", "清除本局进度？", "リセットする？", "초기화할까요?"),
        async () => {
          if (busy()) return;
          lock(true);
          try {
            if (game.practice) session.delete(game.slot);
            else {
              if (!mayDelete()) throw new Error();
              await store.forget(game);
            }
          } catch {
            say(
              t(
                "Could not clear this game. Check the latest progress in Play.",
                "清除失败，请在「玩法」里查看最新进度。",
                "リセットできません。「遊ぶ」で最新の進行状況を確認してください。",
                "초기화할 수 없어요. ‘놀이’에서 최근 진행 상황을 확인하세요.",
              ),
            );
            return;
          } finally {
            lock(false);
          }
          await home();
          say(
            t(
              "Progress removed. Tickets in History are unchanged.",
              "进度已清除。历史记录里的票根仍在。",
              "リセットしました。履歴のチケットは残っています。",
              "진행 상황을 초기화했어요. 기록에 있던 티켓은 그대로예요.",
            ),
          );
        },
      );
      target.append(clear);
    }
    function startButton(label, previous, action) {
      const btn = button(label, action, "primary");
      if (previous && !previous.award)
        confirmButton(btn, t("Replace game?", "替换当前进度？", "上書きする？", "덮어쓸까요?"), action);
      return btn;
    }
    function setupPlan(slot, previous) {
      const custom = slot === "custom";
      if (custom && !picks().length) {
        say(
          t(
            "Create a pick-one set first.",
            "请先创建一个「抽一个」选项组。",
            "先に「1つ選ぶ」のセットを作ってください。",
            "먼저 ‘하나 뽑기’ 세트를 만드세요.",
          ),
        );
        return;
      }
      const route = routeList.find((r) => r.id === slot);
      const name = route?.name || "My three spins";
      page(t("Three Spins", "三连转", "3連スピン", "세 번 돌리기"), "setup");
      if (route) body.append(DipAlbum.sprite(routeList.indexOf(route), element));
      body.append(
        element("h2", planName({ slot, name })),
        help(
          custom
            ? t(
                "Use three lists, including places you saved from a web page. Each stop uses a copy of your choices and weights.",
                "为三站各挑一个选项组，也可以用从网页收藏的地点。每站都会复制这组的选项和权重。",
                "3か所分のセットを選びます。ウェブで保存した場所も使えます。各セットの候補と重みはコピーして使います。",
                "각 코스에 쓸 세트를 고르세요. 웹에서 저장한 장소도 쓸 수 있어요. 세트의 후보와 가중치는 복사해서 사용해요.",
              )
            : routeText(route.description),
        ),
      );
      const menus = [];
      const indoor = element("input"),
        free = element("input");
      indoor.type = free.type = "checkbox";
      indoor.checked = !!previous?.indoor;
      free.checked = !!previous?.free;
      const list = element("div", "", "stops");
      if (custom) {
        ["weekend", "lunch", "movies"].forEach((id, index) => {
          const menu = pickMenu(
            t(
              "Set for stop " + (index + 1),
              "第 " + (index + 1) + " 站选项组",
              index + 1 + "か所目のセット",
              index + 1 + "번째 코스 세트",
            ),
            previous?.stages[index].setId || id,
          );
          menus.push(menu);
          const row = element(
            "label",
            t(
              "Stop " + (index + 1),
              "第 " + (index + 1) + " 站",
              index + 1 + "か所目",
              index + 1 + "번째 코스",
            ),
          );
          row.append(menu);
          list.append(row);
        });
      } else {
        const switches = element("div", "", "rules");
        const a = element("label", t("Indoors only", "仅限室内", "屋内のみ", "실내만")),
          b = element("label", t("No spending", "零花费", "出費なし", "비용 없이"));
        a.prepend(indoor);
        b.prepend(free);
        switches.append(a, b);
        body.append(
          switches,
          help(
            t(
              "No spending uses what you already have.",
              "选「零花费」就用手边现有的东西来玩。",
              "「出費なし」では手元にあるものを使います。",
              "‘비용 없이’를 고르면 이미 가진 물건을 활용해요.",
            ),
          ),
        );
      }
      body.append(list);
      function stages() {
        if (custom)
          return menus.map((menu) => {
            const set = picks().find((s) => s.id === menu.value);
            return { setId: set.id, name: set.name, options: structuredClone(set.options), used: [] };
          });
        return route.stages.map((s) => ({
          name: s.name,
          options: s.options.filter((o) => (!indoor.checked || o.indoor) && (!free.checked || o.free)),
          used: [],
        }));
      }
      function describe() {
        list.replaceChildren();
        stages().forEach((stage, i) => {
          const slot = element("div", "", "stop locked");
          slot.append(
            element("small", "0" + (i + 1) + "  /  " + routeText(stage.name)),
            element("strong", stage.options.length + t(" possibilities", " 个选项", "件の候補", "개 후보")),
            element(
              "span",
              stage.options
                .slice(0, 2)
                .map((o) => routeText(o.label))
                .join(" · ") + " …",
            ),
          );
          list.append(slot);
        });
      }
      if (!custom) {
        indoor.onchange = free.onchange = describe;
        describe();
      }
      foot.append(
        backButton(
          previous ? t("Back", "返回", "戻る", "뒤로") : t("Play", "玩法", "遊ぶ", "놀이"),
          previous ? () => plan(previous) : home,
        ),
        startButton(t("Start plan", "开始计划", "プラン開始", "계획 시작"), previous, () => {
          update(
            {
              slot,
              name,
              stages: stages(),
              indoor: indoor.checked,
              free: free.checked,
              rev: previous?.rev || 0,
            },
            plan,
          );
        }),
      );
    }
    function plan(game) {
      page(planName(game), "cabinet plan");
      const next = game.stages.findIndex((s) => s.pick == null);
      const route = routeList.findIndex((route) => route.id === game.slot);
      const options = element("div", "", "console-bar");
      const box = element("div", "", "stagewrap"),
        deck = element("div", "", "device triple");
      const stubs = element("div", "", "receipts");
      box.append(deck);
      const summary = [
        caption(game),
        game.indoor ? t("Indoors", "室内", "屋内", "실내") : "",
        game.free ? t("No spend", "零花费", "出費なし", "비용 없이") : "",
      ]
        .filter(Boolean)
        .join(" · ");
      options.append(
        element("strong", summary),
        button(
          t("Change setup", "更改设置", "設定変更", "설정 변경"),
          () => setupPlan(game.slot, game),
          "link",
        ),
      );
      body.append(options, box, stubs);
      resetProgress(game, options);
      const canRoll = (s) => !game.award && !s.locked && !s.done;
      function draw(indices) {
        const targets = indices.filter((i) => canRoll(game.stages[i]));
        if (!targets.length) return;
        const g = targets.reduce((g, i) => roll(g, i), game);
        update(g, plan, { reels: targets });
      }
      function toggle(i, key) {
        const g = structuredClone(game);
        g.stages[i][key] = !g.stages[i][key];
        update(g, plan);
      }
      game.stages.forEach((s, i) => {
        const option = s.options[s.pick],
          name = stopText(game, s.name),
          label = option ? stopText(game, option.label) : "",
          frozen = !canRoll(s);
        const window = element("div", "", "window w" + i + (frozen ? " held" : "") + (option ? " filled" : ""));
        const title = element("div", "", "reel");
        const picture = option
          ? DipAlbum.sprite(((route < 0 ? 0 : route) + i * 5 + (s.pick % 5)) % 16, element)
          : element("i", "", "sphere");
        title.append(
          picture,
          element(
            "b",
            label || t("Spin " + (i + 1), "第 " + (i + 1) + " 站", i + 1 + "か所目", i + 1 + "번째 코스"),
            [...label].length > ((globalThis.DipLang?.locale ?? "en") === "en" ? 27 : 14) ? "long" : "",
          ),
        );
        const control = button(
          s.done
            ? t("Done", "完成", "完了", "완료")
            : game.award
              ? t("Kept", "已存", "保存済", "저장됨")
              : s.locked
                ? t("Unlock", "解锁", "解除", "해제")
                : t("Lock", "锁定", "固定", "잠금"),
          () => toggle(i, "locked"),
          "latch",
        );
        control.setAttribute("aria-pressed", String(frozen));
        control.disabled = !option || !!game.award || !!s.done;
        window.append(element("small", "0" + (i + 1) + " · " + name), title, control);
        const actuator = button(
          frozen
            ? t("Held", "已锁", "固定中", "잠김")
            : option
              ? t("Swap", "换个", "変更", "교체")
              : t("Spin", "转动", "回す", "돌리기"),
          () => draw([i]),
          "actuator k" + i,
        );
        actuator.disabled = frozen;
        actuator.title = name + " · " + actuator.textContent;
        deck.append(window, actuator);
        const stub = element("article", "", "stop" + (!option ? " waiting" : "") + (s.done ? " done" : ""));
        const header = element("div");
        header.append(element("small", "0" + (i + 1) + " / " + name));
        if (option) {
          const check = button(
            s.done
              ? t("✓ Done", "✓ 已完成", "✓ 完了", "✓ 완료")
              : t("Mark done", "标为完成", "完了にする", "완료 표시"),
            () => toggle(i, "done"),
            "stamp",
          );
          check.setAttribute("aria-pressed", String(!!s.done));
          header.append(check);
        }
        stub.append(
          header,
          element("strong", label || t("Ready to spin", "等待抽取", "スピン待ち", "추첨 준비 완료")),
        );
        if (option?.note) stub.append(element("span", stopText(game, option.note)));
        stubs.append(stub);
      });
      foot.append(backButton());
      if (next >= 0)
        foot.append(
          button(
            t(
              "Spin " + (next + 1) + " of 3",
              "抽第 " + (next + 1) + " 站",
              next + 1 + "か所目を回す",
              next + 1 + "번째 뽑기",
            ),
            () => draw([next]),
          ),
        );
      if (!game.award) {
        const all = button(
          next < 0
            ? t("Reroll unlocked", "重抽未锁定项", "未固定だけ回す", "잠금 빼고 다시")
            : next === 0 && !game.stages.some((s) => s.pick != null)
              ? t("Spin all", "全部抽取", "全部回す", "모두 뽑기")
              : t("Fill blanks", "补齐空位", "空きを埋める", "빈칸 채우기"),
          () => draw([0, 1, 2].filter((i) => next < 0 || game.stages[i].pick == null)),
          next < 0 ? "" : "primary",
        );
        all.disabled = !game.stages.some(canRoll);
        if (next < 0 || game.stages.filter((s) => s.pick == null).length > 1) foot.append(all);
      } else {
        foot.append(
          button(t("Charm book", "挂饰册", "チャーム帳", "참 도감"), album.book),
          button(t("Play again", "再玩一次", "もう一度", "다시 하기"), () => {
            const g = structuredClone(game);
            delete g.award;
            delete g.guesses;
            for (const s of g.stages) {
              delete s.pick;
              delete s.locked;
              s.done = false;
            }
            update(g, plan);
          }),
        );
      }
      if (next < 0 && game.slot === "detective") {
        const solve = () => DipMystery.draw(game, { page, button, body, foot, element, update, back: plan });
        options.prepend(
          button(
            game.guesses?.includes(DipMystery.solve(game).answer)
              ? t("Case closed", "已破案", "解決済み", "사건 해결")
              : t("Solve case", "破案", "謎を解く", "추리하기"),
            solve,
            "tree-button",
          ),
        );
      }
      if (next < 0) foot.append(awardButton(game, itinerary(game), plan));
    }

    function awardButton(game, result, show) {
      if (game.award)
        return button(
          t("Open ticket", "打开票根", "チケットを開く", "티켓 열기"),
          () => openTicket(DipAlbum.ticket(game.award), () => show(game)),
          "primary",
        );
      return button(
        canWrite() && !game.practice
          ? t("Keep ticket", "保存票根", "チケットを保存", "티켓 저장")
          : t("View ticket", "查看票根", "チケットを見る", "티켓 보기"),
        () => {
          const g = structuredClone(game);
          g.award = {
            id: "play-" + game.slot,
            name:
              game.slot === "knockout"
                ? t("Knockout · ", "淘汰赛 · ", "勝ち抜き戦 · ", "토너먼트 · ") + game.name
                : planName(game),
            result,
            color: 3,
            drawn: Date.now(),
            practice: !canWrite() || !!game.practice,
          };
          update(g, () => openTicket(g.award, () => show(g)), null, g.award);
        },
        "primary",
      );
    }
    function setupMatch(previous) {
      if (!picks().length) {
        say(
          t(
            "Create a pick-one set first.",
            "请先创建一个「抽一个」选项组。",
            "先に「1つ選ぶ」のセットを作ってください。",
            "먼저 ‘하나 뽑기’ 세트를 만드세요.",
          ),
        );
        return;
      }
      page(t("Knockout", "淘汰赛", "勝ち抜き戦", "토너먼트"), "setup");
      body.append(
        help(
          t(
            "Use one vote per person in each match. Each option has one entry, regardless of its draw weight. Uncheck any vetoes before the shuffle.",
            "每场每人投一票，每个选项只参赛一次，抽取权重不影响比赛。随机配对前，取消勾选不想要的选项。",
            "1試合につき1人1票。重みに関係なく各候補は1枠ずつ。外したい候補のチェックを外してから組み合わせを決めます。",
            "한 경기마다 한 사람당 한 표예요. 가중치와 상관없이 후보는 한 번씩 참가해요. 대진을 섞기 전에 뺄 후보의 체크를 해제하세요.",
          ),
        ),
      );
      const setMenu = pickMenu(
        t("Contenders", "参赛选项组", "候補のセット", "참가 세트"),
        previous?.setId || active().id,
      );
      const count = element("select");
      count.setAttribute("aria-label", t("Voters", "投票人数", "投票人数", "투표 인원"));
      for (let i = 1; i <= 12; i++)
        count.append(new Option(i + t(i === 1 ? " voter" : " voters", " 人投票", "人で投票", "명 투표"), i));
      count.value = previous?.voters || 1;
      const row = element("div", "", "field");
      row.append(setMenu, count);
      const pool = element("div", "", "pool");
      const summary = element("span");
      const controls = element("div", "", "toolbar");
      const checked = () => [...pool.querySelectorAll("input:checked")].map((box) => box.value);
      function totals() {
        summary.textContent = checked().length + t(" playing", " 项参赛", "候補が参加", "개 참가");
      }
      const select = () => picks().find((s) => s.id === setMenu.value);
      function load(takeAll = true) {
        pool.replaceChildren();
        for (const { label } of select().options) {
          const row = element("label"),
            box = element("input");
          box.type = "checkbox";
          box.value = label;
          box.checked = takeAll;
          box.onchange = totals;
          row.append(box, element("span", label));
          pool.append(row);
        }
        totals();
      }
      controls.append(
        summary,
        button(t("All", "全选", "全選択", "전체 선택"), () => load(), "link"),
        button(t("None", "全不选", "全解除", "전체 해제"), () => load(false), "link"),
      );
      setMenu.onchange = () => load();
      load();
      body.append(row, controls, pool);
      foot.append(
        backButton(
          previous ? t("Back", "返回", "戻る", "뒤로") : t("Play", "玩法", "遊ぶ", "놀이"),
          previous ? () => match(previous) : home,
        ),
        startButton(t("Shuffle", "随机配对", "組み合わせ抽選", "대진 섞기"), previous, () => {
          const labels = checked();
          if (labels.length < 2) {
            say(
              t(
                "Keep at least two options.",
                "请至少保留两个选项。",
                "候補は2つ以上残してください。",
                "후보를 2개 이상 남겨 주세요.",
              ),
            );
            return;
          }
          update(
            {
              slot: "knockout",
              setId: select().id,
              name: select().name,
              rev: previous?.rev || 0,
              voters: Number(count.value),
              ballots: [],
              scores: [],
              bracket: bracket.start(labels),
            },
            match,
          );
        }),
      );
    }
    function scoreboard(game) {
      const { labels, votes } = game.bracket;
      if (!votes.length) return;
      const scores = element("details", "", "scoreboard");
      const rows = [];
      votes.forEach((side, index) => {
        const pair = bracket.current({ labels, votes: votes.slice(0, index) });
        const right = game.scores[index],
          left = game.voters - right;
        const line = element("div");
        line.append(
          element(
            "small",
            t("R" + pair.round, pair.round + " 轮", pair.round + "回戦", pair.round + "R") +
              " · " +
              (index + 1),
          ),
          element(side === 0 ? "strong" : "span", pair.left),
          element("b", left + "–" + right),
          element(side === 1 ? "strong" : "span", pair.right),
        );
        if (left === right) line.append(element("small", t("Dial", "转盘", "抽選", "추첨")));
        rows.push(line);
      });
      const last = bracket.current(bracket.undo(game.bracket));
      const right = game.scores.at(-1),
        left = game.voters - right;
      const score = Math.max(left, right) + "–" + Math.min(left, right);
      const summary =
        (votes.at(-1) ? last.right : last.left) +
        (left === right
          ? t(" won on a spin", " 转盘决胜", "が抽選で勝利", " · 추첨 승리")
          : t(" won " + score, " 以 " + score + " 胜出", "が" + score + "で勝利", " · " + score + " 승리"));
      scores.append(element("summary", summary), ...rows);
      body.append(scores);
    }
    function match(game) {
      page(game.name, "cabinet match");
      const pair = bracket.current(game.bracket);
      const total = game.bracket.labels.length;
      const baseline = element("div", "", "console-bar");
      const tree = () => DipTree.draw(game, { page, body, foot, element, button, back: () => match(game) });
      baseline.append(
        button(t("New bracket", "新建比赛", "新しい対戦", "새 대진"), () => setupMatch(game), "link"),
      );
      if (!game.award && (game.ballots.length || game.bracket.votes.length)) {
        baseline.append(
          button(
            t("Undo", "撤销", "戻す", "실행 취소"),
            () => {
              const g = structuredClone(game);
              if (g.ballots.length) g.ballots.pop();
              else {
                g.bracket = bracket.undo(g.bracket);
                g.scores.pop();
              }
              update(g, match);
            },
            "link",
          ),
        );
      }
      resetProgress(game, baseline);
      const box = element("div", "", "stagewrap");
      const deck = element("div", "", "device handheld");
      const screen = element("div", "", "arena");
      deck.append(screen);
      box.append(deck);
      body.append(baseline, box);
      foot.append(backButton(), button(t("Bracket", "对阵图", "対戦表", "대진표"), tree, "tree-button"));
      const played = game.bracket.votes.length;
      const progress = element("progress");
      progress.max = total - 1;
      progress.value = played;
      progress.setAttribute(
        "aria-label",
        t("Matches played", "已完成场次", "終了した試合数", "완료한 경기 수"),
      );
      if (!pair) {
        const result = bracket.winner(game.bracket);
        screen.classList.add("finale");
        screen.append(
          element("small", t("★  CHAMPION  ★", "★  冠军  ★", "★  優勝  ★", "★  우승  ★")),
          DipAlbum.sprite(2, element),
          element("strong", result, [...result].length > 22 ? "long" : ""),
          element(
            "small",
            total +
              t(" contenders · ", " 项参赛 · ", "候補 · ", "개 후보 · ") +
              played +
              t(played === 1 ? " match" : " matches", " 场比赛", "試合", "경기"),
          ),
          progress,
        );
        for (let i = 0; i < 28; i++) {
          const spark = element("i", "", "paper");
          spark.style.cssText =
            "--x:" + ((i * 37) % 100) + "%;--d:" + ((i * 71) % 16) / -8 + "s;--h:" + i * 136 + "deg";
          screen.append(spark);
        }
        scoreboard(game);
        if (game.award)
          foot.append(
            button(t("Rematch", "再赛一轮", "再戦", "재대결"), () => {
              const g = structuredClone(game);
              g.bracket = bracket.start(g.bracket.labels);
              g.scores = [];
              delete g.award;
              update(g, match);
            }),
          );
        const victory = t(
          "\nWinner of " + total + " contenders",
          "\n从 " + total + " 个参赛项中胜出",
          "\n" + total + "候補の頂点に",
          "\n후보 " + total + "개 중 우승",
        );
        const prize = awardButton(game, result + victory, match);
        foot.append(prize);
        const chart = button(t("Tree", "对阵", "対戦表", "대진표"), tree, "duelist left prize");
        const ticket = button(
          game.award
            ? t("Open", "打开", "開く", "열기")
            : canWrite() && !game.practice
              ? t("Keep", "保存", "保存", "저장")
              : t("View", "查看", "見る", "보기"),
          () => prize.click(),
          "duelist right prize",
        );
        deck.append(chart, ticket);
        return;
      }
      const tie = game.ballots.length === game.voters;
      const info =
        pair.remaining === 2
          ? t("Final", "决赛", "決勝", "결승")
          : t(
              "Round " + pair.round,
              "第 " + pair.round + " 轮",
              "第" + pair.round + "回戦",
              pair.round + "라운드",
            );
      const question = tie
        ? t("Tie! Spin to decide.", "平票！转一下定胜负。", "同票！スピンで決着", "동점! 돌려서 결정해요.")
        : t(
            "Voter " + (game.ballots.length + 1) + " of " + game.voters + " · Tap your pick",
            "第 " + (game.ballots.length + 1) + " / " + game.voters + " 位 · 点选投票",
            game.ballots.length + 1 + " / " + game.voters + "人目 · タップで投票",
            game.ballots.length + 1 + " / " + game.voters + "명 · 눌러서 투표",
          );
      const board = element("div", "", "battle");
      const lights = element("div", "", "lights");
      for (let i = 0; i < game.voters; i++)
        lights.append(element("i", "", i < game.ballots.length ? "on" : ""));
      lights.setAttribute(
        "aria-label",
        t(
          game.ballots.length + " of " + game.voters + " votes in",
          "已投 " + game.ballots.length + " / " + game.voters + " 票",
          game.ballots.length + " / " + game.voters + "票",
          "투표 " + game.ballots.length + " / " + game.voters + "표",
        ),
      );
      screen.append(
        element(
          "small",
          info +
            t(
              "  /  Match " + (played + 1) + " of " + (total - 1),
              "  /  第 " + (played + 1) + " / " + (total - 1) + " 场",
              "  /  " + (played + 1) + " / " + (total - 1) + "試合",
              "  /  " + (played + 1) + " / " + (total - 1) + "경기",
            ),
        ),
        progress,
        board,
        lights,
        element("p", question, "question"),
      );
      function advance(g, side) {
        g.scores.push(g.ballots.reduce((a, b) => a + b, 0));
        g.bracket = bracket.vote(g.bracket, side);
        g.ballots = [];
        update(g, match, { side, decided: true, tie });
      }
      const picks = element("div", "", "compact-votes");
      [pair.left, pair.right].forEach((label, side) => {
        function choose() {
          if (tie || busy()) return;
          const g = structuredClone(game);
          g.ballots.push(side);
          const n = g.ballots.reduce((a, b) => a + b, 0);
          if (g.ballots.length === g.voters && n * 2 !== g.voters) advance(g, n * 2 > g.voters ? 1 : 0);
          else update(g, match, { side });
        }
        const key = side ? "B" : "A";
        const option = button(key, choose, "duelist " + (side ? "right" : "left"));
        option.setAttribute(
          "aria-label",
          t(
            "Vote " + key + " for " + label,
            "按 " + key + " 投给" + label,
            key + "で「" + label + "」に投票",
            key + " 투표 · " + label,
          ),
        );
        option.disabled = tie;
        deck.append(option);
        const contender = button("", choose, "fighter side" + side);
        contender.disabled = tie;
        contender.tabIndex = -1;
        contender.append(element("small", key), element("strong", label, [...label].length > 23 ? "long" : ""));
        if (side) board.append(element("i", "VS"));
        board.append(contender);
        const alt = button(key + " · " + label, choose);
        alt.disabled = tie;
        picks.append(alt);
      });
      body.append(
        picks,
        element(
          "p",
          tie
            ? t(
                "Equal votes give each option a 50% chance.",
                "两边票数相同，获胜概率各为 50%。",
                "同票の場合、どちらも勝つ確率は50%です。",
                "동점일 때는 두 후보 모두 이길 확률이 50%예요.",
              )
            : game.voters === 1
              ? t(
                  "Tap a side or press A or B to advance your pick.",
                  "轻点一侧或按 A、B 键，让喜欢的选项晋级。",
                  "どちらかをタップするか、A・Bキーで次に進む候補を選んでください。",
                  "한쪽을 누르거나 A 또는 B 키로 진출할 후보를 고르세요.",
                )
              : t(
                  "Pass the device after each vote. Scores stay hidden until the match ends.",
                  "投完票，把设备传给下一位。这场比赛结束后才公布票数。",
                  "投票したら次の人に端末を渡してください。得票数は試合終了まで非公開です。",
                  "투표한 뒤 기기를 다음 사람에게 넘기세요. 득표수는 경기가 끝나면 공개돼요.",
                ),
          "rules-note",
        ),
      );
      scoreboard(game);
      if (tie)
        foot.append(
          button(
            t("Spin tie-break", "转盘决胜", "抽選で決着", "돌려서 승부"),
            () => advance(structuredClone(game), Math.random() < 0.5 ? 0 : 1),
            "primary",
          ),
        );
    }
    document.addEventListener("keydown", (e) => {
      if (e.repeat || busy() || e.altKey || e.metaKey || e.ctrlKey || !["a", "b"].includes(e.key.toLowerCase()))
        return;
      const key = document.querySelector(
        "#sheet.match[open] .duelist." + (e.key.toLowerCase() === "a" ? "left" : "right"),
      );
      if (key && !key.disabled) {
        e.preventDefault();
        key.click();
      }
    });
    function knockout() {
      if (busy()) return;
      page(t("Knockout", "淘汰赛", "勝ち抜き戦", "토너먼트"), "setup");
      openGame("knockout");
    }
    return { home, knockout, book: album.book };
  }
  globalThis.DipPlay = { make, roll, caption, itinerary };
})();
