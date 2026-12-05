import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import './build-first-floor.mjs';
import {playCampaign} from './play-campaign.mjs';
import {tiles,safePath,actOnTile} from '../versions/1.0.6/package/adventure.js';
const game=new URL('../versions/1.0.6/package/',import.meta.url);
const artifact=new URL('../../../../.artifacts/spire-of-tides/floor-01.html',import.meta.url);
const contentTypes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json'};
const server=createServer(async(req,res)=>{
 try{
  const {pathname,searchParams}=new URL(req.url,'http://localhost');
  let body,extension;
  if(pathname==='/'||pathname==='/game'){res.writeHead(302,{Location:'/game/'}).end();return;}
  if(['/floor-01.html','/floor-layout.html'].includes(pathname)){body=await readFile(artifact);extension='.html';}
  else if(/^\/trial\/([1-9]|[1-4]\d|50)\.json$/.test(pathname)){
   const floor=Number(pathname.slice(7,-5));
   const mode=searchParams.get('route')??'explore';
   if(!['explore','direct','collect'].includes(mode)){res.writeHead(400).end();return;}
   const threshold=searchParams.get('healBelow')??'160';
   if(!/^\d+$/.test(threshold)||!Number.isSafeInteger(Number(threshold))){res.writeHead(400).end();return;}
   const options={mode,trade:true,healBelow:Number(threshold)};
   let s;
   const sample=searchParams.get('sample');
   if((floor%10===0&&sample==='keepers')||(floor===50&&sample==='last-bell')){
    // Use the actual equipment and supplies on the chosen route to this chamber.
    playCampaign({...options,stopAt:floor+1,onStep(action,args,state){
     if(state.floor===floor&&!state.bosses.includes(floor))s=structuredClone(state);
    }});
    const guard=tiles(s).join('').indexOf('Q'),approach=safePath(s,guard);
    if(!approach?.length)throw Error('Keeper is unreachable');
    if(approach.length>1)actOnTile(s,approach.at(-2));
   }else s=playCampaign({...options,stopAt:floor}).s;
   if(s.floor!==floor)throw Error('Trial route did not reach its destination');
   body=JSON.stringify(s);extension='.json';
  }
  else if(pathname==='/preview-save.js'){body=await readFile(new URL('./preview-save.js',import.meta.url));extension='.js';}
  else if(/^\/game\/(?:[a-z-]+\.(?:html|js|css)|assets\/[a-z-]+\.(?:png|jpg|webp))?$/.test(pathname)){
   const file=pathname.slice(6)||'index.html';extension=extname(file);body=await readFile(new URL(file,game));
   if(file==='index.html')body=body.toString().replace('src="/cove-sdk.js"','src="/preview-save.js"');
  }else{res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':contentTypes[extension],'Cache-Control':'no-store'}).end(body);
 }catch{res.writeHead(404).end();}
});
const port=Number(process.env.TOWER_PREVIEW_PORT||53332);
server.listen(port,'127.0.0.1',()=>console.log('潮痕之塔 http://127.0.0.1:'+port+'/game/'));
