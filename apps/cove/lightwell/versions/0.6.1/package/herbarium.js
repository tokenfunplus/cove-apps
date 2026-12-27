import {t} from './locale.js';
import {validDay,moodOf} from './calendar.js';

export const specimens=[
  'Iris','Poppy','Rose','Cornflower','Sunflower','Magnolia','Lavender','California poppy','Cherry blossom',
  'Fern','Maple','Ginkgo','Eucalyptus','Olive','Rowan','Fly agaric','Oak','Wheat',
  'Morpho','Monarch','Dragonfly','Honeybee','Luna moth','Ladybug','Kingfisher','Robin','Hummingbird'
];
export const papers = [
  ['Ivory','#fef3d7','#e3c38e','#754221'],
  ['Sage','#ebf4da','#aac4a0','#2a523c'],
  ['Blush','#fff1e2','#e3aa9d','#7a363c'],
  ['Mist','#ebf8fb','#9cbccc','#173e56']
];
export const studies = [
  ['First thaw','What was the first sign of change you noticed this month?',[5,12,25],3,'A soft wing against the last frost.'],
  ['A note in red','Write a few words for someone who remembered a small detail.',[2,14,23],2,'A little red to carry home.'],
  ['New leaves','Choose one ordinary thing you would like to begin again.',[8,9,18],1,'Green returning at the edges.'],
  ['Rain garden','Which small sound would you keep from a rainy day?',[0,13,20],3,'After rain, a minute of blue.'],
  ['The long way','Which path would you take with an extra hour to spare?',[3,11,26],0,'A detour through the garden.'],
  ['Sun keeper','Save a moment that made the day feel longer.',[4,12,21],0,'Noon, caught in a golden circle.'],
  ['River bend','Give a name to a place where you can sit for a while.',[0,9,24],1,'Between the reeds and the water.'],
  ['Late summer','What would you take with you at the end of this season?',[7,17,19],0,'A pocket full of sunlight.'],
  ['Seed library','What did a friend teach you that you might pass along?',[1,16,23],2,'A small beginning kept safe.'],
  ['Maple path','Describe a small change in the view from a familiar window.',[15,10,25],0,'Under a canopy of copper.'],
  ['Evening walk','What detail is easier to see after sunset?',[6,13,22],3,'The quiet hour before the lamps.'],
  ['A winter letter','Leave a line for the person you will be next year.',[5,14,25],1,'When the light comes round again.']
].map(([title,question,ids,paper,caption],id)=>({title,question,ids,paper,caption,id}));
export const number = n=>String(n).padStart(2,'0');
export const clamp = (value,lo,hi)=>Math.min(hi,Math.max(lo,value));
export const freshSheet = (day,index=new Date().getMonth()) => ({
  day, study:index, title:'', caption:'', paper:studies[index].paper, seal:'', pieces:[]
});
export function finished(sheet) {
  return studies[sheet.study].ids.every(id=>sheet.pieces.some(piece=>piece.id===id));
}
export function arrange(sheet) {
  const study=studies[sheet.study];
  // Keep the flower above the foliage. The third specimen perches in the gap.
  return {...sheet, title:t(study.title),caption:t(study.caption),paper:study.paper,pieces:[
    {id:study.ids[1],x:488,y:409,size:446,angle:29},
    {id:study.ids[0],x:300,y:425,size:503,angle:-18},
    {id:study.ids[2],x:523,y:234,size:218,angle:15}
  ]};
}
export function validSheet(sheet,allowBlank=false) {
  const range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
  return !!sheet && validDay(sheet.day) && range(sheet.study,0,studies.length-1)
    && range(sheet.paper,0,papers.length-1) && (sheet.seal===''||!!moodOf(sheet.seal))
    && typeof sheet.title==='string' && sheet.title.length<=42
    && typeof sheet.caption==='string' && sheet.caption.length<=90
    && Array.isArray(sheet.pieces) && (allowBlank||sheet.pieces.length>0) && sheet.pieces.length<=16
    && sheet.pieces.every(p=>p && range(p.id,0,specimens.length-1) && range(p.angle,-180,180) &&
      range(p.x,70,710)&&range(p.y,125,680)&&range(p.size,100,540));
}
export function parseSheet(row) {
  try {
    const sheet=JSON.parse(row.body);
    if(validSheet(sheet))return {id:row.id,sheet};
  } catch { /* Leave unreadable records intact. */ }
  return null;
}
