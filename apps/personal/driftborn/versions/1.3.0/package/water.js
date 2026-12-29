// Three optical depths. All material is local. Only the two layers around
// a region change need to be decoded for painting.
(() => {
  'use strict'
  const {sin,cos,min,max,floor}=Math
  const load = url => {
    const image = new Image()
    image.decoding='async'
    image.src='water/'+url+'.webp'
    return image
  }
  const plates=[0,1,2,3].map(i=>load('plate'+i))
  const belts=[0,1,2,3].map(i=>load('belt'+i))
  const fronds=[0,1,2,3].map(i=>load('frond'+i))
  const sheen=load('sheen'),views=load('vistas'),inlets=load('inlets'),shrines=load('shrines')

  const sheet = (w,h,paint) => {
    const img = document.createElement('canvas')
    img.width = w
    img.height = h
    paint(img.getContext('2d'),w,h)
    return img
  }
  const pearl = sheet(96,96,c=>{
    const g = c.createRadialGradient(42,42,0,48,48,39)
    g.addColorStop(0,'#9eecff00')
    g.addColorStop(.67,'#c0efff0a')
    g.addColorStop(.86,'#8bdeff36')
    g.addColorStop(.94,'#9dffff85')
    g.addColorStop(1,'#3fbbff00')
    c.fillStyle = g
    c.fillRect(0,0,96,96)
    c.lineCap = 'round'
    for (const [a,b,lw,a0] of [[3.35,4.89,3,.92],[.4,1.5,2,.51],[3.55,3.8,7,.8]]) {
      c.beginPath()
      c.arc(48,48,33,a,b)
      c.strokeStyle = 'rgba(229,253,255,'+a0+')'
      c.lineWidth = lw
      c.stroke()
    }
  })
  const glow = sheet(64,64,c=>{
    const g = c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#ffffff')
    g.addColorStop(.082,'#eaffff')
    g.addColorStop(.145,'#caffff72')
    g.addColorStop(.37,'#95fcff28')
    g.addColorStop(1,'#5bdfff00')
    c.fillStyle = g
    c.fillRect(0,0,64,64)
  })
  // Overlapping optical shafts, rendered once into a small sprite.
  const shaft = sheet(168,384,(c,w,h)=>{
    const a=c.createImageData(w,h)
    for (let y=0;y<h;y++)for(let x=0;x<w;x++){
      const z=y/h,d=(x/w-.5)/(.26+z*.6)
      const b=((sin(d*49)*.09+.77)*Math.exp(-d*d*10)+.1*Math.exp(-d*d*225))*(1-z)**2
      a.data.set([196,252,255,255*b],(y*w+x)*4)
    }
    c.putImageData(a,0,0)
  })
  const light = (rgb) => sheet(80,80,c=>{
    const g=c.createRadialGradient(40,40,0,40,40,40)
    g.addColorStop(0,rgb+'eb')
    g.addColorStop(.18,rgb+'79')
    g.addColorStop(.5,rgb+'2d')
    g.addColorStop(1,rgb+'00')
    c.fillStyle=g
    c.fillRect(0,0,80,80)
  })
  const lightColors=['#58fff3','#dfff8f','#e673ff','#ff7327']
  const lights=lightColors.map(light)
  let seed=317
  const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const motes=Array.from({length:214},(_,i)=>({x:rand(),y:rand(),r:rand(),z:rand(),b:i%13===0}))
  const wrap=x=>x-floor(x)
  const focus={x:0,y:0}
  // The camera zooms out as a swimmer grows. Integrating its displacement
  // keeps the current continuous, even far from the starting point.
  function drift(x,y,zoom,title){
    if(title){
      focus.x=x;focus.y=y;focus.lastX=focus.lastY=undefined
    }else{
      if(focus.lastX===undefined||Math.abs(focus.lastX-x)*zoom>900||Math.abs(focus.lastY-y)*zoom>900){
        focus.x=x*zoom;focus.y=y*zoom
      }else{
        focus.x+=(x-focus.lastX)*zoom;focus.y+=(y-focus.lastY)*zoom
      }
      focus.lastX=x;focus.lastY=y
    }
    return focus
  }
  function school(c,w,h,u,v,t,z,scale){
    // Distant shoals only show a dark, very small silhouette. Edible
    // creatures occupy the sharply focused camera plane.
    for(let k=0;k<2;k++){
      const cycle=t*(.045-.011*k)+k*.5+.21
      const dir=k?-1:1
      const cx=(wrap(cycle-u*dir/(w+480)*.12)*(w+480)-240)
      const cy=h*(k?.35:.2)+sin(v*.0019+t*.43+k)*h*.055
      c.save()
      c.translate(dir===1?cx:w-cx,cy)
      c.scale(scale*dir,scale)
      c.fillStyle='#02142a'
      for(let a=0;a<22;a++){
        const m=motes[32*k+a],f=t*(4+m.y*3)+a
        const x=148-m.x*293+14*cos(t*.72+a)
        const y=(m.y-.5)*(87*(.5+m.x))+.13*x+13*cos(x*.021-t*1.4+k)+3*sin(f*.5)
        const r=(3.6+6.8*m.r)*(1+.053*sin(f))
        c.globalAlpha=.22+.26*m.r
        c.beginPath();c.ellipse(x,y,r,r*.35,.055*sin(f),0,Math.PI*2)
        c.moveTo(x-r*.65,y);c.lineTo(x-r*(1.31+.2*cos(f)),y-r*.42);c.lineTo(x-r*(1.44+.25*cos(f)),y+r*.45)
        c.closePath();c.fill()
      }
      c.restore()
    }
  }
  // Coordinates were captured from the original coral buds, crystal tips,
  // and hot chimneys while baking the panoramas. Do not scatter them randomly.
  const anchors=[
    [[594,641,6],[584,575,6],[594,502,6],[464,665,6],[431,614,6],[1959,695,6],[1891,564,6],[1955,603,6],[1924,439,6],[1838,403,6],[1913,297,6],[286,706,5],[285,626,5],[340,660,5],[499,577,5],[1869,653,5],[1777,593,5],[2063,395,5],[2101,286,5],[1912,367,5],[2771,867,5],[2771,797,5],[2692,778,5],[662,646,4],[346,598,4],[1419,722,4],[1484,634,4],[1553,699,4],[1629,641,4],[1466,689,4],[1487,582,4],[1576,586,4],[1805,681,4],[2011,578,4],[1947,514,4],[1883,704,4],[1731,519,4],[2071,339,4],[1983,171,4],[2030,659,4],[2062,581,4],[2047,508,4],[2202,534,4],[2257,471,4],[2169,456,4],[2041,453,4],[2141,394,4],[2213,371,4],[689,867,3],[749,866,3],[750,810,3],[857,743,3],[973,854,3],[2238,801,3],[2359,760,3],[2271,716,3],[137,627,3],[655,709,3],[1021,832,3],[962,799,3],[1422,608,3],[1402,777,3],[1493,765,3],[1834,599,3],[2043,227,3],[2056,707,3],[2084,643,3],[2118,593,3],[2186,608,3],[2091,536,3],[2150,524,3],[2097,482,3],[2215,424,3],[2458,787,3],[2492,722,3],[2591,742,3],[2543,679,3],[2333,700,3],[2317,650,3],[2435,730,3],[2411,655,3],[2473,665,3],[2459,615,3],[2966,712,3],[2831,516,3],[2799,605,3],[2987,619,3],[2893,529,3],[2713,855,3],[2617,862,3],[2533,837,3]],
    [[22,914,5],[29,858,5],[154,857,5],[178,770,5],[95,883,5],[116,791,5],[217,901,5],[223,838,5],[471,830,5],[500,783,5],[569,731,5],[449,742,5],[620,859,5],[629,787,5],[795,804,5],[731,746,5],[960,790,5],[973,696,5],[856,847,5],[1013,728,5],[993,888,5],[1066,883,5],[1076,817,5],[1128,858,5],[1181,804,5],[1275,725,5],[1305,841,5],[1252,879,5],[1260,789,5],[1438,852,5],[1436,756,5],[1497,790,5],[1578,709,5],[1610,825,5],[1679,720,5],[1759,897,5],[1844,785,5],[1668,796,5],[1847,878,5],[1751,746,5],[1987,901,5],[1986,829,5],[2077,763,5],[2105,818,5],[2074,881,5],[2253,879,5],[2219,783,5],[2337,831,5],[2362,780,5],[2478,893,5],[2325,903,5],[2414,839,5],[2722,875,5],[2654,860,5],[2661,714,5],[2543,872,5],[2540,780,5],[2619,900,5],[2806,899,5],[2791,844,5],[2799,782,5],[2862,804,5],[2941,790,5],[2926,886,5],[270,518,5],[271,360,5],[260,214,5],[160,684,5],[26,356,5],[886,733,5],[801,713,5],[1363,621,5],[1629,534,5],[1951,428,5],[1951,367,5],[2077,614,5],[2118,314,5],[2090,42,5],[1952,674,5],[1944,605,5],[2129,170,5],[1908,472,5],[2028,318,5],[2089,218,5],[2388,733,5],[2376,670,5],[2519,693,5],[2773,727,5],[2761,573,5],[2617,799,5],[2573,665,5],[27,797,4],[264,797,4],[527,855,4],[558,802,4],[711,875,4]],
    [[1965,442,66],[611,248,63],[1879,563,63],[580,408,62],[746,202,60],[397,414,60],[2186,519,60],[627,601,59],[284,252,58],[2200,200,49],[2630,783,48],[2852,757,48],[2013,679,47],[764,498,46],[2152,575,46],[2115,297,45],[2546,624,45],[1427,566,44],[1928,515,44],[1371,610,43],[2882,541,43],[1576,524,42],[469,504,40],[1429,744,40],[2745,756,40],[847,291,38],[1352,703,36],[1298,602,36],[1685,515,36],[2627,538,36],[1422,625,34],[2305,704,33],[2430,701,32],[567,511,31],[2762,569,31],[1840,326,29],[2820,624,29],[2760,671,29],[2341,806,27],[402,719,26],[1946,773,26],[519,612,26],[905,745,26],[1049,721,26],[2466,608,26],[515,663,25],[2876,807,25],[1648,685,24],[3056,775,24],[2895,871,24],[185,824,23],[1734,792,23],[1963,834,23],[793,782,23],[1535,816,23],[2615,695,23],[338,834,22],[1227,781,22],[106,849,21],[244,773,21],[317,709,21],[1313,765,21],[2061,655,21],[934,703,21],[2934,572,21],[1809,798,20],[2484,732,20],[3026,708,20]],
    [[1952,513,74],[2078,178,70],[581,573,67],[1921,389,57],[515,342,56],[1410,590,55],[321,425,53],[1501,475,49],[323,220,48],[2211,536,48],[1305,685,45],[2808,690,43],[656,375,41],[2261,386,41],[2581,480,39],[2606,553,36],[2404,740,35],[1347,565,33],[2466,619,33],[2658,716,31],[1136,866,30],[2025,836,30],[2024,693,30],[921,754,30],[2362,701,30],[1129,761,29],[982,770,29],[2955,765,28],[1868,834,27],[902,836,27],[2540,731,27],[3024,643,26],[1755,789,25],[1805,732,25],[1514,722,24],[2201,719,24],[2131,723,24],[1230,787,23],[1182,742,23],[1443,739,23],[2567,654,23],[873,777,22],[2669,663,22],[317,813,21],[303,721,21],[685,823,21],[2149,797,21],[2843,768,21],[844,705,21],[785,752,19],[1481,774,19],[1949,733,19]]
  ]
  const sparks=light('#ffbf54')
  const shimmer=light('#98f9ff')
  function respire(c,w,x0,y0,q,z,t,mix,title){
    const a=anchors[z],local=lights[z]
    const amount=mix*(title?1:.81)
    for(let i=0;i<a.length;i++){
      const [xx,yy,sz]=a[i],x=x0+xx*q,y=y0+yy*q
      if(x< -48||x>w+48)continue
      const phase=xx*.012+yy*.007+i*.066
      if(z===3){
        // The ash cools from a white fleck to a red wisp as it rises.
        const r=q*sz*(1.95+.18*sin(t*4+phase))
        c.globalAlpha=amount*(.69+.19*cos(t*2.41+phase))
        c.drawImage(local,x-r,y-.64*r,r*2,r*1.18)
        if(sz<35)continue
        for(let k=0;k<9;k++){
          const u=wrap(t*(.19+.037*sin(k+i))+phase+.109*k)
          const cx=x+r*(.33*sin(k*17.81)+u*.24*cos(u*11.1+phase+k))
          const cy=y-u*r*2.5,heat=1-u
          const size=k%3===0?r*(.30+u*.23):q*sz*(.043+.145*heat)
          c.globalAlpha=amount*heat*(k%3===0?.28:.82)
          c.drawImage(k%3===0?local:sparks,cx-size,cy-size,size*2,size*(k%3===0?2.86:2))
        }
      }else{
        const pulse=.5+.5*sin(t*(z===2?1.72:1.1)+phase)
        const intensity=pulse**5
        if(intensity<.10)continue
        const r=sz*q*(z===2?1.04:7.7)
        c.globalAlpha=amount*intensity*.46
        c.drawImage(local,x-r,y-r,2*r,2*r)
        if(z===2||i%4===0){
          c.globalAlpha=amount*intensity*.79
          c.drawImage(shimmer,x-r*.88,y-r*.066,1.76*r,r*.132)
          c.drawImage(shimmer,x-r*.08,y-r*.35,r*.16,r*.70)
        }
      }
    }
  }
  function ripple(c,dir,width,height,z,t,mix){
    const plate=lights[z],leafy=z===1
    c.save()
    c.scale(width*dir,height)
    c.lineCap='round'
    for(let k=0;k<7;k++){
      const j=k+dir*31,origin=.29+k*.047,phase=t*(.64+.06*sin(j*7))+j
      const dx=.055*sin(phase+1.86),dy=.037*cos(phase)
      const tip=origin+.082+dx
      const high=.19+.115*sin(j*3.73)+(leafy?.20:.066)+dy
      const bx=.063*cos(phase+.37)
      c.globalAlpha=mix*.68
      c.beginPath()
      c.moveTo(origin-.09,-.024)
      c.bezierCurveTo(origin+.03+bx,-high*.48,tip-dx*.51,-high*.7,tip,-high)
      c.bezierCurveTo(tip-dx*.48+.015,-high*.68,origin+.039+bx,-high*.5,origin-.09,-.024)
      c.fillStyle='#02192d';c.fill()
      c.globalAlpha=mix*.43;c.lineWidth=.0023;c.strokeStyle=lightColors[z];c.stroke()
      c.globalAlpha=mix*(.55+.22*sin(t*2.1+k))
      c.drawImage(plate,tip-.031,-high-.019,.062,.038)
    }
    c.restore()
  }


  function reef(c,w,h,u,v,t,z,mix,scale,title,low){
    const belt=belts[z],frond=fronds[z],hot=lights[z]
    const tide=.047*sin(v*.00199)+.016*sin(t*.39+.3*z)
    const rh=min(h*.97,w*1.08),rw=rh*(3264/1024)
    const bottom=h*((title?1.126:1.098)-tide)
    const first=-rw*wrap(.5-w/(2*rw)+u*.26/rw+.021*sin(t*.076))
    if(belt.naturalWidth){
      for(let x=first;x<w;x+=rw){
        c.globalAlpha=mix*(title?.57:.445)
        c.drawImage(belt,x,bottom-rh,rw+.5,rh)
        if(!low)respire(c,w,x,bottom-rh,rh/1024,z,t,mix,title)
      }
    }
    const nearW=min(w*(w<h?.55:.32),h*.60)
    const nearH=nearW*1256/704
    for(let side=0;side<2;side++){
      const dir=side===0?1:-1
      const sway=sin(t*.49+1.87*side+v*.0011)
      const swing=sin(u*.0021+z*.35+side*1.78)
      const x=side*w+nearW*(dir*(title?-.19:-.39)-swing*.136)
      const y=h+nearH*(.079+.063*sin(v*.0021+t*.082+side*2))
      c.save()
      c.translate(x,y)
      c.transform(1,0,.038*sway,1,0,0)
      if(frond.naturalWidth){
        c.globalAlpha=mix*(title?.84:.62)
        const start=side*704
        c.drawImage(frond,start+1,0,702,1256,-side*nearW,-nearH,nearW,nearH)
      }
      if(!low){
        if(z!==3)ripple(c,dir,nearW,nearH,z,t,mix)
        const count=z===3?37:17
        for(let k=0;k<count;k++){
          const a=motes[k+side*38],f=wrap(a.z+t*(z===3?.17:.066)*(1+a.r))
          const x=(.14+a.y*.61+.027*sin(t*.63+k)+.047*sin(f*6.28+k))*nearW*dir
          const y=-nearH*(.11+.66*f)
          const size=scale*(1+2.9*a.r)*(z===3?1.22:1)
          c.globalAlpha=mix*sin(f*Math.PI)*(.43+.28*sin(t*3+k))
          c.drawImage(hot,x-size*3.3,y-size*3.3,size*6.6,size*6.6)
        }
      }
      c.restore()
    }
  }
  // Emission points are registered to each quadrant of the inlet painting.
  // The particles rise away from the shell lips, hull and hot vents. Crystal
  // reflections stay attached to the facets as the camera slides past them.
  const springs=[
    [[.17,.24],[.07,.67],[.85,.67],[.69,.9]],
    [[.56,.32],[.69,.52],[.83,.64],[.24,.78]],
    [[.19,.46],[.36,.48],[.12,.7],[.81,.63],[.91,.32],[.79,.16]],
    [[.085,.135],[.28,.49],[.665,.345],[.863,.168],[.93,.32]]
  ]
  function shimmerAt(c,i,left,top,w,h,t,mix){
    c.save();c.globalCompositeOperation='lighter'
    springs[i].forEach(([ax,ay],n)=>{
      const x=left+ax*w,y=top+ay*h
      if(i===2){
        const a=sin(n*5+t*1.6)**12,s=h*(.018+a*.037)
        c.globalAlpha=mix*(.22+.65*a)
        c.drawImage(shimmer,x-s,y-s*.14,2*s,s*.28)
        c.drawImage(shimmer,x-s*.12,y-s*.72,s*.24,s*1.44)
        return
      }
      const hot=i===3
      for(let j=0;j<(hot?16:6);j++){
        const seed=n*32+j,q=wrap(t*(.11+.04*cos(seed))*(hot?2:1)+seed*.618)
        const drift=(sin(q*9+seed)*.007+sin(seed*53)*.015+q*.019)*w
        const size=(.004+.005*cos(seed*.78)**2)*h
        c.globalAlpha=mix*sin(q*Math.PI)*(hot?.91:.58)
        c.drawImage(hot?sparks:pearl,x+drift-size,y-q*h*(hot?.21:.32)-size,2*size,2*size)
      }
    })
    c.restore()
  }
  let tinted,wash
  function draw(c,w,h,x=0,y=0,zoom=1,t=0,zone=0,quality=1,title=false,inside=0,wake=null,shrine=null){
    if(!(w>0&&h>0))return
    c.save()
    const z=max(0,min(3,zone)),i=floor(z),j=min(i+1,3),k=z-i,blend=k*k*(3-2*k)
    const low=quality<.8
    const {x:u,y:v}=drift(x,y,zoom,title)
    const scale=min(1.45,max(.55,Math.sqrt(w*h/930000)))
    const dx=sin(u*.00113+t*.043),dy=sin(v*.0014+t*.058)
    const bh=h*1.14,bw=max(w*1.16,bh*1.51)
    const bx=(w-bw)*(.56+.17*dx),by=(h-bh)*(.32+.239*dy)
    if(plates[i].naturalWidth)c.drawImage(plates[i],bx,by,bw,bh)
    else {c.fillStyle='#05243b';c.fillRect(0,0,w,h)}
    if(blend&&plates[j].naturalWidth){
      c.globalAlpha=blend;c.drawImage(plates[j],bx,by,bw,bh)
    }
    // The distant terrain moves slowly behind the suspended reef.
    if(!shrine&&views.naturalWidth){
      const cellW=views.naturalWidth/2,cellH=views.naturalHeight/2;
      const dh=max(h*1.09,w*.59),dw=max(w*1.104,dh*1.38);
      const x0=(w-dw)*(.5+.243*dx),y0=(h-dh)*(.5+.31*dy);
      const distant=(id,opacity)=>{
        c.globalAlpha=opacity*(title?.84:low?.48:.66);
        c.drawImage(views,(id%2)*cellW+4,(id>>1)*cellH+4,cellW-8,cellH-8,x0,y0,dw,dh)
      }
      distant(i,1-blend);if(blend)distant(j,blend)
    }
    // A separate vista appears between the first mutation and the guardian.
    // Preserve the broad view on landscape screens and pan to the landmark
    // in a tall viewport, while foreground kelp drifts at its own speed.
    const mix=inlets.naturalWidth?inside*inside*(3-2*inside):0
    if(mix){
      const cellW=inlets.naturalWidth/2,cellH=inlets.naturalHeight/2
      const dw=max(w*1.07,h*1.81),dh=max(h*1.09,dw*.50)
      const anchor=w/h<1.1?[.24,.78,.21,.24][i]:.5;
      c.globalAlpha=mix*.85;
      const left=(w-dw)*(anchor+.065*dx),top=(h-dh)*(.5+.25*dy)
      c.drawImage(inlets,(i%2)*cellW+4,(i>>1)*cellH+4,cellW-8,cellH-8,left,top,dw,dh)
      if(!low)shimmerAt(c,i,left,top,dw,dh,t,mix)
    }
    if(shrine&&shrines.naturalWidth){
      const cw=shrines.naturalWidth/2,ch=shrines.naturalHeight/2;
      const dw=max(w*1.035,h*1.65),dh=max(h*1.04,dw*.5);
      const anchor=w/h<1.12?[.24,.31,.22,.78][i]:.5;
      const l=(w-dw)*(anchor+.024*sin(t*.18)),top=(h-dh)*(.5+.24*cos(t*.21));
      c.globalAlpha=1;
      c.drawImage(shrines,i%2*cw+4,(i>>1)*ch+4,cw-8,ch-8,l,top,dw,dh);
      if(!low){
        const highlights=[[[.139,.11],[.786,.332],[.632,.09]],[[.15,.293],[.091,.39],[.23,.228],[.789,.385],[.939,.115]],[[.14,.669],[.275,.874],[.918,.81]],[[.898,.319],[.694,.26],[.105,.709],[.859,.04]]];
        c.save();c.globalCompositeOperation='lighter';
        highlights[i].forEach(([x,y],j)=>{
          const r=dh*(.059+.027*sin(j*4+t*1.6));
          c.globalAlpha=.57+.25*sin(t*1.9+j);
          c.drawImage(i===1||i===3?sparks:shimmer,l+dw*x-r,top+dh*y-r,r*2,r*2)
        });c.restore()
      }
      if(shrine.night){c.globalAlpha=1;c.fillStyle='#18093d70';c.fillRect(0,0,w,h)}
    }
    c.globalAlpha=1;
    if(!low){
      const src=bx+bw*.57,bright=max(.23,1-z*.23)
      if(sheen.naturalWidth){
        const width=max(w*1.35,h*1.51)
        const offset=.08*sin(t*.22+dx)*width
        for(let n=0;n<2;n++){
          c.globalAlpha=bright*(.25+.14*sin(n*2.8+t*.91))
          c.drawImage(sheen,(w-width)*.5+(n===0?offset:-offset),-h*(.028+.023*sin(n*1.12+t*.56)),width,h*(.34+.087*sin(t*.62+n*1.8)))
        }
      }
      for(let a=0;a<12;a++){
        const b=(a-5.5)*.046+.038*sin(a*2.3+t*.26)
        c.save();c.translate(src+b*bw,0);c.transform(1,0,b*1.76,1,0,0)
        c.globalAlpha=(.041+.029*cos(t*.68+a*1.21))*bright
        c.drawImage(shaft,-bw*.061,0,bw*.122,h*(.71+.18*sin(a*7+t*.32)))
        c.restore()
      }
      school(c,w,h,u,v,t,z,scale)
    }
    if(!shrine)reef(c,w,h,u,v,t,i,(1-blend)*(1-.71*mix),scale,title,low)
    if(blend)reef(c,w,h,u,v,t,j,blend,scale,title,low)
    if(!tinted||tinted.w!==w||tinted.h!==h){
      tinted={w,h}
      wash=c.createRadialGradient(w*.50,h*.46,0,w*.50,h*.46,max(w*.67,h*.61))
      wash.addColorStop(0,'#000e1dd0');wash.addColorStop(.42,'#000e1d92');wash.addColorStop(.76,'#000d1a35');wash.addColorStop(1,'#00132a73')
    }
    c.globalAlpha=title?.39:.69;c.fillStyle=wash;c.fillRect(0,0,w,h)
    if(title){
      // Darken only the strip carrying the two corner controls.
      c.globalAlpha=1
      const floorShade=c.createLinearGradient(0,h*.77,0,h)
      floorShade.addColorStop(0,'#00173200');floorShade.addColorStop(1,'#00111dcd')
      c.fillStyle=floorShade;c.fillRect(0,h*.77,w,h*.23)
    }
    const amount=min(motes.length,max(46,w*h/5310))*(low?.48:1)
    for(let a=0;a<amount;a++){
      const p=motes[a],d=.087+p.z*.54
      const px=wrap(p.x+(-u*d+sin(t*.42+p.r*11)*(10+p.z*23)+d*13*t)/(w+100))
      const py=wrap(p.y+(-v*d-t*(p.b?12+d*36:3+d*9))/(h+100))
      const size=(p.b?6+p.r**4*23:3+p.r**3*9)*scale
      c.globalAlpha=(.44+p.z*.31+.24*sin(t*1.27+a))*(p.b?.59:.43)
      let mx=-50+px*(w+100),my=-50+py*(h+100)
      if(wake&&!low){
        // Displace dust locally, leaving physics and the saved dive untouched.
        const dx=mx-wake.x,dy=my-wake.y,r=max(1,Math.hypot(dx,dy))
        const push=max(0,1-r/(wake.r*5))**2*wake.r*(wake.dash?3.7:1.66)
        mx+=dx/r*push;my+=dy/r*push
        if(wake.wave>0){
          const dx=mx-wake.wx,dy=my-wake.wy,r=max(1,Math.hypot(dx,dy))
          const phase=wake.wave/.72,front=wake.reach*(1-phase**3)
          const surge=max(0,1-Math.abs(front-r)/(wake.r*4))*phase
          mx+=dx/r*surge*wake.r*1.5;my+=dy/r*surge*wake.r*1.5
          c.globalAlpha=min(1,c.globalAlpha+surge*.85)
        }
      }
      c.drawImage(p.b?pearl:glow,mx-size,my-size,2*size,2*size)
    }
    c.restore()
  }
  window.Water={draw}
})()
