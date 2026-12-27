(() => {
  "use strict";
  const t = (...args) => globalThis.DipLang?.t(...args) ?? args[0];

  function checkLabels(labels) {
    if (!Array.isArray(labels) || labels.length < 2 || labels.length > 48) {
      throw new Error(
        t(
          "Choose 2 to 48 contenders.",
          "请选择 2 至 48 个参赛项。",
          "候補を2〜48個選んでください。",
          "후보를 2~48개 선택하세요.",
        ),
      );
    }
    const seen = new Set();
    for (const label of labels) {
      if (typeof label !== "string" || !label.trim() || /[\x00-\x1f\x7f\u2028\u2029]/u.test(label)) {
        throw new Error(
          t(
            "Give each contender a name on one line.",
            "每个参赛项的名称请写在一行内。",
            "候補名は1行で入力してください。",
            "후보 이름은 한 줄로 입력하세요.",
          ),
        );
      }
      const key = label.trim().normalize().toLowerCase();
      if (seen.has(key))
        throw new Error(
          t(
            "Each contender needs a distinct name.",
            "参赛项的名称不能重复。",
            "候補名が重複しています。",
            "후보 이름이 중복됩니다.",
          ),
        );
      seen.add(key);
    }
  }

  function start(labels, random = Math.random) {
    checkLabels(labels);
    const order = labels.map((label) => label.trim());
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { labels: order, votes: [] };
  }

  // Replay the shuffled seeds and one side per decision. Resuming a game or
  // revisiting the previous match never runs the shuffle again.
  function replay({ labels, votes }) {
    checkLabels(labels);
    if (!Array.isArray(votes) || votes.length >= labels.length)
      throw new Error(
        t("Invalid match history.", "比赛记录无效。", "試合履歴が無効です。", "경기 기록이 올바르지 않습니다."),
      );
    let pool = labels;
    let played = 0;
    let round = 1;
    while (pool.length > 1) {
      const slots = 2 ** (Math.ceil(Math.log2(pool.length)) - 1);
      const matches = pool.length - slots;
      const next = [];
      let index = 0;
      for (let i = 0; i < slots; i++) {
        const left = pool[index++];
        // Spread the first round's byes across the bracket. Every later round is full.
        if (Math.ceil(((i + 1) * matches) / slots) === Math.ceil((i * matches) / slots)) {
          next.push(left);
          continue;
        }
        const right = pool[index++];
        if (played === votes.length) {
          return { match: { left, right, round, remaining: labels.length - played, played }, winner: null };
        }
        const side = votes[played++];
        if (side !== 0 && side !== 1)
          throw new Error(
            t(
              "Invalid saved vote.",
              "已保存的投票无效。",
              "保存された投票が無効です。",
              "저장된 투표가 올바르지 않습니다.",
            ),
          );
        next.push(side === 0 ? left : right);
      }
      pool = next;
      round++;
    }
    return { match: null, winner: pool[0] };
  }

  const current = (state) => replay(state).match;
  const winner = (state) => replay(state).winner;

  function vote(state, side) {
    if (side !== 0 && side !== 1)
      throw new Error(
        t(
          "Choose the left or right contender.",
          "请选择左边或右边的参赛项。",
          "左か右の候補を選んでください。",
          "왼쪽 또는 오른쪽 후보를 선택하세요.",
        ),
      );
    if (!current(state))
      throw new Error(
        t(
          "This tournament is complete.",
          "本轮淘汰赛已结束。",
          "この勝ち抜き戦は終了しました。",
          "이 토너먼트는 끝났습니다.",
        ),
      );
    return { ...state, votes: [...state.votes, side] };
  }

  function undo(state) {
    return { ...state, votes: state.votes.slice(0, -1) };
  }

  globalThis.DipBracket = { start, current, vote, undo, winner };
})();
