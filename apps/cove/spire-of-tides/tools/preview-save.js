// Local web preview only. Cove installations use the instance's SQL store.
globalThis.towerWebPreview=async newRun=>{
 const params=new URLSearchParams(location.search),trial=params.get('trial');
 let key='cove.spire-of-tides.preview.v1',opening=newRun();
 if(trial!==null){
  if(!/^([1-9]|[1-4]\d|50)$/.test(trial))throw Error('这个试玩起点不存在。');
  const route=params.get('route')??'explore',labels={explore:'常规探索',direct:'赶路',collect:'尽量清图'};
  if(!Object.hasOwn(labels,route))throw Error('这个试玩路线不存在。');
  const floor=Number(trial);
  // The refitted side rooms have their own optional demo slot. Previous trial
  // links keep loading the player's original floor and progress.
  const sample=params.get('sample');
  const keeperTrial=floor%10===0&&sample==='keepers';
  const finalDuel=floor===50&&sample==='last-bell';
  const edition=keeperTrial?'keepers1':finalDuel?'last-bell1':sample==='salvage'?'salvage1':floor>=5?'trial8':'trial2';
  key+='.'+edition+'.'+trial+(route==='explore'?'':'.'+route);
  const query=new URLSearchParams({route}),threshold=params.get('healBelow');
  if(keeperTrial||finalDuel)query.set('sample',sample);
  if(threshold!==null){
   query.set('healBelow',threshold);
   if(Number(threshold)!==160)key+='.hp'+Number(threshold);
  }
  const response=await fetch('/trial/'+trial+'.json?'+query);
  if(!response.ok)throw Error('试玩存档暂时无法读取。');
  opening=await response.json();
  document.querySelector('.mast small').textContent='潮痕之塔 · '+trial+'F '+labels[route]+'试玩'+(threshold===null?'':' · 入层购药线 '+Number(threshold));
 }
 const read=()=>{const saved=localStorage.getItem(key);return saved?JSON.parse(saved):{revision:0,state:structuredClone(opening)};};
 return {read,async write(state,revision){
  await navigator.locks.request(key,()=>{
   if(read().revision!==revision)throw Error('另一个页面更新了进度。请重新选择。');
   localStorage.setItem(key,JSON.stringify({revision:revision+1,state}));
  });
 }};
};

const languageKey='cove.spire-of-tides.preview.language';
globalThis.towerPreviewLanguage={
 read:()=>localStorage.getItem(languageKey)==='zh'?'zh':'en',
 write:locale=>localStorage.setItem(languageKey,locale)
};

const musicKey='cove.spire-of-tides.preview.music';
globalThis.towerPreviewMusic={
 read:()=>localStorage.getItem(musicKey),
 write:settings=>localStorage.setItem(musicKey,settings)
};
