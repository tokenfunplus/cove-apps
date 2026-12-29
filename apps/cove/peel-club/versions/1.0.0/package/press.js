// Coordinates are in thousandths of the square work area. Print size lives on the sheet.
const Press = (() => {
  const art = id => 'art/' + id + '.webp'
  const canvas = (w, h=w) => {
    const c=document.createElement('canvas')
    c.width=w
    c.height=h
    return c
  }
  const cache=new Map()
  const load=async id=>{
    if(cache.has(id)) return cache.get(id)
    const img=new Image()
    img.crossOrigin='anonymous'
    if(id.startsWith('@')){
      const asset=await cove.media.get({id:id.slice(1)})
      if(!asset)throw Error('missing')
      img.src=asset.dataUrl
    }else img.src=id.startsWith('data:')?id:art(id)
    await img.decode()
    if(cache.size>20) cache.delete(cache.keys().next().value)
    cache.set(id,img)
    return img
  }

  function trim(c,cutoff=5) {
    const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data
    let x1=w,y1=h,x2=-1,y2=-1
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[4*(x+y*w)+3]>cutoff){
      if(x<x1)x1=x
      if(y<y1)y1=y
      if(x>x2)x2=x
      if(y>y2)y2=y
    }
    if(x2<0) throw Error('empty')
    const out=canvas(x2-x1+1,y2-y1+1)
    out.getContext('2d').drawImage(c,-x1,-y1)
    return out
  }
  const crops=new WeakMap()
  async function artwork(id) {
    const img=await load(id)
    if(crops.has(img)) return crops.get(img)
    const c=canvas(img.width,img.height)
    c.getContext('2d').drawImage(img,0,0)
    const crop=trim(c,22)
    crops.set(img,crop)
    return crop
  }

  // Squared Euclidean distance to foreground, separable lower envelope of parabolas.
  function distances(data,n) {
    const d=new Float32Array(n*n),v=new Int32Array(n),z=new Float64Array(n+1),f=new Float32Array(n)
    for(let y=0;y<n;y++){
      let last=-n*4
      for(let x=0;x<n;x++){
        const i=y*n+x
        if(data[i*4+3]>96)last=x
        d[i]=(x-last)**2
      }
      last=n*5
      for(let x=n-1;x>=0;x--){
        const i=y*n+x
        if(data[i*4+3]>96)last=x
        d[i]=Math.min(d[i],(last-x)**2)
      }
    }
    for(let x=0;x<n;x++){
      for(let y=0;y<n;y++) f[y]=d[x+y*n]
      let k=0
      v[0]=0; z[0]=-Infinity; z[1]=Infinity
      for(let q=1;q<n;q++){
        let s
        do {
          const p=v[k]
          s=((f[q]+q*q)-(f[p]+p*p))/(2*(q-p))
          if(s>z[k])break
          k--
        }while(k>=0)
        v[++k]=q;z[k]=s;z[k+1]=Infinity
      }
      k=0
      for(let y=0;y<n;y++){
        while(z[k+1]<y)k++
        d[x+y*n]=Math.sqrt((y-v[k])**2+f[v[k]])
      }
    }
    return d
  }

  function letter(layer){
    // Split long lines at a word or grapheme boundary without splitting emoji.
    const chars=Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(layer.text),s=>s.segment)
    const units=chars.reduce((n,c)=>n+(c.codePointAt(0)>255?1.6:1),0)
    if(units<(layer.fit?12:17))return singleLine(layer)
    const mid=Math.round(chars.length/2)
    const split=chars.map((c,i)=>c===' '?i:0).filter(i=>i&&Math.abs(i-mid)<4).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0]||mid
    const lines=[chars.slice(0,split),chars.slice(split)].map(ch=>singleLine({...layer,text:ch.join('').trim()}))
    const w=Math.max(...lines.map(c=>c.width)),out=canvas(w,lines[0].height+lines[1].height+10)
    lines.forEach((img,i)=>out.getContext('2d').drawImage(img,(w-img.width)/2,i?lines[0].height+10:0))
    return out
  }
  function singleLine(layer){
    const c=canvas(1700,380),a=c.getContext('2d')
    const {text,color,style}=layer
    const jelly=style==='jelly'
    const face=style==='hand'?'"Marker Felt", "Bradley Hand", cursive':style==='stamp'?'Impact, "Arial Black", sans-serif':'"Arial Rounded MT Bold", "Avenir Next", sans-serif'
    a.font=(jelly?'italic ':'')+'1000 258px '+face
    a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
    const m=a.measureText(text)
    if(layer.fit&&m.width>1570){
      const font=a.font
      c.width=Math.min(3900,Math.ceil(m.width)+130)
      a.font=font;a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
    }
    a.translate(c.width/2,182);a.scale(Math.min(1,(c.width-120)/Math.max(1,m.width)),1)
    a.strokeStyle='#fff';a.lineWidth=jelly?60:42
    a.strokeText(text,0,0)
    if(jelly){
      a.lineWidth=28
      a.strokeStyle=color
      a.strokeText(text,0,9)
      a.strokeStyle='#41032b80';a.strokeText(text,0,10)
      a.lineWidth=16;a.strokeStyle=color;a.strokeText(text,0,0)
      const g=a.createLinearGradient(0,-110,0,115)
      for(const [offset,s] of [[0,'b0'],[.16,'20'],[.22,'88'],[.36,'08'],[.78,'00'],[1,'56']])g.addColorStop(offset,'#ffffff'+s)
      a.fillStyle=color;a.fillText(text,0,0)
      a.fillStyle=g;a.fillText(text,0,-5)
    }else{a.fillStyle=color;a.fillText(text,0,0)}
    return trim(c)
  }
  function geometry(l,img,pad=0){
    const side=l.text?l.size*Math.min(1,Math.max(.38,Array.from(l.text).length/4)):l.size
    const ratio=Math.min(side/Math.max(img.width,img.height),l.fit?l.size*l.fit/img.height:Infinity),a=l.angle*Math.PI/180
    const w=img.width*ratio,h=img.height*ratio
    const cos=Math.abs(Math.cos(a)),sin=Math.abs(Math.sin(a))
    const dx=(w*cos+h*sin)/2,dy=(w*sin+h*cos)/2
    const k=Math.min(1,(493-pad)/Math.max(dx,dy))
    const bound=(n,e)=>Math.min(997-e,Math.max(3+e,n))
    return {x:bound(l.x,dx*k+pad),y:bound(l.y,dy*k+pad),w:w*k,h:h*k,a}
  }
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  async function compose(design,n=900){
    const front=canvas(n),a=front.getContext('2d',{willReadFrequently:true}),k=n/1000
    a.scale(k,k); a.imageSmoothingQuality='high'
    const images=await Promise.all(design.layers.map(l=>l.text?letter(l):artwork(l.src)))
    const parts=[]
    for(const [i,l] of design.layers.entries()){
      const img=images[i]
      const box=geometry(l,img,design.edge+design.line)
      parts.push(box)
      const {x,y,a:theta,w,h}=box
      a.save();a.translate(x,y);a.rotate(theta)
      a.drawImage(img,-w/2,-h/2,w,h);a.restore()
    }
    const face=canvas(n),b=face.getContext('2d')
    const pixels=b.createImageData(n,n),out=pixels.data
    const r=design.edge*k,t=design.line*k
    if(r+t>0){
      const d=distances(a.getImageData(0,0,n,n).data,n)
      const edge=rgb(design.paper),stroke=rgb(design.stroke)
      for(let i=0;i<d.length;i++){
        if(d[i]>r+t+.5)continue
        const j=i*4,col=d[i]>r?stroke:edge
        out[j]=col[0];out[j+1]=col[1];out[j+2]=col[2]
        out[j+3]=255*Math.min(1,r+t+.5-d[i])
      }
      b.putImageData(pixels,0,0)
    }
    b.drawImage(front,0,0)
    return {face,parts}
  }

  function sheen(a,n,pos,holo) {
    a.globalCompositeOperation='source-atop'
    const g=a.createLinearGradient(n*(pos-.65),0,n*(pos+.32),n*.62)
    const colors=holo?['#ffffff00','#6fedff5a','#fe73fa24','#ffffff53','#fcf98439','#9af7ed33','#ffffff01','#fbc0fc3d','#8aa8ff36','#ffffff00']:['#ffffff00','#ffffff10','#ffffff45','#ffffff12','#ffffff00']
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    a.fillStyle=g;a.fillRect(0,0,n,n)
    if(holo){
      a.fillStyle='#ffffffb8'
      for(let i=1;i<130;i++){
        const x=n*((i*61.7)%129)/129,y=n*(.5+Math.sin(i*6.72)*.43),s=(i%6?1:6)*n/1000*(1+Math.sin(i+pos*9))
        a.beginPath();a.moveTo(x,y-s);a.quadraticCurveTo(x,y,x+s*.68,y);a.quadraticCurveTo(x,y,x,y+s);a.quadraticCurveTo(x,y,x-s*.68,y);a.quadraticCurveTo(x,y,x,y-s);a.fill()
      }
    }
    a.globalCompositeOperation='source-over'
  }

  // Use a local axis normal to the crease. Only the lifted half is reflected;
  // the curved lip, reflected underside and contact shadow follow the finger.
  function stamp(face,finish){
    const n=face.width,full=canvas(n),a=full.getContext('2d'),liner=canvas(n),b=liner.getContext('2d')
    const cos=.57,sin=Math.sqrt(1-cos*cos)
    const d=face.getContext('2d').getImageData(0,0,n,n).data
    let lo=n*2,hi=0,hx=0,hy=0
    for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
      if(d[(y*n+x)*4+3]<120)continue
      const m=x*cos+y*sin
      if(m>hi){hi=m;hx=x;hy=y}
      if(m<lo)lo=m
    }
    b.drawImage(face,0,0);b.globalCompositeOperation='source-in'
    const foil=b.createLinearGradient(n*.15,n*.2,n*.93,n*.78)
    ;['#d2b9e3','#f6daff','#cfc8ff','#fff4db','#fdd6f3','#d2b5ef','#a2e8fc','#fff6b1','#ffb9d9','#b9c1fc','#f9effe'].forEach((c,i)=>foil.addColorStop(i/10,c))
    b.fillStyle=foil;b.fillRect(0,0,n,n)
    sheen(b,n,.5,true)
    b.globalCompositeOperation='source-atop'
    const ribbons=b.createLinearGradient(n*.4,n*.84,n*.88,n*.7)
    ;['#9267eb6e','#79b8ff77','#fffdd786','#ee6bc574','#847ef99e','#4cd4ffc4','#fff9a676','#ff9dc486'].forEach((color,i)=>ribbons.addColorStop(i/7,color))
    b.fillStyle=ribbons;b.fillRect(0,0,n,n)
    for(let i=1;i<n*7;i++){
      const x=(Math.sin(i*189.4)*.5+.5)*n,y=(Math.sin(i*278.3)*.5+.5)*n
      b.fillStyle=i%2?'#ffffff94':'#cb69ed61';b.fillRect(x,y,1+i%3,1+i%2)
    }
    const back=canvas(n),c=back.getContext('2d')
    c.drawImage(face,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#fff9ff';c.fillRect(0,0,n,n)
    const foldCanvas=canvas(n),f=foldCanvas.getContext('2d')
    let old
    function draw(dest,p,pos=.45){
      if(old!==pos){
        a.clearRect(0,0,n,n);a.drawImage(face,0,0)
        if(finish!=='matte')sheen(a,n,pos,finish==='holo')
        old=pos
      }
      if(dest.width!==n)dest.width=dest.height=n
      const ctx=dest.getContext('2d')
      ctx.clearRect(0,0,n,n)
      ctx.drawImage(liner,0,0)
      if(p>=1)return
      if(!p){ctx.drawImage(full,0,0);return}
      const fold=hi-(hi-lo)*p
      function axis(x){x.setTransform(cos,sin,-sin,cos,0,0)}
      function unaxis(x){x.transform(cos,-sin,sin,cos,0,0)}
      ctx.save();axis(ctx)
      ctx.beginPath();ctx.rect(-n,-2*n,fold+n,4*n);ctx.clip()
      unaxis(ctx);ctx.drawImage(full,0,0);ctx.restore()
      const lift=Math.min(n*.046,(hi-fold)*.29,n*.25*(1-p))
      f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,n,n);f.save()
      axis(f)
      f.beginPath();f.rect(-n,-2*n,fold+n,4*n);f.clip()
      // As the sheet rises toward the viewer the underside is foreshortened.
      // This keeps the reflected edge inside the work mat even on a long pull.
      const depth=Math.max(.012,Math.min(1,.205*(1-p)/p))
      f.translate((1+depth)*fold,0);f.scale(-depth,1);unaxis(f);f.drawImage(back,0,0)
      axis(f)
      f.globalCompositeOperation='source-atop'
      const grad=f.createLinearGradient(fold-lift*3.5,0,fold,0)
      ;['#ece5f2','#d1c0df','#fceffe','#ffffff','#dfd4ee','#b29eba'].forEach((c,i)=>grad.addColorStop([0,.36,.72,.86,.96,1][i],c))
      f.fillStyle=grad;f.fillRect(-n,-2*n,3*n,4*n);f.restore()
      ctx.save();ctx.shadowOffsetX=-lift*.4;ctx.shadowOffsetY=lift*.2
      ctx.globalAlpha=Math.min(1,6*(1-p));ctx.shadowBlur=lift*.74;ctx.shadowColor='#26022b73';ctx.drawImage(foldCanvas,0,0);ctx.restore()
    }
    return {draw,corner:[hx/n,hy/n],cos,sin,travel:(hi-lo)/n}
  }
  async function render(design,size=2048){
    const {face}=await compose(design,size)
    return trim(face)
  }
  function thumb(c,max=240,quality=.88){
    const ratio=Math.min(1,max/Math.max(c.width,c.height))
    const t=canvas(Math.round(c.width*ratio)||1,Math.round(c.height*ratio)||1),a=t.getContext('2d')
    a.imageSmoothingQuality='high';a.drawImage(c,0,0,t.width,t.height)
    return t.toDataURL('image/webp',quality)
  }
  return {art,load,trim,compose,stamp,render,thumb}
})()
