// Pika Roll die cuts. Draw once at print resolution, then reuse while dragging.
(() => {
  'use strict'
  const paper = '#fffefd', cream = '#fff5d7', ink = '#50252f'
  const cache = [], tau = Math.PI * 2
  function render(index) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 640
    const c = canvas.getContext('2d')
    c.scale(3.2, 3.2)
    c.lineCap = c.lineJoin = 'round'
    let border = false
    function stops(g, colors) {
      colors.forEach((stop,i) => Array.isArray(stop) ? g.addColorStop(...stop) : g.addColorStop(i/(colors.length-1),stop))
      return g
    }
    const linear = (x,y,u,v,...colors) => stops(c.createLinearGradient(x,y,u,v),colors)
    const glow = (x,y,r,...colors) => stops(c.createRadialGradient(x,y,0,x,y,r),colors)
    function draw(p,fill,stroke,w=1,cut=false) {
      if (border) {
        if (!cut) return
        fill = fill && paper
        stroke = paper
        w += 11
      }
      if (fill) {c.fillStyle = fill; c.fill(p)}
      if (stroke) {c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p)}
    }
    const path = (d,...args) => draw(new Path2D(d),...args)
    const line = (d,color,width,cut=false) => path(d,null,color,width,cut)
    function oval(x,y,a,b,col,angle=0,stroke=null,w=1,cut=false) {
      const p=new Path2D()
      p.ellipse(x,y,a,b,angle,0,tau)
      draw(p,col,stroke,w,cut)
    }
    function at(x,y,angle,sx,sy,fn) {
      c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); fn(); c.restore()
    }
    function sparkle(x,y,r,col=paper,cut=false) {
      const p=new Path2D()
      p.moveTo(x,y-r)
      p.quadraticCurveTo(x+r*.08,y-r*.1,x+r*.76,y)
      p.quadraticCurveTo(x+r*.11,y+r*.1,x,y+r)
      p.quadraticCurveTo(x-r*.1,y+r*.08,x-r*.76,y)
      p.quadraticCurveTo(x-r*.09,y-r*.1,x,y-r)
      draw(p,col,null,0,cut)
    }
    function leaf() {
      path('M0 0 C16 -28 41 -31 64 -28 C58 -5 27 9 0 0Z',
        linear(18,-28,37,4,'#d6f252','#7dcf39','#008868'),'#174834',2.6,true)
      path('M1 0 Q32 -4 64 -28 Q56 -1 1 0','#076d4f99')
      line('M4 -1 Q27 -4 54 -22 M28 -8 L31 -19 M40 -14 L51 -13','#ecff99',1.5)
      oval(42,-23,6,1.6,'#fbffcb',-.29)
    }
    function cherry(x,y,r,angle) {
      const p=new Path2D()
      p.moveTo(x,y-r*.82)
      p.bezierCurveTo(x-r*1.25,y-r*1.22,x-r*1.33,y+r*.87,x-r*.07,y+r)
      p.bezierCurveTo(x+r*1.15,y+r*1.13,x+r*1.45,y-r*1.22,x,y-r*.82)
      draw(p,glow(x-r*.32,y-r*.33,r*1.44,'#ff8170','#ff1d3f',[.74,'#c10738'],[.9,'#8c042e'],'#fb3c59'),'#73132e',2.7,true)
      at(x,y,angle,r/36,r/36,()=>{
        line('M-25 18 Q-8 36 16 24','#ff8079',2.6)
        line('M29 -9 Q33 3 26 15','#ff5279',2.1)
        oval(-15,-13,11,6,'#fff7ec',-.74)
        oval(-18,-12,6,2,'#fff',-.74)
        oval(-23,-1,2.9,3.2,paper)
        oval(19,-17,4,1.8,'#ffad97',.7)
        oval(-5,25,6,1.6,'#ffb5a1',.13)
        sparkle(15,10,5,'#ffd7b9')
      })
    }
    function cherries() {
      at(112,47,.17,1.05,1.05,leaf)
      at(110,44,-.29,-.84,.84,leaf)
      const stems='M53 110 Q77 39 116 40 L116 22 M143 121 Q155 71 115 40'
      line(stems,'#344321',8,true)
      line(stems,linear(72,40,145,114,'#8f7530','#b2c933','#277338'),4.7)
      line('M58 95 Q86 38 114 40 M120 43 Q153 68 145 108','#f8f484',1.4)
      line('M115 34 L118 21','#85522c',9,true)
      line('M115 33 L117 22','#d7a345',4)
      cherry(59,132,42,-.07)
      cherry(139,141,39,.12)
      for (const [x,y] of [[59,100],[139,112]]) {
        oval(x,y,9.2,3.2,'#9d0a26')
        line('M'+x+' '+y+' l3 -12','#4e5524',5.1)
        line('M'+x+' '+(y-3)+' l2 -8','#bddd51',1.75)
      }
      sparkle(82,138,9)
    }

    function balloon() {
      const outer='M99 14 C111 13 123 45 131 56 C143 59 181 56 186 68 C193 82 164 105 151 117 C152 134 165 168 153 176 C144 184 114 165 98 155 C78 164 51 184 41 174 C30 166 43 129 45 116 C35 104 6 84 13 69 C17 56 55 58 67 56 C77 39 86 15 99 14Z'
      const inner='M99 20 C108 20 119 49 127 61 C141 64 176 61 180 70 C184 79 156 101 145 114 C146 131 159 162 150 170 C142 176 113 158 98 149 C82 155 52 177 45 169 C36 163 49 128 51 114 C39 100 14 83 19 71 C22 62 56 63 71 61 C78 49 91 20 99 20Z'
      path(outer,linear(48,28,158,167,'#989ab4','#f7faff','#797e9c','#effbff','#9394ac','#fff','#79889f'),'#424359',2.1,true)
      path(inner,linear(66,31,127,165,'#918db7',[.13,'#ffffff'],[.29,'#c1e1f6'],[.44,'#ffffff'],[.56,'#9eafcb'],[.602,'#626987'],[.68,'#d8e6ff'],[.756,'#ffffff'],[.92,'#b1adcb'],'#697793'),'#f7fbff',1.4)
      c.save();c.clip(new Path2D(inner))
      path('M-4 58 L72 66 Q49 67 56 115 L47 184 L3 105',linear(18,84,59,85,'#a9a7bf','#41486b','#edf9ff'))
      path('M107 6 L132 63 Q117 56 105 87 Q122 57 96 20',linear(95,30,124,41,'#effaff','#373951','#b3b2cc'))
      path('M124 67 Q155 75 157 89 Q152 101 136 107 Q162 103 121 130 L163 121 L201 62Z',linear(129,64,175,103,'#a9aec2','#eefcff','#9197ad','#3b4466','#dceaf8'))
      path('M97 142 Q108 152 137 143 Q158 134 141 112 Q167 143 152 179 Q123 178 97 142',linear(109,145,159,158,'#3d435d','#9f9fbf','#ffffff','#717c98','#f8feff'))
      path('M45 166 Q57 136 93 144 Q64 135 51 124 L27 155Z',linear(47,150,79,127,'#7779a7','#232742','#ffdff4'))
      path('M24 75 Q26 64 67 68 L55 72 Q37 70 33 83 Q19 81 24 75',paper)
      path('M78 63 Q93 22 101 27 Q106 31 103 43 Q95 36 85 64Z','#ffffff')
      path('M119 70 Q151 58 171 72 L164 77 Q146 68 119 70',paper)
      line('M55 116 Q65 100 71 100 M145 119 Q136 105 127 102 M81 128 Q94 137 111 129','#f4faff',2)
      line('M61 109 Q93 86 139 96','#e5f4ff88',8)
      line('M80 61 Q73 75 58 78 M135 104 Q151 98 152 78','#ffffffbb',3)
      c.restore()
      c.setLineDash([.42,2.68]);line(outer,'#34344e',1.32);c.setLineDash([])
      for(const [x,y,a] of [[69,60,-.82],[129,61,.79],[146,115,2.01],[99,151,3.14],[49,114,-2]]) {
        at(x,y,a,1,1,()=>{
          for(let i=-2;i<=2;i++) {
            const n=i*1.93
            line('M'+n+' 0 l'+(n*.71)+' '+(6+Math.abs(i)*3),'#5f62859e',1.14)
            line('M'+(n+1)+' 1 l'+(n*.71)+' 6','#fff',.8)
          }
        })
      }
      sparkle(42,76,13);sparkle(135,140,12);sparkle(147,135,4)
    }

    function heart() {
      const p='M100 179 C85 177 14 124 14 76 C13 24 70 5 100 47 C131 4 186 24 186 76 C186 123 113 177 100 179Z'
      path(p,linear(28,40,172,154,'#ff9d8d','#ee072d','#9b0029','#f51743','#64052c'),'#8e082d',2.9,true)
      path('M100 169 Q11 104 22 63 C29 22 78 19 100 59 C128 17 175 22 178 69 Q183 110 100 169Z',glow(61,60,132,'#ff9578','#ff3b36','#f0093b','#a9002c','#ed1e50'))
      path('M28 75 C21 29 75 16 96 63 Q89 87 65 90 C40 93 29 87 28 75',linear(46,26,55,98,'#ffdfcb','#ff847e','#ff968100'))
      path('M103 67 C131 9 175 38 174 79 C159 50 130 54 103 67','#ff6f618f')
      path('M42 56 C52 40 72 38 81 52 C67 43 58 53 54 63 Q35 79 42 56Z','#fffdf0')
      oval(39,76,4,5,paper,.25)
      line('M115 50 C125 36 143 34 151 40','#fff1da',4.3)
      line('M167 56 Q178 77 160 103','#ffafa9',3.3)
      line('M33 111 Q48 136 95 166 M117 153 L129 143','#ff7b9a',2.2)
      line('M100 149 Q127 140 146 117','#ffccbb',4.2)
      sparkle(148,105,11.4);sparkle(158,95,4);sparkle(75,128,6,'#ffbaad')
    }

    function bow() {
      for(const side of [-1,1])at(100,84,side===1?0:-.12,side,1,()=>{
        path('M5 8 Q6 47 24 95 L44 72 L75 78 Q44 49 15 -4Z',linear(16,47,64,26,'#e45485','#fc98ba','#ffe3eb','#e5437b','#ac1750'),'#ad2856',2.3,true)
        path('M13 20 Q29 55 58 70 L43 65 Q23 47 13 20','#fff4f6b0')
        line('M24 89 L44 67 L69 74 M16 24 Q23 67 26 73','#ffdee9',2)
      })
      for(const side of [-1,1])at(100,85,side===1?0:.07,side,1,()=>{
        path('M7 -6 C36 -47 74 -66 79 -41 Q90 -13 79 20 C74 37 46 28 10 6Z',
          linear(21,-42,48,28,'#fc6594','#ffd5e5','#fb8ab5','#e65687','#ffd7e7','#fa6596'),'#ad2153',2.5,true)
        path('M11 4 C52 -3 79 -11 79 11 C79 35 48 25 11 4Z',linear(67,0,51,26,'#852044','#c51752','#f3739f'))
        path('M15 4 Q44 -12 77 -4 Q38 -2 15 6','#fff2f6')
        path('M22 -8 Q42 -28 72 -41 Q70 -12 22 -8','#ffb9d171')
        line('M14 -9 Q53 -56 70 -49 M76 -39 Q83 -24 81 -11','#fff6f7',2.3)
        line('M26 -12 Q47 -25 55 -22','#ffdcf0',4.1)
        line('M36 10 Q65 29 75 17','#ffbcd4',2.2)
        path('M11 -5 Q19 -10 34 -13 Q21 -7 15 0 L34 -2 L12 4Z','#b6275d')
        line('M16 -4 Q33 -24 43 -24','#f55c95',1.7)
      })
      path('M86 77 Q90 63 107 67 Q118 69 117 92 Q117 111 88 99 Q83 93 86 77',
        linear(85,80,117,75,'#d73b75','#ff9ac4','#ffeeef','#ff84ae','#c92d62'),'#a02a5c',2.4,true)
      line('M91 91 Q87 69 103 72','#fff6f9',3.3)
      sparkle(132,57,8); sparkle(125,149,6)
    }
    function daisy() {
      for(let i=0;i<9;i++) at(100,100,(i+.03)*tau/9,1,[1,.97,1.03,.96,1,1,.97,1.01,1.02][i],()=>{
        path('M-5 -9 C-15 -23 -34 -60 -17 -78 Q-7 -90 6 -83 C29 -81 32 -47 8 -12Z',
          linear(-20,-59,19,-33,'#ffe3b9','#fff8e1','#fffef7','#ffefd2','#f6bba5'),'#a35a35',2.02,true)
        path('M-10 -20 Q-14 -48 -4 -69 Q-9 -44 0 -33 Q8 -47 19 -52 Q0 -32 0 -19','#ffc68578')
        line('M-17 -65 Q-10 -83 6 -79',paper,4.2)
        line('M-8 -22 L-15 -43 M4 -20 Q10 -30 11 -39','#f5c783',1.3)
      })
      oval(100,101,33,33,glow(88,86,49,'#fff991','#ffd642','#ff9e00','#da5d09'),0,'#a04417',2.7,true)
      for(let i=0;i<52;i++){
        const r=Math.sqrt(i)*4,a=i*2.4,x=100+Math.sin(a)*r,y=101+Math.cos(a)*r
        oval(x,y,2.18,2.54,'#d881093c')
        oval(x-.76,y-1,1.66,1.43,'#fff48c9f')
      }
      line('M76 93 Q81 78 96 77','#fffbc8',5)
      line('M115 120 Q125 110 126 99','#ffeb61',2.4)
      sparkle(107,89,6)
    }
    function kitten() {
      const shape='M25 89 C17 62 18 28 32 25 C44 20 66 39 76 49 Q99 44 122 49 C139 35 156 17 170 27 Q184 37 175 91 C194 123 178 153 149 163 C120 177 66 174 43 160 Q4 139 25 89Z'
      path(shape,glow(89,84,105,'#fffef5','#fff7de','#ffe5bc','#ebb789'),ink,3.7,true)
      c.save();c.clip(new Path2D(shape))
      path('M131 23 C123 59 137 89 177 94 L188 27Z','#ffa24b')
      path('M93 44 C92 81 69 85 61 43Z M111 45 Q113 72 97 67 L98 45Z','#e8ab61')
      line('M27 122 C27 161 109 183 150 152','#fff4d3',4.4)
      c.restore()
      for(const side of [-1,1])at(100,100,0,side,1,()=>{
        path('M44 -39 Q58 -56 64 -54 Q68 -45 65 -23 Q55 -34 44 -39',linear(44,-55,67,-21,'#e67b64','#ffb994','#ffe6be'),'#8a4d36',1.98)
        oval(45,24,16.5,9.7,glow(45,24,16,'#ff95a2','#ffb498','#ffcca000'),-.12)
        line('M38 23 L36 28 M46 22 L44 27 M54 21 L52 26','#ea796c',1.6)
        oval(30,2,8.7,12.2,linear(30,-10,30,14,'#352127','#502a22','#985330'),.01,'#42211e',1.93)
        oval(28,-3,3.03,3.27,paper);oval(32,7,1.56,1.4,'#ffceb0')
        line('M26 -17 Q30 -20 35 -17','#9b653b',2.3)
        line('M65 10 L85 5 M64 20 L87 23 M61 30 L78 39','#653627',3.23,true)
        line('M58 48 Q68 43 71 37','#fffadf',3.9)
      })
      path('M90 126 Q99 146 109 126 L100 117Z','#f8857f','#633127',2.55)
      line('M100 113 Q94 132 83 122 M100 113 Q108 132 117 122','#4b2522',3.25)
      path('M93 110 Q91 106 99 106 Q109 106 106 111 L100 116Z','#ff967d','#643026',1.95)
      line('M41 41 Q49 44 54 51','#fffbeb',3.1)
      line(shape,ink,3.14)
    }

    function sparkles() {
      function star(x,y,r,angle,tone) {
        at(x,y,angle,r/50,r/50,()=>{
          const shape='M-3 -47 Q0 -57 3 -47 C10 -16 12 -11 37 -4 Q49 0 37 4 C13 9 8 20 3 47 Q0 57 -3 47 Q-11 11 -37 4 Q-48 0 -37 -4 Q-10 -11 -3 -47Z'
          path(shape,linear(0,-42,9,38,...tone),'#9c4a1a',2.82,true)
          path('M0 0 L1 -42 Q7 -7 35 -1Z','#fff8d6')
          path('M0 0 L-3 41 Q-9 6 -34 0Z','#fff69b')
          line('M-29 -3 Q-9 -6 -4 -27',paper,2.7)
          line('M5 22 Q11 7 23 5','#e88417',1.94)
          oval(9,9,1.55,2.7,'#ffca28',.6)
        })
      }
      const yellow=['#ffbd0c','#fff735','#ffd417','#ff9800']
      star(73,107,71,.16,yellow)
      star(147,57,42,-.085,['#ffcf4c','#ffb44d','#ff8871','#fb5b32'])
      star(143,144,30,.15,yellow)
      for(const [x,y] of [[30,50],[107,33],[169,106],[105,160]])oval(x,y,5.7,5.7,glow(x-3,y-3,10,cream,'#fff045','#ffa00a'),0,'#a6430e',2.1,true)
    }
    function cake() {
      path('M19 98 L126 56 Q161 62 179 87 L177 155 L58 181 L19 166Z',
        linear(20,91,17,169,'#ffd588','#ffe2ab','#ffb45c','#ec8b3d'),'#9b4126',3,true)
      path('M58 105 L177 82 L177 154 L57 180Z',linear(107,104,121,168,'#e98b35','#fff3be','#ffcf77','#f5aa41'),'#a94a22',2.41)
      path('M20 119 L57 134 L177 107 L177 134 L58 161 L20 145Z',
        linear(52,121,59,157,'#ffd2b7','#fff6d9','#fffdf1','#ffdbbc'),'#dc774c',2)
      path('M22 121 L57 135 L175 108 L175 114 L58 140 L22 128Z','#ed573d')
      for(let i=0;i<3;i++)at(76+37*i,145-8.2*i,-.24,1,1,()=>{
        path('M-13 5 Q-9 -15 -2 -15 Q9 -17 14 5Z','#ff4539','#bf2824',1.45)
        path('M-7 6 Q-3 -12 1 -9 Q3 -7 8 6','#ffbfa5')
        line('M0 -5 L-2 2',cream,1.7)
      })
      for(let i=0;i<41;i++) {
        const x=67+(i*73)%104
        oval(x,(i%2?167:125)-(x-67)*.223+Math.sin(i*7)*3,1+i%2,1.26,i%3?'#e8963c':'#fff1a1',.3)
      }
      path('M17 94 L121 54 Q162 55 182 82 L181 97 Q177 107 169 99 Q156 114 142 105 Q131 123 111 113 Q98 129 83 118 Q68 138 53 124 Q40 130 34 118 Q9 121 17 94Z',
        linear(95,76,103,118,'#fffdf1','#ffe8d4','#fffdea','#ffc2a1'),'#a94d31',2.74,true)
      path('M18 94 L127 57 Q152 57 181 81 L54 110Z','#fff9ed')
      line('M20 96 L55 109 L176 82','#f3ac86',2.07)
      for(let i=0;i<6;i++)at(48+19*i,89-5*i,-.4,1,1,()=>{
        path('M-12 4 Q-21 -5 5 -17 Q25 -2 7 5 Q-7 13 -12 4',linear(-8,-13,4,9,cream,paper,'#f0bb96'),'#d9986d',1.4,true)
        line('M-7 3 Q-9 -3 0 -10',paper,3)
      })
      line('M106 50 Q116 25 141 18','#75351c',3.8,true)
      at(117,32,.13,.58,.58,leaf)
      cherry(103,57,25,-.2)
      line('M103 38 L109 30','#755028',3.8)
      sparkle(126,77,9);sparkle(36,111,5)
    }

    const paint=[cherries,balloon,heart,bow,daisy,kitten,sparkles,cake][index]
    border=true
    paint()
    border=false
    paint()
    const tile=document.createElement('canvas')
    tile.width=tile.height=640
    const g=tile.getContext('2d')
    g.shadowColor='rgba(66,23,44,.34)'
    g.shadowBlur=10;g.shadowOffsetY=9
    g.drawImage(canvas,0,0)
    return tile
  }
  window.stamp=function stamp(ctx,index,x,y,size,rotationRadians=0){
    if(!Number.isInteger(index)||index<0||index>7||size<=0)return
    const sticker=cache[index]||(cache[index]=render(index))
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(rotationRadians)
    ctx.drawImage(sticker,-size/2,-size/2,size,size)
    ctx.restore()
  }
})()
