// Original portraits and stall fittings, drawn on the same small pixel grid as the tower.
export function paintStall(canvas,person,zone=0) {
  const c=canvas.getContext('2d'),w=256,h=100;
  canvas.width=w;canvas.height=h;c.imageSmoothingEnabled=false;
  const r=(x,y,ww,hh,k)=>{c.fillStyle=k;c.fillRect(x,y,ww,hh);};
  const poly=(p,k)=>{c.fillStyle=k;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();};
  const ink='#1c3030',gold='#e6bd76',wood='#76523d',light='#b48660',accent=person.color;
  const regionColors=['#53756b','#8f6658','#647c62','#746b89','#838064'];
  r(0,0,w,h,'#293e3b');r(25,17,205,63,regionColors[zone]);
  for(let i=0;i<19;i++){const x=25+i*11;r(x,20,1,57,'#49615a');}
  r(18,20,9,65,'#403e32');r(228,18,7,65,wood);
  for(let i=0;i<13;i++){
    let x=3+20*i, tint=i%2?'#946348':'#d2aa74';
    poly([x+4,0,x+22,0,x+17,17,x-2,17],tint);r(x-1,17,18,4,i%2?'#78503a':'#bc9566');r(x+1,21,14,2,i%2?'#714d39':'#ac885c');
  }
  r(31,23,1,9,ink);r(28,32,7,2,'#493f32');r(26,34,11,12,'#be864e');r(28,35,7,10,'#f2c581');r(30,35,2,10,'#d99a62');r(28,46,7,2,ink);
  const jar=(x,y,color)=>{r(x+2,y,5,3,'#ccbb95');r(x+2,y+3,5,3,color);r(x,y+6,9,10,color);r(x+1,y+7,2,6,'#c4c8a2');r(x,y+15,9,1,ink);};
  r(145,44,73,4,'#805b43');r(148,48,3,4,wood);r(211,48,3,4,wood);
  if(person.shop==='forge'||person.look==='smith'){
    for(let i=0;i<3;i++){let x=153+i*17;r(x,25,2,14,'#c4d5ba');r(x-2,38,6,2,gold);r(x,40,2,3,wood);}
  }else{jar(150,28,'#a98b62');jar(164,28,'#7f9685');jar(192,28,'#b88861');}
  for(let i=0;i<3;i++){const x=173+i*12;r(x,50,1,5,wood);r(x-2,55,5,4,gold);r(x,59,2,6,gold);r(x+2,62,2,2,gold);}
  if(!person.shop){
    r(0,0,w,h,regionColors[zone]);r(0,40,w,40,'#486660');
    if(person.look==='scholar'){
      r(0,0,w,82,'#4a5d50');
      for(let row=0;row<3;row++){
        for(let n=0;n<22;n++){const xx=n*12,yy=row*24+5+(n%3)*2;r(xx,yy,8,24*(row+1)-yy,n%3===0?'#9b8766':'#718271');r(xx+2,yy+2,4,1,gold);}
        r(0,row*24+24,w,3,'#655440');
      }
    }else{
      for(let n=0;n<20;n++){const xx=n*17-11,yy=32+(n*n%11);r(xx,yy,19,48-yy,'#3e574e');}
      r(0,48,w,31,'#57776c');for(let n=0;n<17;n++)r(n*17%w,50+n*7%23,9+n%11,1,'#90a28b');
      r(177,14,6,62,wood);r(160,21,27,4,wood);r(163,25,2,9,ink);r(160,34,8,10,gold);
    }
  }
  const x=93;
  // Coat, collar and foreground silhouette.
  poly([x-20,80,x-17,65,x-11,60,x-4,58,x+6,58,x+15,62,x+20,78,x+18,82],ink);
  poly([x-16,78,x-14,66,x-8,61,x-4,61,x+2,73,x+3,79],accent);
  poly([x+4,60,x+12,64,x+16,78,x+5,78,x-1,65], '#425852');
  r(x-3,54,9,9,'#9c7454');r(x-3,58,8,3,'#c4946a');
  r(x-10,36,20,16,ink);r(x-8,39,18,15,'#cb9c72');r(x-5,41,15,13,'#e1b78a');r(x+9,46,3,4,'#d4aa7c');r(x+3,45,2,2,ink);
  r(x-8,41,4,10,'#685c4b');r(x+2,53,7,2,'#8e6a54');
  if(person.look==='merchant'||person.look==='keeper'){
    poly([x-16,41,x-13,37,x-9,36,x-7,31,x+4,30,x+9,36,x+15,39,x+13,42],ink);
    poly([x-13,39,x-7,35,x-5,32,x+3,32,x+7,37,x+11,39],accent);
    r(x-8,39,18,2,'#9c7953');r(x-5,50,4,6,'#bbb494');r(x-1,54,8,2,'#c8bea1');
  } else if(person.look==='smith'){
    r(x-11,34,18,8,'#4b4139');r(x-11,38,22,3,accent);r(x-9,41,4,15,'#5c4c3f');r(x+10,39,6,2,accent);
    r(x-6,62,3,12,wood);r(x+6,64,3,10,wood);r(x-7,69,17,10,'#85583e');
  }else if(person.look==='scholar'){
    r(x-10,33,19,6,'#5c5950');r(x-6,29,10,5,'#777568');r(x-9,35,16,3,accent);r(x,44,8,4,'#6b7f79');r(x+2,45,4,2,'#c0d0b6');
  }else if(person.look==='herbalist'){
    poly([x-12,45,x-13,38,x-6,31,x+5,32,x+12,41,x+4,39,x-3,40,x-6,49,x-9,60,x-14,58],accent);
    r(x-9,60,5,6,'#7c6751');r(x-10,64,5,2,gold);
  }else{
    r(x-10,35,20,7,'#675342');r(x-6,32,12,4,'#816345');r(x-10,38,19,3,accent);r(x-12,39,4,8,accent);r(x-10,57,13,3,accent);
  }
  if(!person.shop){
    r(0,80,w,4,'#a18d6b');r(0,84,w,16,'#605b48');for(let n=0;n<12;n++)r(n*23,87,1,12,'#4d4e40');
    if(person.look==='scout'){for(let n=0;n<5;n++){r(158+n*6,76-n%2,5,3,'#d3b79b');r(158+n*6,79-n%2,3,1,'#a99780');}}
    return;
  }
  r(0,80,w,3,'#c5a67b');r(0,83,w,5,light);r(0,88,w,12,wood);
  for(let i=0;i<17;i++)r(i*17,91,1,9,'#634835');
  jar(43,65,'#729087');r(66,75,15,5,'#b99b6c');r(68,74,13,1,'#e2c78c');
  if(person.shop==='forge'){r(153,72,29,4,ink);r(157,76,14,4,'#495850');}
  else {r(151,76,27,3,'#dbc6a3');r(155,73,18,3,'#bda784');}
  for(let i=0;i<3;i++){r(197+i*5,75-i%2,7,4,gold);r(198+i*5,75-i%2,5,1,'#f1d498');}
}
