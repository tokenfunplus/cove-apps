(() => {
  "use strict";
  const t = (...args) => globalThis.DipLang?.t(...args) ?? args[0];

  // Ask the match engine for the first-round pairings. The other seeds get
  // byes. The simulated sides never enter the live votes or the rendered tree.
  function firstRound(labels) {
    const paired = new Set();
    const probe = { labels, votes: [] };
    for (let pair; (pair = DipBracket.current(probe))?.round === 1; ) {
      paired.add(pair.left);
      probe.votes.push(0);
    }
    const slots = [];
    for (let i = 0; i < labels.length; i++) {
      const left = labels[i];
      slots.push(paired.has(left) ? [left, labels[++i]] : [left]);
    }
    return slots;
  }

  function model(game) {
    const { labels, votes } = game.bracket;
    const champion = DipBracket.winner(game.bracket);
    const rounds = [];
    let seeds = firstRound(labels);
    let number = 0;
    let current;
    while (seeds.length) {
      const round = rounds.length + 1;
      const matches = seeds.map((players, index) => {
        const bye = players.length === 1;
        const node = { round, index, players, number: bye ? null : ++number };
        if (bye) return { ...node, status: "bye", winner: players[0] };
        if (number <= votes.length) {
          const right = game.scores[number - 1];
          const left = game.voters - right;
          return {
            ...node,
            status: "played",
            winner: players[votes[number - 1]],
            scores: [left, right],
            tied: left === right,
          };
        }
        if (number === votes.length + 1) {
          // Do not reveal partial scores when passing the device between players.
          current = { ...node, status: "live", tied: game.ballots.length === game.voters };
          return current;
        }
        return { ...node, status: "future" };
      });
      rounds.push(matches);
      if (matches.length === 1) break;
      seeds = [];
      for (let i = 0; i < matches.length; i += 2) {
        seeds.push([matches[i].winner ?? null, matches[i + 1].winner ?? null]);
      }
    }
    return { rounds, champion, current: current ?? null };
  }

  function draw(game, { page, body, foot, element, button, back }) {
    const { rounds, champion, current } = model(game);
    page(t("Bracket", "对阵图", "対戦表", "대진표"), "cabinet tree");
    const focus = current || rounds.at(-1)[0];
    const count = game.bracket.labels.length;
    const board = element("div", "", "tree-board");
    const map = element("div", "", "tree-map");
    const detail = element("div", "", "tree-detail");
    detail.setAttribute("aria-live", "polite");
    board.setAttribute("role", "region");
    board.setAttribute(
      "aria-label",
      t("Tournament matches", "淘汰赛对阵", "勝ち抜き戦の対戦表", "토너먼트 대진표"),
    );
    const info = element("div", "", "tree-info");
    const left = count - game.bracket.votes.length;
    info.append(
      element("strong", game.name),
      element(
        "span",
        champion
          ? t(count + " contenders", count + " 项参赛", count + "候補", count + "개 후보")
          : t(left + " left", "剩余 " + left + " 项", "残り" + left + "候補", "남은 후보 " + left + "개"),
      ),
    );
    const jumps = element("nav", "", "tree-jumps");
    jumps.setAttribute("aria-label", t("Jump to round", "跳转到指定轮次", "ラウンドへ移動", "라운드로 이동"));
    const roundName = (round) =>
      round === rounds.length
        ? t("Final", "决赛", "決勝", "결승")
        : t("Round " + round, "第 " + round + " 轮", "第" + round + "回戦", round + "라운드");
    const nodes = new Map();
    let selected = focus;
    function entry(match, side) {
      if (match.players[side] != null) return match.players[side];
      const previous = rounds[match.round - 2][match.index * 2 + side].number;
      return t(
        "Winner of #" + previous,
        "第 " + previous + " 场胜者",
        "第" + previous + "試合の勝者",
        previous + "경기 승자",
      );
    }

    function status(match) {
      if (match.status === "bye") return t("Bye", "轮空", "不戦勝", "부전승");
      if (match.status === "live")
        return match.tied
          ? t("Tied · Spin", "平票待抽", "同票・抽選待ち", "동점 · 추첨 대기")
          : t("Live", "进行中", "対戦中", "진행 중");
      if (match.status === "future")
        return match.players.includes(null)
          ? t("Waiting", "待定", "未定", "미정")
          : t("Ready", "就绪", "準備完了", "준비 완료");
      if (match.tied) return t("Tie-break", "抽签决胜", "抽選で決着", "추첨으로 결정");
      return match.round === rounds.length
        ? t("Champion", "冠军", "優勝", "우승")
        : t("Advanced", "已晋级", "勝ち抜け", "진출");
    }

    function select(match, center = false) {
      selected = match;
      const card = nodes.get(match);
      for (const [item, node] of nodes) {
        node.setAttribute("aria-pressed", String(item === match));
        node.tabIndex = item === match ? 0 : -1;
        // Light up the selected match's route from the original field to the final.
        const [a, b] = item.round < match.round ? [item, match] : [match, item];
        node.parentElement.classList.toggle(
          "route-lit",
          Math.floor(a.index / 2 ** (b.round - a.round)) === b.index,
        );
      }
      [...jumps.children].forEach((jump, i) =>
        jump.setAttribute("aria-pressed", String(i + 1 === match.round)),
      );
      const heading = [roundName(match.round)];
      if (match.number)
        heading.push(
          t(
            "Match " + match.number,
            "第 " + match.number + " 场",
            "第" + match.number + "試合",
            match.number + "경기",
          ),
        );
      if (match.status === "live")
        heading.push(game.ballots.length + " / " + game.voters + t(" votes", " 票", "票", "표"));
      heading.push(status(match));
      detail.replaceChildren(element("small", heading.join(" · ")));
      const names = element("div", "", "tree-names");
      match.players.forEach((player, side) => {
        if (side) names.append(element("b", match.scores ? match.scores.join("–") : "VS"));
        const won = !!player && player === match.winner;
        names.append(element("bdi", (won ? "★ " : "") + entry(match, side), won ? "won" : ""));
      });
      detail.append(names);
      detail.scrollTop = 0;
      if (center) {
        const viewport = board.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        board.scrollLeft += rect.left - viewport.left + (rect.width - viewport.width) / 2;
        board.scrollTop += rect.top - viewport.top + (rect.height - viewport.height) / 2;
      }
    }

    rounds.forEach((round, index) => {
      const title =
        index + 1 === rounds.length
          ? t("Final", "决赛", "決勝", "결승")
          : t("R" + (index + 1), index + 1 + " 轮", index + 1 + "回戦", index + 1 + "R");
      const jump = button(title, () => {
        // Follow the same branch when moving between rounds on a narrow panel.
        const factor = 2 ** (selected.round - (index + 1));
        const first = Math.floor(selected.index * factor);
        const branch = round.slice(first, first + Math.max(1, factor));
        select(branch.find((match) => match.status === "live") || branch[0], true);
      });
      jump.setAttribute("aria-label", roundName(index + 1));
      jumps.append(jump);
      const column = element("section", "", "tree-round");
      column.setAttribute("aria-label", roundName(index + 1));
      for (const match of round) {
        const slot = element("div", "", "tree-slot");
        const card = button("", () => select(match, true), "tree-card " + match.status);
        card.onfocus = () => select(match);
        card.onkeydown = (event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const next = {
            ArrowUp: round[match.index - 1],
            ArrowDown: round[match.index + 1],
            ArrowRight: rounds[index + 1]?.[Math.floor(match.index / 2)],
            ArrowLeft: rounds[index - 1]?.[match.index * 2],
          }[event.key];
          if (!nodes.has(next)) return;
          event.preventDefault();
          nodes.get(next).focus({ preventScroll: true });
          select(next, true);
        };
        const caption = element("small");
        caption.append(
          element("span", match.number ? "#" + match.number : "↗"),
          element("span", status(match)),
        );
        card.append(caption);
        match.players.forEach((player, side) => {
          const won = !!player && match.winner === player;
          const row = element("span", "", "tree-player" + (won ? " won" : "") + (!player ? " waiting" : ""));
          row.append(element("bdi", entry(match, side)));
          if (won) row.append(element("span", "★"));
          if (match.scores) row.append(element("b", String(match.scores[side])));
          card.append(row);
        });
        nodes.set(match, card);
        slot.append(card);
        column.append(slot);
      }
      map.append(column);
    });
    board.append(map);
    body.append(info, jumps, board, detail);
    foot.append(
      button(t("Back to match", "返回比赛", "試合に戻る", "경기로 돌아가기"), back),
      button(
        champion
          ? t("Champion", "冠军", "優勝", "우승")
          : t("Find live", "查看当前场次", "今の試合", "현재 경기"),
        () => select(focus, true),
        "primary",
      ),
    );
    select(focus, true);
    requestAnimationFrame(() => {
      if (board.isConnected) select(selected, true);
    });
  }

  globalThis.DipTree = { model, draw };
})();
