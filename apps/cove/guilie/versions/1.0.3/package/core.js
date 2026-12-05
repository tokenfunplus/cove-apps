/* Candidate fields always retain the exact source passage for review. */
const Guilie = (() => {
  const namePattern =
    /^(?:姓名\s*[：:]\s*)?([\p{Script=Han}\p{L}][\p{L} ·.’'-]{0,30}?)(?:\s*[：:|｜，,、]\s*|\s+(?=\d+\s*(?:人|位)))/u;
  const validName = (s) =>
    s &&
    !/^(?:我|我们|报名|人数|场次|大家|时间|周六|周日|备注|共计|合计|下午|上午|下午场|上午场)$/.test(
      s,
    );
  const numPattern =
    /(?<![0-9０-９])([0-9０-９]{1,3}|[一二两三四五六七八九十]{1,3})\s*(?:个\s*人|人|位|名)/;
  function number(raw) {
    raw = raw.normalize("NFKC");
    if (/^\d+$/.test(raw)) return Number(raw);
    const digits = "零一二三四五六七八九";
    raw = raw.replaceAll("两", "二");
    if (raw.includes("十")) {
      const [t, u] = raw.split("十");
      return (t ? digits.indexOf(t) : 1) * 10 + (u ? digits.indexOf(u) : 0);
    }
    return digits.indexOf(raw);
  }
  function parts(text) {
    const groups = [];
    let active = "";
    const flush = () => {
      if (active.trim()) groups.push(active.trim());
      active = "";
    };
    for (const line of text.trim().split(/\r?\n/)) {
      if (!line.trim()) {
        flush();
        continue;
      }
      if (active && namePattern.test(line.trim())) flush();
      if (
        active &&
        numPattern.test(active) &&
        numPattern.test(line) &&
        !/^(?:人数|备注)/.test(line.trim())
      )
        flush();
      active += (active ? "\n" : "") + line;
    }
    flush();
    return groups;
  }
  function englishFields(text) {
    const words = [
      "zero",
      "one",
      "two",
      "three",
      "four",
      "five",
      "six",
      "seven",
      "eight",
      "nine",
      "ten",
      "eleven",
      "twelve",
    ];
    const n = "(?:[0-9]{1,3}|" + words.slice(1).join("|") + ")";
    const numberToken = new RegExp(
      "(?<![a-z0-9])(?:(" +
        n +
        ")\\s+(?:of us|people|persons?|guests?|seats?|spots?|adults?|attendees?)|(?:party of|table for|book(?:ing)? for|count me in for)\\s+(" +
        n +
        "))\\b",
      "gi",
    );
    const counts = [...text.matchAll(numberToken)];
    const count =
      counts.length === 1 &&
      !/about|maybe|possibly|or (?:two|three|four|[0-9])/i.test(text)
        ? counts[0]
        : null;
    const token = (count?.[1] || count?.[2] || "").toLowerCase();
    const qty = /^[0-9]+$/.test(token) ? Number(token) : words.indexOf(token);
    const days =
      /\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi;
    const when =
      /\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s+(?:morning|afternoon|evening|at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b/i;
    const match = text.match(when);
    const session =
      match &&
      [...text.matchAll(days)].length === 1 &&
      !/\b(?:either|any|or|maybe|possibly|except|cannot|can't|can’t|cancel|not)\b/i.test(
        text,
      )
        ? match[0]
        : "";
    return {
      people: qty > 0 ? String(qty) : "",
      unit: count?.[0] || "",
      session,
    };
  }
  function additionalFields(text) {
    const numerals = {
      un: 1,
      una: 1,
      une: 1,
      dos: 2,
      deux: 2,
      tres: 3,
      trois: 3,
      cuatro: 4,
      quatre: 4,
      cinco: 5,
      cinq: 5,
      seis: 6,
      six: 6,
    };
    const counts = [
      ...text.matchAll(
        /(?<![\p{L}\d])([0-9]{1,3}|una?|une|dos|deux|tres|trois|cuatro|quatre|cinco|cinq|seis|six)\s+(?:personas?|personnes?|plazas?|places?)\b/giu,
      ),
    ];
    const count = counts.length === 1 ? counts[0] : null;
    const token = count?.[1].toLowerCase();
    const qty = numerals[token] || Number(token);
    const days = [
      ...text.matchAll(
        /\b(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b|[月火水木金土日]曜(?:日)?/giu,
      ),
    ];
    const slot = text.match(
      /\b(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s+(?:por la |de la )?(?:mañana|tarde|noche)\b|\b(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+(?:matin|après[- ]midi|soir)\b|[月火水木金土日]曜(?:日)?(?:の)?(?:午前|午後|夜)/iu,
    );
    const options =
      /(?<!\p{L})(?:cualquier|quizás?|o|ou|peut-être|sauf|pas|no)(?!\p{L})|どちら|いつでも|以外|未定|または|キャンセル|変更|か(?:午前|午後|夜)/iu.test(
        text,
      );
    const vague =
      /\b(?:unos|unas|environ|aproximadamente|entre)\b/i.test(text) ||
      (count && /\b(?:o|ou)\s*$/i.test(text.slice(0, count.index)));
    return {
      people: !vague && qty > 0 && qty <= 999 ? String(qty) : "",
      unit: !vague && count ? count[0] : "",
      session: days.length === 1 && slot && !options ? slot[0] : "",
    };
  }
  function parse(quote) {
    const flat = quote.replace(/\n/g, " ").trim();
    const found = flat.match(namePattern)?.[1]?.trim() || "";
    const name = validName(found) ? found : "";
    const counts = [...flat.matchAll(new RegExp(numPattern.source, "g"))];
    const count =
      counts.length === 1 &&
      !/(?:约|約|およそ|大概|预计|可能|一共约|\dか)\s*$/.test(
        flat.slice(0, counts[0].index),
      ) &&
      !/^\s*(?:くらい|程度)/.test(
        flat.slice(counts[0].index + counts[0][0].length),
      )
        ? counts[0]
        : null;
    const day =
      /(?:周|星期|礼拜)[一二三四五六日天末]|明天|后天|\d{1,2}月\d{1,2}[日号]/g;
    const period = /(?:上午|下午|晚上|傍晚|午间|早上)(?:场)?/g;
    const days = [...flat.matchAll(day)],
      periods = [...flat.matchAll(period)];
    const explicit = flat.match(
      /(?:周[一二三四五六日天]|星期[一二三四五六日天]|\d{1,2}月\d{1,2}[日号])\s*(?:上午|下午|晚上|傍晚|午间|早上)(?:场)?/,
    );
    const ambiguous =
      /都行|都可以|均可|都好|任选|没定|还没|待定|或者|可能|也行|不确定|改到|不参加|不能|不行|不去|除外|取消|不方便/.test(
        flat,
      );
    const session =
      explicit && !ambiguous && days.length === 1 && periods.length === 1
        ? explicit[0]
        : "";
    const quantity = count && number(count[1]);
    const english = englishFields(flat);
    const other = additionalFields(flat);
    return {
      name,
      people:
        quantity > 0 && quantity <= 999
          ? String(quantity)
          : english.people || other.people,
      session: session || english.session || other.session,
      quote,
      evidence: {
        name,
        people: count?.[0] || english.unit || other.unit,
        session: session || english.session || other.session,
      },
    };
  }
  function modelRows(raw, source) {
    const start = raw.indexOf("["),
      end = raw.lastIndexOf("]");
    let list;
    if (start >= 0 && end > start) {
      try {
        list = JSON.parse(raw.slice(start, end + 1));
      } catch {
        /* The reviewed local grouping remains available. */
      }
    }
    if (!Array.isArray(list) || !list.length || list.length > 36)
      throw Error(
        L(
          "The AI output could not be verified. Use the locally extracted rows.",
          "模型返回的记录格式无法核对，请使用逐行整理。",
        ),
      );
    const lines = source.split("\n");
    let offset = 0;
    const rows = [];
    for (const item of list) {
      if (
        !item ||
        !Number.isInteger(item.start) ||
        !Number.isInteger(item.end) ||
        item.start <= offset ||
        item.end < item.start ||
        item.end > lines.length ||
        lines.slice(offset, item.start - 1).some((line) => line.trim())
      ) {
        throw Error(
          L(
            "The model skipped or reordered source lines. The local grouping is preserved.",
            "模型遗漏或调整了原句顺序，已保留逐行结果。",
          ),
        );
      }
      const quote = lines
        .slice(item.start - 1, item.end)
        .join("\n")
        .trim();
      if (!quote)
        throw Error(
          L(
            "Empty group returned. Use the local grouping below.",
            "模型返回了空记录，请使用下方逐行结果。",
          ),
        );
      const explicitSenders = lines
        .slice(item.start - 1, item.end)
        .map((line) => line.trim().match(namePattern)?.[1]?.trim())
        .filter(validName);
      if (new Set(explicitSenders).size > 1)
        throw Error(
          L(
            "The model combined different senders. The local grouping is preserved.",
            "模型合并了不同报名者，已保留逐行结果。",
          ),
        );
      const row = parse(quote);
      if (
        typeof item.name === "string" &&
        item.name.trim() &&
        quote.includes(item.name.trim()) &&
        validName(item.name.trim())
      ) {
        row.name = item.name.trim().slice(0, 30);
        row.evidence.name = row.name;
      }
      rows.push(row);
      offset = item.end;
    }
    if (lines.slice(offset).some((line) => line.trim()))
      throw Error(
        L(
          "The model skipped source lines. The local grouping is preserved.",
          "模型遗漏了部分原文，已保留逐行结果。",
        ),
      );
    return rows;
  }
  const csvCell = (v) => {
    let value = String(v ?? "");
    if (/^[\s]*[=+\-@]/.test(value)) value = "'" + value;
    return '"' + value.replaceAll('"', '""') + '"';
  };
  const csv = (rows) =>
    "\uFEFF" +
    [
      [
        L("Name", "姓名"),
        L("People", "人数"),
        L("Session", "场次"),
        L("Source", "来源"),
        L("Quote", "原句"),
      ],
      ...rows.map((r) => [r.name, r.people, r.session, r.source, r.quote]),
    ]
      .map((cells) => cells.map(csvCell).join(","))
      .join("\r\n");
  const asItem = (r) => ({
    label: r.name,
    detail:
      r.people +
      L(" attending · ", " 人 · ") +
      (r.session || L("Unspecified", "未指定")),
    content:
      L("Name: ", "姓名：") +
      r.name +
      "\n" +
      L("People: ", "人数：") +
      r.people +
      "\n" +
      L("Session: ", "场次：") +
      (r.session || L("Unspecified", "未指定")) +
      "\n" +
      L("Source: ", "来源：") +
      r.source +
      "\n" +
      L("Quote: ", "原句：") +
      r.quote,
  });
  return { parse, parts, modelRows, csv, asItem };
})();
