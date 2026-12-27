'use strict';
let selectedDay='', nextCity=0;
const cityRoute=[3,2,0,1,4,5];
function chooseNext(city,visits){
  const current=cityRoute.indexOf(city);
  const stops=Array.from({length:5},(_,i)=>cityRoute[(current+i+1)%6]);
  return stops.find(i=>!visits.some(row=>row.scene===i))??stops[0];
}
function goalTabs(){
  return '<h2>'+t('goal')+' · '+t('minutes')+'</h2>'+tabs([0,25,50,100].map(n=>['goal-'+n,n?String(n):t('off')]),'goal-'+opt.goal);
}
function weekChart(list,today){
  let peak=Math.max(60,opt.goal*60,...list.map(row=>row.total))
  let columns='';
  for(let i=6;i>=0;i--){
    const d=new Date(today+'T12:00:00');d.setDate(d.getDate()-i);
    const key=day(+d), value=list.find(r=>r.day===key)?.total||0;
    const selected=selectedDay===key;
    columns+=btn('day-'+key,date(key)+' · '+amount(value),'barDay '+(selected?'chosen':''),
      '<small>'+(!value?'·':value<60?'‹1':Math.round(value/60))+'</small><i><b style="height:'+(value?Math.max(5,value/peak*100):0)+'%"></b></i><span>'+d.getDate()+'</span>','aria-pressed="'+selected+'"');
  }
  const progress=opt.goal?'<div class="goalCaption"><span>'+t('goal')+'</span><strong>'+Math.floor(stats.today/60)+' / '+opt.goal+' '+t('minutes')+'</strong></div><div class="goalBar"><b style="width:'+Math.min(100,stats.today/60/opt.goal*100)+'%"></b></div>':'';
  const help=selectedDay?btn('day-all',t('all'),'clearDay',date(selectedDay)+' '+icon('x')):'<span>'+t('dayHelp')+'</span>';
  return progress+'<div class="weekPlot">'+columns+'</div><div class="plotHelp"><span>'+t('minutes')+'</span>'+help+'</div>';
}
function playback(){
  if(panel!=='sound'||!$('#seek'))return;
  const b=$('#seek'),s=Radio.position||0,d=Radio.duration||0;
  $('#trackTime').textContent=format(s);$('#totalTime').textContent=format(d);
  if(!b.matches(':active'))b.value=d?s*1000/d:0;
  b.disabled=!d;
  b.setAttribute('aria-valuetext',format(s)+' / '+format(d));
}
function coverPhoto(image){
  return new Promise((resolve,reject)=>{
    const photo=new Image();photo.crossOrigin='anonymous';
    photo.onload=()=>resolve(photo);photo.onerror=reject;photo.src=image;
  });
}
async function mailCard(city,card=0){
  const visit=card?await first('SELECT day,scene,drink FROM visits WHERE complete=1 ORDER BY started,id LIMIT 1 OFFSET ?',[card*6-1]):await first('SELECT day,drink,started FROM visits WHERE complete=1 AND scene=? ORDER BY started ASC LIMIT 1',[city]);
  if(card){if(!visit)return album();city=visit.scene}
  if(!visit){
    display('route',t('cities')[city],'<img alt="" class="cardPic" data-scene="'+city+'"><p class="caption">'+t('missingCard')+'</p>'+(state.phase==='seat'?go('scene-'+city,'againHere'):'')+go('album','album','outline'));
    placePics();return;
  }
  try{
    const [image,cups]=await Promise.all([coverPhoto('art/'+towns[city]+'.webp'),coverPhoto('art/drinks.webp')]);
    const c=document.createElement('canvas');c.width=1800;c.height=1230;const pen=c.getContext('2d');
    pen.fillStyle='#fff9eb';pen.fillRect(0,0,1800,1230);
    pen.drawImage(image,44,44,1712,963);
    const z=963*([0,5].includes(visit.drink)?.43:.30),cx=44+1712*.27,base=44+963*.89;
    pen.save();pen.beginPath();pen.rect(44,44,1712,963);pen.clip();
    pen.shadowColor='#371b066b';pen.shadowBlur=12;pen.shadowOffsetY=7;
    pen.drawImage(cups,visit.drink%3*512,Math.floor(visit.drink/3)*512,512,512,cx-z/2,base-z,z,z);
    pen.restore();
    if(card)for(let j=0;j<6;j++){
      pen.save();pen.translate(539+j*103,1090);pen.rotate((j%2?1:-1)*.09);pen.scale(.96,.96);pen.translate(-50,-50);
      pen.strokeStyle=card%2?'#b13d26':'#376781';pen.lineWidth=3;pen.beginPath();pen.arc(50,50,45,0,Math.PI*2);pen.stroke();pen.stroke(new Path2D(designs[j]));pen.restore()
    }
    pen.fillStyle='#263e35';pen.font='italic 600 91px Baskerville,Georgia,serif';pen.fillText('Kissa 25',57,1121);
    pen.font='29px Avenir Next,system-ui';pen.fillText(card?'C O L L E C T I O N    /    '+number(card):'W I N D O W   S E A T    /    0'+(cityRoute.indexOf(city)+1),63,1175);
    pen.font='53px Baskerville,Georgia,serif';pen.textAlign='right';pen.fillText(towns[city].toUpperCase(),1472,1101);
    pen.font='32px Songti SC,serif';pen.fillText(t('cities')[city]+'    ·    '+visit.day.replaceAll('-',' / '),1472,1161);
    pen.translate(1620,1051);pen.rotate(-.267);pen.scale(2.5,2.5);pen.translate(-50,-50);
    pen.fillStyle='#fff8e6ef';pen.strokeStyle='#ab3828';pen.lineCap='round';pen.lineJoin='round';
    pen.beginPath();pen.arc(50,50,49,0,Math.PI*2);pen.fill();
    for(const radius of [45,40]){pen.beginPath();pen.arc(50,50,radius,0,Math.PI*2);pen.lineWidth=radius===45?2.8:1.2;pen.stroke()}
    pen.lineWidth=3.4;pen.stroke(new Path2D(shopMarks[city]));
    await savePhoto(c,'Kissa-25-'+towns[city]+(card?'-'+card:'')+'.jpg',['en','zh-Hans','ja'].indexOf(opt.lang));
  }catch{toast(t('artError'))}
}
