"use strict"
const way=[[9,66],[21,44],[32,65],[43,35],[55,58],[68,30],[80,60],[92,37]]
const titleMap=()=>tr('夜行绘卷','夜の絵巻','Night map')
const courtyard=()=>tr('妖怪庭院','妖怪の庭','Garden')
const scenePic=file=>'style="background-image:url('+artURL(file+'.webp')+')"'
function walkMap(){
 let r=S.run,go=r.phase==='rest'&&r.picked&&!deciding(r)
 let a=way[r.n-1],b=way[r.n]||a
 let xy=(u,v)=>'style="left:'+u+'%;top:'+v+'%"'
 let n=r.n
 if(go&&!r.visits[n]){r.visits[n]={deck:shuffle([...Array(24).keys()].filter(k=>!S.home.stories.slice(-10).includes(k))).slice(0,2)};save()}
 let stop=r.visits[n],road=go&&stop.done
 let marks=way.map(([x,y],i)=>'<button class="dot '+(i+1===n?'here':i<n?'passed':'')+'" '+xy(x,y)+' data-a="focus:'+i+'">'+(i<n-1?'✓':i+1)+'<span>'+place(i+1)+'</span></button>').join('')
 let path=way.map(a=>a.join(',')).join(' ')
 let body='<div class="land" '+scenePic('atlas')+'><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+path+'" fill="none" stroke="#251528" stroke-width="1.6"/><polyline points="'+path+'" fill="none" stroke="#ffdfa0" stroke-width=".6" stroke-dasharray="1 .65"/></svg>'+marks+'<div class="walkers" '+xy(a[0],a[1]-10)+'>'+r.p.map(a=>face(a.id)).join('')+'</div>'
 if(go&&!road)body+=stop.deck.map((k,i)=>'<button class="detour" '+xy((a[0]+b[0])/2,i?81:13)+' data-a="detour:'+i+'">✦ '+eventNames()[k]+'</button>').join('')
 body+='</div>'
 if(go&&!road)body+='<p class="center">'+tr('先探访一处奇遇，或直达下一站。','寄り道を一つ選ぶか、次の駅へ。','Take one detour or head straight on.')+'</p><div class="actions">'+btn('skiproad',tr('直达','直行','Skip'))+'</div>'
 else if(go)body+='<div class="actions">'+btn('road:0',tr('灯路','灯りの道','Lantern')+' · '+place(n+1),'primary')+btn('road:1',tr('险路 · 额外金币与星砂','険路 · 報酬増','Wild · more loot'))+([3,5,7].includes(n)&&!r.watcher?btn('nighttrain',tr('隐藏站 · 午夜列车','隠し駅・夜行列車','Secret · midnight train'),'danger'):'')+'</div>'
 else body+='<p class="center">'+tr('战后选择御守，再沿路线探索。点地标查看情报。','戦闘後にお守りを選び探索。駅をタップ。','Pick a charm after battle to travel. Tap a stop for intel.')+'</p>'
 panel('walk',titleMap(),body+'<div class="actions">'+btn('yard',courtyard())+btn('oldmap',tr('队伍与御守','仲間とお守り','Party & charms'))+btn('pairs',tr('组合技','合奏','Duets'))+'</div>')
}
function eventNames(){return words('无人团子摊|迷路的孩子|瓶中信|旧扭蛋机|许愿绘马|落水风铃|竹林茶席|山神的小径|野猫集市|河童的菜园|纸鸢挂树|冰下锦鲤|雨伞铺|深夜鼓声|狐面夜市|金色邮筒|山寺钟声|蒲公英丘|破旧神龛|温泉蛋|萤火河|猫又画铺|月见石|雪中足迹','団子|迷子|瓶の手紙|ガチャ|絵馬|風鈴|茶会|山道|猫の市|畑|凧|錦鯉|傘屋|太鼓|狐面|郵便|鐘|丘|祠|温泉卵|蛍|絵師|月の石|足跡','Dango|Lost spirit|Bottle mail|Old gacha|Wish plaque|Chime|Tea party|Mountain|Cat market|Cucumbers|Kite|Koi|Umbrellas|Drums|Fox masks|Mail box|Temple|Wish hill|Shrine|Hot egg|Fireflies|Painter|Moon rock|Footsteps')}
const eventTypes=[[0,5],[2,1],[3,4],[6,7],[8,9],[4,5],[0,1],[3,10],[6,11],[0,8],[2,10],[5,9],[8,6],[4,10],[11,1],[2,7],[9,4],[3,5],[8,2],[0,9],[11,3],[7,6],[10,9],[1,2]]
function giftNames(){
 return words('带走点心 ×3|全队治疗 3|护送入队 · 12 金币|寻宝 +13 金币|蓄满合奏|星砂 +2|扭蛋 · 18 金币|获得异色|水御守 · 格挡 +1|下战灵力全满|下战首击 +4|新家具 · 15 金币','おやつ ×3|全員回復 3|仲間に · 12 銭|13 銭|星満タン|星砂 +2|ガチャ 18 銭|色違い|水守 防御 +1|霊力満タン|初撃 +4|家具 15 銭','3 snacks|Heal all 3|Recruit · 12 coins|Find 13 coins|Fill Duet|2 stardust|Gacha · 18 coins|Rare style|Water charm +1 guard|Fill spirit|First hit +4|Furniture · 15 coins')
}
function encounter(i){
 let r=S.run,z=r.visits[r.n],k=z.deck[i]
 z.choice=i;save()
 const titles=words('摊上压着一张字条，写着「留一串给明天」。|一只小妖怪在路牌前转圈。|潮水冲来一张寻宝图。|机器里只剩最后一个彩球。|谁在木牌上写下了你的名字？|铃声从石缝里传来。|茶已沏好，主人却不见了。|两串脚印在树下分开。|橘猫摊主朝你眨眼。|新鲜黄瓜上还挂着露水。|树顶传来求救声。|冰面倒映出另一轮月。|屋檐下挂着一把蓝伞。|跟上远方传来的节拍。|狐狸摊主愿意交换面具。|一封写给未来的信正在等你。|钟声落下，万籁俱静。|风里飘来一粒发光的种子。|有人在神龛前留下贡品。|泉眼冒出圆圆的泡泡。|萤火虫照亮了一条暗渠。|画师为你留了两种颜色。|石头被月光一分为二。|一串足迹通向林间。','','')
 panel('event',eventNames()[k],'<div class="vignette" '+scenePic(area(r.n))+'>'+face(6+k%30)+'</div><p class="center">'+(S.lang===0?titles[k]:tr('','旅人に贈り物が二つ。ひとつ選ぼう。','A traveler offers you two gifts. Choose one.'))+'</p><div class="actions">'+eventTypes[k].map((type,j)=>btn('giftroad:'+j,giftNames()[type],j?'':'primary',S.gold<({2:12,6:18,11:15}[type]||0))).join('')+'</div>'+btn('skiproad',tr('告别','別れる','Leave')),true,false)
}
function eventResolve(j){
 const r=S.run,z=r.visits[r.n]
 if(z.done)return
 if(j>=0){
 const k=z.deck[z.choice],type=eventTypes[k][j]
 let g=S.home,add=r.p.some(a=>nature(a.id)===4)?5:0,price={2:12,6:18,11:15}[type]||0
 if(S.gold<price)return
 S.gold+=add-price;g.stories.push(k)
 const target=shuffle([...Array(36).keys()].filter(t=>!S.owned.includes(t)))[0]
 let desc=giftNames()[type]
 switch(type){
 case 0:g.food+=3;break
 case 1:recover(3);break
 case 2:case 6:if(target!==undefined){gain(target);desc=nm(target)}else S.stars+=5;break
 case 3:S.gold+=13;break
 case 4:r.spark=3;break
 case 5:S.stars+=2;break
 case 7:rewardStyle(r.p[0].id,1);desc+=' · '+nm(r.p[0].id);break
 case 8:grow(6);r.water=true;break
 case 9:r.energy=5;break
 case 10:r.first=true;break
 case 11:let id=[...Array(12).keys()].find(a=>!g.placed[a]);if(id!=null)g.placed[id]=[31+id%5*10,46+Math.floor(id/5)*13];else S.gold+=28
 }
 tip(desc+(add?' +5':''))
 }
 z.done=true;save();bell();walkMap()
}
async function onRoad(k,i){
 let r=S.run,z=r.visits[r.n]
 switch(k){
 case 'oldmap':return mapPanel()
 case 'focus':return tip(place(i+1)+' · '+waves[i].map(nm).join(' / ')+(boss(i+1)?' ★':''))
 case 'detour':return encounter(i)
 case 'giftroad':return eventResolve(i)
 case 'skiproad':return eventResolve(-1)
 case 'nighttrain':case 'road':
 if(r.phase!=='rest'||!r.picked||!z.done)return
 locked=true
 if(S.motion){
 const node=$('.walkers'),pt=way[r.n]
 node.style.left=pt[0]+'%';node.style.top=(pt[1]-10)+'%';bell();await delay(850)
 }
 if(k==='nighttrain'){
 r.beforeTrain=JSON.stringify(r)
 r.phase='fight';r.secret=true;r.e=[{id:3,hp:10+r.n*2,max:10+r.n*2,big:true},{id:16,hp:7,max:7}]
 Object.assign(r,{turn:0,active:2,used:[],target:0,rotated:false,lastGuard:false,energy:5,echo:null,risk:false,awake:false})
 }else begin(!!i)
 locked=false;dismiss();save();return render()
 }
}
function trainReturn(won){
 const r=S.run,savepoint=JSON.parse(r.beforeTrain)
 savepoint.watcher=true;S.run=savepoint
 if(won){S.stars+=5;S.gold+=45;savepoint.spark=3;rewardStyle(savepoint.p[0].id,3)}
 save();render();tip(won?tr('午夜站 · 45 金币、5 星砂、祭典装','夜行列車 · 45 銭、星砂 5、祭り','Midnight · 45 coins, 5 dust, festival style'):tr('末班车驶离了','列車が出発した','The train departed.'))
}
