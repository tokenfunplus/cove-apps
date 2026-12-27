(() => {
  "use strict";
  const t = (...args) => globalThis.DipLang?.t(...args) ?? args[0];
  const routeText = (value) => globalThis.DipLang?.label?.(value) ?? value;
  // The route is entirely indoors and free, so the option indices stay
  // stable for all four combinations of filters.
  const lineups = () => [
    [
      t("Baker", "面包师", "パン職人", "제빵사"),
      t("Courier", "快递员", "配達員", "배달원"),
      t("Critic", "评论家", "評論家", "평론가"),
      t("Pianist", "钢琴家", "ピアニスト", "피아니스트"),
    ],
    [
      t("Acrobat", "杂技演员", "曲芸師", "곡예사"),
      t("Clown", "小丑", "道化師", "광대"),
      t("Drummer", "鼓手", "ドラマー", "드러머"),
      t("Tailor", "裁缝", "仕立て屋", "재단사"),
    ],
    [
      t("Poet", "诗人", "詩人", "시인"),
      t("Gardener", "园丁", "庭師", "정원사"),
      t("Guard", "警卫", "警備員", "경비원"),
      t("Chef", "厨师", "料理人", "요리사"),
    ],
    [
      t("Painter", "画家", "画家", "화가"),
      t("Guide", "讲解员", "ガイド", "안내원"),
      t("Restorer", "修复师", "修復師", "복원사"),
      t("Collector", "收藏家", "収集家", "수집가"),
    ],
    [
      t("Dancer", "舞者", "ダンサー", "댄서"),
      t("Singer", "歌手", "歌手", "가수"),
      "DJ",
      t("Doorman", "门卫", "ドアマン", "문지기"),
    ],
    [
      t("Captain", "船长", "船長", "선장"),
      t("Cook", "厨师", "料理人", "요리사"),
      t("Diver", "潜水员", "ダイバー", "잠수부"),
      t("Navigator", "领航员", "航海士", "항해사"),
    ],
    [
      t("Winner", "冠军", "優勝者", "우승자"),
      t("Judge", "裁判", "審査員", "심사위원"),
      t("Coach", "教练", "コーチ", "코치"),
      t("Principal", "校长", "校長", "교장"),
    ],
  ];
  const pairs = [
    [1, 2],
    [0, 3],
    [1, 3],
    [0, 2],
    [2, 3],
    [0, 1],
    [0, 1],
  ];
  const reasons = () => [
    t(
      "The mirror flips left and right. The person on the right in the reflection was on the left in the lineup.",
      "镜子里左右相反。在镜中靠右的人，原来站在两人中的左边。",
      "鏡の中では左右が逆。右に映っていた人は、実際の並びでは左にいます。",
      "거울 속에서는 좌우가 바뀌어요. 거울에서 오른쪽에 보인 사람이 실제로는 왼쪽에 서 있었죠.",
    ),
    t(
      "The lower seat number is closer to the left exit.",
      "座位从左往右编号，号码较小的人离左侧出口更近。",
      "席は左から番号順。小さい番号の席が左の出口に近くなります。",
      "왼쪽부터 좌석 번호를 매겼으니 번호가 작은 사람이 왼쪽 출구에 더 가까워요.",
    ),
    t(
      "The coat on the right belongs to the finalist farther right.",
      "右边的外套属于两人中站在右边的那位。",
      "右のコートは、残った2人のうち右にいた人のものです。",
      "오른쪽 코트의 주인은 남은 두 사람 중 오른쪽에 서 있던 사람이에요.",
    ),
    t(
      "From noon, a clockwise hand reaches three before nine. Three is on the right.",
      "从十二点顺时针走，先到三点，再到九点。三点在右边。",
      "12時から時計回りに進むと、9時より先に3時を通ります。3時は右側です。",
      "12시에서 시계 방향으로 돌면 9시보다 3시를 먼저 지나죠. 3시는 오른쪽이에요.",
    ),
    t(
      "The left finalist has the lower seat number.",
      "剩下的两人中，左边那位的座位号更小。",
      "残った2人のうち、左にいた人のほうが席の番号が小さくなります。",
      "남은 두 사람 중 왼쪽 사람의 좌석 번호가 더 작아요.",
    ),
    t(
      "Play the scene forward and the charm leaves the counter for the left finalist’s hand.",
      "把录像正着放，挂饰就从柜台到了左边那位手里。",
      "映像を正しい向きで再生すると、チャームはカウンターから左の人の手に移ります。",
      "영상을 제대로 재생하면 참은 계산대에서 왼쪽 사람의 손으로 옮겨 가요.",
    ),
    t(
      "The arrow points to the person on the right.",
      "箭头从左边出发，箭尖指向右边那位。",
      "矢印は左から右へ。矢印の先にいるのは右の人です。",
      "화살표는 왼쪽에서 출발해 오른쪽 사람을 가리켜요.",
    ),
  ];
  function solve(game) {
    const [lineup, evidence, clue] = game.stages.map((s) => s.pick);
    const names = lineups()[lineup];
    const pair = pairs[evidence];
    const answer = pair[[0, 0, 1, 1, 0, 0, 1][clue]];
    return { names, pair, answer, reason: reasons()[clue] };
  }
  function draw(game, { page, button, body, foot, element, update, back }) {
    const { names, pair, answer, reason } = solve(game);
    const attempts = game.guesses || [];
    const done = attempts.includes(answer);
    page(routeText("The missing charm"), "casefile");
    const heading = element("div", "", "case-head");
    heading.append(
      DipAlbum.sprite(12, element),
      element("h2", routeText(game.stages[0].options[game.stages[0].pick].label)),
      element(
        "small",
        done
          ? t("Case closed", "已破案", "解決済み", "사건 해결")
          : t("Choose a suspect", "选择嫌疑人", "容疑者を選ぶ", "용의자 선택"),
      ),
    );
    body.append(heading);
    const lineup = element("div", "", "lineup");
    names.forEach((name, i) => {
      const cleared = attempts.includes(i) && i !== answer;
      const suspect = button(
        "",
        () => {
          const g = structuredClone(game);
          g.guesses = [...attempts, i];
          if (i === answer) g.stages.forEach((s) => (s.done = true));
          update(g, (next) => draw(next, { page, button, body, foot, element, update, back }));
        },
        cleared ? "cleared" : done && i === answer ? "culprit" : "",
      );
      suspect.append(element("small", "0" + (i + 1)), element("b", name));
      suspect.disabled = done || cleared;
      lineup.append(suspect);
    });
    body.append(lineup);
    const feedback = element("div", "", "deduction" + (done ? " solved" : ""));
    feedback.setAttribute("role", "status");
    if (done) {
      feedback.append(
        element(
          "strong",
          names[answer] +
            " · " +
            attempts.length +
            t(attempts.length === 1 ? " guess" : " guesses", " 次推理", "回で解決", "번 만에 해결"),
        ),
        element(
          "p",
          t(
            "The two remaining suspects are the " +
              names[pair[0]].toLowerCase() +
              " and the " +
              names[pair[1]].toLowerCase() +
              ". " +
              reason,
            "排除后只剩" + names[pair[0]] + "和" + names[pair[1]] + "。" + reason,
            "残ったのは" + names[pair[0]] + "と" + names[pair[1]] + "の2人。" + reason,
            "남은 용의자는 두 명, " + names[pair[0]] + " 그리고 " + names[pair[1]] + "입니다. " + reason,
          ),
        ),
      );
    } else if (attempts.length) {
      feedback.append(
        element(
          "strong",
          names[attempts.at(-1)] + t(" is innocent.", "是清白的。", "は無実です。", " · 혐의 없음"),
        ),
        element(
          "p",
          pair.includes(attempts.at(-1))
            ? t(
                "That person survived the first clue. Look at the verdict again.",
                "第一条线索确实没能排除这位，再看看最后的线索。",
                "最初の手がかりではこの人も残りました。最後の手がかりをもう一度確認しましょう。",
                "첫 번째 단서로는 이 사람을 제외할 수 없었어요. 마지막 단서를 다시 살펴보세요.",
              )
            : t(
                "The evidence clears this suspect. Try one of the two who remain.",
                "证据已经排除了这位。再从剩下的两个人里选一个吧。",
                "証拠からこの人は除外できます。残った2人から選んでみましょう。",
                "증거를 보면 이 사람은 무고해요. 남은 두 사람 중에서 골라 보세요.",
              ),
        ),
      );
    } else
      feedback.append(
        element(
          "p",
          t(
            "Use both clues to find the culprit. A correct guess checks off all three stops.",
            "结合两条线索找出真凶。猜对就能一次完成三站！",
            "2つの手がかりから犯人を見つけよう。正解すると3か所すべてが完了になります。",
            "두 단서를 조합해 범인을 찾아보세요. 맞히면 세 코스가 모두 완료돼요.",
          ),
        ),
      );
    body.append(feedback);
    for (const s of game.stages.slice(1)) {
      const clue = s.options[s.pick];
      const slip = element("article", "", "stop");
      slip.append(
        element("small", routeText(s.name)),
        element("strong", routeText(clue.label)),
        element("span", routeText(clue.note)),
      );
      body.append(slip);
    }
    foot.append(
      button(t("Back to plan", "返回计划", "プランに戻る", "계획으로 돌아가기"), () => back(game), "primary"),
    );
  }
  globalThis.DipMystery = { draw, solve };
})();
