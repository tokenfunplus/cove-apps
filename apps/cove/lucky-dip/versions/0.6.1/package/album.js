(() => {
  "use strict";
  const t = (...args) => globalThis.DipLang?.t(...args) ?? args[0];
  const routeText = (value) => globalThis.DipLang?.label?.(value) ?? value;

  // Each route has its own charm. Keeping three tickets lights its
  // foil edge. Counts live apart from the text so clearing history stays private.
  const charms = [
    [
      "Carry-on",
      "Pack light",
      "Give each stop one souvenir drawn on a single scrap of paper. Pass the paper to someone who has to guess the route.",
    ],
    [
      "Two of hearts",
      "Secret swap",
      "Each choose a tiny surprise for the other before you begin. Trade at the last stop and explain the choice.",
    ],
    [
      "Confetti",
      "House anthem",
      "After every round the runners-up invent one line of a victory chant. Give the final performance together.",
    ],
    [
      "Noodle whirl",
      "Chef’s cut",
      "Pick one ingredient that must appear in two different forms. Give both versions a dramatic menu description.",
    ],
    [
      "Take two",
      "End credits",
      "Invent one extra scene in the style of a nature documentary. Perform it in the time it takes the credits to scroll past ten names.",
    ],
    [
      "Fresh paint",
      "Pocket exhibit",
      "Draw a frame around the smallest interesting detail in each piece. Arrange your three frames as a miniature exhibition.",
    ],
    [
      "Steep dreams",
      "A minute longer",
      "Stop at each transition, close your eyes and count a minute without a clock. See whose minute lasts longest.",
    ],
    [
      "Flash bulb",
      "Hidden extra",
      "Hide one little object at the edge of each shot. Ask someone to find the link without any hints.",
    ],
    [
      "Moonbeam",
      "Night radio",
      "Describe the evening in a twenty-second weather bulletin from the moon. Give every cloud an outrageous name.",
    ],
    [
      "Sugar star",
      "Bakery window",
      "Cut a paper price tag for your bake and draw a mascot for the shop. Write the price in good deeds.",
    ],
    [
      "Side B",
      "Secret signal",
      "Choose one gesture that means change the mood. Anyone can use it once. Let the next DJ interpret it.",
    ],
    [
      "Wildflower",
      "Garden passport",
      "Design an imaginary postage stamp for a plant you noticed today. Include a pattern from one of its leaves.",
    ],
    [
      "Eagle eye",
      "The other witness",
      "Retell the solution as a witness who only heard the events. Can your partner tell which clue you left out?",
    ],
    [
      "Low tide",
      "Bottle post",
      "Write a message from a tiny island. Fold it into a boat and leave it on the table for the next explorer.",
    ],
    [
      "Air mail",
      "Return address",
      "Give your message an address ten years into the future. Write a one-sentence answer from that place.",
    ],
    [
      "High score",
      "Secret level",
      "Invent a bonus level that uses just one finger. Teach it silently, then trade controllers with the next player.",
    ],
  ];
  const charmsZh = [
    ["随身箱", "轻装出发", "在同一张小纸片上，为每一站画一件纪念品。把纸条交给朋友，让对方猜猜你去了哪里。"],
    ["红桃二", "交换秘密", "出发前各自给对方准备一个小惊喜。到最后一站再交换，说说为什么选它。"],
    ["彩纸雨", "全场应援", "每轮结束后，没赢的人为胜者编一句应援词。最后大家一起表演完整的应援歌。"],
    ["面条旋风", "主厨特选", "挑一种食材，用两种不同的做法呈现。每道菜都配上一段夸张的菜单介绍。"],
    ["再拍一条", "片尾彩蛋", "用自然纪录片的口吻加演一场戏。你只有片尾字幕滚过十个名字的时间。"],
    ["新鲜油彩", "口袋画展", "在每件作品里，给最小又最有趣的细节画个框。把三个小画框排成一场迷你展览。"],
    ["茶香入梦", "再留一分钟", "每次换站时，闭上眼睛，不看钟，默数一分钟。看看谁的一分钟最长。"],
    ["闪光灯", "隐藏演员", "在每张照片的边缘藏入同一件小物。不许给提示，让朋友找出照片间的联系。"],
    ["一束月光", "深夜电台", "从月球发来一段二十秒的天气播报，描绘今晚的景象。给每朵云起个离谱的名字。"],
    ["糖星星", "面包店橱窗", "为你的烘焙作品剪一张价签，再画个店铺吉祥物。价钱用要做几件好事来标。"],
    ["磁带 B 面", "秘密手势", "约定一个代表切换气氛的手势。每人可以用一次，怎么换就交给下一位 DJ。"],
    ["小野花", "花园护照", "为今天留意到的一株植物设计一枚虚构的邮票，把叶子上的一种纹路画进去。"],
    ["鹰眼", "另一位证人", "假装自己只听到了案发经过，以证人的身份重述真相。搭档能猜出你略过了哪条线索吗？"],
    ["退潮", "漂流瓶邮局", "从一座小岛寄出一张便条。把它折成小船，留在桌上等下一位探险家。"],
    ["航空信", "回信地址", "给这封信写一个十年后的收件地址。再从那个地方用一句话回信。"],
    ["最高分", "隐藏关卡", "设计一个只用一根手指就能玩的奖励关卡。不说话教会对方，然后与下一位玩家交换手柄。"],
  ];
  const charmsJa = [
    [
      "旅かばん",
      "身軽な旅",
      "1枚の小さな紙に、立ち寄った場所ごとにお土産を1つずつ描こう。誰かに渡して、どんなルートだったか当ててもらって。",
    ],
    [
      "ハートの2",
      "ひみつの交換",
      "出発前に、相手を喜ばせる小さなサプライズをそれぞれ用意。最後の場所で交換して、選んだ理由を話そう。",
    ],
    [
      "紙吹雪",
      "勝利の歌",
      "各ラウンドで惜しくも負けた人が、勝利を祝う歌詞を1行ずつ考えよう。最後はみんなで大合唱！",
    ],
    [
      "ぐるぐる麺",
      "シェフの一皿",
      "同じ食材を2通りの調理法で使ってみよう。どちらにも、ちょっと大げさなメニュー紹介を添えて。",
    ],
    [
      "テイク2",
      "おまけ映像",
      "自然ドキュメンタリー風の追加シーンを考えよう。エンドロールで10人分の名前が流れる間に演じてみて。",
    ],
    [
      "絵の具",
      "手のひら美術館",
      "それぞれの作品から、小さくても目を引く部分を探して枠を描こう。3つの枠を並べてミニ展覧会に。",
    ],
    ["お茶の夢", "あと1分だけ", "次に移る前に目を閉じて、時計を見ずに1分を数えよう。誰の1分が一番長いかな？"],
    [
      "フラッシュ",
      "隠れた出演者",
      "どの写真にも、隅に同じ小物を忍ばせよう。ヒントなしで共通点を見つけてもらえるかな？",
    ],
    [
      "月明かり",
      "深夜ラジオ",
      "今夜の様子を月から届く20秒の天気予報にしよう。雲にはひとつずつ、とびきり変な名前をつけて。",
    ],
    [
      "砂糖の星",
      "お店の窓辺",
      "焼き上がったお菓子の値札を紙で作り、お店のマスコットを描こう。値段は「いいこと何回分」で書いてみて。",
    ],
    [
      "B面",
      "秘密の合図",
      "雰囲気を変えたいときの合図を1つ決めよう。使えるのは1人1回。どんな曲に変えるかは次のDJにお任せ！",
    ],
    ["野の花", "庭のパスポート", "今日見かけた植物を記念切手にしてみよう。葉っぱの模様をどこかに入れてね。"],
    [
      "鷹の目",
      "もう1人の証人",
      "音だけを聞いていた証人になって、事件の真相を語ろう。わざと省いた手がかりに相棒は気づくかな？",
    ],
    ["引き潮", "ボトルメール", "小さな島から便りを書こう。紙の船に折ってテーブルに置き、次の探検家に託して。"],
    ["航空便", "返信先", "10年後の住所に宛てて手紙を書こう。その場所からの返事も1文だけ書いてみて。"],
    [
      "最高得点",
      "隠しステージ",
      "指1本で遊べるボーナスステージを考えよう。無言で遊び方を教えたら、次の人とコントローラーを交換！",
    ],
  ];
  const charmsKo = [
    [
      "여행 가방",
      "가볍게 떠나요",
      "작은 종이 한 장에 코스마다 기념품을 하나씩 그려 보세요. 종이를 건네고 어떤 길을 다녀왔는지 맞혀 보라고 해요.",
    ],
    [
      "하트 2",
      "비밀 교환",
      "출발하기 전에 서로를 위한 작은 깜짝 선물을 준비하세요. 마지막 코스에서 교환하고 왜 골랐는지 이야기해요.",
    ],
    [
      "꽃종이",
      "승리의 노래",
      "매 라운드에서 아쉽게 진 사람이 승리의 응원가를 한 줄씩 지어요. 마지막에 다 같이 불러 보세요!",
    ],
    [
      "돌돌 국수",
      "셰프의 선택",
      "한 가지 재료를 두 가지 방식으로 요리해 보세요. 두 요리 모두 근사하고 과장된 메뉴 설명을 붙여 봐요.",
    ],
    [
      "테이크 2",
      "엔딩 크레딧",
      "자연 다큐멘터리처럼 보너스 장면을 하나 만들어요. 엔딩 크레딧에 이름 열 개가 지나가기 전에 연기해 보세요.",
    ],
    [
      "물감",
      "주머니 전시회",
      "작품마다 가장 작지만 눈길이 가는 부분에 액자를 그려요. 액자 세 개를 나란히 놓고 미니 전시회를 열어 보세요.",
    ],
    [
      "차 한 잔",
      "1분만 더",
      "코스가 바뀔 때마다 눈을 감고 시계 없이 1분을 세어 보세요. 누구의 1분이 가장 길까요?",
    ],
    [
      "플래시",
      "숨은 출연자",
      "모든 사진 귀퉁이에 똑같은 소품 하나를 숨겨 보세요. 힌트 없이도 사진들의 공통점을 알아챌까요?",
    ],
    [
      "달빛",
      "심야 라디오",
      "달에서 전하는 20초짜리 일기예보로 오늘 저녁을 소개하세요. 구름마다 엉뚱한 이름도 지어 주세요.",
    ],
    [
      "설탕별",
      "빵집 진열창",
      "구운 빵에 달 가격표를 종이로 오리고 가게 마스코트를 그리세요. 가격은 착한 일을 몇 번 해야 하는지로 매겨 봐요.",
    ],
    [
      "B면",
      "비밀 신호",
      "분위기를 바꾸자는 손짓을 하나 정해요. 각자 한 번씩 쓸 수 있어요. 다음 DJ가 어떻게 해석할지 지켜보세요!",
    ],
    [
      "들꽃",
      "정원 여권",
      "오늘 눈에 들어온 식물을 위한 가상 우표를 디자인하세요. 잎에 있는 무늬도 하나 넣어 보세요.",
    ],
    [
      "매의 눈",
      "또 다른 증인",
      "소리만 들은 증인이 되어 사건의 진상을 들려주세요. 일부러 빼놓은 단서를 짝이 알아맞힐까요?",
    ],
    [
      "썰물",
      "유리병 편지",
      "작은 섬에서 보내는 편지를 쓰세요. 종이배로 접어 다음 탐험가를 위해 탁자 위에 남겨 두세요.",
    ],
    [
      "항공편",
      "답장 받을 곳",
      "10년 뒤의 주소로 편지를 보내 보세요. 그곳에서 보낸 답장도 한 문장으로 써 봐요.",
    ],
    [
      "최고 점수",
      "숨은 스테이지",
      "손가락 하나로 즐길 수 있는 보너스 스테이지를 만드세요. 말없이 규칙을 알려 준 뒤 다음 사람과 컨트롤러를 바꿔요.",
    ],
  ];
  const charmLists = { en: charms, "zh-CN": charmsZh, ja: charmsJa, ko: charmsKo };
  const charmList = () => charmLists[globalThis.DipLang?.locale] ?? charms;

  // Only generated fields of known game tickets are safe to translate.
  // Custom stop names, choice labels and knockout winners are user text.
  function ticket(row) {
    if (!globalThis.DipLang || typeof row?.name !== "string" || typeof row.result !== "string") return row;
    if (row.id === "play-knockout") {
      const summary =
        /\n(?:Winner of (\d+) contenders|从 (\d+) 个参赛项中胜出|(\d+)候補の頂点に|후보 (\d+)개 중 우승)$/;
      return {
        ...row,
        name: row.name.replace(
          /^(?:Knockout|淘汰赛|勝ち抜き戦|토너먼트) · /,
          t("Knockout · ", "淘汰赛 · ", "勝ち抜き戦 · ", "토너먼트 · "),
        ),
        result: row.result.replace(summary, (_, en, zh, ja, ko) => {
          const total = en || zh || ja || ko;
          return t(
            "\nWinner of " + total + " contenders",
            "\n从 " + total + " 个参赛项中胜出",
            "\n" + total + "候補の頂点に",
            "\n후보 " + total + "개 중 우승",
          );
        }),
      };
    }
    if (row.id === "play-custom") {
      return ["My three spins", "我的三连转", "マイ3連スピン", "나만의 세 번 돌리기"].includes(row.name)
        ? { ...row, name: t("My three spins", "我的三连转", "マイ3連スピン", "나만의 세 번 돌리기") }
        : row;
    }
    const route = globalThis.DipRecipes?.routes?.find((r) => "play-" + r.id === row.id);
    if (!route) return row;
    const tables = [globalThis.DipRouteTranslations, globalThis.DipRouteJA, globalThis.DipRouteKO];
    const matches = (text, en) => text === en || tables.some((table) => text === table?.[en]);
    function translateStop(section, index) {
      const stage = route.stages[index];
      const prefix = index + 1 + ". ";
      if (!stage || !section.startsWith(prefix)) return section;
      const lines = section.slice(prefix.length).split("\n");
      const [name, ...words] = lines[0].split(" · ");
      if (lines.length !== 2 || !matches(name, stage.name)) return section;
      const label = words.join(" · ");
      const choice = stage.options.find((o) => matches(label, o.label) && matches(lines[1], o.note));
      if (!choice) return section;
      return prefix + routeText(stage.name) + " · " + routeText(choice.label) + "\n" + routeText(choice.note);
    }
    const result = row.result.split("\n\n").map(translateStop).join("\n\n");
    const name = matches(row.name, route.name) ? routeText(route.name) : row.name;
    return { ...row, name, result };
  }
  function sprite(i, element) {
    const icon = element("i", "", "charm");
    icon.style.backgroundPosition = [0, 33.333, 66, 99.4][i % 4] + "% " + (Math.floor(i / 4) * 100) / 3 + "%";
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  function make({
    page,
    body,
    foot,
    element,
    button,
    store,
    home,
    openGame,
    openTicket,
    busy,
    say,
    canWrite,
    memory,
  }) {
    const routes = DipRecipes.routes;
    const back = () => button(t("Three Spins", "三连转", "3連スピン", "세 번 돌리기"), home);
    const stamp = (n) => (n >= 3 ? "foil" : n ? "collected" : "locked");
    const status = (n) =>
      n >= 3
        ? t("Foil", "闪卡", "キラ", "홀로그램")
        : n
          ? t("Collected", "已收藏", "入手済み", "수집 완료")
          : t("Locked", "未解锁", "未入手", "잠김");
    const id = (i) => String(i + 1).padStart(2, "0");
    let currentLeaf = 0;
    function book() {
      if (busy()) return;
      page(t("Charm book", "挂饰册", "チャーム帳", "참 도감"), "cabinet album");
      const holder = element("div", "", "stagewrap");
      const spread = element("div", "", "device binder");
      const report = element(
        "p",
        t("Checking your collection…", "正在查看收藏…", "コレクションを確認中…", "수집 현황 확인 중…"),
        "book-info",
      );
      holder.append(spread);
      const pager = element("div", "", "pager");
      const sides = [
        t("Day trippers", "白日漫游", "昼のおでかけ", "낮 나들이"),
        t("After hours", "夜游时光", "夜のおでかけ", "밤 나들이"),
      ];
      function flip(i) {
        currentLeaf = i;
        spread.classList.toggle("turned", !!i);
        [...pager.children].forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
      }
      sides.forEach((label, i) => pager.append(button(label, () => flip(i))));
      flip(currentLeaf);
      body.append(pager, holder, report);
      foot.append(
        back(),
        button(t("Ticket roll", "票根册", "チケット帳", "티켓 모음"), () => roll(), "primary"),
      );
      const show = (counts) => {
        if (!spread.isConnected) return;
        const total = routes.filter((r) => counts.get(r.id)).length;
        const foil = routes.filter((r) => counts.get(r.id) >= 3).length;
        report.textContent = t(
          "Keep a themed plan for a charm. Keep three for foil. Tap a charm to explore.",
          "保存主题计划的票根就能得到挂饰。同一主题集满三张可点亮闪卡。点挂饰看看吧！",
          "テーマのチケットを保存するとチャームを入手。3枚でキラ仕様に！タップして開こう。",
          "테마 티켓을 저장하면 참이 생겨요. 같은 테마로 세 장을 모으면 홀로그램이 돼요. 참을 눌러 보세요!",
        );

        for (let side = 0; side < 2; side++) {
          const leaf = element("div", "", "leaf leaf-" + side);
          leaf.append(
            element("h2", sides[side]),
            element(
              "span",
              side
                ? t(foil + " FOIL", foil + " 张闪卡", "キラ " + foil + "個", "홀로그램 " + foil + "개")
                : total + " / 16",
              "counter",
            ),
          );
          for (let i = side * 8; i < (side + 1) * 8; i++) {
            const n = counts.get(routes[i].id) || 0;
            const tile = button("", () => detail(i, n), "sleeve " + stamp(n));
            tile.setAttribute("aria-label", charmList()[i][0] + t(", ", "，", "、", ", ") + status(n));
            tile.title = routeText(routes[i].name);
            tile.append(
              sprite(i, element),
              element("span", charmList()[i][0]),
              element("small", n >= 3 ? "✦" : n ? "✓" : id(i)),
            );
            leaf.append(tile);
          }
          leaf.addEventListener("focusin", () => flip(side));
          spread.append(leaf);
        }
      };
      if (!canWrite()) show(practiceCounts());
      else
        store.stamps().then(show, () => {
          if (spread.isConnected)
            report.textContent = t(
              "Could not load your collection. Reopen the book to try again.",
              "暂时无法读取收藏，请重新打开挂饰册再试。",
              "コレクションを読み込めません。チャーム帳を開き直してください。",
              "수집 현황을 불러올 수 없어요. 참 도감을 다시 열어 주세요.",
            );
        });
    }
    function practiceCounts() {
      const counts = new Map();
      for (const row of memory) counts.set(row.id.slice(5), (counts.get(row.id.slice(5)) || 0) + 1);
      return counts;
    }
    function detail(i, n) {
      const [name, title, task] = charmList()[i],
        route = routes[i];
      page(t("Charm ", "挂饰 ", "チャーム ", "참 ") + id(i) + " / 16", "charm-detail");
      const ticket = element("div", "", "keepsake " + stamp(n));
      ticket.append(
        sprite(i, element),
        element("h2", name),
        element("small", status(n) + " · " + n + t(n === 1 ? " ticket" : " tickets", " 张票根", "枚", "장")),
      );
      const bonus = element("div", "", "bonus");
      bonus.append(
        element("small", routeText(route.name)),
        element("h2", n ? title : t("Bonus challenge", "隐藏挑战", "おまけチャレンジ", "보너스 도전")),
        element(
          "p",
          n
            ? task
            : routeText(route.description) +
                t(
                  " Keep this plan’s ticket to reveal the challenge.",
                  "保存这条路线的票根，就能解锁挑战。",
                  "このプランのチケットを保存すると、チャレンジが開きます。",
                  " 이 계획의 티켓을 저장하면 도전 과제가 열려요.",
                ),
        ),
      );
      if (n && n < 3) {
        const remaining = t(
          3 - n + " more " + (n === 2 ? "ticket" : "tickets") + " to earn foil.",
          "再集 " + (3 - n) + " 张票根，点亮闪卡！",
          "あと" + (3 - n) + "枚でキラ仕様に！",
          "티켓 " + (3 - n) + "장 더 모으면 홀로그램으로 변해요!",
        );
        bonus.append(element("strong", remaining));
      }
      body.append(ticket, bonus);
      foot.append(
        button(t("Charm book", "挂饰册", "チャーム帳", "참 도감"), book),
        button(
          t("Play route", "玩这条路线", "このルートで遊ぶ", "이 코스로 놀기"),
          () => openGame(route.id),
          "primary",
        ),
      );
    }
    async function roll() {
      if (busy()) return;
      page(t("Ticket roll", "票根册", "チケット帳", "티켓 모음"), "cabinet roll");
      body.append(
        element(
          "p",
          t(
            "Plans and champions from Draw history. Clearing history leaves your charm counts intact.",
            "这里收录了抽取历史中的计划和冠军。清空历史不会影响挂饰的收集进度。",
            "履歴に残したプランと優勝者です。履歴を消してもチャームの数は変わりません。",
            "추첨 기록에 남은 계획과 우승 후보예요. 기록을 지워도 모은 참의 개수는 그대로예요.",
          ),
          "book-info",
        ),
      );
      const list = element("div", "", "roll-grid");
      const more = button(t("Earlier tickets", "更早的票根", "以前のチケット", "이전 티켓"), load);
      let before;
      body.append(list);
      foot.append(button(t("Charm book", "挂饰册", "チャーム帳", "참 도감"), book), back());
      async function load() {
        more.disabled = true;
        try {
          const rows = canWrite() ? await store.tickets(before) : memory.slice(before || 0, (before || 0) + 9);
          if (!list.isConnected) return;
          for (const saved of rows) {
            const row = ticket(saved);
            before = canWrite() ? row.seq : (before || 0) + 1;
            const i = routes.findIndex((route) => "play-" + route.id === row.id);
            const stub = button("", () => openTicket(row, roll, "collection"), "stub");
            stub.append(
              i < 0 ? element("b", row.id === "play-knockout" ? "VS" : "★") : sprite(i, element),
              element("small", new Date(row.drawn).toLocaleDateString(globalThis.DipLang?.locale)),
              element("h2", row.name),
              element(
                "span",
                row.result
                  .split("\n")
                  .filter(Boolean)
                  .filter((line) => i < 0 || /^\d\./.test(line))
                  .join("\n"),
              ),
              element("small", t("Open ticket  →", "打开票根  →", "チケットを開く  →", "티켓 열기  →")),
            );
            list.append(stub);
          }
          if (rows.length === 9) foot.append(more);
          else more.remove();
          if (!list.children.length) {
            const empty = element("div", "", "empty-roll");
            empty.append(
              sprite(0, element),
              element("h2", t("Your first ticket", "第一张票根", "初めてのチケット", "첫 티켓")),
              element(
                "p",
                t(
                  "Finish three spins or a knockout, then choose Keep ticket.",
                  "完成一次三连转或淘汰赛，然后选择「保存票根」。",
                  "3連スピンか勝ち抜き戦を終えたら「チケットを保存」を選んでみよう。",
                  "세 번 돌리기나 토너먼트를 마친 뒤 ‘티켓 저장’을 눌러 보세요.",
                ),
              ),
              button(t("Find a route", "挑条路线", "ルートを探す", "코스 찾기"), home, "primary"),
            );
            list.append(empty);
          }
        } catch {
          if (list.isConnected)
            say(
              t(
                "Could not load your tickets. Reopen your book.",
                "无法读取票根，请重新打开挂饰册。",
                "チケットを読み込めません。チャーム帳を開き直してください。",
                "티켓을 불러올 수 없어요. 참 도감을 다시 열어 주세요.",
              ),
            );
        } finally {
          more.disabled = false;
        }
      }
      await load();
    }
    return { book, roll, counts: async () => (canWrite() ? store.stamps() : practiceCounts()) };
  }
  globalThis.DipAlbum = {
    sprite,
    make,
    ticket,
    get charms() {
      return charmList();
    },
  };
})();
