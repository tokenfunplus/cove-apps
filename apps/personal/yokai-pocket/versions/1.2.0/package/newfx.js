"use strict"
let pairMode=null
function elementsText(){
 return tr('灵术属性 · 火留下两次灼伤，水使敌人潮湿，雷击潮湿敌人可群攻，风追击，灵封印残血。雷鸣坂视为潮湿。设置可开精准防御，重合时再点一次。','火でやけど、水で濡れ、雷は濡れた敵から全体へ。風は追撃、霊は瀕死を封じる。雷鳴坂は常に雨。','Spells burn, soak, chain lightning on wet targets, follow up with wind or seal low HP foes. Storm Hill is wet. Enable timed guard to tap when rings meet.')
}
function pose(a,p,state){
 if(!a?.isConnected)return
 let id=+a.dataset.spirit,el=a.querySelector('.act')
 if(!el)return
 const src=artURL(a.dataset.eye?'eye.webp':evolved(id)&&p!=='p'&&!a.closest('.enemy')?'ev'+evoIds.indexOf(id)+'.webp':p+id+'.webp')
 if(el.getAttribute('src')!==src)el.src=src
 if(state)a.classList.add(state)
}
const preloaded=new Map()
function decorate(){
 let r=S.run
 for(const a of party.querySelectorAll('.body')){
 let id=+a.dataset.spirit
 a.insertAdjacentHTML('beforeend','<img class="sprite act" alt="">')
 for(const frame of ['l','h','j','r']){
 const key=frame+id
 if(!preloaded.has(key)){let img=new Image();img.src=artURL(key+'.webp');preloaded.set(key,img)}
 }
 if(demo===null&&r.secret&&a.parentNode.id==='e0'){
 a.dataset.eye='1';a.querySelector('.f0').src='eye.webp';a.parentNode.title=tr('百目鬼','百目鬼','Hundred Eyes')
 }else if(!a.closest('.enemy')){
 a.classList.add('dye'+costume(id))
 if(evolved(id)){a.querySelector('.f0').src=artURL('ev'+evoIds.indexOf(id)+'.webp');a.style.setProperty('--flip',1)}
 }
 if(demo===null&&a.closest('.enemy')){
 let u=r.e[+a.parentNode.id.slice(1)]
 if(u.wet||u.burn)a.parentNode.insertAdjacentHTML('beforeend','<b class="condition">'+(u.wet?'≋ '+u.wet:'')+(u.burn?' ✹ '+u.burn:'')+'</b>')
 }
 }
 if(!r.secret&&r.n===3&&r.e[0].hp&&demo===null&&r.turn%3===1){
 const node=actor('e',0)
 node.insertAdjacentHTML('beforeend','<span class="seal">✦</span>')
 let ghost=node.cloneNode(true);ghost.removeAttribute('id');ghost.querySelector('.seal').remove()
 ghost.className='fighter enemy illusion';ghost.dataset.a='illusion';ghost.style.left=r.turn%2?'55%':'70%'
 if(r.turn%2===0)node.style.left='55%'
 party.appendChild(ghost)
 }
}
function cycle(a,blink,amp,asleep){
 if(locked||!S.motion){a.classList.remove('blink','curious');return}
 let id=+a.dataset.spirit
 let action=asleep?'i':amp>.83?'j':amp>.25?'l':blink>3.75&&blink<4.56?'r':blink<.37?'l':null
 a.classList.toggle('curious',!!action)
 if(action)pose(a,action)
}
async function salute(r){
 if(!S.motion||r.phase==='fight')return
 let lose=r.phase==='loss'||r.phase==='trainlost'
 for(let j=0;j<3;j++){
 const a=bodyAt(j);if(!a)continue
 pose(a,lose?'h':'j','celebrate')
 a.animate([{translate:'0 0'},{translate:'0 '+(lose?1:-2.7)+'cqw'},{translate:'0 0'}],{delay:j*52,duration:350})
 }
 await delay(480)
}
async function pairCast(idx,a,b,targets){
 const [id1,id2]=[a,b].map(x=>+bodyAt(x).dataset.spirit)
 let n=document.createElement('div');n.className='chorus';n.innerHTML=face(id1,'','l')+'<span>'+comboName(idx)+'</span>'+face(id2,'','l')
 world.appendChild(n);rainCombo(idx)
 const gold=tones[id1],aqua=tones[id2]
 note(68,.55,.16);note(75,.61,.16,.11);note(80,.72,.15,.22)
 burst(a,gold,24);burst(b,aqua,24);bolt(a,b,gold,260);bolt(b,a,aqua,260)
 await delay(260)
 energyFx(id2,b,targets,true,845,true)
 await delay(295)
 for(let dst of targets){bolt(a,dst,gold,260);bolt(b,dst,aqua,260)}
 if([0,7,8,11].includes(idx))for(let j=0;j<3;j++)burst(j,'#97ff9d',32)
 if([2,4,10].includes(idx))world.animate([{filter:'none'},{filter:'brightness(1.35) saturate(1.45)'},{filter:'none'}],{duration:450})
 setTimeout(()=>n.remove(),1050)
}
function pairPreview(i){
 pairMode=i;let [a,b]=pairs[i];perform(a)
 party.insertAdjacentHTML('beforeend','<div id="p1" class="fighter" style="--x:19%;--foot:34%;--w:18cqw;--h:18cqw">'+spriteSet(b,false)+'</div>')
 actors[1]=bodyAt(1);actors[1].insertAdjacentHTML('beforeend','<img class="sprite act" alt="">')
 head.innerHTML='<div class="previewName">'+nm(a)+' × '+nm(b)+'　'+comboEffect(i)+'</div>'
 deck.innerHTML='<div class="barDemo">'+btn('repeatDuo',comboName(i),'primary')+btn('finish',tr('返回','戻る','Back'))+'</div>'
 return duoAgain()
}
async function duoAgain(){
 locked=true
 try{await pairCast(pairMode,2,1,[3]);energyFx(demo,2,[3],true,920,true);await delay(670);burst(3,'#ffe688',50);await delay(450)}finally{locked=false}
}
function rainCombo(i){
 const layer=document.createElement('canvas')
 layer.width=1120;layer.height=Math.round(layer.width*H/W)
 layer.style='position:absolute;inset:0;pointer-events:none;z-index:3;width:100%;height:100%'
 world.append(layer)
 const ctx=layer.getContext('2d'),start=performance.now(),[a,b]=pairs[i]
 function draw(time){
 let t=(time-start)/1600
 if(t>1){layer.remove();return}
 let h=layer.height
 ctx.clearRect(0,0,1120,h);ctx.globalAlpha=Math.sin(t*PI)
 for(let k=0;k<36;k++){
 const z=(t*1.3+k*.37)%1,ang=k*2.4+t*6
 let x=100+(k*79)%908,y=h*(.18+.57*z)
 if([1,5,6,9].includes(i)){x=140+800*z;y=h*(.47+.17*Math.sin(z*6+i)+.12*Math.sin(k*2.4))}
 if([4,7,10].includes(i)){x=610+410*Math.cos(ang)*(1-t*.6);y=h*(.44+.25*Math.sin(ang))}
 if([2,8].includes(i)){x=1100*z;y=h*(.62+.14*Math.cos(9*z+k%2+t*9))}
 if(i===3&&k%2)y=h-y
 sign(ctx,k%2?a:b,x,y,5+10*Math.sin(z*PI),ang,.8)
 }
 if(i===0||i===11){
 ctx.strokeStyle='#95ffed';ctx.lineWidth=3
 for(let j=0;j<3;j++){
 ctx.beginPath();ctx.arc(spots[j][0]*11.2,h*.59,65+12*Math.cos(t*8),PI,PI*2);ctx.stroke()
 }}
 requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
