// Local source illustrations keep the examples usable in an opaque-origin frame.
(() => {
  'use strict'
  function sheet(w,h) {
    const image=document.createElement('canvas')
    image.width=w
    image.height=h
    return {image,w,h}
  }
  const inks=[
    ['#efaa73','#fff0b2','#b97959','#794448','#4d2532','#d35029'],
    ['#7ac1bb','#ffefbc','#579d99','#285c63','#103941','#b82e19'],
    ['#7588a2','#f2cfb1','#688297','#385e77','#183446','#ef9843'],
    ['#162f52','#b0abc2','#5e7184','#2c415d','#101e37','#be4433']
  ]
  function poster(i) {
    const shot=sheet(720,540),c=shot.image.getContext('2d')
    const [sky,glow,haze,hill,ink,sail]=inks[i]
    const grad=c.createLinearGradient(0,0,0,540)
    grad.addColorStop(0,sky)
    grad.addColorStop(.64,glow)
    grad.addColorStop(.66,haze)
    grad.addColorStop(1,ink)
    c.fillStyle=grad
    c.fillRect(0,0,720,540)
    const sun=525-i*102
    c.fillStyle=i===3?'#fff8e5':'#fff2bb'
    c.beginPath();c.arc(sun,[201,104,154,122][i],57,0,Math.PI*2);c.fill()
    function land(color,base,level,seed) {
      c.fillStyle=color
      c.beginPath();c.moveTo(0,base)
      for(let x=0;x<=720;x+=2){
        const ridge=Math.sin(seed+x*.009)+.3*Math.sin(3*seed+x*.041)+.05*Math.sin(x*.21)+.035*Math.cos(x*.31)
        c.lineTo(x,base-level*(1.42+ridge))
      }
      c.lineTo(720,base);c.fill()
    }
    land(haze,347,82,i*3)
    land(hill,355,60,i+1)
    land(ink,361,34,i*2+2)
    for(let k=0;k<150;k++){
      c.fillStyle=k%3?'#fff7cd5c':ink
      const x=k*159%720
      c.fillRect(x,362+k*83%180,5+k%51,1)
      if(k<60)c.fillRect(sun-42+58*Math.sin(k),362+k*3,12+k%50,2)
    }
    c.save()
    c.translate([204,475,312,496][i],458)
    c.scale([1,.85,1.2,.74][i],[1,.85,1.2,.74][i])
    c.fillStyle=ink
    c.fill(new Path2D('M-103 -21 L95 -18 L76 -2 Q-39 6 -89 -3Z M-32 -20 L-32 -181 L-29 -181 L-29 -20Z'))
    c.fillStyle=sail
    c.fill(new Path2D('M-26 -150 L28 -181 Q52 -101 47 -46 L-26 -31Z M-37 -136 L-37 -34 L-85 -29Z'))
    c.strokeStyle='#ffd99e95';c.lineWidth=2
    for(let k=0;k<6;k++){
      c.beginPath();c.moveTo(-24,-43-k*19);c.lineTo(44-k*k*.55,-60-k*22);c.stroke()
    }
    c.restore()
    for(let j=0;j<4;j++){
      c.save();c.translate(654-sun+j*35,94+20*Math.cos(j*1.6));c.scale(.8-j*.1,.8-j*.1)
      c.fillStyle=ink;c.fill(new Path2D('M-21 -6 Q-9 -7 0 2 Q5 -4 22 -5 Q5 -1 0 8 Q-7 -2 -21 -6'));c.restore()
    }
    return shot
  }

  function trip(text) {
    const shot=sheet(720,2700),c=shot.image.getContext('2d')
    const days=[
      [text('At the old wharf','老码头'),text('Ferry to River Gate','乘渡船至临江门'),text('Tea at Pine House','松亭品茶'),text('Market by the bridge','逛桥边集市')],
      [text('Above the clouds','云雾之上'),text('Climb the east ridge','登东岭'),text('Lunch in the village','山村午餐'),text('Walk the falls trail','沿瀑布小径散步')],
      [text('Along the river','沿江漫步'),text('Rent a wooden boat','租一艘木船'),text('Visit the kiln','参观古窑'),text('Return to the pier','返回码头')]
    ]
    days.forEach(([title,...stops],i)=>{
      const y=i*900
      c.fillStyle='#fff6df';c.fillRect(0,y,720,900)
      c.drawImage(poster(i).image,0,65,720,375,0,y,720,375)
      c.fillStyle='#a8321c';c.font='600 23px system-ui'
      c.fillText(text('RIVER TOUR    /    DAY 0','江上三日    /    第 0')+(i+1)+text('',' 天'),42,y+438)
      c.fillStyle='#133d37';c.font='bold 56px Georgia,serif';c.fillText(title,42,y+516)
      for(let j=0;j<stops.length;j++){
        const row=y+614+j*98
        c.fillStyle='#c4b792';c.fillRect(42,row-56,636,1)
        c.fillStyle='#97331f';c.font='bold 30px system-ui';c.fillText(['08:30','12:15','16:00'][j],42,row)
        c.fillStyle='#133d37';c.font='32px system-ui';c.fillText(stops[j],203,row)
      }
    })
    return shot
  }

  function pass(text) {
    const shot=sheet(720,588),c=shot.image.getContext('2d')
    c.fillStyle='#fff6df';c.fillRect(0,0,720,588)
    c.fillStyle='#123f42';c.fillRect(0,0,720,109)
    c.fillStyle='#fff6df';c.font='bold 37px Georgia,serif'
    c.fillText(text('River Gate   /   Ferry Pass','临江门   /   渡船船票'),36,69)
    c.font='600 24px system-ui';c.fillText('Nº  071',582,66)
    c.fillStyle='#133d37';c.font='bold 43px Georgia,serif'
    c.fillText(text('Old Wharf   →   Pine Island','老码头   →   松岛'),35,188)
    const fields=[[text('Passenger','乘客'),text('Mira Chen','陈明')],[text('Departs','出发时间'),'22 JUN   10:30'],
      [text('Booking ID','预订号'),'RG-982-401'],[text('Seat','座位'),'08 A']]
    fields.forEach(([label,value],i)=>{
      const x=38+i%2*345,y=255+Math.floor(i/2)*117
      c.fillStyle='#9b381f';c.font='600 22px system-ui';c.fillText(label,x,y)
      c.fillStyle='#173b37';c.font='bold 36px system-ui';c.fillText(value,x,y+48)
    })
    c.fillStyle='#917049'
    for(let i=0;i<720;i+=22)c.fillRect(i,470,12,2)
    c.fillStyle='#183b34'
    for(let x=40;x<672;x+=9)c.fillRect(x,502,x%7+1,56)
    return shot
  }

  window.ScrollAlbum={poster,trip,pass}
})()
