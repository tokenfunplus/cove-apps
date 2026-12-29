// The two sites sample a one-hour run through a steady miniature atmosphere.
// All coefficients below are game rules. Nothing here reads live weather.
function words(en, zh, ja, ko) {
  const translations = { en, zh, ja, ko };
  return (lang) => (Object.hasOwn(translations, lang) ? translations[lang] : en);
}

export const habitats = [
  {
    name: words('Blossom Ridge', '花岭', '花の尾根', '꽃마루'),
    west: words('Cinema', '露天影院', '野外映画館', '야외 극장'),
    east: words('Orchard', '果园', '果樹園', '과수원'),
  },
  {
    name: words('Lantern Coast', '灯火海岸', '灯火の海岸', '등불 해안'),
    west: words('Lighthouse', '灯塔', '灯台', '등대'),
    east: words('Harbor', '港口', '港', '항구'),
  },
  {
    name: words('Fir Valley', '冷杉谷', 'もみの谷', '전나무 골짜기'),
    west: words('Station', '车站', '駅', '기차역'),
    east: words('Ski lodge', '滑雪小屋', '山小屋', '스키 산장'),
  },
  {
    name: words('Coral Isle', '珊瑚岛', 'サンゴ島', '산호섬'),
    west: words('Lagoon', '潟湖', 'ラグーン', '석호'),
    east: words('Terraces', '梯田', '棚田', '계단식 논'),
  },
];

const limit = (n) => Math.min(1, Math.max(0, n));
const tenths = (n) => Math.round(n * 10) / 10;

function air({ habitat, humidity, evaporation, height, temp }) {
  // The water supply restores a fraction of the humidity deficit. Warm
  // surfaces recharge the air faster. Even a full dial cannot exceed 100%.
  const supply = [0.61, 0.78, 0.48, 0.97][habitat];
  const gained = ((Math.min(40, 100 - humidity) * evaporation) / 100) * supply * limit(0.8 + temp / 100);
  const deficit = (100 - humidity - gained) / 5;
  // The coast has a cold current. Only part of the surface cooling remains
  // as the air mixes upward. Fog and cloud therefore have separate thresholds.
  const cooling = [0.55, 3.6 * limit((temp - 8) / 15), 1.3, 0.45][habitat];
  const lift = height / 125;
  const surplus = lift + 0.4 * cooling - deficit;
  return { gained, deficit, cooling, surplus };
}

export function simulate(config) {
  const { habitat, height, speed, wind, temp } = config;
  const { deficit, cooling, surplus } = air(config);
  const mix = limit((8 - speed) / 5);
  // Small droplets first make a cloud. Only the surplus above the growth
  // threshold can fall. Transported water is removed before either gauge
  // is rounded, and some of it evaporates in the descending air.
  const flux = [1.1, 0.85, 0.96, 1.4][habitat];
  const formed = Math.max(0, surplus - 1.15) * (1.15 + speed / 10) * flux;
  const carried = formed * Math.max(0, speed - 3) * 0.045;

  function site(east) {
    const lee = east === wind > 0;
    const fog = Math.round(100 * mix * limit((cooling - deficit - (lee ? height / 220 : 0)) / 1.8));
    const amount = tenths(lee ? Math.max(0, carried - height / 480) : formed - carried);
    const cover = (surplus - (lee ? height / (105 + 15 * speed) : 0)) / 1.8;
    const cloud = Math.round(100 * limit(Math.max(cover, amount / 5)));
    // Only the ski lodge sits partway up its slope.
    const local = temp - (east && habitat === 2 ? (0.6 * height) / 125 : 0);
    return { rain: local > 0 ? amount : 0, snow: local <= 0 ? amount : 0, fog, cloud };
  }

  return { west: site(false), east: site(true) };
}

export const modelNotes = words(
  'A teaching model of one hour of steady wind. Evaporation tops up incoming humidity. Air cools 1 °C per 125 m of climb. Drops grow in thick clouds and can dry out in the descent. At a site temperature of 0 °C or below, all precipitation falls as snow. Both gauges show millimeters of water after melting. Cloud and fog show cover. This box cannot forecast real weather.',
  '这是风向和风速保持一小时不变的教学模型。蒸发补充来流湿度。空气每上升 125 米降温 1 °C。水滴在厚云中长大，也可能在下坡途中蒸发。观测点气温不高于 0 °C 时，降水全部变成雪。雨雪量都按融化后的水深计，单位为毫米。云和雾显示覆盖率。结果仅供实验，不能用作天气预报。',
  '風向と風速が一定の1時間を再現する学習用モデルです。蒸発で湿気が加わり、空気は125 m上昇するごとに1 °C冷えます。厚い雲で育った水滴も、下降中に蒸発することがあります。観測点の気温が0 °C以下ならすべて雪。雨も雪も液体にした水の深さをmmで、雲と霧は覆う割合を示します。天気予報には使えません。',
  '한 시간 동안 바람이 일정한 학습 모형입니다. 증발로 습기가 더해지고 공기는 125 m 오를 때마다 1 °C 식습니다. 두꺼운 구름에서 자란 물방울도 비탈을 내려오며 증발할 수 있어요. 관측 지점이 0 °C 이하면 모두 눈으로 내립니다. 비와 눈은 모두 녹인 물의 깊이(mm)로, 구름과 안개는 덮인 비율로 표시합니다. 예보에는 쓸 수 없습니다.',
);

const dry = (site) => site.rain + site.snow === 0;
const bothDry = ({ west, east }) => dry(west) && dry(east);
const between = (n, low, high) => n >= low && n <= high;

function start(habitat, wind, speed, humidity, evaporation, height, temp) {
  return { habitat, wind, speed, humidity, evaporation, height, temp };
}

// Score exactly the figures the user can see, including their rounding.
export const missions = [
  {
    habitat: 0,
    start: start(0, 1, 5, 84, 50, 550, 18),
    title: words('Movie night', '露天电影之夜', '星空の上映会', '별밤의 영화제'),
    goal: words(
      'Give the orchard ≥1.5 mm of rain. Keep the cinema dry.',
      '给果园下至少 1.5 mm 的雨，别让露天影院淋湿。',
      '果樹園に1.5 mm以上の雨を。野外映画館には雨も雪も降らせずに。',
      '과수원에는 비를 1.5 mm 이상, 야외 극장에는 비나 눈이 오지 않게 하세요.',
    ),
    hint: words(
      'Reverse the fan. Rain favors the slope that faces the wind.',
      '反转风扇。迎着风的那面山坡更容易下雨。',
      'ファンを逆向きに。風を受ける斜面ほど雨が降りやすくなります。',
      '선풍기를 반대로 돌려 보세요. 바람을 받는 비탈에 비가 잘 내려요.',
    ),
    won: ({ west, east }) => dry(west) && east.rain >= 1.5,
  },
  {
    habitat: 0,
    start: start(0, -1, 4, 90, 55, 650, 16),
    title: words('Tender petals', '花瓣承雨', '花びらの雫', '꽃잎에 맺힌 비'),
    goal: words(
      'Give the orchard 0.8–1.5 mm of rain. Keep the cinema dry.',
      '果园只需要 0.8–1.5 mm 的雨，露天影院要保持干燥。',
      '果樹園に0.8〜1.5 mmの雨を。野外映画館の降水はゼロに。',
      '과수원에 비를 0.8~1.5 mm만 내리세요. 야외 극장은 강수량 0 mm로 유지하세요.',
    ),
    hint: words(
      'Lower the ridge a little at a time. A shorter climb means less cooling.',
      '一点点压低山脊。空气爬升得越少，降温也越少。',
      '尾根を少しずつ低く。上昇する距離が短いほど、空気の冷え方も小さくなります。',
      '산등성이를 조금씩 낮추세요. 공기가 덜 올라가면 덜 식어요.',
    ),
    won: ({ west, east }) => dry(west) && between(east.rain, 0.8, 1.5),
  },
  {
    habitat: 0,
    start: start(0, 1, 9, 90, 10, 500, 12),
    title: words('Matinée', '午后场', '昼の部', '낮 공연'),
    goal: words(
      'Shade the cinema with 35–60% cloud. Keep both sites dry.',
      '让云遮住影院上方 35–60% 的天空，两地都不能有雨雪。',
      '野外映画館の雲量を35〜60%に。両地点とも降水はゼロに。',
      '야외 극장의 구름을 35~60%로 맞추세요. 두 곳 모두 강수량은 0 mm예요.',
    ),
    hint: words(
      'Thin the cloud by lowering the ridge. Stop when the last drops disappear.',
      '降低山脊，让云变薄。最后几滴雨消失时停下看看。',
      '尾根を低くして雲を薄く。最後の雨粒が消えたところで雲量を見ましょう。',
      '산등성이를 낮춰 구름을 얇게 하세요. 마지막 빗방울이 사라지면 구름을 살펴보세요.',
    ),
    won: (result) => bothDry(result) && between(result.west.cloud, 35, 60),
  },
  {
    habitat: 0,
    start: start(0, 1, 3, 95, 55, 650, 15),
    title: words('Two cisterns', '两座蓄水池', '二つの貯水槽', '물탱크 두 개'),
    goal: words(
      'Bring ≥1.5 mm of rain to both sites.',
      '给影院和果园各下至少 1.5 mm 的雨。',
      '野外映画館と果樹園にそれぞれ1.5 mm以上の雨を。',
      '극장과 과수원에 각각 1.5 mm 이상의 비가 내리게 하세요.',
    ),
    hint: words(
      'Turn up the fan. A faster stream can carry drops over the crest.',
      '加快风扇转速。风够快，才能把水滴带过山脊。',
      '風を強めましょう。速い流れなら水滴も尾根を越えられます。',
      '바람을 세게 하세요. 공기 흐름이 빨라지면 물방울이 산등성이를 넘어요.',
    ),
    won: ({ west, east }) => west.rain >= 1.5 && east.rain >= 1.5,
  },
  {
    habitat: 1,
    start: start(1, 1, 10, 90, 55, 400, 22),
    title: words('A halo of mist', '雾中的光环', '霧の光輪', '안개 속 빛고리'),
    goal: words(
      'Wrap the lighthouse in ≥70% fog. Keep harbor fog ≤25%.',
      '让灯塔的雾覆盖率达到 70% 以上，港口不超过 25%。',
      '灯台の霧を70%以上に。港の霧は25%以下に。',
      '등대는 안개가 70% 이상, 항구는 25% 이하로 덮이게 하세요.',
    ),
    hint: words(
      'Slow the fan. Damp air over the cold current needs time to cool.',
      '调慢风扇。潮湿的空气掠过寒流，需要时间冷却。',
      '風を弱めましょう。湿った空気が寒流の上で冷えるには時間がかかります。',
      '선풍기를 약하게 하세요. 습한 공기가 한류 위에서 식으려면 시간이 필요해요.',
    ),
    won: ({ west, east }) => west.fog >= 70 && east.fog <= 25,
  },
  {
    habitat: 1,
    start: start(1, -1, 3, 90, 50, 100, 19),
    title: words('First ferry', '清晨首班船', '始発のフェリー', '첫 여객선'),
    goal: words(
      'Keep harbor cloud ≥30%. Clear fog to ≤10% at both sites.',
      '港口上空云量至少 30%，两地的雾都不超过 10%。',
      '港の雲量を30%以上に保ち、両地点の霧を10%以下に。',
      '항구의 구름은 30% 이상으로 두고 두 곳의 안개를 각각 10% 이하로 걷어 내세요.',
    ),
    hint: words(
      'Try a brisk wind. It can scatter low fog and leave the higher cloud intact.',
      '试试大风。近地的雾先被吹散，高处的云还能留着。',
      '強めの風を試しましょう。低い霧が散っても、高い雲は残ります。',
      '바람을 강하게 해 보세요. 낮은 안개가 흩어져도 높은 구름은 남아요.',
    ),
    won: ({ west, east }) => east.cloud >= 30 && Math.max(west.fog, east.fog) <= 10,
  },
  {
    habitat: 1,
    start: start(1, -1, 3, 85, 70, 550, 20),
    title: words('Silent harbor', '静默港湾', '静かな港', '고요한 항구'),
    goal: words(
      'Bring ≥70% fog to the harbor without rain or snow there.',
      '让雾覆盖至少 70% 的港口，港口不能有雨雪。',
      '港を70%以上の霧で包み、港には雨も雪も降らせずに。',
      '항구에 안개가 70% 이상 끼면서 비나 눈은 내리지 않게 하세요.',
    ),
    hint: words(
      'Flatten the ridge. The cold sea can still make fog at the surface.',
      '压低山脊。就算没有高山，冷海面也能让水汽凝成雾。',
      '尾根を低くしましょう。高い山がなくても冷たい海面で霧は生まれます。',
      '산등성이를 낮추세요. 차가운 바다 표면에서는 여전히 안개가 생겨요.',
    ),
    won: ({ east }) => east.fog >= 70 && dry(east),
  },
  {
    habitat: 1,
    start: start(1, 1, 4, 91, 40, 540, 17),
    title: words('Twin foghorns', '双响雾号', '二つの霧笛', '두 개의 안개 나팔'),
    goal: words(
      'At each site, reach ≥65% fog with ≤0.5 mm of precipitation.',
      '两地都要有至少 65% 的雾，各地降水量都不超过 0.5 mm。',
      '両地点とも霧を65%以上、降水量を0.5 mm以下に。',
      '두 곳 모두 안개는 65% 이상, 강수량은 0.5 mm 이하로 맞추세요.',
    ),
    hint: words(
      'Warm the air over the cold current. Then lower the ridge to let mist reach the far shore.',
      '调高寒流上方的气温，再压低山脊，让雾一直漫到对岸。',
      '寒流の上の気温を上げ、尾根を低くして対岸まで霧を通しましょう。',
      '한류 위의 공기를 데우고 산등성이를 낮춰 반대쪽까지 안개를 보내세요.',
    ),
    won: ({ west, east }) => [west, east].every((s) => s.fog >= 65 && s.rain + s.snow <= 0.5),
  },
  {
    habitat: 2,
    start: start(2, -1, 4, 93, 30, 600, 7),
    title: words('Opening day', '雪场开板日', '初滑り', '스키장 개장일'),
    goal: words(
      'Bring ≥3 mm of snow to the ski lodge. Keep the station dry.',
      '给滑雪小屋下至少 3 mm 的雪，车站不能有雨雪。',
      '山小屋に3 mm以上の雪を。駅の降水はゼロに。',
      '스키 산장에 눈을 3 mm 이상 내리세요. 기차역의 강수량은 0 mm로 유지하세요.',
    ),
    hint: words(
      'The lodge is up the slope. Cool the air until the rain turns to snow.',
      '滑雪小屋在半山腰。调低气温，直到雨变成雪。',
      '山小屋は斜面の途中です。雨が雪に変わるまで気温を下げましょう。',
      '산장은 산비탈에 있어요. 비가 눈으로 바뀔 때까지 기온을 낮추세요.',
    ),
    won: ({ west, east }) => dry(west) && east.snow >= 3,
  },
  {
    habitat: 2,
    start: start(2, 1, 6, 97, 50, 650, -5),
    title: words('The snow line', '一山两季', '雪の境目', '눈과 비의 경계'),
    goal: words(
      'Get ≥3 mm of rain at the station and ≥1 mm of snow at the lodge.',
      '车站下至少 3 mm 的雨，滑雪小屋下至少 1 mm 的雪。',
      '駅には3 mm以上の雨を、山小屋には1 mm以上の雪を。',
      '기차역에는 비를 3 mm 이상, 산장에는 눈을 1 mm 이상 내리세요.',
    ),
    hint: words(
      'Warm the station just above freezing. Send a strong wind uphill to reach the colder lodge.',
      '让车站气温比 0 °C 稍高一点，再用强风送水到更冷的滑雪小屋。',
      '駅の気温を0 °Cより少し高くし、強い風で寒い山小屋まで水滴を運びましょう。',
      '기차역의 기온을 0 °C보다 살짝 높인 뒤 강한 바람으로 더 추운 산장까지 물방울을 보내세요.',
    ),
    won: ({ west, east }) => west.rain >= 3 && east.snow >= 1,
  },
  {
    habitat: 2,
    start: start(2, 1, 12, 85, 70, 550, -4),
    title: words('Snow train', '雪国列车', '雪列車', '눈꽃 열차'),
    goal: words(
      'Lay down ≥2 mm of snow at both ends of the railway.',
      '在铁路两端各下至少 2 mm 的雪。',
      '線路の両端にそれぞれ2 mm以上の雪を。',
      '철도 양쪽 끝에 각각 눈을 2 mm 이상 내리세요.',
    ),
    hint: words(
      'The wind is already strong. Add moisture and lift the ridge to grow a thicker cloud.',
      '风已经够强了。再加点湿度，抬高山脊，让云长得更厚。',
      '風は十分に強いので、湿度を上げて尾根を高くし、雲を厚くしましょう。',
      '바람은 이미 강해요. 습도를 높이고 산등성이를 올려 구름을 더 두껍게 만드세요.',
    ),
    won: ({ west, east }) => west.snow >= 2 && east.snow >= 2,
  },
  {
    habitat: 2,
    start: start(2, -1, 5, 90, 10, 500, -6),
    title: words('Fox tracks', '雪地狐踪', 'キツネの足跡', '여우 발자국'),
    goal: words(
      'Dust the lodge with 0.2–0.8 mm of snow. No fog at either site.',
      '给滑雪小屋铺上 0.2–0.8 mm 的薄雪，两地都不能有雾。',
      '山小屋に0.2〜0.8 mmの薄雪を。両地点とも霧はゼロに。',
      '산장에 0.2~0.8 mm의 눈을 얇게 내리세요. 두 곳 모두 안개는 없어야 해요.',
    ),
    hint: words(
      'Lower the ridge in small steps. Stop before the snow disappears completely.',
      '慢慢压低山脊。别等雪完全停了才收手。',
      '少しずつ尾根を下げ、雪がやむ手前で止めましょう。',
      '산등성이를 조금씩 낮추다 눈이 완전히 그치기 전에 멈추세요.',
    ),
    won: ({ west, east }) => between(east.snow, 0.2, 0.8) && west.fog + east.fog === 0,
  },
  {
    habitat: 3,
    start: start(3, -1, 5, 70, 10, 560, 29),
    title: words('Thirsty rice', '稻田待雨', '雨を待つ稲', '비를 기다리는 벼'),
    goal: words(
      'Bring ≥5 mm of rain to the terraces. No rain or snow over the lagoon.',
      '给梯田下至少 5 mm 的雨，潟湖不能有雨雪。',
      '棚田に5 mm以上の雨を。ラグーンの降水はゼロに。',
      '계단식 논에 비를 5 mm 이상 내리세요. 석호의 강수량은 0 mm로 유지하세요.',
    ),
    hint: words(
      'Turn up evaporation. The warm sea can supply most of the missing moisture.',
      '加大蒸发。温暖的海水能补上大部分欠缺的水汽。',
      '蒸発を増やしましょう。暖かい海が足りない湿気の大半を補ってくれます。',
      '증발을 늘리세요. 따뜻한 바다가 모자란 습기 대부분을 채워 줄 거예요.',
    ),
    won: ({ west, east }) => dry(west) && east.rain >= 5,
  },
  {
    habitat: 3,
    start: start(3, 1, 11, 87, 40, 500, 27),
    title: words('Sun on the steps', '梯田晴光', '棚田の日なた', '논에 든 햇살'),
    goal: words(
      'Give the lagoon 0.3–0.9 mm of rain. Leave 0% cloud over the terraces.',
      '潟湖下 0.3–0.9 mm 的雨，梯田上空不能有云。',
      'ラグーンに0.3〜0.9 mmの雨を。棚田の雲量は0%に。',
      '석호에 비를 0.3~0.9 mm 내리세요. 계단식 논의 구름은 0%로 맞추세요.',
    ),
    hint: words(
      'Slow the wind to clear the far slope. Lower the peak to trim the shower.',
      '先减弱风力，让背风坡放晴。再降低山峰，收一收雨势。',
      '風を弱めて反対側の雲を払い、山を低くして小雨にしましょう。',
      '바람을 약하게 해 반대편 구름을 걷어 내고 봉우리를 낮춰 비를 줄이세요.',
    ),
    won: ({ west, east }) => between(west.rain, 0.3, 0.9) && east.cloud === 0,
  },
  {
    habitat: 3,
    start: start(3, -1, 3, 82, 30, 550, 26),
    title: words('Monsoon', '季风来信', '雨季の便り', '우기의 소식'),
    goal: words(
      'Bring ≥4 mm of rain to each side of the island.',
      '让海岛两侧各下至少 4 mm 的雨。',
      '島の両側にそれぞれ4 mm以上の雨を。',
      '섬 양쪽에 각각 4 mm 이상의 비가 내리게 하세요.',
    ),
    hint: words(
      'Try a high peak, a generous supply of vapor and the strongest wind.',
      '试试高山、充足的水汽和最强的风。',
      '高い山、たっぷりの水蒸気、そして一番強い風を試しましょう。',
      '높은 봉우리와 넉넉한 수증기, 가장 강한 바람을 조합해 보세요.',
    ),
    won: ({ west, east }) => west.rain >= 4 && east.rain >= 4,
  },
  {
    habitat: 3,
    start: start(3, -1, 10, 100, 40, 700, 24),
    title: words('Half a storm', '一岛两重天', '片側だけの嵐', '섬을 가른 폭풍'),
    goal: words(
      'Give the lagoon ≥7 mm of rain. Keep terrace cloud ≤15% and both sites fog-free.',
      '潟湖雨量至少 7 mm，梯田云量不超过 15%，两地都不能有雾。',
      'ラグーンに7 mm以上の雨、棚田の雲量は15%以下。両地点とも霧はゼロに。',
      '석호에 비를 7 mm 이상 내리고 논의 구름은 15% 이하로 맞추세요. 두 곳 모두 안개는 없어야 해요.',
    ),
    hint: words(
      'Let a gentle wind reach the lagoon first. Dial back humidity a few points to lift the fog.',
      '让微风先吹过潟湖。把湿度调低几个百分点，让雾散开。',
      'ラグーンにそよ風が最初に届く向きに。湿度を少し下げて霧を晴らしましょう。',
      '약한 바람이 석호를 먼저 지나가게 하세요. 습도를 조금만 낮춰 안개를 걷어 내세요.',
    ),
    won: ({ west, east }) => west.rain >= 7 && east.cloud <= 15 && west.fog + east.fog === 0,
  },
];

export function explain(config, lang = 'en') {
  const { habitat, wind, temp, speed, height } = config;
  const { west, east } = simulate(config);
  const { gained, deficit, cooling } = air(config);
  const [near, far] = wind > 0 ? [west, east] : [east, west];
  const first = habitats[habitat][wind > 0 ? 'west' : 'east'](lang);
  const second = habitats[habitat][wind > 0 ? 'east' : 'west'](lang);
  const coolingText = tenths(height / 125);

  if (east.snow && west.rain) {
    return words(
      `The station gets rain at ${temp} °C. The higher ski lodge is ${tenths((0.6 * height) / 125)} °C colder, so the same cloud delivers snow.`,
      `车站气温 ${temp} °C，落下的是雨。滑雪小屋地势更高，气温低了 ${tenths((0.6 * height) / 125)} °C，同一片云落下的是雪。`,
      `駅は${temp} °Cで雨。標高の高い山小屋では${tenths((0.6 * height) / 125)} °C低いため、同じ雲から雪が降ります。`,
      `기차역은 ${temp} °C라 비가 내려요. 높은 곳의 산장은 ${tenths((0.6 * height) / 125)} °C 더 추워서 같은 구름에서도 눈이 내려요.`,
    )(lang);
  }
  if (near.fog >= 40 && !near.snow) {
    const source =
      habitat === 1
        ? words(
            'The cold current cools damp air to its dew point.',
            '寒流让潮湿空气降到了露点。',
            '寒流で湿った空気が露点まで冷えます。',
            '한류가 습한 공기를 이슬점까지 식혀요.',
          )
        : words(
            'Damp air cools into fog near the ground.',
            '近地面的潮湿空气冷却，凝结成雾。',
            '地表近くで湿った空気が冷えて霧になります。',
            '땅 가까이에서 습한 공기가 식어 안개가 생겨요.',
          );
    const effect =
      far.fog >= 35
        ? words(
            'The ridge is low enough for mist to reach both sides.',
            '山脊够低，雾能漫到两侧。',
            '尾根が低く、両側まで霧が届きます。',
            '산등성이가 낮아 양쪽에 안개가 껴요.',
          )
        : words(
            `Air dries on the descent toward the ${second.toLowerCase()}.`,
            `空气越过山脊，向${second}下沉时逐渐变干。`,
            `${second}に向かって下る空気は次第に乾きます。`,
            `${second} 쪽으로 내려가는 공기는 차츰 건조해져요.`,
          );
    return join(source, effect, lang);
  }
  if (!near.cloud) {
    // The first visible 1% of cloud appears at a raw cover of 0.5%.
    const threshold = Math.ceil(125 * (deficit - 0.4 * cooling + 0.005 * 1.8));
    if (threshold > 700) {
      return words(
        `This dry air needs about ${threshold} m of lift to make a cloud. Try adding humidity or evaporation.`,
        `空气太干，大约要上升 ${threshold} 米才能成云。试着提高湿度或加大蒸发。`,
        `空気が乾いていて雲ができるには約${threshold} mの上昇が必要です。湿度か蒸発を増やしてみましょう。`,
        `건조한 공기가 약 ${threshold} m 올라야 구름이 생겨요. 습도나 증발을 늘려 보세요.`,
      )(lang);
    }
    return words(
      `Evaporation brings humidity to ${tenths(config.humidity + gained)}%. Clouds need about ${threshold} m of lift, more than this ridge provides.`,
      `蒸发后湿度为 ${tenths(config.humidity + gained)}%。空气大约要上升 ${threshold} 米才能成云，这座山还不够高。`,
      `蒸発後の湿度は${tenths(config.humidity + gained)}%。雲ができるには約${threshold} mの上昇が必要で、この尾根では届きません。`,
      `증발 후 습도는 ${tenths(config.humidity + gained)}%예요. 구름이 생기려면 약 ${threshold} m 올라야 해서 지금 산으로는 부족해요.`,
    )(lang);
  }
  if (dry(near)) {
    if (speed >= 8 && cooling > deficit) {
      return words(
        'Fast wind mixes away surface fog. Lift still makes a thin cloud above it.',
        '强风把近地的雾吹散，抬升的空气仍在高处形成薄云。',
        '強い風で地表の霧は散りますが、上昇した空気は高い所に薄雲を作ります。',
        '강한 바람이 지표의 안개를 흩어 놓아도 상승한 공기는 위쪽에 얇은 구름을 만들어요.',
      )(lang);
    }
    return words(
      `The climb cools the air by ${coolingText} °C. A cloud forms, but its droplets are too small to wet the ground.`,
      `爬坡使空气冷却了 ${coolingText} °C。云形成了，里面的水滴还太小，落不到地面。`,
      `上昇する間に空気が${coolingText} °C冷えます。雲はできても水滴が小さく、地面には届きません。`,
      `공기가 오르며 ${coolingText} °C 식어요. 구름은 생겨도 물방울이 너무 작아 땅까지 닿지 못해요.`,
    )(lang);
  }

  const cause = near.snow
    ? words(
        `The ${first.toLowerCase()} gets snow because the air there is at or below freezing.`,
        `空气在${first}一侧爬升成云，当地气温不高于冰点，落下的是雪。`,
        `${first}側で空気が上昇して雲に。気温が0 °C以下なので雪が降ります。`,
        `${first} 쪽에서 공기가 올라가 구름이 돼요. 기온이 0 °C 이하여서 눈이 내려요.`,
      )
    : words(
        `Air cools by ${coolingText} °C as it rises, bringing rain to the ${first.toLowerCase()}.`,
        `空气爬升时冷却了 ${coolingText} °C，雨落在迎风的${first}一侧。`,
        `上昇した空気が${coolingText} °C冷え、風を受ける${first}側に雨が降ります。`,
        `공기가 오르며 ${coolingText} °C 식어 바람을 받는 ${first} 쪽에 비가 내려요.`,
      );
  const outcome = dry(far)
    ? words(
        `The ${second.toLowerCase()} sits in the rain shadow.`,
        `${second}躲在山后的雨影区里。`,
        `${second}は風下の雨陰です。`,
        `${second} 쪽은 산이 비를 막아 주는 비그늘이에요.`,
      )
    : words(
        `At ${speed} m/s, wind carries some moisture over the crest.`,
        `${speed} m/s 的风把一部分水分送过了山脊。`,
        `風速${speed} m/sの風が水分の一部を尾根の向こうへ運びます。`,
        `${speed} m/s의 바람이 수분 일부를 산 너머로 옮겨요.`,
      );
  return join(cause, outcome, lang);
}

function join(cause, outcome, lang) {
  return cause(lang) + (lang === 'zh' || lang === 'ja' ? '' : ' ') + outcome(lang);
}

export const atlas = [
  {
    icon: 'mountain',
    title: words('Windward lift', '迎风抬升', '風上の上昇流', '바람받이 상승류'),
    body: words(
      'The ridge makes air climb. Here a 500 m climb cools it by 4 °C. Lower the ridge with the same humidity to find the first height that leaves the ground dry.',
      '山脊迫使空气爬升。在箱子里，上升 500 米会降温 4 °C。保持湿度不变，试着降低山脊，找出地面刚好不再淋湿的高度。',
      '尾根にぶつかった空気が上昇します。この箱では500 m上がると4 °C冷えます。湿度を変えずに尾根を下げ、地面がぬれなくなる高さを探しましょう。',
      '산등성이에 부딪힌 공기가 올라가요. 이 상자에서는 500 m 올라갈 때 4 °C 식습니다. 습도는 그대로 두고 산을 낮춰 땅이 젖지 않는 높이를 찾아보세요.',
    ),
    discover: (c, r) => c.height >= 500 && !bothDry(r),
  },
  {
    icon: 'sun',
    title: words('Rain shadow', '雨影区', '雨陰', '비그늘'),
    body: words(
      'Air loses water on the way up and warms on the way down. Flip the wind and watch the sheltered side trade places with the wet one.',
      '空气在上山时失去部分水分，下山时又逐渐变暖。把风反过来，看干湿两面如何互换。',
      '上りで水分を失った空気は、下りで暖まります。風を逆にして、雨が降る側と降らない側が入れ替わる様子を見ましょう。',
      '공기는 올라가며 수분을 잃고 내려가며 따뜻해져요. 바람을 반대로 바꾸고 젖은 쪽과 마른 쪽이 뒤바뀌는지 살펴보세요.',
    ),
    discover: (c, r) => c.wind < 0 && dry(r.west) && !dry(r.east),
  },
  {
    icon: 'cloud',
    title: words('A cloud without rain', '有云无雨', '雨のない雲', '비 없는 구름'),
    body: words(
      'A cloud is already made of tiny drops. In this model the air must cool another 1.15 °C past saturation before drops start growing large enough to fall.',
      '云里已经有了小水滴。模型假设空气达到饱和后还要再冷却 1.15 °C，水滴才开始长到足以落下的大小。',
      '雲は小さな水滴の集まりです。このモデルでは飽和した空気がさらに1.15 °C冷えると、水滴が地面に落ちる大きさに育ち始めます。',
      '구름은 작은 물방울의 모임이에요. 이 모형에서는 공기가 포화된 뒤 1.15 °C 더 식어야 물방울이 떨어질 만큼 커지기 시작해요.',
    ),
    discover: (_, r) => bothDry(r) && Math.max(r.west.cloud, r.east.cloud) >= 20,
  },
  {
    icon: 'wind',
    title: words('Over the crest', '越岭的雨', '尾根を越えて', '산등성이 너머'),
    body: words(
      'Above 3 m/s, each extra 1 m/s sends 4.5% more of the new drops across the ridge. Only those that survive the dry descent reach the second gauge.',
      '风速超过 3 m/s 后，每多 1 m/s，新水滴中就多出 4.5% 会被送过山脊。只有在干燥的下坡路上没蒸发的水滴，才能落进另一侧的雨量筒。',
      '風速が3 m/sを超えると、1 m/s増すごとに新しい水滴の4.5%が追加で尾根を越えます。下降中に蒸発しなかった分だけが反対側の雨量計に届きます。',
      '풍속이 3 m/s를 넘으면 1 m/s 빨라질 때마다 새 물방울의 4.5%가 더 산을 넘어요. 건조한 비탈을 내려오며 증발하지 않은 물만 반대편 우량계에 닿아요.',
    ),
    discover: (_, r) => !dry(r.west) && !dry(r.east),
  },
  {
    icon: 'fog',
    title: words('Sea fog', '平流雾', '海霧', '바다 안개'),
    body: words(
      'Warm, damp air chills over the cold current. At the dew point, droplets form near the water. Try lowering the ridge until only the fog remains.',
      '暖湿空气掠过寒流时会冷却。到了露点，水面附近就凝出小水滴。试着压低山脊，让雨停下，雾留下。',
      '暖かく湿った空気が寒流で冷やされ、露点に達すると海面近くに水滴ができます。雨がやんで霧だけが残るまで尾根を下げてみましょう。',
      '따뜻하고 습한 공기가 한류 위에서 식어요. 이슬점에 이르면 수면 근처에 물방울이 맺혀요. 산등성이를 낮춰 비는 멎고 안개만 남게 해 보세요.',
    ),
    discover: (c, r) => c.habitat === 1 && Math.max(r.west.fog, r.east.fog) >= 70,
  },
  {
    icon: 'compass',
    title: words('Mixing air', '风与雾', '風と霧', '공기 섞임'),
    body: words(
      'Surface mist thins as the fan mixes in drier air. At 8 m/s this box clears all fog, even when the high cloud survives. Slow the fan to bring the mist back.',
      '风扇把较干的空气搅进来，近地的雾就淡了。在这个箱子里，风速达到 8 m/s 时，雾会散尽，高处的云却可能还在。放慢风扇，让雾回来。',
      '乾いた空気が混ざると地表の霧は薄くなります。この箱では風速8 m/sで霧が消えても高い雲は残ることがあります。風を弱めて霧を呼び戻しましょう。',
      '바람이 건조한 공기를 섞으면 지표의 안개가 옅어져요. 이 상자에서는 8 m/s가 되면 안개가 사라져도 높은 구름은 남을 수 있어요. 바람을 약하게 해 안개를 되살려 보세요.',
    ),
    discover: (c) => {
      const { cooling, deficit } = air(c);
      return c.habitat === 1 && c.speed >= 8 && cooling - deficit >= 0.6;
    },
  },
  {
    icon: 'moon',
    title: words('A low pass', '雾漫山口', '低い峠', '낮은 고개'),
    body: words(
      'Descending air warms and erases mist. Shorten that descent with a low pass and the far side can stay misty too. Compare the fog readings as you raise the pass.',
      '下沉气流会变暖，雾便散了。山口够低，下坡路够短，远处也能留住雾。把山口抬高，比比两侧雾量的变化。',
      '下る空気が暖まると霧は晴れます。低い峠なら下りが短く、向こう側にも霧が残ります。峠を高くして両側の霧の量を比べてみましょう。',
      '공기는 내려가며 따뜻해져 안개가 걷혀요. 고개가 낮아 내려오는 길이 짧으면 반대편에도 안개가 남습니다. 고개를 높이며 양쪽 안개를 비교해 보세요.',
    ),
    discover: (_, r) => Math.min(r.west.fog, r.east.fog) >= 50,
  },
  {
    icon: 'snow',
    title: words('Meltwater', '雪融成水', '雪解け水', '눈 녹은 물'),
    body: words(
      'A snow reading of 2 mm means a 2 mm pool after melting. It tells you how much water the snow carries. Fluffiness changes the depth of snow on the ground.',
      '雪量读数 2 mm，表示雪融化后能积起 2 毫米深的水。它反映的是雪里有多少水，雪层厚度还要看雪有多蓬松。',
      '雪の表示が2 mmなら、解けた水が2 mmたまるという意味です。雪に含まれる水の量が同じでも、積雪の深さはふわふわ具合で変わります。',
      '눈 2 mm는 녹였을 때 물이 2 mm 깊이로 고인다는 뜻이에요. 물의 양이 같아도 눈이 얼마나 포슬포슬한지에 따라 쌓인 높이는 달라져요.',
    ),
    discover: (_, r) => r.west.snow + r.east.snow > 0,
  },
  {
    icon: 'tree',
    title: words('Two seasons', '一云两季', '二つの季節', '두 계절'),
    body: words(
      'The ski lodge sits 60% of the way up the ridge. On a 625 m ridge it is 3 °C colder than the station. Try the same storm at station temperatures of 0, 2 and 4 °C.',
      '滑雪小屋位于山高的 60% 处。山高 625 米时，那里比车站冷 3 °C。保持其他条件不变，把车站气温依次设为 0、2 和 4 °C，看雨雪如何变化。',
      '山小屋の標高は尾根の高さの60%。625 mの尾根なら駅より3 °C低くなります。ほかは変えず、駅の気温を0、2、4 °Cと変えてみましょう。',
      '산장은 산 높이의 60% 지점에 있어요. 산이 625 m면 기차역보다 3 °C 추워요. 다른 조건은 그대로 두고 기차역 기온만 0, 2, 4 °C로 바꿔 보세요.',
    ),
    discover: (_, r) => r.west.rain > 0 && r.east.snow > 0,
  },
  {
    icon: 'drop',
    title: words('Vapor supply', '海上补给', '水蒸気の補給', '수증기 공급'),
    body: words(
      'Warm island water replenishes passing air fastest. The evaporation dial sets the share of that supply you use. Compare 0% and 100% with the same incoming humidity.',
      '温暖的海岛水面补给水汽最快。蒸发旋钮决定用上多少补给。固定来流湿度，比较蒸发为 0% 和 100% 时的雨量。',
      '暖かい島の海面では水蒸気が最も速く補給されます。蒸発のつまみで補給量を調整し、同じ湿度で0%と100%を比べましょう。',
      '따뜻한 섬의 바다가 수증기를 가장 빨리 공급해요. 증발 조절기로 그중 얼마를 쓸지 정합니다. 들어오는 공기 습도는 그대로 두고 0%와 100%를 비교해 보세요.',
    ),
    discover: (c) => c.habitat === 3 && air(c).gained >= 10,
  },
  {
    icon: 'rain',
    title: words('Island downpour', '海岛骤雨', '島の大雨', '섬의 소나기'),
    body: words(
      'The island has the richest water supply in this box. Try slowing the fan during a downpour. Which gauge loses rain first as less water crosses the crest?',
      '海岛是箱子里水分补给最充沛的地方。下大雨时，慢慢调低风速。越过山脊的水越来越少，哪一侧的雨量先减小？',
      '箱の中で最も水分が豊富なのは島です。大雨の最中に風を弱めてみましょう。尾根を越える水分が減ると、どちらの雨量が先に減るでしょうか。',
      '상자 안에서 수분 공급이 가장 풍부한 곳은 섬이에요. 폭우가 내릴 때 바람을 약하게 해 보세요. 산을 넘는 수분이 줄면 어느 쪽 빗물이 먼저 줄까요?',
    ),
    discover: (c, r) => c.habitat === 3 && Math.max(r.west.rain, r.east.rain) >= 7,
  },
  {
    icon: 'book',
    title: words('The last cloud', '最后一朵云', '最後の雲', '마지막 구름'),
    body: words(
      'Each five points of missing humidity cost 1 °C more cooling to reach saturation here. Raise humidity one step at a time until the first patch of cloud appears.',
      '在这个模型里，湿度每差 5 个百分点，空气就得多冷却 1 °C 才能饱和。逐步调高湿度，找出第一朵云出现的时刻。',
      'このモデルでは湿度が5ポイント足りないごとに、飽和まであと1 °Cの冷却が必要です。湿度を少しずつ上げ、最初の雲ができる瞬間を探しましょう。',
      '이 모형에서는 습도가 5%p 모자랄 때마다 포화되기까지 1 °C 더 식어야 해요. 첫 구름이 나타날 때까지 습도를 한 단계씩 올려 보세요.',
    ),
    discover: (_, r) => r.west.cloud + r.east.cloud + r.west.fog + r.east.fog === 0,
  },
];
