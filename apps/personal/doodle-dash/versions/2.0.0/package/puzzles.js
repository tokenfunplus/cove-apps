// A stroke starts at x, y. Further pairs are straight lines, arrays are
// quadratic or cubic curves. Sample by length for a smooth pen on any screen.
(() => {
  const ink = '#202336', red = '#ff665b', gold = '#ffb31a', green = '#20b983'
  const blue = '#4285f4', purple = '#9462ed', pink = '#ff78b9'
  const deck = []
  let strokes
  function puzzle(word, category, clue, ...aliases) {
    strokes = []
    deck.push({ word, category, clue, aliases, strokes })
  }
  function pen(color, width, x, y, ...path) {
    const points = [[Math.round(x), Math.round(y)]]
    strokes.push({ color, width: Math.round(width), points })
    for (let i = 0; i < path.length; i++) {
      const part = path[i]
      if (typeof part === 'number') {
        // Preserve corners when the drawing pad smooths neighboring samples.
        const next = path[++i]
        const count = Math.ceil(Math.hypot(part - x, next - y) / 8)
        for (let n = 1; n <= count; n++) {
          points.push([Math.round(x + (part - x) * n / count), Math.round(y + (next - y) * n / count)])
        }
        x = part
        y = next
        continue
      }
      const [a, b, c, d, e, f] = part
      const length = Math.hypot(a - x, b - y) + Math.hypot(c - a, d - b)
        + (part.length === 6 ? Math.hypot(e - c, f - d) : 0)
      const count = Math.max(9, Math.ceil(length / 8))
      for (let n = 1; n <= count; n++) {
        const t = n / count, u = 1 - t
        const blend = (p, q, r, s) => s == null
          ? u * u * p + 2 * u * t * q + t * t * r
          : u ** 3 * p + 3 * u * u * t * q + 3 * u * t * t * r + t ** 3 * s
        points.push([Math.round(blend(x, a, c, e)), Math.round(blend(y, b, d, f))])
      }
      x = part.at(-2)
      y = part.at(-1)
    }
  }
  const line = (...path) => pen(ink, 12, ...path)
  const detail = (...path) => pen(ink, 8, ...path)
  function oval(x, y, w, h = w, color = ink, width = 11) {
    const a = Math.round(w * 0.55), b = Math.round(h * 0.55)
    pen(color, width, x, y - h,
      [x + a, y - h, x + w, y - b, x + w, y], [x + w, y + b, x + a, y + h, x, y + h],
      [x - a, y + h, x - w, y + b, x - w, y], [x - w, y - b, x - a, y - h, x, y - h])
  }
  const dot = (x, y, width = 19, color = ink) => pen(color, width, x, y, x, y + 2)
  function smile(x, y, s = 1) {
    for (const side of [-1, 1]) {
      const cx = x + side * 49 * s
      pen(ink, 16 * s, cx, y - s * 5, cx, y + s * 5)
      pen(pink, 13 * s, cx + side * s * 12, y + s * 23, cx + side * s * 24, y + s * 21)
    }
    pen(ink, 9 * s, x - 20 * s, y + 10 * s, [x, y + 36 * s, x + 20 * s, y + 10 * s])
  }
  function spark(x, y, r = 24, color = gold) {
    pen(color, 8, x, y - r, [x, y, x + r, y], [x, y, x, y + r],
      [x, y, x - r, y], [x, y, x, y - r])
  }
  function tilt(degrees, x, y) {
    const a = Math.cos(degrees * Math.PI / 180), b = Math.sin(degrees * Math.PI / 180)
    for (const stroke of strokes) {
      stroke.points = stroke.points.map(([u, v]) => [
        Math.round(x + a * u - b * v), Math.round(y + b * u + a * v)
      ])
    }
  }

  puzzle('Rocket', 'Space', 'The countdown starts at ten.', 'rocket ship', 'spaceship', 'space shuttle', 'space rocket', '\u706b\u7bad', '\u98de\u8239')
  pen(red, 45, -72,-302, -26,-356, 0,-390, 32,-347, 69,-300, -26,-318, 17,-351)
  pen(red, 28, -91,-295, [0,-279,91,-295])
  line(0,-421, [-99,-359,-155,-210,-91,-8], [0,7,91,-8], [151,-209,108,-352,0,-421])
  line(-101,-289, [-4,-268,102,-289])
  for (const s of [-1, 1]) {
    pen(red, 42, s*141,-107, [s*165,-87,s*176,-25], s*135,-52, s*135,-79)
    pen(red, 21, s*156,-43, s*200,11, s*181,-48)
    line(s*122,-148, [s*203,-126,s*218,-41,s*215,36],
      [s*156,-22,s*92,-8])
  }
  line(-64,-3, -72,28, [-6,42,72,27], 63,-2)
  oval(0,-176,75,75,blue,20)
  oval(0,-176,87,87,ink,9)
  oval(0,-176,64,64,ink,8)
  smile(0,-184,0.76)
  pen(red, 13, -54,45, [-76,79,-57,121], -32,95, [-35,145,0,201],
    [34,157,38,94], 56,115, [72,75,49,44])
  pen(gold, 20, -24,54, [-37,77,-19,99], -5,71, 0,144, [24,98,25,60])
  pen(red, 17, -94,-48, [0,-31,95,-48])
  detail(-98,-62, [0,-45,99,-62])
  tilt(45, 337, 358)
  pen('#ffffff', 9, 547,112, [569,101,584,98])
  spark(312,112,31)
  spark(664,312,22,blue)
  spark(588,469,27)
  pen(blue,10, 136,376, 235,304)
  pen(blue,7, 175,389, 211,362)
  pen(gold,9, 315,522, 351,475)
  pen(red,8, 662,135, 704,98)
  pen(red,8, 674,163, 709,149)

  function heart(x, y, s = 1) {
    pen(red, 10, x, y + 30*s, [x - 69*s, y - 12*s, x - 23*s, y - 45*s, x, y - 15*s],
      [x + 22*s, y - 49*s, x + 68*s, y - 13*s, x, y + 30*s])
  }

  puzzle('Cat', 'Animals', 'When happy, this pet can sound like a tiny motor.', 'kitty', 'kitten', '\u732b', '\u5c0f\u732b')
  line(243,281, [236,166,268,91], [347,128,378,182], [435,162,514,177],
    [555,124,625,93], [663,194,649,277], [767,544,155,538,243,281])
  pen(pink,22, 278,213, 287,145, 338,191, 290,186)
  pen(pink,22, 565,191, 612,148, 620,214, 600,190)
  for (const x of [406,446,486]) pen(gold,21, x,189, x,229 - Math.abs(446-x)/2)
  dot(351,298,28)
  dot(534,298,28)
  line(424,326, 460,327, 443,344, 424,326)
  detail(397,352, [413,384,443,344], [463,380,493,352])
  for (const s of [-1,1]) {
    pen(pink,17,443+s*100,336,443+s*132,332)
    for (const i of [-1,0,1]) detail(443+s*167,341+i*28,443+s*279,341+i*57)
  }
  heart(725,158,1.2)
  spark(165,154,25)

  puzzle('Pizza', 'Food', 'A whole one is round. Your piece probably is not.', 'pizza slice', 'slice of pizza', '\u62ab\u8428', '\u6bd4\u8428')
  pen(gold,51, 214,190, [441,24,679,177])
  line(198,168, [449,-4,704,160], [728,186,690,224],
    [452,81,215,237], [161,210,198,168])
  line(224,235, 315,348, [334,364,328,401], [337,455,364,399],
    453,513, 589,346, 593,388, [609,430,620,394], 627,311, 680,221)
  for (const [x,y] of [[348,253],[549,233],[447,393]]) {
    dot(x,y,66,red)
    oval(x,y,35,35,ink,8)
    dot(x-10,y-12,10,'#ffffff')
  }
  smile(449,292,1.1)
  pen(gold,13, 396,201, 415,217)
  pen(green,14, 487,193, 470,212)
  pen(green,12, 519,341, 536,319)
  spark(204,323)
  spark(669,402,32)
  heart(737,302)

  puzzle('Whale', 'Animals', 'The largest mammal on Earth takes a breath at the surface.', 'blue whale', '\u9cb8', '\u9cb8\u9c7c')
  pen(blue,32, 190,302, [249,112,470,147,493,296], [510,390,645,382,690,289])
  line(165,324, [236,81,461,102,508,285], [536,383,652,368,673,292],
    [616,287,591,214], [663,201,687,249], [701,184,776,172],
    [763,275,707,292], [695,483,444,514,265,451], [159,417,165,324])
  line(393,379, [487,383,458,441], [388,452,362,413])
  pen(blue,10, 307,136, [299,66,252,87])
  pen(blue,12, 331,127, [337,57,401,63])
  dot(425,78,16,blue)
  dot(226,116,17,blue)
  smile(291,326,1.3)
  pen(blue,10, 126,460, [148,484,174,455], [196,480,218,458])
  pen(blue,10, 612,468, [637,499,662,470], [695,495,709,469])
  heart(503,114,1.2)

  puzzle('Umbrella', 'Things', 'Open it when the forecast looks wet.', 'parasol', '\u96e8\u4f1e', '\u4f1e')
  line(450,298, 450,459, [445,536,352,524,357,451])
  pen(red,28, 450,393, 450,461, [446,536,351,518,357,451])
  line(448,104, 449,65)
  pen(gold,31, 219,255, [294,133,450,123], [601,125,680,254])
  line(170,323, [195,23,697,29,731,323], [654,263,581,320],
    [448,260,319,322], [231,272,170,323])
  detail(319,322, [348,152,449,104], [554,149,581,320])
  smile(448,211,1.05)
  for (const [x,y] of [[168,157],[250,79],[677,96],[773,186],[267,382],[621,389],[178,445],[544,472]]) {
    pen(blue,13,x,y,x-22,y+40)
  }

  puzzle('Cactus', 'Nature', 'Hugs are a prickly problem in the desert.', 'cacti', '\u4ed9\u4eba\u638c', '\u4ed9\u4eba\u7403')
  pen(green,39, 397,367, 397,174, [406,91,490,107,493,162], 493,356)
  line(373,361, 373,316, [193,342,240,177], [257,136,302,165,302,192],
    [293,259,373,246], 373,164, [379,57,505,65,518,153], 518,199,
    [605,211,604,132], [625,66,689,120,673,154], [677,272,518,276], 518,365)
  pen(red,39, 319,384, 582,384)
  line(294,363, 604,363, 604,408, 293,407, 294,363)
  line(322,409, 346,508, 550,508, 577,410)
  smile(447,248,0.85)
  for (const x of [357,404,451,498]) pen(gold,12, x,443, x+25,473, x+48,443)
  for (const [x,y] of [[235,223],[275,155],[371,160],[509,119],[663,203],[518,313]]) detail(x-9,y-9,x+11,y+7)
  for (const [x,y] of [[372,86],[405,69],[421,101],[394,124],[363,118]]) dot(x,y,42,pink)
  dot(395,98,31,gold)
  spark(173,344)
  spark(705,301,24,green)

  puzzle('Saturn', 'Space', 'The sixth planet from the Sun wears icy jewelry.', 'planet', 'ringed planet', '\u571f\u661f', '\u884c\u661f')
  line(-160,35, [-219,-243,221,-216,164,31])
  line(-141,82, [-79,204,78,194,141,82])
  pen(purple,34, -173,-23, [-383,-7,-400,65,-10,60], [373,65,404,-7,173,-24])
  line(-161,-43, [-427,-28,-383,92,-9,83], [369,94,449,-19,165,-40])
  detail(-168,-5, [-321,17,-233,40,-10,37], [232,36,318,12,166,-5])
  pen(gold,15, -132,-82, [-10,-119,131,-82])
  smile(0,-38,1.23)
  pen(gold,17,-79,123,[5,104,88,119])
  tilt(-21,443,295)
  spark(202,138,30)
  spark(680,414,33,purple)
  spark(568,502,20)
  dot(131,269,16,blue)
  dot(653,85,18,red)

  puzzle('Ice cream', 'Food', 'The cone is edible. Be quick before the top melts!', 'ice cream cone', 'gelato', '\u51b0\u6dc7\u6dcb', '\u51b0\u6fc0\u51cc', '\u96ea\u7cd5')
  line(322,266, 448,521, 580,265)
  for (const s of [-1,1]) {
    pen(gold,11,450+s*81,313,450-s*45,397)
    pen(gold,11,450+s*109,275,450-s*74,359)
    pen(gold,11,450+s*52,373,450-s*19,430)
  }
  pen(pink,28, 308,232, [296,77,585,66,588,225])
  line(285,227, [282,31,619,33,613,224], [650,276,584,315,545,269],
    [505,332,441,289,431,273], [411,304,376,306,367,270],
    [288,308,254,254,285,227])
  smile(446,206,1.2)
  dot(469,92,70,red)
  oval(469,92,36,34,ink,7)
  for (const [x,y,color] of [[346,186,blue],[405,151,red],[530,157,gold],[560,233,purple]]) pen(color,11,x,y,x+16,y-11)
  spark(221,345,35)
  spark(639,104)
  heart(625,380,1.4)

  puzzle('Bicycle', 'Travel', 'Two wheels, two pedals, one ringing bell.', 'bike', 'cycle', '\u81ea\u884c\u8f66', '\u5355\u8f66')
  for (const x of [244,649]) {
    oval(x,373,123)
    oval(x,373,100,100,blue,9)
    dot(x,373)
  }
  pen(red,18, 244,373, 442,373, 580,195, 378,196, 244,373)
  pen(red,17, 442,373, 352,123)
  line(649,373, 553,111, 631,107, [711,119,657,167])
  pen(ink,27, 299,118, 399,118)
  dot(442,373,45,gold)
  detail(442,373,467,432,496,431)
  pen(gold,13, 562,86, 596,81)
  pen(blue,11, 110,193, 259,192)
  pen(blue,8, 163,149, 231,149)
  spark(725,168)
  spark(485,99)

  puzzle('Bee', 'Animals', 'Flowers are the first stop on the way to making honey.', 'honeybee', 'bumblebee', '\u871c\u8702', '\u5c0f\u871c\u8702')
  line(362,213, [201,108,370,14,435,195], [534,-53,666,135,520,210])
  pen(gold,52, 393,232, [348,337,393,438])
  pen(ink,38, 312,268, [282,341,323,419])
  pen(ink,36, 463,211, [422,301,470,456])
  oval(450,333,218,139)
  line(235,311, 170,363, 237,370)
  smile(562,320,1.14)
  for (const x of [560,612]) {
    detail(x,228, [x,186,x+50,154])
    dot(x+50,154,23)
  }
  pen(blue,9, 169,240, 231,239)
  pen(blue,9, 134,289, 204,285)
  spark(700,440)
  heart(734,257,1.15)

  puzzle('Camera', 'Things', 'It keeps a moment still when you press the shutter.', 'photo camera', 'digital camera', '\u76f8\u673a', '\u7167\u76f8\u673a')
  line(197,163, 700,163, [744,160,744,212], 744,426,
    [745,481,688,480], 208,480, [153,480,154,430], 154,214, [157,162,197,163])
  line(333,161, 372,90, 523,90, 554,161)
  pen(red,23,210,137,273,137)
  oval(463,322,136)
  oval(463,322,107,107,blue,20)
  oval(463,322,86)
  pen(purple,15,409,309,[416,277,448,272])
  pen(ink,9,153,249,345,249)
  pen(ink,9,581,249,744,249)
  dot(243,302,36,red)
  detail(601,192,698,192,698,225,602,225,601,192)
  spark(698,112,42)
  spark(279,394,27,blue)
  spark(508,296,19)

  puzzle('Mushroom', 'Nature', 'Look on the forest floor for a cap with no head.', 'toadstool', '\u8611\u83c7')
  pen(red,54, 251,281, [329,39,576,51,659,281])
  line(196,316,[275,-2,602,-40,708,311], [710,352,202,370,196,316])
  line(349,350, [328,440,275,521,451,517], [596,512,570,462,549,347])
  for (const [x,y,r] of [[344,247,39],[465,170,41],[566,265,28]]) {
    dot(x,y,r*2,'#ffffff')
    oval(x,y,r,r,ink,8)
  }
  smile(451,425,1.21)
  for (const x of [207,671]) pen(green,12,x-51,466,x,507,x-9,442,x+11,503,x+43,459)
  spark(676,153,30)
  spark(253,120)

  puzzle('Sailboat', 'Travel', 'A gust of wind is all the fuel this vessel needs.', 'boat', 'sailing boat', 'ship', 'yacht', '\u5e06\u8239', '\u8239')
  line(153,371, 744,368, 646,476, 240,476,153,371)
  line(462,368,462,66, 200,336, 461,335)
  line(500,133, 686,334, 499,334, 500,133)
  pen(red,27,517,191,517,312,634,312,541,256)
  pen(blue,15, 268,306, 424,151)
  pen(gold,15, 321,306, 423,205)
  for (const x of [300,389,480,568]) oval(x,421,22,22,ink,8)
  for (const x of [101,339,568]) pen(blue,12,x,503,[61+x,542,126+x,501], [x+171,536,x+243,505])
  oval(674,125,52,52,gold,16)
  pen(blue,8,146,163,242,162,[291,159,250,133])
  pen(blue,8,165,193,220,193)

  puzzle('Frog', 'Animals', 'A tadpole grows legs and learns to jump.', 'toad', 'froggy', '\u9752\u86d9', '\u86d9')
  pen(green,39, 255,273, [401,130,646,231,660,280])
  line(247,233, [110,332,259,464,442,457], [640,473,803,329,648,234])
  line(226,250, [152,106,417,23,423,190], 475,191,
    [499,21,746,119,669,250])
  for (const x of [326,570]) {
    oval(x,195,61)
    dot(x,191,76)
    dot(x-13,177,20,'#ffffff')
    pen(pink,23,x-56,290,x-22,284)
  }
  line(323,326,[444,422,570,328])
  dot(434,257,13)
  dot(474,257,13)
  pen(gold,11,417,151,402,83,428,113,451,61,482,114,497,78,484,152,417,151)
  spark(132,232)
  spark(722,411,24,green)

  puzzle('Watermelon', 'Food', 'A striped summer fruit with a thick green rind.', 'melon', '\u897f\u74dc')
  pen(green,34, 201,215, [222,561,709,534,702,210])
  pen(red,32, 234,207, [262,502,644,499,671,211])
  line(180,168, 725,168, [758,586,144,607,180,168])
  line(218,168,[205,548,705,539,689,166])
  for (const [x,y] of [[279,216],[365,224],[451,221],[537,218],[623,209],[311,283],[579,287],[364,346],[533,351]]) {
    pen(ink,14,x,y,x+(x-450)/23,y+14)
  }
  smile(449,303,1.28)
  spark(157,355)
  spark(676,110,30)
  heart(230,108)
  heart(739,380)

  puzzle('Headphones', 'Things', 'A private concert that fits over your ears.', 'headset','earphones','headphone','headsets','\u8033\u673a')
  line(213,337, [175,0,731,-27,699,336])
  pen(purple,22, 237,302, [218,11,686,21,674,301])
  line(263,311, [237,77,655,25,648,309])
  for (const x of [241,668]) {
    oval(x,383,76,106)
    pen(blue,36,x,316,x,453)
    for (const d of [-28,28]) detail(x+d,292,x+d,468)
  }
  for (const [x,y] of [[395,305],[529,270]]) {
    dot(x,y+98,45,red)
    pen(red,12,x+19,y+95,x+19,y,x+62,y+16)
  }
  spark(145,197,26)
  spark(725,128,28)
  spark(464,458,20,blue)

  puzzle('Snail', 'Animals', 'It leaves a silver trail and brings its own home.', 'garden snail', '\u8717\u725b')
  oval(387,288,168)
  pen(purple,22,382,292, [380,231,313,302,359,335],
    [420,392,496,303,440,229], [369,136,217,277,317,386])
  line(247,387, 139,465, [354,505,657,513,714,438],
    [762,382,746,243,673,239], [587,226,603,336,522,393])
  for (const [x,d] of [[641,-37],[701,35]]) {
    line(x,245,x+d,166)
    oval(x+d,143,28)
    dot(x+d+4,141,23)
  }
  pen(green,15, 248,455, [398,481,632,460])
  detail(619,302, [639,360,704,301])
  pen(pink,17,690,334,708,331)
  pen(blue,9, 121,298, 177,290)
  pen(blue,10, 101,339, 196,328)
  spark(550,116)
  spark(213,154,21,green)

  puzzle('Donut', 'Food', 'Look for sprinkles and a hole in the middle.', 'doughnut', 'glazed donut', '\u751c\u751c\u5708', '\u751c\u9762\u5305\u5708')
  oval(450,297,224,211)
  pen(gold,27, 247,314, [266,535,635,549,652,312])
  line(235,339, [303,287,308,425,377,413],
    [466,384,439,469,522,432], [588,406,555,321,665,354])
  oval(445,278,77,66)
  pen(pink,23, 271,286, [297,86,589,40,630,291])
  for (const [x,y,color] of [[307,239,blue],[372,168,green],[474,176,purple],[578,228,gold],[579,291,red],
      [388,371,red],[487,389,blue],[301,296,gold],[414,134,red],[563,184,blue]]) {
    pen(color,12,x,y,x+17,y+(y%3 ? 14:-15))
  }
  spark(166,255,34)
  spark(652,119,26,blue)
  heart(746,409,1.4)

  puzzle('Alien', 'Space', 'A visitor from a world beyond Earth.', 'extraterrestrial', 'martian', 'space alien', 'ET', '\u5916\u661f\u4eba')
  pen(green,33, 241,241, [259,81,643,91,650,251], [643,336,556,435,454,478])
  line(440,504, [354,475,192,328,223,213], [273,34,614,71,662,197],
    [723,313,550,492,452,505], 440,504)
  for (const s of [-1,1]) {
    const cx = 445+100*s
    line(cx+s*12,134,cx+s*59,84)
    dot(cx+s*62,80,44,purple)
    pen(ink,48,cx+s*34,267,[cx-s*25,271,cx-s*31,338], [cx+s*23,314,cx+s*34,267])
    dot(cx+s*15,282,20,'#ffffff')
    dot(cx-7*s,306,12,'#ffffff')
  }
  detail(409,400,[446,432,481,398])
  spark(149,216,35,blue)
  spark(753,306,23)
  spark(238,424,26)
  oval(695,448,34,34,pink,9)
  pen(purple,7,644,472,744,422)

  puzzle('Hot air balloon', 'Travel', 'A basket with a great view, powered by a burner.', 'balloon', 'air balloon', 'hot air', '\u70ed\u6c14\u7403', '\u6c14\u7403')
  line(380,371, [128,165,364,75,449,74], [543,72,778,163,522,371], 380,371)
  for (const d of [-1,1]) {
    pen(red,34, 450+d*38,338, [450+d*154,137,450+d*73,97,450+d*23,96])
    detail(450+d*28,369, [450+d*113,181,450+d*66,96,450,74])
    line(450+d*54,373,450+d*36,434)
  }
  pen(gold,22, 451,103,451,335)
  pen(gold,29,401,450,504,450,491,490,415,490)
  line(381,431,517,431,504,511,401,511,381,431)
  detail(389,463,509,463)
  function cloud(x,y) {
    pen(blue,10,x,y,[x-38,y+3,x-15,y-56,x+12,y-37],
      [x+16,y-97,x+94,y-91,x+95,y-32], [x+127,y-50,x+152,y+3,x+117,y],x,y)
  }
  cloud(140,401)
  cloud(673,210)
  spark(231,151,26)
  spark(644,349,22)

  puzzle('Rainbow', 'Nature', 'Catch this arc of color when sunshine follows a shower.', '\u5f69\u8679')
  for (const [i,color] of [ink,red,gold,green,blue,purple,ink].entries()) {
    const r = 310-29*i
    pen(color,i===0||i===6 ? 12:19,450-r,405,[450-r,405-r*1.34,450+r,405-r*1.34,450+r,405])
  }
  for (const x of [220,666]) {
    pen('#ffffff',100,x-66,410,x+65,410)
    line(x-91,499,[x-157,500,x-136,416,x-97,425],
      [x-114,365,x-24,345,x+3,386], [x+41,311,x+119,356,x+98,422],
      [x+162,425,x+143,513,x+93,505],x-91,499)
    smile(x,438,1.16)
  }
  spark(144,174,29)
  spark(735,125,22,blue)
  heart(445,394,1.31)

  puzzle('Clock', 'Things', 'Two hands tell you when to wake up.', 'alarm clock', 'watch', '\u95f9\u949f', '\u65f6\u949f', '\u949f')
  oval(450,298,192)
  oval(450,298,171,171,blue,16)
  for (let i=0;i<12;i++) {
    const dx = Math.cos(i*Math.PI/6),dy = Math.sin(i*Math.PI/6)
    const mark = i%3 ? 137:125
    detail(450+dx*146,298+dy*146,450+dx*mark,298+dy*mark)
  }
  pen(ink,17,385,250,450,298,547,212)
  pen(red,8,450,298,408,414)
  dot(450,298,33,red)
  for (const d of [-1,1]) {
    const x = 450+165*d
    line(x-75*d,114,[x+35*d,-19,x+142*d,100,x+72*d,219],x-75*d,114)
    pen(red,29,x-29*d,111,[x+43*d,52,x+72*d,190])
    line(x-64*d,464,x-11*d,521)
    pen(gold,12,x+111*d,97,x+145*d,73)
    pen(gold,12,x+132*d,137,x+173*d,133)
  }

  puzzle('Butterfly', 'Animals', 'This colorful insect used to crawl on leaves.', 'moth', '\u8774\u8776')
  for (const d of [-1,1]) {
    line(450+18*d,265, [450+293*d,-148,450+468*d,292,450+207*d,332],
      [450+337*d,471,450+118*d,617,450+19*d,352])
    pen(pink,29,450+54*d,268,[450+262*d,-40,450+386*d,276,450+174*d,301])
    pen(purple,20,450+67*d,379,[450+133*d,507,450+277*d,445,450+164*d,331])
    oval(450+180*d,219,40,36,gold,16)
    dot(450+146*d,383,37,blue)
    detail(450+14*d,224,[450+30*d,136,450+81*d,147])
    dot(450+81*d,147,18)
  }
  pen(ink,38,450,224,450,377)
  spark(125,357)
  spark(745,399,28,blue)
  heart(448,94)

  puzzle('Burger', 'Food', 'Stack a patty and toppings between two halves of a bun.', 'hamburger', 'cheeseburger', '\u6c49\u5821','\u6c49\u5821\u5305')
  pen(gold,28,219,235,[243,56,649,55,681,235])
  line(190,251, [211,32,675,39,709,251],190,251)
  smile(446,193,1.08)
  for (const x of [270,317,373,425,481,537,583,628]) {
    const y=130+Math.abs(x-449)*0.35
    detail(x,y,x+11,y-10)
  }
  pen(green,27,209,276,[242,327,300,280,331,279],
    [399,282,418,321,464,278],[505,246,603,350,683,277])
  pen(red,20,225,321,673,321)
  pen(ink,38,235,369,659,369)
  pen(gold,15,214,345,338,345,411,392,499,345,675,345)
  line(199,403,691,403,[687,473,635,485],255,485,[205,478,199,403])
  pen(gold,19,254,451,620,451)
  spark(174,150)
  heart(721,135,1.2)

  puzzle('Lighthouse', 'Travel', 'Its beam helps ships find the coast at night.', 'beacon', '\u706f\u5854')
  line(311,465, 375,213, 521,213, 588,465)
  pen(red,34, 385,254,513,278,376,285)
  pen(red,35, 365,352,535,378,360,386)
  pen(ink,18,336,206,556,206)
  line(365,196,365,132,524,132,524,198)
  line(330,131,445,62,559,131,330,131)
  pen(red,16,392,112,444,81,494,111,418,110)
  dot(447,169,42,gold)
  for (const d of [-1,1]) {
    pen(gold,10,445+d*140,160,445+d*291,117)
    pen(gold,10,445+d*140,188,445+d*291,239)
  }
  line(179,489,[222,423,322,458],637,459,[688,443,740,482])
  for (const x of [101,339,568]) pen(blue,12,x,503,[61+x,542,126+x,501],[x+171,536,x+243,505])
  detail(154,334,[173,307,203,343],[221,304,249,326])
  detail(653,382,[680,360,693,392],[712,353,752,375])

  puzzle('Elephant', 'Animals', 'It drinks through a nose that doubles as a hand.', 'baby elephant', '\u5927\u8c61','\u8c61')
  line(279,314, [158,447,105,285,145,168],
    [165,96,242,94,326,167])
  line(570,174,[692,59,823,143,767,286],[746,361,684,418,595,322])
  line(488,404,[660,368,634,87,440,91],[248,86,217,365,408,405])
  line(404,348,[433,492,388,501,341,438],300,465,
    [365,567,533,556,493,349])
  for (const x of [358,533]) {
    dot(x,237,44)
    dot(x+6,230,11,'#ffffff')
    pen(pink,17,x-21,283,x+8,286)
  }
  for (const [x,d] of [[281,-1],[604,1]]) {
    pen(purple,23,x+d*10,181,[x+d*115,89,x+d*151,281,x+d*57,331])
  }
  for (const y of [357,388,419]) detail(408,y,444,y+4)
  detail(397,131,[412,105,415,63])
  detail(418,129,[457,104,456,66])
  heart(686,440)

  puzzle('Fries', 'Food', 'Crispy potato sticks with a pinch of salt.', 'french fries', 'fry', 'chips', 'potato fries', '\u85af\u6761','\u70b8\u85af\u6761')
  for (const [x,y] of [[235,159],[289,121],[349,88],[388,163],[449,118],[510,83],[569,167],[616,110],[664,174]]) {
    const dx = (450-x)*0.34
    pen(gold,27,x,y,x+dx,301)
    detail(x-20+dx,301,x-19,y-20,x+22,y-16,x+22+dx,302)
  }
  pen(red,30,298,315,336,469,569,469,605,323)
  line(268,271, [438,349,631,269],577,493,325,493,268,271)
  smile(450,383,1.45)
  spark(207,345)
  spark(712,284,27,blue)
  heart(715,434)

  puzzle('Piano', 'Things', 'Black and white keys play high and low notes.', 'keyboard', 'synth', 'synthesizer', '\u94a2\u7434','\u7535\u5b50\u7434')
  line(145,192, [141,145,197,142],697,142,[751,143,749,195],749,426,
    [752,459,705,460],178,460,[141,457,145,412],145,192)
  pen(purple,30,175,176,718,176)
  line(147,221,746,221)
  for(let i=1;i<8;i++) {
    const x = 145+i*75
    detail(x,221,x,459)
    if (i!==3&&i!==7) pen(ink,38,x,227,x,343)
  }
  for (const x of [208,248,288]) dot(x,176,17,gold)
  dot(656,176,29,red)
  for (const [x,y,color] of [[218,107,blue],[543,107,red],[699,521,green]]) {
    dot(x,y,31,color)
    pen(color,9,x+12,y,x+12,y-52,x+43,y-41)
  }
  spark(397,89,27)
  spark(178,507,24)

  puzzle('Turtle', 'Animals', 'A slow walker with a hard, portable roof.', 'tortoise','sea turtle','\u4e4c\u9f9f','\u6d77\u9f9f','\u9f9f')
  pen(green,46,223,336,[257,81,560,125,575,338])
  line(192,360,[220,49,567,35,605,360],192,360)
  line(169,361,619,361,601,404,197,404,169,361)
  for (const x of [221,464]) {
    line(x+34,408,x,476,[x+21,499,x+88,481],x+116,407)
    detail(x+24,482,x+34,459)
    detail(x+47,484,x+58,460)
  }
  line(598,320, [554,164,751,136,775,264], [786,320,733,371,616,376])
  line(177,371,116,342,[142,391,194,399])
  line(314,307,336,223,423,202,480,283,444,357,356,358,314,307)
  line(314,307,216,264)
  line(336,223,299,165)
  line(425,203,470,159)
  line(480,283,567,252)
  dot(677,242,31)
  detail(704,295,[712,331,764,299])
  pen(pink,18,644,293,676,293)
  heart(581,113)
  pen(blue,10,122,233,200,230)
  pen(blue,9,96,278,163,278)

  puzzle('Banana', 'Food', 'Peel this curved yellow snack from either end.', 'bananas', '\u9999\u8549')
  line(303,126,[335,311,486,445,713,316],740,341,
    [570,619,243,509,229,156],180,97,221,68,303,126)
  pen(gold,26,233,109,278,139,[335,346,494,460,690,352],
    [567,499,305,521,259,179])
  pen(gold,13,307,308,[430,443,558,413])
  pen(ink,21,189,99,219,77)
  pen(ink,24,712,322,733,338)
  smile(419,416,0.92)
  tilt(7,54,-38)
  spark(638,204,32)
  spark(234,432,25,purple)
  heart(454,196,1.3)

  puzzle('Volcano', 'Nature', 'This mountain can send molten rock into the sky.', 'eruption', 'lava', '\u706b\u5c71', '\u706b\u5c71\u7206\u53d1')
  line(113,476,[252,441,359,225],552,225,[640,417,783,476],113,476)
  pen(red,23,272,353, [340,290,367,242],535,242, [554,293,608,341],
    [547,320,498,279],469,346,439,267,373,329,382,260,286,340)
  pen(gold,14,422,194, [411,143,361,128])
  pen(red,15,451,190, [457,112,428,75])
  pen(gold,15,489,198, [488,130,562,107])
  for (const [x,y] of [[327,99],[268,227],[607,132],[656,215],[376,173],[516,70]]) dot(x,y,18,red)
  detail(308,397,364,449)
  detail(603,413,582,442)
  line(415,395,441,405,414,414)
  line(496,395,472,405,497,414)
  oval(453,436,11,8)
  cloud(135,203)
  cloud(661,319)

  puzzle('Ghost', 'Things', 'A floating white sheet that says boo.', 'spirit', 'boo', '\u9b3c', '\u5e7d\u7075', '\u5c0f\u9b3c')
  pen(purple,26,320,383,[335,275,266,109,454,100],[626,105,579,303,604,394])
  line(291,303, [270,197,302,72,450,73], [588,69,631,201,614,300],
    [621,426,704,458], [643,529,564,468], [517,537,448,472], [387,534,333,465],
    [248,508,195,456],[279,394,291,303])
  line(290,279,[227,189,177,277,256,322])
  line(616,263,[695,168,741,268,642,313])
  for (const x of [392,517]) {
    pen(ink,32,x,188,x,210)
    pen(pink,21,x-18,256,x+19,256)
  }
  pen(ink,16,421,233,[442,331,485,232],421,233)
  pen(red,16,453,271,464,290)
  spark(219,150,30,gold)
  spark(757,373,23,purple)
  spark(124,370,18,blue)
  heart(681,127)

  puzzle('Crab', 'Animals', 'Two claws up, eight legs shuffling sideways.', '\u8783\u87f9', '\u87f9')
  oval(450,337,193,115)
  for (const d of [-1,1]) {
    line(450+d*88,234,450+d*88,173)
    oval(450+d*88,151,36)
    dot(450+d*88,151,27)
    line(450+189*d,301,[450+d*245,282,450+245*d,242])
    pen(red,25, 450+256*d,205, [450+345*d,200,450+304*d,124])
    line(450+252*d,240, [450+337*d,236,450+396*d,139,450+259*d,84],
      450+d*270,166,450+191*d,118,[450+d*169,200,450+252*d,240])
    for (let i=0;i<4;i++) {
      const x = 450+(187-22*i)*d, y = 351+28*i
      pen(red,16,x,y, x+d*87,y+i*10, x+d*115,y+40+i*10)
    }
  }
  pen(red,21,301,355,[419,516,593,352])
  detail(403,323,[450,377,496,322])
  for (const x of [344,532]) pen(pink,24,x,325,x+30,323)
  spark(455,82,25)
  pen(blue,9,301,495,[491,516,626,498])

  puzzle('Bus', 'Travel', 'Wait at a stop, then hop aboard with your classmates.', 'school bus', 'coach', '\u516c\u4ea4\u8f66', '\u6821\u8f66','\u5df4\u58eb')
  line(173,413,[117,413,133,339],158,184,[157,129,232,129],
    683,129,[752,125,753,199],753,387,[755,420,713,420],173,413)
  pen(gold,30,184,164,704,164)
  pen(gold,22,169,339,722,339,722,381,166,381)
  line(154,201,722,201,722,302,141,302)
  for (const x of [270,382,496,609]) detail(x,205,x,301)
  for (const x of [266,638]) {
    oval(x,421,41,41,ink,42)
    dot(x,421,61,blue)
    dot(x,421,26,'#ffffff')
  }
  for (const x of [331,441,552]) {
    oval(x,260,35,35,ink,7)
    smile(x,255,0.42)
  }
  detail(228,262,209,293)
  detail(201,241,172,281)
  dot(166,352,33,red)
  pen(ink,8, 135,485,756,485)
  pen(blue,10,419,86,574,86,[617,99,634,59,579,60])
  spark(269,94)

  puzzle('UFO', 'Space', 'An unusual visitor to the night sky.', 'flying saucer', 'saucer', 'spacecraft', '\u98de\u789f', '\u4e0d\u660e\u98de\u884c\u7269')
  pen(blue,22,294,229,[332,61,570,64,604,229])
  line(264,243,[296,24,589,15,636,241],[596,291,303,301,264,243])
  line(267,221,[17,239,131,376,448,373], [763,381,888,257,638,219])
  pen(purple,22,176,273,[257,388,654,392,728,272])
  for (const x of [247,348,450,556,650]) dot(x,319-(x-450)**2/1400,22,gold)
  oval(450,206,64,57,green,18)
  for (const x of [419,480]) dot(x,194,23)
  detail(429,218,[455,244,472,217])
  pen(gold,14,347,398,254,507)
  pen(gold,14,543,399,648,495)
  pen(gold,12,447,408,448,462)
  spark(189,138)
  spark(699,120,25,purple)
  spark(769,390,21,blue)
  spark(183,408)

  puzzle('Sunflower', 'Nature', 'A golden garden giant whose seeds make a crunchy snack.', 'flower', 'daisy', '\u5411\u65e5\u8475','\u82b1')
  pen(green,19,452,329,[439,403,459,505])
  for (const d of [-1,1]) {
    const y = d>0?429:477
    pen(green,13,450,y,[450+d*75,y-144,450+d*204,y-99],[450+d*161,y+9,450,y])
    pen(green,8,451+d*20,y-8,450+d*127,y-74)
  }
  for(let i=0;i<10;i++) {
    const angle = i * Math.PI / 5
    const p = (a,r) => [450+Math.cos(a)*r,217+Math.sin(a)*r]
    pen(gold,16,...p(angle-0.28,86),[...p(angle-0.34,187),...p(angle+0.34,187),...p(angle+0.28,86)])
  }
  oval(450,217,88)
  smile(450,212,0.93)
  spark(217,177,27)
  spark(728,229)
  heart(660,121,1.1)

  puzzle('Shark', 'Animals', 'A triangular fin cuts through the water above many rows of teeth.', 'great white shark', 'great white', 'fish', '\u9ca8\u9c7c')
  line(260,315,[301,237,471,204], [469,155,421,78], [548,107,579,213],
    [808,269,773,349,711,376], [640,379,561,348,512,324],
    [511,401,634,434], [539,492,307,433,248,368],
    151,467,177,337,118,219,260,315)
  pen(blue,20,280,319,[381,223,516,222], 476,121,562,224,
    [685,251,718,298])
  for (let i=0;i<4;i++) {
    const x = 545+i*36, y = 344+i*9
    detail(x,y,x+11,y+29,x+28,y+10)
  }
  line(346,367, [334,431,302,464],[411,437,430,375])
  for (const x of [445,467,489]) detail(x,282,[x-12,302,x-2,323])
  dot(625,297,30)
  dot(630,293,11,'#ffffff')
  for (const [x,y,r] of [[714,189,31],[772,126,17],[261,152,21]]) oval(x,y,r,r,blue,8)

  puzzle('Train', 'Travel', 'A whistle, a puff of steam, and wheels on rails.', 'locomotive', 'steam train','steam engine','\u706b\u8f66','\u5217\u8f66')
  line(163,393,163,167,367,167,367,271,637,271,637,390,163,393)
  pen(red,32,149,144,390,144)
  pen(red,18,187,338,614,338,617,366,186,366)
  line(205,201,317,201,317,296,205,296,205,201)
  pen(blue,14,235,258,263,228)
  pen(blue,9,262,265,290,233)
  line(514,268,483,171,594,171,561,267)
  pen(ink,16,469,160,607,160)
  for (const x of [252,441,580]) {
    const r = x===252?77:52
    oval(x,479-r,r/2,r/2,gold,r+2)
    oval(x,479-r,r)
    dot(x,479-r,26)
  }
  pen(ink,11,252,405,441,426,579,426)
  line(639,351,744,473,656,473,638,392)
  line(131,483,770,483)
  for (const x of [163,239,315,391,467,543,619,695]) detail(x,486,x,507)
  cloud(600,134)
  oval(542,115,17,18,blue,8)
  spark(735,288)

  puzzle('Robot', 'Things', 'A metal friend with circuits for brains.', 'bot', 'android','\u673a\u5668\u4eba')
  line(217,199,[222,145,281,149],626,148,[689,147,686,203],
    686,400,[688,459,628,460],284,460,[219,460,219,405],217,199)
  line(448,146,448,88)
  dot(448,80,48,red)
  for (const x of [179,728]) {
    pen(blue,46,x,259,x,364)
    line(x-30,229,x+30,229,x+30,390,x-30,390,x-30,229)
  }
  pen(ink,72,316,255,586,255,586,291,311,291)
  for (const x of [372,529]) pen(green,26,x,252,x,282)
  line(351,374,547,374,547,410,351,410,351,374)
  for (const x of [390,430,470,510]) detail(x,375,x,407)
  dot(633,383,21,red)
  dot(632,415,21,gold)
  pen(blue,15,358,488,544,488)
  heart(631,86)
  spark(178,127)

  puzzle('Popcorn', 'Food', 'A movie theater snack made from exploding kernels.', 'popcorn bucket','\u7206\u7c73\u82b1')
  for (const x of [280,368,458,547,630]) {
    pen(red,35,x,243,450+(x-450)*0.7,489)
  }
  line(231,223,677,223,599,513,302,513,231,223)
  line(227,220,[182,167,249,135,285,171], [257,102,337,80,364,128],
    [367,42,487,52,477,127], [536,46,589,114,578,156],
    [632,78,722,179,675,224])
  for (const [x,y] of [[269,204],[342,156],[428,112],[521,176],[623,175],[378,198]]) {
    pen(gold,13,x-24,y, [x-23,y-30,x,y-18],[x+8,y-41,x+32,y-23,x+25,y])
  }
  oval(453,361,48,48,'#ffffff',100)
  oval(453,361,99,99,gold,12)
  smile(452,350,1.15)
  spark(172,358)
  spark(710,299,27,blue)
  heart(705,408)

  globalThis.puzzles = deck
})()
