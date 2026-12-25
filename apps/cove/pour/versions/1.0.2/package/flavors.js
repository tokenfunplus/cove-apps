"use strict";

globalThis.PourFlavors = (() => {
  // Keep aroma tags such as Citrus and Honey distinct from acidity and sweetness.
  const tastes = {
    balanced: /\b(?:balanced|good balance)\b|バランス|平衡|均衡/,
    sweet: /\b(?:sweet|sweetness)\b|甘|甜|回甘/,
    bright: /\b(?:bright|brightness)\b|明るい|明亮|明快/,
    floral: /\b(?:floral|flowery|jasmine)\b|フローラル|花の香|ジャスミン|花香|茉莉/,
    rich: /\b(?:rich|full[ -]bodied|full body)\b|コク|濃厚|醇厚|浓厚|厚实|饱满/,
    clean: /\bclean\b|すっきり|クリーン|干净|清爽|清透/,
  };
  const issues = {
    sour: /\b(?:sour|sourness|too acidic|overly acidic|too much acidity)\b|(?:[偏过太很发尖略]|有点|过于)酸|酸[涩得]|酸[味度感质]?(?:过重|太重|过高|太强|刺鼻)|酸っぱ|酸味が強|^酸$/,
    bitter: /\b(?:bitter|bitterness)\b|苦涩?/,
    dry: /\b(?:astringent|astringency|dryness|drying|dry)\b(?![ -](?:process|grounds|aroma|beans|bed|fruit))|[干苦酸]?涩|渋|収れん|收敛感/,
  };

  // A contrast starts a new observation. Keep coordinated negatives together.
  const boundary = /[.,;:!?。、/|\n]|\b(?:but|yet|however|though)\b|但是?|不过|却|反而|而是/;
  const beforeEn =
    /\b(?:not|no|never|less|without|neither|nor|lacks?|lacking|missing|hardly|barely|wish|want|needs?)\b|n['’]t\b/;
  const beforeZh =
    /(?:不|无|没|缺乏|缺少|欠缺|减少|少了|希望|想要)(?:是|太|够|有|算|发|怎么|什么|很|明显|任何|一点|那么|特别|觉得|的|些|\s)*$/;
  const afterEn =
    /^(?:(?:notes?|taste|flavou?r|aroma) )?(?:(?:is|was|has|are|were|have) )?(?:(?:very|too|almost|rather|quite|a bit) )?(?:absent|missing|gone|lacking|weak|low|faint|faded|no longer|(?:not|(?:is|was|are|were)n['’]t) (?:enough|obvious|noticeable|present|there|pronounced))\b/;
  const afterZh =
    /^[度味感质气]?(?:并|也|还|还是|都|很|几乎|基本|有点|有些|明显)?(?:不(?:足|够|太?明显|重|强|高|大|浓|突出)|[偏太较略]?[弱低少]|缺失|没有|全无|欠缺|减弱|减少|消失)/;

  function observed(clause, pattern) {
    const hit = pattern.exec(clause);
    if (!hit) return false;
    const before = clause.slice(0, hit.index);
    const after = clause.slice(hit.index + hit[0].length).trimStart();
    if (/^(?:くない|くなかった|み?が?ない|味?が?弱|み?が?なかった|味?が?足りない|くありません)/.test(after))
      return false;
    return !beforeEn.test(before) && !beforeZh.test(before) && !afterEn.test(after) && !afterZh.test(after);
  }

  const normalize = (s) => (typeof s === "string" ? s.normalize("NFKC").toLowerCase().trim() : "");
  function read(brew) {
    const tags = new Set(Array.isArray(brew?.tags) ? brew.tags.map(normalize) : []);
    const clauses = normalize(brew?.notes)
      .split(boundary)
      .map((s) => s.trim())
      .filter(Boolean);
    const collect = (patterns) =>
      Object.keys(patterns).filter(
        (key) => tags.has(key) || clauses.some((clause) => observed(clause, patterns[key])),
      );
    return { tastes: collect(tastes), issues: collect(issues) };
  }

  return { read };
})();
