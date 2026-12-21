import {drawColossus, colossusPixel, colossusMapOrigin} from './bell-colossus.js';
import {drawRegionalKeeper, regionalKeeperPixel, regionalSize} from './regional-keepers.js';
import {beastGlyph} from './bestiary.js';
const TILE=24;
function brush(ctx){return (x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};}
function hash(x,y,k=0){let n=Math.imul(179+x*1777+y*223+k*101,2654435761);n^=n>>>13;return (n>>>0)/4294967296;}
const sprites={
 hero:[
 '       AA       ','      ABBA      ','     ABBBBC     ','    ABBBCCCA    ','    ACCDDDAA    ','     DEEED      ','     AFFFA  GG  ','    AHBBHHA GI  ','   AHHBBHHAGGI  ','   AHHJJJHA GG  ','    AHKHHKA  G  ','    AHHHHHA  G  ','     KK KK      ','    LKK KKL     '],
 key:['                ','    GGG         ','   GIIIG        ','  GI   IG       ','  GI   IG       ','   GIIIG        ','    GGIIG       ','       IIG      ','        IIG     ','         IIG    ','          IIIG  ','           IG   ','            IG  ','                '],
 blade:['                ','        S       ','       STS      ','      STTUS     ','     STTTUUS    ','     STTTUUS    ','     STTUUUS    ','      STUUS     ','       SUS      ','        S       ','      GGGGG     ','        G       ','       GIG      ','                '],
 guard:['     MMMM       ','    MNNONM      ','   MNNNNOOM     ','  MNNPPNNNOM    ','  MNNMMNNNOM    ','   MNNNNNNM     ','  MQQNNNNQQM    ',' MNNNQQQQNNNM   ',' MNONNQQNNOOM   ',' MNNMNQQNMNNM   ','  MMNNNNNNMM    ','    MNNNNM      ','   MNNM MNNM    ','   MMMM MMMM    ']
};
const colors={A:'#142d32',B:'#58a89b',C:'#b9ded0',D:'#70493c',E:'#edc6a0',F:'#e18b52',G:'#ad733b',H:'#315b59',I:'#ffe1a0',J:'#c19665',K:'#343d43',L:'#192b32',M:'#293738',N:'#77877d',O:'#c5bda1',P:'#ff9d66',Q:'#526459',S:'#a73f49',T:'#ffa989',U:'#df6958'};
function sprite(rect,name,x,y){sprites[name].forEach((row,j)=>[...row].forEach((c,i)=>{if(colors[c])rect(x+i,y+j,1,1,colors[c]);}));}
function stone(rect,x,y,i,j,grid){
 const variant=hash(i,j),moss=variant>.69,lower=grid[j+1]?.[i]!=='#';
 rect(x,y,24,24,'#101e21');rect(x+1,y+2,22,lower?14:20,'#2b4242');
 const pattern=(i+j)%2?[[1,2,10,5],[12,2,10,5],[1,8,15,6],[17,8,5,6]]:[[1,2,14,5],[16,2,6,5],[1,8,6,6],[8,8,14,6]];
 for(let k=0;k<pattern.length;k++){const [u,v,w,h]=pattern[k];const a=hash(i,j,k+1);rect(x+u,y+v,w,h,a>.53?'#465b57':'#3d5251');rect(x+u,y+v,w-1,1,a>.58?'#68766a':'#526662');rect(x+u,y+v+1,1,h-2,'#536862');}
 if(lower){rect(x+1,y+15,22,2,'#72796a');rect(x+2,y+17,20,4,'#354849');rect(x+2,y+21,20,2,'#263b3b');rect(x+9+(i%4),y+18,1,4,'#192c30');}
 else{rect(x+1,y+15,8,6,'#405653');rect(x+10,y+15,12,6,'#465b56');rect(x+2,y+15,6,1,'#536962');}
 if(moss){let o=Math.floor(variant*5);rect(x+o,y+2,6,1,'#758267');rect(x+o-1,y+3,4,1,'#73806a');rect(x+o,y+4,2,2,'#5a7560');}
}
function floorTile(rect,x,y,i,j){const v=hash(i,j,7);
 rect(x,y,24,24,v>.62?'#253d3d':'#233938');rect(x+1,y+1,22,21,v>.52?'#2c4542':'#29403d');
 rect(x+2,y+1,18,1,'#334c46');rect(x+2,y+21,20,1,'#1f3534');
 if(v>.67){rect(x+4,y+15,5,1,'#3b524a');rect(x+8,y+14,3,1,'#394e47');}else if(v<.33){rect(x+14,y+5,3,1,'#3b5048');rect(x+16,y+6,1,2,'#334941');}}
function drawGate(rect,x,y){rect(x+2,y+3,20,20,'#182a29');rect(x+3,y+6,18,16,'#8c6543');rect(x+5,y+4,14,2,'#e1b478');rect(x+3,y+6,2,16,'#e3b274');rect(x+19,y+6,2,16,'#b98a58');rect(x+6,y+7,12,14,'#674f39');for(let i=7;i<=17;i+=4)rect(x+i,y+8,1,13,'#b8884f');rect(x+3,y+11,18,2,'#c0975e');rect(x+9,y+12,6,6,'#e6bd78');rect(x+11,y+13,2,3,'#60442c');}
function stairs(rect,x,y){rect(x+2,y+2,20,19,'#152826');for(let i=0;i<5;i++){let w=9+i*2;rect(x+Math.floor((24-w)/2),y+4+i*3,w,2,'#a3b6a7');rect(x+Math.floor((24-w)/2),y+6+i*3,w,1,'#4e7169');}rect(x+20,y+3,2,3,'#efbd79');}
function keeperOrigin(zone,pos){
 if(zone===4)return colossusMapOrigin(pos);
 const {width,height}=regionalSize(zone);
 // The orrery floats out over the approach, clear of the flask and astronomer behind it.
 const base=Math.floor(pos/13)*TILE+(zone===3?34:22);
 return [pos%13*TILE+12-Math.floor(width/2),base-height];
}
function plotFloor(canvas,view){
 const ctx=canvas.getContext('2d'),grid=view.grid,rect=brush(ctx);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){let x=i*TILE,y=j*TILE;grid[j][i]==='#'?stone(rect,x,y,i,j,grid):floorTile(rect,x,y,i,j);}
 if(view.zone!==undefined){
  const tint=['#54887b','#a45e44','#6d8b4e','#77629b','#c4c2a0'][view.zone];
  const edge=['#729687','#ad7958','#83976a','#9185a8','#afb296'][view.zone];
  for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
   const x=i*TILE,y=j*TILE,wall=grid[j][i]==='#',v=hash(i,j);
   ctx.globalAlpha=wall?.36:.13;rect(x,y,24,24,tint);ctx.globalAlpha=1;
   if(wall&&v>.42){
    if(view.zone===1){rect(x+4,y+14,9,1,'#cd8757');rect(x+12,y+13,7,1,'#ac6750');}
    if(view.zone===2){for(let k=0;k<4;k++){rect(x+3+k*4,y+4,2,8+k%3,edge);rect(x+3+k*4,y+6,2,1,'#bbac7c');}}
    if(view.zone===3){rect(x+12,y+6,1,5,edge);rect(x+10,y+8,5,1,edge);}
    if(view.zone===4){rect(x+5,y+3,3,14,edge);rect(x+15,y+3,2,14,edge);rect(x+3,y+3,17,2,'#b2a77c');}
   }else if(!wall&&v>.76){rect(x+5,y+18,8,1,edge);rect(x+8,y+17,5,1,tint);}
  }
 }
 // The locked stairs lie behind the keeper. Loot, residents and the traveler
 // are drawn in front, even where a wing or a shoulder spans their tile.
 const board=grid.join(''),keeper=view.zone===undefined?-1:board.indexOf('Q');
 const guarding=keeper>=0&&!view.gone.has(keeper);
 if(guarding){
  const [left,top]=keeperOrigin(view.zone,keeper);
  if(view.zone===4){
   rect(left+8,top+51,65,3,'#162c32');
   drawColossus(rect,left,top);
   rect(left+32,top+54,16,1,'#c99f64');
  }else{
   const exit=board.indexOf('>');
   if(exit>=0)stairs(rect,exit%13*TILE,Math.floor(exit/13)*TILE);
   const {width,height}=regionalSize(view.zone);
   rect(left+5,top+height-2,width-10,3,'#162c32');
   drawRegionalKeeper(rect,view.zone,left,top);
  }
 }
 const link=view.formation;
 if(link){
  const spore=link.kind==='spore',ink=spore?'#c1f58c':'#e4c1ff';
  const center=p=>[(p%13+.5)*TILE,(Math.floor(p/13)+.5)*TILE];
  ctx.save();
  ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.setLineDash(spore?[2,4]:[7,3]);
  ctx.beginPath();ctx.moveTo(...center(link.source));
  for(const pos of link.cells)ctx.lineTo(...center(pos));
  ctx.stroke();ctx.setLineDash([]);
  for(const pos of [link.source,...link.cells]){
   const [x,y]=center(pos);
   if(spore){ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();}
   else if(pos!==link.source){ctx.fillStyle='#c58df54d';ctx.fillRect(x-11,y-11,22,22);ctx.strokeRect(x-10,y-10,20,20);}
  }
  ctx.restore();
 }
 const path=view.trail||[];
 if(path.length>1){ctx.save();ctx.strokeStyle='#e9b975';ctx.globalAlpha=.68;ctx.lineWidth=1.4;ctx.setLineDash([2.7,3.8]);ctx.lineJoin='round';ctx.beginPath();for(const [k,id] of path.entries()){const x=(id%13)*TILE+12,y=Math.floor(id/13)*TILE+13;k?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
 for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){
  const t=grid[j][i],id=j*13+i,x=i*TILE,y=j*TILE;if(view.gone.has(id))continue;
  if('YBRv'.includes(t)){
   drawGate(rect,x,y);
   if(t!=='Y')rect(x+7,y+10,10,3,({B:'#77afcb',R:'#e68c87',v:'#c19ad2'})[t]);
  }
  if((t==='>'||t==='*')&&!guarding)stairs(rect,x,y);
  if('br'.includes(t)){sprite(rect,'key',x+4,y+4);rect(x+9,y+7,5,3,t==='b'?'#80bdd2':'#ed9998');}
  if(view.zone!==undefined && '1234'.includes(t))beastGlyph(rect,x+4,y+7,view.zone,'1234'.indexOf(t),1,view.elites?.has(id));
  if(t==='u'){
   const accent=['#edbd75','#f2ae69','#a7d09b','#ccbbef','#ffe4a4'][view.zone];
   rect(x+6,y+19,12,2,'#142b2a');rect(x+9,y+13,6,6,'#846b4f');
   if(view.zone===2){rect(x+5,y+7,12,8,accent);rect(x+7,y+10,8,1,'#506655');}
   else if(view.zone===3){rect(x+6,y+10,6,4,accent);rect(x+11,y+7,7,5,accent);rect(x+16,y+6,3,6,'#6a7186');}
   else{rect(x+8,y+9,8,6,accent);rect(x+10,y+5,4,8,accent);rect(x+11,y+10,3,4,'#fff1b6');}
  }
  if(t==='C'){
   rect(x+3,y+10,18,10,'#362e29');rect(x+5,y+7,14,3,'#dbb584');
   rect(x+4,y+10,16,8,'#9b6947');rect(x+4,y+12,16,2,'#523c32');
   rect(x+6,y+9,2,9,'#b8aaa0');rect(x+16,y+9,2,9,'#b8aaa0');rect(x+11,y+12,2,3,'#f2d48a');
  }
  if(t==='K'){
   rect(x+3,y+12,18,4,'#7d593e');rect(x+4,y+11,16,2,'#e0b77b');
   rect(x+5,y+16,3,5,'#b38d60');rect(x+16,y+16,3,5,'#b38d60');
   rect(x+5,y+5,9,6,'#578e82');rect(x+8,y+5,2,6,'#f1ead3');rect(x+6,y+7,6,2,'#f1ead3');
   rect(x+16,y+5,2,6,'#ccd8d6');rect(x+15,y+9,5,1,'#f0c97b');
  }
  if(t==='H'){
   rect(x+9,y+4,6,3,'#f4d9ab');rect(x+10,y+7,4,3,'#ecc260');
   rect(x+6,y+11,12,9,'#a05239');rect(x+7,y+10,10,8,'#e7a052');
   rect(x+11,y+11,2,6,'#fff2ce');rect(x+9,y+13,6,2,'#fff2ce');
  }
  if('dhgsti'.includes(t)){
   const symbol=({d:'◆',h:'✚',g:'●',s:'▣',t:'⚿',i:'✧'})[t],color=({d:'#90c5d2',h:'#f29f96',g:'#eac578',s:'#cfa173',t:'#c7a7e3',i:'#c4d294'})[t];
   ctx.fillStyle=color;ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(symbol,x+12,y+18);
  }
  if(t==='<'&&id!==view.pos){rect(x+4,y+15,16,2,'#71958a');rect(x+6,y+18,12,2,'#57766d');}
  if(t==='y'||t==='a'||(t==='3'&&view.zone===undefined)){
   rect(x+5,y+18,14,2,'#192e2d');sprite(rect,t==='y'?'key':t==='a'?'blade':'guard',x+4,y+4);
  }
 }
 for(const {pos,color,shop} of view.residents||[]){
  const x=pos%13*TILE,y=Math.floor(pos/13)*TILE;
  rect(x+5,y+19,14,2,'#182d2c');rect(x+7,y+12,10,7,color);
  rect(x+9,y+7,7,6,'#e0b890');rect(x+8,y+5,9,3,color);
  rect(x+7,y+18,3,3,'#293533');rect(x+14,y+18,3,3,'#293533');
  rect(x+17,y+1,6,7,shop?'#edc47e':'#a7cfc0');rect(x+18,y+8,2,2,shop?'#edc47e':'#a7cfc0');
 }
 const xx=view.pos%13*TILE,yy=Math.floor(view.pos/13)*TILE;
 rect(xx+4,yy+19,16,2,'#142b2a');sprite(rect,'hero',xx+4,yy+3);
 if(Number.isInteger(view.target)){
  const x=view.target%13*TILE+1,y=Math.floor(view.target/13)*TILE+1;
  for(const [u,v,dx,dy] of [[x,y,1,1],[x+20,y,-1,1],[x,y+20,1,-1],[x+20,y+20,-1,-1]]){
   rect(dx>0?u:u-4,v,5,1,'#ffdb86');rect(u,dy>0?v:v-4,1,5,'#ffdb86');
  }
 }
}
function lighthouse(canvas){const ctx=canvas.getContext('2d'),r=brush(ctx),w=canvas.width,h=canvas.height;
 const sky=['#162d34','#19353d','#1e3e45','#244a4f','#33595b','#506d68','#718578','#9a9980','#b8a386'];
 for(let i=0;i<sky.length;i++)r(0,Math.floor(i*h/sky.length),w,Math.ceil(h/sky.length),sky[i]);
 for(let i=0;i<100;i++){let x=Math.floor(hash(i,2)*w),y=Math.floor(hash(i,3)*h*.62);r(x,y,1,i%21===0?2:1,i%5?'#83968b':'#d0c9a8');}
 const disk=(x,y,rr,c)=>{for(let a=-rr;a<=rr;a++){let l=Math.floor(Math.sqrt(rr*rr-a*a));r(x-l,y+a,l*2,1,c);}};
 disk(w*.72,25,14,'#e9c693');for(let i=0;i<6;i++)r(w*.72-18,25+i*2,38,.65,'#d5ad80');
 for(let x=0;x<w;x++){const y=54+7*Math.sin(x*.025)+3*Math.sin(x*.08);r(x,Math.round(y),1,h,'#456360');}
 for(let x=0;x<w;x++){const y=65+7*Math.sin(x*.023+2)+3*Math.sin(x*.09);r(x,Math.round(y),1,h,'#314f52');}
 const x=Math.floor(w*.76);r(x-17,64,41,16,'#263e41');r(x-10,56,24,14,'#263e41');r(x-6,35,12,32,'#203638');r(x+2,36,4,30,'#40514a');
 r(x-8,34,16,4,'#142b31');r(x-5,26,10,9,'#233237');r(x-3,27,6,6,'#f1c57e');r(x-1,27,1,6,'#6f6b50');r(x-7,24,14,2,'#223237');r(x-4,21,8,3,'#253737');r(x-1,18,2,3,'#263638');r(x-2,46,2,4,'#ddae72');r(x+1,57,2,4,'#b59b68');
 r(0,76,w,17,'#294447');for(let i=0;i<70;i++){let x=Math.floor(hash(i,81)*w),y=77+Math.floor(hash(i,82)*13);r(x,y,2+Math.floor(hash(i,83)*11),1,i%3?'#48615b':'#67766a');}
 for(let x=0;x<64;x++){let y=66+x*.2+4*Math.sin(x/8);r(x,Math.round(y),1,25,'#253a39');}
}

// Only the visible body redirects a click. Transparent gaps, residents and other
// objects keep their original coordinates, and ordinary keyboard movement is unchanged.
function keeperHit(grid, cleared, x, y, zone=4, residents=[]) {
 const keeper=grid.join('').indexOf('Q');
 if(keeper<0||cleared?.includes(keeper))return null;
 const row=Math.floor(y/TILE),column=Math.floor(x/TILE),pos=row*13+column;
 const cell=grid[row]?.[column];
 if(!cell||residents.some(person=>person.pos===pos))return null;
 if(!'#.Q*>'.includes(cell)&&!cleared?.includes(pos))return null;
 const [left,top]=keeperOrigin(zone,keeper);
 const onBody=zone===4?colossusPixel(x-left,y-top):regionalKeeperPixel(zone,x-left,y-top);
 return onBody?keeper:null;
}
export {plotFloor,lighthouse,keeperHit,keeperHit as summitHit};
export function drawHero(rect,x,y,scale){sprite((i,j,w,h,c)=>rect(x+i*scale,y+j*scale,w*scale,h*scale,c),'hero',0,0);}
