(() => {
  'use strict';
  // Five pigments in application order. The last well is always the foil.
  const terms = [
    ['Start of Spring', '立春', '柳眼初醒', 'First Willow', '234d37 9cba79 fbf2d7 eb9b89 d3a94f'],
    ['Rain Water', '雨水', '青瓦听雨', 'Rain on Tiles', '183c49 83acb4 e6f1e8 3d8278 d3a364'],
    ['Awakening', '惊蛰', '一声春雷', 'Distant Thunder', '272c4e 7d89a4 f5ead9 8ab66c d09d48'],
    ['Spring Equinox', '春分', '海棠照水', 'Crabapple Mirror', '613847 e09895 fff2dc 457f69 d7a257'],
    ['Clear and Bright', '清明', '杏花微雨', 'Apricot Rain', '214646 87b3a2 f3f3dd e2ad8d d8af70'],
    ['Grain Rain', '谷雨', '新茶入盏', 'First Tea', '203921 849455 f7e9bf b95344 c49444'],
    ['Start of Summer', '立夏', '小荷新绿', 'Lotus Shoots', '154e49 7eaf77 f7f2cf ea7160 d3a14e'],
    ['Grain Buds', '小满', '麦田风起', 'Barley Wind', '3f492a c0b073 f6eabb 598677 db9136'],
    ['Grain in Ear', '芒种', '梅子黄时', 'Golden Plum', '193e3d 87a981 f5ebc4 e29132 c99753'],
    ['Summer Solstice', '夏至', '碧池昼长', 'Long Daylight', '084651 57ada1 f8efde de747d d2a353'],
    ['Minor Heat', '小暑', '竹影摇窗', 'Bamboo Shade', '0d3137 6a9a91 eef3d9 408657 d8ad63'],
    ['Major Heat', '大暑', '映日红莲', 'Sunlit Lotus', '5f203a e2796c f8ecde 197065 d6a453'],
    ['Start of Autumn', '立秋', '梧叶一声', 'Falling Leaf', '392c27 b18a5c f7e5bf bb4423 dca447'],
    ['End of Heat', '处暑', '云散天青', 'Cloudbreak', '193346 7eacb0 f4eddd b78355 d7ac67'],
    ['White Dew', '白露', '蒹葭凝露', 'Pearl on Reed', '203c46 9eb4ab e9eee2 876d59 cca362'],
    ['Autumn Equinox', '秋分', '桂子月中', 'Osmanthus Moon', '2c3349 e0ab59 f5e8cc 916035 d5a44a'],
    ['Cold Dew', '寒露', '雁过芦汀', 'Wild Geese', '223445 7897a1 eee5d1 c76a33 d1a360'],
    ['First Frost', '霜降', '枫林晚照', 'Maple Dusk', '431c20 c84727 ffe0b3 826257 dd9a37'],
    ['Start of Winter', '立冬', '松炉初暖', 'Pine Embers', '163937 739386 e9e1ca b54128 c99645'],
    ['Light Snow', '小雪', '汀上薄雪', 'First Snow', '2a3f5c 9aaebf f0eee4 855669 cfa26a'],
    ['Heavy Snow', '大雪', '千山暮雪', 'Snow at Dusk', '192841 899db9 f4eff0 4e4c73 d0a674'],
    ['Winter Solstice', '冬至', '一阳初生', 'Light Returns', '112e41 638e99 f9ecdf bc3421 d5a34f'],
    ['Minor Cold', '小寒', '梅枝点雪', 'Snow on Plum', '4c2435 b96875 faede0 45646b d3a15e'],
    ['Major Cold', '大寒', '冰河藏春', 'Hidden Spring', '143049 61949f f2ebd8 315f6c d2a566'],
  ];
  // Apparent ecliptic longitude at the end of a Beijing civil day. The
  // 15-degree term boundaries start at 315 degrees for the start of spring.
  function term(date) {
    const t = (Date.parse(date + 'T16:00:00Z') / 86400000 - 10957.5) / 36525;
    const sin = (angle) => Math.sin((angle * Math.PI) / 180);
    const mean = 280.46646 + t * (36000.76983 + 0.0003032 * t);
    const anomaly = 357.52911 + t * (35999.05029 - 0.0001537 * t);
    const center =
      (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(anomaly) +
      (0.019993 - 0.000101 * t) * sin(2 * anomaly) +
      0.000289 * sin(3 * anomaly);
    const apparent = mean + center - 0.00569 - 0.00478 * sin(125.04 - 1934.136 * t);
    return Math.floor(((((apparent + 45) % 360) + 360) % 360) / 15);
  }
  function edition(index, lang = 1) {
    const [en, zh, name, eng, palette] = terms[index];
    return {
      index,
      label: lang ? zh : en,
      title: lang ? name : eng,
      colors: palette.split(' ').map((s) => '#' + s),
    };
  }
  function clean(text) {
    return text
      .normalize('NFKC')
      .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu, '')
      .trim()
      .replace(/\s+/gu, ' ');
  }
  // The pair is unordered. Only the palette and a numeric drawing seed
  // leave the editor. The optional seals are chosen separately.
  function seedOf(text) {
    let value = 5381;
    for (const ch of text) value = (Math.imul(value, 33) ^ ch.codePointAt(0)) >>> 0;
    value ^= value >>> 16;
    value = Math.imul(value, 0x45d9f3b);
    value ^= value >>> 16;
    return 1 + ((value >>> 0) % 2147483645);
  }
  function tint(color, amount) {
    return (
      '#' +
      color
        .slice(1)
        .match(/../g)
        .map((channel, i) =>
          Math.min(255, Math.max(0, parseInt(channel, 16) + amount[i]))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }
  function blend(seed) {
    const palette = edition(seed % 24).colors;
    let state = seed;
    const offset = () => (((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) >>> 16) % 31) - 15;
    const colors = palette.map((c) => tint(c, [offset(), offset(), offset()]));
    return { colors, seed };
  }
  function couple(first, second) {
    const pair = [first, second].map((n) => clean(n).toLowerCase()).sort();
    if (!pair[0]) return null;
    return blend(seedOf(JSON.stringify(pair)));
  }
  function personal(date, seed) {
    return { ...blend(seedOf(date + '/' + seed)), seed };
  }
  window.RippleCalendar = { term, edition, clean, couple, personal };
})();
