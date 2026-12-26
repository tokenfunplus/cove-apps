// Short live calls. The host can play these even without an assigned writer.
// Each row is English, Simplified Chinese, Japanese and Korean.
globalThis.Sideline = (() => {
  'use strict';
  const lines = {
    start: [
      ['Opener picked! What follows?', '\u8d77\u624b\u5b9a\u4e86\uff0c\u600e\u4e48\u63a5\uff1f', '\u521d\u624b\u304c\u6c7a\u307e\u3063\u305f\uff01\u6b21\u306f\uff1f', '\uccab \uc218 \ub098\uc654\ub2e4! \ub2e4\uc74c\uc740?'],
      ['Riptide opens! Eyes on the closer!', '\u6d6a\u7259\u8d77\u624b\uff0c\u5c31\u770b\u6536\u62db\uff01', '\u30ac\u30d6\u30ea\u59cb\u52d5\uff01\u7de0\u3081\u306f\u4f55\u3060\uff1f', '\ud30c\ub3c4\uc0c1\uc5b4 \ucd9c\uaca9! \ub9c8\ubb34\ub9ac\ub294?'],
      ['Here we go! Make it a combo!', '\u597d\u620f\u5f00\u573a\uff0c\u80fd\u63a5\u8fde\u62db\u5417\uff1f', '\u3055\u3042\u6765\u305f\uff01\u30b3\u30f3\u30dc\u3092\u72d9\u3046\u304b\uff1f', '\uc790, \uac04\ub2e4! \ucf64\ubcf4 \ub178\ub9ac\ub098\uc694?']
    ],
    scout: [
      ['Watch @! Read that opener!', '\u76ef\u4f4f@\uff0c\u770b\u51c6\u8d77\u624b\uff01', '@\u306e\u521d\u624b\u3001\u898b\u5207\u3063\u305f\u304b\uff01', '@, \uccab \uc218\ub97c \uc77d\uc5c8\ub098\uc694?'],
      ['A tell from @! Catch it?', '@\u9732\u4e86\u7834\u7efd\uff0c\u770b\u89c1\u6ca1\uff1f', '@\u3001\u521d\u624b\u304c\u8aad\u307e\u308c\u305f\uff01', '@, \uccab \uc218\uac00 \ub4e4\ucf30\uc5b4\uc694!'],
      ['All eyes on @! Attack or show?', '\u7d27\u76ef@\uff0c\u6253\u8fd8\u662f\u79c0\uff1f', '@\u3001\u653b\u3081\u304b\u30b7\u30e7\u30fc\u304b\uff1f', '@, \uacf5\uaca9\uc77c\uae4c \uc1fc\uc77c\uae4c?']
    ],
    pair: [
      ['Cards linked! Stronger finish!', '\u8fde\u4e0a\u4e86\uff0c\u6536\u62db\u52a0\u7801\uff01', '\u3064\u306a\u304c\u3063\u305f\uff01\u7de0\u3081\u304c\u5f37\u3044\uff01', '\uc5f0\uacb0 \uc131\uacf5! \ub9c8\ubb34\ub9ac \uac15\ud654!'],
      ['Combo ready! Watch card two!', '\u8fde\u62db\u5c31\u4f4d\uff0c\u770b\u7b2c\u4e8c\u5f20\uff01', '\u30b3\u30f3\u30dc\u6210\u7acb\uff01\u4e8c\u679a\u76ee\u306b\u6ce8\u76ee\uff01', '\ucf64\ubcf4 \uc900\ube44! \ub450 \ubc88\uc9f8\ub97c \ubd10\uc694!'],
      ['One-two! A bonus on the closer!', '\u6f02\u4eae\u914d\u5408\uff0c\u6536\u62db\u52a0\u4e00\uff01', '\u3044\u3044\u9023\u4fc2\uff01\u7de0\u3081\u306b\u30d7\u30e9\u30b9\u4e00\uff01', '\uba4b\uc9c4 \uc5f0\uacc4! \ub9c8\ubb34\ub9ac\uc5d0 \ubcf4\ub108\uc2a4!']
    ],
    charge: [
      ['Right in the blue! Perfect!', '\u6b63\u4e2d\u84dd\u533a\uff0c\u5b8c\u7f8e\u51fa\u624b\uff01', '\u9752\u3067\u96e2\u3057\u305f\uff01\u5b8c\u74a7\u3060\uff01', '\ud30c\ub780 \uce78 \uc801\uc911! \uc644\ubcbd\ud574\uc694!'],
      ['Nailed it! What timing!', '\u5361\u5f97\u771f\u51c6\uff0c\u5c31\u8fd9\u4e00\u4e0b\uff01', '\u30c9\u30f3\u30d4\u30b7\u30e3\uff01\u4eca\u306e\u306f\u3046\u307e\u3044\uff01', '\ub531 \ub9de\ucdc4\ub2e4! \uae30\ub9c9\ud78c \ud0c0\uc774\ubc0d!'],
      ['Perfect release! Hear that roar!', '\u5b8c\u7f8e\u677e\u624b\uff0c\u6b22\u547c\u70b8\u573a\uff01', '\u4f1a\u5834\u304c\u6cb8\u3044\u305f\uff01\u5b8c\u74a7\u3060\uff01', '\uc644\ubcbd\ud55c \uc21c\uac04! \ud568\uc131 \ud130\uc9d1\ub2c8\ub2e4!']
    ],
    cut: [
      ['Wild Cut! Switch or stick?', '\u4e34\u573a\u6362\u724c\uff0c\u6362\u4e0d\u6362\uff1f', '\u5207\u308a\u672d\u3060\uff01\u4e8c\u679a\u76ee\u3092\u66ff\u3048\u308b\u304b\uff1f', '\ub9c9\ud310 \uad50\uccb4! \ubc14\uafc0\uae4c\uc694?'],
      ['One swap! Save it or use it?', '\u5c31\u8fd9\u4e00\u6b21\uff0c\u7528\u8fd8\u662f\u7559\uff1f', '\u4e00\u5ea6\u306e\u30c1\u30e3\u30f3\u30b9\u3001\u3053\u3053\u3067\u4f7f\u3046\u304b\uff1f', '\ub531 \ud55c \ubc88! \uc9c0\uae08 \uc4f8\uae4c\uc694?'],
      ['Keep the closer? Or switch it up?', '\u6536\u62db\u7167\u65e7\uff0c\u8fd8\u662f\u53d8\u62db\uff1f', '\u7de0\u3081\u306f\u305d\u306e\u307e\u307e\uff1f\u305d\u308c\u3068\u3082\u4ea4\u63db\uff1f', '\ub9c8\ubb34\ub9ac \uc720\uc9c0? \uc544\ub2c8\uba74 \uad50\uccb4?']
    ],
    switch: [
      ['A late switch! New closer!', '\u4e34\u573a\u53d8\u62db\uff0c\u6536\u62db\u6362\u4e86\uff01', '\u3053\u3053\u3067\u4ea4\u63db\uff01\u7de0\u3081\u3092\u5909\u3048\u305f\uff01', '\ub9c9\ud310 \uad50\uccb4! \ub9c8\ubb34\ub9ac\uac00 \ubc14\ub01d\ub2c8\ub2e4!'],
      ['Riptide changes the script!', '\u6d6a\u7259\u53d8\u62db\uff0c\u51fa\u5176\u4e0d\u610f\uff01', '\u30ac\u30d6\u30ea\u3001\u3053\u3053\u3067\u4f5c\u6226\u5909\u66f4\uff01', '\ud30c\ub3c4\uc0c1\uc5b4, \ud5c8\ub97c \ucc14\ub800\uc5b4\uc694!'],
      ['Wild Cut played! Here it comes!', '\u6362\u724c\u51fa\u624b\uff0c\u63a5\u597d\u4e86\uff01', '\u5207\u308a\u672d\u3092\u5207\u3063\u305f\uff01\u3055\u3042\u6765\u308b\u305e\uff01', '\uad50\uccb4 \uce74\ub4dc \uc37c\ub2e4! \ub4e4\uc5b4\uac11\ub2c8\ub2e4!']
    ],
    next: [
      ['Round #! Who takes the spotlight?', '\u7b2c#\u56de\u5408\uff0c\u8c01\u6765\u62a2\u955c\uff1f', '\u7b2c#\u30e9\u30a6\u30f3\u30c9\uff01\u4e3b\u5f79\u306f\u8ab0\u3060\uff1f', '#\ub77c\uc6b4\ub4dc! \uc8fc\uc778\uacf5\uc740 \ub204\uad6c?'],
      ['Round #! Back into the fray!', '\u7b2c#\u56de\u5408\uff0c\u518d\u6218\uff01', '\u7b2c#\u30e9\u30a6\u30f3\u30c9\uff01\u518d\u3073\u6fc0\u7a81\uff01', '#\ub77c\uc6b4\ub4dc! \ub2e4\uc2dc \uaca9\ub3cc\ud569\ub2c8\ub2e4!'],
      ['Round #! Attack or defend?', '\u7b2c#\u56de\u5408\uff0c\u653b\u8fd8\u662f\u5b88\uff1f', '\u7b2c#\u30e9\u30a6\u30f3\u30c9\uff01\u653b\u3081\u308b\u304b\u5b88\u308b\u304b\uff1f', '#\ub77c\uc6b4\ub4dc! \uacf5\uaca9\uc774\ub0d0 \uc218\ube44\ub0d0?']
    ],
    danger: [
      ['Riptide, # health left! Hang on!', '\u6d6a\u7259\u8fd8\u5269#\u70b9\uff0c\u633a\u4f4f\uff01', '\u30ac\u30d6\u30ea\u3001\u6b8b\u308a\u4f53\u529b#\uff01\u8010\u3048\u308d\uff01', '\ud30c\ub3c4\uc0c1\uc5b4, \uccb4\ub825 #! \ubc84\ud168\uc694!'],
      ['Just # health! Block or heal?', '\u8fd8\u5269#\u70b9\uff0c\u9632\u8fd8\u662f\u8865\uff1f', '\u4f53\u529b\u3042\u3068#\uff01\u5b88\u308b\u304b\u56de\u5fa9\u304b\uff1f', '\uccb4\ub825 #! \ubc29\uc5b4\ud560\uae4c \ud68c\ubcf5\ud560\uae4c?']
    ],
    idle: [
      ['The crowd goes quiet. Your move!', '\u5168\u573a\u5c4f\u606f\uff0c\u5c31\u7b49\u4f60\u51fa\u62db\uff01', '\u4f1a\u5834\u304c\u9759\u307e\u3063\u305f\u3002\u3069\u3046\u51fa\u308b\uff1f', '\uc228\uc8fd\uc778 \uad00\uc911\uc11d, \ub2e4\uc74c \uc218\ub294?'],
      ['Stars or a knockout? Tough call!', '\u8ffd\u661f\u8fd8\u662f\u51fb\u5012\uff1f\u96be\u9009\u554a\uff01', '\u30b9\u30bf\u30fc\u304b\u3001\u30ce\u30c3\u30af\u30a2\u30a6\u30c8\u304b\uff01', '\ubcc4\uc774\ub0d0, \ub179\uc544\uc6c3\uc774\ub0d0!'],
      ['Hear that? They want a combo!', '\u542c\uff01\u89c2\u4f17\u60f3\u770b\u8fde\u62db\uff01', '\u5ba2\u5e2d\u304b\u3089\u30b3\u30f3\u30dc\u30b3\u30fc\u30eb\u3060\uff01', '\uad00\uc911\uc11d\uc5d0\uc11c \ucf64\ubcf4\ub97c \uc678\uce69\ub2c8\ub2e4!'],
      ['Riptide takes a breath. What next?', '\u6d6a\u7259\u7a33\u4f4f\u4e86\uff0c\u4e0b\u4e00\u62db\u5462\uff1f', '\u30ac\u30d6\u30ea\u3001\u3058\u3063\u304f\u308a\u8aad\u3080\uff01', '\ud30c\ub3c4\uc0c1\uc5b4, \uc218 \uc2f8\uc6c0\uc774 \uae38\uc5b4\uc838\uc694!']
    ],
    double: [
      ['Two down! @ takes it!', '\u53cc\u6740\uff01@\u62ff\u4e0b\uff01', '\u4e8c\u4f53\u540c\u6642\u3060\uff01@\u306e\u52dd\u3061\uff01', '\ub3d9\uc2dc\uc5d0 \ub458! @ \uc2b9\ub9ac!'],
      ['@ wins! Double knockout!', '@\u8d62\u4e86\uff0c\u53cc\u53cc\u51fb\u5012\uff01', '@\u3001\u30c0\u30d6\u30eb\u30ce\u30c3\u30af\u30a2\u30a6\u30c8\uff01', '@, \ub354\ube14 \ub179\uc544\uc6c3 \uc2b9\ub9ac!']
    ],
    out: [
      ['@ takes #! Down and out!', '@\u6328\u4e86#\u70b9\uff0c\u5012\u4e0b\u4e86\uff01', '@\u3001#\u30c0\u30e1\u30fc\u30b8\u3067\u30c0\u30a6\u30f3\uff01', '@, \ud53c\ud574 #! \uc4f0\ub7ec\uc9d1\ub2c8\ub2e4!'],
      ['Down goes @! That cost #!', '@\u5012\u4e0b\uff0c\u5403\u4e86#\u70b9\uff01', '#\u30c0\u30e1\u30fc\u30b8\uff01@\u304c\u6c88\u3093\u3060\uff01', '\ud53c\ud574 #! @, \uc5ec\uae30\uae4c\uc9c0!']
    ],
    thin: [
      ['@ hangs on! One health!', '@\u9876\u4f4f\u4e86\uff0c\u53ea\u5269\u4e00\u70b9\uff01', '@\u3001\u4f53\u529b\u4e00\u3067\u8e0f\u3093\u5f35\u3063\u305f\uff01', '@, \uccb4\ub825 \ud558\ub098\ub85c \ubc84\ud17c\ub2e4!'],
      ['One health! @ still standing!', '\u53ea\u5269\u4e00\u70b9\uff01@\u8fd8\u5728\uff01', '\u6b8b\u308a\u4e00\uff01@\u3001\u5012\u308c\u306a\u3044\uff01', '\uccb4\ub825 \ud558\ub098! @, \uc544\uc9c1 \uac74\uc7ac\ud574\uc694!']
    ],
    save: [
      ['@ heals #! Just enough!', '@\u56de\u4e86#\u70b9\uff0c\u6551\u547d\u554a\uff01', '@\u3001#\u56de\u5fa9\u3067\u751f\u304d\u6b8b\u3063\u305f\uff01', '@, # \ud68c\ubcf5! \uc0b4\uc558\uc2b5\ub2c8\ub2e4!'],
      ['A clutch heal! @ survives!', '\u6551\u547d\u56de\u8840\uff0c@\u6d3b\u4e0b\u6765\u4e86\uff01', '\u56de\u5fa9\u304c\u9593\u306b\u5408\u3063\u305f\uff01@\u5065\u5728\uff01', '\uadf9\uc801\uc778 \ud68c\ubcf5! @ \uc0dd\uc874!']
    ],
    point: [
      ['@ hits eleven! One to go!', '@\u5341\u4e00\u661f\uff0c\u5dee\u4e00\u661f\uff01', '@\u3001\u5341\u4e00\u500b\uff01\u3042\u3068\u4e00\u3064\uff01', '@, \ubcc4 \uc5f4\ud558\ub098! \ud558\ub098 \ub0a8\uc558\ub2e4!'],
      ['One star away! Watch @!', '\u5c31\u5dee\u4e00\u661f\uff0c\u76ef\u4f4f@\uff01', '\u3042\u3068\u4e00\u3064\uff01@\u306b\u6ce8\u76ee\uff01', '\ud55c \uac1c\ub9cc \ub354! @ \uc8fc\ubaa9\ud558\uc138\uc694!']
    ],
    take: [
      ['@ steals the show! # stars now!', '@\u62a2\u955c\uff0c\u5df2\u62ff#\u661f\uff01', '@\u304c\u4e3b\u5f79\u3060\uff01\u30b9\u30bf\u30fc#\u500b\uff01', '@, \uc8fc\uc778\uacf5 \ub4f1\uadf9! \ubcc4 #\uac1c!'],
      ['Spotlight stolen! @ on # stars!', '\u955c\u5934\u6613\u4e3b\uff0c@\u62ff\u5230#\u661f\uff01', '\u4e3b\u5f79\u4ea4\u4ee3\uff01@\u3001\u661f#\u500b\uff01', '\uc8fc\uc778\uacf5 \uad50\uccb4! @, \ubcc4 #\uac1c!'],
      ['@ takes over! Count them, # stars!', '@\u62a2\u5230\u955c\u5934\uff0c\u624b\u63e1#\u661f\uff01', '@\u304c\u596a\u3063\u305f\uff01\u661f#\u500b\u3060\uff01', '@, \uce74\uba54\ub77c \ub3c5\ucc28\uc9c0! \ubcc4 #\uac1c!']
    ],
    sweep: [
      ['@ hits both! # damage total!', '@\u4e00\u6253\u4e8c\uff0c\u5408\u8ba1#\u70b9\uff01', '@\u3001\u4e8c\u4f53\u306b\u5408\u8a08#\u30c0\u30e1\u30fc\u30b8\uff01', '@, \ub458 \ub2e4 \uba85\uc911! \ucd1d \ud53c\ud574 #!'],
      ['Both caught! @ deals # in all!', '\u53cc\u53cc\u4e2d\u62db\uff0c@\u6253\u51fa#\u70b9\uff01', '\u4e8c\u4f53\u306b\u547d\u4e2d\uff01@\u3001\u5408\u8a08#\uff01', '\ub458 \ub2e4 \ub9de\uc558\ub2e4! @, \ucd1d \ud53c\ud574 #!']
    ],
    block: [
      ['@ blocks #! Nothing through!', '@\u6321\u4e0b#\u70b9\uff0c\u6beb\u53d1\u65e0\u4f24\uff01', '@\u3001#\u9632\u3044\u3060\uff01\u7121\u50b7\u3060\uff01', '@, # \ubc29\uc5b4! \ud53c\ud574 \uc81c\ub85c!'],
      ['No damage! @ denies #!', '\u96f6\u4f24\u5bb3\uff01@\u6321\u4f4f#\u70b9\uff01', '\u9244\u58c1\u3060\uff01@\u3001#\u3082\u9632\u3044\u3060\uff01', '\ucca0\ubcbd \uc218\ube44! @, # \ub9c9\uc558\uc5b4\uc694!']
    ],
    heal: [
      ['@ heals #! Back in business!', '@\u8865\u4e86#\u70b9\uff0c\u91cd\u632f\u65d7\u9f13\uff01', '@\u3001#\u56de\u5fa9\uff01\u7acb\u3066\u76f4\u3057\u305f\uff01', '@, # \ud68c\ubcf5! \ub2e4\uc2dc \uac11\ub2c8\ub2e4!'],
      ['A breather! @ recovers #!', '\u5598\u53e3\u6c14\uff0c@\u56de\u4e86#\u70b9\uff01', '\u3053\u3053\u3067\u56de\u5fa9\uff01@\u3001\u30d7\u30e9\u30b9#\uff01', '\ud55c\uc228 \ub3cc\ub9bd\ub2c8\ub2e4! @, # \ud68c\ubcf5!']
    ],
    combo: [
      ['@ links it! # damage through!', '@\u8fde\u62db\u547d\u4e2d\uff0c\u6253\u51fa#\u70b9\uff01', '@\u306e\u30b3\u30f3\u30dc\uff01#\u30c0\u30e1\u30fc\u30b8\uff01', '@ \ucf64\ubcf4 \uc801\uc911! \ud53c\ud574 #!'],
      ['Combo lands! @ deals #!', '\u8fde\u62db\u5f97\u624b\uff01@\u8f70\u51fa#\u70b9\uff01', '\u9023\u4fc2\u304c\u6c7a\u307e\u3063\u305f\uff01@\u3001#\u30c0\u30e1\u30fc\u30b8\uff01', '\ucf64\ubcf4 \uc131\uacf5! @, \ud53c\ud574 #!']
    ],
    big: [
      ['Ouch! @ takes # damage!', '\u597d\u91cd\uff01@\u5403\u4e86#\u70b9\uff01', '\u75db\u3044\uff01@\u306b#\u30c0\u30e1\u30fc\u30b8\uff01', '\uc544\ud504\uc8e0! @, \ud53c\ud574 #!'],
      ['A huge hit! @ loses #!', '\u8fd9\u4e0b\u72e0\uff01@\u6389\u4e86#\u70b9\uff01', '\u3053\u308c\u306f\u91cd\u3044\uff01@\u3001#\u98df\u3089\u3063\u305f\uff01', '\ubb35\uc9c1\ud558\ub2e4! @, \uccb4\ub825 # \uac10\uc18c!']
    ],
    stealCombo: [
      ['@ lands the combo! Spotlight stolen!', '@\u8fde\u62db\u62a2\u955c\uff0c\u6f02\u4eae\uff01', '@\u3001\u30b3\u30f3\u30dc\u3067\u4e3b\u5f79\u3092\u596a\u3063\u305f\uff01', '@, \ucf64\ubcf4\ub85c \uc8fc\uc778\uacf5 \ub4f1\uadf9!'],
      ['Combo connects! @ takes over!', '\u8fde\u62db\u6253\u4e2d\uff0c\u955c\u5934\u7ed9@\uff01', '\u30b3\u30f3\u30dc\u6210\u529f\uff01\u4e3b\u5f79\u306f@\u3060\uff01', '\ucf64\ubcf4 \uc131\uacf5! \uc8fc\uc778\uacf5\uc740 @!']
    ],
    trade: [
      ['Trading blows! @ takes #!', '\u6b63\u9762\u4ea4\u950b\uff0c@\u5403\u4e86#\u70b9\uff01', '\u6253\u3061\u5408\u3044\u3060\uff01@\u306b#\u30c0\u30e1\u30fc\u30b8\uff01', '\ub09c\ud0c0\uc804! @, \ud53c\ud574 #!'],
      ['Both sides hit! @ loses #!', '\u6b63\u9762\u786c\u78b0\uff0c@\u6389\u4e86#\u70b9\uff01', '\u76f8\u6253\u3061\uff01@\u3001#\u98df\u3089\u3063\u305f\uff01', '\ub9de\ubd88 \uc791\uc804! @, \uccb4\ub825 # \uac10\uc18c!']
    ],
    hit: [
      ['Clean contact! @ takes #!', '\u6253\u4e2d\u4e86\uff0c@\u5403\u4e86#\u70b9\uff01', '\u6c7a\u307e\u3063\u305f\uff01@\u306b#\u30c0\u30e1\u30fc\u30b8\uff01', '\uc81c\ub300\ub85c \uc801\uc911! @, \ud53c\ud574 #!'],
      ['Bam! @ loses # health!', '\u7830\uff01@\u6389\u4e86#\u70b9\u8840\uff01', '\u30ba\u30c9\u30f3\uff01@\u3001\u4f53\u529b\u30de\u30a4\u30ca\u30b9#\uff01', '\ucf85! @, \uccb4\ub825 # \uac10\uc18c!'],
      ['@ takes #! Still fighting!', '@\u6328\u4e86#\u70b9\uff0c\u8fd8\u80fd\u6253\uff01', '@\u3001#\u98df\u3089\u3063\u305f\uff01\u307e\u3060\u3044\u3051\u308b\uff01', '@, \ud53c\ud574 #! \uc544\uc9c1 \uac11\ub2c8\ub2e4!']
    ],
    stars: [
      ['@ grabs # stars! Hear that crowd!', '@\u8fdb\u8d26#\u661f\uff0c\u5168\u573a\u6cb8\u817e\uff01', '@\u3001\u30b9\u30bf\u30fc#\u500b\u7372\u5f97\uff01\u5927\u6b53\u58f0\uff01', '@, \ubcc4 #\uac1c \ud68d\ub4dd! \ud568\uc131 \ud3ed\ubc1c!'],
      ['The crowd loves @! # stars earned!', '\u4eba\u6c14\u7206\u68da\uff0c@\u53c8\u8d5a#\u661f\uff01', '\u4f1a\u5834\u304c\u6cb8\u304f\uff01@\u3001\u661f#\u500b\u8ffd\u52a0\uff01', '\uad00\uc911 \uc5f4\uad11! @, \ubcc4 #\uac1c \ucd94\uac00!']
    ],
    hold: [
      ['@ stays on air! Another star!', '@\u5b88\u4f4f\u955c\u5934\uff0c\u518d\u6dfb\u4e00\u661f\uff01', '@\u3001\u4e3b\u5f79\u3092\u5b88\u3063\u3066\u661f\u4e00\u3064\uff01', '@, \uc8fc\uc778\uacf5 \uc0ac\uc218! \ubcc4 \ud558\ub098 \ub354!'],
      ['Still on camera! @ earns a star!', '\u7ee7\u7eed\u4e0a\u955c\uff0c@\u518d\u62ff\u4e00\u661f\uff01', '\u307e\u3060\u4e3b\u5f79\u3060\uff01@\u306b\u661f\u4e00\u3064\uff01', '\uc8fc\uc778\uacf5 \uc720\uc9c0! @, \ubcc4 \ud558\ub098 \ucd94\uac00!']
    ]
  };

  // Walk each bank independently. Keep adjacent calls fresh without affecting the deal.
  const last = new Map();
  function call(key, i, value) {
    const bank = Object.hasOwn(lines,key) && lines[key];
    if (!bank) return '';
    const lang = L10n.lang;
    const slot = lang + key;
    const index = last.has(slot) ? (last.get(slot)+1)%bank.length : Math.floor(Math.random()*bank.length);
    last.set(slot,index);
    const row = bank[index], text = row[['en','zh','ja','ko'].indexOf(lang)] || row[0];
    const number = lang==='zh' && value>=0 && value<=15 ?
      '\u96f6 \u4e00 \u4e8c \u4e09 \u56db \u4e94 \u516d \u4e03 \u516b \u4e5d \u5341 \u5341\u4e00 \u5341\u4e8c \u5341\u4e09 \u5341\u56db \u5341\u4e94'.split(' ')[value] : value;
    const line = text.replaceAll(L10n.t('Riptide'),L10n.name(0)).replace('@',L10n.name(i)).replace('#',number);
    return lang==='en' && value===1 ? line.replace('1 stars','one star') : line;
  }

  function event(key,{i=1,round=1,hp}={}) {
    if(key==='next' && hp>0 && hp<=3) return call('danger',0,hp);
    return call(key,i,round);
  }

  function beat(b,before,cue) {
    const {players:p,air,result} = b.state;
    const tag = cue?.key ?? cue;
    const old = before.players;
    const seats = [0,1,2];
    const fallen = seats.filter(i=>old[i].hp && !p[i].hp);
    const strongest = values => seats.reduce((a,i)=>values[i]>values[a]?i:a);
    if(fallen.length===2 && result?.winner!=null) return call('double',result.winner);
    if(fallen.length) return call('out',fallen[0],b.damage[fallen[0]]);
    const save=seats.find(i=>old[i].hp && b.healed[i] && b.damage[i]>=old[i].hp);
    if(save!=null) return call('save',save,b.healed[save]);
    const thin=seats.find(i=>p[i].hp===1 && old[i].hp>1);
    if(thin!=null) return call('thin',thin);
    const close=seats.find(i=>p[i].stars===11 && old[i].stars<11);
    if(!result && !before.challenge && close!=null) return call('point',close);
    if(air!==before.air) {
      // Several outsiders may have hit the old holder. Report the loss on the
      // receiving side, never as damage dealt by the incoming holder alone.
      const loss = b.damage[before.air];
      if(b.damage[air] && loss>=4 && p[air].stars>1)return call('trade',before.air,loss);
      if(b.combo[air] && !b.damage[air])return call('stealCombo',air);
      return call('take',air,p[air].stars);
    }

    const victims=seats.filter(i=>i!==air && b.damage[i]);
    const dealt=b.damage.reduce((sum,d,i)=>i===air?sum:sum+d,0);
    if(victims.length===2) return call('sweep',air,dealt);
    if(tag==='block'||tag==='blockB') {
      if(b.blocked[0] && !b.damage[0])return call('block',0,b.blocked[0]);
    }
    if(b.healed[0] && !b.damage[0])return call('heal',0,b.healed[0]);
    // If nobody fell and the camera stayed put, only its holder dealt damage.
    if(b.combo[air] && dealt) return call('combo',air,dealt);
    const hit=strongest(b.damage);
    if(b.damage[hit]>=4)return call('big',hit,b.damage[hit]);
    if(b.damage[hit])return call('hit',hit,b.damage[hit]);
    const guard=strongest(b.blocked);
    if(b.blocked[guard])return call('block',guard,b.blocked[guard]);
    const heal=strongest(b.healed);
    if(b.healed[heal])return call('heal',heal,b.healed[heal]);
    const gained = p.map((x,i)=>x.stars-old[i].stars);
    const star=strongest(gained);
    return gained[star]>1 ? call('stars',star,gained[star]) : call('hold',air);
  }
  return Object.freeze({event,beat});
})();
