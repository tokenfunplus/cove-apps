/* Wobble Club roadshow. All coordinates and timing come from the race
 * snapshot so the same drawing can be used on a print or in a replay. */
window.WobbleVenues = function ({path,oval,wash,decal,stamp,shade,marks,spark,clamp,frac,navy,stock,red}) {
  const {sin,cos,max,min,abs,PI}=Math
  const sun='#ffc732',mint='#62cbae',blue='#538ed4',ink='#392539',paper='#fff9e5'
  const locations=['sofa','metro','jump','hotpot','runway']
  function rect(c,x,y,w,h,fill,r=0,edge,weight=3) {
    const p=new Path2D()
    p.roundRect(x,y,w,h,r)
    path(c,p,fill,edge,weight)
  }
  function line(c,x1,y1,x2,y2,stroke,width=4) {
    c.beginPath()
    c.moveTo(x1,y1)
    c.lineTo(x2,y2)
    c.lineWidth=width
    c.strokeStyle=stroke
    c.stroke()
  }
  function local(c,x,y,z,angle,fn) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(z,z)
    fn()
    c.restore()
  }
  function shine(c,x,y,r,color=paper) {
    local(c,x,y,r/20,0,()=>path(c,'M0 -26 Q3 -4 20 0 Q4 3 0 26 Q-4 4 -20 0 Q-3 -4 0 -26Z',color))
  }
  // Fine diagonal strokes help even the broad shapes read as rubbed wax.
  function grain(c,rnd,n) {
    c.save()
    c.globalAlpha=.085
    for(let i=0;i<n;i++) {
      const x=rnd()*1650-25,y=rnd()*960-30,w=rnd()*24
      line(c,x,y,x+w,y-w*(.65+rnd()),rnd()>.2?paper:navy,rnd()*3+1)
    }
    c.restore()
  }
  function pal(c,x,y,z,kind) {
    local(c,x,y,z,0,()=>{
      const fur=[paper,'#ffcc6f','#bdb5f0',mint,'#ff9f92'][kind%5]
      if(kind%2===0) path(c,'M-63 16 L-63 -58 Q-56 -89 -22 -44 Q0 -54 18 -43 Q52 -83 60 -60 L62 13Z',fur,ink,5)
      else for(const k of [-1,1]) oval(c,42*k,-35,21,26,fur,k*.23,ink,5)
      oval(c,0,8,65,54,fur,0,ink,4)
      for(const k of [-1,1]){
        oval(c,19*k,0,4.8,8,ink)
        oval(c,36*k,16,10,5,'#f37668')
      }
      path(c,kind%3?'M-9 14 Q-1 30 10 13':'M-11 12 L12 12 Q0 43 -11 12Z',kind%3?null:red,ink,4)
    })
  }
  function panel(name,render){
    return decal('world-'+name,0,0,1600,900,(c,rnd)=>{
      render(c,rnd)
      grain(c,rnd,7800)
    },0,.92,.85)
  }

  // Moving day. A full-width parquet floor, little framed pets and floral
  // wallpaper sit behind the doors. The cat rides the top of the sofa.
  function room(c) {
    rect(c,0,0,1600,900,wash(c,0,760,'#f6d5a8','#fff0d1','#f0ad84'))
    for(let x=0;x<1600;x+=92){
      rect(c,x,0,41,630,'#f2b4854d')
      for(let y=0;y<630;y+=140) {
        for(let k=0;k<4;k++)oval(c,x+64+6*cos(k*PI/2),y+4+6*sin(k*PI/2),5,5,'#d487704b')
      }
    }
    for(const [x,y,z,k] of [[189,319,1,0],[1418,308,.97,2],[867,410,.68,3]]){
      local(c,x,y,z,(k-1)*.058,()=>{
        path(c,'M-72 -87 L0 -135 L72 -89',null,'#855943',4)
        rect(c,-103,-89,204,199,'#b26d42',6,'#76472c',7)
        rect(c,-87,-73,172,164,paper,5)
        rect(c,-72,-59,142,136,k?'#87bfbb':'#b3d6e8',2)
        pal(c,1,22,.83,k)
      })
    }
    rect(c,0,577,1600,62,'#be7847')
    rect(c,0,583,1600,36,'#e99f6d')
    rect(c,0,634,1600,280,'#d98b54')
    for(let j=0;j<6;j++){
      const y=635+j*54
      for(let i=-1;i<6;i++){
        const x=i*350+(j%2)*175
        rect(c,x,y,348,50,(j+i)%2?'#efb476':'#e4a468',2)
        line(c,x+31,y+29,x+285,y+23,'#d0935761',4)
      }
    }
    // Potted houseplants anchor the lower corners.
    for(const x of [68,1510]) {
      for(let i=-2;i<=2;i++){
        const a=i*.53
        oval(c,x+56*sin(a),515-73*cos(a),24,91,i%2?'#419575':'#63ae75',a,'#47906a',4)
        line(c,x,557,x+112*sin(a),533-128*cos(a),'#356e5d',3)
      }
      path(c,'M'+(x-56)+' 531 l110 0 -12 100 -86 0 Z','#d86242','#93452e',5)
      rect(c,x-66,520,129,26,'#ef805a',6,'#8d4633',4)
    }
  }
  const sofa=()=>decal('settee',-286,-226,572,315,c=>{
    for(const x of [-203,192])path(c,'M'+x+' 8 l46 0 -12 64 -26 0 Z','#9c492d',ink,6)
    path(c,'M-233 -25 L-242 -159 Q-241 -195 -204 -201 Q15 -226 211 -201 Q245 -192 237 -154 L233 3Z',
      wash(c,-200,-25,'#fb7564','#eb4b53','#a61e45'),ink,7)
    for(const x of [-110,110]){
      local(c,x,-142,1,.02*x/110,()=>{
        rect(c,-104,-52,208,136,'#ef5d65',28,'#99253b',4)
        path(c,'M-90 -19 Q-89 -42 -53 -40 L66 -40',null,'#ffaba0',5)
        for(const dx of [-53,44]){
          line(c,dx-12,0,dx+14,33,'#c33951',5)
          line(c,dx+11,0,dx-13,34,'#c33951',5)
          oval(c,dx,16,8,8,'#ab273f')
          oval(c,dx,15,5,5,'#ff9077')
        }
      })
    }
    rect(c,-236,-59,472,103,'#c43b51',19,ink,7)
    for(const x of [-99,95]){
      rect(c,x-100,-83,200,91,'#ff8672',24,'#902739',5)
      path(c,'M'+(x-91)+' -54 q6 -18 27 -15 l125 0',null,'#ffbe9f',6)
      line(c,x-78,-24,x+80,-22,'#ca4054',4)
    }
    for(const k of [-1,1]){
      const x=226*k
      rect(c,x-39,-111,78,154,'#e44c5a',22,ink,6)
      oval(c,x,-92,47,44,'#ff7568',0,ink,6)
      oval(c,x,-92,31,30,'#d94458')
      oval(c,x-5,-96,24,22,'#ff9d7d')
      for(let i=0;i<5;i++)oval(c,x,-42+16*i,4,4,sun)
    }
    local(c,-119,-116,1,-.21,()=>{
      path(c,'M-55 -54 Q-11 -45 53 -54 Q43 1 54 56 Q1 44 -57 51 Q-43 -4 -55 -54Z',sun,ink,5)
      for(let n=0;n<6;n++)oval(c,19*cos(n*PI/3),19*sin(n*PI/3),11,15,paper,n*PI/3-PI/2)
      oval(c,0,0,11,11,'#cb4a37')
    })
  },8,1.21)
  const sleeper=()=>decal('sleepy',-111,-102,232,114,c=>{
    oval(c,25,-34,80,38,'#ffa739',0,ink,5)
    path(c,'M84 -39 Q35 -70 30 -30 Q14 -14 43 -15 Q46 -36 71 -27',null,'#c66323',11)
    path(c,'M-89 -44 L-90 -87 L-63 -67 Q-47 -75 -29 -66 L-8 -91 L-3 -49 Q14 -16 -20 -9 Q-53 3 -83 -14 Q-102 -19 -89 -44Z','#ffb53c',ink,5)
    path(c,'M-81 -75 L-79 -56 L-67 -63Z M-17 -77 L-28 -63 L-16 -57Z','#e7776d')
    path(c,'M-75 -40 q7 10 19 1 M-39 -41 q10 9 20 -1 M-52 -30 q4 10 11 0',null,ink,4)
    for(const x of [-45,7])oval(c,x,-6,15,9,paper,0,ink,4)
  },5,1.2)
  function carry(c,s,t){
    const b=s.board
    stamp(c,shade(),b.x+21,752,0,1.8,1.18)
    local(c,b.x,b.y,b.w/510,b.angle,()=>{
      stamp(c,sofa(),0,0)
      stamp(c,sleeper(),52+sin(3*t)*6,-209+sin(6*t)*2,sin(t*3)*.026)
      if(s.dents>0) {
        for(let i=0;i<min(s.dents,4);i++){
          local(c,[121,-79,39,-161][i],[-75,-8,-150,-145][i],1,.36-i*.28,()=>{
            rect(c,-33,-15,66,30,'#f5c079',7,'#622c27',3)
            c.setLineDash([5,6])
            line(c,-27,0,28,0,'#844a30',3)
          })
        }
      }
    })
    if(abs(b.angle)>.165)stamp(c,marks(),b.x+278,b.y-227,-.27,.79)
  }
  const door=()=>decal('doorway',-28,-83,358,507,c=>{
    for(const x of [0,269]){
      rect(c,x,0,31,394,'#b76a34',5,'#673319',5)
      line(c,x+10,10,x+10,385,'#edac62',5)
      rect(c,x-9,368,50,36,'#d79152',5,ink,5)
    }
    rect(c,-16,-55,332,61,'#efad57',5,'#5e362c',6)
    for(let n=0;n<8;n++)path(c,'M'+(-11+n*40)+' -1 l20 -39 18 0 -20 39Z','#553638')
    path(c,'M134 -57 L135 -21 L110 -22 L151 20 L193 -23 L170 -23 L168 -57Z',red,paper,5)
  },5)


  // Subway windows are separate from the scrolling tiled platform.
  function station(c){
    rect(c,0,0,1600,900,'#335571')
    for(let x=0;x<1600;x+=112){
      for(let y=0;y<350;y+=51)rect(c,x,y,108,48,'#6d9b9d',2)
      rect(c,x+17,86,78,18,'#fff3b9',12)
    }
    rect(c,0,352,1600,560,'#8aafad')
    rect(c,0,304,1600,48,'#314b5b')
    for(let x=0;x<1600;x+=116)rect(c,x+18,312,58,33,'#253746')
    line(c,0,313,1600,313,'#8db1bc',8)
    for(let y=353;y<900;y+=88){
      for(let x=0;x<1600;x+=160)rect(c,x,y,158,86,'#c3d9ce',2)
    }
  }
  const train=()=>decal('train',0,0,838,320,c=>{
    rect(c,0,0,838,316,'#fcebd0',24,'#38576d',6)
    rect(c,5,18,828,19,'#e96757')
    rect(c,5,182,828,72,'#57b79e')
    rect(c,5,259,828,12,'#ee7966')
    for(const x of [36,576]){
      rect(c,x,57,221,109,'#ffce82',20,'#32546a',8)
      for(const dx of [51,146]){
        line(c,x+dx,61,x+dx,79,'#975344',3)
        oval(c,x+dx,83,8,8,null,0,'#964436',4)
      }
      c.save()
      c.beginPath(); c.roundRect(x+2,60,217,103,15); c.clip()
      pal(c,x+70,150,.81,x===36?1:2)
      pal(c,x+158,140,.78,x===36?0:3)
      for(const dx of [64,107])line(c,x+dx,57,x+dx-69,161,'#fff8ed55',14)
      c.restore()
    }
    for(const x of [294,418]){
      rect(c,x,42,122,259,'#b0d6cc',8,'#3a5a69',4)
      rect(c,x+12,60,98,103,'#ffe1ad',17,'#3a5a69',5)
      rect(c,x+3,183,116,70,'#6bb39e')
      rect(c,x+3,259,116,13,'#e97266')
    }
    oval(c,143,218,27,27,paper)
    path(c,'M129 218 H157 M146 204 L160 218 L145 232',null,'#32816d',6)
    for(let i=0;i<4;i++)oval(c,623+i*39,221,7,7,paper)
  },0,.93,1)
  function platform(c,s,t,d){
    stamp(c,panel('station',station),0,0)
    const z=s.demo?1.48:.96
    const lineY=s.demo?617:367
    const elapsed=s.time-(s.departure||0)
    const departing=s.demo?0:t===0&&elapsed>0?4000:min(4000,460*max(0,elapsed)**2)
    for(let x=-840*z-(d*.22)%(840*z)+departing;x<1600;x+=840*z)stamp(c,train(),x,lineY-321*z,0,z)
    rect(c,0,lineY-15,1600,37,sun)
    for(let x=20-d%43;x<1620;x+=43) {
      oval(c,x,lineY+4,6,6,'#c88515')
      if(!s.demo)oval(c,x,576,5,5,'#fff4d0')
    }
    if(!s.demo){
      rect(c,0,550,1600,10,'#619599')
      rect(c,0,584,1600,8,'#677a93')
    }
    for(let x=30-d%384;x<1620;x+=384)for(const y of s.demo?[729]:[470,780]){
      local(c,x,y,.72,0,()=>path(c,'M-72 -12 L18 -12 L18 -36 L80 0 L18 36 L18 12 L-72 12Z','#ffffdaab'))
    }
    if(s.demo){
      local(c,800,338,1,0,()=>{
        oval(c,0,4,73,73,ink,0,paper,6)
        oval(c,0,2,63,63,paper,0,red,6)
        for(let n=0;n<12;n++)local(c,0,2,1,n*PI/6,()=>line(c,0,-54,0,-46,ink,4))
        line(c,0,2,23,-24,ink,7)
        line(c,0,2,-35,-21,ink,7)
        local(c,0,2,1,1.5*t,()=>line(c,0,14,0,-49,red,4))
        oval(c,0,2,7,7,red)
      })
    }
    if(s.finishX<1675) {
      const x=s.finishX
      rect(c,x,360,296,470,elapsed>0?'#b9412840':'#16847040')
      rect(c,x-6,358,12,470,elapsed>0?'#b94128':'#1d9575')
      local(c,x+145+departing,368,.89,0,()=>{
        rect(c,-150,-305,300,305,'#2e4556',12,ink,5)
        rect(c,-110,-278,220,270,'#ffd590',9)
        pal(c,0,-125,.8,0)
        const opening=clamp(-elapsed,0,1)
        for(const k of [-1,1]){
          const a=k<0?-143:opening*110
          rect(c,a,-296,143-opening*110,285,'#faeed1',5,navy,6)
          rect(c,a,-131,143-opening*110,67,mint)
        }
        for(let i=0;i<3;i++)oval(c,i*45-45,-321,11,11,i===Math.floor(t*4)%3?red:sun)
      })
    }
  }
  const turnstile=()=>decal('turnstile',-86,-143,190,151,c=>{
    rect(c,-39,-116,79,116,'#6696ad',7,navy,5)
    rect(c,-39,-116,20,116,'#3e697e',4,navy,3)
    rect(c,-43,-135,89,43,'#235364',12,ink,5)
    path(c,'M-22 -112 L19 -112 M7 -124 L21 -112 L8 -101',null,'#95fdeb',6)
    oval(c,6,-64,21,21,'#20374a')
    for(let i=0;i<3;i++)local(c,5,-64,1,i*2*PI/3,()=>{
      rect(c,5,-7,83,15,paper,5,ink,3)
      for(let j=0;j<3;j++)rect(c,16+j*24,-6,10,12,red)
    })
    oval(c,6,-64,11,11,sun)
  },5,1.12)
  const ticket=()=>decal('ticket',-68,-52,141,102,c=>{
    path(c,'M-64 -42 H60 V-11 Q43 0 60 10 V41 H-64 V10 Q-48 0 -64 -11Z',sun,ink,5)
    c.setLineDash([4,6]);line(c,-30,-39,-30,36,ink,3);c.setLineDash([])
    path(c,'M-12 -12 H31 L25 -23 M31 -12 L22 -3 M-13 13 H35 M-11 24 H11',null,ink,5)
  },4)
  // Two spicy lanes, with patterned porcelain landing plates.
  const chili=()=>decal('pepper',-62,-33,119,67,c=>{
    path(c,'M-47 -18 C4 -32 -16 20 50 14 Q-12 41 -47 -18Z','#eb3026','#972222',4)
    path(c,'M-54 -28 Q-39 -26 -33 -17 L-21 -19 L-34 0',null,'#62862f',6)
    path(c,'M-24 -9 Q-18 1 -7 5',null,'#ffb898',4)
  },0)
  const plate=()=>decal('plate',-104,-28,208,69,c=>{
    path(c,'M-98 0 Q-82 36 0 34 Q78 34 98 0Z','#adaedf',navy,4)
    oval(c,0,0,98,23,paper,0,navy,4)
    oval(c,0,1,82,15,null,0,'#4f83d6',4)
    oval(c,0,2,64,10,'#efdec6')
    for(let i=-2;i<=2;i++)oval(c,28*i,25-abs(i)*2,4,3,'#4c74d8')
  },3,1)
  function broth(c,rnd){
    rect(c,0,0,1600,900,wash(c,0,900,'#932b22','#f18e37','#d8472b','#f5893e'))
    for(let j=0;j<200;j++){
      const x=rnd()*1600,y=300+rnd()*630,r=12+rnd()*54
      oval(c,x,y,r,r*.51,j%2?'#ffcc423f':'#ce202037',0,'#fff56730',4)
    }
    for(let j=0;j<47;j++){
      const x=rnd()*1600,y=335+rnd()*580
      local(c,x,y,.85+rnd()*.5,rnd()*3,()=>{
        switch(j%5){
          case 0:
            oval(c,0,0,40,36,'#a24024',0,'#7b2914',4)
            path(c,'M-23 -21 L0 -7 L24 -20 L9 0 L23 25 L0 10 L-25 24 L-8 0Z','#fde4a1')
            break
          case 1:
            rect(c,-26,-24,60,58,'#ffbd68',9,'#c06e36',4)
            rect(c,-29,-29,55,54,paper,8)
            for(let n=0;n<6;n++)oval(c,rnd()*44-22,rnd()*44-22,2,2,'#e9b884')
            break
          case 2:
            stamp(c,chili(),0,0)
            break
          case 3:
            oval(c,0,0,21,14,'#e7e599',0,'#738332',8)
            oval(c,-36,-25,12,10,'#e7e599',0,'#849a36',6)
            break
          default:
            oval(c,0,0,37,26,'#fff5d2')
            path(c,'M-22 9 C-36 -22 23 -23 20 4 Q17 19 -3 10 Q-15 4 1 -2',null,'#ee8471',6)
        }
      })
    }
    rect(c,0,0,1600,258,wash(c,0,258,'#662238','#bb352b'))
    for(let x=0;x<1600;x+=100)line(c,x,0,x,259,'#76202357',7)
    for(let k=0;k<8;k++){
      const x=94+202*k,y=125+18*sin(k*7.7)
      line(c,x,0,x,y,'#ffc076',4)
      oval(c,x,y,57,77,'#fe5032',0,'#e69c49',4)
      oval(c,x,y,34,73,'#ff8d4b')
      rect(c,x-23,y-78,46,15,sun,3)
      rect(c,x-23,y+63,46,15,sun,3)
      for(let j=-1;j<=1;j++)line(c,x+j*8,y+77,x+j*8,y+101,sun,4)
    }
    rect(c,0,246,1600,91,'#7f3123')
    rect(c,0,256,1600,67,wash(c,251,331,'#bc6635','#ffdc86','#f39d40'))
    rect(c,0,316,1600,13,'#ffda87')
    for(let x=20;x<1600;x+=50)oval(c,x,287,9,9,'#b65a23',0,'#ffdd86',4)
  }
  function kitchen(c,s,t,d){
    stamp(c,panel('broth',broth),0,0)
    for(let j=0;j<28;j++){
      const f=frac(j*.68+t*.477),x=(j*237+2020-d*.12)%1690-40,y=354+(j*93%510)-18*f
      oval(c,x,y,8+9*f,6+7*f,'#ffb64580',0,'#fff2ab88',3)
      oval(c,x-4,y-4,3,2,paper)
    }
    for(let j=0;j<8;j++){
      const f=frac(t*.2387+j*.26)
      local(c,j*235+20*sin(4*f),420-96*f,1.5,0,()=>{
        c.globalAlpha=.28*sin(f*PI)
        path(c,'M0 0 C-75 -45 57 -79 -4 -138',null,paper,18)
      })
    }
    if(!s.demo){
      path(c,'M0 596 Q823 579 1600 596',null,'#ad532c',25)
      path(c,'M0 590 Q823 573 1600 590',null,'#ffdb98',14)
    }
  }
  const dumpling=()=>decal('dumpling',-132,-114,269,223,c=>{
    path(c,'M-126 17 Q-93 3 -71 -35 Q-39 -86 -6 -81 Q71 -91 93 -21 Q97 -4 127 22 Q78 95 -21 86 Q-101 85 -126 17Z',
      wash(c,-93,80,paper,'#ffe5af','#ee994a'),ink,6)
    path(c,'M-118 12 Q-124 -15 -94 -25 Q-96 -64 -62 -61 Q-60 -90 -28 -84 Q-3 -115 16 -84 Q50 -93 56 -68 Q88 -74 88 -48 Q119 -49 113 -23 Q141 -17 125 18 Q86 -19 74 -17 Q48 -49 27 -38 Q1 -52 -20 -37 Q-44 -43 -52 -28 Q-99 -23 -118 12Z',
      '#fff7db','#99592b',4)
    for(let j=-2;j<=2;j++)line(c,j*29,-73+4*j*j,j*24,-49+j*j*3,'#eeb573',6)
    for(const k of [-1,1]){
      oval(c,k*32,3,13,16,paper,0,ink,4)
      oval(c,k*32+3,2,5,7,ink)
      oval(c,k*61,25,14,8,'#fa8a72')
    }
    path(c,'M-16 23 Q4 56 21 23 Z',red,ink,5)
  },6,1.2)


  // A windy outdoor stadium and the striped jump stand.
  function field(c,rnd){
    rect(c,0,0,1600,900,wash(c,0,570,'#62bfe6','#b2e7ea','#fff0cc'))
    for(const [x,y,z] of [[166,152,1.3],[604,201,.58],[1022,91,.74],[1420,164,1]]){
      local(c,x,y,z,0,()=>{
        path(c,'M-193 4 Q-173 -63 -111 -40 C-77 -128 -7 -112 19 -60 Q74 -88 98 -33 Q168 -49 172 1 Q-22 8 -193 4Z',paper)
        line(c,89,23,194,24,paper,7)
      })
    }
    path(c,'M-5 234 Q369 335 900 252 Q1190 227 1611 173 L1611 378 L0 378Z','#6cba82')
    for(let n=0;n<40;n++){
      const x=n*44-50
      pal(c,x,310+24*sin(n*.38),.44+rnd()*.21,n)
    }
    rect(c,0,343,1600,570,wash(c,343,860,'#2395c5','#72cdda','#399fcb'))
    rect(c,0,330,1600,41,'#368b63')
    rect(c,0,336,1600,28,'#8ed563')
    for(let i=0;i<240;i++){
      const x=rnd()*1600,y=354+rnd()*10
      line(c,x,y,x+6,y-rnd()*21,'#66b862',3)
    }
    for(let n=0;n<3;n++){
      const x=500*n+18
      local(c,x,130,1,-.11+.09*n,()=>{
        path(c,'M-34 0 Q242 102 561 -12',null,'#584854',4)
        for(let i=0;i<7;i++)local(c,23+i*79,17+31*sin(i*.5),1,.25-.085*i,()=>{
          path(c,'M-33 -1 L33 -1 L-8 71Z',[red,sun,blue,mint][(i+n)%4],paper,4)
        })
      })
    }
    for(const y of [375,539,841]){
      line(c,0,y,1600,y,'#d4f6e5',7)
      line(c,0,y+8,1600,y+8,'#1b719873',3)
    }
  }
  const bar=()=>decal('bar',-206,-333,476,370,c=>{
    path(c,'M-57 -16 L-25 -55 L236 -56 L271 -13 L267 17 L-54 18Z','#3973ca',navy,5)
    path(c,'M-55 -14 L-25 -55 L234 -56 L270 -13Z','#82cfff',navy,5)
    for(let i=1;i<=5;i++)line(c,i*48-39,-12,i*48-44,17,navy,3)
    for(const x of [-146,86]){
      rect(c,x-14,-279,28,271,'#fff1bc',6,navy,5)
      for(let k=1;k<16;k++){
        line(c,x-11,-k*17,x+(k%5?-2:8),-k*17,'#a8482e',4)
      }
      rect(c,x-29,-18,58,25,'#fc6739',5,navy,5)
      rect(c,x-19,-296,38,28,sun,7,navy,5)
    }
    rect(c,-181,-161,317,18,paper,8,navy,4)
    for(let n=0;n<7;n++)line(c,-161+n*44,-152,-136+n*44,-152,red,14)
    path(c,'M-153 -239 L-106 -283 L-62 -241 L-84 -241 L-84 -197 L-126 -197 L-126 -239Z',sun,ink,4)
  },5,1.17)

  // Disco runway. The light cones sweep behind the models.
  function theatre(c,rnd) {
    rect(c,0,0,1600,900,wash(c,0,660,'#372454','#704780','#de73aa','#422748'))
    for(let i=0;i<180;i++) {
      shine(c,rnd()*1600,rnd()*396,2+9*rnd(),i%3?'#f9b6a3':'#ffeca1')
    }
    for(const k of [1,-1])local(c,k===1?0:1600,0,1,0,()=>{
      c.scale(k,1)
      path(c,'M-5 -12 L543 -12 Q397 176 38 242 L0 532Z','#b83268','#752048',6)
      for(let i=0;i<4;i++) {
        local(c,0,0,1-.18*i,0,()=>{
          path(c,'M-21 209 Q255 151 462 -12 L411 -12 Q201 133 -21 183Z','#ed6281')
        })
      }
      path(c,'M-1 226 Q291 221 534 -4',null,sun,12)
      path(c,'M-1 231 Q291 228 535 -4',null,paper,4)
    })
    for(let i=0;i<23;i++) {
      pal(c,i*75,330+rnd()*30,.53+rnd()*.23,i)
    }
    rect(c,0,361,1600,559,wash(c,361,900,'#7a2548','#dd2954','#f6596a','#c62e62'))
    for(const y of [351,548,833]) {
      rect(c,0,y,1600,26,'#6f2549')
      for(let i=0;i<1600;i+=40)oval(c,i+14,y+14,8,8,paper,0,sun,3)
      line(c,0,y+30,1600,y+30,'#ffb93c',6)
      line(c,0,y+33,1600,y+33,paper,2)
    }
  }
  const ball=()=>decal('mirror',-143,-142,286,284,c=>{
    const p=new Path2D()
    p.arc(0,0,128,0,PI*2)
    path(c,p,'#ab85eb',navy,5)
    c.save()
    c.clip(p)
    for(let m=-6;m<=5;m++)for(let n=-5;n<=4;n++){
      const u=m*28,v=sin(n*PI/10)*130,h=sin((n+1)*PI/10)*130-v
      rect(c,u+1,v+1,26,h-2,[paper,'#bde7ee','#eeaeef','#54b9d4','#6871d5','#ffcc64'][abs(n*57+m*13+(n+5)*(m+6))%6],3)
    }
    const shade=c.createRadialGradient(-28,-46,7,0,0,127)
    shade.addColorStop(0,'#fffadcbe')
    shade.addColorStop(.7,'#ffc5f500')
    shade.addColorStop(1,'#42357f88')
    path(c,p,shade)
    c.restore()
  },6,.89)
  function strut(c,s,t,d){
    stamp(c,panel('theatre',theatre),0,0)
    for(let x=220-d%327;x<1700;x+=327){
      for(const y of [458,741])shine(c,x,y,31,'#ffdea957')
    }
    for(const k of [-1,1]){
      local(c,800+k*642,-34,1,k*.37+sin(1.5*t)*.19,()=>{
        const grad=wash(c,0,900,'#fff6a29e','#ffecc549','#ffeacc08')
        path(c,'M-23 0 L-174 969 L174 969 L23 0Z',grad)
      })
    }
    if(s.demo) {
      line(c,800,0,800,417,ink,14)
      line(c,797,0,797,416,paper,5)
      const y=412+7*sin(t*3)
      stamp(c,ball(),800,y,.16*sin(t*3),1.11)
      for(let i=0;i<5;i++){
        shine(c,[728,864,899,650,949][i],y+[-53,-117,83,39,-30][i],24+20*sin(6*t+i*2))
      }
    }
    for(let i=0;i<9;i++){
      const f=max(0,cos(6*t+i*8))**7
      shine(c,i*201,273+41*sin(i*419),f*41+.1)
    }
  }


  const banana=()=>decal('banana',-78,-96,155,117,c=>{
    path(c,'M-18 -78 L-3 -85 L15 -38 Q24 -12 60 -29 Q69 -6 46 2 Q29 6 12 -10 L2 9 Q-15 16 -15 3 L-16 -16 Q-45 8 -67 -6 Q-70 -23 -59 -23 Q-18 -22 -6 -44Z',sun,ink,5)
    path(c,'M-8 -69 L-2 -56 M-15 -21 Q-38 -9 -51 -13 M11 -29 Q34 -10 49 -17',null,'#fff1a6',6)
    path(c,'M-23 -79 L1 -90 L3 -77 L-17 -68Z M-66 -9 Q-77 -21 -62 -25 L-58 -14Z M51 -27 L66 -35 L66 -19Z',ink)
  })
  const jelly=()=>decal('jelly',-129,-84,258,103,c=>{
    path(c,'M-117 -9 Q-119 -26 -90 -58 Q-83 -70 7 -70 Q88 -72 94 -57 Q117 -20 117 -8 Q116 11 1 10 Q-111 11 -117 -9Z',wash(c,-71,9,'#ff8bc4','#f74f8c','#dd227d'),'#9a1f62',5)
    oval(c,2,-57,87,14,'#ffafd8',0,'#e96097',4)
    for(let j=-1;j<2;j++){
      local(c,56*j,-17,1,0,()=>path(c,'M-15 -1 L0 -14 L16 -1',null,paper,6))
    }
    path(c,'M-89 -32 L-98 -14 M-66 -56 Q-52 -63 -18 -62',null,paper,7)
    oval(c,95,-14,5,6,paper)
  })
  const fan=()=>decal('fan',-98,-95,196,192,c=>{
    oval(c,0,0,86,86,'#a1dfef',0,navy,6)
    oval(c,0,0,73,73,'#5eaad1',0,navy,4)
    for(let j=0;j<3;j++){
      local(c,0,0,1,j*2*PI/3,()=>{
        path(c,'M0 0 C80 -15 19 -105 -19 -48 Q-19 -9 0 0Z',paper,navy,4)
      })
    }
    oval(c,0,0,19,19,sun,0,navy,6)
  })
  const cloud=()=>decal('cloud',-135,-67,268,181,c=>{
    path(c,'M-103 42 Q-143 28 -111 -8 Q-91 -22 -74 -15 Q-52 -65 -14 -42 Q14 -74 56 -41 Q71 -30 71 -15 C111 -26 141 24 102 42Z',wash(c,-40,40,'#9f92dd','#7674b7'),navy,5)
    path(c,'M-51 -12 L-22 -1 M47 -12 L16 -1 M-16 24 Q0 2 16 24',null,ink,6)
    path(c,'M28 37 L11 71 L30 70 L15 102 L67 58 L48 58 L68 37Z',sun,ink,4)
  })
  const gate=()=>decal('gate',-14,-48,242,267,c=>{
    for(const x of [3,188]){
      rect(c,x,0,21,210,mint,5,navy,5)
      line(c,x+7,10,x+7,194,paper,3)
    }
    rect(c,-9,-39,230,41,'#e94257',5,navy,5)
    for(let j=0;j<6;j++){
      local(c,j*36+9,-17,1,0,()=>path(c,'M1 -16 H13 L3 13 H-9Z',paper))
    }
    path(c,'M95 -37 H117 V-3 H137 L106 31 L75 -3 H95Z',sun,navy,4)
  },5)
  function hazard(c,type,w,h,t){
    if(type==='fan') {
      rect(c,w-79,-76,27,75,mint,5,navy,4)
      rect(c,w-107,-10,82,15,sun,7,navy,4)
      stamp(c,fan(),w-66,-h*.58,t*18,.81)
      for(let j=0;j<4;j++){
        const f=frac(t*1.5+j*.36)
        local(c,w-137-(w-254)*f,-146+j*33,1,0,()=>{
          c.globalAlpha=sin(f*PI)
          for(const [color,size] of [['#699ed1',12],[paper,6]])path(c,'M0 0 L-92 0 Q-124 3 -111 -15 Q-104 -23 -95 -12',null,color,size)
        })
      }
    }
    if(type==='banana')stamp(c,banana(),w/2,0,.03*sin(9*t),.9)
    if(type==='jelly')stamp(c,jelly(),w/2,2,0,w/240,.8+.12*sin(9*t))
    if(type==='gate')stamp(c,gate(),0,-h,0,w/212,h/210)
    if(type==='belt'){
      rect(c,0,-h,w,h+13,navy,15,ink,5)
      for(let x=20;x<w-5;x+=52)oval(c,x,0,8,8,blue,0,paper,2)
      for(let j=0;j<8;j++){
        local(c,26+frac(j/8-.375*t)*(w-49),-h+10,1,0,()=>{
          path(c,'M13 -8 H-3 L-19 0 L-3 8 H13 L-2 0Z',sun)
        })
      }
    }
    if(type==='rain'){
      oval(c,w/2,-2,.47*w,14,'#577ad08f')
      for(let j=0;j<27;j++){
        const f=frac(t*1.5+j*.381)
        const x=54+frac(j*.234+j*j*.177)*(w-76)-44*f,y=-h+f*h
        line(c,x,y,x-4,y+16,'#446ccc',8)
        line(c,x-1,y,x-4,y+11,'#cee8ff',4)
        if(f>.9)oval(c,x,y,18,7,null,0,paper,3)
      }
      stamp(c,cloud(),w*.51+15*sin(3*t),-h,0,1.05)
    }
  }

  function background(c,s,t,options) {
    if(!locations.includes(s.event))return false
    const d=options.reduced||s.demo?0:s.scroll||0
    if(s.event==='sofa'){
      stamp(c,panel('room',room),0,0)
      for(let x=40-d%310;x<1740;x+=310)line(c,x,681,x-13,728,'#8d3b212c',4)
    }
    if(s.event==='metro')platform(c,s,t,d)
    if(s.event==='hotpot')kitchen(c,s,t,d)
    if(s.event==='jump') {
      stamp(c,panel('field',field),0,0)
      for(let x=120-d%270;x<1680;x+=270)for(const y of [495,780]) {
        line(c,x,y-9,x,y+31,'#fffcd899',12)
        line(c,x-24,y-10,x-24,y+7,'#fffcd888',6)
      }
    }
    if(s.event==='runway')strut(c,s,t,d)
    return true
  }

  function course(c,s,t) {
    function row({x,x2,w,h,y,type,id}){
      for(let i=s.lanes?1:0;i>=0;i--) {
        const left=i?x2:x
        if(left>1900||left+w < -330)continue
        local(c,left,i?s.players[1].y:y,1,0,()=>{
          stamp(c,shade(),w/2,8,0,(w+60)/300,1.4)
          if(type==='turnstile')stamp(c,turnstile(),w/2,0,0,h/135)
          else if(type==='door')stamp(c,door(),0,-h,0,w/300,h/400)
          else if(type==='plate') {
            const z=w/196
            stamp(c,plate(),w/2,0,0,z)
            if(id===26)stamp(c,dumpling(),w/2,-64+3*sin(t*3),.1,.48)
          }
          else if(type==='bar')stamp(c,bar(),w/2,0,0,h/150)
          else hazard(c,type,w,h,t)
        })
      }
    }
    for(const f of s.features||[])row(f)
    for(const f of s.hazards||[])row(f)
    if(s.event==='sofa')carry(c,s,t)
    if(s.demo&&s.event==='hotpot') {
      stamp(c,dumpling(),800,458+17*sin(t*6),.09*sin(t*3),1.12)
      stamp(c,marks(),943,356,-.1,.76)
    }
  }

  function effects(c,s,t) {
    for(const p of s.players) {
      const x=p.x,y=p.y-p.lift
      if(s.event==='runway') {
        shine(c,x+78*p.s,y-47*p.s,p.s*(21+12*sin(t*9)),sun)
        shine(c,x-74*p.s,y-83*p.s,p.s*(17+13*cos(t*9)))
      }
      if(s.event==='hotpot'&&(p.lift<0||p.lift>14&&p.lift<39)) {
        for(let j=0;j<6;j++){
          const side=j%2?1:-1
          oval(c,x+side*(63+j*16),p.y-38+25*cos(12*t+j),8,15,'#ff8427',side*.45,paper,3)
        }
      }
      if(p.stumble>.22||p.split>.22||p.roll) {
        const k=p.s
        for(let j=0;j<3;j++){
          const a=t*12+j*PI*2/3
          shine(c,x+cos(a)*141*k,y-(300+28*sin(a))*k,23*k,sun)
        }
        stamp(c,marks(),x+131*k,y-198*k,.27,k*.84)
      }
    }
  }
  function preview(s,phase) {
    const a=s.players[0],b=s.players[1]
    if(s.event==='metro'){
      s.features=[{type:'turnstile',w:144,h:281,x:725,y:715}]
      for(const p of s.players)p.x-=53
    }
    if(s.event==='sofa')s.features=[{type:'door',w:246,h:390,x:1328,y:745}]
    if(s.event==='hotpot') {
      s.features=s.players.map(p=>({type:'plate',w:417,x:p.x-208,y:729}))
      s.features.push({type:'plate',w:295,x:652,y:604})
      for(const [i,p] of s.players.entries()){
        p.s=1.02
        p.lift+=32+26*sin(phase*4+i*PI)
      }
    }
    if(s.event==='jump') {
      s.features=[{type:'bar',w:194,h:225,x:687,y:699}]
      a.x=362
      a.crouch=.28+.19*sin(phase*4)
      b.x=1134+54*sin(phase*2)
      b.lift=122+38*cos(phase*4)
      b.s=.85
      b.lean=.3+.08*sin(phase*2)
    }
    if(s.event==='runway'){
      for(const p of s.players){
        p.lean+=.21*cos(p.phase)
        p.s=1
      }
    }
  }
  function grip(p,a) {
    const hand={x:p.x+184*p.s,y:p.y-p.lift-p.s*(156+a.leg*75+19*sin(p.phase)-p.crouch*34)}
    return {...p,hand}
  }
  function pass(c,p) {
    stamp(c,ticket(),p.hand.x+p.s*27,p.hand.y-p.s*25,-.23+.16*cos(p.phase),p.s*.86)
  }
  return {background,course,effects,preview,grip,pass}
}
