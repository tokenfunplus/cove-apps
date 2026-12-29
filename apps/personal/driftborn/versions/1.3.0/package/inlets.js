// The four inlets. Each animal has a steering profile, a local stroke clock
// and its own anatomy. The head points along +x in hundredths of a radius.
(() => {
'use strict';
const registry=window.Bestiary ||= {};
const entries=[
 [['蔷薇扇贝','Rose Cockle','バラガイ','장미조개'],1,'mend','float','graze',.77,.87,6.3,'ff95bc','992966','fff099',
  ['扇瓣一张一合，采来的微光在壳中结成疗伤的珍珠。','Every clap of its shell gathers light into a healing pearl.','殻を開閉して集めた光が、傷を癒やす真珠になる。','껍데기를 여닫으며 모은 빛이 상처를 낫게 하는 진주가 돼요.']],
 [['绒角海兔','Velvet Hare','ワタウミウサギ','솜털바다토끼'],2,'blink','hop','shy',1.61,1.72,7.7,'fff1dc','97479c','ff8ca4',
  ['绒角向后倒伏时，它会猛地弹开。留一次冲刺追它。','Save a dash for the hop that follows a flick of its ears.','耳を伏せると跳ねて逃げる。追うためにダッシュを残そう。','귀를 젖히면 훌쩍 뛰어 달아나요. 뒤쫓을 돌진을 아껴 두세요.']],
 [['彩旗虾','Parade Prawn','ニシキエビ','오색깃발새우'],3,'flock','paddle','shoal',1.36,1.53,8.4,'ff8656','ad274e','8affee',
  ['同伴排队划动小桨，队尾转弯总慢半拍。','Rows of little oars turn together. The last prawn trails by half a beat.','小さな櫂をそろえて泳ぐ。最後尾の一匹だけ曲がるのが少し遅い。','노처럼 생긴 발을 나란히 저어요. 꼬리 쪽 새우는 반 박자 늦게 돌아요.']],
 [['蕾丝伞','Lace Parasol','レースガサ','레이스우산'],4,'spore','bell','eddy',.94,.84,9.4,'fa9be9','641d9d','ffda8e',
  ['沿涡流撑开花边伞，慢悠悠的孢子会穿过它留下的水纹。','Slow spores drift through the ripples of its lace canopy.','渦の縁で傘を開き、波紋の間に胞子を漂わせる。','소용돌이 곁에서 갓을 펼쳐요. 잔물결 사이로 포자가 천천히 흘러요.']],
 [['郁金钳蟹','Tulip Crab','チューリップガニ','튤립집게게'],6,'shell','snap','ambush',1.14,1.3,7.2,'ff5862','901836','ffd66a',
  ['双钳如花苞，静待猎物上门。先用脉冲震开硬甲。','It waits with claws like flower buds. Pulse to soften its armor.','つぼみのようなはさみで待ち伏せる。パルスで硬い殻を弱らせよう。','꽃봉오리 같은 집게로 매복해요. 파동으로 단단한 갑옷을 약하게 만드세요.']],
 [['罗盘鹦鹉螺','Compass Nautilus','ラシンオウムガイ','나침반앵무조개'],7,'shell','sail','guard',.72,.98,10.1,'ffc078','9d5032','5cffcb',
  ['壳纹盘向中央，触腕却指向它守护的海藻。','Its shell winds inward as its arms feel along the edge of the kelp.','殻の模様は内へ巻き、腕は海藻の縁を探る。','껍데기 무늬는 안쪽으로 감기고 촉수는 해초 가장자리를 더듬어요.']],
 [['双桅鳐','Galleon Ray','フタマストエイ','쌍돛가오리'],9,'orbit','wing','circle',1.15,1.34,8.8,'e8b15c','926338','87ffe9',
  ['双帆鼓满时会绕着你游，别只顾盯着尾端的灯。','Both sails fill as it circles you. Keep an eye on the bow.','二枚の帆を膨らませて周りを回る。船首の向きに注意。','두 돛을 부풀려 주위를 돌아요. 뱃머리가 향하는 곳을 살피세요.']],
 [['锚首蛭','Anchor Leech','イカリビル','닻머리거머리'],8,'drain','snake','intercept',1.53,1.19,9.7,'6bdadb','29338b','ffc25d',
  ['锚首截向猎物前方。感到拉力时，横向冲刺脱身。','Its hooked head cuts ahead of prey. Dash sideways against the pull.','錨の頭で獲物の先を取る。引かれたら横にダッシュしよう。','닻 모양 머리로 앞을 가로막아요. 끌려갈 때는 옆으로 돌진하세요.']],
 [['瓶腹鱼','Bottlefish','ビンハラウオ','유리병물고기'],7,'split','float','graze',.88,1.1,6.9,'75ffe4','007872','ffdf7b',
  ['腹中藏着一粒粒微光。靠近时，一只会变成两只。','It bottles stray sparks in its belly and splits in two when approached.','光の粒を腹にためる。近寄ると二匹に分かれる。','배 안에 빛을 모아 둬요. 가까이 가면 두 마리로 나뉘어요.']],
 [['龙骨鲨','Keel Shark','キールザメ','용골상어'],9,'cloak','sweep','flank',1.24,1.55,9.6,'73d9ac','114751','ffad65',
  ['像沉船的残影，时隐时现，悄悄绕到猎物侧面。','A flicker of green is all that gives away its flanking turn.','獲物の横に回り込むとき、緑の光が一瞬だけ見える。','난파선의 그림자처럼 숨었다 나타나며 먹이 옆으로 돌아가요.']],
 [['霜花星','Rime Star','シモバナボシ','서리꽃별'],11,'split','roll','graze',1.06,.88,7.4,'aaf4ff','3150bb','fff099',
  ['六片霜枝旋转着采光。游近些，它会裂成一对小星。','Six frosted arms spin over a spark. Swim closer to see twin stars.','六本の霜の枝で光を集める。近寄ると双子の星になる。','서리 낀 팔 여섯 개로 빛을 모아요. 다가가면 쌍둥이 별이 돼요.']],
 [['雪纱锦鲤','Snowveil Koi','ユキゴロモゴイ','눈비단잉어'],7,'flock','sail','shoal',1.06,1.21,10.7,'fff6ea','317bc8','ff845c',
  ['纱尾在冰洞里连成一片。跟着橙斑辨认领头的鱼。','Veils overlap in the ice caves. Follow the orange patches to find the leader.','氷の洞窟で尾びれが重なる。橙色の斑点をたどると先頭がわかる。','얼음 동굴에서 꼬리들이 겹쳐 보여요. 주황 무늬를 따라 선두를 찾으세요.']],
 [['冰锥乌贼','Icicle Squid','ツラライカ','고드름오징어'],12,'jet','jet','ambush',1.17,1.25,8.6,'58e5ff','3537a1','f7a0ff',
  ['触腕缩进冰棱下方，随后沿直线喷射而出。','Its arms tuck beneath an icy mantle just before a straight jet.','氷の外套に腕を引き込み、一直線に噴き進む。','얼음 외투 밑으로 다리를 거둔 뒤 곧장 튀어나가요.']],
 [['极光缎鳗','Aurora Ribbon','オーロラウナギ','오로라리본장어'],14,'flock','snake','pack',1.72,1.62,11.3,'a69aff','512988','58ffff',
  ['一条光带转向，身后的猎手也会跟着转弯。','A bend in one ribbon sends a turn rippling down the hunting line.','一筋の光が曲がると、後ろの狩人にも波のように伝わる。','빛의 띠 하나가 휘면 뒤따르는 사냥꾼들도 줄줄이 방향을 바꿔요.']],
 [['冰殿龟','Cathedral Turtle','ヒョウデンガメ','얼음궁거북'],11,'shell','paddle','guard',.76,.75,11.8,'8adbff','203795','d6fffb',
  ['冰柱般的甲片严丝合缝，震晕时才会松动。','Its shell fits together like a vault of ice. Stun it to loosen the plates.','氷の柱のような甲羅は、気絶すると隙間ができる。','얼음 기둥처럼 맞물린 등딱지는 기절할 때 느슨해져요.']],
 [['硫黄跳蚤','Sulfur Hopper','イオウノミ','유황벼룩'],11,'blink','hop','shy',1.52,1.8,8.1,'e3fc62','677223','ffa74d',
  ['后腿折叠得像弹簧。追它时，先等它跳完。','Its long hind legs fold like springs. Chase it just after the leap.','長い後ろ脚をばねのように畳む。跳んだ直後を狙おう。','긴 뒷다리를 용수철처럼 접어요. 막 뛰어오른 뒤를 노리세요.']],
 [['炉心兰','Kiln Orchid','カマドラン','화덕난초'],15,'flare','bell','thermal',.91,.92,12.5,'ff665d','9d1b6a','ffe05a',
  ['花心闪光会拖慢脚步。留心紧随其后的三道飞刺。','The flower’s flash slows you down. Watch for volleys of three needles.','花の光で動きが鈍る。三本ずつ飛んでくる針に注意。','꽃의 섬광에 움직임이 느려져요. 세 갈래로 날아오는 가시를 조심하세요.']],
 [['熔羽海蛞蝓','Lava Plume','ヨウガンミノウミウシ','용암깃갯민숭이'],13,'thorn','dip','thermal',.83,.86,12.1,'ff9851','50204e','fff693',
  ['背上的绒羽像岩浆般流动，连最小的羽尖也带毒。','Molten plumes ripple down its back. Even the smallest tips sting.','溶岩色の羽が背中で揺れる。小さな羽先にも毒がある。','등을 따라 용암 빛 깃털이 일렁여요. 작은 깃 끝에도 독이 있어요.']],
 [['玄岩蝰','Basalt Viper','ゲンブイワヘビ','현무암살무사'],16,'spore','heave','ambush',.76,1.1,8.7,'ff6e37','39304c','ffe778',
  ['伏在岩缝中，尖牙间会喷出缓慢漂移的孢子。','It waits in the dark, breathing slow spores through its fangs.','暗がりで待ち伏せ、牙の間からゆっくり漂う胞子を吐く。','어둠에 매복해 송곳니 사이로 천천히 떠가는 포자를 내뿜어요.']],
 [['蚀日龙','Eclipse Dragon','ニッショクリュウ','일식룡'],17,'flare','spear','intercept',1.57,1.61,12.6,'ffb543','9d244e','ab92ff',
  ['金须指向猎物的去路。避开闪光，在它扑空后回身。','Golden whiskers point ahead of fleeing prey. Turn back after the lunge.','金のひげが逃げる獲物の先を指す。突進をかわしてから振り返ろう。','금빛 수염이 먹이가 달아날 곳을 가리켜요. 돌진을 피한 뒤 돌아서세요.']]
];

const {sin,cos,PI,min,max}=Math, tau=PI*2, milk='#fffefa',deep='#0c1635';
let c,p,d,h,full,v,beat,turn,bite,attack,intent,swallow,gaze;
const paths=new Map();
function path(s,fill,edge,w=2){
 let q=paths.get(s);
 if(!q){q=new Path2D(s);paths.set(s,q)}
 if(fill){c.fillStyle=fill;c.fill(q)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(q)}
}
function fill(col,edge,w=2){
 if(col){c.fillStyle=col;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function grad(g,colors){
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
 return g
}
const band=(x,y,a,b,...colors)=>grad(c.createLinearGradient(x,y,a,b),colors);
const light=(x,y,r,...colors)=>grad(c.createRadialGradient(x,y,0,x,y,r),colors);
function oval(x,y,a,b,f,e,w,rot=0){
 c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);fill(f,e,w)
}
const dot=(x,y,r,f,e,w)=>oval(x,y,r,r,f,e,w);
function line(x,y,u,o,X,Y,col,w){
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,o,X,Y);fill(null,col,w)
}
function at(x,y,a,fn){
 c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
}
function mirror(fn){
 for(const s of [-1,1]){c.save();c.scale(1,s);fn(s);c.restore()}
}
function gem(x,y,r,col=h){
 dot(x,y,r,full?light(x-r*.27,y-r*.32,r*1.44,milk,col,d,col):col,milk+'cc',1.33);
 if(full)oval(x-r*.27,y-r*.46,r*.35,r*.16,milk,null,0,-.6)
}
function eye(x,y,r,slit=false){
 dot(x,y,r*1.25,deep,p,2);
 dot(x,y,r,full?light(x,y+r*.34,r*1.44,h,p,d):h);
 const X=x+r*.17,Y=y+r*.17*gaze;
 oval(X,Y,r*(slit?.42:.75)*(1-intent*.18),r*.81,deep);
 dot(X-r*.24,Y-r*.4,r*.27,milk);
 if(full)dot(X+r*.24,Y+r*.38,r*.103,milk)
}
function body(x,y,w,r){
 const g=band(x,y-r,x,y+r,d,p,milk,p,d);
 oval(x,y,w,r,g,p,2.1);
 oval(x-w*.09,y,w*.86,r*.7,d+'78');
 if(full){
  for(let i=0;i<9;i++){
   const a=i*2.4+v*.24;
   dot(x+w*.68*cos(a),y+r*.61*sin(a),1.33+sin(v+i),h)
  }
  line(x-w*.87,y-r*.21,x-w*.54,y-r*1.09,x+w*.36,y-r*.79,milk+'be',2.4);
  line(x-w*.82,y+r*.26,x-w*.36,y+r*1.1,x+w*.18,y+r*.76,h+'b8',1.6)
 }
}
function seam(x,y,n,dx,dy,col){
 if(!full)return;
 for(let i=0;i<n;i++){
  const r=1.7+1.13*sin(v*.8+i*.85);
  dot(x+i*dx,y+i*dy,r,col);
  if(r>2.65)dot(x+i*dx-.37,y+i*dy-.58,1.32,milk)
 }
}
function mouth(x,w=13){
 const gap=2+9*bite+7*attack+4*intent+.7*sin(v);
 oval(x,0,w,gap,deep,p,1.8);
 if(full)line(x-w*.73,1,x-1,gap*.96,x+w*.54,1,h,1.8)
}
// Fins bend about their roots. One side folds against the body while
// banking and the other catches the water.
function vane(x,y,a,l,w,b=0,col=p){
 at(x,y,a,()=>{
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(.38*l,-w,.75*l,-w+b*.63,l,b);
  c.quadraticCurveTo(.58*l,w*1.24+b*.46,0,0);
  fill(full?band(0,0,l,b,d,col+'ba',h+'c5',milk+'b8'):col+'bc',col,2.4);
  line(0,0,.44*l,-w*.35,l,b,milk+'d2',full?1.5:2.6);
  if(full)for(let j=1;j<=4;j++){
   const u=.18+j*.12;
   line(l*(u-.14),b*u*u-w*.17,l*u,b*u*u,l*(u+.12),b*(u+.12)**2+w*(.49-.3*u),col,1.3)
  }
 })
}
function filament(x,y,u,o,X,Y,r=4,col=p){
 line(x,y,u,o,X,Y,col,full?2.6:3.8);
 if(full)line(x,y-1,u,o-1,X,Y-1,milk+'bd',.91);
 if(r)gem(X,Y,r)
}
function fork(x,y,len,spread){
 at(x,y,.33*sin(v-1.15)-turn*.42,()=>{
  mirror(s=>vane(0,0,PI-spread+.11*sin(v)*s,len,15,10*sin(v+1)+s*turn*9))
 })
}
function arm(x,y,a,l,w,col){
 at(x,y,a,()=>{
  oval(l/2,0,l*.6,w,band(0,-w,0,w,d,col,d),col,1.8);gem(l,0,w*.73)
 })
}
function hooks(x,y,length,width,grip){
 at(x,y,-.3-grip*.47,()=>{
  c.scale(length/60,width/28);
  path('M-8 0Q8 -31 65 -13Q45 -8 32 3L20 15Q-16 27 -8 0',band(0,-20,0,20,milk,p,d),p,2.8);
  path('M4 0Q26 -12 51 -11Q23 -9 9 12',h);
  at(6,7,grip*.59,()=>{
   path('M-4 1Q27 23 56 6L39 21L15 24Q-6 21 -4 1',d,p,2.7);
   path('M19 17L30 10L28 16L42 9L38 15',milk)
  })
 })
}
function tentacles(x,count,len,spread){
 for(let i=0;i<count;i++){
  const side=i/(count-1)*2-1,phi=v+i*1.31;
  const tip=x-len*(1-.28*side*side)+6*sin(phi);
  const dy=side*spread+sin(phi-1)*14-turn*26;
  c.beginPath();c.moveTo(x,side*spread*.61);
  c.bezierCurveTo(x-len*.45,side*spread*.86+21*sin(phi),x-len*.57,dy+17*cos(phi),tip,dy);
  fill(null,i%2?h:p,i%2?2.8:5);
  if(full||!(i%2))gem(tip,dy,i%2?2.7:5.2)
 }
}
function cockle(){
 mirror(s=>{
  vane(6,19,.76+beat*.56+turn*s*.21,81,28,15*beat);
  filament(21,13,68,53+17*beat,92,27+10*sin(v+.4)+s*turn*14,6)
 });
 at(42,0,PI,()=>{
  const span=1.29+.18*beat+.12*bite;
  for(let i=-5;i<=5;i++)at(0,0,span*i/5,()=>{
   const l=132-i*i*1.97;
   oval(l*.48,0,l*.52,l*.158,band(0,-20,0,22,d,p,'#ffebd2',p,d),p,2.6);
   line(l*.73,-12,l*.89,-1,l*.75,14,d+'ad',1.7);
   line(l*.63,-11,l*.79,0,l*.65,14,p,2);
   line(9,0,l*.74,-6,l-5,0,milk+'e7',1.8);
   if(full)for(let j=0;j<3;j++)dot(l-8-7*j,4,2-j*.4,h)
  })
 });
 dot(0,0,40,d+'aa',h,2);gem(0,0,31+2*beat+swallow*8,'#fff6ce');
 mirror(s=>eye(40,22+s*turn*3,10));
 mouth(49,8)
}
function hare(){
 fork(-57,0,63,.39);
 mirror(s=>{
  for(let i=0;i<3;i++)vane(5-i*21,35,1.83+i*.39+.19*sin(v-.5*i)+s*.17*turn,59-i*5,28,14*beat,h);
  at(29,25,.85+.39*beat+.17*turn*s+.42*attack,()=>{
   oval(32,0,52,16,band(0,-16,0,17,d,p,p,d),p,2);
   oval(40,0,36,8,h);
   line(10,1,38,-5,75,0,milk,2.2)
  })
 });
 body(-21,0,65,47+4*beat);
 for(let i=0;i<3;i++){
  const x=-57+17*i;
  line(x,-19,x-17,0,x,19,h,5);
  line(x+3,-17,x-11,0,x+3,17,milk,1.8)
 }
 oval(40,0,50,54,light(57,-21,85,milk,p,'#f1a1ca',d),p,2.3);
 mirror(()=>{eye(51,23,14);oval(32,33,9,4,h+'ca')});
 mouth(80,7)
}
function prawn(){
 const wag=24*sin(v-1.2)-18*turn;
 fork(-101,wag,46,.58);
 for(let i=5;i>=0;i--){
  const x=23-23*i,y=wag*i*i/25,r=39-i*4.6;
  mirror(s=>at(x,y*s+r*.61,1.7+.52*sin(v-i*.68)+turn*s*.22,()=>{
   arm(0,0,0,27,5,p);vane(26,0,.51+.37*cos(v-i*.68),26,8,7,h)
  }));
  oval(x,y,23,r,band(x,y-r,x,y+r,d,p,h,p,d),milk,1.6);
  if(full)dot(x,y,r*.18,milk)
 }
 mirror(s=>filament(58,19,112,99+turn*s*28,143,51+29*beat,3,h));
 body(54,0,43,37);
 mirror(()=>eye(66,20,12));mouth(90,10)
}
function parasol(){
 const spread=1-.13*beat-.22*intent;
 tentacles(0,7,146,74*spread);
 c.scale(1+.1*beat,spread);
 body(4,0,53,55);eye(14,0,22);
 path('M5 -102C142 -72 142 72 5 102Q-40 0 5 -102',band(1,-99,1,99,d,p,'#ffdaef',p,d),milk,2.1);
 for(let i=-3;i<=3;i++){
  const y=i*25;
  line(2,y,86-9*i*i,y*.77,104,0,i%2?d+'aa':p+'cb',4);
  oval(2,y,19,17,band(-14,0,19,0,h,p,d),milk,1.8);
  if(full)gem(34,y*.85,5)
 }
 mirror(()=>{line(19,89,75,62,91,0,milk+'ba',2);seam(23,81,8,7.7,-8.7,h)});
 gem(69,0,17+6*intent);mouth(97,8)
}
function crab(){
 mirror(s=>{
  for(let i=0;i<4;i++)at(-52+21*i,32,2.49-i*.41+.26*sin(v-i*.9)+turn*s*.22,()=>{
   arm(0,0,0,49,7,p);
   vane(49,0,1.05+.36*cos(v-i*.7),46,7,10)
  });
  const grip=bite+intent*.65+.13*beat;
  at(24,38,.81+.16*beat-grip*.41+turn*s*.26,()=>{
   arm(0,0,0,51,14,p);
   at(51,0,-.49,()=>hooks(0,0,72,36,grip))
  })
 });
 path('M63 0Q68 62 -25 74L-22 59L-58 64L-53 47Q-107 0 -53 -47L-58 -64L-22 -59L-25 -74Q68 -62 63 0',band(-83,0,58,0,d,p,h,p,d),p,2.4);
 mirror(()=>{
  for(let i=0;i<3;i++)line(-38+i*17,4,-11+i*14,28,-35+i*17,51,d+'8f',5);
  eye(42,26,15)
 });
 mouth(60,15);gem(-17,0,13)
}
function nautilus(){
 at(51,0,PI,()=>tentacles(0,8,84+attack*28,55+turn*13));
 body(54,0,37,55);
 mirror(()=>eye(70,23,14));mouth(87);
 at(-17,0,.13*beat-.27*turn,()=>{
  dot(0,0,87,light(-32,-27,121,milk,p,d),p,2.6);
  for(let i=0;i<19;i++)at(0,0,i*tau/19,()=>{
   path('M17 0Q66 -16 85 0Q78 11 67 11Q68 0 17 0',i%3?d+'ca':h+'d1');
   if(full)gem(72,16,3)
  });
  c.beginPath();
  for(let i=0;i<81;i++){
   const a=i*.187-1,r=4+i;
   c.lineTo(r*cos(a),r*sin(a))
  }
  fill(null,d,10);fill(null,milk,4);gem(0,0,16)
 })
}
function ray(){
 filament(-29,2,-79,41*beat,-147,-28*cos(v-.7)-turn*36,8,h);
 mirror(s=>{
  c.scale(1,1+.18*beat-.21*turn*s);
  path('M88 8Q53 62 -25 122Q-58 82 -97 76Q-50 44 -48 9Z',band(0,5,0,122,d,p,'#fff2be',d,p),p,3.1);
  for(let i=0;i<5;i++){
   const x=-95+i*17,y=76+i*5.6+i*i*1.25;
   line(-29+i*20,25,-62+i*23,45,x,y,i%2?d:milk,2.3)
  }
  seam(-57,66,10,10,-2,h);
  line(-52,65,-7,81,45,49,d,2);
  line(76,9,65,62,-24,121,h,4);gem(-26,101,6)
 });
 body(10,0,89,35);
 for(let i=0;i<4;i++){
  const x=14-i*14;
  line(x,-17,x-17,0,x,17,d,4.7);
  line(x-3,-17,x-19,0,x-3,17,milk,1.4)
 }
 mirror(()=>eye(62,18,12));mouth(93,10)
}
// Hinged sections share a travelling wave, delayed further at the tail.
function spine(n,step,w,bend,plate){
 let x=41,y=0;
 const nodes=[];
 for(let i=0;i<n;i++){
  const u=i/n,a=(.3+u*.74)*bend*sin(v-u*4.4)-turn*u*.66;
  nodes.push([x,y,a,w*(1-u*.78)]);
  x-=cos(a)*step;y-=sin(a)*step
 }
 fork(x,y,39,.43);
 for(let i=n-1;i>=0;i--){
  const [x,y,a,r]=nodes[i];at(x,y,a,()=>plate(r,i))
 }
}
function leech(){
 spine(10,17,29,.79,(r,i)=>{
  oval(0,0,18,r,band(0,-r,0,r,d,p,d),i%2?h:p,2.4);
  dot(-2,0,r*.44,deep,h,1.6)
 });
 mirror(s=>at(50,17,-intent*.24+turn*s*.11,()=>{
  path('M-32 -18Q-1 70 73 79L51 41L46 58Q16 45 33 6L81 2L43 -17Z',band(-8,0,31,74,d,p,h,d),h,2.5);
  line(-22,0,9,58,68,75,milk,1.8)
 }));
 body(58,0,36,38);
 mirror(()=>eye(73,19,10,true));mouth(93)
}
function bottle(){
 fork(-73,0,49,.71);
 mirror(s=>vane(19,32,1.38+.33*beat+turn*s*.26,57,19,14));
 path('M-72 -48Q-52 -78 14 -58C49 -50 31 -21 72 -21L99 -21L99 21L72 21C31 21 49 50 14 58Q-52 78 -72 48Q-94 0 -72 -48',band(0,-65,0,66,d,p+'99',d+'c6',p+'ac',d),p,3.1);
 line(-67,-41,-28,-65,22,-44,milk,4);
 line(-67,41,-28,65,22,44,h+'ce',2);
 seam(-57,37,8,9,.4,milk);
 for(let i=0;i<8;i++)gem(-28+35*cos(i*2.4+.2*v),37*sin(i*4+v*.29),4+(i%3)*3);
 at(80,0,.12*beat,()=>{arm(0,-25,PI/2,50,9,h);mouth(17,9)});
 mirror(()=>eye(35,23,11))
}
function shark(){
 fork(-76,0,71,.82);
 mirror(s=>{
  vane(2,20,2.29+.19*beat+turn*s*.32,94,22,-21);
  vane(-40,23,2.45-.26*beat,53,13,9,h)
 });
 path('M-57 -30L-87 -93Q-18 -72 10 -30',band(-75,-90,0,-21,p,d,h),p,2);
 line(-51,-42,-48,-65,-78,-85,h,2.2);
 path('M-101 -15C-39 -24 -12 -77 109 -26L125 0Q59 51 5 37L-95 15Z',band(0,-43,0,38,deep,d,p,milk),p,2.3);
 jaw(123,53,11+22*bite+12*intent);
 for(let j=0;j<4;j++)line(19-j*11,-21,9-j*11,-3,14-j*11,18,d,4);
 eye(56,-15,14,true);
 if(full)for(let i=0;i<10;i++)gem(33-9*i,-31+9*sin(1.1*i)+i,2+i%3)
}
function jaw(x,l,w){
 at(x,0,0,()=>{
  c.beginPath();c.moveTo(-l,0);c.lineTo(0,-w);c.lineTo(-6,0);c.lineTo(0,w);c.closePath();fill(deep,d);
  mirror(()=>{
   line(-l,0,-l*.43,w+5,0,w,p,5);
   for(let i=0;i<4;i++){
    const u=1-i/5;
    c.beginPath();c.moveTo(-l*(1-u),w*u);
    c.lineTo(-l*(1-u)-6,w*u-(11+7*bite)*u);
    c.lineTo(-l*(1-u)-9,w*u);fill(milk)
   }
  })
 })
}
function prism(x,y,a,l,w){
 at(x,y,a,()=>{
  c.beginPath();c.moveTo(0,-w);c.lineTo(l*.67,-w*.77);c.lineTo(l,0);c.lineTo(l*.65,w);c.lineTo(0,w);c.closePath();
  fill(band(0,-w,0,w,milk,p,d),p,2.7);
  c.beginPath();c.moveTo(0,w);c.lineTo(l*.65,0);c.lineTo(l,0);c.lineTo(.64*l,w);fill(h+'b5');
  line(3,0,l*.72,-2,l,0,milk,1.9)
 })
}
function star(){
 at(0,0,v*.21+turn*.45,()=>{
  for(let i=0;i<6;i++)at(0,0,i*tau/6,()=>{
   prism(18,0,.08*sin(v+i),88+10*beat,14);
   mirror(()=>{prism(45,5,.92+.29*beat,43,6);if(full)prism(69,4,.8,23,4)});
   gem(39,0,6,h)
  })
 });
 dot(0,0,31,light(-7,0,44,milk,p,d),milk,2);eye(6,0,18);mouth(29,7)
}
function koi(){
 at(-55,0,.36*sin(v-.8)-turn*.41,()=>{
  mirror(s=>{vane(0,0,2.5+.23*sin(v-.7)*s,91,30,14*beat);filament(-10,4,-67,13,-98,42+12*beat,3)});
 });
 mirror(s=>vane(36,24,1.88+.31*beat+.19*s*turn,70,22,9,h));
 body(11,0,83,43+3*beat);
 for(let i=0;i<5;i++)oval(-46+i*25,15*cos(i*2),13+i%2*6,9+i%3*4,h,null,0,i*.66);
 if(full)for(let i=0;i<10;i++)for(let j=-2;j<=2;j++){
  const y=j*10,x=i*10-47+(j%2)*5;
  line(x,y-5,x-9,y,x,y+5,milk+'aa',1.15)
 }
 mirror(s=>{
  eye(62,21,10);
  filament(76,8,101,48,49,66+beat*12+turn*s*9,2)
 });mouth(89,8)
}
function squid(){
 mirror(s=>{
  vane(-4,12,2.42+.13*beat+turn*s*.23,105,42,-10);
  filament(54,14,90,70,147+24*attack,48+turn*18+12*beat,6);
  prism(42,22,.43+.24*intent-.31*bite+turn*s*.11,87+attack*23,11)
 });
 prism(34,0,PI,152,46);
 for(let i=0;i<3;i++)mirror(()=>line(-64+i*25,-1,-46+i*25,11,-39+i*25,35,h,6));
 seam(-77,0,8,11,0,milk);
 body(37,0,40,43);mirror(()=>eye(54,21,15));mouth(74)
}
function ribbon(){
 spine(11,16,24,.77,(r,i)=>{
  mirror(s=>{
   const wing=sin(v-i*.7)*7+s*turn*6;
   vane(4,r*.68,2.27+wing*.017,r*1.81+10,15,wing,i%3?p:h)
  });
  oval(0,0,18,r,band(0,-r,0,r,p,d,h,d,p),p,1.6);
  gem(0,0,3+i%2,h)
 });
 body(61,0,49,29);
 mirror(s=>{filament(73,14,6,68,-51,57+24*beat+turn*s*22,4,h);eye(74,15,9,true)});
 mouth(103)
}
function turtle(){
 mirror(s=>{
  for(let i=0;i<2;i++)vane(18-i*76,29,1.65+i*.84+.42*sin(v-i*1.3)+turn*s*.24,84-i*27,25,21*beat,h)
 });
 body(67,0,45,33);mouth(105);mirror(()=>eye(83,17,10));
 oval(-15,0,82,77,light(-34,-31,94,milk,d,deep),p,3);
 at(-15,0,.11*beat-.14*turn,()=>{
  for(let i=0;i<6;i++)at(0,0,i*tau/6,()=>prism(27,0,0,53,21));
  for(let i=0;i<6;i++)at(0,0,(i+.5)*tau/6,()=>{
   prism(41,0,0,31,10);gem(53,0,5,p)
  });
  for(let i=0;i<6;i++)at(0,0,i*tau/6,()=>{
   path('M0 0L26 -15L26 15Z',i%2?p:d,h,1.4)
  });gem(0,0,13)
 })
}
function hopper(){
 mirror(s=>{
  at(7,24,2.4+.39*beat+.18*s*turn,()=>{
   arm(0,0,0,68,14,p);
   at(68,0,1.54+.72*beat,()=>{arm(0,0,0,58,5,h);vane(58,0,-1,27,9,5)})
  });
  for(let i=0;i<2;i++)at(33-i*21,19,.84+.72*i+.37*cos(v-i),()=>{
   arm(0,0,0,48,6,p);vane(48,0,.81,33,6,8)
  });
  filament(63,9,119,3,134,43+24*beat+turn*s*18,4,h)
 });
 for(let i=4;i>=0;i--)body(-8-17*i,0,31-i*2,38-i*5);
 body(44,0,44,39);mirror(()=>eye(63,22,15));mouth(86,8)
}
function orchid(){
 at(0,0,.16*sin(v)-turn*.29,()=>{
  for(let i=0;i<9;i++)at(0,0,i*tau/9,()=>{
   c.scale(.9+.14*beat-.18*intent,1+.18*cos(v+i));
   path('M19 0Q39 -40 91 -23L120 0Q92 41 41 19Z',band(28,0,117,0,d,p,h,p),p,2.5);
   path('M39 0Q73 -13 107 -5Q79 13 39 0',d+'bc');
   line(32,0,68,-13,108,-4,h,2.1);
   gem(87,0,6);
   filament(43,12,71,29,88,36+11*sin(v-i),4,h)
  })
 });
 dot(0,0,49,light(-11,-9,60,milk,h,p,d),h,2.1);
 eye(11,0,24,true);mouth(44,9)
}
function slug(){
 spine(9,17,39,.28,(r,i)=>{
  mirror(s=>{
   const a=1.58+.25*cos(v-.66*i)+turn*s*.22;
   vane(2,r*.6,a,r*(1.13+i%3*.5),10,13*sin(v-i),i%2?p:h)
  });
  oval(0,0,21,r,d,p,2);
  for(let j=-1;j<=1;j++)gem(j*6,j*r*.63,4+j*.7,i%2?h:p)
 });
 body(60,0,39,44);mouth(95,8);
 mirror(s=>{
  vane(72,17,.77+.25*beat+.2*turn*s,69,13,6,h);eye(72,22,10)
 })
}
function viper(){
 fork(-75,0,61,.42);
 mirror(s=>{
  for(let j=0;j<3;j++)prism(34-j*32,35,1.98+.22*j+.23*beat+turn*s*.12,65-j*7,13);
 });
 path('M113 -34L21 -71L-42 -59L-93 -22L-93 22L-42 59L21 71L113 34Z',band(-91,0,100,0,p,deep,d,deep,p),p,3);
 for(let i=0;i<4;i++)mirror(()=>{
  at(-16*i,0,0,()=>path('M-63 0L-35 43L-13 55L-30 21L-26 13L-49 5',band(-53,0,-12,37,d,deep,d),p,1.7))
 });
 mirror(()=>{eye(34,37,14,true);line(-2,29,18,67,67,52,h,5)});
 mirror(()=>seam(-1,4,7,13,4.4,p));
 jaw(115,80,27+16*attack+22*bite+9*intent+2*beat);
 gem(5,0,12)
}
function dragon(){
 spine(9,19,34,.68,(r,i)=>{
  mirror(s=>vane(3,r*.5,2.52+.34*beat+s*turn*.18,47-i*2,14,6,i%2?h:p));
  oval(0,0,22,r,band(0,-r,0,r,p,d,h,d,p),p,2);gem(4,0,6)
 });
 mirror(s=>{
  at(13,20,.2*beat+turn*s*.12+.29*intent,()=>{
   path('M18 4Q34 76 -17 110Q-14 56 -59 91Q-42 54 -98 66L-46 15',band(0,8,0,110,d,h,p,h),p,2.4);
   for(let i=0;i<3;i++)line(14,8,16-15*i,46,-20-39*i,109-21*i,milk,1.9)
  });
  filament(90,13,139,62,42,106+16*beat+turn*s*12,5,h);
  at(55,15,2.48+.16*beat,()=>{
   vane(0,0,0,97,11,-4);vane(39,0,-.79,42,6,9,h)
  })
 });
 body(59,0,53,38);
 mirror(()=>eye(64,20,12,true));jaw(124,46,9+13*bite+5*intent+7*attack);gem(24,0,10)
}
const painters=[cockle,hare,prawn,parasol,crab,nautilus,ray,leech,bottle,shark,star,koi,squid,ribbon,turtle,hopper,orchid,slug,viper,dragon];
entries.forEach(([name,base,trait,gait,style,cadence,bank,reach,primary,ink,accent,note],i)=>{
 const profile=Object.freeze({gait,style,cadence,turn:bank,reach,note:Object.freeze(note)});
 registry[i+101]={name,base,trait,color:'#'+primary,profile,draw(ctx,r,t,o={}){
  if(!(r>0))return;
  c=ctx;p='#'+primary;d='#'+ink;h='#'+accent;
  full=r>23&&o.detail!==false;
  v=o.phase??(t*3.47*cadence+(o.seed||0));
  beat=sin(v);
  turn=.46*(o.turn||0)+.54*(o.lag??o.turn??0);
  bite=min(1,o.bite||0);attack=o.lunge||0;intent=o.charge||0;
  swallow=sin(PI*(o.gulp||0));gaze=o.aim||0;
  const hurt=min(1,o.hurt||0);
  const contraction=(['bell','jet','hop'].includes(gait)?.063:.022)*beat;
  c.save();
  c.scale(r*.01,r*.01);c.lineJoin=c.lineCap='round';
  c.rotate(.038*cos(v)+.055*turn+.09*hurt*sin(t*46));
  c.scale(1+contraction+.08*attack-.09*intent-.12*hurt,1-contraction+.11*swallow+.06*bite);
  if(full)dot(0,0,143,light(0,0,143,p+'70',d+'45',p+'00'));
  painters[i]();
  if(hurt||swallow>.06){
   c.globalAlpha*=max(hurt,.45*swallow);
   if(hurt)dot(4,0,102,light(4,0,102,milk,milk+'b9',p+'00'));
   else {const x=44-75*o.gulp;dot(x,0,40,light(x,0,40,milk,h,d+'00'))}
  }
  c.restore()
 }}
});
})();
