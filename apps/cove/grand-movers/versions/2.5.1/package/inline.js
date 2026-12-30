(async()=>{
 const {t,langs}=Words,card=document.getElementById('card');
 await Promise.all([cove.ready,Studio.ready]);
 function render(ctx){
  const rows=(ctx.snapshot?.items||[]).filter(v=>Motor.parse(v.detail?.split(' · ')[0]||''));
  if(!rows.length){
   // Legacy delivery snapshots retain their human-readable receipt.
   const legacy=(ctx.snapshot?.items||[]).filter(x=>typeof x.content==='string'&&/GM1-\d{2}-[A-Z0-9]{2}/.test(x.content.slice(0,90)));
   card.replaceChildren();
   for(const rec of legacy){
    const el=document.createElement('p');el.className='card';
    el.style.whiteSpace='pre-wrap';el.textContent=rec.content.split('\n').slice(0,4).join('\n').slice(0,450);card.append(el);
   }
   if(!legacy.length)card.textContent=t('invalid');
   return;
  }
  let idx=0;
  function show(){
   const row=rows[idx],lang=row.content.split('\n').at(-1);
   document.documentElement.lang=langs.includes(lang)?lang:'en';
   const [code,...desc]=row.detail.split(' · '),{track,d,road}=Motor.parse(code);
   card.innerHTML='<b>'+t('track'+track)+' · '+t(d.i)+'</b><canvas width="480" height="220"></canvas><strong>'+code+'</strong><div id="desc"></div>'+
    (cove.supports?.('ui.openPanelWithDraft')?'<button id="open" class="red">'+t('open')+'</button>':'')+(rows.length>1?'<button id="next">'+(idx+1)+' / '+rows.length+' ›</button>':'');
   document.getElementById('desc').textContent=desc.join(' · ');
   const c=Studio.setup(card.querySelector('canvas'),480,220),g=Motor.geometry(d);
   const scale=Math.min(2.2,226/Math.max(...d.w.map(q=>Math.abs(q[0])+Motor.extent(q))),130/Math.max(...d.w.map(q=>q[1]+6+Motor.extent(q))));
   if(road){card.querySelector('canvas').insertAdjacentHTML('afterend','<canvas class="roadPreview" width="460" height="80"></canvas>');Studio.preview(card.querySelector('.roadPreview'),road)}
   if(d.train?.length||d.pod)Mischief.drawBuild(c,d,null,480,220);else{c.translate(240,d.parts?.length?112:84);const k=d.parts?.length?Math.min(scale,1.04):scale;c.scale(k,k);Studio.car(c,d,g,{x:g.cx,y:g.cy,a:0,s:[0,0],spin:[0,0]})}
   const open=document.getElementById('open');
   if(open)open.onclick=async()=>{try{if(!(await cove.ui.openPanelWithDraft(code)).ok)throw Error()}catch{open.textContent=t('fail')}};
   if(rows.length>1)document.getElementById('next').onclick=()=>{idx=(idx+1)%rows.length;show()};
  }
  show();
 }
 cove.ui.onContextChange(render);render(cove.ui.getContext());
 if(cove.supports?.('ui.setInlineHeight'))new ResizeObserver(()=>cove.ui.setInlineHeight(Math.ceil(card.offsetHeight)+18).catch(()=>{})).observe(card);
})();
