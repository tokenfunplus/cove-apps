// Painted and animated in diner coordinates. Character design follows the
// original Box Jumper's ink mask, split bib, red scarf and white-tipped tail.
const Paint=(()=>{
 const D=Diner,{W,H,marks,tables}=D
 const K='#211c1d',B='#1754a0',R='#da3020',Wht='#fff4d7',Y='#ffbe38',O='#f67b31',T='#39ada6',M='#7b251e',A='#133c47'
 const {sin,cos,abs,PI}=Math,tau=PI*2
 let c,bg,grain,location
 const paths=new Map()
 function path(d){if(!paths.has(d)){if(paths.size>600)paths.clear();paths.set(d,new Path2D(d))}return paths.get(d)}
 function at(x,y,r=0,s=1,h=s){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||h!==1)c.scale(s,h)}
 function end(){c.restore()}
 function oval(col,x,y,a,b=a,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fillStyle=col;c.fill()}
 function rect(col,x,y,w,h,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
 function fill(col,d){c.fillStyle=col;c.fill(path(d))}
 function stroke(col,d,w=2){c.strokeStyle=col;c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.stroke(path(d))}
 function line(col,w,...a){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
 function arc(col,w,x,y,r,start=0,stop=tau){c.beginPath();c.arc(x,y,r,start,stop);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function label(text,x,y,size,col=K,weight=900,max=500){
   c.font=weight+' '+size+'px Arial, sans-serif'
   c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,max)
 }
 function star(x,y,z,col=Wht,r=0){at(x,y,r,z*.01);fill(col,'M0 -118 Q5 -6 83 -2 Q8 8 0 95 Q-11 11 -82 0 Q-5 -12 0 -118');end()}
 function ring(x,y,r,col,w=3){arc(col,w,x,y,r)}
 function disk(col,x,y,r,rim=K){oval(rim,x,y,r+2);oval(col,x,y,r)}
 function can(x,y,z=1){
   at(x,y,-.09,z);rect(K,-16,-17,32,36,4);rect(Y,-14,-15,28,31,2)
   rect(O,-14,8,28,6);rect('#ffe373',-11,-14,5,29)
   oval(K,0,-15,16,5);oval('#ffe36c',0,-15,14,3.3);oval('#a76425',0,-15,7,1.6)
   oval('#fef6c7',0,0,11,8)
   oval(R,2,0,6,4);fill(R,'M-1 0L-7 -4V4Z');oval(K,5,-1,1.2)
   line(Wht,1.7,-13,14,13,14);end()
 }
 function mug(x,y,z=1,col=Wht){
   at(x,y,0,z);arc(K,5,8,-3,6);arc(col,2.5,8,-3,6)
   rect(K,-11,-12,21,20,6);rect(col,-9,-11,17,17,5)
   oval(col,-.5,-10,9.5,4);oval('#562218',0,-10,7,2.6);end()
 }
 function burger(x,y,z=1){
   at(x,y,0,z);oval('#8a391c',0,4,19,7);oval('#e28833',0,2,20,6);rect(K,-21,-6,42,9,4)
   fill('#82ac51','M-23 -6L-20 -11H20L24 -5L12 -4L4 -6L-6 -2Z')
   fill(Y,'M-20 -10H19L9 -2L5 -7Z')
   oval('#b8521d',0,-12,20,8);oval('#ffa537',0,-14,19,8)
   for(let j=0;j<6;j++)oval(Wht,j*5-13,-14-(j%3)*2,1.5,.85)
   end()
 }
 function shaker(x,y,color){
   at(x,y);rect(K,-6,-24,12,29,3);rect(color,-5,-23,10,26,3);rect(Wht,-4,-15,8,10,1)
   rect(color,-2,-32,4,10);line(Wht,1,-3,-20,-3,-17);end()
 }
 function pie(x,y,z=1){
   at(x,y,0,z);oval('#5c3030',0,2,26,8);oval('#f1993a',0,0,25,8);oval('#842420',0,-3,21,6)
   for(let j=0;j<5;j++){line(Y,2.5,j*6-17,-7,j*6-10,1);line('#ffb951',2.3,j*6-17,0,j*6-10,-7)}
   oval(R,1,-10,5);line('#16483f',2,2,-14,6,-20);end()
 }
 function shake(x,y,z=1){
   at(x,y,0,z);line(R,3,1,-11,6,-32,13,-35)
   fill(A,'M-11 -21H11L6 6L0 10L-6 6Z');fill('#ff8976','M-9 -20H9L4 5H-4Z');line(Wht,2,-6,-16,-3,3)
   oval(Wht,0,-20,11,5);oval(Wht,-1,-24,7,6);oval(R,0,-30,4);oval(Wht,0,10,10,2);end()
 }
 function ticket(x,y,z=1){
   at(x,y,-.15,z);rect(K,-16,-15,32,30,2);rect(Wht,-14,-13,28,26,2);rect(R,-11,-10,22,6)
   for(let i=0;i<3;i++)line(K,1.7,-10,0+i*4,6,0+i*4)
   end()
 }
 function vinyl(x,y,z=1){
   disk(K,x,y,21*z);ring(x,y,17*z,'#514440',1.4*z);ring(x,y,13*z,'#514440',z);oval(R,x,y,8*z);oval(Y,x,y,2*z)
 }
 function lamp(x,y){
   line(K,3,x,-8,x,y);oval('#ffe49c',x,y+16,15,10)
   fillLamp(x,y)
 }
 function fillLamp(x,y){at(x,y);fill('#6d211b','M-39 17Q-37 -1 -9 -5V-12H9V-5Q37 -1 39 17Z');fill(R,'M-34 14Q-30 -3 -1 -4Q25 -1 33 14Z');stroke('#ff9770','M-21 7L-14 2',3);line(K,3,-37,17,37,17);end()}
 function booth(x,y,w){
   at(x,y);oval('#6638215c',6,32,w*.57,33)
   rect(M,-w/2,-23,w,65,15);rect('#ff6844',-w/2,-28,w,57,14);rect(R,-w/2+4,-24,w-8,51,11)
   for(let i=0;i<5;i++){const a=-w/2+15+i*(w-30)/4;line('#9c211b',3,a,-18,a,9);line('#fa7248',1.5,a+2,-18,a+2,5)}
   rect(M,-w/2,11,w,23,7);rect('#fe5634',-w/2,11,w,15,7)
   rect(Wht,-w/2+3,13,w-6,2);end()
 }
 function table(x,y,i){
   at(x,y);oval('#62341d4d',5,17,69,37)
   oval(K,0,12,38,17);oval('#357374',0,10,33,13);rect('#a6cac4',-8,-30,16,44,6)
   oval('#4f3731',0,-6,69,39);oval(A,0,-13,69,39)
   oval('#5eb7b5',0,-17,68,38);oval('#fff7df',0,-21,66,37);oval('#f5d698',0,-21,61,32)
   oval('#fff2cf',0,-21,59,31)
   for(let j=-1;j<2;j+=2){oval('#739d9a',j*36,-21,19,11);oval(Wht,j*36,-23,18,10);oval('#ded4b2',j*36,-23,14,6)}
   shaker(-6,-36,R);shaker(7,-36,'#efad22')
   if(i%2){pie(-35,-22,.66);shake(37,-22,.75)}
   else{burger(35,-22,.76);mug(-34,-20,.8)}
   at(3,-6,-.1,.62);ticket(0,0);end();end()
 }
 function jukebox(x,y){
   at(x,y)
   oval(K,0,1,58,12);rect(K,-53,-120,106,121,[50,50,10,10]);rect(Y,-49,-116,98,111,[48,48,9,9])
   rect('#ef5525',-42,-109,84,103,[42,42,6,6]);rect(Wht,-38,-105,76,100,[38,38,7,7]);rect(A,-32,-98,64,92,[32,32,4,4])
   vinyl(0,-68,1);rect('#ff854a',-33,-48,66,11,3);rect(Y,-30,-46,60,4)
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)oval(T,i*10,-30+j*9,3.5)
   for(let j=-1;j<=1;j+=2)for(let i=0;i<5;i++)oval(Wht,j*45,-60+i*12,2.6)
   end()
 }
 function city(x,w){
   at(x,0);rect(A,0,0,w,116);rect('#4e98a6',6,0,w-12,109)
   oval('#f7b456',w*.67,42,26)
   for(let j=0;j<10;j++){
     const h=24+j*41%49
     rect(j%2?'#225365':'#296a78',8+j*(w-16)/10,109-h,(w-16)/10+1,h)
     for(let i=0;i<3;i++)rect(j%3?'#f9d77f':'#6da6ac',12+j*(w-16)/10,113-h+12*i,5,6)
   }
   for(let i=0;i<4;i++)rect(A,i*w/4,0,5,109)
   rect(A,0,73,w,5)
   for(let i=0;i<2;i++){at(49+i*60,0);fill('#fdf1bd35','M5 0H14L-22 103H-32Z');end()}
   end()
 }
 function scenery(){
   rect('#f4d9a5',0,0,W,H)
   for(let j=0;j<11;j++)for(let i=0;i<21;i++){
     const x=i*61-20,y=113+j*52
     if((i+j)%2)rect('#d7ad79',x,y,61,52)
     else rect('#f7ddb1',x,y,61,52)
     if((i*31+j*67)%7===2)line('#9c5c3a35',2,x+12,y+34,x+37,y+22)
   }
   rect('#bb8055',456,252,288,224,20);rect('#fff0bb',460,255,280,218,19)
   for(let i=0;i<5;i++)for(let j=0;j<4;j++)rect((i+j)%2?'#83c4b8':'#b1d7bd',467+i*54,262+j*51,50,47,5)
   at(597,361,-.14);oval('#e5e2ad',0,0,88,60);oval('#248580',0,0,84,57);oval('#a5d0ba',0,0,80,53)
   star(-51,0,17,'#3a9692');star(51,0,17,'#3a9692');vinyl(0,0,1.7);end()
   // Back bar, tiled wall, lit windows and an enamel counter.
   rect('#198982',0,0,W,124)
   for(let i=0;i<65;i++)rect('#0a474533',i*19,0,2,118)
   rect(A,0,80,W,40);rect('#fa8641',0,86,W,5)
   city(214,210);city(741,208)
   at(595,51,-.035)
   rect(K,-155,-39,310,80,18);rect(Wht,-152,-38,304,74,15);rect(R,-147,-32,294,63,15)
   for(let i=-4;i<=4;i++){oval(Y,i*32,-27,2.5);oval(Y,i*32,25,2.5)}
   star(-114,0,15,Y);star(114,0,15,Y)
   label('DINER',1,2,48,'#7a1b17',1000);label('DINER',0,-1,48,Wht,1000)
   end()
   for(let i of [17,183,448,735,971,1176])lamp(i,19+(i%15))
   rect('#582b24',-10,111,1220,44,9);rect('#9f2a1d',-10,112,1220,31)
   rect('#ff6e43',0,110,W,20);rect(Wht,0,109,W,5);rect(A,0,132,W,5)
   for(let i=0;i<7;i++){
     const x=255+117*i
     rect(K,x-25,129,50,9,4);rect('#982824',x-23,120,46,15,6);oval('#f34d2a',x,121,23,6)
   }
   jukebox(111,144)
   for(const x of [212,355,477,688,831,885,998]){
      for(let i=0;i<4;i++){oval(A,x,106-i*4,21,6);oval(Wht,x,104-i*4,21,5)}
      if(x===477||x===885)burger(x,93,.82)
      else mug(x,89,.83)
   }
   for(const x of [269,402,779,944]){shaker(x,106,R);shaker(x+15,106,Y)}
   at(574,111);rect(K,-47,-34,94,36,7);rect(T,-43,-33,86,23,5)
   rect(A,-23,-59,46,27,3);rect('#ffcb56',-18,-54,36,18,3);label('25¢',0,-44,13,K)
   for(let x=-3;x<=3;x++)for(let y=0;y<2;y++)rect(x===3?R:Wht,x*10-4,-30+y*9,8,6,1)
   rect(Wht,-12,-8,24,4);end()
   at(1072,99);rect(K,-63,-28,126,36,5);rect('#5f6660',-59,-24,118,20,5)
   for(let j=-5;j<=5;j++)line(K,3,j*10,-21,j*10-5,-5)
   burger(-31,-11,.9);burger(14,-8,.94)
   rect('#1b4448',-53,-92,106,39,4);rect('#e6be7f',-50,-90,100,34,4)
   fill(A,'M-51 -76H51L75 -51H-75Z');rect('#f9642b',-77,-53,154,6,3);end()
   for(let i=0;i<4;i++)table(tables[i].x,tables[i].y,i)
   rect(M,0,599,W,75)
   for(let x=0;x<W;x+=18)rect('#cf4832',x,612,12,63)
   booth(325,616,210);booth(865,616,210)
   for(const x of [115,581]){
     rect(A,x-116,589,245,68,12);rect('#35a099',x-112,595,237,56,9)
     rect('#ffefbf',x-122,579,257,28,10);rect('#f4ba72',x-119,597,251,8,4)
     for(let j=0;j<4;j++)if(x===115)pie(x-68+j*50,589,.82);else shake(x-48+j*45,585,.96)
     for(let j=-2;j<=2;j++)star(x+j*41+9,629,10,Wht)
   }
   rect(A,981,582,220,88,7);rect('#e33e22',991,590,195,88,7)
   for(let x=998;x<1184;x+=27)rect('#ee6a38',x,598,18,72,4)
   rect(K,1021,601,121,51,8);rect('#67a99b',1026,605,111,43,6)
   line(Wht,6,1049,627,1112,627,1095,614);line(Wht,6,1112,627,1095,639)
   rect(K,0,658,W,12)
   for(let x=0;x<W;x+=28)rect(Wht,x,662,16,6,2)
 }

 function cat(p,time,simple=false){
   const {x,y,pose:a,dir}=p,id=p.i
   const f=time*(simple?.23:.96)+id*1.39, walk=a===0||a===2||p.passing,panic=a===7,dance=a===3
   const swing=sin(f),jump=panic?11:walk?abs(swing)*4:dance?(1+sin(f*.77))*5:1+sin(f*.37)
   const tilt=dance?.23*sin(f*.75):walk?.07*swing:a===1?.12:.035*swing
   oval('#4d2e2064',x,y+1,27,7)
   at(x,y-jump,0,dir*.94,a===8?.7:.94)
   // Rubber hose tail, separate glove and shoe silhouettes.
   at(-11,-16,.31*swing)
   stroke(K,'M5 3Q-15 10 -21 -4Q-24 -18 -30 -14',7)
   stroke(Wht,'M-27 -15Q-31 -16 -32 -11',7);end()
   for(const j of [-1,1]){
     at(6*j,-16,walk?j*swing*.83:dance?j*.4:0)
     rect(K,-4,-2,9,18,4);oval(K,2,14,8.5,5);oval(Wht,3,13,7,4);end()
   }
   oval(K,0,-24,17,21)
   fill(Wht,'M-11 -36L14 -37L9 -20L12 -21Q8 -13 0 -13L1 -16L-7 -14Z')
   fill(R,'M0 -34L-32 -41L-27 -34L-34 -30L0 -29Z')
   oval(R,0,-34,17,5);disk(Y,6,-30,3)
   for(const j of [-1,1]){
     const lift=panic||dance||a===6
     const xx=lift?j*(25+2*swing):j>0&&a===2?30:j*(15+(walk?swing*4:3))
     const yy=panic?-52:dance?-35-j*12*swing:a===6?-24-j*6*swing:a===2?-28:-17
     line(K,8,j*11,-31,xx,yy);disk(Wht,xx,yy,4.5)
   }
   at(0,-53,tilt)
   // Mask, asymmetrical white blaze, inner ears, whiskers and blink.
   stroke('#ffeecb','M-25 -6L-26 -26L-10 -16Q0 -18 10 -16L25 -25L24 -7Q32 19 0 19Q-31 18 -25 -6Z',2)
   fill(K,'M-25 -6L-26 -26Q-20 -25 -10 -16Q0 -18 10 -16L25 -25L24 -7Q29 -2 26 4L29 3Q25 19 0 20Q-29 17 -27 4L-30 5Z')
   fill('#ff9170','M-22 -20L-20 -10L-14 -14Z M20 -11L21 -19L15 -15Z')
   fill(Wht,'M3 -9 Q1 5 -14 12Q-8 22 7 19Q16 18 19 12Q6 6 3 -9')
   const blink=!p.spotlight&&(time+id*7)%37<1.45
   for(const j of [-1,1]){
     const ex=3+j*10.6
     if((a===1&&swing<-.2)||blink){line(Y,2.7,ex-6,1,ex,-2,ex+6,1);continue}
     oval('#ffcc55',ex,-1,9,panic?11:9.3)
     oval(K,ex+(panic?0:2),0,panic?2:4.3,panic?5:6)
     oval('#fff',ex+3,-3,1.8)
   }
   fill('#ef6249','M-1 6H8L4 10Z')
   if(panic||a===1||a===3){oval(K,4,14,panic?5:4,panic?6:4);oval('#ff7356',4,16,3,1.5)}
   else stroke(K,'M-2 12Q1 15 4 10Q7 14 10 11',1.35)
   stroke(K,'M-17 6L-34 3M-19 10L-33 13M21 7L33 4M20 10L33 14',1.6)
   stroke(Wht,'M-18 6L-25 5M-18 10L-24 11M20 7L25 6M20 10L25 12',1.1)
   end()
   if(a===1)burger(10,-27-5*swing,.63)
   if(a===4)mug(17,-25-5*swing,.84)
   if(a===2){oval('#fef4ce',32,-30,20,4);burger(33,-33,.73)}
   if(a===6)ticket(14,-25,p.passing?1.02:.71)
   if(dance){oval(R,27,-65,5,3);line(R,2.5,31,-66,31,-81,38,-78)}
   if(panic){line(K,3,-5,-84,-10,-94);line(K,3,6,-85,9,-96)}
   end()
 }
 function dog(g,t,alarm){
   const {x,y}=g
   oval('#54221780',x,y,32,9)
   at(x,y,alarm?.22*sin(t):0,cos(g.rot)>0?1:-1,1)
   for(const j of [-1,1]){oval(K,j*11,-6+sin(t)*j*2,13,7);rect(B,j*10-8,-26,16,19)}
   rect(A,-21,-53,42,38,12);rect('#1966b8',-19,-48,38,30,9)
   rect(K,-21,-22,42,7,3);rect(Y,-5,-22,10,7,1)
   star(-10,-36,7,Y)
   line(K,9,14,-39,34,-33);oval('#ffa55b',31,-34,8)
   rect(K,28,-44,24,12,4);rect(Y,46,-46,6,17,2)
   rect(K,-27,-80,54,43,17);rect('#c47537',-25,-79,50,39,15)
   oval('#572a22',-25,-59,9,16,-.17);oval('#572a22',23,-58,8,12)
   for(const j of [-1,1]){oval(Wht,4+j*9,-63,8,10);oval(K,7+j*9,-61,3.5,6);line(K,4,4+j*16,-72,4+j*3,-67)}
   oval('#fdca7e',6,-48,23,12);oval(K,8,-55,10,6);line(K,2,-4,-44,8,-47,16,-44)
   fill(B,'M-25 -73L-33 -88L-5 -99L27 -95L34 -82L23 -72Z')
   rect(K,-24,-80,57,8,5);disk(Y,1,-85,7);star(1,-85,5,K)
   if(alarm){at(-34,-83,-.17);disk(Y,0,0,13);label('?',0,1,19);end()}
   end()
 }
 function beam(g){
   const {x,y,angle,range,rot}=g
   const a=rot-angle,b=rot+angle
   c.beginPath();c.moveTo(x,y);c.arc(x,y,range,a,b);c.closePath()
   c.fillStyle='#f6352150';c.fill();c.strokeStyle='#9e211c';c.lineWidth=2;c.setLineDash([7,6]);c.stroke();c.setLineDash([])
 }
 function luggage(x,y,size=1,paint=R){
   at(x,y,-.08,size)
   rect(K,-10,-22,20,13,5);rect('#ffda79',-7,-19,14,10,3)
   rect(K,-25,-15,50,33,6);rect(paint,-23,-13,46,29,4)
   rect('#fff1b850',-22,-12,44,5,3)
   for(let d of [-1,1]){rect('#572a20',d*15-3,-14,6,30);rect(Y,d*15-2,-3,4,7)}
   at(4,-2,.3);rect(Wht,-8,-6,16,12,1);star(0,0,5,R);end();end()
 }
 function gem(x,y,size=1){
   at(x,y,-.1,size)
   for(let i=-3;i<=3;i++){
     at(0,12,i*.38)
     oval('#612e44',0,-12,7,21);oval('#fd8092',0,-12,5,19)
     end()
   }
   disk('#9cd8dc',0,-2,14);oval(Wht,-2,-5,11,10);oval('white',1,-7,5)
   oval(K,0,12,33,9);oval('#d0485d',0,11,31,7)
   for(let j=-2;j<=2;j++)oval('#ff9b97',j*10,11,4,4)
   star(13,-17,9);end()
 }
 function buoy(x,y,r){
   at(x,y,.22,r/30);ring(0,0,21,K,19);ring(0,0,21,Wht,15)
   for(let i=0;i<4;i++)arc(R,15,0,0,21,PI/2*i-.32,PI/2*i+.32)
   end()
 }
 function deck(scene){
   const rail=scene===1,n=rail?'#223867':'#09586f'
   rect(rail?'#e8ae70':'#f8ce8c',0,0,W,H)
   for(let i=0;i<15;i++){
     const y=144+i*32
     rect(i%2?'#a14a2326':'#fff8d230',0,y,W,31)
     line('#96512e60',2,0,y,W,y)
     for(let j=0;j<6;j++){const x=231*j+(i%3)*77;rect('#6133143a',x,y,2,31);oval('#96552b88',x+6,y+7,1.6);oval('#96552b88',x-6,y+24,1.6)}
   }
   if(rail){
     rect('#601f2d',0,289,W,145)
     rect('#a8303e',0,296,W,130)
     for(let i=0;i<36;i++){
       star(16+i*34,310,9,'#e99c4b');star(16+i*34,412,9,'#e99c4b')
       if(i%2)star(16+i*34,361,18,'#c44b41')
     }
     for(const y of [299,323,399,424])rect('#fdd383',0,y,W,2)
   }
   at(600,360)
   disk(rail?'#315476':'#117488',0,0,103,n);ring(0,0,97,Wht,3);ring(0,0,90,Y,2)
   for(let i=0;i<16;i++){at(0,0,i*PI/8);fill(i%2?Y:Wht,'M-11 -20L0 -84L11 -20Z');end()}
   disk(rail?M:'#e64129',0,0,42,n)
   if(rail)vinyl(0,0,1.45)
   else {ring(0,-17,7,Wht,4);line(Wht,5,0,-10,0,24);line(Wht,4,-13,-6,13,-6);arc(Wht,5,0,1,24,.35,2.8)}
   end()
   rect(n,0,0,W,154);rect(rail?'#8a432e':'#fff1d2',0,106,W,44)
   for(const y of [6,100,126,144])rect(rail?Y:'#eb5542',0,y,W,3)
   for(let i=0;i<8;i++){
     const x=22+i*149
     if(rail){
       rect('#b27335',x-5,10,142,89,19);rect('#f5c475',x-2,10,136,86,15)
       rect('#101e40',x,13,132,80,13);rect('#34537d',x+3,15,126,76,10)
       at(x+4,11)
       if(i===4){oval('#fff4a5',40,29,16);oval('#34537d',47,24,13)}
       for(let j=0;j<9;j++)star(8+j*13,12+(j*11+i*7)%24,j%2?2:4)
       if(i%3!==1){
         at(i%2?124:0,6+i%3*5,0,i%2?-1:1,1)
         fill('#112848','M0 54L34 42L47 47L75 20L124 61H0Z')
         fill('#dbe9df','M53 42L75 20L94 37L80 32L74 37L67 33Z')
         end()
       }
       rect('#112848',0,65,124,11)
       for(let j=0;j<7;j++){
         const a=7+j*18,h=(13*j+7*i)%21
         if(i%3===1||i===0){
           rect('#111d34',a-6,40+h,13,36-h)
           for(let r=0;r<2;r++)rect(Y,a-3+r*5,46+h,3,4)
           if(j===3)line(K,2,a,40+h,a,26+h)
         }else{
           at(a,68,0,.7+h/55);fill('#111d34','M-8 0L-3 -10H-6L0 -22L6 -10H3L8 0Z');end()
         }
       }
       end()
       rect('#3e1a1b',x-12,2,16,120,7)
       rect(R,x-9,7,10,107,5)
       rect(Y,x-11,64,15,7,2)
     }else{
       disk('#f6c86b',x+64,56,52);ring(x+64,56,46,K,3);disk('#ff9565',x+64,56,40)
       if(i===4){oval('#ffef93',x+61,46,20);line('#ffd387',3,x+41,50,x+88,50)}
       else if(i===1||i===6){
         at(x+28,60);fill('#465973','M0 0Q16 -23 30 -16Q42 -30 73 0Z')
         rect(Wht,31,-27,7,20);rect(R,30,-29,9,4);line(K,2,31,-31,35,-35,38,-31);end()
       }else{
         at(x+54,37+i%4*3);stroke('#54313c','M-7 0Q0 -1 4 6Q7 0 14 -2 M10 -6Q14 -7 16 -3Q19 -9 23 -9',2);end()
       }
       rect('#29778e',x+25,59,78,10);oval('#238698',x+64,71,36,23)
       for(let j=0;j<4;j++)line(Wht,2,x+39+j*9,63+j*6,x+57+j*9,63+j*6)
       if(i===2||i===5||i===7){
         at(x+52+i%3*9,62+i%2*6,.09,i===2?1:.52);fill('#142f43','M-18 -2H19L12 5H-14Z');fill(Wht,'M-11 -5H3V-29Z M6 -25V-5H16Z');end()
       }
       for(let j=0;j<10;j++)oval(K,x+64+cos(j*tau/10)*49,56+sin(j*tau/10)*49,2)
     }
   }
   const border=rail?'#89472e':n
   for(const [i,x] of [332,867].entries()){
     if(rail){
       for(const y of [244,455]){booth(x,y,174);table(x,y+9,i)}
       luggage(x+4,126,.91,i?T:R);luggage(x+49,124,.82,i?O:T)
     }else{
       for(const y of [270,459]){
         table(x,y,i)
         at(x+20,y-51);line(K,4,0,9,0,-78)
         for(let j=0;j<7;j++){at(0,-65,0,1);c.beginPath();c.moveTo(0,0);c.arc(0,0,46,PI+j*PI/7,PI+(j+1)*PI/7);c.fillStyle=j%2?Wht:R;c.fill();end()}
         for(let j=-3;j<=3;j++)oval(j%2?Wht:R,j*13, -65,6.6,7)
         end()
       }
       buoy(x+56,117,29)
     }
   }
   rect(border,0,584,W,86)
   for(let i=0;i<38;i++)rect(rail?'#411e21':'#0d3447',i*32,587,3,81)
   for(let y of [590,645])rect('#ffcc74',0,y,W,5)
   if(rail){
      for(let i=0;i<8;i++)luggage(256+95*i,605+i%2*6,1.4,[R,T,O,'#516292'][i%4])
      rect('#28213a',0,653,W,17);for(let i=0;i<48;i++)rect('#eee4ca',25*i,657,10,5)
   }else{
      for(const x of [240,451,742,979])buoy(x,610,35)
      for(let i=0;i<36;i++)oval('#298b9b',i*35,673,29,22)
   }
   for(const x of [102,575,1072]){
     rect(K,x-74,105,148,43,10);rect(border,x-72,108,144,37,7);rect(Y,x-75,104,150,7,2)
     for(let j=-2;j<3;j++)oval(Wht,x+j*22,124,3)
   }
   for(const x of [12,306,603,900,1197])lamp(x,12)
   vinyl(118,100,1.24);ticket(613,101);mug(1010,102);burger(1080,100);mug(533,103)
   pie(70,583);shake(666,582);shake(615,584)
   for(const x of [225,965]){star(x,124,10,rail?Y:'#ff7141')}
 }
 function sky(scene,t,dark){
   if(scene===1){
     if(dark)rect('#0a122baf',0,0,W,154)
     for(let j=0;j<7;j++){
       const x=1190-(j*191+8*t)%1340
       if(dark)rect('#ffe289',x,28,19,51,4)
       else line('#fff3ba74',2,x,83,x+47,83)
     }
   }else{
     for(let i=0;i<54;i++){const x=(i*26+t*2)%1240;oval('#bee9db',x,667+sin(i+t*.25)*6,13,3)}
   }
 }
 function bake(scene){
   location=scene
   bg=document.createElement('canvas');bg.width=W*1.5;bg.height=H*1.5
   c=bg.getContext('2d');c.scale(1.5,1.5);if(scene)deck(scene);else scenery()
   grain=document.createElement('canvas');grain.width=480;grain.height=268
   const g=grain.getContext('2d'),data=g.createImageData(480,268),rnd=D.random(408)
   for(let i=0;i<data.data.length;i+=4){
     const q=rnd()<.45?0:255
     data.data[i]=data.data[i+1]=data.data[i+2]=q;data.data[i+3]=5+28*rnd()**2
   }
   g.putImageData(data,0,0)
 }
 // Size the opening spotlight in CSS pixels, even in a small side panel.
 function radius(canvas,cam){return Math.max(29,58*canvas.clientWidth/cam.w)}
 function debut(canvas,cam,actor,t,reduced){
   const x=actor.x,y=actor.y-37,k=cam.w/canvas.clientWidth
   const r=radius(canvas,cam)*k
   // One follow spot with a light pool and a cut-paper border.
   const fall=c.createRadialGradient(x,y,r,x,y,r*4)
   fall.addColorStop(0,'#07171c64')
   fall.addColorStop(.36,'#07171c7c')
   fall.addColorStop(1,'#07171c87')
   c.fillStyle=fall;c.fillRect(cam.x,cam.y,cam.w,cam.h)
   at(x,y,0,r/60)
   disk('#fff0a3',0,0,64)
   ring(0,0,61,'#fffadf',6)
   ring(0,0,58,K,3)
   for(let i=0;i<14;i++){
     at(0,0,i*tau/14)
     fill('#ffcb4a','M-12 -55L0 -10L12 -55Z')
     end()
   }
   for(const side of [-1,1]){
     for(let j=-1;j<=1;j++){
       at(0,0,j*.27)
       const edge=j===0?91:83
       line(K,9,side*71,0,side*edge,0)
       line('#ffdc4f',5,side*71,0,side*edge,0)
       end()
     }
   }
   at(0,0,0,1.27)
   cat({...actor,x:0,y:37,spotlight:true},t,reduced)
   end()
   star(-42,-30,13,Wht);star(43,27,12,Wht)
   end()
 }
 function draw(canvas,v){
   if(!bg||location!==v.p.scene)bake(v.p.scene)
   c=canvas.getContext('2d')
   const {p,t,mode,bots,selected,wrong,extra,reduced,word,spot,cam}=v
   const scale=canvas.width/cam.w
   c.setTransform(scale,0,0,canvas.height/cam.h,-cam.x*scale,-cam.y*canvas.height/cam.h)
   c.drawImage(bg,0,0,W,H)
   const tunnel=D.tunnel(p,t).dark
   if(p.scene)sky(p.scene,reduced?0:t,tunnel)
   if(tunnel)rect('#14244d55',0,0,W,H)
   const alarm=D.chaos({...p,alarms:[...p.alarms,...extra]},t)
   const live=mode==='sneak',show=mode==='reveal',home=mode==='home'
   const gs=home?[]:D.guards(p,t)
   for(let j=0;j<6;j++){
     const z=live&&v.aim?v.aim:marks[j],goal=D.delivery(p)?D.drop(p):p.goals[p.stage]
     if(live&&p.stage<3&&goal===j||mode==='hunt'&&p.events.some((n,i)=>n<=t&&t-n<12&&p.goals[i]===j)){
       oval('#ffec6b8a',z.x,z.y,60,41)
       arc('#a62a13',3,z.x,z.y,53)
       arc('#ffe463',5,z.x,z.y,49)
     }
   }
   if((live||show&&!p.script)&&!(p.training&&(!p.events.length||t<p.events[0]))&&!alarm.active&&!tunnel)for(const g of gs)beam(g)
   if(v.routeView){
     rect('#081822a8',0,0,449,H);rect('#081822a8',751,0,449,H)
     for(const x of [449,751])line('#f9d22b',4,x,0,x,H)
     c.setLineDash([13,11]);line(K,7,600,0,600,H);line(Wht,3,600,0,600,H);c.setLineDash([])
   }
   if(show){
     const trail=p.trail.slice(0,Math.ceil(t)+1).filter((_,i)=>!(i%2))
     if(trail.length>1){
       const xy=trail.flatMap(u=>u.slice(0,2))
       line('#4c150b',8,...xy);line('#ffef65',5,...xy)
     }
   }
   if(live&&p.path.length){
     c.setLineDash([4,10]);const h=D.hero(p)
     line('#1156b7',5,h.x,h.y,...p.path.flatMap(q=>[q.x,q.y]));c.setLineDash([])
     ring(p.path.at(-1).x,p.path.at(-1).y,12,B,4)
   }
   const actors=D.people(home?{...p,trail:null,actor:-1}:p,bots,t,extra)
   if(live&&v.company)for(const mate of v.company(actors)){
     oval('#063935',mate.x,mate.y,39,14);oval('#59ffd1',mate.x,mate.y,36,11)
     oval('#115459',mate.x,mate.y,29,7)
   }
   const order=mode==='photo'?[...gs,...actors.slice().sort((a,b)=>a.y-b.y)]:actors.concat(gs).sort((a,b)=>a.y-b.y)
   const picked=mode==='photo'?-1:live||show?p.actor:selected
   for(const a of order){
     if(a.i===undefined){dog(a,t,alarm.active||tunnel);continue}
     if(a.i===picked)continue
     if(a.x<cam.x-50||a.x>cam.x+cam.w+50)continue
     cat(a,t,reduced)
     if(wrong.includes(a.i)){disk('#f5e8ce',a.x+19,a.y-62,10);label('×',a.x+19,a.y-62,19,R)}
   }
   const focus=actors[picked]
   if(v.routeView&&focus?.pose===6)focus.passing=true
   if(focus&&!spot){
     const col=live?(p.blend?'#83ffda':'#ffdd45'):show?'#ffec53':'#6cddfb'
     if(v.routeView){
       rect('#0815226e',0,0,W,H)
       const start=D.witness(p).t-14
       const points=[]
       for(let a=start;!p.rule&&a<t;a+=4){
         const f=D.people(p,bots,a)[picked]
         points.push(f.x,f.y+10)
       }
       points.push(focus.x,focus.y+10)
       if(points.length>=4){
         line('#082738',9,...points);c.setLineDash([9,8]);line(col,5,...points);c.setLineDash([])
       }
       const z=p.rule&&canvas.clientHeight<270?1.36:1.49
       at(focus.x,focus.y-33,0,z);c.translate(-focus.x,33-focus.y)
     }
     oval(live?'#fff3ac':v.routeView?'#215266':'#211b1999',focus.x,focus.y-32,43,46)
     ring(focus.x,focus.y-33,44,K,live?12:8);ring(focus.x,focus.y-33,44,col,live?7:5)
     cat(focus,t,reduced)
     if(v.routeView)end()
     if(live&&(p.work||p.blend)){
       const u=p.blend?Math.min(1,D.delivery(p)&&p.collect?p.collect/10:p.rest/12):p.work/D.need[p.stage]
       ring(focus.x,focus.y-33,45,K,11)
       arc(p.blend?'#83ffda':Wht,7,focus.x,focus.y-33,45,-PI/2,-PI/2+tau*u)
     }
   }
   // The crowd stands in front of the counter signs.
   for(let i=0;i<6;i++){
     const m=marks[i],on=live&&!D.signal(p)&&(D.delivery(p)?D.drop(p):p.goals[p.stage])===i
     if(on||mode==='photo'||v.routeView)continue
     const missed=show&&p.events.length<3&&p.goals[p.events.length]===i&&!D.delivery(p)&&!D.signal(p)
     const recent=p.events.findIndex(n=>n<=t&&t-n<12)
     const ping=missed||!live&&recent>=0&&p.goals[recent]===i
     const gold=!live&&!show&&p.goals[1]===i&&(!p.events[1]||p.events[1]>t)
     at(m.x,i<3?72:612,0,on&&!reduced?1+.032*sin(t*.56):1)
     if(ping||on){rect('#fff5a1',-84,-24,168,48,14)}
     rect(K,-79,-20,158,41,11);rect(on||ping?Y:A,-76,-17,152,34,8)
     oval(on||ping?K:Wht,-58,0,13);label(i+1,-58,0,17,on||ping?Wht:K)
     label(word('s'+i),12,1,17,on||ping?K:Wht,106)
     if(gold){if(p.scene===1)luggage(77,-24,.92);else if(p.scene===2)gem(77,-20,.88);else can(77,-24,1.14);star(86,-47,10+2*sin(t),Wht)}
     if(missed){
       disk(K,-78,-20,29);disk(Y,-78,-20,26)
       if(!p.events.length)ticket(-78,-20,1.18)
       else if(p.events.length===2){rect(A,-89,-37,21,34,2);line(Wht,4,-87,-20,-63,-20,-70,-27);line(Wht,4,-63,-20,-70,-13)}
       else if(p.scene===1)luggage(-78,-20,.8)
       else if(p.scene===2)gem(-78,-20,.76)
       else can(-78,-20,.98)
     }else if(ping){star(-80,-25,20,Y);star(75,13,17,Y)}
     end()
   }
   if(focus&&!spot){
     const k=live?Math.min(1.68,Math.max(1.06,cam.w/canvas.clientWidth*.73)):v.routeView?1.45:1
     const x=D.clamp(focus.x,cam.x+51*k,cam.x+cam.w-51*k),y=(live||v.routeView)&&focus.y<(v.routeView&&p.rule?300:223)?focus.y+22+21*k:focus.y-(v.routeView?103:80)-23*k
     at(x,y,0,k)
     const title=live?(p.exposed?word('watched'):p.blend?word('copying'):word('you')):show?word('thief'):v.tag||word('marked')
     const plate=live?(p.exposed?R:p.blend?'#79f5ce':'#ffe448'):K
     const size=v.tag&&mode==='hunt'?22:live&&!p.exposed&&!p.blend?33:47
     if(live)rect(K,-size-3,-17,size*2+6,34,11)
     rect(plate,-size,-14,size*2,28,8);fill(plate,y>focus.y?'M-8 -9L0 -21L8 -9Z':'M-8 9L0 21L8 9Z')
     label(title,0,1,live?18:16,live&&!p.exposed?K:Wht,900,size*2-8);end()
   }
   if(alarm.active&&!reduced&&mode!=='photo'&&!v.routeView){
     const q=alarm.age/alarm.duration
     for(let k=0;k<22;k++){
       const x=595+cos(k*11)*560*q,y=315+sin(k*11)*240*q
       at(x,y,k+q*7,1-q*.52)
       if(k%5===0)mug(0,0,.82)
       else if(k%7===0)ticket(0,0,.74)
       else rect([Y,R,Wht,T][k%4],0,0,9,16)
       end()
     }
   }
   if(!reduced&&!p.scene){
     for(let j=0;j<3;j++){
       const u=(t+j*7)%24
       c.globalAlpha=.72-u*.029
       oval(Wht,1050+j*19+3*sin(t*.4+j),72-u*1.1,3+u/8,6+u/7)
     }
     c.globalAlpha=1
   }
   if(spot&&focus){
     debut(canvas,cam,focus,t,reduced)
     if(!p.t&&v.aim){
       const h=D.hero(p),z=v.aim,r=radius(canvas,cam)*cam.w/canvas.clientWidth
       const xy=[h.x,h.y,...D.route(h,z).flatMap(q=>[q.x,q.y])]
       at(0,0)
       c.beginPath();c.rect(0,0,W,H);c.moveTo(h.x+r+14,h.y-35);c.arc(h.x,h.y-35,r+14,0,tau);c.clip('evenodd')
       c.setLineDash([5,19]);line(K,13,...xy);line('#ffe369',7,...xy)
       c.setLineDash([])
       ring(z.x,z.y,23,K,11);ring(z.x,z.y,23,Y,6);disk(Y,z.x,z.y,15)
       ticket(z.x,z.y,.82)
       end()
     }
   }
   if(!c.print)c.print=c.createPattern(grain,'repeat')
   c.fillStyle=c.print;c.fillRect(cam.x,cam.y,cam.w,cam.h)
   return actors
 }
 // The sample is the public counter animation. The camera depends only on
 // the counter and the viewport, never on the thief or a list of suspects.
 function postcard(canvas,scene,title){
   canvas.width=780;canvas.height=408;c=canvas.getContext('2d');c.scale(2,2)
   const ink=['#81311f','#14294a','#034963'][scene],sky=['#ffcd63','#27447e','#ff986c'][scene]
   rect(Wht,0,0,390,204)
   for(let i=0;i<38;i++){
     rect(i%2?R:A,5+10*i,4,8,4)
     rect(i%2?A:R,5+10*i,196,8,4)
   }
   rect(ink,9,10,372,184)
   at(12,13);c.beginPath();c.rect(0,0,366,178);c.clip()
   rect(sky,0,0,366,178)
   oval('#fff5b8',269,66,58)
   if(scene===1){
     oval(sky,286,49,53)
     for(let i=0;i<28;i++)star((i*57)%375,(i*39)%103,2+i%5,Wht)
     fill('#35619b','M0 147L98 47L123 74L191 36L251 108L312 81L392 98V168H0Z')
     fill(ink,'M0 150L147 73L191 100L266 64L378 154V190H0Z')
     for(let i=0;i<39;i++)rect(Y,7+i*10,123+(i*7%17),5,4)
     at(256,141,0,1.56);luggage(1,-8,1,R);luggage(43,-3,.8,T);end()
   }else if(scene===2){
     for(let i=0;i<5;i++){at(145+i*39,22+(i*13)%24);stroke(ink,'M-6 0Q0 -2 5 6Q9 -1 17 0',2);end()}
     rect('#238c95',0,90,366,90)
     for(let j=0;j<80;j++)oval(j%3?A:Wht,j*19%371,96+j*11%59,j%7+4,1.25)
     at(300,91);fill(ink,'M-43 0H36L26 12H-31Z');fill(Wht,'M-35 -6H-2V-63Z M3 -51V-6H28Z');end()
     gem(236,129,1.9)
   }else{
     for(let i=0;i<18;i++){
       at(268,83,i*PI/9);fill('#ec803f','M0 0L-16 -310H16Z');end()
     }
     vinyl(276,75,3.12)
     for(let k=0;k<20;k++)for(let j=0;j<3;j++)rect((k+j)%2?K:Wht,20*k,109+j*16,20,16)
     shake(211,128,1.4);burger(284,134,1.5)
   }
   at(93,148,0,1.58);cat({x:0,y:0,dir:1,i:3,pose:[3,6,4][scene],spotlight:true},4);end()
   for(const [x,y,d] of [[23,42,13],[157,70,12],[50,13,9],[328,46,10],[180,104,7]])star(x,y,d,Wht)
   rect(ink,0,147,366,32);label(title,183,163,20,Wht,900,343);end()
 }
 // Match cut from the crowded floor to a waist-high counter.
 function watch(canvas,p,word,reduced){
   if(!bg||location!==p.scene)bake(p.scene)
   c=canvas.getContext('2d')
   const q=p.cover,u=reduced?6:q.age/120
   const scale=Math.min(canvas.height/340,canvas.width/354),w=canvas.width/scale,h=canvas.height/scale
   c.setTransform(scale,0,0,scale,canvas.width*.5,canvas.height*.5-170*scale)
   const gap=Math.min(172,w*.319),size=Math.min(2.1,gap/77)
   const away=q.phase==='away',back=q.phase==='return',light=away?'#64e6c2':back?Y:'#ff5935'
   const wall=[A,'#152340','#044758'][p.scene],trim=[R,'#447aad','#de5e46'][p.scene]
   rect(wall,-w,-h,w*2,h*3)
   for(let j=-5;j<=5;j++){
     const x=j*174
     rect('#161e2e',x-86,12,172,137,13);rect(['#23546a','#09132c','#fc8764'][p.scene],x-81,17,162,127,10)
     if(p.scene===2)oval('#ffe894',x+39,73,24)
     for(let i=0;i<7;i++){
       const l=x-80+i*23
       const top=p.scene===0?65+34*sin(i+j):p.scene===2?85:106
       rect(wall,l,top,24,70)
       if(!p.scene)for(let m=0;m<4;m++)rect((i+m)%2?'#ffbe42':'#3d837d',l+5,top+6+m*11,5,6)
       else if(p.scene===2)line('#13778a',4,l,91+i%3*7,l+18,91+i%3*7)
       else line('#344469',3,l,30+i*9,l+20,30+i*9)
     }
     line('#fff6dc21',5,x-63,74,x-33,20)
   }
   for(let s of [-1,1]){
     lamp(gap*s,10);booth(gap*s,169,gap+57)
     if(!p.scene)vinyl(s*(gap+84),78,1.32)
   }
   rect('#eec18c',-w,161,w*2,h);for(let j=0;j<11;j++)for(let i=-10;i<10;i++)if((i+j)%2===0)rect('#ffe7b2',i*45,161+j*29,45,29)
   // The inspector really turns his head. The lantern sweeps towards
   // the outstretched paw as the eye on the dial opens.
   const glance=away?-1:1
   at(away?-13:0,158,back?.05:0,1.18)
   dog({x:0,y:0,rot:glance===1?0:PI},u,false);end()
   if(q.lock){at(54,58,.15);disk('#e13620',0,0,15);label('!',0,0,25,Wht);end()}
   rect('#4a261c',-w,137,w*2,44);rect(trim,-w,137,w*2,37)
   rect('#ffab70',-w,139,w*2,4);rect('#ffe5ba',-w,126,w*2,12)
   for(let i=-30;i<30;i++)for(let j=0;j<2;j++)rect((i+j)%2?K:Wht,i*11,151+j*11,11,11)
   const fraction=q.remaining/(away?q.duration:q.warning)||0
   const endX=away?-w*.56:back?gap*(reduced?.75:1-fraction):gap*.78
   const torch=away?-69:55
   c.beginPath();c.moveTo(torch,112);c.lineTo(endX-gap*.49,289);c.lineTo(endX+gap*.48,289);c.closePath()
   c.fillStyle=away?'#9dffd52e':back?'#ffba4475':'#ec3c2845';c.fill()
   for(const s of [-1,1]){
     const x=gap*s
     oval(K,x,280,size*43,14);oval(s===1?Y:'#7cd5cc',x,279,size*41,12)
     at(x,276,0,size)
     cat({x:0,y:0,i:3,dir:-s,pose:s<0?q.other:q.pose,spotlight:true},u,reduced);end()
     const half=Math.min(67,gap*.56)
     rect(K,x-half-2,293,half*2+4,30,8);rect(s===1?Y:A,x-half,295,half*2,26,6)
     label(word(s<0?'copyCat':'you'),x,309,16,s===1?K:Wht,900,half*2-6)
   }
   at(0,153)
   disk(K,0,0,24);ring(0,0,23,light,2.6)
   if(away){
     stroke(light,'M-14 -4Q0 11 14 -4',3.8)
     for(let s of [-1,0,1])line(light,2.7,s*9,3,s*12,8)
   }else{
     fill(light,'M-16 0Q0 -20 16 0Q0 20 -16 0');oval(K,0,0,6);oval(Wht,3,-2,2)
   }
   end()
   // A mechanical dial shows the remaining safe time and the last look.
   if(away||back){
     const width=Math.min(130,gap)
     rect(K,-width/2,13,width,15,7);rect(light,-width/2+3,16,(width-6)*fraction,9,4)
     if(away){const x=-width/2+3+(width-6)*q.warning/q.duration;rect(Y,-width/2+3,16,x+width/2-3,9,4);line(K,3,x,13,x,26)}
   }else{
     rect('#1d1616',-67,8,134,25,7)
     label(word(q.loud?'onGuard':'hushed'),0,21,15,light,900,124)
   }
   const hidden=q.phase==='done'
   const left=gap*.38*q.held/100
   oval('#67332282',0,281,53,9);rect(K,-46,250,92,32,8);rect(trim,-43,253,86,25,5)
   oval(K,0,250,49,12);oval('#ffedbe',0,249,46,9)
   if(q.reach){
     const x=gap-size*16,y=246
     line(K,13,x,y,x-14,y+5,left+25,230);disk(Wht,left+22,231,9)
     line(K,1.8,left+22,228,left+19,234)
   }
   const bob=reduced?0:sin(u*.5)*2
   const y=222+bob
   if(hidden){
     star(left-10,214,19,Y);star(left+10,192,12,Wht);star(left+17,225,7,Y)
   }else{
   oval('#703f2266',left,248,25,4)
   if(p.scene===2)gem(left,y,1.34)
   else if(p.scene===1)luggage(left,y,1.33)
   else can(left,y,1.64)
   star(left-32,y-20,11,Wht);star(left+25,y-27,8,Y)
   }
   if(!c.print)c.print=c.createPattern(grain,'repeat')
   c.fillStyle=c.print;c.fillRect(-w,-h,w*2,h*3)
 }
 function action(canvas,move){
   canvas.width=216;canvas.height=192
   c=canvas.getContext('2d')
   c.scale(2,2)
   cat({x:move===-1?62:move===-2||move===2?43:54,y:89,i:6,spotlight:true,passing:move===6,dir:move===-1?-1:1,pose:move<0?2:move},5,true)
 }
 function sample(canvas,station){
   canvas.width=192;canvas.height=192
   c=canvas.getContext('2d')
   c.scale(2,2)
   cat({x:45,y:89,i:1,dir:1,pose:D.poseAt[station]},3,true)
 }
 function photo(canvas,v,j,letters){
   const z=marks[v.p.goals[j]],cw=canvas.clientWidth,ch=canvas.clientHeight
   if(!cw||!ch)return
   const dpr=Math.max(1,Math.min(2,devicePixelRatio||1))
   if(canvas.width!==Math.floor(cw*dpr)||canvas.height!==Math.floor(ch*dpr)){canvas.width=cw*dpr;canvas.height=ch*dpr}
   const scale=Math.min(cw/312,ch/203)
   const w=cw/scale,h=ch/scale
   const cam={w,h,x:D.clamp(z.x-w/2,0,W-w),y:D.clamp(z.y-39-h/2,0,H-h)}
   const t=v.p.events[j]+v.offset
   const actors=draw(canvas,{...v,mode:'photo',t,cam,reduced:false,extra:[]})
   const dx=115,dy=89,top=z.y-39-dy,left=z.x-dx
   const stroke=2/scale
   c.beginPath();c.rect(cam.x,cam.y,w,h);c.roundRect(left,top,dx*2,dy*2,16)
   c.fillStyle='#0e1e28a4';c.fill('evenodd')
   c.beginPath();c.roundRect(left,top,dx*2,dy*2,16)
   c.lineWidth=stroke*2.2;c.strokeStyle='#402411';c.stroke()
   c.lineWidth=stroke*1.3;c.strokeStyle='#ffdf46';c.stroke()
   const loc=a=>({x:a.x,y:a.y-37})
   const visible=a=>a.x>=cam.x&&a.x<=cam.x+w&&a.y-37>=cam.y&&a.y-37<=cam.y+h
   // Letter tags are assigned by the player. They are neutral, including
   // for a bystander who happens to be in the crop for only one incident.
   for(const [id,tag] of letters){
     if(id===v.selected)continue
     const a=actors[id]
     if(!visible(a))continue
     const radius=D.clamp(11/scale,9,15)
     if(v.excluded?.has(id)){
       oval('#08141da0',a.x,a.y-37,32,35)
       line('#ffe2a3',7,a.x-19,a.y-16,a.x+18,a.y-61)
       line('#832d21',4,a.x-19,a.y-16,a.x+18,a.y-61)
     }
     disk(K,a.x,a.y,radius,Wht)
     label(v.wrong.includes(id)?'×':tag,a.x,a.y+1,radius*1.35,Wht,800,radius*1.8)
   }
   const a=actors[v.selected]
   if(a){
     const blue=v.excluded?.has(v.selected)?'#ffce6b':'#66ebff',tag=letters.get(v.selected)||'!'
     if(visible(a)){
       const {x,y}=loc(a)
       ring(x,y,44,K,10);ring(x,y,44,blue,6)
       cat(a,t,false)
       disk(blue,x,a.y+2,Math.max(12/scale,10))
       label(tag,x,a.y+3,Math.max(15/scale,14),K,900,Math.max(18/scale,16))
     }else{
       const theta=Math.atan2(a.y-37-cam.y-h/2,a.x-cam.x-w/2)
       const x=cam.x+D.clamp(a.x-cam.x,51/scale,w-51/scale)
       const y=cam.y+D.clamp(a.y-37-cam.y,23/scale,h-23/scale)
       at(x,y,0,1/scale)
       rect(K,-41,-12,82,24,9);rect(blue,-39,-10,78,20,7)
       label(tag+' '+v.word('offCamera'),0,1,12,K,850,73)
       const xx=Math.abs(cos(theta))>.68
       at(xx?41*Math.sign(cos(theta)):cos(theta)*14,xx?0:12*Math.sign(sin(theta)),theta)
       fill(K,'M-2 -7L9 0L-2 7Z');fill(blue,'M-1 -4L5 0L-1 4Z')
       end();end()
     }
   }
   return {cam,actors,visible:actors.filter(visible)}
 }
 return {draw,watch,radius,photo,sample,action,postcard}
})()
