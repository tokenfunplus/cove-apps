/* The printing press redraws actual frames. No painted-in scores or sample results. */
(() => {
  'use strict'
  const navy = '#14234a', red = '#e63123', blue = '#264dc2', yellow = '#ffcf33', ivory = '#fff2de'
  const names = {cake:['Cake Carry','合力运蛋糕'], sprint:['Wobble Dash','怪腿冲刺'], tea:['Tea Dash','端茶竞速'],
    metro:['Last Train','打工人赶地铁'],sofa:['Sofa Shuffle','双人搬沙发'],hotpot:['Hotpot Hop','火锅大逃亡'],
    jump:['High Jump','怪东西跳高'],runway:['Catwalk','不倒走秀']}
  function title(event, zh) { return names[event][Number(zh)] }
  function outcome(s, zh) {
    if(s.event==='sofa') {
      if(!s.dents)return zh?['沙发毫发无损！','零磕碰']:['NOT A SCRATCH!','SPOTLESS']
      return zh?['沙发到了，门还好吗？','已签收']:['MIND THE DOOR!','DELIVERED']
    }
    if (s.event !== 'cake') {
      const p = 'P' + (s.winner+1)
      if (s.winner < 0) return zh ? ['两个第一名！','平局'] : ['TWO FIRST PLACES!', 'TIE']
      const best=s.players[s.winner]
      if(s.event==='jump')return zh?[p+' 飞了 '+best.height+' 厘米！','起飞']:['UP, UP AND '+p+'!',best.height+' CM']
      if(s.event==='hotpot')return zh?[best.mistakes?'从锅里捞出个冠军！':'一滴辣汤都没沾！',p+' 胜']:[best.mistakes?'EXTRA SPICY FINISH!':'DRY FEET, HOT POT!',p+' WINS']
      if(s.event==='runway')return zh?[best.mistakes?'摔出了自己的风格！':'全场最稳的腿！',p+' 胜']:[best.mistakes?'A STYLISH STUMBLE!':'HEELS OF STEEL!',p+' WINS']
      if(s.event==='metro')return zh?[best.caught?'这班地铁赶上了！':'明天一定早起。',p+' 胜']:[best.caught?'JUST MADE IT!':'THE NEXT ONE, THEN.',p+' WINS']
      if (s.event === 'tea') {
        if (s.players[s.winner].finish > s.players[1-s.winner].finish && s.players[1-s.winner].finish)
          return zh ? ['慢了一步，赢了一口！',p+' 胜'] : ['SLOW & STEADY WINS!',p+' WINS']
        return zh ? [p+' 端走了冠军！','优胜'] : [p+' TAKES THE CUP!', 'WINNER']
      }
      if (s.players.every(p=>p.finish) && Math.abs(s.players[0].finish-s.players[1].finish)<.25)
        return zh ? ['就差一个鞋尖！',p+' 胜'] : ['BY A SHOELACE!',p+' WINS']
      return zh ? [p+' 的腿先到啦！','优胜'] : [p+' LEGS IT!', 'WINNER']
    }
    const key = s.cargo==='whole' && s.saves ? 'saved' : s.cargo
    return {
      saved: [['ONE CRUMB FROM DISASTER!','SAVED'],['差一口就翻了！','救回来了']],
      whole: [['IN ONE PIECE!','DELIVERED'],['一整块，送到了！','已送达']],
      squashed: [['NOW A PANCAKE.','DELIVERED'],['蛋糕变成了煎饼。','已送达']],
      cherry: [['THE CHERRY MADE IT.','DELIVERED'],['樱桃抵达了终点。','已送达']],
      empty: [['THE TRAY MADE IT.','TRAY ONLY'],['托盘完好无损。','空盘到达']]
    }[key][Number(zh)]
  }
  const sheet = (w,h) => Object.assign(document.createElement('canvas'),{width:w,height:h})
  const seconds = (n,zh=false) => n ? n.toFixed(1)+' s' : zh ? '未完赛' : 'DNF'
  function result(s,i,zh) {
    if(s.event === 'cake') return i ? [String(s.saves),zh?'救回次数':'SAVES'] : [seconds(s.time),zh?'用时':'TIME']
    if(s.event==='sofa')return i?[String(s.dents),zh?'磕碰次数':'DENTS']:[seconds(s.players[0].score),zh?'总用时':'TOTAL']
    const p=s.players[i]
    if(s.event==='jump')return [p.finish?p.height+' cm':seconds(0,zh),'P'+(i+1)]
    const suffix = s.event==='tea' ? ' · '+Math.round(p.tea*100)+'%' : ''
    return [seconds(p.finish && p.score,zh),'P'+(i+1)+suffix]
  }
  function summary(issue) {
    const {end:s,id}=issue
    const detail=title(s.event,false)+' · '+['Practice','Classic','Wild'][s.difficulty]+' · '+(s.solo?'Solo':'Two keys')
    const stats=s.event==='sofa'?seconds(s.players[0].score)+', dents '+s.dents:
      s.event==='jump'?s.players.map((p,i)=>'P'+(i+1)+' '+(p.finish?p.height+' cm':'DNF')).join(' / '):
      s.event==='cake' ? seconds(s.time)+', cargo '+s.cargo+', saves '+s.saves :
      s.players.map((p,i)=>'P'+(i+1)+' '+seconds(p.finish)+(s.event==='tea'?', tea left '+Math.round(100*p.tea)+'%, adjusted '+seconds(p.finish&&p.score):s.event==='metro'?(p.caught?', on board':', missed train')+', adjusted '+seconds(p.finish&&p.score):['hotpot','runway'].includes(s.event)?', mistakes '+p.mistakes+', adjusted '+seconds(p.finish&&p.score):'')).join(' / ')+
      (s.winner<0?', tie':', winner P'+(s.winner+1))
    return {label:'#'+id+' · '+outcome(s,false)[0], detail,content:detail+'. '+stats+'.'}
  }
  // A deterministic grain keeps later reprints identical.
  function ink(c) {
    const bitmap=c.getImageData(0,0,c.canvas.width,c.canvas.height), a=bitmap.data
    let seed=761
    for(let i=0;i<a.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const d=(seed>>>27)-16+((seed&4095)<62 ? 80 : 0)
      a[i]+=d
      a[i+1]+=d
      a[i+2]+=d
    }
    c.putImageData(bitmap,0,0)
  }
  function scene(c,issue,frame,x,y,w,h,bg) {
    c.save()
    c.beginPath()
    c.rect(x,y,w,h)
    c.clip()
    const zoom=frame.done||frame===issue.crossing ? (frame.event==='cake'?1.125:frame.event==='sprint'||frame.event==='tea'?1.18:1) : 1
    const z=Math.max(w/1600,h/900)*zoom
    c.translate(x+w*.5-800*z,y+h*.5-(zoom>1?476:450)*z)
    c.scale(z,z)
    Scene.draw(c,frame,issue.team,{bg,labels:!!frame.lanes,reduced:false})
    c.restore()
  }
  function print(issue,bg,{zh=false,showNames=false,picks=issue.picks,width=1440}={}) {
    const page=sheet(width,width*4/3),c=page.getContext('2d',{willReadFrequently:true})
    c.scale(width/1440,width/1440)
    c.fillStyle=ivory
    c.fillRect(0,0,1440,1920)
    const s=issue.end,[headline,stamp]=outcome(s,zh)
    function words(str,x,y,size,max,color,stretch=false,hand=false) {
      c.save()
      c.translate(x,y)
      c.fillStyle=color
      c.textAlign='center'
      c.textBaseline='alphabetic'
      const wide=/[^\x00-\x7F]/.test(str.replaceAll('·',''))
      c.font=(wide?'italic 1000 ':'')+size+'px '+(hand?'Notes':'Varsity')+', "PingFang SC",system-ui,sans-serif'
      const m=c.measureText(str)
      c.scale(Math.min(stretch?1.48:1,max/(m.width||1)),size*.69/(m.actualBoundingBoxAscent||size))
      c.fillText(str,0,0)
      if(wide){c.strokeStyle=color;c.lineWidth=size*.025;c.strokeText(str,0,0)}
      c.restore()
    }
    function border(x,y,w,h,width,color,r=9) {
      c.beginPath()
      c.roundRect(x,y,w,h,r)
      c.lineWidth=width
      c.strokeStyle=color
      c.stroke()
    }
    function line(x,y,X,Y,width,color) {
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    c.save()
    c.translate(57,28)
    c.rotate(.29)
    line(0,0,0,142,14,navy)
    c.fillStyle=navy
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)if((i+j)%2===0)c.fillRect(i*28,j*28,28,28)
    border(0,0,112,84,6,navy,1)
    c.restore()
    line(203,17,1324,15,8,red)
    words('THE WOBBLE POST',765,150,173,1160,navy,true)
    for(let j=-1;j<2;j++)line(1355,90+16*j,1415-Math.abs(j)*21,90+58*j,16,yellow)
    line(91,172,1350,169,8,red)
    c.fillStyle=yellow;c.fillRect(19,189,1402,61)
    border(19,189,1402,61,5,red,3)
    words('NO. '+String(issue.id).padStart(3,'0'),134,238,51,207,navy,true)
    if (!showNames&&s.lanes!==undefined) words((s.solo?'SOLO':'DUO')+'  /  '+['PRACTICE','CLASSIC','WILD'][s.difficulty],673,234,44,534,navy)
    if (showNames) words(issue.team.map((a,i)=>a.name||('P'+(i+1))).join('  ×  '),667,235,40,583,navy,false,true)
    words(title(s.event,zh).toUpperCase(),1210,238,53,365,navy,true)
    words(headline,720,462,273,1380,red,true)
    scene(c,issue,issue.crossing||s,25,499,1390,814,bg)
    border(25,499,1390,814,15,navy)
    picks.forEach((k,i)=>{
      const x=24+707*i
      scene(c,issue,issue.frames[k],x,1344,685,366,bg)
      border(x,1344,685,366,10,navy)
      c.beginPath();c.arc(x+51,1393,37,0,Math.PI*2);c.fillStyle=navy;c.fill()
      words(String(i+1),x+50,1414,62,58,ivory)
    })
    border(22,1734,1396,164,4,navy,19)
    for(let i=0;i<2;i++) {
      const x=214+i*392,[n,label]=result(s,i,zh)
      c.setLineDash([6,11])
      line(x+199,1740,x+199,1895,6,navy)
      c.setLineDash([])
      words(n,x,1837,125,310,navy,true)
      line(x-97,1867,x+92,1867,41,yellow)
      words(label,x,1883,45,230,navy,true)
      for(let j=-1;j<2;j++)line(x-156,1804+j*12,x-185,1804+j*36,6,navy)
    }
    c.translate(1111,1811);c.rotate(-.08)
    c.fillStyle=ivory;c.fillRect(-259,-72,518,144)
    border(-256,-71,512,142,15,blue,23)
    line(-228,-3,-195,29,19,blue);line(-202,28,-154,-35,19,blue)
    words(stamp,40,38,110,365,blue,true)
    ink(c)
    return page
  }
  function photo(issue,frame,bg,w=640) {
    const out=sheet(w,w*9/16)
    scene(out.getContext('2d'),issue,frame,0,0,out.width,out.height,bg)
    return out
  }
  window.Post={title, outcome, print, photo, summary, seconds}
})()
