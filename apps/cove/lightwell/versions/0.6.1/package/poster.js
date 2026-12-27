import {t,local} from './locale.js';
import {pretty,monthOf,pad} from './calendar.js';
import {openGlass} from './glass.js';
import {designs} from './tracery.js';

const $=id=>document.getElementById(id);
const can=key=>Boolean(cove.supports?.(key));
const serif=' Baskerville, serif';

function drawPoster(tiles,year,counts){
  const paper=$('poster');
  const ctx=paper.getContext('2d');
  const width=paper.width,height=paper.height;
  const dark=ctx.createRadialGradient(width/2,height/2,0,width/2,height/2,1220);
  dark.addColorStop(0,'#1e493d');dark.addColorStop(1,'#041812');
  ctx.fillStyle=dark;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='#ddad5e';ctx.fillStyle='#fbe0a3';
  for(const inset of [20,30,36]) {
    ctx.lineWidth=inset===30?4:2;
    ctx.strokeRect(inset,inset,width-inset*2,height-inset*2);
  }
  ctx.textAlign='center';
  ctx.font='italic 76px'+serif;
  ctx.fillText('Lightwell',731,123);
  ctx.font='58px'+serif;
  ctx.fillText('✦  '+year,1050,120);
  for(let i=0;i<2;i++) {
    ctx.save();ctx.translate(i?width:0,0);ctx.scale(i?-1:1,1);
    ctx.stroke(new Path2D('M30 150 Q90 34 247 82 T532 81 Q213 145 30 43 M24 48 C284 304 325 -104 512 98'));
    ctx.restore();
  }
  tiles.forEach(({pane,date,total},index)=>{
    const x=82+index%4*400,y=165+Math.floor(index/4)*502;
    ctx.save();ctx.translate(x,y);
    const frame=new Path2D('M0 410V178 A178 178 0 0 1 356 178V410Z');
    ctx.lineWidth=9;ctx.strokeStyle='#a26a2d';ctx.stroke(frame);
    ctx.lineWidth=3;ctx.strokeStyle='#fad57f';ctx.stroke(frame);
    ctx.save();ctx.clip(frame);
    if(!total)ctx.filter='grayscale(72%) brightness(62%)';
    ctx.drawImage(pane,0,0,356,410);
    ctx.restore();
    ctx.font='36px'+serif;
    ctx.fillText(pretty(date+'-01',{month:'long'})+(counts?'  ·  '+total:''),178,458);
    ctx.restore();
  });
}
function markdown(paper){
  const sample=document.createElement('canvas');
  sample.width=1250;sample.height=Math.floor(1250*paper.height/paper.width);
  sample.getContext('2d').drawImage(paper,0,0,sample.width,sample.height);
  for(const q of [.9,.8,.68,.58,.46]){
    const text='![Lightwell annual print]('+sample.toDataURL('image/jpeg',q)+')';
    if(text.length<1048000)return text;
  }
  throw new Error('Annual print is too large');
}

export async function annual({state,show,message,year,rows,scenes,lens,back}) {
  const relevant=rows.filter(row=>!lens||row.mood===lens);
  const png=can('media.export');
  const save=$('saveYear');
  const labels=$('labelMonths');
  const target=$('poster');
  const active=()=>state().view==='annual'&&save.onclick===publish;
  const name='Lightwell-'+year;
  let counts=false;
  const tiles=[];
  async function publish() {
    save.disabled=true;
    try {
      const result=png?await cove.media.export({name:name+'.png',dataUrl:target.toDataURL('image/png')}):
        await cove.files.save({name:name+'.md',text:markdown(target)});
      if(active())message(result?.downloaded?t('Export started.'):t('Export canceled.'));
    } catch {if(active())message(t('Check your downloads and file saving access.'));}
    finally {if(active())save.disabled=false;}
  }
  show('annual',t('Year print'));
  $('returnHall').onclick=back;
  $('proofYear').textContent=year+' · '+(t(lens)||t('All colors'));
  $('plateInfo').textContent=t('Gathering twelve windows…');
  target.hidden=true;
  save.onclick=publish;
  save.textContent=png?t('Export PNG'):t('Save illustrated Markdown');
  save.hidden=!png&&!can('files.save');
  save.disabled=labels.disabled=true;
  labels.setAttribute('aria-pressed','false');
  labels.textContent=t('Add pane counts');
  labels.onclick=()=>{
    counts=!counts;
    labels.setAttribute('aria-pressed',String(counts));
    labels.textContent=counts?t('Hide pane counts'):t('Add pane counts');
    drawPoster(tiles,year,counts);
  };
  try {
    const ref=document.createElement('canvas');
    ref.width=1052;ref.height=1024;
    for(const {key} of designs){
      const months=Array.from({length:12},(_,n)=>year+'-'+pad(n+1)).filter(m=>(scenes.find(s=>s.month===m)?.scene||'window')===key);
      if(!months.length)continue;
      const art=key===state().glass.key?state().glass:await openGlass(ref,key);
      for(const date of months){
        if(!active())return;
        const matches=relevant.filter(r=>monthOf(r.day)===date);
        art.renderInto(ref,matches);
        const pane=document.createElement('canvas');
        pane.width=356;pane.height=410;
        pane.getContext('2d').drawImage(ref,65,5,922,895,0,0,356,410);
        tiles.push({pane,date,total:matches.length});
        await new Promise(requestAnimationFrame);
      }
    }
    if(!active())return;
    tiles.sort((a,b)=>a.date.localeCompare(b.date));
    drawPoster(tiles,year,counts);
    target.hidden=false;
    save.disabled=labels.disabled=false;
    const n=relevant.length;
    $('plateInfo').textContent=local(
      'This print shows '+n+' saved '+(n===1?'color':'colors')+'. It includes no notes or mood labels.',
      '窗画包含 '+n+' 条颜色记录，不含笔记和心情标签。',
      '記録した色'+n+'件を使った窓絵です。メモや気分の名前は入りません。',
      '기록한 색 '+n+'개를 담은 창 그림이에요. 메모와 기분 이름은 빠져요.'
    )+(save.hidden?' '+t('File export is unavailable in this view.'):'');
  } catch {if(active())message(t('Could not assemble this print. Open the gallery and try again.'));}
}
