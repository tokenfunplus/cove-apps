// Original painted props. All poses use the output exposure, including on export.
function drawSpecial(c,theme,phase,badge=false){
  const ink='#2c1b18',cream='#fff1ce',red='#ed3823',gold='#ffca39',mint='#8fdbbf';
  const {sin,cos,PI}=Math,T=PI*2,t=phase*T;
  const scale=Math.min(c.canvas.width,c.canvas.height)/(badge?(theme==='show'?120:212):540);
  const w=badge?960:c.canvas.width/scale,h=badge?540:c.canvas.height/scale;
  c.save();c.scale(scale,scale);c.lineJoin=c.lineCap='round';
  function paint(path,fill,weight=3,line=ink){
    const p=typeof path==='string'?new Path2D(path):path;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(weight){c.strokeStyle=line;c.lineWidth=weight;c.stroke(p)}
  }
  function oval(x,y,a,b,fill,weight=0,line=ink){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,T);paint(p,fill,weight,line);
  }
  function at(x,y,angle=0,s=1,sy=s){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,sy);
  }
  function glint(x,y,size,shine=cream){
    at(x,y,0,size);
    paint('M0 -1 Q.14 -.13 .77 0 Q.1 .15 0 1 Q-.12 .17 -.77 0 Q-.16 -.16 0 -1',shine,.1);
    c.restore();
  }
  function stripe(color,width){
    c.strokeStyle=color;c.lineWidth=width*2;c.strokeRect(0,0,w,h);
  }
  function face(blink){
    for(const x of [-10,10]){
      if(blink)paint('M'+(x-5)+' 0q4 -6 10 0',null,4);
      else{
        oval(x,0,5.5,10,ink);oval(x-1.8,-4,1.8,2.4,cream);
      }
      oval(x*1.8,10,5,2.5,'#ff7760');
    }
    paint('M-9 12Q0 16 10 11Q2 31 -9 12',ink,1.6);
    paint('M-3 17Q0 14 4 17Q0 21 -3 17','#ff7760',0);
  }
  if(theme==='soda'){
    if(badge)c.translate(22,0);
    if(!badge){
    stripe(ink,15);stripe(cream,12);stripe('#2a9689',7);
    for(let i=0;i<17;i++){
      const u=(phase*(1+i%2)+i*.382)%1;
      const s=(6+i*5%13)*Math.pow(sin(PI*u),.45);
      const offset=23+i*31%50+12*sin(t*2+i);
      const x=i%2?offset:w-offset,y=h+20-u*(h+40);
      oval(x,y,s,s,'#aaf5e775',1.8,cream);
      oval(x-s*.3,y-s*.43,s*.28,s*.2,cream);
    }
    }
    at(81,119+7*sin(t*2),-.16+.08*sin(t*2),.94);
    // Bent straw, cherry stem, fluted glass, scoops and foam.
    paint('M22 -36L38 -82L68 -89',null,17);
    paint('M22 -36L38 -82L68 -89',null,11,cream);
    for(let n=0;n<4;n++)paint('M'+(23+n*4)+' '+(-49-n*10)+'l9 5',null,4,red);
    paint('M-41 -24Q-48 11 -16 46L-13 60Q-49 69 -28 75L29 75Q47 69 12 60L15 46Q42 11 42 -24Z',mint,4);
    paint('M-33 -19L33 -19Q31 11 12 39Q0 46 -12 39Q-31 14 -33 -19Z','#ff9989',2.4);
    paint('M-32 4L-23 24M-20 67L-10 66',null,3,cream);
    paint('M-43 -13C-57 -17 -51 -37 -39 -39Q-45 -59 -21 -56C-17 -82 12 -66 15 -58Q42 -64 38 -42C58 -42 58 -15 44 -13Q39 8 29 -15Q16 -19 12 -11Q3 -4 -4 -15Q-15 -25 -23 -12Q-31 -4 -43 -13Z',cream,4);
    paint('M-31 -37Q-28 -47 -15 -44M6 -45Q12 -53 23 -45',null,3,'#d9ac77');
    for(let i=0;i<8;i++)paint('M'+(i*9-34)+' '+(-25-i*19%15)+'l5 -3',null,4,[red,'#3b9779',gold][i%3]);
    paint('M-10 -64Q-26 -95 -3 -100',null,4);
    paint('M-16 -83Q-51 -78 -46 -99Q-28 -101 -16 -83',mint,3);
    oval(-9,-65,15,14,red,3);oval(-14,-70,4,3,cream);
    at(0,6,0,.83);face(cos(t*2)>.96);c.restore();c.restore();
    glint(156,89,14+5*cos(t*3),gold);glint(w-80,h*.42,17+7*sin(t*3));
  }else if(theme==='show'){
    if(badge)c.translate(60-w*.5,8);
    if(!badge){
    c.fillStyle='#74382324';c.fillRect(0,0,w,h);
    stripe(ink,19);stripe(gold,13);stripe('#a42821',9);
    for(const right of [false,true]){
      at(right?w:0,0,0,right?-1:1,1);
      const reach=148+12*sin(t);
      at(0,0,0,reach/150,1);
      paint('M-6 -4L151 -4Q139 68 29 126Q53 167 26 241L-6 263Z','#982529',4);
      paint('M-2 0L142 0Q127 45 26 106L2 119Z',red,3);
      paint('M0 1L80 0Q69 40 6 93Z','#ff5a36',2);
      paint('M113 0Q87 55 29 81M53 0Q46 33 11 57',null,5,cream);
      paint('M-2 103L32 97L37 115L-2 126Z',gold,3);
      paint('M28 109Q53 123 45 150L34 177L59 181L50 150',gold,3);
      oval(47,150,8,8,gold,3);c.restore();c.restore();
    }
    const count=Math.floor((w-280)/25);
    for(let i=0;i<=count;i++)oval(140+i*(w-280)/count,10,4.6,4.6,cos(i*PI*.55-t*3)>0?cream:'#ca7621',1.6);
    for(let i=1;i<w/29;i++)oval(i*29,h-9,4,4,cos(i*.75+t*3)>0?cream:'#d3731b',1.6);
    }
    at(w*.5,49+5*cos(2*t),.16*sin(2*t),.88);
    paint('M0 -45L16 -17L48 -12L24 9L30 41L0 26L-30 41L-24 9L-48 -12L-16 -17Z',gold,4);
    paint('M-33 -9L-13 -11L0 -32',null,4,cream);
    face(sin(2*t)>.96);c.restore();
    for(let n=0;n<6;n++){
      const u=sin(t*2+n);
      glint(n%2?w-54-n*7:54+n*7,h*(.25+n*.11),11+8*u,n%2?cream:gold);
    }
  }else if(theme==='rush'){
    if(badge)c.translate(30,8);
    if(!badge){
    stripe(ink,18);stripe(cream,15);
    for(let i=0;i<w/8;i++){
      const x=i*8;
      c.fillStyle=(i%2)?red:cream;c.fillRect(x,0,8,8);c.fillRect(x,h-8,8,8);
      c.fillStyle=(i%2)?cream:red;c.fillRect(x,8,8,7);c.fillRect(x,h-15,8,7);
    }
    for(let i=0;i<26;i++){
      const len=40+i*17%115;
      const p=(phase*(2+i%2)+i*.451)%1;
      const y=22+i*.038*h;
      const offset=(i%2?w:0)+(i%2?-1:1)*(p*(len+94)-len);
      at(offset,y,-.15,i%2?-1:1,1);
      paint('M0 0l'+len+' -4L0 7Z',i%3===0?gold:cream,1.6);
      c.restore();
    }
    }
    at(92+13*sin(t),97+6*sin(t*3),-.12+.08*cos(t*3));
    paint('M-41 18L-77 19L-61 7L-82 -2L-55 -6L-61 -24L-24 -8Z',gold,4);
    paint('M-49 -52Q-25 -61 -5 -49L-3 -18Q36 -14 44 8Q50 28 32 28L-51 28Q-62 -14 -49 -52',red,4);
    paint('M-5 -18Q28 -15 42 5L31 11Q15 9 -10 -4Z',cream,3);
    paint('M-54 -53L-3 -54L-1 -38L-55 -37Z',cream,4);
    paint('M-17 -26L-4 -29M-16 -17L-2 -20M-14 -8L4 -13',null,4,gold);
    paint('M-58 22L46 17Q53 22 45 31L-55 36Z',mint,4);
    for(const x of [-35,26]){
      at(x,43,-t*4);
      oval(0,0,15,15,ink);oval(0,0,10,10,gold);oval(-4,-3,3,3,cream);oval(0,0,3,3,ink);c.restore();
    }
    at(-34,-16,0,.67);face(sin(t)>.96);c.restore();c.restore();
    glint(153,84,13+5*cos(t*3));glint(w-66,77,16+6*cos(t*2),gold);
  }
  c.restore();
}
