"""Compact USDA FoodData Central SR Legacy (April 2018, CC0) for offline use.
Input: https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip
"""
import csv, io, json, zipfile, sys, hashlib
from pathlib import Path

source = Path(sys.argv[1])
assert hashlib.sha256(source.read_bytes()).hexdigest() == "b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0"
archive = zipfile.ZipFile(source)
def read(name):
    filename = next(f for f in archive.namelist() if f.endswith("/"+name+".csv"))
    return csv.DictReader(io.TextIOWrapper(archive.open(filename), encoding="utf-8-sig"))

aliases = {
    167667: "Egg roll|\u6625\u5377",
    167668: "Meatless fried rice|\u7092\u996d \u86cb\u7092\u996d fried rice",
    167676: "Kung pao chicken|\u5bab\u4fdd\u9e21\u4e01",
    167677: "Vegetable lo mein|\u7d20\u7092\u9762",
    167762: "Strawberries|\u8349\u8393",
    168072: "Beef and vegetables|\u852c\u83dc\u725b\u8089",
    168082: "Sweet and sour pork|\u5495\u54be\u8089 \u7cd6\u918b\u91cc\u810a",
    168083: "Chicken chow mein|\u9e21\u8089\u7092\u9762",
    168087: "Sesame chicken|\u829d\u9ebb\u9e21",
    168409: "Cucumber|\u9ec4\u74dc",
    168462: "Spinach|\u83e0\u83dc",
    168483: "Sweet potato|\u7ea2\u85af",
    168878: "Rice|\u7c73\u996d \u767d\u996d \u5927\u7c73",
    168919: "Egg noodles|\u9762\u6761 \u9e21\u86cb\u9762 noodles",
    168928: "Pasta|\u610f\u9762",
    169097: "Orange|\u6a59\u5b50",
    169098: "Orange juice|\u6a59\u6c41",
    169251: "White mushrooms|\u8611\u83c7",
    169655: "Sugar|\u767d\u7cd6 \u7cd6",
    169704: "Brown rice|\u7cd9\u7c73\u996d",
    169999: "Sweet corn|\u7389\u7c73",
    170108: "Red pepper|\u751c\u6912",
    170379: "Broccoli|\u897f\u5170\u82b1",
    170393: "Carrot|\u80e1\u841d\u535c",
    170440: "Boiled potato|\u571f\u8c46",
    170457: "Tomato|\u756a\u8304 \u897f\u7ea2\u67ff",
    170567: "Almonds|\u674f\u4ec1",
    170894: "Greek yogurt|\u5e0c\u814a\u9178\u5976 \u9178\u5976",
    171265: "Whole milk|\u725b\u5976 \u5168\u8102\u725b\u5976 milk",
    171411: "Soybean oil|\u5927\u8c46\u6cb9 \u98df\u7528\u6cb9",
    171413: "Olive oil|\u6a44\u6984\u6cb9",
    171477: "Roast chicken breast|\u9e21\u80f8\u8089 \u70e4\u9e21\u80f8 chicken",
    171688: "Apple|\u82f9\u679c",
    171705: "Avocado|\u725b\u6cb9\u679c",
    171711: "Blueberries|\u84dd\u8393",
    171890: "Black coffee|\u5496\u5561 \u7f8e\u5f0f coffee",
    171891: "Espresso|\u6d53\u7f29\u5496\u5561",
    172421: "Lentils|\u6241\u8c46",
    172446: "Soy milk|\u8c46\u6d46",
    172470: "Peanut butter|\u82b1\u751f\u9171",
    172475: "Firm tofu|\u8c46\u8150 \u8001\u8c46\u8150 tofu",
    172688: "Whole wheat bread|\u9762\u5305 \u5168\u9ea6\u9762\u5305",
    173424: "Boiled egg|\u9e21\u86cb \u6c34\u716e\u86cb \u5364\u86cb egg eggs",
    173468: "Salt|\u76d0",
    173904: "Dry oats|\u71d5\u9ea6 \u71d5\u9ea6\u7247",
    173944: "Banana|\u9999\u8549",
    174277: "Soy sauce|\u9171\u6cb9",
    175168: "Atlantic salmon|\u4e09\u6587\u9c7c salmon",
}
ids = [1008,1003,1005,1004,1079,2000,1093,1258,1253,1087,1089,1092,1162]
cats = {r['id']:r['description'] for r in read("food_category")}
foods = {int(r['fdc_id']):[r['description'].split(" (Includes foods")[0],r['food_category_id'],[None]*len(ids),[]] for r in read('food')}
for r in read('food_nutrient'):
    code=int(r['nutrient_id'])
    if code in ids and r['amount']:
        foods[int(r['fdc_id'])][2][ids.index(code)] = float(r['amount'])
for r in read('food_portion'):
    if r['modifier'] and float(r['gram_weight'])>0:
        foods[int(r['fdc_id'])][3].append([r['amount']+" "+r['modifier'],float(r['gram_weight'])])
rows=[[k,*v,aliases.get(k,'')] for k,v in foods.items() if None not in v[2][:4] and len(v[0])<=120]
assert set(aliases)<=set(r[0] for r in rows)
rows.sort(key=lambda r:(not r[-1],len(r[1])))
dst=Path(__file__).parent/'versions/0.5.1/package/foods.js'
dst.write_text('// USDA FoodData Central, SR Legacy 2018 · CC0\nconst USDA='+json.dumps([cats,rows],separators=(',',':'))+';\n')
print(len(rows),dst.stat().st_size)
