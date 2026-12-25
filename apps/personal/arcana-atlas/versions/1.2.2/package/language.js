(() => {
  "use strict";

  const languages = ["en", "ja", "zh-CN"];
  const messages = {
    // English, Japanese, Simplified Chinese
    brand: ["Arcana Atlas", "星図タロット", "星图塔罗"],
    language: ["Language", "言語", "语言"],
    navigation: ["Main navigation", "メインナビゲーション", "主导航"],
    reading: ["Card table", "カードテーブル", "牌桌"],
    journal: ["My journal", "私の日記", "我的日记"],
    readingTitle: ["Three-card reading", "3枚のカードリーディング", "三牌占读"],
    readingIntro: ["Explore your question through situation, insight, and next action.", "現状・気づき・次の一歩から、今の問いを見つめます。", "从现状、启示与行动，读一读此刻的问题。"],
    expand: ["Expand table ↗", "テーブルを広げる ↗", "展开牌桌 ↗"],
    spreadTitle: ["Three-card spread", "3枚のカード展開", "三张牌阵"],
    spreadLabel: ["Three tarot cards", "3枚のタロットカード", "三张塔罗牌"],
    awaitingDraw: ["Ready to draw", "カードを引く前", "待抽牌"],
    revealedCount: ["Revealed {count} / 3", "{count} / 3 枚を公開", "已翻 {count} / 3"],
    initialHint: ["Click a card back or Draw three cards to begin.", "カードの裏面を押すか、「3枚引く」を選んでください。", "点击牌背或「抽三张牌」开始。"],
    revealedHint: ["All three cards are revealed.", "3枚すべて表になりました。", "三张牌均已翻开。"],
    revealHint: ["Choose a face-down card to reveal it.", "裏向きのカードを選んで表にします。", "轻点一张背面朝上的牌。"],
    questionTitle: ["What is on your mind?", "何が気になっていますか？", "你想问什么？"],
    questionHelp: ["Write a question to explore, or leave it blank.", "考えてみたい問いを書きます。空欄でも構いません。", "写下想探索的问题，也可以留白。"],
    questionExample: ["Where could I put my energy today?", "今日は何に力を注ぐとよいだろう？", "今天，我可以把精力放在哪里？"],
    promptIdeas: ["Question ideas", "問いのヒント", "提问灵感"],
    work: ["Work", "仕事", "工作"],
    relationships: ["Relationships", "人間関係", "关系"],
    growth: ["Growth", "成長", "成长"],
    workQuestion: ["What small task at work could I move forward first?", "仕事でまず一歩進められる小さなことは何だろう？", "工作中，我可以先推进哪一件小事？"],
    relationshipQuestion: ["How could I be more honest about what I need?", "自分が必要としていることを、どうすれば素直に伝えられるだろう？", "我可以怎样更坦诚地表达自己的需要？"],
    growthQuestion: ["What deserves a little more of my time right now?", "今、もう少し時間をかけたいことは何だろう？", "此刻，有什么值得我给自己多一点时间？"],
    importQuestion: ["Open question from file", "ファイルから問いを開く", "从文件取题"],
    photoTitle: ["Choose a PNG photo of your spread (up to 4 MiB)", "カード展開のPNG画像を選ぶ（最大4 MiB）", "选择一张不超过 4 MiB 的 PNG 牌阵照片"],
    recognizeCards: ["Recognize physical cards", "実物のカードを読み取る", "辨认实体牌"],
    reviewCards: ["Check the three cards", "3枚のカードを確認", "核对三张牌"],
    selectActualCards: ["Select the cards you see, from left to right.", "実際のカードを左から順に選んでください。", "按从左到右的顺序选择实际牌面。"],
    useSpread: ["Use this spread", "この展開を使う", "采用牌阵"],
    cancel: ["Cancel", "キャンセル", "取消"],
    chooseCard: ["Choose a card", "カードを選択", "请选择"],
    drawCards: ["Draw three cards", "3枚引く", "抽三张牌"],
    newQuestion: ["Start a new question", "新しい問いを始める", "重新提问"],
    interpret: ["AI interpretation", "AIリーディング", "AI 解读"],
    cancelInterpretation: ["Cancel interpretation", "リーディングを中止", "取消解读"],
    save: ["Save to journal", "日記に保存", "保存到日记"],
    savePending: ["Saving…", "保存中…", "保存中…"],
    saved: ["Saved to journal", "日記に保存済み", "已保存到日记"],
    viewInterpretation: ["View interpretation ↓", "リーディングを表示 ↓", "查看解读 ↓"],
    majorArcana: ["Major Arcana · 22 cards", "大アルカナ · 22枚", "大阿卡纳 · 22 张牌"],
    interpretationBody: ["AI interpretation text", "AIリーディングの本文", "AI 解读正文"],
    reflection: ["My reflection", "私の振り返り", "我的手记"],
    reflectionExample: ["What did you first notice about these three cards?", "この3枚を見て、最初に何を感じましたか？", "看到这三张牌，你想到的第一件事是什么？"],
    illustrationAlt: ["An illustration inspired by this spread", "この展開をもとに作成したイラスト", "为本次牌阵生成的意象插画"],
    illustrationCaption: ["Illustration for this spread", "この展開のイラスト", "本次牌阵的意象"],
    toChat: ["Bring to Chat", "Chatに追加", "带到 Chat"],
    speak: ["Read spread aloud", "展開を読み上げる", "朗读牌阵"],
    stopSpeech: ["Stop reading aloud", "読み上げを停止", "停止朗读"],
    exportMarkdown: ["Export Markdown", "Markdownを書き出す", "导出 Markdown"],
    illustrate: ["Illustrate spread", "展開のイラストを作る", "绘制牌阵意象"],
    cardNotes: ["Card notes", "カードのメモ", "牌面笔记"],
    journalIntro: ["Revisit saved questions, spreads, and interpretations.", "保存した問い、カードの展開、リーディングを振り返ります。", "重温保存过的问题、牌阵与解读。"],
    situation: ["Situation", "現状", "现状"],
    insight: ["Insight", "気づき", "启示"],
    action: ["Next action", "次の一歩", "行动"],
    retry: ["Please try again.", "もう一度お試しください。", "请重试。"],
    openAppSettings: ["Save your spread if needed, then open App settings above the card table.", "必要なら展開を保存し、カードテーブルの上にある「App settings」を開いてください。", "可先保存当前牌阵，再点牌桌上方的 App settings。"],
    allowExternal: ["This app needs permission to send your question to the selected service. {settings} To approve each prompt, enable “Allow external/compatible AI after reviewing each prompt” and save.", "選択したサービスに問いを送るには許可が必要です。{settings} 送信内容を毎回確認するには「Allow external/compatible AI after reviewing each prompt」を有効にして保存します。", "应用尚未获准向所选服务发送问题。{settings} 如同意逐次确认发送，勾选「Allow external/compatible AI after reviewing each prompt」并保存。"],
    allowModel: ["AI interpretation needs the ai.generate permission. {settings} Enable ai.generate, choose a model provider and model, and save.", "AIリーディングには ai.generate の許可が必要です。{settings} ai.generate を有効にし、プロバイダーとモデルを選んで保存します。", "AI 解读需要 ai.generate 权限。{settings} 勾选 ai.generate，选择模型提供方和模型后保存。"],
    chooseModel: ["Choose a model for this app first. {settings} Select a model provider and model, then save.", "先にこのアプリで使うモデルを選んでください。{settings} プロバイダーとモデルを選んで保存します。", "请先为应用选模型。{settings} 选择模型提供方和模型后保存。"],
    modelDeclined: ["Sending was cancelled. Select AI interpretation to try again.", "送信をキャンセルしました。「AIリーディング」から再開できます。", "已取消发送。可再点「AI 解读」继续。"],
    modelIncomplete: ["Cove did not receive a complete interpretation. Save the spread, then try a short prompt with the same model in Cove Chat to see the error.", "結果を最後まで取得できませんでした。展開を保存し、Cove Chat で同じモデルに短い問いを送るとエラーを確認できます。", "Cove 未取得完整解读。可先保存牌阵，用普通 Cove Chat 的同一服务和模型测试一句短问题，查看错误。"],
    modelPending: ["The result is still pending. Check Recent AI results in App settings before trying again.", "結果はまだ保留中です。再試行の前に「App settings」の「Recent AI results」を確認してください。", "结果仍在等待。重试前请在 App settings → Recent AI results 查看任务。"],
    modelFailed: ["Interpretation incomplete. {reason}", "リーディングを完了できませんでした。{reason}", "解读未完成。{reason}"],
    draftSaved: ["Draft saved", "下書きを保存しました", "草稿已存"],
    grantPermission: ["Review this permission in App settings. {reason}", "「App settings」でこの権限を確認してください。{reason}", "可在本应用的 App settings 查看这项权限。{reason}"],
    modelLanguage: ["English", "Japanese", "Simplified Chinese"],
    turnedOver: ["All cards are revealed. Select AI interpretation when you are ready.", "すべて表になりました。準備ができたら「AIリーディング」を選んでください。", "三张牌已翻开，可以点「AI 解读」。"],
    openInCove: ["Open Arcana Atlas in Cove Mini Apps to use AI interpretation.", "AIリーディングを使うには、Cove の Mini Apps から開いてください。", "请从 Cove 的 Mini Apps 中打开星图塔罗，再使用 AI 解读。"],
    awaitingReview: ["Interpretation requested. If Cove asks for confirmation, review the model and prompt.", "リーディングをリクエストしました。確認画面が表示されたら、モデルと送信内容を確認してください。", "已请求解读。如出现确认框，请核对模型和发送内容。"],
    noModelText: ["The model returned no text. Try again.", "モデルから文章が返りませんでした。もう一度お試しください。", "模型没有返回文字，可以再试一次。"],
    readingReady: ["Interpretation ready. View it or save the spread to your journal.", "リーディングができました。表示するか、展開を日記に保存できます。", "解读已完成，可以查看或保存到日记。"],
    cancelFailed: ["Cancellation incomplete. {reason}", "中止を完了できませんでした。{reason}", "取消未完成。{reason}"],
    recordChanged: ["This entry changed. Export your version, then reopen the entry from the journal.", "この記録は変更されています。現在の内容を書き出してから、日記で開き直してください。", "这条记录已发生变化。请先导出当前版本，再从日记重新打开。"],
    savedNotice: ["Your question, spread, and notes are saved in the local journal.", "問い、展開、メモをこの端末の日記に保存しました。", "已将提问、牌阵和笔记保存到本机日记。"],
    saveUnconfirmed: ["The save could not be confirmed. Check the journal before retrying. {reason}", "保存を確認できませんでした。再試行の前に日記を確認してください。{reason}", "保存未获确认，请到日记查看后再试。{reason}"],
    physicalChosen: ["The checked physical cards are ready.", "確認した実物のカードを反映しました。", "已采用核对过的实体牌阵。"],
    drawnNotice: ["Three cards drawn. Select one to reveal its image and meaning.", "3枚引きました。1枚選ぶと絵柄と意味が表示されます。", "已抽出三张牌。点击一张牌，查看它的牌面和含义。"],
    allRevealed: ["The spread is revealed. Ask for an interpretation or save it directly.", "展開が揃いました。リーディングを依頼するか、そのまま保存できます。", "牌阵已揭晓。可以请求 AI 解读，也可以直接保存。"],
    cardAtPosition: ["{position}: {card}", "{position}：{card}", "{position}：{card}"],
    openEntry: ["Open journal entry", "日記の記録を開く", "打开日记"],
    replaceDraft: ["Opening this entry replaces the unsaved spread. Continue?", "この記録を開くと、未保存の展開が置き換わります。続けますか？", "打开这条日记会替换未保存的牌桌。继续打开吗？"],
    entryMissing: ["This entry is no longer available.", "この記録は見つかりません。", "这条记录已不存在。"],
    entryOpened: ["Journal entry opened.", "日記の記録を開きました。", "已打开日记。"],
    openEntryFailed: ["Couldn't open the journal entry. {reason}", "日記の記録を開けませんでした。{reason}", "打开日记失败。{reason}"],
    journalEmpty: ["Your journal is empty. Reveal three cards and save your spread to see it here.", "日記はまだ空です。3枚のカードを表にして展開を保存すると、ここに表示されます。", "日记还是空的。翻开三张牌后，点「保存到日记」就能在这里找到它们。"],
    untitled: ["Untitled spread", "タイトルのない展開", "无题牌阵"],
    earlierEntries: ["Show earlier entries", "以前の記録を表示", "查看更早的记录"],
    retryJournal: ["Reload journal", "日記を読み込み直す", "重新加载日记"],
    revealCard: ["Reveal card {number}, {position}", "{number}枚目をめくる（{position}）", "翻开第{number}张牌，{position}"],
    drawForPosition: ["Draw three cards to see {position}", "3枚引いて{position}のカードを見る", "抽取三张牌，查看{position}"],
    revealRemaining: ["Reveal remaining cards ({count})", "残り{count}枚をめくる", "翻开剩余 {count} 张"],
    interpreting: ["Interpreting…", "リーディング中…", "正在解读…"],
    interpretAgain: ["Generate interpretation again", "リーディングをやり直す", "重新生成解读"],
    discardReading: ["Set aside this unsaved spread and start a new question?", "未保存の展開を閉じて、新しい問いを始めますか？", "当前牌桌尚未保存到日记。要放下这次牌阵，重新提问吗？"],
    rephrase: ["Edit your question or draw again with the same question.", "問いを書き直すか、同じ問いでもう一度引けます。", "可以改写问题，也可以保留原来的问题再抽一次。"],
    openInHost: ["Open in Cove to use AI and the local journal.", "AIと端末内の日記を使うには、Coveで開いてください。", "请在 Cove 中打开，以使用 AI 和本机日记。"],
    draftRestored: ["Your last spread was restored.", "最後の展開を復元しました。", "已恢复上次的牌桌。"],
    journalUnavailable: ["Journal unavailable. {reason}", "日記を開けません。{reason}", "日记暂时无法打开。{reason}"],
    languageFailed: ["Couldn't save the language preference. {reason}", "言語設定を保存できませんでした。{reason}", "语言设置未能保存。{reason}"],
    invalidSpread: ["Three distinct cards are required.", "異なる3枚のカードが必要です。", "牌面数据不完整。"],
    unknownCard: ["Unknown card.", "不明なカードです。", "不认识这张牌。"],
    question: ["Question", "問い", "问题"],
    readingHeading: ["Interpretation", "リーディング", "解读"],
    noteHeading: ["Reflection", "振り返り", "手记"],
    excerpt: ["(Excerpt)", "（抜粋）", "（内容已节选）"],
    noSpread: ["Draw a spread at the card table first.", "先にカードテーブルでカードを引いてください。", "请先在牌桌抽牌。"],
    unrevealedSpread: ["Reveal all three cards at the table first.", "先にカードテーブルで3枚すべて表にしてください。", "请先在牌桌翻开三张牌。"],
    draftConflict: ["Another window updated the spread. Save it to the journal if needed, then reopen the app.", "別のウィンドウが展開を更新しました。必要に応じて日記に保存し、アプリを開き直してください。", "其他窗口已更新牌桌。可先手动保存到日记，再重新打开。"],
    draftUnconfirmed: ["The draft save could not be confirmed. {reason}", "下書きの保存を確認できませんでした。{reason}", "草稿未获确认。{reason}"],
    distinctCards: ["Choose three different Major Arcana cards.", "異なる大アルカナを3枚選んでください。", "请选择三张不同的大阿卡纳。"],
    invalidImage: ["This image could not be read.", "この画像を読み込めませんでした。", "图像格式无法读取。"],
    imageTooLarge: ["The illustration exceeds the journal thumbnail limit. Try another image.", "イラストが日記のサムネイル上限を超えています。別の画像でお試しください。", "插画超过日记缩略图限制，请换一张。"],
    invalidQuestionFile: ["Choose a question file with 1 to 500 characters.", "1〜500文字の問いが入ったファイルを選んでください。", "请选择包含 1 至 500 个字符的问题文本。"],
    questionImported: ["Question imported. You can edit it before drawing.", "問いを読み込みました。カードを引く前に編集できます。", "已填入问题，可先修改再抽牌。"],
    entryTooLong: ["This entry is long. Select an excerpt from the app context in Chat.", "記録が長いため、Chatのアプリコンテキストから抜粋を選んでください。", "这条记录较长，请在 Chat 的应用上下文中选取节选。"],
    addedToChat: ["Spread added to your Chat draft. Review it before sending.", "展開をChatの下書きに追加しました。送信前に確認してください。", "牌阵已加入 Chat 草稿，可检查后发送。"],
    readingTooLong: ["Shorten the interpretation before reading it aloud.", "読み上げる前にリーディングの文章を短くしてください。", "正文太长，请缩短解读后再朗读。"],
    exported: ["Your Markdown download has started.", "Markdownのダウンロードを開始しました。", "已开始下载本次牌阵的 Markdown。"],
    illustrationReady: ["Illustration added. Save the spread to keep it in the journal.", "イラストを追加しました。展開を保存すると日記に残せます。", "已采用插画。点击「保存到日记」可与本次牌阵一起收藏。"],
    openLive: ["Open card table ↗", "カードテーブルを開く ↗", "打开牌桌 ↗"],
    selectedSpread: ["Selected spread", "選択した展開", "已选的牌阵"],
    noSnapshot: ["No spread was saved with this message.", "このメッセージには展開が保存されていません。", "没有随这条消息保存的牌阵。"],
    browseSnapshots: ["Browse selected entries", "選択した記録を切り替える", "浏览已选记录"],
    previous: ["Previous", "前へ", "上一条"],
    next: ["Next", "次へ", "下一条"],
  };

  const attributes = {
    "data-i18n-label": "aria-label",
    "data-i18n-placeholder": "placeholder",
    "data-i18n-title": "title",
    "data-i18n-alt": "alt",
  };
  let language = "en";

  function t(key, values = {}, locale = language) {
    const index = Math.max(languages.indexOf(locale), 0);
    return messages[key][index].replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
  }

  function setLanguage(locale) {
    language = languages.includes(locale) ? locale : "en";
    document.documentElement.lang = language;
    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = t(element.dataset.i18n);
    }
    for (const [marker, attribute] of Object.entries(attributes)) {
      for (const element of document.querySelectorAll("[" + marker + "]")) {
        element.setAttribute(attribute, t(element.getAttribute(marker)));
      }
    }
  }

  function positions(locale = language) {
    return ["situation", "insight", "action"].map(key => t(key, {}, locale));
  }

  function formatDate(iso, weekday) {
    return new Intl.DateTimeFormat(language, {
      year: "numeric", month: "long", day: "numeric", ...(weekday ? { weekday: "long" } : {}),
    }).format(new Date(iso));
  }

  window.ArcanaText = {
    t, languages, setLanguage, positions, formatDate,
    get language() { return language; },
    get speechLanguage() { return { en: "en-US", ja: "ja-JP", "zh-CN": "zh-CN" }[language]; },
  };
})();
