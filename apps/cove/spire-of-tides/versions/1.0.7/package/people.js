// A character keeps the same identity on every visit, including after a chapter ends.
export const people = [
  {id:'aman',name:'阿满',role:'挑灯行商',look:'merchant',color:'#deb46e',floors:[1,4,8,10,14,18,20,24,28,29,30,34,38,40,44,48,50],shop:'supply',
    line:'歪的是灯杆，秤可一直是准的。八枚盘缠，药和护腕都摆在这儿，你自己挑。',topic:'怎么挑货？',reply:'看柜台上的预计战损。若只差一刀就能打倒它，磨刃比喝药更合算。',later:'这盏灯在塔里走了大半辈子，今晚也想照一次回家的船。'},
  {id:'ating',name:'阿汀',role:'老闸工',look:'keeper',color:'#adbf99',floors:[1,9,50],line:'西闸和东边的工具房，认的是同一把铜钥匙。我年轻时挑了工具房。',topic:'听见船了吗？',reply:'三短，一长。隔着堤岸听了七天，一回也没错过。',later:'第一口钟响时，它真的回了三声。我给你留了一壶热茶。',favor:{after:10,gold:8,label:'领值夜酬金'},
    atFloor:{50:{line:'把耳朵贴在铜管上。听得见吧？我就在西闸边，船头已经伸进雾口了。',topic:'什么时候开闸？',reply:'钟声到了我就开。别光顾着看守钟者倒下，记得往前再走几步。'}},
    afterRescue:{line:'早上交班的时候，我的手还攥着。七个晚上呢。来，帮我把茶盖拧开。',topic:'今天又听见船笛了吗？',reply:'听见啦。头班船嫌我开闸慢，催了两声。还是这声音好。'}},
  {id:'xiaoluo',name:'小螺',role:'拾贝童',look:'scout',color:'#ca9d78',floors:[2,7],line:'我从门底塞过一只贝壳，它滚了很久很久。这里的墙没你想的厚。',topic:'见过绯钥匙吗？',reply:'断桥岗！我用红线在绯钥匙上打了结。再往上两层才用得着它。'},
  {id:'yanpo',name:'禾婆',role:'熬露人',look:'herbalist',color:'#94bcb1',floors:[3,8,31],shop:'apothecary',line:'露水要在潮退之前接。把手伸出来，让我看看石卫砸到了哪里。',topic:'印室有别的入口吗？',reply:'封条完整得很。先上拾贝台找刻印钥，再带着它回来。',
    atFloor:{31:{line:'听见第三声钟，我就把药挑上来了。坐一会儿，镜廊里的路还长。',topic:'这一带还有谁卖药？',reply:'我在测距坪守着这批药。素芦另带了一箱，往上走，在辰砂柜和回声笼能遇见她。'}}},
  {id:'misha',name:'弥砂',role:'铸钟匠',look:'smith',color:'#da9365',floors:[11,16,20],shop:'forge',line:'这块废锚还有一截船名。我给它留了个边，做盾也能读出来。',topic:'锚是谁家的？',reply:'末班渡船的。我当时以为它再也用不上第二只锚了。',later:'听见窑庭那口钟了吗？旧锚的声音一点也没变。'},
  {id:'qiao',name:'七窍',role:'风箱修理工',look:'keeper',color:'#c39a7e',floors:[12,17],line:'石守卫的第一拳最慢。看它抬肩，算一算你能少挨几拳。',topic:'窑火怎么没灭？',reply:'海风每晚从下面灌进来。还有人在塔底开闸。'},
  {id:'jue',name:'阿珏',role:'釉片学徒',look:'scout',color:'#d3b782',floors:[13,19],line:'我以为这个窑出的全是碗，直到捡到一片带航线刻痕的釉。',topic:'釉片写着什么？',reply:'上面有五个刻度。每一口钟，各占一个。'},
  {id:'cen',name:'岑墨',role:'失页编目员',look:'scholar',color:'#acbd83',floors:[21,26,30],line:'末班船的航海簿送到了七次。每一页的盐渍都还没干。',topic:'七艘船？',reply:'同一艘。七张纸右下都按着同一个缺了角的拇指印。',later:'今天多出来的是一张白纸。我第一次为没有记录而高兴。'},
  {id:'su',name:'素芦',role:'藻药师',look:'herbalist',color:'#90b695',floors:[22,26,27,28,33,36],shop:'apothecary',line:'旧纸蘸了潮露会透出暗字。人喝下去，恢复的是气力。',topic:'怎样读旧簿？',reply:'逆着光看。码头被划掉的那一栏，其实一直有人写。'},
  {id:'mo',name:'默舟',role:'抄船工',look:'keeper',color:'#c2bca1',floors:[23,29],line:'别人抄字，我抄船的轮廓。舷边的这一块补丁，我画过七遍。',topic:'船形图是给谁的？',reply:'我的船形图要送去星台。你手里要是有书库的旧页，就留给岑墨，他认得那些印记。',later:'你带回来的钟声，值得我换一张好纸。',favor:{after:30,gold:14,label:'领拓印酬金'}},
  {id:'ling',name:'泠秋',role:'星台观测员',look:'scholar',color:'#b5a4db',floors:[31,36,40],line:'先别抬头。今晚唯一值得看的那颗星，在水里。',topic:'你看清了吗？',reply:'船尾有人举灯，亮三次，停一下，再亮一次。'},
  {id:'nao',name:'小铆',role:'星仪匠',look:'smith',color:'#aba2c4',floors:[31,32,38],shop:'forge',line:'旧星仪的齿轮里，夹了一圈船钟的铜屑。拿来补兵装倒挺合适。',topic:'星仪怎么失轨的？',reply:'它一直在追一盏绕着港口走的灯，从来没停过。'},
  {id:'luan',name:'栾声',role:'雁桥听差',look:'scout',color:'#929fc2',floors:[33,39],line:'我一只耳朵听桥，一只耳朵听水。现在它们的拍子总算对上了。',topic:'塔冠还有人吗？',reply:'风里有个人一直在数，数到四，就停了。'},
  {id:'bai',name:'白芥',role:'王冠守灯人',look:'keeper',color:'#d8c688',floors:[41,46,50],line:'第五盏灯只留了半截芯。你敲钟，我来点火。',topic:'该怎么回港？',reply:'五次钟声连成一句话，码头才听得到。船还等着西闸。',
    afterRescue:{line:'瞧，塔下那一道白线。今早头一班船，把晴水分成了两半。',topic:'灯还要点吗？',reply:'当然。今晚总有个晚归的人要认路。'}},
  {id:'qing',name:'青穗',role:'归港配给员',look:'herbalist',color:'#c1c7a0',floors:[42,48],shop:'apothecary',line:'最后一段路，我在配给簿上替每个名字都留了一份。',topic:'纸上怎么有个空位？',reply:'那是摆渡学徒的位置。出发的人也得算进回来的名单。'},
  {id:'deng',name:'灯儿',role:'船上信童',look:'scout',color:'#dab097',floors:[43,49],line:'我能看见岸了！你站的地方，在我眼里像盏小灯。',topic:'还有谁在船上？',reply:'都在。告诉阿汀，别让他一直扳着闸柄，我们听得见。'}
];
export function locals(floor) { return people.filter(person=>person.floors.includes(floor)); }
export function personById(id) { return people.find(person=>person.id===id); }

// Characters stand on traversable ground. Shops already authored on a floor retain their S tile.
export function residentSpots(floor, grid) {
  const map=grid.join(''), start=map.indexOf('<'), queue=[start], visited=new Set(queue);
  const open=[];
  for(const pos of queue) {
    if(pos!==start && map[pos]==='.')open.push(pos);
    for(const delta of [1,-13,13,-1]) {
      const next=pos+delta;
      if(!visited.has(next) && ['.','S'].includes(map[next])){visited.add(next);queue.push(next);}
    }
  }
  // Some entrances lead straight into a pickup. Additional residents can stand beyond it.
  for(let pos=0;pos<map.length;pos++)if(map[pos]==='.' && !visited.has(pos))open.push(pos);
  const stall=map.indexOf('S');
  return locals(floor).map((person,i)=>({id:person.id,pos:person.id==='aman'&&stall>=0?stall:open.splice(Math.min(i*2,open.length-1),1)[0]}));
}
