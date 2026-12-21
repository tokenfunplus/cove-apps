"use strict";

// Split only a quantity at the edge. Keep dish names such as "three cup chicken"
// intact when they already have a catalog entry. Ask the model about ONE unit.
const measureUnits = {
  bowl:"\u7897", cup:"\u676f", slice:"\u7247", piece:"\u4e2a\u53ea\u6839\u9897\u679a",
  serving:"\u4efd\u7b3c", plate:"\u76d8", g:"\u514b", kg:"\u516c\u65a4", ml:"\u6beb\u5347", oz:"",
};
const householdUnits = ["bowl","cup","slice","piece","serving","plate","apple","banana","egg"];
function measureUnit(token) {
  const raw = token.toLowerCase().replace(/s$/,"").replace(/^gram$/,"g");
  return raw && (Object.keys(measureUnits).find(k=>measureUnits[k].includes(raw)) || raw);
}
function portionQuery(input) {
  const text = input.trim().normalize("NFKC");
  const plain = {name:text, count:1, unit:"", size:""};
  if (/^[-\u2212]\s*\d/.test(text)) return {...plain,count:0};
  if (estimateMatch(text)) return plain;
  const cn = /(\d+(?:\.\d+)?|[\u4e00\u4e24\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341\u534a])\s*([\u5927\u5c0f\u4e2d]?)(\u516c\u65a4|\u6beb\u5347|[\u7897\u676f\u7247\u4e2a\u53ea\u6839\u9897\u679a\u4efd\u7b3c\u76d8\u514b]|kg|ml|g|oz)(?![a-z])/i;
  const en = /^(half|one|two|three|four|five|six|seven|eight|nine|ten|an?|\d+(?:\.\d+)?)\s+(?:(small|medium|large)\s+)?(?:(bowls?|cups?|slices?|pieces?|servings?|plates?|grams?)\s+(?:of\s+)?)?/i;
  const s = text.replace(/^half (?:an? |of an? )/i,"half ").replace(/^1[\/\u2044]2\s*/,"0.5 ");
  const m = s.match(cn) || s.match(en);
  if (!m || (m.index && m.index+m[0].length !== s.length)) return plain;
  let name = (s.slice(0,m.index)+s.slice(m.index+m[0].length)).trim().replace(/^of\s+/i,"");
  const token = m[1].toLowerCase();
  const count = spokenCounts[token] ?? ({"\u516d":6,"\u4e03":7,"\u516b":8,"\u4e5d":9,"\u5341":10}[token] ?? +token);
  const unit = measureUnit(m[3] || "");
  let size = m[2] || "";
  if (!size && /^[\u5927\u5c0f\u4e2d]/.test(name) && estimateMatch(name.slice(1)) && !estimateMatch(name)) {
    size = name[0];
    name = name.slice(1);
  }
  size = ({"\u5927":"large","\u5c0f":"small","\u4e2d":"medium"})[size] || size.toLowerCase();
  return {name,count,unit,size};
}

function foodPortion(query, food, recipeGrams) {
  const {count, size, unit} = query;
  if (!Number.isFinite(count) || count<=0) return null;
  if (["g","kg","oz","ml"].includes(unit)) {
    const grams = portionGrams(food,query);
    return grams >= 0.01 ? {grams} : null;
  }
  let label = unit, weight;
  if (food) {
    const piece = ({"171688":"apple","173944":"banana","173424":"egg"})[food.id];
    const sized = (!unit || unit==="piece") && size && food.parts?.find(([p])=>p.startsWith("1 "+size));
    const basis = sized || serving(food,unit || (food.bowl ? "serving" : ""));
    if (!basis) return !unit && !size && count===1 ? {grams:100,reference:true} : null;
    weight = basis[1];
    if (piece && (!unit || unit==="piece")) label=piece;
    if (!label) {
      if (/^dish-.*(?:noodles|congee|soup|rice)$/.test(food.id)) label="bowl";
      else label=basis[0].match(/\b(slice|cup|piece)\b/)?.[1] || "serving";
    }
    // If a catalog size is unavailable, offer a rough, editable size adjustment.
    if (!sized) weight *= size==="small" ? 0.75 : size==="large" ? 1.25 : 1;
  } else {
    // The recipe prompt specifies the requested size. Reject implausible yields.
    weight = recipeGrams;
    label ||= "serving";
    if (!(weight >= 1 && weight <= 2000)) return null;
  }
  const each = +weight.toFixed(2);
  const grams = +(each*count).toFixed(2);
  return grams>=0.01 && grams<=50000 ? {grams, count, unit:label, each} : null;
}

function portionLabel(unit, count) {
  return Number(count.toFixed(2)) + " " + unit + (count>1 ? "s" : "");
}
