"use strict";
// Phrases are keyed by stable catalog IDs. A prepared dish is a single
// nutrition entry, even when the caption also lists its toppings.
const phrasesByFood = {
  "dish-sushi":"sushi|sushi roll|salmon roll",
  167668: "fried rice", 169251:"mushroom|mushrooms", 170457:"tomatoes",
  173423:"fried egg|sunny side up egg", 172187:"scrambled egg",
  172186:"poached egg",172185:"omelette|omelet",174925:"toast|white toast|toasted bread",
  175203:"beans|white beans",175194:"kidney beans",175182:"baked beans",
  169249:"lettuce",170000:"onion",173414:"cheddar|cheddar cheese",
  168322:"bacon",174578:"sausage",170698:"fries|french fries|french fry",
  170373:"pizza|cheese pizza|pizza slice",172096:"pepperoni pizza",
  170694:"hamburger|burger|beef burger",170690:"cheeseburger|cheese burger",
  170295:"chicken sandwich|chicken burger",173321:"chicken tender",
  170763:"taco|beef taco",173277:"burrito|beef burrito",
  174899:"bagel",174987:"croissant",175039:"waffle",175009:"pancake",
  168878:"white rice|cooked rice|steamed rice",169704:"cooked brown rice",
  171477:"chicken breast|roast chicken|grilled chicken",175168:"grilled salmon",
  168731:"steak|beef steak|beef tenderloin|ribeye|rib eye|sirloin steak|filet mignon|strip steak",
  "dish-beef-noodles":"beef noodles|beef noodle bowl|beef noodle soup",
  "dish-tomato-egg":"scrambled eggs with tomatoes|stir fried tomato and egg",
  "dish-tomato-noodles":"tomato and egg noodles",
  "dish-egg-rice":"egg fried rice|fried rice with egg",
  169961:"green beans",175180:"shrimp|prawn",170112:"baked potato",
  168928:"spaghetti",169910:"mango|mangoes",169118:"pear",174683:"grapes",
  167765:"watermelon",173424:"hard boiled egg",171890:"black coffee",
  168919:"noodles",167762:"strawberry",171711:"blueberry",
};
const foodKey = s => s.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g," ").trim();
const phraseIndex = new Map();
function registerPhrase(x, name) {
  const key = foodKey(name);
  if (!key) return;
  phraseIndex.set(key,x);
  if (/[a-z]$/.test(key) && !key.endsWith("s"))
    phraseIndex.set(key + "s",x);
}
function indexFood(x) {
  const [name, aliases = ""] = x.alias.split("|");
  const extra = (phrasesByFood[x.id] || "").split("|");
  // "fried rice" in the source is one phrase, never two keywords.
  const words = aliases.split(" ").filter(w => x.id !== "167668" || /[\u3400-\u9fff]/.test(w));
  const terms = [name,...words,...extra,...(localizedNames[x.id] || "").split(" ")].filter(Boolean);
  for (const term of terms) registerPhrase(x,term);
  x.search += " " + terms.join(" ").toLowerCase();
}
// Include unambiguous catalog names without requiring a hand-written alias.
// Keep generic one-word stems out of captions unless explicitly curated.
const catalogNames = new Map();
for (const x of catalog) {
  const full = foodKey(x.name);
  for (const term of new Set([full,foodKey(x.name.split(",")[0])])) {
    if (!/^[a-z]+(?: [a-z]+){1,4}$/.test(term)) continue;
    catalogNames.set(term,catalogNames.has(term) ? null : x);
  }
}
for (const [term,x] of catalogNames) if (x) registerPhrase(x,term);
for (const x of catalog) indexFood(x);

const preparationGroups = [
  ["173424","173423","172187","172186","172185"],
  ["175203","175182","175194"],
  ["170373","172096"],["170694","170690","170295"],
];
// Representative dishes already include their usual fillings and toppings.
// Keep an independently portioned food or a named side, even with the same ID.
const includedFoods = {
  pizza:["169074","169249","170457","170000","173414","168322","174578","169251","171477","169961","175203","170427","170108","170845"],
  burger:["169249","170457","170000","173414","168322","169251","168409"],
  "dish-sushi":["168878","175168","168409","174277","171705","175180"],
  "dish-beef-noodles":["168919","168731","170005","169979","174277"],
};
function includedInDish(id,dish) {
  const group=["170373","172096"].includes(dish) ? "pizza" :
    ["170694","170690","170295"].includes(dish) ? "burger" : dish;
  return includedFoods[group]?.includes(id) || byId.get(dish)?.recipe?.some(([x])=>x.id===id);
}
function captionFoods(answer) {
  const text = answer.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff.]+/g," ")
    .replace(/\.(?!\d)/g," ").trim();
  const found = new Map(), separate = new Set(), fillings = new Set();
  const tokens = [...text.matchAll(/[a-z0-9]+|[\u3400-\u9fff]+/g)];
  function add(source,term,offset) {
    const prior=found.get(source.id);
    const before = text.slice(0,offset);
    if (term==="orange" && /^(?:rolls?|vegetables?|colou?red|hue|sauces?|plates?|bowls?|fish|salmon|and (?:green|red|white|yellow|brown))\b/.test(text.slice(offset+term.length).trimStart())) return;
    if (/\b(?:garnished with|garnish of|sprinkle of|possibly|maybe|perhaps)(?: a| an| some| fresh| spring| chopped| sliced| diced| green){0,3} $/.test(before)) return;
    if (/\b(?:no|without|not|excluding|maybe|possibly|perhaps)(?: any| an?| the)? $/.test(before) ||
        /(?:\u6ca1\u6709|\u4e0d\u542b|\u4e0d\u662f|\u65e0|\u53ef\u80fd\u662f)\s*$/.test(before)) return;
    if (/\b(?:side of|side dish is|side dishes are|separate|alongside|accompanied by)(?: \w+){0,3} $/.test(before) ||
        /(?:\u53e6\u5916|\u53e6\u6709|\u914d\u83dc)\s*$/.test(before)) separate.add(source.id);
    if (/\b(?:topped with|filled with|contains|including|with|consists of|ingredients)(?: \w+){0,8} $/.test(before) ||
        /(?:\u91cc\u9762\u6709|\u5305\u542b|\u914d\u6599|\u542b\u6709)[\u3400-\u9fff ]{0,12}$/.test(before)) fillings.add(source.id);
    const name = shortName(source);
    const portion=captionPortion(before,term,source);
    // An article in a topping description is not an independent portion.
    if (source.id==="169074" && !portion.unit && fillings.has(source.id) && /\ban? $/.test(before)) portion.explicit=false;
    if (!portion.explicit && source.bowl) portion.unit="serving";
    if (prior && (prior.explicit || !portion.explicit)) return;
    found.set(source.id,{name,term:source.alias ? name : term,foodID:source.id,...portion,
      estimate: !portion.explicit});
  }
  for (let i=0;i<tokens.length;i++) {
    const {0:word,index} = tokens[i];
    if (/[\u3400-\u9fff]/.test(word)) {
      for (let j=0;j<word.length;j++) {
        for (let len=Math.min(12,word.length-j);len>0;len--) {
          const term=word.slice(j,j+len), x=phraseIndex.get(term);
          if (!x) continue;
          add(x,term,index+j);
          j+=len-1;
          break;
        }
      }
      continue;
    }
    for (let end=Math.min(i+5,tokens.length);end>i;end--) {
      const term = tokens.slice(i,end).map(t=>t[0]).join(" ");
      const source=phraseIndex.get(term);
      if (!source) continue;
      add(source,term,index);
      i=end-1;
      break;
    }
  }
  if (found.has("170373") && /\bpepperoni\b/.test(text) && !/\b(?:no|without|not|excluding)(?: any)? pepperoni\b/.test(text)) {
    const item=found.get("170373");
    found.delete("170373");
    found.set("172096",{...item,foodID:"172096",name:shortName(food("172096")),term:"pepperoni pizza"});
  }
  for (const [generic,...variants] of preparationGroups) {
    if (variants.some(id=>found.has(id))) found.delete(generic);
  }
  const roll = found.get("dish-sushi");
  if (roll && !roll.unit && /\bsushi rolls?\b/.test(text)) roll.unit="serving";
  const dishes = [...found.keys()].filter(id=>byId.get(id)?.recipe || ["170373","172096","170694","170690","170295"].includes(id));
  for (const [id,part] of found) {
    if (separate.has(id)) part.separate = true;
    if (part.explicit || part.separate) continue;
    if (dishes.some(dish=>includedInDish(id,dish) &&
        (fillings.has(id) || dish==="dish-sushi" || !dish.startsWith("dish-")))) found.delete(id);
  }
  const result=[...found.values()];
  const first = result.find(x=>dishes.includes(x.foodID));
  if (first && !separate.has(first.foodID)) return [first,...result.filter(x=>x!==first)].slice(0,24);
  return result.slice(0,24);
}

// USDA household measures. An estimate is a suggestion, never a measured weight.
const servingDefaults = {
  170373:["slice",69],172096:["slice (1/8 pie)",66.5],
  170694:["burger",97],170690:["burger",91],170295:["sandwich",187],
  170698:["medium serving",117],170763:["taco",102],173277:["burrito",241],
  174899:["bagel",99],174987:["croissant",57],175039:["waffle",75],
  175009:["pancake",77],173321:["tender",30],174925:["large slice",27],
  171477:["cup diced",140],175168:["3 oz",85],175180:["3 oz",85],
  168731:["3 oz",85],172475:["half cup",126],174578:["link",23],
  168322:["slice",11.5],169249:["cup shredded",36],170000:["cup chopped",160],
};
function serving(x,unit="") {
  if (!x) return null;
  if (x.measure) {
    const u = measureUnit(unit);
    if (!u || u==="serving" || u===x.measure.unit ||
        (u==="piece" && ["apple","banana","egg"].includes(x.measure.unit)))
      return ["1 "+x.measure.unit,x.measure.each];
  }
  const part = re => x.parts?.find(([p]) => re.test(p));
  const measure = part(/^1 cup\b/);
  const standard = servingDefaults[x.id];
  if (/^(cups?|\u676f)$/.test(unit)) return measure || (x.id==="dish-milk-tea" ? x.bowl : null);
  if (/^(bowls?|\u7897)$/.test(unit)) return x.bowl || measure;
  if (/^(slices?|\u7247)$/.test(unit)) return part(/^1 slice\b/) ||
    (standard?.[0].includes("slice") ? standard : null);
  if (/^(\u7b3c|\u4efd|\u76d8|servings?|plates?)$/.test(unit))
    return x.bowl || standard || part(/^1 serving\b/) || measure;
  if (unit === "whole" && ["170373","172096"].includes(x.id))
    return part(/^1 (pie|pizza)\b/);
  if (x.recipe && !x.piece) return x.bowl;
  if (x.piece) return ["piece",x.piece];
  return standard || part(/^1 medium\b/) || part(/^1 large\b/) ||
    part(/^1 slice\b/) || part(/^1 (piece|sandwich|serving|item)\b/) || measure;
}
function portionGrams(x,parsed) {
  if (parsed.grams != null) return num(parsed.grams,0.001);
  const {count,unit} = parsed;
  if (count == null || !(count>0)) return null;
  const factor = /^(grams?|g|\u514b)$/.test(unit) ? 1 :
    unit==="kg" ? 1000 : unit==="oz" ? 28.349523125 :
    /^(ml|\u6beb\u5347)$/.test(unit) ? x?.density : serving(x,unit)?.[1];
  return factor && count*factor<=50000 ? +(count*factor).toFixed(2) : null;
}
const spokenCounts = {a:1,an:1,single:1,one:1,two:2,three:3,four:4,five:5,
  six:6,seven:7,eight:8,nine:9,ten:10,half:0.5,"a pair of":2,"a couple of":2,
  "\u4e00":1,"\u4e8c":2,"\u4e24":2,"\u4e09":3,"\u56db":4,"\u4e94":5,"\u534a":0.5};
function captionPortion(prefix,term,source) {
  prefix=prefix.replace(/\bhalf (?:a|an|of a|of an) /g,"half ");
  const m=prefix.match(/(?:^|\s)(a pair of|a couple of|single|an?|one|two|three|four|five|six|seven|eight|nine|ten|half|\d+(?:\.\d+)?|[\u4e00\u4e8c\u4e24\u4e09\u56db\u4e94\u534a])\s*(grams?|g|oz|ml|slices?|pieces?|cups?|bowls?|whole|[\u4e2a\u6839\u7897\u676f\u7247\u514b\u4efd\u7b3c\u76d8\u53ea])?\s*(?:of\s+)?(?:(?:large|medium|small|ripe|fresh|yellow|red|green|plain|single|delicious|golden|white)\s+)*$/);
  const unit=m?.[2] || "";
  const count=m ? (spokenCounts[m[1]] ?? Number(m[1])) :
    (source.alias && (source.id!=="173424" || term==="boiled egg") ? 1 : null);
  return {count,unit,explicit:!!m};
}
