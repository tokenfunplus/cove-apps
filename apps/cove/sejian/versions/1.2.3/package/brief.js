// Normalize design vocabulary before scoring so exclusions are interpreted before hue.
const terms = [
  [/\b(?:blue[- ]green|greenish blue|teal|bleu[- ]vert)\b|青緑|青綠/gi, '青绿'],
  [/\b(?:spring tea|the de printemps)\b/g, '春茶'],
  [/\b(?:yellow(?:ish)?|jaunes?)\b|黄色|黃色|発黄|黃/g, '黄'],
  [/\b(?:pink|roses?)\b|ピンク/g, '粉'],
  [/\b(?:purples?|violet(?:te)?s?)\b|パープル/g, '紫'],
  [/\b(?:reds?|rouges?)\b|赤色|レッド/g, '红色'],
  [/\b(?:oranges?)\b|オレンジ/g, '橙'],
  [/\b(?:browns?|bruns?|marron)\b|茶色/g, '棕'],
  [/\b(?:greens?|vert(?:e)?s?)\b|グリーン|緑色|綠色/g, '绿色'],
  [/\b(?:blues?|bleu(?:e)?s?)\b|ブルー|藍色/g, '蓝色'],
  [/\b(?:black|noir(?:e)?s?)\b|ブラック/g, '黑'],
  [/\b(?:white|blanc(?:he)?s?)\b|ホワイト/g, '白'],
  [/\b(?:pale|light(?:er)?|pastel|clair(?:e)?s?|leger(?:e)?s?)\b|淡く|淡い|明るい|淺/g, '浅'],
  [/\b(?:dark(?:er)?|deep|fonce(?:e)?s?|sombres?|profond(?:e)?s?)\b|暗い|濃い/g, '深'],
  [
    /\b(?:muted|soft|subdued|desaturated|low[- ]saturation|dusty|doux|douce|sourd(?:e)?s?|desature(?:e)?s?)\b|落ち着いた|くすんだ|低彩度/g,
    '柔和',
  ],
  [/\b(?:gr[ae]y(?:ish)?|gris(?:e)?s?)\b|グレー/g, '灰'],
  [/\b(?:bright|saturated|vivid|vif|vive)\b|鮮やか/g, '鲜艳'],
  [/\b(?:warm|chaud(?:e)?s?)\b|暖かい/g, '暖'],
  [/\b(?:cool|froid(?:e)?s?)\b|涼しい/g, '冷'],
  [/\b(?:background|fond)\b/g, '背景'],
  [/\b(?:zisha|yixing(?: clay)?|argile de yixing)\b/g, '紫砂'],
  [/\b(?:celadon|celadon glaze)\b|青磁/g, '青釉'],
  [/\b(?:bronze)\b|青銅/g, '青铜'],
  [/\b(?:porcelain|porcelaine)\b|青花磁器/g, '青花'],
  [/\b(?:inkstone|pierre a encre)\b|端渓硯/g, '端砚'],
];
export function briefTerms(text) {
  let s = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  for (const [pattern, word] of terms) s = s.replace(pattern, word);
  s = s.replace(
    /(青绿|红|黄|紫|蓝|橙|粉|绿|黑|白|鲜艳)(?:色)?(?:は|を)?(?:避けたい|避けて|避ける|なし|抜き)/g,
    '避免$1',
  );
  s = s.replace(
    /\b(?:avoid(?:ing)?|without|no|not|exclude|sans|eviter|evite[rz]?)\s*(?:(?:any|a|too|the|de|le|la|les|du|des|trop de)\s+)*(青绿|红|黄|紫|蓝|橙|粉|绿|黑|白|鲜艳|暗|亮)(?:色)?/g,
    '避免$1',
  );
  return s.replace(/發/g, '发').replace(/綠/g, '绿').replace(/紅/g, '红').replace(/藍/g, '蓝');
}
