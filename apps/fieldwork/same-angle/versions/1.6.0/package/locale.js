'use strict'
const wordbook=Object.create(null),patterns=[]
function registerPhrases(list){patterns.push(...list)}
const supported=['en','zh','ja','es']
const languages={en:'English',zh:'\u7b80\u4f53\u4e2d\u6587',ja:'\u65e5\u672c\u8a9e',es:'Español'}
const localeCodes={en:'en',zh:'zh-Hans',ja:'ja',es:'es'}
const firstLanguage=()=>navigator.languages.map(l=>l.split('-')[0]).find(l=>supported.includes(l))||'en'
let preference='auto',uiLang=firstLanguage()
const localized=(en,zh,ja,es)=>[en,zh,ja,es][supported.indexOf(uiLang)]
function setLanguage(choice){
 preference=choice
 uiLang=choice==='auto'?firstLanguage():choice
 document.documentElement.lang=localeCodes[uiLang]
}
async function readLanguage(){
 try{
 const [saved]=await cove.sql.query('SELECT value FROM app_preferences WHERE name=?',['language'])
 setLanguage(supported.includes(saved?.value)?saved.value:'auto')
 }catch{setLanguage('auto')}
}
function languageTool(){
 const name=localized('Language','\u8bed\u8a00','\u8a00\u8a9e','Idioma')
 const glyph='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h13M8.5 3v3m4 0c-1 5-4 9-10 12m2-9c1 3 3 5 6 7M12 21l4.5-11h1L22 21m-8-4h6"/></svg>'
 return act('languages',glyph,'languageTool quiet','aria-label="'+name+'" title="'+name+'"')
}
actions.languages=()=>{
 const title=localized('Language','\u8bed\u8a00','\u8a00\u8a9e','Idioma')
 const system=localized('Device language','\u8ddf\u968f\u7cfb\u7edf','\u7aef\u672b\u306e\u8a00\u8a9e','Idioma del dispositivo')
 const choices={auto:system,...languages}
 const note=writable()?localized('Saved for this copy on your Mac.','\u8bbe\u7f6e\u4f1a\u4fdd\u5b58\u5728 Mac \u4e0a\u7684\u8fd9\u4efd\u5e94\u7528\u4e2d\u3002','\u3053\u306e\u8a2d\u5b9a\u306f Mac \u4e0a\u306e\u3053\u306e\u30a2\u30d7\u30ea\u306b\u4fdd\u5b58\u3055\u308c\u307e\u3059\u3002','Se guarda en esta copia en tu Mac.'):localized('Applies until you close this view.','\u672c\u6b21\u6253\u5f00\u671f\u95f4\u6709\u6548\u3002','\u3053\u306e\u753b\u9762\u3092\u9589\u3058\u308b\u307e\u3067\u6709\u52b9\u3067\u3059\u3002','Se aplica hasta cerrar esta vista.')
 sheet(title,'<div class="languageList" translate="no">'+Object.entries(choices).map(([key,label])=>act('setLanguage:'+key,'<span lang="'+(localeCodes[key]||localeCodes[uiLang])+'">'+label+'</span>'+(key==='auto'?'<small>'+languages[firstLanguage()]+'</small>':'')+(preference===key?icon('Check',20):''),'','aria-pressed="'+(preference===key)+'"')).join('')+'<p>'+note+'</p></div>')
}
actions.setLanguage=async key=>{
 if(key!=='auto'&&!supported.includes(key))return
 let temporary=false
 if(writable()){
 try{
 await cove.sql.execute('INSERT OR REPLACE INTO app_preferences (name,value) VALUES (?,?)',['language',key])
 }catch{temporary=true}
 }
 if(!$('#sheet .languageList'))return
 const y=scrollY
 setLanguage(key)
 closeSheet()
 render()
 window.scrollTo(0,y)
 if(temporary)toast(localized('Language changed for this session only.','\u4ec5\u5728\u672c\u6b21\u6253\u5f00\u671f\u95f4\u5207\u6362\u8bed\u8a00\u3002','\u4eca\u56de\u306e\u307f\u8a00\u8a9e\u3092\u5909\u66f4\u3057\u307e\u3057\u305f\u3002','Solo se ha cambiado el idioma de esta sesión.'))
}
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const monthsEs=['ene','feb','mar','abr','may','jun','jul','ago','sept','oct','nov','dic']
function localDates(text){
 if(uiLang==='en')return text
 return text.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?\b/g,(_,m,d,y)=>{
 const i=monthNames.indexOf(m)
 return uiLang==='es'?d+' '+monthsEs[i]+(y?' '+y:''):(y?y+'\u5e74':'')+(i+1)+'\u6708'+d+'\u65e5'
 })
}
function tr(text){
 if(uiLang==='en'||!text)return text
 const key=String(text).trim().replace(/\s+/g,' ')
 const i=supported.indexOf(uiLang)-1
 if(wordbook[key])return wordbook[key][i]
 for(const [expression,...values] of patterns){
 if(expression.test(key))return localDates(key.replace(expression,values[i]))
 }
 return localDates(key)
}
function calendarLabel(node,text){
 const parent=node.parentElement
 if(parent.matches('.days small')){
 const day=Array.prototype.indexOf.call(parent.parentElement.children,parent)
 return localized('SMTWTFS','\u65e5\u4e00\u4e8c\u4e09\u56db\u4e94\u516d','\u65e5\u6708\u706b\u6c34\u6728\u91d1\u571f','DLMMJVS')[day]
 }
 if(parent.closest('.calendar')){
 const full=/^([A-Z][a-z]+) (\d{4})$/.exec(text),short=monthNames.indexOf(text)
 if(full){
 const m=monthNames.indexOf(full[1].slice(0,3))
 if(m>=0)return uiLang==='es'?new Date(Date.UTC(+full[2],m,1)).toLocaleString('es',{month:'long',year:'numeric',timeZone:'UTC'}):full[2]+'\u5e74'+(m+1)+'\u6708'
 }
 if(short>=0)return uiLang==='es'?monthsEs[short]:(short+1)+'\u6708'
 }
}
const skipCopy='fw-edit,script,style,svg,[translate="no"],.excerpt,[data-a^="nick:"],.dateButton span'
function localText(node){
 const parent=node.parentElement
 if(!parent||parent.closest(skipCopy))return
 const raw=node.nodeValue,key=raw.trim()
 if(!key||!/[A-Za-z]/.test(key))return
 const result=calendarLabel(node,key)??tr(key)
 if(result!==key)node.nodeValue=raw.slice(0,raw.indexOf(key))+result+raw.slice(raw.indexOf(key)+key.length)
}
const localAttrs=['aria-label','aria-valuetext','data-hint','data-display','alt','title']
function localAttribute(el,name){
 const v=el.getAttribute(name)
 if(!v||el.closest('[translate="no"]'))return
 const translated=tr(v)
 if(translated!==v)el.setAttribute(name,translated)
}
function translateView(root){
 if(uiLang==='en'||!root.isConnected)return
 if(root.nodeType===3)return localText(root)
 if(root.nodeType!==1)return
 const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(nodes.nextNode())localText(nodes.currentNode)
 const fields=[root,...root.querySelectorAll('[aria-label],[aria-valuetext],[data-hint],[data-display],[alt],[title]')]
 for(const el of fields)for(const name of localAttrs)if(el.hasAttribute(name))localAttribute(el,name)
}
// Translate only new presentation nodes. Draft fields and record data stay untouched.
const languageObserver=new MutationObserver(changes=>{
 if(uiLang==='en')return
 for(const change of changes){
  if(change.type==='attributes')localAttribute(change.target,change.attributeName)
  else for(const added of change.addedNodes)translateView(added)
 }
 languageObserver.takeRecords()
})
languageObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:localAttrs})
setLanguage('auto')

Object.assign(wordbook,{
 'Main views':['\u4e3b\u89c6\u56fe','\u30e1\u30a4\u30f3\u753b\u9762','Vistas principales'],
 'Refresh':['\u5237\u65b0','\u66f4\u65b0','Actualizar'],
 'Refresh saved records':['\u5237\u65b0\u5df2\u4fdd\u5b58\u7684\u8bb0\u5f55','\u4fdd\u5b58\u6e08\u307f\u306e\u8a18\u9332\u3092\u66f4\u65b0','Actualizar los registros guardados'],
 'Close':['\u5173\u95ed','\u9589\u3058\u308b','Cerrar'],
 'Cancel':['\u53d6\u6d88','\u30ad\u30e3\u30f3\u30bb\u30eb','Cancelar'],
 'Delete':['\u5220\u9664','\u524a\u9664','Eliminar'],
 'Retry':['\u91cd\u8bd5','\u518d\u8a66\u884c','Reintentar'],
 'Discard changes?':['\u653e\u5f03\u66f4\u6539\uff1f','\u5909\u66f4\u3092\u7834\u68c4\u3057\u307e\u3059\u304b\uff1f','¿Descartar los cambios?'],
 'Your edits have not been saved. You can keep working or close without saving.':[
  '\u66f4\u6539\u5c1a\u672a\u4fdd\u5b58\u3002\u4f60\u53ef\u4ee5\u7ee7\u7eed\u7f16\u8f91\uff0c\u4e5f\u53ef\u4ee5\u4e0d\u4fdd\u5b58\u5c31\u5173\u95ed\u3002',
  '\u5909\u66f4\u306f\u307e\u3060\u4fdd\u5b58\u3055\u308c\u3066\u3044\u307e\u305b\u3093\u3002\u7de8\u96c6\u3092\u7d9a\u3051\u308b\u304b\u3001\u4fdd\u5b58\u305b\u305a\u306b\u9589\u3058\u3066\u304f\u3060\u3055\u3044\u3002',
  'Los cambios aún no se han guardado. Puedes seguir editando o cerrar sin guardar.'
 ],
 'Discard':['\u653e\u5f03\u66f4\u6539','\u7834\u68c4','Descartar'],
 'Keep editing':['\u7ee7\u7eed\u7f16\u8f91','\u7de8\u96c6\u3092\u7d9a\u3051\u308b','Seguir editando'],

 'Date observed':['\u89c2\u5bdf\u65e5\u671f','\u89b3\u5bdf\u65e5','Fecha de observación'],
 'Pick Date observed':['\u9009\u62e9\u89c2\u5bdf\u65e5\u671f','\u89b3\u5bdf\u65e5\u3092\u9078\u629e','Elegir la fecha de observación'],
 'Date observed, Pick date':['\u89c2\u5bdf\u65e5\u671f\uff0c\u9009\u62e9\u65e5\u671f','\u89b3\u5bdf\u65e5\u3001\u65e5\u4ed8\u3092\u9078\u629e','Fecha de observación, elegir fecha'],
 'YYYY-MM-DD':['\u5982 2025-04-01','\u4f8b 2025-04-01','AAAA-MM-DD'],
 'Pick date':['\u9009\u62e9\u65e5\u671f','\u65e5\u4ed8\u3092\u9078\u629e','Elegir fecha'],
 'Close calendar':['\u5173\u95ed\u65e5\u5386','\u30ab\u30ec\u30f3\u30c0ー\u3092\u9589\u3058\u308b','Cerrar el calendario'],
 'Previous month':['\u4e0a\u4e2a\u6708','\u524d\u306e\u6708','Mes anterior'],
 'Next month':['\u4e0b\u4e2a\u6708','\u6b21\u306e\u6708','Mes siguiente'],
 'Previous year':['\u4e0a\u4e00\u5e74','\u524d\u5e74','Año anterior'],
 'Next year':['\u4e0b\u4e00\u5e74','\u7fcc\u5e74','Año siguiente'],
 'Yesterday':['\u6628\u5929','\u6628\u65e5','Ayer'],
 'Today':['\u4eca\u5929','\u4eca\u65e5','Hoy'],

 'Read only · Enable record editing on your Mac to save.':[
  '\u53ea\u8bfb · \u8bf7\u5728 Mac \u4e0a\u5141\u8bb8\u7f16\u8f91\u8bb0\u5f55\u540e\u518d\u4fdd\u5b58\u3002',
  '\u95b2\u89a7\u306e\u307f · \u4fdd\u5b58\u3059\u308b\u306b\u306fMac\u3067\u8a18\u9332\u306e\u7de8\u96c6\u3092\u8a31\u53ef\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Solo lectura · Para guardar, permite editar registros en tu Mac.'
 ],
 'Disconnected · Your saved records are still here.':[
  '\u8fde\u63a5\u5df2\u65ad\u5f00 · \u5df2\u4fdd\u5b58\u7684\u8bb0\u5f55\u4ecd\u5728\u8fd9\u91cc\u3002',
  '\u63a5\u7d9a\u304c\u5207\u308c\u307e\u3057\u305f · \u4fdd\u5b58\u3057\u305f\u8a18\u9332\u306f\u6b8b\u3063\u3066\u3044\u307e\u3059\u3002',
  'Sin conexión · Tus registros guardados siguen aquí.'
 ],
 'Read only · Connect and enable editing on your Mac to save changes.':[
  '\u53ea\u8bfb · \u8bf7\u8fde\u63a5 Mac \u5e76\u5141\u8bb8\u7f16\u8f91\u540e\u518d\u4fdd\u5b58\u66f4\u6539\u3002',
  '\u95b2\u89a7\u306e\u307f · \u5909\u66f4\u3092\u4fdd\u5b58\u3059\u308b\u306b\u306fMac\u306b\u63a5\u7d9a\u3057\u3001\u7de8\u96c6\u3092\u8a31\u53ef\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Solo lectura · Para guardar cambios, conéctate a tu Mac y permite la edición.'
 ],
 'Offline · Draft kept here until you close.':[
  '\u79bb\u7ebf · \u5173\u95ed\u524d\u4f1a\u4fdd\u7559\u8349\u7a3f\u3002',
  '\u30aa\u30d5\u30e9\u30a4\u30f3 · \u9589\u3058\u308b\u307e\u3067\u4e0b\u66f8\u304d\u306f\u6b8b\u308a\u307e\u3059\u3002',
  'Sin conexión · El borrador se conserva hasta que cierres.'
 ],
 'Checking changes on your Mac…':['\u6b63\u5728\u68c0\u67e5 Mac \u4e0a\u7684\u66f4\u6539…','Mac\u306e\u5909\u66f4\u3092\u78ba\u8a8d\u4e2d…','Comprobando cambios en tu Mac…'],
 'Editing paused by the Mac.':['Mac \u5df2\u6682\u505c\u7f16\u8f91\u3002','Mac\u5074\u3067\u7de8\u96c6\u3092\u4e00\u6642\u505c\u6b62\u3057\u307e\u3057\u305f\u3002','Edición en pausa desde el Mac.'],
 'Connection lost. Reconnect to your Mac.':['\u8fde\u63a5\u5df2\u65ad\u5f00\u3002\u8bf7\u91cd\u65b0\u8fde\u63a5 Mac\u3002','\u63a5\u7d9a\u304c\u5207\u308c\u307e\u3057\u305f\u3002Mac\u306b\u518d\u63a5\u7d9a\u3057\u3066\u304f\u3060\u3055\u3044\u3002','Se perdió la conexión. Vuelve a conectarte a tu Mac.'],
 'Reconnected. Saved records checked.':['\u5df2\u91cd\u65b0\u8fde\u63a5\u5e76\u6838\u5bf9\u4fdd\u5b58\u7684\u8bb0\u5f55\u3002','\u518d\u63a5\u7d9a\u3057\u3001\u4fdd\u5b58\u6e08\u307f\u306e\u8a18\u9332\u3092\u78ba\u8a8d\u3057\u307e\u3057\u305f\u3002','Conexión restablecida. Registros guardados verificados.'],
 'Could not check records.':['\u65e0\u6cd5\u6838\u5bf9\u8bb0\u5f55\u3002','\u8a18\u9332\u3092\u78ba\u8a8d\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002','No se pudieron verificar los registros.'],
 'Refresh to check saved records before editing.':[
  '\u7f16\u8f91\u524d\u8bf7\u5148\u5237\u65b0\uff0c\u6838\u5bf9\u5df2\u4fdd\u5b58\u7684\u8bb0\u5f55\u3002',
  '\u7de8\u96c6\u3059\u308b\u524d\u306b\u66f4\u65b0\u3057\u3066\u3001\u4fdd\u5b58\u6e08\u307f\u306e\u8a18\u9332\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Antes de editar, actualiza y revisa los registros guardados.'
 ],
 'Saved records checked.':['\u5df2\u6838\u5bf9\u4fdd\u5b58\u7684\u8bb0\u5f55\u3002','\u4fdd\u5b58\u6e08\u307f\u306e\u8a18\u9332\u3092\u78ba\u8a8d\u3057\u307e\u3057\u305f\u3002','Registros guardados verificados.'],
 'Reconnect to your Mac before saving. Your draft is still here.':[
  '\u4fdd\u5b58\u524d\u8bf7\u91cd\u65b0\u8fde\u63a5 Mac\u3002\u8349\u7a3f\u4ecd\u5728\u8fd9\u91cc\u3002',
  '\u4fdd\u5b58\u3059\u308b\u524d\u306bMac\u306b\u518d\u63a5\u7d9a\u3057\u3066\u304f\u3060\u3055\u3044\u3002\u4e0b\u66f8\u304d\u306f\u6b8b\u3063\u3066\u3044\u307e\u3059\u3002',
  'Vuelve a conectarte a tu Mac antes de guardar. Tu borrador sigue aquí.'
 ],
 'Reconnect to your Mac to refresh.':['\u8bf7\u91cd\u65b0\u8fde\u63a5 Mac \u540e\u518d\u5237\u65b0\u3002','\u66f4\u65b0\u3059\u308b\u306b\u306fMac\u306b\u518d\u63a5\u7d9a\u3057\u3066\u304f\u3060\u3055\u3044\u3002','Vuelve a conectarte a tu Mac para actualizar.'],
 'Could not refresh. Check the Mac connection.':['\u65e0\u6cd5\u5237\u65b0\u3002\u8bf7\u68c0\u67e5\u4e0e Mac \u7684\u8fde\u63a5\u3002','\u66f4\u65b0\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002Mac\u3068\u306e\u63a5\u7d9a\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002','No se pudo actualizar. Comprueba la conexión con tu Mac.'],
 'Records refreshed.':['\u8bb0\u5f55\u5df2\u5237\u65b0\u3002','\u8a18\u9332\u3092\u66f4\u65b0\u3057\u307e\u3057\u305f\u3002','Registros actualizados.'],
 'Records changed. Refresh to see the latest copy.':[
  '\u8bb0\u5f55\u6709\u53d8\u52a8\u3002\u8bf7\u5237\u65b0\u67e5\u770b\u6700\u65b0\u5185\u5bb9\u3002',
  '\u8a18\u9332\u306b\u5909\u66f4\u304c\u3042\u308a\u307e\u3059\u3002\u66f4\u65b0\u3057\u3066\u6700\u65b0\u306e\u5185\u5bb9\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Los registros han cambiado. Actualiza para ver la última versión.'
 ],
 'Could not open your records. Reopen this copy on Mac and check access.':[
  '\u65e0\u6cd5\u6253\u5f00\u8bb0\u5f55\u3002\u8bf7\u5728 Mac \u4e0a\u91cd\u65b0\u6253\u5f00\u8fd9\u4efd\u5e94\u7528\uff0c\u5e76\u68c0\u67e5\u8bbf\u95ee\u6743\u9650\u3002',
  '\u8a18\u9332\u3092\u958b\u3051\u307e\u305b\u3093\u3067\u3057\u305f\u3002Mac\u3067\u3053\u306e\u30a2\u30d7\u30ea\u3092\u958b\u304d\u76f4\u3057\u3001\u30a2\u30af\u30bb\u30b9\u6a29\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'No se pudieron abrir tus registros. Vuelve a abrir esta copia en tu Mac y revisa los permisos.'
 ],
 'Saving needs an active connection and edit access on this Mac.':[
  '\u4fdd\u5b58\u9700\u8981\u8fde\u63a5\u8fd9\u53f0 Mac \u5e76\u83b7\u5f97\u7f16\u8f91\u6743\u9650\u3002',
  '\u4fdd\u5b58\u3059\u308b\u306b\u306f\u3053\u306eMac\u3078\u306e\u63a5\u7d9a\u3068\u7de8\u96c6\u6a29\u9650\u304c\u5fc5\u8981\u3067\u3059\u3002',
  'Para guardar, necesitas conexión y permiso de edición en este Mac.'
 ],
 'Shorten this record before saving.':['\u8bf7\u7f29\u77ed\u8bb0\u5f55\u5185\u5bb9\u540e\u518d\u4fdd\u5b58\u3002','\u8a18\u9332\u3092\u77ed\u304f\u3057\u3066\u304b\u3089\u4fdd\u5b58\u3057\u3066\u304f\u3060\u3055\u3044\u3002','Acorta este registro antes de guardarlo.'],
 'This entry changed elsewhere. Close and refresh before editing.':[
  '\u8fd9\u6761\u8bb0\u5f55\u5df2\u5728\u522b\u5904\u66f4\u6539\u3002\u8bf7\u5173\u95ed\u5e76\u5237\u65b0\u540e\u518d\u7f16\u8f91\u3002',
  '\u3053\u306e\u8a18\u9332\u306f\u5225\u306e\u5834\u6240\u3067\u5909\u66f4\u3055\u308c\u307e\u3057\u305f\u3002\u3044\u3063\u305f\u3093\u9589\u3058\u3066\u66f4\u65b0\u3057\u3066\u304b\u3089\u7de8\u96c6\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Esta entrada se modificó en otro lugar. Ciérrala y actualiza antes de editar.'
 ],
 'Record changed. Refresh first.':['\u8bb0\u5f55\u5df2\u53d8\u66f4\uff0c\u8bf7\u5148\u5237\u65b0\u3002','\u8a18\u9332\u304c\u5909\u66f4\u3055\u308c\u307e\u3057\u305f\u3002\u5148\u306b\u66f4\u65b0\u3057\u3066\u304f\u3060\u3055\u3044\u3002','El registro cambió. Actualiza primero.'],
 'Could not finish. Check access, connection and storage in Cove. Review your records before retrying.':[
  '\u64cd\u4f5c\u672a\u5b8c\u6210\u3002\u8bf7\u68c0\u67e5 Cove \u7684\u6743\u9650\u3001\u8fde\u63a5\u548c\u5b58\u50a8\u7a7a\u95f4\uff0c\u6838\u5bf9\u8bb0\u5f55\u540e\u518d\u8bd5\u3002',
  '\u64cd\u4f5c\u3092\u5b8c\u4e86\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002Cove\u306e\u6a29\u9650\u3001\u63a5\u7d9a\u3001\u7a7a\u304d\u5bb9\u91cf\u3092\u78ba\u8a8d\u3057\u3001\u8a18\u9332\u3092\u898b\u76f4\u3057\u3066\u304b\u3089\u518d\u8a66\u884c\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'No se pudo completar la operación. Revisa los permisos, la conexión y el espacio en Cove. Comprueba los registros antes de reintentar.'
 ],

 'Open this copy on Mac to export text.':[
  '\u8bf7\u5728 Mac \u4e0a\u6253\u5f00\u8fd9\u4efd\u5e94\u7528\u4ee5\u5bfc\u51fa\u6587\u672c\u3002',
  '\u30c6\u30ad\u30b9\u30c8\u3092\u66f8\u304d\u51fa\u3059\u306b\u306fMac\u3067\u3053\u306e\u30a2\u30d7\u30ea\u3092\u958b\u3044\u3066\u304f\u3060\u3055\u3044\u3002',
  'Abre esta copia en tu Mac para exportar el texto.'
 ],
 'Download started. Check the destination.':['\u4e0b\u8f7d\u5df2\u5f00\u59cb\u3002\u8bf7\u67e5\u770b\u4fdd\u5b58\u4f4d\u7f6e\u3002','\u30c0\u30a6\u30f3\u30edー\u30c9\u3092\u958b\u59cb\u3057\u307e\u3057\u305f\u3002\u4fdd\u5b58\u5148\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002','Descarga iniciada. Revisa la carpeta de destino.'],
 'Export cancelled.':['\u5df2\u53d6\u6d88\u5bfc\u51fa\u3002','\u66f8\u304d\u51fa\u3057\u3092\u30ad\u30e3\u30f3\u30bb\u30eb\u3057\u307e\u3057\u305f\u3002','Exportación cancelada.'],
 'Review for Chat':['\u6838\u5bf9\u804a\u5929\u5185\u5bb9','\u30c1\u30e3\u30c3\u30c8\u7528\u306e\u5185\u5bb9\u3092\u78ba\u8a8d','Revisar para el chat'],
 'Only this text will enter the editable draft. Sending it may share it with the selected provider.':[
  '\u53ea\u6709\u4e0b\u65b9\u6587\u5b57\u4f1a\u52a0\u5165\u8349\u7a3f\uff0c\u4f60\u4ecd\u53ef\u7f16\u8f91\u3002\u53d1\u9001\u540e\uff0c\u6240\u9009\u670d\u52a1\u5546\u53ef\u80fd\u4f1a\u6536\u5230\u8fd9\u4e9b\u5185\u5bb9\u3002',
  '\u7de8\u96c6\u53ef\u80fd\u306a\u4e0b\u66f8\u304d\u306b\u8ffd\u52a0\u3055\u308c\u308b\u306e\u306f\u3001\u3053\u306e\u6587\u7ae0\u3060\u3051\u3067\u3059\u3002\u9001\u4fe1\u3059\u308b\u3068\u3001\u9078\u629e\u3057\u305f\u30d7\u30ed\u30d0\u30a4\u30c0ー\u306b\u5185\u5bb9\u304c\u5171\u6709\u3055\u308c\u308b\u5834\u5408\u304c\u3042\u308a\u307e\u3059\u3002',
  'Solo se añadirá este texto al borrador, que podrás editar. Al enviarlo, es posible que se comparta con el proveedor seleccionado.'
 ],
 'Add to draft':['\u52a0\u5165\u8349\u7a3f','\u4e0b\u66f8\u304d\u306b\u8ffd\u52a0','Añadir al borrador'],
 'Open this App beside a chat and try again.':[
  '\u8bf7\u5728\u804a\u5929\u4fa7\u680f\u6253\u5f00\u6b64\u5e94\u7528\u540e\u91cd\u8bd5\u3002',
  '\u30c1\u30e3\u30c3\u30c8\u306e\u6a2a\u306b\u3053\u306e\u30a2\u30d7\u30ea\u3092\u958b\u3044\u3066\u304b\u3089\u518d\u8a66\u884c\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Abre esta app junto a un chat y vuelve a intentarlo.'
 ],
 'Added to the draft. Nothing was sent.':['\u5df2\u52a0\u5165\u8349\u7a3f\uff0c\u5c1a\u672a\u53d1\u9001\u3002','\u4e0b\u66f8\u304d\u306b\u8ffd\u52a0\u3057\u307e\u3057\u305f\u3002\u9001\u4fe1\u306f\u3057\u3066\u3044\u307e\u305b\u3093\u3002','Se añadió al borrador. No se envió nada.'],
 'Choose an installed on-device model in Cove on your Mac.':[
  '\u8bf7\u5728 Mac \u7684 Cove \u4e2d\u9009\u62e9\u5df2\u5b89\u88c5\u7684\u672c\u5730\u6a21\u578b\u3002',
  'Mac\u306eCove\u3067\u30a4\u30f3\u30b9\u30c8ー\u30eb\u6e08\u307f\u306e\u30edー\u30ab\u30eb\u30e2\u30c7\u30eb\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002',
  'En Cove para Mac, elige un modelo local instalado.'
 ],
 'Select a ready local text model in Cove and enable text generation for this copy. No remote fallback was used.':[
  '\u8bf7\u5728 Cove \u4e2d\u9009\u62e9\u53ef\u7528\u7684\u672c\u5730\u6587\u672c\u6a21\u578b\uff0c\u5e76\u4e3a\u8fd9\u4efd\u5e94\u7528\u5f00\u542f\u6587\u672c\u751f\u6210\u3002\u672a\u4f7f\u7528\u8fdc\u7a0b\u6a21\u578b\u3002',
  'Cove\u3067\u5229\u7528\u53ef\u80fd\u306a\u30edー\u30ab\u30eb\u30c6\u30ad\u30b9\u30c8\u30e2\u30c7\u30eb\u3092\u9078\u3073\u3001\u3053\u306e\u30a2\u30d7\u30ea\u306e\u30c6\u30ad\u30b9\u30c8\u751f\u6210\u3092\u8a31\u53ef\u3057\u3066\u304f\u3060\u3055\u3044\u3002\u30ea\u30e2ー\u30c8\u30e2\u30c7\u30eb\u306f\u4f7f\u7528\u3057\u3066\u3044\u307e\u305b\u3093\u3002',
  'Elige un modelo de texto local disponible en Cove y activa la generación de texto para esta copia. No se usó ningún modelo remoto.'
 ],
 'Could not stop. Check the local model.':['\u672a\u80fd\u505c\u6b62\u3002\u8bf7\u68c0\u67e5\u672c\u5730\u6a21\u578b\u3002','\u505c\u6b62\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u30edー\u30ab\u30eb\u30e2\u30c7\u30eb\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002','No se pudo detener. Revisa el modelo local.'],

 'Use a JPEG photo or a transparent PNG from Cove.':[
  '\u8bf7\u4f7f\u7528 JPEG \u7167\u7247\u6216 Cove \u751f\u6210\u7684\u900f\u660e PNG\u3002',
  'JPEG\u5199\u771f\u307e\u305f\u306fCove\u3067\u4f5c\u6210\u3057\u305f\u900f\u904ePNG\u3092\u4f7f\u7528\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Usa una foto JPEG o un PNG transparente de Cove.'
 ],
 'Choose a photo up to 24 MiB.':['\u8bf7\u9009\u62e9\u4e0d\u8d85\u8fc7 24 MiB \u7684\u7167\u7247\u3002','24 MiB\u4ee5\u4e0b\u306e\u5199\u771f\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002','Elige una foto de hasta 24 MiB.'],
 'This photo could not be opened. Choose another JPEG or PNG.':[
  '\u65e0\u6cd5\u6253\u5f00\u8fd9\u5f20\u7167\u7247\u3002\u8bf7\u9009\u62e9\u5176\u4ed6 JPEG \u6216 PNG \u6587\u4ef6\u3002',
  '\u3053\u306e\u5199\u771f\u3092\u958b\u3051\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u5225\u306eJPEG\u304bPNG\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002',
  'No se pudo abrir la foto. Elige otro archivo JPEG o PNG.'
 ],
 'Choose a photo up to 50 megapixels.':['\u8bf7\u9009\u62e9\u4e0d\u8d85\u8fc7 5000 \u4e07\u50cf\u7d20\u7684\u7167\u7247\u3002','5,000\u4e07\u753b\u7d20\u4ee5\u4e0b\u306e\u5199\u771f\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002','Elige una foto de hasta 50 megapíxeles.'],
 'Unable to resize the photo. Try a smaller image.':[
  '\u65e0\u6cd5\u8c03\u6574\u7167\u7247\u5c3a\u5bf8\u3002\u8bf7\u6362\u4e00\u5f20\u8f83\u5c0f\u7684\u56fe\u7247\u3002',
  '\u5199\u771f\u306e\u30b5\u30a4\u30ba\u3092\u5909\u66f4\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u5c0f\u3055\u3044\u753b\u50cf\u3092\u304a\u8a66\u3057\u304f\u3060\u3055\u3044\u3002',
  'No se pudo ajustar el tamaño de la foto. Prueba con una imagen más pequeña.'
 ],
 'Choose a smaller photo for this print.':['\u8bf7\u4e3a\u8fd9\u5f20\u5361\u7247\u9009\u62e9\u8f83\u5c0f\u7684\u7167\u7247\u3002','\u3053\u306e\u30abー\u30c9\u306b\u306f\u3082\u3046\u5c11\u3057\u5c0f\u3055\u3044\u5199\u771f\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002','Elige una foto más pequeña para esta tarjeta.'],
 'Connect to your Mac and enable Phone camera for Petal Press.':[
  '\u8bf7\u8fde\u63a5 Mac\uff0c\u5e76\u5141\u8bb8 Petal Press \u4f7f\u7528\u624b\u673a\u76f8\u673a\u3002',
  'Mac\u306b\u63a5\u7d9a\u3057\u3001Petal Press\u3067\u30b9\u30de\u30db\u306e\u30ab\u30e1\u30e9\u3092\u4f7f\u3048\u308b\u3088\u3046\u306b\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Conéctate a tu Mac y permite que Petal Press use la cámara del móvil.'
 ],
 'Enable camera access for Petal Press and check the browser camera permission.':[
  '\u8bf7\u5141\u8bb8 Petal Press \u4f7f\u7528\u76f8\u673a\uff0c\u5e76\u68c0\u67e5\u6d4f\u89c8\u5668\u7684\u76f8\u673a\u6743\u9650\u3002',
  'Petal Press\u306b\u30ab\u30e1\u30e9\u306e\u4f7f\u7528\u3092\u8a31\u53ef\u3057\u3001\u30d6\u30e9\u30a6\u30b6\u306e\u30ab\u30e1\u30e9\u6a29\u9650\u3082\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Permite que Petal Press use la cámara y revisa el permiso de cámara del navegador.'
 ],
 'Open Petal Press on your Mac to make a cutout.':[
  '\u8bf7\u5728 Mac \u4e0a\u6253\u5f00 Petal Press \u8fdb\u884c\u62a0\u56fe\u3002',
  '\u5207\u308a\u629c\u304d\u3092\u4f5c\u308b\u306b\u306fMac\u3067Petal Press\u3092\u958b\u3044\u3066\u304f\u3060\u3055\u3044\u3002',
  'Abre Petal Press en tu Mac para recortar el sujeto.'
 ],
 'Check the local cutout permission and SAM 2.1 model in Cove. You can keep the photo as it is.':[
  '\u8bf7\u68c0\u67e5 Cove \u7684\u672c\u5730\u62a0\u56fe\u6743\u9650\u548c SAM 2.1 \u6a21\u578b\u3002\u4f60\u4e5f\u53ef\u4ee5\u4fdd\u7559\u539f\u56fe\u3002',
  'Cove\u3067\u30edー\u30ab\u30eb\u5207\u308a\u629c\u304d\u306e\u6a29\u9650\u3068SAM 2.1\u30e2\u30c7\u30eb\u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002\u5143\u306e\u5199\u771f\u3082\u305d\u306e\u307e\u307e\u4f7f\u3048\u307e\u3059\u3002',
  'Revisa el permiso de recorte local y el modelo SAM 2.1 en Cove. También puedes conservar la foto original.'
 ],
 'The cutout needs a transparent PNG. Keep the original or try again.':[
  '\u62a0\u56fe\u9700\u8981\u900f\u660e PNG\u3002\u8bf7\u4fdd\u7559\u539f\u56fe\u6216\u91cd\u8bd5\u3002',
  '\u5207\u308a\u629c\u304d\u306b\u306f\u900f\u904ePNG\u304c\u5fc5\u8981\u3067\u3059\u3002\u5143\u306e\u5199\u771f\u3092\u4f7f\u3046\u304b\u3001\u3082\u3046\u4e00\u5ea6\u304a\u8a66\u3057\u304f\u3060\u3055\u3044\u3002',
  'El recorte requiere un PNG transparente. Conserva el original o vuelve a intentarlo.'
 ],
 'Connect to your Mac and allow adding photos and editing records for this copy.':[
  '\u8bf7\u8fde\u63a5 Mac\uff0c\u5e76\u5141\u8bb8\u8fd9\u4efd\u5e94\u7528\u6dfb\u52a0\u7167\u7247\u548c\u7f16\u8f91\u8bb0\u5f55\u3002',
  'Mac\u306b\u63a5\u7d9a\u3057\u3001\u3053\u306e\u30a2\u30d7\u30ea\u3067\u306e\u5199\u771f\u306e\u8ffd\u52a0\u3068\u8a18\u9332\u306e\u7de8\u96c6\u3092\u8a31\u53ef\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Conéctate a tu Mac y permite añadir fotos y editar registros en esta copia.'
 ],
 'Photo save interrupted. Check the connection, editing access and space in the Mac photo library before retrying.':[
  '\u7167\u7247\u4fdd\u5b58\u4e2d\u65ad\u3002\u8bf7\u68c0\u67e5\u8fde\u63a5\u3001\u7f16\u8f91\u6743\u9650\u548c Mac \u7167\u7247\u5e93\u7684\u5269\u4f59\u7a7a\u95f4\u540e\u91cd\u8bd5\u3002',
  '\u5199\u771f\u306e\u4fdd\u5b58\u304c\u4e2d\u65ad\u3055\u308c\u307e\u3057\u305f\u3002\u63a5\u7d9a\u3001\u7de8\u96c6\u6a29\u9650\u3001Mac\u306e\u5199\u771f\u30e9\u30a4\u30d6\u30e9\u30ea\u306e\u7a7a\u304d\u5bb9\u91cf\u3092\u78ba\u8a8d\u3057\u3066\u304b\u3089\u518d\u8a66\u884c\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'Se interrumpió el guardado de la foto. Antes de reintentar, revisa la conexión, los permisos de edición y el espacio en la fototeca del Mac.'
 ],
 'Photo save unconfirmed. Check the copy on your Mac before retrying.':[
  '\u65e0\u6cd5\u786e\u8ba4\u7167\u7247\u662f\u5426\u5df2\u4fdd\u5b58\u3002\u8bf7\u5148\u5728 Mac \u4e0a\u68c0\u67e5\u8fd9\u4efd\u5e94\u7528\uff0c\u518d\u91cd\u8bd5\u3002',
  '\u5199\u771f\u306e\u4fdd\u5b58\u3092\u78ba\u8a8d\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002Mac\u3067\u3053\u306e\u30a2\u30d7\u30ea\u306e\u5185\u5bb9\u3092\u78ba\u8a8d\u3057\u3066\u304b\u3089\u518d\u8a66\u884c\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'No se pudo confirmar si se guardó la foto. Revisa la copia en tu Mac antes de reintentar.'
 ],
 'Could not read this photo. Check your connection and reopen the copy on your Mac.':[
  '\u65e0\u6cd5\u8bfb\u53d6\u8fd9\u5f20\u7167\u7247\u3002\u8bf7\u68c0\u67e5\u8fde\u63a5\uff0c\u5e76\u5728 Mac \u4e0a\u91cd\u65b0\u6253\u5f00\u8fd9\u4efd\u5e94\u7528\u3002',
  '\u3053\u306e\u5199\u771f\u3092\u8aad\u307f\u8fbc\u3081\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u63a5\u7d9a\u3092\u78ba\u8a8d\u3057\u3001Mac\u3067\u3053\u306e\u30a2\u30d7\u30ea\u3092\u958b\u304d\u76f4\u3057\u3066\u304f\u3060\u3055\u3044\u3002',
  'No se pudo leer la foto. Comprueba la conexión y vuelve a abrir esta copia en tu Mac.'
 ],
 'Photo cleanup could not be confirmed. Refresh the records on your Mac before making more changes.':[
  '\u65e0\u6cd5\u786e\u8ba4\u7167\u7247\u662f\u5426\u5df2\u6e05\u7406\u3002\u8bf7\u5148\u5728 Mac \u4e0a\u5237\u65b0\u8bb0\u5f55\uff0c\u518d\u7ee7\u7eed\u66f4\u6539\u3002',
  '\u5199\u771f\u306e\u6574\u7406\u304c\u5b8c\u4e86\u3057\u305f\u304b\u78ba\u8a8d\u3067\u304d\u307e\u305b\u3093\u3067\u3057\u305f\u3002Mac\u3067\u8a18\u9332\u3092\u66f4\u65b0\u3057\u3066\u304b\u3089\u5909\u66f4\u3092\u7d9a\u3051\u3066\u304f\u3060\u3055\u3044\u3002',
  'No se pudo confirmar la limpieza de fotos. Actualiza los registros en tu Mac antes de hacer más cambios.'
 ]
})
registerPhrases([
 [/^Date observed, (.{1,40})$/,'\u89c2\u5bdf\u65e5\u671f\uff0c$1','\u89b3\u5bdf\u65e5\u3001$1','Fecha de observación, $1']
])
