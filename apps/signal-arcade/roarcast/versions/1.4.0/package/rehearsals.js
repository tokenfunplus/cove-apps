// Rehearse one public declaration against two face-up, fixed plans.
// Each row contains the seed ordinal, round, camera seat, cast and, in
// display order, each monster's health, stars, hand and original picks.
globalThis.Rehearsals = (() => {
  'use strict';
  const rounds = [
    [25043, 5, 1, [0,1,2], [
      [7,5,["pose","slam","blast","shield","drain"],[4,2]],
      [4,6,["blast","snack","drain","shield","hype"],[2,1]],
      [3,6,["slam","shield","pose","snack","blast"],[3,0]]
    ]],
    [25050, 4, 1, [1,2,0], [
      [6,4,["pose","slam","snack","drain","hype"],[2,1]],
      [6,5,["pose","rush","snack","blast","hype"],[0,3]],
      [7,6,["shield","slam","drain","hype","pose"],[1,4]]
    ]],
    [25000, 2, 1, [2,0,1], [
      [8,1,["snack","slam","shield","hype","rush"],[4,1]],
      [5,2,["pose","drain","rush","hype","shield"],[0,1]],
      [5,2,["pose","rush","drain","hype","snack"],[1,4]]
    ]],
    [25001, 6, 2, [5,1,2], [
      [2,6,["blast","drain","shield","hype","snack"],[4,1]],
      [2,6,["blast","rush","hype","slam","snack"],[4,1]],
      [5,6,["snack","hype","shield","drain","pose"],[3,0]]
    ]],
    [25003, 4, 0, [1,0,5], [
      [3,4,["snack","hype","rush","blast","shield"],[2,0]],
      [4,6,["shield","hype","pose","rush","snack"],[3,4]],
      [5,6,["drain","hype","slam","snack","blast"],[0,2]]
    ]],
    [25014, 3, 2, [0,1,2], [
      [3,5,["pose","drain","shield","blast","snack"],[4,3]],
      [8,4,["slam","pose","rush","snack","blast"],[4,2]],
      [10,4,["shield","snack","pose","rush","drain"],[3,4]]
    ]]
  ];
  const notes = [
    [
      ['Leave the camera alone at first. You need a four-point punch on beat two.',
       '\u5148\u522b\u62a2\u955c\u3002\u7b2c\u4e8c\u62cd\u9700\u8981\u6253\u51fa 4 \u70b9\u4f24\u5bb3\u7684\u91cd\u62f3\u3002', '\u521d\u624b\u306f\u4e3b\u5f79\u3092\u8b72\u308d\u3046\u30022\u624b\u76ee\u306f\u5a01\u529b4\u306e\u30d1\u30f3\u30c1\u304c\u5fc5\u8981\u3060\u3002', '\ucc98\uc74c\uc5d4 \uce74\uba54\ub77c\ub97c \ub118\uaca8 \ub450\uc790. \ub450 \ubc88\uc9f8 \uc218\uc5d0 \uc704\ub825 4\uc758 \ud380\uce58\uac00 \ud544\uc694\ud558\ub2e4.'],
      ['Force Field blocks the bite. Your boosted Mega Slam takes the camera on the second beat.',
       '\u80fd\u91cf\u62a4\u76fe\u6321\u4f4f\u6495\u54ac\uff0c\u5f3a\u5316\u7206\u88c2\u91cd\u62f3\u5728\u7b2c\u4e8c\u62cd\u62a2\u8d70\u955c\u5934\u3002', '\u30d0\u30ea\u30a2\u3067\u7259\u3092\u9632\u304e\u3001\u5f37\u5316\u3057\u305f\u7206\u88c2\u30d1\u30f3\u30c1\u30672\u624b\u76ee\u306b\u4e3b\u5f79\u3092\u596a\u3063\u305f\u3002', '\ud798\uc758 \ubc29\ubcbd\uc73c\ub85c \ubb3c\uae30\ub97c \ub9c9\uace0 \uac15\ud654 \ud3ed\ub82c \ud380\uce58\ub85c \ub450 \ubc88\uc9f8 \uc218\uc5d0 \uce74\uba54\ub77c\ub97c \ube8f\uc5c8\ub2e4.']
    ],
    [
      ['Get on camera first. A defensive combo can stop the whole next hit.',
       '\u5148\u628a\u955c\u5934\u62a2\u5230\u624b\u3002\u9632\u5b88\u8fde\u62db\u80fd\u6321\u4f4f\u4e0b\u4e00\u51fb\u7684\u5168\u90e8\u4f24\u5bb3\u3002', '\u5148\u306b\u4e3b\u5f79\u3092\u596a\u304a\u3046\u3002\u9632\u5fa1\u30b3\u30f3\u30dc\u306a\u3089\u6b21\u306e\u4e00\u6483\u3092\u5168\u90e8\u9632\u3052\u308b\u3002', '\uba3c\uc800 \uce74\uba54\ub77c\ub97c \ube8f\uc790. \ubc29\uc5b4 \ucf64\ubcf4\ub85c \ub2e4\uc74c \uacf5\uaca9\uc744 \uc804\ubd80 \ub9c9\uc744 \uc218 \uc788\ub2e4.'],
      ['Mega Slam gets you on air. Power Pose blocks all three damage from Shock Wave.',
       '\u7206\u88c2\u91cd\u62f3\u62a2\u955c\uff0c\u9738\u6c14\u4eae\u76f8\u6321\u4e0b\u51b2\u51fb\u6ce2\u7684 3 \u70b9\u4f24\u5bb3\u3002', '\u7206\u88c2\u30d1\u30f3\u30c1\u3067\u4e3b\u5f79\u306b\u3002\u6c7a\u3081\u30dd\u30fc\u30ba\u3067\u885d\u6483\u6ce2\u306e3\u30c0\u30e1\u30fc\u30b8\u3092\u9632\u3044\u3060\u3002', '\ud3ed\ub82c \ud380\uce58\ub85c \uce74\uba54\ub77c\ub97c \ube8f\uace0 \ud544\uc0b4 \ud3ec\uc988\ub85c \ucda9\uaca9\ud30c\uc758 \ud53c\ud574 3\uc744 \ub9c9\uc558\ub2e4.']
    ],
    [
      ['Break through two block. Only the camera holder can hit both rivals.',
       '\u5148\u6253\u7a7f 2 \u70b9\u683c\u6321\u3002\u53ea\u6709\u5360\u4f4f\u955c\u5934\uff0c\u624d\u80fd\u4e00\u51fb\u6253\u4e2d\u4e24\u540d\u5bf9\u624b\u3002', '\u9632\u5fa12\u3092\u7a81\u7834\u3057\u3088\u3046\u30022\u4f53\u3092\u540c\u6642\u306b\u653b\u6483\u3067\u304d\u308b\u306e\u306f\u4e3b\u5f79\u3060\u3051\u3060\u3002', '\ubc29\uc5b4 2\ub97c \ub6ab\uc5b4\ub77c. \uce74\uba54\ub77c\ub97c \ucc28\uc9c0\ud574\uc57c \ub450 \uc0c1\ub300\ub97c \ud55c \ubc88\uc5d0 \ub54c\ub9b4 \uc218 \uc788\ub2e4.'],
      ['Mega Slam breaks through Power Pose. Flash Rush then deals two damage to each rival.',
       '\u7206\u88c2\u91cd\u62f3\u6253\u7a7f\u9738\u6c14\u4eae\u76f8\uff0c\u95ea\u7535\u7a81\u88ad\u518d\u5bf9\u4e24\u540d\u5bf9\u624b\u5404\u9020\u6210 2 \u70b9\u4f24\u5bb3\u3002', '\u7206\u88c2\u30d1\u30f3\u30c1\u3067\u6c7a\u3081\u30dd\u30fc\u30ba\u3092\u7a81\u7834\u3002\u96fb\u5149\u7a81\u9032\u30672\u4f53\u306b2\u30c0\u30e1\u30fc\u30b8\u305a\u3064\u3002', '\ud3ed\ub82c \ud380\uce58\ub85c \ud544\uc0b4 \ud3ec\uc988\ub97c \ub6ab\uace0 \ubc88\uac1c \ub3cc\uc9c4\uc73c\ub85c \ub450 \uc0c1\ub300\uc5d0\uac8c \ud53c\ud574 2\uc529\uc744 \uc92c\ub2e4.']
    ],
    [
      ['You start with only two health. Open with a hit that heals.',
       '\u5f00\u5c40\u53ea\u5269 2 \u70b9\u751f\u547d\u3002\u9996\u62cd\u8981\u8fb9\u6253\u8fb9\u56de\u8840\u3002', '\u4f53\u529b\u306f\u6b8b\u308a2\u3002\u521d\u624b\u3067\u56de\u5fa9\u3057\u306a\u304c\u3089\u653b\u6483\u3057\u3088\u3046\u3002', '\uc2dc\uc791 \uccb4\ub825\uc740 \ub2e8 2. \ud68c\ubcf5\ub3c4 \ub418\ub294 \uacf5\uaca9\uc73c\ub85c \uc2dc\uc791\ud558\uc790.'],
      ['Fang Club steals the camera with one health left. Force Field keeps you on air.',
       '\u55dc\u8840\u7360\u7259\u62a2\u955c\u540e\u8fd8\u5269 1 \u70b9\u751f\u547d\uff0c\u518d\u7528\u80fd\u91cf\u62a4\u76fe\u5b88\u4f4f\u955c\u5934\u3002', '\u5438\u8840\u306e\u7259\u3067\u4f53\u529b1\u3092\u6b8b\u3057\u3066\u4e3b\u5f79\u306b\u3002\u30d0\u30ea\u30a2\u3067\u5b88\u308a\u5207\u3063\u305f\u3002', '\ud761\ud608 \uc1a1\uacf3\ub2c8\ub85c \uccb4\ub825 1\uc744 \ub0a8\uae30\uace0 \uce74\uba54\ub77c\ub97c \ube8f\uc5c8\ub2e4. \ud798\uc758 \ubc29\ubcbd\uc73c\ub85c \ub05d\uae4c\uc9c0 \uc9c0\ucf30\ub2e4.']
    ],
    [
      ['An attack that also blocks can keep you alive and boost a Show.',
       '\u5148\u7528\u517c\u987e\u683c\u6321\u7684\u653b\u51fb\u724c\u4fdd\u547d\uff0c\u8fd8\u80fd\u5f3a\u5316\u4e0b\u4e00\u5f20\u8868\u6f14\u724c\u3002', '\u9632\u5fa1\u3082\u3067\u304d\u308b\u653b\u6483\u3067\u751f\u304d\u6b8b\u308a\u3001\u6b21\u306e\u30b7\u30e7\u30fc\u3092\u5f37\u5316\u3057\u3088\u3046\u3002', '\ubc29\uc5b4\ub3c4 \ub418\ub294 \uacf5\uaca9\uc73c\ub85c \ubc84\ud2f0\uba74\uc11c \ub2e4\uc74c \uc1fc \uce74\ub4dc\ub97c \uac15\ud654\ud558\uc790.'],
      ['Flash Rush blocks a point from each rival. Hype Train then earns three stars.',
       '\u95ea\u7535\u7a81\u88ad\u5206\u522b\u62b5\u6321\u4e24\u540d\u5bf9\u624b\u5404 1 \u70b9\u4f24\u5bb3\uff0c\u5168\u573a\u6cb8\u817e\u518d\u62ff 3 \u661f\u3002', '\u96fb\u5149\u7a81\u9032\u30672\u4f53\u304b\u3089\u306e\u653b\u6483\u30921\u305a\u3064\u9632\u304e\u3001\u5927\u6b53\u58f0\u3067\u661f3\u500b\u3092\u7372\u5f97\u3002', '\ubc88\uac1c \ub3cc\uc9c4\uc73c\ub85c \ub450 \uc0c1\ub300\uc758 \ud53c\ud574\ub97c 1\uc529 \ub9c9\uace0 \uc5f4\uad11\uc758 \ud568\uc131\uc73c\ub85c \ubcc4 3\uac1c\ub97c \uc5bb\uc5c8\ub2e4.']
    ],
    [
      ['Score on both cards. Leave the fight for the camera to your rivals.',
       '\u4e24\u5f20\u724c\u90fd\u8981\u80fd\u62ff\u661f\u3002\u628a\u62a2\u955c\u7684\u673a\u4f1a\u7559\u7ed9\u5bf9\u624b\u3002', '\u4e21\u65b9\u306e\u30ab\u30fc\u30c9\u3067\u661f\u3092\u7a3c\u3054\u3046\u3002\u4e3b\u5f79\u4e89\u3044\u306f\u76f8\u624b\u306b\u4efb\u305b\u3088\u3046\u3002', '\ub450 \uce74\ub4dc \ubaa8\ub450 \ubcc4\uc744 \uc5bb\uc5b4\uc57c \ud55c\ub2e4. \uce74\uba54\ub77c \uc2f8\uc6c0\uc740 \uc0c1\ub300\uc5d0\uac8c \ub9e1\uae30\uc790.'],
      ['Shock Wave and Power Pose earn a star each. You finish off camera at one health.',
       '\u51b2\u51fb\u6ce2\u548c\u9738\u6c14\u4eae\u76f8\u5404\u62ff 1 \u661f\u3002\u4f60\u4ee5 1 \u70b9\u751f\u547d\u8fc7\u5173\uff0c\u4e24\u62cd\u90fd\u6ca1\u4e0a\u955c\u3002', '\u885d\u6483\u6ce2\u3068\u6c7a\u3081\u30dd\u30fc\u30ba\u3067\u661f1\u500b\u305a\u3064\u3002\u4e3b\u5f79\u306b\u306a\u3089\u305a\u3001\u4f53\u529b1\u3067\u751f\u304d\u6b8b\u3063\u305f\u3002', '\ucda9\uaca9\ud30c\uc640 \ud544\uc0b4 \ud3ec\uc988\ub85c \ubcc4 1\uac1c\uc529\uc744 \uc5bb\uc5c8\ub2e4. \uce74\uba54\ub77c\ub97c \uc7a1\uc9c0 \uc54a\uace0 \uccb4\ub825 1\ub85c \uc0b4\uc544\ub0a8\uc558\ub2e4.']
    ]
  ];
  const line = row => row[({zh: 1, ja: 2, ko: 3})[L10n.lang] || 0];
  function deal(index) {
    if (!Number.isInteger(index) || !rounds[index]) throw new RangeError('Invalid rehearsal.');
    const [n, round, air, ids, rows] = rounds[index];
    const players = rows.map(([hp, stars, hand], i) => ({
      name: Circuit.names[ids[i]], hp, stars, hand: hand.slice()
    }));
    const board = { seed: Math.imul(n, 0x9e3779b9) >>> 0, round, air, crew: ids.slice(),
      players, cutAvailable: false, result: null };
    const plans = rows.map(row => row[3].slice());
    return {
      kind: 'rehearsal', index, n, call: index, board, crew: ids.slice(), plans,
      picks: plans[0].slice(), locked: false, stunt: false,
      get title() { return Mic.info(index).name; },
      get loss() { return Mic.info(index).goal; },
      get hint() { return line(notes[index][0]); },
      get answer() { return line(notes[index][1]); }
    };
  }
  const won = (puzzle, round) => Mic.judge(puzzle.call, puzzle.board, round).won;
  return Object.freeze({ count: rounds.length, title: i => Mic.info(i).name, deal, won });
})();
