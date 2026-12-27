import {t,local} from './locale.js';
import {papers,number,studies} from './herbarium.js';
import {fullDay,moods} from './calendar.js';

const canvas=(w,h)=>{
  const result=document.createElement('canvas');
  result.width=w;result.height=h;
  return result;
};
async function read(key,ext='webp'){
  const img=new Image();
  img.crossOrigin='anonymous';
  img.src='art/'+key+'.'+ext;
  await img.decode();
  return img;
}

// Isolate each specimen from the white illustration plate. The same alpha
// mask tests hits so the gaps between leaves remain usable while arranging.
async function cut(key) {
  const plate=await read(key);
  return Array.from({length:9},(_,i)=>{
    const tile=canvas(416,416);
    const ctx=tile.getContext('2d',{willReadFrequently:true});
    const xs=key==='wings'?[0,418,832,1254]:[0,418,834,1254];
    const ys=key==='leaves'?[0,413,807,1254]:[0,415,834,1254];
    const col=i%3,row=Math.floor(i/3);
    const w=xs[col+1]-xs[col],h=ys[row+1]-ys[row],scale=416/Math.max(w,h);
    ctx.drawImage(plate,xs[col],ys[row],w,h,(416-w*scale)/2,(416-h*scale)/2,w*scale,h*scale);
    const bitmap=ctx.getImageData(0,0,416,416);
    for(let j=0;j<bitmap.data.length;j+=4) {
      const data=bitmap.data;
      const d=255-Math.min(data[j],data[j+1],data[j+2]);
      const alpha=(data[j+3]/255)*Math.min(1,Math.max(0,(d-8)/42));
      if(alpha>0&&alpha<1)for(let ch=j;ch<j+3;ch++)data[ch]=255-(255-data[ch])/alpha;
      data[j+3]=alpha*255;
    }
    ctx.putImageData(bitmap,0,0);
    return {tile,data:bitmap.data};
  });
}
function base(index) {
  const page=canvas(780,980);
  const ctx=page.getContext('2d');
  const [,light,dark,ink]=papers[index];
  const paper=ctx.createRadialGradient(390,380,80,390,450,662);
  paper.addColorStop(0,light);paper.addColorStop(.78,light);paper.addColorStop(1,dark);
  ctx.fillStyle=paper;ctx.fillRect(0,0,780,980);
  const grain=ctx.getImageData(0,0,780,980);
  let seed=21425;
  for(let i=0;i<grain.data.length;i+=4) {
    seed=(seed*16807)%2147483647;
    const delta=seed%17-9;
    for(let j=i;j<i+3;j++)grain.data[j]+=delta;
  }
  ctx.putImageData(grain,0,0);
  ctx.strokeStyle=ink;
  ctx.lineWidth=2;ctx.strokeRect(23,23,734,934);
  ctx.strokeStyle='#b78a42';
  ctx.lineWidth=4;ctx.strokeRect(31,31,718,918);
  ctx.beginPath();ctx.moveTo(114,737);ctx.lineTo(666,737);ctx.stroke();
  for(const x of [32,748])for(const y of [32,948]) {
    ctx.save();ctx.translate(x,y);ctx.scale(x>390?-1:1,y>480?-1:1);
    ctx.strokeStyle=ink;
    ctx.lineWidth=2;
    for(let n=0;n<=1;n++) {
      ctx.stroke(new Path2D('M0 0 Q32 60 63 47 C87 38 42 24 51 47 Q65 73 121 0 M5 7 Q136 38 144 0 M0 22 Q25 30 30 83'));
      ctx.transform(0,1,1,0,0,0);
    }
    ctx.fillStyle='#a57126';
    ctx.fill(new Path2D('M0 0 Q52 9 32 32 Q5 48 0 0'));
    ctx.restore();
  }
  return page;
}
function lines(ctx,text,limit) {
  const result=[''];
  const parts=typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),p=>p.segment)
    : Array.from(text);
  for(const letter of parts) {
    if(ctx.measureText(result.at(-1)+letter).width>limit) {
      const last=result.at(-1).lastIndexOf(' ');
      if(last>result.at(-1).length/2){
        result.push(result.at(-1).slice(last+1));
        result[result.length-2]=result.at(-2).slice(0,last);
      } else result.push('');
    }
    result[result.length-1]+=letter;
  }
  return result;
}

export async function makePress() {
  const stock=(await Promise.all(['flowers','leaves','wings'].map(cut))).flat();
  const gems=await Promise.all(moods.map(m=>read(m.stone,'png')));
  const bases=papers.map(()=>null);
  function draw(page,sheet,selected=-1) {
    const ctx=page.getContext('2d');
    ctx.save();
    ctx.scale(page.width/780,page.height/980);
    ctx.drawImage(bases[sheet.paper]??=base(sheet.paper),0,0);
    const ink=papers[sheet.paper][3];
    ctx.textAlign='center';
    ctx.fillStyle=ink;
    ctx.font='22px Baskerville, serif';
    ctx.letterSpacing='3px';
    ctx.fillText(local('LIGHTWELL    ✦    PLATE  ','Lightwell    ✦    花笺  ','Lightwell    ✦    押し花  ','Lightwell    ✦    꽃누르미  ')+number(sheet.study+1),390,91,490);
    ctx.letterSpacing='0px';
    ctx.save();
    ctx.beginPath();ctx.rect(40,110,700,616);ctx.clip();
    sheet.pieces.forEach((p,index)=>{
      ctx.save();
      ctx.translate(p.x,p.y);ctx.rotate(p.angle*Math.PI/180);
      ctx.shadowColor='#30180355';ctx.shadowBlur=7;ctx.shadowOffsetY=4;
      ctx.drawImage(stock[p.id].tile,-p.size/2,-p.size/2,p.size,p.size);
      if(index===selected) {
        ctx.shadowColor='transparent';
        ctx.strokeStyle=ink;ctx.lineWidth=3;
        const z=p.size/2;
        for(const x of [-1,1]) for(const y of [-1,1]) {
          ctx.beginPath();ctx.moveTo(x*z,y*(z-24));ctx.lineTo(x*z,y*z);ctx.lineTo(x*(z-24),y*z);ctx.stroke();
        }
      }
      ctx.restore();
    });
    ctx.restore();
    ctx.font='bold 45px Baskerville, serif';
    ctx.fillText(sheet.title||t(studies[sheet.study].title),390,798,601);
    let parts;
    for(let size=28;size>=12;size-=2){
      ctx.font='italic '+size+'px Baskerville, serif';
      parts=lines(ctx,sheet.caption.trim().replace(/\s+/g,' '),586);
      if(parts.length<=2)break;
    }
    parts.forEach((line,i)=>ctx.fillText(line,390,859+i*33-(parts.length-1)*17,593));
    ctx.font='23px Baskerville, serif';
    ctx.fillText(fullDay(sheet.day),390,921,410);
    if(sheet.seal) {
      ctx.beginPath();ctx.arc(390,737,33,0,Math.PI*2);ctx.clip();
      ctx.drawImage(gems[moods.findIndex(m=>m.name===sheet.seal)],355,702,70,70);
    }
    ctx.restore();
  }
  function hit(pieces,x,y) {
    if(x<40||x>740||y<110||y>726)return -1;
    return pieces.findLastIndex(p=>{
      const r=-p.angle*Math.PI/180;
      const u=((x-p.x)*Math.cos(r)-(y-p.y)*Math.sin(r))/p.size+.5;
      const v=((x-p.x)*Math.sin(r)+(y-p.y)*Math.cos(r))/p.size+.5;
      return u>=0&&u<1&&v>=0&&v<1&&stock[p.id].data[(Math.floor(u*416)+416*Math.floor(v*416))*4+3]>66;
    });
  }
  return {draw,hit,stock};
}
