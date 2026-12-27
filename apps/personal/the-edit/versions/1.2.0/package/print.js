'use strict'

// Work in a common trim size so small previews and print files keep the same proportions.
function printCard(f,template=0,w=1800){
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(4,Math.round(w))
  canvas.height=Math.round(canvas.width*1.25)
  const c=canvas.getContext('2d'),scale=canvas.width/1200
  c.scale(scale,scale)
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  const ivory='#fcf8ee',wine='#68192c',ink='#2c211f',forest='#23473f',gold='#f0c49a'
  const east=T('"Hiragino Mincho ProN", "Songti SC"','"Songti SC", "Hiragino Mincho ProN"','"Hiragino Mincho ProN", "Songti SC"')
  const serif='"Times New Roman", Times, '+east+', serif'
  const display='Didot, '+serif
  const sans='"Helvetica Neue", Helvetica, "Hiragino Sans", "PingFang SC", sans-serif'
  const clean=s=>String(s??'').replace(/\s+/gu,' ').trim()
  const outfit=f.outfit.filter(id=>id!=null)
  const name=clean(titleOf(f)),note=clean(f.note)
  const number=String(lookNumber(f)??1).padStart(2,'0')
  const mode=clean(modes()[f.mode]).toUpperCase()
  const colors=palette(f).filter(Boolean).slice(0,6)
  const section=T('LOOK','造型','ルック')+'  '+number
  const valid=im=>im&&im.naturalWidth>0&&im.naturalHeight>0
  const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
  const glyphs=s=>segment?Array.from(segment.segment(s),g=>g.segment):Array.from(s)

  function paper(color,x=0,y=0,width=1200,height=1500){
    c.fillStyle=color;c.fillRect(x,y,width,height)
  }
  function rule(x,y,x2,y2,color,width=1.4){
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function frame(x,y,width,height,color,line=1.25){
    c.strokeStyle=color;c.lineWidth=line;c.strokeRect(x,y,width,height)
  }
  function shadow(blur,y){
    c.shadowColor='#240c1436';c.shadowBlur=blur*scale;c.shadowOffsetY=y*scale
  }
  function clip(x,y,width,height,fn){
    c.save();c.beginPath();c.rect(x,y,width,height);c.clip();fn();c.restore()
  }

  // Wrap CJK between characters, keeping closing punctuation with its word.
  // User-defined item names can contain long tokens, combining marks or emoji.
  function flow(str,width){
    const parts=str.match(/[a-zA-ZÀ-ž0-9]+(?:['’-][a-zA-ZÀ-ž0-9]+)*|\s+|[^a-zA-ZÀ-ž0-9\s]+/gu)||[]
    const lines=[]
    let line=''
    const append=word=>{
      if(!line&&!word.trim())return
      if(line&&c.measureText(line+word).width>width){
        const last=Array.from(line).pop()
        if((/^[、。，！？：；」』】）》…!,.:;?]/u.test(word)||/[（「『【《]$/u.test(line))&&last?.trim()){
          const split=line.slice(0,-last.length).trimEnd()
          if(split)lines.push(split)
          line=last
        }else{
          lines.push(line.trimEnd());line=''
        }
      }
      line+=line?word:word.trimStart()
    }
    for(const p of parts){
      if(/^[a-zA-ZÀ-ž0-9]/u.test(p)&&c.measureText(p).width<=width)append(p)
      else for(const g of glyphs(p))append(g)
    }
    if(line)lines.push(line.trimEnd())
    return lines
  }
  // Size to a rectangle first. Only exceptional overlength imports need truncation.
  function type(text,x,y,width,height,size,color,opts={}){
    const str=clean(text)
    if(!str||width<1)return
    const {family=serif,align='left',style='',lines=1,space=0,leading=1.23,min=18}=opts
    c.save()
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
    if('letterSpacing' in c)c.letterSpacing=space+'px'
    let words,pitch
    for(let px=size;px>=min;px--){
      c.font=(style?style+' ':'')+px+'px '+family
      pitch=px*leading
      words=lines===1?[str]:flow(str,width)
      if(words.length<=lines&&pitch*words.length<=height+1&&words.every(s=>c.measureText(s).width<=width))break
    }
    if(!words){c.restore();return}
    const count=Math.max(1,Math.min(lines,Math.floor((height+1)/pitch)))
    if(words.length>count||c.measureText(words[0]).width>width){
      words=words.slice(0,count)
      const tail=glyphs(words.pop()||'')
      while(tail.length&&c.measureText(tail.join('')+'…').width>width)tail.pop()
      words.push(tail.join('').trimEnd()+'…')
    }
    const a=x+(align==='center'?width/2:align==='right'?width:0)
    words.forEach((s,j)=>c.fillText(s,a,y+height/2+(j-(words.length-1)/2)*pitch,width))
    c.restore()
  }
  function label(text,x,y,width,col,align='left'){
    type(text,x,y-20,width,40,22,col,{family:sans,style:'500',space:3,align,min:15})
  }
  function signature(x,baseline,size,color){
    c.save();c.translate(x,baseline);c.scale(size/132,size/132)
    c.fillStyle=color;c.textBaseline='alphabetic';c.textAlign='left'
    c.font='132px '+display
    c.fillText('The',0,0)
    const gap=c.measureText('The').width+25
    c.font='italic 132px '+display
    c.fillText('Edit',gap,0)
    c.restore()
  }
  function swatches(center,y,maxWidth,radius,stroke){
    const n=colors.length
    if(!n)return
    const d=Math.min(radius*2.59,maxWidth/n),r=Math.min(radius,d*.415)
    colors.forEach((color,i)=>{
      c.beginPath();c.arc(center+(i-(n-1)/2)*d,y,r,0,Math.PI*2)
      c.fillStyle=color;c.fill();c.strokeStyle=stroke;c.lineWidth=1.25;c.stroke()
    })
  }
  function board(x,y,width){
    const h=width/1.22
    clip(x,y,width,h,()=>{
      if(f.background&&typeof papers!=='undefined')paper(papers[f.background],x,y,width,h)
      paintBoard(c,f,x,y,width,h)
    })
  }
  function item(id,x,y,width,height){
    const im=items[id]
    if(!valid(im))return
    const z=Math.min(width/im.width,height/im.height)
    const dw=im.width*z,dh=im.height*z
    c.save();shadow(11,6)
    c.drawImage(im,x+(width-dw)/2,y+(height-dh)/2,dw,dh)
    c.restore()
  }
  function caption(y,h,color,align='center'){
    if(note)return type(note,64,y,1072,h,36,color,{align,lines:3,leading:1.32,min:22})
    // Break a long inventory between complete names, balancing both rows.
    const names=outfit.map(id=>clean(itemName(id))).filter(Boolean)
    const list=names.join(' · ')
    c.save();c.font='30px '+serif
    let rows=[list]
    if(names.length>1&&c.measureText(list).width>1072){
      let smallest=Infinity
      for(let j=1;j<names.length;j++){
        const pair=[names.slice(0,j).join(' · '),names.slice(j).join(' · ')]
        const width=Math.max(...pair.map(s=>c.measureText(s).width))
        if(width<smallest){smallest=width;rows=pair}
      }
    }
    c.restore()
    rows.forEach((s,j)=>type(s,64,y+h/2-23+45*(j-(rows.length-1)/2),1072,46,30,color,{align}))
  }

  function gallery(){
    paper('#faf8f1')
    signature(59,149,130,ink)
    label(mode,624,81,512,wine,'right')
    type(section,637,99,501,65,41,ink,{align:'right',family:display,space:1})
    rule(63,192,1137,192,'#645040',1.7)
    board(53,219,1094)
    const gap=colors.length?colors.length*29+8:0
    rule(64,1173,600-gap,1173,'#96897b',1)
    rule(600+gap,1173,1136,1173,'#96897b',1)
    swatches(600,1173,348,19,'#3c291e3d')
    type(name||section,65,1210,1070,note?107:139,note?79:88,wine,{family:display,align:'center',lines:2,leading:1.15,min:26})
    if(note)caption(1315,141,ink)
    else caption(1348,114,ink)
  }

  function paste(x,y,width,angle){
    c.save();c.translate(x,y);c.rotate(angle)
    const edge=width*.041,h=(width-2*edge)/1.22+2*edge
    c.save();shadow(27,12);paper(ivory,0,0,width,h);c.restore()
    board(edge,edge,width-2*edge)
    c.restore()
  }
  // Detail prints are clipped photographs of the selected garments themselves.
  function detail(id,x,y,w,h,angle){
    const im=items[id]
    if(!valid(im))return
    c.save();c.translate(x+w*.5,y+h*.5);c.rotate(angle)
    c.save();shadow(13,6);paper(ivory,-w/2,-h/2,w,h);c.restore()
    const cut=7,boxW=w-2*cut,boxH=h-2*cut
    clip(-boxW/2,-boxH/2,boxW,boxH,()=>{
      paper('#e6dbce',-w/2,-h/2,w,h)
      const z=Math.max(w/im.width,h/im.height)*1.47
      c.rotate(-.093)
      c.drawImage(im,-im.width*z*.5,-im.height*z*.545,im.width*z,im.height*z)
    })
    c.restore()
  }
  function editorial(){
    paper(wine)
    const i=matchLook(f)
    const portrait=i>=0&&outfit.length===6?portraits[i]:null
    const picks=[3,0,5,2,1,4].map(j=>f.outfit[j]).filter(id=>id!=null&&valid(items[id]))
    signature(49,149,157,ivory)
    label(section,698,74,451,gold,'right')
    type(mode,698,86,451,78,45,ivory,{align:'right',family:display})
    if(valid(portrait)){
      const height=1032,width=height*portrait.naturalWidth/portrait.naturalHeight
      c.drawImage(portrait,54+(688-width)/2,207,width,height)
      const title=name||mode
      const lines=!title.includes(' ')&&glyphs(title).length<13?1:3
      type(title,776,228,380,259,69,ivory,{family:display,align:'center',lines,leading:1.15,min:25})
      swatches(961,520,329,19,'#ffffff80')
      paste(658,585,499,.054)
      picks.slice(0,2).forEach((id,j)=>detail(id,783+j*187,1084,164,147,j?.036:-.037))
      rule(56,1290,1144,1290,'#e8c8b493')
      caption(1302,144,ivory)
    }else{
      paste(70,217,1050,-.023)
      const n=Math.min(3,picks.length)
      picks.slice(0,n).forEach((id,j)=>detail(id,104+j*174,1056,152,148,[-.072,.057,-.022][j]))
      swatches(n?907:600,1163,409,23,'#ffffff76')
      type(name||section,64,1236,1072,90,67,ivory,{family:display,align:'center',lines:2,leading:1.16})
      caption(1328,131,ivory)
    }
  }

  // A route drawn as a single looping pen stroke, ending in a tiny airplane.
  function flight(){
    c.save();c.strokeStyle='#78938b';c.lineWidth=1.8;c.setLineDash([5,7])
    c.beginPath();c.moveTo(672,106)
    c.bezierCurveTo(756,114,866,36,906,76)
    c.bezierCurveTo(963,139,806,134,875,78)
    c.bezierCurveTo(921,41,978,99,1079,56);c.stroke()
    c.setLineDash([]);c.fillStyle=forest
    c.beginPath();c.arc(672,106,5,0,Math.PI*2);c.fill()
    c.translate(1110,45);c.rotate(-.39)
    c.beginPath();c.moveTo(-27,-12);c.lineTo(-20,-12);c.lineTo(-12,-5);c.lineTo(-3,-5)
    c.lineTo(-13,-31);c.lineTo(-6,-31);c.lineTo(11,-5);c.quadraticCurveTo(31,-6,31,0)
    c.quadraticCurveTo(31,6,11,5);c.lineTo(-6,31);c.lineTo(-13,31);c.lineTo(-3,5)
    c.lineTo(-12,5);c.lineTo(-20,12);c.lineTo(-27,12);c.lineTo(-23,0);c.closePath();c.fill();c.restore()
  }
  function packing(){
    paper('#eff3ed')
    signature(62,86,54,forest);flight()
    type(T('Packing list','行装清单','持ち物リスト'),58,100,720,126,96,forest,{family:display})
    label(section,797,148,339,forest,'right')
    type(mode,770,170,368,49,30,forest,{align:'right',family:sans,space:2})
    rule(62,247,1138,247,forest,2.4)
    const n=outfit.length,cols=n===4?2:Math.min(3,Math.max(1,n))
    const rows=Math.max(1,Math.ceil(n/cols)),rh=904/rows
    const cell=1076/cols
    outfit.forEach((id,i)=>{
      const row=Math.floor(i/cols),span=Math.min(cols,n-row*cols)
      const x=600-cell*span/2+(i%cols)*cell,y=249+row*rh
      const top=y+36,h=rh-146
      item(id,x+33,top,cell-66,h)
      if(i%cols)rule(x,y+28,x,y+rh-29,'#6b847464',1)
      const bw=Math.min(cell-40,450),start=x+(cell-bw)/2
      frame(start+1,y+rh-72,24,24,forest,1.8)
      type(itemName(id),start+42,y+rh-101,bw-42,82,29,ink,{lines:2,leading:1.2,min:19})
    })
    if(rows>1)rule(62,249+rh,1138,249+rh,'#6b84747f',1.2)
    rule(62,1155,1138,1155,forest,2.4)
    type(name||section,62,1183,722,108,66,forest,{family:display,lines:2,leading:1.16})
    swatches(970,1237,329,20,'#193e313b')
    if(note)caption(1290,145,ink,'left')
    else{
      const count=n===1?T('1 PIECE','1 件','1 点'):n+T(' PIECES',' 件',' 点')
      label(count,64,1357,520,forest)
      rule(63,1410,1137,1410,'#6b847490',1)
    }
  }
  if(template===1)editorial()
  else if(template===2)packing()
  else gallery()
  return canvas
}
