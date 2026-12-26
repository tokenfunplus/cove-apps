// Progress contains results, a route checkpoint and preferences. Hands and AI transcripts stay in memory.
globalThis.Season=(()=>{
 'use strict';
 const ids=[0,1,2,3,4,5,6], key='roarcast.season.1';
 let store=null, queue=Promise.resolve(), writable=true, data;
 const bounded=(n,max=9999999)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
 const chosenPack=n=>[0,1,2,3].includes(n)?n:null;
 const seed=()=>Math.floor(Math.random()*4294967296);
 function clean(x={}){
  x=x||{};
  const a=x.tour;
  const tour=a&&Number.isInteger(a.hero)&&a.hero>=0&&a.hero<=3&&[0,1,2].includes(a.stop)&&
   [0,1,2].includes(a.event)&&[null,0,1].includes(a.perk)&&Number.isInteger(a.seed)?
    {hero:a.hero,stop:a.stop,event:a.event,perk:a.perk,seed:a.seed>>>0}:null;
  const d=x.doom;
  const doom=d&&[0,1,2,3,5].includes(d.hero)&&[0,1,2].includes(d.stop)&&
    [0,1].includes(d.branch)&&[null,0,1].includes(d.choice)&&[null,0,1].includes(d.perk)&&
    Number.isInteger(d.seed)&&(!d.stop?d.perk==null:true)&&(d.stop!==2||d.choice===0)?
    {hero:d.hero,stop:d.stop,branch:d.branch,choice:d.choice,perk:d.perk,seed:d.seed>>>0,...(chosenPack(d.pack)==null?{}:{pack:d.pack}),
     path:Array.from({length:d.stop},(_,i)=>bounded(d.path?.[i],3))}:null;
  return {tour,doom,pack:chosenPack(x.pack),hero:bounded(x.hero,5),crowns:bounded(x.crowns),drills:bounded(x.drills,63),
   covers:ids.map(i=>bounded(x.covers?.[i],63)),memories:ids.map(i=>bounded(x.memories?.[i],6)),
   forms:ids.map(i=>[0,1].includes(x.forms?.[i])?x.forms[i]:null),clears:Array.from({length:12},(_,i)=>x.clears?.[i]===true),
   language:['zh','ja','ko','en'].includes(x.language)?x.language:null,
   day:bounded(x.day),streak:bounded(x.streak),belts:bounded(x.belts),wear:x.wear!==false,
   grudges:ids.map(i=>bounded(x.grudges?.[i],2)),seen:ids.map(i=>i<3||i===5||!!x.seen?.[i]),
   wins:ids.map(i=>bounded(x.wins?.[i])),plays:ids.map(i=>bounded(x.plays?.[i])),
   specials:ids.map(i=>bounded(x.specials?.[i]))};
 }
 data=clean();
 async function init(host){
  try{
   if(host?.sql?.migrate){
    const sql=host.sql;
    await sql.migrate([[{sql:'CREATE TABLE roarcast_season(id INTEGER PRIMARY KEY, progress TEXT NOT NULL)'}]]);
    const rows=await sql.query('SELECT progress FROM roarcast_season WHERE id=1');
    if(rows.length)data=clean(JSON.parse(rows[0].progress));
    store=raw=>sql.execute('INSERT INTO roarcast_season(id, progress) VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET progress=excluded.progress',[raw]);
   }else{
    const raw=localStorage.getItem(key);
    if(raw)data=clean(JSON.parse(raw));
    store=value=>localStorage.setItem(key,value);
   }
  }catch{writable=false}
  if(data.language&&host&&!new URLSearchParams(location.search).has('lang'))L10n.set(data.language);
  window.addEventListener('roarlanguage',()=>{data.language=L10n.lang;save()});
 }
 function save(){
  if(!store)return;
  const raw=JSON.stringify(data);
  queue=queue.then(()=>store(raw)).then(()=>{writable=true}).catch(()=>{writable=false});
  return queue;
 }
 const nova=()=>data.belts>0||data.clears.slice(9).every(Boolean);
 function pickHero(n){return [0,1,2,5].includes(n)||n===3&&nova()?n:0}
 function beginDoom(hero,branch,pack=null){
  if(data.doom)return;
  data.pack=chosenPack(pack);
  data.doom={...(data.pack==null?{}:{pack:data.pack}),hero:pickHero(hero),branch:branch===1?1:0,seed:seed(),stop:0,choice:null,perk:null,path:[]};
  save();
 }
 function chooseCity(choice){
  const d=data.doom;
  if(!d||d.choice!==null||choice>=Apocalypse.options(d.seed,d.stop).length||![0,1].includes(choice))return false;
  d.choice=choice;save();return true;
 }
 function stamp(session,id){
  if(!['arcade','doom'].includes(session.mode)||id<0||id>5||!Number.isInteger(id))return;
  const hero=session.crew[0],mask=1<<id;
  if(data.covers[hero]&mask)return;
  session.newCover=!data.covers[hero];
  data.covers[hero]|=mask;session.stamp=id;save();
 }
 function checkpoint(hero,stop){
  const previous=data.tour?.event;
  let event=Math.floor(Math.random()*3);
  if(stop&&event===previous)event=(event+1+Math.floor(Math.random()*2))%3;
  data.tour={seed:seed(),hero,stop,event,perk:null};save();
 }
 function start(mode,arg){
  const hero=pickHero(typeof arg==='number'?arg:arg?.hero??data.hero);
  let board,puzzle=null;
  if(mode==='classic')board=Roar.start();
  else if(mode==='double')board=Roar.doubleKO();
  else if(['arcade','tour','doom'].includes(mode)){
   if(mode==='doom'){
    const d=data.doom;
    if(!d||d.choice==null)throw Error('Choose a city before starting');
    if(d.stop&&d.perk===null){
     if(![0,1].includes(arg?.perk))throw Error('Choose an upgrade before starting');
     d.perk=arg.perk;
    }
    board=Apocalypse.create(d.hero,d.seed,d);
   }else if(mode==='tour'){
    if(!data.tour)checkpoint(hero,0);
    const a=data.tour;
    if(a.stop&&a.perk==null){
     if(![0,1].includes(arg?.perk))throw Error('Pick a tour upgrade');
     a.perk=arg.perk;
    }
    board=Circuit.create(a.hero,a.seed,{stop:a.stop,event:a.event,perk:a.perk});
   }else{
    const branch=[0,1].includes(arg?.branch)?arg.branch:null;
    data.forms[hero]=branch;
    data.pack=chosenPack(arg?.pack);
    board=Circuit.create(hero,seed(),{branch,pack:data.pack});
   }
   data.hero=board.crew[0];
   for(const i of board.crew)data.seen[i]=true;
   Adaptive.begin(board,data.grudges,mode);
   if(mode!=='tour')Mic.begin(board,data.memories,mode);
   save();
  }else{
   puzzle=mode==='rehearsal'?Rehearsals.deal(arg):mode==='episode'?Puzzles.episode(arg):mode==='daily'?Puzzles.daily():arg;
   board=puzzle.board;
   if(mode==='rewind')delete board.mic;
  }
  return {mode,board,puzzle,crew:board.crew||[0,1,2],ended:false,practice:null};
 }
 function finish(session,state,history,original,plans){
  if(session.ended)return;
  session.ended=true;
  const {crew,mode,puzzle}=session,hero=crew[0],won=state.result?.winner===0;
  const unlocked=nova();
  if(puzzle){
   if(won&&mode==='rehearsal')data.drills|=1<<puzzle.index;
   if(won&&mode==='episode')data.clears[puzzle.index]=true;
   if(won&&mode==='daily'&&session.date!==data.day){
    data.streak=data.day===session.date-1?data.streak+1:1;
    data.day=session.date;
   }
  }else if(['arcade','tour','doom'].includes(mode)){
   data.plays[hero]++;
   if(state.mic)data.memories=Mic.memories(state);
   if(history.some(row=>row.b.cards[0]===Circuit.special(state,0)))data.specials[hero]++;
   data.grudges=Adaptive.finish(state,data.grudges);
   if(won)data.wins[hero]++;
   if(mode==='doom'&&won){
    const d=data.doom;
    if(d.stop===2){data.crowns++;data.belts++;data.doom=null;data.wear=true}
    else data.doom={...d,stop:d.stop+1,choice:d.stop===1?0:null,perk:null,path:[...d.path,state.city]};
   }
   if(mode==='tour'&&won){
    if(state.stop===2){data.belts++;data.tour=null;data.wear=true}
    else checkpoint(hero,state.stop+1);
   }
   if(!won&&original&&plans)session.practice=Puzzles.rewind(original,plans,crew);
  }
  if(!unlocked&&nova()){data.seen[3]=true;session.unlocked=true}
  save();
 }
 return {get data(){return data},get writable(){return writable},get ready(){return queue},init,start,finish,save,nova,pickHero,checkpoint,beginDoom,chooseCity,stamp};
})();
