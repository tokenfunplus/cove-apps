(() => {
  "use strict";
  const t = (...words) => globalThis.DipLang?.t(...words) ?? words[0];
  const fold = (text) =>
    text
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .replace(/\bvegetarian\b|\bveggies\b/g, "veggie");
  const terms = (text) => [
    ...new Set(
      fold(text)
        .split(/[,;\n\uff0c\u3001]/u)
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ];
  function matches(label, token) {
    // Avoid false positives such as "ham" inside "champagne".
    if (!/^[a-z\d ]+$/.test(token)) return label.includes(token);
    return (" " + label.replace(/[^a-z\d]+/g, " ") + " ").includes(" " + token + " ");
  }
  function prices(label) {
    // Only group thousands when the unit allows that convention.
    const text = label
      .normalize("NFKC")
      .replace(
        /(?<![\d.,])(\d+(?:,\d{3})*)\s*(円|元|원)/gu,
        (_, amount, unit) => ({ 円: "¥", 元: "元", 원: "₩" })[unit] + amount.replaceAll(",", ""),
      )
      .replace(
        /([¥₩]\s*)(\d{1,3}(?:,\d{3})+)(?![,\d.])/gu,
        (_, unit, amount) => unit + amount.replaceAll(",", ""),
      );
    return [...text.matchAll(/([$€£¥₹₩元])\s*(\d+(?:[.,]\d+)?)/gu)].map((match) => {
      const [, currency, amount] = match;
      const tail = text.slice(match.index + match[0].length);
      const uncertain =
        /[.,]\d{3,}$/.test(amount) || /^(?:[.,]\d|\s+\d{3}\b|\s*(?:[-~〜–—+]|から|부터|to\s+\d))/i.test(tail);
      return { currency, value: uncertain ? null : Number(amount.replace(",", ".")) };
    });
  }
  function recommend(options, rules, votes, veto) {
    const need = terms(rules.need),
      skip = terms(rules.avoid),
      boost = terms(rules.prefer);
    const currencySet = new Set(options.flatMap((item) => prices(item.label).map((p) => p.currency)));
    const budget = rules.max !== "" && rules.max != null;
    const spend = Number(rules.max);
    if (budget && (!Number.isFinite(spend) || spend < 0 || currencySet.size > 1))
      throw new Error(
        currencySet.size > 1
          ? t(
              "Use one currency or clear the price limit.",
              "请选择同一种货币，或清空价格上限。",
              "通貨を統一するか、金額の上限を消してください。",
              "통화를 하나로 맞추거나 가격 상한을 지워 주세요.",
            )
          : t(
              "Check your price limit.",
              "请检查价格上限。",
              "金額の上限を確認してください。",
              "가격 상한을 확인해 주세요.",
            ),
      );
    return options.map(({ label, weight }, i) => {
      const text = fold(label);
      const amounts = prices(label);
      const missing = need.find((t) => !matches(text, t));
      const rejected = skip.find((t) => matches(text, t));
      const favorite = boost.find((t) => matches(text, t));
      const reason = veto.has(i)
        ? t("Vetoed", "已否决", "除外済み", "제외됨")
        : rejected
          ? t("Avoid · ", "含排除词 · ", "除外語・", "제외 단어 · ") + rejected
          : missing
            ? t("Missing · ", "缺少 · ", "必須語なし・", "필수 단어 누락 · ") + missing
            : budget && (amounts.length !== 1 || amounts[0].value == null)
              ? t("Check price", "需核对价格", "価格を確認", "가격 확인")
              : budget && amounts[0].value > spend
                ? t("Over budget", "超出预算", "予算オーバー", "예산 초과")
                : "";
      const chances = Math.min(99, (favorite ? weight * 2 : weight) + (votes[i] || 0));
      return { label, weight: chances, reason, favorite, eligible: !reason };
    });
  }
  // No page text, candidate labels, votes, history or prior preferences are
  // passed to Cove. Interpret a single, explicitly supplied brief only.
  function prompt(brief) {
    return [
      t(
        "Read this group's note. Extract their exact words into JSON. Respond with only the completed object.",
        "阅读大家的偏好说明，提取原文中的关键词。请只返回填好的 JSON 对象。",
        "みんなの希望を読み、原文から言葉をそのまま抜き出して JSON に記入してください。完成したオブジェクトだけを返してください。",
        "모임의 요청 사항을 읽고 원문에 나온 단어를 그대로 뽑아 JSON을 채워 주세요. 완성한 객체만 반환하세요.",
      ),
      '{"need":"","avoid":"","prefer":"","max":null}',
      t(
        "need: must have. avoid: must not have. prefer: nice to have. max: maximum price as a number.",
        "need 表示必须包含的内容，avoid 表示要排除的内容，prefer 表示优先考虑的内容，max 表示价格上限，须为数字。",
        "need は必須、avoid は除外、prefer は優先、max は予算の上限を数値で示します。",
        "need는 필수, avoid는 제외, prefer는 선호, max는 최대 가격을 숫자로 표시합니다.",
      ),
      t(
        "Fill all four fields. Keep missing fields empty or null. Use brief keywords copied from the note, separated by commas. Never translate, guess or explain.",
        "保留全部四个字段。原文未提到的内容用空字符串或 null 表示。直接摘录原文中的简短关键词，用英文逗号分隔。不要翻译、猜测或解释。",
        "4項目すべてを記入し、該当がなければ空文字か null にしてください。原文中の短い語をカンマで区切ってください。翻訳、推測、説明は禁止です。",
        "네 필드를 모두 채우되 해당하는 내용이 없으면 빈 문자열이나 null을 쓰세요. 원문의 짧은 핵심어를 쉼표로 구분하세요. 번역하거나 추측하거나 설명하지 마세요.",
      ),
      t("Group note: ", "大家的偏好说明 ", "みんなの希望：", "모임 요청 사항 · ") + JSON.stringify(brief),
    ].join("\n");
  }
  function parseAnswer(response, brief) {
    if (typeof response !== "string" || response.length > 4096) return;
    try {
      const data = JSON.parse(
        response
          .trim()
          .replace(/\\-/g, "-")
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/```$/, ""),
      );
      if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        !["need", "avoid", "prefer", "max"].every((k) => Object.hasOwn(data, k))
      )
        return;
      const result = {};
      for (const k of ["need", "avoid", "prefer"]) {
        const value = data[k] ?? "";
        const list = Array.isArray(value) ? value : [value];
        if (!list.every((t) => typeof t === "string" && !/[\x00-\x1f<>]/.test(t))) return;
        result[k] = list
          .map((t) => t.trim().replace(/[ -]+(?:food|options?)$/i, ""))
          .filter(Boolean)
          .join(", ");
        if (!terms(result[k]).length) result[k] = "";
        if (result[k].length > 90) return;
      }
      if (
        data.max != null &&
        data.max !== "" &&
        (typeof data.max !== "number" || !Number.isFinite(data.max) || data.max < 0 || data.max > 999999)
      )
        return;
      result.max = String(data.max ?? "");
      // A small model can produce valid JSON for an unrelated request.
      // Suggestions must be traceable to the user's own note.
      if (typeof brief === "string") {
        const source = fold(brief);
        const words = [result.need, result.avoid, result.prefer].flatMap(terms);
        if (!words.every((word) => matches(source, word))) return;
        const amounts = [
          ...prices(source).map((p) => p.value),
          ...[...source.matchAll(/\d+(?:[.,]\d+)?/gu)].map((m) => Number(m[0].replace(",", "."))),
        ];
        if (result.max && !amounts.includes(Number(result.max))) return;
      }
      if (Object.values(result).some(Boolean)) return result;
    } catch {
      /* Keep the editable manual filters intact. */
    }
  }
  let pending;
  function cleanup() {
    if (!pending) return;
    const cancel = pending.cancel;
    pending = null;
    if (cancel)
      Promise.resolve()
        .then(() => cove.ai.cancel())
        .catch(() => {});
  }
  function open({ card, button, body, foot, element, say, supports, options, name, back, apply }) {
    card(t("Group picks", "大家来选", "みんなで選ぶ", "함께 고르기"), "party");
    const header = element("div", "", "group-head");
    const heading = element("div");
    const counter = element("output", "", "group-meter");
    counter.setAttribute("aria-live", "polite");
    heading.append(
      element(
        "small",
        t("LUCKY DIP   /   MIXER", "LUCKY DIP   /   偏好投票", "LUCKY DIP   /   投票", "LUCKY DIP   /   투표"),
      ),
      element("strong", name),
    );
    header.append(DipAlbum.sprite(3, element), heading, counter);
    body.append(header);
    const votes = options.map(() => 0),
      veto = new Set();
    const fields = {},
      form = element("div", "", "group-fields");
    let previous;
    const undo = button(
      t("Undo filters", "还原筛选条件", "条件を元に戻す", "필터 실행 취소"),
      () => {
        if (!previous || pending) return;
        for (const [key, value] of Object.entries(previous)) fields[key].value = value;
        previous = null;
        status.textContent = t(
          "Previous filters restored.",
          "已还原之前的筛选条件。",
          "以前の条件に戻しました。",
          "이전 필터로 되돌렸어요.",
        );
        paint();
      },
      "undo-rules",
    );
    for (const [id, label, hint] of [
      [
        "need",
        t("Must include", "必须包含", "必須の語", "꼭 포함할 단어"),
        t("e.g. veggie", "比如素食", "例：野菜", "예: 채소"),
      ],
      [
        "avoid",
        t("Avoid", "排除", "除外する語", "제외할 단어"),
        t("e.g. spicy", "比如辣", "例：辛口", "예: 매운맛"),
      ],
      [
        "prefer",
        t("Prefer · 2×", "偏好 · 权重翻倍", "優先・重み2倍", "선호 · 가중치 2배"),
        t("e.g. pasta", "比如意面", "例：パスタ", "예: 파스타"),
      ],
      [
        "max",
        t("Price limit", "价格上限", "予算の上限", "가격 상한"),
        t("Any price", "不限", "指定なし", "제한 없음"),
      ],
    ]) {
      const holder = element("label", label),
        input = element("input");
      input.placeholder = hint;
      input.id = "rule-" + id;
      input.maxLength = 90;
      input.dir = "auto";
      if (id === "max") {
        input.type = "number";
        input.min = 0;
        input.max = 999999;
        input.step = "any";
        input.inputMode = "decimal";
      }
      fields[id] = input;
      input.oninput = () => {
        paint();
        status.textContent = "";
      };
      holder.append(input);
      form.append(holder);
    }
    const status = element("p", "", "group-status");
    status.setAttribute("role", "status");
    const manualHint = element(
      "p",
      t(
        "Separate keywords with commas. Match all required words and avoid any exclusions. A limit needs one listed price. Confirm details with the venue.",
        "用逗号分隔关键词。选项须包含所有必选词，且不含任何排除词。设定价格上限后，只保留标有单一价格（如 ¥25）的选项。详情请向商家确认。",
        "語はカンマ区切り。必須の語をすべて含み、除外する語を含まない候補が残ります。予算を指定する場合は価格が1つ必要です。詳細はお店にご確認ください。",
        "단어는 쉼표로 구분하세요. 필수 단어를 모두 포함하고 제외 단어가 없는 후보만 남아요. 예산을 설정하면 가격이 하나만 적혀 있어야 해요. 자세한 내용은 매장에 확인하세요.",
      ),
      "help",
    );
    const local = supports("ai.generateLocal"),
      standard = supports("ai.generate");
    const list = element("div", "", "group-choices"),
      guide = element("div", "", "vote-key");
    const info = element("strong", t("Pass it around", "轮流投票", "順番に投票", "돌아가며 투표"));
    const reset = button(
      t("Reset votes", "重置投票", "投票をリセット", "투표 초기화"),
      () => {
        votes.fill(0);
        veto.clear();
        paint();
      },
      "link",
    );
    guide.append(info, reset);
    let rows = [];
    const use = button(
      t("Review pool", "核对选项", "候補を確認", "후보 검토"),
      () => apply(rows.filter((r) => r.eligible).map(({ label, weight }) => ({ label, weight }))),
      "primary",
    );
    use.id = "reviewPool";
    const keys = [];
    options.forEach((item, i) => {
      const card = element("div", "", "ballot");
      const line = element("div"),
        label = element("b", item.label),
        note = element("small");
      label.dir = "auto";
      line.append(label, note);
      const up = button(
        "+1",
        () => {
          votes[i]++;
          paint();
        },
        "vote-up",
      );
      const down = button(
        "−",
        () => {
          votes[i] = Math.max(0, votes[i] - 1);
          paint();
        },
        "vote-down",
      );
      up.setAttribute("aria-label", t("Vote for ", "投票给 ", "投票する：", "투표 · ") + item.label);
      down.setAttribute(
        "aria-label",
        t("Undo vote for ", "撤回投票 · ", "投票を取り消す：", "투표 취소 · ") + item.label,
      );
      const block = button(
        t("Veto", "否决", "除外", "제외"),
        () => {
          if (veto.has(i)) veto.delete(i);
          else veto.add(i);
          paint();
        },
        "veto",
      );
      block.title = item.label;
      card.append(line, down, up, block);
      keys.push({ card, note, up, down, block });
      list.append(card);
    });
    const notice = element("p", "", "group-warning");
    const calc = () => Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, input.value]));
    function paint() {
      let error = "";
      try {
        if (!fields.max.validity.valid)
          throw new Error(
            t(
              "Enter a price from 0 to 999999.",
              "请输入 0 到 999999 之间的价格。",
              "0〜999999 の金額を入力してください。",
              "0~999999 사이의 금액을 입력하세요.",
            ),
          );
        rows = recommend(options, calc(), votes, veto);
      } catch (e) {
        error = e.message;
        rows = [];
      }
      const count = rows.filter((r) => r.eligible).length;
      const total = rows.reduce((sum, r) => sum + (r.eligible ? r.weight : 0), 0);
      keys.forEach(({ card, note, up, down, block }, i) => {
        const row = rows[i];
        card.classList.toggle("out-of-pool", !row?.eligible);
        card.classList.toggle("favored", !!row?.eligible && !!(row.favorite || votes[i]));
        note.textContent = row?.eligible
          ? [
              row.favorite ? t("Preferred", "符合偏好", "優先", "선호") : "",
              votes[i] ? "+" + votes[i] + t(votes[i] === 1 ? " vote" : " votes", " 票", "票", "표") : "",
              t("Weight ", "权重 ", "重み ", "가중치 ") + row.weight,
              percent(row.weight, total),
            ]
              .filter(Boolean)
              .join(" · ")
          : row?.reason || t("Paused", "已暂停", "保留", "보류");
        up.disabled = !row?.eligible || row.weight >= 99;
        down.disabled = !votes[i];
        block.setAttribute("aria-pressed", String(veto.has(i)));
        block.textContent = veto.has(i)
          ? t("Undo", "撤销", "元に戻す", "실행 취소")
          : t("Veto", "否决", "除外", "제외");
      });
      counter.textContent = count + " / " + options.length;
      reset.disabled = !votes.some(Boolean) && !veto.size;
      use.disabled = count < 2 || !!pending;
      notice.textContent =
        error ||
        (count < 2
          ? t(
              "Keep at least two options. Change a filter or undo a veto.",
              "至少保留两个选项。请调整筛选条件或撤销否决。",
              "候補が2つ以上残るように条件を変えるか、除外を取り消してください。",
              "후보가 두 개 이상 남도록 필터를 바꾸거나 제외를 취소하세요.",
            )
          : "");
    }
    if (local || standard) {
      const ai = element("details", "", "group-ai");
      const summary = element(
        "summary",
        t(
          "✦  Sort preferences with Cove",
          "✦  让 Cove 整理大家的偏好",
          "✦  Cove で希望を整理",
          "✦  Cove로 취향 정리",
        ),
      );
      const brief = element("textarea");
      brief.rows = 2;
      brief.maxLength = 350;
      brief.id = "groupBrief";
      brief.setAttribute("aria-label", t("Group preferences", "大家的偏好", "みんなの希望", "모임 취향"));
      brief.placeholder = t(
        "We need veggie options. No spicy food. Prefer pasta. Up to $20.",
        "我们要吃素食，不吃辣，最好有意面，预算不超过 ¥50。",
        "野菜は必須。辛口は避けて、できればパスタ。予算は1,500円まで。",
        "채소는 필수예요. 매운맛은 빼고 파스타면 좋아요. 최대 15,000원.",
      );
      const only = element("input");
      only.type = "checkbox";
      only.checked = local;
      only.id = "groupLocal";
      const switcher = element("label", t("On-device only", "仅用本机模型", "この端末のみ", "이 기기에서만"));
      switcher.prepend(only);
      switcher.hidden = !(local && standard);
      const note = element("p", "", "help");
      const describe = () =>
        (note.textContent = only.checked
          ? t(
              "Use a Cove-managed local model. Only this note goes to the model. The list stays here.",
              "Cove 的本机模型只会收到这段偏好说明，选项清单会保留在这里。",
              "Cove が管理する端末内のモデルにこのメモだけを渡します。候補リストは渡しません。",
              "Cove가 관리하는 기기 내 모델에 이 메모만 전달해요. 후보 목록은 보내지 않아요.",
            )
          : t(
              "Only this note goes to your selected Cove model, which may be online. The list stays here.",
              "你在 Cove 中选择的模型只会收到这段偏好说明，选项清单会保留在这里。该模型可能需要联网。",
              "選択中の Cove モデルにこのメモだけを渡します。オンラインのモデルの場合もあります。候補リストは渡しません。",
              "선택한 Cove 모델에 이 메모만 전달해요. 온라인 모델일 수도 있어요. 후보 목록은 보내지 않아요.",
            ));
      only.onchange = describe;
      describe();
      const make = button(
          t("Suggest filters", "生成筛选条件", "条件を提案", "필터 제안"),
          generate,
          "theme-key",
        ),
        cancel = button(t("Cancel", "取消", "キャンセル", "취소"), () => {
          cleanup();
          setRunning(false);
          status.textContent = t(
            "Canceled. Filters kept.",
            "已取消，原有筛选条件已保留。",
            "キャンセルしました。条件はそのままです。",
            "취소했어요. 필터는 그대로예요.",
          );
        });
      make.id = "suggestGroup";
      cancel.hidden = true;
      const line = element("div", "", "group-model");
      line.append(switcher, make, cancel);
      ai.append(summary, brief, note, line);
      body.append(ai);
      function setRunning(running) {
        form.inert = running;
        undo.disabled = running;
        brief.disabled = only.disabled = make.hidden = running;
        cancel.hidden = !running;
        paint();
      }
      async function generate() {
        const method = only.checked ? "generateLocal" : "generate";
        if (!brief.value.trim()) {
          brief.focus();
          status.textContent = t(
            "Describe your preferences first.",
            "请先写下大家的偏好。",
            "まず希望を入力してください。",
            "먼저 원하는 조건을 적어 주세요.",
          );
          return;
        }
        if (pending || !supports("ai." + method)) {
          status.textContent = t(
            "This model is unavailable. Set filters below.",
            "当前模型不可用，请在下方手动设置筛选条件。",
            "このモデルは利用できません。下で条件を設定してください。",
            "사용할 수 없는 모델이에요. 아래에서 필터를 설정하세요.",
          );
          return;
        }
        const task = { cancel: supports("ai.cancel") };
        pending = task;
        setRunning(true);
        status.textContent = t(
          "Reading the group note…",
          "正在整理大家的偏好…",
          "みんなの希望を整理中…",
          "모임 취향을 정리하는 중…",
        );
        let proposal;
        try {
          const note = brief.value.trim();
          proposal = parseAnswer(await cove.ai[method](prompt(note)), note);
        } catch {
          /* A rejected or unavailable model leaves manual entry available. */
        }
        if (pending !== task || !form.isConnected) return;
        pending = null;
        if (proposal) {
          previous = calc();
          for (const [key, value] of Object.entries(proposal)) fields[key].value = value;
          const gaps = [];
          const source = fold(brief.value);
          if (
            !proposal.avoid &&
            /\b(avoid|no|without|exclude)\b|不要|不吃|不含|排除|避免|除外|避け|抜き|제외|빼고|피하/.test(source)
          )
            gaps.push(t("exclusions", "排除词", "除外する語", "제외 단어"));
          if (!proposal.max && /[$€£¥₹₩]\s*\d|预算|予算|上限|不超过|예산|최대|\d\s*[円元원]/.test(source))
            gaps.push(t("budget", "预算", "予算", "예산"));
          if (!proposal.need && /\b(need|required|must)\b|必须|需要|一定要|必須|必ず|필수|꼭/.test(source))
            gaps.push(t("requirements", "必选词", "必須の語", "필수 단어"));
          status.textContent = gaps.length
            ? t(
                "Proposed filters · Check missing " + gaps.join(" and ") + ".",
                "筛选建议可能漏掉了" + gaps.join("、") + "，请核对。",
                gaps.join("、") + "が抜けていないか確認してください。",
                gaps.join(", ") + " 조건이 빠졌는지 확인해 주세요.",
              )
            : t(
                "Proposed filters · Check before saving.",
                "已生成筛选建议，保存前请核对。",
                "提案された条件です。保存前に確認してください。",
                "추천 필터예요. 저장 전에 확인하세요.",
              );
          status.append(undo);
        } else
          status.textContent =
            only.checked && standard
              ? t(
                  "No local suggestion. Use the filters below or uncheck On-device only to try your selected Cove model.",
                  "本机模型没有给出建议。可手动筛选，或取消勾选“仅用本机模型”，试试你在 Cove 中选择的模型。",
                  "端末内で条件を作れませんでした。下で入力するか、「この端末のみ」をオフにして選択中の Cove モデルを試してください。",
                  "기기 내 모델에서 제안을 받지 못했어요. 아래에서 직접 입력하거나 ‘이 기기에서만’을 끄고 선택한 Cove 모델로 시도하세요.",
                )
              : t(
                  "No usable suggestion. Check AI access in Cove or use the filters below.",
                  "没有可用的建议。请检查 Cove 中的 AI 权限，或在下方手动设置筛选条件。",
                  "条件を作れませんでした。Cove の AI 権限を確認するか、下で入力してください。",
                  "쓸 만한 제안이 없어요. Cove의 AI 권한을 확인하거나 아래에 직접 입력하세요.",
                );
        setRunning(false);
      }
    }
    body.append(status, form, manualHint, notice, guide, list);
    foot.append(button(t("Back", "返回", "戻る", "뒤로"), back), use);
    paint();
  }
  function percent(value, total) {
    if (!value || !total) return "0%";
    const odds = (100 * value) / total;
    if (odds < 0.1) return "<0.1%";
    if (odds > 99.9 && odds < 100) return ">99.9%";
    return Number(odds.toFixed(1)) + "%";
  }
  globalThis.DipGroup = { open, cleanup, recommend, parseAnswer, prompt, percent };
})();
