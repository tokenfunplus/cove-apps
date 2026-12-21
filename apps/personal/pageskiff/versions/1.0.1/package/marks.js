// All mark positions are in the visual coordinate system of the source page.
function drawMark(ctx,p,m){
  ctx.save();
  ctx.lineWidth=m.width||2;
  ctx.lineCap=ctx.lineJoin="round";
  ctx.globalAlpha=m.alpha??1;
  ctx.strokeStyle=ctx.fillStyle=m.color;
  const x=m.x*p.w,y=m.y*p.h;
  if(m.type==="line"){
    for(const c of m.cells){
      if(m.under)ctx.fillRect(c.x,c.y+1,c.w,Math.max(1,c.h*.09));
      else ctx.fillRect(c.x,c.y-c.h*.8,c.w,c.h);
    }
  }else if(m.type==="draw"){
    for(const stroke of m.strokes){
      const [[x0,y0]]=stroke,[x1,y1]=stroke.at(-1);
      ctx.beginPath();ctx.moveTo(x0,y0);
      if(m.shape===0)for(const point of stroke)ctx.lineTo(...point);
      if(m.shape===1){
        const a=Math.atan2(y1-y0,x1-x0),r=Math.max(m.width*4,11);
        ctx.lineTo(x1,y1);
        for(const d of [-.5,.5]){ctx.moveTo(x1,y1);ctx.lineTo(x1-r*Math.cos(a+d),y1-r*Math.sin(a+d))}
      }
      if(m.shape===2)ctx.rect(x0,y0,x1-x0,y1-y0);
      ctx.stroke();
    }
  }else if(m.type==="labels"){
    ctx.font=m.size+"px sans-serif";ctx.textAlign=m.align;
    ctx.fillText(m.top,x,.045*p.h,p.w*.9);ctx.fillText(m.bottom,x,.955*p.h,p.w*.9);
  }else{
    ctx.translate(x,y);ctx.rotate(m.angle*Math.PI/180);
    if(m.img){
      const w=p.w*m.size/100,h=w*m.img.height/m.img.width;
      ctx.drawImage(m.img,-w/2,-h/2,w,h);
    }else{
      ctx.font=m.size+"px "+m.font;ctx.textAlign="center";ctx.textBaseline="middle";
      const lines=m.text.split("\n");
      lines.forEach((line,i)=>{
        const y=(i-(lines.length-1)/2)*m.size*1.2;
        if(m.note){
          const w=Math.min(ctx.measureText(line).width,p.w*.92);
          ctx.fillStyle="#fff19b";ctx.fillRect(-w/2-4,y-m.size*.65,w+8,m.size*1.3);ctx.fillStyle=m.color;
        }
        ctx.fillText(line,0,y,p.w*.94);
      });
    }
  }
  ctx.restore();
}
function pointerDraw(canvas,point,start,move){
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();canvas.setPointerCapture(e.pointerId);start(point(e));
  };
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(point(e))};
  canvas.onpointerup=e=>{if(canvas.hasPointerCapture(e.pointerId)){move(point(e));canvas.releasePointerCapture(e.pointerId)}};
}
function coord(c,e){
  const box=c.getBoundingClientRect();
  return [Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)),Math.min(1,Math.max(0,(e.clientY-box.top)/box.height))];
}
function markTool(id,list){
  dialog.className="editor";
  const single=["26","31","32"].includes(id),choice=select(t(single?"Page":"Preview"),list.map(fileLabel));
  const page=()=>list[choice.selectedIndex];
  let text,color,size,font,top,bottom,align,opacity,angle,upload,ink,shape,line,mode,stampImage,signature=false;
  let strokes=[],canvas,base,stamp=0;
  if(["25","27","32"].includes(id))text=field(id==="32"?"Note":"Text","","text");
  if(id==="29"){top=field("Header");bottom=field("Footer");align=select(t("Alignment"),["Left","Center","Right"].map(k=>t(k)));cols(top,bottom)}
  if(id==="32")shape=select(t("Shape"),["Pen","Arrow","Rectangle","Note"].map(k=>t(k)));
  if(id==="25")font=select(t("Font"),["Sans","Serif","Mono"].map(k=>t(k)));
  if(id==="31"){
    mode=select(t("Style"),[t("Highlight"),t("Underline")]);
    line=select(t("Passage"),[]);info(t("Click a line on the page or choose a passage."),"scope");
  }
  if(id!=="26")color=field("Color",id==="31"?"#ffd300":id==="32"?"#c64725":"#163d37","color");
  if(id!=="31"){
    size=field(id==="26"?"Width (%)":"Size",({"25":20,"26":32,"27":48,"29":12,"32":3})[id],"number",1,id==="26"?100:144);
    if(color)cols(color,size);
  }
  if(id==="27"){
    opacity=field("Opacity (%)",25,"number",1,100);
    angle=field("Angle",-30,"number",-180,180);cols(opacity,angle);
  }
  if(["26","27"].includes(id)){
    upload=field("Image","", "file");upload.accept="image/jpeg,image/png";
    upload.onchange=async()=>{
      const input=upload.files[0];if(!input)return;
      try{
        const img=await raster(new Uint8Array(await input.arrayBuffer()));
        if(!upload.isConnected)return;
        stampImage=img;refresh();
      }catch{message("Could not process this file.")}
    };
  }
  if(id==="26"){
    info(t("Draw here or choose an image."));
    ink=surface(900,210);ink.className="signPad";body.append(ink);
    const ctx=ink.getContext("2d");ctx.strokeStyle="#112536";ctx.lineWidth=5;ctx.lineCap="round";
    pointerDraw(ink,e=>coord(ink,e).map((v,i)=>v*(i?ink.height:ink.width)),
      pt=>{stampImage=null;ctx.beginPath();ctx.moveTo(...pt)},
      pt=>{signature=true;ctx.lineTo(...pt);ctx.stroke();refresh()});
    body.append(button(t("Clear"),()=>{ctx.clearRect(0,0,ink.width,ink.height);signature=false;stampImage=null;upload.value="";refresh()},"framed"));
  }
  let x,y;
  if(!["29","31"].includes(id)){
    x=field("X (%)",50,"number",0,100);y=field("Y (%)",id==="26"?80:50,"number",0,100);cols(x,y);
    info(t(id==="32"?"Draw directly on the page.":"Click the page to position the mark."),"scope");
  }
  const slot=element("div","board");
  const controls=element("section","params");
  const panel=element("div","markPanel");
  const items=[...body.children];
  for(const item of items)if(!item.matches("p:first-child,.pageList,p.scope:nth-child(2)"))controls.append(item);
  body.querySelector(".pageList")?.remove();
  panel.append(controls,slot);body.append(panel);
  if(id==="32")controls.append(button(t("Undo"),()=>{strokes.pop();refresh()},"framed"));
  const build=p=>{
    const left=+(x?.value??50)/100,up=+(y?.value??50)/100;
    const m={type:"text",x:left,y:up,text:text?.value||"",font:["sans-serif","serif","monospace"][font?.selectedIndex||0],size:+size?.value||12,color:color?.value||"#112536",angle:+angle?.value||0,alpha:opacity?opacity.value/100:1};
    if(id==="26"||id==="27")m.img=stampImage||(signature?ink:null);
    if(id==="31"){
      const under=!!mode.selectedIndex;
      Object.assign(m,{type:"line",cells:p.lines[line.options[line.selectedIndex]?.value]?.cells||[],under,alpha:under?1:.36});
    }
    if(id==="29")Object.assign(m,{type:"labels",x:[.05,.5,.95][align.selectedIndex],align:["left","center","right"][align.selectedIndex],top:top.value,bottom:bottom.value});
    if(id==="32"){
      if(shape.selectedIndex!==3)Object.assign(m,{type:"draw",strokes,width:+size.value,shape:shape.selectedIndex});
      else m.note=true;
    }
    return m;
  };
  const updated=p=>({marks:[...(settings(p).marks||[]),build(p)]});
  const apply=action(t("Apply"),()=>changePages(single?[page()]:list,updated),true);
  function refresh(){
    const p=page(),m=build(p);
    if(shape)text.parentNode.hidden=shape.selectedIndex!==3;
    const valid=m.type==="labels"?m.top||m.bottom:m.type==="line"?m.cells.length:m.type==="draw"?strokes.some(s=>s.length>1):m.img||m.text.trim();
    apply.disabled=!base||!valid||[size,x,y,opacity,angle].some(e=>e&&!e.checkValidity());
    if(!base||!canvas)return;
    const ctx=canvas.getContext("2d"),g=layout(p);
    ctx.drawImage(base,0,0);
    if(!apply.disabled)overlays(ctx,p,list,{...settings(p),marks:[m]},canvas.width/g.W,false);
  }
  async function showPage(){
    const version=++stamp,p=page(),g=layout(p);
    strokes=[];base=null;apply.disabled=true;
    if(line){
      line.replaceChildren();
      p.lines.forEach((row,i)=>{if(row.cells.every(c=>c.straight))line.add(new Option(row.text,String(i)))});
      if(!line.length){slot.textContent=t("These pages contain no text.");return}
    }
    try{
      const bg=await picture(p,list,Math.min(1200/g.W,1500/g.H));
      if(stamp!==version||!slot.isConnected)return;
      base=bg;canvas=surface(bg.width,bg.height);canvas.className="artboard";slot.replaceChildren(canvas);
      const sourcePoint=e=>{
        const [u,v]=coord(canvas,e);
        return [g.x+(u*g.W-g.dx)/g.k,g.y+(v*g.H-g.dy)/g.k];
      };
      const place=pt=>{
        if(line){
          let min=Infinity,index=-1;
          for(const option of line.options){
            for(const cell of p.lines[Number(option.value)].cells){
              const distance=Math.hypot(Math.max(0,cell.x-pt[0],pt[0]-cell.x-cell.w),pt[1]-cell.y+cell.h*.4);
              if(distance<min){min=distance;index=option.index}
            }
          }
          if(index!==-1){line.selectedIndex=index;refresh()}
          return;
        }
        if(!x)return;
        x.value=Math.max(0,Math.min(100,Math.round(pt[0]/p.w*100)));
        y.value=Math.max(0,Math.min(100,Math.round(pt[1]/p.h*100)));refresh();
      };
      pointerDraw(canvas,sourcePoint,pt=>{
        if(shape&&shape.selectedIndex!==3)strokes.push([pt]);else place(pt);
      },pt=>{
        if(shape&&shape.selectedIndex!==3){strokes.at(-1)?.push(pt);refresh()}else place(pt);
      });
      refresh();
    }catch{message("Could not process this file.")}
  }
  body.querySelectorAll("input,select").forEach(el=>el.oninput=refresh);
  choice.onchange=showPage;
  if(shape)shape.onchange=()=>{size.value=shape.selectedIndex===3?18:3;strokes=[];refresh()};
  if(mode)mode.onchange=()=>{color.value=mode.selectedIndex?"#dc4318":"#ffd300";refresh()};
  showPage();
}
function formTool(list){
  const file=files.get(list[0].source);
  if(!file?.hasForm){info(t("No supported form fields."));return}
  if(file.list.length!==list.length||list.some((p,i)=>p!==file.list[i])){info(t("Keep the complete form in original order"));return}
  if(file.src.catalog.lookup(key("AcroForm")).has(key("XFA"))){info(t("No supported form fields."));return}
  const controls=[];
  function get(f){
    if(f instanceof PDFLib.PDFTextField)return f.getText()||"";
    if(f instanceof PDFLib.PDFCheckBox)return f.isChecked();
    if(f instanceof PDFLib.PDFRadioGroup)return f.getSelected()||"";
    return f.getSelected().join("\n");
  }
  for(const f of file.src.getForm().getFields()){
    const name=f.getName();let el;
    if(f.isReadOnly()||f.isPassword?.()||f.isMultiselect?.()){info(name+" · "+t("Read only"));continue}
    if(f instanceof PDFLib.PDFTextField){
      el=field("Text",get(f),f.isMultiline()?"textarea":"text");
      if(f.getMaxLength())el.maxLength=f.getMaxLength();
    }else if(f instanceof PDFLib.PDFCheckBox){el=field("Text","","checkbox");el.checked=get(f)}
    else if(f instanceof PDFLib.PDFRadioGroup||f instanceof PDFLib.PDFDropdown||f instanceof PDFLib.PDFOptionList){
      el=select("",["",...f.getOptions()]);el.selectedIndex=Math.max(0,1+f.getOptions().indexOf(get(f)));
    }else{info(name+" · "+t("Read only"));continue}
    el.parentNode.replaceChildren(document.createTextNode(name),el);
    controls.push({el,name,before:get(f)});
  }
  if(!controls.length){info(t("No supported form fields."));return}
  action(t("Create PDF"),()=>busy(labelFor("33"),async active=>{
    const doc=await readPDF(await createPDF(list,active)),form=doc.getForm(),expected=[];
    for(const {name,el,before} of controls){
      active();
      const f=form.getField(name),value=el.type==="checkbox"?el.checked:el.tagName==="SELECT"?el.selectedOptions[0].text:el.value;
      if(before===value)continue;
      if(f instanceof PDFLib.PDFTextField){
        f.setText(value);
        if(/[^\x20-\x7e\n\r]/.test(value)){
          const {width,height}=f.acroField.getWidgets()[0].getRectangle(),c=surface(width*3,height*3),ctx=c.getContext("2d");
          const lines=value.split("\n"),step=c.height/lines.length;
          ctx.font=Math.min(step*.79,46)+"px sans-serif";ctx.textBaseline="middle";
          lines.forEach((s,i)=>ctx.fillText(s,5,(i+.5)*step,c.width-10));
          f.setImage(await doc.embedPng(await pixels(c)));
        }else f.defaultUpdateAppearances(await doc.embedFont(PDFLib.StandardFonts.Helvetica));
      }else if(f instanceof PDFLib.PDFCheckBox)value?f.check():f.uncheck();
      else{
        if(value)f.select(value);else f.clear();
        if(!(f instanceof PDFLib.PDFRadioGroup))f.defaultUpdateAppearances(await doc.embedFont(PDFLib.StandardFonts.Helvetica));
      }
      expected.push([name,value]);
    }
    const bytes=await doc.save({updateFieldAppearances:false}),saved=(await readPDF(bytes)).getForm();
    for(const [name,val] of expected)if(get(saved.getField(name))!==val)fail("Verification failed");
    active();readyFile("Filled.pdf",bytes,()=>info(t("Verified fields")+" · "+expected.length));
  }),true);
}
