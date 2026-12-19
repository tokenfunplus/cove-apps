"use strict"
const itemNames=()=>words('茶桌|猫窝|石灯笼|风铃|太鼓|温泉|樱树|稻草人|团子摊|添水|鲤鱼旗|鸟居','茶卓|猫ベッド|石灯|風鈴|太鼓|温泉|桜|かかし|団子|ししおどし|鯉のぼり|鳥居','Tea|Bed|Lamp|Bells|Drum|Bath|Cherry|Straw|Dango|Fountain|Koi|Gate')
let yardTimer,pet=0,moving=-1,live=[],snapshot=null
const loc=(x,y)=>'left:'+x+'%;top:'+y+'%;z-index:'+Math.floor(y)
function yard(shot=null){
 clearInterval(yardTimer);moving=-1;snapshot=shot
 let g=S.home,season=shot?.season??g.season
 const placed=shot?.placed||g.placed
 if(!g.friends.includes(pet))pet=g.friends[0]
 live=shot?.live||g.friends.map((id,j)=>({id,x:16+(j%5)*15+Math.random()*6,y:58+Math.random()*24-(j>=5?18:0)}))
 let seasons=words('春|夏|秋|冬','春|夏|秋|冬','Spring|Summer|Fall|Winter')
 const field='<div class="lawn weather'+season+'" id="lawn"><div class="backyard" '+scenePic('garden')+'></div>'+Array.from({length:28},(_,i)=>'<i class="leaf" style="left:'+((i*67)%100)+'%;animation-delay:-'+(i*.79)+'s;animation-duration:'+(5+i%8)+'s"></i>').join('')+
 Object.keys(placed).map(i=>'<button class="furn fno'+i+'" data-a="thing:'+i+'" style="'+loc(...placed[i])+'"><img src="'+artURL('dec'+i+'.webp')+'"></button>').join('')+
 live.map(({id,x,y})=>'<button class="pal '+(id===pet?'chosen':'')+'" style="'+loc(x,y)+'" id="pal'+id+'" data-a="pal:'+id+'">'+face(id,'buddy')+'<span></span></button>').join('')+'</div>'
 panel('yard',courtyard()+'　'+seasons[season]+'　'+coins(S.gold),field+(shot?btn('yard',tr('回到庭院','庭へ','Return')):'<div id="yardTools"></div>'),false,true)
 veil.firstChild.classList.add('wide')
 if(!shot){
 yardTools();yardTimer=setInterval(roam,1950)
 $('#lawn').onclick=e=>{
 if(moving<0)return
 e.stopPropagation()
 const box=$('#lawn').getBoundingClientRect()
 g.placed[moving]=[Math.min(93,Math.max(7,100*(e.clientX-box.left)/box.width)),Math.min(92,Math.max(33,100*(e.clientY-box.top)/box.height))]
 save();bell();yard()
 }
 }
}
function yardTools(){
 const g=S.home
 const button=(a,l)=>btn(a,l,'small')
 $('#yardTools').innerHTML='<div class="actions"><b>'+nm(pet)+'　♥ '+(g.fond[pet]||0)+'</b>'+button('cuddle',tr('摸摸','なでる','Pet'))+btn('feed',tr('团子','団子','Feed')+' ×'+g.food,'primary',!g.food)+button('friend',tr('住客','仲間','Guests'))+button('decor',tr('布置','家具','Decor'))+button('season',tr('换季','季節','Season'))+button('pic',tr('拍照','撮影','Snap'))+button('album',tr('相册','写真','Album'))+'</div><div class="center"><small>'+tr('点家具或池边，派伙伴互动。每 5 颗爱心增加 1 羁绊。','家具を選ぶと仲間が遊ぶ。ハート 5 つで絆 +1。','Tap furniture to play. Every 5 hearts add a bond.')+'</small>　'+button('pond',tr('池塘','池','Pond'))+'</div>'
}
function emote(id,msg,pose='j',ms=1550){
 const el=$('#pal'+id)
 if(!el)return
 let img=el.querySelector('img')
 el.querySelector('span').textContent=msg
 if(!evolved(id))img.src=artURL(pose+id+'.webp')
 el.classList.add('happy')
 clearTimeout(el.revert)
 el.revert=setTimeout(()=>{el.classList.remove('happy');el.querySelector('span').textContent='';if(!evolved(id))img.src=artURL('s'+id+'.webp')},ms)
}
function stroll(o,x,y,then){
 const a=$('#pal'+o.id)
 if(!a)return
 o.x=x;o.y=y
 a.style.cssText=loc(x,y)
 a.classList.add('walking');clearTimeout(a.stop)
 a.stop=setTimeout(()=>{if(!a.isConnected)return;a.classList.remove('walking');then?.()},S.motion?1330:0)
}
function visit(id,i){
 const g=S.home,spot=i===12?[77,37]:g.placed[i]
 if(!spot)return
 const [x,y]=spot
 const o=live.find(p=>p.id===id)
 stroll(o,x,i===5||i===12?y:y+3,()=>{
 const messages=['♨','Zzz','✧','♫','♪ ♫','♨','❀','!','● ● ●','≈','♥','✦','◯ ≈']
 emote(id,messages[i],i===1||i===5?'i':'j')
 if(i===4){note(43,.45,.27);note(41,.5,.32,.23);live.filter(p=>p.id!==id).forEach(p=>emote(p.id,'!','l'))}
 if(i===3)bell()
 if(i===0&&live.length>1){let other=live.find(a=>a.id!==id);stroll(other,x>75?x-10:x+10,y+4,()=>emote(other.id,'♥'))}
 if(i===12||i===5){
 const a=$('#pal'+id);a.classList.add('bath');setTimeout(()=>a.classList.remove('bath'),1900)
 }
 })
}
function roam(){
 if(opened!=='yard'||snapshot||!$('#lawn')){clearInterval(yardTimer);return}
 if(!S.motion||moving>=0||document.hidden)return
 let o=live[Math.floor(Math.random()*live.length)]
 if($('#pal'+o.id)?.matches('.walking,.happy'))return
 let fav=({0:0,1:1,2:3,5:4,6:12,12:5,13:12})[o.id]
 if(o.id===2&&live.length>1&&Math.random()<.42){
 let other=live.find(a=>a.id!==2);stroll(o,other.x+6,other.y-2,()=>{emote(2,'☂');emote(other.id,'♥')})
 }else if(Math.random()>.44)visit(o.id,(S.home.placed[fav]||fav===12)?fav:+shuffle(Object.keys(S.home.placed))[0])
 else stroll(o,10+Math.random()*80,43+Math.random()*45,()=>emote(o.id,'','l',620))
}
function gardenAct(k,i){
 let g=S.home
 switch(k){
 case 'yard':return yard()
 case 'season':g.season=(g.season+1)%4;save();return yard()
 case 'pal':if(snapshot)return;pet=i;$('#lawn .chosen')?.classList.remove('chosen');$('#pal'+i).classList.add('chosen');emote(i,temper(i).split(' ·')[0],'l');return yardTools()
 case 'thing':case 'pond':if(!snapshot)visit(pet,k==='pond'?12:i);return
 case 'feed':case 'cuddle':{
 if(k==='feed'&&!g.food)return
 let add=k==='feed'?(nature(pet)===0?5:3):1
 if(k==='feed')g.food--
 else if(g.touch[pet]===g.laps)add=0
 else g.touch[pet]=g.laps
 let v=g.fond[pet]||0;g.fond[pet]=v+add
 if(Math.floor(v/5)<Math.floor((v+add)/5)){S.bond[pet]=(S.bond[pet]||0)+1;tip(tr('羁绊 +1','絆 +1','Bond +1'))}
 emote(pet,add?'♥ +'+add:'♥');bell();save();return yardTools()
 }
 case 'friend':return panel('guests',tr('庭院住客','住人','Guests')+' '+g.friends.length+'/8','<div class="grid">'+S.owned.map(id=>'<button class="tile" data-a="togglepet:'+id+'">'+face(id)+nm(id)+(g.friends.includes(id)?' ✓':'')+'</button>').join('')+'</div>'+btn('yard',courtyard()))
 case 'togglepet':if(g.friends.includes(i)){if(g.friends.length>1)g.friends=g.friends.filter(x=>x!==i)}else if(g.friends.length<8)g.friends.push(i);else return tip(tr('先让一位住客休息','一人休ませて','Remove one first'));save();return gardenAct('friend')
 case 'decor':return panel('store',courtyard()+'　'+coins(S.gold),'<div class="grid">'+itemNames().map((name,id)=>'<button class="tile" data-a="purchase:'+id+'" '+(!g.placed[id]&&S.gold<18?'disabled':'')+'><img src="'+artURL('dec'+id+'.webp')+'">'+name+'　'+(g.placed[id]?tr('移动','移動','Move'):coins(18))+'</button>').join('')+'</div>'+btn('yard',courtyard()))
 case 'purchase':if(!g.placed[i]){if(S.gold<18)return;S.gold-=18;g.placed[i]=[45,55];save()}yard();moving=i;$('#yardTools').innerHTML='<div class="actions">'+itemNames()[i]+' · '+tr('点草地放置','庭をタップ','Tap the lawn to place')+btn('yard',tr('完成','完了','Done'))+'</div>';return
 case 'pic':g.shots.unshift(JSON.parse(JSON.stringify({live,placed:g.placed,season:g.season})));g.shots=g.shots.slice(0,8);save();bell();tip(tr('已收入庭院相册 · 最近 8 张','庭の写真を保存','Scene saved · last 8'));return
 case 'album':panel('album',tr('庭院相册','庭の写真','Garden album'),'<div class="actions">'+g.shots.map((v,id)=>btn('moment:'+id,'#'+(id+1)+' '+v.live.map(p=>nm(p.id)).join(' · '))).join('')+btn('yard',courtyard())+'</div>');return
 case 'moment':return yard(g.shots[i])
 }
}
