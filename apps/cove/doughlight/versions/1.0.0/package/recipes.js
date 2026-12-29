// Amounts are for one batch. Pan sizes and piece counts refer to that batch.
// Only the measured mixing liquid contributes to the displayed liquid percentage.
(() => {
  const ingredients = {
    bread: 'Bread flour|高筋面粉|強力粉|강력분',
    whole: 'Whole wheat flour|全麦面粉|全粒粉|통밀가루',
    rye: 'Rye flour|黑麦粉|ライ麦粉|호밀가루',
    water: 'Water|水|水|물',
    milk: 'Whole milk|全脂牛奶|牛乳|전지우유',
    yeast: 'Instant yeast|即发干酵母|インスタントドライイースト|인스턴트 드라이이스트',
    salt: 'Fine salt|细盐|細塩|고운 소금',
    sugar: 'Sugar|细砂糖|砂糖|설탕',
    honey: 'Honey|蜂蜜|はちみつ|꿀',
    molasses: 'Molasses|糖蜜|モラセス|당밀',
    butter: 'Soft unsalted butter|软化无盐黄油|柔らかくした無塩バター|말랑한 무염 버터',
    egg: 'Beaten egg|全蛋液|溶き卵|푼 달걀',
    wash: 'Egg for brushing|刷面用蛋液|仕上げ用の溶き卵|표면에 바를 달걀물',
    oil: 'Olive oil|橄榄油|オリーブオイル|올리브유',
    pan: 'Olive oil for pan|烤盘用橄榄油|型用オリーブオイル|팬에 바를 올리브유',
    finish: 'Olive oil for top|淋面用橄榄油|仕上げ用オリーブオイル|윗면에 뿌릴 올리브유',
    rosemary: 'Fresh rosemary leaves|鲜迷迭香叶|生ローズマリーの葉|생로즈메리 잎',
    flakes: 'Flaky salt|片状海盐|フレーク塩|플레이크 소금',
    sesame: 'Sesame seeds|白芝麻|白ごま|흰깨',
    spread: 'Soft butter for filling|夹馅用软化黄油|フィリング用の柔らかいバター|속에 바를 말랑한 버터',
    brown: 'Brown sugar|红糖|ブラウンシュガー|황설탕',
    cinnamon: 'Ground cinnamon|肉桂粉|シナモンパウダー|계핏가루',
    walnuts: 'Chopped walnuts|核桃碎|刻んだくるみ|다진 호두',
    olives: 'Drained pitted olives|沥干去核橄榄|種を取り水気を切ったオリーブ|씨와 물기를 뺀 올리브',
    coarse: 'Coarse salt|粗盐|粗塩|굵은 소금'
  };
  const labels = {
    mix: 'Mix|混合|混ぜる|섞기',
    soak: 'Soak|浸润|吸水させる|불리기',
    knead: 'Knead|揉面|こねる|반죽하기',
    fold: 'Stretch & fold|拉伸折叠|折りたたむ|늘려 접기',
    cold: 'Cold rise|冷藏发酵|冷蔵発酵|저온 발효',
    bulk: 'First rise|一次发酵|一次発酵|1차 발효',
    divide: 'Divide & rest|分割松弛|分割して休ませる|분할과 휴지',
    shape: 'Shape|整形|成形|모양 잡기',
    proof: 'Final rise|最后发酵|最終発酵|최종 발효',
    dimple: 'Dimple & dress|按窝调味|くぼみと仕上げ|홈 내고 토핑하기',
    boil: 'Boil & coat|水煮裹芝麻|ゆでてごまをつける|데치고 깨 묻히기',
    bath: 'Dip & salt|烫面撒盐|重曹湯と塩|데치고 소금 뿌리기',
    score: 'Score|割包|クープを入れる|칼집 내기',
    fill: 'Fill & slice|卷馅切段|巻いて切る|속 넣고 자르기',
    press: 'Roll out|擀开|伸ばす|밀어 펴기',
    bake: 'Bake|烘烤|焼成|굽기'
  };

  globalThis.breads = (lang = 'en') => {
    const column = ({ en: 0, zh: 1, ja: 2, ko: 3 })[lang] ?? 0;
    const t = text => text.split('|')[column];
    const list = [];
    const recipe = (id, name, desc, size, tip, weights, stages) => {
      const items = Object.entries(weights).map(([item, g]) => ({
        name: t(ingredients[item]),
        g,
        kind: ['bread', 'whole', 'rye'].includes(item) ? 'flour' :
          ['water', 'milk'].includes(item) ? 'water' : 'other'
      }));
      const steps = stages.map(([key, min, how]) => ({
        name: t(labels[key]),
        min,
        kind: key === 'bake' ? 'bake' : ['fold', 'cold', 'bulk', 'proof'].includes(key) ? 'rise' : 'work',
        how: t(how)
      }));
      list.push({ id, art: list.length, name: t(name), desc: t(desc), yield: t(size), tip: t(tip), ingredients: items, steps });
    };

    recipe('focaccia',
      'Rosemary focaccia|迷迭香佛卡夏|ローズマリーのフォカッチャ|로즈메리 포카치아',
      'An overnight dough with a crisp olive-oil skirt and big, glossy bubbles.|冷藏过夜，橄榄油煎出一圈脆边，里面满是透亮的大气孔。|ひと晩寝かせた生地。オイルで縁はカリッと、中にはつややかな大きな気泡。|하룻밤 숙성해 속은 기포가 크고 촉촉하며 가장자리는 올리브유로 바삭해요.',
      '1 slab · 23 × 33 cm metal pan|1 盘 · 23 × 33 厘米金属烤盘|1 枚・23 × 33 cm の金属型|1판 · 23 × 33 cm 금속 팬',
      'Cool on a rack for 20 min. A dense band under the crust often means the dough needed longer to wobble in the pan. Photograph it just before dimpling next time.|出炉晾架上放 20 分钟。表皮下方若有一条密实层，下次可延长盘内发酵，等到晃动有颤感，按窝前拍照对比。|網で20分冷ます。表皮の下に目が詰まった層があれば、次回は型の中で揺れるまで長めに発酵。くぼみをつける前に写真を撮って比較を。|식힘망에서 20분 식혀요. 껍질 밑이 촘촘하다면 다음에는 팬을 흔들 때 생지가 출렁일 때까지 더 기다리고 홈을 내기 전에 사진을 찍어 보세요.',
      { bread: 400, water: 320, yeast: 2, salt: 8, oil: 12, pan: 12, finish: 16, rosemary: 3, flakes: 2 }, [
        ['mix', 10, 'Stir room-temperature water, yeast, flour and fine salt until no dry spots remain. Work in the dough oil. Cover the roomy bowl.|室温水中加入酵母、面粉和细盐，搅至无干粉。拌入面团用油，盖好大碗。|大きなボウルで常温の水、イースト、粉、細塩を粉っぽさがなくなるまで混ぜる。生地用オイルをなじませて覆う。|큰 볼에 실온의 물, 이스트, 밀가루, 고운 소금을 넣고 날가루가 사라지게 섞어요. 반죽용 기름을 섞고 덮어요.'],
        ['fold', 40, 'At 20 and 40 min, lift one edge and fold to the center. Turn the bowl a quarter turn and repeat on all four sides. It should begin to hold its shape.|第 20 和 40 分钟各做一轮折叠。提起一边折向中心，转碗四分之一圈，四边都折。面团应逐渐挺起来。|20分後と40分後に、端を引き上げて中心に折る。ボウルを90度ずつ回して四方から。少しずつ形が保てるようになる。|20분과 40분에 가장자리를 들어 가운데로 접어요. 볼을 90도씩 돌려 네 면을 접으면 반죽에 힘이 생겨요.'],
        ['cold', 600, 'Mark the level, cover and refrigerate at about 4°C overnight. Look for scattered bubbles and a visible rise. If flat, give it more time at room temperature in the morning.|标好高度，盖好，约 4°C 冷藏一晚。看气泡是否散布、体积是否明显增加。早晨若仍很平，回温时多等一会儿。|高さに印をつけて覆い、約4°Cでひと晩冷蔵。気泡が散り、高さが増すのが目安。朝まだ平らなら室温で長めに待つ。|높이를 표시하고 덮어 약 4°C에서 밤새 냉장해요. 곳곳에 기포가 보이고 부피가 커졌는지 살펴요. 아침에도 납작하면 실온에서 더 기다려요.'],
        ['shape', 20, 'Oil the bottom and sides with the pan oil. Tip in the cold dough. Ease it toward the corners, rest covered for 15 min, then stretch gently again.|用烤盘用油抹遍底部和四壁。倒入冷面团，轻推向四角，盖好松弛 15 分钟，再轻轻拉开。|型用オイルを底と側面に塗る。冷たい生地を移し、四隅に向かってそっと伸ばす。覆って15分休ませ、もう一度伸ばす。|팬용 기름을 바닥과 옆면에 발라요. 찬 반죽을 옮겨 모서리로 살짝 늘리고 덮어 15분 쉬었다가 다시 늘려요.'],
        ['proof', 100, 'Cover and wait until very puffy. The whole surface should ripple when nudged. With 30 min left, preheat the oven to 230°C.|盖好发酵至饱满，轻推烤盘，整片面团都能颤动。预计还剩 30 分钟时预热烤箱至 230°C。|覆ってふっくらするまで待つ。型を揺らすと全体が波打つくらい。残り30分でオーブンを230°Cに予熱。|덮어 두어 부풀면 팬을 살짝 밀어 표면 전체가 출렁이는지 봐요. 30분 남았을 때 오븐을 230°C로 예열해요.'],
        ['dimple', 5, 'Drizzle the finishing oil. Press fingertips straight down to the pan, leaving some bubbles untouched. Tuck in the rosemary and scatter flaky salt.|淋上表面用油，指尖垂直按到底，留一些气泡不碰。把迷迭香叶嵌入凹窝，撒片盐。|仕上げ用オイルを回しかけ、気泡を残しながら指先を底までまっすぐ押す。くぼみにローズマリーを入れ、フレーク塩を振る。|윗면에 기름을 두르고 기포를 남겨 가며 손끝을 수직으로 눌러 바닥까지 홈을 내요. 홈에 로즈메리를 넣고 플레이크 소금을 뿌려요.'],
        ['bake', 25, 'Bake on the lower-middle rack at 230°C. Check at 20 min. Lift out when the edges are bronze and the base is crisp.|中下层 230°C 烤，20 分钟时检查。边缘呈古铜色、底部酥脆时出炉脱模。|230°Cの中下段で焼き、20分で確認。縁が濃いきつね色になり、底がカリッとしたら型から出す。|230°C 중하단에서 굽고 20분에 확인해요. 가장자리가 진한 갈색이고 바닥이 바삭하면 팬에서 꺼내요.']
      ]);

    const richDough = 'Combine flour, yeast, sugar and salt with lukewarm milk. Knead until elastic, then add the butter in pieces. Knead until a small piece stretches thin enough to see light through.|面粉、酵母、糖、盐加微温牛奶，揉至有弹性。分次揉入黄油，揉到能抻出透光的薄膜。|粉、イースト、砂糖、塩にぬるめの牛乳を加え、弾力が出るまでこねる。バターを少しずつ練り込み、光が透ける薄い膜が張るまでこねる。|밀가루, 이스트, 설탕, 소금에 미지근한 우유를 붓고 탄력이 생기도록 치대요. 버터를 조금씩 넣고 얇게 펴면 빛이 비칠 때까지 치대요.';
    const double = 'Cover at about 25°C until nearly doubled. A light fingertip dent should fill in slowly. Allow extra time in a cool kitchen.|盖好，约 25°C 发至接近两倍大。轻按后指痕缓慢回弹。室温低时多等一会儿。|覆って約25°Cでほぼ2倍まで発酵。指で軽く押した跡がゆっくり戻る頃が目安。寒い台所なら長めに待つ。|덮어서 약 25°C에서 두 배 가까이 부풀려요. 가볍게 눌러 자국이 천천히 돌아오는지 봐요. 실내가 서늘하면 더 기다려요.';
    const tinShape = 'Pat into a rectangle as wide as the pan is long. Roll snugly from the far edge. Pinch the seam and place seam down in the lined pan.|轻拍成与模具等长的长方形，从远端卷紧，捏紧收口，收口朝下放入铺烘焙纸的模具。|型の長さを幅にして長方形に広げる。奥からしっかり巻き、とじ目をつまんで下にして紙を敷いた型へ。|틀의 길이에 맞춰 직사각형으로 펴요. 먼 쪽부터 단단히 말고 이음새를 꼬집어 닫아요. 유산지를 깐 틀에 이음새가 아래로 가게 넣어요.';

    recipe('milk',
      'Milk sandwich loaf|牛奶吐司|ミルク食パン|우유 식빵',
      'Three soft peaks that pull apart into silky ribbons.|三座小山峰，顺着纹理能撕出柔软的薄片。|山が三つ。手で割ると絹のような薄い層がほどける。|세 봉우리를 손으로 가르면 결을 따라 부드럽게 찢어져요.',
      '1 loaf · 21 × 10 × 10 cm tin|1 条 · 21 × 10 × 10 厘米吐司模|1 本・21 × 10 × 10 cm の食パン型|1개 · 21 × 10 × 10 cm 식빵 틀',
      'Cool for 1 hour before slicing. If one peak towers over the others, weigh the three pieces separately next time and roll with equal tension.|放凉 1 小时再切。若山峰高低不齐，下次把三份分别称重，卷时松紧一致。|1時間冷ましてから切る。山の高さが違えば、次回は3個を量ってそろえ、同じ強さで巻く。|1시간 식힌 뒤 잘라요. 봉우리의 높이가 다르다면 다음에는 세 덩이의 무게를 맞추고 같은 힘으로 말아요.',
      { bread: 320, milk: 215, yeast: 4, salt: 6, sugar: 24, butter: 26 }, [
        ['knead', 18, richDough],
        ['bulk', 75, double],
        ['divide', 15, 'Press out large bubbles. Divide into three equal pieces, round lightly and rest covered until easy to roll.|轻拍排出大气泡。均分三份，轻轻滚圆，盖好松弛至容易擀开。|大きな気泡を抜き、3等分して軽く丸める。覆って伸ばしやすくなるまで休ませる。|큰 기포를 빼고 삼등분해 가볍게 둥글려요. 덮어서 밀기 쉬워질 때까지 쉬게 해요.'],
        ['shape', 10, 'Roll each piece into an oval. Fold the long sides inward to the width of the tin, then roll up from a short end. Set the three coils side by side, seams down, in the lined tin.|每份擀成椭圆，长边向内折至与模具同宽，再从短边卷起。收口朝下并排放入铺烘焙纸的模具。|楕円に伸ばし、両脇を型の幅に合わせて内側に折る。短い辺から巻き、とじ目を下にして紙を敷いた型に三つ並べる。|타원으로 밀고 긴 양쪽을 틀 너비에 맞춰 안으로 접어요. 짧은 쪽부터 말아 이음새가 아래로 가게 유산지를 깐 틀에 나란히 놓아요.'],
        ['proof', 60, 'Cover until the center peaks reach the rim and a light touch leaves a shallow dent. Preheat to 180°C for the last 25 min.|盖好，发至山峰与模口齐平，轻触留浅痕。最后 25 分钟预热至 180°C。|覆い、山の頂点が型の縁に届き、軽く触れて浅い跡が残るまで待つ。残り25分で180°Cに予熱。|덮어서 봉우리가 틀 높이까지 오르고 살짝 눌러 얕은 자국이 남을 때까지 기다려요. 25분 남았을 때 180°C로 예열해요.'],
        ['bake', 32, 'Bake uncovered at 180°C on a lower rack. Tent loosely with foil if browning early. Look for golden sides and a springy top. Unmold at once.|下层 180°C 开盖烤。上色太快可松松盖锡纸。侧面金黄、顶部有弹性时出炉，立即脱模。|ふたをせず180°Cの下段で焼く。色づきが早ければアルミ箔をふんわりかぶせる。側面がきつね色で上に弾力が出たらすぐ型から出す。|뚜껑 없이 180°C 하단에서 구워요. 색이 빨리 나면 포일을 느슨하게 덮어요. 옆면이 노릇하고 윗면에 탄력이 생기면 바로 틀에서 꺼내요.']
      ]);

    const restFlour = 'Mix all flour with the water until no dry flour is visible. Cover and rest. The shaggy mass should become easier to stretch.|所有面粉加水拌至无干粉，盖好静置。粗糙的面团会变得更容易拉伸。|粉全量を水と混ぜ、粉気が消えたら覆って休ませる。ぼそぼそした生地が伸びやすくなる。|밀가루 전량에 물을 섞어 날가루가 보이지 않게 해요. 덮고 쉬면 거친 반죽이 잘 늘어나요.';
    const saltYeast = 'Sprinkle on the instant yeast and fine salt. Pinch through the dough, then knead until smooth and elastic. Keep any sticky bits in the bowl.|撒入即发酵母和细盐，用手捏匀，再揉至光滑有弹性。刮回碗边的黏面团。|イーストと細塩を振り入れる。指でつまむようになじませ、なめらかで弾力が出るまでこねる。ボウルの生地も集める。|이스트와 고운 소금을 뿌리고 손끝으로 꼬집듯 섞어요. 볼에 붙은 반죽도 모아 매끈하고 탄력이 생기게 치대요.';
    const threeFolds = 'Every 20 min, stretch an edge up and fold it over the center. Repeat on all four sides. Cover between sets. After three sets the dough should feel bouncy.|每隔 20 分钟提起一边，拉伸后折向中心，四边都折一遍。间隔时盖好。三轮后面团应有弹性。|20分ごとに端を引き上げて中央に折る。四方から繰り返し、合間は覆う。3回行うと弾力が出る。|20분마다 네 방향에서 가장자리를 들어 올려 가운데로 접어요. 중간에는 덮어 두어요. 세 번 하면 탄력이 생겨요.';
    const halfUp = 'Cover at room temperature until about 1.5 times the starting volume. Look for a rounded edge and bubbles along the bowl.|盖好室温发酵，体积比刚拌好时增加约一半，边缘圆润，碗壁有气泡。|覆って室温に置き、混ぜた直後の約1.5倍まで待つ。縁が丸くなり、ボウルの側面に気泡が見える。|덮어 실온에서 처음 섞었을 때의 약 1.5배가 되게 해요. 가장자리가 둥글고 볼 옆면에 기포가 보여요.';

    recipe('boule',
      'Country boule|乡村圆面包|田舎風ブール|둥근 시골빵',
      'A little whole wheat and a bold score for a crackling round loaf.|少许全麦，一刀深割，烤出咔嚓作响的圆面包。|少しの全粒粉と深いクープで、皮がパリッとした丸パンに。|통밀을 조금 섞고 깊은 칼집을 내어 껍질이 바삭한 둥근 빵을 구워요.',
      '1 round · flat metal tray|1 个 · 平底金属烤盘|1 個・平らな金属天板|1개 · 평평한 금속 팬',
      'Cool for 90 min before cutting. If the loaf spreads, compare the shape before and after the last rise. Try firmer shaping or a shorter proof, one change at a time.|晾 90 分钟再切。若面包摊开，对比最后发酵前后外形。下次试着收紧表皮或缩短发酵，每次只改一项。|90分冷まして切る。横に広がったら最終発酵の前後の形を比べる。張りを強めるか、発酵を短くするか、一度に一つだけ変える。|90분 식히고 잘라요. 옆으로 퍼졌다면 최종 발효 전후 모양을 비교해요. 더 팽팽하게 성형하거나 발효를 줄이되 한 번에 하나씩 바꿔요.',
      { bread: 360, whole: 40, water: 292, yeast: 3, salt: 8 }, [
        ['soak', 20, restFlour],
        ['knead', 10, saltYeast],
        ['fold', 60, threeFolds],
        ['bulk', 60, halfUp],
        ['shape', 12, 'Scrape onto a clean bench. Fold edges to center, turn seam down and drag toward you in short strokes, rotating until the skin is taut. Set on a lined tray.|用刮板移到干净台面。四边折向中心，翻面，收口朝下。边转边短距离往身前拖，表面绷紧后放在铺纸烤盘上。|カードで台に出し、周囲を中央に折る。とじ目を下にして少しずつ回しながら手前に引き、表面を張らせて紙を敷いた天板へ。|스크래퍼로 깨끗한 작업대에 옮겨요. 가장자리를 가운데로 접고 뒤집어 이음새를 아래로 해요. 돌리며 짧게 당겨 표면이 팽팽해지면 유산지를 깐 팬에 올려요.'],
        ['proof', 50, 'Cover loosely. Preheat to 230°C with 30 min left. When a gentle dent springs back halfway, cut a cross about 1 cm deep across the crown with a sharp blade.|松松盖好。最后 30 分钟预热至 230°C。轻按回弹一半时，用锋利刀片在顶部划约 1 厘米深的十字。|軽く覆い、残り30分で230°Cに予熱。指の跡が半分戻る頃、鋭い刃で上面に深さ約1 cmの十字を入れる。|느슨하게 덮고 30분 남았을 때 230°C로 예열해요. 누른 자국이 반쯤 돌아오면 날이 잘 드는 칼로 윗면에 약 1 cm 깊이의 십자 칼집을 내요.'],
        ['bake', 40, 'Bake at 230°C for 15 min, then 210°C for about 25 min. The crust should be deep brown and the bottom sound hollow when tapped.|230°C 烤 15 分钟，再转 210°C 烤约 25 分钟。外皮深褐，轻敲底部有空响。|230°Cで15分、210°Cに下げて約25分。濃い焼き色がつき、底をたたいて軽い音がしたら焼き上がり。|230°C에서 15분, 210°C로 낮춰 약 25분 구워요. 진한 갈색이 나고 바닥을 두드리면 속이 빈 듯한 소리가 나요.']
      ]);

    recipe('bagels',
      'Sesame bagels|芝麻贝果|ごまベーグル|참깨 베이글',
      'A short simmer sets the chewy skin under a blanket of sesame.|短暂水煮定出韧皮，再裹满芝麻。|さっとゆでた歯ごたえのある表皮に、ごまをたっぷり。|살짝 데쳐 쫄깃해진 껍질에 고소한 깨를 듬뿍 묻혀요.',
      '6 rings · lined tray + pot of plain water|6 个 · 铺纸烤盘和一锅清水|6 個・紙を敷いた天板と湯を沸かす鍋|6개 · 유산지를 깐 팬과 물을 담은 냄비',
      'Rest 20 min on a rack. A wrinkled skin can mean too much proofing or boiling. Record which side went into the pot first and compare both faces.|晾架上放 20 分钟。表皮皱可能是发酵或水煮太久。记下哪面先入锅，对比两面。|網で20分休ませる。しわは発酵やゆで時間が長いと出やすい。先にゆでた面を記録し、両面を比較する。|식힘망에서 20분 식혀요. 주름은 발효나 데치는 시간이 길어서 생길 수 있어요. 먼저 물에 넣은 면을 기록하고 양쪽을 비교해요.',
      { bread: 400, water: 224, yeast: 4, salt: 8, sugar: 16, sesame: 25 }, [
        ['knead', 15, 'Dissolve sugar in lukewarm water. Add flour, yeast and salt. Knead firmly until smooth. This dough should be stiff. If it tears, rest covered for 5 min before continuing.|糖溶于微温水，加面粉、酵母、盐，用力揉至光滑。面团偏硬，若撕裂就盖好静置 5 分钟再揉。|ぬるま湯に砂糖を溶かし、粉、イースト、塩を加える。硬めの生地をしっかりこねてなめらかに。裂けるなら覆って5分休ませて再開。|미지근한 물에 설탕을 녹이고 밀가루, 이스트, 소금을 넣어요. 단단한 반죽을 매끈하게 치대요. 찢어지면 덮고 5분 쉬었다 다시 치대요.'],
        ['bulk', 60, halfUp],
        ['shape', 15, 'Round six equal pieces and rest for 5 min. Push a thumb through each center and twirl gently to make a 5 cm hole. Place on individual squares of baking paper.|均分六份，滚圆松弛 5 分钟。拇指戳穿中心，轻转拉成直径 5 厘米的孔。分别放在小块烘焙纸上。|6等分して丸め、5分休ませる。親指を中心に通し、回して直径5 cmの穴に広げる。一つずつ小さく切ったオーブンシートにのせる。|여섯 등분해 둥글리고 5분 쉬어요. 엄지로 중앙을 뚫고 돌려 지름 5 cm의 구멍을 내요. 각자 잘라 둔 유산지에 올려요.'],
        ['proof', 25, 'Cover and let the rings swell slightly. Preheat to 220°C and bring a wide pot of plain water to a gentle simmer. Spread sesame on a plate.|盖好，发至略微膨胀。预热至 220°C，用宽锅把清水加热到微沸。芝麻铺在盘中。|覆ってひと回り膨らませる。220°Cに予熱し、広い鍋で湯を静かに沸かす。ごまを皿に広げる。|덮어 살짝 부풀려요. 220°C로 예열하고 넓은 냄비에 맹물을 약하게 끓여요. 접시에 깨를 펼쳐요.'],
        ['boil', 10, 'Lower two rings at a time into the water. Remove loose paper with tongs. Simmer 30 seconds per side, drain, dip one face in sesame and set seed side up on the tray.|每次放两个，纸脱开后用夹子取出。每面煮 30 秒，沥水，单面蘸满芝麻，芝麻朝上放回烤盘。|2個ずつ湯に入れ、はがれた紙はトングで取る。片面30秒ずつゆで、水を切り、片面にごまをつけて上にして天板に置く。|한 번에 두 개씩 넣고 떨어진 종이는 집게로 건져요. 한 면에 30초씩 데치고 물기를 빼요. 한쪽에 깨를 묻히고 그 면을 위로 놓아요.'],
        ['bake', 22, 'Bake at 220°C until glossy brown. Rotate the tray halfway for even color. The rings should feel firm at the sides.|220°C 烤至棕亮，中途调转烤盘让上色均匀。侧面按起来结实即可。|220°Cでつやのある茶色になるまで焼く。途中で天板の前後を入れ替え、側面がしっかりしたら完成。|220°C에서 윤기 나는 갈색이 나게 구워요. 중간에 팬을 돌리고 옆면이 단단해지면 꺼내요.']
      ]);

    recipe('wheat',
      'Honey whole wheat|蜂蜜全麦吐司|はちみつ全粒粉パン|꿀 통밀 식빵',
      'Soften the bran first for a tender slice with 70% whole wheat.|先浸软麸皮，让七成全麦的吐司依旧柔软。|ふすまに先に水を吸わせ、全粒粉70%でもしっとり。|밀기울을 미리 불려 통밀 70%로도 부드럽게 구워요.',
      '1 loaf · 23 × 12 cm tin|1 条 · 23 × 12 厘米吐司模|1 本・23 × 12 cm の型|1개 · 23 × 12 cm 식빵 틀',
      'Cool 90 min. Rub the cut surface. If crumbs fall away and feel dry, extend the soak by 15 min next time before adding more water.|晾 90 分钟。轻搓切面，若干燥掉渣，下次先延长浸润 15 分钟，再考虑加水。|90分冷ます。切り口をこすって乾いたくずが落ちれば、次は水を増やす前に吸水を15分延ばす。|90분 식혀요. 자른 면을 문질러 마른 부스러기가 떨어지면 물을 늘리기 전에 불리는 시간을 15분 늘려 보세요.',
      { whole: 280, bread: 120, water: 288, yeast: 5, salt: 8, honey: 24, oil: 20 }, [
        ['soak', 30, 'Stir just the whole wheat flour into all the water. Scrape down the bowl and cover. The bran should feel softer after resting.|先只将全麦粉与全部水混合。刮净碗边，盖好静置，摸起来麸皮会变软。|全粒粉だけを水全量と合わせる。ボウルの側面を払って覆う。休ませるとふすまが柔らかくなる。|통밀가루만 물 전량에 섞어요. 볼 가장자리를 긁어 모으고 덮어 밀기울이 부드러워지게 해요.'],
        ['knead', 16, 'Knead in bread flour, yeast, honey and salt. When cohesive, add oil gradually. Stop when the dough stretches without breaking immediately. Expect flecks of bran.|揉入高筋粉、酵母、蜂蜜和盐。成团后慢慢揉入油。能拉开而不立即扯断即可，麸皮斑点会保留。|強力粉、イースト、はちみつ、塩をこね入れる。まとまったら油を少しずつ加える。ふすまの粒が残り、すぐに切れずに伸びたらよい。|강력분, 이스트, 꿀, 소금을 넣고 치대요. 한 덩이가 되면 기름을 조금씩 넣어요. 밀기울이 보이고 당겨도 바로 끊어지지 않으면 돼요.'],
        ['bulk', 75, double],
        ['shape', 8, tinShape],
        ['proof', 60, 'Cover until the center rises a finger above the rim and feels airy. Preheat to 190°C with 25 min left.|盖好，发至中心高出模口一指，轻触有充气感。最后 25 分钟预热至 190°C。|覆って中央が型の縁より指1本分高くなり、ふんわりするまで待つ。残り25分で190°Cに予熱。|덮어 가운데가 틀보다 손가락 한 마디 정도 올라오고 폭신해질 때까지 기다려요. 25분 남았을 때 190°C로 예열해요.'],
        ['bake', 40, 'Bake at 190°C. Shield the honey-rich top with foil if dark after 20 min. Unmold when the sides are browned and the base sounds hollow.|190°C 烤。蜂蜜容易上色，20 分钟后若过深，盖锡纸。侧面上色、轻敲底部有空响时脱模。|190°Cで焼く。はちみつで色づきやすいので20分で濃ければアルミ箔をかぶせる。側面に色がつき、底が軽い音なら型から出す。|190°C에서 구워요. 꿀 때문에 20분쯤 색이 진해지면 포일을 덮어요. 옆면이 노릇하고 바닥에서 속이 빈 소리가 나면 틀에서 빼요.']
      ]);

    recipe('cinnamon',
      'Cinnamon spirals|肉桂卷|シナモンロール|시나몬 롤',
      'Nine soft swirls with a dark ribbon of cinnamon sugar.|九个挨在一起的软卷，裹着深色肉桂糖纹。|シナモンシュガーが渦を描く、ふわふわのちぎりパン。|부드러운 빵 아홉 개에 진한 계피 설탕이 소용돌이쳐요.',
      '9 rolls · 23 cm square pan|9 个 · 23 厘米方盘|9 個・23 cm の角型|9개 · 23 cm 정사각 팬',
      'Wait 15 min for the sugar to settle. If the centers spiral upwards, roll the next sheet more loosely and check the center roll before taking the pan out.|静置 15 分钟让糖馅稳定。若卷心突出，下次卷松一点，出炉前检查正中间的一个。|15分休ませて砂糖を落ち着かせる。中心が飛び出したら次は緩めに巻く。焼き上がりは真ん中の1個で確認。|설탕이 자리 잡게 15분 기다려요. 가운데가 솟으면 다음에는 더 느슨히 말고 꺼내기 전 중앙의 롤을 확인해요.',
      { bread: 360, milk: 225, yeast: 5, sugar: 24, salt: 6, butter: 42, spread: 40, brown: 65, cinnamon: 6 }, [
        ['knead', 20, richDough],
        ['bulk', 75, double],
        ['fill', 20, 'Roll out to 36 × 30 cm. Spread the filling butter, leaving a 2 cm strip bare along one long edge. Mix brown sugar with cinnamon and scatter over the butter. Roll toward the bare edge. Cut nine equal spirals. Arrange cut side up in a lined pan.|擀成 36 × 30 厘米。抹夹馅黄油，一条长边留白 2 厘米。红糖与肉桂粉混匀撒上。卷向留白处，均切九份，切面朝上放入铺纸烤盘。|36 × 30 cmに伸ばす。長辺の片側2 cmを残し、フィリング用バターを塗る。ブラウンシュガーとシナモンを混ぜて振る。空けた辺に向かって巻き、9等分。切り口を上に紙を敷いた型に並べる。|36 × 30 cm로 밀어요. 긴 한쪽 끝 2 cm를 남기고 속에 바를 버터를 펴요. 황설탕과 계핏가루를 섞어 뿌려요. 비운 쪽으로 말아 아홉 등분하고 단면이 위로 오도록 유산지를 깐 팬에 놓아요.'],
        ['proof', 50, 'Cover until neighboring rolls just touch. Preheat to 180°C with 25 min left.|盖好，发至相邻的卷刚好相触。最后 25 分钟预热至 180°C。|覆って隣同士が触れるまで待つ。残り25分で180°Cに予熱。|덮고 옆의 롤이 맞닿을 때까지 기다려요. 25분 남았을 때 180°C로 예열해요.'],
        ['bake', 27, 'Bake at 180°C until the middle roll springs back when pressed and the inner folds are set. Tent with foil if the sugar browns early.|180°C 烤至中间的卷轻按回弹，内圈已定形。若糖馅上色太快，松盖锡纸。|180°Cで中央のロールが押すと戻り、内側まで固まるまで焼く。砂糖の色づきが早ければアルミ箔をかぶせる。|180°C에서 가운데 롤을 눌러 다시 올라오고 안쪽 결이 익을 때까지 구워요. 설탕 색이 빨리 나면 포일을 덮어요.']
      ]);

    recipe('baguette',
      'Short baguettes|短法棍|ミニバゲット|미니 바게트',
      'Three slender loaves with overlapping cuts, sized for a home oven.|三根适合家用烤箱的小法棍，练习连续割纹。|家庭用オーブンで焼ける細めの3本。重なるクープの練習に。|가정용 오븐에 맞춘 가느다란 세 개로 이어지는 칼집을 연습해요.',
      '3 sticks · 35 × 40 cm metal tray|3 根 · 35 × 40 厘米金属烤盘|3 本・35 × 40 cm の金属天板|3개 · 35 × 40 cm 금속 팬',
      'Cool 30 min. If the cuts seal shut, try holding the blade nearly parallel to the surface next time. Keep the long seams under the loaves.|晾 30 分钟。若割口闭合，下次试着把刀片放得更平。长条收口要始终朝下。|30分冷ます。切り口が閉じたら、次は刃を表面とほぼ平行に寝かせる。長いとじ目は常に下に。|30분 식혀요. 칼집이 닫혔다면 다음에는 날을 표면과 거의 평행하게 기울여요. 긴 이음새는 아래를 향하게 해요.',
      { bread: 450, water: 315, yeast: 3, salt: 9 }, [
        ['soak', 20, restFlour],
        ['knead', 10, saltYeast],
        ['fold', 60, threeFolds],
        ['bulk', 50, halfUp],
        ['divide', 20, 'Divide into three equal pieces with a scraper. Fold each loosely into a short log. Rest covered until the dough stops shrinking back.|用刮板均分三份，轻折成短柱，盖好松弛至不易回缩。|カードで3等分し、軽く折って短い棒状に。覆って伸ばしても縮みにくくなるまで休ませる。|스크래퍼로 삼등분한 뒤 짧고 느슨한 막대 모양으로 접어요. 덮고 반죽이 다시 줄어들지 않게 쉬어요.'],
        ['shape', 12, 'Flatten lightly. Fold both long edges into the middle, close like a book and seal with the heel of your hand. Roll from center outward to 32 cm. Set seam down on a lined tray, leaving space.|轻拍扁，两长边折向中间，再对折，用掌根压紧收口。从中间向两端搓至 32 厘米。收口朝下，间隔摆在铺纸烤盘上。|軽く押し、長辺を両側から中央へ折り、さらに二つ折りにして手の付け根で閉じる。中央から外へ転がして32 cmに。とじ目を下に間隔を空けて紙を敷いた天板へ。|살짝 펴고 긴 양쪽을 가운데로 접어요. 반으로 접어 손바닥 아랫부분으로 봉해요. 중앙에서 양끝으로 굴려 32 cm로 만들고 이음새를 아래로 해 유산지 위에 간격을 두고 놓아요.'],
        ['proof', 45, 'Cover loosely. The loaves should puff and feel light, with a little spring left. Preheat to 235°C with 30 min left.|松盖发至轻盈饱满，按压还有一点回弹。最后 30 分钟预热至 235°C。|軽く覆い、ふっくらと軽くなり少し弾力が残るまで。残り30分で235°Cに予熱。|느슨히 덮고 가볍게 부풀어 탄력이 조금 남을 때까지 기다려요. 30분 남았을 때 235°C로 예열해요.'],
        ['score', 3, 'Make three nearly lengthwise cuts down the center of each stick, about 5 mm deep. Overlap the cuts by a third. Bake immediately.|每根中心沿近乎纵向割三刀，深约 5 毫米，相邻割纹纵向重叠三分之一。立即入炉。|各生地の中央に長さ方向に近い角度で深さ約5 mmの切れ目を3本。長さの3分の1ずつ重ね、すぐ焼く。|가운데에 길이 방향에 가깝게 약 5 mm 깊이로 세 번 칼집을 내요. 길이의 3분의 1씩 겹치고 바로 구워요.'],
        ['bake', 23, 'Bake at 235°C until the ridges are a deep amber and the ends crisp. Check the underside at 20 min.|235°C 烤至割纹边缘深琥珀色、两端酥脆。20 分钟时检查底色。|235°Cでクープの縁が濃い飴色になり両端がカリッとするまで。20分で裏も確認。|235°C에서 칼집 가장자리가 진한 금빛으로 변하고 양끝이 바삭해지게 구워요. 20분에 밑면을 확인해요.']
      ]);

    recipe('rye',
      'Walnut rye|核桃黑麦面包|くるみライ麦パン|호두 호밀빵',
      'Earthy rye and pockets of walnut in a dark, close crumb.|黑麦与糖蜜交织，细密的切面里藏着核桃。|ライ麦とモラセスの香り。きめ細かい生地にくるみが点在。|진한 호밀과 당밀 향에 촘촘한 속 사이로 호두가 씹혀요.',
      '1 loaf · 23 × 12 cm tin|1 条 · 23 × 12 厘米吐司模|1 本・23 × 12 cm の型|1개 · 23 × 12 cm 식빵 틀',
      'Wait at least 4 hours before slicing thinly. Rye firms slowly as it cools. Note the cooling time before changing the water if the knife comes away sticky.|至少放 4 小时再切薄片。黑麦放凉后才会慢慢定形。若粘刀，先记录冷却时间，再考虑改水量。|薄く切るまで最低4時間待つ。ライ麦は冷めながらゆっくり落ち着く。刃に生地がつく場合、水量を変える前に冷却時間を記録。|최소 4시간 기다렸다 얇게 잘라요. 호밀은 식으며 천천히 자리 잡아요. 칼에 묻으면 물을 조절하기 전에 식힌 시간을 기록해요.',
      { bread: 250, rye: 150, water: 292, yeast: 4, salt: 8, molasses: 12, walnuts: 80 }, [
        ['mix', 12, 'Stir molasses into lukewarm water. Mix in the flours, yeast and salt. Beat with a sturdy spoon until cohesive. It will stay sticky. Fold in the walnuts.|糖蜜用微温水化开，加入两种面粉、酵母和盐。用结实的勺搅到成团。面团仍会发黏，最后拌入核桃。|ぬるま湯にモラセスを溶かし、粉2種、イースト、塩を加える。丈夫なへらでまとまるまで混ぜる。べたつきが残ってよい。くるみを混ぜ込む。|미지근한 물에 당밀을 녹이고 두 가지 가루, 이스트, 소금을 넣어요. 튼튼한 주걱으로 한 덩이가 되게 섞어요. 끈적여도 괜찮아요. 호두를 섞어요.'],
        ['bulk', 65, halfUp],
        ['shape', 8, 'Scrape into a lined tin. Press into the corners with a flexible spatula, then smooth the top. Keep stray walnut pieces under the surface.|刮入铺纸模具。用软刮刀压实四角，抹平顶部。露出的核桃压回面团内。|紙を敷いた型に移す。ゴムべらで四隅まで入れ、表面を平らに整える。くるみは表面から出ないよう押し込む。|유산지를 깐 틀에 옮겨요. 고무 주걱으로 모서리를 채우고 윗면을 평평하게 해요. 튀어나온 호두는 안으로 눌러요.'],
        ['proof', 45, 'Cover until the top rounds slightly and tiny pinholes begin to show. Preheat to 210°C with 25 min left. Bake before the surface sinks.|盖好，顶部微微隆起并出现针孔状小气泡即可。最后 25 分钟预热至 210°C。趁表面还没塌陷入炉。|覆って上面がやや丸くなり、小さな穴が出始めるまで。残り25分で210°Cに予熱。表面が沈む前に焼く。|덮고 윗면이 둥글게 솟아 작은 구멍이 생기기 시작할 때까지 기다려요. 25분 남았을 때 210°C로 예열하고 꺼지기 전에 구워요.'],
        ['bake', 45, 'Bake 15 min at 210°C, then 30 min at 190°C. Look for a firm dark crust and sides pulling away from the tin. Unmold onto a rack.|210°C 烤 15 分钟，转 190°C 再烤 30 分钟。表皮深色结实，四壁略离模时取出，脱模放晾架。|210°Cで15分、190°Cで30分焼く。濃い色のしっかりした皮になり、側面が型から離れたら取り出して網にのせる。|210°C에서 15분, 190°C에서 30분 구워요. 껍질이 짙고 단단하며 옆면이 틀에서 떨어지면 꺼내 식힘망에 올려요.']
      ]);

    recipe('ciabatta',
      'Olive ciabatta|橄榄恰巴塔|オリーブのチャバタ|올리브 치아바타',
      'Handle the wet dough gently to keep the wide, irregular holes.|高水量面团轻拿轻放，留住大小不一的气孔。|水分の多い生地をやさしく扱い、不揃いな大きな気泡を残す。|수분 많은 반죽을 부드럽게 다뤄 크고 작은 기공을 살려요.',
      '4 loaves · 30 × 40 cm metal tray|4 个 · 30 × 40 厘米金属烤盘|4 個・30 × 40 cm の金属天板|4개 · 30 × 40 cm 금속 팬',
      'Cool 40 min. If the crumb is damp around the olives, blot them more thoroughly before folding them in next time.|晾 40 分钟。若橄榄周围的面包偏湿，下次拌入前将橄榄表面吸得更干。|40分冷ます。オリーブの周りが湿っていたら、次は折り込む前に水気をよく拭く。|40분 식혀요. 올리브 주위가 축축하다면 다음에는 반죽에 넣기 전에 물기를 더 꼼꼼히 닦아요.',
      { bread: 380, water: 304, yeast: 3, salt: 6, oil: 14, olives: 95 }, [
        ['mix', 15, 'Beat water, flour, yeast and salt together in a wide bowl until smooth and sticky. Fold in half the oil. Halve the olives and blot dry.|宽碗内将水、面粉、酵母、盐拌至光滑黏稠。拌入一半油。橄榄对切，吸干水分。|広いボウルで水、粉、イースト、塩をなめらかで粘りが出るまで混ぜ、油の半量を加える。オリーブは半分に切り水気を拭く。|넓은 볼에 물, 밀가루, 이스트, 소금을 넣고 매끈하고 끈기 있게 섞어요. 기름 절반을 섞어요. 올리브는 반으로 잘라 물기를 닦아요.'],
        ['fold', 80, 'Every 20 min lift the middle until the ends curl under. Turn the bowl 90° and repeat. Scatter olives over the dough before the second set. Cover between the four sets.|每 20 分钟从中间提起面团，让两端卷到底下。转碗 90° 再做一次。第二轮前撒上橄榄。共四轮，间隔时盖好。|20分ごとに中央を持ち上げ、両端を下に巻き込む。ボウルを90°回して繰り返す。2回目の前にオリーブを散らす。計4回、合間は覆う。|20분마다 가운데를 들어 올려 양끝을 밑으로 말아 넣어요. 볼을 90° 돌려 반복해요. 두 번째 시작 전에 올리브를 뿌려요. 총 네 차례 하고 사이에는 덮어요.'],
        ['bulk', 45, 'Rest covered until the dough trembles and large bubbles are visible under the surface. A scraper should lift an elastic sheet.|盖好静置至面团有颤感，表层下可见大气泡。用刮板能提起有弹性的一片。|覆って揺れるほどになり、表面の下に大きな気泡が見えるまで。カードで弾力のある薄い生地をすくえる。|덮고 반죽이 출렁이며 표면 밑에 큰 기포가 보일 때까지 기다려요. 스크래퍼로 들어 올리면 탄력 있게 늘어나요.'],
        ['shape', 10, 'Brush the remaining oil onto baking paper on the tray. Tip the dough onto it. Ease into a rectangle and cut into four with a scraper. Slide apart gently without rounding.|剩下的油抹在盘中烘焙纸上，倒入面团。轻拉成长方形，刮板分四份。轻轻分开，不滚圆。|残りの油を天板のシートに塗り、生地を移す。そっと長方形にしてカードで4分割。丸めずに間隔を空ける。|팬 위 유산지에 남은 기름을 바르고 반죽을 옮겨요. 가볍게 직사각형으로 펴고 스크래퍼로 넷으로 잘라요. 둥글리지 말고 살짝 떼어 놓아요.'],
        ['proof', 35, 'Preheat to 230°C now. Cover lightly until the cut edges round and each piece looks like a small pillow.|现在预热至 230°C。轻盖，等到切边变圆，每块都鼓成小枕头。|すぐ230°Cに予熱。軽く覆って切り口が丸くなり、小さな枕のように膨らむまで待つ。|지금 230°C로 예열해요. 가볍게 덮고 자른 모서리가 둥글어지며 작은 베개처럼 부풀 때까지 기다려요.'],
        ['bake', 24, 'Bake at 230°C until crisp and well browned. Lift a loaf to check for a dry, golden underside.|230°C 烤至表面酥脆上色。拿起一个检查底部，应干爽金黄。|230°Cでカリッと色よく焼く。持ち上げて底が乾き、きつね色になったか確認。|230°C에서 바삭하고 노릇해질 때까지 구워요. 하나를 들어 바닥이 보송하고 노릇한지 확인해요.']
      ]);

    recipe('rolls',
      'Butter dinner rolls|黄油小餐包|バターちぎりパン|버터 모닝빵',
      'Glossy tops and feathery sides that pull apart at the table.|表面油亮，掰开能看到轻软的侧边。|つやつやの表面。食卓でちぎるとふわっと軽い断面が現れる。|윗면은 윤기가 돌고 뜯을 때 옆면은 깃털처럼 가벼워요.',
      '12 rolls · 23 × 30 cm pan|12 个 · 23 × 30 厘米烤盘|12 個・23 × 30 cm の型|12개 · 23 × 30 cm 팬',
      'Let the rolls settle in the pan for 5 min, then lift onto a rack. For more even browning, compare corner and center rolls and note which way the tray faced.|出炉留在盘内 5 分钟再移至晾架。对比角落与中心的上色，记下烤盘方向。|焼き上がりは型で5分休ませ、網へ。隅と中央の焼き色を比べ、型の向きを控えておく。|팬에서 5분 두었다가 식힘망에 옮겨요. 모서리와 중앙의 구움색을 비교하고 팬 방향을 기록해요.',
      { bread: 360, water: 207, egg: 40, yeast: 5, sugar: 25, salt: 6, butter: 40, wash: 10 }, [
        ['knead', 18, 'Set the brushing egg aside in the fridge. Knead the remaining egg with lukewarm water, flour, yeast, salt and sugar. Once stretchy, work in the butter in stages until the dough is satiny.|刷面用蛋液另放冰箱。余下蛋液与微温水、面粉、酵母、盐、糖揉至有延展性，分次揉入黄油至光滑细腻。|塗る卵は冷蔵庫へ。残りの卵をぬるま湯、粉、イースト、塩、砂糖とこねる。伸びが出たらバターを分けて練り込み、きめ細かくなめらかに。|표면에 바를 달걀물은 냉장해요. 나머지 달걀에 미지근한 물, 밀가루, 이스트, 소금, 설탕을 넣고 치대요. 늘어나기 시작하면 버터를 나눠 넣고 매끈하게 만들어요.'],
        ['bulk', 70, double],
        ['shape', 18, 'Divide equally into twelve. Pull the edges of each piece down and pinch underneath. Cup your palm and roll on the bench in small circles. Arrange seam down in three rows of four in a lined pan.|均分十二份。把边缘拉到底部捏紧。手掌拢起，贴着台面小幅画圈滚圆。收口朝下，放在铺纸烤盘里，三排，每排四个。|12等分し、周りを下に引いてつまんで閉じる。手をかぶせて台の上で小さく円を描いて丸める。紙を敷いた型にとじ目を下に4個ずつ3列並べる。|열두 등분하고 가장자리를 아래로 당겨 꼬집어요. 손을 오므려 작업대에서 작게 원을 그리며 둥글려요. 유산지를 깐 팬에 이음새를 아래로 하고 네 개씩 세 줄로 놓아요.'],
        ['proof', 50, 'Cover until the rolls just touch and feel springy. Preheat to 185°C with 25 min left. Gently brush the tops with the reserved egg just before baking.|盖好发至相互轻触，轻按有弹性。最后 25 分钟预热至 185°C。入炉前轻刷预留的蛋液。|覆い、隣同士が触れて弾力が出るまで。残り25分で185°Cに予熱。焼く直前に取り分けた卵をそっと塗る。|덮고 서로 맞닿으며 탄력이 생길 때까지 기다려요. 25분 남았을 때 185°C로 예열하고 굽기 직전에 남겨 둔 달걀물을 살살 발라요.'],
        ['bake', 21, 'Bake at 185°C until golden. Check a center roll at 18 min. It should spring back and the joins should be set.|185°C 烤至金黄。18 分钟时检查中心餐包，轻按回弹，相连处已定形。|185°Cできつね色まで。18分で中央のパンを確認。押して戻り、つなぎ目まで火が通れば完成。|185°C에서 노릇하게 구워요. 18분에 가운데 빵을 확인해요. 눌러서 돌아오고 맞닿은 곳도 익으면 돼요.']
      ]);

    recipe('pita',
      'Pocket pita|口袋皮塔饼|ポケットピタ|주머니 피타',
      'Watch a flat round balloon into a pocket in a very hot oven.|看薄薄的圆饼在高温烤箱里鼓成小口袋。|高温のオーブンで平たい生地がぷくっと膨らむ。|뜨거운 오븐 속에서 납작한 반죽이 주머니처럼 부풀어요.',
      '6 rounds · baking stone or heavy steel tray · 3 batches|6 张 · 烘焙石板或厚钢盘 · 分 3 炉|6 枚・ベーキングストーンまたは厚い鉄板・3 回に分けて焼く|6장 · 베이킹 스톤 또는 두꺼운 철판 · 3회 굽기',
      'Stack inside a clean cloth to stay soft. If only one side balloons, check the thickness across the next round. A thin spot or tear lets steam escape.|用干净布包裹叠放保软。若只有一侧鼓起，检查下一张厚薄是否一致。过薄或破洞都会漏气。|重ねて清潔な布で包み、柔らかさを保つ。片側だけ膨れたら次の生地の厚みを確認。薄い所や傷から蒸気が逃げる。|깨끗한 천으로 감싸 쌓아 두면 부드러워요. 한쪽만 부풀면 다음 반죽 두께가 고른지 봐요. 얇거나 찢어진 곳으로 증기가 새요.',
      { bread: 360, water: 230, yeast: 4, salt: 7, oil: 14 }, [
        ['knead', 12, 'Mix flour, yeast, salt and lukewarm water. Work in the oil and knead to a soft, smooth ball that releases from the bench.|面粉、酵母、盐和微温水混合，揉入油，揉成柔软光滑、不粘台面的面团。|粉、イースト、塩をぬるま湯でまとめる。油を練り込み、台から離れる柔らかくなめらかな生地にこねる。|밀가루, 이스트, 소금에 미지근한 물을 섞어요. 기름을 넣고 작업대에서 잘 떨어지는 부드럽고 매끈한 덩이가 되게 치대요.'],
        ['bulk', 60, double],
        ['divide', 20, 'Start preheating the stone or heavy tray on the middle rack at 250°C. Divide into six equal balls. Cover and rest to relax the dough.|石板或厚钢盘放中层，开始预热至 250°C。均分六份，滚圆，盖好松弛。|中段に石板か厚い鉄板を置き250°Cに予熱を開始。生地を6等分して丸め、覆って休ませる。|중단에 베이킹 스톤이나 두꺼운 철판을 놓고 250°C로 예열을 시작해요. 여섯 등분해 둥글리고 덮어서 쉬게 해요.'],
        ['press', 15, 'Roll each ball evenly to a 16 cm circle, about 4 mm thick. Rotate between strokes. Keep the edges as thick as the middle. Cover each disc as you go.|每份均匀擀成直径 16 厘米、约 4 毫米厚的圆片。边擀边转，边缘和中心一样厚。擀好一张盖一张。|1個ずつ回しながら直径16 cm、厚さ約4 mmの円に均等に伸ばす。縁も中央と同じ厚さに。伸ばした順に覆う。|하나씩 돌려 가며 지름 16 cm, 두께 약 4 mm의 원으로 밀어요. 가장자리도 가운데와 두께를 맞추고 한 장씩 덮어요.'],
        ['proof', 10, 'Keep covered until slightly pillowy. The stone or tray should have had 45 min to heat by now.|盖着等到略微蓬松。此时石板或厚盘应已预热 45 分钟。|覆って少しふっくらさせる。この時点で石板か鉄板の予熱は45分。|덮어 살짝 부풀려요. 이때까지 스톤이나 철판은 45분 동안 예열해요.'],
        ['bake', 18, 'Slide two at a time onto the hot surface with a peel. Bake at 250°C for 4–5 min per batch until inflated and lightly spotted. Give the oven a minute to recover between batches.|用烘焙铲每次送两张到热板上。250°C 每炉烤 4–5 分钟，鼓起并略有焦斑即可。每炉间等 1 分钟让炉温回升。|ピールで熱い板に2枚ずつ移す。250°Cで毎回4〜5分、膨らんで薄い焼き斑がつくまで焼く。次を入れる前に1分待って温度を戻す。|피자로더로 뜨거운 판에 두 장씩 옮겨요. 250°C에서 한 번에 4~5분씩 부풀고 옅은 갈색 반점이 생길 때까지 구워요. 사이마다 1분 기다려 온도를 회복해요.']
      ]);

    recipe('pretzels',
      'Soft pretzels|软式椒盐卷饼|ソフトプレッツェル|소프트 프레첼',
      'A twisted knot, a quick baking soda bath and a salty crackle.|扭个结，在小苏打水里轻烫，撒一层咸脆的粗盐。|くるりと結び、重曹湯にくぐらせて、カリッとした粗塩を振る。|꼬아서 매듭을 짓고 소다 물에 데친 뒤 굵은 소금을 뿌려요.',
      '6 knots · lined tray · separate bath of 30 g baking soda in 1 L water|6 个 · 铺纸烤盘 · 另备烫液，1 升水加 30 克食用小苏打|6 個・紙を敷いた天板・別途、水1 Lに食用重曹30 g|6개 · 유산지를 깐 팬 · 별도로 물 1 L에 식용 베이킹소다 30 g',
      'Cool 10 min. The bath stays in the pot and is excluded from the dough weights. If a knot opens, pinch the ends more firmly against the lower loop next time.|晾 10 分钟。烫液留在锅中，不计入面团重量。若结散开，下次把两端更牢地压在下方圆弧上。|10分冷ます。鍋に残る重曹湯は生地重量に含めない。結び目がほどけたら次は両端を下の輪に強く押しつける。|10분 식혀요. 냄비에 남는 소다 물은 반죽 무게에 포함하지 않아요. 매듭이 풀리면 다음에는 양끝을 아래 고리에 더 단단히 눌러 붙여요.',
      { bread: 400, water: 228, yeast: 5, salt: 7, sugar: 14, butter: 24, coarse: 5 }, [
        ['knead', 15, 'Mix flour, yeast, fine salt, sugar and lukewarm water. Knead in the soft butter. Work until the firm dough is smooth and elastic.|面粉、酵母、细盐、糖和微温水混匀。揉入软化黄油，揉至面团偏硬、光滑有弹性。|粉、イースト、細塩、砂糖をぬるま湯でまとめる。柔らかいバターを加え、硬めでなめらかな弾力のある生地にこねる。|밀가루, 이스트, 고운 소금, 설탕과 미지근한 물을 섞어요. 말랑한 버터를 넣고 단단하고 매끈하며 탄력이 생길 때까지 치대요.'],
        ['bulk', 45, halfUp],
        ['divide', 12, 'Divide into six pieces. Roll each into a short log and rest covered until it stretches easily.|均分六份，搓成短柱，盖好松弛到容易拉长。|6等分して短い棒状にし、覆って伸ばしやすくなるまで休ませる。|여섯 등분해 짧은 막대로 말아요. 덮고 잘 늘어날 때까지 쉬어요.'],
        ['shape', 18, 'Roll each to a 55 cm rope with a plump middle. Form a U. Cross the tips twice and bring them down to meet the curve. Press the tips firmly in place.|搓成长约 55 厘米、中间略粗的长条。摆成 U 形，两端交叉两次，向下折回，牢牢按在圆弧上。|中央が太い長さ55 cmのひもに伸ばす。U字にし、両端を2回交差して手前に折り返す。先端を下のカーブにしっかり押しつける。|가운데가 통통한 길이 55 cm의 끈으로 밀어요. U자로 놓고 양끝을 두 번 교차한 뒤 아래로 접어 곡선 부분에 꾹 눌러 붙여요.'],
        ['proof', 25, 'Let the knots puff slightly. Preheat to 220°C. Separately dissolve 30 g food-grade baking soda in 1 L cold water in a deep stainless pot, then heat to a gentle simmer.|发至略膨胀。预热至 220°C。另用不锈钢深锅，将 30 克食用小苏打溶于 1 升冷水，再加热到微沸。|ひと回り膨らませる。220°Cに予熱。別途ステンレスの深鍋に冷水1 Lを入れ、食用重曹30 gを溶かしてから静かに沸かす。|살짝 부풀리고 220°C로 예열해요. 별도로 깊은 스테인리스 냄비에 찬물 1 L와 식용 베이킹소다 30 g을 넣어 녹이고 약하게 끓여요.'],
        ['bath', 8, 'Use a slotted spoon to dip each knot for 15 seconds per side. Drain, place on the lined tray, sprinkle with coarse salt and slash the thickest part once.|用漏勺逐个下锅，每面烫 15 秒。沥干放回铺纸烤盘，撒粗盐，最粗处划一刀。|穴あきお玉で1個ずつ片面15秒ずつ湯にくぐらせる。湯を切り、紙を敷いた天板に並べ、粗塩を振って太い部分に切れ目を1本入れる。|구멍 국자로 하나씩 한 면에 15초씩 데쳐요. 물기를 빼고 유산지를 깐 팬에 놓아요. 굵은 소금을 뿌리고 가장 두꺼운 부분에 칼집을 한 번 내요.'],
        ['bake', 17, 'Bake at 220°C to a deep chestnut brown. The pale split should open and the base should feel dry.|220°C 烤至深栗色。浅色割口应已张开，底部干爽。|220°Cで濃い栗色になるまで焼く。白い切れ目が開き、底が乾いたら完成。|220°C에서 진한 밤색이 되게 구워요. 밝은 칼집이 벌어지고 바닥이 보송하면 돼요.']
      ]);
    return list;
  };
})();
