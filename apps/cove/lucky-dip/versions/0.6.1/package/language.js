(() => {
  "use strict";
  const { t } = DipLocale;
  const catalog = {
    lunch:
      "午饭|拉面|墨西哥卷饼|石锅拌饭|炸豆丸子卷|饺子|夏威夷鱼生饭|寿司|泰式炒河粉|越式法棍|猪排咖喱饭|玛格丽特披萨|越南河粉|北非蛋|鱼肉玉米饼|总会三明治|麻婆豆腐",
    weekend:
      "周末|跳蚤市场寻宝|面包店巡游|坐渡轮看日落|图书馆随机挑书|玩轮滑|一个人看日场电影|水边野餐|上陶艺课|骑车去吃早午餐|淘黑胶唱片|黄昏摄影散步|松饼派对|逛植物园|在博物馆速写|唱歌之夜|交换明信片",
    movies:
      "电影|楚门的世界|千与千寻|独领风骚|别告诉她|爱在黎明破晓前|摇滚校园|月升王国|热血警探|公主新娘|美食总动员|了不起的狐狸爸爸|布达佩斯大饭店|降临|花样年华|利刃出鞘|阳光小美女",
    teams: "分组",
    treats:
      "甜点|草莓大福|蛋挞|芒果糯米饭|提拉米苏|西班牙油条|薄荷巧克力甜筒|柠檬方糕|果仁蜜饼|抹茶卷|肉桂卷|黑芝麻糊|蜜桃酥烤派",
    dates:
      "约会|交换歌单|给彼此挑一本书|一笔画出对方|从和面开始做意面|拍一条大头贴|策划十美元野餐|寻找全城最好吃的薯条|逛夜市|给未来写明信片|重拍一张老照片|交换最爱的电影|一起学一支舞",
    games:
      "聚会游戏|你比我猜|两真一假|盲画人像|纸飞机比赛|二十问|一人一词编故事|猜歌名|拼图竞速|画画传声筒|反向捉迷藏|词语接龙|拇指大战",
    breaks:
      "小休|泡杯冰茶|画只小怪兽|找五件绿色的东西|给一株植物浇水|折纸船|听一首歌|看云|写一首俳句|出门走一圈|学一个新词|道一声谢|寻找一束阳光",
    prompts:
      "灵感|时间尽头的小餐馆|火星上最后一家自助洗衣店|一把有记忆的伞|寄给大海的信|两只休假的幽灵|地铁里的花园|冰下的游戏厅|钟表里的城市|月亮坐上夜班车|失踪袜子地图册|学会脸红的机器人|自动售货机的秘密生活",
    chores:
      "家务|整理一层架子|清空一个包|擦镜子|给袜子配对|清扫玄关|回收旧信件|整理一个抽屉|洗杯子|换枕套|擦洗水槽|整理线缆|收拾书桌",
    walks:
      "散步|找一块手绘招牌|沿最安静的街走|找屋顶花园|找心形的叶子|去看附近最老的树|拍一张倒影|找三扇蓝色的门|寻找马赛克拼图|换条路去公园|找一间迷你共享书屋|收集五种街头声音|速写一个橱窗",
    dinner:
      "晚餐|蘑菇烩饭|番茄土豆团子|味噌三文鱼|黑豆玉米饼|印度烤奶酪|青酱意面|菲律宾醋焖鸡|蔬菜火锅|泡菜炒饭|牧羊人派|炖扁豆|柠檬米粒面",
  };
  const japanese = {
    lunch:
      "ランチ|ラーメン|ブリトー|ビビンバ|ファラフェルラップ|餃子|ポキ丼|寿司|パッタイ|バインミー|カツカレー|マルゲリータ|フォー|シャクシュカ|魚のタコス|クラブサンド|麻婆豆腐",
    weekend:
      "週末|フリマで宝探し|パン屋巡り|夕暮れのフェリー|図書館で本をくじ引き|ローラースケート|ひとりで昼の映画館|水辺でピクニック|陶芸体験|自転車でブランチへ|レコード探し|夕暮れの写真散歩|パンケーキパーティー|植物園を散歩|美術館でスケッチ|夜のカラオケ|絵はがきを交換",
    movies:
      "映画|トゥルーマン・ショー|千と千尋の神隠し|クルーレス|フェアウェル|ビフォア・サンライズ 恋人までの距離|スクール・オブ・ロック|ムーンライズ・キングダム|ホット・ファズ|プリンセス・ブライド・ストーリー|レミーのおいしいレストラン|ファンタスティック Mr.FOX|グランド・ブダペスト・ホテル|メッセージ|花様年華|ナイブズ・アウト|リトル・ミス・サンシャイン",
    teams: "チーム分け",
    treats:
      "おやつ|いちご大福|エッグタルト|マンゴーもち米|ティラミス|チュロス|チョコミントのコーンアイス|レモンバー|バクラヴァ|抹茶ロール|シナモンロール|黒ごまのおしるこ|ピーチコブラー",
    dates:
      "デート|プレイリスト交換|お互いに本を選ぶ|一筆書きで似顔絵|生地からパスタ作り|プリクラを撮る|10ドルでピクニックを計画|街で一番のポテトを探す|夜市に出かける|未来に絵はがきを書く|昔の写真を再現|好きな映画を紹介し合う|一緒にダンスを覚える",
    games:
      "パーティー|ジェスチャーゲーム|本当の話2つと嘘1つ|目を閉じて似顔絵|紙飛行機大会|20の質問|一語ずつ物語を作る|曲名当て|パズル早解き|お絵描き伝言ゲーム|逆かくれんぼ|しりとり|指相撲",
    breaks:
      "ひと休み|アイスティーを作る|小さな怪物を描く|緑色のものを5つ探す|植物に水をやる|紙の舟を折る|1曲聴く|雲を眺める|俳句を詠む|近所を一周|新しい言葉を覚える|ありがとうを伝える|一筋の光を探す",
    prompts:
      "創作のお題|時の果ての食堂|火星最後のコインランドリー|記憶を持つ傘|海への手紙|休暇中の幽霊ふたり|地下鉄の庭|氷の下のゲームセンター|時計の中の街|夜行バスに乗る月|消えた靴下の地図帳|顔を赤らめるロボット|自販機の秘密の暮らし",
    chores:
      "家事|棚を一段整理|かばんの中を空にする|鏡を磨く|靴下をペアにする|玄関を掃く|古い郵便物を資源ごみへ|引き出しを一つ整理|マグカップを洗う|枕カバーを替える|流しを磨く|ケーブルを整理|机を片付ける",
    walks:
      "散歩|手描きの看板を探す|静かな道を歩く|屋上庭園を探す|ハートの葉を見つける|近所で一番古い木を見に行く|水面の映り込みを撮る|青い扉を3つ探す|モザイク模様を見つける|いつもと違う道で公園へ|小さな街角図書館を探す|街の音を5つ集める|ショーウィンドウを描く",
    dinner:
      "晩ごはん|きのこのリゾット|トマトソースのニョッキ|鮭の味噌焼き|黒豆のタコス|パニールティッカ|ジェノベーゼ|鶏のアドボ|野菜鍋|キムチ炒飯|シェパーズパイ|レンズ豆の煮込み|レモン風味のオルゾ",
  };
  const korean = {
    lunch:
      "점심|라멘|부리토|비빔밥|팔라펠 랩|만두|포케|초밥|팟타이|반미|돈가스 카레|마르게리타 피자|쌀국수|샥슈카|생선 타코|클럽 샌드위치|마파두부",
    weekend:
      "주말|벼룩시장 보물찾기|빵집 순례|노을 보며 유람선 타기|도서관에서 무작위로 책 고르기|롤러스케이트 타기|혼자 낮 영화 보기|물가에서 소풍|도예 체험|자전거 타고 브런치 먹으러 가기|레코드 쇼핑|해 질 녘 사진 산책|팬케이크 파티|식물원 산책|미술관에서 스케치|노래방 가기|엽서 교환",
    movies:
      "영화|트루먼 쇼|센과 치히로의 행방불명|클루리스|페어웰|비포 선라이즈|스쿨 오브 락|문라이즈 킹덤|뜨거운 녀석들|프린세스 브라이드|라따뚜이|판타스틱 Mr. 폭스|그랜드 부다페스트 호텔|컨택트|화양연화|나이브스 아웃|미스 리틀 선샤인",
    teams: "팀 나누기",
    treats:
      "디저트|딸기 찹쌀떡|에그타르트|망고 찹쌀밥|티라미수|추로스|민트초코 아이스크림 콘|레몬 바|바클라바|말차 롤케이크|시나몬 롤|흑임자죽|복숭아 코블러",
    dates:
      "데이트|플레이리스트 바꾸기|서로 책 골라 주기|한 줄로 서로의 얼굴 그리기|반죽부터 파스타 만들기|즉석 사진 찍기|10달러로 소풍 계획하기|동네 최고의 감자튀김 찾기|야시장 구경|미래로 엽서 쓰기|옛 사진 그대로 찍기|좋아하는 영화 서로 추천하기|함께 춤 배우기",
    games:
      "모임 놀이|몸으로 말해요|진실 둘 거짓 하나|눈 감고 초상화 그리기|종이비행기 대회|스무고개|한 단어씩 이야기 이어 가기|노래 제목 맞히기|퍼즐 빨리 맞추기|그림 이어 말하기|거꾸로 숨바꼭질|끝말잇기|엄지 씨름",
    breaks:
      "쉬는 시간|아이스티 만들기|작은 괴물 그리기|초록색 물건 다섯 개 찾기|화분에 물 주기|종이배 접기|노래 한 곡 듣기|구름 구경하기|하이쿠 쓰기|동네 한 바퀴 돌기|새 단어 하나 배우기|감사 인사 전하기|햇살 한 줄기 찾기",
    prompts:
      "글감|시간의 끝에 있는 식당|화성의 마지막 빨래방|기억을 간직한 우산|바다에 보내는 편지|휴가 떠난 유령 둘|지하철 정원|얼음 밑 오락실|시계 속 도시|심야 버스를 탄 달|사라진 양말 지도책|얼굴 붉히는 법을 배운 로봇|자판기의 은밀한 생활",
    chores:
      "집안일|선반 한 칸 정리|가방 비우기|거울 닦기|양말 짝 맞추기|현관 쓸기|오래된 우편물 분리배출|서랍 한 칸 정리|머그잔 씻기|베갯잇 교체|싱크대 닦기|케이블 정리|책상 정리",
    walks:
      "산책|손으로 그린 간판 찾기|가장 조용한 길 걷기|옥상 정원 찾기|하트 모양 잎 찾기|동네에서 가장 오래된 나무 찾아가기|비친 풍경 찍기|파란 문 세 개 찾기|모자이크 무늬 찾기|다른 길로 공원 가기|작은 공유 책장 찾기|거리 소리 다섯 가지 모으기|쇼윈도 스케치",
    dinner:
      "저녁|버섯 리소토|토마토 뇨키|된장 연어구이|검은콩 타코|파니르 티카|페스토 파스타|치킨 아도보|채소 전골|김치볶음밥|셰퍼드 파이|렌틸콩 스튜|레몬 오르조",
  };
  const languages = new Map();
  for (const preset of DipEngine.presets) {
    const fields = [catalog, japanese, korean].map((table) => table[preset.id].split("|"));
    const columns = (index) => [
      index < 0 ? preset.name : preset.options[index]?.label,
      ...fields.map((parts) => parts[index + 1]),
    ];
    const matches = (value, index) => value != null && columns(index).includes(value);
    const translate = (value, index) => (matches(value, index) ? (t(...columns(index)) ?? value) : value);
    languages.set(preset.id, {
      name: (value) => translate(value, -1),
      matches,
      option: translate,
      result(value) {
        const i = preset.options.findIndex((_, n) => matches(value, n));
        return i < 0 ? value : translate(value, i);
      },
    });
  }

  // Only localize known factory fields. An imported or cloned list is user data.
  function view(set) {
    const map = languages.get(set.id);
    if (!map) return set;
    const name = set.customName ? set.name : map.name(set.name);
    const options = set.options.map((o, i) => ({
      ...o,
      label: o.customLabel ? o.label : map.option(o.label, i),
    }));
    if (new Set(options.map((o) => o.label.trim().normalize().toLowerCase())).size !== options.length)
      return { ...set, name };
    return { ...set, name, options };
  }
  // Each ticket retains the origin of its text, even when its set is later
  // restored. A factory label and an identically translated custom label may
  // coexist in one pool. In that case neither entry may be merged or renamed.
  function literalFields(set, result) {
    const map = languages.get(set.id);
    if (!map) return 0;
    const index = set.options.findIndex((item) => item.label === result);
    const preserve =
      index >= 0 &&
      (set.options[index].customLabel ||
        !map.matches(result, index) ||
        set.options.some((item, i) => i !== index && map.matches(item.label, index)));
    return (preserve ? 1 : 0) + (set.customName ? 2 : 0);
  }
  function ticket(row) {
    if (!row?.id) return row;
    if (row.id.startsWith("play-")) return globalThis.DipAlbum?.ticket?.(row) ?? row;
    const map = languages.get(row.id);
    let result = row.literal & 1 ? row.result : (map?.result(row.result) ?? row.result);
    if (result.includes("\n"))
      result = result.replace(/^(?:Team (\d+): |第 (\d+) 组：|チーム(\d+)：|(\d+)팀 · )/gm, (_, a, b, c, d) => {
        const n = a || b || c || d;
        return t("Team " + n + ": ", "第 " + n + " 组：", "チーム" + n + "：", n + "팀 · ");
      });
    return { ...row, name: row.literal & 2 ? row.name : (map?.name(row.name) ?? row.name), result };
  }
  function issue(value) {
    if (DipLocale.locale === "en") return value;
    const row = value.match(/^(Option|Name) (\d+) /);
    if (row) {
      const number = row[2],
        name = row[1] === "Name";
      const subject = t(
        "",
        "第 " + number + " 个" + (name ? "姓名" : "选项"),
        number + "番目の" + (name ? "名前" : "候補"),
        number + "번째 " + (name ? "이름" : "후보"),
      );
      if (value.includes("weight"))
        return (
          subject +
          t(
            "",
            "的权重必须是 1 至 99 的整数。",
            "の重みは1〜99の整数にしてください。",
            "의 가중치는 1~99 사이의 정수여야 해요.",
          )
        );
      if (value.includes("duplicate"))
        return (
          subject +
          t(
            "",
            "与之前的内容重复，请改用不同的名称。",
            "が重複しています。別の表記にしてください。",
            "이 중복돼요. 다른 이름을 입력하세요.",
          )
        );
      return (
        subject +
        t(
          "",
          "需在一行内填写 1 至 64 个字符。",
          "を1行に1〜64文字で入力してください。",
          " 칸에 한 줄로 1~64자를 입력하세요.",
        )
      );
    }
    if (value.startsWith("Choose 2 to ")) {
      const max = value.split(" ")[3];
      return t(
        value,
        "请选择 2 至 " + max + " 组。",
        "チーム数は2〜" + max + "にしてください。",
        "팀 수는 2~" + max + "개로 정해 주세요.",
      );
    }
    if (value.startsWith("Enter 2"))
      return value.includes("names")
        ? t(value, "请输入 2 至 48 个姓名。", "名前を2〜48人分入力してください。", "이름을 2~48개 입력하세요.")
        : t(value, "请输入 2 至 48 个选项。", "候補を2〜48個入力してください。", "후보를 2~48개 입력하세요.");
    return value.includes("draw type")
      ? t(value, "请选择抽取方式。", "抽選方法を選んでください。", "뽑기 방식을 선택하세요.")
      : t(
          value,
          "请为选项组填写 1 至 32 个字符的名称。",
          "セット名を1〜32文字で入力してください。",
          "세트 이름을 1~32자로 입력하세요.",
        );
  }
  function change(locale) {
    DipLocale.choose(locale);
    if (typeof document === "undefined") return;
    const el = (id) => document.getElementById(id);
    document.title = t(
      "Lucky Dip",
      "Lucky Dip · 扭蛋决策机",
      "Lucky Dip · おまかせガチャ",
      "Lucky Dip · 결정 뽑기",
    );
    const label = (node, ...words) => node.setAttribute("aria-label", t(...words));
    label(
      document.querySelector("main"),
      "Lucky Dip capsule machine",
      "Lucky Dip 扭蛋决策机",
      "Lucky Dip カプセルマシン",
      "Lucky Dip 캡슐 뽑기",
    );
    label(el("arcade"), "Arcade", "玩法与语言", "遊び方と言語", "놀이와 언어");
    for (const [id, words, hint] of [
      [
        "prev",
        ["Previous set", "上一组", "前のセット", "이전 세트"],
        ["Previous set (Left arrow)", "上一组（左方向键）", "前のセット（←）", "이전 세트(←)"],
      ],
      [
        "next",
        ["Next set", "下一组", "次のセット", "다음 세트"],
        ["Next set (Right arrow)", "下一组（右方向键）", "次のセット（→）", "다음 세트(→)"],
      ],
      [
        "edit",
        ["Edit options", "编辑选项", "候補を編集", "후보 편집"],
        [
          "Edit options or create a set (E)",
          "编辑或新建选项组（E）",
          "候補の編集・新規作成（E）",
          "후보 편집 또는 새 세트 만들기(E)",
        ],
      ],
      [
        "history",
        ["Draw history", "抽取历史", "抽選履歴", "뽑기 기록"],
        ["Draw history (H)", "抽取历史（H）", "抽選履歴（H）", "뽑기 기록(H)"],
      ],
    ]) {
      label(el(id), ...words);
      el(id).title = t(...hint);
    }
    label(el("close"), "Close", "关闭", "閉じる", "닫기");
    el("dial").title = t(
      "Drag or click to draw (Space)",
      "拖动或轻点抽取（空格键）",
      "ドラッグかクリックで抽選（スペース）",
      "잡아 돌리거나 눌러서 뽑기(스페이스)",
    );
    for (const [id, ...words] of [
      ["spins", "Three Spins", "三连转", "3連スピン", "세 번 돌리기"],
      ["versus", "Knockout", "淘汰赛", "勝ち抜き戦", "토너먼트"],
      ["collection", "Charm book", "挂饰册", "チャーム帳", "참 도감"],
      ["lab", "Theme lab", "主题实验室", "テーマラボ", "테마 연구소"],
      ["group", "Group picks", "大家来选", "みんなで選ぶ", "함께 고르기"],
      ["quickTicket", "Ticket", "票根", "チケット", "티켓"],
    ])
      el(id).textContent = t(...words);
  }
  globalThis.DipLang = {
    t,
    change,
    view,
    literalFields,
    ticket,
    issue,
    get locale() {
      return DipLocale.locale;
    },
    label(text) {
      const table = t(null, globalThis.DipRouteTranslations, globalThis.DipRouteJA, globalThis.DipRouteKO);
      return table?.[text] ?? text;
    },
  };
})();
