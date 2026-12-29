// Residents of the four sanctuaries, in guide order. Their motion profiles
// also drive the observation tank. All are peaceful and feed on drifting light.
(() => {
'use strict';
const creatures=window.Bestiary ||= {};
const catalog=[
 [['琴尾雀鱼','Lyretail Finch','コトオグッピー','수금꼬리송사리'],3,'sail','shoal',1.12,1.38,8.6,'ffc85f','b7474b','84fff8',
 ['尾鳍间绷着细细的金线，每次摆尾都像拨动一排琴弦。','Fine threads span its forked tail. A flick sets every string trembling.','尾びれの間に細い金糸が張ってある。尾を振るたびに弦が震える。','갈라진 꼬리 사이로 금실이 이어져요. 꼬리를 휘두르면 현이 떨려요.']],
 [['白瓷海马','Porcelain Pony','ハクジタツ','백자해마'],7,'dip','guard',.83,.79,7.6,'fff3d2','496cb6','ffb064',
 ['弯尾紧紧卷起，只有背上的小扇还在不停地拍。','Even with its tail wound tight, the little fan on its back keeps beating.','尾をきつく巻いても、背中の小さな扇だけは動き続ける。','꼬리를 단단히 말아도 등의 작은 부채는 쉬지 않고 움직여요.']],
 [['绯枝幼螈','Coral Newt','サンゴイモリ','산호도롱뇽'],2,'paddle','graze',1.19,1.34,6.7,'ffa8b8','bb3579','ffed98',
 ['头上那丛小珊瑚是鳃。遇到微光，它先张开鳃，再张嘴。','The coral on its cheeks is really a pair of gills. They open before its mouth does.','頬の珊瑚の正体はえら。口を開ける前にふわりと広がる。','볼에 핀 산호는 사실 아가미예요. 입보다 먼저 활짝 펴져요.']],
 [['日纹沙钱','Sun Coin','ヒナタカシパン','햇살모래달러'],1,'roll','eddy',.67,.75,8.4,'ffe17b','c35e36','fff9d8',
 ['白柱下常藏着这种小圆盘。数一数，它背上有五片花纹。','Count the petals on this little sun. Five pale tracks meet over its eye.','小さな太陽の花びらを数えてみよう。五つの模様が目の上で出会う。','작은 태양의 꽃잎을 세어 보세요. 옅은 무늬 다섯 개가 눈 위에서 만나요.']],
 [['羽笔鹭','Quill Heron','ハネペンサギ','깃펜왜가리'],3,'wing','shy',1.06,1.19,9.1,'fdf4db','286599','ffc055',
 ['长喙掠过石柱间的浮光，白羽从肩到翼尖依次展开。','Its bill skims the light between pillars. White feathers open from shoulder to tip.','柱の間の光をくちばしですくう。白い羽が肩から順に開いていく。','기둥 사이로 부리를 내밀어 빛을 모아요. 하얀 깃털이 어깨부터 차례로 펼쳐져요.']],

 [['橘灯豚','Tangerine Puff','ミカンフグ','귤복어'],2,'hop','graze',1.24,1.22,7.3,'ff9835','aa3647','82ffe8',
 ['藏在橘色花朵间，一口微光就能让整个肚皮鼓起来。','It hides among the orange flowers. One sip of light puffs out its belly.','橙色の花に紛れ、光をひと口吸うとお腹がまん丸になる。','주황색 꽃 사이에 숨어요. 빛을 한 모금 마시면 배가 빵빵해져요.']],
 [['叶舟虫','Leaf Skiff','コノハフネムシ','나뭇잎뱃사공'],7,'paddle','guard',1.35,1.2,6.8,'92f294','006b61','ffc457',
 ['背甲像一片落叶，三对小桨轮流划水，始终不会打架。','Its back could pass for a fallen leaf. Three pairs of oars take turns rowing.','落ち葉そっくりの背に、三対の櫂。順番に水をかくのでぶつからない。','낙엽을 닮은 등 아래서 세 쌍의 노가 번갈아 물을 저어요.']],
 [['金桂海蝶','Osmanthus Moth','キンモクセイチョウ','금목서나비'],3,'flutter','shy',1.53,1.68,8.7,'ffb743','a82b53','54f8dc',
 ['像花瓣一样的四片翅膀，两大两小，从不在同一刻合拢。','Four wings look like petals. The little pair folds a moment after the big one.','花びらのような四枚の羽。大きな羽の少し後に小さな羽が閉じる。','꽃잎 같은 날개가 네 장이에요. 큰 날개가 접힌 뒤 작은 날개가 따라 접혀요.']],
 [['萤须猫鱼','Firefly Catfish','ホタルナマズ','반딧불메기'],7,'sweep','shoal',.91,1.04,10.4,'57e9c6','244482','ffbf55',
 ['一对长须各挑着一盏小灯。转弯时，灯总比身体慢一步。','It carries a lamp on each whisker. Watch the lights swing wide after a turn.','左右のひげに小さな灯をともす。向きを変えると少し遅れて灯が揺れる。','수염 한 쌍에 작은 등을 달고 다녀요. 몸을 돌리고 나서야 불빛이 흔들려요.']],
 [['翠萼花铃','Calyx Bell','ヒスイガククラゲ','비취꽃받침종'],1,'bell','eddy',.74,.93,7.9,'ff995c','b82f61','6ffff0',
 ['花铃每次收拢，末端的花粉珠就抖一抖，许久才停。','Each squeeze of the bell sets the pollen beads dancing on their slender stems.','傘がすぼむたび、細い茎の先で花粉の粒がいつまでも揺れる。','종이 오므라들 때마다 가느다란 줄기 끝에서 꽃가루 구슬이 춤을 춰요.']],

 [['弦月鳐','Crescent Ray','ミカヅキエイ','초승달가오리'],11,'wing','shoal',.85,.87,11.8,'d5f1ff','554aa3','efacff',
 ['双翼弯出一轮新月，洞顶的倒影补上另一半。','Its wings make a crescent. A reflection on the cave roof completes the moon.','翼で三日月を描く。洞窟の天井に映ると、もう半分が現れる。','두 날개로 초승달을 그려요. 동굴 천장에 비친 모습이 나머지 반을 채워요.']],
 [['露珠鲸','Dew Whale','ツユクジラ','이슬고래'],11,'heave','graze',.71,.68,8.9,'8ec6ff','484d9a','ffc3d4',
 ['喷出的气泡由小到大，一颗颗映着银色的洞顶。','Each bubble grows as it rises, carrying a tiny copy of the silver ceiling.','吹き出した泡が浮かびながら膨らみ、銀色の天井を映し出す。','내뿜은 물방울은 떠오르며 커지고 그 안에 은빛 천장이 비쳐요.']],
 [['墨夜章鱼','Midnight Octet','ヨイダコ','한밤문어'],13,'jet','shy',1.04,1.44,8.4,'b192ff','353276','94fff5',
 ['八条腕足各自打卷。最靠里面的一对藏着两排小吸盘。','Eight arms curl at their own pace. Look for little suckers inside the coils.','八本の腕はそれぞれの速さで巻く。渦の内側には小さな吸盤が並ぶ。','다리 여덟 개가 제각기 다른 속도로 말려요. 안쪽의 작은 빨판도 찾아보세요.']],
 [['镜片鲂','Mirror Dory','カガミマトウ','거울달고기'],11,'sail','guard',.96,1.09,8.5,'c7b1ff','3c4191','75eeff',
 ['只要微微侧身，银光就会沿着菱形鳞片从头滑向尾。','The slightest tilt sends a silver glint sliding over its diamond scales.','少し身を傾けるだけで、ひし形のうろこに銀の光が走る。','살짝 몸을 기울이기만 해도 마름모꼴 비늘 위로 은빛이 미끄러져요.']],
 [['星河水螅','Galaxy Polyp','アマノガワポリプ','은하폴립'],1,'float','eddy',.64,.91,7.8,'dfacff','542b99','96eeff',
 ['小星点绕着透明的身体转，有时会从眼前经过。','A narrow stream of stars circles its glassy body and sometimes crosses its eye.','透き通る体の周りを星の粒が回る。ときどき目の前を横切る。','투명한 몸 둘레를 별들이 돌아요. 가끔 눈앞을 스쳐 가기도 해요.']],

 [['赤铜鲎','Copper Horseshoe','アカガネカブトガニ','구리투구게'],13,'paddle','guard',.84,.68,9.2,'ffaf68','843551','7bfff3',
 ['铜盔下伸出一排小脚，长长的尾针只用来掌舵。','Tiny feet peek out beneath its copper helmet. The long tail is a rudder.','銅の兜の下から小さな脚がのぞく。長い尾は舵の役目をする。','구리 투구 아래로 작은 발이 보여요. 긴 꼬리는 방향을 잡는 키예요.']],
 [['松石孔雀','Turquoise Peacock','トルコイシクジャク','청록공작'],7,'flutter','shoal',1.23,1.22,10.3,'45f2da','005087','ffe780',
 ['五根尾羽依次开屏。每一根羽毛上都有一圈金色眼纹。','Five plumes open one by one, each bearing a single gold-rimmed eye.','五本の尾羽が順に開く。一枚ずつ金色で縁取られた目の模様がある。','꼬리깃 다섯 장이 차례로 펴져요. 깃마다 금테를 두른 눈무늬가 하나씩 있어요.']],
 [['宝石穿山甲','Gem Pangolin','ホウセキセンザンコウ','보석천산갑'],11,'dip','graze',.94,.84,6.8,'76ffde','006775','ffca56',
 ['用细长的鼻尖寻找光屑，背上的鳞片像一排排矿晶。','A narrow snout finds flecks of light between the stones. Its scales grow in crystal rows.','細長い鼻で石の間の光を探す。背中には結晶のようなうろこが並ぶ。','길쭉한 코로 돌 사이의 빛 조각을 찾아요. 등에는 결정 같은 비늘이 줄지어 나요.']],
 [['星轨龙','Orrery Wyrm','セイキリュウ','별궤도룡'],13,'snake','shoal',1.46,1.37,11.6,'62f9ed','186495','ffcf59',
 ['一圈圈金环悬在身旁。身体弯曲时，环也跟着转向。','Golden hoops float around its spine, banking as the long body bends.','背骨に沿って金の輪が浮かぶ。長い体が曲がると輪も傾く。','등줄기를 따라 금빛 고리가 떠 있어요. 긴 몸이 휘면 고리도 기울어요.']],
 [['星火鹿','Astral Stag','ホシビジカ','별불사슴'],11,'sweep','shy',.78,1.08,12.6,'ffda8a','ad416c','6dfff1',
 ['枝角尖上有细小的星火。低头饮光时，那些星星会一齐亮起。','Tiny sparks perch on its antlers. They brighten together when it drinks the light.','枝角の先に星が宿る。光を飲むと一斉にきらめく。','가지 뿔 끝에 작은 별이 머물러요. 빛을 마시면 모두 함께 반짝여요.']]
];

// Heads face right. Distances below are hundredths of a body radius.
// Keep screen-sized details out of the tiny thumbnails.
const {cos,sin,min,max,PI}=Math,T=PI*2,white='#fffef4',dark='#091830';
const paths=new Map();
let c,p,d,h,v,t,beat,turn,bite,look,full;
function ink(f,s,w=2,path){
 if(f){c.fillStyle=f;path?c.fill(path):c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=w;path?c.stroke(path):c.stroke()}
}
function shape(key,f,s,w){
 let path=paths.get(key);
 if(!path){path=new Path2D(key);paths.set(key,path)}
 ink(f,s,w,path)
}
function colors(g,list){
 list.forEach((x,i)=>g.addColorStop(i/(list.length-1),x));return g
}
const rad=(x,y,r,...a)=>colors(c.createRadialGradient(x,y,0,x,y,r),a);
const tint=(x,y,u,r,...a)=>colors(c.createLinearGradient(x,y,u,r),a);
function oval(x,y,w,r,f,s,b,a=0){
 c.beginPath();c.ellipse(x,y,w,r,a,0,T);ink(f,s,b)
}
const pearl=(x,y,r,f,s,b)=>oval(x,y,r,r,f,s,b);
function arc(x,y,u,a,X,Y,col,w=2){
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,a,X,Y);ink(null,col,w)
}
function pose(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
function pair(fn){for(const side of [-1,1]){c.save();c.scale(1,side);fn(side);c.restore()}}
function light(x,y,r,col=h){
 if(full)pearl(x,y,r*2.4,rad(x,y,r*2.4,col+'ba',col+'00'));
 pearl(x,y,r,full?rad(x-r*.26,y-r*.28,r*1.43,white,col,d,col):col,white+'db',1.3);
 if(full)oval(x-r*.28,y-r*.44,r*.33,r*.16,white,null,0,-.55)
}
function star(x,y,r,col=h){
 pose(x,y,.18*sin(t+x),()=>{
  c.scale(r*.01,r*.01);
  shape('M0 -100Q7 -11 77 0Q8 9 0 100Q-6 10 -77 0Q-7 -9 0 -100',col,white,6);
  pearl(0,0,17,white)
 })
}
function skin(x,y,w,r,col=p){
 oval(x,y,w,r,rad(x-w*.19,y-r*.33,max(w,r)*1.4,white,col,d,dark),col,2.6);
 if(full){
  arc(x-w*.88,y-r*.1,x-w*.52,y-r*1.02,x+w*.2,y-r*.82,white+'a8',2.4);
  for(let i=0;i<7;i++)pearl(x+w*.67*sin(i*2.36),y+r*.66*cos(i*2.36),1.9+.82*sin(v+i),h+'c7')
 }
}
function eye(x,y,r){
 pearl(x,y,r*1.22,dark,p,1.9);
 pearl(x,y,r,full?tint(x,y-r,x,y+r,dark,d,h):h);
 oval(x+r*.14,y+r*.18*look,r*(.7-.15*bite),r*.81,dark);
 pearl(x-r*.24,y-r*.38,r*.29,white);
 if(full)pearl(x+r*.49,y+.23*r,r*.13,white)
}
function lips(x,y,s=1){
 const gape=s*(2.7+10*bite);
 oval(x,y,gape,10*s,dark,p,1.4);
 if(bite>.32)oval(x+gape*.42,y,gape*.4,s*6,'#ffa6ac')
}
function frond(x,y,a,l,w,b,col=p){
 pose(x,y,a,()=>{
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.34,.14*b-w,l*.86,b*.76-w*.84,l,b);
  c.bezierCurveTo(l*.86,b*.76+w*.99,l*.34,b*.14+w,0,0);
  ink(full?tint(0,0,l,b,d,col+'af',h+'d7',white+'d4'):col+'b4',col,2.4);
  arc(0,0,l*.52,-w*.22,l,b,white+'e2',1.7);
  if(full)for(let i=2;i<6;i++){
   const u=i*.134;
   arc(u*l,u*u*b-w*.11,(u+.09)*l,b*u*u+w*.45,l*(u+.2),b*(u+.2)**2+.43*w,col,1.24)
  }
 })
}
function feather(x,y,a,l,w,col=p){
 pose(x,y,a,()=>{
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.4,-w*1.6,l,-w*.35);
  c.quadraticCurveTo(l*.48,w*1.18,0,0);ink(tint(0,0,l,0,d,col,col,white),col,1.7);
  arc(0,0,l*.63,-w*.18,l,-w*.35,h,2);
  if(full)for(let i=2;i<7;i++)arc(l*i/9,-w*.19,l*(i+.62)/9,-w*.36,l*(i+.88)/9,-w*.7,d+'70',1.1)
 })
}
function branch(x,y,a,len,reach,col=p){
 pose(x,y,a,()=>{
  arc(0,0,len*.6,-reach,len,0,col,5);
  for(let i=1;i<=4;i++){
   const u=i*.19,dy=-2*reach*u*(1-u);
   for(const side of [-1,1])arc(len*u,dy,len*u,dy+side*reach*.81,len*u+15,dy+side*reach,col,3.3)
  }
  light(len,0,4)
 })
}
function fork(x,w,spread){
 pose(x,0,.33*sin(v-.93)-.53*turn,()=>pair(s=>frond(0,0,PI-spread+.12*beat*s,w,17,9*beat)))
}
function finch(){
 pose(-42,0,.29*sin(v-.6)-turn*.51,()=>{
  for(let i=1;i<=6;i++){
   // String endpoints follow the same curved rail on both halves.
   const u=.21+i*.115;
   const x=-34*u*(1-u)-115*u*u,y=13*(1-u)**2+162*u*(1-u)+80*u*u;
   arc(x,-y,x+8*sin(2*v-i),0,x,y,i%2?white:h,2.3)
  }
  pair(()=>{
   shape('M2 2Q-26 65 -112 80Q-82 85 -57 75Q-24 62 -8 45Q-10 32 16 21',tint(-32,0,-62,80,d,p,h),p);
   arc(-17,13,-47,81,-115,80,white,3);light(-109,79,5)
  })
 });
 pair(s=>frond(4,21,2.19+.21*beat+turn*s*.22,76,19,-7,h));
 skin(22,0,75,39+2*beat);
 for(let x=-18;x<=14;x+=13)arc(x,-26,x-19,0,x,26,d+'ae',6);
 pair(()=>eye(63,19,12));lips(94,0)
}
function pony(){
 pose(-4,77,.18*beat-turn*.13,()=>{
  c.beginPath();
  for(let i=0;i<=45;i++){
   const a=PI*1.39-.205*i,r=46-i*.92;
   c.lineTo(cos(a)*r,sin(a)*r)
  }
  ink(null,d,16);ink(null,p,10);ink(null,h,2);
  light(0,0,5)
 });
 for(let i=0;i<6;i++)frond(-35,16-i*7,2.8+i*.17+.29*sin(v-i*.4),52-i*3,13,3,h);
 skin(-21,2,35,60);
 for(let i=0;i<6;i++)arc(-50,-19+i*10,-26,-11+i*10,7,-18+i*10,d+'bf',3);
 pose(19,-50,.18*sin(v)+.15*turn+.35*bite,()=>{
  for(let i=0;i<5;i++)feather(-5,-20,3.62+.22*i,48-i*4,9,h);
  skin(0,0,47,41);
  shape('M26 -9Q48 12 88 7L88 24L21 27Z',tint(56,0,56,27,d,p,d),p);
  eye(14,-5,16);lips(86,16)
 })
}
function newt(){
 const q=29*sin(v-1.3)-turn*22;
 frond(-31,0,PI,116,34,q,h);
 pair(s=>{
  for(let j=0;j<2;j++)pose(3-j*54,21,1.32+.65*j+.31*sin(v+j*PI)+turn*s*.23,()=>{
   oval(22,0,35,10,p,h);
   for(let i=-1;i<2;i++)arc(46,0,56,i*5,68-5*i*i,i*15,p,6)
  });
  for(let j=0;j<3;j++)branch(45,36,1.02+.46*j+.15*cos(v-j)+.24*turn*s-.26*bite,63-j*3,9,'#ff667d')
 });
 skin(-17,0,64,39);skin(46,0,51,55+2*beat);
 pair(()=>{eye(65,26,13);oval(53,39,9,4,'#ff7893')});lips(87,0,.86)
}
function coin(){
 pose(0,0,v*.25-.39*turn,()=>{
  for(let i=0;i<24;i++)pose(0,0,i*T/24,()=>feather(75,0,.11*beat,20+9*(i%2),9));
  skin(0,0,89,89);
  pearl(0,0,75,d+'6a',h,2.4);
  for(let i=0;i<5;i++)pose(0,0,i*T/5,()=>{
   oval(42,0,34+3*beat,17,tint(41,-18,41,17,d,h,p),p);
   arc(7,0,35,4,74,0,d,3.8);
   if(full)pair(()=>{for(let j=0;j<7;j++)pearl(23+7*j,8+3*sin(j*.56),2.2,white)});
   light(58,41,5.2)
  })
 });
 eye(0,0,19);lips(24,0,.7)
}
function heron(){
 pair(s=>{
  for(let i=0;i<6;i++)feather(12-i*4,13,1.7+.18*i+.32*cos(v-.16*i)+.23*s*turn,102-i*4,23);
  feather(-36,10,2.91+.16*sin(v-1)*s,96,15)
 });
 skin(-6,0,71,29);
 for(let i=0;i<3;i++)arc(16-i*11,-19,-1-i*11,0,16-i*11,19,d+'b8',3);
 shape('M55 -13L135 0L55 13Z',tint(57,-11,58,12,d,h,d),h);
 skin(44,0,31,25);
 arc(68,0,103,bite*12,131,0,dark,2.9);
 pair(()=>eye(52,13,8))
}
function puff(){
 fork(-57,51,.49);
 pair(s=>{
  frond(-5,50,1.87+.42*beat+turn*s*.19,57,26,5,h);
  arc(-2,44,-52,119,-96,70+beat*18,h,2.1);light(-96,70+beat*18,7)
 });
 const r=75+5*beat+12*bite;
 skin(0,0,83,r);
 for(let i=0;i<4;i++){
  const x=i*27-49,y=(.77+.17*sin(i))*r;
  arc(x,-y,x-37,0,x,y,d+'b7',11);arc(x+4,-y,x-30,0,x+4,y,h,2.5)
 }
 pair(()=>eye(54,36,16));lips(79,0,1.31)
}
function skiff(){
 pair(s=>{
  for(let i=0;i<3;i++)pose(17-34*i,24,1.16+i*.51+.51*sin(v-.96*i)+turn*s*.23,()=>{
   arc(0,0,22,3,48,0,p,6);light(42,1,5);
   frond(45,0,.31*cos(v-i),41,16,6,h)
  })
 });
 skin(64,0,36,32);
 pair(()=>eye(79,15,10));lips(98,0,.8);
 shape('M56 0Q9 -112 -114 0Q9 112 56 0',tint(0,-56,0,56,d,p,d,p,d),p,3);
 arc(-105,0,-11,8*beat,54,0,h,3);
 pair(()=>{for(let i=0;i<6;i++)arc(39-i*20,1,11-i*19,11,-8-i*16,48-i*5,p,2)})
}
function moth(){
 pair(s=>{
  pose(0,0,.12*turn*s,()=>{
   c.scale(1,.77+.27*sin(v-.79));
   shape('M7 3Q-73 3 -93 72L-69 74L-84 121L-45 95Q0 113 7 3',tint(-59,0,-34,108,d,h,p,d),h,3);
   light(-42,69,16,h)
  });
  pose(21,12,.15*turn*s,()=>{
   c.scale(1,.79+.25*beat);
   shape('M0 0Q80 47 59 121L38 112Q9 133 -30 97Q-45 29 0 0',tint(0,0,0,120,d,p,h,d),p,3);
   for(let i=0;i<5;i++)arc(1,6,6-i*5,48,49-18*i,106,d+'be',2.8);
   for(let i=0;i<4;i++)light(43-i*16,103,4);
   oval(20,68,17,22,d,p,3);light(20,68,10,h)
  });
  arc(38,6,94,5,98,53+beat*9,h,2.6);light(98,53+beat*9,5)
 });
 skin(-11,0,68,14);skin(42,0,25,21);
 pair(()=>eye(44,12,8));lips(65,0,.69)
}
function cat(){
 fork(-51,84,.39);
 pair(s=>{
  frond(-8,18,2.32+.25*beat+.22*s*turn,77,31,20);
  pose(24,37,.09*sin(v-.5)+turn*s*.12,()=>{
   shape('M-32 2L-47 53Q-11 57 28 0Z',tint(-44,50,22,2,d,p,d),p);
   shape('M-21 9L-37 40L6 3Z',h+'cf')
  })
 });
 skin(-19,0,65,43);skin(40,0,55,62);
 pair(s=>{
  eye(59,31,15);
  const x=28+28*cos(v-.5)+40*turn*s,y=96+12*sin(v-1);
  arc(78,13,144,53,x,y,p,3);light(x,y,10);
  arc(75,18,105,40,106,67+beat*5,h,1.9);
  arc(79,13,89,8,78,0,dark,3)
 });
 lips(83,0,.68)
}
function bell(){
 for(let i=-2;i<=2;i++){
  const x=-116+12*sin(v+i),y=i*27+12*cos(v-i)-turn*31;
  arc(14,i*11,-68,i*14+23*sin(v+i),x,y,h,3.6);light(x,y,10-2*Math.abs(i))
 }
 pair(s=>{
  for(let i=0;i<4;i++)frond(36,14,1.98+i*.28+.32*beat+.17*turn*s,103-i*5,28,7)
 });
 shape('M-33 -28Q2 -113 67 -44Q113 0 67 44Q2 113 -33 28Q6 0 -33 -28',tint(1,-67,1,67,d,p,h,p,d),p,3);
 pair(()=>{
  for(let i=0;i<3;i++)arc(-20+i*15,39,13+i*18,82,77,11,h,2.3);
  eye(56,22,14)
 });
 lips(85,0);light(0,0,15+4*beat)
}
function ray(){
 const tip=27*sin(v-1.12)-turn*42;
 arc(-31,0,-108,33*beat,-143,tip,h,3.2);star(-143,tip,8);
 pair(s=>{
  c.save();c.scale(1,.86+.18*beat+turn*s*.16);
  shape('M87 -1Q72 105 -92 136Q-7 64 -82 -1Z',tint(3,0,0,142,d,p,h,d),p,2.6);
  shape('M60 6Q39 97 -85 132Q-10 81 -34 27Z',tint(13,22,-31,105,p,d),p,2);
  for(let j=0;j<5;j++){
   const a=j*.19;
   arc(43-j*11,8,24-j*8,74,-68+j*23,127-27*a-13*j,p+'b4',1.7)
  }
  light(2,68,12);star(-25,91,7);c.restore()
 });
 skin(16,0,72,35);pair(()=>eye(59,17,11));lips(85,0)
}
function whale(){
 const y=26*sin(v-.87)-turn*22;
 pose(-86,y,.53*cos(v-.64)-.27*turn,()=>pair(()=>frond(0,0,2.18,72,17,11)));
 c.beginPath();c.moveTo(-93,y-12);c.bezierCurveTo(12,-89,86,-77,99,-11);
 c.bezierCurveTo(102,46,48,77,-28,45);c.lineTo(-93,y+12);c.closePath();
 ink(tint(0,-60,0,55,d,p,p,white),p,2.2);
 shape('M-36 19Q29 63 95 12Q69 101 -36 19',white,p,2);
 arc(44,22,67,32+22*bite,96,11,d,3);
 arc(-44,-16,-18,-66,52,-52,white+'b9',2.9);
 for(let j=0;j<8;j++)pearl(-53+11*j,-11-13*sin(j*.36),2+j%3,white+'a5');
 for(let i=0;i<5;i++)arc(6+i*11,41-i*i*.64,20+i*11,54-i*i*.8,33+i*10,55-i*i*.92,p,1.8);
 eye(46,-7,13);
 frond(4,11,2.5+.49*beat+turn*.36,85,23,-13);
 for(let i=0;i<4;i++){
  const u=(t*.59+i/4)%1;
  c.save();c.globalAlpha*=sin(PI*u);
  light(16+u*cos(i*4+u*2)*19,-54-u*80,2+10*u,p);c.restore()
 }
}
function octet(){
 for(let j=0;j<8;j++){
  const phi=v+j*.64,z=(j-3.5)*17,b=14*sin(phi-.4)-turn*19;
  let x=-7,y=.69*z;
  const points=[];
  for(let i=0;i<=22;i++){
   const u=i/22,a=PI+u*.32*sin(phi)-z*.007+turn*.25+Math.sign(z)*u**3*(4.4+1.32*cos(phi));
   x+=(6.2-.56*(j%2))*cos(a);y+=6*sin(a);points.push([x,y+b*u*u,9-u*6])
  }
  // Follow each arm back along the opposite normal for a tapered silhouette.
  c.beginPath();
  for(const side of [-1,1]){
   for(let k=0;k<points.length;k++){
    const i=side===1?points.length-1-k:k;
    const [x,y,r]=points[i],last=points[max(0,i-1)],next=points[min(i+1,points.length-1)];
    const a=Math.atan2(next[1]-last[1],next[0]-last[0]);
    c.lineTo(x+side*sin(a)*r,y-side*cos(a)*r)
   }
  }
  c.closePath();ink(tint(-122,0,-26,0,j%2?p:d,j%2?d:p,d),p,1.5);
  if(full)for(let i=3;i<points.length;i+=3){
   const [x,y,r]=points[i];
   pearl(x,y-r*.34,r*.54,h,d,1)
  }
 }
 skin(31,0,66,68+6*beat);
 for(let i=0;i<6;i++)pearl(16+32*sin(i*2.4),44*cos(i*2.4),5+i%3,null,h,2);
 pair(()=>eye(63,28,18));lips(88,0,.86)
}
function dory(){
 fork(-65,53,.62);
 pair(s=>{
  frond(20,27,1.93+.19*beat+turn*s*.26,99,23,17,h);
  arc(-13,70,-57,137,-123,91+s*turn*12,p,2.2)
 });
 shape('M-91 0L-17 -87L26 -66L100 0L14 76L-20 79Z',tint(-80,-34,67,55,d,p,white,p,d),p,2.4);
 for(let i=-2;i<=2;i++)for(let j=-1;j<2;j++){
  if(Math.abs(i)+Math.abs(j)>2)continue;
  pose(i*24-7,j*32,0,()=>{
   shape('M-21 0L0 -31L21 0L0 31Z',tint(-21,0,21,0,d,p,h),white,1.4);
   shape('M-21 0L0 -31L0 0L21 0L0 31Z',d+'66')
  })
 }
 c.save();c.globalAlpha*=.63;
 const x=53*cos(v*.77);
 const reach=65-.85*Math.abs(x);
 arc(x-reach*.23,-reach,x,0,x+reach*.23,reach,white,4.2);star(x,0,14,white);c.restore();
 pair(()=>eye(56,19,11));lips(94,0,.89)
}
function galaxy(){
 for(let j=-2;j<=2;j++){
  const y=27*j+turn*21+21*sin(v+j);
  arc(-29,15*j,-81,46*j-18*beat,-127+6*j*j,y,p,2.2);
  star(-127+6*j*j,y,7)
 }
 function orbit(front){
  pose(8,0,-.48+.18*beat-.23*turn,()=>{
   c.beginPath();c.ellipse(0,0,128,33,0,front?0:PI,front?PI:T);ink(null,h+'c6',1.6);
   for(let i=0;i<17;i++){
    const a=T*i/17+v*.32;
    if((sin(a)>=0)!==front)continue;
    const x=128*cos(a),y=33*sin(a);
    if(i%4)pearl(x,y,2+i%3,p);else star(x,y,10,h)
   }
  })
 }
 orbit(false);
 pearl(9,0,77,rad(8,0,81,white,p+'ab',d+'da',h),p,2.7);
 for(let j=0;j<11;j++)star(10+55*cos(j*2.3),55*sin(j*2.3),5+2*cos(v+j),white);
 eye(27,0,23);lips(74,0);orbit(true)
}
function horseshoe(){
 const y=24*sin(v-1.11)-turn*18;
 frond(-43,0,PI,108,10,y,h);
 pair(s=>{
  for(let i=0;i<6;i++)pose(-57+16*i,36,1.22+.35*cos(v-i*.76)+.13*turn*s,()=>{
   arc(0,0,27,21,2,45,p,6);
   light(3,40,4,h)
  })
 });
 for(let i=0;i<4;i++)skin(-65+i*15,0,26,31+i*6);
 shape('M-38 0L-58 -89C150 -127 150 127 -58 89Z',tint(-42,-75,42,83,d,p,h,p,d),p,3);
 shape('M-34 0Q-33 -63 -42 -72C115 -88 115 88 -42 72Z',tint(-14,-80,5,81,dark,d,p,d,dark),p,2);
 pair(()=>{
  for(let i=0;i<6;i++)light(-33+i*17,77-i*i*.91,4,h);
  eye(50,39,11)
 });
 star(2,0,29);lips(94,0,.86)
}
function peacock(){
 for(let j=-2;j<=2;j++)pose(-19,0,PI+j*(.49+.12*sin(v-.32*j))-.31*turn,()=>{
  const l=120-5*j*j;
  frond(0,0,0,l,31,0);
  oval(l-27,0,18,12,d,h,3);light(l-25,0,8,p)
 });
 pair(s=>{
  frond(39,14,2.15+.23*beat+.17*turn*s,63,17,4,h);
  arc(51,12,39,57,5,65+beat*8,h,2);light(5,65+beat*8,6)
 });
 skin(22,0,67,34);
 shape('M72 -11L111 0L73 11Z',h,p);
 pair(()=>eye(59,18,11));lips(89,0,.7)
}
function pangolin(){
 const y=26*sin(v-.74)+turn*28;
 frond(-26,0,PI,117,26,y,h);
 for(let j=0;j<2;j++)pose(30-71*j,31,1.9+.44*sin(v+j*PI),()=>{
  skin(20,0,29,11);
  for(let i=-1;i<=1;i++)arc(37,0,56,i*10,57,5+i*10,h,3)
 });
 shape('M-86 9Q-65 -91 25 -55Q54 -51 118 19Q95 52 -4 46Q-69 42 -86 9',tint(0,-61,0,47,d,p,d,h),p);
 for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
  if(i===0&&j===-2||i===4&&j===2)continue;
  const y=j*18+(i-3)**2*3-19;
  pose(-54+i*22,y,.15*j+.07*cos(v-.6*i),()=>{
   shape('M-26 0L-6 -14L15 -8L15 8L-6 14Z',tint(-20,-7,13,13,h,p,d),h,1.7);
   shape('M-26 0L-6 -14L-12 0L15 -8L-6 2Z',white+'99')
  })
 }
 eye(61,-5,13);arc(77,23,98,37+8*bite,115,21,dark,3);light(115,17,8,'#ff7661')
}
function wyrm(){
 const trail=[];
 let x=48,y=0;
 for(let i=0;i<14;i++){
  const a=.81*sin(v-i*.44)-.73*turn*i/14;
  trail.push({x,y,a});x-=14*cos(a);y-=14*sin(a)
 }
 function hoops(front){
  for(const i of [2,6,10]){
   const {x,y,a}=trail[i],w=14+6*sin(v+i);
   pose(x,y,a+.18*sin(v+i),()=>{
    c.beginPath();c.ellipse(0,0,w,55-i,0,front?-PI/2:PI/2,front?PI/2:PI*1.5);
    ink(null,h,3);
    const q=v+i;
    if((cos(q)>=0)===front)light(w*cos(q),(55-i)*sin(q),7,h)
   })
  }
 }
 hoops(false);star(x,y,16);
 for(let i=13;i>=0;i--){
  const {x,y,a}=trail[i];
  pose(x,y,a,()=>{
   const r=28-i*1.33;
   oval(0,0,17,r,tint(0,-r,0,r,h,p,d,p,h),p,1.8);light(0,0,4)
  })
 }
 hoops(true);skin(65,0,39,33);
 pair(s=>{
  branch(45,22,2.11+.21*beat+.14*s*turn,63,11,h);
  eye(79,18,10)
 });lips(102,0,.78)
}
function stag(){
 pair(s=>{
  for(let j=0;j<3;j++)feather(-8,8,2.15+j*.33+.24*sin(v-j)+s*turn*.28,99-j*5,26);
  pose(38,29,.19*beat+.15*turn*s,()=>{
   arc(0,0,-14,59,-88,88,h,6);
   for(let j=0;j<3;j++){
    const u=.28+j*.24,x=-28*u-60*u*u,y=118*u-30*u*u;
    arc(x,y,x-4,y+22,x+7,y+37,p,4.5);
    star(x+7,y+37,8+bite*6,white)
   }
   star(-88,88,10+8*bite,h)
  });
  frond(33,17,1.23+.32*sin(v),55,23,5,h)
 });
 skin(-15,0,58,35);skin(40,0,54,39);skin(83,0,29,20);
 pair(()=>eye(56,25,12));
 star(35,0,12+6*bite);lips(108,0,.8)
}
const paint=[finch,pony,newt,coin,heron,puff,skiff,moth,cat,bell,ray,whale,octet,dory,galaxy,horseshoe,peacock,pangolin,wyrm,stag];
catalog.forEach(([name,base,gait,style,cadence,bank,reach,baseColor,shade,glint,note],i)=>{
 const profile=Object.freeze({gait,style,cadence,turn:bank,reach,note:Object.freeze(note)});
 creatures[121+i]={name,base,trait:'sanctuary',sanctuary:Math.floor(i/5),color:'#'+baseColor,profile,
  draw(ctx,r,time,options={}){
   if(!(r>0))return;
   c=ctx;t=time;p='#'+baseColor;d='#'+shade;h='#'+glint;
   v=options.phase??(time*3.25*cadence+(options.seed||0));
   beat=sin(v);turn=.4*(options.turn||0)+.6*(options.lag??options.turn??0);
   bite=min(1,options.bite||0);look=options.aim||0;full=options.detail!==false&&r>=21;
   const flex=(gait==='jet'||gait==='bell'?.067:.023)*beat;
   const feeding=sin(PI*(options.gulp||0));
   c.save();c.scale(.01*r,.01*r);c.lineJoin=c.lineCap='round';
   c.rotate(.034*cos(v)+turn*.051);
   c.scale(1+flex+.073*(options.lunge||0)-.061*(options.charge||0),1-flex+.093*feeding);
   if(full)pearl(0,0,135,rad(0,0,135,p+'75',d+'47',p+'00'));
   paint[i]();
   if(feeding>.05){
    const x=66-75*options.gulp;
    c.globalAlpha*=feeding;
    pearl(x,0,34,rad(x,0,34,white,h+'bb',p+'00'));star(x,0,11)
   }
   c.restore()
  }
 }
});
})();
