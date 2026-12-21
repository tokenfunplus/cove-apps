from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import black, white
from pathlib import Path
from PIL import Image
from pypdf import PdfReader,PdfWriter
from pypdf.generic import DecodedStreamObject,NameObject
import random
dest=Path("tests/out")
dest.mkdir(exist_ok=True)
c=Canvas(str(dest/"form.pdf"),pagesize=(500,700))
c.drawString(60,640,"Test form")
form=c.acroForm
form.textfield(name="Name",x=60,y=560,width=270,height=24)
form.checkbox(name="OptIn",x=60,y=500)
form.choice(name="Color",options=["Red","Green","Blue"],value="Red",x=60,y=440,width=120,height=24)
form.radio(name="Option",value="One",x=60,y=360,selected=True)
form.radio(name="Option",value="Two",x=120,y=360,selected=False)
c.save()
c=Canvas(str(dest/"table.pdf"),pagesize=(400,560))
c.setTitle("Report");c.setAuthor("Synthetic")
for i,row in enumerate([["Code","Value"],["001","=2+2"],["002","15"],["person@example.test","202-555-0123"]]):
 for j,col in enumerate(row):c.drawString(26+j*200,480-i*28,col)
c.save()
doc=PdfWriter(clone_from=str(dest/"table.pdf"))
xml=DecodedStreamObject()
xml.set_data(b"<x:xmpmeta xmlns:x='adobe:ns:meta/'/>")
xml.update({NameObject("/Type"):NameObject("/Metadata"),NameObject("/Subtype"):NameObject("/XML")})
doc.root_object[NameObject("/Metadata")]=doc._add_object(xml)
doc.write(dest/"meta.pdf")
doc=PdfWriter(clone_from=str(dest/"table.pdf"));doc.encrypt("test-input");doc.write(dest/"locked.pdf")
doc=PdfWriter(clone_from=str(dest/"table.pdf"));doc.pages[0].rotate(90);doc.write(dest/"rotate.pdf")
im=Image.frombytes("RGB",(680,880),random.Random(67).randbytes(680*880*3))
im.save(dest/"photo.jpg",quality=98)
(dest/"bad.pdf").write_bytes(b"Not a PDF")
import pypdfium2 as pdf
doc=pdf.PdfDocument("samples/Tidal Atlas.pdf")
doc[1].render(scale=2.5).to_pil().save(dest/"scan.png")
