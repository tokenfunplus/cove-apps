(() => {
  "use strict";
  const t = (...words) => globalThis.DipLang?.t(...words) ?? words[0];
  const sources = [
    ["browserSelection", "cove.browser-selection/1", "acceptBrowserSelection"],
    ["browserTable", "cove.browser-table/1", "acceptBrowserTable"],
  ];
  const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  const clean = (value) =>
    String(value ?? "")
      .replace(/[\s\u0000-\u001f\u007f]+/gu, " ")
      .trim();
  function valid(input, type) {
    if (
      input?.format !== type ||
      typeof input.id !== "string" ||
      !uuid.test(input.id) ||
      typeof input.domain !== "string" ||
      !input.domain.length ||
      input.domain.length > 255
    )
      return false;
    if (type === sources[0][1])
      return typeof input.text === "string" && !!input.text.trim() && input.text.length <= 12000;
    const { headers, rows } = input;
    return (
      Array.isArray(headers) &&
      headers.length > 0 &&
      headers.length <= 12 &&
      headers.every((h) => typeof h === "string") &&
      Array.isArray(rows) &&
      rows.length <= 500 &&
      rows.every(
        (row) =>
          Array.isArray(row) &&
          row.length === headers.length &&
          row.every((cell) => cell === null || typeof cell === "string"),
      ) &&
      new TextEncoder().encode(JSON.stringify({ rows, headers })).length <= 131072
    );
  }
  function make({ supports, store, card, body, foot, button, element, review, close, canWrite, say, deliver }) {
    let current = null;
    const queue = new Map(),
      checking = new Set(),
      acknowledged = new Set();
    async function acknowledge(job) {
      if (checking.has(job.id)) return;
      checking.add(job.id);
      try {
        if (!supports("ui." + job.method) || !(await cove.ui[job.method](job.id))?.ok) throw new Error();
        acknowledged.add(job.id);
      } catch {
        say(
          t(
            "Browser confirmation is pending. A retry will not create another set.",
            "正在等待浏览器确认。重试不会重复创建选项组。",
            "ブラウザの確認待ちです。再試行してもセットは重複しません。",
            "브라우저 확인을 기다리는 중이에요. 다시 시도해도 세트가 중복되지 않아요.",
          ),
          5000,
        );
      } finally {
        checking.delete(job.id);
      }
    }
    async function receive(context) {
      if (context.surface !== "panel" || !canWrite()) return;
      for (const [key, type, method] of sources) {
        const input = context[key];
        if (!input || !supports("ui." + method)) continue;
        if (!valid(input, type)) {
          say(
            t(
              "Could not read the browser list. Choose a smaller selection.",
              "无法读取网页清单，请缩小选取范围再试。",
              "リストを読み取れません。選択範囲を小さくしてください。",
              "브라우저 목록을 읽지 못했어요. 선택 범위를 줄여 주세요.",
            ),
          );
          continue;
        }
        const id = input.id;
        if (current?.id === id || checking.has(id) || queue.has(id) || acknowledged.has(id)) continue;
        checking.add(id);
        try {
          const seen = await store.receipt(id);
          const job = { id, method, input };
          if (seen) {
            checking.delete(id);
            await acknowledge(job);
          } else {
            queue.set(id, job);
            deliver();
          }
        } catch {
          say(
            t(
              "Unable to check previous imports. Reopen the browser panel.",
              "无法核对导入记录，请重新打开浏览器侧栏。",
              "以前の取り込みを確認できません。ブラウザのパネルを開き直してください。",
              "가져온 기록을 확인할 수 없어요. 브라우저 패널을 다시 열어 주세요.",
            ),
          );
        } finally {
          checking.delete(id);
        }
      }
    }
    // A confirmed save claims the UUID inside the recipe transaction. On
    // cancellation only the receipt is retained, never the selected page text.
    function finish(saved) {
      if (!current) return;
      const job = current;
      current = null;
      if (saved) return acknowledge(job);
      checking.add(job.id);
      store
        .dismiss(job.id)
        .then(() => {
          checking.delete(job.id);
          acknowledge(job);
        })
        .catch(() => {
          checking.delete(job.id);
          say(
            t(
              "The list was not saved. Ask Cove may offer it again.",
              "未保存这份清单。Ask Cove 可能会再次提示导入。",
              "リストは保存されていません。Ask Cove に再び表示される場合があります。",
              "목록이 저장되지 않았어요. Ask Cove에 다시 표시될 수 있어요.",
            ),
          );
        });
    }
    function present() {
      if (!queue.size || current) return false;
      current = queue.values().next().value;
      queue.delete(current.id);
      const { input } = current;
      if (input.format === sources[0][1]) {
        review({
          name: t("Web picks", "网页精选", "ウェブの候補", "웹 후보"),
          source: t("Web selection", "网页选段", "ウェブの選択範囲", "웹에서 선택한 내용"),
          domain: input.domain,
          text: input.text,
          options: DipEngine.parse(input.text),
        });
      } else table(input);
      return true;
    }

    function table({ headers, rows, domain }) {
      card(t("Web table", "网页表格", "ウェブの表", "웹 표"), "web-table");
      body.append(
        element(
          "p",
          clean(domain) +
            " · " +
            rows.length +
            t(
              " rows. Choose the columns and rows to keep. Only the edited options will be saved.",
              " 行。请选择要保留的列和行。只会保存你确认后的选项。",
              "行。残す列と行を選んでください。編集した候補だけが保存されます。",
              "행입니다. 남길 열과 행을 선택하세요. 편집한 후보만 저장돼요.",
            ),
          "help",
        ),
      );
      function column(label, optional = false) {
        const input = element("select");
        input.setAttribute("aria-label", label);
        if (optional) input.append(new Option(t("None", "无", "なし", "없음"), "-1"));
        headers.forEach((h, i) => {
          const title =
            clean(h) || t("Column " + (i + 1), "第 " + (i + 1) + " 列", i + 1 + "列目", i + 1 + "열");
          input.append(new Option(title, i));
        });
        const field = element("label", label);
        field.append(input);
        body.append(field);
        return input;
      }
      const main = column(t("Name column", "名称列", "名前の列", "이름 열")),
        extra = column(t("Add detail", "附加信息列", "詳細を追加", "세부 정보 추가"), true);
      const search = element("input");
      search.setAttribute("aria-label", t("Filter rows", "筛选行", "行を絞り込む", "행 필터"));
      search.placeholder = t(
        "Filter by any column",
        "在所有列中搜索",
        "すべての列から検索",
        "모든 열에서 검색",
      );
      search.type = "search";
      const list = element("div", "", "pool");
      const count = element("span");
      const tools = element("div", "", "toolbar");
      const selected = new Set();
      const clear = button(
        t("Clear", "清空", "クリア", "지우기"),
        () => {
          selected.clear();
          paint();
        },
        "link",
      );
      const all = button(
        t("Pick visible", "选中可见行", "表示分を選択", "보이는 행 선택"),
        () => {
          selected.clear();
          for (const i of indexes().slice(0, 48)) selected.add(i);
          paint();
        },
        "link",
      );
      tools.append(count, all, clear);
      body.append(search, tools, list);
      const label = (i) =>
        [
          clean(rows[i][Number(main.value)]),
          main.value !== extra.value ? clean(rows[i][Number(extra.value)]) : "",
        ]
          .filter(Boolean)
          .join(" · ");
      const indexes = () =>
        rows
          .map((_, i) => i)
          .filter(
            (i) =>
              clean(rows[i][Number(main.value)]) &&
              rows[i].some((cell) => clean(cell).toLowerCase().includes(search.value.trim().toLowerCase())),
          );
      const next = button(
        t("Review set", "核对选项", "セットの確認", "세트 검토"),
        () => {
          const options = [...selected].sort((a, b) => a - b).map((i) => ({ label: label(i), weight: 1 }));
          review({
            name: t("Table picks", "表格精选", "表の候補", "표에서 고른 후보"),
            domain,
            source: t("Web table", "网页表格", "ウェブの表", "웹 표"),
            options,
          });
        },
        "primary",
      );
      foot.append(button(t("Cancel", "取消", "キャンセル", "취소"), close, "link"), next);
      function totals() {
        count.textContent = selected.size + " / 48";
        next.disabled = selected.size < 2;
      }
      function paint() {
        list.replaceChildren();
        for (const i of indexes()) {
          const row = element("label");
          const check = element("input");
          check.type = "checkbox";
          check.checked = selected.has(i);
          check.onchange = () => {
            if (check.checked && selected.size >= 48) {
              check.checked = false;
              say(
                t(
                  "Choose up to 48 rows.",
                  "最多选择 48 行。",
                  "48行まで選べます。",
                  "최대 48행까지 선택하세요.",
                ),
              );
              return;
            }
            if (check.checked) selected.add(i);
            else selected.delete(i);
            totals();
          };
          row.append(check, element("span", label(i)));
          list.append(row);
        }
        if (!list.childElementCount)
          list.append(
            element(
              "p",
              t(
                "No matching names in this column.",
                "这一列中没有匹配的名称。",
                "この列に該当する名前がありません。",
                "이 열에 일치하는 이름이 없어요.",
              ),
              "help",
            ),
          );
        totals();
      }
      // Filtering starts a new visible subset, so hidden rows never slip into a save.
      search.oninput = main.onchange = () => all.click();
      extra.onchange = paint;
      all.click();
    }
    return {
      receive,
      finish,
      present,
      get id() {
        return current?.id;
      },
    };
  }
  globalThis.DipInbox = { make, valid };
})();
