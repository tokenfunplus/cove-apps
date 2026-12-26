// English keys stay stable across edits, saved aquariums and shared snapshots.
const shoalNames = {
  "Neon tetra": ["霓虹灯鱼", "ネオンテトラ", "네온테트라"],
  Angelfish: ["神仙鱼", "エンゼルフィッシュ", "엔젤피시"],
  Discus: ["七彩神仙鱼", "ディスカス", "디스커스"],
  Clownfish: ["小丑鱼", "クマノミ", "흰동가리"],
  "Blue tang": ["蓝倒吊", "ナンヨウハギ", "블루탱"],
  Koi: ["锦鲤", "錦鯉", "비단잉어"],
  Betta: ["斗鱼", "ベタ", "베타"],
  Guppy: ["孔雀鱼", "グッピー", "구피"],
  "Fancy goldfish": ["观赏金鱼", "金魚", "관상 금붕어"],
  Copperband: ["镊口鱼", "ハシナガチョウチョウウオ", "코퍼밴드"],
  "Moorish idol": ["镰鱼", "ツノダシ", "깃대돔"],
  Mandarinfish: ["花斑连鳍䲗", "ニシキテグリ", "만다린피시"],
};
addTranslations(shoalNames);
for (const [key, [zh, ja, ko]] of Object.entries(shoalNames)) {
  addTranslations({
    [key + " · Tap to release"]: [
      zh + " · 轻点取消跟随",
      ja + " · タップで追跡を終了",
      ko + " · 탭하여 따라가기 종료",
    ],
  });
}
addTranslations({
  "Green haven": ["绿荫水境", "緑の隠れ家", "초록 안식처"],
  "Amber creek": ["琥珀溪", "琥珀の小川", "호박빛 개울"],
  "Stone pass": ["岩间水道", "岩間の流れ", "바위 물길"],
  "Ribbon reef": ["绸带珊瑚礁", "リボンの礁", "리본 산호초"],
  "Lotus pond": ["睡莲池", "睡蓮の池", "수련 연못"],
  "Kelp inlet": ["海藻湾", "海藻の入り江", "다시마 만"],
  "Pearl lagoon": ["珍珠潟湖", "真珠の潟", "진주 석호"],
  "Silk spring": ["丝绸泉", "絹の泉", "비단 샘"],
  Daylight: ["日光", "日中", "한낮"],
  Sunset: ["落日", "夕暮れ", "노을"],
  Moonlight: ["月光", "月明かり", "달빛"],
  Dawn: ["晨曦", "夜明け", "새벽"],
  Actinic: ["荧光蓝", "青色光", "청색광"],
  Mist: ["薄雾", "薄霧", "안개"],
  Anubias: ["水榕", "アヌビアス", "아누비아스"],
  Slate: ["板岩", "粘板岩", "점판암"],
  Bogwood: ["沉木", "流木", "유목"],
  Ribbon: ["苦草", "テープ草", "나사말"],
  Moss: ["莫丝", "ウィローモス", "모스"],
  Ludwigia: ["红柳", "ルドウィジア", "루드위지아"],
  Ochre: ["赭石", "黄土石", "황토석"],
  "Sea fan": ["海扇", "ウミウチワ", "부채산호"],
  Sponge: ["管海绵", "ツツカイメン", "관해면"],
  "Sea arch": ["海蚀拱门", "岩のアーチ", "바위 아치"],
  "Lily pads": ["睡莲叶", "睡蓮の葉", "수련 잎"],
  Kelp: ["海带", "コンブ", "다시마"],
  Anemone: ["海葵", "イソギンチャク", "말미잘"],
  Acropora: ["鹿角珊瑚", "ミドリイシ", "사슴뿔산호"],
  "Giant clam": ["砗磲", "シャコガイ", "대왕조개"],
  "Blue horizon": ["一线蓝光", "青い光の筋", "푸른 빛줄기"],
  "Turn the fish a quarter turn. The bright lateral stripe flashes against a translucent belly.": [
    "把鱼转动四分之一圈，看看半透明腹部上方闪亮的蓝色侧纹。",
    "魚を90度回してみましょう。半透明のおなかの上で、体側の青い筋がきらめきます。",
    "물고기를 90도 돌려 보세요. 반투명한 배 위로 옆구리의 푸른 줄이 반짝여요.",
  ],
  "A vertical sail": ["高高的帆", "縦に広がる帆", "돛처럼 높이"],
  "Look for the long trailing pelvic fins below the body. Compare their motion with the high dorsal fin.": [
    "找找身体下方细长的腹鳍，比较它们和高耸的背鳍摆动时有什么不同。",
    "体の下でたなびく長い腹びれを探し、高く伸びた背びれと動きを比べてみましょう。",
    "몸 아래로 길게 늘어진 배지느러미를 찾아보세요. 높이 솟은 등지느러미와 움직임이 어떻게 다른가요?",
  ],
  "White saddles": ["背上的白带", "背をまたぐ白い帯", "등을 감싼 흰 띠"],
  "The white bands narrow over the back. Watch the orange pectoral fins fan independently.": [
    "白色条带越靠近背部越窄。留意两侧橙色胸鳍各自扇动的节奏。",
    "白い帯は背中に向かって細くなります。左右のオレンジ色の胸びれが別々に動く様子にも注目。",
    "흰 띠는 등 쪽으로 갈수록 좁아져요. 주황색 가슴지느러미가 양쪽에서 따로 움직이는 모습도 살펴보세요.",
  ],
  "A palette in blue": ["蓝色调色板", "青のパレット", "파란 팔레트"],
  "Trace the dark sweep from the eye to the tail. The bright yellow triangle is easiest to see in profile.": [
    "沿着眼睛到尾部的深色弧线看过去。转到侧面，亮黄色的三角形最清晰。",
    "目から尾へ続く濃い色の曲線をたどってみましょう。鮮やかな黄色の三角形は真横からよく見えます。",
    "눈에서 꼬리로 이어지는 짙은 곡선을 따라가 보세요. 밝은 노란색 삼각형은 옆에서 가장 잘 보여요.",
  ],
  "Living contour lines": ["游动的等高线", "泳ぐ等高線", "헤엄치는 등고선"],
  "The fine markings bend around the circular flank. Rotate to see how little width the body has.": [
    "细密的花纹沿着圆形的体侧弯曲。转向正面，看看它的身体有多薄。",
    "丸い体側に沿って細い模様が曲がります。正面に回すと、体の薄さがよく分かります。",
    "둥근 옆구리를 따라 가는 무늬가 휘어져요. 정면으로 돌려 보면 몸이 얼마나 얇은지 알 수 있어요.",
  ],
  "Paint on silk": ["锦上流彩", "絹に描く彩り", "비단 위의 물감"],
  "Look under the chin for the small barbels. Watch the changing reflections across the scales.": [
    "看看下巴旁边的小触须，再观察鳞片上的反光如何变化。",
    "あごの下の短いひげを探して、うろこに映る光の変化を見てみましょう。",
    "턱 아래의 짧은 수염을 찾아보세요. 비늘에 반사되는 빛이 어떻게 바뀌는지도 살펴보세요.",
  ],
  "A train of silk": ["轻纱长尾", "絹の裾", "비단 자락"],
  "Watch the folds in the tail catch the light as they ripple away from the body.": [
    "尾鳍的褶皱从身体向外荡开，看看光如何落在起伏的褶边上。",
    "体から尾の先へ波打つひだに、光が差し込む様子を追ってみましょう。",
    "몸에서 꼬리 끝으로 물결치는 주름 사이로 빛이 스며드는 모습을 지켜보세요.",
  ],
  "A mosaic fan": ["斑斓尾扇", "モザイクの扇", "모자이크 부채"],
  "The tail opens into a spotted fan. Compare its span with the narrow base of the tail.": [
    "尾鳍像带斑点的扇子一样展开。比较扇面的宽度和细窄的尾柄。",
    "斑点のある尾びれが扇のように開きます。細い尾の付け根と幅を比べてみましょう。",
    "점박이 꼬리지느러미가 부채처럼 펼쳐져요. 가느다란 꼬리자루와 너비를 비교해 보세요.",
  ],
  "A double veil": ["双层纱尾", "二重のベール", "겹겹의 베일"],
  "Look from behind to separate the two flowing lobes. Notice the short deep body.": [
    "从背后看清飘动的两瓣尾鳍，再留意短而高的身体。",
    "後ろから見ると、揺れる尾びれが二つに分かれています。短くて体高のある姿にも注目。",
    "뒤에서 보면 물결치는 꼬리의 두 갈래가 보여요. 짧고 높이가 있는 몸통도 살펴보세요.",
  ],
  "Copper stripes": ["铜色条纹", "銅色の縞", "구릿빛 줄무늬"],
  "The long narrow snout and the false eye near the rear make a striking pair.": [
    "头部有细长的吻，靠近尾部还有一枚醒目的假眼斑。",
    "細長い口先と、尾の近くにある目のような斑点の組み合わせが印象的です。",
    "가늘고 긴 주둥이와 꼬리 근처의 눈처럼 생긴 무늬가 눈길을 끌어요.",
  ],
  "A white pennant": ["一面白旗", "白い旗", "하얀 깃발"],
  "Follow the dorsal streamer as it trails behind the striped body.": [
    "顺着条纹鱼身，看看细长的背鳍如何向身后飘动。",
    "縞模様の体の後ろへ長くたなびく背びれを、目で追ってみましょう。",
    "줄무늬 몸 뒤로 길게 나부끼는 등지느러미를 눈으로 따라가 보세요.",
  ],
  "A map in miniature": ["微型地图", "小さな地図", "작은 지도"],
  "Follow the blue borders around patches of orange. The two sides reveal new shapes at each angle.": [
    "沿着橙色斑块周围的蓝边观察。换个角度，鱼身两侧都会显出新的图案。",
    "オレンジ色の斑点を囲む青い縁をたどると、左右で見る角度ごとに違う形が現れます。",
    "주황색 반점을 감싼 파란 테두리를 따라가 보세요. 양쪽 모두 각도에 따라 새로운 무늬가 드러나요.",
  ],
  "Planted river": ["水草河流", "水草の川", "수초가 자라는 강"],
  "Glass-clear water, miniature gardens and ribbons of neon.": [
    "清澈的水中，霓虹灯鱼穿过小小的水下花园。",
    "澄んだ水の中、小さな庭をネオンの帯が横切ります。",
    "맑은 물속 작은 정원 사이로 네온 빛줄기가 흘러요.",
  ],
  "Woodland creek": ["林间小溪", "森の小川", "숲속 개울"],
  "Turn amber water into a lantern for wandering discus.": [
    "琥珀色的水光映亮了缓缓游过的七彩神仙鱼。",
    "琥珀色の水が、ゆったり泳ぐディスカスを照らします。",
    "호박빛 물이 유유히 헤엄치는 디스커스를 비춰요.",
  ],
  "Stone river": ["岩石河床", "岩床の川", "바위가 깔린 강"],
  "Polished slate and a quiet passage for ornamental koi.": [
    "光滑的板岩之间，留出一条让锦鲤悠游的水道。",
    "滑らかな粘板岩の間に、錦鯉が泳ぐ静かな水路が続きます。",
    "매끄러운 점판암 사이로 비단잉어가 헤엄칠 조용한 길이 나 있어요.",
  ],
  "Coral garden": ["珊瑚花园", "サンゴの庭", "산호 정원"],
  "Warm sponges, branching sea fans and pairs of clowns.": [
    "暖色海绵、分枝的海扇，还有成双的小丑鱼。",
    "暖色のカイメンと枝分かれしたウミウチワの間を、クマノミがペアで泳ぎます。",
    "따뜻한 빛깔의 해면과 부채산호 사이로 흰동가리가 짝지어 다녀요.",
  ],
  "Lily pond": ["睡莲水景", "睡蓮の水辺", "수련이 핀 연못"],
  "Sunlit lily pads shelter a slow procession of goldfish.": [
    "金鱼排成一列，从洒满阳光的睡莲叶下慢慢游过。",
    "光を浴びた睡蓮の葉の下を、金魚の列がゆっくり進みます。",
    "햇살이 비치는 수련 잎 아래로 금붕어들이 줄지어 천천히 지나가요.",
  ],
  "Tidal forest": ["潮间藻林", "潮の森", "바닷속 숲"],
  "Follow the streamers among swaying kelp and weathered rock.": [
    "跟着飘带般的背鳍，在摇曳的海带和风化岩间穿行。",
    "揺れるコンブと風化した岩の間で、リボンのような背びれを追ってみましょう。",
    "흔들리는 다시마와 풍화된 바위 사이에서 나부끼는 등지느러미를 따라가 보세요.",
  ],
  "A bright shelf of table corals and iridescent clams.": [
    "桌形珊瑚与闪着虹彩的砗磲，在浅滩上层层铺开。",
    "浅瀬にはテーブル状のサンゴと、虹色に光るシャコガイが広がります。",
    "얕은 바다에 테이블 모양 산호와 무지갯빛 대왕조개가 펼쳐져요.",
  ],
  "Forest spring": ["林中泉水", "森の泉", "숲속 샘"],
  "Fine green stems frame a veil of blue and red.": [
    "纤细的绿茎之间，蓝与红交织成一层轻纱。",
    "細い緑の茎が、青と赤のベールを縁取ります。",
    "가느다란 초록 줄기 사이로 파랑과 빨강이 베일처럼 펼쳐져요.",
  ],
  Scape: ["造景", "レイアウト", "꾸미기"],
  Fish: ["鱼群", "魚", "물고기"],
  Tank: ["鱼缸", "水槽", "수조"],
  Care: ["养护", "お手入れ", "관리"],
  Remove: ["移除", "取り除く", "제거"],
  Done: ["完成", "完了", "완료"],
  "Drag in the water to place. Move down to bring closer.": [
    "在水中拖动来摆放，向下拖可移到近处。",
    "水中でドラッグして配置します。下に動かすと手前に来ます。",
    "물속에서 드래그해 배치하세요. 아래로 끌면 앞으로 다가와요.",
  ],
  Size: ["大小", "大きさ", "크기"],
  Turn: ["旋转", "回転", "회전"],
  Across: ["左右", "左右", "좌우"],
  Depth: ["深度", "奥行き", "깊이"],
  Duplicate: ["复制一份", "複製", "복제"],
  "My aquariums": ["我的鱼缸", "マイ水槽", "내 수조"],
  "Specimens · 27": ["造景素材 · 27", "素材 · 27", "소재 · 27"],
  "All habitats": ["全部水景", "水景一覧", "모든 수경"],
  "My tanks": ["我的鱼缸", "マイ水槽", "내 수조"],
  "All {0}": ["全部 {0} 件", "全{0}点", "전체 {0}개"],
  "Clear scape": ["清空造景", "素材を全削除", "소재 모두 지우기"],
  "{0} swimmers": ["共 {0} 条鱼", "魚 {0} 匹", "물고기 {0}마리"],
  "Tap a specimen to rotate it under three lights. This is a virtual collection.": [
    "轻点鱼种，在三种光线下旋转观察。这是虚拟鱼类图鉴。",
    "魚をタップすると、3種類の照明で回転させて観察できます。バーチャル図鑑です。",
    "물고기를 탭하면 세 가지 조명 아래에서 돌려 볼 수 있어요. 가상 도감입니다.",
  ],
  "Remove {0}": ["减少一条{0}", "{0}を1匹減らす", "{0} 한 마리 줄이기"],
  "Add {0}": ["增加一条{0}", "{0}を1匹増やす", "{0} 한 마리 추가"],
  "The water": ["水体设置", "水の設定", "물 설정"],
  "Tank dimensions": ["鱼缸尺寸", "水槽の寸法", "수조 크기"],
  "{0} L gross": ["总容积 {0} 升", "総容量 {0} L", "총용량 {0} L"],
  "Lighting & water": ["光照与水体", "照明と水", "조명과 물"],
  "Key light": ["主光强度", "主照明", "주 조명"],
  "Light shafts": ["光束", "光の筋", "빛줄기"],
  Caustics: ["水波光斑", "ゆらめく波紋", "물결빛"],
  "Water clarity": ["水体清澈度", "水の透明度", "물 투명도"],
  "Reset lighting": ["重置光照", "照明をリセット", "조명 초기화"],
  Substrate: ["底砂", "底床", "바닥재"],
  River: ["河砂", "川砂", "강모래"],
  Basalt: ["玄武岩", "玄武岩", "현무암"],
  Shell: ["贝壳砂", "貝殻砂", "조개 모래"],
  Atmosphere: ["氛围", "演出", "분위기"],
  "Air on": ["气泡开", "気泡オン", "기포 켬"],
  "Air off": ["气泡关", "気泡オフ", "기포 끔"],
  Resume: ["继续", "再開", "재개"],
  Pause: ["暂停", "一時停止", "일시 정지"],
  Habitats: ["水景", "水景", "수경"],
  "The view adapts to the screen. Dimensions set the working width and gross volume.": [
    "画面会适应屏幕。鱼缸尺寸决定造景宽度和总容积。",
    "画面に合わせて表示します。水槽の寸法で配置できる幅と総容量が決まります。",
    "화면 크기에 맞춰 표시해요. 수조 크기에 따라 배치할 수 있는 폭과 총용량이 정해져요.",
  ],
  "Care journal": ["养护日志", "お手入れ日誌", "관리 일지"],
  Equipment: ["设备", "器具", "장비"],
  "New entry": ["新增记录", "記録を追加", "기록 추가"],
  "Keep notes about your real aquarium here.": [
    "在这里记录真实鱼缸的养护情况。",
    "実際の水槽のお手入れをここに記録できます。",
    "실제 수조의 관리 내용을 여기에 기록하세요.",
  ],
  "Edit entry": ["编辑记录", "記録を編集", "기록 편집"],
  "{0} · Change light": ["{0} · 切换灯光", "{0} · 照明を切り替える", "{0} · 조명 변경"],
  Observe: ["静观", "観賞", "감상"],
  "Return to editing": ["返回编辑", "編集に戻る", "편집으로 돌아가기"],
  Feed: ["喂食", "餌やり", "먹이 주기"],
  "Cycle zoom": ["切换缩放倍率", "表示倍率を切り替える", "확대 배율 변경"],
  "Save picture": ["保存图片", "画像を保存", "사진 저장"],
  "Choose a habitat": ["选择水景", "水景を選択", "수경 선택"],
  "Switch habitats or save your current design first. Dimensions and care notes stay.": [
    "可直接切换水景，也可以先保存当前设计。尺寸和养护记录会保留。",
    "水景を切り替える前に、今のデザインを保存できます。寸法とお手入れ記録は残ります。",
    "수경을 바꾸기 전에 지금 디자인을 저장할 수 있어요. 수조 크기와 관리 기록은 유지돼요.",
  ],
  "Design from photo": ["根据照片设计", "写真から作る", "사진으로 디자인"],
  "Photo & text study": ["参考图文", "写真と文章から", "사진과 글 참고"],
  "Choose a starting scene. This will replace the current fish and scape.": [
    "选择起始水景，应用后将替换当前鱼群和造景。",
    "最初の水景を選びます。適用すると今の魚とレイアウトが置き換わります。",
    "시작할 수경을 고르세요. 적용하면 현재 물고기와 배치가 바뀌어요.",
  ],
  "Proposed stock": ["建议鱼群", "魚の組み合わせ", "추천 물고기"],
  "Apply {0}": ["应用「{0}」", "「{0}」を適用", "‘{0}’ 적용"],
  "This tank supports up to 28 animated fish.": [
    "这个鱼缸最多可放 28 条虚拟鱼。",
    "この水槽にはバーチャルの魚を28匹まで追加できます。",
    "이 수조에는 가상 물고기를 28마리까지 넣을 수 있어요.",
  ],
  "{0} added": ["已添加{0}", "{0}を追加しました", "{0} 추가 완료"],
  "Give the tank a name of 1 to 48 characters.": [
    "请为鱼缸取一个 1 至 48 个字符的名称。",
    "水槽名は1〜48文字で入力してください。",
    "수조 이름을 1~48자로 입력하세요.",
  ],
  "Your shelf holds ten tanks. Remove a copy first.": [
    "最多保存 10 个鱼缸，请先移除一份存档。",
    "保存できる水槽は10個までです。先に保存済みの水槽を1つ削除してください。",
    "수조는 10개까지 저장할 수 있어요. 저장된 수조 하나를 먼저 삭제하세요.",
  ],
  "Remove saved tank?": ["移除已保存的鱼缸？", "保存した水槽を削除しますか？", "저장된 수조를 삭제할까요?"],
  "Remove {0} from your shelf? Your current aquarium stays.": [
    "要移除「{0}」吗？当前鱼缸不受影响。",
    "「{0}」を削除しますか？今の水槽はそのまま残ります。",
    "‘{0}’ 항목을 삭제할까요? 현재 수조는 그대로 유지돼요.",
  ],
  "Tap a fish to follow · Tap open water to feed": [
    "轻点鱼开始跟随 · 轻点空白水域喂食",
    "魚をタップして追跡 · 水をタップして餌やり",
    "물고기를 탭해 따라가기 · 빈 물을 탭해 먹이 주기",
  ],
  "Wide view": ["全景", "全体表示", "전체 보기"],
  "{0}% · Drag open water to pan": [
    "{0}% · 在空白水域拖动平移",
    "{0}% · 水中の空いた場所をドラッグして移動",
    "{0}% · 빈 곳을 드래그해 시점 이동",
  ],
  "In the tank": ["缸内素材", "水槽内の素材", "수조 안의 소재"],
  "Tap a specimen to add it.": [
    "轻点素材即可添加。",
    "素材をタップして追加します。",
    "소재를 탭해 추가하세요.",
  ],
  "Export project": ["导出项目", "プロジェクトを書き出す", "프로젝트 내보내기"],
  "Suggest three compositional adjustments to this virtual aquarium. Do not give real animal care instructions.":
    [
      "请用简体中文，为这个虚拟鱼缸的构图提出三条调整建议。请勿提供真实动物的饲养指导。",
      "この仮想水槽の構図を整える案を日本語で3つ提案してください。実際の動物の飼育については助言しないでください。",
      "이 가상 수조의 구도를 개선할 방법 세 가지를 한국어로 제안해 주세요. 실제 동물 사육에 대한 지침은 제공하지 마세요.",
    ],
  "Describe the main aquascape layout in one sentence. Begin with the nearest of PLANTED, CREEK, STONE, REEF.":
    [
      "请用一句简体中文描述水景的主要布局。开头保留最贴切的英文标签 PLANTED、CREEK、STONE 或 REEF。",
      "水景の主な配置を日本語の一文で説明し、冒頭に最も近い英語のタグ PLANTED、CREEK、STONE、REEF のいずれかを付けてください。",
      "수경의 주요 배치를 한국어 한 문장으로 설명하세요. 가장 어울리는 영문 태그 PLANTED, CREEK, STONE, REEF 중 하나를 맨 앞에 붙여 주세요.",
    ],
  "Open on Mac to select an image.": [
    "请在 Mac 上打开以选择图片。",
    "画像を選ぶにはMacで開いてください。",
    "이미지를 선택하려면 Mac에서 여세요.",
  ],
  "Outside measurements in centimeters.": [
    "请填写鱼缸外部尺寸，单位为厘米。",
    "水槽の外寸をセンチメートルで入力してください。",
    "수조 바깥 치수를 센티미터로 입력하세요.",
  ],
  Length: ["长度", "幅", "가로"],
  Height: ["高度", "高さ", "높이"],
  "Set dimensions": ["应用尺寸", "寸法を適用", "크기 적용"],
  "Filters, lights and supplies": ["过滤器、灯具和耗材", "フィルター、照明、消耗品", "여과기, 조명, 소모품"],
  "LED bar · spare pads": ["LED 灯条 · 备用滤棉", "LEDライト · 交換用マット", "LED 조명 · 여분의 필터 패드"],
  "Save equipment": ["保存设备", "器具を保存", "장비 저장"],
  "Edit care entry": ["编辑养护记录", "お手入れ記録を編集", "관리 기록 편집"],
  "New care entry": ["新增养护记录", "お手入れを記録", "새 관리 기록"],
  Date: ["日期", "日付", "날짜"],
  "Task and observation": ["操作与观察", "作業と観察メモ", "작업과 관찰 내용"],
  "Trim, filter clean, water test…": [
    "修剪水草、清洗过滤器、检测水质…",
    "水草の手入れ、フィルター掃除、水質検査など",
    "수초 다듬기, 여과기 청소, 수질 검사 등",
  ],
  "Save entry": ["保存记录", "記録を保存", "기록 저장"],
  Delete: ["删除", "削除", "삭제"],
  "Clear all planting?": ["清空全部造景？", "素材をすべて削除しますか？", "모든 소재를 지울까요?"],
  "The fish, equipment and log will stay.": [
    "鱼群、设备和养护记录会保留。",
    "魚、器具、日誌は残ります。",
    "물고기와 장비, 일지는 유지돼요.",
  ],
  "Remove a specimen first. The limit is 100.": [
    "最多摆放 100 件素材，请先移除一件。",
    "素材は100点までです。先に1点取り除いてください。",
    "소재는 100개까지 배치할 수 있어요. 먼저 하나를 지워 주세요.",
  ],
  "Keep equipment notes under 2,000 characters.": [
    "设备备注最多 2,000 个字符。",
    "器具のメモは2,000文字以内で入力してください。",
    "장비 메모는 2,000자 이내로 작성하세요.",
  ],
  "Enter a date as YYYY-MM-DD and a note.": [
    "请输入 YYYY-MM-DD 格式的日期并填写记录。",
    "日付をYYYY-MM-DD形式で入力し、メモを記入してください。",
    "날짜를 YYYY-MM-DD 형식으로 입력하고 내용을 작성하세요.",
  ],
  "This replaces the scape, fish and light. Your care log and dimensions stay.": [
    "这会替换造景、鱼群与灯光，保留养护日志和尺寸。",
    "レイアウト、魚、照明が置き換わります。日誌と寸法は残ります。",
    "배치, 물고기, 조명이 바뀌어요. 관리 일지와 수조 크기는 유지돼요.",
  ],
  "Use habitat": ["使用水景", "水景を適用", "수경 적용"],
  "Save mine first": ["先保存当前鱼缸", "先に保存", "현재 수조 먼저 저장"],
  "Save a copy of this scape, its swimmers and light settings. The journal stays shared across tanks.": [
    "保存当前造景、鱼群和光照设置的副本。所有鱼缸共用一本养护日志。",
    "レイアウト、魚、照明設定を保存します。お手入れ日誌はすべての水槽で共通です。",
    "현재 배치와 물고기, 조명 설정을 복사해 저장해요. 관리 일지는 모든 수조가 공유해요.",
  ],
  "Tank name": ["鱼缸名称", "水槽名", "수조 이름"],
  "Save current tank": ["保存当前鱼缸", "今の水槽を保存", "현재 수조 저장"],
  "Open saved tank": ["打开已保存的鱼缸", "保存済みの水槽を開く", "저장된 수조 열기"],
  "Delete saved tank": ["删除已保存的鱼缸", "保存済みの水槽を削除", "저장된 수조 삭제"],
  "SPECIMEN {0} / 24": ["图鉴 {0} / 24", "図鑑 {0} / 24", "도감 {0} / 24"],
  "Change study light": ["切换观察灯光", "観察用の照明を変更", "관찰 조명 변경"],
  "Drag to rotate": ["拖动旋转", "ドラッグして回転", "드래그해 회전"],
  "Previous species": ["上一种鱼", "前の魚", "이전 어종"],
  "Next species": ["下一种鱼", "次の魚", "다음 어종"],
  "Add to tank": ["放入鱼缸", "水槽に追加", "수조에 추가"],
  "Tank full": ["鱼缸已满", "水槽がいっぱいです", "수조가 가득 찼어요"],
  "Fish list": ["鱼种列表", "魚の一覧", "어종 목록"],
  "Virtual stock": ["虚拟鱼群", "バーチャルの魚", "가상 물고기"],
  none: ["无", "なし", "없음"],
  empty: ["空", "なし", "비어 있음"],
  "Care entries": ["养护记录数", "お手入れ記録数", "관리 기록 수"],
  "{0} {1}": ["{1} × {0}", "{1} × {0}", "{1} × {0}"],
});
const reserveCopy = {
  "Bamboo reach": ["竹影长汀", "竹の水辺", "대숲 물가"],
  "Amphora bay": ["沉陶海湾", "壺の入り江", "항아리 만"],
  "Blue grotto": ["幽蓝洞窟", "青の洞窟", "푸른 동굴"],
  "Prism pools": ["晶莹浅滩", "水晶の浅瀬", "수정 여울"],
  "Flooded grove": ["水下竹林", "水中の竹林", "물속 대숲"],
  "Sunken pottery": ["沉没的陶器", "沈んだ陶器", "가라앉은 토기"],
  "Volcanic shelf": ["火山岩台地", "火山岩の棚", "화산암 대지"],
  "Quartz garden": ["水晶花园", "水晶の庭", "수정 정원"],
  "A golden arowana patrols the stems above a weathered stone lantern.": [
    "金龙鱼在斑驳石灯上方穿过竹影。",
    "古びた石灯籠の上を金色のアロワナが巡ります。",
    "낡은 석등 위 대숲을 황금 아로와나가 헤엄칩니다.",
  ],
  "An old clay vessel sits among the corals. Look for rays gliding across the white sand.": [
    "陶罐斜卧在珊瑚间，留意滑过白沙的鳐鱼。",
    "サンゴの間の壺と、白い砂を滑るエイを探しましょう。",
    "산호 사이에 놓인 토기와 흰 모래 위를 나는 가오리를 찾아보세요.",
  ],
  "Stripes and spines appear in pools of blue light around the volcanic arch.": [
    "蓝光穿过岩洞，照亮条纹与鳍棘。",
    "火山岩の洞窟に差す青い光が縞とひれを照らします。",
    "동굴 사이의 푸른 빛이 줄무늬와 지느러미를 비춥니다.",
  ],
  "Little schools move between crystal outcrops. Try rose quartz under the ice light.": [
    "小鱼成群穿过晶簇。试试冰光下的粉晶底床。",
    "水晶の間を泳ぐ群れを氷色の光で眺めてみましょう。",
    "수정 사이로 작은 물고기들이 지나갑니다. 얼음빛 아래 장미 수정을 살펴보세요.",
  ],
  Lionfish: ["狮子鱼", "ミノカサゴ", "쏠배감펭"],
  "Regal angelfish": ["皇帝神仙鱼", "ニシキヤッコ", "리갈 엔젤피시"],
  "Blue-spotted ray": ["蓝斑鳐", "ルリホシエイ", "푸른점가오리"],
  "Zebra danio": ["斑马鱼", "ゼブラダニオ", "제브라다니오"],
  "Blue ram": ["荷兰凤凰", "ラミレジィ", "블루 램"],
  "Golden arowana": ["金龙鱼", "ゴールデンアロワナ", "골든 아로와나"],
  "A fan of quills": ["如羽似扇", "羽根の扇", "깃털 부채"],
  "View from above to see the pectoral fans open on either side of the striped body.": [
    "从上方看，扇形胸鳍在条纹两侧张开。",
    "上から眺めると縞模様の両側に胸びれが広がります。",
    "위에서 줄무늬 양옆으로 펼쳐지는 가슴지느러미를 보세요.",
  ],
  "Painted ribbons": ["彩带", "彩りの帯", "색색의 리본"],
  "Follow the white arcs as they curve toward the back of the blue and yellow flank.": [
    "沿着蓝黄色鱼身，寻找朝背后弯曲的白色弧线。",
    "青と黄の体を後ろへ曲がる白い弧をたどります。",
    "파란색과 노란색 옆구리를 따라 뒤로 휘는 흰 선을 관찰하세요.",
  ],
  "Flight over sand": ["掠沙而过", "砂の上の飛行", "모래 위의 비행"],
  "Look down across the blue spots and follow the rippling edges of the disc.": [
    "俯视背部的蓝斑，追踪身体边缘波浪般的起伏。",
    "青い斑点を上から見て、円盤の縁の波打ちをたどります。",
    "등의 푸른 반점과 물결치는 몸의 가장자리를 살펴보세요.",
  ],
  "Lines in motion": ["流动的条纹", "泳ぐ縞模様", "흐르는 줄무늬"],
  "Watch the parallel stripes turn and flash as this small swimmer changes direction.": [
    "转向时，平行条纹随鱼身闪动。",
    "方向を変えるたび、平行な縞がきらめきます。",
    "방향을 바꿀 때 반짝이는 평행 줄무늬를 보세요.",
  ],
  "Flecks of light": ["点点荧光", "光の粒", "빛의 조각"],
  "Turn the flank toward the light to pick out blue points alongside the dark markings.": [
    "将鱼身转向光源，看看深色斑纹旁的蓝色光点。",
    "体を光に向けて、濃い模様の横にある青い点を探しましょう。",
    "옆구리를 빛으로 돌려 짙은 무늬 옆의 푸른 점을 찾아보세요.",
  ],
  "Liquid gold": ["流金", "流れる黄金", "흐르는 황금"],
  "Rotate this long surface swimmer to catch the sheen on the rows of large scales.": [
    "转动这条在水上层巡游的长鱼，观察成排大鳞的光泽。",
    "水面を泳ぐ魚を回して、大きな鱗の列に光を当てましょう。",
    "수면을 헤엄치는 긴 몸을 돌려 커다란 비늘의 광택을 관찰하세요.",
  ],
  "All fish": ["全部", "すべて", "전체"],
  "In tank": ["缸内", "水槽内", "어항 속"],
  Freshwater: ["淡水", "淡水", "민물"],
  Marine: ["海水", "海水", "바다"],
  "No swimmers here yet.": ["鱼缸里还没有鱼。", "まだ魚がいません。", "아직 물고기가 없습니다."],
  Honey: ["蜜光", "蜂蜜色", "꿀빛"],
  Lagoon: ["深海蓝", "深い青", "깊은 바다"],
  Ice: ["冰光", "氷色", "얼음빛"],
  "Day cycle": ["昼夜循环", "昼夜の循環", "낮과 밤"],
  "Day cycle on": ["循环中", "循環中", "순환 중"],
  "Sea sparks": ["夜光浮游", "夜光虫", "야광 플랑크톤"],
  "A day in 90 seconds. Pick a light to stop the cycle.": [
    "90 秒度过一天。选择灯光即可结束循环。",
    "90秒で一日。照明を選ぶと停止します。",
    "90초마다 하루가 지나갑니다. 조명을 고르면 멈춥니다.",
  ],
  Bamboo: ["竹丛", "竹林", "대나무"],
  Cave: ["岩洞", "岩穴", "동굴"],
  Amethyst: ["紫晶簇", "紫水晶", "자수정"],
  "Brain coral": ["脑珊瑚", "ノウサンゴ", "뇌산호"],
  "Stone lantern": ["石灯", "石灯籠", "석등"],
  Amphora: ["双耳陶罐", "陶器の壺", "항아리"],
  "Rose quartz": ["粉晶", "紅水晶", "장미 수정"],
};
addTranslations(reserveCopy);
for (const k of [
  "Lionfish",
  "Regal angelfish",
  "Blue-spotted ray",
  "Zebra danio",
  "Blue ram",
  "Golden arowana",
]) {
  const [z, j, o] = reserveCopy[k];
  addTranslations({
    [k + " · Tap to release"]: [
      z + " · 轻点取消跟随",
      j + " · タップで追跡を終了",
      o + " · 탭하여 따라가기 종료",
    ],
  });
}
const pelagicText = Object.fromEntries(
  `
Seahorse|海马|タツノオトシゴ|해마
Moon jelly|海月水母|ミズクラゲ|보름달물해파리
Banggai cardinalfish|邦盖天竺鲷|プテラポゴン・カウデルニィ|방가이 카디널피시
Emperor angelfish|皇帝神仙鱼|タテジマキンチャクダイ|황제엔젤피시
Boeseman’s rainbowfish|波氏彩虹鱼|ボーズマンレインボー|보에세마니 레인보우
Panda cory|熊猫鼠鱼|コリドラス・パンダ|판다 코리도라스
A small anchor|小小的锚|小さな錨|작은 닻
Pulses of light|光的脉动|光の鼓動|빛의 맥박
Stars on black|黑缎上的星点|黒地の星々|검은 바탕에 뜬 별
An indigo mask|靛蓝眼罩|藍色のマスク|쪽빛 가면
Two halves|一身双色|二つの色|두 가지 빛깔
A sandy trail|细沙上的足迹|砂の上の道|모래 위의 자취
Look between the bony rings. A tiny dorsal fin flutters as the tail curls inward.|留意骨环间的小背鳍，尾巴向内卷曲时，它仍在轻颤。|尾が巻いたとき、骨の輪の間で小さな背びれが震える様子を見てみましょう。|꼬리가 말릴 때 뼈 고리 사이에서 작은 등지느러미가 떨리는 모습을 살펴보세요.
Follow the ripples from the center of the bell to the long, soft arms below.|从伞盖中心向外，追踪波纹与下方柔软的口腕。|傘の中心から下に伸びる柔らかい口腕まで、波を追ってみましょう。|갓의 중심에서 아래로 늘어진 부드러운 입다리까지 물결을 따라가 보세요.
Look for white pearls on the dark fin rays. These little swimmers hover together.|看暗色鳍条上的白色珠点。它们喜欢聚在一起悬停。|群れで漂う魚の黒いひれに、真珠のような白い点を探してみましょう。|함께 떠 있는 물고기의 어두운 지느러미에서 진주 같은 흰 반점을 찾아보세요.
Follow the yellow ribbons toward the eye. A dark mask breaks the pattern at the head.|沿着黄色条纹看向眼睛，留意头部打断条纹的深色眼罩。|黄色い縞を目の方へたどると、頭の黒いマスクで模様が途切れます。|노란 줄무늬를 따라가면 머리의 짙은 눈가 무늬와 만납니다.
Turn the fish to see cool blue scales give way to a warm orange tail.|转动鱼身，观察冷蓝鳞片怎样过渡到暖橙色的尾部。|魚を回して、青い鱗が尾に向かって橙色に変わる様子を観察しましょう。|몸을 돌리면 푸른 비늘이 꼬리 쪽에서 따뜻한 주황색으로 바뀌어요.
Look for the tiny barbels as this little catfish scoots along the bottom.|它贴着沙底快游时，找一找嘴边细小的触须。|底をすばやく泳ぐとき、口元の小さなひげを探しましょう。|바닥을 재빠르게 헤엄칠 때 입가의 작은 수염을 찾아보세요.
Wreck bay|沉船湾|沈船の入り江|난파선 만
Moon nursery|水母星海|クラゲの星空|해파리의 별바다
Lily creek|睡莲溪谷|睡蓮の小川|수련 개울
Sunken court|水下庭院|水底の中庭|물속 정원
The lost ship|消失的帆船|消えた帆船|사라진 범선
A moonlit drift|月下漂游|月明かりの漂流|달빛 유영
A flooded garden|水中花园|水の庭|물의 정원
An underwater court|遗迹之间|遺跡の間で|유적 사이
Look past the cardinalfish to find a broken mast among the scarlet corals.|越过天竺鲷，在红珊瑚间寻找折断的桅杆。|魚の向こう、赤いサンゴの間に折れた帆柱を探しましょう。|물고기 너머 붉은 산호 사이로 부러진 돛대를 찾아보세요.
Slow pulses of translucent bells above a bed of basalt and glowing plankton.|半透明的伞盖在玄武岩和发光浮游生物上方缓缓舒展。|玄武岩と光るプランクトンの上で、半透明の傘がゆっくり開きます。|현무암과 빛나는 플랑크톤 위에서 반투명한 갓이 천천히 펼쳐집니다.
Follow the rainbowfish beneath a canopy of water lilies. Search the gravel for a panda cory.|跟随彩虹鱼游过睡莲下方，在碎石中寻找熊猫鼠鱼。|睡蓮の下でレインボーフィッシュを追い、小石の間にパンダを探しましょう。|수련 아래의 무지개물고기를 따라가며 자갈 사이의 판다 코리를 찾아보세요.
Find the tiny seahorses floating between carved stone pillars.|在雕花石柱之间，寻找随水漂浮的小海马。|彫刻のある石柱の間に漂う小さなタツノオトシゴを探しましょう。|조각된 석주 사이에 떠 있는 작은 해마를 찾아보세요.
Shipwreck|沉船|沈船|난파선
Pillar|古石柱|石柱|석주
Water lily|睡莲|睡蓮|수련
Sword plant|皇冠草|アマゾンソード|아마존 소드
Sea whip|柳珊瑚|ヤギサンゴ|바다채찍
Barrel sponge|桶海绵|樽カイメン|항아리해면
Sea glass|海玻璃|海のガラス|바다 유리
Midnight|午夜|真夜中|한밤
Apricot|杏霞|杏色|살구빛
Beyond the glass|缸外远景|水槽の奥|수조 배경
Open water|开阔水域|水中|트인 물
Rock shelf|岩台|岩棚|암반
Pinnacles|石峰|岩峰|바위 봉우리
Roots|树根|木の根|뿌리
Grotto|岩窟|岩窟|동굴
Backdrop depth|远景浓度|背景の濃さ|배경 농도
Close look|近看|拡大|확대
New arrivals|新成员|新しい仲間|새 친구
`
    .trim()
    .split("\n")
    .map((r) => {
      let [k, ...v] = r.split("|");
      return [k, v];
    }),
);
addTranslations(pelagicText);
for (const [key, [zh, ja, ko]] of Object.entries(pelagicText).slice(0, 6))
  addTranslations({
    [key + " · Tap to release"]: [
      zh + " · 轻点取消跟随",
      ja + " · タップで追跡を終了",
      ko + " · 탭하여 따라가기 종료",
    ],
  });
addTranslations({
  "Dive in": ["入缸", "水中へ", "입수"],
  "Leave the water": ["退出鱼缸", "水槽から出る", "수조에서 나가기"],
  "Whose eyes?": ["选一条鱼，和它一起游", "どの子と泳ぐ？", "누구와 함께 헤엄칠까요?"],
  "Tap a swimmer in the water or choose below.": [
    "直接点水里的鱼，或从下方选择。",
    "水槽の生き物をタップするか、下の一覧から選べます。",
    "수조 속 생물을 누르거나 아래에서 선택하세요.",
  ],
  "Fish view": ["鱼的视角", "魚の目線", "물고기 시점"],
  "Choose another swimmer": ["重新选择", "選び直す", "다시 선택"],
  "Previous swimmer": ["上一条", "前の生き物", "이전 생물"],
  "Next swimmer": ["下一条", "次の生き物", "다음 생물"],
  "Look ahead": ["回到正前方", "正面を向く", "정면 보기"],
  "Drag to look around · Tap to hide controls": [
    "拖动环顾 · 轻点隐藏或显示控件",
    "ドラッグで見回す · タップで操作表示を切り替え",
    "드래그로 둘러보기 · 탭으로 메뉴 숨기기",
  ],
  "Add a swimmer in Fish to start a dive.": [
    "先到「鱼群」添加一条鱼，就能入缸同游了。",
    "まず「魚」で生き物を追加してください。",
    "먼저 물고기 탭에서 생물을 추가하세요.",
  ],
});
