(() => {
  'use strict';
  const serif = '"Baskerville", "Songti SC", "Noto Serif CJK SC", Georgia, serif';
  const objects = {
    pair: ['Twin fans', '一池双扇'],
    fan: ['Fan', '团扇'],
    bookmark: ['Bookmark', '书签'],
    case: ['Phone case', '手机壳'],
    pin: ['Hairpin', '发簪'],
    lantern: ['Lantern', '灯笼'],
  };

  // Keep the grain at the same locations in the preview and in the full print.
  function mount(g, ink, pattern) {
    const ground = g.createLinearGradient(125, 0, 1130, 1920);
    ground.addColorStop(0, ink ? '#303532' : '#eee5d4');
    ground.addColorStop(0.51, ink ? '#192220' : '#fff9ed');
    ground.addColorStop(1, ink ? '#0d1515' : '#ebdfc9');
    g.fillStyle = ground;
    g.fillRect(0, 0, 1440, 1920);

    const moon = g.createLinearGradient(260, 460, 1080, 1580);
    moon.addColorStop(0, ink ? '#e0be7933' : '#bb863a24');
    moon.addColorStop(0.6, '#d5b4710d');
    moon.addColorStop(1, ink ? '#e2ca8d08' : '#bc8e5129');
    g.beginPath();
    g.arc(625, 1000, 511, 0, Math.PI * 2);
    g.fillStyle = moon;
    g.fill();
    g.strokeStyle = ink ? '#eac98173' : '#ad753d68';
    g.lineWidth = 1.8;
    g.stroke();

    // The silk binding is a vertical detail cut from the actual transferred print.
    const cut = pattern.width * 0.0875;
    g.drawImage(pattern, (pattern.width - cut) / 2, 0, cut, pattern.height, 1272, 0, 168, 1920);
    g.fillStyle = '#7f552a40';
    g.fillRect(1272, 0, 5, 1920);
    g.fillStyle = ink ? '#dfbd76' : '#ad8544';
    g.fillRect(1258, 0, 2, 1920);

    let seed = 923;
    const random = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
    for (const color of [ink ? '#0307001e' : '#6034090d', ink ? '#fffff311' : '#fffffb50']) {
      g.fillStyle = color;
      for (let i = 0; i < 43000; i++) {
        g.fillRect(1440 * random(), 1920 * random(), 0.5 + 3.2 * random(), 0.5 + 1.7 * random());
      }
    }
  }

  function lettering(g, work, ink, lang, impression) {
    const fg = ink ? '#fbefd7' : '#2b2924';
    const secondary = ink ? '#decda9' : '#664e34';
    const subject = objects[work.pair ? 'pair' : work.kind][lang];
    const title = work.title?.trim() || impression.title;
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = ink ? '#da5937' : '#ae351b';
    g.fillRect(102, 95, 14, 31);
    g.fillStyle = secondary;
    g.font = lang ? '500 37px "Songti SC", serif' : '500 28px Helvetica, Arial, sans-serif';
    g.letterSpacing = lang ? '5px' : '3px';
    const detail = impression.bond || impression.motif;
    const caption = lang ? subject + '   ·   ' + detail : subject.toUpperCase() + '   /   ' + detail;
    g.fillText(caption, 142, 112, 715);
    g.font = '35px ' + serif;
    g.textAlign = 'right';
    g.fillText(impression.serial, 1160, 113, 254);
    g.textAlign = 'left';

    // Pick a balanced break for long titles. Avoid splitting a grapheme or
    // a word where possible, and measure using the actual local typeface.
    g.fillStyle = fg;
    g.letterSpacing = '0px';
    g.font = '128px ' + serif;
    const width = 1080;
    const measure = (text) => g.measureText(text).width;
    const length = measure(title) / width;
    const count = length > 5.4 ? 3 : length > 1.85 ? 2 : 1;
    const lines = [];
    if (count === 1) lines.push(title);
    else {
      const parts = Intl.Segmenter
        ? [...new Intl.Segmenter().segment(title)].map((p) => p.segment)
        : Array.from(title);
      for (let left = count; left > 1; left--) {
        const target = measure(parts.join('')) / left;
        let best = Infinity,
          cut = 1;
        for (let j = 1; j <= parts.length - left + 1; j++) {
          const split = /[a-z0-9]$/i.test(parts[j - 1]) && /^[a-z0-9]/i.test(parts[j]);
          const cost = Math.abs(measure(parts.slice(0, j).join('')) - target) + (split ? 380 : 0);
          if (cost < best) {
            best = cost;
            cut = j;
          }
        }
        lines.push(parts.splice(0, cut).join('').trim());
      }
      lines.push(parts.join('').trim());
    }
    const size = Math.min(128 / lines.length, (128 * width) / Math.max(...lines.map(measure)));
    g.font = size + 'px ' + serif;
    if (lang && title.length < 8) g.letterSpacing = '10px';
    lines.forEach((line, i) =>
      g.fillText(line, 96, 237 + (i - (lines.length - 1) / 2) * size * 1.12, width),
    );
    g.textAlign = 'center';
    g.letterSpacing = lang ? '3px' : '0px';
    g.font = (lang ? '43px ' : 'italic 46px ') + serif;
    g.fillText(impression.verse, 632, 1655, 1064);
    g.letterSpacing = '0px';

    g.fillStyle = ink ? '#ddc08491' : '#9d7c5180';
    g.fillRect(104, 1730, 1056, 1.8);
    work.bath.colors.forEach((color, index) => {
      g.beginPath();
      g.arc(128 + 74 * index, 1807, 24, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
      g.strokeStyle = ink ? '#fff3cd73' : '#62462e55';
      g.lineWidth = 1.8;
      g.stroke();
    });
    const day = work.fortune || Recipe.day(work.created);
    g.fillStyle = secondary;
    g.textAlign = 'right';
    g.font = '46px ' + serif;
    g.letterSpacing = '4px';
    g.fillText(day.split('-').join(' . '), 1160, 1810);
  }

  function draw(canvas, work, patterns, theme = 'paper', lang = 1) {
    const g = canvas.getContext('2d');
    const ink = theme === 'ink';
    const impression = RippleImpressions.describe(work, patterns, lang);
    g.save();
    g.setTransform(canvas.width / 1440, 0, 0, canvas.height / 1920, 0, 0);
    g.imageSmoothingQuality = 'high';
    mount(g, ink, patterns[0].dest);
    g.save();
    lettering(g, work, ink, lang, impression);
    g.restore();
    // Leave the lower margin clear for the inscription, even with a long tassel.
    g.translate(44, 10);
    g.scale(0.93, 0.93);
    const place = (i, x, y, size, turn) =>
      RipplePrint.object(
        g,
        x,
        y,
        size,
        turn,
        work.kind,
        patterns[i].dest,
        work.stamps[i],
        -0.2,
        work.season,
      );
    // Position each fan by the centre of its silk face, 252 units above the
    // origin of its full silhouette. Keep both seals visible in a pair.
    const fan = (i, x, y, size, turn) =>
      place(i, x - 252 * size * Math.sin(turn), y + 252 * size * Math.cos(turn), size, turn);
    if (work.pair) {
      fan(1, 833, 746, 0.877, -0.37);
      fan(0, 439, 969, 0.865, 0.39);
    } else if (work.kind === 'fan') fan(0, 641, 845, 1.13, -0.59);
    else if (work.kind === 'bookmark') place(0, 680, 952, 1.15, 0.13);
    else if (work.kind === 'case') place(0, 675, 1010, 0.97, -0.185);
    else if (work.kind === 'pin') place(0, 650, 1020, 1.055, -0.32);
    else if (work.kind === 'lantern') place(0, 654, 1025, 1.05, 0);
    g.restore();
    return canvas;
  }
  window.RipplePoster = { draw };
})();
