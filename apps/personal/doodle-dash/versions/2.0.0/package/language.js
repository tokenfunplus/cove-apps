(() => {
  const names = {en:'English',zh:'\u7b80\u4f53\u4e2d\u6587',ja:'\u65e5\u672c\u8a9e'};
  const detected = navigator.language.split('-')[0];
  let lang = Object.hasOwn(names,detected) ? detected : 'en';
  const messages = {
    'Tap the expand button for a full board. Tap with two fingers to undo. Hold the pen still to pick a color.':['\u70b9\u5c55\u5f00\u8fdb\u5165\u5168\u5c4f\u753b\u677f\u3002\u53cc\u6307\u8f7b\u70b9\u64a4\u9500\uff0c\u957f\u6309\u753b\u5e03\u53d6\u8272\u3002','\u62e1\u5927\u30dc\u30bf\u30f3\u3067\u5168\u753b\u9762\u306b\u30022 \u672c\u6307\u3067\u30bf\u30c3\u30d7\u3059\u308b\u3068\u5143\u306b\u623b\u308a\u3001\u9577\u62bc\u3057\u3067\u8272\u3092\u62fe\u3048\u307e\u3059\u3002'],
    'Waiting for your device…':['\u7b49\u5019\u624b\u673a\u6216\u5e73\u677f\u52a0\u5165…','\u30b9\u30de\u30db\u3084\u30bf\u30d6\u30ec\u30c3\u30c8\u306e\u53c2\u52a0\u3092\u5f85\u3063\u3066\u3044\u307e\u3059…'],
    'Open Duo on your device and tap Join. You’ll draw first.':['\u5728\u624b\u673a\u6216\u5e73\u677f\u4e0a\u6253\u5f00“\u53cc\u4eba”\uff0c\u70b9\u52a0\u5165\u3002\u4f60\u5148\u753b\u3002','\u30b9\u30de\u30db\u3084\u30bf\u30d6\u30ec\u30c3\u30c8\u3067\u300c\u30da\u30a2\u300d\u3092\u958b\u304d\u3001\u53c2\u52a0\u3057\u3066\u304f\u3060\u3055\u3044\u3002\u3042\u306a\u305f\u304c\u5148\u306b\u63cf\u304d\u307e\u3059\u3002'],
    'Open Duo on your device and tap Join. You’ll guess first.':['\u5728\u624b\u673a\u6216\u5e73\u677f\u4e0a\u6253\u5f00“\u53cc\u4eba”\uff0c\u70b9\u52a0\u5165\u3002\u4f60\u5148\u731c\u3002','\u30b9\u30de\u30db\u3084\u30bf\u30d6\u30ec\u30c3\u30c8\u3067\u300c\u30da\u30a2\u300d\u3092\u958b\u304d\u3001\u53c2\u52a0\u3057\u3066\u304f\u3060\u3055\u3044\u3002\u3042\u306a\u305f\u304c\u5148\u306b\u5f53\u3066\u307e\u3059\u3002'],
    'Draw for your device':['\u753b\u7ed9\u642d\u6863\u731c','\u76f8\u624b\u306b\u63cf\u3053\u3046'],
    'End the game?':['\u7ed3\u675f\u8fd9\u573a\u6e38\u620f\uff1f','\u3053\u306e\u30b2\u30fc\u30e0\u3092\u7d42\u4e86\u3057\u307e\u3059\u304b\uff1f'],
    'Both screens will leave this match. Saved sketches stay in Sketchbook.':['\u4e24\u4e2a\u8bbe\u5907\u90fd\u4f1a\u9000\u51fa\u8fd9\u573a\u6e38\u620f\uff0c\u4fdd\u5b58\u7684\u4f5c\u54c1\u4ecd\u5728\u753b\u518c\u4e2d\u3002','\u4e21\u65b9\u306e\u7aef\u672b\u3067\u5bfe\u6226\u3092\u7d42\u4e86\u3057\u307e\u3059\u3002\u4fdd\u5b58\u3057\u305f\u7d75\u306f\u30b9\u30b1\u30c3\u30c1\u5e33\u306b\u6b8b\u308a\u307e\u3059\u3002'],
    'Locked':['\u672a\u83b7\u5f97','\u672a\u7372\u5f97'], 'Collected':['\u5df2\u83b7\u5f97','\u7372\u5f97\u6e08\u307f'],
    'Choose a local chat model for new strokes and themed decks. For an artist report, let a friend guess or enable image recognition.':['\u5728 Cove \u9009\u62e9\u672c\u5730\u804a\u5929\u6a21\u578b\uff0c\u53ef\u8865\u753b\u7ebf\u6761\u548c\u751f\u6210\u4e3b\u9898\u9898\u5e93\u3002\u8ba9\u670b\u53cb\u731c\uff0c\u6216\u5f00\u542f\u56fe\u50cf\u8bc6\u522b\u8ba9 Cove \u731c\uff0c\u5c31\u80fd\u89e3\u9501\u7075\u9b42\u753b\u624b\u9274\u5b9a\u3002','Cove \u3067\u30ed\u30fc\u30ab\u30eb\u306e\u30c1\u30e3\u30c3\u30c8\u30e2\u30c7\u30eb\u3092\u9078\u3076\u3068\u3001\u63cf\u304d\u8db3\u3057\u3084\u30c6\u30fc\u30de\u5225\u306e\u304a\u984c\u4f5c\u308a\u304c\u3067\u304d\u307e\u3059\u3002\u53cb\u3060\u3061\u306b\u5f53\u3066\u3066\u3082\u3089\u3046\u304b\u3001\u753b\u50cf\u8a8d\u8b58\u3092\u6709\u52b9\u306b\u3057\u3066 Cove \u306b\u5f53\u3066\u3066\u3082\u3089\u3046\u3068\u3001\u753b\u4f2f\u306e\u9451\u5b9a\u66f8\u304c\u898b\u3089\u308c\u307e\u3059\u3002'],
    'Export':['\u5bfc\u51fa','\u66f8\u304d\u51fa\u3059'],
    'Language':['\u8bed\u8a00','\u8a00\u8a9e'], 'Duo':['\u53cc\u4eba','\u30da\u30a2'], 'Daily':['\u6bcf\u65e5','\u6bce\u65e5'],
    'Guess':['\u731c\u753b','\u5f53\u3066\u308b'], 'Draw':['\u753b\u753b','\u63cf\u304f'], 'Daily challenge':['\u6bcf\u65e5\u6311\u6218','\u30c7\u30a4\u30ea\u30fc'],
    'Pair a device':['\u914d\u5bf9\u8bbe\u5907','\u7aef\u672b\u3092\u30da\u30a2\u30ea\u30f3\u30b0'],
    'Playing with a phone or tablet':['\u624b\u673a\u6216\u5e73\u677f\u4e00\u8d77\u73a9','\u30b9\u30de\u30db\u3084\u30bf\u30d6\u30ec\u30c3\u30c8\u3067\u904a\u3076'],
    'Mac and tablet, one team':['\u7535\u8111\u548c\u5e73\u677f\u4e00\u8d77\u73a9','Mac \u3068\u30bf\u30d6\u30ec\u30c3\u30c8\u3067\u5354\u529b'],
    'Choose Pair a Phone in Cove on your Mac. Scan the code on your phone or tablet, compare the six digits and allow editing for this copy. Open Duo on both screens.':['\u5728 Mac \u7684 Cove \u83dc\u5355\u9009\u62e9\u300cPair a Phone\u300d\uff0c\u7528\u624b\u673a\u6216\u5e73\u677f\u626b\u7801\u3002\u6838\u5bf9\u516d\u4f4d\u6570\u5b57\uff0c\u4e3a\u8fd9\u4e2a\u5e94\u7528\u5f00\u542f\u7f16\u8f91\u6743\u9650\uff0c\u7136\u540e\u4e24\u7aef\u90fd\u6253\u5f00\u300c\u53cc\u4eba\u300d\u3002','Mac \u306e Cove \u30e1\u30cb\u30e5\u30fc\u3067\u300cPair a Phone\u300d\u3092\u9078\u3073\u3001\u30b9\u30de\u30db\u304b\u30bf\u30d6\u30ec\u30c3\u30c8\u3067\u30b3\u30fc\u30c9\u3092\u8aad\u307f\u53d6\u308a\u307e\u3059\u30026 \u6841\u306e\u6570\u5b57\u3092\u7167\u5408\u3057\u3066\u3001\u3053\u306e\u30a2\u30d7\u30ea\u306e\u7de8\u96c6\u3092\u8a31\u53ef\u3057\u3001\u4e21\u65b9\u3067\u300c\u30da\u30a2\u300d\u3092\u958b\u304d\u307e\u3059\u3002'],
    'Time-lapse':['\u5ef6\u65f6\u89c6\u9891','\u30bf\u30a4\u30e0\u30e9\u30d7\u30b9'], 'Open Sketchbook':['\u6253\u5f00\u753b\u518c','\u30b9\u30b1\u30c3\u30c1\u5e33\u3092\u958b\u304f'],
    'Timed run':['\u9650\u65f6\u6311\u6218','\u6642\u9593\u5236\u9650\u3042\u308a'], 'Start challenge':['\u5f00\u59cb\u6311\u6218','\u6311\u6226\u3059\u308b'],
    'Sticker earned!':['\u83b7\u5f97\u8d34\u7eb8\uff01','\u30b9\u30c6\u30c3\u30ab\u30fc\u7372\u5f97\uff01'], 'Collected!':['\u5df2\u6536\u96c6\uff01','\u7372\u5f97\u6e08\u307f\uff01'],
    'Today’s sticker':['\u4eca\u65e5\u8d34\u7eb8','\u4eca\u65e5\u306e\u30b9\u30c6\u30c3\u30ab\u30fc'], 'Sticker book':['\u8d34\u7eb8\u518c','\u30b9\u30c6\u30c3\u30ab\u30fc\u5e33'],
    'Stickers last for this session. Enable Cove editing to keep them.':['\u4ec5\u672c\u6b21\u4fdd\u7559\u3002\u8bf7\u5728 Cove \u91cc\u5141\u8bb8\u7f16\u8f91\u4ee5\u4fdd\u5b58\u8d34\u7eb8\u3002','\u4eca\u56de\u306f\u4e00\u6642\u4fdd\u5b58\u3067\u3059\u3002\u6b8b\u3059\u306b\u306f Cove \u3067\u7de8\u96c6\u3092\u8a31\u53ef\u3057\u3066\u304f\u3060\u3055\u3044\u3002'],
    'Starlight sprint':['\u8ffd\u661f\u51b2\u523a','\u661f\u7a7a\u30c0\u30c3\u30b7\u30e5'], 'Deep sea shadows':['\u6df1\u6d77\u526a\u5f71','\u6df1\u6d77\u306e\u5f71'],
    'Sugar rush':['\u7cd6\u679c\u7ade\u901f','\u304a\u83d3\u5b50\u30ec\u30fc\u30b9'], 'After dark':['\u5348\u591c\u5bfb\u8e2a','\u771f\u591c\u4e2d\u306e\u63a2\u691c'],
    'Zero gravity':['\u5931\u91cd\u6311\u6218','\u7121\u91cd\u529b\u30c1\u30e3\u30ec\u30f3\u30b8'], 'Coral reef crew':['\u73ca\u745a\u63a2\u9669','\u30b5\u30f3\u30b4\u7901\u306e\u5192\u967a'],
    'Sweet escape':['\u751c\u871c\u5927\u9003\u8131','\u304a\u83d3\u5b50\u306e\u5927\u8131\u51fa'], 'No hints':['\u7981\u7528\u63d0\u793a','\u30d2\u30f3\u30c8\u306a\u3057'],
    '1 hint per round':['\u6bcf\u8f6e 1 \u6b21\u63d0\u793a','\u5404\u56de\u30d2\u30f3\u30c8 1 \u56de'], '2 hints per round':['\u6bcf\u8f6e 2 \u6b21\u63d0\u793a','\u5404\u56de\u30d2\u30f3\u30c8 2 \u56de'],
    'Meet your host':['\u6e38\u620f\u4e3b\u6301\u4eba','\u30b2\u30fc\u30e0\u306e\u53f8\u4f1a'], 'Sound & voice':['\u97f3\u6548\u548c\u4e3b\u6301','\u30b5\u30a6\u30f3\u30c9\u3068\u97f3\u58f0'],
    'Enable host':['\u5f00\u542f\u4e3b\u6301','\u53f8\u4f1a\u3092\u30aa\u30f3'], 'Stop host':['\u5173\u95ed\u4e3b\u6301','\u53f8\u4f1a\u3092\u30aa\u30d5'],
    'Stop reading':['\u505c\u6b62\u6717\u8bfb','\u8aad\u307f\u4e0a\u3052\u505c\u6b62'], 'Turn on effects':['\u5f00\u542f\u97f3\u6548','\u52b9\u679c\u97f3\u30aa\u30f3'],
    'Mute effects':['\u5173\u95ed\u97f3\u6548','\u52b9\u679c\u97f3\u30aa\u30d5'], 'Forget voice approval':['\u64a4\u9500\u6717\u8bfb\u6388\u6743','\u97f3\u58f0\u306e\u8a31\u53ef\u3092\u53d6\u308a\u6d88\u3059'],
    'Allow local speech in Cove. On a paired device, tap Enable voice in the toolbar.':['\u8bf7\u5728 Cove \u5141\u8bb8\u672c\u5730\u8bed\u97f3\u3002\u5728\u914d\u5bf9\u8bbe\u5907\u4e0a\uff0c\u5148\u70b9\u5de5\u5177\u680f\u7684\u300cEnable voice\u300d\u3002','Cove \u3067\u30ed\u30fc\u30ab\u30eb\u97f3\u58f0\u3092\u8a31\u53ef\u3057\u3001\u30da\u30a2\u306e\u7aef\u672b\u3067\u30c4\u30fc\u30eb\u30d0\u30fc\u306e\u300cEnable voice\u300d\u3092\u30bf\u30c3\u30d7\u3057\u3066\u304f\u3060\u3055\u3044\u3002'],
    'Let a local voice announce rounds, hints and results. Cove may ask to remember automatic playback.':['\u8ba9\u672c\u673a\u8bed\u97f3\u64ad\u62a5\u56de\u5408\u3001\u63d0\u793a\u548c\u6210\u7ee9\u3002Cove \u53ef\u80fd\u4f1a\u8bf7\u6c42\u8bb0\u4f4f\u81ea\u52a8\u64ad\u653e\u6388\u6743\u3002','\u7aef\u672b\u306e\u97f3\u58f0\u3067\u30e9\u30a6\u30f3\u30c9\u3001\u30d2\u30f3\u30c8\u3001\u7d50\u679c\u3092\u8aad\u307f\u4e0a\u3052\u307e\u3059\u3002Cove \u304c\u81ea\u52d5\u518d\u751f\u306e\u8a31\u53ef\u3092\u6c42\u3081\u308b\u3053\u3068\u304c\u3042\u308a\u307e\u3059\u3002'],
    'Open in Cove to use a local voice.':['\u5728 Cove \u5185\u6253\u5f00\u53ef\u542f\u7528\u8bed\u97f3\u4e3b\u6301\u3002','\u30ed\u30fc\u30ab\u30eb\u97f3\u58f0\u3092\u4f7f\u3046\u306b\u306f Cove \u3067\u958b\u3044\u3066\u304f\u3060\u3055\u3044\u3002'],
    'Host on. Let’s play!':['\u4e3b\u6301\u4eba\u5c31\u4f4d\uff0c\u5f00\u73a9\u5427\uff01','\u6e96\u5099\u306f\u3044\u3044\uff1f \u59cb\u3081\u3088\u3046\uff01'],
    'Host unavailable. Check your local voice and permissions.':['\u8bed\u97f3\u4e0d\u53ef\u7528\uff0c\u8bf7\u68c0\u67e5\u672c\u5730\u8bed\u97f3\u6a21\u578b\u548c\u6743\u9650\u3002','\u97f3\u58f0\u30e2\u30c7\u30eb\u3068\u6a29\u9650\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002'],
    'Continue in Chat':['\u5230\u804a\u5929\u7ee7\u7eed\u521b\u4f5c','\u30c1\u30e3\u30c3\u30c8\u3067\u7d9a\u304d\u3092\u4f5c\u308b'],
    'Review artwork':['\u9884\u89c8\u5e76\u9644\u52a0','\u4f5c\u54c1\u3092\u78ba\u8a8d'], 'Add to draft':['\u52a0\u5165\u8349\u7a3f','\u4e0b\u66f8\u304d\u306b\u8ffd\u52a0'],
    'Chat':['\u804a\u5929','\u30c1\u30e3\u30c3\u30c8'], 'Added to your Chat draft.':['\u5df2\u52a0\u5165\u804a\u5929\u8349\u7a3f\u3002','\u4e0b\u66f8\u304d\u306b\u8ffd\u52a0\u3057\u307e\u3057\u305f\u3002'],
    'Choose a sketch to include with the score.':['\u9009\u62e9\u4e00\u5e45\u4f5c\u54c1\uff0c\u548c\u6210\u7ee9\u4e00\u8d77\u5206\u4eab\u3002','\u30b9\u30b3\u30a2\u3068\u4e00\u7dd2\u306b\u6e21\u3059\u7d75\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002'],
    'The draft includes a simplified vector sketch. Nothing is sent automatically.':['\u8349\u7a3f\u5305\u542b\u7b80\u5316\u7684\u77e2\u91cf\u7ebf\u7a3f\uff0c\u4e0d\u4f1a\u81ea\u52a8\u53d1\u9001\u3002','\u4e0b\u66f8\u304d\u306b\u306f\u7c21\u7565\u5316\u3057\u305f\u7dda\u753b\u304c\u5165\u308a\u307e\u3059\u3002\u81ea\u52d5\u9001\u4fe1\u306f\u3057\u307e\u305b\u3093\u3002'],
    'Artwork only':['\u4ec5\u4f5c\u54c1','\u4f5c\u54c1\u306e\u307f'], 'No saved sketches yet.':['\u6682\u65e0\u5df2\u4fdd\u5b58\u4f5c\u54c1\u3002','\u4fdd\u5b58\u3057\u305f\u4f5c\u54c1\u306f\u307e\u3060\u3042\u308a\u307e\u305b\u3093\u3002'],
    'Finish sketch':['\u8865\u5b8c\u753b\u4f5c','\u4ed5\u4e0a\u3052'], 'AI finish':['AI \u8865\u5b8c','AI \u4ed5\u4e0a\u3052'],
    'AI co-artist':['AI \u753b\u642d\u5b50','AI \u3068\u5171\u4f5c'], 'Keep drawing':['\u7ee7\u7eed\u753b','\u7d9a\u304d\u3092\u63cf\u304f'],
    'Add strokes':['\u5408\u5e76\u7b14\u753b','\u7dda\u3092\u8ffd\u52a0'], 'Try again':['\u518d\u8bd5\u4e00\u6b21','\u3082\u3046\u4e00\u5ea6'],
    'Before':['\u539f\u753b','\u5143\u306e\u7d75'], 'After':['\u8865\u5b8c\u540e','\u5b8c\u6210\u5f8c'], 'Built-in effects':['\u5185\u7f6e\u7279\u6548','\u4ed8\u5c5e\u30a8\u30d5\u30a7\u30af\u30c8'],
    'Your lines stay in place. The local model gets the word and a sketch of your strokes. Preview first, then undo in one step.':['\u539f\u753b\u4fdd\u7559\u3002\u672c\u5730\u6a21\u578b\u4f1a\u8bfb\u53d6\u9898\u76ee\u548c\u7b80\u5316\u7684\u7b14\u753b\u5750\u6807\u3002\u5148\u9884\u89c8\uff0c\u5408\u5e76\u540e\u53ef\u4e00\u952e\u64a4\u9500\u3002','\u5143\u306e\u7dda\u306f\u305d\u306e\u307e\u307e\u3002\u30ed\u30fc\u30ab\u30eb\u30e2\u30c7\u30eb\u304c\u304a\u984c\u3068\u7dda\u306e\u5ea7\u6a19\u3092\u8aad\u307f\u53d6\u308a\u307e\u3059\u3002\u78ba\u8a8d\u3057\u3066\u8ffd\u52a0\u3057\u3001\u4e00\u5ea6\u3067\u53d6\u308a\u6d88\u305b\u307e\u3059\u3002'],
    'Doodle pet':['\u6d82\u9e26\u5c0f\u5ba0','\u304a\u7d75\u63cf\u304d\u30da\u30c3\u30c8'], 'Star trail':['\u661f\u5149\u8f68\u8ff9','\u661f\u306e\u8ecc\u8de1'], 'In bloom':['\u7e41\u82b1\u76db\u5f00','\u82b1\u3056\u304b\u308a'],
    'Ask Cove':['\u8bf7 Cove \u8865\u5b8c','Cove \u306b\u983c\u3080'], 'Planning your new lines…':['\u6b63\u5728\u6784\u601d\u7b14\u753b…','\u7dda\u3092\u8003\u3048\u3066\u3044\u307e\u3059…'],
    'No usable strokes returned. Try again or choose a built-in effect.':['\u6ca1\u6536\u5230\u53ef\u7528\u7b14\u753b\uff0c\u8bf7\u91cd\u8bd5\u6216\u9009\u62e9\u5185\u7f6e\u7279\u6548\u3002','\u4f7f\u3048\u308b\u7dda\u304c\u3042\u308a\u307e\u305b\u3093\u3002\u518d\u8a66\u884c\u3059\u308b\u304b\u30a8\u30d5\u30a7\u30af\u30c8\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002'],
    'Too much ink for this page. Undo a few lines first.':['\u753b\u677f\u5feb\u6ee1\u4e86\uff0c\u8bf7\u5148\u64a4\u9500\u51e0\u7b14\u3002','\u30da\u30fc\u30b8\u304c\u3044\u3063\u3071\u3044\u3067\u3059\u3002\u7dda\u3092\u5c11\u3057\u623b\u3057\u3066\u304f\u3060\u3055\u3044\u3002'],
    'Open in Cove with a local text model to add AI strokes.':['\u8bf7\u5728 Cove \u9009\u62e9\u672c\u5730\u6587\u672c\u6a21\u578b\u6765\u542f\u7528 AI \u8865\u5b8c\u3002','Cove \u306e\u30ed\u30fc\u30ab\u30eb\u8a00\u8a9e\u30e2\u30c7\u30eb\u3067 AI \u4ed5\u4e0a\u3052\u3092\u4f7f\u3048\u307e\u3059\u3002'],
    'Choose a local chat model and allow text generation in Cove.':['\u8bf7\u5728 Cove \u4e2d\u9009\u62e9\u672c\u5730\u804a\u5929\u6a21\u578b\u5e76\u5141\u8bb8\u751f\u6210\u6587\u672c\u3002','Cove \u3067\u30ed\u30fc\u30ab\u30eb\u30e2\u30c7\u30eb\u3092\u9078\u3073\u3001\u30c6\u30ad\u30b9\u30c8\u751f\u6210\u3092\u8a31\u53ef\u3057\u3066\u304f\u3060\u3055\u3044\u3002'],
    'Artist report':['\u7075\u9b42\u753b\u624b\u9274\u5b9a','\u753b\u4f2f\u306e\u9451\u5b9a\u66f8'], 'Cove’s guesses':['Cove \u731c\u8fc7','Cove \u306e\u4e88\u60f3'],
    'Cove’s verdict':['Cove \u70b9\u8bc4','Cove \u306e\u8b1b\u8a55'], 'Next sketch':['\u4e0b\u4e00\u5e45','\u6b21\u306e\u7d75'],
    'Wild imagination':['\u8111\u6d1e\u5927\u5e08','\u60f3\u50cf\u529b\u306e\u9054\u4eba'], 'One-take wonder':['\u4e00\u7b14\u4f20\u795e','\u3072\u3068\u7b46\u306e\u5929\u624d'],
    'Detail detective':['\u7ec6\u8282\u72c2\u9b54','\u7d30\u90e8\u306e\u9054\u4eba'], 'Plot twist':['\u53cd\u8f6c\u5927\u5e08','\u3069\u3093\u3067\u3093\u8fd4\u3057'],
    'Rate my sketch':['\u7075\u9b42\u70b9\u8bc4','\u8b1b\u8a55\u3092\u983c\u3080'], 'Cove is writing…':['Cove \u6b63\u5728\u5199\u70b9\u8bc4…','Cove \u304c\u57f7\u7b46\u4e2d…'],
    'Get report':['\u67e5\u770b\u9274\u5b9a','\u9451\u5b9a\u3092\u898b\u308b'], 'Let Cove guess':['\u8ba9 Cove \u731c','Cove \u304c\u5f53\u3066\u308b'],
    'My next guess needs a clue. Add a detail!':['\u518d\u7ed9\u6211\u4e00\u70b9\u7ebf\u7d22\uff0c\u6dfb\u4e00\u7b14\u5427\uff01','\u30d2\u30f3\u30c8\u304c\u6b32\u3057\u3044\u306a\u3002\u5c11\u3057\u63cf\u304d\u8db3\u3057\u3066\uff01'],
    'Themed deck':['\u4e3b\u9898\u9898\u5e93','\u30c6\u30fc\u30de\u5225\u306e\u304a\u984c'], 'Create deck':['\u751f\u6210\u9898\u5e93','\u304a\u984c\u3092\u4f5c\u308b'],
    'Idioms':['\u6210\u8bed','\u6163\u7528\u53e5'], 'Movies':['\u7535\u5f71','\u6620\u753b'], 'Trivia':['\u51b7\u77e5\u8bc6','\u8c46\u77e5\u8b58'],
    'Play this deck':['\u4f7f\u7528\u8fd9\u5957\u9898','\u3053\u306e\u304a\u984c\u3067\u904a\u3076'], 'Next card':['\u4e0b\u4e00\u9898','\u6b21\u306e\u304a\u984c'],
    'Choose a prompt or use the whole deck for Draw and Duo.':['\u9009\u62e9\u4e00\u4e2a\u8bcd\uff0c\u6216\u5728\u753b\u753b\u548c\u53cc\u4eba\u6a21\u5f0f\u4e2d\u4f7f\u7528\u6574\u5957\u9898\u3002','\u304a\u984c\u3092\u3072\u3068\u3064\u9078\u3076\u304b\u3001\u30bb\u30c3\u30c8\u3067\u300c\u63cf\u304f\u300d\u3068\u300c\u30da\u30a2\u300d\u306b\u4f7f\u3044\u307e\u3059\u3002'],
    'Use in Duo':['\u53cc\u4eba\u4f7f\u7528','\u30da\u30a2\u3067\u4f7f\u3046'], 'Use classic deck':['\u6062\u590d\u9ed8\u8ba4\u9898\u5e93','\u6a19\u6e96\u306e\u304a\u984c\u306b\u623b\u3059'],
    'Studio':['\u753b\u5ba4','\u30a2\u30c8\u30ea\u30a8'], 'Save & share':['\u4fdd\u5b58\u4e0e\u5206\u4eab','\u4fdd\u5b58\u3068\u5171\u6709'],
    'Five seconds!':['\u6700\u540e\u4e94\u79d2\uff01','\u3042\u30685\u79d2\uff01'], 'Guess the picture.':['\u731c\u731c\u753b\u7684\u662f\u4ec0\u4e48\u3002','\u4f55\u306e\u7d75\u304b\u306a\uff1f'],
    'Pass the screen to a friend.':['\u628a\u5c4f\u5e55\u4ea4\u7ed9\u670b\u53cb\u731c\u3002','\u53cb\u9054\u306b\u6e21\u3057\u3066\u5f53\u3066\u3066\u3082\u3089\u304a\u3046\u3002'],
    'Drawing board':['\u753b\u677f','\u30ad\u30e3\u30f3\u30d0\u30b9'], 'Host':['\u4e3b\u6301','\u53f8\u4f1a'],
    'Solve 2 of 3 to earn today’s sticker.':['\u7b54\u5bf9 3 \u9898\u4e2d\u7684 2 \u9898\u5373\u53ef\u83b7\u5f97\u4eca\u65e5\u8d34\u7eb8\u3002','3 \u554f\u4e2d 2 \u554f\u6b63\u89e3\u3067\u4eca\u65e5\u306e\u30b9\u30c6\u30c3\u30ab\u30fc\u3092\u7372\u5f97\u3002'],
    'Play with a paired tablet or phone.':['\u548c\u914d\u5bf9\u7684\u5e73\u677f\u6216\u624b\u673a\u4e00\u8d77\u73a9\u3002','\u30da\u30a2\u306e\u30bf\u30d6\u30ec\u30c3\u30c8\u304b\u30b9\u30de\u30db\u3067\u904a\u3079\u307e\u3059\u3002']
  };
  // Translate complete labels. Preserve all user input and all programmatic values.
  const pick = (en,zh,ja) => lang === 'zh' ? zh : lang === 'ja' ? ja : en;
  function t(en) {
    if (lang === 'en' || !en) return en;
    const exact = messages[en] || globalThis.Phrases?.[en];
    if (Array.isArray(exact)) return pick(en,...exact);
    const term = globalThis.Words?.translate(en,lang);
    if (term && term !== en) return term;
    let m;
    if ((m = /^Round (\d+)$/.exec(en))) return pick(en,'\u7b2c '+m[1]+' \u8f6e','\u7b2c '+m[1]+' \u554f');
    if ((m = /^([+]?\d+) (points|pts)$/.exec(en))) return m[1]+pick('',' \u5206',' \u70b9');
    if ((m = /^Try (\d+) characters\.$/.exec(en))) return pick(en,'\u8bd5\u8bd5 '+m[1]+' \u4e2a\u5b57','\u5168 '+m[1]+' \u6587\u5b57\u3067\u3059');
    if ((m = /^Ink (#\w+)$/.exec(en))) return pick(en,'\u58a8\u8272 ','\u8272 ')+m[1];
    if ((m = /^(\d+)s each$/.exec(en))) return m[1]+pick('',' \u79d2\u4e00\u9898',' \u79d2\u305a\u3064');
    if ((m = /^Best today · (\d+) pts$/.exec(en))) return pick(en,'\u4eca\u65e5\u6700\u4f73 · '+m[1]+' \u5206','\u4eca\u65e5\u306e\u6700\u9ad8 · '+m[1]+' \u70b9');
    if ((m = /^Round (\d+), (.*), (\d+) points$/.exec(en))) return [t('Round '+m[1]),t(m[2]),t(m[3]+' points')].join(' · ');
    if ((m = /^(\d+) of (\d+) guessed$/.exec(en))) return pick(en,'\u731c\u5bf9 '+m[1]+' / '+m[2]+' \u9898',m[2]+' \u554f\u4e2d '+m[1]+' \u554f\u6b63\u89e3');
    if ((m = /^Best (\d+)$/.exec(en))) return t('Best')+' '+m[1];
    if (en.includes(' · ')) return en.split(' · ').map(t).join(' · ');
    return en;
  }
  const originals = new WeakMap();
  const attrs = ['aria-label','placeholder','title','alt'];
  function apply(node) {
    if (node.nodeType === 3) {
      if (!node.nodeValue.trim() || node.parentElement?.closest('script,style,svg,[data-literal],textarea')) return;
      let item = originals.get(node);
      if (!item || node.nodeValue !== item.value) item = {en:node.nodeValue};
      const translate = node.parentElement?.matches('[data-word]') ? name => Words.word({word:name},lang) : t;
      item.value = item.en.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,s,b)=>a+translate(s)+b);
      originals.set(node,item);
      if (node.nodeValue !== item.value) node.nodeValue = item.value;
      return;
    }
    if (node.nodeType !== 1 || node.matches('script,style,svg,[data-literal]')) return;
    const values = originals.get(node) || {};
    for (const key of attrs) {
      const text = node.getAttribute(key);
      if (!text) continue;
      if (values[key]?.value !== text) values[key] = {en:text};
      const next = values[key].value = t(values[key].en);
      if (next !== text) node.setAttribute(key,next);
    }
    originals.set(node,values);
    for (const child of node.childNodes) apply(child);
  }
  function set(next) {
    lang = Object.hasOwn(names,next) ? next : lang;
    document.documentElement.lang = pick('en','zh-CN','ja');
    document.querySelector('[data-act=language]').textContent = pick('EN','\u4e2d','\u65e5');
    apply(document.body);
  }
  const device = () => Dash.context().phone ? 'paired' : 'mac';
  async function load() {
    if (Dash.store) {
      const [saved] = await Dash.store.sql.query('SELECT language FROM preferences WHERE device=?',[device()]);
      if (saved) set(saved.language);
    }
  }
  function choose() {
    Dash.show('Language',`<div class="languages" data-literal>${Object.entries(names).map(([id,label]) =>
      `<button data-act="locale" lang="${id}" class="${id===lang?'gold':''}">${label} ${id===lang?icon('check'):''}</button>`).join('')}</div>`);
  }
  async function change(next) {
    set(next);
    Dash.dialog.close();
    Dash.voice?.stop();
    Dash[Dash.mode]?.localize?.();
    if (Dash.canSave()) await Dash.store.write(
      'INSERT INTO preferences (device,language) VALUES(?,?) ON CONFLICT(device) DO UPDATE SET language=excluded.language',[device(),next]);
  }
  globalThis.Lang = {t,choose,change,load,pick,get id(){return lang;},
    word: puzzle => globalThis.Words?.word(puzzle,lang) || puzzle.word};
  set(lang);
  new MutationObserver(events => {
    for (const event of events) {
      if (event.type === 'attributes') apply(event.target);
      else for (const child of event.addedNodes) apply(child);
    }
  }).observe(document.body,{childList:true,attributes:true,attributeFilter:attrs,subtree:true});
})();
