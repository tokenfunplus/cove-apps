(() => {
  'use strict';

  const muscles = {
    chest: ['Chest', '胸部'],
    back: ['Back', '背部'],
    shoulders: ['Shoulders', '肩部'],
    biceps: ['Biceps', '肱二头肌'],
    triceps: ['Triceps', '肱三头肌'],
    forearms: ['Forearms', '前臂'],
    abs: ['Core', '核心'],
    quads: ['Quads', '股四头肌'],
    hamstrings: ['Hamstrings', '腘绳肌'],
    glutes: ['Glutes', '臀部'],
    calves: ['Calves', '小腿'],
    other: ['Full body', '全身'],
  };
  const equipment = {
    body: ['Bodyweight', '自重'],
    dumbbell: ['Dumbbells', '哑铃'],
    barbell: ['Barbell', '杠铃'],
    machine: ['Machine', '固定器械'],
    cable: ['Cable', '绳索'],
    band: ['Resistance band', '弹力带'],
    kettlebell: ['Kettlebell', '壶铃'],
    other: ['Other', '其他'],
  };
  const modes = {
    weight: ['Load × reps', '负重 × 次数'],
    body: ['Reps', '自重次数'],
    assisted: ['Assistance × reps', '辅助重量 × 次数'],
    time: ['Duration', '计时'],
    distance: ['Distance & time', '距离和时长'],
  };
  const catalog = new Map();
  function family(muscle, helpers, cue, cueZh, variations) {
    for (const [id, name, zh, equipment, aliases = '', mode] of variations) {
      catalog.set(id, {
        id,
        name,
        zh,
        equipment,
        muscle,
        secondary: helpers ? helpers.split(' ') : [],
        aliases: aliases ? aliases.split('|') : [],
        cue,
        cueZh,
        mode: mode || (['body', 'band'].includes(equipment) ? 'body' : 'weight'),
      });
    }
  }

  family(
    'chest',
    'shoulders triceps',
    'Plant your feet, steady your shoulder blades and lower toward mid-chest. Press up smoothly, wrists above elbows.',
    '双脚踩稳，固定肩胛，向胸部中间下放。手腕对齐手肘，平稳推起。',
    [
      ['bench', 'Barbell bench press', '杠铃卧推', 'barbell', 'bench press|卧推|平板卧推|平板杠铃卧推'],
      ['db-bench', 'Dumbbell bench press', '哑铃卧推', 'dumbbell', 'db bench press|平板哑铃卧推'],
      ['floor-press', 'Dumbbell floor press', '哑铃地板卧推', 'dumbbell'],
      ['smith-bench', 'Smith bench press', '史密斯卧推', 'machine'],
      ['close-db-press', 'Dumbbell squeeze press', '哑铃夹胸推', 'dumbbell'],
      ['decline-bench', 'Decline bench press', '下斜杠铃卧推', 'barbell'],
    ],
  );
  family(
    'chest',
    'shoulders triceps',
    'Set a gentle incline. Keep your back against the pad and press from upper chest over shoulders.',
    '靠背调成小角度上斜，背部贴稳。从上胸位置推至肩膀正上方。',
    [
      ['incline', 'Incline barbell press', '上斜杠铃卧推', 'barbell', '上斜卧推|incline bench press'],
      [
        'db-incline',
        'Incline dumbbell press',
        '上斜哑铃卧推',
        'dumbbell',
        '上斜哑铃推胸|哑铃上斜卧推|incline dumbbell bench press',
      ],
      ['smith-incline', 'Smith incline press', '史密斯上斜卧推', 'machine'],
    ],
  );
  family(
    'chest',
    'triceps shoulders',
    'Start with handles near chest height. Keep your ribs steady, press forward and control the return.',
    '手柄从胸前开始，保持躯干稳定，向前推直手臂，缓慢收回。',
    [
      ['chest-press', 'Machine chest press', '器械推胸', 'machine', '坐姿推胸|推胸|chest press'],
      ['incline-machine', 'Incline machine press', '器械上斜推胸', 'machine'],
      ['cable-press', 'Standing cable press', '站姿绳索推胸', 'cable'],
      ['band-press', 'Band chest press', '弹力带推胸', 'band'],
    ],
  );
  family(
    'chest',
    'shoulders',
    'Keep a soft bend in your elbows. Sweep your arms together in an arc, then open to a comfortable stretch.',
    '手肘微屈，双臂沿弧线合拢，再缓慢打开至舒适幅度。',
    [
      ['fly', 'Dumbbell fly', '哑铃飞鸟', 'dumbbell', '平板飞鸟|dumbbell flye'],
      ['incline-fly', 'Incline dumbbell fly', '上斜哑铃飞鸟', 'dumbbell'],
      ['cable-fly', 'Cable fly', '绳索夹胸', 'cable', '龙门架夹胸|钢线飞鸟|绳索飞鸟|cable crossover'],
      ['low-fly', 'Low-to-high cable fly', '低位绳索夹胸', 'cable'],
      ['high-fly', 'High-to-low cable fly', '高位绳索夹胸', 'cable'],
      ['pec-deck', 'Pec deck', '蝴蝶机夹胸', 'machine', '器械夹胸|machine fly'],
    ],
  );
  family(
    'chest',
    'triceps shoulders abs',
    'Brace your trunk and keep a straight line from shoulders through hips. Lower your chest between your hands and press away.',
    '收紧躯干，肩髋保持一线。胸部向双手之间下沉，再推起身体。',
    [
      ['pushup', 'Push-up', '俯卧撑', 'body', 'push ups|标准俯卧撑'],
      ['knee-pushup', 'Kneeling push-up', '跪姿俯卧撑', 'body'],
      ['incline-pushup', 'Incline push-up', '上斜俯卧撑', 'body'],
      ['decline-pushup', 'Decline push-up', '下斜俯卧撑', 'body'],
      ['wall-pushup', 'Wall push-up', '靠墙俯卧撑', 'body'],
      ['wide-pushup', 'Wide push-up', '宽距俯卧撑', 'body'],
    ],
  );

  family(
    'back',
    'biceps forearms',
    'Start with long arms, draw your elbows down beside your ribs and lower with control.',
    '从手臂伸展开始，手肘向下移至身体两侧，有控制地还原。',
    [
      ['pullup', 'Pull-up', '引体向上', 'body', 'pull ups|正握引体向上|引体'],
      ['chinup', 'Chin-up', '反握引体向上', 'body', 'chin ups'],
      ['neutral-pullup', 'Neutral-grip pull-up', '对握引体向上', 'body'],
      ['assisted-pullup', 'Assisted pull-up', '器械辅助引体', 'machine', '辅助引体向上', 'assisted'],
      ['band-pullup', 'Band-assisted pull-up', '弹力带辅助引体', 'band'],
      ['weighted-pullup', 'Weighted pull-up', '负重引体向上', 'other'],
    ],
  );
  family(
    'back',
    'biceps forearms',
    'Keep your torso tall. Pull to the upper chest by bringing your elbows down, then slowly reach up again.',
    '躯干挺直，手肘向下拉至手柄接近上胸，随后缓慢向上伸展。',
    [
      ['pulldown', 'Lat pulldown', '高位下拉', 'cable', '宽握高位下拉|lat pull down'],
      ['close-pulldown', 'Close-grip pulldown', '窄握下拉', 'cable', '窄握高位下拉'],
      ['reverse-pulldown', 'Underhand pulldown', '反握下拉', 'cable'],
      ['machine-pulldown', 'Machine pulldown', '器械下拉', 'machine'],
      ['one-pulldown', 'Single-arm pulldown', '单臂高位下拉', 'cable'],
      ['band-pulldown', 'Band pulldown', '弹力带下拉', 'band'],
    ],
  );
  family(
    'back',
    'biceps shoulders',
    'Hinge at the hips with your back steady. Draw your elbows back toward the waist, then extend your arms.',
    '屈髋俯身，固定背部。手肘向腰后方拉，再缓慢伸直双臂。',
    [
      ['row', 'Barbell row', '杠铃划船', 'barbell', 'bent over row|俯身杠铃划船'],
      ['db-row', 'Dumbbell row', '哑铃划船', 'dumbbell', '俯身哑铃划船|db row'],
      ['one-row', 'One-arm dumbbell row', '单臂哑铃划船', 'dumbbell', '单手哑铃划船'],
      ['t-row', 'T-bar row', 'T 杠划船', 'barbell'],
      ['kbell-row', 'Kettlebell row', '壶铃划船', 'kettlebell'],
      ['pendlay-row', 'Pendlay row', '潘德雷划船', 'barbell'],
      ['reverse-row', 'Underhand barbell row', '反握杠铃划船', 'barbell'],
    ],
  );
  family(
    'back',
    'biceps shoulders',
    'Hold your torso still. Pull your elbows toward your sides, pause and reach forward slowly.',
    '躯干保持稳定。手肘拉向体侧，停顿片刻，再慢慢向前伸展。',
    [
      ['seated-row', 'Seated cable row', '坐姿绳索划船', 'cable', '坐姿划船|seated row|cable row'],
      ['machine-row', 'Machine row', '器械划船', 'machine', '器械坐姿划船'],
      ['chest-row', 'Chest-supported row', '胸托哑铃划船', 'dumbbell'],
      ['one-cable-row', 'Single-arm cable row', '单臂绳索划船', 'cable'],
      ['band-row', 'Band row', '弹力带划船', 'band'],
      ['inverted-row', 'Inverted row', '反向划船', 'body', '澳式引体'],
    ],
  );
  family(
    'back',
    'triceps',
    'Keep elbows slightly bent and ribs down. Sweep your arms from overhead toward the hips without arching your back.',
    '肘部微屈，收住肋骨。手臂从头顶向髋部方向画弧，保持腰背稳定。',
    [
      ['straight-pull', 'Straight-arm pulldown', '直臂下压', 'cable'],
      ['pullover', 'Dumbbell pullover', '哑铃仰卧上拉', 'dumbbell'],
      ['machine-pullover', 'Machine pullover', '器械上拉', 'machine'],
    ],
  );
  family(
    'back',
    'forearms',
    'Let your arms hang straight. Lift your shoulders toward your ears, pause, then lower without rolling forward.',
    '手臂自然垂直，双肩上提，短暂停顿后直线下放，避免绕肩。',
    [
      ['shrug', 'Dumbbell shrug', '哑铃耸肩', 'dumbbell'],
      ['bb-shrug', 'Barbell shrug', '杠铃耸肩', 'barbell'],
    ],
  );

  family(
    'shoulders',
    'triceps abs',
    'Start with your wrists over your elbows at shoulder level. Press overhead, keeping your ribs stacked over your hips.',
    '从肩部高度开始，手腕对齐手肘。向上推举，保持胸廓和骨盆上下对齐。',
    [
      ['overhead', 'Barbell overhead press', '杠铃推举', 'barbell', 'ohp|overhead press|站姿推举|杠铃肩推'],
      ['db-press', 'Dumbbell shoulder press', '哑铃推举', 'dumbbell', '哑铃肩推|db shoulder press'],
      ['seated-press', 'Seated dumbbell press', '坐姿哑铃推举', 'dumbbell'],
      ['machine-press', 'Machine shoulder press', '器械推肩', 'machine'],
      ['kb-press', 'Kettlebell press', '壶铃推举', 'kettlebell'],
      ['smith-press', 'Smith shoulder press', '史密斯推举', 'machine'],
      ['band-overhead', 'Band overhead press', '弹力带推举', 'band'],
    ],
  );
  family(
    'shoulders',
    'back',
    'Lead with your elbows and raise your arms out to the sides toward shoulder height. Lower without swinging.',
    '手肘带动手臂向两侧抬起，接近肩高后平稳下放，避免借力晃动。',
    [
      ['lateral', 'Dumbbell lateral raise', '哑铃侧平举', 'dumbbell', '侧平举|lateral raise|lateral raises'],
      ['cable-lateral', 'Cable lateral raise', '绳索侧平举', 'cable'],
      ['machine-lateral', 'Machine lateral raise', '器械侧平举', 'machine'],
      ['band-lateral', 'Band lateral raise', '弹力带侧平举', 'band'],
      ['seated-lateral', 'Seated lateral raise', '坐姿哑铃侧平举', 'dumbbell'],
    ],
  );
  family(
    'shoulders',
    'chest',
    'Raise the load in front to a comfortable height near your shoulders. Keep your torso still as you lower.',
    '向前抬至舒适的肩部附近高度，保持躯干稳定并缓慢下放。',
    [
      ['front-raise', 'Dumbbell front raise', '哑铃前平举', 'dumbbell', '前平举'],
      ['plate-raise', 'Plate front raise', '杠铃片前平举', 'other'],
      ['cable-front', 'Cable front raise', '绳索前平举', 'cable'],
    ],
  );
  family(
    'shoulders',
    'back',
    'With elbows slightly bent, spread your arms out and back. Keep your neck relaxed and resist the return.',
    '微屈手肘，双臂向外向后打开。颈部放松，控制回程。',
    [
      ['rear-fly', 'Rear delt fly', '俯身哑铃飞鸟', 'dumbbell', '反向飞鸟|哑铃反向飞鸟'],
      ['reverse-deck', 'Reverse pec deck', '蝴蝶机反向飞鸟', 'machine'],
      ['reverse-cable', 'Reverse cable fly', '绳索反向飞鸟', 'cable'],
      ['band-apart', 'Band pull-apart', '弹力带水平拉开', 'band'],
    ],
  );
  family(
    'shoulders',
    'back biceps',
    'Pull toward eye height, separating your hands. Keep shoulders away from ears and return slowly.',
    '拉至眼睛附近，同时分开双手。保持肩膀远离耳朵，缓慢还原。',
    [
      ['face-pull', 'Face pull', '绳索面拉', 'cable', '面拉'],
      ['band-face-pull', 'Band face pull', '弹力带面拉', 'band'],
    ],
  );
  family(
    'biceps',
    'forearms',
    'Keep your upper arms steady and bend at the elbows. Squeeze at the top, then lower without swinging.',
    '固定上臂，屈肘弯举。顶端停顿收缩，平稳下放，避免摆动。',
    [
      ['curl', 'Dumbbell curl', '哑铃弯举', 'dumbbell', 'biceps curl|bicep curl|弯举'],
      ['bb-curl', 'Barbell curl', '杠铃弯举', 'barbell'],
      ['ez-curl', 'EZ-bar curl', '曲杆弯举', 'barbell'],
      ['hammer', 'Hammer curl', '锤式弯举', 'dumbbell', '哑铃锤式弯举'],
      ['cable-curl', 'Cable curl', '绳索弯举', 'cable'],
      ['preacher', 'Preacher curl', '牧师凳弯举', 'barbell'],
      ['machine-curl', 'Machine curl', '器械弯举', 'machine'],
      ['incline-curl', 'Incline dumbbell curl', '上斜哑铃弯举', 'dumbbell'],
      ['concentration', 'Concentration curl', '集中弯举', 'dumbbell'],
      ['band-curl', 'Band curl', '弹力带弯举', 'band'],
    ],
  );
  family(
    'triceps',
    'forearms',
    'Keep elbows near your sides. Straighten your arms down and let your forearms come back slowly.',
    '手肘贴近身体两侧。向下伸直手臂，再慢慢屈肘还原。',
    [
      ['pushdown', 'Rope pushdown', '绳索下压', 'cable', '三头下压|triceps pushdown|tricep pushdown'],
      ['bar-pushdown', 'Straight-bar pushdown', '直杆下压', 'cable'],
      ['reverse-pushdown', 'Reverse-grip pushdown', '反握下压', 'cable'],
      ['band-pushdown', 'Band pushdown', '弹力带下压', 'band'],
    ],
  );
  family(
    'triceps',
    'shoulders',
    'Hold upper arms steady. Bend at the elbows within a comfortable range, then straighten under control.',
    '保持上臂稳定，在舒适的范围内屈肘，再平稳伸直。',
    [
      ['extension', 'Dumbbell overhead extension', '哑铃颈后臂屈伸', 'dumbbell'],
      ['rope-extension', 'Cable overhead extension', '绳索过顶臂屈伸', 'cable'],
      ['skull-crusher', 'Lying triceps extension', '仰卧杠铃臂屈伸', 'barbell', 'skull crusher'],
      ['kickback', 'Dumbbell triceps kickback', '俯身哑铃臂屈伸', 'dumbbell'],
      ['machine-triceps', 'Machine triceps extension', '器械臂屈伸', 'machine'],
    ],
  );
  family(
    'triceps',
    'chest shoulders',
    'Keep elbows close to your sides and shoulders steady. Lower within a comfortable range and press up.',
    '手肘靠近体侧，保持肩膀稳定。下放至舒适幅度后推起。',
    [
      ['dip', 'Parallel bar dip', '双杠臂屈伸', 'body', 'dips|dip'],
      ['weighted-dip', 'Weighted dip', '负重双杠臂屈伸', 'other'],
      ['assisted-dip', 'Assisted dip', '辅助双杠臂屈伸', 'machine', '', 'assisted'],
      ['close-bench', 'Close-grip bench press', '窄握卧推', 'barbell'],
      ['diamond', 'Diamond push-up', '钻石俯卧撑', 'body'],
    ],
  );
  family(
    'forearms',
    'biceps',
    'Support your forearms and move your hands at the wrists only. Keep each repetition smooth.',
    '固定前臂，只活动手腕。每次都平稳完成。',
    [
      ['wrist', 'Dumbbell wrist curl', '哑铃腕弯举', 'dumbbell'],
      ['wrist-ext', 'Reverse wrist curl', '反向腕弯举', 'dumbbell'],
      ['bar-wrist', 'Barbell wrist curl', '杠铃腕弯举', 'barbell'],
    ],
  );
  family(
    'forearms',
    'abs back',
    'Stand tall, keep a firm grip and breathe steadily. Resist leaning or rocking as you hold the load.',
    '身体直立，握紧器械，保持平稳呼吸。持重时避免侧倾或晃动。',
    [
      ['farmer-hold', 'Farmer hold', '双手静态持握', 'dumbbell', '', 'time'],
      ['suitcase-hold', 'Suitcase hold', '单手静态持握', 'kettlebell', '', 'time'],
    ],
  );
  family(
    'forearms',
    'back',
    'Grip a secure bar. Keep a little shoulder tension, breathe and finish with your feet under control.',
    '握紧稳固的单杠，保持肩部微微发力，平稳呼吸，有控制地落地。',
    [['hang', 'Bar hang', '单杠悬垂', 'body', 'dead hang', 'time']],
  );

  family(
    'quads',
    'glutes abs',
    'Keep your whole foot planted. Bend knees and hips together, tracking your knees over your toes. Push the floor away to rise.',
    '全脚掌踩稳，屈膝屈髋，膝盖朝向脚尖。脚掌推地站起。',
    [
      ['squat', 'Barbell back squat', '杠铃深蹲', 'barbell', '深蹲|back squat|squat|杠铃后蹲'],
      ['front-squat', 'Front squat', '杠铃前蹲', 'barbell', '前蹲'],
      ['goblet', 'Goblet squat', '高脚杯深蹲', 'dumbbell', '杯式深蹲'],
      ['kb-squat', 'Kettlebell goblet squat', '壶铃高脚杯深蹲', 'kettlebell'],
      ['db-squat', 'Dumbbell squat', '哑铃深蹲', 'dumbbell'],
      ['air-squat', 'Bodyweight squat', '徒手深蹲', 'body', '自重深蹲|air squat'],
      ['chair-squat', 'Chair squat', '椅子深蹲', 'body', '坐站'],
      ['smith-squat', 'Smith squat', '史密斯深蹲', 'machine'],
      ['hack', 'Hack squat', '哈克深蹲', 'machine'],
      ['belt-squat', 'Belt squat', '腰带深蹲', 'machine'],
      ['landmine', 'Landmine squat', '地雷管深蹲', 'barbell'],
    ],
  );
  family(
    'quads',
    'glutes hamstrings',
    'Keep your hips and back on the pad. Lower until just before your pelvis tilts, then press through your feet.',
    '臀背贴紧靠垫，屈膝下放至骨盆仍能稳定的位置，再用双脚蹬起。',
    [
      ['leg-press', 'Leg press', '腿举', 'machine', '倒蹬|坐姿腿举'],
      ['one-leg-press', 'Single-leg press', '单腿腿举', 'machine'],
      ['incline-leg', '45° leg press', '45 度倒蹬', 'machine'],
    ],
  );
  family(
    'quads',
    'glutes abs',
    'Use a staggered stance. Keep your front foot flat as you lower your back knee, then drive through the front foot.',
    '双脚前后站立，前脚踩稳。后膝向地面下沉，再用前脚推地起身。',
    [
      ['lunge', 'Forward lunge', '弓步蹲', 'body', '弓箭步|lunges|lunge'],
      ['reverse-lunge', 'Reverse lunge', '后撤弓步蹲', 'body'],
      ['walking-lunge', 'Walking lunge', '行进弓步蹲', 'body'],
      ['db-lunge', 'Dumbbell lunge', '哑铃弓步蹲', 'dumbbell'],
      ['db-reverse', 'Dumbbell reverse lunge', '哑铃后撤弓步蹲', 'dumbbell'],
      ['split', 'Split squat', '分腿蹲', 'body'],
      ['bulgarian', 'Bulgarian split squat', '保加利亚分腿蹲', 'dumbbell', '保加利亚蹲'],
      ['bar-split', 'Barbell split squat', '杠铃分腿蹲', 'barbell'],
    ],
  );
  family(
    'quads',
    'glutes',
    'Place your whole foot on a stable low step. Rise through that foot and control the descent.',
    '单脚完整踩在稳固的低阶上。台上脚发力站起，再缓慢下台。',
    [
      ['stepup', 'Step-up', '台阶上步', 'body', '登阶'],
      ['db-stepup', 'Dumbbell step-up', '哑铃上步', 'dumbbell'],
    ],
  );
  family(
    'quads',
    '',
    'Align your knee with the pivot and keep your hips down. Lift the shin pad and lower it slowly.',
    '膝关节对齐转轴，臀部坐稳。抬起小腿垫，再缓慢下放。',
    [
      ['leg-extension', 'Leg extension', '坐姿腿屈伸', 'machine', '腿屈伸'],
      ['one-extension', 'Single-leg extension', '单腿腿屈伸', 'machine'],
    ],
  );
  family(
    'quads',
    'glutes',
    'Rest your back against the wall. Slide down into a comfortable hold and keep breathing.',
    '背靠墙面，下滑至舒适高度，保持姿势并自然呼吸。',
    [['wall-sit', 'Wall sit', '靠墙静蹲', 'body', '静蹲', 'time']],
  );
  family(
    'hamstrings',
    'glutes back',
    'Soften your knees, push your hips back and keep the weight close. Stop before your back rounds, then stand tall.',
    '膝盖微屈，髋部向后推，负重贴近身体。背部仍能保持平直时就收髋站起。',
    [
      ['rdl', 'Romanian deadlift', '罗马尼亚硬拉', 'barbell', '罗马尼亚式硬拉|罗马硬拉'],
      ['db-rdl', 'Dumbbell Romanian deadlift', '哑铃罗马尼亚硬拉', 'dumbbell', 'db rdl'],
      ['one-rdl', 'Single-leg deadlift', '单腿硬拉', 'dumbbell'],
      ['kb-rdl', 'Kettlebell Romanian deadlift', '壶铃罗马尼亚硬拉', 'kettlebell'],
      ['good-morning', 'Good morning', '早安式体前屈', 'barbell'],
    ],
  );
  family(
    'hamstrings',
    'calves',
    'Hold your pelvis steady. Bend your knees to bring heels toward your hips, then slowly straighten.',
    '骨盆保持稳定。屈膝将脚跟拉向臀部，再缓慢伸直双腿。',
    [
      ['leg-curl', 'Seated leg curl', '坐姿腿弯举', 'machine', '腿弯举|leg curl'],
      ['lying-curl', 'Lying leg curl', '俯卧腿弯举', 'machine'],
      ['standing-curl', 'Standing leg curl', '站姿腿弯举', 'machine'],
      ['band-leg-curl', 'Band leg curl', '弹力带腿弯举', 'band'],
      ['slider-curl', 'Sliding leg curl', '滑动腿弯举', 'body'],
    ],
  );
  family(
    'glutes',
    'hamstrings back quads',
    'Brace with the weight close to your legs. Push through your feet, extending hips and knees together to stand tall.',
    '收紧躯干，重物靠近双腿。双脚蹬地，髋膝同时伸展，直立站稳。',
    [
      ['deadlift', 'Barbell deadlift', '杠铃硬拉', 'barbell', '硬拉|传统硬拉|conventional deadlift|deadlift'],
      ['sumo', 'Sumo deadlift', '相扑硬拉', 'barbell'],
      ['trap', 'Trap bar deadlift', '六角杠硬拉', 'barbell'],
      ['db-deadlift', 'Dumbbell deadlift', '哑铃硬拉', 'dumbbell'],
      ['kb-deadlift', 'Kettlebell deadlift', '壶铃硬拉', 'kettlebell'],
      ['cable-pull', 'Cable pull-through', '绳索拉臀', 'cable'],
    ],
  );
  family(
    'glutes',
    'hamstrings abs',
    'Plant your feet and bring your hips up in line with your torso. Pause without arching the lower back, then descend.',
    '脚掌踩实，抬髋至躯干与大腿成一线，避免腰部过伸。稍停后平稳下放。',
    [
      ['thrust', 'Barbell hip thrust', '杠铃臀推', 'barbell', '臀推|hip thrust'],
      ['db-thrust', 'Dumbbell hip thrust', '哑铃臀推', 'dumbbell'],
      ['machine-thrust', 'Machine hip thrust', '器械臀推', 'machine'],
      ['bridge', 'Glute bridge', '臀桥', 'body'],
      ['one-bridge', 'Single-leg bridge', '单腿臀桥', 'body'],
      ['band-bridge', 'Banded glute bridge', '弹力带臀桥', 'band'],
    ],
  );
  family(
    'glutes',
    'abs',
    'Keep your pelvis steady while moving your thigh out to the side. Resist the return.',
    '保持骨盆稳定，大腿向外侧打开，再控制还原。',
    [
      ['abduction', 'Hip abduction', '坐姿髋外展', 'machine', '髋外展'],
      ['cable-abduction', 'Cable hip abduction', '绳索髋外展', 'cable'],
      ['band-walk', 'Lateral band walk', '弹力带侧走', 'band'],
      ['clam', 'Clamshell', '蚌式开合', 'body'],
      ['side-raise', 'Side-lying leg raise', '侧卧抬腿', 'body'],
    ],
  );
  family(
    'glutes',
    'hamstrings',
    'Extend one hip behind you, keeping your pelvis level and your lower back still. Return slowly.',
    '伸髋向后抬起一条腿，保持骨盆水平，腰部稳定，缓慢还原。',
    [
      ['glute-kick', 'Cable glute kickback', '绳索后踢腿', 'cable'],
      ['donkey', 'Donkey kick', '跪姿后踢腿', 'body'],
    ],
  );
  family(
    'calves',
    '',
    'Press through the balls of your feet and lift your heels. Pause at the top, then lower in control.',
    '前脚掌发力，提起脚跟。顶端停顿后缓慢下放。',
    [
      ['calf', 'Standing calf raise', '站姿提踵', 'machine', '提踵|calf raise'],
      ['seated-calf', 'Seated calf raise', '坐姿提踵', 'machine'],
      ['db-calf', 'Dumbbell calf raise', '哑铃提踵', 'dumbbell'],
      ['body-calf', 'Bodyweight calf raise', '徒手提踵', 'body'],
      ['one-calf', 'Single-leg calf raise', '单腿提踵', 'body'],
    ],
  );
  family(
    'abs',
    'shoulders glutes',
    'Stack shoulders over elbows or wrists. Keep hips in line with your trunk and breathe throughout the hold.',
    '肩膀对齐肘部或手腕，髋部与躯干保持一线，支撑时持续呼吸。',
    [
      ['plank', 'Forearm plank', '平板支撑', 'body', 'plank|平板', 'time'],
      ['high-plank', 'High plank', '直臂平板支撑', 'body', '', 'time'],
      ['side-plank', 'Side plank', '侧平板支撑', 'body', '侧桥', 'time'],
      ['kneeling-plank', 'Kneeling plank', '跪姿平板支撑', 'body', '', 'time'],
    ],
  );
  family(
    'abs',
    '',
    'Exhale as you curl your ribs toward your pelvis. Keep your neck relaxed and unwind slowly.',
    '呼气时肋骨向骨盆靠拢，颈部放松，再慢慢展开身体。',
    [
      ['crunch', 'Crunch', '卷腹', 'body', '仰卧卷腹|crunches'],
      ['situp', 'Sit-up', '仰卧起坐', 'body'],
      ['bicycle', 'Bicycle crunch', '自行车卷腹', 'body', '空中蹬车'],
      ['cable-crunch', 'Cable crunch', '绳索卷腹', 'cable'],
      ['machine-crunch', 'Machine crunch', '器械卷腹', 'machine'],
      ['weighted-crunch', 'Weighted crunch', '负重卷腹', 'other'],
    ],
  );
  family(
    'abs',
    'quads',
    'Keep your torso still. Raise the legs with control, gently curling the pelvis up before lowering.',
    '保持上身稳定，缓慢抬腿并轻轻卷起骨盆，再有控制地下放。',
    [
      ['leg-raise', 'Lying leg raise', '仰卧举腿', 'body', '仰卧抬腿|leg raise'],
      ['hanging-raise', 'Hanging leg raise', '悬垂举腿', 'body'],
      ['knee-raise', 'Hanging knee raise', '悬垂屈膝举腿', 'body'],
      ['reverse-crunch', 'Reverse crunch', '反向卷腹', 'body'],
    ],
  );
  family(
    'abs',
    'glutes shoulders',
    'Brace gently and reach opposite arm and leg away from each other. Keep your trunk steady as you alternate.',
    '轻收腹部，对侧手脚向两端伸展，交替换边时保持躯干稳定。',
    [
      ['dead-bug', 'Dead bug', '死虫式', 'body'],
      ['bird-dog', 'Bird dog', '鸟狗式', 'body'],
    ],
  );
  family(
    'abs',
    'shoulders',
    'Stand side-on to the anchor. Press your hands forward without twisting and draw them back to your chest.',
    '侧对锚点站立，双手从胸前向前伸直，抵抗旋转后收回胸前。',
    [
      ['pallof', 'Pallof press', '绳索抗旋转推', 'cable'],
      ['band-pallof', 'Band Pallof press', '弹力带抗旋转推', 'band'],
    ],
  );
  family(
    'abs',
    'shoulders quads',
    'From a high plank, alternate bringing knees toward your chest. Move at a pace that keeps hips steady.',
    '从直臂平板支撑开始，双膝交替靠近胸部，保持髋部稳定。',
    [['climber', 'Mountain climber', '登山跑', 'body', 'mountain climbers', 'time']],
  );
  family(
    'other',
    'calves quads glutes',
    'Start at an easy pace with relaxed shoulders. Take even strides and build your pace gradually.',
    '放松肩部，轻松起步。保持步幅均匀，逐步调整到适合自己的速度。',
    [
      ['walk', 'Walking', '步行', 'body', 'walk|散步|快走', 'distance'],
      ['run', 'Running', '跑步', 'body', 'run|慢跑|户外跑', 'distance'],
      ['hike', 'Hiking', '徒步', 'body', 'hike|登山', 'distance'],
      ['treadmill', 'Treadmill run', '跑步机跑步', 'machine', '跑步机|treadmill running', 'distance'],
      ['incline-walk', 'Incline walk', '爬坡走', 'machine', '坡度走', 'distance'],
      ['stairs', 'Stair climber', '爬楼机', 'machine', '爬楼梯', 'time'],
      ['elliptical', 'Elliptical', '椭圆机', 'machine', '', 'time'],
    ],
  );
  family(
    'other',
    'quads glutes calves',
    'Set the seat so your knee stays slightly bent at the bottom. Use steady pedal strokes and relaxed hands.',
    '调整座椅，让踏板到最低点时膝盖仍微屈。双手放松，均匀踩踏。',
    [
      ['cycling', 'Cycling', '骑行', 'other', 'bike|自行车', 'distance'],
      ['bike', 'Stationary bike', '健身单车', 'machine', '动感单车|室内骑行', 'time'],
    ],
  );
  family(
    'other',
    'back quads biceps',
    'Push with your legs, open the hips, then draw the handle toward your ribs. Reverse the order to return.',
    '先蹬腿，再伸髋，最后把手柄拉向肋骨。回程按相反顺序进行。',
    [['rowing', 'Rowing machine', '划船机', 'machine', 'rowing', 'distance']],
  );
  family(
    'other',
    'calves shoulders',
    'Keep a soft bend in your knees and land lightly on both feet. Use a rhythm you can maintain.',
    '双膝保持弹性，双脚轻柔落地。保持能持续的节奏。',
    [
      ['jump-rope', 'Jump rope', '跳绳', 'other', 'skipping', 'time'],
      ['jumping-jack', 'Jumping jack', '开合跳', 'body', 'jumping jacks', 'time'],
    ],
  );
  family(
    'other',
    'quads glutes shoulders',
    'Squat to place your hands down. Step back into a plank, step in again and return to standing.',
    '下蹲，双手撑地。依次向后迈步至平板姿势，再收脚站立。',
    [['burpee', 'Step-back burpee', '退步波比', 'body', '波比跳|burpee']],
  );
  family(
    'other',
    'shoulders back',
    'Keep a long body line and use smooth strokes. Breathe at a comfortable rhythm.',
    '身体保持伸展，划水平稳，采用舒适的呼吸节奏。',
    [['swim', 'Swimming', '游泳', 'other', 'swim', 'distance']],
  );

  function localLabel(dictionary, key) {
    const label = Object.hasOwn(dictionary, key) && dictionary[key];
    return label ? SB.t(...label) : key;
  }
  function exercise(id) {
    return catalog.get(id) || SB.get('exercise', id);
  }
  function exName(id) {
    const entry = exercise(id);
    return (SB.zh && entry?.zh) || entry?.name || SB.t('Unknown exercise', '未知动作');
  }
  Object.assign(SB, {
    muscles,
    equipment,
    modes,
    muscleName: (key) => localLabel(muscles, key),
    equipmentName: (key) => localLabel(equipment, key),
    modeName: (key) => localLabel(modes, key),
    exercises: () => [...catalog.values(), ...SB.records('exercise')],
    exercise,
    exName,
  });
})();
