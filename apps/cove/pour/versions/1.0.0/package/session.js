"use strict";
((P) => {
  const { esc: h, label, t, copy, uid, icon } = PourUI,
    { button: b, $ } = P;
  const store = PourStore;
  let queue = Promise.resolve(),
    saved = null,
    version = "",
    pending = 0,
    hold = null;
  P.sync = (items) => {
    P.snapshot = Object.fromEntries(items.filter((r) => r.id !== "preferences").map((r) => [r.id, r]));
    saved = P.snapshot.running || null;
  };
  P.remaining = (r, now = Date.now()) =>
    Math.floor((r.ms + (r.since === null ? 0 : Math.max(0, now - r.since))) / 1000);
  const active = () => saved?.recipe && !P.db.brews.some((r) => r.id === saved.sessionKey);
  P.mayStart = () => {
    if (active() && !pending) {
      P.banner();
      P.notify(t("Resume or discard the open timer first.", "先继续或放弃进行中的计时。"));
      return false;
    }
    return true;
  };
  const enqueue = (fn) => {
    pending++;
    queue = queue
      .then(fn)
      .catch((error) => {
        const message =
          error.name === "PourConflict"
            ? t("Timer changed elsewhere. Reload before continuing.", "其他设备已更改计时，请刷新核对。")
            : t("Timer is running locally. Recovery unavailable.", "正在本页计时，暂时无法恢复进度。");
        P.notify(message);
        if (P.clock()) P.clock().unsaved = true;
      })
      .finally(() => {
        pending--;
        P.requestRefresh();
      });
  };
  P.checkpoint = () => {
    const timer = P.clock();
    if (!timer || !P.editable()) return;
    const { phase, phaseStart, ms, since, sessionKey } = timer;
    const data = {
      id: "running",
      recipe: copy(P.current()),
      phase,
      phaseStart: [...phaseStart],
      ms,
      since,
      sessionKey,
      changed: Date.now(),
    };
    enqueue(async () => {
      const before = saved;
      await store.put("settings", data, before);
      saved = data;
      P.snapshot.running = data;
    });
  };
  function forget() {
    const expected = saved;
    if (!expected) return;
    const done = { id: "running", closed: Date.now() };
    return store.put("settings", done, expected).then(() => {
      saved = done;
      P.snapshot.running = done;
      P.requestRefresh();
    });
  }
  P.stop = () => {
    cancelHold();
    P.silence?.();
    const id = P.clock().sessionKey;
    enqueue(async () => {
      if (saved?.sessionKey === id && P.editable()) await forget();
    });
  };
  P.on("continue", () => {
    if (active()) {
      const v = copy(saved);
      delete v.recipe;
      P.resume({ ...v, recipe: saved.recipe });
    }
  });
  P.on("forget", () =>
    P.popup(
      t("Discard this timer?", "放弃本次计时？"),
      t(
        "The saved timer will also close on your paired device. Your journal stays unchanged.",
        "配对设备也将结束这次计时，已有日记会保留。",
      ),
      b("discard-timer", t("Discard", "放弃"), "close", "danger"),
    ),
  );
  P.on("discard-timer", async () => {
    await forget();
    P.modal.close();
    P.banner();
  });
  P.on("handoff", async () => {
    if (!window.cove)
      return P.popup(
        t("Device handoff", "设备接力"),
        t(
          "Install Pour in Cove and pair a phone with editing enabled to share a recipe or resume a timer.",
          "请在 Cove 中安装 Pour 并配对开启编辑权限的手机，就可以传递配方或接续计时。",
        ),
      );
    if (!P.editable()) throw Error(P.readOnly());
    const offer = {
      id: "handoff",
      recipe: copy(P.current()),
      date: new Date().toISOString(),
      nonce: uid(),
      source: P.ctx().phone ? "phone" : "mac",
    };
    await store.put("settings", offer, P.snapshot.handoff || null);
    P.snapshot.handoff = offer;
    P.notify(
      t(
        "On your paired device, open this copy of Pour and select Load recipe.",
        "请在配对设备打开同一份 Pour，选择「载入配方」。",
      ),
    );
    P.banner();
  });
  P.on("receive", () => P.use(P.snapshot.handoff.recipe));
  P.on("clear-offer", async () => {
    const done = { id: "handoff", closed: Date.now() };
    await store.put("settings", done, P.snapshot.handoff);
    P.snapshot.handoff = done;
    P.banner();
  });
  P.banner = () => {
    const root = $(".p-resume");
    if (!root || P.clock()) return;
    const offer = P.snapshot.handoff;
    root.innerHTML =
      (active()
        ? `<div class="p-strip"><b>${h(label(saved.recipe.name))} · ${PourCore.fmtTime(P.remaining(saved))} · ${saved.since == null ? t("Paused", "已暂停") : t("In progress", "进行中")}</b>${b("continue", t("Resume timer", "恢复计时"), "play", "primary small")}${P.editable() ? b("forget", t("Discard", "放弃"), "close", "plain") : ""}</div>`
        : "") +
      (offer?.recipe
        ? `<div class="p-strip">${icon("share")} ${h(offer.recipe.bean || label(offer.recipe.name))} · ${offer.recipe.dose} g ${b("receive", t("Load recipe", "载入配方"), "recipes")}${P.editable() ? b("clear-offer", t("Dismiss", "收起"), "close", "plain") : ""}</div>`
        : "") +
      (P.editable() ? "" : `<small>${P.readOnly()}</small>`);
  };
  P.ready = () => {
    const watch = async () => {
      if (document.hidden) return;
      P.reminders();
      if (active() && !P.clock() && !P.modal.open) {
        const title = $(".p-resume .p-strip:first-child b");
        if (title)
          title.textContent =
            label(saved.recipe.name) +
            " · " +
            PourCore.fmtTime(P.remaining(saved)) +
            " · " +
            (saved.since == null ? t("Paused", "已暂停") : t("In progress", "进行中"));
      }
      if (!P.supports("sql.dataVersion")) return;
      try {
        const next = await cove.sql.dataVersion();
        if (next !== version) {
          version = next;
          P.requestRefresh();
        }
      } catch {}
    };
    let connected = P.ctx().connected,
      editable = P.editable();
    window.cove?.ui?.onContextChange?.(() => {
      if (connected !== P.ctx().connected || editable !== P.editable()) {
        connected = P.ctx().connected;
        editable = P.editable();
        P.requestRefresh();
        if (P.clock()) P.renderTimer();
        else P.banner();
      }
    });
    watch();
    setInterval(watch, 4000);
    setInterval(() => {
      if (!document.hidden && P.page() === "brew" && !P.clock() && !P.modal.open) {
        const art = $(".p-hero .print-scene");
        if (
          art &&
          (!art.classList.contains("moment-" + P.scene()) ||
            !$(".hero-lower .eyebrow").textContent.includes(P.day().replaceAll("-", ".")))
        )
          P.render();
      }
    }, 60000);
  };
  P.blocked = (el) =>
    !!(P.clock()?.locked && ["finish", "stop", "pause", "prev-cue", "next-cue"].includes(el.dataset.act));
  function cancelHold() {
    if (hold) {
      clearTimeout(hold);
      hold = null;
    }
  }
  P.on("lock", () => {
    P.clock().locked = !P.clock().locked;
    P.renderTimer();
  });
  P.mountTimer = () => {
    const timer = P.clock();
    const root = $(".session");
    root.insertAdjacentHTML(
      "afterbegin",
      `<div class="p-session-tools">
 ${b("lock", timer.locked ? t("Unlock", "解除防误触") : t("Lock", "防误触"), "", "small", `aria-pressed="${!!timer.locked}"`)}
 ${P.voiceButton?.() || ""}
 ${!P.editable() ? `<small>${P.readOnly()}</small>` : ""}</div>`,
    );
    $(".live").insertAdjacentHTML(
      "beforebegin",
      `<div class="pour-track"><div class="pour-visual"></div><div><strong id="p-target"></strong><div id="p-speed"></div><progress id="p-bar" max="1"></progress></div></div>`,
    );
    if (timer.locked) {
      for (const el of root.querySelectorAll(
        "[data-act=stop],[data-act=pause],[data-act=next-cue],[data-act=prev-cue]",
      ))
        el.disabled = true;
      for (const el of root.querySelectorAll("[data-act=finish]")) {
        el.textContent = t("Hold 1.2 s to finish", "长按 1.2 秒完成");
        const begin = (e) => {
          if (hold || e.repeat) return;
          el.classList.add("p-hold");
          hold = setTimeout(() => {
            hold = null;
            if (el.isConnected && P.clock() === timer) {
              timer.locked = false;
              P.finish();
            }
          }, 1200);
        };
        const end = () => {
          cancelHold();
          el.classList.remove("p-hold");
        };
        el.onpointerdown = begin;
        el.onpointerleave = el.onpointerup = el.onpointercancel = el.onblur = end;
        el.onkeydown = (e) => {
          if (["Enter", " "].includes(e.key)) begin(e);
        };
        el.onkeyup = end;
      }
    }
    root.classList.toggle("frozen", timer.since === null);
  };
  P.frame = (r, sec) => {
    const i = r.stages.filter((s) => s.at <= sec).length - 1,
      stage = r.stages[i],
      next = r.stages[i + 1];
    if (!stage) return null;
    const total = r.stages.slice(0, i + 1).reduce((n, s) => n + s.water, 0);
    const span = (next?.at ?? r.duration) - stage.at;
    const seconds = Math.max(
      1,
      Math.min(span, Math.round(stage.water / 5), i === 0 && r.count > 1 ? 10 : 90),
    );
    const progress = Math.max(0, Math.min(1, (sec - stage.at) / seconds));
    return {
      i,
      total,
      next,
      stage,
      progress,
      target: Math.round(total - stage.water * (1 - progress)),
      remaining: (next?.at ?? r.duration) - sec,
    };
  };
  P.updateTimer = (sec) => {
    const clock = P.clock(),
      r = P.current(),
      manual = PourMethods.observed(r),
      f = manual ? null : P.frame(r, sec);
    const phase = manual ? clock.phase : f?.i;
    const type = manual
      ? P.methodMotion(r.method, phase)
      : !f
        ? "spiral"
        : f.progress === 1
          ? "drain"
          : !f.i && r.count > 1
            ? "bloom"
            : "spiral";
    if (clock.motion !== type || !$(".pour-visual svg")) {
      $(".pour-visual").innerHTML = P.waterArt(type);
      clock.motion = type;
    }
    const title = $("#p-target"),
      speed = $("#p-speed"),
      bar = $("#p-bar");
    if (f) {
      title.textContent = t("Scale · ", "秤上目标 · ") + f.total + " g";
      speed.textContent =
        f.progress < 1
          ? t("Guide now ≈ ", "参考进度 ≈ ") + f.target + " g"
          : f.next
            ? t("Wait for the next pour", "等待下一段注水")
            : t("Let the coffee drain", "等待滴滤");
      bar.max = r.water;
      bar.value = f.target;
      const imminent = f.next && f.remaining <= 5 && clock.since !== null;
      $(".pour-track").classList.toggle("urgent", !!imminent);
      if (imminent && clock.warned !== phase) {
        clock.warned = phase;
        P.cue?.(
          t(
            "In " + f.remaining + " seconds, pour to " + (f.total + f.next.water) + " grams",
            f.remaining + "秒后注水至" + (f.total + f.next.water) + "克",
          ),
        );
      }
    } else {
      title.textContent = manual
        ? t("Step ", "第 ") + (phase + 1) + " / " + PourMethods.profile(r).steps.length
        : t("Free pour", "自由注水");
      speed.textContent = manual
        ? t("Follow the visual cues", "根据实际水流前进")
        : t("No timed stages", "无分段时间表");
      bar.value = manual ? (phase + 1) / PourMethods.profile(r).steps.length : Math.min(1, sec / r.duration);
    }
    if (clock.since !== null && clock.spoken !== phase) {
      clock.spoken = phase;
      P.cue?.(P.instruction());
    }
  };
  P.instruction = () => {
    const r = P.current(),
      clock = P.clock(),
      s = P.elapsed();
    if (PourMethods.observed(r)) {
      const step = PourMethods.profile(r).steps[clock.phase];
      return t(step[0], step[1]);
    }
    const f = P.frame(r, s);
    if (!f) return t("Brew at your own pace", "按自己的节奏冲煮");
    return f.progress === 1
      ? t("Wait for drawdown", "等待滴滤")
      : t("Pour to " + f.total + " grams", "注水至" + f.total + "克");
  };
})(PourAtelier);

// Host speech is opt-in for each session. Never trigger a permission dialog on a timer.
((P) => {
  const { t } = PourUI;
  let voice = false;
  const host = () => P.supports("speech.speak"),
    auto = () => P.supports("speech.setAutoplay");
  const browser = () => !host() && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const caption = () =>
    voice
      ? t("Stop voice", "关闭播报")
      : host() && !auto()
        ? t("Read step", "朗读本段")
        : t("Voice", "语音引导");
  P.voiceButton = () =>
    host() || browser() ? P.button("speak", caption(), "", "small", `aria-pressed="${voice}"`) : "";
  const update = () => {
    const el = P.$("[data-p=speak]");
    if (el) {
      el.textContent = caption();
      el.setAttribute("aria-pressed", voice);
    }
  };
  P.silence = () => {
    if (voice) {
      if (host()) void cove.speech.stop().catch(() => {});
      else if (browser()) speechSynthesis.cancel();
    }
    voice = false;
    update();
  };
  P.cue = async (text, once = false) => {
    if ((!voice && !once) || !P.clock() || document.hidden) return;
    try {
      const language = t("en-US", "zh-CN");
      if (host()) {
        const result = await cove.speech.speak({
          text,
          language,
          ...(once ? {} : { controls: "app", autoplay: true }),
        });
        if (!result?.started) throw Error();
      } else if (browser()) {
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = speechSynthesis.getVoices().filter((x) => x.localService);
        const local =
          voices.find((x) => x.lang.replace("_", "-").toLowerCase() === language.toLowerCase()) ||
          voices.find((x) => x.lang.startsWith(language.slice(0, 2)));
        if (!local) throw Error();
        utterance.voice = local;
        utterance.lang = language;
        utterance.onerror = (e) => {
          if (!["canceled", "interrupted"].includes(e.error)) {
            P.silence();
            P.notify(t("Check device voices.", "请检查设备语音。"));
          }
        };
        speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
      }
    } catch {
      P.silence();
      P.notify(t("Voice unavailable. Follow the on-screen targets.", "语音暂不可用，请参考屏幕目标。"));
    }
  };
  P.on("speak", async () => {
    const timer = P.clock();
    if (!timer) return;
    if (voice) {
      P.silence();
      if (auto()) await cove.speech.setAutoplay({ enabled: false });
      return;
    }
    if (host() && !auto()) return P.cue(P.instruction(), true);
    if (host() && !P.ctx().speechAutoplay && !(await cove.speech.setAutoplay({ enabled: true }))?.enabled)
      return;
    if (P.clock() !== timer) return;
    voice = true;
    update();
    await P.cue(P.instruction());
  });
  if (browser()) speechSynthesis.getVoices();
})(PourAtelier);
