import {campaignFloor,hasSalvageRoutes} from './campaign.js';

export const shipParts=[
  {floor:24,pos:128,name:'船名铜牌',gold:210,keys:{y:4,b:1},detail:'牌面朝下沉在旧档柜里，翻过来还认得「归潮号」三个字。',ending:'岸上的孩子认出了「归潮号」，沿着栈桥追来。'},
  {floor:35,pos:14,name:'返航星盘',gold:310,keys:{y:6,b:2},detail:'缺了一角的星盘还记着旧航道。舵手等了许久，才等到有人把它送回去。',ending:'舵手转动星盘，循旧航道穿过了最后一片浅滩。'},
  {floor:49,pos:68,name:'雾港引钟',gold:410,keys:{y:8,b:2},detail:'铜钟里还留着渡船的旧拍子。把钟装回桅杆，雾港就能听见末班船。',ending:'桅杆上的铜钟一响，雾里沉寂多年的码头也鸣钟应答。'}
];

export const runningLights={
  price:600,floors:[46,50],
  ending:'红绿两盏舷灯穿过水雾，西闸的守夜人依着灯色，把船引到了家人等候的那一岸。'
};

export function availableParts(s){
  return shipParts.filter(({floor,pos})=>campaignFloor(s,floor).join('')[pos]==='C');
}
export function restoredParts(s){
  return availableParts(s).filter(({floor,pos})=>s.cleared[floor]?.includes(pos));
}
export function branchReward(s,floor){
  const part=availableParts(s).find(p=>p.floor===floor);
  if(part)return s.cleared[floor]?.includes(part.pos)?part.name+'已装回末班船。':
    '修复'+part.name+'需 '+part.gold+' 金，加 '+part.keys.y+' 把铜钥或 '+part.keys.b+' 把靛钥。修好后会随船归港。';
  return [28,33,39].includes(floor)&&hasSalvageRoutes(s,floor)?'兵装匣永久增加 2 点攻击和 2 点防御。':'';
}
export function canRestore(s,part,key){
  return (key==='y'||key==='b')&&s.gold>=part.gold&&s.keys[key]>=part.keys[key];
}
export function paymentLabel(part,key){
  return part.gold+' 金 + '+part.keys[key]+' 把'+(key==='y'?'铜钥':'靛钥');
}
export function voyageLine(parts){
  if(parts.length===3)return '「归潮号」循星盘驶进雾港。船钟响三次，栈桥上的人逐一应声，终于等到了自己的家人。';
  return parts.map(p=>p.ending).join('')||'末班船归港。阿汀终于松开闸柄，远处回了三短一长的船笛。';
}

// Paint the actual restored fittings on the homeward ferry, including partial collections.
export function drawFerry(canvas,parts,lights=false,dawn=false){
  canvas.width=112;canvas.height=34;
  const c=canvas.getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  rect(0,0,112,34,dawn?'#c8bba2':'#203838');
  rect(0,23,112,11,dawn?'#658887':'#345253');rect(86,4,6,6,dawn?'#fff0bd':'#eac990');
  if(dawn){
    rect(0,13,112,10,'#a9b8a3');rect(0,18,112,5,'#859e91');
    for(const [x,y] of [[0,13],[7,11],[15,15],[72,16],[79,15],[103,12]]){
      rect(x,y,6,20-y,'#849b8d');rect(x+1,y-1,4,1,'#849b8d');
    }
    rect(83,22,29,2,'#775f4b');rect(90,24,2,5,'#68594a');rect(108,24,2,5,'#68594a');
    rect(101,10,10,12,'#ac7753');rect(99,9,13,2,'#684e43');rect(103,13,6,4,'#48504a');
    rect(99,13,2,4,'#e8c68d');
    for(const [x,coat] of [[86,'#5c7771'],[91,'#9c6552'],[96,'#77766b']]){
      rect(x,16,2,2,'#d5a27b');rect(x-1,18,3,3,coat);rect(x,21,2,1,'#504942');
    }
  }
  for(const [x,y,w] of [[5,26,10],[20,29,8],[80,27,11],[98,30,7],[37,31,27]])rect(x,y,w,1,'#789088');
  rect(14,20,73,3,'#d9b477');rect(17,23,66,2,'#855744');rect(20,25,60,2,'#624638');rect(24,27,51,1,'#233b3a');
  rect(24,15,22,5,'#968262');rect(23,13,24,2,'#c7a779');
  for(const x of [26,32,38])rect(x,16,3,3,'#344a49');
  rect(59,5,2,15,'#ad8862');rect(55,7,18,1,'#a48a66');
  if(parts.some(p=>p.floor===24)){rect(32,22,12,3,'#f0cf85');for(const x of [34,37,40])rect(x,23,1,1,'#79553c');}
  if(parts.some(p=>p.floor===35)){rect(50,15,1,5,'#9b8258');rect(48,14,5,3,'#d8c68f');rect(49,14,2,2,'#75b1af');}
  if(parts.some(p=>p.floor===49)){rect(68,8,1,2,'#d7bb82');rect(66,10,5,4,'#dba15a');rect(65,14,7,1,'#f5d591');rect(68,15,1,1,'#efc87c');}
  if(lights){
    for(const [x,glow,tint,core] of [[18,'#64463f','#dd7c69','#ffdf9d'],[81,'#385d50','#8bcfb1','#deffd3']]){
      rect(x+1,14,1,6,'#957f62');rect(x-2,13,7,4,glow);rect(x-1,12,5,6,glow);
      rect(x-1,14,5,2,tint);rect(x,13,3,4,tint);rect(x+1,14,1,2,core);
      rect(x-2,28,7,1,tint);rect(x,30,3,1,glow);
    }
  }
}
