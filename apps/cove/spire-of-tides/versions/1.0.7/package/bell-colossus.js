import {pixelPlate} from './pixel-plate.js';
// An 80 × 54 pixel plate: the bell is mounted in the ribcage, and the left fist
// grips a wreck anchor. The map, codex and battle all use these same inked plates.
const width = 80, height = 54;
const ink = '#101d2b', deep = '#233140', blue = '#354956', iron = '#516971';
const patina = '#668f91', salt = '#a4b9ad', ivory = '#e7dbc0';
const bronze = '#795744', brass = '#bc8b56', gold = '#ecc37d', light = '#fff0bf';

function paintColossus({dot,stroke,shape},stage) {
  const glow = ['#a6d4bd', '#ffc681', '#ff9675'][stage];
  const core = ['#366767', '#ae6149', '#bc4944'][stage];

  // Torn train, buttresses and outer silhouette. Salt-struck edges catch the moon.
  shape(ink, 18,24, 24,16, 31,14, 38,9, 47,8, 54,13, 64,16, 73,24, 78,26, 72,30,
    77,36, 71,34, 78,45, 73,43, 79,51, 66,48, 68,53, 57,49, 55,53, 47,51, 39,53, 34,49,
    26,52, 27,47, 19,50, 22,43, 15,45, 20,34, 13,34);
  shape(blue, 49,16, 58,17, 69,24, 73,26, 66,27, 71,32, 66,31, 75,43, 69,40, 76,49,
    65,46, 62,38, 65,48, 55,46, 48,29);
  shape(iron, 54,18, 60,19, 69,25, 64,24, 70,30, 61,26);
  shape(patina, 58,18, 64,20, 70,25, 61,22);
  shape(deep, 54,27, 60,31, 65,42, 66,48, 60,44, 57,47);
  stroke(iron, 63,31, 65,35, 68,38);
  stroke(iron, 61,39, 65,46);
  shape(iron, 22,23, 28,17, 36,15, 36,25, 25,36, 21,36, 23,30, 17,33);
  stroke(salt, 22,24, 26,21, 31,20);
  shape(blue, 32,31, 36,36, 28,47, 24,48, 27,40, 20,44);
  shape(iron, 24,46, 28,41, 26,46);
  // A suspended bronze ship's bell occupies the open chest.
  shape(ink, 29,25, 35,21, 45,19, 53,25, 55,34, 61,42, 58,46, 51,48, 48,52,
    42,53, 39,50, 39,47, 31,47, 25,44, 28,38);
  shape(bronze, 30,39, 34,32, 36,25, 42,22, 48,23, 52,28, 53,34, 58,41,
    54,44, 43,46, 32,45, 27,43);
  shape(brass, 31,39, 35,31, 36,26, 41,24, 45,24, 42,30, 40,39, 34,41, 29,42);
  shape(gold, 32,39, 36,33, 38,27, 40,26, 37,36);
  shape(deep, 27,43, 32,42, 42,41, 52,39, 56,39, 58,42, 52,45, 41,47, 31,46);
  stroke(gold, 27,42, 34,40, 44,40, 53,38, 56,38);
  stroke(brass, 29,44, 37,45, 47,44, 55,42);
  shape(iron, 42,45, 47,44, 47,49, 45,51, 42,50);
  stroke(glow, 44,46, 44,49, 46,48);
  stroke(bronze, 35,36, 41,37, 49,35);
  stroke(brass, 47,26, 50,30, 50,33);
  stroke(core, 43,25, 42,29, 44,32, 42,34);
  if (stage >= 1) {
    stroke(glow, 43,24, 41,29, 44,31, 41,34, 42,37, 39,40);
    stroke(gold, 42,32, 38,31, 36,33);
  }
  if (stage === 2) {
    stroke(glow, 50,27, 47,30, 49,32, 46,36, 48,38, 46,40);
    stroke(light, 41,34, 42,36, 40,38);
  }
  // Salt-encrusted pauldrons, ribs and rivets around the bronze shell.
  shape(ink, 19,20, 25,15, 32,12, 37,15, 38,20, 34,23, 30,24, 27,30, 22,29, 17,25);
  shape(iron, 19,23, 24,18, 31,15, 36,16, 34,20, 27,22, 22,26);
  shape(salt, 21,21, 25,17, 32,14, 35,15, 30,17, 25,19);
  stroke(brass, 19,24, 23,25, 28,21, 34,19);
  shape(blue, 49,17, 53,13, 59,14, 66,19, 70,23, 65,26, 57,26, 52,23);
  shape(patina, 50,17, 54,15, 59,16, 66,20, 68,22, 61,20, 55,19);
  stroke(salt, 53,15, 57,15, 62,18);
  stroke(brass, 52,21, 57,24, 64,24, 68,22);
  for (const [x,y] of [[29,18],[23,23],[56,21],[62,22]]) dot(x,y,gold);
  for (const [x,y] of [[51,23],[53,26],[55,29]]) {
    stroke(ink,x,y,x+5,y+2,x+6,y+4);
    stroke(iron,x,y,x+4,y+2);
  }
  // The crowned, hooded sallet has one lit visor; a lighthouse burns at its crest.
  shape(ink, 32,6, 34,9, 37,7, 40,4, 41,0, 43,4, 48,6, 51,3, 50,11, 53,16,
    51,21, 47,23, 40,21, 36,17, 32,16, 34,12);
  shape(iron, 34,9, 37,10, 42,5, 47,8, 50,6, 49,12, 51,16, 49,20, 46,21,
    40,18, 37,14, 34,14);
  shape(salt, 35,10, 39,9, 41,6, 44,7, 40,10, 37,12, 34,12);
  shape(blue, 45,9, 48,9, 47,12, 50,17, 47,19, 44,16);
  shape(ink, 33,13, 38,12, 42,10, 45,11, 42,15, 40,16, 37,16);
  stroke(glow, 34,14, 38,13, 41,12);
  stroke(light, 35,14, 37,13);
  shape(brass, 37,16, 40,16, 44,14, 42,18, 40,20, 38,18);
  dot(41,2,gold); dot(41,3,light);
  // Long external arm, gripping the crossbar of a broken anchor.
  shape(ink, 23,26, 28,25, 26,31, 23,34, 17,37, 11,36, 10,32, 14,29, 19,29);
  shape(iron, 22,27, 26,26, 24,30, 19,34, 15,35, 12,33, 16,30, 20,31);
  stroke(salt, 21,28, 23,27);
  stroke(brass, 18,31, 20,33, 23,31);
  stroke(ink, 4,26, 7,31, 15,36, 24,42, 25,44);
  stroke(brass, 5,26, 8,30, 16,35, 24,41);
  shape(ink, 1,34, 4,36, 5,40, 9,42, 12,39, 13,34, 15,32, 18,34, 17,40,
    14,44, 18,44, 21,42, 21,40, 25,42, 23,46, 16,49, 12,49, 7,47, 3,43, 1,39);
  shape(blue, 2,37, 5,41, 9,43, 12,42, 15,35, 17,35, 15,41, 12,46, 17,46,
    20,44, 23,43, 22,45, 17,47, 12,48, 8,46, 4,43);
  stroke(patina, 3,39, 5,42, 8,44);
  stroke(salt, 15,37, 14,40);
  stroke(brass, 17,46, 19,45, 20,44);
  for (let i=0;i<3;i++) stroke(i===0?salt:iron,12+i*2,31,11+i*2,33,12+i*2,34);
  // A length of heavy chain hangs free of the starboard pauldron.
  for (const [x,y] of [[68,26],[70,30],[72,34]]) {
    stroke(brass,x,y,x+2,y+1,x+2,y+3,x+1,y+4,x-1,y+2,x,y);
    dot(x+1,y+1,gold);
  }

}
const plates = [0,1,2].map(stage=>pixelPlate(width,height,brush=>paintColossus(brush,stage)));

export function drawColossus(rect, left, top, scale=1, stage=0, collapse=0) {
  for(const [x,y,w,color] of plates[stage].runs) {
    const sink = collapse ? Math.round((height-y)*.33*collapse) : 0;
    const crumble = collapse && (x+y*11)%17 < 5*collapse;
    if (!crumble) rect(left+x*scale, top+(y+sink)*scale, w*scale, scale, color);
  }
}

export function drawColossusGlyph(rect, x, y, scale) {
  for (let row=0;row<14;row++) for (let col=0;col<20;col++) {
    const color=plates[0].dots[Math.min(53,row*4+2)][col*4+1];
    if(color)rect(x+(col-2)*scale,y+(row-4)*scale,scale,scale,color);
  }
}

export function colossusPixel(x,y) {
  return Boolean(plates[0].dots[Math.floor(y)]?.[Math.floor(x)]);
}

export const colossusMapOrigin = pos => [pos%13*24+12-width/2, Math.floor(pos/13)*24+22-height];
