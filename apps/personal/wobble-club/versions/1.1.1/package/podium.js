/* The live score strip and printable four-runner award ceremony. */
(() => {
  'use strict'
  const navy='#17284c',red='#e5312b',gold='#ffcd24',ivory='#fff5df'
  const colors=[gold,'#a7b1ff','#ff9eac','#6bcec1']
  function box(c,x,y,w,h,r,color,border=0) {
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    c.fillStyle=color
    c.fill()
    if(border){c.lineWidth=border;c.strokeStyle=navy;c.stroke()}
  }
  function type(c,str,x,y,size,max,color=navy,zh=false) {
    c.fillStyle=color
    c.textAlign='center'
    c.textBaseline='middle'
    c.font=(zh?'900 ':'')+size+'px Varsity, system-ui, sans-serif'
    c.fillText(str,x,y,max)
  }
  function track(canvas,roster,first,second) {
    const c=canvas.getContext('2d')
    c.clearRect(0,0,820,112)
    box(c,0,0,820,112,18,'#fff7e7ed')
    for(let i=0;i<4;i++){
      const s=i<2?first:second,p=s.players[i%2]
      const x=i<2?12:418,y=i%2?81:29
      const color=colors[i]
      Artists.body(c,roster[i],x,y-23,49,46)
      type(c,'P'+(i+1),x+73,y,32,48)
      box(c,x+102,y-8,276,16,8,'#ddc9b4')
      box(c,x+102,y-8,Math.max(12,276*p.progress),16,8,color)
      const mark=x+102+276*p.progress
      box(c,mark-11,y-11,22,22,11,color,4)
      if(p.finish)type(c,'✓',mark,y,24,20,navy,true)
    }
  }
  function poster(cup,bg,zh,showNames=false) {
    const el=Object.assign(document.createElement('canvas'),{width:1200,height:1440})
    const c=el.getContext('2d',{willReadFrequently:true})
    const t=(en,cn)=>zh?cn:en,rank=Cup.standings(cup)
    const podium=[rank[1],rank[0],rank[2],rank[3]]
    const name=i=>showNames&&cup.roster[i].name||'P'+(i+1)
    c.fillStyle=ivory
    c.fillRect(0,0,1200,1440)
    box(c,21,20,1158,1400,25,ivory,8)
    box(c,50,54,1100,60,7,gold,4)
    type(c,'★    W O B B L E     C L U B    ★',600,84,41,890)
    type(c,'№ '+String(cup.id%1000).padStart(3,'0'),145,84,37,152)
    type(c,['PRACTICE','CLASSIC','WILD'][cup.difficulty],1028,84,36,158)
    c.save()
    c.translate(600,210);c.rotate(-.032)
    type(c,t('THE WOBBLE CUP','怪东西颁奖典礼'),0,0,zh?105:154,1040,red,zh)
    c.restore()
    c.save()
    c.beginPath()
    c.roundRect(50,306,1100,628,14)
    c.clip()
    if(bg?.width)c.drawImage(bg,-21,306,1242,699)
    else box(c,45,310,1110,714,0,'#f4c38f')
    c.fillStyle='#fff1d822'
    c.fillRect(40,300,1120,690)
    const paint=[red,gold,navy,'#52c2a7',ivory,'#8c88ef']
    for(let i=0;i<93;i++){
      c.save()
      c.translate(60+(i*317)%1090,316+(i*i*39)%510)
      c.rotate(i*1.082)
      c.fillStyle=paint[i%6]
      c.fillRect(-5,-10,10,20)
      c.restore()
    }
    const heights=[225,184,147,123]
    for(const [k,row] of podium.entries()) {
      const i=row.i,h=heights[row.rank-1],x=189+274*k,y=935-h
      const color=[gold,'#afc3f3','#ff9b70','#93dccc'][row.rank-1]
      box(c,x-138,y,276,h+30,8,color,6)
      box(c,x-134,y+4,268,14,4,'#ffffff67')
      const a=cup.roster[i]
      c.save()
      c.shadowColor='#76260648';c.shadowOffsetY=6;c.shadowBlur=6
      Artists.paint(c,a,{s:Math.min(.76,292/Math.max(1,Artists.height(a))),x,y:y-15,phase:1.17+k*.96,run:.58})
      c.restore()
      type(c,String(row.rank),x,y+Math.min(70,h*.38),Math.min(103,h*.48),98)
      type(c,name(i),x,y+h-31,36,223,navy,true)
      if(row.rank===1) {
        const top=y-Artists.height(a)*Math.min(.76,292/Math.max(1,Artists.height(a)))-54
        c.save()
        c.translate(x,top);c.rotate(-.13)
        c.fillStyle=gold;c.strokeStyle=navy;c.lineWidth=5;c.lineJoin='round'
        const crown=new Path2D('M-52 -45 L-21 -23 L0 -60 L27 -22 L54 -48 L42 3 L-42 3 Z')
        c.fill(crown);c.stroke(crown)
        c.restore()
      }
    }
    c.restore()
    c.beginPath();c.roundRect(50,306,1100,628,14);c.strokeStyle=navy;c.lineWidth=6;c.stroke()
    for(const [n,row] of rank.entries()){
      const i=row.i,y=984+n*99
      box(c,57,y-30,1086,85,9,n===0?'#ffe28c':'#f1dec4')
      box(c,75,y-18,80,59,10,colors[i],3)
      type(c,'P'+(i+1),115,y+12,39,60)
      if(showNames)type(c,name(i),293,y+12,37,236,navy,true)
      else Artists.body(c,cup.roster[i],237,y-27,112,78)
      type(c,Cup.award(cup,row,zh),663,y+12,zh?40:47,400,navy,zh)
      type(c,row.total+t(' PTS',' 分'),1007,y+12,zh?43:55,175,red,zh)
    }
    return el
  }
  window.Podium={track,poster}
})()
