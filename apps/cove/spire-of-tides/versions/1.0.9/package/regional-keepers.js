import {pixelPlate} from './pixel-plate.js';

// Four distinct relics: the wreck still riding the whale, a living kiln in a
// porcelain coat, a librarian bound into a codex, and a broken planetarium.
function copperWhale({shape,stroke,dot}) {
  const ink='#142c36', deep='#284650', sea='#387070', green='#679e89', mint='#b0cead';
  const bronze='#866040', brass='#c8985f', gold='#f4ce8d', bone='#ddd6ad';
  // The forked fluke rises behind the wreck's sloping stern.
  shape(ink,34,18, 39,14, 40,9, 37,6, 36,1, 41,4, 43,7, 47,3, 47,9, 44,12, 43,17, 39,23, 34,23);
  shape(green,37,3, 40,6, 42,10, 44,8, 46,6, 45,10, 42,13, 40,12);
  shape(sea,35,18, 40,15, 41,12, 43,12, 42,16, 38,21, 35,22);
  stroke(brass,37,4,39,6,40,8);stroke(mint,44,8,46,5);
  // Broad squared forehead, deep lower jaw and tapering caudal stock.
  shape(ink,0,17, 3,12, 10,11, 14,9, 24,9, 30,12, 36,16, 40,16, 37,21, 31,22, 24,26, 18,28, 11,28, 5,26, 1,22);
  shape(sea,1,17, 4,13, 12,12, 16,10, 24,10, 31,14, 36,17, 38,17, 34,20, 27,20, 19,23, 9,23, 3,21);
  shape(green,2,16, 5,13, 13,13, 15,11, 23,11, 29,14, 18,13, 14,15, 6,15, 2,19);
  shape(deep,2,20, 10,20, 17,17, 23,16, 32,18, 36,18, 32,20, 23,22, 17,25, 8,25, 4,23);
  shape(bronze,1,21, 5,21, 10,22, 17,21, 22,19, 17,25, 13,27, 8,26, 4,24);
  stroke(bone,2,21,6,23,11,24,17,23);
  stroke(brass,4,24,9,26,13,26);
  for(const x of [5,8,11,14])dot(x,23+(x>7&&x<14?1:0),gold);
  // Hammered copper bands wrap the hull. A hooked bronze fin clears the belly.
  stroke(bronze,10,12,8,15,7,19);stroke(brass,9,13,8,16);
  stroke(brass,26,12,27,15,30,17);dot(31,18,gold);
  shape(ink,20,18, 24,17, 29,19, 28,24, 26,30, 22,33, 22,28, 20,25, 19,22);
  shape(bronze,21,19, 25,18, 27,19, 26,25, 23,30, 23,26, 21,24);
  shape(brass,21,19, 24,18, 26,19, 24,24, 23,25);stroke(gold,21,19,24,19);
  shape(ink,11,16, 15,15, 17,16, 15,19, 12,19, 10,18);
  stroke(brass,10,16,15,14,17,15);stroke(gold,12,17,14,17);dot(13,17,'#fff7c6');
  // A torn sail and rigging connect the outline immediately to the harbour.
  shape(ink,14,7, 17,8, 25,8, 28,7, 26,11, 17,11);
  stroke(brass,15,8,19,9,24,9,27,8);stroke(ink,21,8,20,0);
  stroke(brass,20,1,21,8);stroke(ink,16,4,25,2);
  shape('#944f47',17,3, 21,3, 24,2, 23,5, 25,6, 21,6, 18,7);
  stroke('#de9b76',17,3,20,3,23,2);stroke(ink,19,5,21,6);
  dot(4,17,mint);dot(18,14,mint);dot(32,16,brass);
}

function kilnEffigy({shape,stroke,dot},fired=false) {
  const ink='#342637', coal='#5c3442', clay='#995147', ochre='#cb7950', gold='#efb664';
  const ivory='#ece8cd', pale='#fff3cc', jade='#6fa39c', glaze='#adc6b2';
  // Triangular kiln robes split around a blazing furnace mouth.
  shape(ink,9,16, 14,11, 28,11, 33,16, 34,25, 40,38, 33,38, 29,36, 24,39, 19,37, 15,39, 6,38, 10,27);
  shape(clay,12,18, 17,16, 18,26, 14,36, 9,37, 12,28);
  shape(ochre,13,22, 16,23, 13,32, 10,35);
  shape(coal,26,15, 31,16, 32,26, 37,36, 31,34, 27,36, 24,32);
  stroke(gold,11,36,15,35,18,31);stroke(ochre,29,29,32,34,35,35);
  shape(ink,15,20, 23,17, 29,22, 28,31, 24,35, 19,35, 16,30);
  shape(ochre,16,21, 22,19, 27,22, 26,27, 17,28);
  shape(coal,18,23, 21,21, 25,23, 25,29, 23,32, 20,31, 18,28);
  shape(fired?'#f27d46':'#ab5c4a',19,27, 21,24, 22,26, 24,23, 24,29, 22,31, 20,30);
  if(fired)stroke('#ffe491',21,29,22,26,22,29);
  stroke(gold,17,28,20,31,24,32);
  // Ceramic guards and an oversized left gauntlet use cold glaze against fire.
  shape(ink,10,13, 15,12, 19,15, 17,20, 11,22, 6,20, 5,17);
  shape(jade,7,16, 13,13, 17,15, 14,18, 8,20);
  stroke(ivory,7,16,12,14,15,14);stroke(gold,8,20,13,19);
  shape(ink,5,19, 10,18, 14,21, 12,26, 6,28, 2,26, 1,23);
  shape(ochre,3,22, 7,20, 11,20, 12,23, 9,25, 5,26, 3,25);
  stroke(gold,3,22,7,20,10,20);stroke(coal,5,24,6,26);stroke(coal,8,23,9,25);
  shape(ink,27,12, 33,14, 36,18, 34,22, 28,20, 25,17);
  shape(jade,27,15, 30,14, 34,17, 33,20, 29,18);
  stroke(ivory,28,14,31,15,33,16);stroke(gold,30,19,33,20);
  // Crooked firing fork, crowned with an ember.
  stroke(ink,36,36,38,14,37,10);stroke('#b58960',37,35,39,14);
  shape(ink,36,14, 33,10, 33,6, 36,9, 38,5, 40,8, 42,4, 41,11, 39,14);
  shape('#e78246',35,10, 36,12, 38,8, 39,11, 40,9, 39,12, 37,13);
  dot(38,11,pale);stroke(clay,32,22,35,23,38,21);dot(37,21,gold);
  // Three prongs rise above a dark porcelain mask.
  shape(ink,13,8, 10,2, 16,6, 18,5, 20,0, 23,4, 26,5, 31,1, 29,8, 27,12, 17,12);
  shape(ochre,12,4, 17,8, 20,3, 22,7, 27,7, 29,4, 27,9, 17,10);
  stroke(gold,13,5,17,8,20,2,22,6);stroke(gold,24,7,28,5);
  shape(ink,15,10, 23,8, 28,10, 27,16, 23,20, 19,18, 16,15);
  shape(fired?glaze:ivory,16,10, 23,9, 26,10, 25,15, 22,18, 18,15);
  stroke(jade,17,12,20,13);stroke(ink,17,12,19,13);stroke(ink,22,12,25,11);
  dot(19,13,'#fb9548');dot(23,12,'#ffad58');stroke(ochre,20,15,22,15);
  if(fired){stroke(coal,21,9,20,11,22,13,21,15);dot(21,12,'#ffa457');}
  else {stroke(pale,16,11,19,10);dot(24,10,pale);}
}


function archiveKeeper({shape,stroke,dot}) {
  const ink='#1a2b30', deep='#294145', moss='#486456', teal='#42857e', light='#84b89b';
  const spine='#89594f', brass='#cb9366', bone='#d7cb9b', paper='#f3e4be', glint='#ffed98';
  // The quill and curling bookmark can be recognized at tiny map scale.
  shape(ink,36,22, 36,12, 40,6, 46,1, 43,9, 44,11, 40,15, 38,20);
  shape(teal,37,17, 39,9, 44,4, 42,9, 43,10, 39,13);
  stroke(light,36,21,38,15,42,6);
  shape(ink,23,22, 30,21, 35,26, 34,31, 39,32, 42,29, 42,33, 39,35, 32,34, 32,29, 25,28);
  stroke(brass,27,25,31,25,33,28,33,32,36,34,39,34);
  // Ragged tassels of kelp drop from the book's central clasp.
  shape(ink,18,21, 31,19, 34,25, 30,26, 28,32, 29,36, 24,33, 21,37, 18,35, 20,29, 16,28);
  shape(teal,20,23, 26,22, 25,30, 22,34, 23,29, 20,30);stroke(light,20,25,23,25);
  stroke(moss,27,26,26,31,28,34);dot(20,34,brass);
  // Two fan-shaped stacks open like wings, revealing individually gilt edges.
  shape(ink,0,13, 6,13, 1,6, 7,7, 6,3, 13,5, 20,10, 25,15, 31,9, 38,8, 44,9, 47,8, 44,13, 49,13, 46,18, 49,19, 42,24, 32,24, 25,28, 19,24, 10,24, 5,21);
  shape(spine,2,15, 12,17, 23,23, 24,26, 18,23, 9,22, 5,20);
  shape(spine,26,24, 39,18, 46,16, 44,20, 40,22, 32,22, 26,26);
  shape(bone,3,10, 11,11, 8,6, 13,7, 19,11, 23,16, 23,21, 16,18, 9,18, 4,15, 9,15);
  shape(paper,8,5, 14,7, 20,12, 23,17, 23,19, 18,15, 14,13);
  stroke(brass,4,12,11,14,17,15,21,18);stroke(bone,3,16,9,19,14,19,21,22);
  stroke(moss,12,9,16,11,18,13);dot(15,11,teal);stroke(moss,8,12,10,13);
  shape(bone,26,16, 31,12, 40,10, 44,10, 40,14, 46,14, 42,18, 35,19, 28,22, 25,23);
  shape(paper,27,16, 33,12, 40,11, 38,13, 32,15, 27,19);
  stroke(brass,27,21,34,17,42,16);stroke(moss,30,17,33,15,36,15);dot(40,14,moss);
  // Hood, one eye, and a binding of green wax cut against the cream pages.
  shape(ink,17,13, 19,7, 24,2, 29,3, 26,5, 30,7, 33,13, 29,15, 26,19, 24,22, 22,17);
  shape(moss,18,12, 21,7, 25,4, 27,4, 24,7, 29,8, 30,11, 25,10, 23,12);
  stroke(light,19,11,21,8,25,5);stroke(brass,19,13,23,15,28,12);
  shape(teal,21,12, 24,11, 28,11, 25,14, 22,14);
  stroke(glint,22,12,26,12);dot(24,12,ink);dot(24,11,paper);
  shape(ink,21,21, 24,18, 28,20, 28,24, 24,27, 21,25);
  shape(teal,22,21, 25,20, 27,21, 26,24, 24,25, 22,24);
  dot(24,22,glint);
  stroke(ink,9,3,10,1,13,2);stroke(bone,10,2,12,2);
  dot(33,4,bone);
}

function lostOrrery({shape,stroke,dot}) {
  const ink='#252437', iron='#414059', amethyst='#675b83', violet='#a389b5';
  const bronze='#855b53', gold='#d4a36d', light='#f1d198', blue='#75bcca', white='#f8e8c5';
  // Perspective ellipses are first drawn behind the planets, then polished
  // arcs cross their near faces. Indexed arcs keep each ring visibly thick.
  function orbit(rx,ry,angle,front=false) {
    const count=96, ca=Math.cos(angle),sa=Math.sin(angle);
    const points=[];
    for(let n=0;n<=count;n++){
      const a=n/count*Math.PI*2;
      const dx=rx*Math.cos(a),dy=ry*Math.sin(a);
      points.push([Math.round(25+dx*ca-dy*sa),Math.round(18+dx*sa+dy*ca)]);
    }
    const visible=front?points.slice(0,count/2+1):points;
    for(let n=1;n<visible.length;n++){
      const [x,y]=visible[n];
      const [px,py]=visible[n-1];
      stroke(ink,px,py+1,x,y+2);
    }
    for(let n=1;n<visible.length;n++)
      stroke(n<visible.length*.55?gold:bronze,...visible[n-1],...visible[n]);
    for(const n of [3,14,22,33])if(visible[n])dot(...visible[n],light);
  }
  // Worn astrolabe foot with a loose, pointed plumb bob.
  shape(ink,15,41, 18,37, 22,36, 23,29, 27,28, 29,36, 33,38, 35,42, 29,42, 24,40, 20,42);
  shape(iron,18,40, 21,37, 24,36, 24,30, 26,30, 27,37, 31,39, 32,40, 25,38);
  stroke(gold,19,39,23,37,25,32);stroke(violet,26,37,30,39);
  orbit(23,7,-.48);orbit(17,9,.97);
  // Dark, faceted sphere with a shutter exposing the five-point core.
  shape(ink,15,13, 19,8, 28,7, 34,11, 36,17, 34,24, 28,28, 21,28, 15,24, 13,19);
  shape(amethyst,15,14, 20,10, 27,9, 32,11, 28,14, 24,19, 17,22, 15,19);
  shape(iron,17,22, 23,18, 28,13, 33,12, 34,18, 32,23, 27,26, 21,26);
  stroke(violet,15,16,18,12,22,10,26,10);
  shape(ink,19,17, 23,14, 28,12, 32,13, 30,18, 26,21, 20,22, 17,20);
  shape(blue,20,18, 24,15, 29,14, 27,18, 22,21, 19,20);
  stroke(white,21,19,25,16,28,15);dot(24,17,'#fffbd4');
  orbit(23,7,-.48,true);orbit(17,9,.97,true);
  // Counterweights have distinct pointed and round profiles.
  shape(ink,1,23, 6,20, 10,21, 11,25, 7,27, 4,27);
  shape(blue,2,24, 7,21, 9,22, 8,24, 5,26);stroke(white,4,23,7,22);
  shape(ink,40,6, 44,5, 47,8, 47,11, 44,13, 40,11, 39,9);
  shape(gold,41,7, 44,6, 46,8, 45,11, 42,11, 40,9);dot(42,8,white);
  stroke(bronze,11,32,23,22,35,11,39,4);
  shape(light,35,10, 37,4, 41,1, 39,6);
  stroke(white,37,5,40,2);
  dot(17,5,blue);dot(33,31,violet);
}

const plates=[
  pixelPlate(48,34,copperWhale),
  pixelPlate(43,40,kilnEffigy),
  pixelPlate(50,38,archiveKeeper),
  pixelPlate(50,44,lostOrrery)
];
const firedKiln=pixelPlate(43,40,brush=>kilnEffigy(brush,true));
export const regionalSize=zone=>({width:plates[zone].width,height:plates[zone].height});
export const regionalKeeperPixel=(zone,x,y)=>Boolean(plates[zone].dots[Math.floor(y)]?.[Math.floor(x)]);

export function drawRegionalKeeper(rect,zone,left,top,scale=1,fired=false){
  const plate=zone===1&&fired?firedKiln:plates[zone];
  for(const [x,y,width,color] of plate.runs)rect(left+x*scale,top+y*scale,width*scale,scale,color);
}

// Small field-note glyph for callers that have only one tile to spend.
export function drawRegionalGlyph(rect,zone,x,y,scale){
  const {width,height,dots}=plates[zone];
  const cols=Math.ceil(width/3),rows=Math.ceil(height/3);
  const left=Math.floor((15-cols)/2),top=11-rows;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const color=dots[row*3+1]?.[col*3+1];
    if(color)rect(x+(left+col)*scale,y+(top+row)*scale,scale,scale,color);
  }
}
