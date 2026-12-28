(() => {
  'use strict'
  const host=window.cove
  const root=document.getElementById('proof')
  let zh=false,items=[],index=0,zoom=false
  const positions=new Map()
  const t=(a,b)=>zh?b:a
  const button=(label,fn)=>{
    const b=document.createElement('button')
    b.type='button';b.className='narrow';b.textContent=label;b.onclick=fn
    return b
  }
  function render(focus){
    document.documentElement.lang=zh?'zh-Hans':'en'
    const item=items[index]
    root.replaceChildren()
    if(!item){root.textContent=t('No saved proof was selected.','没有选中留样。');return}
    const head=document.createElement('div')
    head.className='row'
    const name=document.createElement('b')
    name.textContent=item.label
    head.append(name,button(t('中文','EN'),()=>{zh=!zh;render('lang')}))
    const body=document.createElement('div')
    body.className='mini-proof'+(zoom?' detail':'')
    const src=item.thumbnail
    if(/^data:image\/(?:png|webp);base64,/.test(src)){
      const img=new Image()
      img.alt=t('Saved flattened preview','已保存的合并留样')
      img.src=src
      body.tabIndex=0
      body.setAttribute('aria-label',t('Shared preview. Enter to change zoom.','留样预览，按回车切换缩放。'))
      img.onclick=()=>{zoom=!zoom;render('zoom')}
      body.onkeydown=e=>{
        if(e.key==='Enter'){e.preventDefault();zoom=!zoom;render('zoom')}
      }
      body.append(img)
    }else body.textContent=item.content||item.detail
    const foot=document.createElement('div')
    foot.className='pair'
    const value=document.createElement('span')
    value.textContent=item.detail
    foot.append(value)
    if(body.querySelector('img')){
      const toggle=button(zoom?t('Fit','全图'):t('Closer','放大'),()=>{zoom=!zoom;render('zoom')})
      toggle.id='zoom';foot.append(toggle)
    }
    if(items.length>1){
      const turn=(n,id)=>{index=(index+n+items.length)%items.length;zoom=false;render(id)}
      const prev=button('←',()=>turn(-1,'prev'))
      prev.id='prev';prev.setAttribute('aria-label',t('Previous saved proof','上一张留样'));foot.append(prev)
      const next=button((index+1)+'/'+items.length+' →',()=>turn(1,'next'))
      next.id='next';next.setAttribute('aria-label',t('Next saved proof','下一张留样'));foot.append(next)
    }
    head.querySelector('button').id='lang'
    root.append(head,body,foot)
    const image=body.querySelector('img')
    if(zoom&&image){
      const viewer=document.createElement('div')
      viewer.className='reading'
      viewer.hidden=true
      const slider=document.createElement('input')
      slider.type='range';slider.id='position';slider.min='0';slider.max='100';slider.value='0'
      slider.setAttribute('aria-label',t('Position in saved preview','留样阅读位置'))
      const progress=document.createElement('output')
      progress.setAttribute('for',slider.id)
      const distance=()=>Math.max(0,body.scrollHeight-body.clientHeight)
      const setPosition=ratio=>{
        if(!body.isConnected)return
        positions.set(index,ratio)
        progress.textContent=Math.round(100*ratio)+'%'
        slider.value=String(Math.round(100*ratio))
        slider.setAttribute('aria-valuetext',progress.textContent)
      }
      const move=ratio=>{body.scrollTop=ratio*distance();setPosition(ratio)}
      slider.oninput=()=>move(Number(slider.value)/100)
      body.onscroll=()=>{if(distance())setPosition(body.scrollTop/distance())}
      viewer.append(button(t('Top','顶部'),()=>move(0)),slider,progress,button(t('End','底部'),()=>move(1)))
      root.insertBefore(viewer,foot)
      const sync=()=>{
        if(!body.isConnected||!image.naturalWidth)return
        const prior=positions.get(index)||0
        viewer.hidden=distance()<2
        if(!viewer.hidden)move(prior)
      }
      image.onload=sync
      const size=new ResizeObserver(()=>body.isConnected?sync():size.disconnect())
      size.observe(image)
      sync()
    }
    if(focus)document.getElementById(focus)?.focus({preventScroll:true})
  }
  ;(async()=>{
    await host.ready
    const snap=host.ui.getContext().snapshot
    items=Array.isArray(snap?.items)?snap.items:snap?.text?[{label:'Scroll Stitch',content:snap.text}]:[]
    zh=/[\u4e00-\u9fff]/.test(items[0]?.label)
    render()
    if(host.supports('ui.setInlineHeight')){
      let last
      const sync=()=>{
        const h=Math.max(120,Math.min(600,Math.ceil(root.getBoundingClientRect().height)+4))
        if(last!==h){last=h;host.ui.setInlineHeight(h).catch(()=>{})}
      }
      new ResizeObserver(sync).observe(root)
      sync()
    }
  })().catch(()=>{root.textContent=t('Open the saved selection again to see this proof.','请重新打开已保存的记录查看留样。')})
})()
