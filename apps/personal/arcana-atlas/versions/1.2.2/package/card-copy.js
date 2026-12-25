(() => {
  "use strict";

  // Entries follow the stable Major Arcana IDs in deck.js.
  const english = [
    ["Beginnings", "A traveler reaches the cliff with a small bag and a dog at their feet. Take a moment to look where you are stepping before you begin.", "If this were a small experiment, what first step would I take?"],
    ["Making", "A cup, sword, wand, and pentacle lie on the table. Putting one tool to use can give that lingering idea a shape.", "Which tool already within reach could help me make a rough draft today?"],
    ["Listening inward", "The priestess sits between two pillars with a scroll tucked into her robes. A little quiet can make a faint thought easier to hear.", "If I set others’ advice aside for a moment, what do I notice first?"],
    ["Nurturing", "Wheat grows beside the Empress. Something already taking root may need a stretch of time and a little patience.", "What does the person or project I am caring for need most right now?"],
    ["Boundaries", "The stone throne supports the Emperor and gives him a place to sit. A clear boundary you can keep may make things easier for everyone.", "Where could I be clearer about what I can take on?"],
    ["Tradition", "Two people listen to an elder. If a familiar rule seems puzzling, ask what problem it was meant to solve.", "Who taught me a practice I still use? What would I ask them now?"],
    ["Choice", "Two people meet in an open landscape. A choice often reveals which people and values you want to care for.", "What does each option protect, and which matters more to me now?"],
    ["Direction", "Two sphinxes face different ways in front of a chariot. When you feel pulled in two directions, choose where this part of the journey is going.", "If I could move one thing forward today, where would I put that energy?"],
    ["Gentleness", "A woman rests her hands lightly by a lion’s mouth. When the pressure rises, a slower response can help you hear each other.", "What could I say more gently while still being honest?"],
    ["Solitude", "A lantern lights a small patch of snow. A quiet moment may show you enough of the path for the next step.", "If I had ten uninterrupted minutes, which thought would I want to finish?"],
    ["Change", "The figures on the rim shift as the wheel turns. A change in circumstances can bring something within reach that was out of reach before.", "What option has a recent change made possible for me?"],
    ["Weighing", "One hand raises a sword while the other holds scales. Give the people involved room to be heard, then weigh the facts.", "What might another person in this situation describe differently?"],
    ["Perspective", "The suspended figure looks calm. Turn a familiar view upside down and a detail you usually miss comes into sight.", "How would I describe this situation if I were observing it from outside?"],
    ["Letting go", "A white horse moves forward as daylight appears between two towers. An ending can be a chance to put one last thing in order and free your hands.", "What has already ended that I would still like to say goodbye to?"],
    ["Balance", "Water flows slowly between two cups. Try shifting a little time or energy from one place to another and notice how the balance changes.", "What could I give a little less time to today, and what would get that time?"],
    ["Loosening ties", "The chains around the two figures hang loosely. A long habit can hide the other choices that are still available.", "What do I often call my only option that might allow one small alternative?"],
    ["Reassessment", "Lightning makes the cracks in the tower visible. When a plan changes suddenly, tend to what matters most now and then inspect its foundations.", "Which assumption did this surprise bring into view?"],
    ["Hope", "Beneath the stars, water returns to the pond and soaks into the earth. Hope can be as small as wanting to tend a plant again tomorrow.", "What small thing am I looking forward to doing tomorrow?"],
    ["Clarity", "A moonlit path runs between two towers. Write down what you have seen and what you are guessing, each in its own place.", "What do I already know, and what could I check next?"],
    ["Joy", "A child holds up a red flag beside a row of sunflowers. Even a small, ordinary joy is worth telling someone about.", "What small thing made me happy recently, and who would I like to tell?"],
    ["Responding", "A trumpet sounds and the figures look up. If an old situation returns, you can answer it with what you have learned since then.", "If I could have that conversation again, how would I start it now?"],
    ["Completion", "A dancer stands inside a closed wreath. When a stretch of a journey ends, take a moment to see what you have finished.", "What deserves to be called complete, and what do I want to take from it?"],
  ];

  const japanese = [
    ["愚者", "始まり", "小さな荷物を持つ旅人が崖のそばに立ち、足元では白い犬が注意を促しています。最初の一歩を踏み出す前に、足元を確かめる時間があります。", "小さな実験だとしたら、私はまず何を試すだろう？"],
    ["魔術師", "手を動かす", "机には杯、剣、杖、金貨が並んでいます。手元の道具を一つ使ってみると、長い間考えていたことが形になり始めます。", "今日、手元の何を使えば試作品を一つ作れるだろう？"],
    ["女教皇", "静かに聴く", "二本の柱の間に座る女教皇は、衣の中に巻物をしまっています。かすかな考えは、少し静かにしていると聞こえやすくなります。", "周りの意見をいったん脇に置くと、私自身はまず何に気づくだろう？"],
    ["女帝", "育む", "女帝のそばで麦の穂が伸びています。育ち始めたことに必要なのは、ひと続きの時間と少しの忍耐かもしれません。", "私が大切に育てている人や物事に、今いちばん必要なものは何だろう？"],
    ["皇帝", "境界", "石の玉座は皇帝をしっかり支え、座る場所も示しています。自分で守れる境界を言葉にすると、関係が少し楽になります。", "どんな小さな場面で、自分が引き受けられる範囲をはっきり伝えたいだろう？"],
    ["教皇", "受け継ぐ", "段の下の人々は、年長者から先人の知恵を聞いています。慣れ親しんだ決まりが、もともと何を解決するためだったのか聞いてみます。", "今も役立つやり方を教えてくれたのは誰だろう。その人にもう一度何を聞きたいだろう？"],
    ["恋人", "選択", "二人が開けた場所で向き合っています。何を選ぶかには、誰を、何を大切にしたいかが表れます。", "それぞれの選択は何を守るだろう。今の私にとってより大切なのはどちらだろう？"],
    ["戦車", "方向", "戦車の前の白と黒のスフィンクスは、別の方向を向いています。気持ちが二つに引かれたら、まずこの区間の行き先を決めます。", "今日一つだけ進められるなら、何に力を使いたいだろう？"],
    ["力", "穏やかさ", "女性はライオンの口元にそっと手を添えています。焦っているときほど声を落とし、ゆっくり答えると、相手の話を聴き取りやすくなります。", "正直さを保ちながら、どんな言葉をもう少し穏やかに伝えたいだろう？"],
    ["隠者", "ひとりの時間", "山頂のランタンは足元の雪だけを照らしています。ひとりで過ごす静かな時間があれば、次の一歩を考えるには十分かもしれません。", "邪魔されない10分があったら、どの考えを最後まで考えてみたいだろう？"],
    ["運命の輪", "変化", "車輪が回ると、縁にいる人々の位置が変わります。周りの状況が変わり、前は届かなかったものが近づくことがあります。", "最近の変化は、これまでなかったどんな選択肢をもたらしただろう？"],
    ["正義", "見極める", "一方の手に剣、もう一方の手に秤を持っています。判断を下す前に、双方の体験を聞き、事実も確かめます。", "もう一人の当事者が語るなら、私と違うのはどの部分だろう？"],
    ["吊るされた男", "視点を変える", "逆さまの人物は片脚を曲げ、穏やかな表情をしています。同じ景色を逆から見ると、普段は見落とす場所が目に入ります。", "少し離れた人の立場なら、この出来事をどう説明するだろう？"],
    ["死神", "手放す", "白い馬が進み、二つの塔の間から朝の光が差します。終わりを迎えた経験を一つずつ片づけると、次のために両手が空きます。", "すでに終わったことの中で、改めてお別れを伝えたいものは何だろう？"],
    ["節制", "調整", "二つの杯の間を水がゆっくり流れています。時間や力を少し移してみて、全体の釣り合いの変化を感じます。", "今日、どの杯から少し分けて、もう一つの杯に注ぎたいだろう？"],
    ["悪魔", "縛りをほどく", "二人をつなぐ鎖は緩く垂れています。長く続いた習慣のせいで見えにくくなった選択肢も、見直すと見つかるかもしれません。", "「これしかない」と思いがちな何に、別のやり方を一つ試せるだろう？"],
    ["塔", "見直す", "稲妻に照らされ、塔の亀裂が見えます。予定が崩れたときは、まず目の前の大切なことに手をつけ、その後で土台を見直せます。", "この予想外の出来事で、見落としていたどんな前提に気づいただろう？"],
    ["星", "希望", "星の下で、水の半分は池に戻り、もう半分は土に注がれます。明日も鉢植えの世話をしたいと思うような、小さなことも希望です。", "明日もできると思うだけで楽しみな、小さなことは何だろう？"],
    ["月", "確かめる", "月明かりの小道が二つの塔の間を抜け、遠くはぼんやりしています。実際に見たことと想像したことを分けて書くと、道が少し見えてきます。", "もう分かっていることは何だろう。あと一つ確かめられることはあるだろうか？"],
    ["太陽", "喜び", "子どもが白い馬に乗って赤い旗を掲げ、背後にはひまわりが咲いています。ささやかな喜びも、言葉にして誰かに伝えられます。", "最近、心からうれしかった小さなことは何だろう。誰に話してみたいだろう？"],
    ["審判", "応える", "ラッパの音に、人々が顔を上げます。同じ場面に再び出会ったら、その後に学んだことを生かして新しい返事ができます。", "あの会話をもう一度できるなら、今の私はどう切り出すだろう？"],
    ["世界", "完了", "花輪が一つの輪を形づくり、その中央に踊り手がいます。一区切りついたら、ここまでの足跡と終えたことを振り返ります。", "どの出来事に区切りをつけられるだろう。ここから何を持っていきたいだろう？"],
  ];

  function inLanguage(card, locale = ArcanaText.language) {
    if (locale === "ja") {
      const [name, keyword, meaning, prompt] = japanese[card.id];
      return { name, keyword, meaning, prompt };
    }
    if (locale === "en") {
      const [keyword, meaning, prompt] = english[card.id];
      return { name: card.en, keyword, meaning, prompt };
    }
    return card;
  }

  function cardsFromSnapshot(content) {
    if (!content) return null;
    const [heading, ...lines] = content.split("\n\n", 4);
    const language = ArcanaText.languages.find(locale => heading.startsWith(ArcanaText.t("brand", {}, locale) + " · "));
    if (!language || lines.length !== 3) return null;
    const cards = ArcanaText.positions(language).map((position, index) => {
      const prefix = position + " · ";
      if (!lines[index].startsWith(prefix)) return null;
      const name = lines[index].slice(prefix.length);
      return window.TAROT_DECK.find(card => inLanguage(card, language).name === name);
    });
    if (cards.some(card => !card) || new Set(cards).size !== 3) return null;
    return { language, cards };
  }

  window.ArcanaCards = { inLanguage, cardsFromSnapshot };
})();
