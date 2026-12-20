from pathlib import Path
from io import BytesIO
from zipfile import ZipFile
import json,base64,csv
from PIL import Image,ImageChops,ImageStat
from pypdf import PdfReader
import pypdfium2 as pdf
dest=Path("tests/out")
def read(name):
    return PdfReader(dest/(name+".pdf"))
source=[page.extract_text() for doc in ("Tidal Atlas","Light Studies") for page in PdfReader("samples/"+doc+".pdf").pages]
def check(name,indices):
    texts=[page.extract_text() for page in read(name).pages]
    assert texts==[source[i-1] for i in indices],name
check("merged",range(1,9))
check("extract",[2,5,7])
check("transfer",[2,5,7])
check("odd",[1,3,5,7])
for file in ("marks","resize","crop"):check(file,[2])
with ZipFile(dest/"split.zip") as z:
    parts=[PdfReader(BytesIO(z.read(name))) for name in z.namelist()]
    assert [len(doc.pages) for doc in parts]==[3,3,2]
    assert [p.extract_text() for doc in parts for p in doc.pages]==source
assert abs(read("crop").pages[0].cropbox.width-432)<.1
assert abs(read("resize").pages[0].mediabox.width-595.28)<.1
assert read("revised").metadata.title=="Revised"
assert not read("clean").metadata and "/Metadata" not in read("clean").root_object
assert "/Metadata" in read("meta").root_object
assert [v.get("/V") for v in read("filled").get_fields().values()]==["Mia \u7530\u4e2d","/Yes","Blue","/Two"]
assert len(read("photos").pages)==2
assert Image.open(dest/"embedded.png").size==(680,880)
assert (dest/"compressed.pdf").stat().st_size<(dest/"photo.jpg").stat().st_size
assert list(csv.reader((dest/"table.csv").read_text("utf-8-sig").splitlines()))[1]==["001","'=2+2"]
assert "harbor" in (dest/"read.txt").read_text() and "### Along" in (dest/"read.md").read_text()
assert base64.b64decode(json.loads((dest/"transfer.json").read_text())["base64"])==(dest/"transfer.pdf").read_bytes()
for name in ["marks","rotation","filled","resize","photos","crop","compressed","transfer"]:
    doc=pdf.PdfDocument(dest/(name+".pdf"))
    if name=="filled":doc.init_forms()
    page=doc[0]
    im=page.render(scale=96/72).to_pil().convert("RGB")
    if name=="marks":
        display=Image.open(dest/"marked.png").convert("RGB")
        actual=im.resize(display.size)
        delta=ImageStat.Stat(ImageChops.difference(actual,display)).mean
        print("Mean absolute channel differences vs PDFium",delta)
        assert max(delta)<8
    im.thumbnail((520,720))
    im.save("proofs/"+name+".png")
print("PASS pypdf and PDFium round trips, order, text, dimensions, forms, metadata, compression, CSV, transfer and marks")
