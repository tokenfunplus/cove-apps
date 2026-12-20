'use strict'

// IDs match the travel backgrounds. Keep only the original credits in JPEGs.
const travelPhotos = [
  ['Chureito_Pagoda_and_Mount_Fuji_20241022.jpg','Supanut Arunoprayote','4.0'],
  ['Tokyo_Tower,_Minato_City.jpg','David Kernan','4.0'],
  ['Kinkakuji_Temple_-_Kyoto_(27311145467).jpg','Ajay Suresh','2.0'],
  ['Eiffel_Tower_@_Seine_@_Paris_(25463344431).jpg','Guilhem Vellut','2.0'],
  ['Blue_Domed_Church_-_Oia,_Santorini,_Greece_-_20_July_2008.jpg','George M. Groutas','2.0'],
  ['Big_Ben_and_the_Palace_of_Westminster_at_Blue_Hour.jpg','Grizzlyil','4.0']
].map(([file,author,version])=>[
  file.replaceAll('_',' ')+' by '+author,
  'https://commons.wikimedia.org/wiki/File:'+file,
  'CC BY '+version+' | https://creativecommons.org/licenses/by/'+version+'/'
].join('\n'))

function locationAttribution(filename){
  // The second print layout includes both strips. In the three other
  // layouts the editor uses the active strip, including for the grid.
  const strips=/^Pika-Roll-[134]\.jpg$/.test(filename)?[S.pick]:[0,1]
  const used=new Set(S.frames.flatMap(frame=>strips.map(k=>frame.portraits?.[k]?.scene)))
  const photos=travelPhotos.filter((_,index)=>used.has(index+1))
  if(!photos.length)return ''
  return ['Pika Roll | Background photography from Wikimedia Commons. Images were cropped, resized and converted to WebP for use in this composite.',...photos].join('\n\n')
}

function showLocationCredits(){
  if(document.querySelector('#travelCredits'))return
  const dialog=document.createElement('dialog')
  dialog.id='travelCredits'
  dialog.setAttribute('aria-labelledby','travelTitle')
  dialog.setAttribute('aria-describedby','travelInfo')
  dialog.innerHTML=`<style>
    #travelCredits{width:min(580px,94vw);max-width:none;max-height:90dvh;padding:0;border:1px solid #fff3e9;border-radius:22px;background:#fffaf6;color:#491d2d;box-shadow:0 16px 55px #3f091e40;overscroll-behavior:contain}
    #travelCredits::backdrop{background:#2e101b91;backdrop-filter:blur(4px)}
    #travelCredits[open]{display:flex;flex-direction:column}
    #travelCredits header,#travelCredits footer{position:static;display:flex;align-items:center;gap:10px;height:auto;padding:12px 18px;background:none}
    #travelCredits h2{font-size:18px;line-height:1.25;margin:0;flex:1}
    #travelCredits button{min-height:36px;padding:6px 14px;background:#ffe4e7;color:#a5163b;font-size:13px;border-radius:16px;flex:none}
    #travelCredits button:focus-visible,#travelCredits article:focus-visible{outline:2px solid #ad1d49;outline-offset:-2px}
    #travelCredits article{overflow:auto;min-height:92px;padding:12px 18px;overscroll-behavior:contain;background:#fff0ec;user-select:text;-webkit-user-select:text}
    #travelCredits p,#travelCredits section{margin:0;font-size:13px;line-height:1.55}
    #travelCredits section{display:block;margin-top:12px;background:white;padding:12px;border-radius:12px;overflow-wrap:anywhere;white-space:pre-line}
    #travelCredits h3{color:#a5163b;font-size:14px;margin:0 0 4px}
    #travelCredits footer{font-size:12px;color:#774052}
  </style>
  <header><h2 id="travelTitle">${T('Travel photo credits','旅行背景图片来源','旅の背景写真のクレジット')}</h2>
    <button type="button" autofocus>${T('Close','关闭','閉じる')}</button></header>
  <article tabindex="0"><p id="travelInfo">${T(
    'The photos below come from Wikimedia Commons. We cropped and resized them, then converted them to WebP for this app.',
    '背景照片来自维基共享资源，经过裁切、缩放和 WebP 转换。以下为原图作者、来源和授权条款。',
    '背景にはウィキメディア・コモンズの写真を使用しています。写真はトリミング、サイズ調整、WebP 変換を行いました。'
  )}</p></article>
  <footer><button type="button">${T('Select all','全选','すべて選択')}</button>
    ${T('Copy the selected credits using your device’s Copy command.','选中后可用系统的“复制”命令保存署名信息。','選択した内容は端末の「コピー」で保存できます。')}</footer>`
  const names=T('Mount Fuji|Tokyo Tower|Kyoto|Paris|Santorini|London','富士山|东京塔|京都金阁寺|巴黎|圣托里尼|伦敦','富士山|東京タワー|京都・金閣寺|パリ|サントリーニ島|ロンドン').split('|')
  const body=dialog.querySelector('article')
  for(const [i,photo] of travelPhotos.entries()){
    const section=document.createElement('section'),title=document.createElement('h3')
    title.textContent=names[i]
    section.append(title,photo)
    body.append(section)
  }
  dialog.querySelector('footer button').onclick=()=>{
    const range=document.createRange(),selection=window.getSelection()
    range.selectNodeContents(body)
    selection.removeAllRanges()
    selection.addRange(range)
  }
  dialog.querySelector('header button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  dialog.onclick=e=>{
    e.stopPropagation()
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }
  dialog.onkeydown=e=>e.stopPropagation()
  document.body.append(dialog)
  dialog.showModal()
}
