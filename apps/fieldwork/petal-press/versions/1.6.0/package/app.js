'use strict'
const {cities,sources}=BLOOM_ARCHIVE
const stages=['Still waiting','First seen','In full flower','Petals falling']
let tab='',station=0,year=2024,tree='',season='',pair=[],editor=null,readyPrint=0
const ordered=()=>[...rows].sort((a,b)=>a.date.localeCompare(b.date))
const unique=a=>Array.from(new Set(a))
const trees=()=>unique(ordered().reverse().map(r=>r.tree))
const seasonOf=r=>r.date.slice(0,4)
const forTree=()=>ordered().filter(r=>r.tree===tree)
const seasons=()=>unique(forTree().map(seasonOf)).reverse()
const visits=()=>forTree().filter(r=>seasonOf(r)===season)
const gap=(a,b)=>day(b)-day(a),span=d=>d+(d===1?' day':' days')
function selection(){
 if(!trees().includes(tree))tree=trees()[0]||''
 if(!seasons().includes(season))season=seasons()[0]||''
 const all=visits()
 pair=pair.filter(id=>all.some(r=>id===r.id))
 if(!pair.length&&all.length)pair=unique([all[0].id,all.at(-1).id])
 return all.filter(r=>pair.includes(r.id))
}
function reference(i=station,y=year){
 const city=cities[i],dates=city.years.find(r=>r[0]===y)
 return {city:city.name,year:y,first:y+'-'+dates[1],full:y+'-'+dates[2]}
}
function stationSheet(){
 if(ctx().phone){
 const ordered=cities.map((c,i)=>({...c,i})).sort((a,b)=>a.normal[0].localeCompare(b.normal[0])||a.normal[1].localeCompare(b.normal[1]))
 return sheet('Choose a station',dateIndex(ordered,false))
 }
 sheet('Choose a station',`<p>Somei-yoshino cherry · 2016–2025<br>Dates below show the 1991–2020 normals for first flowering and full bloom.</p><div class="two stations">${cities.map(({name,normal},i)=>act('station:'+i,`<span><b>${name}</b><small>${normal.map(d=>fmt('2020-'+d,false)).join(' – ')}</small></span>${i===station?icon('Check'):''}`,i===station?'chosen':'')).join('')}</div>`)
}
let grouping='year',edition=2,fit=false
const inscriptions=new Map()
const printKey=()=>JSON.stringify([tree,season])
const prints=['Dusk','Jade','Moonrise']
function seal(){
 return `<svg class="seal" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a} 24 24)" d="M24 22C16 17 13 8 21 2l3 4 3-4c8 6 5 15-3 20M24 10l-.8 8h1.6z" fill-rule="evenodd"/>`).join('')}<circle cx="24" cy="24" r="2"/></svg>`
}
function folio(){
 const r=reference()
 const rhythm=Array.from({length:10},(_,i)=>'<i'+(year===2016+i?' class="now"':'')+'></i>').join('')
 return `<div class="folioHead line">${act('stationSheet',seal()+'<span>'+r.city+'</span>'+icon('ChevronDown',17),'stationName'+(r.city.length>8?' longCity':''))}<div class="yearWheel">${tool('flip:-1','ChevronLeft','Previous season','quiet')}${act('compareYears','<span>'+year+'</span><span class="rhythm">'+rhythm+'</span>','folioYear','aria-label="Compare '+year+' with other seasons"')}${tool('flip:1','ChevronRight','Next season','quiet')}</div>${languageTool()}</div>`
}
function almanacLink(){
 const d=gap('2000-'+cities[station].normal[0],'2000-'+reference().first.slice(-5))
 const timing=d?span(Math.abs(d))+(d<0?' earlier':' later'):'on the usual date'
 return act('compareYears',`<span><small>First flower</small><span>${d?localized(span(Math.abs(d))+' <i>'+(d<0?'earlier':'later')+'</i>', '<i>'+(d<0?'\u63d0\u524d':'\u63a8\u8fdf')+'</i> '+Math.abs(d)+' \u5929',Math.abs(d)+'\u65e5<i>'+(d<0?'\u65e9\u3044':'\u9045\u3044')+'</i>',Math.abs(d)+(Math.abs(d)===1?' día ':' días ')+'<i>'+(d<0?'antes':'después')+'</i>'):'On the <i>usual date</i>'}</span><em>1991–2020 normal · ${fmt('2000-'+cities[station].normal[0],false)}</em></span><span class="trace">${flowerTrace()}<span class="turn">10 years ${icon('ArrowRight',15)}</span></span>`,'almanacLink','aria-label="First flower '+timing+' compared with normal. Compare ten years."')
}
function seasonCard(r){
 return `<div class="summary seasonCard">${act('view','<canvas width="1200" height="1500" aria-hidden="true"></canvas>','miniature','aria-label="Open selected print"')}
 <div class="dateRange" aria-live="polite"><small>${r.city} &nbsp; / &nbsp; ${r.year}</small><b>${fmt(r.first,false)} – ${fmt(r.full,false)}</b></div>${act('view','Print'+icon('ArrowUpRight',15),'link')}</div>`
}
function archivePanel(){
 const city=cities[station],r=reference(),byCity=grouping==='city'
 const all=byCity?cities.map((_,i)=>({...reference(i),i})).sort((a,b)=>a.first.localeCompare(b.first)||a.full.localeCompare(b.full)):city.years.map(([y])=>reference(station,y)).reverse()
 const normals=city.normal.map(d=>'2000-'+d),point=d=>gap('2000-03-01','2000-'+d.slice(-5))
 const lo=Math.min(...all.map(d=>point(d.first)),point(normals[0]))-2
 const hi=Math.max(...all.map(d=>point(d.full)),point(normals[1]))+2
 const pos=d=>((point(d)-lo)/(hi-lo)*100).toFixed(3)+'%'
 const days=all.map(o=>gap(o.first,o.full)).sort((a,b)=>a-b),median=(days[days.length/2-1]+days[days.length/2])/2
 const bar=(a,b)=>`<span class="track"><span style="left:${pos(a)};right:calc(100% - ${pos(b)})"></span></span>`
 const delta=point(r.first)-point(normals[0])
 const details=byCity?year+' · First bloom in '+all[0].city+' was '+span(gap(all[0].first,all.at(-1).first))+' ahead of '+all.at(-1).city+'.':year+' · First flowers appeared '+(delta?span(Math.abs(delta))+(delta<0?' earlier':' later')+' than normal.':'on the normal date.')
 return `<section class="stack panel archive">
 ${ctx().phone?seasonsHeading(r):`<div class="line"><div class="eyebrow">Japan &nbsp; / &nbsp; Cherry almanac</div>${act('stationSheet',icon('MapPin',15)+r.city+icon('ChevronDown',14),'pick')}</div>
 <div><h1>${byCity?'Spring across <i>Japan</i>':'From flower to <i>full bloom</i>'}</h1>
 <p class="lead">${details}</p></div>
 <div class="line compareTools">${seg('group',[['year','10 years'],['city','12 cities']],grouping)}
 <span class="pager">${tool('flip:-1','ChevronLeft','Previous season','quiet')}<b>${year}</b>${tool('flip:1','ChevronRight','Next season','quiet')}</span></div>`}
 <div class="chart ${byCity?'regional':''}">${ctx().phone?seasonCard(r):`<div class="summary line"><b aria-live="polite">${r.city} · ${fmt(r.first,false)} – ${fmt(r.full,false)}</b>${act("view","View print "+icon("ArrowUpRight",14),"link")}</div>`}
 ${ctx().phone?`<div class="line legend"><small><em></em>First flower &nbsp; <em></em>Full bloom</small><small>Median · ${span(median)}</small></div>`:''}
 <div class="chartline axis"><span>${byCity?'Station':'Year'}</span><span class="line">${[lo,Math.round((hi+lo)/2),hi].map(d=>'<span>'+fmt(plus('2000-03-01',d),false)+'</span>').join('')}</span><span>Days</span></div>
 ${all.map(o=>{
 const chosen=byCity?o.i===station:year===o.year
 const description=o.city+' '+o.year+', '+fmt(o.first,false)+' to '+fmt(o.full,false)+', '+span(gap(o.first,o.full))
 return act(byCity?'region:'+o.i:'year:'+o.year,`<b>${byCity?o.city:o.year}</b>${bar(o.first,o.full)}<span>${gap(o.first,o.full)}</span>`,'chartline '+(chosen?'selected':''),`aria-label="${description}" title="${description}" aria-pressed="${chosen}"`)
 }).join('')}
 ${byCity?'':`<div class="chartline normal"><span>Norm</span>${bar(...normals)}<b>${gap(...normals)}</b></div>`}
 ${ctx().phone?`<p class="lead">${details}</p>`:`<div class="line legend"><small><em></em>First flower &nbsp; <em></em>Full bloom</small><small>Median · ${span(median)}</small></div>`}
 </div>
 <div class="line source"><small>Japan Meteorological Agency</small>${act('method',icon('Info',15)+'Data notes','link')}</div></section>`
}
function savePrint(){
 return !ctx().phone||can('media.export')?act('print',icon('Download')+(ctx().phone?'Save print':'Save PNG'),'primary'):''
}
function printTools(archive){
 return `<div class="line prints"><div class="row palette" role="group" aria-label="Print editions">${prints.map((n,i)=>act('edition:'+i,editionMark(i),'ink ink'+i,`aria-label="${n} edition" title="${n}" aria-pressed="${edition===i}"`)).join('')}<small aria-live="polite">${prints[edition]}</small></div><div class="row">${ctx().phone?'':tool('inspect','Maximize2','Enlarge print','quiet magnify')}${archive?'':ctx().phone?act('letter',icon('Pencil',15)+'Edit','quiet editPrint','aria-label="Personalize print"'):tool('letter','Pencil','Personalize print','quiet')}${savePrint()}</div></div>`
}
let proofTimer=0,proofGeneration=0
function mobileLetter(){
 const key=printKey(),chosen=selection(),shared={...reference(),visits:chosen,edition}
 let whole=fit
 sheet('Personalize your print',`<div class="liveProof"><canvas width="1200" height="1500" role="img" aria-label="Inscription preview"></canvas></div>
 <div class="wordsLine">${field('words','Inscription',inscriptions.get(key)||'','A walk home in the rain')}<small id="wordCount"></small></div>
 <div class="row fitMode" ${chosen.some(v=>v.photoId)?'':'hidden'}></div>
 <small class="proofTip">Leave the line blank for the station reference. These print settings last until you close the app.</small>`,act('letterSave',icon('Check')+'Apply to print','primary'))
 const canvas=$('.liveProof canvas'),caption=()=>val('words').replace(/\s+/g,' ')
 const preview=(wait=0)=>{
  clearTimeout(proofTimer)
  const job=++proofGeneration,letters=Array.from(caption())
  $('#wordCount').textContent=letters.length+' / 40'
  $('#wordCount').classList.toggle('tooLong',letters.length>40)
  canvas.dataset.ready='false'
  proofTimer=setTimeout(async()=>{
   if(!canvas.isConnected||job!==proofGeneration)return
   try{
    await makePrint(canvas,{...shared,dedication:letters.slice(0,40).join(''),fit:whole})
    if(job===proofGeneration&&canvas.isConnected){
     const img=new Image()
     img.alt=''
     img.src=canvas.toDataURL('image/png')
     await img.decode()
     if(job!==proofGeneration||!canvas.isConnected)return
     canvas.nextElementSibling?.remove()
     canvas.after(img)
     canvas.dataset.ready='true'
    }
   }catch{if(job===proofGeneration)problem('Unable to preview this print. Try again.')}
  },wait)
 }
 function options(){$('.fitMode').innerHTML=seg('fit',[['fill',icon('Maximize2',15)+'Fill frame'],['fit',icon('Image',15)+'Whole photo']],whole?'fit':'fill')}
 $('#words').oninput=()=>preview(130)
 options();preview()
 actions.fit=v=>{whole=v==='fit';options();preview();rise(canvas,0,5)}
 protectForm(()=>whole)
 actions.letterSave=()=>{
  if(!validField(Array.from(caption()).length<=40,'words','Keep your inscription within 40 characters.'))return
  inscriptions.set(key,caption());fit=whole;closeSheet();render()
 }
}
function lettering(){
 if(ctx().phone)return mobileLetter()
 const key=printKey()
 sheet('Personalize your print',`${field('words','Inscription · up to 40 characters',inscriptions.get(key)||'','e.g. A walk home in the rain')}
 <p>Replaces the station reference on this tree’s print. Leave this empty to use the reference. Your field notes stay private.</p>
 <div class="row fitMode">${seg('fit',[['fill','Fill frame'],['fit','Whole photo']],fit?'fit':'fill')}</div><small>The layout applies to photos. Cutouts always keep their full outline. Print options last until you close the app.</small>`,act('letterSave',icon('Check')+'Apply to print','primary'))
 let whole=fit
 actions.fit=v=>{whole=v==='fit';$('.fitMode').innerHTML=seg('fit',[['fill','Fill frame'],['fit','Whole photo']],v)}
 protectForm(()=>whole)
 actions.letterSave=()=>{
 const words=val('words').replace(/\s+/g,' ')
 must(Array.from(words).length<=40,'Use up to 40 characters for the inscription.')
 inscriptions.set(key,words);fit=whole;closeSheet();render()
 }
}
async function visitDetail(id){
 const before=$('.detailPager small')?.textContent
 const list=visits(),index=list.findIndex(v=>v.id===id),r=list[index]
 if(!r)return
 const pager=list.length>1?`<div class="detailPager">${tool('sighting:'+list[(index+list.length-1)%list.length].id,'ChevronLeft','Earlier visit','quiet')}<small>${index+1} of ${list.length}</small>${tool('sighting:'+list[(index+1)%list.length].id,'ChevronRight','Later visit','quiet')}</div>`:''
 sheet('Field journal',`<div class="visitDetail"><div class="line"><span>${fmt(r.date)}</span><span>${esc(r.stage)}</span></div><h2 translate="no">${esc(tree)}</h2>
 ${r.photoId?'<div class="fullObservation"><small>Opening photo…</small></div>':'<div class="botanicalPlate">'+botanical(stages.indexOf(r.stage))+'</div>'}
 <p ${r.note?'translate="no"':''}>${esc(r.note||'No field note on this visit.')}</p></div>`,pager+(writable()?act('edit:'+r.id,icon('Pencil')+'Edit visit','primary'):act('close','Done','primary')))
 const area=$('.fullObservation')
 const dir=before?Math.sign(index+1-parseInt(before,10)):0
 rise($('.visitDetail'),dir*15,dir?0:8)
 if(!area)return
 let data
 try{data=await photos.read(r.photoId)}catch{}
 if(!area.isConnected)return
 area.innerHTML=data?'<img alt="Visit photo" src="'+data+'">':'<small>Photo unavailable. Open the journal on your Mac to check it.</small>'
}
function journalPanel(){
 const list=visits(),chosen=selection()
 return `<section class="stack panel">
 <div class="line"><span class="eyebrow">${ctx().phone?seal()+'Field journal'+(seasons().length===1?' &nbsp; / &nbsp; '+season:''):'Personal observations'}</span>${act('trees',icon('TreeDeciduous')+'My trees ('+trees().length+')'+icon('ChevronDown',14),'pick')}${ctx().phone?languageTool():''}</div>
 <div><h1 translate="no">${esc(tree)}</h1><div class="seasons row" ${ctx().phone&&seasons().length===1?'hidden':''}>${seasons().map(s=>act('season:'+s,s,s===season?'chosen':'quiet')).join('')}</div></div>
 <div class="line visitGap"><h3>${chosen.length===2?span(gap(chosen[0].date,chosen[1].date))+' between visits':'One date on the print'}</h3>${writable()?act('again',icon('Plus')+'Return visit','link'):''}</div>
 <p class="guide">${ctx().phone?'Pick up to two visits for this print.':'Pick two sightings to print. The days between visits may differ from the flowering interval.'}</p>
 ${list.length>2?`<div class="row presets">${act('both:ends','First & last')+act('both:recent','Latest two')}</div>`:''}
 <div class="visits">${list.map(r=>`<div class="visit">${act('pair:'+r.id,`<span class="tick">${pair.includes(r.id)?chosen.findIndex(v=>v.id===r.id)+1:''}</span><span class="thumb" data-photo="${esc(r.id)}">${ctx().phone?botanical(stages.indexOf(r.stage)):icon(['Sprout','Flower','Flower2','Leaf'][stages.indexOf(r.stage)]||'Flower2',21)}</span><span><small>${fmt(r.date)}</small><b>${esc(r.stage)}</b><p translate="no">${esc(r.note)}</p></span>`,'visitmain','aria-pressed="'+pair.includes(r.id)+'"')}${ctx().phone?tool('sighting:'+r.id,'ChevronRight','Visit details for '+fmt(r.date),'quiet'):writable()?tool('edit:'+r.id,'Pencil','Edit '+fmt(r.date),'quiet'):''}</div>`).join('')}</div>
 ${!ctx().phone||canChat()?'<div class="row">'+act('share',icon('Send')+'Review for Chat')+(ctx().phone?'':act('list',icon('Download')+'Season CSV'))+'</div>':''}
 <div class="summary line"><b>${ctx().phone?chosen.length+' of 2 dates on print':'Selected · '+chosen.length}</b>${act("view","View print "+icon("ArrowUpRight",14),"link")}</div>
 <div class="line source">${inscriptions.get(printKey())?`<small translate="no">“${esc(inscriptions.get(printKey()))}”</small>${act("letter","Edit inscription","link")}`:`<small>Reference · ${cities[station].name} ${year}</small>${act("nav:archive","Change reference","link")}`}</div>
 </section>`
}
function render(){
 if(!tab)tab=rows.length?'journal':'archive'
 const phone=ctx().phone,chosen=selection(),archive=tab!=='journal',empty=!archive&&!rows.length
 const tabs=phone?[['archive','Prints'],['timeline','Seasons'],['journal','Journal']]:[['archive','Almanac'],['journal','Field journal']]
 if(tab==='timeline'){
  $('#app').innerHTML=nav('Petal Press',tabs,tab,act('new',icon('Plus')+'New visit','primary'))+archivePanel()
  const mini=$('.seasonCard canvas')
  makePrint(mini,{...reference(),edition}).then(()=>{mini.dataset.ready='true'}).catch(()=>{mini.hidden=true})
  return
 }
 $('#app').innerHTML=nav('Petal Press',tabs,tab,act('new',icon('Plus')+'New visit','primary'))+(empty&&phone?firstLeaf():empty?`<section class="empty"><img alt="Decorative cherry branch at dusk" src="${BLOSSOM}"><div class="stack"><span class="eyebrow">Field journal &nbsp; / &nbsp; First leaf</span><h1>Meet a tree <i>twice.</i></h1><p>Give a tree a nickname and record what you saw. Return on another day to print the two visits together. A photo is optional.</p><div class="row">${writable()?act('new','Record a visit','primary'):''}${act('nav:archive','Browse the almanac','link')}</div></div></section>`:
 `<div class="spread ${tab}View">${phone&&archive?folio():''}<section class="press"><div class="mount paper${edition}"><canvas ${phone?'tabindex="0"':''} width="1200" height="1500" role="img" aria-label="${esc((archive?localized('AI artwork','AI \u753b\u9762','AI \u753b\u50cf','Imagen de IA')+' · ':message(chosen)+' · ')+(!archive&&inscriptions.get(printKey())||'JMA '+tr(reference().city)+' '+localDates(fmt(reference().first))+' – '+localDates(fmt(reference().full))))}"></canvas><img class="proof" hidden alt="">${archive&&phone?tool('inspect','Maximize2','Enlarge print','enlarge'):''}</div>
 ${printTools(archive)}<small id="printNotice"></small></section>
 ${archive?(phone?almanacLink():archivePanel()):journalPanel()}</div>`)
 if(empty)return
 const canvas=$('canvas'),ticket=++readyPrint
 if(phone){
  canvas.setAttribute('role','button')
  canvas.setAttribute('aria-label',tr('Enlarge print')+' · '+canvas.getAttribute('aria-label'))
  canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();try{actions.inspect()}catch{toast('Wait for the print to load.')}}}
 }
 canvas.dataset.ready='false'
 makePrint(canvas,{...reference(),visits:archive?[]:chosen,edition,fit,dedication:archive?'':inscriptions.get(printKey())}).then(res=>{
 if(ticket!==readyPrint||!canvas.isConnected)return
 const proof=$('.proof')
 proof.src=canvas.toDataURL('image/png')
 proof.decode().then(()=>{if(ticket===readyPrint&&canvas.isConnected){proof.hidden=false;canvas.classList.add('proofReady')}}).catch(()=>{})
 canvas.dataset.ready='true'
 if(res?.missing)$('#printNotice').textContent='A photo is unavailable and has been left out of this print.'
 }).catch(()=>{if(canvas.isConnected)$('#printNotice').textContent='The print could not load. Refresh to try again.'})
 if(!archive)thumbnails($$('.thumb'))
}
async function thumbnails(items){
 for(const el of items){
 if(!el.isConnected)return
 const r=rows.find(r=>r.id===el.dataset.photo)
 if(r?.photoId)try{const photo=await photos.read(r.photoId);if(photo)el.innerHTML='<img src="'+photo+'" alt="Visit photo">'}catch{}
 }
}
function showMethod(){
 if(ctx().phone)return bloomNotes()
 sheet('Reading the almanac',`<p>The three seasonal scenes are AI-generated artwork for the almanac. They do not show a particular observation, year or station. Your journal uses the photos you select.</p><p>Ten observed seasons at each of 12 stations. These dates refer to Japan Meteorological Agency (JMA) reference trees of the Somei-yoshino cherry.</p><h3>Two observations</h3><p>First flowering means about five or six flowers have opened. Full bloom means roughly 80% are open. Each line measures the elapsed calendar days. Each petal below the dates represents one elapsed day. The small chart below the print shows first flowering from 2016 to 2025. Dots above the line mean later than normal. The highlighted dot marks the selected year. Select a year to change the print.</p><p>Norm shows the 1991–2020 normal dates. The median uses the intervals in the current view, either ten seasons at one station or twelve stations in one year. These observations cannot predict a different tree’s timing.</p><h3>JMA tables · offline edition</h3>${sources.map((url,i)=>`<p><b>${i<2?'First flowering':'Full bloom'} · ${i%2?'2021–26 table · uses 2021–25':'2011–20 table · uses 2016–20'}</b><br><small>${url}</small></p>`).join('')}`)
}
function message(list){
 if(uiLang!=='en'){
 const n=list.length===2?gap(list[0].date,list[1].date):null
 const lines=[localized('','\u6211\u7684\u6811','\u89b3\u5bdf\u3057\u305f\u6728','Mi árbol')+' · '+list[0].tree,...list.map(r=>localDates(fmt(r.date))+' · '+tr(r.stage))]
 if(n!==null)lines.push(localized('','\u4e24\u6b21\u89c2\u5bdf\u76f8\u9694 '+n+' \u5929','\u89b3\u5bdf\u306e\u9593\u9694\u306f'+n+'\u65e5','Entre visitas · '+n+(n===1?' día':' días')))
 lines.push(localized('','\u4ee5\u4e0a\u662f\u89c2\u5bdf\u65e5\u671f\uff0c\u5b9e\u9645\u5f00\u82b1\u65e5\u672a\u77e5\u3002','\u89b3\u5bdf\u65e5\u306e\u8a18\u9332\u3067\u3059\u3002\u5b9f\u969b\u306e\u958b\u82b1\u65e5\u306f\u4e0d\u660e\u3067\u3059\u3002','Son fechas de observación. No se conoce la fecha exacta de floración.'))
 return lines.join('\n')
 }
 return 'My tree: '+list[0].tree+'\n'+list.map(r=>r.date+' · '+r.stage).join('\n')+(list.length===2?'\nElapsed between sightings: '+span(gap(list[0].date,list[1].date))+'.':'')+'\nThese are visit dates. Exact onset is unknown.'
}
function csv(rows){
 const cell=s=>'"'+(/^[\s]*[=+\-@]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 return 'tree,date,stage,note\r\n'+rows.map(r=>[r.tree,r.date,r.stage,r.note].map(cell).join(',')).join('\r\n')
}

function botanical(i){
 const bloom=(cx,cy,r,rot)=>`<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${r})">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 0Q-7-5-3-11L0-9L3-11Q7-4 0 0Z" fill="#ffe7dd" stroke="#ae5646" stroke-width=".9"/>`).join('')}<circle fill="#ce7534" r="2.2"/></g>`
 return `<svg class="botany" width="42" height="50" viewBox="0 0 54 60" fill="none" aria-hidden="true"><path d="M13 58Q26 42 27 24L34 10M23 40L14 24M27 29L40 23" stroke="#876042" stroke-linecap="round" stroke-width="2"/><path fill="#739080" d="M21 46Q4 45 4 33Q16 33 21 46M24 42Q42 41 47 30Q28 30 24 42"/><path fill="#bc6352" d="M14 28Q5 23 10 17Q19 17 14 28M32 15Q28 4 36 3Q42 8 32 15M38 24Q38 13 46 16Q47 24 38 24"/>${i===1||i===2?bloom(29,19,1.18,12):''}${i===2?bloom(12,24,.87,-14)+bloom(42,23,.91,33)+bloom(23,34,.75,-12):''}${i===3?bloom(35,11,.7,20)+'<path fill="#ce7367" d="M44 32q10 4 3 10q-5-3-3-10M32 48q8-2 9 6q-9 4-9-6M2 13q10-2 9 6q-8 3-9-6"/>':''}</svg>`
}
function photoBox(){
 const {url,photoId,undo}=editor
 const noCamera=ctx().phone&&(!can('camera.capture')||!can('media.put'))
 if(ctx().phone){
 const capture=noCamera?'':act('capture',icon('Camera',19)+(url?'Replace':'Add a photo'),'addImage')
 const more=undo?tool('undo','Undo2','Undo photo change','quiet'):''
 const remove=url||photoId?tool('clear','Trash2','Remove photo from visit','quiet'):''
 $('#picture').innerHTML=`<div class="photoSlot">${url?'<img alt="Visit preview" class="draft" src="'+url+'">':''}<div>${capture+more+remove}</div></div>${photoId&&!url?'<small>Photo unavailable. The link will be kept.</small>':''}${noCamera?'<small>Enable Phone camera and photo access on your Mac or save just a note.</small>':''}`
 return
 }
 $('#picture').innerHTML=`<div class="row">${url?'<img alt="Visit preview" class="draft" src="'+url+'">':photoId?'<p>Photo unavailable. The existing link is kept.</p>':''}<div class="stack"><div class="row">${noCamera?'':act('capture',icon('Camera')+(url?'Replace':ctx().phone?'Add photo':'Camera'))}${ctx().phone?'':act('cut',icon('Scissors')+(url?'Cut out':'Cut out a photo'))}${undo?tool('undo','Undo2','Undo photo change'):''}${url||photoId?tool('clear','Trash2','Remove photo from visit','quiet'):''}</div></div></div><small>${noCamera?'Enable Phone camera and photo access on your Mac to add a photo. You can also save just a note.':ctx().phone?'Take a photo or choose one from your library.':'Cut out a flower with the local model on Mac. You can also save without a photo.'}</small>`
}
async function openEditor(r={},preset=''){
 must(writable(),'Enable editing on your Mac to record a visit.')
 const recent=trees().slice(0,4)
 editor={...r,url:null,changed:false,stage:r.stage||stages[1]}
 sheet(r.id?'Edit visit':preset?'Return visit':'New visit',`${field('tree','Tree nickname',r.tree||preset,'e.g. The pond cherry')}${recent.length&&(!ctx().phone||(!r.id&&!preset))?'<div class="row recent">'+recent.map((n,i)=>act('nick:'+i,esc(n),'quiet')).join('')+'</div>':''}
 ${dateField('visitdate','Date observed',r.date||today())}
 <div><span class="label">What did you see?</span><div id="stage"></div></div>
 ${ctx().phone?'<div id="picture"></div>':''}
 ${field('note','Field note · optional',r.note,'Light, weather, details…','text','multiline')}
 ${ctx().phone?'':'<div id="picture"></div>'}`, (r.id&&!ctx().phone?tool('drop','Trash2','Delete visit','quiet'):'')+act('save',icon('Check')+'Save to Mac','primary'))
 actions.nick=i=>$('#tree').textContent=recent[i]
 showStages()
 const session=editor
 photoBox()
 protectForm(()=>[editor?.stage,editor?.changed])
 if(r.photoId){
 try{session.url=await photos.read(r.photoId)}catch{if(editor===session)toast('Could not read the saved photo.')}
 if(editor===session)photoBox()
 }
}
function showStages(){
 if(ctx().phone){
 $('#stage').innerHTML='<div class="botanicalSteps">'+stages.map((s,i)=>act('stage:'+i,botanical(i)+'<span>'+s+'</span>',s===editor.stage?'chosen':'','aria-pressed="'+(s===editor.stage)+'"')).join('')+'</div>'
 return
 }
 $('#stage').innerHTML=`<div class="two">${stages.map((s,i)=>act('stage:'+i,icon(['Sprout','Flower','Flower2','Leaf'][i])+s,s===editor.stage?'chosen':'','aria-pressed="'+(s===editor.stage)+'"')).join('')}</div>`
}
function changePhoto(url){
 const {url:old,changed,photoId}=editor
 Object.assign(editor,{url,changed:true,undo:{url:old,changed,photoId},photoId:null})
 photoBox()
}
async function tidy(id){
 if(!id)return
 try{await photos.removeUnused(id)}catch{toast('Visit updated. Check photo storage on Mac.')}
}
async function saveVisit(){
 must(writable(),'Enable editing on your Mac before saving.')
 const {id,rev,url,changed,stage}=editor,name=val('tree').replace(/\s+/g,' '),date=val('visitdate'),note=val('note')
 if(!validField(name&&Array.from(name).length<=40,'tree','Give the tree a nickname up to 40 characters.'))return
 if(!validField(goodDate(date)&&date<=today(),'visitdate',ctx().phone?'Choose today or an earlier date.':'Enter a valid observation date through today in YYYY-MM-DD.'))return
 if(!validField(Array.from(note).length<=900,'note','Keep this field note within 900 characters.'))return
 const nickname=trees().find(t=>t.toLowerCase()===name.toLowerCase())||name
 if(!validField(!rows.some(r=>r.id!==id&&r.date===date&&nickname===r.tree),'visitdate','This tree has a visit on that date. Edit the existing visit or choose another date.'))return
 const old=rows.find(r=>r.id===id)?.photoId
 const photoId=changed?(url?await photos.save(url):null):editor.photoId
 const saved=id||idNew(),slot=nickname.normalize('NFC').toLowerCase()+' '+date,body=JSON.stringify({tree:nickname,date,note,stage,photoId})
 let out
 try{
  const block=' NOT EXISTS (SELECT 1 FROM entries WHERE slot=? AND id<>?)'
  out=rev?await cove.sql.execute('UPDATE entries SET body=?,slot=?,rev=rev+1 WHERE id=? AND rev=? AND'+block,[body,slot,saved,rev,slot,saved]):await cove.sql.execute('INSERT INTO entries (id,rev,body,slot) SELECT ?,1,?,? WHERE'+block,[saved,body,slot,slot,saved])
 }catch{
  if(photoId!==old)await tidy(photoId)
  must(false,'Visit save unconfirmed. Refresh to check your records on the Mac.')
 }
 if(out?.changes===0){
  if(photoId!==old)await tidy(photoId)
  must(false,'This visit changed elsewhere or the date was taken. Refresh the journal first.')
 }
 await reloadRows()
 tree=nickname;season=date.slice(0,4);tab='journal'
 const others=visits().filter(r=>r.id!==saved)
 const previous=pair.filter(v=>others.some(r=>r.id===v))
 pair=id&&previous.length===1?[previous[0],saved]:others.length?[others[0].id,saved]:[saved]
 closeSheet();render();window.scrollTo(0,0);toast(ctx().phone?'Visit saved on your Mac.':'Visit saved on this Mac.')
 if(old!==photoId)await tidy(old)
}
Object.assign(actions,{
 nav(v){tab=v;render();window.scrollTo(0,0)},
 group(g){grouping=g;render();if(ctx().phone)window.scrollTo(0,0);rise($('.chart'),g==='year'?-12:12,0)},region(i){updateSeason(()=>{station=+i})},
 edition(i){if(edition!==+i)changePrint(0,()=>{edition=+i})
 markChoice($('.ink[aria-pressed=true] span'));rise($('.palette small'),0,4,180)},
 letter:lettering,
 inspect(){
 const c=$('canvas')
 must(c?.dataset.ready==='true','Wait for your print to finish.')
 const img='<img class="largePrint" alt="'+esc(c.getAttribute('aria-label'))+'" src="'+c.toDataURL()+'">'
 const options=ctx().phone?act('zoom',icon('ZoomIn')+'Zoom in','quiet'):''
 sheet(prints[edition]+' · 1200 × 1500',ctx().phone?'<div class="printWindow">'+img+'</div>':img,options+savePrint())
 if(ctx().phone){const w=$('.printWindow');w.onclick=e=>{if(!pending&&e.target.matches('img'))actions.zoom($('[data-a="zoom"]'),e)}}
 },
 zoom(el,event){
  const w=$('.printWindow'),image=w.querySelector('img')
 const previous=image.getBoundingClientRect()
 const px=event?(event.clientX-previous.left)/previous.width:.5
 const py=event?(event.clientY-previous.top)/previous.height:.5
 const big=w.classList.toggle('closer')
  el.innerHTML=big?icon('Maximize2')+'Fit print':icon('ZoomIn')+'Zoom in'
  w.scrollTo(px*w.scrollWidth-w.clientWidth/2,py*w.scrollHeight-w.clientHeight/2)
 if(motionOn()){
 const current=image.getBoundingClientRect()
 image.animate([{transformOrigin:'0 0',transform:`translate(${previous.left-current.left}px,${previous.top-current.top}px) scale(${previous.width/current.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:250,easing:glide})
 }
 },
 both(k){const list=visits();pair=[k==='ends'?list[0].id:list.at(-2).id,list.at(-1).id];render()},
 swap(old,next){pair=pair.map(id=>id===old?next:id);closeSheet();render()},
 compareYears(){grouping='year';actions.nav('timeline')},
 stationSheet,station(i){station=+i;closeSheet();render();if(tab!=='timeline')actions.view()},
 view(){
  if(ctx().phone){if(tab==='timeline'){actions.nav('archive');rise($('.mount'),0,13,260)}else if(tab==='journal')actions.inspect();else window.scrollTo(0,0);return}
  $('.press').scrollIntoView({block:'start'})
 },
 flip(n){
 changePrint(Math.sign(n),()=>{year=2016+(year-2016+Number(n)+10)%10})
 $('[data-a="flip:'+n+'"]')?.focus({preventScroll:true})
 },
 year(v){updateSeason(()=>{year=+v});$('[data-a="year:'+v+'"]').focus({preventScroll:true})},
 sighting:visitDetail,method:showMethod,new(){return openEditor()},again(){return openEditor({},tree)},
 edit(id){return openEditor(rows.find(r=>id===r.id))},
 closed(){editor=null;clearTimeout(proofTimer);proofGeneration++},
 stage(i){editor.stage=stages[i];showStages();markChoice($('#stage .chosen .botany'))},
 trees(){if(ctx().phone)return sheet('My trees','<div class="stationIndex myTrees">'+trees().map((t,i)=>{const dates=ordered().filter(r=>r.tree===t);return act('tree:'+i,seal()+'<span><b translate="no">'+esc(t)+'</b><small>'+dates.length+(dates.length===1?' visit':' visits')+' · Last seen '+fmt(dates.at(-1).date)+'</small></span>'+icon(t===tree?'Check':'ChevronRight',16),t===tree?'chosen':'')}).join('')+'</div>');sheet('My trees','<div class="stack">'+trees().map((t,i)=>act('tree:'+i,esc(t)+(t===tree?icon('Check'):''),t===tree?'chosen':'')).join('')+'</div>')},
 tree(i){tree=trees()[i];season='';pair=[];closeSheet();render()},
 season(v){season=v;pair=[];render()},
 pair(id){
 if(pair.includes(id)){if(pair.length===1)return toast('Keep one visit on the print.');pair=pair.filter(k=>k!==id)}
 else if(pair.length===2){
 const next=visits().find(r=>r.id===id)
 return sheet('Replace a date',`<p>Add ${fmt(next.date)} to your print. Choose which visit to replace.</p><div class="stack">${selection().map(r=>act('swap:'+r.id+':'+id,icon('ArrowLeftRight')+fmt(r.date)+' · '+r.stage)).join('')}</div>`)
 }
 else pair.push(id)
 render();markChoice($$('.visitmain').find(el=>el.dataset.a==='pair:'+id)?.querySelector('.tick'))
 },
 share(){share(message(selection()))},list(){return saveText('Petal-Press-'+season+'.csv',csv(visits()))},
 capture:async()=>{const url=await photos.capture();if(url&&editor)changePhoto(url)},
 cut:async()=>{const url=await photos.cut(editor.url||undefined);if(url&&editor)changePhoto(url)},
 clear(){changePhoto(null)},undo(){Object.assign(editor,editor.undo,{undo:null});photoBox()},
 save:saveVisit,drop(){const r=rows.find(r=>r.id===editor.id)
 confirmDrop('Delete this visit?',r.tree+' · '+fmt(r.date)+'. Unused photos are also removed on this Mac.',async()=>{await deleteRow(r);closeSheet();render();toast('Visit deleted.');await tidy(r.photoId)})},
 async print(){
 const canvas=$('canvas')
 must(canvas?.dataset.ready==='true','Wait for the print to finish loading.')
 must(can('media.export'),'Open this copy on Mac and allow file export.')
 const res=await cove.media.export({name:'Petal-Press-'+prints[edition]+'-'+(tab==='archive'?cities[station].name+'-'+year:'Visits-'+season)+'.png',dataUrl:canvas.toDataURL('image/png')})
 toast(res?.downloaded?'PNG download started.':'Export cancelled.')
 }
})
document.addEventListener('keydown',event=>{
 if(!$('#shade').hidden||tab!=='archive'||event.altKey||event.metaKey||event.ctrlKey)return
 if(!['ArrowLeft','ArrowRight'].includes(event.key))return
 const item=event.target.closest('.chartline')
 event.preventDefault()
 actions.flip(event.key==='ArrowLeft'?'-1':'1')
 if(item)$('.chartline.selected')?.focus({preventScroll:true})
})
let swipe,tapTarget
document.addEventListener('pointerdown',e=>{
 if((tab==='archive'||ctx().phone)&&e.target.closest('.mount canvas, .proof')&&e.isPrimary){
 tapTarget=null
 swipe={x:e.clientX,y:e.clientY,el:e.target.closest('.mount')};e.target.setPointerCapture(e.pointerId)
 }
})
document.addEventListener('pointermove',e=>{
 if(!swipe||!e.isPrimary||!ctx().phone||tab!=='archive')return
 const dx=e.clientX-swipe.x
 if(!swipe.drag&&Math.abs(dx)<Math.max(8,1.2*Math.abs(e.clientY-swipe.y)))return
 swipe.drag=true
 if(!motionOn())return
 swipe.el.style.translate=Math.sign(dx)*Math.min(68,Math.abs(dx)*.54)+'px 0'
 swipe.el.style.rotate=Math.sign(dx)*Math.min(3,Math.abs(dx)*.02)+'deg'
})
function release(){
 if(swipe?.drag){
 const m=swipe.el
 if(m.isConnected&&motionOn())m.animate([{translate:m.style.translate,rotate:m.style.rotate},{translate:'0 0',rotate:'0deg'}],{duration:198,easing:glide})
 m.style.translate='';m.style.rotate=''
 }
 swipe=null
}
document.addEventListener('pointercancel',release)
document.addEventListener('pointerup',e=>{
 if(swipe&&e.isPrimary){
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y
 if(tab==='archive'&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)actions.flip(dx<0?1:-1)
 else if(ctx().phone&&!swipe.drag&&Math.hypot(dx,dy)<9){
  tapTarget=e.target
 }
 release()
 }
})
// Wait for the completed tap so its compatibility click cannot reach the new zoom target.
document.addEventListener('click',e=>{
 const canvas=tapTarget
 tapTarget=null
 if(!canvas||e.target!==canvas||!$('#shade').hidden)return
 if(canvas.dataset.ready==='true')actions.inspect()
 else toast('Your print is still loading.')
})
start(render,()=>ordered().reverse().map(r=>({label:r.tree,detail:r.date+' · '+r.stage,content:message([r])})))

