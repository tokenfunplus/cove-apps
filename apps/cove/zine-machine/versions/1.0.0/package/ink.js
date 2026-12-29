// All surfaces, including the saved proofs and the print PDF, use the same drawing code.
const Ink = (() => {
  "use strict";
  const pairs = [["#ff176d","#ffef15"],["#2359ed","#ff9451"],["#ff402c","#7adbd5"],["#6e39d6","#c5ff23"]];
  const pen="#18141a", cream="#fff4da", unit=600;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const canvas=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
  const images=new Map(), tints=new Map();
  const ratio=size=>size==="Letter"?17/11:420/297;
  const drawCache=new Map();
  const blankCrop=art=>({art,zoom:1,dx:0,dy:0,turn:0});
  function story(story,language) {
    const st=Stories[story<0?0:story];
    const upper=new Set([1,4,5,9,12,13,14,18,20,23,24,27,28,31,34,35,37,39]);
    const b={story,language,palette:st.palette,size:"A4",guides:true,pages:st.art.map((id,i)=>({
      ...blankCrop(id),text:story<0?"":st[language][i],
      style:["title","say","say","burst","box","say","box","box"][i],
      x:[.5,.39,.58,.38,.5,.46,.5,.5][i],y:i===0?.79:upper.has(id)?.16:.83,
      align:"center",scale:1
    }))};
    const add=(page,kind,x,y,size)=>b.pages[page].fx={kind,x,y,size,text:Lex["fx"+kind][["en","zh","ja","ko"].indexOf(language)]};
    if(story===0)add(0,0,.72,.158,.88);
    if(story===8){
      add(0,3,.73,.63,.88);
      add(2,2,.72,.81,.9);
      add(4,0,.24,.48,.83);
      add(5,5,.76,.78,.84);
      add(7,1,.7,.80,.86);
      b.pages[4].y=.63;b.pages[4].x=.63;b.pages[4].scale=.76;
      b.pages[5].scale=.81;
      b.pages[6].y=.86;b.pages[6].scale=.8;
    }
    return b;
  }
  function load(id,src) {
    if(!images.has(id)){
      const im=new Image();
      if(typeof id==="number")im.crossOrigin="anonymous";
      const task=(async()=>{
        im.src=src || (typeof id==="number"?"art/"+id+".webp":(await cove.media.get({id}))?.dataUrl||"");
        if(!im.src) throw Error("Missing photo");
        await im.decode();
        return im;
      })().catch(()=>{images.delete(id);return null});
      images.set(id,task);
      if(images.size>72) images.delete(images.keys().next().value);
    }
    return images.get(id);
  }
  // Separate the pink ink from the black illustrations. Photos get their own
  // two-screen halftone, with slightly offset ink on a warm paper stock.
  async function screen(id,n){
    const key=id+"."+n;
    if(tints.has(key))return tints.get(key);
    const im=await load(id);
    if(!im)return null;
    if(typeof id==="number"&&!n)return im;
    const stock=typeof id==="number";
    const k=Math.min(1,(stock?600:1500)/Math.max(im.width,im.height));
    const sheet=canvas(Math.max(1,Math.round(im.width*k)),Math.max(1,Math.round(im.height*k)));
    const ctx=sheet.getContext("2d",{willReadFrequently:true});
    ctx.fillStyle=cream;ctx.fillRect(0,0,sheet.width,sheet.height);
    ctx.drawImage(im,0,0,sheet.width,sheet.height);
    const data=ctx.getImageData(0,0,sheet.width,sheet.height),p=data.data;
    const rgb=pairs[n].map(x=>x.slice(1).match(/../g).map(s=>parseInt(s,16)));
    const freq=2*Math.PI/clamp(Math.min(sheet.width,sheet.height)/112,4,11);
    for(let i=0;i<p.length;i+=4){
      if(stock) {
        const pink=clamp((p[i]-p[i+1]-18)/214,0,1);
        for(let j=0;j<3;j++)p[i+j]+=pink*(rgb[0][j]-[255,10,103][j]);
      } else {
        const x=i/4%sheet.width,y=(i/4/sheet.width)|0;
        const l=(.27*p[i]+.63*p[i+1]+.1*p[i+2])/255;
        const dot=Math.cos((x+y)*freq)+Math.cos((x-y)*freq);
        const b=clamp((.36-l)*5+dot*.45,0,1);
        const a=clamp((.66-l)*4+Math.cos(x*freq)*Math.cos(y*freq)*.74,0,1);
        const hi=clamp((.89-l)*5+dot*.16,0,1);
        for(let j=0;j<3;j++)p[i+j]=(((1-hi)*[255,244,221][j]+hi*rgb[1][j])*(1-a)+rgb[0][j]*a)*(1-b)+20*b;
      }
    }
    ctx.putImageData(data,0,0);
    tints.set(key,sheet);
    if(tints.size>20)tints.delete(tints.keys().next().value);
    return sheet;
  }
  function wrap(ctx,text,width) {
    const lines=[];
    for(const block of text.split("\n")){
      let line="";
      for(const part of block.match(/(?:[a-zA-Z0-9’'-]+|.)[.,!?…。，、！？」』）]*/gu)||[]){
        if(ctx.measureText(line+part).width>width&&line.trim()){lines.push(line.trim());line=""}
        if(!line&&!part.trim())continue;
        if(ctx.measureText(part).width>width){
          for(const c of part.match(/.[.,!?…。，、！？」』）]*/gu)||[]){
            if(line&&ctx.measureText(line+c).width>width){lines.push(line);line=""}
            line+=c;
          }
        }else line+=part;
      }
      if(line.trim())lines.push(line.trim());
    }
    return lines;
  }
  function balloon(ctx,p,h,colors){
    const {style,text,align}=p;
    if(!text.trim())return null;
    const title=style==="title",burst=style==="burst",say=style==="say";
    const limit=title?450:burst?340:say?362:398;
    let fs=(title?126:burst?73:48)*p.scale,lines,lineH;
    const content=text.trim().replace(/\s+/g," ");
    do{
      ctx.font=(title||burst?'900 '+fs+'px Impact,"Arial Black",sans-serif':'italic 900 '+fs+'px "Arial Black","Avenir Next",sans-serif');
      lines=wrap(ctx,content,limit);
      lineH=fs*(title?1.03:1.16);
      const wordFits=(content.match(/[a-zA-Z0-9’'-]{4,18}[.!?,…]*/g)||[]).every(w=>ctx.measureText(w).width<=limit);
      if(lines.length*lineH<(title?248:215)&&(wordFits||fs<26)&&(!title||content.length>12||lines.length<=1))break;
      fs-=2;
    }while(fs>16);
    const l=Math.max(75,...lines.map(s=>ctx.measureText(s).width));
    const w=l+(say?108:burst?144:62),hh=lineH*lines.length+(say?68:burst?106:38);
    const x=clamp(p.x*600,w/2+43,600-w/2-43),y=clamp(p.y*h,hh/2+72,h-hh/2-72);
    const angle=title?-.083:burst?-.095:style==="box"?-.033:.018;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.lineJoin="round";ctx.lineWidth=7;ctx.strokeStyle=pen;
    const path=new Path2D();
    if(burst){
      for(let a=0;a<36;a++){
        const r=a%2?.84:1.08;
        path.lineTo(Math.cos(a*Math.PI/18)*w/2*r,Math.sin(a*Math.PI/18)*hh/2*r);
      }
    }else if(say){
      const sy=p.y<.5?1:-1;
      const sx=p.x<.5?1:-1;
      path.moveTo(sx*w*.13,sy*hh*.48);
      path.lineTo(sx*w*.27,sy*(hh*.5+56));
      path.lineTo(sx*w*.24,sy*hh*.43);
      path.bezierCurveTo(sx*w*.67,sy*hh*.32,sx*w*.57,-sy*hh*.5,0,-sy*hh*.5);
      path.bezierCurveTo(-sx*w*.69,-sy*hh*.5,-sx*w*.68,sy*hh*.63,sx*w*.13,sy*hh*.48);
    }else{
      path.moveTo(-w/2+(title?20:0),-hh/2);path.lineTo(w/2+4,-hh/2+1);
      path.lineTo(w/2-(title?20:0),hh/2);path.lineTo(-w/2-3,hh/2-2);
    }
    path.closePath();
    ctx.save();ctx.translate(8,10);ctx.fillStyle=pen;ctx.fill(path);ctx.stroke(path);ctx.restore();
    ctx.fillStyle=title||burst?colors[1]:say?cream:pen;
    ctx.fill(path);ctx.stroke(path);
    ctx.fillStyle=style==="box"?cream:pen;
    ctx.textAlign=align;ctx.textBaseline="middle";
    if(title)ctx.transform(1,0,-.124,1,0,0);
    lines.forEach((s,i)=>{
      const dx=align==="center"?0:align==="left"?-l/2:l/2;
      const dy=(i-(lines.length-1)/2)*lineH+fs*.035;
      ctx.fillText(s,dx,dy,limit);
    });
    ctx.restore();
    return {x:x/600,y:y/h,w:w/600,h:hh/h};
  }
  // Letterpress sound stamps. Coordinates are in a 240 by 145 design space.
  // The physical page, the drawer and the saved card use the same paths.
  const dies=[
    "M-114 12 -83 -8 -107 -35 -53 -32 -62 -59 -20 -35 6 -62 19 -37 73 -53 64 -29 112 -33 87 -8 111 10 78 17 88 45 36 30 12 58 -10 34 -65 53 -59 29 -111 36 -82 16Z",
    "M-91 -9 -88 -57 -48 -36 Q0 -50 43 -33 L92 -55 90 -5 Q113 46 1 48 -110 48 -91 -9Z",
    "M-69 32 Q-117 38 -103 0 Q-98 -19 -75 -19 Q-72 -57 -32 -40 Q-5 -70 28 -41 Q64 -62 75 -28 Q113 -28 102 9 Q96 37 69 32 Q59 56 32 38 Q4 62 -15 40 Q-55 56 -69 32Z",
    "M-113 -43 -49 -27 -66 -64 -4 -39 27 -61 38 -38 109 -57 83 -15 114 2 79 15 100 40 44 28 31 59 -5 35 -59 63 -46 29 -110 47 -81 14 -112 3 -82 -11Z",
    "M-97 9 C-132 -49 -55 -65 -6 -39 C24 -65 116 -60 99 -3 Q82 28 18 45 L-1 59 -14 45 Q-82 43 -97 9Z",
    "M-113 -31 -16 -31 -38 -56 108 -36 71 -8 111 -9 16 57 31 32 -93 32 -67 12 -111 10 -80 -1Z"
  ].map(d=>new Path2D(d));
  function stamp(ctx,f,colors){
    const k=f.kind,die=dies[k],dark=k===1||k===5;
    ctx.save();ctx.rotate([-.16,.1,-.12,.12,-.13,-.16][k]);
    ctx.lineJoin="round";ctx.lineCap="round";
    const draw=(d,fill,line,weight)=>{
      ctx.strokeStyle=line;ctx.lineWidth=weight;ctx.stroke(d);
      ctx.fillStyle=fill;ctx.fill(d);
    };
    ctx.save();ctx.translate(6,7);draw(die,pen,cream,15);ctx.restore();
    draw(die,pen,cream,15);draw(die,dark?pen:k===2?cream:k===4?colors[0]:colors[1],pen,7);
    ctx.save();ctx.clip(die);ctx.fillStyle=dark?colors[0]:pen;ctx.globalAlpha=dark?.65:.26;
    for(let y=-51;y<61;y+=8)for(let x=-110;x<=110;x+=8){
      if(Math.abs(y)<23&&Math.abs(x)<70)continue;
      ctx.beginPath();ctx.arc(x+(y%16>0?4:0),y,1.7,0,7);ctx.fill();
    }
    ctx.restore();
    if(k===1){
        ctx.fillStyle=colors[0];ctx.fill(new Path2D("M-82 -45 -61 -35 -82 -26Z M84 -44 64 -34 84 -26Z"));
        ctx.strokeStyle=pen;ctx.lineWidth=4;
        ctx.stroke(new Path2D("M-94 -4 -115 -9 M-94 4 -116 8 M94 -4 115 -9 M94 4 116 8"));
    }
    if(k===2||k===4){
      const star=new Path2D("M0 -13 4 -3 12 0 4 3 0 13 -4 3 -12 0 -4 -3Z");
      for(const x of [-1,1]){ctx.save();ctx.translate(91*x,-29*x);draw(star,colors[1],pen,4);ctx.restore()}
    }
    ctx.transform(1,0,-.16,1,0,0);
    ctx.font='900 53px Impact, "Arial Black", sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.lineWidth=6;ctx.strokeStyle=dark||k===4?pen:cream;
    ctx.strokeText(f.text,1,1,152);ctx.fillStyle=dark||k===4?colors[1]:pen;
    ctx.fillText(f.text,1,1,152);
    ctx.restore();
  }
  function imprint(ctx,p,H,colors){
    const f=p.fx;if(!f)return null;
    const s=f.size,mx=134*s/600,my=91*s/H;
    const x=clamp(f.x,.06+mx,.94-mx),y=clamp(f.y,.05+my,.95-my);
    ctx.save();ctx.translate(600*x,H*y);ctx.scale(s,s);stamp(ctx,f,colors);ctx.restore();
    return {x,y,w:236*s/600,h:132*s/H};
  }
  function swatch(el,kind,text,ink){
    el.width=272;el.height=176;
    const ctx=el.getContext("2d");ctx.translate(136,85);stamp(ctx,{kind,text},pairs[ink]);
  }
  async function render(book,i,width=620){
    const p={...book.pages[i]},H=unit*ratio(book.size),h=Math.round(width*ratio(book.size)),colors=pairs[book.palette];
    const key=JSON.stringify([p,i,width,book.palette,book.size]);
    if(drawCache.has(key))return drawCache.get(key);
    const im=await screen(p.art,book.palette);
    const c=canvas(width,h),ctx=c.getContext("2d");
    ctx.scale(width/unit,h/H);
    ctx.fillStyle=cream;ctx.fillRect(0,0,unit,H);
    const m=29,fw=600-2*m,fh=H-2*m;
    ctx.save();ctx.translate(300,H/2);
    ctx.beginPath();ctx.rect(-fw/2,-fh/2,fw,fh);ctx.clip();
    if(im){
      const rot=p.turn%2,w=rot?im.height:im.width,v=rot?im.width:im.height;
      const sc=Math.max(fw/w,fh/v)*p.zoom;
      const ax=(w*sc-fw)/2,ay=(v*sc-fh)/2;
      ctx.translate(clamp(p.dx*600,-ax,ax),clamp(p.dy*H,-ay,ay));
      c.pan={x:ax/600,y:ay/H};
      ctx.rotate(p.turn*Math.PI/2);
      ctx.drawImage(im,-im.width*sc/2,-im.height*sc/2,im.width*sc,im.height*sc);
    }else{
      c.missing=true;
      ctx.fillStyle=colors[0];ctx.fillRect(-300,-H/2,600,H);
      ctx.font="120px Impact";ctx.fillStyle=pen;ctx.fillText("?",-25,15);
    }
    ctx.restore();
    ctx.strokeStyle=pen;ctx.lineWidth=7;ctx.strokeRect(m,m,fw,fh);
    c.box=balloon(ctx,p,H,colors);
    c.stamp=imprint(ctx,p,H,colors);
    if(!c.missing) {
      drawCache.set(key,c);
      if(drawCache.size>38)drawCache.delete(drawCache.keys().next().value);
    }
    return c;
  }
  async function pages(book,width=880){
    const all=await Promise.all(book.pages.map((_,i)=>render(book,i,width)));
    if(all.some(c=>c.missing)) throw Error("missing");
    return all;
  }
  function display(el,source){
    el.width=source.width;el.height=source.height;
    el.getContext("2d").drawImage(source,0,0);
    el.box=source.box;el.stamp=source.stamp;el.pan=source.pan;el.classList.toggle("missing",!!source.missing);
  }
  function forget(id){images.delete(id);tints.clear();drawCache.clear()}
  return {render,swatch,load,forget,ratio,display,canvas,pairs,story,pages,clamp,blankCrop};
})();
