// Keep the printable masters in the copy's private media library. Only locally
// resolved artwork numbers, never media handles, go into Chat replay metadata.
const Bindery=(()=>{
  "use strict";
  const sdk=window.cove;
  let context={},db=null,writes=Promise.resolve();
  const supports=key=>!!sdk?.supports?.(key);
  const writable=()=>!!db&&!context.readOnly&&(!context.phone||(context.connected&&context.phoneCanEdit));
  const prefs={language:"en",mute:false,music:22,effects:true,motion:false};
  const languages=["en","zh","ja","ko"];
  const tr=(key,lang=prefs.language)=>Lex[key]?.[languages.indexOf(lang)]||key;
  const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(36)).join("-");
  const client=uid();
  const bytes=s=>new TextEncoder().encode(s).length;
  const name=b=>b.pages[0].text.trim()||tr("blank");
  const decode=r=>({...JSON.parse(r.body),id:r.id,rev:r.rev,date:r.modified});
  async function list(count=32,skip=0) {
    if(!db)return [];
    return (await db.query("SELECT * FROM issues ORDER BY modified DESC,id LIMIT ? OFFSET ?",[count,skip])).map(decode);
  }
  const one=async id=>{
    const [row]=await db.query("SELECT * FROM issues WHERE id=?",[id]);
    return row&&decode(row);
  };
  async function save(book) {
    if(!writable())throw Error("readOnly");
    const {id,rev,date,...content}=book;
    const val=JSON.stringify(content),time=Date.now();
    if(rev){
      const r=await db.execute("UPDATE issues SET rev=rev+1,modified=?,body=? WHERE id=? AND rev=?",[time,val,id,rev]);
      if(r?.changes===1)return {id,rev:rev+1,date:time};
      const latest=await one(id);
      if(latest?.rev===rev+1 && latest.date===time)return {id,rev:rev+1,date:time};
    }
    const key=uid();
    await db.execute("INSERT INTO issues(id,modified,rev,body) VALUES(?,?,1,?)",[key,time,val]);
    return {id:key,rev:1,date:time,conflict:!!rev};
  }
  async function remove(book){
    if(!writable())throw Error("readOnly");
    const r=await db.execute("DELETE FROM issues WHERE id=? AND rev=?",[book.id,book.rev]);
    if(!r?.changes)throw Error("noSave");
  }
  function preference(key,val){
    prefs[key]=val;
    if(!writable())return Promise.resolve();
    writes=writes.catch(()=>{}).then(()=>db.execute("INSERT INTO prefs(name,value) VALUES(?,?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",[key,JSON.stringify(val)]));
    return writes;
  }
  async function init(){
    if(!sdk)return;
    await sdk.ready;
    context=sdk.ui.getContext();
    sdk.ui.onContextChange(c=>context=c);
    if(context.surface==="inline")return;
    if(!context.phone&&!context.readOnly)await sdk.sql.migrate([[
      {sql:"CREATE TABLE issues(id TEXT PRIMARY KEY,rev INTEGER NOT NULL,modified INTEGER NOT NULL,body TEXT NOT NULL)"},
      {sql:"CREATE TABLE prefs(name TEXT PRIMARY KEY,value TEXT NOT NULL)"},
      {sql:"CREATE TABLE photos(ref TEXT PRIMARY KEY,media TEXT NOT NULL UNIQUE)"},
      {sql:"CREATE TABLE clips(id TEXT PRIMARY KEY,body TEXT NOT NULL,received INTEGER NOT NULL)"}
    ],[
      {sql:"CREATE TABLE activePhotos(client TEXT PRIMARY KEY,refs TEXT NOT NULL,expires INTEGER NOT NULL)"},
      {sql:"UPDATE clips SET body='' WHERE body<>''"}
    ]]);
    db=sdk.sql;
    for(const r of await db.query("SELECT * FROM prefs")){
      if(Object.hasOwn(prefs,r.name)) prefs[r.name]=JSON.parse(r.value);
    }
    if(!context.phone&&sdk.actions?.register)sdk.actions.register("zines.list",selection);
  }
  async function addPhoto(dataUrl){
    if(!writable()||!supports("media.put"))throw Error("noSave");
    const {id}=await sdk.media.put({dataUrl});
    await db.execute("INSERT INTO photos(ref,media) VALUES(?,?) ON CONFLICT(media) DO NOTHING",[uid(),id]);
    await Ink.load(id,dataUrl);
    return id;
  }
  // A receipt is just a delivery ID. Only accepted dialogue goes in the issue.
  async function received(id){
    return !!(await db.query("SELECT id FROM clips WHERE id=?",[id])).length;
  }
  // Saving a browser excerpt creates a new edition. Keep the receipt and
  // print master together so an interrupted acknowledgment can be retried.
  async function saveClip(delivery,book){
    if(!writable())throw Error("readOnly");
    const {id,rev,date,...content}=book;
    const time=Date.now(),key="clip-"+delivery;
    const statements=[
      {sql:"INSERT OR IGNORE INTO issues(id,modified,rev,body) SELECT ?,?,1,? WHERE NOT EXISTS (SELECT 1 FROM clips WHERE id=?)",params:[key,time,JSON.stringify(content),delivery]},
      {sql:"INSERT OR IGNORE INTO clips(id,body,received) VALUES(?,'',?)",params:[delivery,time]}
    ];
    if(typeof db.transaction==="function")await db.transaction(statements);
    else for(const {sql,params} of statements)await db.execute(sql,params);
    return one(key);
  }
  async function accept(id){
    if(!writable())throw Error("readOnly");
    if(!await received(id))throw Error("noSave");
    if(!(await sdk.ui.acceptBrowserSelection(id))?.ok)throw Error("ack");
  }
  async function clearClips(){
    if(!writable())throw Error("readOnly");
    await db.execute("DELETE FROM clips WHERE body<>''");
  }
  // A second editing window may still need the old pictures for undo. Keep
  // expiring references so that a crashed renderer cannot pin a roll forever.
  let held="",holdQueue=Promise.resolve();
  function protect(ids,renew=false){
    if(!writable())return Promise.resolve();
    const refs=ids.length?JSON.stringify(ids):"";
    if(refs===held&&(!renew||!refs))return holdQueue;
    held=refs;
    holdQueue=holdQueue.catch(()=>{}).then(()=>refs?
      db.execute("INSERT INTO activePhotos(client,refs,expires) VALUES(?,?,?) ON CONFLICT(client) DO UPDATE SET refs=excluded.refs,expires=excluded.expires",[client,refs,Date.now()+3600000]):
      db.execute("DELETE FROM activePhotos WHERE client=?",[client])
    ).catch(e=>{held="";throw e});
    return holdQueue;
  }
  const unlinked=" NOT EXISTS (SELECT 1 FROM issues WHERE instr(body,photos.media)>0) AND NOT EXISTS (SELECT 1 FROM activePhotos WHERE expires>? AND instr(refs,photos.media)>0)";
  async function unused(offset){
    await holdQueue;
    await db.execute("DELETE FROM activePhotos WHERE expires<=?",[Date.now()]);
    return db.query("SELECT ref,media FROM photos WHERE"+unlinked+" ORDER BY ref LIMIT 13 OFFSET ?",[Date.now(),offset]);
  }
  async function purge(picture){
    if(!writable()||context.phone||!supports("media.remove"))throw Error("readOnly");
    await holdQueue;
    // Re-check all saved issues and active editors when the user confirms.
    const {changes}=await db.execute("DELETE FROM photos WHERE ref=? AND media=? AND"+unlinked,[picture.ref,picture.media,Date.now()]);
    if(changes!==1)return false;
    try{
      await sdk.media.remove({id:picture.media});
      Ink.forget(picture.media);
      return true;
    }catch(e){
      await db.execute("INSERT OR IGNORE INTO photos(ref,media) VALUES(?,?)",[picture.ref,picture.media]);
      throw e;
    }
  }
  async function record(book){
    const refs=await Promise.all(book.pages.map(async p=>typeof p.art==="number"?p.art:
      (await db.query("SELECT ref FROM photos WHERE media=?",[p.art]))[0]?.ref));
    return JSON.stringify({format:"zine/1",language:prefs.language,paper:book.size,ink:book.palette,
      pages:book.pages.map(p=>p.text),effects:book.pages.map(p=>p.fx||null),layout:book.pages.map((p,i)=>[refs[i],p.style,p.x,p.y,p.scale,p.align,p.zoom,p.dx,p.dy,p.turn])});
  }
  async function restore(content,resolve=false){
    const r=JSON.parse(content);
    if(r.format!=="zine/1"||!languages.includes(r.language)||!Number.isInteger(r.ink)||!Ink.pairs[r.ink]||
       !["A4","Letter"].includes(r.paper)||r.pages?.length!==8||r.layout?.length!==8)throw Error("noAccess");
    const b=Ink.story(-1,r.language);
    b.palette=r.ink;b.size=r.paper;
    for(let i=0;i<8;i++){
      let [art,style,x,y,scale,align,zoom,dx,dy,turn]=r.layout[i];
      if(typeof art==="string"&&resolve){
        art=(await db.query("SELECT media FROM photos WHERE ref=?",[art]))[0]?.media;
        if(!art)throw Error("missing");
      }else if(!(Number.isInteger(art)&&art>=0&&art<40)){art=i;b.hasPhotos=true}
      if(!["title","say","box","burst"].includes(style)||!["left","right","center"].includes(align)||
         typeof r.pages[i]!=="string"||r.pages[i].length>64||![x,y,scale,zoom,dx,dy,turn].every(Number.isFinite)||
         zoom<1||zoom>4||scale<.5||scale>2||![0,1,2,3].includes(turn))throw Error("noAccess");
      b.pages[i]={text:r.pages[i],art,style,x,y,scale,align,zoom,dx,dy,turn};
      const fx=r.effects?.[i];
      if(fx){
        const {kind,text,x:X,y:Y,size}=fx;
        if(!Number.isInteger(kind)||kind<0||kind>5||typeof text!=="string"||text.length>12||
          ![X,Y,size].every(Number.isFinite)||size<.6||size>1.6)throw Error("noAccess");
        b.pages[i].fx={kind,text,x:X,y:Y,size};
      }
    }
    return b;
  }
  async function proof(b,width=340){
    const pages=await Ink.pages(b,width),h=pages[0].height;
    const out=[];
    for(let i=0;i<2;i++){
      const c=Ink.canvas(width*2,h*2);
      for(let j=0;j<4;j++)c.getContext("2d").drawImage(pages[4*i+j],j%2*width,(j>>1)*h);
      let image;
      for(const q of [.9,.8,.68,.5,.36,.24]){
        image=c.toDataURL("image/webp",q);
        if(image.length<188000)break;
      }
      if(image.length>=188000&&width>180)return proof(b,width-70);
      out.push({label:tr("pages")+" "+(i?"5–8":"1–4"),image,selected:!i});
    }
    return out;
  }
  async function selection(){
    const issues=await list(18),items=[];
    let available=870000;
    for(const b of issues){
      const content=await record(b);
      const item={label:name(b),detail:"8 "+tr("pages")+" · "+b.size,content};
      const isPhoto=b.pages.some(p=>typeof p.art==="string");
      if((isPhoto||!items.length)&&available>110000&&sdk.actions.thumbnailLimits?.maxPreviews){
        const previews=await proof(b,isPhoto&&items.length?235:350).catch(()=>null);
        if(previews&&bytes(JSON.stringify(previews))<available){
          item.previews=previews;available-=bytes(JSON.stringify(previews));
        }
      }
      if(isPhoto&&!item.previews)continue;
      if(bytes(JSON.stringify([...items,item].map(({previews,...r})=>r)))>58000)break;
      items.push(item);
    }
    return items.length?{items}:{text:tr("start")};
  }
  return {prefs,tr,languages,init,list,one,save,remove,preference,name,addPhoto,restore,received,saveClip,accept,clearClips,protect,unused,purge,
    get context(){return context},get db(){return db},writable,supports};
})();
