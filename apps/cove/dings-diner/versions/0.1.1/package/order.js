// Menu text and art are derived locally. A meal has no cuisine setting.
globalThis.DinerOrder = (() => {
  "use strict";
  // Accept a pasted list or a single line. A comma before a duration belongs
  // to the preceding dish. Numbers in a name alone never imply a duration.
  function parse(text) {
    return text
      .replace(/^[ \t]*\d+、/gm, "")
      .replace(/[,，][ \t]*(?=[0-9０-９]+[ \t]*(?:minutes?|mins?|分钟|分))/gi, " ")
      .split(/[\r\n、,，;；]+/)
      .map((item) => item.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
      .filter(Boolean)
      .map((item) => {
        const unit = item.match(/(?:minutes?|mins?|分钟|分)$/i);
        if (!unit) return { name: item };
        const body = item
          .slice(0, unit.index)
          .trimEnd()
          .replace(/[０-９]/g, (d) => d.normalize("NFKC"));
        // Scan only the numeric suffix. Never turn a decimal or time range
        // into a valid-looking shorter timer.
        let pos = body.length;
        while (pos && /[0-9.~～至–—-]/.test(body[pos - 1])) pos--;
        const value = body.slice(pos);
        if (!/\d/.test(value)) return { name: item };
        const name = body.slice(0, pos).trimEnd();
        const range = /\d\s*[~～至–—-]$/.test(name);
        return {
          name: name.replace(/[\s:：—–-]+$/, ""),
          minutes: range || !/^-?\d+$/.test(value) ? 0 : Number(value),
        };
      });
  }

  // Food illustrations are independent of recipe defaults. Match a complete
  // dish before its toppings, so chicken ramen gets a noodle bowl.
  const illustrations = [
    ["sandwich", /三明治|三文治|サンド|\b(sandwich(es)?|sando|panini)\b/i],
    [
      "pancakes",
      /松[饼餅]|[热熱]香[饼餅]|[铜銅][锣鑼][烧燒]|ホットケーキ|\b(pancakes?|hotcakes?|waffles?)\b/i,
    ],
    ["taco", /塔可|塔克[饼餅]|墨西哥卷[饼餅]|\b(tacos?|burritos?|quesadillas?)\b/i],
    ["onigiri", /[饭飯][团團]|おにぎり|\b(onigiri|rice balls?)\b/i],
    ["sushi", /寿司|壽司|すし|スシ|\b(sushi|nigiri|maki)\b/i],
    ["burger", /[汉漢]堡|ハンバーガー|\b\w*burgers?\b/i],
    ["pizza", /披[萨薩]|\b(pizzas?|margherita)\b/i],
    [
      "dessert",
      /蛋糕|甜[品点點]|布丁|提拉米[苏蘇]|冰淇淋|甜甜圈|ケーキ|\b(\w*cakes?|pudding|dessert|tiramisu|ice cream|tarts?|brownies?)\b/i,
    ],
    ["cucumber", /拍[黄黃]瓜|[拌泥][黄黃]瓜|\b(smashed cucumber|cucumber salad)\b/i],
    ["salad", /沙拉|色拉|凉拌|涼拌|サラダ|\bsalads?\b/i],
    ["pho", /越南.{0,5}粉|[牛鸡雞]肉河粉|\bpho\b|phở/i],
    ["udon", /[乌烏]冬|烏龍麵|うどん|\budon\b/i],
    [
      "pasta",
      /意(?:大利|式)?[面麵粉]|通心粉|千[层層][面麵]|[义義]大利[面麵]|\b(spaghetti|pasta|linguine|penne|lasagn[ae]|macaroni|ravioli|fettuccine|carbonara|bolognese)\b/i,
    ],
    [
      "ramen",
      /拉[面麵]|[汤湯][面麵]|[面麵][条條]|[面麵]$|[河米螺蛳獅狮酸辣炒]粉$|[米粉]线$|豚骨|らーめん|ラーメン|そば|\b(ramen|soba|noodles?|chow mein|pad thai|laksa)\b/i,
    ],
    ["bao", /小[笼籠]|[汤湯]包|包子|生煎包|\b(bao(zi)?|xiao ?long ?bao|soup dumplings?)\b/i],
    ["wonton", /[馄餛][饨飩]|抄手|[云雲]吞|\bwon[ -]?tons?\b/i],
    ["dumplings", /[饺餃]|[锅鍋][贴貼]|[烧燒][卖賣]|点心|\b(dumplings?|gyoza|dim sum|momos?|pierogi)\b/i],
    ["bibimbap", /[韩韓石].{0,3}拌[饭飯]|비빔밥|\bbibimbap\b/i],
    ["risotto", /[烩燴][饭飯]|\brisotto\b/i],
    [
      "friedRice",
      /炒[饭飯]|拌[饭飯]|煲仔[饭飯]|抓[饭飯]|[焖燜][饭飯]|\b(fried rice|paella|pilaf|biryani|nasi goreng)\b/i,
    ],
    ["tomyum", /冬[阴陰荫蔭]功|\btom[ -]?y[au]m\b/i],
    ["hotpot", /火[锅鍋]|[鸳鴛][鸯鴦][锅鍋]|[涮暖][锅鍋]|\b(hot ?pot|shabu[ -]shabu)\b/i],
    ["congee", /粥|\b(congee|porridge)\b/i],
    ["custard", /[鸡雞]蛋羹|水蒸蛋|蒸[鸡雞]?蛋|茶碗蒸|\b(steamed eggs?|chawanmushi)\b/i],
    ["miso", /味[增噌][汤湯汁]|みそ汁|\bmiso soup\b/i],
    ["soup", /[汤湯羹]|砂[锅鍋]|スープ|\b(soup|stew|broth|chowder|bisque)\b/i],
    ["curry", /咖[喱哩]|カレー|\b(curry|katsu rice|masala|dal)\b/i],
    ["katsu", /炸[猪豬]排|とんかつ|カツ|\b(tonkatsu|katsu|pork cutlet)\b/i],
    ["tofu", /豆腐|豆干|豆乾|豆花|\b(tofu|bean curd)\b/i],
    ["teriyaki", /照[烧燒][鸡雞]|\b(teriyaki chicken|chicken teriyaki)\b/i],
    ["tamagoyaki", /玉子[烧燒焼]|厚蛋[烧燒]|蛋卷|\b(tamagoyaki|omelet(te)?)\b/i],
    ["kungpao", /[宫宮][保爆][鸡雞]|\b(kung ?pao|gong ?bao)\b/i],
    ["wings", /[鸡雞]翅|[烤炸]翅|\b(wings?|wingettes?)\b/i],
    ["ribs", /排骨|[糖醋]小排|肋排|\b(spare ?ribs?|ribs)\b/i],
    ["eggplant", /茄子|茄条|地三[鲜鮮]|\b(eggplants?|aubergines?)\b/i],
    ["salmon", /三文[鱼魚]|[鮭鲑]|サーモン|\bsalmon\b/i],
    ["shrimp", /[虾蝦]|えび|エビ|\b(shrimps?|prawns?|scampi)\b/i],
    ["steak", /牛[排扒]|[羊猪豬]排|ステーキ|\b(steaks?|ribeye|sirloin|filet mignon)\b/i],
    ["braisedPork", /[红紅][烧燒](五花)?肉|[东東]坡肉|扣肉|[卤滷]肉|\b(braised pork|hong ?shao ?rou)\b/i],
    ["beef", /牛肉|牛柳|肥牛|牛腩|\bbeef\b/i],
    [
      "pork",
      /回[锅鍋]肉|[猪豬]肉|五花|肉[片丝絲丁末]|腊肉|叉[烧燒]|肋骨|小炒肉|[鱼魚]香肉|\b(pork|bacon|hui ?guo ?rou)\b/i,
    ],
    [
      "fish",
      /[鱼魚](?!香)|[鲈鮭鲑鯛鱸鲷鳕鱈鯖鲭]|海[鲜鮮]|\b(fish|trout|cod|sea bass|tilapia|snapper|seafood)\b/i,
    ],
    ["chicken", /[鸡雞鶏](?!蛋)|炸腿|[烤烧燒]鸭|烤鴨|\b(chicken|drumsticks?|karaage|roast duck)\b/i],
    ["eggs", /炒[鸡雞]?蛋|[番茄柿]蛋|煎蛋|\b(scrambled eggs?|tomato (and |& )?eggs?)\b/i],
    ["potato", /土豆[丝絲]|[炒拌溜]土豆|[马馬][铃鈴]薯[丝絲]|\b(shredded potatoes|potato strips)\b/i],
    ["broccoli", /西[蓝藍蘭兰]花|花椰菜|\bbroccoli\b/i],
    ["cucumber", /[黄黃]瓜|青瓜|\bcucumbers?\b/i],
    [
      "mushrooms",
      /蘑菇|口蘑|[香平秀鲜鮮]菇|杏[鲍鮑]菇|金[针針]菇|\b(mushrooms?|shiitake|portobello|enoki)\b/i,
    ],
    ["roast", /[烤焗].{0,3}[蔬菜薯瓜豆]|[烤焗]土豆|\broast(ed)? (vegetables|veggies|potatoes)\b/i],
    [
      "greens",
      /青菜|白菜|上海青|[生油芥空心菠苋莧芹]菜|油麦|[时時]蔬|菜[心花]|[炒煮]蔬菜|\b(bok choy|spinach|greens|cabbage|kale)\b/i,
    ],
    ["rice", /[米白蒸][饭飯]|ご飯|\b(steamed|white|brown|jasmine) rice\b/i],
  ];
  function artwork(kind, name) {
    if (kind !== "custom") return kind;
    const exact = DinerCatalog.byName(name);
    if (exact) return exact;
    const text = (name || "").normalize("NFKC").trim();
    return illustrations.find(([, pattern]) => pattern.test(text))?.[0] || "custom";
  }
  function role(kind, name) {
    const key = artwork(kind, name);
    return key === "roast" ? "salad" : key;
  }

  function cast(dishes, styleOf) {
    // The rice cooker and the tomato-tossing pan already play their own
    // parts in the original trio. Keep the company together through bows.
    const roles = [...new Set(dishes.map((d) => role(styleOf(d), d.name)))];
    const original = roles.every((r) => ["rice", "eggs", "greens"].includes(r));
    const dancers = roles.filter(
      (r) => r !== "rice" && !(original && r === "eggs" && roles.includes("greens")),
    );
    if (!dancers.length) return [roles[0] || "custom"];
    return dancers;
  }

  return { parse, cast, role, artwork };
})();
