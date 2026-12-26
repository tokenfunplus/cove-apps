'use strict'
const dockArt={
 archive:'<path d="m6 5 14-2 2.5 16-3 .5"/><rect class="inkFill" x="3" y="6.5" width="16" height="16" rx="2"/><path class="knockout" d="M3.8 18.5 8 14l3.7 3.1 2.2-2 4.1 4"/><circle class="knockout" cx="13.8" cy="11.2" r="1.4"/>',
 timeline:'<circle cx="13" cy="13" r="2" fill="currentColor" stroke="none"/>'+[0,72,144,216,288].map(d=>`<path class="inkFill" transform="rotate(${d} 13 13)" d="M13 10C10 8.5 8.1 4.7 11.4 2L13 3.6 14.6 2C17.9 4.7 16 8.5 13 10Z"/>`).join(''),
 journal:'<path class="inkFill" d="M5 21V6a3 3 0 0 1 3-3h13v16H8a2 2 0 1 0 0 4h13m-1.5-3.8v3"/><path class="knockout" d="M10 16q.6-2.4 2.7-4.4m-1 1.1C8.5 7.5 15 8 17 6.1q.3 7-5.3 6.6Z"/>'
}
// The selected dot and stems use each station's first-flower dates relative to its normal.
function flowerTrace(){
 const site=cities[station],normal='2000-'+site.normal[0]
 const dates=site.years.map(([y,m])=>[y,gap(normal,'2000-'+m)])
 const max=Math.max(1,...dates.map(([,d])=>Math.abs(d)))
 return `<svg class="flowerTrace" viewBox="0 0 114 42" fill="none" aria-hidden="true">
 <path d="M0 21h114" stroke="currentColor" opacity=".44" stroke-dasharray="2 2"/>
 ${dates.map(([y,d],i)=>{
 const x=7+i*11,h=21-16*d/max
 return `<path d="M${x} 21V${h}" stroke="currentColor" stroke-width="1.5" opacity=".7"/><circle cx="${x}" cy="${h}" r="${y===year?4.2:2.5}" fill="${y===year?'var(--rust)':'currentColor'}"/>`
 }).join('')}</svg>`
}
function editionMark(i){
 return `<span><img draggable="false" src="${PLATES[i]}" alt=""></span>`
}
function changePrint(dir,apply){
 const phone=ctx().phone,old=phone&&motionOn()&&$('.mount')
 const prev=old?.querySelector?.('canvas[data-ready=true]')
 apply()
 render()
 const next=$('.mount')
 if(!next||!prev)return
 // Keep the last print on top until its successor has been painted.
 const copy=document.createElement('canvas')
 copy.className='retiring'
 copy.setAttribute('aria-hidden','true')
 copy.width=600;copy.height=750
 copy.getContext('2d').drawImage(prev,0,0,600,750)
 next.append(copy)
 const depart=()=>{
 if(!copy.isConnected)return
 if(!motionOn()){copy.remove();return}
 const fade=copy.animate(dir?[{translate:old.style.translate||'0 0',rotate:old.style.rotate||'0deg'},{translate:-dir*104+'px 0',rotate:-dir*6+'deg',opacity:0}]:[{opacity:1},{opacity:0}],{duration:dir?295:265,easing:glide})
 fade.onfinish=()=>copy.remove()
 if(dir)rise($('.folioYear'),dir*8,0,210)
 }
 const canvas=next.querySelector('canvas')
 const observer=new MutationObserver(()=>{if(canvas.dataset.ready==='true'){observer.disconnect();depart()}})
 observer.observe(canvas,{attributes:true,attributeFilter:['data-ready']})
 setTimeout(()=>{observer.disconnect();copy.remove()},1100)
}

