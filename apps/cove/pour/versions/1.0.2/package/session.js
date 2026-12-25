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
      P.refreshVoice?.();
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
    P.bindVoice?.();
    $(".live").insertAdjacentHTML(
      "beforebegin",
      `<div class="pour-track"><div class="pour-visual"></div><div><strong id="p-target"></strong><div id="p-speed"></div>${PourUI.meter(1, 0, `id="p-bar" aria-labelledby="p-target"`)}</div></div>`,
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
      bar.setAttribute("aria-valuemax", r.water);
      bar.setAttribute("aria-valuenow", f.target);
      const imminent = f.next && f.remaining <= 5 && clock.since !== null;
      $(".pour-track").classList.toggle("urgent", !!imminent);
      if (imminent && clock.warned !== phase) {
        clock.warned = phase;
        P.cue?.(
          t(
            "In " + f.remaining + " seconds, pour to " + (f.total + f.next.water) + " grams",
            f.remaining + "秒后注水至" + (f.total + f.next.water) + "克",
            f.remaining + "秒後、" + (f.total + f.next.water) + "グラムまで注ぎます。",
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
      bar.setAttribute(
        "aria-valuenow",
        manual ? (phase + 1) / PourMethods.profile(r).steps.length : Math.min(1, sec / r.duration),
      );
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
      : t("Pour to " + f.total + " grams", "注水至" + f.total + "克", f.total + "グラムまで注いでください。");
  };
})(PourAtelier);

// Narration is opt-in. A new phase invalidates any previous synthesis.
((P) => {
  const { t, language, esc } = PourUI;
  let enabled = false,
    active = false,
    generation = 0,
    pending = false,
    selected,
    lastOptions,
    playback,
    voiceLanguage,
    stopTask;
  const supports = (method) =>
    P.supports("speech." + method) && typeof window.cove?.speech?.[method] === "function";
  const managed = () => supports("read") && P.ctx().speechNarrationAvailable === true;
  const device = () => supports("speak");
  const browser = () => !device() && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const choices = () => {
    const rows = [];
    if (managed()) {
      rows.push(["local", t("Cove local model", "Cove 本地模型", "Cove ローカルモデル")]);
      for (const { id, model, voice, languages } of P.ctx().speechRoles || []) {
        if (languages?.includes(language()))
          rows.push(["role:" + id, model + " · " + voice + " (" + id + ")"]);
      }
    }
    if (device() || browser()) rows.push(["device", t("Device voice", "设备系统语音", "端末の音声")]);
    return rows;
  };
  const pref = () => "voice_" + language();
  function engine() {
    const rows = choices();
    const key = (voiceLanguage === language() && selected) || P.settings?.[pref()];
    return rows.some(([v]) => v === key) ? key : rows[0]?.[0];
  }
  const manual = () => (engine() !== "device" || device()) && !supports("setAutoplay");
  const caption = () =>
    enabled || active
      ? t("Stop voice", "关闭播报", "音声を停止")
      : manual()
        ? t("Read step", "朗读本段", "手順を読み上げる")
        : t("Voice", "语音引导", "音声ガイド");
  const help = () =>
    t(
      "For local narration, install a compatible voice model in Cove settings on your Mac.",
      "本地播报需在 Mac 上的 Cove 设置中安装支持当前语言的语音模型。",
      "ローカル音声を使うには、MacのCove設定で対応する音声モデルをインストールしてください。",
    );
  function status() {
    const { speechPlayback: state, speechVoice: v } = P.ctx();
    if (pending) return t("Waiting for permission", "等待授权", "許可を待っています");
    if (active && state === "preparing") return t("Preparing voice…", "正在合成语音…", "音声を準備中…");
    if (active && state === "playing" && v && playback !== "device") return v.model + " · " + v.voice;
    return !managed() && !P.ctx().phone && window.cove
      ? t(
          "Open the installed Pour app in Cove on your Mac for local models.",
          "要使用本地模型，请在 Mac 的 Cove 中打开已安装的 Pour。",
          "ローカルモデルはMacのCoveにインストールしたPourで使用できます。",
        )
      : "";
  }
  const selector = (rows) =>
    P.choices(
      rows,
      engine(),
      `aria-label="${t("Voice source", "播报声源", "音声の選択")}" id="voice-source"`,
    );
  P.voiceSetup = () => {
    if (!managed() || !supports("setAutoplay")) return "";
    const rows = choices();
    lastOptions = JSON.stringify(rows);
    return `<div class="voice-setup"><label>${PourUI.toggle(false, 'id="voice-armed"')}${t("Voice guidance", "语音引导", "音声ガイド")}</label>${selector(rows)}
      <pour-fold class="voice-help"><button type="button" class="pc-summary" aria-expanded="false">${t("Choose a local voice", "如何指定本地声线", "ローカル音声の設定")}</button>
      <p>${t("Install a compatible speech model in Cove settings under On this Mac. To pick a specific voice, add a role in Pour’s app settings and bind its speech model and voice. Only roles for the current language appear here.", "在 Mac 的 Cove 设置中进入「On this Mac」，安装支持当前语言的语音模型。要指定声线，可在 Pour 应用设置里添加角色并绑定语音模型和声线。这里仅列出支持当前语言的角色。", "MacのCove設定で「On this Mac」から対応する音声モデルをインストールします。声を指定するには、Pourのアプリ設定で役割を追加し、音声モデルと声を割り当てます。現在の言語に対応する役割だけが表示されます。")}</p></pour-fold></div>`;
  };
  // The clock must start after the user has finished reviewing the autoplay request.
  P.startWithVoice = async () => {
    const armed = P.$("#voice-armed");
    if (!PourUI.checked(armed)) return P.begin();
    if (pending) return;
    const name = engine();
    pending = true;
    try {
      if (!P.ctx().speechAutoplay && !(await cove.speech.setAutoplay({ enabled: true }))?.enabled) {
        PourUI.checked(armed, false);
        P.notify(
          t(
            "Voice is off. Start again to brew silently.",
            "未开启语音。再次点击开始可静音冲煮。",
            "音声はオフです。もう一度押すと音声なしで開始します。",
          ),
        );
        return;
      }
      if (armed.isConnected && PourUI.checked(armed) && engine() === name && !P.clock()) {
        enabled = true;
        P.begin();
      }
    } finally {
      pending = false;
      if (!P.clock()) enabled = false;
      update();
    }
  };
  P.voiceButton = () => {
    const rows = choices();
    lastOptions = JSON.stringify(rows);

    return `<div class="voice-picker">${rows.length ? `${selector(rows)}${P.button("speak", caption(), "", "small", `aria-pressed="${enabled || active}"`)}` : ""}</div><small role="status" id="voice-status">${esc(rows.length ? status() : help())}</small>`;
  };
  P.bindVoice = () => {
    const select = P.$("#voice-source");
    if (select)
      select.onchange = async () => {
        P.silence();
        selected = select.value;
        voiceLanguage = language();
        if (P.editable())
          try {
            await P.savePreferences({ [pref()]: selected });
          } catch (e) {
            P.error(e);
          }
      };
  };
  function update() {
    const btn = P.$("[data-p=speak]"),
      note = P.$("#voice-status");
    if (btn) {
      btn.textContent = caption();
      btn.setAttribute("aria-pressed", String(enabled || active));
      btn.disabled = pending;
    }
    if (note) note.textContent = status();
  }
  function halt() {
    if (active) {
      active = false;
      if (playback === "device" && browser()) window.speechSynthesis.cancel();
      else if (typeof window.cove?.speech?.stop === "function") {
        stopTask = Promise.resolve(cove.speech.stop()).catch(() => {});
      }
    }
  }
  P.silence = () => {
    ++generation;
    enabled = pending = false;
    halt();
    update();
  };
  function fail() {
    const local = playback !== "device";
    P.silence();
    P.notify(
      local ? help() : t("Check device voices.", "请检查设备语音。", "端末の音声を確認してください。"),
    );
  }
  P.refreshVoice = () => {
    if (!P.clock()) {
      const setup = P.$(".voice-setup");
      if (setup && JSON.stringify(choices()) !== lastOptions) {
        const oldKey = P.$("#voice-source")?.value;
        const armed = PourUI.checked(P.$("#voice-armed"));
        setup.outerHTML = P.voiceSetup();
        P.bindVoice();
        if (armed && oldKey === engine() && P.$("#voice-armed")) PourUI.checked(P.$("#voice-armed"), true);
      }
      return;
    }
    const { speechPlayback: state, speechAutoplay: approved } = P.ctx();
    if (enabled && approved === false && supports("setAutoplay")) P.silence();
    if (active && state === "failed") return fail();
    if (active && state === "idle") active = false;
    if (JSON.stringify(choices()) !== lastOptions && P.$(".voice-picker")) {
      if ((active || enabled) && playback !== engine()) P.silence();
      P.$("#voice-status")?.remove();
      P.$(".voice-picker").outerHTML = P.voiceButton();
      P.bindVoice();
    }
    update();
  };
  P.cue = async (text, once = false) => {
    if ((!enabled && !once) || !P.clock() || document.hidden) return;
    const current = ++generation;
    try {
      halt();
      if (stopTask) await stopTask;
      if (generation !== current || !P.clock() || document.hidden) return;
      playback = engine();
      if (!playback) throw Error();
      active = true;
      const locale = t("en-US", "zh-CN", "ja-JP");
      const opts = once ? {} : { controls: "app", autoplay: true };
      if (playback !== "device") {
        const role = playback.startsWith("role:") ? { role: playback.slice(5) } : {};
        const result = await cove.speech.read({ text, language: language(), ...role, ...opts });
        if (!result?.accepted) throw Error();
      } else if (device()) {
        if (!(await cove.speech.speak({ text, language: locale, ...opts }))?.started) throw Error();
      } else {
        const voices = speechSynthesis.getVoices().filter((x) => x.localService);
        const local =
          voices.find((x) => x.lang.replace("_", "-").toLowerCase() === locale.toLowerCase()) ||
          voices.find((x) => x.lang.split(/[-_]/)[0] === language());
        if (!local) throw Error();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = local;
        utterance.lang = locale;
        utterance.onend = () => {
          if (current === generation) active = false;
        };
        utterance.onerror = (e) => {
          if (current === generation && !["canceled", "interrupted"].includes(e.error)) fail();
        };
        speechSynthesis.speak(utterance);
      }
      if (generation === current) update();
    } catch {
      if (generation === current) fail();
    }
  };
  P.on("speak", async () => {
    const clock = P.clock();
    if (!clock || pending) return;
    if (enabled || active) {
      const revoke = enabled && supports("setAutoplay");
      P.silence();
      if (revoke) await cove.speech.setAutoplay({ enabled: false });
      return;
    }
    if (manual()) return P.cue(P.instruction(), true);
    const index = ++generation;
    if ((engine() !== "device" || device()) && !P.ctx().speechAutoplay) {
      pending = true;
      update();
      try {
        if (!(await cove.speech.setAutoplay({ enabled: true }))?.enabled) return;
      } finally {
        if (generation === index) {
          pending = false;
          update();
        }
      }
    }
    if (index !== generation || P.clock() !== clock) return;
    enabled = true;
    update();
    await P.cue(P.instruction());
  });
  if (browser()) speechSynthesis.getVoices();
})(PourAtelier);
