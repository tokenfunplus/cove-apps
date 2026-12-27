'use strict'
let browsing=null
const statuses=()=>T(['Ready','Laundry','Stored'],['可穿','待洗','已收纳'],['使用可','洗濯中','収納中'])
const countWears=id=>Object.values(S.log).filter(ids=>ids.includes(id)).length
function drawer(i=-1,query=null){
 const category=i>=0?categories()[i]:T('Wardrobe','我的衣橱','クローゼット')
 slot=i
 browsing={i,q:'',kind:0,temp:0,style:0,sort:0,...query}
 const fixed=i>=0&&S.pins[i],target=S.challenge===null?null:briefs()[S.challenge].tasks.find(([k])=>i===k)
 popup(category,`<div class="closet">
 <div class="tabs">${[T('All','全部','すべて'),...categories()].map((t,j)=>B('category'+(j-1),t,j===i+1?'chosen':'')).join('')}
 ${B('add',I('plus',15)+T('Add photo','添加照片','写真を追加'),'primary')}</div>
 ${i<0?'<div class="inventory">'+[
 [T('Mine','我的单品','私物'),Object.keys(S.own).length+' / 60'],[T('Ready','可穿','使用可'),allIds().filter(id=>!statusOf(id)).length],
 [statuses()[1],allIds().filter(id=>statusOf(id)===1).length],[T('Worn','已穿过','着用済み'),allIds().filter(countWears).length]].map(([text,num])=>'<span>'+text+' &nbsp; <b>'+num+'</b></span>').join('')+'</div>':
 '<div class="quick">'+(S.outfit[i]!==null?
 B('detail'+S.outfit[i],img(S.outfit[i])+'<span>'+esc(itemName(S.outfit[i]))+'</span>'+I('up',13),'current')+B('arrange',I('tune',16)+T('Arrange','排版','配置')):'')+
 B('pin',I('pin',16,fixed)+(fixed?T('Unpin','解锁','解除'):T('Pin','锁定','固定')),fixed?'pinned':'')+
 ([0,3,5].includes(i)&&present(S.outfit[i])?B('hide',I('minus',15)+T('Omit','不搭配','外す')):'')+'</div>'}
 ${target?'<p class="goal">'+I('spark',16)+' '+T('Brief','挑战目标','課題')+' · '+esc(itemName(target[1]))+'</p>':''}
 <div class="filters">
 <input type="search" maxlength="80" value="${esc(browsing.q)}" placeholder="${T('Search pieces or tags','搜索单品或标签','アイテムやタグを検索')}">
 ${bindSelect('kind',[T('All items','全部单品','すべて'),T('My photos','我的照片','私物'),T('Favourites','喜欢的','お気に入り'),...statuses()],browsing.kind)}
 ${bindSelect('wardrobeStyle',styleNames(),browsing.style)}
 ${bindSelect('season',[T('All weather','全部体感','全気温'),...climates()],browsing.temp)}
 ${bindSelect('sort',[T('Default order','默认排序','標準順'),T('Most worn','常穿优先','着用順'),T('Least worn','少穿优先','着用の少ない順')],browsing.sort)}
 </div><div class="rack"></div></div>`,'wide')
 $('.closet .filters').oninput=()=>{
  Object.assign(browsing,{q:$('.closet input').value,kind:+$('#kind').value,style:+$('#wardrobeStyle').value,temp:+$('#season').value,sort:+$('#sort').value})
  rack()
 }
 rack()
}
function rack(){
 const {i,q,kind,temp,sort,style}=browsing
 const pieces=style?stylePieces(style):null
 const ids=allIds().filter(id=>{
  const v=attrs(id)
  return (!pieces||pieces.has(id))&&(i===-1||v.slot===i)&&(!kind||[false,!!S.own[id],star(id),!statusOf(id),statusOf(id)===1,statusOf(id)===2][kind])&&
   (!temp||v.weather.includes(temp-1))&&(!q||[itemName(id),categories()[v.slot],v.tag||'',...(catalog[id]?.name||[])].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 })
 if(sort)ids.sort((a,b)=>(countWears(a)-countWears(b))*(sort===1?-1:1))
 $('.rack').innerHTML=ids.map(id=>{
  const isOn=S.outfit.includes(id)
  return `<article class="stock ${isOn?'worn':''}">
  ${B(i>=0&&!statusOf(id)?'wear'+id:'detail'+id,img(id,true)+(isOn?'<small>'+I('check',13)+'</small>':'')+(statusOf(id)?'<b>'+statuses()[statusOf(id)]+'</b>':''),'tile',itemName(id))}
  ${B('star'+id,I('heart',16,star(id)),'icon fav',T('Favourite','喜欢','お気に入り'))}
  ${B('detail'+id,'<i style="--color:'+color(id)+'"></i><span>'+esc(itemName(id))+'</span>'+I('up',13),'label',T('Item details','单品详情','詳細'))}</article>`
 }).join('')||'<p class="muted">'+T('No pieces found.','没有匹配的单品。','該当なし。')+'</p>'
}
function detail(id){
 const v=attrs(id),n=countWears(id)
 const matches=catalog[id]?selectStories({piece:id}).length:0
 const kit=!matches&&catalog[id]?kitFor(id):null
 const group=(key,caption,list,arr)=>'<fieldset class="checks" id="'+key+'"><legend>'+caption+'</legend>'+list.map((x,i)=>'<label><input type="checkbox" value="'+i+'" '+(arr.includes(i)?'checked':'')+'>'+x+'</label>').join('')+'</fieldset>'
 popup(categories()[v.slot]+' &nbsp; / &nbsp; '+T('Details','单品详情','詳細'),`<div class="details">
 <div>${B('loupe'+id,img(id)+I('zoom'),'object',T('View details','放大查看','拡大'))}
 <div class="row between">${B('return',I('left',15)+T('Wardrobe','衣橱','一覧'))}${B('star'+id,I('heart',18,star(id))+T('Favourite','喜欢','お気に入り'),'mark')}</div>
 <p>${T('Worn','已穿','着用')} ${n} ${T('times','次','回')}${v.price&&n?' · '+T('Cost per wear','单次成本','着用単価')+' '+(v.price/n).toFixed(2):''}</p>
 ${matches?B('related'+id,I('grid',16)+T('Looks with this piece','穿搭画报','着用コーデ')+' · '+matches+I('arrow',15),'outline related'):
 kit?B('kit'+kit.join('-'),I('hanger',16)+tripTitle()+' · '+seasonNames()[kit[1]]+I('arrow',15),'outline related'):''}
 </div>
 <form class="attributes"><label>${T('Name','名称','名前')}<input id="itemName" maxlength="42" value="${esc(itemName(id))}"></label>
 <div class="fields">${bindSelect('status',statuses(),statusOf(id),T('Status','状态','状態'))}
 <label>${T('Colour','主色','色')}<input type="color" id="itemColor" value="${color(id)}"></label>
 <label>${T('Price','买入价','購入額')}<input type="number" id="price" min="0" max="99999999" step="any" placeholder="—" value="${v.price||''}"></label></div>
 <label>${T('Tags','标签','タグ')}<input id="tag" maxlength="65" value="${esc(v.tag||'')}" placeholder="${T('Brand, fabric, size…','品牌、材质、尺码…','ブランド、素材、サイズ…')}"></label>
 ${group('wearModes',T('Occasion','场合','シーン'),modes(),v.modes)}
 ${group('wearWeather',T('Weather','体感','気温'),climates(),v.weather)}
 <label class="rain"><input id="water" type="checkbox" ${v.water?'checked':''}>${T('Prefer on rainy days','雨天优先','雨の日向き')}</label>
 ${B('around'+id,I('spark',16)+T('Style around this piece','围绕这件单品推荐','このアイテムで提案'),'build')}<div class="row">${S.own[id]?B('delete'+id,T('Delete','删除','削除'),'danger'):''}${B('update'+id,T('Save','保存','保存'),'outline fill')}${B('addlook'+id,T('Style it','加入搭配','使う'),'primary fill')}</div></form></div>`,'detailModal')
 $('.attributes').onsubmit=e=>e.preventDefault()
}
function updateMeta(id){
 const selected=key=>$$('#'+key+' input:checked').map(el=>+el.value)
 const weather=selected('wearWeather'),uses=selected('wearModes')
 if(!weather.length||!uses.length){toast(T('Pick an occasion and weather.','请至少选择一种场合和体感。','シーンと気温を選択してください。'));return false}
 const meta={name:$('#itemName').value.trim(),color:$('#itemColor').value,status:+$('#status').value,price:lim(+$('#price').value,0,99999999),tag:$('#tag').value.trim(),modes:uses,weather,water:$('#water').checked,star:star(id)}
 if(meta.name===catalog[id]?.name[lang])delete meta.name
 S.meta[id]=meta
 if(meta.status&&S.outfit.includes(id))S.pins[itemSlot(id)]=false
 save();mount();return true
}
function sampleColor(im){
 const cv=canvas(48,48),c=cv.getContext('2d')
 c.drawImage(im,0,0,48,48)
 const a=c.getImageData(0,0,48,48).data,groups={}
 for(let i=0;i<a.length;i+=4){
  if(a[i+3]<170)continue
  const rgb=Array.from(a.slice(i,i+3)),key=rgb.map(x=>Math.floor(x/48)).join()
  const g=groups[key]??={s:[0,0,0],n:0}
  rgb.forEach((v,j)=>g.s[j]+=v);g.n++
 }
 const top=Object.values(groups).sort((a,b)=>b.n-a.n)[0]
 return top?'#'+top.s.map(x=>Math.round(x/top.n).toString(16).padStart(2,'0')).join(''):'#b9a787'
}
function wear(id,i=itemSlot(id)){
 const set=S.outfit.slice();set[i]=id
 apply(set)
 if(S.challenge!=null){
  const b=briefs()[S.challenge]
  if(b.tasks.every(([j,k])=>S.outfit[j]===k))mission()
 }
}
async function importItem(i){
 if(Object.keys(S.own).length>=60)return toast(T('Your closet holds 60 personal photos.','个人照片已达 60 件上限。','私物は60点までです。'))
 $('#box').className=''
 const entry=await addPiece(i)
 if(!entry)return
 const id=S.uid++
 items[id]=await photo(entry.src);S.own[id]={...entry,slot:i};S.meta[id]={color:sampleColor(items[id])}
 wear(id,i);toast(T('Added to your wardrobe','已加入个人衣橱','追加しました'))
}
function removeItem(id){
 const i=itemSlot(id)
 S.trip=S.trip.filter(f=>!f.outfit.includes(id))
 for(const f of [S,...S.faves,...Object.values(S.week)])if(f.outfit[i]===id)f.outfit[i]=options[i][0]
 for(const [d,ids] of Object.entries(S.log))S.log[d]=ids.filter(k=>k!==id)
 delete S.packed[id];delete S.meta[id];delete S.own[id];delete items[id]
 undoStack.length=redoStack.length=0;previous=null;selected=-1
 save();closeBox();mount()
}
async function handleWardrobe(cmd,arg){
 const id=+arg
 if(cmd==='closet')drawer()
 else if(cmd==='slot')drawer(id)
 else if(cmd==='category')drawer(id,{...browsing,i:id})
 else if(cmd==='return')drawer(browsing?.i??-1,browsing)
 else if(cmd==='wear')wear(id)
 else if(cmd==='hide')wear(null,slot)
 else if(cmd==='detail')detail(id)
 else if(cmd==='star'){
  const marked=!star(id);(S.meta[id]??={}).star=marked;save()
  if($('.rack'))rack()
  else $('.mark svg').setAttribute('fill',marked?'currentColor':'none')
 }
 else if(cmd==='around'){
  if(+$('#status').value!==0)return toast(T('Mark it as ready first.','请先将单品状态设为可穿。','使用可に戻してください。'))
  if(!updateMeta(id))return
  const j=itemSlot(id),outfit=S.outfit.slice(),pins=S.pins.slice()
  outfit[j]=id;pins[j]=true
  apply(outfit,S.mode,S.ref,false,pins);recommend()
 }
 else if(cmd==='update'||cmd==='addlook'){
  if(!updateMeta(id))return
  if(cmd==='update')drawer(browsing?.i??-1,browsing)
  else wear(id)
 }
 else if(cmd==='add'){
  if(slot===-1)popup(T('Choose a category','选择品类','カテゴリーを選択'),'<div class="tabs">'+categories().map((n,i)=>B('upload'+i,n,'outline')).join('')+'</div>')
  else await importItem(slot)
 }
 else if(cmd==='upload')await importItem(id)
 else if(cmd==='delete')popup(T('Remove this piece?','删除这件单品？','削除しますか？'),'<p>'+esc(itemName(id))+'</p><p>'+T('Saved and planned looks will use a replacement. Trip looks with this item will be unpacked. This cannot be undone.','收藏和排期中的这件单品会替换成默认款，相关旅行搭配会移出行李箱。删除后无法恢复。','保存・予定のコーデでは標準品に置き換え、旅のコーデは取り出します。元に戻せません。')+'</p>'+B('detail'+id,T('Cancel','取消','キャンセル'),'outline')+' '+B('delconfirm'+id,T('Remove','确认删除','削除する'),'primary'))
 else if(cmd==='delconfirm')removeItem(id)
}

