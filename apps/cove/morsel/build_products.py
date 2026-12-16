"""Build an offline barcode subset from USDA FoodData Central Branded, April 2025."""
import csv
import io
import json
import math
import pathlib
import re
import sys
import zipfile
from collections import Counter

# https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_branded_food_csv_2025-04-24.zip
archive = zipfile.ZipFile(sys.argv[1])
root = "FoodData_Central_branded_food_csv_2025-04-24/"


def table(name):
    with archive.open(root + name + ".csv") as data:
        records = csv.reader(io.TextIOWrapper(data, encoding="utf-8-sig"))
        next(records)
        yield from records


def valid(code):
    return len(code) in (12, 13, 14) and code.isascii() and code.isdigit() and (
        sum(int(c) * (1 if i % 2 == 0 else 3) for i, c in enumerate(code[::-1])) % 10 == 0
    )


brands = re.compile(r"oreo|kind\b|kellogg|quaker|nestl|chobani|yoplait|dannon|hershey|doritos|lay's|nature valley|haagen|pringles|kirkland|starbucks|oikos|pepsi|cadbury|cheerios|m&m|snickers|kinder|ferrero|meiji|pocky|kit kat|nissin|nongshim|samyang|lotte|ajinomoto|kikkoman|lee kum kee|bibigo|calbee|want want|glico|jin ramen|indomie|ritz|nutella|skippy|jif\b", re.I)
best = {}
for row in table("branded_food"):
    fdc, brand, code = row[0], (row[2] or row[1]).strip(), row[4]
    if not valid(code) or row[16] or row[8].lower() != "g" or not row[7]:
        continue
    code = code.zfill(14)
    asia = code.startswith(("069", "0880", "049", "045", "0471", "0489"))
    if not (asia or brands.search(brand)) or not brand or not 1 <= float(row[7]) <= 1000:
        continue
    candidate = (int(fdc), brand, float(row[7]), asia)
    if code not in best or candidate > best[code]:
        best[code] = candidate

items = {str(v[0]): (k, *v[1:]) for k,v in best.items()}
names = {r[0]:r[2].strip() for r in table("food") if r[0] in items}
values = {k:{} for k in names}
nutrients = ("1008","1003","1005","1004","1079","2000","1093","1258")
for r in table("food_nutrient"):
    if r[1] in values and r[2] in nutrients and r[3]:
        values[r[1]][r[2]] = float(r[3])

counts, result = Counter(), []
for fdc in sorted(names, key=lambda k:(items[k][3],int(k)), reverse=True):
    code, brand, serving, _ = items[fdc]
    data = [values[fdc].get(n) for n in nutrients]
    if any(n is None for n in data[:4]) or not data[0] or counts[brand.lower()] >= 90:
        continue
    if any(x is not None and (not math.isfinite(x) or not 0 <= x <= limit)
           for x,limit in zip(data, [920,100,100,100,100,100,40000,100])):
        continue
    name = names[fdc]
    if brand.lower() not in name.lower():
        name = brand+" "+name
    name = " ".join(name.split())
    if len(name)>105 or "|" in name or not name:
        continue
    counts[brand.lower()] += 1
    result.append([code,int(fdc),name,serving,*data])
    if len(result)==4096:
        break

out = pathlib.Path(__file__).parent / "versions/0.5.1/package/products.js"
out.write_text("// USDA FoodData Central, Branded, April 2025. Values per 100 g.\nconst packagedProducts=" +
               json.dumps(sorted(result),separators=(",",":"),allow_nan=False)+";\n")
print(len(result), "products", len(counts), "brands")
