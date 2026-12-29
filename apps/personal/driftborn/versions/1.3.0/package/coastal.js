// Pelagic nursery 19–38 and forest shelf 39–59.
(() => {
'use strict'
const atlas=window.Bestiary ||= {}
// Name, inherited body plan, behaviour, membrane colours, swimming apparatus.
const forms=[
 ['日晕藻','Sunwheel','ヒマワリモ',1,'orbit','d6fa5a','327c31','fff6a1','halo'],
 ['露铃虫','Dewbell','ツユスズ',2,'mend','78edff','1a61bd','a6ff91','bubbles'],
 ['红豆蚤','Poppy Flea','ベニマメノミ',3,'jet','ff986a','a20c65','ffe0ab','paddles'],
 ['玻璃燕','Glass Swallow','ハリツバメ',2,'flock','9be9ff','2941ae','ab95ff','rays'],
 ['金砂双星','Sand Twins','フタゴスナ',1,'split','ffd965','b76c1d','ff9c62','pair'],
 ['云朵藻','Cloudberry','クモノミモ',1,'spore','a7ffb4','009896','eeff97','floss'],
 ['蓝帆虫','Sky Sail','アオホカケ',3,'blink','6d9dff','1d2878','5bffdc','sail'],
 ['白羽浮螺','Quill Snail','ハネシロガイ',2,'shell','ffe9b6','9145b3','ffc9eb','fan'],
 ['蜜角虾','Honey Horn','ミツツノエビ',3,'thorn','ffba44','9e3521','fff6a4','swim'],
 ['织梦藻','Lace Diatom','ユメアミモ',1,'cloak','8ef9cd','136d69','ffefbd','cilia'],
 ['樱冠水母','Sakura Crown','サクラカンムリ',4,'flare','ff85b1','912279','ffe1ab','hair'],
 ['珊瑚钳','Coral Clasp','サンゴバサミ',6,'drain','ff5950','981241','ffce62','crab'],
 ['夜灯刺','Nightlight','ヨイノトゲ',5,'blink','bb78ff','512493','fff576','urchin'],
 ['月牙虫','Moon Sliver','ミカヅキムシ',2,'jet','a9b7ff','3d448a','8afcfe','kites'],
 ['丝带海蝶','Ribbon Angel','リボンクリオネ',4,'flock','fc98ed','762577','8ffff6','flutter'],
 ['小丑钉螺','Harlequin','シマトゲガイ',5,'shell','fc68b6','620e84','fff75d','nails'],
 ['珀鳍飞鱼','Amber Glider','コハクハネ',3,'flare','ffcc57','b83731','f3ff8f','glider'],
 ['镜面章鱼','Mirror Octet','カガミダコ',6,'cloak','ff4669','7e237b','ffa35d','octet'],
 ['星糖花','Sugar Star','コンペイトウバナ',1,'mend','e9ffa1','13866f','ffa2c9','seed'],
 ['陀螺贝','Spintop','コマガイ',4,'orbit','ee9bff','6c2dc9','ffb779','twist'],
 ['苔丝狮','Mossmane','コケタテガミ',7,'mend','b8ff58','257e48','ffda43','fronds'],
 ['青瓷虾','Celadon Prawn','セイジエビ',3,'blink','62f7dc','0a696d','fff9cc','prawn'],
 ['幽兰铃','Orchid Chime','ランノスズ',4,'drain','f196ff','6534b3','70fbdc','bells'],
 ['荆棘莓','Brambleberry','イバラベリー',5,'spore','ce56ee','66155f','beff8f','bramble'],
 ['落叶貘','Leaf Grazer','コノハバク',7,'cloak','bdff94','187357','ffbb52','leaves'],
 ['墨影矛','Ink Lance','スミヤリ',6,'jet','ff4e70','331c6d','ffac64','blade'],
 ['草珊瑚蛛','Fern Spider','シダグモ',8,'thorn','ff9149','892c56','e6ff56','joints'],
 ['扇贝鲼','Scallop Ray','オウギエイ',9,'flock','53efde','1251a7','e1ff8a','mantle'],
 ['孔雀冠','Peacock Halo','クジャクカン',10,'flare','cb7bff','3834bc','68ff99','peacock'],
 ['翠叶鹦鹉','Fern Parrot','ミドリオウム',7,'shell','9ff188','147061','ffdc64','parrot'],
 ['竹节虾','Bamboo Strider','タケフシエビ',3,'split','f6ce5b','854419','97ff77','bamboo'],
 ['绣球水螅','Rain Hydroid','アジサイヒドラ',4,'spore','a492ff','4242a4','83fbe0','rain'],
 ['海胆灯笼','Burr Lantern','イガチョウチン',5,'orbit','f397ff','742f94','fff98a','burr'],
 ['鼠尾龙','Coil Drake','ネズミオリュウ',6,'drain','ff7c55','a11b2f','bde75f','rat'],
 ['盘蛇甲','Ring Carapace','ワヘビ',8,'shell','ffa074','8b3844','ffd863','coil'],
 ['绸翅魟','Silkwing','キヌツバサ',9,'jet','63ffc1','10748e','d995ff','silk'],
 ['毒纱蛛','Veil Widow','ドクキヌグモ',10,'drain','da60fb','4f0f84','d5fd55','veil'],
 ['水镜葵','Mirror Anemone','ミズカガミ',4,'split','ffa7bf','bb3b81','b7fff7','ripple'],
 ['风轮螺','Windmill Snail','カザグルマガイ',7,'orbit','67ef88','176266','eaff68','wheel'],
 ['珊瑚蜈蚣','Reef Crawler','サンゴムカデ',8,'flock','ff6746','942454','ffdf53','scales'],
 ['鬼面花','Oni Blossom','オニバナ',10,'thorn','ff5acf','591a8c','ff9d42','demon']
]
const {sin,cos,PI}=Math,T=PI*2,W='#fffff4',dark='#061332'
const bodies=new Map(),paths=new Map(),rhythms=new Map()
let paintedEyes=null
let c,p,b,h,n,m,high,phase,beat
function shape(d,f,s,w=1.8){
 let v=paths.get(d)
 if(!v){v=new Path2D(d);if(paths.size<320)paths.set(d,v)}
 if(f){c.fillStyle=f;c.fill(v)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(v)}
}
function colors(gr,a){for(let i=0;i<a.length;i+=2)gr.addColorStop(a[i],a[i+1]);return gr}
const radial=(x,y,r,...a)=>colors(c.createRadialGradient(x,y,0,x,y,r),a)
const band=(x,y,X,Y,...a)=>colors(c.createLinearGradient(x,y,X,Y),a)
function place(x,y,r,sx,sy,fn){
 c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()
}
function mirror(fn){fn();c.save();c.scale(1,-1);fn();c.restore()}
function wheel(num,fn,angle=0){
 c.save();c.rotate(angle)
 for(let i=0;i<num;i++){c.save();fn(i);c.restore();c.rotate(T/num)}
 c.restore()
}
function oval(x,y,rx,ry,f,a=0,s,w=1.55){
 c.beginPath();c.ellipse(x,y,rx,ry,a,0,T)
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function dot(x,y,r,f){oval(x,y,r,r,f)}
function halo(x,y,r,t=p,a='cc'){
 dot(x,y,r,radial(x,y,r,0,t+a,.29,t+'55',.62,t+'18',1,t+'00'))
}
function gem(x,y,r){
 halo(x,y,3*r,h)
 dot(x,y,r,h);dot(x-r*.14,y-r*.18,.58*r,W)
}
function bubble(x,y,r,t=p,v=b){
 dot(x,y,r,radial(x-r*.25,y-r*.29,r*1.43,0,t+'b3',.57,v+'e5',.76,t+'ef',.88,W+'d9',1,t+'72'))
 oval(x,y,r,r,null,0,t+'ef',r*.058)
 oval(x-r*.31,y-r*.52,r*.32,r*.17,W+'e9',-.41)
 dot(x+r*.5,y+r*.48,r*.11,W)
}
function soft(d,y=-80,a=p){
 shape(d,band(0,y,0,-y,0,a,.18,b+'ed',.56,dark+'e0',.86,b+'f8',1,a),b+'e6',5.5)
 shape(d,radial(22,30,126,0,a+'06',.26,a+'38',.68,a+'09',.85,a+'7a',1,a+'22'),a,4)
 shape(d,null,W+'78',1.24)
}
function lens(x,y,w,v,s=p,angle=0){
 place(x,y,angle,w/80,v/80,()=>{
  oval(0,0,80,80,radial(-17,-17,110,0,s+'99',.39,b+'ef',.64,dark+'ee',.78,b+'fe',1,s),0,s,4.6)
  shape('M-71 -20 Q-44 -94 32 -66 Q-25 -64 -56 -19 Q-69 -8 -71 -20',band(-71,-20,20,-73,0,W+'35',.59,W+'c1',1,W+'26'))
  shape('M-32 58 Q24 77 64 26 Q43 83 -32 58',s+'dc')
  for(let i=0;i<22;i++){
   const a=i*2.402,d=48+20*cos(i*9)
   dot(cos(a)*d,sin(a)*d,1.5+i%3,i%3?s+'a3':h+'bb')
  }
 })
}
function eye(x,y,r,mode=0){
 if(paintedEyes) {
   const v=c.getTransform(),scale=c.canvas.width/344
   paintedEyes.push([(v.a*x+v.c*y+v.e)/scale-172,(v.b*x+v.d*y+v.f)/scale-172,r,mode])
 }
 place(x,y,0,r/16,r/16,()=>{
  halo(0,0,27,h);dot(0,0,19,dark);dot(0,0,16,band(0,-16,0,16,0,W,.5,h,1,p))
  oval(3,0,mode===2?5:12,13,dark)
  dot(0,-6,4.6,W);dot(9,4,2,W)
  if(mode===1)shape('M-19 -8 Q4 -14 17 -1L-6 -20Z',b,p)
 })
}
function petal(x,y,a,L,R,t=p,type=0){
 place(x,y,a,L/100,R/30,()=>{
  const d=['M0 0Q56 -30 100 0Q54 30 0 0Z','M0 0C98 -48 109 6 88 8Q53 30 0 0Z','M0 0L29 -12L46 -9L60 -15L99 0L58 15L45 10L28 12Z','M0 0 Q39 -21 90 -7 L78 2 L99 9Q44 16 0 0Z'][type]
  shape(d,band(0,-16,0,15,0,t+'88',.22,t+'90',.54,b+'cc',.79,t+'93',1,t+'de'),t+'ec',1.9)
  shape('M3 0Q43 -3 92 0 M27 0L46 -10M39 0L62 -11M54 0L74 -8M27 0L47 10M41 0L64 10M53 0L75 8',null,t,1.18)
  oval(71,-6,10,1.86,W+'ca',.18);dot(86,0,3,h)
 })
}
function needle(x,y,a,L,d,t=h){
 place(x,y,a,L/100,d/20,()=>{
  shape('M0 -10Q65 -7 100 0 Q66 -1 0 10 Z',band(0,0,97,0,0,b,.44,p,.87,t,1,W),t+'ce',1.58)
  shape('M2 -7 Q60 -6 94 0 Q48 -5 4 2',W+'ac')
 })
}
function disc(x,y,r,count=8){
 place(x,y,0,r/40,r/40,()=>{
  wheel(count, i=>{
    shape('M5 0Q36 -14 38 0Q36 12 5 0',i%2?p+'be':h+'c9',h,1)
    dot(32,0,3,W)
  })
  bubble(0,0,21,h);gem(0,0,10)
 })
}
function bloom(x,y,s,num=7,a=0,kind=1){
 place(x,y,a,s/100,s/100,()=>{
  wheel(num,i=>{petal(9,0,.1,93,Math.min(91,434/num),i%2===0?p:h,kind);gem(69,8,4.1)})
  disc(0,0,44,num)
 })
}
function twine(x,y,num,d,spacing,L,R,v){
 for(let i=0;i<num;i++)petal(x-i*spacing,y+3*sin(i*1.45),d-i*.11,L+i*2,R,i%3?p:h,v)
}
function stripes(x,y,num,angle,gap=11){
 for(let i=0;i<num;i++)place(x-i*gap,y+1.8*i,angle,1,1,()=>{
   shape('M-3 -6 Q21 -24 5 -46Q29 -27 1 -3',i%2?h+'a1':p+'ca')
   dot(9,-18,2.9,W+'ba')
 })
}
function tusk(x,y,a,L,s){
 place(x,y,a,L/100,s/50,()=>{
  shape('M0 -20Q57 -47 100 11Q41 -7 0 16Z',band(0,-24,0,15,0,W,.26,p,.74,b,1,h),p,2)
  shape('M3 -2Q32 -15 90 6Q37 -22 3 -2',h)
  shape('M48 -1L58 11L61 1L70 9L71 2L61 -9Z',W)
 })
}

function paint(){
 c.lineCap='round';c.lineJoin='round'
 halo(0,0,150,p,'48')
 switch(n){
 case 19:
  wheel(12,i=>{petal(45,0,.25,i%2?53:65,40,p,1);gem(86,11,5)})
  lens(0,0,69,69);wheel(6,()=>{petal(16,0,-.32,40,24,h);bubble(46,-13,11)})
  disc(0,0,29)
  break
 case 20:
  mirror(()=>{petal(-12,-25,-2.6,103,48);bubble(-42,-49,21)})
  soft('M-49 -72Q27 -110 72 -51Q113 0 72 51Q27 110 -49 72Q-82 52 -49 27 Q-72 0 -49 -27Q-81 -53 -49 -72Z')
  mirror(()=>{
   shape('M58 -52Q34 -99 -28 -75 Q18 -76 55 -34',p+'ab')
   bubble(-18,-35,18,h);eye(47,-24,15)
  });gem(-23,0,15)
  break
 case 21:
  mirror(()=>{
    petal(-25,-44,-2.51,74,60,h,1)
    twine(54,-31,3,-1.36,21,47,20,0)
  })
  lens(-22,0,81,77)
  wheel(6,()=>{bubble(50,-9,19,h);gem(47,-8,5)})
  lens(51,0,51,60)
  mirror(()=>eye(70,-23,16))
  disc(-24,0,27)
  break
 case 22:
  mirror(()=>{
    petal(-21,-24,-2.8,94,24,h,0)
    shape('M-13 -59 Q60 -93 111 -10 L73 -5 Q58 -19 -13 -59',band(-22,-32,103,-42,0,b,.57,p,1,h),p)
  })
  soft('M-106 -49 Q-25 -21 9 -55 Q69 -66 110 0 Q69 66 9 55 Q-25 21 -106 49L-72 0Z')
  mirror(()=>{stripes(4,0,5,-.35,13);eye(66,-17,12)})
  gem(18,0,11)
  break
 case 23:
  mirror(()=>{lens(0,-38,78,49,h,-.19);disc(-9,-36,31);gem(38,-45,10)})
  gem(0,0,17)
  break
 case 24:
  wheel(9,i=>{bubble(61,0,25+i%4*4,i%2?p:h)})
  bubble(0,0,71)
  wheel(6,i=>{bubble(33,0,25,h,b);gem(32,2,9)})
  disc(0,0,27)
  break
 case 25:
  petal(-45,17,2.72,80,41,h,2)
  soft('M-109 22 L16 -64Q94 -67 109 11 Q59 94 -33 54Z')
  twine(-32,28,4,2.29,13,48,18,1)
  place(-5,0,-.39,1,1,()=>stripes(2,18,6,0,12))
  eye(66,-6,24)
  shape('M83 24 Q93 30 104 18',null,h,3)
  gem(6,-13,14)
  break
 case 26:
  lens(24,14,80,48);mirror(()=>eye(77,-14,12))
  lens(-28,-17,73,74,p)
  place(-26,-16,0,1,1,()=>{
   wheel(11,()=>petal(9,0,.61,57,25,p))
   bubble(0,0,24,h);gem(-8,-4,9)
  })
  break
 case 27:
  for(let i=0;i<6;i++){
   const x=-84+i*23
   lens(x,0,31,24+i*8,i%2?p:h)
   gem(x,-1,4)
  }
  lens(44,0,51,59,p)
  mirror(()=>{eye(58,-28,19);tusk(50,-54,-.21,58,20)})
  needle(83,0,0,55,27)
  break
 case 28:
  soft('M-111 0 L-66 -68 L67 -70 L112 0 L65 70 L-69 71Z')
  for(let i=-4;i<=4;i++){
   const L=56-Math.max(0,Math.abs(i)-2)*10
   for(let j=-2;j<=2;j++){
    const y=j*24+(i%2)*12
    if(Math.abs(y)<L)oval(i*21,y,8,9,p+'34',0,h,1.8)
   }
  }
  oval(0,0,86,60,null,0,p,3);disc(0,0,35,6)
  break
 case 29:
  wheel(5,()=>{petal(5,0,.21,97,89,p,3);bubble(60,12,21);gem(56,12,10)})
  disc(0,0,47,10)
  break
 case 30:
  mirror(()=>twine(28,-24,4,-1.54,23,74,17,2))
  soft('M-93 -28 Q-69 -63 -31 -72 L9 -88L59 -68L83 0L59 68L9 88L-31 72Q-69 63 -93 28Z')
  mirror(()=>{tusk(10,-51,.18,68,27);eye(64,-36,19,1);stripes(2,-12,4,-.55,12)})
  disc(-17,0,35,7)
  break
 case 31:
  lens(0,0,85,85)
  wheel(7,()=>{bubble(62,0,18);needle(58,0,.13,42,19);gem(95,5,7)})
  wheel(7,()=>{oval(36,0,11,20,p+'88',0,h,1.3);gem(42,0,4)})
  bubble(0,0,32,h);gem(0,0,17)
  break
 case 32:
  soft('M-63 -97Q75 -86 100 0 Q76 87 -63 97Q80 4 -63 -97')
  mirror(()=>{shape('M-55 -91Q41 -74 81 -22 Q40 -81 -55 -91',W+'ca');bubble(27,-56,12,h);bubble(-7,-74,8,h)})
  eye(69,0,16);gem(37,0,8)
  break
 case 33:
  mirror(()=>{
    petal(16,-19,-2.87,125,32,h,3)
    petal(65,-13,-1.2,64,20,p,1)
  })
  lens(0,0,99,39)
  bubble(0,0,32,h);gem(0,0,10)
  mirror(()=>eye(63,-15,12))
  break
 case 34:
  for(let j=0;j<3;j++)lens(-71+j*21,0,35,27+j*20,j%2?h:p)
  lens(18,0,72,85)
  for(let i=0;i<16;i++){
    const a=i*T/16
    place(14,0,a,1,1,()=>{shape('M24 0L64 -9Q69 0 64 9Z',i%2?h:p);gem(57,0,4)})
  }
  bubble(16,0,31);eye(17,0,21,2)
  break
 case 35:
  soft('M-111 0Q10 -80 65 -50L116 0L65 50Q10 80 -111 0')
  mirror(()=>{stripes(14,-2,4,-.5);eye(63,-20,16);tusk(53,-43,-.37,57,18)})
  gem(-38,0,12);needle(-40,0,0,80,19)
  break
 case 36:
  soft('M-75 0Q-75 -76 -41 -79L9 -97L54 -70L96 0L54 70L9 97L-41 79Q-75 76 -75 0')
  mirror(()=>{eye(42,-38,24,1);tusk(39,-65,.38,80,27);tusk(79,-22,.13,33,23)})
  place(-19,0,0,1,1,()=>wheel(6,()=>bubble(38,0,14)))
  disc(-19,0,31)
  break
 case 37:
  wheel(5,()=>{
   soft('M5 0L62 -24 L94 -17 Q116 0 94 17L62 24Z',-38)
   petal(20,0,0,80,27,h,1)
   gem(86,0,9)
  })
  disc(0,0,48,5)
  break
 case 38:
  lens(0,0,72,89)
  for(let i=-2;i<=2;i++){
    const x=i*33, ry=79-10*i*i
    oval(x,0,26,ry,p+'33',0,i%2?p:h,3)
    gem(x,ry-6,7);gem(x,-ry+6,7)
  }
  needle(61,0,0,60,25);bubble(0,0,29,h)
  break
 case 39:
  wheel(11,i=>petal(32,0,.4,87,43,i%5===0?h:p,2))
  soft('M-73 0Q-43 -88 20 -78 Q89 -60 110 0 Q89 60 20 78Q-43 88 -73 0')
  mirror(()=>{stripes(24,0,5,.58);eye(59,-28,16);petal(51,-45,-.87,53,31,h)})
  bubble(0,0,22,h)
  break
 case 40:
  for(let j=4;j>=0;j--)lens(7-j*24,0,31,57-6*j,j%2?h:p)
  soft('M-9 -58 Q74 -84 99 0 Q74 84 -9 58 Q-37 -9 -9 -58Z')
  mirror(()=>{eye(62,-28,19);petal(22,-45,-1.78,45,20);needle(80,-6,-.29,34,12)})
  shape('M81 -11 Q88 0 81 11',null,h,4)
  bubble(17,0,28,h)
  break
 case 41:
  mirror(()=>{petal(0,-20,-2.65,112,74,h,1);petal(0,-31,-1.73,94,62,p,1)})
  petal(0,0,PI,111,77,p,1)
  soft('M-34 0Q-2 -83 55 -65 Q111 -46 103 0Q111 46 55 65 Q-2 83 -34 0')
  mirror(()=>{bubble(28,-30,22);eye(72,-20,15)})
  disc(3,0,27)
  break
 case 42:
  wheel(8,i=>{bubble(66,0,34);needle(59,0,.25,58,20);gem(77,16,8)})
  lens(0,0,62,62);wheel(5,()=>{bubble(34,0,19,h);gem(39,3,7)})
  eye(0,0,20,2)
  break
 case 43:
  soft('M-101 0Q-72 -79 -7 -77 L75 -89L111 0L75 89L-7 77Q-72 79 -101 0')
  mirror(()=>{
   twine(36,-8,5,-1.86,23,61,40,2)
   eye(71,-32,15)
  })
  needle(-95,0,0,142,16);gem(91,0,7)
  break
 case 44:
  mirror(()=>{needle(-34,-36,-2.48,107,41);tusk(-6,-44,-.23,94,31)})
  soft('M-131 0L-31 -56Q29 -84 100 0 Q29 84 -31 56Z')
  mirror(()=>{stripes(13,2,4,.42);eye(50,-22,16,1)})
  needle(68,0,0,93,18)
  break
 case 45:
  lens(-28,0,68,79);lens(35,0,54,63)
  mirror(()=>{
   for(let i=0;i<3;i++)eye(66-i*19,-20-i*12,14-i*1.6,1)
   tusk(60,-13,-.19,56,32)
   stripes(-24,-10,3,.6)
  })
  disc(-30,0,23);gem(31,0,7)
  break
 case 46:
  soft('M-105 0Q-44 -12 -26 -93Q47 -101 113 0Q47 101 -26 93Q-44 12 -105 0')
  mirror(()=>{
    petal(-53,-6,-.84,92,36,h)
    stripes(16,-8,3,.12)
    eye(65,-32,13)
    gem(10,-71,10)
  })
  disc(23,0,31)
  break
 case 47:
  lens(0,0,90,76)
  mirror(()=>{petal(39,-36,-.95,78,39,h,1);bubble(-18,-43,22,h);eye(52,-30,16,2)})
  oval(2,0,26,24,p,0,h,2);gem(4,0,14)
  break
 case 48:
  mirror(()=>{
    twine(30,-28,4,-1.89,25,61,37,2)
    bubble(-49,-54,18)
  })
  lens(0,0,93,70)
  mirror(()=>{petal(8,-12,-2.81,97,54,p,2);eye(51,-31,16)})
  tusk(67,0,.12,62,54);disc(0,0,32)
  break
 case 49:
  for(let j=0;j<5;j++){
    const x=22-j*30
    lens(x,0,25,29+(4-j)*6,h)
    gem(x,0,6)
  }
  lens(61,0,42,53)
  mirror(()=>{eye(73,-24,17);needle(69,-39,-.48,55,13)})
  break
 case 50:
  wheel(6,i=>bloom(55,0,46,5,i*.27,1))
  lens(0,0,48,48);disc(0,0,36)
  break
 case 51:
  wheel(16,()=>needle(67,0,.16,53,16))
  lens(0,0,79,92)
  wheel(9,()=>{petal(20,0,.13,57,38,p,3);gem(65,6,6)})
  bubble(0,0,37,h)
  break
 case 52:
  soft('M-121 0Q-57 -26 -41 -65 Q62 -99 98 0 Q62 99 -41 65Q-57 26 -121 0')
  mirror(()=>{petal(-16,-27,-2.14,95,45,h,3);eye(48,-37,24,1);tusk(54,-49,.24,73,31)})
  stripes(15,7,7,.78,13);needle(73,0,0,38,32,h)
  break
 case 53:
  wheel(9,i=>{lens(61,0,32,33);needle(73,0,.65,45,23);gem(66,0,7)})
  lens(0,0,45,45);disc(0,0,33,9)
  lens(55,26,51,37,p,.26);eye(70,29,17,1)
  break
 case 54:
  soft('M-111 0L-31 -57Q53 -88 109 0Q53 88 -31 57Z')
  mirror(()=>{
    petal(-46,-3,-.48,95,34,h);eye(70,-24,16)
    tusk(1,-42,-.78,48,16)
  })
  gem(17,0,16)
  break
 case 55:
  soft('M-109 0Q-88 -85 5 -78Q66 -73 98 0Q66 73 5 78Q-88 85 -109 0')
  mirror(()=>{
   bubble(-21,-26,23,h);bubble(-55,-18,14,h);eye(52,-36,18,2)
   eye(75,-17,10);tusk(64,-9,-.15,40,21)
  })
  disc(12,0,22)
  break
 case 56:
  wheel(7,i=>{petal(34,0,.14,86,48,p,1);bubble(87,6,18,p);gem(87,5,8)})
  lens(0,0,71,71)
  wheel(7,()=>{bubble(46,0,15,h)})
  disc(0,0,33)
  break
 case 57:
  lens(28,0,75,39)
  mirror(()=>{eye(84,-17,11);petal(49,-17,-1.11,86,31,h,3)})
  lens(-20,0,72,72,p);place(-20,0,0,1,1,()=>{wheel(6,()=>petal(16,0,.45,52,26,p,3));gem(0,0,17)})
  break
 case 58:
  for(let i=0;i<5;i++){
   const x=-93+i*34
   lens(x,0,35,35+9*i)
   mirror(()=>{needle(x,-29-i*8,-2.18,47,28);gem(x,-19,7)})
  }
  lens(47,0,58,51,h)
  mirror(()=>{eye(67,-24,17,1);tusk(67,-47,.31,69,20)})
  break
 case 59:
  mirror(()=>{
   petal(-7,-46,-2.39,112,54,p,3)
   tusk(11,-63,-.65,99,41)
   needle(-18,-31,-1.6,101,26)
  })
  soft('M-97 0L-38 -69 L6 -86 L65 -78L102 -23L80 0L102 23L65 78 L6 86 L-38 69Z')
  mirror(()=>{
    shape('M-23 0Q12 -60 71 -55 Q62 -17 28 -12Z',dark,p,2)
    eye(40,-34,22,1);gem(-28,-47,7)
    needle(67,-27,.29,58,18,W)
  })
  disc(-36,0,32)
  break
 }
}

// The body pigment is cached independently of articulated eyes and appendages.
function carapace(){
 const id=n+(high?100:0)
 if(bodies.has(id))return bodies.get(id)
 const size=high?688:260,canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const other=c
 try{
   canvas.eyes=paintedEyes=[]
   c=canvas.getContext('2d')
   c.translate(size*.5,size*.5);c.scale(size/344,size/344);paint()
 }finally{c=other;paintedEyes=null}
 if(bodies.size>=60)bodies.delete(bodies.keys().next().value)
 bodies.set(id,canvas);return canvas
}

let steering,swim,bite,detail
function thread(sx,sy,len,taper,drift,amp,offset,kind=0){
 const steps=detail?15:7,loose=1-.14*swim
 let y=sy,x=sx
 const t=phase-offset
 c.lineWidth=taper>3?taper:2.6;c.strokeStyle=p+'a0'
 c.beginPath();c.moveTo(x,y)
 for(let j=1;j<=steps;j++){
   const u=j/steps
   x=sx-(len-.14*len*Math.abs(steering)*u)*u
   y=sy+u*(drift*loose+amp*(.85*sin(t-4.9*u)+.19*sin(2*t-6*u))+.5*len*steering*u)
   c.lineTo(x,y)
 }
 c.stroke()
 if(taper>3){c.strokeStyle=h+'da';c.lineWidth=taper*.22;c.stroke()}
 if(detail&&high&&Math.abs(len)>100){
   for(let i=0;i<3;i++){
     const u=(i*.28+.078*t+100)%1
     const tx=sx-(len-.14*len*Math.abs(steering)*u)*u
     const ty=sy+u*(drift*loose+amp*(.85*sin(t-4.9*u)+.19*sin(2*t-6*u))+.5*len*steering*u)
     dot(tx,ty,1.6+1.5*sin(PI*u),W+'d5')
   }
 }
 if(kind===1)gem(x,y,taper+2.5)
 if(kind===2)bubble(x,y,taper*1.4,p,b)
}
function ribbonFan(count,len,dest,amp,width,glow=0){
 for(let i=0;i<count;i++){
   const s=i/(count-1)*2-1
   thread(-44,s*34,len*(1-.22*Math.abs(s)+.12*sin(i*1.8)),width,s*dest,amp,i*.61,glow)
 }
}
function limbs(num,L,kind=0){
 for(let j=0;j<num;j++){
  const f=j/(num-1),t=phase-j*.87,way=.7*swim+.26
  const x=52-104*f
  const a=-.63-f*1.91+way*.36*sin(t)+steering*.12
  const knee=sin(t-1.8)*(.18+swim*.45)
  place(x,-30,a,1,1,()=>{
   const l=L*(.72+.28*sin(f*PI))
   if(kind===0){
     petal(0,0,0,l,26,p,1)
   }else{
     petal(0,0,0,l*.64,17,p,2)
     needle(l*.56,0,-1.11+knee,l*.67,12,h)
     bubble(l*.56,0,6)
     gem(l*.56,0,3.9)
   }
  })
 }
}
function streamers(width,count,len,tint=p){
 for(let i=0;i<count;i++){
  const t=phase-i*.48
  petal(21-i*13,-27,-1.8-i*.2+sin(t)*(.12+.13*swim)+steering*.18,len*(.86+sin(i*.72)*.16),width,i%3?tint:h,i%3===1?1:0)
 }
}
function swing(x,y,base,angle,reach){
 place(x,y,base,1,1,()=>{
   petal(0,0,0,reach,26,p,2)
   bubble(reach-6,0,11)
   tusk(reach-4,0,angle-.44,49,31);tusk(reach-5,0,angle+.22,39,21)
 })
}
function radialHair(count,L,start,direction=0){
 const L0=L-11*sin(beat)
 wheel(count,i=>{
   const z=phase-T*i/count*3
   const y=11*sin(z)*(.49+swim)+direction
   c.beginPath()
   c.moveTo(start,0);c.quadraticCurveTo((start+L0)*.5,-9+y*.75,L0,y)
   c.strokeStyle=i%3?p+'b3':h+'d4';c.lineWidth=1.9;c.stroke()
   if(i%3===0)dot(L0,y,3,h)
 })
}
function organ(){
 switch(m){
 case 'halo':radialHair(18,112,69,10);break
 case 'bubbles':ribbonFan(5,91,26,21,5,2);break
 case 'paddles':mirror(()=>limbs(4,72));break
 case 'rays':mirror(()=>petal(49,-25,-2.33+.19*sin(phase),161,42,h,3));thread(-41,0,118,3,0,27,.3,1);break
 case 'pair':mirror(()=>thread(-38,-33,107,3,12,19,.55,1));break
 case 'floss':radialHair(24,115,59);break
 case 'sail':petal(60,-20,-2.15+.24*sin(phase)-.2*steering,137,79,p,3);ribbonFan(3,118,24,18,2,1);break
 case 'fan':mirror(()=>streamers(27,6,101));break
 case 'swim':mirror(()=>{limbs(5,51);thread(-76,-9,76,4,-4,12,.4)});break
 case 'cilia':radialHair(28,104,61,-10);break
 case 'hair':ribbonFan(7,139,59,26,5,1);break
 case 'crab':mirror(()=>{limbs(4,79,1);swing(35,-34,-.94+.27*sin(phase)+.24*bite,1.24-.31*bite,76)});break
 case 'urchin':wheel(7,i=>{const f=sin(phase+i);needle(58,0,.1*f,70+7*f,17);gem(117,7*f,5)},PI/7);break
 case 'kites':mirror(()=>{petal(-22,-83,-2.87+.19*sin(phase),95,17);thread(-27,-84,123,2,33,13,0,1)});break
 case 'flutter':mirror(()=>{petal(24,-11,-1.91+.46*sin(phase),119,66,h,1);petal(-2,-15,-2.42+.3*sin(phase-.65),124,38,p,1)});ribbonFan(2,154,7,31,7);break
 case 'nails':wheel(11,i=>{needle(63,0,sin(beat+i)*.14,50+7*sin(phase+i),22)});break
 case 'glider':mirror(()=>{petal(36,-33,-2.17+.24*sin(phase),137,45,p,3);petal(-56,-15,-2.73+.29*sin(phase-1.1),97,31,h)});break
 case 'octet':ribbonFan(8,149,74,40,9,1);break
 case 'seed':radialHair(10,117,41,-4);break
 case 'twist':wheel(4,()=>petal(48,0,.95+.11*cos(phase),83,26,p,3));break
 case 'fronds':ribbonFan(6,112,69,31,5,2);break
 case 'prawn':mirror(()=>{limbs(7,63);thread(76,-18,-65,2,-64,29,1,1);petal(-56,-6,-2.74+.21*sin(phase),96,28,h,1)});break
 case 'bells':mirror(()=>{thread(-55,-41,102,3,-9,24,2.5,2);thread(-22,-18,171,5,12,21,.84,2)});break
 case 'bramble':radialHair(16,117,66,21);break
 case 'leaves':mirror(()=>streamers(41,5,89,h));break
 case 'blade':ribbonFan(5,137,26,26,6);break
 case 'joints':mirror(()=>limbs(5,93,1));break
 case 'mantle':
   mirror(()=>{for(let j=0;j<5;j++)petal(47,-9,-1.35-j*.32+.23*sin(phase-j*.53),143-j*5,58,p,1)})
   thread(-46,0,171,7,0,28,.47,1);break
 case 'peacock':
   for(let j=-4;j<=4;j++)place(-9,0,PI+j*.37+.09*sin(beat-j*.89)+steering*.28,1,1,()=>{
     petal(18,0,.04,117,39,p,0);bubble(113,5,17,h);eye(113,5,9,2)
   })
   break
 case 'parrot':mirror(()=>{petal(-48,-19,-2.88+.24*sin(phase),119,33,p,2);petal(12,-58,-1.86+.21*cos(phase),58,33,h,3)});break
 case 'bamboo':mirror(()=>{limbs(5,83,1);petal(-74,-11,-2.69+.34*sin(phase-.44),81,27,p)});break
 case 'rain':ribbonFan(9,144,48,17,2,1);break
 case 'burr':radialHair(16,124,67,13);break
 case 'rat':
   thread(-67,0,212,9,1,46,0,2)
   mirror(()=>petal(-39,-32,-2.58+.34*sin(phase),92,39))
   break
 case 'coil':radialHair(9,120,67,44);break
 case 'silk':
   ribbonFan(3,198,26,33,5,1)
   mirror(()=>{
    c.save();c.rotate(.24*sin(phase))
    soft('M53 -3Q68 -88 -93 -152 Q-44 -104 -85 -30L-32 0Z',-152)
    petal(19,-36,-2.35,135,31,h);petal(4,-16,-2.79,95,31,p)
    c.restore()
   })
   break
 case 'veil':mirror(()=>limbs(4,108,1));ribbonFan(4,131,36,23,4,2);break
 case 'ripple':radialHair(21,121,61);break
 case 'wheel':
  place(-20,0,-beat*.23,1,1,()=>wheel(7,()=>petal(50,0,.63,67,40,h,3)))
  break
 case 'scales':
  mirror(()=>limbs(7,81,1))
  for(let j=5;j>=0;j--){
   const u=j/5,y=u*(23*sin(phase-u*4)+27*steering*u)
   bubble(-98-18*j,y,29-j*3,p,b)
  }
  break
 case 'demon':ribbonFan(7,166,62,39,12,1);break
 }
}
function draw(ctx,id,r,t,options={}){
 const e=forms[id-19]
 if(!e||!(r>0))return
 n=id;c=ctx;p='#'+e[5]; b='#'+e[6]; h='#'+e[7];m=e[8]
 high=r>85
 detail=options.detail!==false&&r>10
 steering=(options.turn||0)*.52+(options.lag??options.turn??0)*.48;swim=options.speed||0;bite=options.bite||0
 const live=window.PelagicMotion
 const seed=(options.seed||0)*2.31
 beat=t*(1.74+.12*(id%6))+seed
 const tag=id*100000+seed
 let gait=rhythms.get(tag)
 if(!gait){
   if(rhythms.size>256)rhythms.delete(rhythms.keys().next().value)
   gait={time:t,offset:0}
   rhythms.set(tag,gait)
 }
 const dt=t-gait.time
 if(dt>0&&dt<.45)gait.offset+=dt*swim*3.6
 gait.time=t
 phase=live.phase(id,options.phase??(beat*(1.34+.095*(id%9))+gait.offset))
 let squash=.017*sin(beat)+.019*swim*cos(phase)
 if(e[3]===4||e[4]==='jet') squash-=.087*sin(phase-.45)
 c.save()
 c.rotate(.043*swim*cos(phase)+.028*sin(beat))
 c.scale(.01*r*(1-squash+bite*.11),.01*r*(1+squash-bite*.06))
 if(e[4]==='orbit'||id===19||id===37||id===34||id===42||id===50)c.rotate(.21*beat)
 c.lineCap='round';c.lineJoin='round'
 live.parts(c,id,r,beat,phase,options,p,h,b)
 organ()
 const base=carapace()
 c.drawImage(base,-172,-172,344,344)
 live.flesh(c,id,r,beat,phase,options,p,h,b)
 if(detail&&r>=18)for(const [x,y,er,mode] of base.eyes)live.gaze(c,x,y,er,options,phase,h,mode===2)
 const close=(cos(beat*.74+1.9)-.988)/.012
 if(close>0)for(const [x,y,r] of base.eyes){
   c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r*1.17,0,T);c.clip()
   c.fillStyle=b
   c.fillRect(-r*1.21,-r*1.2,r*1.19*close,r*2.4)
   c.fillRect(r*1.21,-r*1.2,-r*1.19*close,r*2.4)
   c.restore()
 }
 if(e[3]===6||e[3]===8||e[3]===10) {
   const gap=.36+.095*sin(beat)+bite*.85+.3*(options.charge||0)+.7*(options.lunge||0)
   if(gap>.6)oval(83,0,19,15*gap,dark,0,p,1.8)
   mirror(()=>{
     c.save();c.translate(n===45?70:82,-15*gap);c.rotate(-.26*gap)
     shape('M0 -7Q13 -21 36 -2Q16 -8 0 1',h,p,1.5)
     shape('M5 -5Q15 -2 15 5 Q15 -3 23 -4',W)
     c.restore()
   })
 }
 if(detail) {
  const f=Math.max(0,sin(beat+.7))
  const x=n===32?49:36*cos(beat*.62),y=-31+10*sin(beat*.32)
  halo(x,y,18+9*f,h,'4a')
  if(f>.4){dot(x,y,4*f,W);oval(x,y,2*f,10*f,W,.12)}
 }
 if(options.hurt>0||bite>0){
  c.globalAlpha*=Math.min(1,(options.hurt||0)+bite*.38)
  halo(0,0,123,options.hurt>0?W:h)
 }
 c.restore()
}
const koreanNames=["햇무리말","이슬종벌레","팥알벼룩","유리제비","금모래쌍별","구름말","푸른돛벌레","흰깃고둥","꿀뿔새우","꿈그물말","벚꽃관해파리","산호집게","밤등가시","초승달벌레","리본바다나비","어릿광대고둥","호박날치","거울문어","별사탕꽃","팽이조개","이끼갈기사자","청자새우","난초방울","가시딸기","낙엽맥","먹그림자창","풀산호거미","가리비가오리","공작관","비취잎앵무","대마디새우","수국히드라","성게초롱","쥐꼬리룡","똬리갑옷뱀","비단날개가오리","독비단거미","물거울말미잘","바람개비고둥","산호지네","도깨비꽃"];
forms.forEach((e,i)=>{
 const id=i+19
 atlas[id]={name:[...e.slice(0,3),koreanNames[i]],base:e[3],trait:e[4],color:'#'+e[5],draw:(ctx,r,t,options)=>draw(ctx,id,r,t,options)}
})
})()
