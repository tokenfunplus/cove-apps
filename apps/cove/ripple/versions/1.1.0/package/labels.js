(() => {
  const glyph = {
    frame: 'M4 3h16v18H4z M8 7h8v7H8z M10 17h4',
    petal:
      'M12 11C6 9 9 2 12 2S18 9 12 11ZM13 12C14 6 22 7 22 11S17 16 13 12ZM13 13C20 12 21 20 17 21S11 17 13 13ZM11 13C13 18 8 23 5 20S6 12 11 13ZM11 12C5 16 1 14 2 10S10 6 11 12Z',
    hearts:
      'M12 18 9 21 2 14C-2 8 5 3 9 8 13 3 20 8 16 14l-2 2M10 10C6 4 13 0 16 5 21 1 25 8 21 12L16 17Z',
    switch: 'M4 8h15l-4-4m5 12H5l4 4',
    mix: 'M12 5v14M5 12h14',

    audio: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m-6 0l6-6',
    info: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 M9 9a3 3 0 1 1 5 2l-2 2v1M12 17h.01',
    undo: 'M8 5L3 10l5 5M4 10h11a5 5 0 0 1 0 10h-3',
    redo: 'M16 5l5 5-5 5m4-5H9a5 5 0 0 0 0 10h3',
    clear: 'M3 7l9-4 9 4-9 4z M3 12l9 4 9-4 M3 17l9 4 9-4',
    drop: 'M12 2C9 8 5 11 5 15a7 7 0 0 0 14 0C19 11 15 8 12 2Z M8 15q0 2 2 3',
    comb: 'M2 20V6q0-2 2-2h16q2 0 2 2v14 M6 9v10M10 9v10M14 9v10M18 9v10',
    swirl: 'M12 12q1-3 3-1c3 4-3 7-6 4C4 10 10 4 16 6c7 2 7 11 1 14C8 25-1 14 4 6q3-5 10-4',
    arrow: 'M3 12h17m-7-7 7 7-7 7',
    left: 'M21 12H4m7-7-7 7 7 7',
    save: 'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
  };
  const icon = (k) =>
    k
      ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + glyph[k] + '"/></svg>'
      : '';
  Object.assign(glyph, {
    gallery: 'M3 4h18v5H3z M4 9v11h16V9 M10 13h4',
    down: 'M6 9l6 6 6-6',
    close: 'M6 6l12 12 M18 6 6 18',
    pencil: 'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1z M14 6l4 4',
    heart: 'M12 21C-9 8 5-2 12 6c7-8 21 2 0 15Z',
    stamp: 'M4 21h16 M3 17v-4h6c2-3-2-5 0-9q3-4 6 0c2 4-2 6 0 9h6v4z',
    play: 'M6 3v18l14-9z',
    share: 'M4 9h16v11H4z M12 3v12 M8 6l4-4 4 4',
    trash: 'M3 6h18 M5 6l1 15h12l1-15 M9 6V3h6v3 M10 10v7 M14 10v7',
  });
  const words = {
    shortLuck: 'Daily|漆运',
    luck: 'Daily draw|今日漆运',
    startLuck: 'Draw my colors|开今日漆池',
    returnLuck: 'Use these colors again|再用这组漆色',
    pendingLuck: 'Continue this palette|继续今日漆池',
    dailyHint:
      'Your first print with today’s personal palette leaves a verse in this copy. A new palette arrives at midnight in Beijing.|当天第一次用专属漆色完成作品，便会留下一支漆签。每天北京时间零点换新。',
    dailyPhone:
      'This saves your daily colors and verse to the paired Mac.|今天的配色与签文会记录在配对的 Mac 上。',
    dailyLater:
      'Finish a piece in these colors to reveal your verse.|用这组颜色完成一件作品，揭晓今日漆签。',
    dailySaved: 'Today’s verse is in Daily draw|今日漆签已收进「今日漆运」',
    luckPast:
      'This palette belongs to a previous day. Open Daily draw for today’s colors.|这组颜色来自前一天。打开「今日漆运」可取今天的颜色。',
    history: 'Recent verses|近七日漆签',
    noHistory:
      'Your first personal print will leave a verse here.|完成第一件专属漆色作品后，漆签会留在这里。',
    tryShared: 'Three colors for everyone|与所有人共用今日三色',
    personal: 'Personal palette|今日专色',
    seasons: 'Seasonal edition|节气限定',
    seasonalHint:
      'A new palette for every solar term. The fittings change with the four seasons.|每个节气一组新漆色，每季一款器物装饰。错过时节，已收藏的作品仍可重温。',
    trySeason: 'Use this edition|用节气限定开池',
    spring: 'Spring|春日',
    summer: 'Summer|夏日',
    autumn: 'Autumn|秋日',
    winter: 'Winter|冬日',
    romance: 'Palettes for two|双人配色',
    duetEnter:
      'Two names make one palette, in either order. Names stay off the print unless you choose seals.|输入两个昵称，顺序互换也能调出同一池漆。默认只取颜色，作品不记录名字。',
    nameA: 'First nickname|第一个昵称',
    nameB: 'Second nickname|第二个昵称',
    addSeals: 'Use the first four characters as seals|各取前四个字，为双扇落印',
    duetStart: 'Start twin fans|用这组漆做双扇',
    duetHint:
      'Take turns dipping on this device. Reveal both prints together.|一人一扇，轮流取景。第二把浮出水面，再一起看。',
    duetTip:
      'Take turns. Tap the hearts for a palette made from two names.|两人轮流入水。点上方双心，用昵称调色。',
    pairPhoto: 'Twin portrait|默契合照',
    pairVerse: 'Together|双扇合签',
    story: 'Print story|漆纹小笺',
    slip: 'Daily verse|今日漆签',
    skip: 'Skip|跳过',
    useTitle: 'Use suggested title|用推荐题名',
    titleHint: 'Suggested|推荐',
    slipFailed:
      'The verse could not be saved. You can still export the poster.|未能保存今日漆签，仍可导出作品海报。',
    modesHelp:
      'Open the flower for seasonal editions, Daily draw for a personal palette, or the hearts for a two-name color mix. Select the line under a finished title to see its story.|点花形图标看节气限定，点「今日漆运」抽专色。选默契双扇后，点双心用名字调色。成品题名下的签文可以点开细看。',
    name: 'Ripple|一池漆',
    tag: '|Ripple',
    pair: 'Twin fans|默契双扇',
    fan: 'Fan|团扇',
    bookmark: 'Bookmark|书签',
    lantern: 'Lantern|灯笼',
    case: 'Phone case|手机壳',
    pin: 'Hairpin|发簪',
    audio: 'Sound|音效',
    help: 'Guide & settings|玩法与设置',
    undo: 'Undo|撤销',
    redo: 'Redo|重做',
    clear: 'Reset bath|重铺水面',
    drop: 'Drop|滴漆',
    comb: 'Comb|梳纹',
    swirl: 'Swirl|旋纹',
    palette: 'Palettes|换一组颜色',
    dip: 'Dip|入水',
    back: 'Back|返回',
    edit: 'Edit|调漆',
    redoDip: 'Dip again|再蘸一次',
    grip: 'Hold to dip · Slide to turn|按住入水 · 左右转动',
    save: 'Export|导出',
    waiting: 'First fan under wraps|第一把扇，先藏起来',
    explain:
      'Pass it on. The pool is exactly as you left it. Move the second fan or turn it as you dip. Both will appear together.|现在把漆池交给另一位。水面已回到入水前，换个位置，或转动扇子。第二把完成后一起揭晓。',
    second: 'Dip the second fan|第二把入水',
    start: 'Tap to drop pigment. Hold for a larger drop.|轻点水面落漆，长按可滴得更大',
    tip1: 'Drag a row of fine teeth through the bath.|划过水面，拉出一排细纹',
    tip2: 'Drag in an arc to curl the colors.|画一道弧，让颜色卷起来',
    tip3: 'Drag to position. Adjust the size above.|拖动取景，在上方调整大小',
    both: 'Pair|合裱',
    wall: 'Wallpaper|壁纸',
    left: 'Left|左扇',
    right: 'Right|右扇',
    w1: 'Left wallpaper|左壁纸',
    w2: 'Right wallpaper|右壁纸',
    fresh: 'Start with clear water|从素池开始',
    reset: 'Mix a new bath|重新调一池',
    first: 'First fan|第一把',
    last: 'Second fan|第二把',
    pause: 'Paused. Hold again to continue.|已暂停，再次按住继续',
    saving: 'Exporting…|导出中…',
    pairTip:
      'Take turns at the same bath. Reveal both fans together.|同一池漆，分两次入水，最后一起揭晓',
    fail: 'Could not export. Check permission or try again.|导出失败，请检查权限后重试',
    today: 'Daily trio|今日三色',
    gallery: 'Collection|收藏馆',
    studio: 'Studio|工作台',
    objects: 'Choose an object|选择器物',
    pool: 'Lacquer bath. Move with arrow keys and press Space to paint.|漆池，可用方向键移动，空格键落漆',
    gleam: 'Move over the print to catch the light|在作品上滑动，看看金箔反光',
    close: 'Close|关闭',
    prev: 'Previous|上一页',
    next: 'Next|下一页',
    remove: 'Delete|删除',
    removeText:
      'Delete this print and its replay from your collection? This cannot be undone.|确定从收藏馆删除这件作品和制作回放吗？删除后无法恢复。',
    sign: 'Seal|落款',
    replay: 'Replay|回放',
    share: 'Chat|聊一聊',
    collect: 'Collect|收藏',
    saved: 'Collected|已收藏',
    working: 'Saving…|收藏中…',
    stamp: 'Personal seal|私人印章',
    stamp1: 'First seal|第一枚印章',
    stamp2: 'Second seal|第二枚印章',
    stampHint: 'Up to four characters. Leave blank for an unsigned print.|最多四个字，留空则不盖章。',
    title: 'Title|作品名',
    apply: 'Apply|确定',
    cancel: 'Cancel|取消',
    ok: 'Done|完成',
    empty: 'Make your first print|留住第一道漆纹',
    emptyHint:
      'Dip an object, then select Collect to keep the print and its replay here.|完成入水后轻点「收藏」，作品和制作回放都会留在这里。',
    storeError:
      'Could not save to this device. Check storage space and try again.|未能保存，请检查设备可用空间后重试。',
    loadError: 'Could not open that print. Try a different one.|作品读取失败，请尝试其他作品。',
    draftError:
      'Draft not saved. Keep this window open and export your work.|草稿保存失败，请保留窗口并导出作品。',
    temporary: 'Storage is unavailable. Export before leaving.|暂时无法存储，请在关闭前导出。',
    phone: 'Save to the paired Mac|收藏到配对的 Mac',
    readOnly:
      'This copy is read-only. Enable editing on the Mac to collect prints.|本副本为只读，在 Mac 上允许编辑后可收藏作品。',
    limit: 'This bath is full. Dip your print or mix a new bath.|这一池已满，请先入水或重新调漆。',
    dateHint:
      'Everyone gets the same pigments, refreshed at midnight in Beijing.|每天北京时间零点换色，所有人共享同样的三种漆。',
    startDaily: 'Use these colors|用这三色开池',
    remix: 'Start with this bath|从这池开始',
    remixHint:
      'Open the original colors and starting pool. Your current bath will be replaced.|按原配色和起始漆面开池，将替换当前草稿。',
    change:
      'Switching colors starts a new bath. Undo brings this one back.|换色将重铺水面，可撤销回到这一池。',
    how: 'Tap to add paint, then comb or swirl. Choose the object beside Dip. Twin fans lets two people take turns on one device.|点水面滴漆，再梳纹或旋纹。点器物名可换器物。选「一池双扇」，两人就能在同一台设备上轮流入水。',
    how2: 'Drag to position. Tap to dip straight, or hold and slide sideways to turn. Release to pause. Choose a size before dipping. Use arrows and Space for keyboard control.|拖动取景，轻点直入。按住左右滑动可转动，松手暂停。取景大小可以在入水前调整。也可以用方向键和空格键操作。',
    soundOn: 'Sound on|音效已开',
    soundOff: 'Sound off|音效已关',
    lang: '简体中文|English',
    image: 'Save image|保存图片',
    movie: 'Save short video|保存短视频',
    recipe: 'Save replay file|导出回放文件',
    import: 'Open replay file|打开回放文件',
    videoHelp:
      'To create a video, save the replay file here, then drop it onto the offline Ripple.html and choose Save short video.|先导出回放文件，拖进离线版 Ripple.html，选择「保存短视频」。',
    again: 'Replay again|重新播放',
    videoFail:
      'Video encoding failed. Try a recent Chrome or Safari browser.|视频编码失败，请尝试新版 Chrome 或 Safari。',
    wait: 'Keep this window open while the video is created.|正在生成视频，请保持窗口打开。',
    unsupported:
      'Export is unavailable in this view. Open the installed app on your Mac.|当前窗口无法导出，请在 Mac 打开已安装的应用。',
    bad: 'This is not a valid Ripple replay file.|无法识别这个回放文件。',
    chatHint:
      'Review a print before attaching it. The preview stays in Cove. Chat receives the title, object and colors.|先检查并选择作品。预览图保留在 Cove，聊天将收到作品名、器物和配色。',
    allowRecipe: 'Include the starting bath so it can be reused|附上起始漆池配方，方便再创作',
    review: 'Review in Cove|在 Cove 中预览',
    chatError:
      'Open this app in Chat and allow sharing to review prints.|请在聊天中打开应用，并允许分享。',
    unsavedTitle: 'Keep this print?|收藏这件作品？',
    unsaved:
      'Leaving now discards this unsaved print. You can keep a copy in your collection.|离开后将丢失这件未收藏的作品。可以先把它放进收藏馆。',
    continue: 'Return to studio|返回工作台',
    ink: 'Pigment|漆色',
    plain: 'Add a drop to the empty bath first.|先在素池里滴一滴漆。',
    view: 'View print|查看作品',
    noStorage:
      'Storage could not start. Reopen Ripple to save work. You can still export.|存储暂时不可用，请重新打开一池漆后再收藏。当前仍可导出作品。',
    retry: 'Try this bath|再用这池漆',
    newEdit: 'Edit a copy|编辑副本',
    recovered: 'Draft restored|已恢复草稿',
    galleryError: 'Collection unavailable. Try reopening Ripple.|收藏馆暂时无法打开，请重试。',
    opening: 'Preparing the bath…|正在调漆…',
    remount: 'Try another object|换器物',
    remountHint:
      'Keep the same pattern. Your collected originals stay in the gallery.|保留这道漆纹，换一件器物。已收藏的原作会保留。',
    scale: 'Print size|取景大小',
    restart: 'Reset this dip|重新取景',
    resume: 'Continue|继续入水',
    pauseDip: 'Tap to pause|轻点暂停',
    discard: 'Leave this pair?|放弃这对扇子？',
    discardText:
      'The first fan is still hidden. Leaving will discard it and return to the bath.|第一把扇还藏着。返回调漆会放弃这把扇子。',
    discardConfirm: 'Discard first fan|放弃第一把',
    keepRedip: 'Collect and dip again|收藏后重新入水',
    redipHint:
      'The next completed dip will replace this unsaved print. You can still go back while dipping.|下一次入水完成后会替换这件未收藏的作品。入水途中可以返回原作。',
    keepFirst: 'Save and return|收藏并返回',
    paper: 'Rice paper|宣纸',
    inkPaper: 'Ink wash|墨色',
    pairSet: 'Pair and both wallpapers|双扇合照与两张壁纸',
    poster: 'Art poster|作品海报',
    exportPoster: 'Save poster|保存海报',
    play: 'Play|播放',
    pauseReplay: 'Pause|暂停',
    speed: 'Playback speed|播放倍速',
    custom: 'Mix your own|自配色',
    mixHint:
      'Tap a pigment to edit. The fifth well adds metallic highlights.|轻点色碟调色，最后一碟为金属漆。',
    colour: 'Color|颜色',
    hex: 'Hex color|色值',
    invalidHex: 'Enter six hexadecimal digits.|请填写六位十六进制色值。',
    mixApply: 'Use palette|用这组颜色开池',
    cancelled: 'Export cancelled|已取消导出',
    exported: 'Download started|已开始下载',
    conflict: 'Draft changed elsewhere · Review|其他窗口已更新草稿 · 查看',
    conflictText:
      'Auto-save is paused to protect edits in another window. Keep working and collect the print separately, or explicitly replace the shared draft with this one.|另一扇窗口已更新草稿，自动保存已暂停。可继续创作并单独收藏，或用本窗口的进度覆盖共享草稿。',
    overwrite: 'Replace shared draft|用当前进度覆盖草稿',
    savedDraft: 'Draft saved|草稿已保存',
    loading: 'Restoring the print…|正在还原作品…',
    notSaved: 'Keep this window open until the print is saved.|请等收藏完成后再关闭窗口。',
  };
  let lang = /^zh/i.test(navigator.language) ? 1 : 0;
  const t = (key) => words[key]?.split('|')[lang] ?? key;
  const apply = (code = lang) => {
    lang = code === 1 ? 1 : 0;
    document.documentElement.lang = lang ? 'zh-Hans' : 'en';
    document.title = t('name');
    document.querySelectorAll('[data-i],[data-t],[data-icon],[data-trail]').forEach((el) => {
      const { i, t: title, icon: before, trail: after } = el.dataset;
      if (i) el.textContent = t(i);
      if (title) el.title = el.ariaLabel = t(title);
      el.querySelectorAll(':scope > svg.ico').forEach((e) => e.remove());
      if (before) el.insertAdjacentHTML('afterbegin', icon(before));
      if (after) el.insertAdjacentHTML('beforeend', icon(after));
    });
  };
  window.Labels = {
    icon,
    t,
    apply,
    get lang() {
      return lang;
    },
  };
})();
