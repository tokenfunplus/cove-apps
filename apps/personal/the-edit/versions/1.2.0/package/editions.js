'use strict'

const styleTips=[
 ['Choose a look to see its six pieces, then try it on the board.','点开画报看六件单品，也可以整套试搭。','写真を選ぶと6つのアイテムを確認して、まとめて試せます。'],
 ['Balance roomy tailoring with a fitted layer. Keep the colours close.','宽肩西装里搭一件贴身上衣，试试深浅不同的灰。','ゆったりしたジャケットに細身のインナーを。色は近いトーンで。'],
 ['Play with volume. Let a gathered blouse peek out below a boxy jacket.','用宽松的工装外套搭弧形裤，露出一截有褶量的衬衫下摆。','ボックス型の上着からギャザーブラウスの裾を覗かせて、ゆるやかな立体感を。'],
 ['Leave room around a knotted collar. Pair silk with linen or a long pleated skirt.','让盘扣和立领留在视线里，用亚麻阔腿裤或长褶裙衬出丝绸的光泽。','チャイナボタンの襟元はすっきりと。シルクにリネンや長いプリーツを合わせて。'],
 ['Dress denim up with a blazer or take it off duty with a varsity jacket.','把牛仔裤当作起点。搭西装去上班，换棒球夹克过周末。','デニムを軸に、平日にはブレザー、休日にはスタジャンを。'],
 ['Start with stripes and repeat a single accent in your shoes or bag.','从条纹衫开始，在鞋子或手袋上再用一次开衫的颜色。','ボーダーをベースに、カーディガンの色を靴やバッグにもひとさじ。'],
 ['Set a soft neckline against a sharp lapel. Try sand, clay and dark brown together.','让垂领顺着西装驳领落下，试试沙色、陶土色和浓咖啡色。','シャープなラペルには柔らかなドレープ。砂色、テラコッタ、深い茶色を重ねて。'],
 ['Give a bright shell room to shine over crisp cotton. Finish with easy shoes.','用挺括的白棉裙衬托亮色防风衣，脚下换一双轻便的跑鞋。','鮮やかなウインドブレーカーにハリのある白いコットン。足元は軽やかに。'],
 ['Frame a high waist with a cropped jacket. Add bold dots, gold or red.','用短西装勾出高腰线，搭配醒目的波点、金色耳环或一抹朱红。','短いジャケットで腰位置を高く。大きなドットや金のフープ、朱赤を効かせて。']
]

function styleBar(active,action){
 const label=T('Style','风格','スタイル')
 const buttons=styleNames().map((name,i)=>!i&&action==='collection'?'':
  `<button type="button" data-a="${action+i}" aria-pressed="${i===active}">${name}</button>`
 ).join('')
 return `<div class="editions" role="group" aria-label="${label}">${buttons}</div>`
}

function revealFilter(bar){
 const active=bar.querySelector('[aria-pressed=true]')
 bar.scrollLeft=active.offsetLeft-(bar.clientWidth-active.offsetWidth)/2
}

// The gallery previews a filtered collection. The board only changes on Use.
const storiesPerPage=16
let issue=null
function openGallery(style,piece=null,season=0){
 issue={style,piece,season,occasion:0,page:0,scroll:0}
 gallery()
}
function gallery(change=null,restore=false){
 if(change)Object.assign(issue,{page:0,scroll:0},change)
 const {style,piece,season,occasion,page}=issue
 const rows=selectStories(issue),names=styleNames(),seasons=seasonNames(),events=modes()
 const pages=Math.ceil(rows.length/storiesPerPage)
 const cards=rows.slice(page*storiesPerPage,(page+1)*storiesPerPage).map(i=>B('story'+i,
  `<img alt="" crossorigin="anonymous" loading="lazy" decoding="async" src="look${i}.webp">
   <small>${names[styleOf(i)]} &nbsp; / &nbsp; ${seasons[seasonOf(i)]} &nbsp; / &nbsp; ${events[scenes[i]]}</small>
   <span>${esc(stories[i][lang])}</span>`)).join('')
 const controls=seasons.map((label,i)=>
  `<button type="button" data-a="quarter${i}" aria-pressed="${i===season}">${label}</button>`).join('')
 const pager=pages>1?`<div class="pageNav">
  ${icon('page'+(page-1),'left',T('Previous page','上一页','前のページ'))}
  <span>${page+1} / ${pages}</span>
  ${icon('page'+(page+1),'arrow',T('Next page','下一页','次のページ'))}</div>`:''
 const info=piece==null?`<p class="editionTip">${styleTips[style][lang]}</p>`:
  B('unpick',img(piece)+esc(itemName(piece))+I('x',14),'picked',T('Clear item filter','清除单品筛选','アイテムの絞り込みを解除'))
 const empty=`<div class="noStory"><p>${T('No looks match these filters.','没有符合这些条件的画报。','条件に合うコーデはありません。')}</p>
  ${B('resetissues',T('Clear filters','清除筛选','条件をクリア'),'outline')}</div>`
 popup(T('Editorial','灵感画报','特集')+' · '+rows.length,
  styleBar(style,'browse')+`<div class="row between issueHead">${info}
  ${B('collection'+(style||styleOf(S.ref)),I('hanger',16)+tripTitle()+I('arrow',14),'outline')}</div>
  <div class="issueTools"><div class="quarters" role="group" aria-label="${T('Season','季节','季節')}">${controls}</div>
  ${bindSelect('eventFilter',[T('All occasions','全部场合','全シーン'),...events],occasion)}${pager}</div>
  ${cards?'<div class="gallery">'+cards+'</div>'+pager:empty}`,'wide issues')
 $('#eventFilter').onchange=e=>gallery({occasion:+e.target.value})
 const box=$('#box')
 revealFilter(box.querySelector('.editions'))
 for(const btn of box.querySelectorAll('.pageNav button')){
  const index=Number(btn.dataset.a.slice(4))
  btn.disabled=index<0||index>=pages
 }
 if(restore)box.scrollTop=issue.scroll
 else if(change&&('style' in change||'season' in change)){
  const selected='style' in change?'.editions':'.quarters'
  box.querySelector(selected+' [aria-pressed=true]').focus({preventScroll:true})
 }
}
function story(i){
 if($('#box[open] .gallery'))issue.scroll=$('#box').scrollTop
 else issue={style:S.style,piece:null,season:0,occasion:0,page:Math.max(0,Math.floor(styleLooks(S.style).indexOf(i)/storiesPerPage)),scroll:0}
 const ref=stories[i]
 popup(esc(ref[lang]),`<div class="story">
 ${B('full'+i,'<img crossorigin="anonymous" src="look'+i+'.webp" alt="'+esc(ref[lang])+'">'+I('zoom'),'photoZoom')}
 <div><small>${styleNames()[styleOf(i)]} &nbsp; / &nbsp; ${seasonNames()[seasonOf(i)]} &nbsp; / &nbsp; ${modes()[scenes[i]]} &nbsp; Nº ${two(i+1)}</small>
 <p>${esc(ref[lang+3])}</p>
 ${looks[i].map(id=>B('detail'+id,img(id)+esc(itemName(id))+I('up',14),'credit')).join('')}
 <div class="row storyActions">${B('use'+i,T('Use full look','使用整套搭配','全身に適用')+I('arrow'),'primary')}
 ${B('resumegallery',I('grid',14)+T('Editorial','返回画报','特集へ'))}</div></div></div>`,'wide')
}

// Each capsule starts with a photographed look, then reuses its anchor pieces.
// Two additional outfits use the same slot ordering as the editorials.
const itineraries=[
 [12, [12,1,2,1,1,1], [12,3,2,1,2,1]],
 [15, [13,5,13,10,2,8], [2,9,13,10,2,8]],
 [18, [14,0,7,3,9,11], [14,10,14,0,9,11]],
 [21, [15,3,15,9,2,1], [1,0,15,9,2,1]],
 [24, [0,3,16,1,0,0], [0,1,16,1,1,0]],
 [27, [17,0,2,2,3,1], [17,10,17,2,5,1]],
 [30, [18,3,18,9,2,0], [18,8,5,9,2,0]],
 [33, [19,3,19,1,1,1], [19,2,4,1,5,1]]
]
const tripTitle=()=>T('Three-day wardrobe','三日穿搭','3日間の着回し')
// For each season add two tops, one bottom and one finishing touch to the
// six-piece cover. Each row uses per-category positions from the wardrobe.
const kitChanges=[
 [[20,3,20,3,12],[0,3,18,4,12],[34,3,5,5,12],[2,8,22,3,20]],
 [[23,24,13,3,13],[0,5,23,5,13],[24,2,25,4,13],[8,2,0,3,20]],
 [[26,14,27,3,14],[26,14,26,4,14],[27,28,14,5,14],[28,34,26,5,20]],
 [[29,0,30,4,15],[30,7,5,5,15],[29,5,30,3,15],[2,8,0,3,20]],
 [[33,0,5,4,16],[16,4,18,5,16],[32,8,34,3,16],[2,8,0,5,20]],
 [[36,13,35,3,17],[35,10,2,4,17],[2,37,37,5,17],[34,2,0,5,20]],
 [[39,40,39,3,18],[39,0,18,4,18],[2,39,13,4,20],[2,8,39,5,18]],
 [[41,19,43,3,19],[3,43,42,5,19],[3,2,43,4,20],[8,34,15,4,19]]
]
function kitFor(id){
 for(const [index,changes] of kitChanges.entries()){
  const season=changes.findIndex(([a,b,c,slot,j])=>
   [options[1][a],options[1][b],options[2][c],options[slot][j]].includes(id))
  if(season>=0)return [index+1,season+1]
 }
}
function stylePieces(style){
 const ids=new Set(styleLooks(style).flatMap(i=>looks[i]))
 for(let season=0;season<=4;season++){
  for(const {outfit} of capsuleLooks(style,season)){
   for(const id of outfit)ids.add(id)
  }
 }
 return ids
}
function capsuleLooks(style,season=0){
 let [cover,...changes]=itineraries[style-1]
 if(season){
  cover=archiveSeasons.length+(style-1)*32+(season-1)*8
  const [a,b,c,slot,accent]=kitChanges[style-1][season-1]
  changes=[a,b].map((top,i)=>{
   const row=[...editorials[cover][2]]
   row[1]=top
   if(!i)row[2]=c
   row[slot]=accent
   return row
  })
 }
 const rows=[looks[cover],...changes.map(row=>row.map((j,slot)=>options[slot][j]))]
 return rows.map((outfit,day)=>({
  outfit:[...outfit],ref:cover,style,background:S.background,layout:null,
  mode:day?3:scenes[cover],no:day?S.counter+day:cover+1,note:''
 }))
}
let tripSeason=0
function collection(style,season=tripSeason){
 tripSeason=season
 const quarters=seasonNames().map((name,i)=>`<button type="button" data-a="kit${style}-${i}" aria-pressed="${i===season}">${i?name:T('Classic','经典','定番')}</button>`).join('')
 const rows=capsuleLooks(style,season),ids=tripItems(rows)
 const unavailable=ids.filter(statusOf)
 const label=T('pieces','件单品','点')
 const cards=rows.map((f,i)=>B('tryday'+style+'-'+i,'<canvas data-view></canvas><b>'+
  T('Day '+(i+1),'第 '+(i+1)+' 天',i+1+'日目')+' '+I('arrow',14)+'</b>','tripCard')).join('')
 const warning=unavailable.length?'<p class="goal">'+T('In laundry or storage','待洗或已收纳','洗濯中・収納中')+' · '+unavailable.map(id=>esc(itemName(id))).join(', ')+'</p>':''
 popup(tripTitle()+' · '+ids.length+' '+label,
  styleBar(style,'collection')+'<div class="quarters">'+quarters+'</div><p>'+
  (season?esc(stories[rows[0].ref][lang+3]):styleTips[style][lang])+'</p><div class="trio">'+cards+'</div>'+
  '<div class="travelKit">'+ids.map(id=>B('detail'+id,img(id),'',itemName(id))).join('')+'</div>'+warning+
  '<div class="row between">'+B('fromkit'+style,I('left')+T('Editorial','返回画报','特集へ'),'outline')+
  B('schedule'+style,I('date')+T('Plan three open days','排入三个空日','空き日に追加'),'primary')+'</div>','wide capsule')
 const bar=$('#box .editions')
 revealFilter(bar)
 bar.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 $('#box [data-a^=schedule]').disabled=!!unavailable.length
 fillViews(rows)
}
