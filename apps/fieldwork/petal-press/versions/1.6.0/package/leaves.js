'use strict'
// Keep the same visual scale for every row in a date index.
function dateIndex(items,years){
 const dayOf=d=>day('2000-'+d)
 const first=Math.min(...items.map(r=>dayOf(r.normal[0])))-2
 const last=Math.max(...items.map(r=>dayOf(r.normal[1])))+2
 const pos=d=>100*(dayOf(d)-first)/(last-first)
 return `<div class="stationNote"><span>${years?cities[station].name+' · 2016–2025':'Somei-yoshino · 1991–2020 normals'}</span>First flower to full bloom</div>
 <div class="stationIndex seasonalIndex ${years?'yearIndex':''}">${items.map(({name,normal,i})=>{
 const chosen=years?i===year:i===station
 const dates=normal.map(d=>fmt('2000-'+d,false)).join(' – ')
 return act((years?'pickYear:':'station:')+i,`<b>${name}</b><span class="period" aria-hidden="true"><i style="left:${pos(normal[0])}%;right:${100-pos(normal[1])}%"></i></span><small>${dates}</small>${chosen?seal():icon('ChevronRight',14)}`,chosen?'chosen':'','aria-pressed="'+chosen+'"')
 }).join('')}</div>`
}
function dressSheet(panel){
 const h=panel.querySelector('#sheetName')
 h.insertAdjacentHTML('afterbegin',seal())
 if(panel.querySelector('.stationIndex'))requestAnimationFrame(()=>{
 const row=panel.querySelector('.stationIndex .chosen')
 if(!row)return
 const scroll=panel.querySelector('.sbody')
 const cut=row.getBoundingClientRect().bottom-scroll.getBoundingClientRect().bottom
 if(cut>0)scroll.scrollTop+=cut+12
 })
}
function dressCalendar(cal){
 const label=cal.closest('.datePage').querySelector('h3')
 if(!label.querySelector('svg'))label.insertAdjacentHTML('afterbegin',seal())
 const name=val('tree').trim().replace(/\s+/g,' ').normalize('NFC').toLowerCase()
 const seen=rows.filter(r=>r.id!==editor?.id&&r.tree.normalize('NFC').toLowerCase()===name)
 let found=false
 for(const btn of cal.querySelectorAll('.days fw-action,.monthGrid fw-action')){
 const d=btn.dataset.a.split(':').at(-1)
 if(!seen.some(r=>r.date.startsWith(d)))continue
 btn.classList.add('recorded')
 btn.setAttribute('aria-label',(btn.getAttribute('aria-label')||btn.textContent)+', visit recorded')
 found=true
 }
 if(found)cal.querySelector('.quickDates').insertAdjacentHTML('beforebegin','<small class="calendarKey">Visits to this tree</small>')
}
function seasonsHeading(r){
 return `<div class="line seasonMast"><h1>${seal()}Seasons</h1>${act('stationSheet',r.city+icon('ChevronDown',15),'pick')}${languageTool()}</div>
 <div class="line compareTools">${seg('group',[['year','10 years'],['city','12 cities']],grouping)}
 <span class="pager">${tool('flip:-1','ChevronLeft','Previous season','quiet')}${act('yearSheet','<b>'+year+'</b>'+icon('ChevronDown',13),'yearButton','aria-label="Choose a year, '+year+'"')}${tool('flip:1','ChevronRight','Next season','quiet')}</span></div>`
}
function bloomNotes(){
 const record=reference()
 const label=(d,i)=>`<div>${botanical(i)}<span><b>${i===1?'First flower':'Full bloom'} · ${fmt(d,false)}</b><small>${i===1?'About five or six flowers are open.':'Roughly 80% of the flowers are open.'}</small></span></div>`
 sheet('Reading the almanac',`<div class="reading">
 <div class="eyebrow">${record.city} &nbsp; / &nbsp; ${year} &nbsp; · &nbsp; Somei-yoshino</div>
 ${label(record.first,1)}${label(record.full,2)}
 <p>Each line runs from first flower to full bloom. On this print, ${gap(record.first,record.full)} petals count the days between them.</p>
 <h3>Reading the dates</h3><p>Norm marks the 1991–2020 averages. The median is the middle interval across the years or cities shown. On the print’s small chart, dots above the line mean a later first flower. The red dot marks the selected year.</p>
 <h3>About these records</h3><p>Japan Meteorological Agency (JMA) dates cover 12 reference trees from 2016 to 2025. They cannot predict your tree’s timing. The seasonal scenes are AI artwork. Your journal uses your own photos.</p>
 <h3>JMA tables · offline edition</h3>${sources.map((url,i)=>`<div class="citation"><strong>${i<2?'First flowering':'Full bloom'} · ${i%2?'2021–25':'2016–20'}</strong><small>${esc(url)}</small></div>`).join('')}</div>`)
}
function firstLeaf(){
 return `<section class="empty firstLeaf">${languageTool()}<figure><img src="${EDITIONS[edition]}" alt="Decorative cherry blossom artwork"><figcaption><span>First leaf</span>${seal()}</figcaption></figure>
 <div class="stack"><h1>Meet a tree <i>twice.</i></h1><p>${writable()?'Name a tree and note what you see. Come back another day to put both visits on one print. Photos are optional.':'Your tree visits will appear here. You can still explore ten years of cherry blossoms.'}</p>
 ${writable()?act('new',icon('Pencil',16)+'Record a visit','primary'):''}${act('nav:archive','Browse the almanac'+icon('ArrowRight',15),'link')}</div></section>`
}
// Animate the selected range in place without moving the chart under the finger.
function updateSeason(apply){
 const top=scrollY
 const old=$('.chartline.selected .track>span')?.getBoundingClientRect()
 apply()
 render()
 if(!ctx().phone)return
 window.scrollTo(0,top)
 const bar=$('.chartline.selected .track>span')
 if(!motionOn()||!old||!bar)return
 const now=bar.getBoundingClientRect()
 const dy=old.top-now.top
 if(Math.abs(dy)<innerHeight*.58&&Math.abs(dy)>1){
 const trail=bar.cloneNode(false)
 trail.className='trail'
 bar.parentNode.append(trail)
 const a=trail.animate([{opacity:.68,translate:(old.left-now.left)+'px '+dy+'px',width:old.width+'px'},{opacity:0,translate:'0 0',width:now.width+'px'}],{duration:260,easing:glide})
 a.finished.then(()=>trail.remove(),()=>trail.remove())
 }
 markChoice(bar)
 rise($('.seasonCard .dateRange'),0,5)
}
Object.assign(actions,{
 yearSheet(){
 const items=cities[station].years.map(([y,a,b])=>({name:y,normal:[a,b],i:y})).reverse()
 sheet('Choose a year',dateIndex(items,true))
 },
 pickYear(y){closeSheet();updateSeason(()=>{year=+y})}
})

// Horizontal gestures keep the date grid and visit history in the same context.
let turningPage
document.addEventListener('pointerdown',event=>{
 if(!ctx().phone||event.pointerType!=='touch'||!event.isPrimary)return
 const page=event.target.closest('.datePage .days,.datePage .monthGrid,.visitDetail')
 if(page)turningPage={page,id:event.pointerId,x:event.clientX,y:event.clientY}
})
document.addEventListener('pointercancel',()=>{turningPage=null})
document.addEventListener('pointerup',event=>{
 const start=turningPage
 if(!start||start.id!==event.pointerId)return
 turningPage=null
 if(!start.page.isConnected||pending)return
 const dx=event.clientX-start.x,dy=event.clientY-start.y
 if(Math.abs(dx)<48||Math.abs(dx)<1.5*Math.abs(dy))return
 const controls=$$(start.page.matches('.visitDetail')?'.detailPager fw-action':'.datePage .calendar>.line .square')
 if(controls.length===2)run(controls[dx<0?1:0])
})
