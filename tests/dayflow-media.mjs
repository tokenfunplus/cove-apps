// Input comes from dayflow-cove.mjs with DPR=3, using an installed archive.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const [source,out]=process.argv.slice(2);
if(!source||!out)throw Error('Pass an installed screenshot folder and a media output folder.');
await mkdir(out,{recursive:true});
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const browser=await chromium.launch({channel:'chrome'});
const descriptor={publisher:'cove',app:'dayflow',version:'0.1.7',shots:[]};
const width=3840,height=2160;

function landscape(){
  let seed=193;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function trees(x1,x2,y1,y2,scale,count){
    return Array.from({length:count},()=>{
      const u=rand(),x=x1+(x2-x1)*u,y=y1+u*(y2-y1);
      const s=scale*(.4+.85*rand())*(1-.7*u);
      return `<use href="#pine" transform="translate(${x},${y}) scale(${s})"/>`;
    }).join('');
  }
  const ticks=Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6} 1365 534)" d="M1365 162v${i%5?12:36}" stroke-width="${i%5?3:7}"/>`).join('');
  const waves=Array.from({length:96},(_,i)=>{
    const y=730+rand()*350,w=8+rand()*106,x=1140+rand()*380-(y-730)*.38;
    return `<path d="M${x} ${y}h${w}" stroke="#fff9d2" opacity="${rand()*.88}" stroke-width="${rand()*4+1}"/>`;
  }).join('');
  return `<svg viewBox="0 0 1920 1080" width="3840" height="2160" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#deeae1"/><stop offset=".53" stop-color="#ffedcc"/><stop offset=".75" stop-color="#fdc099"/></linearGradient>
      <linearGradient id="lake" x2=".25" y2="1"><stop stop-color="#ffe7ae"/><stop offset=".46" stop-color="#92bba4"/><stop offset="1" stop-color="#387e72"/></linearGradient>
      <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fea05b"/><stop offset="1" stop-color="#ffd18c"/></linearGradient>
      <path id="pine" d="M0 0l-2 -9 -23 1 14 -14 -10 2 12 -13 -10 2 13 -18 -8 3 10 -18 -5 1L0 -92 10 -63 5 -65 15 -46 7 -49 20 -30 10 -33 21 -18 13 -20 26 -7 2 -9Z"/>
    </defs>
    <path fill="url(#sky)" d="M0 0H1920V1080H0Z"/>
    <circle fill="#ffe4a7" opacity=".45" cx="1365" cy="534" r="307"/>
    <circle fill="url(#sun)" cx="1365" cy="534" r="246"/>
    <g fill="none" stroke="#356757" stroke-linecap="round">${ticks}
      <path d="M1230 453L1365 534 1501 322" stroke="#104c42" stroke-width="21"/>
      <circle cx="1365" cy="534" r="15" fill="#104c42"/>
      <path d="M830 196q14 -3 23 9 8 -16 23 -15M887 154q12 -1 19 9 7 -12 18 -11M800 238q12 -1 18 8 4 -11 15 -13" stroke-width="4"/>
    </g>
    <text x="164" y="458" fill="#124941" font-family="Georgia" font-size="222" letter-spacing="-13">Dayflow</text>
    <path d="M0 562Q110 537 238 593T509 619Q680 566 812 614T1056 645Q1190 605 1310 650T1570 593L1920 450V820H0Z" fill="#ccd2a9"/>
    <path d="M0 507Q100 539 305 648T723 669Q840 633 990 676T1400 666Q1600 634 1714 522T1920 435V790H0Z" fill="#94b59d"/>
    <path d="M0 584Q165 590 303 688L832 726Q1040 678 1172 702T1544 654Q1678 558 1920 560V740H0Z" fill="#5d9580"/>
    <path d="M0 724H1920V1080H0Z" fill="url(#lake)"/>${waves}
    <g fill="#397c6f"><path d="M0 561Q330 644 560 720T1010 782H0ZM1920 498Q1640 678 1468 734L1920 742Z"/>
    ${trees(0,641,577,765,1.55,180)}${trees(1920,1538,510,730,1.48,110)}</g>
    <g fill="#216356"><path d="M0 670L702 872 1113 935H0ZM1920 650L1318 853 1920 854Z"/>
    ${trees(0,731,680,889,2.48,100)}${trees(1920,1440,667,846,2.3,105)}</g>
    <g fill="#10473f"><path d="M0 754Q447 942 693 945T1266 1080H0ZM1920 730Q1700 855 1453 918T972 1080H1920Z"/>
    ${trees(0,561,774,1015,3.73,72)}${trees(1920,1420,738,971,4.1,80)}</g>
    <g fill="#0a3934">${trees(-15,390,990,1130,5.3,29)}${trees(1930,1610,977,1105,4.9,22)}</g>
  </svg>`;
}

try{
  const p=await browser.newPage({viewport:{width,height}});
  const session=await p.context().newCDPSession(p);
  async function render(name,alt,caption){
    let content;
    if(name==='cover')content=landscape();
    else{
      const data=await readFile(join(source,name+'.png'));
      const w=data.readUInt32BE(16),h=data.readUInt32BE(20);
      assert.ok(w>=width&&h>=height);
      const isChat=h/w>0.6;
      content=`<img style="display:block;${isChat?'height:2160px;margin:auto':'width:3840px'}" src="data:image/png;base64,${data.toString('base64')}">`;
    }
    await p.setContent('<style>body{margin:0;background:#11171c}</style>'+content);
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
    const {data}=await session.send('Page.captureScreenshot',{format:'webp',quality:96,captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});
    const bytes=Buffer.from(data,'base64'),path=name+'.webp';
    const dimensions=await p.evaluate(async url=>{
      const image=new Image();image.src=url;await image.decode();
      return [image.naturalWidth,image.naturalHeight];
    },'data:image/webp;base64,'+data);
    assert.deepEqual(dimensions,[width,height]);
    await writeFile(join(out,path),bytes);
    const item={name,path,alt,caption,width,height,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
    if(name==='cover')descriptor.cover=item;
    else descriptor.shots.push(item);
  }
  await render('cover','Dayflow beside a sunrise clock over a pine forest and lake.');
  await render('first','Example showing a longer meeting, updated notes and a train at 15:15.','Try a delay without adding sample tasks to your day.');
  await render('replan','Three plans for a meeting that now ends at 16:15, with changed times highlighted.','Compare the consequences of a longer meeting before you apply the change.');
  await render('panel','Cove Chat alongside the current meeting timer and quick scheduling controls.','Check the time left and find a 15-minute opening alongside a conversation.');
  await render('card','The saved agenda inside a dark Cove reply with a local trial of a 15-minute extension.','Reopen the original plan and try a change before reviewing it against your live day.');
  await writeFile(join(out,'captures.json'),JSON.stringify(descriptor,null,2)+'\n');
}finally{await browser.close()}
