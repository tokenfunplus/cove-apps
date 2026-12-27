"use strict";
// A local comic album. Only five small milestones cross game boundaries.
globalThis.RoarWorld=(()=>{
  const initial={injured:-1,dish:0,rescue:0,cups:0,chapter:0},bounds={injured:14,dish:8,rescue:8,cups:3,chapter:4};
  const key='roarcast.arcade.story.v2';
  let state={...initial},handler=null,game='',root=null,last=null,chapter=0,tab=0,digits='',message='',hover='',pointer=null,lang=0;
  const read=()=>({...state});
  function merge(patch,latest=true){
    if(!patch||typeof patch!=='object')return false;
    let changed=false;
    for(const k of Object.keys(initial)){
      const n=patch[k];
      if(!Number.isInteger(n)||n<0||n>bounds[k])continue;
      if(n>state[k]&&k!=='injured'||k==='injured'&&(latest||state[k]===-1)&&n!==state[k]){
        state[k]=n;changed=true
      }
    }
    return changed
  }
  function flush(){
    if(globalThis.cove)return;
    try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  }
  function sync(){
    if(globalThis.cove)return;
    try{return merge(JSON.parse(localStorage.getItem(key)||'null'))}catch{}
  }
  function earn(patch){
    const updated=sync();
    if(merge(patch)||updated){flush();handler?.();if(root)render();return true}
    return false
  }
  function bind(id,save){game=id;handler=save;sync();flush()}
  function encode(){
    const n=((((state.injured+1)*9+state.dish)*9+state.rescue)*4+state.cups)*5+state.chapter;
    const text=String(n+13067).padStart(5,'0');
    return text+Array.from(text).reduce((z,d,i)=>z+d*[1,3,7,9,1][i],3)%10
  }
  function decode(s){
    if(!/^\d{6}$/.test(s))return;
    let n=Number(s.slice(0,5))-13067;
    if(n<0||n>=25920||Array.from(s.slice(0,5)).reduce((z,d,i)=>z+d*[1,3,7,9,1][i],3)%10!==Number(s[5]))return;
    const next=m=>{const d=n%m;n=Math.floor(n/m);return d};
    return {chapter:next(5),cups:next(4),rescue:next(9),dish:next(9),injured:n-1}
  }
  const art=new Image();
  const pages=[
    ['The last bell|终场钟声|最後のゴング','The fireworks drowned out the sirens.|烟花盖过了警笛声。|花火の音がサイレンをかき消した。','Only Kumo saw the waterfront go dark.|只有云丸发现，整片码头突然熄了灯。|埠頭の停電に気づいたのはクモだけだった。','Open the album|打开漫画集|アルバムを開く'],
    ['No way home|雨夜来客|雨の訪問者','His rival sat in the rain, one arm broken.|刚败下阵来的对手坐在雨里，手臂断了。|雨に打たれるライバル。片腕が折れている。','“The bridge is out. My crew is still there.”|“桥断了。队友们还在那边。”|「橋が落ちた。仲間がまだ向こうにいる」','Smash League   /   Beat a boss|弹射联赛   /   击败任意首领|スマッシュリーグ   /   ボスを撃破'],
    ['On the house|这碗我请|店のおごり','Kumo untied his cape and found an apron.|云丸解下披风，换上了围裙。|クモはマントの代わりにエプロンをつけた。','“A bowl first. Then we get them back.”|“先吃碗热的。然后咱俩一起去接人。”|「まずは一杯。それから迎えに行こう」','Midnight Diner   /   Serve a perfect lab dish|深夜食堂   /   研发并端出完美料理|深夜食堂   /   研究で最高評価の料理を出す'],
    ['A voice in the static|电波里的声音|ノイズの向こう','A radio buried under the lunch boxes crackled.|饭盒下那台旧收音机突然响了。|弁当箱の下のラジオが鳴り出した。','“Pier Nine calling. Can anybody hear us?”|“这里是九号码头，听得到吗？”|「こちら第九埠頭。誰か聞こえますか？」','Midnight Diner   /   Close a night|深夜食堂   /   完成一晚营业|深夜食堂   /   一晩の営業を終える'],
    ['Hold tight|抓紧我|つかまれ','Riptide followed the beat into the flood.|裂潮循着电台的节拍冲进洪水。|リップタイドがリズムを頼りに濁流へ。','“Three beats. Breathe. Now jump!”|“数三拍，吸气，跳！”|「三拍数えて、息を吸って、跳べ！」','Dead Signal   /   Rescue a survivor|末日信号   /   救下一名幸存者|デッドシグナル   /   生存者を救出'],
    ['First light|天亮之后|夜明け','By sunrise, the last boat reached shore.|日出时，最后一艘船靠岸了。|朝日とともに最後の船が戻った。','“Rematch tonight?”  “Only if you cook.”|“今晚再战？”  “行，你做宵夜。”|「今夜再戦か？」「夜食はお前の番だぞ」','Win a cup and unlock pages 2–5|取得冠军并解锁第 2 至 5 页|優勝して2～5ページを解放']
  ];
  const badges=[
    ['Kumo  /  01|云丸  /  01|クモ  /  01','Champion & night cook|冠军兼夜班主厨|王者と夜の料理人','The first bell|打响开场钟|開幕の鐘'],
    ['The challenger|负伤的挑战者|傷ついた挑戦者','A guest after hours|打烊后的特别来客|閉店後の特別客','First boss victory|首领初胜|ボス初勝利'],
    ['Late supper|深夜特餐|夜食','+3 parts in Dead Signal outside Daily|末日信号非每日模式开局零件 +3|デイリー以外で開始パーツ +3','Master chef|料理达人|料理の達人'],
    ['Pier Nine|九号码头|第九埠頭','The night crew keeps the radio on|深夜小队守候电台|ラジオを守る深夜班','Last order|最后一单|ラストオーダー'],
    ['Riptide|裂潮|リップタイド','League contract & +8 opening shield|联赛签约裂潮 · 开场护盾 +8|リーグで契約・初期シールド +8','First rescue|初次救援|初救助'],
    ['Daybreak crew|破晓小队|夜明けの仲間','The waterfront’s newest team|海港的新战队|港の新チーム','Three games, one city|同一座城的三场冒险|三つの冒険、一つの街']
  ];
  const openPages=()=>[true,state.injured>=0,!!state.dish,!!state.chapter,!!state.rescue,!!(state.cups&&state.rescue&&state.chapter&&state.dish&&state.injured>=0)];
  const t=label=>String(label).split('|')[lang]||String(label).split('|')[0];
  const K='#100926',Y='#ffde15',W='#fffbea',R='#f92657',C='#41effb',V='#302157';
  let zones=[],ctx;
  function box(x,y,w,h,col,edge=K,border=4,tilt=0){
    ctx.beginPath();ctx.moveTo(x+tilt,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-tilt,y+h);ctx.lineTo(x,y+h);ctx.closePath();
    if(col){ctx.fillStyle=col;ctx.fill()}
    if(edge){ctx.lineWidth=border;ctx.strokeStyle=edge;ctx.stroke()}
  }
  function text(label,x,y,size,col=W,w=1000,align='center',head=false){
    ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font=head&&lang===0?size+'px '+(game==='signal'?'Display':'Blast')+', Impact, sans-serif':'900 '+size+'px system-ui,sans-serif';
    ctx.fillText(t(label),x,y,w)
  }
  function hit(id,x,y,w,h){zones.push({id:String(id),x,y,w,h});return hover===String(id)}
  function button(id,label,x,y,w,h,color=V,sz=24){
    const bg=hit(id,x,y,w,h)?W:color;
    box(x,y+5,w,h,K,K,4,9);box(x,y,w,h,bg,K,4,9);
    text(label,x+w/2,y+h/2,sz,[W,Y,C].includes(bg)?K:W,w-23,'center',true)
  }
  function panel(i,x,y,w,h,lock){
    ctx.save();box(x,y,w,h,V,K,6);ctx.clip();
    if(art.naturalWidth){
      if(lock)ctx.globalAlpha=.2;
      const sw=art.naturalWidth/2,sh=art.naturalHeight/3,zoom=Math.max(w/sw,h/sh);
      ctx.drawImage(art,i%2*sw,Math.floor(i/2)*sh,sw,sh,x+(w-sw*zoom)/2,y+(h-sh*zoom)/2,sw*zoom,sh*zoom)
    }
    ctx.restore();
    if(lock)text('?',x+w*.5,y+h*.5,Math.min(104,h*.82),Y,w-8,'center',true)
  }
  function render(){
    if(!root)return;
    const valid=openPages(),on=valid[chapter],row=pages[chapter];zones=[];
    const g=ctx.createLinearGradient(0,0,1200,740);g.addColorStop(0,'#492578');g.addColorStop(1,'#140c27');box(0,0,1280,720,g,null);
    for(let i=0;i<22;i++)box(0,i*50-300,1350,22,'#ffffff06',null,0,167);
    text('ROARCAST',35,52,42,Y,222,'left',true);
    ['Comic|漫画|コミック','Badges|徽章|バッジ','Link saves|联动|連携'].forEach((v,i)=>button('tab'+i,v,292+231*i,22,218,56,tab===i?Y:V,26));
    button('close','×',1160,21,84,57,R,35);
    if(tab===2)linkPage();
    else{
      panel(chapter,39,112,718,476,!on);box(39,112,718,476,null,W,5);
      const d=badges[chapter];
      box(778,108,461,486,'#120c2e',K,6,13);
      box(803,138,268,43,R,K,3,8);
      text((tab?'★   ':'#0'+(chapter+1)+'   ')+t(tab?d[2]:'Pier Nine|九号码头|第九埠頭'),937,159,24,W,242,'center',true);
      text(valid.filter(Boolean).length+' / 6',1195,158,27,C,118,'right',true);
      text(tab?d[0]:row[0],1009,232,lang?37:43,Y,408,'center',true);
      if(on){
        text(tab?d[1]:row[1],1009,308,20,W,410);
        text(tab?row[3]:row[2],1009,356,20,tab?C:W,410);
      }else{
        text('Unlock this page|解锁条件|解放条件',1009,305,25,W,370,'center',true);
        text(row[3],1009,359,20,C,409)
      }
      if(!tab&&on)text(d[1],1009,430,18,C,403);
      if(tab&&on)text('★  '+t('Collected|已收集|獲得済み'),1009,431,24,Y,399);
      button('prev','‹',824,491,120,64,V,41);button('next','Next  ›|下一页  ›|次へ  ›',965,491,225,64,Y,28);
      for(let i=0;i<6;i++){
        const x=43+i*201;
        panel(i,x,622,187,73,!valid[i]);const h=hit(i,x,622,187,73);
        box(x,622,187,73,null,h?C:i===chapter?Y:K,i===chapter?6:4);
        box(x,622,41,31,i===chapter?Y:K,null);text(i+1,x+20,638,23,i===chapter?K:W,36,'center',true)
      }
    }
    root.style.cursor=hover?'pointer':'default';
    root.setAttribute('aria-label',t(tab===2?'Link saves|联动|連携':row[0])+' '+t(tab===2?encode():on?row[1]:row[3]))
  }
  function linkPage(){
    panel(5,38,115,573,255,false);
    box(39,359,572,324,K,K,4);
    text('Your milestone code|我的联动码|連携コード',323,403,29,C,515,'center',true);
    text(encode().split('').join(' '),323,474,67,Y,507);
    text('Use this code in another copy of the game.|在其他游戏的联动页输入这个号码。|別のゲームの連携画面でこの番号を入力。',323,550,20,W,528);
    text('The arcade collection syncs on this device.|合集会在本机自动同步。|ゲーム集ではこの端末内で自動同期。',323,592,20,W,528);
    text('Only milestones transfer. Your saves stay here.|仅合并联动进度，保留各自存档。|実績のみ合流。各セーブはそのまま。',323,632,18,C,519);
    box(640,112,600,571,K,K,4,15);text('Enter a code|输入其他游戏的联动码|コード入力',937,156,30,W,515,'center',true);
    box(691,197,493,82,V,C,3,9);text(digits.padEnd(6,'–').split('').join(' '),937,236,46,Y,446);
    for(let i=0;i<12;i++){
      const k=[1,2,3,4,5,6,7,8,9,'del',0,'ok'][i];
      button('pad'+k,k==='ok'?'Link|联动|連携':k==='del'?'⌫':k,690+168*(i%3),303+78*Math.floor(i/3),156,62,k==='ok'?Y:k==='del'?R:V,30)
    }
    text(message,938,646,21,C,487)
  }
  function activate(id){
    if(id==='close')return close();
    if(id.startsWith('tab')){tab=Number(id.at(-1));digits=message=''}
    else if(id==='next'||id==='prev')chapter=(chapter+(id==='next'?1:5))%6;
    else if(id.startsWith('pad')){
      const n=id.slice(3);message='';
      if(n==='del')digits=digits.slice(0,-1);
      else if(n==='ok'){
        const patch=decode(digits);
        if(patch){earn(patch);digits='';message='Linked!|已合并联动进度！|連携しました！'}
        else message='Check all six digits|请检查六位联动码|6桁の番号を確認'
      }else if(digits.length<6)digits+=n
    }else if(/^[0-5]$/.test(id))chapter=Number(id);
    hover='';render()
  }
  function locate(e){
    const r=root.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
    const x=(portrait?v:u)*1280,y=(portrait?1-u:v)*720;
    return zones.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)?.id||''
  }
  function input(e){
    if(!root)return;
    e.stopImmediatePropagation();
    if(e.type==='pointermove'){
      const id=locate(e);if(hover!==id){hover=id;render()}
    }else if(e.type==='pointerdown'){pointer=locate(e);e.preventDefault()}
    else if(e.type==='pointerup'){
      const id=locate(e);if(id&&id===pointer)activate(id);
      pointer=null;e.preventDefault()
    }else if(e.type==='keydown'){
      const k=e.key;e.preventDefault();
      if(k==='Escape'||k==='g'||k==='G')close();
      else if(k==='Tab'||k==='ArrowDown'||k==='ArrowUp')activate('tab'+((tab+(k==='ArrowUp'||e.shiftKey?2:1))%3));
      else if(tab===2){
        if(k==='Backspace')activate('paddel');
        if(k==='Enter')activate('padok');
        if(/^\d$/.test(k))activate('pad'+k)
      }else if(k==='ArrowLeft')activate('prev');
      else if(k==='ArrowRight'||k==='Enter'||k===' ')activate('next');
      else if(/^[1-6]$/.test(k))activate(String(+k-1))
    }
  }
  let padHeld=[],padFrame=0;
  function pollPad(first){
    if(!root||!navigator.getGamepads)return;
    let pad;
    try{pad=Array.from(navigator.getGamepads()).find(Boolean)}catch{return}
    const codes=['next','close','','','prev','next','','','close','close','','','up','down','prev','next'];
    const down=codes.map((_,i)=>!!pad?.buttons[i]?.pressed);
    if(!first)for(let i=0;i<down.length;i++){
      if(!down[i]||padHeld[i]||!codes[i])continue;
      const k=codes[i];
      if(k==='up'||k==='down')activate('tab'+((tab+(k==='up'?2:1))%3));
      else if(k==='close'||tab!==2)activate(k);
      if(!root)return
    }
    padHeld=down;padFrame=requestAnimationFrame(()=>pollPad(false))
  }
  function close(){
    if(!root)return;
    cancelAnimationFrame(padFrame);root.remove();root=ctx=pointer=null;last?.focus?.({preventScroll:true})
  }
  let portrait=false;
  function layout(){
    if(!root)return;
    portrait=innerWidth<innerHeight;
    const factor=Math.min((portrait?innerHeight:innerWidth)/1280,(portrait?innerWidth:innerHeight)/720);
    Object.assign(root.style,{inset:'auto',left:'50%',top:'50%',width:(1280*factor)+'px',height:(720*factor)+'px',transform:'translate(-50%,-50%)'+(portrait?' rotate(90deg)':'')});
  }
  window.addEventListener('resize',layout);
  function open(){
    if(root)return;
    sync();last=document.activeElement;tab=0;chapter=0;digits=message=hover='';
    lang=document.documentElement.lang.startsWith('zh')?1:document.documentElement.lang.startsWith('ja')?2:0;
    root=document.createElement('canvas');root.id='roar-world';root.width=1280;root.height=720;root.tabIndex=0;
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.style.cssText='position:fixed;inset:0;width:min(100vw,177.77778vh);height:min(56.25vw,100vh);margin:auto;display:block;z-index:2147483646;touch-action:none;outline:none;box-shadow:0 0 0 150vmax #070319;transform:none';
    (document.fullscreenElement||document.body).append(root);ctx=root.getContext('2d');layout();root.focus({preventScroll:true});
    if(!art.src){art.onload=render;art.src=globalThis.embedded?.panels||globalThis.Embedded?.panels||globalThis.Packed?.panels||'panels.webp'}
    render();pollPad(true)
  }
  for(const event of ['pointerdown','pointerup','pointermove','pointercancel','keydown','keyup','click'])window.addEventListener(event,input,true);
  return {bind,read,restore:patch=>merge(patch,false),earn,open,close,encode,get active(){return !!root}}
})();
