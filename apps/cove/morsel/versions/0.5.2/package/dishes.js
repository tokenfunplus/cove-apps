"use strict";
// Search terms are separate from the US source labels.
const localizedNames = {
  170373:"\u62ab\u8428 \u6bd4\u8428 \u62ab\u8428\u997c \u829d\u58eb\u62ab\u8428",172096:"\u610f\u5f0f\u8fa3\u80a0\u62ab\u8428 \u9999\u80a0\u62ab\u8428",
  170694:"\u6c49\u5821 \u6c49\u5821\u5305 \u725b\u8089\u6c49\u5821",170690:"\u829d\u58eb\u6c49\u5821 \u5976\u916a\u6c49\u5821",170295:"\u9e21\u8089\u6c49\u5821",
  170698:"\u85af\u6761 \u70b8\u85af\u6761",170763:"\u5854\u53ef",173277:"\u58a8\u897f\u54e5\u5377\u997c",174899:"\u8d1d\u679c",
  174987:"\u725b\u89d2\u5305 \u53ef\u9882",175039:"\u534e\u592b\u997c",175009:"\u677e\u997c",174925:"\u5410\u53f8 \u70e4\u9762\u5305",
  173423:"\u714e\u86cb \u8377\u5305\u86cb \u714e\u9e21\u86cb",172187:"\u7092\u86cb \u7092\u9e21\u86cb",172186:"\u6c34\u6ce2\u86cb",
  172185:"\u86cb\u997c",168322:"\u57f9\u6839",174578:"\u9999\u80a0",169249:"\u751f\u83dc",170000:"\u6d0b\u8471",
  173414:"\u5207\u8fbe\u5976\u916a",175180:"\u867e\u4ec1 \u719f\u867e \u5927\u867e",168731:"\u725b\u6392",170112:"\u70e4\u571f\u8c46",
  169910:"\u8292\u679c",169118:"\u68a8 \u68a8\u5b50",174683:"\u8461\u8404",167765:"\u897f\u74dc",168153:"\u7315\u7334\u6843 \u5947\u5f02\u679c",
  169124:"\u83e0\u841d \u51e4\u68a8",169949:"\u674e\u5b50",169928:"\u6843\u5b50 \u9ec4\u6843",169086:"\u8354\u679d",
  171719:"\u8f66\u5398\u5b50 \u6a31\u6843",170187:"\u6838\u6843 \u6838\u6843\u4ec1",170162:"\u8170\u679c",172430:"\u82b1\u751f \u82b1\u751f\u7c73",
  169640:"\u8702\u871c",171284:"\u539f\u5473\u9178\u5976",170872:"\u4f4e\u8102\u725b\u5976",171917:"\u7eff\u8336",
  173709:"\u91d1\u67aa\u9c7c\u7f50\u5934",168411:"\u6bdb\u8c46",169961:"\u56db\u5b63\u8c46",172409:"\u70e4\u9e2d",
  167812:"\u4e94\u82b1\u8089",169291:"\u897f\u846b\u82a6",170427:"\u9752\u6912",169986:"\u83dc\u82b1 \u82b1\u83dc",
  168389:"\u82a6\u7b0b",169988:"\u82b9\u83dc",168451:"\u767d\u841d\u535c",169228:"\u8304\u5b50",173905:"\u71d5\u9ea6\u7ca5",
  174529:"\u869d\u6cb9",169979:"\u5927\u767d\u83dc \u767d\u83dc",169975:"\u5377\u5fc3\u83dc \u5305\u83dc",169957:"\u7eff\u8c46\u82bd \u8c46\u82bd",
  169230:"\u5927\u849c \u849c",169231:"\u751f\u59dc \u59dc",170005:"\u5c0f\u8471 \u8471\u82b1",170106:"\u7ea2\u8fa3\u6912 \u8fa3\u6912",
  171016:"\u829d\u9ebb\u6cb9 \u9999\u6cb9",171410:"\u82b1\u751f\u6cb9",168914:"\u7c73\u7c89 \u6cb3\u7c89",170419:"\u9752\u8c46 \u8c4c\u8c46",
  175177:"\u7f57\u975e\u9c7c",168372:"\u732a\u8089\u672b \u732a\u8089\u9985",174030:"\u725b\u8089\u672b \u725b\u8089\u9985",
  168878:"\u767d\u7c73\u996d \u5927\u7c73\u996d \u719f\u7c73\u996d",169704:"\u7cd9\u7c73",171477:"\u9e21\u80f8 \u9e21\u812f\u8089",
  172475:"\u5317\u8c46\u8150",168483:"\u5730\u74dc \u756a\u85af",170379:"\u897f\u84dd\u82b1",170457:"\u8543\u8304",
  171265:"\u9c9c\u5976 \u7eaf\u725b\u5976",168928:"\u610f\u5927\u5229\u9762",172688:"\u5168\u9ea6\u5410\u53f8",172446:"\u65e0\u7cd6\u8c46\u6d46",
};

// Editable portion estimates. Each row describes an example cooked yield
// and ingredient weights in grams, including a representative amount of oil.
// Added water contributes to yield only. These are not lab-tested dishes.
const mealTemplates = [
  ["tomato-egg","Tomato and egg stir-fry","\u756a\u8304\u7092\u86cb \u897f\u7ea2\u67ff\u7092\u9e21\u86cb \u756a\u8304\u7092\u9e21\u86cb \u897f\u7ea2\u67ff\u7092\u86cb \u8543\u8304\u7092\u86cb",250,{170457:160,171287:100,171411:8,173468:1}],
  ["mapo","Mapo tofu","\u9ebb\u5a46\u8c46\u8150 \u9ebb\u8fa3\u8c46\u8150",250,{172475:180,168372:35,171411:10,174277:10,170106:8,169698:4,169230:4}],
  ["soup-bun","Xiaolongbao","\u5c0f\u7b3c\u5305 \u5c0f\u7b3c\u6c64\u5305 \u704c\u6c64\u5c0f\u7b3c\u5305",30,{172802:10,168372:13,174536:6,174277:1,169231:0.5},6],
  ["dumpling","Pork dumplings","\u6c34\u997a \u997a\u5b50 \u732a\u8089\u6c34\u997a \u732a\u8089\u767d\u83dc\u997a\u5b50",25,{172802:10,168372:9,169979:6,174277:1,171016:0.5},10],
  ["potsticker","Potstickers","\u9505\u8d34 \u714e\u997a",28,{172802:11,168372:10,169975:6,171411:2,174277:1},6],
  ["wonton","Pork wontons","\u9984\u9968 \u4e91\u541e \u6284\u624b",18,{172802:7,168372:9,170005:1,174277:1},10],
  ["pork-bun","Steamed pork bun","\u8089\u5305 \u8089\u5305\u5b50 \u732a\u8089\u5305 \u5305\u5b50",90,{168896:35,168372:30,169979:8,174277:3,171411:2},2],
  ["mantou","Mantou","\u9992\u5934 \u767d\u9992\u5934",80,{168896:50,169655:2},1],
  ["congee","Rice congee","\u767d\u7ca5 \u7a00\u996d \u5927\u7c73\u7ca5 \u7ca5",300,{168878:95}],
  ["egg-custard","Steamed eggs","\u84b8\u9e21\u86cb \u84b8\u86cb \u9e21\u86cb\u7fb9 \u6c34\u84b8\u86cb",220,{171287:100,174277:5,171016:2}],
  ["egg-rice","Egg fried rice","\u86cb\u7092\u996d \u9e21\u86cb\u7092\u996d",260,{168878:180,171287:50,170419:15,170393:15,171411:8,174277:5}],
  ["chicken-rice","Chicken rice bowl","\u9e21\u8089\u996d \u9e21\u80f8\u8089\u996d \u9e21\u8089\u76d6\u996d",350,{168878:180,171477:100,170379:65,174277:8,171411:5}],
  ["beef-rice","Beef rice bowl","\u725b\u8089\u996d \u725b\u8089\u76d6\u996d \u80a5\u725b\u996d",350,{168878:180,168731:90,170000:55,174277:10,171411:6,169655:4}],
  ["pork-rice","Braised pork rice","\u5364\u8089\u996d \u9c81\u8089\u996d",320,{168878:180,167812:65,173424:40,169979:45,174277:10,169655:5}],
  ["braised-pork","Red braised pork","\u7ea2\u70e7\u8089",150,{167812:155,169655:10,174277:12,169231:3}],
  ["pepper-pork","Pork with green peppers","\u9752\u6912\u8089\u4e1d \u8fa3\u6912\u7092\u8089",230,{168372:100,170427:140,171411:9,174277:8,169698:4}],
  ["kung-pao","Kung pao chicken","\u5bab\u4fdd\u9e21\u4e01 \u5bab\u7206\u9e21\u4e01",240,{"171477":130,"172430":23,"170106":8,"170005":12,"171411":12,"174277":12,"169655":8,"170427":40}],
  ["tomato-beef-rice","Tomato beef rice","\u756a\u8304\u725b\u8169\u996d \u897f\u7ea2\u67ff\u725b\u8169\u996d",410,{"168878":180,"168731":90,"170457":110,"171411":8,"174277":9,"170000":20}],
  ["egg-pancake","Egg pancake","\u9e21\u86cb\u997c \u8471\u82b1\u9e21\u86cb\u997c",130,{"168896":45,"171287":50,"170005":8,"171411":6},1],
  ["malatang","Malatang","\u9ebb\u8fa3\u70eb \u9ebb\u8fa3\u70eb\u9762",530,{"168919":100,"172475":60,"168731":55,"169979":65,"169251":35,"171411":15,"170106":8,"174277":15}],
  ["egg-tomato-rice","Tomato egg rice","\u756a\u8304\u7092\u86cb\u76d6\u996d \u897f\u7ea2\u67ff\u9e21\u86cb\u76d6\u996d \u756a\u8304\u9e21\u86cb\u996d",380,{"168878":180,"171287":90,"170457":120,"171411":10,"169655":4}],
  ["chicken-broccoli","Chicken and broccoli","\u897f\u5170\u82b1\u7092\u9e21\u80f8\u8089 \u897f\u5170\u82b1\u9e21\u80f8\u8089",240,{"171477":105,"170379":125,"169230":5,"171411":8,"174277":7}],
  ["pork-beans","Green beans with pork","\u5e72\u7178\u56db\u5b63\u8c46 \u8089\u672b\u56db\u5b63\u8c46",220,{"169961":170,"168372":38,"171411":15,"170106":6,"174277":7}],
  ["sour-noodles","Hot and sour noodles","\u9178\u8fa3\u7c89",440,{"168919":190,"172430":12,"171411":13,"170005":6,"170106":6,"174277":10,"169957":25}],
  ["shrimp-rice","Shrimp fried rice","\u867e\u4ec1\u7092\u996d \u867e\u4ec1\u86cb\u7092\u996d",330,{"168878":180,"171287":50,"175180":65,"171411":10,"170005":8,"170393":20}],
  ["cabbage-pork","Stir-fried cabbage and pork","\u624b\u6495\u5305\u83dc \u5e72\u9505\u5305\u83dc",220,{"169975":180,"167812":27,"169230":6,"171411":8,"174277":7}],
  ["ginger-chicken","Ginger scallion chicken","\u8471\u6cb9\u9e21 \u8471\u59dc\u9e21",190,{"173626":150,"169231":8,"170005":20,"171411":10,"174277":10}],
  ["tofu-soup","Cabbage tofu soup","\u767d\u83dc\u8c46\u8150\u6c64 \u5c0f\u767d\u83dc\u8c46\u8150\u6c64",330,{"169979":90,"172475":90,"171016":3,"170005":6}],
  ["sushi","Sushi (salmon roll estimate)","\u5bff\u53f8 \u4e09\u6587\u9c7c\u5bff\u53f8",32,{168878:20,175168:9,168409:3},6],
  ["beef-noodles","Beef noodle soup","\u725b\u8089\u9762 \u7ea2\u70e7\u725b\u8089\u9762 \u5170\u5dde\u62c9\u9762",500,{168919:200,168731:70,174536:190,169979:40,174277:8,171411:5}],
  ["tomato-noodles","Tomato egg noodles","\u756a\u8304\u9e21\u86cb\u9762 \u897f\u7ea2\u67ff\u9e21\u86cb\u9762",450,{168919:180,170457:120,171287:50,174536:100,171411:6}],
  ["sesame-noodles","Peanut sesame noodles","\u62cc\u9762 \u9ebb\u9171\u9762 \u70ed\u5e72\u9762",250,{168919:200,172470:20,171016:6,174277:10,168409:20}],
  ["beef-ho-fun","Stir-fried beef rice noodles","\u5e72\u7092\u725b\u6cb3 \u7092\u6cb3\u7c89",310,{168914:180,168731:65,169957:55,171411:12,174277:10}],
  ["fried-noodles","Stir-fried noodles","\u7092\u9762 \u9e21\u86cb\u7092\u9762",300,{168919:175,171287:50,169975:60,170393:20,171411:10,174277:10}],
  ["garlic-greens","Garlic greens","\u6e05\u7092\u65f6\u852c \u7092\u9752\u83dc \u849c\u84c9\u751f\u83dc \u6e05\u7092\u9752\u83dc",180,{169249:220,169230:7,171411:8,174529:6}],
  ["garlic-broccoli","Garlic broccoli","\u849c\u84c9\u897f\u5170\u82b1 \u6e05\u7092\u897f\u5170\u82b1 \u7092\u897f\u5170\u82b1",200,{170379:200,169230:6,171411:8,173468:1}],
  ["potato","Shredded potatoes","\u9178\u8fa3\u571f\u8c46\u4e1d \u7092\u571f\u8c46\u4e1d \u571f\u8c46\u4e1d",210,{170026:200,170106:10,171411:10,173469:10,173468:1}],
  ["eggplant","Braised eggplant","\u7ea2\u70e7\u8304\u5b50 \u9c7c\u9999\u8304\u5b50",220,{169228:240,171411:16,174277:10,169655:5,169230:5}],
  ["cucumber","Smashed cucumber","\u62cd\u9ec4\u74dc \u51c9\u62cc\u9ec4\u74dc",190,{168409:175,169230:5,174277:7,171016:4,173469:6}],
  ["egg-soup","Tomato egg soup","\u756a\u8304\u86cb\u6c64 \u897f\u7ea2\u67ff\u9e21\u86cb\u6c64 \u756a\u8304\u9e21\u86cb\u6c64",300,{170457:80,171287:35,174536:180,171016:2}],
  ["scallion","Scallion pancake","\u8471\u6cb9\u997c",100,{168896:65,171411:12,170005:8,173468:1},1],
  ["milk-tea","Milk tea","\u5976\u8336 \u539f\u5473\u5976\u8336",350,{174144:170,171265:150,169655:20}],
];
function recipeDetails(x) {
  return "<details><summary>Example recipe · " + fmt(x.parts[0][1]) + " g cooked</summary>" +
    reminder("Portions and oil vary. This estimate uses USDA ingredients.") +
    x.recipe.map(([item,g])=>"<p>"+esc(shortName(item))+" · "+fmt(g)+" g</p>").join("")+"</details>";
}
function addMealTemplates() {
  for (const [slug,name,terms,g,ingredients,pieces] of mealTemplates) {
    const recipe = Object.entries(ingredients).map(([id,grams])=>[byId.get(id),grams]);
    const nutrients = totals(recipe.map(([x,grams])=>scale(x,grams/100)));
    const id = "dish-"+slug;
    const parts = pieces ? [["1 piece",g],["1 serving",g*pieces]] : [["1 serving",g]];
    const x={id,name,cat:"dishes",alias:name+"|"+terms,recipe,parts,
      piece:pieces ? g : null,bowl:["1 serving",g*(pieces||1)],
      search:(name+" "+terms).toLowerCase(),...scale(nutrients,100/g)};
    byId.set(id,x);
    catalog.push(x);
  }
}
addMealTemplates();

