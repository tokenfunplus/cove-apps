(() => {
  'use strict';

  // Keep each scene's name and verse together across languages. The first
  // two strings are the pigment name used in the short motif caption.
  // prettier-ignore
  const tints = {
    ink: ['墨黑', 'Ink', ['松烟', 'Pine Smoke'], ['水墨', 'Ink'], ['夜色', 'Nightfall'], ['山影', 'Hill Shade']],
    pearl: ['月白', 'Pearl', ['霜华', 'Frost'], ['云絮', 'Pale Cloud'], ['梨雪', 'Pear Blossom'], ['轻雾', 'White Mist']],
    amber: ['赭石', 'Amber', ['茶烟', 'Tea Mist'], ['秋光', 'Autumn Light'], ['炉香', 'Incense'], ['琥珀', 'Amber']],
    red: ['朱砂', 'Vermilion', ['晚霞', 'Sunset'], ['丹砂', 'Cinnabar'], ['红枫', 'Red Maple'], ['灯火', 'Lantern Light']],
    rose: ['胭脂', 'Rose', ['桃花', 'Peach Bloom'], ['绯云', 'Rose Cloud'], ['海棠', 'Crabapple'], ['胭脂', 'Rouge']],
    gold: ['鎏金', 'Gold', ['日光', 'Sunlight'], ['流萤', 'Firefly Light'], ['麦浪', 'Wheat Gold'], ['桂花', 'Osmanthus']],
    green: ['苔绿', 'Moss', ['竹影', 'Bamboo Shade'], ['林光', 'Forest Light'], ['柳色', 'Willow Green'], ['松风', 'Pine Wind']],
    jade: ['青碧', 'Jade', ['青岚', 'Jade Mist'], ['碧烟', 'Teal Haze'], ['溪光', 'Creek Light'], ['翠微', 'Hill Mist']],
    blue: ['靛蓝', 'Indigo', ['海雾', 'Sea Mist'], ['远涛', 'Sea Spray'], ['暮蓝', 'Dusk'], ['星河', 'Starlight']],
    iris: ['藤紫', 'Violet', ['藤花', 'Wisteria'], ['紫烟', 'Lilac Haze'], ['暮云', 'Twilight'], ['鸢尾', 'Iris']],
  };

  function tint(r, g, b, high, span) {
    if (span < Math.max(19, high * 0.16)) return high > 166 ? 'pearl' : 'ink';
    const h = high === r ? (g - b) / span : high === g ? 2 + (b - r) / span : 4 + (r - g) / span;
    const hue = (60 * h + 360) % 360;
    if (hue < 16 || hue >= 350) return high > 185 && span < 120 ? 'rose' : 'red';
    if (hue < 28 || (hue < 59 && high < 148)) return 'amber';
    if (hue < 62 && span < 72) return high > 212 ? 'pearl' : 'amber';
    if (hue < 62) return 'gold';
    if (hue < 161) return 'green';
    if (hue < 193) return 'jade';
    if (hue < 247) return 'blue';
    return hue < 315 ? 'iris' : 'rose';
  }

  const side = 64;
  function sample(work, pattern) {
    if (!pattern?.dest) {
      const color = parseInt(work.bath.colors[0].slice(1), 16);
      return [color >> 16, (color >> 8) & 255, color & 255, 255];
    }
    // Use the same silhouette as the print. A narrow bookmark, for example,
    // should never be named after the colors just beyond its edges.
    const c = document.createElement('canvas');
    c.width = c.height = side;
    const g = c.getContext('2d', { willReadFrequently: true });
    window.RippleArt?.clip(g, work.kind, side / 2, side / 2, side, work.season);
    g.imageSmoothingQuality = 'medium';
    g.drawImage(pattern.dest, 0, 0, side, side);
    return g.getImageData(0, 0, side, side).data;
  }

  // Sum RGB gradient tensors so even two pigments with matching luminance
  // reveal the direction of a stroke. Exclude the silhouette's own outline.
  function read(images) {
    const colors = Object.fromEntries(Object.keys(tints).map((k) => [k, 0]));
    const row = side * 4;
    let count = 0,
      light = 0,
      contrast = 0,
      gold = 0,
      edges = 0,
      xx = 0,
      yy = 0,
      xy = 0,
      radial = 0;
    for (const pixels of images) {
      for (let p = 0; p < pixels.length; p += 4) {
        if (pixels[p + 3] < 240) continue;
        const r = pixels[p],
          g = pixels[p + 1],
          b = pixels[p + 2];
        const high = Math.max(r, g, b),
          span = high - Math.min(r, g, b);
        const name = tint(r, g, b, high, span);
        colors[name] += 1 + Math.min(span, 128) / 64;
        light += (3 * r + 6 * g + b) / 2550;
        count++;
        if (name === 'gold') gold++;
        const x = (p / 4) % side,
          y = Math.floor(p / row);
        if (!x || x >= side - 1 || !y || y >= side - 1) continue;
        if (Math.min(pixels[p - 1], pixels[p + 7], pixels[p + 3 - row], pixels[p + 3 + row]) < 240)
          continue;
        let dx2 = 0,
          dy2 = 0,
          cross = 0;
        for (let i = p; i < p + 3; i++) {
          const dx = pixels[i + 4] - pixels[i - 4],
            dy = pixels[i + row] - pixels[i - row];
          dx2 += dx * dx;
          dy2 += dy * dy;
          cross += dx * dy;
        }
        const power = dx2 + dy2;
        contrast += Math.sqrt(power);
        if (power < 24 * 24) continue;
        edges++;
        xx += dx2;
        yy += dy2;
        xy += cross;
        const u = x + 0.5 - side / 2,
          v = y + 0.5 - side / 2;
        radial += ((dx2 - dy2) * (u * u - v * v) + 4 * cross * u * v) / (u * u + v * v);
      }
    }
    const [color, accent] = Object.keys(colors).sort((a, b) => colors[b] - colors[a]);
    const density = edges / Math.max(count, 1);
    const glint = gold / Math.max(count, 1);
    const power = xx + yy || 1;
    const direction = (yy - xx) / power,
      slant = (-2 * xy) / power;
    let line;
    if (density < 0.022) line = 'still';
    else if (radial / power > 0.21) line = 'ring';
    else if (Math.abs(slant) > 0.19 && Math.abs(slant) > Math.abs(direction))
      line = slant < 0 ? 'rise' : 'fall';
    else if (Math.abs(direction) > 0.15) line = direction > 0 ? 'tide' : 'rain';
    else if (glint > 0.05 && color !== 'gold') line = 'gilt';
    else line = density > 0.63 ? 'silk' : 'curl';
    // Quantize broad color and flow measurements separately. The two choices
    // depend on the visible paint, never on the serial, title or language.
    const second = colors[accent] / (colors[color] || 1);
    const shade = Math.round((light / (count || 1)) * 13 + second * 7 + glint * 32);
    const scene = (shade + (second ? Object.keys(tints).indexOf(accent) : 0)) % 4;
    const relief = (contrast / 8 + light * 9) / (count || 1);
    const flow = Math.round(
      29 * density + 13 * slant + 17 * direction + (23 * radial) / power + relief,
    );
    const turn = ((flow % 4) + 4) % 4;
    return { color, line, density, glint, slant, scene, turn };
  }

  // The motion supplies a title ending and the rest of the inscription.
  // prettier-ignore
  const lines = {
    still: ['素面', 'Field',
      ['小憩', 'at Rest', '停在窗边，今天有一刻清闲只归你。', 'at your window marks an hour all yours.'],
      ['入梦', 'at Dusk', '静静铺开，今晚有个好梦等你。', 'settles in with a dream for you tonight.'],
      ['留白', 'in Silence', '留下一角空白，正够你写个心愿。', 'leaves a corner blank for your wish.'],
      ['满庭', 'in the Courtyard', '漫过门槛，有人为你温着茶。', 'fills the courtyard where tea awaits you.'],
    ],
    ring: ['同心纹', 'Rings',
      ['抱月', 'in Orbit', '绕了一圈，老友正好坐回你身边。', 'draws a circle to bring a friend back to you.'],
      ['团圆', 'Homeward', '围着圆桌，今晚有人给你添碗筷。', 'circles a table with a place set for you.'],
      ['合璧', 'in a Halo', '把缺口轻轻合上，你会找回遗落的小物。', 'closes the circle around a lost treasure.'],
      ['绕指', 'in a Loop', '在指尖绕个圈，替你记住今天的约定。', 'loops round your finger to keep a promise.'],
    ],
    rise: ['斜挑纹', 'Upstroke',
      ['上枝', 'Ascending', '斜斜攀上枝头，你的小愿望也要冒芽了。', 'climbs a branch where your wish takes root.'],
      ['扶摇', 'on the Rise', '借风而起，你也正好有风可借。', 'rises on a breeze that lifts you too.'],
      ['登楼', 'on the Stairs', '沿阶而上，再走一步就能看见江面。', 'leads you up one last step to the river.'],
      ['纸鸢', 'on a Kite', '牵起一只风筝，线的这头在你手里。', 'lifts a kite on the string in your hand.'],
    ],
    fall: ['落羽纹', 'Feathers',
      ['栖羽', 'on the Wing', '轻轻落下来，今天会有人接住你的话。', 'lands softly where someone hears you out.'],
      ['落笺', 'on a Letter', '斜落在信笺上，今天宜写下那句想念。', 'touches a letter waiting for your words.'],
      ['归舟', 'at the Pier', '落在船头，岸上有人认得你的脚步。', 'settles on a boat to guide you home.'],
      ['芦汀', 'in the Reeds', '轻落芦苇间，今晚有个安稳的落脚处。', 'settles in the reeds to mark a quiet harbor.'],
    ],
    tide: ['横波纹', 'Waves',
      ['平渡', 'at Low Tide', '铺开一条水路，今天的你有船可渡。', 'opens a crossing just as your boat arrives.'],
      ['横塘', 'Across the Pond', '轻拂池塘，你说过的话会荡回来。', 'carries your words back across the pond.'],
      ['远帆', 'under Sail', '送帆过江，想去的地方近了一点。', 'brings the far shore a little closer.'],
      ['临岸', 'at the Shore', '一层层靠岸，潮水会送你一枚贝壳。', 'drifts ashore with a shell just for you.'],
    ],
    rain: ['垂丝纹', 'Strands',
      ['听雨', 'in the Rain', '垂成一帘细雨，你等的回音近了。', 'veils the rain as your reply draws near.'],
      ['垂帘', 'at the Window', '垂在窗前，推开窗就有人向你招手。', 'parts like curtains to reveal a friendly wave.'],
      ['檐滴', 'on the Eaves', '沿着屋檐滴答，今天有人陪你等雨停。', 'drips from the eaves above two waiting friends.'],
      ['入弦', 'on Strings', '拉成一根琴弦，今天会听到喜欢的歌。', 'tunes a string to your favorite song.'],
    ],
    gilt: ['金线纹', '& Gold',
      ['拾金', 'in Gilt', '里藏着一线金，留心今天的小惊喜。', 'hides a golden thread for you to find.'],
      ['缀星', 'with Stars', '缀了几颗金星，抬头会有一颗为你亮。', 'scatters golden stars above your path.'],
      ['照夜', 'at Night', '点起一盏金灯，晚归也认得回家的路。', 'lights a golden lamp to guide you home.'],
      ['描金', 'in Gold', '给旧物描了金，你会重新喜欢上一件小事。', 'gives an old delight a golden edge.'],
    ],
    silk: ['锦地纹', 'Brocade',
      ['织锦', 'in Silk', '织进经纬，你心里的结正慢慢松开。', 'weaves your loose ends into a pattern.'],
      ['飞梭', 'on the Loom', '来回穿梭，你忙的事终于织出了花。', 'weaves a flower from your busy hours.'],
      ['缝春', 'on a Sleeve', '缝进衣袖，明天一抬手就有春天。', 'stitches a little spring into your sleeve.'],
      ['结绳', 'in Knots', '结了个小扣，替你系住这一天的好。', 'ties a knot to keep today’s joy close.'],
    ],
    curl: ['回澜纹', 'Eddies',
      ['回澜', 'at the Bend', '在水里转了个弯，好事正绕路来找你。', 'turns the bend with good news for you.'],
      ['随风', 'in the Wind', '随风一卷，今天的烦恼先你一步走了。', 'whirls away with one of your worries.'],
      ['旋舞', 'in a Waltz', '转起了圈，留了一拍等你加入。', 'turns in a waltz and saves a beat for you.'],
      ['曲径', 'on a Winding Path', '绕过小径，你会遇见一扇新开的门。', 'leads you round a bend to an open door.'],
    ],
  };

  function together(a, b) {
    if (a.slant * b.slant < -0.04) return ['Two winds cross', '两道斜风，恰好相逢'];
    if (Math.abs(a.density - b.density) > 0.15) return ['A brush and a pause', '一人落笔，一人留白'];
    if (a.glint > 0.04 && b.glint > 0.04) return ['Sharing the gold', '一池碎金，分你一半'];
    if (a.color === b.color && a.line === b.line) return ['One tide, two hearts', '同一朵浪，两次心动'];
    if (a.color === b.color) return ['Two shores of one sea', '一方水色，两种笔意'];
    if (a.line === b.line) return ['Two hues, one rhythm', '各有底色，同个节拍'];
    return ['Sky meets sea', '你画远山，我接长河'];
  }

  function serialFor(id) {
    let code = 2166136261;
    for (const c of id) code = Math.imul(code ^ c.charCodeAt(0), 16777619) >>> 0;
    return 'No. ' + code.toString(36).toUpperCase().padStart(7, '0');
  }

  function describe(work, patterns, lang = 1) {
    const first = sample(work, patterns?.[0]);
    const second = work.pair ? sample(work, patterns?.[1]) : null;
    const { color, line, scene, turn } = read(second ? [first, second] : [first]);
    const [pigment, hue, ...scenes] = tints[color];
    const [texture, grain, ...turns] = lines[line];
    const [subject, image] = scenes[scene];
    // Avoid repeated characters such as the two occurrences of "wind" in a
    // pine-wind scene paired with the wind ending. Both locales keep the same choice.
    const repeated = [...subject].some((letter) => turns[turn][0].includes(letter));
    const [ending, suffix, wish, fortune] = turns[repeated ? (turn + 1) % 4 : turn];
    const harmony = second && together(read([first]), read([second]));
    return {
      title: lang ? subject + ending : image + ' ' + suffix,
      verse: lang ? subject + wish : image[0] + image.slice(1).toLowerCase() + ' ' + fortune,
      serial: serialFor(work.id),
      motif: lang ? pigment + texture : hue + ' ' + grain,
      bond: harmony ? harmony[lang ? 1 : 0] : '',
    };
  }
  window.RippleImpressions = { describe, serialFor };
})();
