// Keep exact fractions through the whole sheet, including chained percentages.
const CalcaMath = (() => {
  function fraction(n, d = 1n, unit = "") {
    if (!d) throw Error("Cannot divide by zero");
    if (d < 0n) {
      d = -d;
      n = -n;
    }
    let a = n < 0n ? -n : n,
      b = d;
    while (b) [a, b] = [b, a % b];
    n /= a;
    d /= a;
    if (String(n).length > 80 || String(d).length > 80)
      throw Error("Calculation too large");
    return { n, d, unit };
  }
  const isMoney = (unit) => ["$", "¥", "€", "£"].includes(unit);
  const units = new Map();
  function group(ratios) {
    for (const [name, ratio] of Object.entries(ratios))
      units.set(name, { group: ratios, ratio: BigInt(ratio) });
  }
  // Each ratio is exact within its group. No currency rates or network calls.
  group({
    mm: 100,
    cm: 1000,
    m: 100000,
    km: 100000000,
    in: 2540,
    ft: 30480,
    yd: 91440,
    mi: 160934400,
  });
  group({
    mg: 1000000,
    g: 1000000000,
    kg: 1000000000000,
    oz: 28349523125,
    lb: 453592370000,
  });
  group({ s: 1, min: 60, h: 3600, day: 86400, wk: 604800 });
  group({ ml: 1, l: 1000 });
  group({
    B: 1,
    KB: 1000,
    MB: 1000000,
    GB: 1000000000,
    TB: 1000000000000,
    KiB: 1024,
    MiB: 1048576,
    GiB: 1073741824,
    TiB: 1099511627776,
  });
  function convert(v, unit) {
    if (v.unit === unit) return v;
    const from = units.get(v.unit),
      to = units.get(unit);
    if (!from || !to || from.group !== to.group)
      throw Error("Use matching units");
    return fraction(v.n * from.ratio, v.d * to.ratio, unit);
  }
  function difference(a, b) {
    b = convert(b, a.unit);
    return { n: a.n * b.d - b.n * a.d, d: a.d * b.d, unit: a.unit };
  }
  function format({ n, d, unit, percent }) {
    const money = isMoney(unit);
    if (percent) n *= 100n;
    const scale = money ? 100n : 1000000n;
    const v = ((n < 0n ? -n : n) * scale + d / 2n) / d;
    const decimals = String(v % scale).padStart(money ? 2 : 6, "0");
    const digits = money ? decimals : decimals.replace(/0+$/, "");
    return (
      (n < 0n && v ? "−" : "") +
      (money ? unit : "") +
      (v / scale).toLocaleString("en-US") +
      (digits ? "." + digits : "") +
      (percent ? "%" : unit && !money ? " " + unit : "")
    );
  }
  const variable = /^[\p{L}_][\p{L}\p{N}_]*(?: +[\p{L}\p{N}_]+)*/u;
  const number = /^[$¥€£]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|^[$¥€£]?\.\d+/;
  const key = (s) => s.trim().replace(/ +/g, " ").toLowerCase();

  // Functions use comma-separated arguments. Grouped numerals are still valid outside calls.
  function call(name, args, env, refs) {
    const evaluate = (s) => expression(s, env, refs);
    const check = (ok) => {
      if (!ok) throw Error("Check function arguments");
    };
    if (name === "days") {
      check(args.length === 2);
      const [start, end] = args.map((a) => {
        check(/^\d{4}-\d{2}-\d{2}$/.test(a));
        const d = new Date(a + "T00:00:00Z");
        check(
          Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === a,
        );
        return d.getTime();
      });
      return fraction(BigInt((end - start) / 86400000), 1n, "day");
    }
    if (name === "if") {
      check(args.length === 3);
      const test = args[0].match(/^(.+?)(>=|<=|!=|==|<|>)(.+)$/);
      check(test);
      const n = difference(evaluate(test[1]), evaluate(test[3])).n;
      const ok = {
        ">": n > 0n,
        "<": n < 0n,
        ">=": n >= 0n,
        "<=": n <= 0n,
        "==": n === 0n,
        "!=": n !== 0n,
      }[test[2]];
      return evaluate(args[ok ? 1 : 2]);
    }
    check(args.length && args.every(Boolean));
    const values = args.map(evaluate);
    const [first, second] = values;
    if (["round", "floor", "ceil"].includes(name)) {
      check(
        values.length === 1 ||
          (name === "round" &&
            values.length === 2 &&
            !second.unit &&
            second.d === 1n &&
            second.n >= 0n &&
            second.n <= 6n),
      );
      const scale = (first.percent ? 100n : 1n) * 10n ** (second?.n ?? 0n);
      const n = first.n * scale,
        d = first.d;
      const bump =
        name === "round"
          ? (n < 0n ? -1n : 1n) * (d / 2n)
          : name === "ceil" && n > 0n
            ? d - 1n
            : name === "floor" && n < 0n
              ? 1n - d
              : 0n;
      return {
        ...fraction((n + bump) / d, scale, first.unit),
        percent: first.percent,
      };
    }
    if (name === "change") {
      check(values.length === 2);
      const diff = difference(second, first);
      const base = convert(first, second.unit);
      return { ...fraction(diff.n * base.d, diff.d * base.n), percent: true };
    }
    check(["sum", "avg", "min", "max"].includes(name));
    const total = values.slice(1).reduce((a, b) => {
      b = convert(b, a.unit);
      if (name === "min" || name === "max")
        return a.n * b.d > b.n * a.d === (name === "min") ? b : a;
      return fraction(a.n * b.d + b.n * a.d, a.d * b.d, a.unit);
    }, first);
    return {
      ...fraction(
        total.n,
        total.d * (name === "avg" ? BigInt(values.length) : 1n),
        total.unit,
      ),
      percent: values.every((v) => v.percent),
    };
  }
  function expression(input, env, refs) {
    let rest = input.trim();
    const target = rest.match(/\s+to\s+([a-zA-Z]+)$/i);
    const dest =
      target && units.has(target[1]) && !env.has(key(rest)) ? target[1] : "";
    if (dest) rest = rest.slice(0, target.index).trim();
    const deal =
      !/^[a-z]+\s*\(/i.test(rest) && rest.match(/^(.+?%)\s+(off|of)\s+(.+)$/i);
    if (deal) {
      const multiplier =
        deal[2].toLowerCase() === "off"
          ? "(1 - (" + deal[1] + "))"
          : "(" + deal[1] + ")";
      rest = multiplier + " * (" + deal[3] + ")";
    }
    function eat(symbol) {
      if (!rest.startsWith(symbol)) return false;
      rest = rest.slice(symbol.length).trimStart();
      return true;
    }
    function atom() {
      if (eat("-") || eat("−")) {
        const v = atom();
        return { ...v, n: -v.n };
      }
      if (eat("+")) return atom();
      if (eat("(")) {
        const v = sum();
        if (!eat(")")) throw Error("Missing )");
        return v;
      }
      const fn = rest.match(/^([a-z]+)\s*\(/i);
      if (fn) {
        eat(fn[0]);
        let depth = 0,
          start = 0;
        const args = [];
        for (let i = 0; i < rest.length; i++) {
          const ch = rest[i];
          if (ch === "(") depth++;
          if ((ch === "," || ch === ")") && !depth) {
            args.push(rest.slice(start, i).trim());
            start = i + 1;
            if (ch === ")") {
              rest = rest.slice(start).trimStart();
              return call(fn[1].toLowerCase(), args, env, refs);
            }
          }
          if (ch === ")") depth--;
        }
        throw Error("Missing )");
      }
      const literal = rest.match(number)?.[0];
      if (literal) {
        eat(literal);
        const [i, f = ""] = literal.replace(/[$¥€£,]/g, "").split(".");
        let unit = isMoney(literal[0]) ? literal[0] : "";
        const suffix = rest.match(/^[A-Za-z]+/)?.[0];
        if (!unit && units.has(suffix)) {
          unit = suffix;
          eat(suffix);
        }
        return fraction(BigInt(i + f), 10n ** BigInt(f.length), unit);
      }
      const name = rest.match(variable)?.[0];
      if (!name) throw Error("Expected a value");
      eat(name);
      if (!env.has(key(name))) throw Error("Unknown name: " + name);
      refs.add(key(name));
      return env.get(key(name));
    }
    function factor() {
      const v = atom();
      if (!eat("%")) return v;
      if (v.unit) throw Error("Expected a percentage");
      return { ...fraction(v.n, v.d * 100n), percent: true };
    }
    function power() {
      const negative = rest.startsWith("-") || rest.startsWith("−");
      if (negative || rest.startsWith("+")) {
        rest = rest.slice(1).trimStart();
        const v = power();
        return negative ? { ...v, n: -v.n } : v;
      }
      const base = factor();
      if (!eat("^")) return base;
      const exp = power();
      if (
        base.unit ||
        exp.unit ||
        exp.d !== 1n ||
        exp.n < -100n ||
        exp.n > 100n
      )
        throw Error("Check exponent");
      return exp.n < 0n
        ? fraction(base.d ** -exp.n, base.n ** -exp.n)
        : fraction(base.n ** exp.n, base.d ** exp.n);
    }
    function product() {
      let a = power();
      while (true) {
        const divide = eat("/") || eat("÷");
        if (!divide && !eat("*") && !eat("×")) return a;
        let b = power();
        if (b.unit) {
          if ((!divide && a.unit) || (divide && !a.unit))
            throw Error("Check units");
          if (divide) b = convert(b, a.unit);
        }
        a = divide
          ? fraction(a.n * b.d, a.d * b.n, b.unit ? "" : a.unit)
          : fraction(a.n * b.n, a.d * b.d, a.unit || b.unit);
      }
    }
    function sum() {
      let a = product();
      while (true) {
        const minus = eat("-") || eat("−");
        if (!minus && !eat("+")) return a;
        const b = convert(product(), a.unit);
        a = fraction(
          a.n * b.d + (minus ? -1n : 1n) * b.n * a.d,
          a.d * b.d,
          a.unit,
        );
      }
    }
    const v = sum();
    if (rest) throw Error("Check expression");
    return dest ? convert(v, dest) : v;
  }
  // Integer ticks keep cents and percentage increments stable during a drag.
  function slider(expr, value) {
    const match = expr
      .replaceAll(",", "")
      .match(/^([$¥€£]?)(\d+)(?:\.(\d{1,4}))?\s*(%|[a-zA-Z]+)?$/);
    if (!match || (value.n === 0n && match[4] !== "%")) return null;
    const [, prefix, whole, part = "", suffix = ""] = match;
    const scale = 10 ** part.length,
      ticks = Number(whole + part);
    if (ticks > 1000000 * scale) return null;
    const max =
      suffix === "%" && ticks <= 100 * scale ? 100 * scale : ticks * 2;
    return { prefix, suffix, ticks, scale, max, min: suffix === "%" ? 0 : 1 };
  }
  function literal(control, ticks) {
    const { scale, prefix, suffix } = control;
    const amount = Number((ticks / scale).toFixed(4));
    const digits = String(amount).split(".")[1]?.length ?? 0;
    return (
      prefix +
      amount.toFixed(Math.max(Math.log10(scale), digits)) +
      (suffix && suffix !== "%" ? " " : "") +
      suffix
    );
  }
  function run(lines) {
    const env = new Map();
    return lines.map((source, i) => {
      const raw = source
        .trim()
        .replace(/[\uFF01-\uFF5E]/g, (c) =>
          String.fromCharCode(c.charCodeAt(0) - 0xfee0),
        )
        .replace(/\uFFE5/g, "¥");
      if (!raw || raw.startsWith("#")) return { i, note: true };
      try {
        if (raw.length > 160) throw Error("Line too long");
        const parts = raw.split(/(?<![=!<>])=(?!=)/);
        const name = parts.length > 1 ? parts.shift().trim() : "";
        if (
          parts.length !== 1 ||
          (raw.match(/(?<![=!<>])=(?!=)/) && name.match(variable)?.[0] !== name)
        )
          throw Error("Check name");
        if (env.has(key(name))) throw Error("Name already used");
        const refs = new Set(),
          expr = parts[0].trim(),
          value = expression(expr, env, refs);
        if (name) env.set(key(name), value);
        const control = name ? slider(expr, value) : null;
        return {
          i,
          name,
          expr,
          value,
          refs: [...refs],
          adjustable: !!control,
          control,
          display: format(value),
        };
      } catch (e) {
        return { i, error: e.message };
      }
    });
  }
  // The collapsed Chat reference is also a plain-text calculation tape.
  const separator = "  →  ";
  const label = "What if · ";
  function knobs(text) {
    if (!text.startsWith(label)) return [];
    return text.split("\n")[0].slice(label.length).split(" | ").slice(0, 2);
  }
  function reference(lines, rows, names = []) {
    const prefix = names.length ? label + names.join(" | ") + "\n" : "";

    return (
      prefix +
      lines
        .map(
          (line, i) =>
            line + (rows[i].display ? separator + rows[i].display : ""),
        )
        .join("\n")
    );
  }
  function fromReference(text) {
    return text
      .split("\n")
      .slice(text.startsWith(label) ? 1 : 0)
      .map((line) => {
        const pos = line.lastIndexOf(separator);
        return pos < 0 || /^[#\uFF03]/.test(line.trimStart())
          ? line
          : line.slice(0, pos);
      });
  }

  function rename(lines, index, newName) {
    const old = run(lines),
      name = old[index]?.name;
    if (!name || newName.match(variable)?.[0] !== newName)
      throw Error("Check name");
    if (
      old.some((r, i) => r.name && i !== index && key(r.name) === key(newName))
    )
      throw Error("Name already used");
    const token = new RegExp(variable.source.slice(1), "gu");
    const next = lines.map((line, i) => {
      const row = old[i];
      if (i < index || row.note) return line;
      if (row.error) throw Error("Check expression");
      if (i === index) return newName + " = " + row.expr;
      const expr = row.expr.replace(token, (word, at, text) => {
        const suffix = text.slice(at + word.length);
        if (
          /^\s*\(/.test(suffix) ||
          (/\d\s*$/.test(text.slice(0, at)) && units.has(word))
        )
          return word;
        const convertTo = word.match(/ +to +([a-zA-Z]+)$/i);
        if (
          convertTo &&
          units.has(convertTo[1]) &&
          key(word.slice(0, convertTo.index)) === key(name)
        )
          return newName + convertTo[0];
        return key(word) === key(name) ? newName : word;
      });
      return expr === row.expr
        ? line
        : (row.name ? row.name + " = " : "") + expr;
    });
    const after = run(next);
    if (
      after.some(
        (r, i) =>
          r.error ||
          r.display !== old[i].display ||
          r.refs?.some((k) => key(name) !== key(newName) && k === key(name)),
      )
    )
      throw Error("Check expression");
    return next;
  }
  return {
    run,
    rename,
    format,
    difference,
    literal,
    knobs,
    reference,
    fromReference,
  };
})();
